/**
 * performance-load-testing — Chapter 3 — k6 fundamentals / Chương 3 — k6 căn bản
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-performance-load-testing/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-07T07:46. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 3 — k6 fundamentals|||Chương 3 — k6 căn bản",
  description: "Viết kịch bản tải bằng JavaScript, đọc kết quả, đặt ngưỡng.",
  lessons: [
    {
      title: "3.1 — k6 in context: from load-impact to Grafana k6|||3.1 — k6 trong bối cảnh: từ Load Impact tới Grafana k6",
      slug: "perf-3-1-gioi-thieu",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu lịch sử k6 từ Load Impact (2017) tới Grafana k6 (2021), kiến trúc lõi Go + kịch bản JavaScript (vì sao KHÔNG phải Node.js), cách cài gói hoặc Docker (bẫy host.docker.internal), và chọn giữa k6 OSS với Grafana Cloud k6.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.1 · k6 fundamentals</span>
<h2>Why modern teams write load tests like application code — and how Grafana k6 combines a Go engine with JavaScript</h2>
<p class="lead">In Chapter 2, you designed a complete LabFlow Test Charter: test types (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-1-loai-test">Lesson 2.1</a>), Open vs. Closed arrival models (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Lesson 2.2</a>), realistic multi-step journeys (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-3-kich-ban">Lesson 2.3</a>), SLO pass/fail thresholds (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Lesson 2.4</a>), and staging parity (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-5-moi-truong">Lesson 2.5</a>). Now you need a battle-tested load generator that turns that charter into repeatable code in Git. By the end of this lesson, you will understand how <strong>Grafana k6</strong> evolved from Load Impact (2017) to Grafana Labs (2021), prove live why its <strong>Go core + embedded JavaScript</strong> architecture is <em>not</em> Node.js (and measure both multi-core generator throughput and per-VU JS memory cost on your machine), install and run k6 via native package or Docker without falling into the <code>localhost</code> networking trap, prove why ApacheBench (<code>ab</code>) gives false greens that a k6-style workflow catches immediately, and decide cleanly between <strong>k6 OSS</strong> and <strong>Grafana Cloud k6</strong>.</p>

<h3>1. From Load Impact (2017) to Grafana k6 (2021): why this tool exists</h3>
<p>Picture a busy <strong>pho shop</strong> getting ready for a weekend promotion. There are two ways to run a kitchen dress rehearsal. In the old way, an external inspector shows up two days before opening with a bulky binder of hand-drawn forms: every time you tweak the broth recipe or add a new side dish, nobody updates the binder until the very last night — so problems only surface when customers are already lined up outside. In the modern way, the rehearsal checklist lives right inside the kitchen&#39;s shared recipe book: whenever a chef edits a dish, the team reviews the change, runs a quick 2-minute drill, and spots bottlenecks the same afternoon.</p>
<p>That shift is the exact story of modern load testing. After <strong>Apache JMeter</strong> launched in <strong>1998</strong>, most popular load-testing tools of that era relied on desktop GUIs and giant XML files (even though JVM code-based tools such as <strong>Gatling</strong> appeared later — see <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-2-gatling">Lesson 5.2</a>). Developers hated reviewing XML diffs in Pull Requests, so load testing often got pushed into a separate QA phase right before release — leaving little time to fix architectural bottlenecks. As web systems grew larger, high-profile failures — such as <strong>HealthCare.gov</strong> suffering severe outages on its <strong>01/10/2013</strong> launch day and <strong>Ticketmaster</strong> getting overloaded during its presale on <strong>15/11/2022</strong> — underscored how risky it is when traffic capacity is not verified continuously ahead of real user waves. k6 pushed decisively toward a developer-first, Load Testing as Code workflow.</p>
<p>In <strong>2017</strong>, the Swedish performance-testing company <strong>Load Impact</strong> (previously known for its cloud load-testing service) launched <strong>k6</strong> as an open-source, developer-first CLI tool built around <strong>Load Testing as Code</strong>: you write tests in plain <strong>JavaScript</strong>, store them in Git next to your API, review them in Pull Requests, and fail CI builds automatically when SLOs break. In <strong>2021</strong>, <strong>Grafana Labs</strong> acquired k6 and brought it into the Grafana observability ecosystem (now called <strong>Grafana k6</strong>). That acquisition mattered because load testing alone only shows the <em>outside</em> symptom (&quot;p95 hit 900 ms&quot;); pairing k6 with Prometheus, Loki, and Grafana dashboards lets engineers overlay client load right on top of server CPU, database queries, and logs on one timeline.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-10-1-danh-cho-ai">Observability 10.1 — Who is this dashboard for?</a> and <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-15-2-loki-grafana">Logs A–Z 15.2 — Lab 1: Grafana Loki + Alloy + Grafana via Docker Compose</a>: those lessons taught how Grafana visualizes server metrics and logs. <em>Quick refresher:</em> Grafana is the unified dashboard layer where Prometheus metrics and Loki logs meet. Here in Chapter 3, we add the missing active half — <strong>Grafana k6</strong> as the programmable traffic generator feeding that same ecosystem.</p></div>
<p>We will wire live k6 &rarr; Prometheus &rarr; Grafana streaming in full detail in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-4-xuat-so-lieu">Lesson 4.4</a>.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1998</span><span class="lz-t">GUI &amp; XML era (JMeter)</span><span class="lz-d">Powerful and still widely used in enterprises (see <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-1-jmeter">Lesson 5.1</a>), but XML test plans are hard to diff in Git and heavy JVM thread setups encourage late-stage QA silos.</span></div>
<div class="lz-step"><span class="lz-k">2017</span><span class="lz-t">Load Impact launches k6 OSS</span><span class="lz-d">Open-source CLI combining a compiled Go engine with JavaScript scripts — built for developers, Git reviews, and CI automation from day one.</span></div>
<div class="lz-step"><span class="lz-k">2021</span><span class="lz-t">Grafana Labs acquires k6</span><span class="lz-d">k6 becomes Grafana k6, aligning active load generation directly with Grafana&#39;s observability stack (Prometheus, Loki, Tempo, Grafana Cloud).</span></div>
<div class="lz-step"><span class="lz-k">Today</span><span class="lz-t">Continuous reliability testing</span><span class="lz-d">One repo holds API code, unit tests, and k6 smoke/load scripts; SLO thresholds gate PRs while dashboards correlate load spikes with backend bottlenecks.</span></div>
</div>

<table>
<thead>
<tr><th>Dimension</th><th>Traditional siloed load testing</th><th>Developer-first workflow with Grafana k6</th></tr>
</thead>
<tbody>
<tr><td><strong>Test format</strong></td><td>Desktop GUI clicks saved as huge XML files</td><td>Readable JavaScript (or transpiled TypeScript) files in Git</td></tr>
<tr><td><strong>Code review</strong></td><td>Nearly impossible to diff meaningful logic in a PR</td><td>Standard Pull Request diff alongside backend route changes</td></tr>
<tr><td><strong>When it runs</strong></td><td>Once every few months, days before launch</td><td>Fast smoke check on PRs (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Lesson 4.5</a>) + scheduled staging runs</td></tr>
<tr><td><strong>Pass / Fail</strong></td><td>Someone eyes a chart and guesses &quot;looks okay&quot;</td><td>Declarative SLO thresholds exit non-zero automatically (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Lesson 3.3</a>)</td></tr>
<tr><td><strong>Observability link</strong></td><td>Disconnected PDF report emailed days later</td><td>Streams metrics to Prometheus/Grafana right beside server telemetry</td></tr>
</tbody>
</table>

<h3>2. Inside k6: Go core engine + embedded JavaScript — and why k6 is NOT Node.js</h3>
<p>Here is the single biggest surprise for every Node.js developer touching k6 for the first time: <strong>k6 runs JavaScript scripts, yet k6 does NOT run on Node.js!</strong> Think of k6 like a <strong>Formula-style race car built with a Go chassis and engine, fitted with a familiar JavaScript steering wheel</strong>. You steer using JavaScript syntax you already know from Express/Next.js, while the heavy mechanical work — opening thousands of TCP/TLS connections, scheduling Virtual Users (VUs) across every CPU core, enforcing Open arrival rates, and computing percentile histograms — happens inside compiled <strong>Go</strong> code.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/nodejs/learn?lessonSlug=nodejs-2-2-event-loop">Node.js 2.2 — Event loop, phase by phase</a> and <a href="/courses/nodejs/learn?lessonSlug=nodejs-2-5-worker-threads">Node.js 2.5 — Moving heavy work off the event loop</a>: those lessons explained why a single Node.js process runs JavaScript on one main thread and needs <code>worker_threads</code> or <code>cluster</code> to saturate multiple CPU cores. <em>Quick refresher:</em> when JSON parsing, crypto, or tight loops max out one JS event loop, timers drift and latency readings distort. Here we measure why that exact limitation pushes high-load generators away from single-threaded Node.js toward a compiled multi-core Go engine like k6.</p></div>

<p>Look at the four architectural layers inside a single <code>k6</code> binary:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 · Your JS Script</span><span class="lz-v">Standard ES module syntax (<code>import http from &#39;k6/http&#39;;</code>, <code>export const options = ...</code>, <code>export default function () { ... }</code>) describing user journeys, checks, and thresholds.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Embedded JS VM per VU</span><span class="lz-v">Each Virtual User (VU) gets its <strong>own isolated embedded JavaScript runtime</strong> (written in Go — not V8/Node.js). Global variables in one VU are <em>not</em> shared with another VU, and each VU carries its own memory footprint.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · Compiled Go Core</span><span class="lz-v">One Go <strong>goroutine</strong> per VU, multiplexed efficiently across all OS CPU cores. Handles HTTP/1.1, HTTP/2, TLS, cookies, WebSockets, gRPC, Open/Closed executors, and lock-free metric aggregation natively in Go.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 · Metric Outputs</span><span class="lz-v">Prints the terminal summary (<code>p50</code>, <code>p95</code>, <code>p99</code>, RPS, error rate, threshold status) and optionally streams live points to JSON, CSV, Prometheus Remote Write, or Grafana Cloud k6.</span></div>
</div>

<table>
<thead>
<tr><th>Property</th><th>Node.js (V8 + libuv)</th><th>Grafana k6 (Go core + embedded JS)</th></tr>
</thead>
<tbody>
<tr><td><strong>Primary job</strong></td><td>Building web servers, APIs, CLI tooling</td><td>Generating high, accurate network load &amp; measuring SLOs</td></tr>
<tr><td><strong>Concurrency model</strong></td><td>Single-threaded JS event loop + async I/O (or manual workers)</td><td>Multi-core Go goroutines; each VU runs synchronous-looking JS steps inside its own goroutine</td></tr>
<tr><td><strong>HTTP calls</strong></td><td><code>fetch()</code> / <code>http.request()</code> (async Promises)</td><td><code>http.get()</code> / <code>http.post()</code> from <code>k6/http</code> (blocking inside that VU&#39;s goroutine; Go multiplexes thousands of VUs)</td></tr>
<tr><td><strong>Node built-ins &amp; npm</strong></td><td>Full access to <code>node:fs</code>, <code>node:crypto</code>, <code>axios</code>, any npm package</td><td><strong>NO</strong> <code>node:fs</code>, <code>node:http</code>, <code>process</code>, or Node-dependent npm packages; uses k6 built-ins (<code>k6/http</code>, <code>k6/crypto</code>, <code>k6/metrics</code>) or bundled pure-JS libs</td></tr>
<tr><td><strong>State across VUs</strong></td><td>Shared in-process heap (one global object)</td><td><strong>Isolated per VU</strong>; read-only shared test data uses <code>SharedArray</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-5-auth-data">Lesson 3.5</a>)</td></tr>
<tr><td><strong>Memory scaling</strong></td><td>One shared V8 heap; tiny cost per async Promise</td><td>Every active VU owns an embedded JS VM &rArr; RAM grows linearly with VU count (especially if init code duplicates data!)</td></tr>
</tbody>
</table>

<h4>Demo 1: Proving live why a Go multi-core engine beats a single-threaded JS loop (and where ab fits)</h4>
<p>Never accept &quot;Go core is faster than a Node script&quot; on faith — measure it directly on your machine. In <code>chay/perf-3-1-gioi-thieu/01-loi-da-luong-vs-don-luong.mjs</code>, we start a separate LabFlow API process on <code>127.0.0.1:19746</code> (2 cluster workers serving an ~18 KB JSON list of 80 rooms) and fire <strong>32 concurrent VUs (Closed model)</strong> using three progressively stronger generators:</p>
<ol>
<li><strong>Single-threaded JS generator (1 event loop, 32 VUs):</strong> fetches JSON, runs <code>JSON.parse()</code>, and checks room capacity — just like a quick custom Node load script.</li>
<li><strong>Multi-worker parallel generator (4 <code>worker_threads</code> &times; 8 VUs = 32 VUs):</strong> splits the exact same JS parsing + HTTP work across 4 parallel CPU threads, mimicking how k6&#39;s Go scheduler spreads VUs across cores.</li>
<li><strong>Native compiled C HTTP binary (warm-up, then <code>/usr/sbin/ab -n 200000 -c 32 -k</code>):</strong> pure compiled HTTP with zero JS scripting or JSON parsing, showing the server still has plenty of headroom once the JSON-parsing workload is removed.</li>
</ol>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-3-1-gioi-thieu/01-loi-da-luong-vs-don-luong.mjs (core excerpt — client work &amp; multi-worker fan-out)</span>
function validateRoomPayload(rawText) {
  const data = JSON.parse(rawText);
  if (!data.ok || !Array.isArray(data.rooms)) return false;
  let totalCap = 0;
  for (const r of data.rooms) {
    if (r.active) totalCap += r.capacity;
  }
  return data.count === 80 &amp;&amp; totalCap &gt; 0;
}
<span class="tok-comment">// Mode 1: 32 VUs crammed on 1 event loop -&gt; runClosedLoad(32, 1800, URL_STR)</span>
<span class="tok-comment">// Mode 2: 32 VUs split across 4 worker_threads (8 VUs each) -&gt; runMultiWorkerLoad(32, 4, 1800, URL_STR)</span>
<span class="tok-comment">// Mode 3: native compiled C binary after 5000-req warm-up -&gt; /usr/sbin/ab -n 200000 -c 32 -k http://127.0.0.1:19746/api/rooms</span></code></pre>

<p>Run Demo 1 on your machine (Node 22+, zero npm packages; macOS/Linux with <code>ab</code> installed):</p>
<pre><code class="language-bash">node chay/perf-3-1-gioi-thieu/01-loi-da-luong-vs-don-luong.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, separate server on <code>127.0.0.1:19746</code>, single run — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Single run (numbers on your machine will differ)
Target: http://127.0.0.1:19746/api/rooms (2 cluster workers, ~18 KB JSON) | Closed model c=32 VUs

=== PART A: SINGLE-THREADED JS GENERATOR vs MULTI-WORKER PARALLEL GENERATOR (JSON parse + check) ===
1. Single-threaded JS (1 loop, 32 VU) | rps=12405.1 | p50=  2.42ms | p95=  3.75ms | p99=  5.07ms | gen_elu=100.0% | err=0.0%
2. Multi-worker JS (4 threads, 32 VU) | rps=43049.1 | p50=  0.58ms | p95=  1.28ms | p99=  1.76ms | avg_elu=100.0% | err=0.0%
=&gt; Parallel generator gain: RPS x3.47 (12405 -&gt; 43049 RPS), client p95 reduced x2.94 (3.75ms -&gt; 1.28ms)

=== PART B: NATIVE C HTTP ENGINE (ApacheBench ab, NO JSON parse / NO scripting, after warm-up) ===
ab | Time taken for tests:   1.949 seconds
ab | Complete requests:      200000
ab | Failed requests:        0
ab | Requests per second:    102607.36 [#/sec] (mean)
ab | 50%      0
ab | 95%      1
ab | 99%      1</div>

<p>Read those three rows carefully — they tell the entire architectural story of k6 in ten seconds:</p>
<ul>
<li><strong>Mode 1 &rarr; Mode 2 (Before vs. After parallelizing the generator):</strong> Simply moving the exact same 32 VUs from one JS event loop to 4 parallel threads jumped achieved throughput by <strong>3.47&times;</strong> (<code>12,405.1 &rarr; 43,049.1 RPS</code>) and cut measured client <code>p95</code> by <strong>2.94&times;</strong> (<code>3.75 ms &rarr; 1.28 ms</code>) — without changing a single line of server code!</li>
<li><strong>Look at <code>gen_elu=100.0%</code> and <code>avg_elu=100.0%</code>:</strong> Remember the golden rule from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a>: whenever your load generator&#39;s CPU/ELU pegs near 100%, <em>you are measuring the generator&#39;s own bottleneck, not the server</em>. In Part B, <code>ab</code> (200,000 requests over 1.949 s after warm-up, with zero JSON parsing or scripting) reached <strong><code>102,607.36 RPS</code></strong> at <code>95% = 1 ms</code> — showing that the server still has plenty of headroom once the JSON-parsing burden is removed. Because <code>ab</code> skips JSON parsing, Modes 1–2 and <code>ab</code> are doing different amounts of work; the real reason k6 is built on <strong>Go</strong> is so Virtual Users run in parallel across multiple CPU cores (as Mode 1 &rarr; Mode 2 proved), <em>not</em> because Go fires raw HTTP faster than <code>ab</code>.</li>
</ul>

<h4>Demo 2: Measuring the flip side — what &quot;1 isolated JS VM per VU&quot; costs in RAM and startup time</h4>
<p>Because k6 gives each VU its own isolated JS runtime, developers migrating from Node.js often hit an unexpected RAM cliff: if you load and parse a large JSON/CSV test file at the top level (the <em>init</em> stage), <strong>every single VU duplicates that parsed object in memory</strong>! In <code>chay/perf-3-1-gioi-thieu/02-chi-phi-vu-runtime.mjs</code>, we isolate <code>10</code>, <code>30</code>, and <code>60</code> separate JS VM sandboxes (<code>node:vm</code>) calling a real LabFlow server on <code>127.0.0.1:19747</code> and compare two patterns:</p>
<ul>
<li><strong>Phase A (Anti-pattern — per-VU copy):</strong> every VU parses a ~1.2 MB JSON catalog (12,000 LabFlow records) inside its own isolated JS context.</li>
<li><strong>Phase B (Optimized — shared read-only dataset):</strong> in this Node simulation, the catalog is parsed once into a frozen read-only object (<code>Object.freeze</code>) and VUs only query indices into it. Note an important implementation difference: real k6&#39;s <code>SharedArray</code> (taught in full in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-5-auth-data">Lesson 3.5</a>) stores items in a <strong>serialized</strong> backing buffer in Go and deserializes an element on access — rather than sharing a frozen JS object across runtimes.</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-3-1-gioi-thieu/02-chi-phi-vu-runtime.mjs (core excerpt — isolated VM per VU)</span>
if (mode === &#39;per-vu-copy&#39;) {
  const ctx = vm.createContext({ rawJson, vuId: v + 1 });
  vm.runInContext(&#39;const myCatalog = JSON.parse(rawJson); function pickRoomId(i) { return myCatalog[(vuId * 37 + i) % myCatalog.length].id; }&#39;, ctx);
  vuContexts.push(ctx);
} else {
  const ctx = vm.createContext({ getShared: (idx) =&gt; sharedReadOnly[idx], sharedLen: sharedReadOnly.length, vuId: v + 1 });
  vm.runInContext(&#39;function pickRoomId(i) { return getShared((vuId * 37 + i) % sharedLen).id; }&#39;, ctx);
  vuContexts.push(ctx);
}</code></pre>

<p>Run Demo 2 on your machine:</p>
<pre><code class="language-bash">node chay/perf-3-1-gioi-thieu/02-chi-phi-vu-runtime.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, separate server on <code>127.0.0.1:19747</code>, single run — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Single run (numbers on your machine will differ)
Target: http://127.0.0.1:19747/api/rooms/:id | Isolated JS VM context per VU (fixture ~1.2 MB JSON)

=== PHASE A: ANTI-PATTERN — EVERY VU PARSES ITS OWN COPY IN INIT STAGE ===
per-vu-copy | VUs=10 | init=    51ms | heap_delta=+ 15.8 MB | total_rss= 81.8 MB | ok=40/40 | p95=8.07ms
per-vu-copy | VUs=30 | init= 141.7ms | heap_delta=+ 45.8 MB | total_rss=  118 MB | ok=120/120 | p95=8.39ms
per-vu-copy | VUs=60 | init= 279.1ms | heap_delta=+ 92.6 MB | total_rss=193.2 MB | ok=240/240 | p95=14.65ms

=== PHASE B: OPTIMIZED — SHARED READ-ONLY DATASET (SharedArray CONCEPT) ===
shared-ro   | VUs=10 | init=   2.3ms | heap_delta=+  1.9 MB | total_rss=   61 MB | ok=40/40 | p95=6.27ms
shared-ro   | VUs=30 | init=   6.7ms | heap_delta=+  5.6 MB | total_rss= 64.9 MB | ok=120/120 | p95=8.9ms
shared-ro   | VUs=60 | init=  13.1ms | heap_delta=+ 10.8 MB | total_rss= 72.8 MB | ok=240/240 | p95=9.63ms

=&gt; At 60 VUs: init time 279.1ms -&gt; 13.1ms (x21.3 faster), heap_delta +92.6 MB -&gt; +10.8 MB (RSS 193.2 MB -&gt; 72.8 MB)</div>

<p>Look at two crucial lessons inside that measurement: first, switching from per-VU duplication to a shared read-only store cut startup time by <strong>21.3&times;</strong> (<code>279.1 ms &rarr; 13.1 ms</code>) and slashed heap growth by <strong>~8.6&times;</strong> (<code>+92.6 MB &rarr; +10.8 MB</code>, total RSS <code>193.2 MB &rarr; 72.8 MB</code>) at just 60 VUs — imagine 2,000 VUs on a 4 GB runner! Second, notice that even in Phase B, 60 isolated JS contexts still grew heap linearly (<code>+1.9 MB &rarr; +5.6 MB &rarr; +10.8 MB</code>). Keep one important caveat in mind: this demo runs <code>node:vm</code> contexts inside a single V8 isolate on one thread, whereas real k6 runs a separate Go-based JS runtime per VU — <strong>the MB figures here only illustrate the linear growth trend with VU count; do NOT use them to budget RAM for real k6</strong>. In real k6, each VU runtime still carries its own memory slice (and <code>SharedArray</code> saves RAM by storing the dataset in serialized form rather than cloning parsed objects per VU), which is why one load-generator machine eventually hits RAM/CPU limits at high VU counts and requires horizontal scaling (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-6-phan-tan">Lesson 4.6</a>).</p>

<div class="callout warn"><p><strong>Measurement note for Demos 1, 2, and 3:</strong> Each script runs for only a few seconds (single run on one laptop where the server and generator still share the host CPU) so you can execute and verify it quickly. Read the numbers for <strong>order-of-magnitude architectural differences</strong> (3.47&times; generator RPS, 21.3&times; faster init / ~8.6&times; less heap, ~70&times; booking p95 drop) — never treat a single short loopback run as a production capacity benchmark. Real benchmarks need a separate load machine, proper warm-up, and the median of at least 3 runs (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a>).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming &quot;k6 uses JavaScript = k6 runs Node.js&quot;.</strong> A Node.js developer writes <code>import axios from &#39;axios&#39;;</code>, <code>import fs from &#39;node:fs&#39;;</code>, or a global counter <code>let totalBooked = 0;</code> expecting all VUs to share it. Two things break immediately: (1) <code>axios</code> and <code>node:fs</code> fail to load because k6 has no Node.js runtime — you must use k6&#39;s built-in modules (<code>k6/http</code>, <code>open()</code> in init stage, <code>k6/metrics</code>) or bundle pure-JS helpers; (2) a top-level JS variable is cloned per VU, so <code>totalBooked++</code> only counts inside <em>one</em> VU, not across the test. Use k6&#39;s built-in <code>Counter</code> metric (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-4-metric-tag">Lesson 3.4</a>) to aggregate across VUs.</p></div>

<h3>3. Installing and running k6: native package vs Docker (and why ab is not enough)</h3>
<p>Because k6 compiles into a single self-contained Go binary, installation takes less than a minute — with zero JVM setup, zero Python virtualenv conflicts, and zero <code>node_modules</code> bloat. You have two primary ways to run it: installing the <strong>native package</strong> directly on your OS, or running the official <strong>Docker image</strong> (<code>grafana/k6</code>).</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/docker/learn?lessonSlug=dk-2-1-docker-run">Docker 2.1 — docker run: the flags you use every day</a> and <a href="/courses/docker/learn?lessonSlug=dk-8-3-goi-nhau">Docker 8.3 — Containers talking to each other</a>: those lessons taught <code>--rm</code>, <code>-v</code>, <code>-e</code>, and Docker network isolation. <em>Quick refresher:</em> inside a container, <code>127.0.0.1</code> points to the container itself, not your laptop. Here we apply that directly to running <code>grafana/k6</code> cleanly against a local API without hitting <code>connection refused</code>.</p></div>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Native package (fastest for daily local dev)</div><div class="lz-nsub">macOS: <code>brew install k6</code> · Windows: <code>winget install k6 --source winget</code> (or <code>choco install k6</code>) · Debian/Ubuntu Linux: add Grafana&#39;s GPG key and APT repository first (running <code>sudo apt-get install k6</code> alone fails with <code>Unable to locate package</code> — see commands below or the official k6 docs). Zero Docker VM overhead, direct access to <code>127.0.0.1</code> and local files.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Official Docker image (identical version across teammates &amp; CI)</div><div class="lz-nsub">Look up the latest release tag on Docker Hub (for example, <code>grafana/k6:1.x.y</code>) and pin it instead of <code>:latest</code> so everyone runs the exact same k6 binary. Pipe simple scripts via <code>run - &lt; script.js</code>, or mount your folder with <code>-v &quot;$PWD&quot;:/work -w /work</code> whenever the script reads CSV/JSON files via <code>open()</code>!</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Custom extensions via xk6 (when you outgrow built-ins)</div><div class="lz-nsub">Need SQL drivers, Kafka producers, or custom protocols directly inside k6? Go&#39;s <code>xk6</code> builder compiles custom Go extensions into a single <code>k6</code> binary (we focus on standard built-ins first in Chapters 3–4).</div></div></div>
</div>

<p>Below are the exact commands you will run on your own macOS/Windows/Linux laptop (note: <strong>these commands are not executed on the authoring machine</strong> because neither <code>k6</code> nor Docker is installed in the authoring sandbox; equivalent measurement behavior is verified live in Demo 3 right below):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1a. Native install on macOS (Homebrew) and verify binary version</span>
brew install k6
k6 version

<span class="tok-comment"># 1b. Native install on Debian/Ubuntu Linux (must add GPG key + APT repo before apt-get install k6)</span>
sudo gpg -k
sudo gpg --no-default-keyring --keyring /usr/share/keyrings/k6-archive-keyring.gpg --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69
echo &quot;deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] https://dl.k6.io/deb stable main&quot; | sudo tee /etc/apt/sources.list.d/k6.list
sudo apt-get update &amp;&amp; sudo apt-get install k6

<span class="tok-comment"># 2. Run a local script against a local API (native k6 can reach 127.0.0.1 directly)</span>
k6 run -e BASE_URL=http://127.0.0.1:19748 k6/labflow-intro.js

<span class="tok-comment"># 3. Docker on macOS/Windows (look up latest release tag on Docker Hub, e.g. grafana/k6:1.x.y — NOT :latest)</span>
docker run --rm -i -e BASE_URL=http://host.docker.internal:19748 grafana/k6:1.x.y run - &lt; k6/labflow-intro.js

<span class="tok-comment"># 4. When your script loads local CSV/JSON files via open() / SharedArray (Lesson 3.5), stdin cannot see them:</span>
<span class="tok-comment">#    mount your working directory with -v &quot;$PWD&quot;:/work -w /work and pass the script path instead of &quot;run -&quot;</span>
docker run --rm -v &quot;$PWD&quot;:/work -w /work -e BASE_URL=http://host.docker.internal:19748 grafana/k6:1.x.y run k6/labflow-intro.js

<span class="tok-comment"># 5. On Linux hosts, add --add-host so host.docker.internal resolves to the host gateway</span>
docker run --rm -v &quot;$PWD&quot;:/work -w /work --add-host=host.docker.internal:host-gateway -e BASE_URL=http://host.docker.internal:19748 grafana/k6:1.x.y run k6/labflow-intro.js</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Running <code>docker run grafana/k6</code> against <code>http://localhost:3000</code> and getting <code>dial tcp 127.0.0.1:3000: connect: connection refused</code>.</strong> Inside the k6 container, <code>localhost</code> is the k6 container itself — where your Express/Spring Boot API is NOT listening! Always parameterize the target host via <code>__ENV.BASE_URL</code> and pass <code>http://host.docker.internal:&lt;port&gt;</code> (plus <code>--add-host=host.docker.internal:host-gateway</code> on Linux) — or attach k6 to the same Docker Compose network (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>). Also never run <code>grafana/k6:latest</code> in CI: a silent major upgrade can change metric names or defaults mid-sprint.</p></div>

<h4>Demo 3: Why ApacheBench (<code>ab</code>) gives a false green — and what a k6-style workflow catches immediately</h4>
<p>A common student question is: <em>&quot;I already have <code>ab</code> on macOS/Linux for free, and Demo 1 showed <code>ab</code> hit over 102,000 RPS! Why bother learning k6?&quot;</em> Let us prove the answer live on a mini LabFlow server (<code>chay/perf-3-1-gioi-thieu/03-ab-vs-kich-ban-k6.mjs</code>, port <code>127.0.0.1:19748</code>) with two endpoints: <code>GET /api/rooms</code> (fast) and <code>POST /api/bookings</code>. In <code>buggy</code> mode, <code>POST /api/bookings</code> has two realistic production flaws: (1) every 5th booking hits a <strong>24 ms</strong> synchronous stall, and (2) 5% of bookings return <strong>HTTP 200 OK</strong> with a silent business error <code>{&quot;ok&quot;:false,&quot;error&quot;:&quot;SLOT_CONFLICT&quot;}</code>.</p>
<ul>
<li><strong>Step 1 (<code>ab</code> on the buggy server):</strong> after a 5,000-request warm-up, hits <code>GET /api/rooms</code> with <code>ab -n 200000 -c 15 -k</code> (single static URL, Closed model, checks HTTP status only).</li>
<li><strong>Step 2 (k6-style 2-step journey BEFORE fix):</strong> runs an Open arrival rate (40 journeys/sec &times; 2 s = 80 journeys = 160 requests: <code>GET /api/rooms</code> &rarr; extract <code>roomId</code> &rarr; <code>POST /api/bookings</code>), checks both HTTP 200 <em>and</em> <code>body.ok === true</code>, and enforces two pre-locked SLO thresholds (<code>booking p95 &lt; 15.0 ms</code> and <code>biz_checks &gt;= 99.0%</code>), returning a simulated k6 threshold-failure exit code <code>99</code> on breach.</li>
<li><strong>Step 3 (Same k6-style journey AFTER fix):</strong> switches the server to <code>fixed</code> mode (removes the 24 ms sync stall and silent conflict) and re-runs the exact same test to prove Before &rarr; After verification.</li>
</ul>

<pre><code class="language-bash">node chay/perf-3-1-gioi-thieu/03-ab-vs-kich-ban-k6.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, separate server on <code>127.0.0.1:19748</code>, single run — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Single run (numbers on your machine will differ)
Target: http://127.0.0.1:19748 (LabFlow GET /api/rooms -&gt; POST /api/bookings)

=== STEP 1: ApacheBench (ab) ON BUGGY SERVER — SINGLE STATIC GET URL, CLOSED MODEL (after warm-up) ===
ab | Time taken for tests:   3.063 seconds
ab | Complete requests:      200000
ab | Failed requests:        0
ab | Requests per second:    65298.66 [#/sec] (mean)
ab | 50%      0
ab | 95%      0
ab | 99%      0
=&gt; ab looks 100% green, but NEVER called POST /api/bookings or checked body.ok!

=== STEP 2: k6-STYLE JOURNEY + CHECKS + THRESHOLDS ON BUGGY SERVER (BEFORE FIX) ===
Run A (buggy backend: sync 24ms stall + 5% silent HTTP-200 SLOT_CONFLICT):
  journeys=80 (40/s Open) | http_reqs=160 | http_failed=0.0% | biz_checks=76/80 (95.0%)
  booking_duration: p50=0.31ms | p95=24.47ms (SLO &lt;15.0ms: FAIL) | p99=25.20ms
  verdict: FAIL (simulated k6 exit_code=99)

=== STEP 3: SAME k6-STYLE JOURNEY AFTER BACKEND FIX (AFTER FIX) ===
Run B (fixed backend: no sync stall, 0% silent conflict):
  journeys=80 (40/s Open) | http_reqs=160 | http_failed=0.0% | biz_checks=80/80 (100.0%)
  booking_duration: p50=0.24ms | p95=0.35ms (SLO &lt;15.0ms: OK) | p99=0.52ms
  verdict: PASS (simulated k6 exit_code=0)</div>

<p>Look at how completely <code>ab</code> missed both bugs: over 200,000 requests (3.063 s after warm-up), it reported <code>65,298.66 RPS</code>, <code>95% = 0 ms</code>, and <code>Failed requests: 0</code> (and remember from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Lesson 2.2</a> that <code>ab</code> is also a Closed-model tool prone to coordinated omission). Meanwhile, Step 2 showed <code>http_failed=0.0%</code> (so even pure HTTP status codes looked clean!), yet the scripted journey caught <strong>both</strong> the <code>p95 = 24.47 ms</code> tail spike (while <code>p50</code> hid at <code>0.31 ms</code>!) and the 5% silent business failure (<code>biz_checks = 95.0%</code>), returning exit code <code>99</code> to fail CI automatically. After the fix in Step 3, <code>booking_duration p95</code> dropped <strong>~70&times;</strong> (<code>24.47 ms &rarr; 0.35 ms</code>) and <code>biz_checks</code> hit <code>100.0%</code> &rArr; <code>PASS (exit_code=0)</code>.</p>

<p>Here is what that exact same Open-model 40 journeys/sec journey looks like as a real <strong>Grafana k6</strong> preview script (<code>k6/labflow-intro.js</code> — <strong>not executed on the authoring machine</strong> because k6 is not installed here; equivalent behavior ran in Demo 3 above). It uses <code>scenarios</code> with the <code>constant-arrival-rate</code> executor (<code>rate: 40</code> per second) so it matches Demo 3&#39;s Open arrival model rather than a Closed VU loop (we will study executors in depth in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Lesson 4.1</a>, and dissect script lifecycle, <code>check()</code>, <code>sleep()</code>, and <code>thresholds</code> step by step in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-2-script-dau">Lesson 3.2</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Lesson 3.3</a>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// k6/labflow-intro.js (preview of real Grafana k6 Open-model syntax — run on your machine with k6 or Docker)</span>
import http from &#39;k6/http&#39;;
import { check } from &#39;k6&#39;;

const BASE_URL = __ENV.BASE_URL || &#39;http://127.0.0.1:19748&#39;;

export const options = {
  scenarios: {
    labflow_booking: {
      executor: &#39;constant-arrival-rate&#39;, <span class="tok-comment">// Open model (executors covered in Lesson 4.1)</span>
      rate: 40,
      timeUnit: &#39;1s&#39;,
      duration: &#39;10s&#39;,
      preAllocatedVUs: 10,
      maxVUs: 50,
    },
  },
  thresholds: {
    &#39;http_req_duration{step:booking}&#39;: [&#39;p(95)&lt;15&#39;],
    checks: [&#39;rate&gt;=0.99&#39;],
  },
};

export default function () {
  const listRes = http.get(&#96;&#36;{BASE_URL}/api/rooms&#96;, { tags: { step: &#39;rooms&#39; } });
  const rooms = listRes.json(&#39;rooms&#39;) || [];
  const roomId = rooms.length &gt; 0 ? rooms[0].id : 101;

  const bookRes = http.post(
    &#96;&#36;{BASE_URL}/api/bookings&#96;,
    JSON.stringify({ roomId, studentId: &#39;SE180001&#39;, slot: &#39;09:45&#39; }),
    { headers: { &#39;Content-Type&#39;: &#39;application/json&#39; }, tags: { step: &#39;booking&#39; } },
  );

  check(bookRes, {
    &#39;booking HTTP 200&#39;: (r) =&gt; r.status === 200,
    &#39;booking body.ok is true&#39;: (r) =&gt; r.json(&#39;ok&#39;) === true,
  });
}</code></pre>

<p><strong>What you will see when you run real <code>k6 run</code> on your machine:</strong> Because k6 is not installed in the authoring environment, we do not fabricate a terminal dump here — instead, know the key lines you will immediately see in k6&#39;s end-of-test summary table:</p>
<ul>
<li><code>checks</code>: overall pass/fail percentage across all <code>check()</code> assertions (with each named check listed above the metric summary).</li>
<li><code>http_req_duration</code> (and tagged sub-metrics like <code>http_req_duration{step:booking}</code>): end-to-end HTTP request latency summary (<code>avg</code>, <code>min</code>, <code>med</code>, <code>max</code>, <code>p(90)</code>, <code>p(95)</code>).</li>
<li><code>http_req_failed</code>, <code>http_reqs</code>, and <code>iterations</code>: HTTP-level failure ratio, total requests/sec, and completed journey iterations.</li>
<li><code>vus</code> / <code>vus_max</code> (plus <code>dropped_iterations</code> on arrival-rate executors if the generator could not allocate enough VUs to keep up with the target rate).</li>
<li><code>thresholds</code> status markers next to each constrained metric, paired with the process <strong>exit code</strong>: <code>0</code> when the run finishes cleanly and every threshold passes, or <strong><code>99</code></strong> when one or more thresholds fail (the exact signal CI pipelines like GitHub Actions use to fail a build automatically).</li>
</ul>
<p>We will read the full end-of-test summary line by line in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-2-script-dau">Lesson 3.2</a> and configure production-grade thresholds in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Lesson 3.3</a>.</p>

<h3>4. k6 OSS vs Grafana Cloud k6: what is free, what is paid, and when to choose which</h3>
<p>Think of <strong>k6 OSS</strong> (Open-Source Software) as owning a set of professional chef&#39;s knives in your own kitchen: completely free, 100% under your control, capable of cooking almost any dish you need. Think of <strong>Grafana Cloud k6</strong> as renting an industrial chain of central kitchens across multiple cities with built-in cameras, automatic taste-test comparisons across weeks, and zero dishes to wash — super convenient at large scale, but it costs money and requires sending your recipe (and network traffic) through an external service.</p>
<p>A common misconception among beginners is that k6 OSS is a crippled &quot;demo version&quot; and you must pay for Grafana Cloud k6 to unlock real features. <strong>False!</strong> The entire scripting engine — HTTP/WebSocket/gRPC, scenarios, Open/Closed executors (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Lesson 4.1</a>), checks, thresholds, custom metrics, CI execution, and Prometheus Remote Write export (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-4-xuat-so-lieu">Lesson 4.4</a>) — is <strong>100% free in k6 OSS</strong>. What Grafana Cloud k6 sells is <em>managed execution infrastructure and hosted analytics</em>.</p>

<table>
<thead>
<tr><th>Dimension</th><th>k6 OSS (Single-node CLI)</th><th>Self-hosted distributed (<code>k6-operator</code>)</th><th>Grafana Cloud k6 (Managed SaaS)</th></tr>
</thead>
<tbody>
<tr><td><strong>Cost model</strong></td><td>Free open-source binary (you only pay for the machine running it)</td><td>Free open-source operator (you pay for your Kubernetes cluster &amp; ops time)</td><td>Commercial SaaS (usage-based plans; check official Grafana pricing for current tiers)</td></tr>
<tr><td><strong>Where load runs</strong></td><td>Your laptop, a dedicated VPS, or a CI runner</td><td>Multiple pods inside your own Kubernetes cluster (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-6-phan-tan">Lesson 4.6</a>)</td><td>Grafana-managed global load zones (US, EU, Asia, etc.) or Private Load Zones</td></tr>
<tr><td><strong>Load ceiling</strong></td><td>From a few thousand to tens of thousands of RPS on one well-sized box depending on script complexity (keep generator CPU below roughly 80% per k6 docs&#39; tuning/hardware guidance — a rule of thumb, not measured here — and watch ports/RAM)</td><td>Very high — scales horizontally across K8s nodes</td><td>Very high — multi-region distributed load with zero load-gen ops</td></tr>
<tr><td><strong>History &amp; trend UI</strong></td><td>Terminal summary by default; DIY storage via Prometheus + Grafana OSS (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>)</td><td>Same DIY Prometheus/Grafana stack</td><td>Built-in run history, side-by-side trend comparison, team sharing, scheduled runs</td></tr>
<tr><td><strong>Private staging access</strong></td><td>Trivial — runs directly inside your VPC/LAN/laptop</td><td>Runs inside your own cluster network</td><td>Requires Private Load Zones or tightly locked IP allowlists (never expose staging raw!)</td></tr>
<tr><td><strong>Best fit</strong></td><td>Students, LabFlow, cuongthai.com, local dev, PR smoke tests in CI, most small/mid teams</td><td>Teams already running Kubernetes who need high scale inside private networks</td><td>Teams needing multi-region global traffic, executive trend dashboards, and zero load-gen maintenance</td></tr>
</tbody>
</table>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Start with k6 OSS</span><span class="lz-d">Write scripts in Git, run locally and on dedicated staging, stream to Prometheus + Grafana OSS. Covers most day-to-day backend teams&#39; work.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Check generator health</span><span class="lz-d">Monitor generator CPU/RAM/ports. As long as one k6 box stays below roughly 80% CPU (per k6 docs&#39; tuning/hardware recommendation — a rule-of-thumb guideline, not measured in this lesson) and hits your target RPS, stay single-node OSS.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Outgrew one machine?</span><span class="lz-d">If you need tens of thousands of VUs or multi-region traffic, pick between self-hosted <code>k6-operator</code> (if you already run <a href="/courses/kubernetes">Kubernetes</a>) or Grafana Cloud k6.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Lock network security</span><span class="lz-d">Never open internal staging publicly just to feed Cloud k6 — use Private Load Zones or strict IP allowlists + synthetic test data.</span></div>
</div>

<div class="note-ct"><strong>cuongthai.com &amp; LabFlow reality check:</strong> cuongthai.com runs Cloudflare &rarr; nginx &rarr; Docker Compose on a single <strong>6 GB RAM VPS</strong> (Next.js + Express + PostgreSQL + Redis), and LabFlow is a student/OJT-scale backend. For both systems, <strong>100% free k6 OSS</strong> (running from a separate laptop or cheap test VPS + Prometheus/Grafana OSS from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>) has far more load power than a single VPS target can ever absorb. Also remember cuongthai.com&#39;s real <strong>02/07/2026</strong> incident (an incomplete build went live without <code>/api/v1/gifs</code>, returning <code>404</code> &rArr; fixed by adding an automated post-deploy smoke test) and <strong>10/10/2026</strong> incident (running local dev/test against real Cloudflare R2 keys left <code>98</code> junk test files on the production bucket and sent real emails that bounced): before pointing k6 OSS — or any cloud runner — at an environment, always verify sandboxed storage/email and run a tiny smoke script first!</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Punching a public hole into internal staging so Grafana Cloud k6 can reach it.</strong> A team signs up for a cloud load-test trial, realizes their staging API sits behind a private VPN, and temporarily exposes staging on a public IP without authentication or WAF so cloud runners can hit it. Automated Internet scanners find open staging servers in minutes — and if staging holds copied user data or weak test passwords, you just turned a load test into a data breach. Either run k6 OSS inside your private network, use Private Load Zones, or enforce strict IP allowlists + mutual auth headers + zero real PII.</p></div>

<h3>5. &quot;What if…?&quot;, real-world lessons, and the attacker&#39;s angle</h3>
<p>Before moving to your first full k6 script in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-2-script-dau">Lesson 3.2</a>, test your mental model against three everyday &quot;What if…?&quot; situations:</p>
<ol>
<li><strong>What if my LabFlow k6 script needs an npm helper package (like a fake-data generator or a JWT helper)?</strong> First check k6&#39;s built-in modules (<code>k6/http</code>, <code>k6/crypto</code>, <code>k6/encoding</code>, <code>k6/metrics</code>) — they run in compiled Go and are far faster than JS libraries. If you truly need a pure-JavaScript npm package (one that does <em>not</em> import <code>node:fs</code>, <code>node:net</code>, or <code>node:http</code>), bundle your script with a bundler like <code>esbuild</code> into a single JS file before passing it to <code>k6 run</code>.</li>
<li><strong>What if my teammate uses Windows + Docker while I use macOS + Homebrew — will our scripts diverge?</strong> Only if you hardcode <code>http://localhost:3000</code> inside the script or float on <code>:latest</code>. Parameterize <code>const BASE_URL = __ENV.BASE_URL || &#39;http://127.0.0.1:3000&#39;;</code>, pin the exact k6 version in your README and CI workflow, and both native macOS and Docker Linux/Windows run the exact same file identically.</li>
<li><strong>What if my boss asks me to simulate 50,000 concurrent users from my MacBook before a flash sale?</strong> Point to Demo 1 and Demo 2: a single laptop will saturate its own CPU (<code>gen_elu = 100%</code>), RAM (per-VU JS VMs), and ephemeral TCP ports long before 50,000 VUs, producing fake latency numbers. You must either narrow the test to realistic single-service capacity (per-instance RPS) or scale the generator horizontally using distributed OSS / <code>k6-operator</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-6-phan-tan">Lesson 4.6</a>) or Grafana Cloud k6.</li>
</ol>

<p><strong>Real-world lessons that explain k6&#39;s design:</strong></p>
<ul>
<li><strong>HealthCare.gov (01/10/2013) &amp; Ticketmaster (15/11/2022):</strong> HealthCare.gov suffered severe failures right at launch, and Ticketmaster experienced overload during its presale (stated qualitatively per verified records, without attributing unverified root causes). Together they reinforce why modern teams keep k6 scripts in Git alongside API routes and enforce SLO thresholds in CI rather than treating load verification as a late, disconnected step.</li>
<li><strong>cuongthai.com (18/08/2026 &amp; 10/10/2026):</strong> On <strong>18/08/2026</strong>, building the backend with the wrong base image (Alpine/musl instead of glibc for Prisma) passed build and deploy yet crashed production with <code>502</code> for ~7 minutes — a sharp reminder to pin exact container images and run an automated post-deploy smoke test (k6 smoke takes seconds!). On <strong>10/10/2026</strong>, live credentials during local tests polluted production R2 with 98 junk files and triggered bounced emails — proving why every load-test environment must sandbox external side effects (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>).</li>
</ul>

<p><strong>The attacker&#39;s angle — how load-testing scripts go wrong security-wise (and how to defend):</strong></p>
<ul>
<li><strong>Leaking secrets inside Git-committed k6 scripts:</strong> Because k6 scripts live right in your repository like normal JS files, hurried developers paste staging JWTs, admin passwords, API keys, or Grafana Cloud tokens (<code>K6_CLOUD_TOKEN</code>) directly into <code>script.js</code> and push to GitHub. <em>Defense:</em> never hardcode credentials — inject every secret via environment variables (<code>__ENV.API_TOKEN</code>) backed by GitHub Actions Secrets, and enable secret scanning on your repo.</li>
<li><strong>Abusing k6 OSS as an unauthorized Layer-7 flood tool:</strong> A single laptop running k6&#39;s Go core can easily fire thousands of HTTP requests per second. Pointing k6 at a competitor&#39;s site, a school portal, or any server without written permission is legally indistinguishable from a Denial-of-Service attack (review <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>; traffic defense will be covered in depth in <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a>). <em>Defense:</em> run demos strictly against <code>127.0.0.1</code> or your own authorized staging hosts, and enforce a host allowlist guard at the top of company k6 scripts so nobody accidentally passes a production URL.</li>
<li><strong>PII leakage into cloud result storage:</strong> Sending raw customer emails, tokens, or personal IDs inside URL paths or custom k6 tags pushes PII straight into Prometheus or Grafana Cloud dashboards. <em>Defense:</em> use synthetic test accounts only and never put raw secrets or user identifiers into metric tags (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-4-metric-tag">Lesson 3.4</a>).</li>
</ul>

<h3>6. How real companies do it</h3>
<p>At product companies and large outsourcing firms (like FPT Software projects for enterprise clients), Grafana k6 is not a solo script sitting on one engineer&#39;s Desktop — it follows a disciplined engineering workflow:</p>
<ol>
<li><strong>Load tests live in Git (<code>tests/perf/</code>) and pass Pull Request review:</strong> Backend developers and QA/performance engineers review k6 scripts together — checking for realistic user journeys, proper <code>__ENV</code> parameterization, zero hardcoded tokens, and clean teardown.</li>
<li><strong>Approved test charter &amp; staging notice before heavy runs:</strong> Before firing a load, stress, or soak test on shared staging, the owner posts the target RPS, duration, and abort contact in the team channel so QA and frontend devs do not waste hours debugging &quot;why staging suddenly slowed down.&quot;</li>
<li><strong>Two-speed CI strategy (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Lesson 4.5</a>):</strong> Every Pull Request triggers a lightweight k6 <strong>smoke test</strong> (1–5 VUs, 30 seconds) with SLO thresholds in <a href="/courses/github-actions">GitHub Actions</a> (see <a href="/courses/github-actions/learn?lessonSlug=ga-0-1-may-toi-chay-duoc">GitHub Actions 0.1</a>) to catch broken routes and gross regressions; full load/soak runs execute nightly or pre-release on dedicated staging hardware so shared CI runners do not distort latency.</li>
<li><strong>Before/After performance report sent to the Tech Lead:</strong> No PR claiming &quot;optimized booking API&quot; gets merged on intuition — the author attaches exact k6 before/after <code>p50/p95/p99</code>, RPS, error rate, and commit SHA alongside server CPU/DB metrics from Grafana.</li>
<li><strong>OSS first, Cloud/distributed when justified:</strong> Most teams start with free k6 OSS + existing Prometheus/Grafana; they upgrade to self-hosted <code>k6-operator</code> or Grafana Cloud k6 only when single-node generator CPU approaches or exceeds the ~80% rule-of-thumb ceiling from k6&#39;s tuning/hardware docs (not measured in this lesson) or leadership requires multi-region test zones and long-term cross-release trend comparisons.</li>
</ol>

<h3>7. What interviewers will ask</h3>
<ol>
<li><strong>[Intern / Fresher] &quot;Grafana k6 scripts are written in JavaScript — so does k6 run on Node.js? Can I <code>import axios</code> or <code>fs</code> inside a k6 test?&quot;</strong><br>
<em>Model answer:</em> No. k6&#39;s core engine is written in compiled Go, and each Virtual User executes JavaScript inside an embedded Go-based JS runtime — not Node.js. Therefore Node-specific modules like <code>node:fs</code> or <code>axios</code> do not work out of the box; instead you use k6&#39;s native modules like <code>k6/http</code> and <code>open()</code>.<br>
<em>Follow-up &quot;why&quot;:</em> &quot;Why did the k6 authors build the core in Go instead of just using Node.js?&quot; &rarr; Because a single Node.js event loop saturates one CPU core quickly under heavy HTTP + JSON checking (inflating client-side latency), whereas Go schedules thousands of goroutines natively across all CPU cores with efficient compiled networking.<br>
<em>Common mistake:</em> Saying &quot;yes, k6 is an npm package you install with <code>npm install k6</code> and run on Node.&quot;</li>
<li><strong>[Junior · 1–2 years] &quot;We already have ApacheBench (<code>ab</code>) installed on every server for free. Why spend time setting up k6?&quot;</strong><br>
<em>Model answer:</em> <code>ab</code> only hammers one static URL using a Closed workload model (prone to coordinated omission) and only looks at HTTP status codes. It cannot run multi-step user journeys (login &rarr; list &rarr; book), validate JSON business payloads (catching HTTP-200 silent errors), model Open arrival rates, or enforce declarative SLO thresholds that fail CI cleanly. k6 does all of those as reviewable code in Git.<br>
<em>Follow-up &quot;why&quot;:</em> &quot;When is <code>ab</code> (or <code>wrk</code>/<code>hey</code>) still useful?&quot; &rarr; Quick 5-second sanity checks on a single stateless GET endpoint or reverse-proxy micro-benchmarks (covered in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-3-cong-cu-nho">Lesson 5.3</a>).<br>
<em>Common mistake:</em> Answering &quot;because k6 has prettier output&quot; without mentioning Open vs. Closed models, multi-step journeys, business checks, or CI thresholds.</li>
<li><strong>[Mid · 2–3 years] &quot;What networking and reproducibility bugs happen when developers run k6 via Docker locally vs. in CI, and how do you prevent them?&quot;</strong><br>
<em>Model answer:</em> First, targeting <code>http://localhost:&lt;port&gt;</code> inside a k6 container fails with <code>connection refused</code> because <code>localhost</code> is the container itself; you fix this by reading <code>__ENV.BASE_URL</code> and passing <code>host.docker.internal</code> (plus <code>--add-host=host.docker.internal:host-gateway</code> on Linux) or using a shared Compose network. Second, floating on <code>grafana/k6:latest</code> causes silent version drift between laptops and CI; always pin an explicit release tag.<br>
<em>Follow-up &quot;why&quot;:</em> &quot;Why shouldn&#39;t you trust absolute RPS numbers from Docker Desktop on a macOS laptop?&quot; &rarr; Because Docker Desktop runs inside a Linux VM sharing CPU/RAM with the host and other apps; treat laptop runs as relative before/after comparisons only.<br>
<em>Common mistake:</em> Suggesting <code>--network host</code> blindly as a universal fix (it does not map host localhost the same way on macOS/Windows Docker Desktop VMs).</li>
<li><strong>[Senior / SRE · 3+ years] &quot;When do you keep k6 OSS self-managed versus adopting distributed runs or Grafana Cloud k6, and what risks do you watch for when scaling VUs?&quot;</strong><br>
<em>Model answer:</em> Keep single-node k6 OSS as long as the load generator stays below roughly 80% CPU (rule-of-thumb guideline from k6&#39;s tuning/hardware docs, not measured in this lesson) with healthy RAM and meets target RPS — it is free, simple, and runs safely inside private networks. Move to self-hosted <code>k6-operator</code> (if you already operate Kubernetes) or Grafana Cloud k6 when you need multi-region origin traffic, tens of thousands of VUs exceeding one host, or managed cross-release trend analytics. When scaling VUs, watch per-VU JS VM memory (never duplicate large fixtures in init; use <code>SharedArray</code>), ephemeral ports, and never expose private staging publicly without Private Load Zones or strict IP allowlists.<br>
<em>Follow-up &quot;why&quot;:</em> &quot;How do you verify a high-VU k6 run wasn&#39;t bottlenecked by k6 itself?&quot; &rarr; Monitor generator host CPU, RAM, file descriptors, and k6&#39;s <code>dropped_iterations</code> / VU utilization metrics alongside target metrics.<br>
<em>Common mistake:</em> Assuming k6 OSS lacks core scripting/executor features and requires Cloud k6 just to run scenarios or export to Prometheus.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li><strong>Measure generator bottleneck (Demo 1):</strong> Run <code>node chay/perf-3-1-gioi-thieu/01-loi-da-luong-vs-don-luong.mjs</code> on your machine. Next, temporarily change <code>WORKER_COUNT</code> from <code>4</code> to <code>2</code>, re-run, and compare RPS and <code>p95</code> across <code>1</code>, <code>2</code>, and <code>4</code> workers vs. <code>ab</code> (restore <code>WORKER_COUNT = 4</code> afterward).</li>
<li><strong>Measure per-VU JS VM memory cost (Demo 2):</strong> Run <code>node chay/perf-3-1-gioi-thieu/02-chi-phi-vu-runtime.mjs</code>. Note the exact <code>init</code> time and <code>heap_delta</code> ratio between <code>per-vu-copy</code> and <code>shared-ro</code> at <code>VUs=60</code>, then estimate how much RAM <code>per-vu-copy</code> would consume at <code>600</code> VUs!</li>
<li><strong>Catch the false green (Demo 3):</strong> Run <code>node chay/perf-3-1-gioi-thieu/03-ab-vs-kich-ban-k6.mjs</code>. Inspect why Step 1 (<code>ab</code>) showed <code>0</code> failures while Step 2 triggered <code>exit_code=99</code>. Try tightening the <code>SLO_P95_MS</code> constant from <code>15.0</code> to <code>0.1</code> ms briefly to see Step 3 fail too, then restore <code>15.0</code>.</li>
<li><strong>Install k6 on your own machine (optional if you have Homebrew/Winget/Docker):</strong> Install <code>k6</code> natively (<code>brew install k6</code> on macOS) or pull a pinned <code>grafana/k6</code> Docker tag, run <code>k6 version</code>, and record the tool version + Demo 1–3 numbers into your LabFlow <code>perf-log.md</code> (started in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lab 0.4</a> and updated in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-6-lab">Lab 2.6</a>) to prepare for <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-2-script-dau">Lesson 3.2</a>.</li>
</ol>
<p><strong>Done when:</strong> All three scripts under <code>chay/perf-3-1-gioi-thieu/</code> run cleanly with <code>0</code> unexpected crashes, you have logged your machine&#39;s exact before/after ratios for Demo 1 (parallel gain), Demo 2 (init &amp; heap drop), and Demo 3 (<code>exit_code=99 &rarr; 0</code>) in <code>perf-log.md</code>, and you can explain in 3 sentences why k6 is NOT Node.js and when you do (or do not) need Grafana Cloud k6.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Grafana k6</span><span class="v">Open-source, developer-first load-testing CLI launched by Load Impact (2017) and acquired by Grafana Labs (2021).</span></div>
<div class="kv"><span class="k">Virtual User (VU)</span><span class="v">A simulated concurrent user running its own Go goroutine and isolated embedded JavaScript runtime inside k6.</span></div>
<div class="kv"><span class="k">Go Core Engine</span><span class="v">Compiled multi-core Go runtime inside k6 that handles networking, TLS, executors, and metric aggregation efficiently.</span></div>
<div class="kv"><span class="k">Embedded JS Runtime</span><span class="v">Lightweight JavaScript VM built inside k6 (not Node.js) that runs your test script per VU without Node built-ins like <code>fs</code>.</span></div>
<div class="kv"><span class="k">Load Testing as Code</span><span class="v">Writing performance tests in version-controlled code (Git) reviewed in PRs and enforced automatically in CI via SLO thresholds.</span></div>
<div class="kv"><span class="k">k6 OSS vs. Grafana Cloud k6</span><span class="v">Free self-run k6 binary (full scripting/executors/Prometheus export) vs. managed SaaS adding distributed global load zones and hosted trend analytics.</span></div>
<div class="kv"><span class="k">host.docker.internal</span><span class="v">Special DNS name letting a containerized k6 runner reach an API listening on your host machine instead of looping back to the container&#39;s own <code>localhost</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><strong>Origin &amp; mission:</strong> Load Impact launched open-source k6 in <strong>2017</strong> to bring load testing into Git as code; <strong>Grafana Labs acquired k6 in 2021</strong> to connect active load generation directly with Prometheus, Loki, and Grafana dashboards.</li>
<li><strong>Go core + JS scripts &ne; Node.js:</strong> k6 compiles networking, goroutines, and metrics in multi-core Go while executing JS in an isolated embedded VM per VU — so Node modules (<code>fs</code>, <code>axios</code>) do not run natively, and Demo 1 proved why parallel execution prevents generator saturation.</li>
<li><strong>Per-VU memory discipline:</strong> Because each VU owns an isolated JS VM, duplicating large test fixtures in the init stage balloons RAM and startup time (Demo 2 illustrates that linear V8 trend: <code>279.1 ms &rarr; 13.1 ms</code> and <code>+92.6 MB &rarr; +10.8 MB</code> when shared; real k6&#39;s <code>SharedArray</code> stores data in serialized form).</li>
<li><strong>Native vs. Docker installation:</strong> Use native packages (<code>brew</code>/<code>winget</code>, or add Grafana&#39;s GPG key &amp; APT repo before <code>apt-get install k6</code>) for fast local runs, or a <em>pinned</em> <code>grafana/k6:1.x.y</code> Docker tag for team/CI parity — mount <code>-v &quot;$PWD&quot;:/work -w /work</code> when scripts call <code>open()</code>, always parameterize <code>__ENV.BASE_URL</code>, and use <code>host.docker.internal</code> when calling host services from Docker.</li>
<li><strong>Beyond <code>ab</code>:</strong> ApacheBench only benchmarks a single static URL in a Closed model and misses silent HTTP-200 business bugs and tail latency inside multi-step journeys (Demo 3: <code>ab</code> green vs. k6-style workflow catching both bugs and exiting <code>99</code>).</li>
<li><strong>OSS first, Cloud when needed:</strong> k6 OSS includes the entire scripting and executor engine for free (plenty for LabFlow and cuongthai.com); adopt distributed <code>k6-operator</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-6-phan-tan">Lesson 4.6</a>) or Grafana Cloud k6 only when single-host load capacity or multi-region history truly demands it — and never expose internal staging raw.</li>
</ul>

<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Official Documentation</span><span class="lc-sub">Primary reference for k6 installation (native &amp; Docker), JavaScript runtime compatibility, CLI flags, scenarios, thresholds, and OSS vs. Cloud features.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 — Open and Closed Workload Models</span><span class="lc-sub">Official guide connecting Chapter 2&#39;s workload theory directly to k6&#39;s VU-based and arrival-rate executors.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Apache HTTP Server — ab (ApacheBench) Manual</span><span class="lc-sub">Official reference for the native C single-URL benchmarking tool used in Demos 1 and 3, clarifying its flags and scope.</span></span>
</a>
<a class="link-card" href="https://jmeter.apache.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Apache JMeter Official Site</span><span class="lc-sub">Reference for the classic 1998 JVM load-testing tool that defined the GUI/XML era (covered in depth in Lesson 5.1).</span></span>
</a>
<a class="link-card" href="https://docs.gatling.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Gatling Official Documentation</span><span class="lc-sub">Reference for the JVM-based load-testing-as-code alternative popular in Java/Spring Boot teams (covered in Lesson 5.2).</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Explains the Four Golden Signals that Grafana k6 client metrics pair with on a unified Grafana observability dashboard.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.1 · k6 căn bản</span>
<h2>Vì sao đội hiện đại viết bài đo tải như viết code ứng dụng — và cách Grafana k6 ghép lõi Go với kịch bản JavaScript</h2>
<p class="lead">Ở Chương 2, bạn đã thiết kế trọn vẹn bản kế hoạch đo tải (Test Charter) cho LabFlow: chọn loại test (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-1-loai-test">Bài 2.1</a>), mô hình tải Mở so với Đóng (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Bài 2.2</a>), hành trình nhiều bước giống thật (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-3-kich-ban">Bài 2.3</a>), ngưỡng đạt/không đạt lấy từ SLO (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Bài 2.4</a>) và độ tương đương môi trường staging (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-5-moi-truong">Bài 2.5</a>). Giờ bạn cần một công cụ tạo tải thực chiến để biến bản kế hoạch đó thành mã nguồn chạy lặp lại được trong Git. Học xong bài này, bạn sẽ hiểu hành trình <strong>Grafana k6</strong> từ Load Impact (2017) tới Grafana Labs (2021), chứng minh trực tiếp vì sao kiến trúc <strong>lõi Go + JavaScript nhúng</strong> của nó <em>KHÔNG phải Node.js</em> (và tự đo được cả thông lượng đa luồng lẫn chi phí RAM của từng người dùng ảo ngay trên máy), cài đặt và chạy k6 bằng gói gốc hoặc Docker mà không dính bẫy mạng <code>localhost</code>, nhìn tận mắt vì sao ApacheBench (<code>ab</code>) cho kết quả &quot;xanh giả&quot; trong khi quy trình kiểu k6 bắt lỗi ngay lập tức, và phân biệt rạch ròi khi nào dùng <strong>k6 OSS</strong> (bản mã nguồn mở) hay <strong>Grafana Cloud k6</strong>.</p>

<h3>1. Từ Load Impact (2017) tới Grafana k6 (2021): vì sao công cụ này ra đời</h3>
<p>Hãy hình dung một <strong>quán phở giờ trưa</strong> sắp mở đợt khuyến mãi cuối tuần. Có hai cách tổ chức buổi tổng duyệt bếp. Cách cũ: hai ngày trước giờ mở bán, một thanh tra bên ngoài mang tới một tập hồ sơ giấy vẽ tay dày cộp; mỗi lần bếp đổi công thức nước dùng hay thêm món quẩy mới, chẳng ai buồn sửa tập hồ sơ đó cho tới sát đêm khai trương — thành ra chỉ khi khách đã xếp hàng chật ngoài cửa thì bếp mới vỡ trận. Cách hiện đại: bảng kiểm tổng duyệt nằm ngay trong cuốn sổ công thức chung của bếp; hễ đầu bếp sửa một món, cả nhóm duyệt lại cùng nhau rồi chạy thử nhanh 2 phút và phát hiện chỗ nghẽn ngay trong chiều hôm đó.</p>
<p>Bước chuyển ấy chính là câu chuyện ra đời của công cụ đo tải hiện đại. Sau khi <strong>Apache JMeter</strong> xuất hiện năm <strong>1998</strong>, phần lớn công cụ phổ biến thời đó dựa vào giao diện đồ hoạ (GUI) và tệp XML khổng lồ (dù sau này cũng có những công cụ viết kịch bản dạng mã trên JVM như <strong>Gatling</strong> — xem <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-2-gatling">Bài 5.2</a>). Lập trình viên rất ngại đọc thay đổi (diff) trên hàng nghìn dòng XML trong Pull Request, nên việc đo tải thường bị đẩy thành một khâu QA tách biệt sát ngày ra mắt — lúc đó có phát hiện nút thắt kiến trúc cũng khó kịp sửa. Khi hệ thống web phình to, những sự cố gây chú ý lớn — như <strong>HealthCare.gov</strong> gặp sự cố nặng ngay ngày mở cửa <strong>01/10/2013</strong> hay <strong>Ticketmaster</strong> bị quá tải khi mở bán vé ngày <strong>15/11/2022</strong> — cho thấy rủi ro lớn ra sao khi năng lực chịu tải không được kiểm chứng liên tục trước làn sóng người dùng thật. k6 đẩy hẳn sang cách làm dạng mã (Load Testing as Code), ưu tiên cho lập trình viên.</p>
<p>Năm <strong>2017</strong>, công ty kiểm thử hiệu năng Thuỵ Điển <strong>Load Impact</strong> (vốn nổi tiếng với dịch vụ đo tải trên mây) đã ra mắt <strong>k6</strong> dưới dạng công cụ dòng lệnh (CLI) mã nguồn mở hướng tới lập trình viên, xoay quanh triết lý <strong>Load Testing as Code</strong> (kiểm thử tải dưới dạng mã nguồn): bạn viết kịch bản bằng <strong>JavaScript</strong> gọn gàng, lưu trong Git ngay cạnh mã API, duyệt mã qua Pull Request, và tự động cho đỏ CI (tích hợp liên tục) nếu vi phạm ngưỡng SLO (Service Level Objective — mục tiêu mức dịch vụ). Đến năm <strong>2021</strong>, <strong>Grafana Labs</strong> mua lại k6 và đưa nó vào hệ sinh thái quan sát Grafana (từ đó mang tên <strong>Grafana k6</strong>). Thương vụ này cực kỳ có ý nghĩa: bản thân công cụ tạo tải chỉ nhìn thấy triệu chứng <em>bên ngoài quán</em> (&quot;p95 vọt lên 900 ms&quot;); khi ghép k6 với Prometheus, Loki và bảng theo dõi Grafana, kỹ sư đặt đường tải phía khách ngay đè lên CPU máy chủ, truy vấn PostgreSQL và dòng log trên cùng một trục thời gian.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-10-1-danh-cho-ai">Observability 10.1 — Cái bảng này dành cho ai?</a> và <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-15-2-loki-grafana">Đọc &amp; làm chủ Log A–Z 15.2 — Bộ lab 1: Grafana Loki + Alloy + Grafana bằng Docker Compose</a>: các bài đó đã dạy cách dùng Grafana dựng bảng xem chỉ số (metrics) và log phía máy chủ. <em>Nhắc nhanh:</em> Grafana là lớp hiển thị chung nối chỉ số Prometheus với log Loki. Ở Chương 3 này, ta lắp nốt nửa chủ động còn thiếu — <strong>Grafana k6</strong> làm máy phát tải lập trình được nối thẳng vào hệ sinh thái đó.</p></div>
<p>Cách đẩy số liệu trực tiếp k6 &rarr; Prometheus &rarr; Grafana sẽ được hướng dẫn chi tiết ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-4-xuat-so-lieu">Bài 4.4</a>.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1998</span><span class="lz-t">Kỷ nguyên GUI &amp; XML (JMeter)</span><span class="lz-d">Mạnh mẽ và vẫn phổ biến ở doanh nghiệp lớn (xem <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-1-jmeter">Bài 5.1</a>), nhưng tệp XML khó duyệt diff trong Git và mô hình luồng JVM nặng khiến việc đo tải hay bị dồn sát ngày phát hành.</span></div>
<div class="lz-step"><span class="lz-k">2017</span><span class="lz-t">Load Impact ra mắt k6 OSS</span><span class="lz-d">Công cụ CLI mã nguồn mở kết hợp lõi Go biên dịch với kịch bản JavaScript — thiết kế ngay từ đầu cho dev, Git review và tự động hoá CI.</span></div>
<div class="lz-step"><span class="lz-k">2021</span><span class="lz-t">Grafana Labs mua lại k6</span><span class="lz-d">Trở thành Grafana k6, gắn chặt tạo tải chủ động với hệ sinh thái quan sát của Grafana (Prometheus, Loki, Tempo, Grafana Cloud).</span></div>
<div class="lz-step"><span class="lz-k">Hiện tại</span><span class="lz-t">Đo độ tin cậy liên tục</span><span class="lz-d">Cùng một kho Git chứa mã API, unit test và kịch bản k6; ngưỡng SLO chặn PR lỗi hiệu năng còn bảng Grafana đối chiếu ngay nút thắt backend.</span></div>
</div>

<table>
<thead>
<tr><th>Chiều so sánh</th><th>Đo tải tách rời kiểu cũ</th><th>Quy trình hướng lập trình viên với Grafana k6</th></tr>
</thead>
<tbody>
<tr><td><strong>Định dạng bài test</strong></td><td>Bấm chuột trên GUI rồi lưu tệp XML dài hàng nghìn dòng</td><td>Tệp JavaScript dễ đọc (hoặc TypeScript biên dịch sang JS) nằm trong Git</td></tr>
<tr><td><strong>Duyệt mã (Code review)</strong></td><td>Gần như không thể đọc diff logic trong Pull Request</td><td>Duyệt PR y hệt mã backend ngay khi thêm/sửa route API</td></tr>
<tr><td><strong>Thời điểm chạy</strong></td><td>Vài tháng một lần, sát giờ ra mắt</td><td>Chạy smoke nhanh mỗi PR (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Bài 4.5</a>) + chạy tải đầy đủ theo lịch trên staging</td></tr>
<tr><td><strong>Kết luận Đạt / Không đạt</strong></td><td>Mở biểu đồ nhìn bằng mắt rồi đoán &quot;trông cũng ổn&quot;</td><td>Khai báo ngưỡng SLO (threshold), vi phạm thì thoát mã khác 0 tự động (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Bài 3.3</a>)</td></tr>
<tr><td><strong>Nối với giám sát</strong></td><td>Báo cáo PDF gửi email vài ngày sau</td><td>Đẩy số liệu trực tiếp sang Prometheus/Grafana đặt cạnh chỉ số máy chủ</td></tr>
</tbody>
</table>

<h3>2. Bên trong k6: lõi Go + JavaScript nhúng — và vì sao k6 KHÔNG phải Node.js</h3>
<p>Đây là cú bất ngờ lớn nhất với mọi lập trình viên Node.js lần đầu chạm vào k6: <strong>k6 chạy kịch bản viết bằng JavaScript, nhưng k6 KHÔNG chạy trên Node.js!</strong> Hãy liên tưởng k6 giống như một <strong>chiếc xe đua có khung gầm và động cơ chế tạo bằng Go, nhưng lắp vô-lăng JavaScript quen thuộc</strong>. Bạn cầm lái bằng cú pháp JavaScript mà mình đã quá rành từ Express/Next.js, còn toàn bộ phần cơ khí nặng đô bên dưới — mở hàng nghìn kết nối TCP/TLS, điều phối Người dùng ảo (VU — Virtual User) chạy song song trên mọi nhân CPU, giữ nhịp mô hình tải Mở và tính phân vị độ trễ — đều chạy bằng mã <strong>Go</strong> biên dịch trực tiếp ra mã máy.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/nodejs/learn?lessonSlug=nodejs-2-2-event-loop">Node.js 2.2 — Event loop, đi qua từng pha</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-2-5-worker-threads">Node.js 2.5 — Đưa việc nặng ra khỏi event loop</a>: hai bài đó đã giải thích vì sao một tiến trình Node.js chạy JavaScript trên một luồng chính duy nhất và phải tách sang <code>worker_threads</code> hoặc <code>cluster</code> mới tận dụng được nhiều nhân CPU. <em>Nhắc nhanh:</em> khi parse JSON, mã hoá hay vòng lặp nặng làm nghẽn vòng lặp sự kiện (event loop), hẹn giờ bị trễ và con số đo độ trễ bị méo. Ở đây ta đo thật để thấy chính giới hạn đó là lý do máy tạo tải lớn cần lõi Go đa nhân như k6.</p></div>

<p>Nhìn bốn tầng kiến trúc nằm gọn bên trong một tệp nhị phân <code>k6</code> duy nhất:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · Kịch bản JS của bạn</span><span class="lz-v">Cú pháp ES module quen thuộc (<code>import http from &#39;k6/http&#39;;</code>, <code>export const options = ...</code>, <code>export default function () { ... }</code>) mô tả hành trình người dùng, kiểm tra phản hồi và ngưỡng đạt.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Máy ảo JS nhúng cho từng VU</span><span class="lz-v">Mỗi Người dùng ảo (VU) sở hữu <strong>một trình chạy JavaScript nhúng tách biệt</strong> (viết bằng Go — không phải V8/Node.js). Biến toàn cục trong VU này <em>không</em> dùng chung với VU khác, và mỗi VU tốn một phần RAM riêng.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Lõi Go biên dịch</span><span class="lz-v">Mỗi VU chạy trên một <strong>goroutine</strong> (luồng nhẹ của Go), tự động phân bổ song song trên toàn bộ nhân CPU. Toàn bộ HTTP/1.1, HTTP/2, TLS, cookie, WebSocket, gRPC, bộ điều phối (executor) Mở/Đóng và gom chỉ số đều chạy bằng mã Go tốc độ cao.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · Đầu ra chỉ số</span><span class="lz-v">In bảng tóm tắt cuối buổi đo ra terminal (<code>p50</code>, <code>p95</code>, <code>p99</code>, RPS, tỉ lệ lỗi, kết quả ngưỡng) và tuỳ chọn đẩy trực tiếp ra JSON, CSV, Prometheus Remote Write hoặc Grafana Cloud k6.</span></div>
</div>

<table>
<thead>
<tr><th>Đặc điểm</th><th>Node.js (V8 + libuv)</th><th>Grafana k6 (Lõi Go + JS nhúng)</th></tr>
</thead>
<tbody>
<tr><td><strong>Việc làm chính</strong></td><td>Xây dựng web server, API, công cụ CLI</td><td>Tạo tải mạng lớn, chính xác và kiểm tra ngưỡng SLO</td></tr>
<tr><td><strong>Mô hình đồng thời</strong></td><td>Vòng lặp sự kiện JS đơn luồng + I/O bất đồng bộ (hoặc tự tạo worker)</td><td>Goroutine đa nhân của Go; trong từng VU code JS viết tuần tự dễ đọc, Go tự ghép hàng nghìn VU song song</td></tr>
<tr><td><strong>Gọi HTTP</strong></td><td><code>fetch()</code> / <code>http.request()</code> (Promise bất đồng bộ)</td><td><code>http.get()</code> / <code>http.post()</code> từ <code>k6/http</code> (chặn trong riêng goroutine của VU đó; các VU khác vẫn chạy song song)</td></tr>
<tr><td><strong>Thư viện Node &amp; npm</strong></td><td>Dùng trọn <code>node:fs</code>, <code>node:crypto</code>, <code>axios</code>, mọi gói npm</td><td><strong>KHÔNG có</strong> <code>node:fs</code>, <code>node:http</code>, <code>process</code> hay gói npm phụ thuộc API Node; dùng module có sẵn của k6 (<code>k6/http</code>, <code>k6/crypto</code>, <code>k6/metrics</code>) hoặc gom (bundle) thư viện JS thuần</td></tr>
<tr><td><strong>Trạng thái giữa các VU</strong></td><td>Dùng chung một vùng nhớ heap (một biến toàn cục chung)</td><td><strong>Tách biệt theo từng VU</strong>; dữ liệu test đọc-chung phải dùng <code>SharedArray</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-5-auth-data">Bài 3.5</a>)</td></tr>
<tr><td><strong>Tăng trưởng bộ nhớ</strong></td><td>Một heap V8 chung; mỗi Promise rất nhẹ</td><td>Mỗi VU đang hoạt động giữ một máy ảo JS riêng &rArr; RAM tăng tuyến tính theo số VU (đặc biệt nặng nếu nạp trùng dữ liệu ở pha khởi tạo!)</td></tr>
</tbody>
</table>

<h4>Demo 1: Đo thật để thấy lõi đa luồng vượt xa vòng lặp JS đơn luồng (và vị trí của <code>ab</code>)</h4>
<p>Đừng bao giờ tin suông câu &quot;lõi Go nhanh hơn script Node&quot; — hãy đo trực tiếp trên máy bạn. Tệp <code>chay/perf-3-1-gioi-thieu/01-loi-da-luong-vs-don-luong.mjs</code> tự bật một tiến trình API LabFlow tách biệt tại <code>127.0.0.1:19746</code> (2 worker cluster trả danh sách 80 phòng dạng JSON ~18 KB) rồi đánh cùng <strong>32 VU đồng thời (mô hình Đóng)</strong> bằng ba cấp máy phát tải tăng dần:</p>
<ol>
<li><strong>Máy phát JS đơn luồng (1 vòng lặp sự kiện, 32 VU):</strong> gọi API, chạy <code>JSON.parse()</code> và kiểm tra sức chứa phòng — giống hệt kiểu lập trình viên Node tự viết vòng lặp <code>Promise.all</code> để test tải.</li>
<li><strong>Máy phát đa luồng song song (4 <code>worker_threads</code> &times; 8 VU = 32 VU):</strong> chia đúng phần việc gọi HTTP + parse JSON đó ra 4 luồng CPU chạy song song, mô phỏng cách bộ lập lịch Go của k6 rải các VU ra nhiều nhân.</li>
<li><strong>Trình C biên dịch thuần (làm nóng trước, sau đó chạy <code>/usr/sbin/ab -n 200000 -c 32 -k</code>):</strong> chỉ bắn HTTP thuần không chạy JS hay parse JSON, cho thấy server vẫn còn dư sức khi bỏ gánh parse JSON ở phía máy phát.</li>
</ol>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-3-1-gioi-thieu/01-loi-da-luong-vs-don-luong.mjs (trích đoạn lõi — kiểm tra JSON &amp; phát tải đa luồng)</span>
function validateRoomPayload(rawText) {
  const data = JSON.parse(rawText);
  if (!data.ok || !Array.isArray(data.rooms)) return false;
  let totalCap = 0;
  for (const r of data.rooms) {
    if (r.active) totalCap += r.capacity;
  }
  return data.count === 80 &amp;&amp; totalCap &gt; 0;
}
<span class="tok-comment">// Chế độ 1: dồn 32 VU lên 1 vòng lặp sự kiện -&gt; runClosedLoad(32, 1800, URL_STR)</span>
<span class="tok-comment">// Chế độ 2: chia 32 VU ra 4 worker_threads (8 VU/luồng) -&gt; runMultiWorkerLoad(32, 4, 1800, URL_STR)</span>
<span class="tok-comment">// Chế độ 3: trình C biên dịch thuần sau lượt làm nóng 5000 req -&gt; /usr/sbin/ab -n 200000 -c 32 -k http://127.0.0.1:19746/api/rooms</span></code></pre>

<p>Chạy Demo 1 trên máy bạn (Node 22+, không cần cài gói npm; trên macOS/Linux có sẵn <code>ab</code>):</p>
<pre><code class="language-bash">node chay/perf-3-1-gioi-thieu/01-loi-da-luong-vs-don-luong.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v26.8.1, tiến trình server tách biệt tại <code>127.0.0.1:19746</code>, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Single run (numbers on your machine will differ)
Target: http://127.0.0.1:19746/api/rooms (2 cluster workers, ~18 KB JSON) | Closed model c=32 VUs

=== PART A: SINGLE-THREADED JS GENERATOR vs MULTI-WORKER PARALLEL GENERATOR (JSON parse + check) ===
1. Single-threaded JS (1 loop, 32 VU) | rps=12405.1 | p50=  2.42ms | p95=  3.75ms | p99=  5.07ms | gen_elu=100.0% | err=0.0%
2. Multi-worker JS (4 threads, 32 VU) | rps=43049.1 | p50=  0.58ms | p95=  1.28ms | p99=  1.76ms | avg_elu=100.0% | err=0.0%
=&gt; Parallel generator gain: RPS x3.47 (12405 -&gt; 43049 RPS), client p95 reduced x2.94 (3.75ms -&gt; 1.28ms)

=== PART B: NATIVE C HTTP ENGINE (ApacheBench ab, NO JSON parse / NO scripting, after warm-up) ===
ab | Time taken for tests:   1.949 seconds
ab | Complete requests:      200000
ab | Failed requests:        0
ab | Requests per second:    102607.36 [#/sec] (mean)
ab | 50%      0
ab | 95%      1
ab | 99%      1</div>

<p>Đọc kỹ ba dòng số đo đó — toàn bộ câu chuyện kiến trúc của k6 hiện ra trong mười giây:</p>
<ul>
<li><strong>Chế độ 1 &rarr; Chế độ 2 (Trước và Sau khi song song hoá máy phát tải):</strong> Không sửa một dòng code nào ở phía server, chỉ tách đúng 32 VU đó từ 1 vòng lặp JS sang 4 luồng song song đã kéo thông lượng (RPS — số yêu cầu mỗi giây) tăng <strong>3,47&times;</strong> (<code>12.405,1 &rarr; 43.049,1 RPS</code>) và hạ <code>p95</code> đo ở phía client giảm <strong>2,94&times;</strong> (<code>3,75 ms &rarr; 1,28 ms</code>)!</li>
<li><strong>Nhìn cột <code>gen_elu=100.0%</code> và <code>avg_elu=100.0%</code>:</strong> Nhớ quy tắc sống còn từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a>: hễ mức sử dụng CPU/ELU (Event Loop Utilization — độ bận vòng lặp sự kiện) của máy phát tải chạm sát 100%, <em>bạn đang đo nút thắt của chính máy phát tải chứ không phải của server</em>. Ở Phần B, sau lượt làm nóng, <code>ab</code> bắn 200.000 yêu cầu trong 1,949 giây (không parse JSON, không chạy kịch bản) đạt <strong><code>102.607,36 RPS</code></strong> với <code>95% = 1 ms</code> — <code>ab</code> cho thấy server còn dư sức khi bỏ gánh parse JSON. Vì <code>ab</code> không parse JSON nên hai bên làm lượng việc khác nhau; lý do thật để k6 dùng <strong>Go</strong> là giúp các VU chạy song song trên nhiều nhân CPU (như Chế độ 1 &rarr; Chế độ 2 vừa chứng minh), chứ <em>không</em> phải vì Go bắn HTTP thuần nhanh hơn <code>ab</code>.</li>
</ul>

<h4>Demo 2: Đo mặt trái kiến trúc — &quot;mỗi VU một máy ảo JS riêng&quot; tốn bao nhiêu RAM và thời gian khởi động</h4>
<p>Vì k6 cấp cho mỗi VU một trình chạy JS tách biệt, lập trình viên quen Node.js rất hay vấp một cú sốc RAM: nếu bạn đọc và parse một tệp JSON/CSV dữ liệu test lớn ở cấp ngoài cùng (giai đoạn <em>init</em> — khởi tạo), <strong>mọi VU đều nhân bản nguyên đối tượng đó trong bộ nhớ của riêng mình</strong>! Trong <code>chay/perf-3-1-gioi-thieu/02-chi-phi-vu-runtime.mjs</code>, ta tạo lần lượt <code>10</code>, <code>30</code> và <code>60</code> ngữ cảnh máy ảo JS độc lập (<code>node:vm</code>) cùng gọi thật tới server LabFlow ở <code>127.0.0.1:19747</code> theo hai cách:</p>
<ul>
<li><strong>Pha A (Cách làm sai — mỗi VU tự giữ một bản sao):</strong> mỗi VU tự parse tệp danh mục JSON ~1,2 MB (12.000 bản ghi phòng/lịch LabFlow) ngay trong máy ảo riêng của nó.</li>
<li><strong>Pha B (Cách tối ưu — bộ dữ liệu đọc-chung):</strong> trong bản mô phỏng Node này, danh mục chỉ được parse một lần vào một đối tượng chỉ-đọc đóng băng (<code>Object.freeze</code>) và các VU chỉ tra theo chỉ số. Lưu ý điểm khác biệt cài đặt quan trọng: trong k6 thật, <code>SharedArray</code> (sẽ học kỹ ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-5-auth-data">Bài 3.5</a>) lưu dữ liệu ở dạng <strong>đã tuần tự hoá (serialized)</strong> trong bộ nhớ dùng chung phía Go rồi giải tuần tự từng phần tử khi VU truy cập, chứ không giữ một đối tượng JS đóng băng.</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-3-1-gioi-thieu/02-chi-phi-vu-runtime.mjs (trích đoạn lõi — mỗi VU một ngữ cảnh VM tách biệt)</span>
if (mode === &#39;per-vu-copy&#39;) {
  const ctx = vm.createContext({ rawJson, vuId: v + 1 });
  vm.runInContext(&#39;const myCatalog = JSON.parse(rawJson); function pickRoomId(i) { return myCatalog[(vuId * 37 + i) % myCatalog.length].id; }&#39;, ctx);
  vuContexts.push(ctx);
} else {
  const ctx = vm.createContext({ getShared: (idx) =&gt; sharedReadOnly[idx], sharedLen: sharedReadOnly.length, vuId: v + 1 });
  vm.runInContext(&#39;function pickRoomId(i) { return getShared((vuId * 37 + i) % sharedLen).id; }&#39;, ctx);
  vuContexts.push(ctx);
}</code></pre>

<p>Chạy Demo 2 trên máy bạn:</p>
<pre><code class="language-bash">node chay/perf-3-1-gioi-thieu/02-chi-phi-vu-runtime.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v26.8.1, tiến trình server tách biệt tại <code>127.0.0.1:19747</code>, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Single run (numbers on your machine will differ)
Target: http://127.0.0.1:19747/api/rooms/:id | Isolated JS VM context per VU (fixture ~1.2 MB JSON)

=== PHASE A: ANTI-PATTERN — EVERY VU PARSES ITS OWN COPY IN INIT STAGE ===
per-vu-copy | VUs=10 | init=    51ms | heap_delta=+ 15.8 MB | total_rss= 81.8 MB | ok=40/40 | p95=8.07ms
per-vu-copy | VUs=30 | init= 141.7ms | heap_delta=+ 45.8 MB | total_rss=  118 MB | ok=120/120 | p95=8.39ms
per-vu-copy | VUs=60 | init= 279.1ms | heap_delta=+ 92.6 MB | total_rss=193.2 MB | ok=240/240 | p95=14.65ms

=== PHASE B: OPTIMIZED — SHARED READ-ONLY DATASET (SharedArray CONCEPT) ===
shared-ro   | VUs=10 | init=   2.3ms | heap_delta=+  1.9 MB | total_rss=   61 MB | ok=40/40 | p95=6.27ms
shared-ro   | VUs=30 | init=   6.7ms | heap_delta=+  5.6 MB | total_rss= 64.9 MB | ok=120/120 | p95=8.9ms
shared-ro   | VUs=60 | init=  13.1ms | heap_delta=+ 10.8 MB | total_rss= 72.8 MB | ok=240/240 | p95=9.63ms

=&gt; At 60 VUs: init time 279.1ms -&gt; 13.1ms (x21.3 faster), heap_delta +92.6 MB -&gt; +10.8 MB (RSS 193.2 MB -&gt; 72.8 MB)</div>

<p>Hai bài học đắt giá nằm gọn trong bảng trên: thứ nhất, chỉ mới 60 VU mà chuyển từ nhân bản theo VU sang bộ dữ liệu đọc-chung đã rút thời gian khởi động nhanh gấp <strong>21,3&times;</strong> (<code>279,1 ms &rarr; 13,1 ms</code>) và giảm lượng heap tăng thêm <strong>~8,6&times;</strong> (<code>+92,6 MB &rarr; +10,8 MB</code>, tổng RSS <code>193,2 MB &rarr; 72,8 MB</code>) — hãy tưởng tượng nếu chạy 2.000 VU trên máy runner 4 GB RAM! Thứ hai, ngay cả ở Pha B, khi tăng <code>10 &rarr; 30 &rarr; 60</code> VU thì heap vẫn tăng đều (<code>+1,9 MB &rarr; +5,6 MB &rarr; +10,8 MB</code>). Cần nhớ một lưu ý quan trọng: demo này dùng <code>node:vm</code> trong cùng một V8 isolate và một luồng, còn k6 thật dùng một runtime JS viết bằng Go riêng cho mỗi VU — nên <strong>các con số MB ở đây chỉ minh hoạ xu hướng tăng tuyến tính theo số VU, không dùng để dự toán RAM cho k6 thật</strong>. Trong k6 thật, mỗi VU vẫn tốn một lát RAM riêng (và <code>SharedArray</code> tiết kiệm bộ nhớ nhờ lưu dữ liệu ở dạng đã tuần tự hoá chứ không giữ đối tượng JS đóng băng hay nhân bản theo từng VU), nên tới ngưỡng VU rất cao thì một máy phát tải đơn lẻ vẫn sẽ chạm trần RAM/CPU và cần chạy phân tán (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-6-phan-tan">Bài 4.6</a>).</p>

<div class="callout warn"><p><strong>Lưu ý phương pháp đo cho Demo 1, 2 và 3:</strong> Cả ba kịch bản đều chạy ngắn (vài giây mỗi kịch bản, một lần chạy trên cùng một máy tính nên server và máy phát tải vẫn dùng chung CPU vật lý) để bạn tự gõ lại và kiểm chứng nhanh. Hãy đọc các con số theo <strong>cỡ độ lớn của khác biệt kiến trúc</strong> (tăng 3,47&times; RPS máy phát, khởi động nhanh 21,3&times; / giảm ~8,6&times; heap, <code>p95</code> đặt phòng tụt ~70&times;) — tuyệt đối không lấy một lần chạy ngắn qua <code>127.0.0.1</code> làm số chịu tải production. Đo chuẩn luôn cần máy phát tách biệt, pha làm nóng (warm-up) đầy đủ và lấy trung vị ít nhất 3 lần (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a>).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng &quot;k6 viết bằng JavaScript = k6 chạy trên Node.js&quot;.</strong> Rất nhiều lập trình viên Node.js gõ ngay <code>import axios from &#39;axios&#39;;</code>, <code>import fs from &#39;node:fs&#39;;</code>, hoặc khai báo biến đếm toàn cục <code>let totalBooked = 0;</code> với hy vọng mọi VU cộng dồn vào đó. Hai lỗi xảy ra ngay lập tức: (1) <code>axios</code> và <code>node:fs</code> không chạy được vì k6 không có runtime Node.js — bạn phải dùng module tích hợp sẵn của k6 (<code>k6/http</code>, hàm <code>open()</code> ở pha init, <code>k6/metrics</code>) hoặc gom thư viện JS thuần; (2) biến toàn cục bị nhân bản riêng cho từng VU, nên <code>totalBooked++</code> chỉ đếm bên trong <em>một</em> VU chứ không cộng gộp toàn bài đo. Muốn đếm chung giữa mọi VU, hãy dùng chỉ số <code>Counter</code> của k6 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-4-metric-tag">Bài 3.4</a>).</p></div>

<h3>3. Cài đặt và chạy k6: cài gói gốc so với Docker (và vì sao <code>ab</code> là chưa đủ)</h3>
<p>Vì k6 biên dịch thành một tệp nhị phân Go duy nhất, việc cài đặt chỉ mất chưa tới một phút — không cần cài JVM, không xung đột môi trường ảo Python, không kéo theo thư mục <code>node_modules</code> nặng nề. Bạn có hai đường chính để chạy: cài <strong>gói gốc (native package)</strong> trực tiếp lên hệ điều hành, hoặc chạy qua <strong>ảnh Docker chính thức</strong> (<code>grafana/k6</code>).</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-2-1-docker-run">Docker 2.1 — docker run: những cờ bạn dùng mỗi ngày</a> và <a href="/courses/docker/learn?lessonSlug=dk-8-3-goi-nhau">Docker 8.3 — Container nói chuyện với nhau</a>: hai bài đó đã dạy cờ <code>--rm</code>, <code>-v</code>, <code>-e</code> và tính cô lập mạng của container. <em>Nhắc nhanh:</em> bên trong container, địa chỉ <code>127.0.0.1</code> trỏ vào chính container đó chứ không phải máy laptop của bạn. Ở đây ta áp dụng thẳng để chạy <code>grafana/k6</code> gọi API trên máy mà không dính lỗi <code>connection refused</code>.</p></div>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Cài gói gốc (nhanh nhất khi dev hằng ngày)</div><div class="lz-nsub">macOS: <code>brew install k6</code> · Windows: <code>winget install k6 --source winget</code> (hoặc <code>choco install k6</code>) · Debian/Ubuntu Linux: phải thêm khoá GPG và kho APT của Grafana trước (gõ riêng <code>sudo apt-get install k6</code> sẽ báo <code>Unable to locate package</code> — xem khung lệnh ngay dưới hoặc tài liệu cài đặt k6). Không tốn lớp máy ảo Docker Desktop, gọi thẳng <code>127.0.0.1</code> và đọc tệp dữ liệu cục bộ rất tiện.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Ảnh Docker chính thức (khớp phiên bản 100% giữa cả nhóm &amp; CI)</div><div class="lz-nsub">Tra tag mới nhất trên Docker Hub (ví dụ <code>grafana/k6:1.x.y</code>) rồi ghim rõ thay vì dùng <code>:latest</code> để máy mọi thành viên và CI chạy đúng cùng một bản k6. Kịch bản đơn lẻ có thể truyền qua stdin (<code>run - &lt; script.js</code>), còn khi cần đọc tệp dữ liệu CSV/JSON bằng <code>open()</code> thì gắn thư mục bằng <code>-v &quot;$PWD&quot;:/work -w /work</code>!</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Mở rộng tuỳ biến bằng xk6 (khi vượt ra ngoài module có sẵn)</div><div class="lz-nsub">Cần gọi trực tiếp trình điều khiển SQL, bắn tin nhắn Kafka hay giao thức riêng ngay trong k6? Công cụ <code>xk6</code> của Go cho phép biên dịch phần mở rộng Go thành một tệp <code>k6</code> duy nhất (ở Chương 3–4 ta làm chủ trọn bộ module có sẵn trước).</div></div></div>
</div>

<p>Dưới đây là chuỗi lệnh thực tế để bạn gõ trên máy macOS/Windows/Linux của mình (lưu ý: <strong>đoạn lệnh này không chạy trên máy soạn</strong> vì máy soạn không cài <code>k6</code> và Docker; hành vi đo tương đương đã được chạy thật ở Demo 3 ngay phía dưới):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1a. Cài gói gốc trên macOS (Homebrew) và kiểm tra phiên bản nhị phân</span>
brew install k6
k6 version

<span class="tok-comment"># 1b. Cài gói gốc trên Debian/Ubuntu Linux (bắt buộc thêm khoá GPG và kho APT trước khi apt-get install k6)</span>
sudo gpg -k
sudo gpg --no-default-keyring --keyring /usr/share/keyrings/k6-archive-keyring.gpg --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69
echo &quot;deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] https://dl.k6.io/deb stable main&quot; | sudo tee /etc/apt/sources.list.d/k6.list
sudo apt-get update &amp;&amp; sudo apt-get install k6

<span class="tok-comment"># 2. Chạy kịch bản cục bộ gọi API trên máy (k6 gốc gọi thẳng 127.0.0.1 được)</span>
k6 run -e BASE_URL=http://127.0.0.1:19748 k6/labflow-intro.js

<span class="tok-comment"># 3. Docker trên macOS/Windows (tra tag mới nhất trên Docker Hub, ví dụ grafana/k6:1.x.y — KHÔNG dùng :latest)</span>
docker run --rm -i -e BASE_URL=http://host.docker.internal:19748 grafana/k6:1.x.y run - &lt; k6/labflow-intro.js

<span class="tok-comment"># 4. Khi kịch bản đọc tệp dữ liệu CSV/JSON bằng open() / SharedArray (Bài 3.5), đọc qua stdin sẽ không thấy tệp:</span>
<span class="tok-comment">#    hãy gắn thư mục bằng -v &quot;$PWD&quot;:/work -w /work rồi chạy đường dẫn tệp thay vì &quot;run -&quot;</span>
docker run --rm -v &quot;$PWD&quot;:/work -w /work -e BASE_URL=http://host.docker.internal:19748 grafana/k6:1.x.y run k6/labflow-intro.js

<span class="tok-comment"># 5. Trên máy Linux, thêm --add-host để host.docker.internal phân giải về máy chủ host</span>
docker run --rm -v &quot;$PWD&quot;:/work -w /work --add-host=host.docker.internal:host-gateway -e BASE_URL=http://host.docker.internal:19748 grafana/k6:1.x.y run k6/labflow-intro.js</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chạy <code>docker run grafana/k6</code> trỏ vào <code>http://localhost:3000</code> và nhận ngay lỗi <code>dial tcp 127.0.0.1:3000: connect: connection refused</code>.</strong> Bên trong container k6, <code>localhost</code> là chính container k6 — nơi API Express hay Spring Boot của bạn KHÔNG hề lắng nghe! Hãy luôn tham số hoá địa chỉ mục tiêu qua biến môi trường <code>__ENV.BASE_URL</code> rồi truyền <code>http://host.docker.internal:&lt;cổng&gt;</code> (thêm <code>--add-host=host.docker.internal:host-gateway</code> trên Linux) — hoặc đặt k6 vào cùng mạng Docker Compose (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>). Đồng thời tuyệt đối tránh <code>grafana/k6:latest</code> trong CI: một bản nâng cấp lớn âm thầm có thể làm đổi tên chỉ số hoặc giá trị mặc định giữa sprint.</p></div>

<h4>Demo 3: Vì sao ApacheBench (<code>ab</code>) cho kết quả &quot;xanh giả&quot; — còn quy trình kiểu k6 bắt lỗi ngay lập tức</h4>
<p>Một câu hỏi sinh viên rất hay hỏi: <em>&quot;Máy macOS/Linux có sẵn <code>ab</code> miễn phí, mà Demo 1 vừa cho thấy <code>ab</code> bắn hơn 102.000 RPS! Cần gì mất công học k6?&quot;</em> Hãy chứng minh trực tiếp trên một server LabFlow thu nhỏ (<code>chay/perf-3-1-gioi-thieu/03-ab-vs-kich-ban-k6.mjs</code>, cổng <code>127.0.0.1:19748</code>) gồm hai tuyến: <code>GET /api/rooms</code> (nhanh) và <code>POST /api/bookings</code>. Ở chế độ lỗi (<code>buggy</code>), <code>POST /api/bookings</code> mang đúng hai lỗi hay gặp ngoài đời: (1) cứ mỗi 5 lượt đặt phòng lại khựng đồng bộ <strong>24 ms</strong>, và (2) 5% lượt đặt trả mã <strong>HTTP 200 OK</strong> nhưng thân JSON lại báo lỗi nghiệp vụ âm thầm <code>{&quot;ok&quot;:false,&quot;error&quot;:&quot;SLOT_CONFLICT&quot;}</code>.</p>
<ul>
<li><strong>Bước 1 (Chạy <code>ab</code> lên server đang lỗi):</strong> sau lượt làm nóng 5.000 yêu cầu, bắn <code>ab -n 200000 -c 15 -k</code> vào <code>GET /api/rooms</code> (1 URL tĩnh, mô hình Đóng, chỉ nhìn mã HTTP).</li>
<li><strong>Bước 2 (Chạy hành trình 2 bước kiểu k6 TRƯỚC khi sửa):</strong> phát theo mô hình Mở (40 hành trình/giây &times; 2 giây = 80 hành trình = 160 yêu cầu: <code>GET /api/rooms</code> &rarr; lấy <code>roomId</code> &rarr; <code>POST /api/bookings</code>), kiểm cả HTTP 200 <em>lẫn</em> <code>body.ok === true</code>, và áp hai ngưỡng SLO chốt trước (<code>booking p95 &lt; 15,0 ms</code> và <code>biz_checks &gt;= 99,0%</code>), thoát với mã lỗi mô phỏng k6 là <code>99</code> khi vi phạm.</li>
<li><strong>Bước 3 (Chạy lại đúng hành trình đó SAU khi sửa):</strong> chuyển server sang chế độ <code>fixed</code> (bỏ đoạn chặn 24 ms và lỗi xung đột âm thầm) rồi đo lại để xác nhận Trước &rarr; Sau.</li>
</ul>

<pre><code class="language-bash">node chay/perf-3-1-gioi-thieu/03-ab-vs-kich-ban-k6.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v26.8.1, tiến trình server tách biệt tại <code>127.0.0.1:19748</code>, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Single run (numbers on your machine will differ)
Target: http://127.0.0.1:19748 (LabFlow GET /api/rooms -&gt; POST /api/bookings)

=== STEP 1: ApacheBench (ab) ON BUGGY SERVER — SINGLE STATIC GET URL, CLOSED MODEL (after warm-up) ===
ab | Time taken for tests:   3.063 seconds
ab | Complete requests:      200000
ab | Failed requests:        0
ab | Requests per second:    65298.66 [#/sec] (mean)
ab | 50%      0
ab | 95%      0
ab | 99%      0
=&gt; ab looks 100% green, but NEVER called POST /api/bookings or checked body.ok!

=== STEP 2: k6-STYLE JOURNEY + CHECKS + THRESHOLDS ON BUGGY SERVER (BEFORE FIX) ===
Run A (buggy backend: sync 24ms stall + 5% silent HTTP-200 SLOT_CONFLICT):
  journeys=80 (40/s Open) | http_reqs=160 | http_failed=0.0% | biz_checks=76/80 (95.0%)
  booking_duration: p50=0.31ms | p95=24.47ms (SLO &lt;15.0ms: FAIL) | p99=25.20ms
  verdict: FAIL (simulated k6 exit_code=99)

=== STEP 3: SAME k6-STYLE JOURNEY AFTER BACKEND FIX (AFTER FIX) ===
Run B (fixed backend: no sync stall, 0% silent conflict):
  journeys=80 (40/s Open) | http_reqs=160 | http_failed=0.0% | biz_checks=80/80 (100.0%)
  booking_duration: p50=0.24ms | p95=0.35ms (SLO &lt;15.0ms: OK) | p99=0.52ms
  verdict: PASS (simulated k6 exit_code=0)</div>

<p>Nhìn cách <code>ab</code> bỏ lọt trắng trợn cả hai lỗi: qua 200.000 yêu cầu (3,063 giây sau lượt làm nóng), nó in <code>65.298,66 RPS</code>, <code>95% = 0 ms</code> và <code>Failed requests: 0</code> (cộng thêm nhớ từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Bài 2.2</a> rằng <code>ab</code> dùng mô hình Đóng nên rất dễ dính <em>coordinated omission</em> — bỏ sót thời gian chờ trong hàng đợi). Sang Bước 2, ngay cả <code>http_failed=0.0%</code> trông vẫn tưởng sạch trơn vì server trả mã 200, nhưng kịch bản kiểu k6 bắt gọn <strong>cả hai lỗi</strong>: cú vọt đuôi <code>p95 = 24,47 ms</code> (trong khi <code>p50</code> vẫn giấu nhẹm ở <code>0,31 ms</code>!) và 5% lỗi nghiệp vụ âm thầm (<code>biz_checks = 95,0%</code>), tự động trả mã thoát <code>99</code> để đánh rớt CI. Sau khi sửa ở Bước 3, <code>booking_duration p95</code> tụt <strong>~70&times;</strong> (<code>24,47 ms &rarr; 0,35 ms</code>) và <code>biz_checks</code> đạt <code>100,0%</code> &rArr; <code>PASS (exit_code=0)</code>.</p>

<p>Đây là hình dáng đúng hành trình mô hình Mở 40 hành trình/giây đó khi viết thành kịch bản <strong>Grafana k6</strong> thật (<code>k6/labflow-intro.js</code> — <strong>đoạn này không chạy trên máy soạn</strong> vì máy không cài k6; hành vi tương đương đã chạy thật ở Demo 3 ngay trên). Kịch bản dùng <code>scenarios</code> với bộ điều phối (executor) <code>constant-arrival-rate</code> (<code>rate: 40</code> mỗi giây) để khớp mô hình Mở của Demo 3 thay vì vòng lặp VU kiểu Đóng (các executor sẽ học kỹ ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Bài 4.1</a>; còn từng mảnh ghép như vòng đời kịch bản, <code>check()</code>, <code>sleep()</code> và <code>thresholds</code> ta sẽ mổ xẻ ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-2-script-dau">Bài 3.2</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Bài 3.3</a>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// k6/labflow-intro.js (xem trước cú pháp Grafana k6 mô hình Mở — chạy trên máy bạn bằng k6 hoặc Docker)</span>
import http from &#39;k6/http&#39;;
import { check } from &#39;k6&#39;;

const BASE_URL = __ENV.BASE_URL || &#39;http://127.0.0.1:19748&#39;;

export const options = {
  scenarios: {
    labflow_booking: {
      executor: &#39;constant-arrival-rate&#39;, <span class="tok-comment">// Mô hình Mở (executor sẽ học ở Bài 4.1)</span>
      rate: 40,
      timeUnit: &#39;1s&#39;,
      duration: &#39;10s&#39;,
      preAllocatedVUs: 10,
      maxVUs: 50,
    },
  },
  thresholds: {
    &#39;http_req_duration{step:booking}&#39;: [&#39;p(95)&lt;15&#39;],
    checks: [&#39;rate&gt;=0.99&#39;],
  },
};

export default function () {
  const listRes = http.get(&#96;&#36;{BASE_URL}/api/rooms&#96;, { tags: { step: &#39;rooms&#39; } });
  const rooms = listRes.json(&#39;rooms&#39;) || [];
  const roomId = rooms.length &gt; 0 ? rooms[0].id : 101;

  const bookRes = http.post(
    &#96;&#36;{BASE_URL}/api/bookings&#96;,
    JSON.stringify({ roomId, studentId: &#39;SE180001&#39;, slot: &#39;09:45&#39; }),
    { headers: { &#39;Content-Type&#39;: &#39;application/json&#39; }, tags: { step: &#39;booking&#39; } },
  );

  check(bookRes, {
    &#39;booking HTTP 200&#39;: (r) =&gt; r.status === 200,
    &#39;booking body.ok is true&#39;: (r) =&gt; r.json(&#39;ok&#39;) === true,
  });
}</code></pre>

<p><strong>Khi chạy <code>k6 run</code> thật trên máy bạn sẽ thấy gì ở bảng tóm tắt cuối?</strong> Vì máy soạn không cài k6 nên bài không bịa ra một bảng output giả — thay vào đó, hãy nắm trước các dòng chính bạn sẽ gặp ngay lần đầu chạy lệnh:</p>
<ul>
<li><code>checks</code>: tỉ lệ đạt/trượt chung của mọi lệnh <code>check()</code> (kèm danh sách từng tên check in ngay phía trên bảng chỉ số).</li>
<li><code>http_req_duration</code> (và dòng tách theo nhãn như <code>http_req_duration{step:booking}</code>): thống kê độ trễ yêu cầu HTTP (<code>avg</code>, <code>min</code>, <code>med</code>, <code>max</code>, <code>p(90)</code>, <code>p(95)</code>).</li>
<li><code>http_req_failed</code>, <code>http_reqs</code> và <code>iterations</code>: tỉ lệ lỗi tầng HTTP, tổng số yêu cầu/giây và số vòng hành trình hoàn tất.</li>
<li><code>vus</code> / <code>vus_max</code> (cộng thêm <code>dropped_iterations</code> ở các executor mô hình Mở nếu máy phát không đủ VU để bám kịp tốc độ mục tiêu).</li>
<li><code>thresholds</code> (dấu đạt/không đạt ngay bên cạnh chỉ số có đặt ngưỡng) đi kèm <strong>mã thoát tiến trình (exit code)</strong>: <code>0</code> khi chạy xong sạch và mọi ngưỡng đều đạt, còn <strong><code>99</code></strong> khi có ít nhất một ngưỡng bị vi phạm (chính mã này giúp CI như GitHub Actions tự đánh đỏ bản dựng).</li>
</ul>
<p>Bảng tóm tắt đầy đủ của k6 sẽ được đọc chi tiết từng dòng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-2-script-dau">Bài 3.2</a> và cách thiết kế ngưỡng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Bài 3.3</a>.</p>

<h3>4. k6 OSS so với Grafana Cloud k6: cái gì miễn phí, cái gì trả tiền, và chọn thế nào</h3>
<p>Hãy hình dung <strong>k6 OSS</strong> (Open-Source Software — phần mềm mã nguồn mở) giống như bạn sở hữu sẵn bộ dao bếp xịn ngay trong bếp nhà mình: miễn phí hoàn toàn, tự chủ 100%, nấu gọn hầu hết mọi món bạn cần. Còn <strong>Grafana Cloud k6</strong> giống như thuê cả một chuỗi bếp trung tâm công nghiệp đặt ở nhiều thành phố, có sẵn máy quay giám sát, sổ so sánh hương vị qua nhiều tuần và không phải tự rửa bát — cực kỳ tiện ở quy mô lớn, nhưng tốn phí dịch vụ và đòi hỏi phải gửi công thức (cùng lưu lượng mạng) đi qua hệ thống bên ngoài.</p>
<p>Người mới rất hay hiểu lầm rằng k6 OSS chỉ là &quot;bản dùng thử bị cắt tính năng&quot;, muốn viết kịch bản thật phải mua Grafana Cloud k6. <strong>Sai hoàn toàn!</strong> Toàn bộ lõi kịch bản — HTTP/WebSocket/gRPC, scenario, executor Mở/Đóng (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Bài 4.1</a>), check, threshold, chỉ số tự định nghĩa, chạy trong CI và đẩy dữ liệu sang Prometheus Remote Write (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-4-xuat-so-lieu">Bài 4.4</a>) — đều <strong>miễn phí 100% trong k6 OSS</strong>. Thứ mà Grafana Cloud k6 bán là <em>hạ tầng máy phát tải được vận hành sẵn và giao diện lưu trữ/so sánh lịch sử chạy trên mây</em>.</p>

<table>
<thead>
<tr><th>Tiêu chí</th><th>k6 OSS (CLI chạy 1 máy)</th><th>Tự dựng phân tán (<code>k6-operator</code>)</th><th>Grafana Cloud k6 (Dịch vụ đám mây)</th></tr>
</thead>
<tbody>
<tr><td><strong>Chi phí</strong></td><td>Miễn phí mã nguồn mở (chỉ tốn tiền máy chạy nó)</td><td>Miễn phí operator (tốn hạ tầng Kubernetes và công vận hành)</td><td>Thương mại tính theo mức dùng (xem bảng giá chính thức của Grafana)</td></tr>
<tr><td><strong>Nơi phát tải</strong></td><td>Laptop của bạn, một VPS riêng, hoặc CI runner</td><td>Nhiều pod bên trong cụm Kubernetes của chính bạn (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-6-phan-tan">Bài 4.6</a>)</td><td>Các vùng phát tải toàn cầu (Mỹ, Âu, Á…) do Grafana quản lý hoặc Private Load Zone</td></tr>
<tr><td><strong>Trần tải tạo ra</strong></td><td>Từ vài nghìn tới hàng chục nghìn RPS trên một máy đủ khoẻ tuỳ độ nặng của script (giữ CPU máy phát dưới khoảng 80% theo khuyến nghị trong tài liệu k6 mục tuning/hardware — đây là ngưỡng kinh nghiệm, chưa đo trong bài — đồng thời canh cổng/RAM)</td><td>Rất lớn — mở rộng ngang qua nhiều nút K8s</td><td>Rất lớn — phát tải đa vùng địa lý mà không phải tự dựng máy phát</td></tr>
<tr><td><strong>Lưu lịch sử &amp; so sánh</strong></td><td>Tóm tắt trên terminal; tự lưu lâu dài qua Prometheus + Grafana OSS (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>)</td><td>Tự dựng trên cùng ngăn xếp Prometheus/Grafana</td><td>Có sẵn lịch sử chạy, so sánh xu hướng giữa các bản phát hành, chia sẻ đội nhóm, đặt lịch chạy</td></tr>
<tr><td><strong>Chạm tới staging nội bộ</strong></td><td>Cực dễ — chạy thẳng trong mạng VPC/LAN/laptop</td><td>Chạy ngay trong mạng cụm nội bộ</td><td>Cần Private Load Zone hoặc danh sách IP được phép chặt chẽ (tuyệt đối không mở toang staging!)</td></tr>
<tr><td><strong>Phù hợp nhất với</strong></td><td>Sinh viên, đồ án LabFlow, cuongthai.com, dev cục bộ, smoke test trên PR, đa số đội nhỏ/vừa</td><td>Đội đã có sẵn Kubernetes và cần tải cực lớn bên trong mạng kín</td><td>Đội cần lưu lượng từ nhiều châu lục, bảng báo cáo xu hướng dài hạn và không muốn tự nuôi hạ tầng phát tải</td></tr>
</tbody>
</table>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Bắt đầu bằng k6 OSS</span><span class="lz-d">Viết kịch bản trong Git, chạy cục bộ và trên staging riêng, đẩy số sang Prometheus + Grafana OSS. Đáp ứng tốt phần lớn nhu cầu hằng ngày của đội backend.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Theo dõi sức khoẻ máy phát</span><span class="lz-d">Canh CPU/RAM/cổng của máy chạy k6. Giữ CPU máy phát dưới khoảng 80% theo khuyến nghị trong tài liệu k6 (mục tuning/hardware; đây là ngưỡng kinh nghiệm, chưa đo trong bài) — chừng nào vẫn đạt đủ RPS mục tiêu, cứ giữ k6 OSS đơn nút.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Vượt ngưỡng một máy?</span><span class="lz-d">Khi cần hàng chục nghìn VU hoặc tải đa khu vực, chọn giữa tự chạy <code>k6-operator</code> (nếu đã dùng <a href="/courses/kubernetes">Kubernetes</a>) hoặc Grafana Cloud k6.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Khoá chặt đường mạng</span><span class="lz-d">Không bao giờ mở trần staging nội bộ ra Internet chỉ để Cloud k6 gọi vào — hãy dùng Private Load Zone hoặc lọc IP chặt kèm dữ liệu tổng hợp không chứa dữ liệu cá nhân.</span></div>
</div>

<div class="note-ct"><strong>Thực tế trên cuongthai.com &amp; LabFlow:</strong> cuongthai.com chạy Cloudflare &rarr; nginx &rarr; Docker Compose trên một <strong>VPS 6 GB RAM duy nhất</strong> (Next.js + Express + PostgreSQL + Redis), còn LabFlow là dự án quy mô đồ án/OJT. Với cả hai hệ thống, <strong>k6 OSS miễn phí 100%</strong> (chạy từ laptop tách biệt hoặc một máy test giá rẻ kết hợp Prometheus/Grafana OSS ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>) đã thừa sức tạo tải lớn hơn rất nhiều so với khả năng chịu đựng của một VPS đơn. Cũng nhớ hai sự cố thật của cuongthai.com: ngày <strong>02/07/2026</strong> một bản build dựng dở thiếu tuyến <code>/api/v1/gifs</code> lọt lên production gây <code>404</code> (dẫn tới việc thêm smoke-test tự động sau deploy), và ngày <strong>10/10/2026</strong> chạy test cục bộ dính khoá Cloudflare R2 thật đã đẻ ra <code>98</code> tệp rác trên bucket production kèm hàng chục email thật bị trả về: trước khi chĩa k6 OSS — hay bất kỳ công cụ mây nào — vào môi trường test, luôn kiểm tra &quot;hộp cát&quot; lưu trữ/email và chạy một bài smoke nhỏ trước!</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đục lỗ mở thẳng staging nội bộ ra Internet công cộng để Grafana Cloud k6 gọi vào.</strong> Một đội đăng ký dùng thử dịch vụ đo tải đám mây, thấy staging đang nằm sau VPN nội bộ liền tạm mở cổng công khai không tường lửa ứng dụng (WAF) để máy phát trên mây chạm tới. Máy quét tự động ngoài Internet sẽ dò ra staging mở cổng chỉ sau vài phút — nếu staging đang chứa dữ liệu khách hàng chép về hay mật khẩu test yếu, một buổi đo tải lập tức biến thành vụ lộ dữ liệu. Hãy chạy k6 OSS bên trong mạng nội bộ, dùng Private Load Zone, hoặc bật lọc IP nghiêm ngặt kèm header xác thực hai chiều và không chứa dữ liệu cá nhân (PII).</p></div>

<h3>5. Tình huống &quot;Nếu… thì sao?&quot;, bài học từ sự cố thật và góc kẻ xấu</h3>
<p>Trước khi viết kịch bản k6 đầy đủ đầu tiên ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-2-script-dau">Bài 3.2</a>, hãy tự thử phản xạ với ba tình huống &quot;Nếu… thì sao?&quot; cực kỳ hay gặp:</p>
<ol>
<li><strong>Nếu kịch bản k6 cho LabFlow cần dùng một thư viện npm phụ trợ (như tạo dữ liệu giả hay xử lý chuỗi JWT) thì sao?</strong> Trước hết kiểm tra các module có sẵn của k6 (<code>k6/http</code>, <code>k6/crypto</code>, <code>k6/encoding</code>, <code>k6/metrics</code>) — chúng chạy bằng Go biên dịch nên nhanh hơn thư viện JS nhiều lần. Nếu thật sự cần một gói npm viết bằng JavaScript thuần (tức là <em>không</em> gọi <code>node:fs</code>, <code>node:net</code> hay <code>node:http</code>), hãy dùng trình đóng gói như <code>esbuild</code> gộp kịch bản thành một tệp JS duy nhất trước khi đưa cho <code>k6 run</code>.</li>
<li><strong>Nếu bạn cùng nhóm dùng Windows + Docker còn mình dùng macOS + Homebrew — kịch bản có bị chạy lệch nhau không?</strong> Chỉ lệch nếu bạn viết cứng <code>http://localhost:3000</code> trong mã hoặc chạy thẻ <code>:latest</code> trôi nổi. Hãy đọc địa chỉ qua <code>const BASE_URL = __ENV.BASE_URL || &#39;http://127.0.0.1:3000&#39;;</code>, chốt đúng một số phiên bản k6 trong README và CI, khi đó cả máy macOS gốc lẫn Docker trên Windows/Linux sẽ chạy cùng một tệp kịch bản với hành vi đồng nhất.</li>
<li><strong>Nếu sếp bảo mô phỏng 50.000 người dùng đồng thời bằng chiếc MacBook cá nhân trước đợt flash sale thì sao?</strong> Hãy mở lại Demo 1 và Demo 2 để giải thích bằng số: một laptop đơn lẻ sẽ chạm trần CPU (<code>gen_elu = 100%</code>), RAM (máy ảo JS của từng VU) và cổng TCP tạm từ rất lâu trước khi chạm 50.000 VU, tạo ra biểu đồ độ trễ sai lệch. Bạn cần thu gọn phạm vi về công suất một nút dịch vụ (RPS trên mỗi container) hoặc mở rộng ngang máy phát tải bằng k6 phân tán / <code>k6-operator</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-6-phan-tan">Bài 4.6</a>) hay Grafana Cloud k6.</li>
</ol>

<p><strong>Bài học từ sự cố thật soi chiếu thiết kế của k6:</strong></p>
<ul>
<li><strong>HealthCare.gov (01/10/2013) &amp; Ticketmaster (15/11/2022):</strong> HealthCare.gov gặp sự cố nặng ngay ngày mở cửa, còn Ticketmaster gặp quá tải khi mở bán vé (nêu định tính theo nguồn đã kiểm, không gán thêm nguyên nhân chưa kiểm chứng). Cả hai cho thấy cái giá rất đắt khi năng lực chịu tải không được kiểm chứng liên tục trước làn sóng người dùng thật — đó là lý do các đội hiện đại đưa kịch bản k6 vào Git cùng mã nguồn và gắn ngưỡng SLO tự động trong CI.</li>
<li><strong>cuongthai.com (18/08/2026 &amp; 10/10/2026):</strong> Ngày <strong>18/08/2026</strong>, dựng ảnh backend bằng nhầm ảnh nền (Alpine/musl thay vì glibc cho Prisma) vẫn build xanh, deploy xanh nhưng làm API chết <code>502</code> khoảng 7 phút — nhắc nhở sống động vì sao phải chốt cứng phiên bản ảnh container và chạy smoke-test tự động ngay sau deploy (k6 smoke chỉ mất vài giây!). Ngày <strong>10/10/2026</strong>, dùng nhầm khoá thật khi test cục bộ làm tràn 98 tệp rác lên R2 production và gửi email thật bị trả về — khẳng định bắt buộc phải cô lập hộp cát bên thứ ba trước mọi lần đo (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>).</li>
</ul>

<p><strong>Góc kẻ xấu — kịch bản đo tải có thể gây lỗ hổng bảo mật ở đâu (và cách phòng):</strong></p>
<ul>
<li><strong>Làm lộ khoá bí mật ngay trong kho Git chứa kịch bản k6:</strong> Vì kịch bản k6 nằm ngay cạnh mã nguồn ứng dụng, lập trình viên vội vàng rất hay dán thẳng JWT staging, mật khẩu tài khoản quản trị, API key hay mã <code>K6_CLOUD_TOKEN</code> vào tệp <code>script.js</code> rồi đẩy lên GitHub. <em>Cách phòng:</em> tuyệt đối không viết cứng thông tin nhạy cảm — luôn truyền qua biến môi trường (<code>__ENV.API_TOKEN</code>) lấy từ GitHub Actions Secrets, và bật quét lộ khoá (secret scanning) trên kho mã.</li>
<li><strong>Lợi dụng k6 OSS làm công cụ đánh sập tầng ứng dụng (Layer-7 flood) trái phép:</strong> Lõi Go của k6 trên một laptop bình thường cũng đủ bắn hàng nghìn yêu cầu HTTP mỗi giây. Chĩa k6 vào trang của đối thủ, cổng trường hay bất kỳ máy chủ nào không có văn bản cho phép đều tương đương tấn công từ chối dịch vụ (xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>; phòng thủ lưu lượng tấn công sẽ học kỹ ở khoá <a href="/courses/ddos-protection">Chống DDoS &amp; Phòng thủ Lưu lượng</a>). <em>Cách phòng:</em> bài tập chỉ bắn <code>127.0.0.1</code> hoặc staging được cấp phép, và đặt một hàm kiểm tra danh sách tên miền cho phép ngay đầu kịch bản k6 ở công ty để tránh gõ nhầm URL production.</li>
<li><strong>Rò rỉ dữ liệu cá nhân (PII) lên kho lưu kết quả trên mây:</strong> Gắn email thật, token hay số CCCD vào đường dẫn URL hoặc nhãn (tag) chỉ số k6 sẽ đẩy thẳng dữ liệu cá nhân lên Prometheus hoặc bảng điều khiển Grafana Cloud. <em>Cách phòng:</em> chỉ dùng tài khoản test giả lập và không bao giờ nhét thông tin nhạy cảm vào nhãn chỉ số (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-4-metric-tag">Bài 3.4</a>).</li>
</ul>

<h3>6. Ở công ty làm thế nào</h3>
<p>Tại các công ty sản phẩm và doanh nghiệp gia công phần mềm lớn (như dự án ở FPT Software làm cho khách hàng quốc tế), Grafana k6 không phải một tệp lẻ nằm trên màn hình Desktop của một kỹ sư — nó đi theo quy trình bài bản:</p>
<ol>
<li><strong>Kịch bản k6 nằm trong Git (<code>tests/perf/</code>) và qua bước duyệt mã (Pull Request):</strong> Lập trình viên backend và kỹ sư QA/hiệu năng duyệt kịch bản cùng nhau — soi hành trình có sát thật không, có tham số hoá <code>__ENV</code> chưa, có lỡ để lọt token không và có dọn dữ liệu sạch sẽ không.</li>
<li><strong>Kế hoạch đo được duyệt &amp; báo trước trên kênh nhóm:</strong> Trước khi bắn bài load, stress hay soak test lên staging dùng chung, người chạy thông báo rõ mức RPS, khung giờ và người nhấn nút dừng để đội QA và frontend không mất công đi tìm lỗi &quot;sao staging tự dưng chậm rì&quot;.</li>
<li><strong>Chiến lược CI hai tốc độ (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Bài 4.5</a>):</strong> Mỗi Pull Request chạy một bài k6 <strong>smoke test</strong> gọn nhẹ (1–5 VU, 30 giây) có ngưỡng SLO trên <a href="/courses/github-actions">GitHub Actions</a> (xem <a href="/courses/github-actions/learn?lessonSlug=ga-0-1-may-toi-chay-duoc">GitHub Actions 0.1</a>) để chặn route vỡ hoặc tụt hiệu năng nghiêm trọng; còn bài load/soak đầy đủ chạy theo lịch ban đêm hoặc trước đợt phát hành trên hạ tầng staging riêng để máy runner dùng chung không làm nhiễu số.</li>
<li><strong>Báo cáo hiệu năng Trước/Sau gửi Tech Lead:</strong> Không PR nào khoe &quot;tối ưu API đặt phòng nhanh hơn&quot; được merge bằng cảm tính — người sửa phải đính kèm số đo k6 trước/sau (<code>p50/p95/p99</code>, RPS, tỉ lệ lỗi, mã commit SHA) đặt cạnh biểu đồ CPU/CSDL từ Grafana.</li>
<li><strong>Ưu tiên k6 OSS trước, nâng lên Cloud/phân tán khi thật sự cần:</strong> Đa số đội bắt đầu bằng k6 OSS miễn phí nối vào Prometheus/Grafana sẵn có; chỉ chuyển sang tự chạy <code>k6-operator</code> hoặc mua Grafana Cloud k6 khi CPU máy phát đơn lẻ tiệm cận/vượt ngưỡng kinh nghiệm khoảng 80% theo tài liệu k6 (mục tuning/hardware, chưa đo trong bài) hoặc tổ chức cần bắn từ nhiều châu lục và giữ biểu đồ so sánh dài hạn giữa các phiên bản.</li>
</ol>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>[Thực tập sinh / Fresher] &quot;Kịch bản Grafana k6 viết bằng JavaScript — vậy nó chạy trên Node.js đúng không? Em có <code>import axios</code> hay <code>fs</code> trong k6 được không?&quot;</strong><br>
<em>Câu trả lời mẫu:</em> Không ạ. Lõi thực thi của k6 viết bằng Go biên dịch, còn mỗi Người dùng ảo (VU) chạy JavaScript trong một máy ảo JS nhúng bên trong Go — không phải Node.js. Vì vậy các module đặc thù của Node như <code>node:fs</code> hay <code>axios</code> không chạy mặc định được; thay vào đó ta dùng module tích hợp của k6 như <code>k6/http</code> và hàm <code>open()</code>.<br>
<em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Tại sao tác giả k6 lại viết lõi bằng Go thay vì dùng luôn Node.js?&quot; &rarr; Vì một vòng lặp sự kiện đơn luồng của Node.js rất nhanh bão hoà 1 nhân CPU khi vừa bắn HTTP vừa parse JSON kiểm tra (làm méo độ trễ phía client), còn Go lập lịch hàng nghìn goroutine song song trên mọi nhân CPU với tầng mạng biên dịch rất nhẹ.<br>
<em>Lỗi trả lời hay gặp:</em> Khẳng định &quot;có ạ, k6 là gói npm cài bằng <code>npm install k6</code> và chạy trên Node&quot;.</li>
<li><strong>[Junior · 1–2 năm] &quot;Máy chủ nào cũng có sẵn ApacheBench (<code>ab</code>) miễn phí rồi. Tại sao lại phải mất công cài và học k6?&quot;</strong><br>
<em>Câu trả lời mẫu:</em> <code>ab</code> chỉ bắn được một URL tĩnh duy nhất theo mô hình tải Đóng (dễ dính coordinated omission) và chỉ nhìn mã trạng thái HTTP. Nó không mô phỏng được hành trình nhiều bước (đăng nhập &rarr; xem danh sách &rarr; đặt phòng), không kiểm tra nội dung JSON để bắt lỗi nghiệp vụ ngầm trả HTTP 200, không phát theo mô hình Mở (arrival-rate) và không đặt ngưỡng SLO tự đánh rớt CI. k6 làm trọn những việc đó bằng mã nguồn duyệt được trên Git.<br>
<em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Vậy khi nào <code>ab</code> (hoặc <code>wrk</code>/<code>hey</code>) vẫn có ích?&quot; &rarr; Khi cần vi đo nhanh trong 5 giây cho đúng một tuyến GET không trạng thái hoặc kiểm tra reverse proxy (sẽ học ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-3-cong-cu-nho">Bài 5.3</a>).<br>
<em>Lỗi trả lời hay gặp:</em> Chỉ trả lời &quot;vì k6 in kết quả đẹp hơn&quot; mà quên nhắc mô hình Mở/Đóng, hành trình nhiều bước, kiểm tra nghiệp vụ và ngưỡng CI.</li>
<li><strong>[Mid · 2–3 năm] &quot;Khi chạy k6 bằng Docker ở máy dev và trên CI hay gặp lỗi mạng hoặc lệch phiên bản nào? Bạn cấu hình thế nào để cùng một kịch bản chạy mượt ở mọi nơi?&quot;</strong><br>
<em>Câu trả lời mẫu:</em> Thứ nhất, gọi <code>http://localhost:&lt;cổng&gt;</code> bên trong container k6 sẽ dính <code>connection refused</code> vì <code>localhost</code> là chính container k6; cách xử lý là đọc địa chỉ từ <code>__ENV.BASE_URL</code> và truyền <code>host.docker.internal</code> (thêm <code>--add-host=host.docker.internal:host-gateway</code> trên Linux) hoặc gắn chung mạng Docker Compose. Thứ hai, chạy thẻ <code>grafana/k6:latest</code> dễ gây lệch phiên bản âm thầm giữa laptop và CI; phải luôn ghim rõ một thẻ phiên bản cụ thể.<br>
<em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Vì sao không nên tin số RPS tuyệt đối khi chạy k6 trong Docker Desktop trên máy Mac?&quot; &rarr; Vì Docker Desktop chạy trong một máy ảo Linux chia sẻ chung CPU/RAM với máy chủ và các ứng dụng khác; số đo trên laptop chỉ dùng để so sánh tương đối trước/sau.<br>
<em>Lỗi trả lời hay gặp:</em> Gợi ý dùng <code>--network host</code> như cách chữa vạn năng (cờ này không ánh xạ <code>localhost</code> máy chủ giống nhau trên máy ảo Docker Desktop của macOS/Windows).</li>
<li><strong>[Senior / SRE · 3+ năm] &quot;Khi nào bạn giữ k6 OSS tự vận hành, khi nào chuyển sang chạy phân tán hoặc Grafana Cloud k6? Khi tăng số VU lên rất lớn bạn canh rủi ro gì?&quot;</strong><br>
<em>Câu trả lời mẫu:</em> Giữ k6 OSS chạy một nút chừng nào giữ được CPU máy phát dưới khoảng 80% (ngưỡng kinh nghiệm theo tài liệu k6 mục tuning/hardware, chưa đo trong bài), RAM còn dư và đạt đủ RPS mục tiêu — vừa miễn phí, đơn giản, vừa nằm gọn trong mạng nội bộ. Chỉ chuyển sang tự vận hành <code>k6-operator</code> (nếu đội đã làm chủ Kubernetes) hoặc Grafana Cloud k6 khi cần phát tải từ nhiều vùng địa lý, số VU vượt trần một máy, hoặc cần nền tảng lưu lịch sử so sánh giữa các bản phát hành. Khi tăng VU lớn, phải canh RAM của từng máy ảo JS (không nhân bản tệp dữ liệu lớn ở pha init; dùng <code>SharedArray</code>), giới hạn cổng tạm/file descriptor, và tuyệt đối không mở trần staging nội bộ ra công cộng nếu thiếu Private Load Zone hay lọc IP chặt.<br>
<em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Làm sao chắc chắn một buổi chạy k6 nhiều VU không bị chính k6 làm nút thắt?&quot; &rarr; Theo dõi CPU, RAM, số descriptor mở của máy phát tải cùng chỉ số <code>dropped_iterations</code> và mức dùng VU của k6 song song với chỉ số server.<br>
<em>Lỗi trả lời hay gặp:</em> Nghĩ rằng k6 OSS bị khoá tính năng scenario/executor hoặc xuất Prometheus và bắt buộc mua bản Cloud mới chạy được.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li><strong>Tự đo nút thắt máy phát tải (Demo 1):</strong> Chạy <code>node chay/perf-3-1-gioi-thieu/01-loi-da-luong-vs-don-luong.mjs</code> trên máy bạn. Sau đó thử đổi tạm <code>WORKER_COUNT</code> từ <code>4</code> xuống <code>2</code>, chạy lại và đối chiếu RPS cùng <code>p95</code> giữa <code>1</code>, <code>2</code> và <code>4</code> luồng so với <code>ab</code> (nhớ trả <code>WORKER_COUNT = 4</code> về cũ sau khi thử).</li>
<li><strong>Tự đo chi phí RAM của từng máy ảo JS (Demo 2):</strong> Chạy <code>node chay/perf-3-1-gioi-thieu/02-chi-phi-vu-runtime.mjs</code>. Ghi lại đúng tỉ lệ rút ngắn thời gian <code>init</code> và mức giảm <code>heap_delta</code> giữa <code>per-vu-copy</code> với <code>shared-ro</code> ở mốc <code>VUs=60</code>, rồi thử nhẩm xem <code>per-vu-copy</code> sẽ nuốt bao nhiêu RAM ở mức <code>600</code> VU!</li>
<li><strong>Bắt lỗi &quot;xanh giả&quot; (Demo 3):</strong> Chạy <code>node chay/perf-3-1-gioi-thieu/03-ab-vs-kich-ban-k6.mjs</code>. Đọc kỹ vì sao Bước 1 (<code>ab</code>) báo <code>0</code> lỗi trong khi Bước 2 trả <code>exit_code=99</code>. Thử siết tạm hằng <code>SLO_P95_MS</code> từ <code>15.0</code> xuống <code>0.1</code> ms để thấy cả Bước 3 cũng bị chặn đỏ, rồi trả lại <code>15.0</code>.</li>
<li><strong>Cài k6 trên máy cá nhân (tuỳ chọn nếu máy bạn có Homebrew/Winget/Docker):</strong> Cài <code>k6</code> bản gốc (<code>brew install k6</code> trên macOS) hoặc kéo một thẻ cố định của ảnh Docker <code>grafana/k6</code>, chạy <code>k6 version</code>, rồi ghi phiên bản công cụ cùng bảng số đo Demo 1–3 vào tệp <code>perf-log.md</code> của dự án LabFlow (đã khởi tạo ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lab 0.4</a> và cập nhật ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-6-lab">Lab 2.6</a>) để sẵn sàng sang <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-2-script-dau">Bài 3.2</a>.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả ba kịch bản trong <code>chay/perf-3-1-gioi-thieu/</code> chạy trọn vẹn không lỗi bất thường, bạn ghi đủ các tỉ lệ trước/sau đo được trên máy mình cho Demo 1 (lợi ích đa luồng), Demo 2 (giảm init &amp; heap) và Demo 3 (<code>exit_code=99 &rarr; 0</code>) vào <code>perf-log.md</code>, và tự giải thích được trong 3 câu vì sao k6 KHÔNG phải Node.js cũng như khi nào cần (hoặc chưa cần) Grafana Cloud k6.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Grafana k6 (Công cụ đo tải mã nguồn mở)</span><span class="v">Công cụ dòng lệnh hướng lập trình viên do Load Impact ra mắt (2017) và được Grafana Labs mua lại (2021).</span></div>
<div class="kv"><span class="k">Virtual User — VU (Người dùng ảo)</span><span class="v">Một người dùng mô phỏng chạy trên goroutine Go riêng và sở hữu một máy ảo JavaScript nhúng tách biệt bên trong k6.</span></div>
<div class="kv"><span class="k">Go Core Engine (Lõi thực thi Go)</span><span class="v">Phần lõi biên dịch đa nhân viết bằng Go trong k6, phụ trách kết nối mạng, TLS, điều phối tải và tính toán chỉ số tốc độ cao.</span></div>
<div class="kv"><span class="k">Embedded JS Runtime (Trình chạy JavaScript nhúng)</span><span class="v">Máy ảo JS gọn nhẹ nhúng trong k6 (không phải Node.js) để chạy kịch bản của từng VU mà không có các API của Node như <code>fs</code>.</span></div>
<div class="kv"><span class="k">Load Testing as Code (Kiểm thử tải dạng mã nguồn)</span><span class="v">Cách viết bài đo tải thành mã lưu trong Git, duyệt qua Pull Request và kiểm tra tự động bằng ngưỡng SLO trong CI.</span></div>
<div class="kv"><span class="k">k6 OSS vs Grafana Cloud k6 (Bản mã nguồn mở vs Dịch vụ mây)</span><span class="v">Tệp nhị phân tự chạy miễn phí (đủ kịch bản/executor/đẩy Prometheus) so với dịch vụ trả phí có máy phát đa vùng và bảng lưu lịch sử sẵn.</span></div>
<div class="kv"><span class="k">host.docker.internal (Tên miền trỏ ra máy chủ host)</span><span class="v">Tên miền đặc biệt giúp container k6 gọi được API đang lắng nghe trên máy thật của bạn thay vì vòng ngược vào <code>localhost</code> của chính container.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><strong>Nguồn gốc &amp; sứ mệnh:</strong> Load Impact ra mắt k6 mã nguồn mở năm <strong>2017</strong> để đưa đo tải vào Git dưới dạng mã nguồn; <strong>Grafana Labs mua lại k6 năm 2021</strong> để ghép tạo tải chủ động thẳng vào hệ sinh thái Prometheus, Loki và Grafana.</li>
<li><strong>Lõi Go + kịch bản JS &ne; Node.js:</strong> k6 biên dịch tầng mạng, goroutine và gom chỉ số bằng Go đa nhân còn JS chạy trong máy ảo nhúng riêng theo từng VU — nên module Node (<code>fs</code>, <code>axios</code>) không chạy mặc định, và Demo 1 đã chứng minh xử lý song song tránh bão hoà máy phát tải.</li>
<li><strong>Kỷ luật bộ nhớ theo từng VU:</strong> Vì mỗi VU giữ một máy ảo JS riêng, nạp trùng tệp dữ liệu lớn ở pha init sẽ làm phình RAM và chậm khởi động (Demo 2 minh hoạ xu hướng tuyến tính này trên V8: <code>279,1 ms &rarr; 13,1 ms</code> và <code>+92,6 MB &rarr; +10,8 MB</code> khi dùng chung; trong k6 thật <code>SharedArray</code> lưu dữ liệu ở dạng đã tuần tự hoá).</li>
<li><strong>Cài gói gốc hay Docker:</strong> Dùng gói gốc (<code>brew</code>/<code>winget</code>, hoặc thêm khoá GPG &amp; kho APT của Grafana trước khi <code>apt-get install k6</code>) để dev nhanh, hoặc dùng thẻ <em>được ghim rõ</em> như <code>grafana/k6:1.x.y</code> trên Docker cho nhóm/CI — gắn <code>-v &quot;$PWD&quot;:/work -w /work</code> khi kịch bản dùng <code>open()</code>, luôn đọc địa chỉ qua <code>__ENV.BASE_URL</code> và dùng <code>host.docker.internal</code> khi gọi API trên máy từ container.</li>
<li><strong>Vượt xa <code>ab</code>:</strong> ApacheBench chỉ đo một URL tĩnh theo mô hình Đóng nên bỏ lọt lỗi nghiệp vụ ngầm trả HTTP 200 và cú vọt độ trễ đuôi trong hành trình nhiều bước (Demo 3: <code>ab</code> xanh giả so với quy trình kiểu k6 bắt gọn cả hai lỗi và thoát mã <code>99</code>).</li>
<li><strong>OSS trước, Cloud khi cần:</strong> k6 OSS miễn phí trọn bộ lõi kịch bản và executor (dư sức cho LabFlow và cuongthai.com); chỉ lên <code>k6-operator</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-6-phan-tan">Bài 4.6</a>) hay Grafana Cloud k6 khi tải vượt một máy hoặc cần lịch sử đa vùng — và tuyệt đối không mở trần staging nội bộ.</li>
</ul>

<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6</span><span class="lc-sub">Nguồn gốc tra cứu cách cài đặt (gói gốc &amp; Docker), tương thích runtime JavaScript, cờ CLI, scenario, threshold và khác biệt OSS vs Cloud.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 — Mô hình tải Mở và Đóng (Open vs Closed)</span><span class="lc-sub">Tài liệu chính thức nối trực tiếp lý thuyết Chương 2 sang các executor dựa trên VU và dựa trên tốc độ đến của k6.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Apache HTTP Server — ab (ApacheBench)</span><span class="lc-sub">Sổ tay chính thức của công cụ C đo một URL được chạy thật ở Demo 1 và Demo 3, giúp hiểu rõ các cờ và giới hạn của nó.</span></span>
</a>
<a class="link-card" href="https://jmeter.apache.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Trang chủ Apache JMeter</span><span class="lc-sub">Tài liệu gốc của công cụ đo tải trên JVM ra đời năm 1998 đại diện cho kỷ nguyên GUI/XML (học sâu ở Bài 5.1).</span></span>
</a>
<a class="link-card" href="https://docs.gatling.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Gatling</span><span class="lc-sub">Tham khảo công cụ đo tải dạng mã nguồn trên JVM được nhiều đội Java/Spring Boot ưa chuộng (học sâu ở Bài 5.2).</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Sách Google SRE — Giám sát hệ thống phân tán</span><span class="lc-sub">Trình bày Bốn tín hiệu vàng giúp hiểu vì sao Grafana mua k6 để ghép chỉ số tải phía client với giám sát phía server.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.2 — Your first script: VUs, duration, http.get and checks|||3.2 — Kịch bản đầu tiên: VU, thời lượng, http.get và check",
      slug: "perf-3-2-script-dau",
      type: "LESSON",
      isFreePreview: true,
      description: "Viết và giải phẫu kịch bản Grafana k6 đầu tiên: vòng đời 4 giai đoạn init/setup/default/teardown và tính cô lập VU, vì sao check() không làm test thất bại, tác động đo thật của sleep()/think time (cố định vs jitter) và cách đọc từng dòng bảng tóm tắt cuối.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.2 · k6 fundamentals</span>
<h2>Your first k6 script from line 1: lifecycle, http.get, checks that never fail the test, think time, and reading the summary</h2>
<p class="lead">In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-1-gioi-thieu">Lesson 3.1</a>, you saw why Grafana k6 pairs a multi-core Go engine with an isolated embedded JavaScript runtime per Virtual User (VU). Now it is time to write your first complete LabFlow k6 script from scratch and understand every line before you ever push it to CI. By the end of this lesson, you will master the 4-stage k6 lifecycle (<code>init &rarr; setup &rarr; default &rarr; teardown</code>) and per-VU state isolation, prove live why <code>check()</code> records failures without ever failing the test (exit code <code>0</code>!), measure how omitting <code>sleep()</code> turns 20 VUs into an accidental self-DDoS while separating the effects of random jitter versus staggered VU starts, and decode every line of the end-of-test summary without falling for the 4 classic beginner misreadings.</p>

<h3>1. Anatomy of your first k6 script: VUs, duration, http.get, and CLI flags</h3>
<p>Picture a <strong>pho shop running its lunch-hour dress rehearsal</strong>. You need four things on the kitchen whiteboard before opening the doors: how many simulated diners sit down at once (<code>vus</code> — Virtual Users), how long the rehearsal runs (<code>duration</code>), what each diner orders (<code>http.get()</code>), and a quick knob the head chef can turn on the spot to test with fewer diners for a 5-second dry run (CLI flags like <code>--vus</code> and <code>--duration</code>).</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-0-1-http">API Design 0.1 — The HTTP you actually need</a> and <a href="/courses/api-design/learn?lessonSlug=api-1-3-status">API Design 1.3 — Meaningful status codes</a>: those lessons explained HTTP request/response lines, headers, JSON bodies, and status semantics (<code>200</code>, <code>201</code>, <code>400</code>, <code>404</code>, <code>502</code>). <em>Quick refresher:</em> an HTTP response carries both a transport status code and a payload body. Here in k6, we inspect both <code>res.status</code> and <code>res.body</code> / <code>res.json()</code> at hundreds of requests per second.</p></div>

<p>Below is a complete, idiomatic first k6 script for the <strong>LabFlow</strong> room-booking API. Notice how clean and synchronous-looking it is — remember from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-1-gioi-thieu">Lesson 3.1</a> that inside each VU&#39;s Go goroutine, <code>http.get()</code> blocks only that one VU while Go schedules hundreds of other VUs in parallel (no <code>async/await</code> needed for standard HTTP calls):</p>

<pre><code class="language-javascript"><span class="tok-comment">// k6/labflow-first.js (illustration — NOT executed on this authoring machine because k6 is not installed;</span>
<span class="tok-comment">// equivalent behavior is executed and measured in Demos 1–3 below)</span>
import http from &#39;k6/http&#39;;
import { check, sleep } from &#39;k6&#39;;

<span class="tok-comment">// 1. INIT stage: runs once per VU, PLUS an extra pass at startup to read options and validate the script.</span>
<span class="tok-comment">// Define options, read env vars, load files via open() — NO side effects and NEVER call http.get() here!</span>
const BASE_URL = __ENV.BASE_URL || &#39;http://127.0.0.1:3000&#39;;

export const options = {
  vus: 10,
  duration: &#39;30s&#39;,
  summaryTrendStats: [&#39;avg&#39;, &#39;min&#39;, &#39;med&#39;, &#39;max&#39;, &#39;p(90)&#39;, &#39;p(95)&#39;, &#39;p(99)&#39;],
};

<span class="tok-comment">// 2. SETUP stage: runs ONCE before VUs start; returns JSON-serializable data.</span>
export function setup() {
  const health = http.get(BASE_URL + &#39;/api/health&#39;);
  if (health.status !== 200) {
    throw new Error(&#39;LabFlow staging is not healthy: HTTP &#39; + health.status);
  }
  const seed = http.post(BASE_URL + &#39;/api/test-sessions&#39;, null, {
    headers: { &#39;X-Test-Runner&#39;: &#39;k6-first-script&#39; },
  });
  return {
    sessionId: seed.json(&#39;sessionId&#39;),
    roomId: seed.json(&#39;roomId&#39;),
  };
}

<span class="tok-comment">// 3. VU (DEFAULT) stage: loops continuously for each VU until duration expires.</span>
export default function (data) {
  const res = http.get(BASE_URL + &#39;/api/rooms/&#39; + data.roomId, {
    headers: { &#39;X-Test-Session&#39;: data.sessionId },
  });

  check(res, {
    &#39;status is 200&#39;: (r) =&gt; r.status === 200,
    &#39;body ok is true&#39;: (r) =&gt; r.status === 200 &amp;&amp; r.json(&#39;ok&#39;) === true,
  });

  <span class="tok-comment">// Think time in SECONDS (not milliseconds!): random 0.8s to 1.6s</span>
  sleep(0.8 + Math.random() * 0.8);
}

<span class="tok-comment">// 4. TEARDOWN stage: runs ONCE after all VUs finish, receiving setup()&#39;s original data.</span>
export function teardown(data) {
  http.del(BASE_URL + &#39;/api/test-sessions/&#39; + data.sessionId);
}</code></pre>

<p>Read four subtle details in that 45-line file right away:</p>
<ul>
<li><strong>What <code>http.get(url, params)</code> returns:</strong> a Response object <code>res</code> with <code>res.status</code> (number, or <code>0</code> on network/DNS/timeout error), <code>res.body</code> (string or binary), <code>res.headers</code> (object), <code>res.timings</code> (breakdown in milliseconds: <code>duration</code>, <code>waiting</code>, <code>connecting</code>, etc.), and helper <code>res.json(selector)</code> (parses JSON and supports dot-path selectors like <code>res.json(&#39;rooms.0.id&#39;)</code>).</li>
<li><strong><code>vus</code> + <code>duration</code> is a Closed-model shortcut:</strong> Under the hood, setting <code>vus: 10, duration: &#39;30s&#39;</code> tells k6 to use the <code>constant-vus</code> executor — 10 Virtual Users looping in a <strong>Closed model</strong> (each VU waits for the response, sleeps, then sends the next request). Remember <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Lesson 2.2</a>: Closed models are great for your first script and smoke checks, while Open arrival-rate testing (<code>constant-arrival-rate</code>) comes in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Lesson 4.1</a>.</li>
<li><strong>Why the <code>init</code> stage runs extra times (keep it side-effect-free):</strong> In addition to running once per VU, k6 executes an extra <code>init</code> pass at startup to read <code>export const options</code> and validate the script (as well as when initializing <code>setup</code>/<code>teardown</code>). Therefore, top-level <code>init</code> code must never trigger side effects such as mutating external state or firing network calls.</li>
<li><strong>CLI flags override script <code>options</code> without editing code:</strong> k6 merges configuration in clear precedence order: <em>built-in defaults &lt; script <code>export const options</code> &lt; environment variables (<code>K6_VUS</code>, <code>K6_DURATION</code>) &lt; CLI flags</em>. That lets you keep <code>vus: 10, duration: &#39;30s&#39;</code> in Git while running a 1-VU smoke check from your terminal before scaling up:</li>
</ul>

<pre><code class="language-bash"><span class="tok-comment"># Illustration — run these commands on your own machine once k6 is installed (not executed here)</span>
<span class="tok-comment"># 1. Quick 1-VU, 1-iteration sanity check before firing full load</span>
k6 run --vus 1 --iterations 1 -e BASE_URL=http://127.0.0.1:3000 k6/labflow-first.js

<span class="tok-comment"># 2. Override VUs and duration from CLI, and include p(99) in the summary output</span>
k6 run --vus 20 --duration 60s --summary-trend-stats="avg,min,med,max,p(90),p(95),p(99)" k6/labflow-first.js</code></pre>

<h3>2. The 4-stage k6 test lifecycle: init &rarr; setup &rarr; default &rarr; teardown (and VU isolation)</h3>
<p>If you treat a k6 file like an ordinary Node.js script that executes top-to-bottom once, you will write bugs that either crash immediately or leak hundreds of dirty records into staging. Think of the 4 stages like <strong>running a shift at the pho shop</strong>:</p>
<ul>
<li><strong>Init (put on aprons):</strong> every waiter grabs their own notepad and reads the house rules before the shift starts. Nobody cooks or takes customer orders yet.</li>
<li><strong><code>setup()</code> (open the broth pot once):</strong> the manager prepares one shared test batch before doors open and hands every waiter a <em>photocopied sheet</em> (JSON-cloned <code>data</code>) with today&#39;s room code and test session ID.</li>
<li><strong><code>default(data)</code> (serve customers in a loop):</strong> each waiter loops through serving customers using their own copy of the sheet. If Waiter #1 scribbles a note on their own copy, Waiter #2 does <em>not</em> magically see that scribble!</li>
<li><strong><code>teardown(data)</code> (close and clean up once):</strong> after the last customer leaves, the manager cleans up the test batch once using the <em>original master sheet</em> from <code>setup()</code>.</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Stage 1 · Init</span><span class="lz-t">Top-level code (per VU)</span><span class="lz-d">Runs once per VU (+ script loading/setup/teardown). Imports, <code>options</code>, <code>open()</code>, custom metrics allowed. <strong>HTTP calls are forbidden!</strong></span></div>
<div class="lz-step"><span class="lz-k">Stage 2 · setup()</span><span class="lz-t">Runs ONCE before VUs</span><span class="lz-d">Optional. HTTP allowed (health check, seed test data, login once). Returns JSON-serializable <code>data</code> (default timeout: <code>60s</code>).</span></div>
<div class="lz-step"><span class="lz-k">Stage 3 · default(data)</span><span class="lz-t">Loops inside every VU</span><span class="lz-d">Required. Runs in parallel across VUs until <code>duration</code> or <code>iterations</code> finishes. Each VU receives its own isolated copy of <code>data</code>.</span></div>
<div class="lz-step"><span class="lz-k">Stage 4 · teardown(data)</span><span class="lz-t">Runs ONCE after VUs stop</span><span class="lz-d">Optional. HTTP allowed. Deletes test records seeded by <code>setup()</code> using <code>setup()</code>&#39;s original <code>data</code> (skipped if <code>setup()</code> failed).</span></div>
</div>

<table>
<thead>
<tr><th>Lifecycle stage</th><th>How many times it runs</th><th>HTTP allowed?</th><th><code>open()</code> file allowed?</th><th>Typical LabFlow job</th><th>Key gotcha</th></tr>
</thead>
<tbody>
<tr><td><strong>Init</strong> (top level)</td><td>Once per VU + setup/teardown load</td><td><strong>No</strong> (throws error)</td><td><strong>Yes</strong> (ONLY here!)</td><td><code>import</code>, <code>options</code>, read <code>__ENV</code>, init <code>SharedArray</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-5-auth-data">Lesson 3.5</a>)</td><td>Heavy top-level parsing repeats per VU (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-1-gioi-thieu">Lesson 3.1</a> Demo 2)</td></tr>
<tr><td><strong><code>setup()</code></strong></td><td>Exactly <strong>1</strong> time</td><td>Yes</td><td>No</td><td>Check <code>/api/health</code>, seed a temporary test session/room</td><td>Return value is JSON-serialized (functions/Maps/Sets disappear); timeout <code>setupTimeout</code> (default <code>60s</code>)</td></tr>
<tr><td><strong><code>default(data)</code></strong></td><td>Many times per VU (loop)</td><td>Yes</td><td>No</td><td>Execute user journey: <code>http.get</code>, <code>check</code>, <code>sleep</code></td><td>Mutating <code>data</code> or top-level variables stays trapped inside that single VU</td></tr>
<tr><td><strong><code>teardown(data)</code></strong></td><td>Exactly <strong>1</strong> time (if <code>setup()</code> succeeded)</td><td>Yes</td><td>No</td><td><code>DELETE</code> test records created in <code>setup()</code></td><td>Sees <code>setup()</code>&#39;s original return value, <em>not</em> items pushed during <code>default()</code>; skipped on double <code>Ctrl+C</code></td></tr>
</tbody>
</table>

<h4>Demo 1: Proving lifecycle efficiency and per-VU data isolation on LabFlow</h4>
<p>What actually happens when a beginner puts session seeding inside <code>default()</code> instead of <code>setup()</code>/<code>teardown()</code>, and what happens when VU #1 mutates <code>data</code>? Let us measure both live in <code>chay/perf-3-2-script-dau/01-vong-doi-vu-isolation.mjs</code> against a real LabFlow <code>node:http</code> server on <code>127.0.0.1:19721</code> (4 VUs, 1.2s duration, 150ms think time):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-3-2-script-dau/01-vong-doi-vu-isolation.mjs (core excerpt — k6 JSON-cloned data &amp; isolation)</span>
<span class="tok-comment">// Stage 2: setup() runs ONCE and serializes its return object as JSON (exactly like k6)</span>
const seeded = await reqJson(&#39;POST&#39;, &#39;/api/test-sessions&#39;);
const setupReturn = { sessionId: seeded.body.sessionId, roomId: seeded.body.roomId, originTag: &#39;from-setup&#39; };
const serializedForVus = JSON.stringify(setupReturn);

<span class="tok-comment">// Stage 3: each VU parses its OWN copy; VU#1 mutates data.originTag</span>
const vuData = JSON.parse(serializedForVus);
if (ctx.vuId === 1 &amp;&amp; ctx.localCounter === 1) {
  vuData.originTag = &#39;mutated-by-vu1&#39;;
}
<span class="tok-comment">// Stage 4: teardown(data) receives setup()&#39;s original serialized payload and cleans up ONCE</span>
const teardownData = JSON.parse(serializedForVus);
await reqJson(&#39;DELETE&#39;, &#39;/api/test-sessions/&#39; + teardownData.sessionId);</code></pre>

<p>Run Demo 1 on your machine (Node 22+, zero npm packages):</p>
<pre><code class="language-bash">node chay/perf-3-2-script-dau/01-vong-doi-vu-isolation.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, single run — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Single run (numbers on your machine will differ)
Target: http://127.0.0.1:19721 | Closed model: VUs=4, duration=1200ms, think_time=150ms

=== RUN A: ANTI-PATTERN (seed inside default(), NO setup/teardown) ===
iterations=32 | room_req_p50=2.25ms | room_req_p95=3.15ms (GET /api/rooms only)
server_stats: sessions_created=32 | sessions_deleted=0 | leaked_sessions=32 | room_reads=32

=== RUN B: PROPER k6 LIFECYCLE (init -&gt; setup -&gt; default -&gt; teardown) ===
lifecycle_calls: init=4 (1 per VU) | setup=1 | default_iters=32 | teardown=1
room_req_p50=2.20ms | room_req_p95=2.73ms (GET /api/rooms only) | cleanup_ok=true
server_stats: sessions_created=1 | sessions_deleted=1 | leaked_sessions=0 | room_reads=32
vu_data_isolation:
  VU#1: local_iters=8 | data.originTag=&quot;mutated-by-vu1&quot;
  VU#2: local_iters=8 | data.originTag=&quot;from-setup&quot;
  VU#3: local_iters=8 | data.originTag=&quot;from-setup&quot;
  VU#4: local_iters=8 | data.originTag=&quot;from-setup&quot;
  teardown(data): data.originTag=&quot;from-setup&quot; (VU#1 mutation did NOT reach other VUs or teardown)

=&gt; Comparison: sessions_created 32 -&gt; 1 | leaked_sessions 32 -&gt; 0</div>

<p>Look at those before-and-after numbers side by side: moving session creation out of <code>default()</code> into <code>setup()</code> + <code>teardown()</code> eliminated redundant write traffic (<code>sessions_created: 32 &rarr; 1</code>) and dropped leaked server sessions from <strong><code>32 &rarr; 0</code></strong>. Notice that when both runs measure the exact same endpoint (<code>GET /api/rooms/...</code> only), request latency is comparable (<code>p95 = 3.15 ms</code> vs. <code>2.73 ms</code>) — the real defect of Run A is polluting staging with 32 extra <code>POST /api/test-sessions</code> calls and 32 uncleaned sessions in just 1.2 seconds. And look at the isolation proof: even though <code>VU#1</code> changed <code>data.originTag</code> to <code>&quot;mutated-by-vu1&quot;</code>, <code>VU#2</code>, <code>VU#3</code>, <code>VU#4</code>, and <code>teardown(data)</code> all still saw <code>&quot;from-setup&quot;</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming VU mutations inside <code>default(data)</code> show up in <code>teardown(data)</code> (or calling <code>http.get()</code> in init).</strong> Many Node.js developers create an array <code>data.createdBookingIds = []</code> in <code>setup()</code>, push booking IDs into it inside <code>default(data)</code>, and loop over it inside <code>teardown(data)</code> to delete them. In k6, that array arrives <strong>completely empty</strong> in <code>teardown(data)</code> because every VU mutated its own isolated copy! Fix: tag every test record with a unique run prefix returned by <code>setup()</code> (e.g., <code>runPrefix: &#39;k6-run-1701&#39;</code>), and have <code>teardown(data)</code> call a cleanup endpoint that deletes all records matching that prefix (see <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-5-auth-data">Lesson 3.5</a>). Likewise, never call <code>http.get()</code> at the top level — k6 immediately rejects HTTP calls in the init stage.</p></div>

<h3>3. check() does NOT fail your test — and how it differs from expect() in unit tests</h3>
<p>This is the single most common bug in beginner k6 scripts pushed to GitHub Actions: writing <code>check(res, { &#39;status is 200&#39;: (r) =&gt; r.status === 200 })</code> and assuming CI will turn red if the API returns 500s. <strong>It will NOT!</strong></p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/testing/learn?lessonSlug=tst-1-1-cau-truc">Testing 1.1 — Anatomy of a test: arrange, act, assert</a> and <a href="/courses/nodejs/learn?lessonSlug=nodejs-14-3-supertest">Node.js 14.3 — Testing HTTP with supertest</a>: in functional unit/integration tests (Vitest, Jest, Supertest), an assertion like <code>expect(res.status).toBe(200)</code> throws immediately and turns the whole test run RED. <em>Quick refresher:</em> functional tests verify binary correctness on 1 request. Here in load testing, a single transient hiccup out of 10,000 requests should be <em>measured as a rate</em>, not abort the whole test — which is why k6 separates <code>check()</code> (measurement) from <code>thresholds</code> (pass/fail verdict).</p></div>

<p>Think of <code>check()</code> like a <strong>quality-control inspector standing at the pho kitchen pass with a clipboard</strong>. When a bowl comes out lukewarm, the inspector marks an <code>✗</code> on the tally sheet so at the end of lunch you know &quot;92% of bowls met temperature standards.&quot; The inspector does <strong>not</strong> pull the fire alarm and shut down the kitchen mid-rush! If you want the rehearsal to officially FAIL whenever fewer than 99% of bowls pass, you write a separate rule called a <strong>threshold</strong> (covered in full in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Lesson 3.3</a>).</p>

<table>
<thead>
<tr><th>Mechanism</th><th>Where used</th><th>Stops execution on failure?</th><th>Makes process exit non-zero?</th><th>Main purpose</th></tr>
</thead>
<tbody>
<tr><td><code>expect(...)</code></td><td>Vitest / Jest / Supertest</td><td><strong>Yes</strong> (throws AssertionError)</td><td><strong>Yes</strong> (CI fails)</td><td>Prove 1 deterministic functional case works</td></tr>
<tr><td><code>check(res, {...})</code></td><td>Grafana k6 (this lesson)</td><td><strong>No</strong> (records pass/fail &amp; returns boolean)</td><td><strong>No</strong> (still exits <code>0</code> even at 0%!)</td><td>Measure % of responses meeting HTTP &amp; business rules under load</td></tr>
<tr><td><code>thresholds</code></td><td>Grafana k6 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Lesson 3.3</a>)</td><td>Optional (<code>abortOnFail</code>)</td><td><strong>Yes</strong> (exit code <code>99</code>)</td><td>Enforce SLO pass/fail gates automatically in CI</td></tr>
</tbody>
</table>

<p>There are two more critical facts about <code>check()</code> that separate clean scripts from noisy ones:</p>
<ol>
<li><strong><code>check()</code> returns a boolean (<code>true</code> if every check in that call passed, <code>false</code> otherwise):</strong> In a multi-step journey (<code>GET /api/rooms</code> &rarr; <code>POST /api/bookings</code>), capture <code>const ok = check(...)</code> and exit the current iteration early (<code>if (!ok) { sleep(1); return; }</code>) so the VU does not fire a nonsensical <code>POST</code> with <code>roomId = undefined</code>.</li>
<li><strong>Guard <code>res.json()</code> before calling it inside <code>check()</code>:</strong> When nginx or Cloudflare returns a <code>502 Bad Gateway</code> HTML page, calling <code>res.json(&#39;ok&#39;)</code> unconditionally throws a <code>SyntaxError</code>, aborting the iteration <em>before</em> <code>check()</code> can even record the failure — which paradoxically makes your <code>checks</code> percentage look artificially <strong>higher</strong>!</li>
</ol>

<pre><code class="language-javascript"><span class="tok-comment">// k6/labflow-check-safe.js (illustration — safe check() pattern; tested in Demo 2 below)</span>
import http from &#39;k6/http&#39;;
import { check, sleep } from &#39;k6&#39;;

export default function () {
  const roomsRes = http.get(&#39;http://127.0.0.1:3000/api/rooms&#39;);

  <span class="tok-comment">// Guard JSON parsing so a 502 HTML page never throws SyntaxError and hides a failed check</span>
  let parsed = null;
  if (roomsRes.status === 200) {
    try { parsed = roomsRes.json(); } catch (_) { parsed = null; }
  }

  const step1Ok = check(roomsRes, {
    &#39;rooms status is 200&#39;: (r) =&gt; r.status === 200,
    &#39;rooms ok is true &amp; non-empty&#39;: () =&gt; Boolean(parsed &amp;&amp; parsed.ok === true &amp;&amp; parsed.rooms.length &gt; 0),
  });

  if (!step1Ok) {
    sleep(1);
    return; <span class="tok-comment">// Skip step 2 cleanly instead of sending a bogus POST with roomId=undefined</span>
  }

  const bookRes = http.post(
    &#39;http://127.0.0.1:3000/api/bookings&#39;,
    JSON.stringify({ roomId: parsed.rooms[0].id }),
    { headers: { &#39;Content-Type&#39;: &#39;application/json&#39; } },
  );
  check(bookRes, { &#39;booking created (201)&#39;: (r) =&gt; r.status === 201 });
  sleep(1);
}</code></pre>

<h4>Demo 2: Proving live that check() exits 0 — and how unguarded JSON.parse fakes a higher check rate</h4>
<p>In <code>chay/perf-3-2-script-dau/02-check-khong-lam-fail.mjs</code>, our LabFlow server on <code>127.0.0.1:19722</code> injects two realistic production faults on <code>GET /api/rooms</code>: <strong>10% HTTP 502 HTML pages</strong> (like nginx when Express crashes) and <strong>10% silent business errors returning HTTP 200 <code>{&quot;ok&quot;:false}</code></strong>. Watch all three cases run 100 iterations (5 VUs &times; 20 iterations):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-3-2-script-dau/02-check-khong-lam-fail.mjs (core excerpt — 3 comparison cases)</span>
<span class="tok-comment">// Case 1: guarded check(), NO threshold -&gt; checks=85.00%, yet exit_code=0!</span>
<span class="tok-comment">// Case 2: unguarded JSON.parse(roomsRes.body) + ignoring check() return -&gt; 10 SyntaxErrors + 10 bogus HTTP 400 POSTs!</span>
<span class="tok-comment">// Case 3: guarded check() + if (!step1Ok) continue + threshold (checks rate &gt; 0.95) -&gt; exit_code=99!</span></code></pre>

<p>Run Demo 2 on your machine:</p>
<pre><code class="language-bash">node chay/perf-3-2-script-dau/02-check-khong-lam-fail.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, single run — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Single run (numbers on your machine will differ)
Target: http://127.0.0.1:19722 | 100 iterations (5 VUs x 20 iters) | Injected faults: 10% HTTP 502 HTML + 10% HTTP 200 {ok:false}

=== CASE 1: check() ONLY (NO thresholds configured) ===
http_reqs=180 | http_req_failed=10/180 (5.56%) | checks=170/200 (85.00%)
unhandled_exceptions=0 | skipped_step2=20 | thresholds=NONE -&gt; exit_code=0 (CI sees GREEN!)
  [FAIL] rooms status is 200: pass=90 fail=10
  [FAIL] rooms ok is true &amp; non-empty: pass=80 fail=20

=== CASE 2: TRAP (unguarded JSON.parse on 502 HTML + ignoring check() return) ===
http_reqs=190 | http_req_failed=20/190 (10.53%) | checks=170/180 (94.44%)
unhandled_exceptions=10 (SyntaxError on 502 HTML!) | bogus_bookings_sent=10 (wasted HTTP 400!) | exit_code=0

=== CASE 3: GUARDED check() + if (!ok) return + THRESHOLD (checks rate &gt; 95%) ===
http_reqs=180 | http_req_failed=10/180 (5.56%) | checks=250/280 (89.29%)
unhandled_exceptions=0 | bogus_bookings_sent=0 | skipped_step2=20
threshold checks rate&gt;0.95: CROSSED -&gt; exit_code=99 (CI catches RED!)</div>

<p>Pause and appreciate what Demo 2 just proved with real numbers:</p>
<ul>
<li><strong>Case 1 proves the headline rule:</strong> 20 out of 100 room fetches were broken (<code>checks = 85.00%</code>), yet without a threshold the process exited with <strong><code>exit_code = 0</code></strong> — GitHub Actions would display a big green checkmark! Notice also that <code>http_req_failed</code> only counted the 10 HTTP <code>502</code>s (<code>5.56%</code>) and completely missed the 10 HTTP <code>200 {&quot;ok&quot;:false}</code> responses.</li>
<li><strong>Case 2 exposes a sneaky measurement illusion:</strong> When <code>JSON.parse()</code> ran unguarded before <code>check()</code>, the 10 HTML <code>502</code> pages threw <code>SyntaxError</code> and crashed out of the iteration before <code>check()</code> could record them — making the reported <code>checks</code> rate jump <strong>deceptively from <code>85.00%</code> up to <code>94.44%</code></strong>! Worse, ignoring <code>check()</code>&#39;s boolean return fired 10 bogus <code>POST /api/bookings</code> calls (HTTP <code>400</code>), doubling <code>http_req_failed</code> to <code>10.53%</code>.</li>
<li><strong>Case 3 fixes everything:</strong> <code>unhandled_exceptions: 10 &rarr; 0</code>, <code>bogus_bookings_sent: 10 &rarr; 0</code>, and adding a preview threshold (<code>checks: [&#39;rate&gt;0.95&#39;]</code>, taught deeply in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Lesson 3.3</a>) flipped the verdict to <strong><code>exit_code = 99</code></strong> so CI catches the regression automatically.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Putting <code>check()</code> in CI without a <code>thresholds</code> block (the &quot;Forever Green&quot; load test).</strong> Teams routinely add a k6 step to GitHub Actions full of detailed <code>check()</code> assertions, celebrate green builds for months, and only realize after a production outage that <code>checks</code> had quietly fallen to 60% while k6 kept exiting <code>0</code>. Always pair <code>check()</code> with a threshold like <code>thresholds: { checks: [&#39;rate&gt;0.99&#39;] }</code> (covered in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Lesson 3.3</a>).</p></div>

<h3>4. sleep() and think time: avoiding self-DDoS and synchronized waves</h3>
<p>Suppose LabFlow has <strong>20 students</strong> browsing available rooms at the same time (<code>vus: 20</code>). A real student loads the room list, reads room capacities for 2–5 seconds, and clicks a room. Now imagine what happens if you forget <code>sleep()</code> in your k6 script: your 20 VUs turn into <strong>20 hyperactive robots that swallow a bowl of pho in 0.000 seconds and immediately slam the table demanding the next bowl</strong>.</p>
<p>You already know the exact math from Little&#39;s Law in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Lesson 1.2</a> (<code>L = &lambda; &times; W</code>). In a Closed-model k6 script with <code>vus</code>, average response time <code>W</code>, and think time <code>T</code>, achieved throughput is:</p>
<p><code>RPS &approx; VUs / (W + T)</code></p>
<p>Let us estimate the order of magnitude before running any code (explicit assumptions: <code>VUs = 20</code>, server DB pool has 4 connections, each query takes ~4 ms; under 20 concurrent hammerers, 20 requests queue behind 4 slots so average wait+work is roughly <code>5 &times; 4 ms &approx; 20 ms = 0.020 s</code>; when think time <code>T = 0.25 s</code> reduces queuing, <code>W</code> stays near <code>~0.007 s</code>):</p>
<ul>
<li><strong>Without <code>sleep()</code> (<code>T = 0</code>):</strong> <code>RPS &approx; 20 / 0.020 &approx; 1,000 RPS</code> — just 20 VUs hammer a 4-connection DB pool at nearly 1,000 requests per second!</li>
<li><strong>With <code>sleep(0.25)</code> (<code>T = 0.25 s</code>):</strong> <code>RPS &approx; 20 / (0.007 + 0.250) &approx; 78 RPS</code> — more than <strong>12&times; less artificial flooding</strong> from the exact same 20 VUs!</li>
</ul>
<p>And there is a second, subtler question: <strong>fixed <code>sleep(0.25)</code> vs. randomized jitter <code>sleep(0.15 + Math.random() * 0.20)</code> vs. staggered VU starts</strong>. When all 20 VUs start at <code>t = 0</code> and sleep the exact same constant duration, they tend to stay locked in step — arriving at your 4-connection database pool in synchronized 20-request bursts every 250 ms, which can elevate <code>p95</code> and <code>p99</code> queue wait times. To make traffic clumping (&quot;bursts&quot;) visible beyond a 1-second average RPS, Demo 3 below also reports <code>max_50ms_burst</code> — <strong>the largest number of requests arriving within any single 50 ms window</strong>. Compare how 20 VUs land across six consecutive 50 ms windows:</p>

<table>
<thead>
<tr><th>Arrival pattern (20 VUs, 250 ms mean think time)</th><th>0–50 ms</th><th>50–100 ms</th><th>100–150 ms</th><th>150–200 ms</th><th>200–250 ms</th><th>250–300 ms</th><th>Typical <code>max_50ms_burst</code></th></tr>
</thead>
<tbody>
<tr><td><strong>Synchronized wave</strong> (fixed <code>sleep(0.25s)</code>, all start at <code>t = 0</code>)</td><td><strong>20 reqs</strong> (4 run, 16 wait)</td><td>0</td><td>0</td><td>0</td><td>0</td><td><strong>20 reqs</strong> (wave repeats)</td><td><code>~20</code></td></tr>
<tr><td><strong>Spread evenly</strong> (staggered start + jittered <code>sleep</code>)</td><td>~3–4 reqs</td><td>~3–4 reqs</td><td>~3–4 reqs</td><td>~3–4 reqs</td><td>~3–4 reqs</td><td>~3–4 reqs</td><td><code>~6–9</code></td></tr>
</tbody>
</table>

<p>Notice one subtle detail we will test explicitly in Demo 3: if all 20 VUs still start at <code>t = 0</code> together, <strong>jitter alone</strong> cannot eliminate the very first 20-request launch wave at <code>t = 0</code> (which matters a lot in a short test!). Combining <strong>staggered VU starts</strong> (like ramping up VUs with k6 <code>stages</code>) with <strong>random jitter</strong> spreads both the initial launch and all subsequent waves (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-3-kich-ban">Lesson 2.3</a>).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Passing milliseconds to k6 <code>sleep()</code> because of Node.js habit!</strong> In JavaScript/Node.js, <code>setTimeout(fn, 1000)</code> sleeps for 1,000 <em>milliseconds</em> (1 second). In Grafana k6, <strong><code>sleep(t)</code> takes SECONDS</strong> (floats allowed, e.g., <code>sleep(0.5)</code> for 500 ms). Writing <code>sleep(1000)</code> tells every VU to sleep for <strong>1,000 seconds (~16 minutes 40 seconds)</strong> — so your 30-second test sends 1 request per VU and then sits completely idle waiting to shut down!</p></div>

<h4>Demo 3 (Part A): Separating NO sleep, Fixed sleep, Jitter ONLY, and Jitter + staggered start (median of 5 trials)</h4>
<p>To avoid confusing jitter with staggered start — and to reduce single-run noise — <code>chay/perf-3-2-script-dau/03-sleep-think-time-va-summary.mjs</code> runs <strong>4 separate modes</strong> against a LabFlow API on <code>127.0.0.1:19723</code> backed by a simulated 4-connection DB pool (4 ms per query), taking the <strong>median across 5 trials</strong> (<code>VUS = 20</code>, <code>DURATION_MS = 2000</code> per trial):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-3-2-script-dau/03-sleep-think-time-va-summary.mjs (core excerpt — 4 isolated modes)</span>
<span class="tok-comment">// Only mode 4 staggers initial VU start; mode 3 keeps simultaneous t=0 start to isolate jitter alone</span>
if (mode === &#39;jitter-staggered&#39;) {
  await delay((vuIdx / VUS) * MEAN_THINK_MS);
}
<span class="tok-comment">// Inside the VU loop:</span>
if (mode === &#39;fixed-sleep&#39;) {
  await delay(MEAN_THINK_MS);                   <span class="tok-comment">// equivalent to k6: sleep(0.25)</span>
} else if (mode === &#39;jitter-only&#39; || mode === &#39;jitter-staggered&#39;) {
  const jitterMs = 150 + Math.random() * 200;   <span class="tok-comment">// equivalent to k6: sleep(0.15 + Math.random() * 0.2)</span>
  await delay(jitterMs);
}
<span class="tok-comment">// mode === &#39;no-sleep&#39;: zero pause between requests (tight loop!)</span></code></pre>

<p>Run Demo 3 on your machine (takes ~40–45 seconds for 5 trials &times; 4 modes):</p>
<pre><code class="language-bash">node chay/perf-3-2-script-dau/03-sleep-think-time-va-summary.mjs</code></pre>

<p>Real output (Part A) measured on the authoring machine (macOS arm64, Node v26.8.1, median of 5 trials per mode — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Median of 5 trials per mode (numbers on your machine will differ)
Target: http://127.0.0.1:19723/api/rooms (DB pool=4, ~4ms query) | Closed model: VUs=20, duration=2000ms/trial

=== PART A: IMPACT OF sleep(), JITTER &amp; STAGGERED START (median of 5 trials, 20 VUs, 2s/trial) ===
1. NO sleep() (think=0ms)           | rps= 890.6 | http_p50= 22.33ms | http_p95= 24.35ms | http_p99= 25.35ms | iter_med= 22.33ms | max_50ms_burst=60
2. Fixed sleep(0.25s)               | rps=  76.9 | http_p50=  7.19ms | http_p95= 16.69ms | http_p99= 26.50ms | iter_med=258.02ms | max_50ms_burst=20
3. Jitter ONLY (0.15s..0.35s)       | rps=  71.4 | http_p50=  6.66ms | http_p95= 15.57ms | http_p99= 25.50ms | iter_med=262.30ms | max_50ms_burst=20
4. Jitter + staggered start         | rps=  68.4 | http_p50=  6.62ms | http_p95=  7.16ms | http_p99=  7.69ms | iter_med=253.89ms | max_50ms_burst=9
=&gt; Tight-loop flood vs think time (1 -&gt; 2): RPS 890.6 -&gt; 76.9 | http_p50 22.33ms -&gt; 7.19ms
=&gt; Fixed vs Jitter ONLY (2 -&gt; 3): http_p95 16.69ms -&gt; 15.57ms | http_p99 26.50ms -&gt; 25.50ms
=&gt; Fixed vs Jitter + staggered (2 -&gt; 4): max_50ms_burst 20 -&gt; 9 | http_p95 16.69ms -&gt; 7.16ms | http_p99 26.50ms -&gt; 7.69ms</div>

<p>First, remember a key statistical point about Little&#39;s Law (<code>RPS = VUs / (W + T)</code>): it is a mathematical <em>identity</em> in steady state, so plugging the measured <code>W</code> back into the formula and seeing it match is expected by definition — do not call that an experimental &quot;verification.&quot; Its practical value is helping you predict expected RPS ahead of time when you estimate <code>W</code> and <code>T</code>, and explaining mathematically why omitting <code>sleep()</code> (<code>T = 0</code>) sends RPS soaring. Now read what isolating all 4 modes actually proved:</p>
<ul>
<li><strong>Mode 1 &rarr; Mode 2 (Adding think time):</strong> RPS drops from an unrealistic <code>890.6 RPS</code> flood to <code>76.9 RPS</code>, and median latency plunges from <code>22.33 ms</code> to <code>7.19 ms</code>. Yet <code>http_p95 = 16.69 ms</code>, <code>http_p99 = 26.50 ms</code>, and <code>max_50ms_burst = 20</code> stay elevated because all 20 VUs hit the 4-slot pool together.</li>
<li><strong>Mode 2 &rarr; Mode 3 (Jitter ONLY, keeping simultaneous <code>t = 0</code> start):</strong> Isolating jitter alone in a short 2-second window barely moves tail latency (<code>http_p95: 16.69 ms &rarr; 15.57 ms</code>, <code>http_p99: 26.50 ms &rarr; 25.50 ms</code>) and leaves <code>max_50ms_burst = 20</code> unchanged! Why? Because all 20 VUs still collide on iteration 1 at <code>t = 0</code> — in a 2-second run (~150–160 requests), that single launch wave of 20 requests already makes up &gt;12% of all samples and dominates <code>p95</code>/<code>p99</code> before jitter spreads later waves.</li>
<li><strong>Mode 2 &rarr; Mode 4 (Jitter + staggered start):</strong> Once you <em>also</em> stagger initial VU starts across 250 ms (just like ramping VUs gradually in k6 <code>stages</code>) alongside jittered <code>sleep()</code>, the initial launch wave disappears too: <code>max_50ms_burst</code> drops <code>20 &rarr; 9</code>, <code>http_p95</code> drops <code>16.69 ms &rarr; 7.16 ms</code>, and <code>http_p99</code> drops <code>26.50 ms &rarr; 7.69 ms</code>. <em>(Honest measurement note: Mode 4&#39;s <code>68.4 RPS</code> is slightly below Mode 2&#39;s <code>76.9 RPS</code> because staggering initial starts across 250 ms trims the start of a short 2-second window. By Little&#39;s Law, the expected steady-state throughput on a much longer run is <code>VUs / (W + T) &approx; 20 / (0.007 + 0.250) &approx; 78 RPS</code> — note that this is a theoretical prediction, not measured here.)</em></li>
</ul>

<div class="callout warn"><p><strong>Measurement variance note:</strong> Even though Demo 3 reports medians over 5 short trials (2 s each), tail percentiles (<code>p95</code>/<code>p99</code>) on a local machine fluctuate from run to run due to OS scheduling, timer jitter, and random draws. Re-run the script <strong>3–5 times</strong> yourself before drawing conclusions from any single run.</p></div>

<h3>5. Reading the k6 end-of-test summary line by line (and 4 places beginners misread it)</h3>
<p>When a k6 test finishes, it prints an end-of-test summary to your terminal. Because this authoring machine does not have the <code>k6</code> binary installed, Part B of Demo 3 (<code>03-sleep-think-time-va-summary.mjs</code>) prints the real measured numbers from Mode 4 (last trial) formatted with k6 metric names for teaching purposes:</p>

<div class="callout warn"><p><strong>Important — THIS IS NOT real <code>k6</code> output:</strong> The block below is printed by our Node simulation script, not by the <code>k6</code> binary. Real <code>k6 run</code> output includes additional lines and markers that this Node table omits: the progress/completion line (<code>running (…), 20/20 VUs</code>), <code>✓</code>/<code>✗</code> pass/fail symbols before <code>checks</code> and thresholded metrics (e.g., <code>✓ checks</code>, <code>✗ http_req_duration</code>), the <code>{ expected_response:true }</code> sub-line under <code>http_req_duration</code>, and per-phase HTTP timings (<code>http_req_blocked</code>, <code>connecting</code>, <code>tls_handshaking</code>, <code>sending</code>, <code>receiving</code>).</p></div>

<div class="out">=== PART B: NODE-SIMULATED SUMMARY (NOT real k6 output — real numbers from Mode 4, last trial) ===
  checks.........................: 100.00%  310 out of 310
  data_received..................: 141.7 kB  62.0 kB/s
  data_sent......................: 11.8 kB  5.2 kB/s
  http_req_duration..............: avg=6.38ms min=4.40ms med=6.63ms max=7.91ms p(90)=7.02ms p(95)=7.18ms p(99)=7.81ms
  http_req_failed................: 0.00%   0 out of 155
  http_req_waiting...............: avg=6.35ms min=4.36ms med=6.61ms max=7.77ms p(90)=6.98ms p(95)=7.16ms p(99)=7.77ms
  http_reqs......................: 155     67.82/s
  iteration_duration.............: avg=259.45ms min=157.52ms med=253.36ms max=357.54ms p(90)=341.19ms p(95)=350.54ms p(99)=356.56ms
  iterations.....................: 155     67.82/s
  vus............................: 20      min=20 max=20
  vus_max........................: 20      min=20 max=20</div>

<p>For comparison, here is what the extra lines in a <strong>real <code>k6 run</code> terminal summary</strong> look like (illustrative layout only — not executed on this machine):</p>

<pre><code class="language-text"># ILLUSTRATION — real k6 run summary shape (NOT executed here; numbers are illustrative)
running (0m30.0s), 00/20 VUs, 2300 complete and 0 interrupted iterations
default ✓ [======================================] 20 VUs  30s

  ✓ status is 200
  ✓ body ok is true

  ✓ checks.........................: 100.00% ✓ 4600     ✗ 0
  ✗ http_req_duration..............: avg=18.4ms min=4.2ms med=12.1ms max=195ms p(90)=28.0ms p(95)=44.2ms p(99)=128.5ms
      { expected_response:true }...: avg=18.4ms min=4.2ms med=12.1ms max=195ms p(90)=28.0ms p(95)=44.2ms p(99)=128.5ms</code></pre>

<p>Notice three key cues in real <code>k6</code> output that you will rely on every day: (1) the <code>running (…), 00/20 VUs, … complete and 0 interrupted iterations</code> line confirms whether iterations finished cleanly or got cut off at shutdown; (2) the <code>✓</code> / <code>✗</code> prefix marks every check and every configured <code>threshold</code> (for example, <code>✗ http_req_duration</code> means a latency threshold breached and k6 exited with code <code>99</code> — covered in full in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Lesson 3.3</a>); and (3) the indented <code>{ expected_response:true }</code> line isolates latency of valid HTTP responses. When automating reports in CI, do not scrape this terminal text — export machine-readable JSON with <code>--summary-export=summary.json</code> or customize JSON/JUnit/HTML output via the <code>handleSummary(data)</code> callback (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Lesson 4.5</a>).</p>

<p>Never scan a k6 summary top-to-bottom blindly — read it in <strong>4 diagnostic layers</strong> so you catch broken runs before ever trusting latency numbers:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 · Validity first</span><span class="lz-v"><code>checks</code> &amp; <code>http_req_failed</code> — Did the API actually return valid answers? Fast <code>500</code> errors are worthless!</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Request latency</span><span class="lz-v"><code>http_req_duration</code> (especially <code>{ expected_response:true }</code> in k6) &amp; <code>http_req_waiting</code> (TTFB) — Focus on <code>med</code>, <code>p(95)</code>, <code>p(99)</code>, never just <code>avg</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Lesson 1.1</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · Throughput &amp; loop</span><span class="lz-v"><code>http_reqs</code>, <code>iterations</code>, <code>iteration_duration</code> (includes <code>sleep()</code>!), <code>vus</code>, <code>vus_max</code> — Did we generate the intended RPS?</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 · Network payload</span><span class="lz-v"><code>data_received</code> &amp; <code>data_sent</code> — Spot bloated unpaginated JSON responses or bandwidth limits early.</span></div>
</div>

<table>
<thead>
<tr><th>Summary metric</th><th>Type</th><th>Demo 3 (Mode 4) value</th><th>What it actually measures</th><th>Warning sign to watch for</th></tr>
</thead>
<tbody>
<tr><td><code>checks</code></td><td>Rate</td><td><code>100.00%</code> (310/310)</td><td>Pass ratio across every assertion inside <code>check()</code></td><td>Below 100% (or SLO) — inspect the <code>✗</code> lines above the summary to see which check failed</td></tr>
<tr><td><code>http_req_failed</code></td><td>Rate</td><td><code>0.00%</code> (0/155)</td><td>Requests failing transport or returning non-2xx/3xx status by default</td><td><code>0.00%</code> while <code>checks &lt; 100%</code> means silent HTTP 200 business errors!</td></tr>
<tr><td><code>http_req_duration</code></td><td>Trend</td><td><code>med=6.63ms p(95)=7.18ms p(99)=7.81ms</code></td><td>Total HTTP time: <code>sending + waiting + receiving</code> (excludes DNS/TCP/TLS connect)</td><td>Real k6 also prints <code>{ expected_response:true }</code>; watch if overall is faster than expected responses (fast 4xx/5xx!)</td></tr>
<tr><td><code>http_req_waiting</code></td><td>Trend</td><td><code>med=6.61ms p(95)=7.16ms</code></td><td>Time to First Byte (TTFB) — server processing + network round-trip</td><td>Close to <code>http_req_duration</code> means server work dominates; large gap means huge response download (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-4-metric-tag">Lesson 3.4</a>)</td></tr>
<tr><td><code>http_reqs</code></td><td>Counter</td><td><code>155 (67.82/s)</code></td><td>Total HTTP requests sent and average RPS</td><td>Lower than expected in Closed model &rArr; server slowed down or <code>sleep()</code> was too large</td></tr>
<tr><td><code>iteration_duration</code></td><td>Trend</td><td><code>med=253.36ms p(95)=350.54ms</code></td><td>Full wall time of one <code>default()</code> run <strong>INCLUDING <code>sleep()</code></strong></td><td>Beginners panic seeing <code>350 ms</code> here and report it as API latency!</td></tr>
<tr><td><code>iterations</code></td><td>Counter</td><td><code>155 (67.82/s)</code></td><td>Total completed runs of <code>default()</code></td><td>If <code>http_reqs / iterations</code> is unexpectedly small, iterations are aborting early!</td></tr>
<tr><td><code>data_received</code> / <code>data_sent</code></td><td>Counter</td><td><code>141.7 kB</code> / <code>11.8 kB</code></td><td>Total bytes downloaded/uploaded and bandwidth rate</td><td>Huge <code>data_received</code> on a simple list endpoint hints at missing pagination or unused fields</td></tr>
<tr><td><code>vus</code> / <code>vus_max</code></td><td>Gauge</td><td><code>20</code> / <code>20</code></td><td>Currently active VUs and maximum pre-allocated VUs</td><td>Real k6 also shows <code>http_req_blocked</code>, <code>connecting</code>, <code>tls_handshaking</code>, <code>sending</code>, <code>receiving</code> (deep dive in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-4-metric-tag">Lesson 3.4</a>)</td></tr>
</tbody>
</table>

<p><strong>Four classic places beginners misread the k6 summary:</strong></p>
<ol>
<li><strong>Reporting <code>iteration_duration</code> as API latency:</strong> Look at Demo 3 Part B above: <code>http_req_duration med</code> is <strong><code>6.63 ms</code></strong>, while <code>iteration_duration med</code> is <strong><code>253.36 ms</code></strong>! That extra ~247 ms is your own <code>sleep()</code> think time — not server slowness.</li>
<li><strong>Not realizing <code>p(99)</code> is hidden by default:</strong> Out of the box, k6 prints <code>avg</code>, <code>min</code>, <code>med</code>, <code>max</code>, <code>p(90)</code>, <code>p(95)</code> — it omits <code>p(99)</code>! Always add <code>summaryTrendStats: [&#39;avg&#39;, &#39;min&#39;, &#39;med&#39;, &#39;max&#39;, &#39;p(90)&#39;, &#39;p(95)&#39;, &#39;p(99)&#39;]</code> in <code>options</code> (or <code>--summary-trend-stats</code> on the CLI) so tail latency spikes (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Lesson 1.1</a>) cannot hide between <code>p(95)</code> and <code>max</code>.</li>
<li><strong>Ignoring <code>{ expected_response:true }</code> in real k6 output:</strong> When an API starts returning fast <code>500</code> or <code>404</code> errors in 1 ms, those fast errors pull the overall <code>http_req_duration</code> <em>down</em>! Real k6 automatically prints a sub-line <code>{ expected_response:true }</code> measuring latency for successful responses only — always compare both lines.</li>
<li><strong>Trusting <code>http_req_failed: 0.00%</code> without reading <code>checks</code>:</strong> Demo 2 Case 1 proved that silent HTTP <code>200 {&quot;ok&quot;:false}</code> responses leave <code>http_req_failed</code> untouched while <code>checks</code> catches them immediately.</li>
</ol>

<div class="note-ct"><strong>Real context on cuongthai.com &amp; LabFlow:</strong> Three real incidents from cuongthai.com map directly onto today&#39;s lesson. On <strong>02/07/2026</strong>, an incomplete build deployed without <code>/api/v1/gifs</code> returned <code>404</code> (leading to post-deploy smoke checks — exactly what a 1-VU k6 script automates). On <strong>18/08/2026</strong>, building with the wrong Alpine/musl Dockerfile left Prisma crashing and the API returning <code>502</code> for ~7 minutes — proving why your <code>check()</code> must guard <code>res.json()</code> against non-JSON <code>502</code> HTML pages! And on <strong>10/10/2026</strong>, local tests using real Cloudflare R2 keys left <code>98</code> stray test files on the production bucket plus bounced real emails — proving why clean <code>teardown()</code> plus strict staging sandboxing are non-negotiable on a single 6 GB VPS.</div>

<h3>6. &quot;What if…?&quot; scenarios, real incidents, and the attacker&#39;s angle</h3>
<p>Test your instincts against three everyday &quot;What if…?&quot; situations:</p>
<ol>
<li><strong>What if <code>setup()</code> fails (for example, staging returns HTTP <code>503</code> during the initial health check)?</strong> k6 aborts immediately, skips both <code>default()</code> and <code>teardown()</code>, and exits with a non-zero code. That is a feature, not a bug: failing fast in 1 second beats blasting a dead staging server for 10 minutes and producing useless charts.</li>
<li><strong>What if you press <code>Ctrl+C</code> halfway through a 5-minute load test — does <code>teardown(data)</code> still clean up LabFlow&#39;s test room?</strong> Pressing <code>Ctrl+C</code> <em>once</em> triggers a graceful stop: k6 lets active iterations finish (within its graceful stop window) and still executes <code>teardown(data)</code>. Pressing <code>Ctrl+C</code> <em>twice</em> force-kills the process and skips <code>teardown()</code> — which is why production-grade scripts tag seeded records with a recognizable prefix (e.g., <code>k6-test-</code>) so a scheduled cleanup job can sweep any leftovers.</li>
<li><strong>What if you run <code>vus: 50, duration: &#39;60s&#39;</code> with <code>sleep(1)</code> and LabFlow slows down from <code>10 ms</code> to <code>500 ms</code>?</strong> Because <code>vus</code> + <code>duration</code> is a Closed model, each iteration stretches from <code>1.01 s</code> to <code>1.50 s</code>, so achieved RPS silently drops from <code>~49.5 RPS</code> down to <code>~33.3 RPS</code>! This is a direct consequence of the Closed model (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Lesson 2.2</a>). It shares the same root cause as coordinated omission (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a>): the load generator stops sending new requests while waiting on a slow server, so offered load falls and tail latency is under-measured. When you need strict constant traffic regardless of slowness, switch to Open arrival-rate executors in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Lesson 4.1</a>.</li>
</ol>

<p><strong>Real incidents reinforcing today&#39;s script habits:</strong></p>
<ul>
<li><strong>Cloudflare (18/11/2025, official postmortem):</strong> A database permission change caused a Bot Management feature file to double in size and trigger an unhandled <code>unwrap()</code> panic in core proxy FL2, producing widespread HTTP 5xx errors until mitigated. For load and smoke test authors, the practical takeaway is clear: any upstream proxy or edge layer can suddenly return non-JSON <code>5xx</code> HTML responses, so your <code>check()</code> code must never crash blindly on <code>res.json()</code>.</li>
<li><strong>HealthCare.gov (01/10/2013, qualitative):</strong> Severe launch-day collapse showed what happens when realistic end-to-end user scripts (with proper setup, checks, and realistic traffic patterns) are missing before opening day.</li>
<li><strong>cuongthai.com (02/07/2026, 18/08/2026 &amp; 10/10/2026):</strong> Missing routes (<code>404</code>), container runtime crashes (<code>502</code> for ~7 minutes), and uncleaned test artifacts (<code>98</code> files on R2) map one-to-one to <code>check()</code>, guarded JSON parsing, and <code>teardown()</code> + sandbox isolation.</li>
</ul>

<p><strong>The attacker&#39;s / security angle — how even your first k6 script can cause trouble (and how to prevent it):</strong></p>
<ul>
<li><strong>Accidental self-DoS from omitting <code>sleep()</code>:</strong> Demo 3 proved that just 20 VUs without <code>sleep()</code> blasted <code>890.6 RPS</code> into a 4-connection DB pool. Running a typo like <code>vus: 200</code> with no <code>sleep()</code> against a shared staging server — or worse, accidentally against production — acts like an internal Layer-7 denial-of-service attack (see <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a> for legal rules; defense against traffic floods will be covered in depth in <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a>). <em>Defense:</em> always dry-run with <code>--vus 1 --iterations 1</code> first, enforce a <code>BASE_URL</code> allow-list check at the top of <code>setup()</code>, and never target systems you do not own or lack written approval for.</li>
<li><strong>Dumping secrets from <code>setup()</code> into CI logs:</strong> Developers often write <code>console.log(data)</code> inside <code>setup()</code> or <code>default()</code> to verify what <code>setup()</code> returned — leaking Bearer tokens or session secrets directly into GitHub Actions build logs. <em>Defense:</em> log only non-sensitive IDs (like <code>roomId</code>), never raw tokens or passwords.</li>
<li><strong>Orphaned privileged accounts when <code>teardown()</code> is skipped:</strong> If <code>setup()</code> creates an admin test user and the runner crashes before <code>teardown()</code> runs, a forgotten admin credential lingers on staging. <em>Defense:</em> never create privileged accounts dynamically in <code>setup()</code>; use dedicated low-privilege test accounts (covered in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-5-auth-data">Lesson 3.5</a>).</li>
</ul>

<h3>7. How companies do this in practice</h3>
<p>In product teams and large outsourcing companies (such as enterprise backend teams at FPT Software), even the simplest first k6 script follows five non-negotiable engineering habits:</p>
<ol>
<li><strong>Mandatory <code>1 VU / 1 iteration</code> smoke dry-run before scaling:</strong> Before running 50 VUs for 10 minutes on staging, engineers run <code>k6 run --vus 1 --iterations 1</code> to verify that <code>setup()</code> seeds cleanly, every <code>check()</code> passes, and <code>teardown()</code> deletes its test artifacts with zero leftovers.</li>
<li><strong>No &quot;check-only&quot; PRs pass code review:</strong> Reviewers reject any k6 script that uses <code>check()</code> without at least a matching <code>thresholds</code> gate (such as <code>checks: [&#39;rate&gt;0.99&#39;]</code>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Lesson 3.3</a>) so CI can never go falsely green.</li>
<li><strong>Always include <code>p(99)</code> and export machine-readable summaries:</strong> Teams standardize <code>summaryTrendStats</code> with <code>p(99)</code> in script options and run with <code>--summary-export=summary.json</code> so before/after reports for the Tech Lead and automated regression diffs (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Lesson 4.5</a>) track tail latency consistently.</li>
<li><strong>Jittered think time derived from real logs + scheduled cleanup safety net:</strong> Think times are drawn from real nginx/analytics timings (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-3-kich-ban">Lesson 2.3</a>) with random jitter, and test data created in <code>setup()</code> carries a predictable prefix swept nightly even if a CI job gets killed mid-run.</li>
<li><strong>Staging notice + traceable run metadata:</strong> Every staging run is announced in team chat (target RPS, duration, kill-switch owner) and logged alongside the deployed Git commit SHA so performance regressions can be pinned to an exact release.</li>
</ol>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Dry-run locally (1 VU, 1 iter)</div><div class="lz-nsub">Verify <code>init</code>, <code>setup()</code>, guarded <code>check()</code>, and <code>teardown()</code> cleanup on <code>127.0.0.1</code> before touching staging.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Add realistic jittered <code>sleep()</code> + <code>p(99)</code></div><div class="lz-nsub">Prevent tight-loop self-DDoS and synchronized micro-bursts; enable <code>p(99)</code> in <code>summaryTrendStats</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Attach SLO <code>thresholds</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Lesson 3.3</a>)</div><div class="lz-nsub">Turn failed checks and slow <code>p(95)</code>/<code>p(99)</code> into a non-zero exit code (<code>99</code>) so CI catches regressions automatically.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Read summary in 4 layers &amp; log results</div><div class="lz-nsub">Check validity first (<code>checks</code>, <code>http_req_failed</code>), then request latency (never <code>iteration_duration</code>!), then RPS &amp; bandwidth.</div></div></div>
</div>

<h3>8. What interviewers will ask</h3>
<ol>
<li><strong>[Intern / Fresher] &quot;In our k6 test, <code>checks</code> showed <code>72%</code> passing, yet the GitHub Actions job turned GREEN (exit code <code>0</code>). Why did that happen, and how do you fix it?&quot;</strong><br>
<em>Sample answer:</em> By design, k6&#39;s <code>check()</code> only evaluates assertions, records pass/fail ratios in the <code>checks</code> metric, and returns a boolean — it never throws an exception or sets a non-zero exit code. To make CI fail automatically when checks drop below an SLO, you must add a <code>thresholds</code> rule in <code>options</code> (for example, <code>checks: [&#39;rate&gt;0.99&#39;]</code>), which causes k6 to exit with code <code>99</code> on breach.<br>
<em>Follow-up &quot;why&quot;:</em> &quot;Why doesn&#39;t k6 just abort on the first failed check like Jest&#39;s <code>expect()</code>?&quot; &rarr; Because in load testing you need to measure <em>what percentage</em> of requests fail under load (e.g., 0.2% vs. 30%) rather than stopping the entire test on a single transient error.<br>
<em>Common mistake:</em> Saying &quot;maybe the check syntax had a typo&quot; or thinking <code>check()</code> works identically to <code>expect()</code> in unit tests.</li>

<li><strong>[Junior · 1–2 years] &quot;Walk me through the 4 lifecycle stages of a k6 script. If VU #1 creates a booking in <code>default(data)</code> and pushes its ID into <code>data.bookingIds</code>, can <code>teardown(data)</code> delete that booking?&quot;</strong><br>
<em>Sample answer:</em> The 4 stages are <code>init</code> (top-level code running once per VU; allows <code>open()</code> but forbids HTTP calls), <code>setup()</code> (runs once before VUs start; returns JSON-serializable <code>data</code>), <code>default(data)</code> (loops in parallel across VUs), and <code>teardown(data)</code> (runs once at the end). Pushing into <code>data.bookingIds</code> inside VU #1 will <strong>not</strong> reach <code>teardown(data)</code> because each VU runs in its own isolated JS runtime with its own cloned copy of <code>data</code>, and <code>teardown()</code> receives the original return value of <code>setup()</code>. Instead, tag created records with a shared test prefix from <code>setup()</code> and delete by prefix in <code>teardown()</code>.<br>
<em>Follow-up &quot;why&quot;:</em> &quot;What happens to <code>teardown()</code> if <code>setup()</code> throws an error?&quot; &rarr; k6 aborts immediately and skips both <code>default()</code> and <code>teardown()</code>.<br>
<em>Common mistake:</em> Treating k6 like a single-process Node.js script with one shared global heap across VUs.</li>

<li><strong>[Mid · 2–3 years] &quot;You inspect a colleague&#39;s k6 summary: <code>http_req_duration</code> has <code>p(95) = 18 ms</code>, <code>iteration_duration</code> has <code>p(95) = 2.05 s</code>, and <code>p(99)</code> is missing. What do those numbers tell you, and why should think time use jitter instead of a fixed constant?&quot;</strong><br>
<em>Sample answer:</em> The API itself is responding in 18 ms at p95; the <code>2.05 s</code> <code>iteration_duration</code> is completely normal because <code>iteration_duration</code> includes the VU&#39;s <code>sleep()</code> think time (~2 seconds). <code>p(99)</code> is missing because k6&#39;s default <code>summaryTrendStats</code> stops at <code>p(95)</code> — you must explicitly configure <code>summaryTrendStats</code> or <code>--summary-trend-stats</code> to surface <code>p(99)</code>. Think time should include random jitter (e.g., <code>sleep(1.5 + Math.random())</code>) because fixed <code>sleep(2)</code> keeps VUs synchronized in periodic bursts that artificially spike DB pool contention and tail latency.<br>
<em>Follow-up &quot;why&quot;:</em> &quot;What if <code>sleep(2000)</code> was written by mistake?&quot; &rarr; Because k6&#39;s <code>sleep()</code> takes <strong>seconds</strong>, not milliseconds, each VU would freeze for 2,000 seconds (~33 minutes) instead of 2 seconds.<br>
<em>Common mistake:</em> Panicking over <code>iteration_duration = 2.05 s</code> and telling the team the API takes 2 seconds per request.</li>

<li><strong>[Senior / SRE · 3+ years] &quot;A developer ran <code>vus: 50, duration: &#39;5m&#39;</code> with fixed <code>sleep(1)</code>, got <code>http_req_failed: 0.00%</code> and overall <code>http_req_duration p(95) = 45 ms</code>, and signed off the service for 50 RPS in production. What hidden risks do you challenge first?&quot;</strong><br>
<em>Sample answer:</em> First, <code>http_req_failed: 0.00%</code> does not prove business correctness — without guarded <code>check()</code> assertions on the JSON body, silent HTTP 200 errors go unseen. Second, <code>vus</code> + <code>duration</code> + <code>sleep(1)</code> is a <strong>Closed model</strong>: if the server slows down under real load, VUs stop sending while waiting for responses, so offered RPS drops — a consequence sharing the same root as coordinated omission, where tail latency is under-measured; an Open arrival-rate test (<code>constant-arrival-rate</code>) is required to certify 50 RPS. Third, overall <code>p(95)</code> hides <code>p(99)</code> (omitted by default) and can be skewed if fast errors exist (must inspect <code>expected_response:true</code>), while fixed <code>sleep(1)</code> without jitter creates artificial synchronized bursts.<br>
<em>Follow-up &quot;why&quot;:</em> &quot;Why is inspecting <code>http_req_duration{expected_response:true}</code> critical even when <code>http_req_failed</code> is only 3%?&quot; &rarr; Because fast-failing 1 ms <code>500</code>/<code>401</code> responses distort overall latency statistics downward, masking how slow successful requests really are.<br>
<em>Common mistake:</em> Only saying &quot;5 minutes is too short, run it for 1 hour&quot; while missing the Closed-model, silent-200, and <code>p(99)</code> flaws.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li><strong>Measure lifecycle overhead &amp; VU isolation (Demo 1):</strong> Run <code>node chay/perf-3-2-script-dau/01-vong-doi-vu-isolation.mjs</code>. Confirm <code>leaked_sessions</code> drops to <code>0</code> in Run B and verify that <code>VU#1</code>&#39;s mutation of <code>data.originTag</code> never appears in <code>VU#2</code>–<code>VU#4</code> or <code>teardown(data)</code>. Next, temporarily lower <code>THINK_TIME_MS</code> from <code>150</code> to <code>50</code>, re-run, and note how many more leaked sessions Run A leaves behind in just 1.2 seconds (restore <code>150</code> afterward).</li>
<li><strong>Break and fix <code>check()</code> + threshold behavior (Demo 2):</strong> Run <code>node chay/perf-3-2-script-dau/02-check-khong-lam-fail.mjs</code>. Study why Case 2 reports a deceptively higher <code>checks</code> rate than Case 1 despite having <code>10</code> unhandled <code>SyntaxError</code> crashes. Temporarily change <code>CHECK_THRESHOLD_RATE</code> from <code>0.95</code> down to <code>0.85</code>, re-run, and confirm Case 3 flips from <code>exit_code=99</code> to <code>exit_code=0</code> (restore <code>0.95</code> afterward).</li>
<li><strong>Feel the think-time cliff and decode the summary (Demo 3):</strong> Run <code>node chay/perf-3-2-script-dau/03-sleep-think-time-va-summary.mjs</code>. Practice using Little&#39;s Law (<code>VUS / (W + T)</code>) with <code>MEAN_THINK_MS = 250</code> to see how changing <code>T</code> predicts RPS shifts, and compare Mode 3 (jitter only) vs. Mode 4 (jitter + staggered start). Then temporarily change <code>MAX_CONCURRENT_DB</code> from <code>4</code> to <code>2</code>, re-run 3 times to observe run-to-run variance, and see how queuing shifts across all four modes — restore <code>4</code> afterward.</li>
<li><strong>Record your first k6 script blueprint in LabFlow&#39;s <code>perf-log.md</code>:</strong> Add a Lesson 3.2 section to your LabFlow <code>perf-log.md</code> (started in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lab 0.4</a> and updated in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-1-gioi-thieu">Lesson 3.1</a>) logging your Demo 1–3 numbers and drafting the <code>setup()</code>, guarded <code>check()</code>, jittered <code>sleep()</code>, and <code>teardown()</code> outline for LabFlow&#39;s <code>GET /api/rooms</code> endpoint. (If you installed <code>k6</code> locally in Lesson 3.1, run <code>k6 run --vus 1 --iterations 1</code> against your local LabFlow API!)</li>
</ol>
<p><strong>Done when:</strong> All three scripts in <code>chay/perf-3-2-script-dau/</code> complete with zero unexpected errors, you can point out in your own words why <code>checks=85%</code> still exited <code>0</code> in Demo 2 Case 1, why <code>iteration_duration</code> is ~247 ms higher than <code>http_req_duration</code> in Demo 3 Part B, and your Demo 1–3 before/after measurements are saved in <code>perf-log.md</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Test Lifecycle (4 stages)</span><span class="v">The fixed execution order of a k6 script: <code>init</code> (per VU) &rarr; <code>setup()</code> (once) &rarr; <code>default(data)</code> (VU loop) &rarr; <code>teardown(data)</code> (once).</span></div>
<div class="kv"><span class="k">VU Data Isolation</span><span class="v">Each VU runs in its own JS VM with its own JSON-cloned copy of <code>setup()</code>&#39;s return value; mutations in one VU never reach other VUs or <code>teardown()</code>.</span></div>
<div class="kv"><span class="k"><code>check()</code></span><span class="v">k6&#39;s non-blocking assertion helper that records pass/fail ratios and returns a boolean without throwing or failing the test exit code.</span></div>
<div class="kv"><span class="k"><code>sleep(seconds)</code> &amp; Think Time</span><span class="v">Pauses a VU for a duration in <strong>seconds</strong> (not milliseconds) to simulate human reading/pausing time and prevent tight-loop self-DDoS.</span></div>
<div class="kv"><span class="k">Jitter</span><span class="v">Randomizing think time around a target mean (e.g., <code>0.15 + Math.random() * 0.2</code>) so VUs do not wake up in synchronized bursts.</span></div>
<div class="kv"><span class="k"><code>http_req_duration</code> vs. <code>iteration_duration</code></span><span class="v"><code>http_req_duration</code> measures HTTP request time only, whereas <code>iteration_duration</code> measures the entire <code>default()</code> loop including <code>sleep()</code>.</span></div>
<div class="kv"><span class="k"><code>summaryTrendStats</code></span><span class="v">The k6 option/CLI flag controlling which percentiles appear in the end-of-test summary (must be set explicitly to display <code>p(99)</code>).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><strong>Four lifecycle stages with strict rules:</strong> <code>init</code> runs per VU plus an extra startup pass to read <code>options</code> (<code>open()</code> allowed, HTTP &amp; side effects forbidden); <code>setup()</code> runs once and returns JSON-serializable <code>data</code>; <code>default(data)</code> loops across isolated VUs; <code>teardown(data)</code> runs once at the end with <code>setup()</code>&#39;s original payload (Demo 1: <code>sessions_created 32 &rarr; 1</code>, <code>leaked_sessions 32 &rarr; 0</code>).</li>
<li><strong><code>check()</code> measures — it NEVER fails the test:</strong> Even if <code>checks</code> drops to 0%, <code>k6 run</code> exits with code <code>0</code> unless you configure <code>thresholds</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Lesson 3.3</a>). Always guard <code>res.json()</code> against non-JSON <code>5xx</code> HTML pages and branch on <code>const ok = check(...)</code> to skip broken follow-up steps (Demo 2: <code>0</code> unhandled exceptions, <code>0</code> bogus HTTP 400 bookings).</li>
<li><strong><code>sleep()</code> takes SECONDS, not milliseconds:</strong> Writing <code>sleep(1000)</code> freezes VUs for 16+ minutes; omitting <code>sleep()</code> turns 20 VUs into an unrealistic tight-loop flood (Demo 3: <code>890.6 RPS</code>, <code>p95 = 24.35 ms</code>).</li>
<li><strong>Combine jittered think time with staggered starts (ramp-up):</strong> Fixed <code>sleep()</code> with simultaneous start produced <code>max_50ms_burst = 20</code>, <code>p95 = 16.69 ms</code>, <code>p99 = 26.50 ms</code>; jitter alone in a 2-second run still hit the initial <code>t = 0</code> burst (<code>p95 = 15.57 ms</code>, <code>p99 = 25.50 ms</code>), while adding staggered VU starts alongside jitter dropped <code>max_50ms_burst</code> to <code>9</code>, <code>p95</code> to <code>7.16 ms</code>, and <code>p99</code> to <code>7.69 ms</code> (median of 5 trials; re-run 3–5 times locally as tail latency fluctuates).</li>
<li><strong>Read the end-of-test summary in 4 layers:</strong> Verify <code>checks</code> &amp; <code>http_req_failed</code> first, inspect <code>http_req_duration</code> (plus <code>{expected_response:true}</code> and <code>p(99)</code> via <code>--summary-trend-stats</code>), watch for <code>✓</code>/<code>✗</code> threshold markers in real <code>k6</code> output, never confuse <code>iteration_duration</code> (which includes <code>sleep()</code>) with API latency, and use <code>--summary-export</code> / <code>handleSummary</code> for CI JSON reports.</li>
<li><strong>Know the Closed-model boundary:</strong> <code>vus</code> + <code>duration</code> + <code>sleep()</code> is ideal for your first script and dry runs; next, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Lesson 3.3</a> turns your checks and latencies into automatic CI pass/fail thresholds, and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Lesson 4.1</a> upgrades you to Open arrival-rate executors.</li>
</ul>

<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Official Documentation</span><span class="lc-sub">Authoritative reference for k6 test lifecycle (init/setup/default/teardown), http.get(), check(), sleep(), CLI flags, and end-of-test summary metrics.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 — Open and Closed Models</span><span class="lc-sub">Explains why vus + duration + sleep() behaves as a Closed model and when to switch to arrival-rate executors in Chapter 4.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP Reference</span><span class="lc-sub">Reference for HTTP status classes (2xx, 4xx, 5xx), headers, and response semantics checked inside k6 scripts.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Explains why distinguishing latency of successful vs. failed requests and tracking tail percentiles (p95/p99) is essential.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — 18 November 2025 Outage Postmortem</span><span class="lc-sub">Real production postmortem showing how edge proxies can suddenly emit 5xx errors — reinforcing why k6 checks must guard JSON parsing safely.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.2 · k6 căn bản</span>
<h2>Kịch bản k6 đầu tiên từ dòng số 1: vòng đời, http.get, check không làm rớt test, thời gian nghĩ và đọc bảng tóm tắt cuối</h2>
<p class="lead">Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-1-gioi-thieu">Bài 3.1</a>, bạn đã hiểu vì sao Grafana k6 ghép lõi Go đa nhân với một trình chạy JavaScript nhúng tách biệt cho từng Người dùng ảo (Virtual User — VU). Bây giờ ta viết kịch bản k6 đầu tiên hoàn chỉnh cho LabFlow từ dòng số 1 và mổ xẻ từng chi tiết trước khi đưa lên CI. Học xong bài này, bạn sẽ nắm chắc vòng đời 4 giai đoạn của k6 (<code>init &rarr; setup &rarr; default &rarr; teardown</code>) cùng tính cô lập dữ liệu giữa các VU, chứng minh chạy thật vì sao <code>check()</code> ghi nhận lỗi nhưng KHÔNG làm test thất bại (mã thoát vẫn là <code>0</code>!), tự tay đo sự khác biệt giữa bỏ quên <code>sleep()</code> (tự DDoS), <code>sleep()</code> cố định, jitter thuần và jitter kết hợp khởi động lệch nhịp, đồng thời đọc trọn từng dòng bảng tóm tắt cuối mà không mắc 4 lỗi hiểu nhầm kinh điển của người mới.</p>

<h3>1. Giải phẫu kịch bản k6 đầu tiên: VUs, duration, http.get và cờ dòng lệnh</h3>
<p>Hãy hình dung <strong>quán phở tổ chức buổi tổng duyệt giờ trưa</strong>. Trước khi mở cửa, trên bảng trắng trong bếp cần đúng bốn thông tin: bao nhiêu thực khách ảo ngồi vào bàn cùng lúc (<code>vus</code> — Virtual Users / Người dùng ảo), tổng duyệt kéo dài bao lâu (<code>duration</code> — thời lượng), mỗi thực khách gọi món gì (<code>http.get()</code>), và một núm vặn nhanh để bếp trưởng chỉnh bớt khách thử nháp 5 giây mà không phải viết lại cả bản kế hoạch (các cờ dòng lệnh như <code>--vus</code> và <code>--duration</code>).</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-0-1-http">Thiết kế API 0.1 — HTTP bạn thật sự cần</a> và <a href="/courses/api-design/learn?lessonSlug=api-1-3-status">Thiết kế API 1.3 — Mã trạng thái có ý nghĩa</a>: hai bài đó đã giảng cách đọc request/response HTTP, header, thân JSON và ý nghĩa mã trạng thái (<code>200</code>, <code>201</code>, <code>400</code>, <code>404</code>, <code>502</code>). <em>Nhắc nhanh:</em> mỗi phản hồi HTTP gồm cả mã trạng thái tầng giao thức lẫn nội dung thân trả về. Trong k6 ở bài này, ta kiểm tra cả <code>res.status</code> lẫn <code>res.body</code> / <code>res.json()</code> ở tốc độ hàng trăm yêu cầu mỗi giây.</p></div>

<p>Dưới đây là một kịch bản k6 đầu tiên hoàn chỉnh, chuẩn mực cho API đặt phòng <strong>LabFlow</strong>. Để ý cách viết trông gọn và tuần tự như mã đồng bộ — hãy nhớ ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-1-gioi-thieu">Bài 3.1</a> rằng bên trong goroutine Go của từng VU, <code>http.get()</code> chỉ dừng chờ đúng VU đó trong khi Go lập lịch hàng trăm VU khác chạy song song (không cần viết <code>async/await</code> cho các lời gọi HTTP thông thường):</p>

<pre><code class="language-javascript"><span class="tok-comment">// k6/labflow-first.js (minh hoạ — KHÔNG chạy trực tiếp trên máy soạn vì máy không cài k6;</span>
<span class="tok-comment">// hành vi tương đương được chạy thật và đo số liệu ở Demo 1–3 bên dưới)</span>
import http from &#39;k6/http&#39;;
import { check, sleep } from &#39;k6&#39;;

<span class="tok-comment">// 1. Giai đoạn INIT: chạy một lần cho mỗi VU, CỘNG thêm một lần phụ lúc khởi động để đọc options &amp; kiểm tra kịch bản.</span>
<span class="tok-comment">// Khai báo options, đọc biến môi trường, mở tệp bằng open() — KHÔNG tác dụng phụ và TUYỆT ĐỐI không gọi http.get() ở đây!</span>
const BASE_URL = __ENV.BASE_URL || &#39;http://127.0.0.1:3000&#39;;

export const options = {
  vus: 10,
  duration: &#39;30s&#39;,
  summaryTrendStats: [&#39;avg&#39;, &#39;min&#39;, &#39;med&#39;, &#39;max&#39;, &#39;p(90)&#39;, &#39;p(95)&#39;, &#39;p(99)&#39;],
};

<span class="tok-comment">// 2. Giai đoạn SETUP: chạy ĐÚNG MỘT LẦN trước khi các VU bắt đầu; trả về dữ liệu tuần tự hoá được thành JSON.</span>
export function setup() {
  const health = http.get(BASE_URL + &#39;/api/health&#39;);
  if (health.status !== 200) {
    throw new Error(&#39;LabFlow staging is not healthy: HTTP &#39; + health.status);
  }
  const seed = http.post(BASE_URL + &#39;/api/test-sessions&#39;, null, {
    headers: { &#39;X-Test-Runner&#39;: &#39;k6-first-script&#39; },
  });
  return {
    sessionId: seed.json(&#39;sessionId&#39;),
    roomId: seed.json(&#39;roomId&#39;),
  };
}

<span class="tok-comment">// 3. Giai đoạn VU (DEFAULT): lặp liên tục ở mỗi VU cho tới khi hết duration.</span>
export default function (data) {
  const res = http.get(BASE_URL + &#39;/api/rooms/&#39; + data.roomId, {
    headers: { &#39;X-Test-Session&#39;: data.sessionId },
  });

  check(res, {
    &#39;status is 200&#39;: (r) =&gt; r.status === 200,
    &#39;body ok is true&#39;: (r) =&gt; r.status === 200 &amp;&amp; r.json(&#39;ok&#39;) === true,
  });

  <span class="tok-comment">// Thời gian nghĩ tính bằng GIÂY (không phải mili-giây!): ngẫu nhiên từ 0,8s đến 1,6s</span>
  sleep(0.8 + Math.random() * 0.8);
}

<span class="tok-comment">// 4. Giai đoạn TEARDOWN: chạy ĐÚNG MỘT LẦN sau khi mọi VU dừng, nhận lại đúng data gốc của setup().</span>
export function teardown(data) {
  http.del(BASE_URL + &#39;/api/test-sessions/&#39; + data.sessionId);
}</code></pre>

<p>Hãy nắm ngay bốn điểm tinh tế trong 45 dòng mã trên:</p>
<ul>
<li><strong>Đối tượng <code>res</code> mà <code>http.get(url, params)</code> trả về:</strong> gồm <code>res.status</code> (mã số HTTP, hoặc <code>0</code> nếu lỗi mạng/DNS/hết giờ), <code>res.body</code> (chuỗi văn bản hoặc nhị phân), <code>res.headers</code> (đối tượng chứa các header), <code>res.timings</code> (thời gian từng chặng tính bằng mili-giây: <code>duration</code>, <code>waiting</code>, <code>connecting</code>…), và hàm tiện ích <code>res.json(selector)</code> (phân tích JSON kèm chọn nhanh trường lồng nhau như <code>res.json(&#39;rooms.0.id&#39;)</code>).</li>
<li><strong><code>vus</code> + <code>duration</code> là lối viết tắt của mô hình Đóng (Closed model):</strong> Bên dưới, cặp cấu hình <code>vus: 10, duration: &#39;30s&#39;</code> bảo k6 dùng executor (bộ điều phối tải) <code>constant-vus</code> — 10 VU lặp theo <strong>mô hình Đóng</strong> (mỗi VU chờ phản hồi xong, ngủ một nhịp rồi mới gửi yêu cầu tiếp). Hãy nhớ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Bài 2.2</a>: mô hình Đóng rất hợp để viết kịch bản đầu tiên và chạy smoke test (kiểm tra khói), còn bài đo theo tốc độ đến cố định (mô hình Mở — <code>constant-arrival-rate</code>) ta sẽ học sâu ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Bài 4.1</a>.</li>
<li><strong>Vì sao giai đoạn <code>init</code> chạy thêm lần nữa (không được có tác dụng phụ):</strong> Ngoài việc chạy một lần cho mỗi VU, k6 còn chạy <code>init</code> một lần phụ lúc khởi động để đọc <code>export const options</code> và kiểm tra kịch bản (cũng như khi nạp ngữ cảnh cho <code>setup</code>/<code>teardown</code>). Vì vậy, mã ở giai đoạn <code>init</code> tuyệt đối không được có tác dụng phụ (như sửa trạng thái bên ngoài hay gọi API).</li>
<li><strong>Cờ dòng lệnh (CLI flags) ghi đè <code>options</code> trong kịch bản mà không cần sửa mã:</strong> k6 gộp cấu hình theo thứ tự ưu tiên rõ ràng: <em>mặc định của k6 &lt; <code>export const options</code> trong kịch bản &lt; biến môi trường (<code>K6_VUS</code>, <code>K6_DURATION</code>) &lt; cờ dòng lệnh</em>. Nhờ vậy bạn giữ nguyên <code>vus: 10, duration: &#39;30s&#39;</code> trong Git nhưng vẫn chạy thử nhanh 1 VU từ terminal trước khi tăng tải:</li>
</ul>

<pre><code class="language-bash"><span class="tok-comment"># Minh hoạ — chạy trên máy cá nhân khi đã cài k6 (không chạy trên máy soạn)</span>
<span class="tok-comment"># 1. Chạy thử nhanh 1 VU, 1 vòng lặp để kiểm tra kịch bản sạch lỗi trước khi bắn tải lớn</span>
k6 run --vus 1 --iterations 1 -e BASE_URL=http://127.0.0.1:3000 k6/labflow-first.js

<span class="tok-comment"># 2. Ghi đè số VU và thời lượng ngay từ dòng lệnh, đồng thời bật in thêm p(99) ở bảng tóm tắt</span>
k6 run --vus 20 --duration 60s --summary-trend-stats="avg,min,med,max,p(90),p(95),p(99)" k6/labflow-first.js</code></pre>

<h3>2. Vòng đời 4 giai đoạn của k6: init &rarr; setup &rarr; default &rarr; teardown (và tính cô lập giữa các VU)</h3>
<p>Nếu bạn nhìn tệp k6 như một tệp Node.js chạy từ trên xuống dưới đúng một lần, bạn sẽ rất dễ viết ra những lỗi làm kịch bản văng ngay lập tức hoặc xả hàng trăm bản ghi rác vào máy chủ staging. Hãy liên tưởng 4 giai đoạn vòng đời (test lifecycle) giống hệt <strong>một ca bán hàng ở quán phở</strong>:</p>
<ul>
<li><strong>Init (mặc tạp dề, lấy sổ tay):</strong> mỗi nhân viên nhận một cuốn sổ riêng và đọc nội quy trước giờ mở ca. Chưa ai được nấu phở hay gọi món ở bước này.</li>
<li><strong><code>setup()</code> (nấu nồi nước dùng chung MỘT lần):</strong> quản lý chuẩn bị sẵn một mẻ dữ liệu thử nghiệm trước khi mở cửa và phát cho từng nhân viên một <em>tờ thực đơn photocopy</em> (bản sao JSON của <code>data</code>) ghi mã phòng và phiên test hôm nay.</li>
<li><strong><code>default(data)</code> (phục vụ khách theo vòng lặp):</strong> từng nhân viên lặp đi lặp lại việc phục vụ bằng bản photocopy của riêng mình. Nếu Nhân viên số 1 lấy bút gạch sửa lên tờ giấy của mình, Nhân viên số 2 <em>không hề</em> thấy nét sửa đó!</li>
<li><strong><code>teardown(data)</code> (đóng cửa dọn bếp MỘT lần):</strong> sau khi vị khách cuối cùng về, quản lý dọn sạch mẻ dữ liệu thử nghiệm bằng đúng <em>tờ bản gốc</em> ban đầu của <code>setup()</code>.</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Giai đoạn 1 · Init</span><span class="lz-t">Mã cấp ngoài cùng (mỗi VU)</span><span class="lz-d">Chạy một lần cho mỗi VU (+ khi nạp kịch bản/setup/teardown). Được <code>import</code>, khai báo <code>options</code>, đọc tệp bằng <code>open()</code>. <strong>Cấm gọi HTTP!</strong></span></div>
<div class="lz-step"><span class="lz-k">Giai đoạn 2 · setup()</span><span class="lz-t">Chạy 1 LẦN trước khi VU chạy</span><span class="lz-d">Tuỳ chọn. Được gọi HTTP (kiểm <code>/api/health</code>, tạo dữ liệu mẫu, đăng nhập). Trả về <code>data</code> tuần tự hoá được thành JSON (hết giờ mặc định: <code>60s</code>).</span></div>
<div class="lz-step"><span class="lz-k">Giai đoạn 3 · default(data)</span><span class="lz-t">Lặp liên tục ở từng VU</span><span class="lz-d">Bắt buộc. Chạy song song trên các VU cho tới khi hết <code>duration</code> hoặc <code>iterations</code>. Mỗi VU nhận bản sao <code>data</code> cô lập riêng.</span></div>
<div class="lz-step"><span class="lz-k">Giai đoạn 4 · teardown(data)</span><span class="lz-t">Chạy 1 LẦN sau khi VU dừng</span><span class="lz-d">Tuỳ chọn. Được gọi HTTP. Xoá dữ liệu mẫu do <code>setup()</code> tạo dựa trên <code>data</code> gốc của <code>setup()</code> (bị bỏ qua nếu <code>setup()</code> lỗi).</span></div>
</div>

<table>
<thead>
<tr><th>Giai đoạn vòng đời</th><th>Chạy bao nhiêu lần</th><th>Được gọi HTTP?</th><th>Được gọi <code>open()</code> đọc tệp?</th><th>Việc điển hình trên LabFlow</th><th>Điểm dễ vấp</th></tr>
</thead>
<tbody>
<tr><td><strong>Init</strong> (cấp ngoài cùng)</td><td>1 lần mỗi VU + lần nạp setup/teardown</td><td><strong>Không</strong> (báo lỗi ngay)</td><td><strong>Có</strong> (CHỈ ở đây!)</td><td><code>import</code>, <code>options</code>, đọc <code>__ENV</code>, khởi tạo <code>SharedArray</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-5-auth-data">Bài 3.5</a>)</td><td>Phân tích tệp lớn ở cấp ngoài sẽ nhân bản RAM theo số VU (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-1-gioi-thieu">Bài 3.1</a> Demo 2)</td></tr>
<tr><td><strong><code>setup()</code></strong></td><td>Đúng <strong>1</strong> lần</td><td>Có</td><td>Không</td><td>Kiểm <code>/api/health</code>, tạo sẵn 1 phiên/phòng test tạm</td><td>Giá trị trả về bị tuần tự hoá JSON (hàm/<code>Map</code>/<code>Set</code> bị mất); giới hạn <code>setupTimeout</code> (mặc định <code>60s</code>)</td></tr>
<tr><td><strong><code>default(data)</code></strong></td><td>Nhiều lần ở từng VU (vòng lặp)</td><td>Có</td><td>Không</td><td>Chạy hành trình người dùng: <code>http.get</code>, <code>check</code>, <code>sleep</code></td><td>Sửa đổi <code>data</code> hay biến toàn cục chỉ ảnh hưởng riêng VU đó</td></tr>
<tr><td><strong><code>teardown(data)</code></strong></td><td>Đúng <strong>1</strong> lần (nếu <code>setup()</code> thành công)</td><td>Có</td><td>Không</td><td>Gửi <code>DELETE</code> dọn phiên/phòng test do <code>setup()</code> tạo</td><td>Chỉ thấy <code>data</code> gốc của <code>setup()</code>, <em>không</em> thấy phần tử VU thêm trong <code>default()</code>; bị bỏ qua nếu bấm <code>Ctrl+C</code> hai lần</td></tr>
</tbody>
</table>

<h4>Demo 1: Chứng minh hiệu quả vòng đời và tính cô lập dữ liệu giữa các VU trên LabFlow</h4>
<p>Chuyện gì xảy ra khi người mới bỏ bước tạo phiên test vào bên trong <code>default()</code> thay vì dùng <code>setup()</code>/<code>teardown()</code>, và chuyện gì xảy ra khi VU #1 sửa <code>data</code>? Ta chạy đo thật trong <code>chay/perf-3-2-script-dau/01-vong-doi-vu-isolation.mjs</code> trên máy chủ <code>node:http</code> LabFlow tại <code>127.0.0.1:19721</code> (4 VU, thời lượng 1,2 giây, thời gian nghĩ 150 ms):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-3-2-script-dau/01-vong-doi-vu-isolation.mjs (trích lõi — bản sao JSON &amp; cô lập VU như k6)</span>
<span class="tok-comment">// Giai đoạn 2: setup() chạy 1 lần và tuần tự hoá dữ liệu trả về thành JSON (y hệt k6)</span>
const seeded = await reqJson(&#39;POST&#39;, &#39;/api/test-sessions&#39;);
const setupReturn = { sessionId: seeded.body.sessionId, roomId: seeded.body.roomId, originTag: &#39;from-setup&#39; };
const serializedForVus = JSON.stringify(setupReturn);

<span class="tok-comment">// Giai đoạn 3: mỗi VU tự parse bản sao RIÊNG; VU#1 sửa data.originTag</span>
const vuData = JSON.parse(serializedForVus);
if (ctx.vuId === 1 &amp;&amp; ctx.localCounter === 1) {
  vuData.originTag = &#39;mutated-by-vu1&#39;;
}
<span class="tok-comment">// Giai đoạn 4: teardown(data) nhận lại đúng dữ liệu gốc của setup() và dọn sạch 1 lần</span>
const teardownData = JSON.parse(serializedForVus);
await reqJson(&#39;DELETE&#39;, &#39;/api/test-sessions/&#39; + teardownData.sessionId);</code></pre>

<p>Chạy Demo 1 trên máy bạn (Node 22+, không cần gói npm):</p>
<pre><code class="language-bash">node chay/perf-3-2-script-dau/01-vong-doi-vu-isolation.mjs</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy — số trên máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Single run (numbers on your machine will differ)
Target: http://127.0.0.1:19721 | Closed model: VUs=4, duration=1200ms, think_time=150ms

=== RUN A: ANTI-PATTERN (seed inside default(), NO setup/teardown) ===
iterations=32 | room_req_p50=2.25ms | room_req_p95=3.15ms (GET /api/rooms only)
server_stats: sessions_created=32 | sessions_deleted=0 | leaked_sessions=32 | room_reads=32

=== RUN B: PROPER k6 LIFECYCLE (init -&gt; setup -&gt; default -&gt; teardown) ===
lifecycle_calls: init=4 (1 per VU) | setup=1 | default_iters=32 | teardown=1
room_req_p50=2.20ms | room_req_p95=2.73ms (GET /api/rooms only) | cleanup_ok=true
server_stats: sessions_created=1 | sessions_deleted=1 | leaked_sessions=0 | room_reads=32
vu_data_isolation:
  VU#1: local_iters=8 | data.originTag=&quot;mutated-by-vu1&quot;
  VU#2: local_iters=8 | data.originTag=&quot;from-setup&quot;
  VU#3: local_iters=8 | data.originTag=&quot;from-setup&quot;
  VU#4: local_iters=8 | data.originTag=&quot;from-setup&quot;
  teardown(data): data.originTag=&quot;from-setup&quot; (VU#1 mutation did NOT reach other VUs or teardown)

=&gt; Comparison: sessions_created 32 -&gt; 1 | leaked_sessions 32 -&gt; 0</div>

<p>Đặt kết quả trước và sau cạnh nhau: chuyển việc tạo phiên test ra khỏi <code>default()</code> sang <code>setup()</code> + <code>teardown()</code> đã bỏ toàn bộ lượng ghi thừa (<code>sessions_created: 32 &rarr; 1</code>) và kéo số phiên rác sót lại trên máy chủ từ <strong><code>32 &rarr; 0</code></strong>. Lưu ý rằng khi cả hai lượt cùng đo đúng một đối tượng (chỉ riêng <code>GET /api/rooms/...</code>), độ trễ tương đương nhau (<code>p95 = 3,15 ms</code> so với <code>2,73 ms</code>) — cái hại thực sự của Lượt A là xả thêm 32 lệnh <code>POST /api/test-sessions</code> thừa và để rò rỉ 32 phiên rác lên staging chỉ trong 1,2 giây. Đồng thời nhìn vào khối <code>vu_data_isolation</code>: dù <code>VU#1</code> đã đổi <code>data.originTag</code> thành <code>&quot;mutated-by-vu1&quot;</code>, cả <code>VU#2</code>, <code>VU#3</code>, <code>VU#4</code> lẫn <code>teardown(data)</code> vẫn nguyên vẹn giá trị <code>&quot;from-setup&quot;</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng rằng sửa <code>data</code> trong <code>default(data)</code> thì <code>teardown(data)</code> sẽ đọc được (hoặc gọi <code>http.get()</code> ở pha init).</strong> Nhiều lập trình viên Node.js tạo mảng <code>data.createdBookingIds = []</code> trong <code>setup()</code>, rồi đẩy mã đặt phòng vào mảng đó trong <code>default(data)</code> để cuối bài <code>teardown(data)</code> duyệt xoá. Trong k6, mảng đó đi vào <code>teardown(data)</code> sẽ <strong>rỗng hoàn toàn</strong> vì mỗi VU chỉ sửa bản sao của riêng nó! Cách đúng: gắn tiền tố định danh duy nhất cho đợt chạy do <code>setup()</code> trả về (ví dụ <code>runPrefix: &#39;k6-run-1701&#39;</code>), rồi <code>teardown(data)</code> gọi endpoint dọn sạch mọi bản ghi mang tiền tố đó (xem <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-5-auth-data">Bài 3.5</a>). Tương tự, đừng bao giờ gọi <code>http.get()</code> ở cấp ngoài cùng — k6 sẽ báo lỗi ngay ở pha init.</p></div>

<h3>3. check() KHÔNG làm test thất bại — và khác gì expect() trong unit test</h3>
<p>Đây là lỗi phổ biến nhất khi người mới đưa kịch bản k6 lên GitHub Actions: viết đầy các dòng <code>check(res, { &#39;status is 200&#39;: (r) =&gt; r.status === 200 })</code> rồi đinh ninh CI sẽ báo đỏ nếu API trả lỗi 500. <strong>Hoàn toàn KHÔNG!</strong></p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/testing/learn?lessonSlug=tst-1-1-cau-truc">Kiểm thử 1.1 — Giải phẫu một test: chuẩn bị, hành động, khẳng định</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-14-3-supertest">Node.js 14.3 — Kiểm tầng HTTP bằng supertest</a>: trong kiểm thử chức năng (Vitest, Jest, Supertest), một khẳng định (assertion) như <code>expect(res.status).toBe(200)</code> sẽ ném lỗi ngay lập tức và đánh ĐỎ cả bộ test. <em>Nhắc nhanh:</em> test chức năng kiểm đúng/sai nhị phân trên 1 yêu cầu. Còn trong load testing ở đây, 1 lỗi thoáng qua trong 10.000 yêu cầu phải được <em>đo thành tỉ lệ phần trăm</em> thay vì dừng ngang cả buổi đo — vì vậy k6 tách riêng <code>check()</code> (đo tỉ lệ) với <code>thresholds</code> (quyết định đạt/rớt).</p></div>

<p>Hãy ví <code>check()</code> giống như <strong>nhân viên kiểm soát chất lượng (QC) đứng ở cửa bếp quán phở cầm bảng chấm điểm</strong>. Bát phở nào ra hơi nguội, người đó đánh một dấu <code>✗</code> vào sổ để cuối trưa tổng kết &quot;92% bát đạt chuẩn nhiệt độ&quot;. Người đó <strong>không</strong> chạy đi kéo chuông báo cháy tắt bếp giữa giờ cao điểm! Muốn buổi tổng duyệt tự động bị đánh RỚT khi tỉ lệ đạt tụt dưới 99%, bạn phải viết thêm một luật gọi là <strong>ngưỡng (threshold)</strong> (học chuyên sâu ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Bài 3.3</a>).</p>

<table>
<thead>
<tr><th>Cơ chế</th><th>Dùng ở đâu</th><th>Có dừng chạy khi sai?</th><th>Có trả mã thoát khác 0?</th><th>Mục đích chính</th></tr>
</thead>
<tbody>
<tr><td><code>expect(...)</code></td><td>Vitest / Jest / Supertest</td><td><strong>Có</strong> (ném AssertionError)</td><td><strong>Có</strong> (CI báo đỏ)</td><td>Chứng minh 1 ca chức năng chạy đúng tuyệt đối</td></tr>
<tr><td><code>check(res, {...})</code></td><td>Grafana k6 (bài này)</td><td><strong>Không</strong> (ghi nhận tỉ lệ &amp; trả boolean)</td><td><strong>Không</strong> (vẫn thoát <code>0</code> dù đạt 0%!)</td><td>Đo tỉ lệ phản hồi thoả mãn luật HTTP &amp; nghiệp vụ dưới tải</td></tr>
<tr><td><code>thresholds</code></td><td>Grafana k6 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Bài 3.3</a>)</td><td>Tuỳ chọn (<code>abortOnFail</code>)</td><td><strong>Có</strong> (mã thoát <code>99</code>)</td><td>Biến chỉ số SLO thành cổng chặn tự động trong CI</td></tr>
</tbody>
</table>

<p>Có thêm hai sắc thái rất quan trọng của <code>check()</code> giúp kịch bản sạch và không làm méo số liệu:</p>
<ol>
<li><strong><code>check()</code> trả về giá trị boolean (<code>true</code> nếu mọi điều kiện trong lệnh đều đạt, <code>false</code> nếu có ít nhất một điều kiện trượt):</strong> Trong hành trình nhiều bước (<code>GET /api/rooms</code> &rarr; <code>POST /api/bookings</code>), hãy hứng <code>const ok = check(...)</code> rồi thoát sớm vòng lặp hiện tại (<code>if (!ok) { sleep(1); return; }</code>) để VU không bắn tiếp một lệnh <code>POST</code> vô nghĩa với <code>roomId = undefined</code>.</li>
<li><strong>Luôn rào chắn trước khi gọi <code>res.json()</code> bên trong <code>check()</code>:</strong> Khi nginx hay Cloudflare trả về trang HTML <code>502 Bad Gateway</code>, gọi thẳng <code>res.json(&#39;ok&#39;)</code> sẽ văng ngoại lệ <code>SyntaxError</code>, làm ngắt vòng lặp <em>trước khi</em> <code>check()</code> kịp ghi nhận lỗi — nghịch lý thay lại làm tỉ lệ <code>checks</code> trông có vẻ <strong>cao giả tạo</strong>!</li>
</ol>

<pre><code class="language-javascript"><span class="tok-comment">// k6/labflow-check-safe.js (minh hoạ — mẫu check() an toàn; chạy kiểm chứng ở Demo 2 bên dưới)</span>
import http from &#39;k6/http&#39;;
import { check, sleep } from &#39;k6&#39;;

export default function () {
  const roomsRes = http.get(&#39;http://127.0.0.1:3000/api/rooms&#39;);

  <span class="tok-comment">// Rào chắn bước parse JSON để trang HTML 502 không văng SyntaxError làm ẩn lần trượt check</span>
  let parsed = null;
  if (roomsRes.status === 200) {
    try { parsed = roomsRes.json(); } catch (_) { parsed = null; }
  }

  const step1Ok = check(roomsRes, {
    &#39;rooms status is 200&#39;: (r) =&gt; r.status === 200,
    &#39;rooms ok is true &amp; non-empty&#39;: () =&gt; Boolean(parsed &amp;&amp; parsed.ok === true &amp;&amp; parsed.rooms.length &gt; 0),
  });

  if (!step1Ok) {
    sleep(1);
    return; <span class="tok-comment">// Bỏ qua bước 2 gọn gàng thay vì bắn POST rác với roomId=undefined</span>
  }

  const bookRes = http.post(
    &#39;http://127.0.0.1:3000/api/bookings&#39;,
    JSON.stringify({ roomId: parsed.rooms[0].id }),
    { headers: { &#39;Content-Type&#39;: &#39;application/json&#39; } },
  );
  check(bookRes, { &#39;booking created (201)&#39;: (r) =&gt; r.status === 201 });
  sleep(1);
}</code></pre>

<h4>Demo 2: Chứng minh chạy thật check() vẫn thoát mã 0 — và bẫy JSON.parse không rào làm tỉ lệ check tăng giả</h4>
<p>Trong <code>chay/perf-3-2-script-dau/02-check-khong-lam-fail.mjs</code>, máy chủ LabFlow tại <code>127.0.0.1:19722</code> cố tình tiêm hai lỗi rất hay gặp ngoài đời trên <code>GET /api/rooms</code>: <strong>10% trang HTML HTTP 502</strong> (như nginx khi Express sập) và <strong>10% lỗi nghiệp vụ ngầm trả HTTP 200 <code>{&quot;ok&quot;:false}</code></strong>. Quan sát cả ba kịch bản chạy 100 vòng lặp (5 VU &times; 20 vòng):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-3-2-script-dau/02-check-khong-lam-fail.mjs (trích lõi — 3 trường hợp đối chiếu)</span>
<span class="tok-comment">// Case 1: check() có rào chắn, KHÔNG threshold -&gt; checks=85.00%, nhưng exit_code vẫn = 0!</span>
<span class="tok-comment">// Case 2: JSON.parse(roomsRes.body) trần + phớt lờ giá trị trả về của check() -&gt; 10 SyntaxError + 10 POST lỗi 400!</span>
<span class="tok-comment">// Case 3: check() có rào chắn + if (!step1Ok) continue + threshold (checks rate &gt; 0.95) -&gt; exit_code=99!</span></code></pre>

<p>Chạy Demo 2 trên máy bạn:</p>
<pre><code class="language-bash">node chay/perf-3-2-script-dau/02-check-khong-lam-fail.mjs</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy — số trên máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Single run (numbers on your machine will differ)
Target: http://127.0.0.1:19722 | 100 iterations (5 VUs x 20 iters) | Injected faults: 10% HTTP 502 HTML + 10% HTTP 200 {ok:false}

=== CASE 1: check() ONLY (NO thresholds configured) ===
http_reqs=180 | http_req_failed=10/180 (5.56%) | checks=170/200 (85.00%)
unhandled_exceptions=0 | skipped_step2=20 | thresholds=NONE -&gt; exit_code=0 (CI sees GREEN!)
  [FAIL] rooms status is 200: pass=90 fail=10
  [FAIL] rooms ok is true &amp; non-empty: pass=80 fail=20

=== CASE 2: TRAP (unguarded JSON.parse on 502 HTML + ignoring check() return) ===
http_reqs=190 | http_req_failed=20/190 (10.53%) | checks=170/180 (94.44%)
unhandled_exceptions=10 (SyntaxError on 502 HTML!) | bogus_bookings_sent=10 (wasted HTTP 400!) | exit_code=0

=== CASE 3: GUARDED check() + if (!ok) return + THRESHOLD (checks rate &gt; 95%) ===
http_reqs=180 | http_req_failed=10/180 (5.56%) | checks=250/280 (89.29%)
unhandled_exceptions=0 | bogus_bookings_sent=0 | skipped_step2=20
threshold checks rate&gt;0.95: CROSSED -&gt; exit_code=99 (CI catches RED!)</div>

<p>Dừng lại đọc kỹ ba con số biết nói mà Demo 2 vừa chứng minh:</p>
<ul>
<li><strong>Case 1 chốt quy tắc sống còn:</strong> 20 trên 100 lượt lấy danh sách phòng đã hỏng (<code>checks = 85,00%</code>), thế nhưng vì không có threshold nên tiến trình vẫn kết thúc bằng <strong><code>exit_code = 0</code></strong> — GitHub Actions vẫn hiện tích xanh bình thường! Chú ý thêm: <code>http_req_failed</code> chỉ đếm đúng 10 lỗi HTTP <code>502</code> (<code>5,56%</code>) và bỏ lọt hoàn toàn 10 phản hồi HTTP <code>200 {&quot;ok&quot;:false}</code>.</li>
<li><strong>Case 2 phơi bày ảo giác đo lường cực kỳ hiểm hóc:</strong> Khi để <code>JSON.parse()</code> chạy trần trước <code>check()</code>, 10 trang HTML <code>502</code> đã ném <code>SyntaxError</code> làm văng vòng lặp trước khi <code>check()</code> kịp chạy — khiến tỉ lệ <code>checks</code> báo cáo nhảy <strong>tăng giả từ <code>85,00%</code> lên tận <code>94,44%</code></strong>! Chưa hết, việc bỏ qua giá trị trả về của <code>check()</code> đã bắn thêm 10 lệnh <code>POST /api/bookings</code> rác (HTTP <code>400</code>), làm <code>http_req_failed</code> tăng gấp đôi lên <code>10,53%</code>.</li>
<li><strong>Case 3 sửa trọn gốc:</strong> <code>unhandled_exceptions: 10 &rarr; 0</code>, <code>bogus_bookings_sent: 10 &rarr; 0</code>, và khi gắn trước một ngưỡng mẫu (<code>checks: [&#39;rate&gt;0.95&#39;]</code>, học kỹ ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Bài 3.3</a>), kết luận lật sang <strong><code>exit_code = 99</code></strong> để CI tự chặn bản lỗi.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chạy <code>check()</code> trong CI mà quên viết khối <code>thresholds</code> (bài test &quot;xanh mãi mãi&quot;).</strong> Rất nhiều đội gắn bước chạy k6 vào GitHub Actions với hàng chục dòng <code>check()</code> kỹ lưỡng, yên tâm thấy pipeline xanh suốt nhiều tháng, cho tới khi sự cố production nổ ra mới giật mình phát hiện <code>checks</code> đã tụt xuống 60% từ lâu mà k6 vẫn thoát mã <code>0</code>. Luôn đi cặp <code>check()</code> với một threshold như <code>thresholds: { checks: [&#39;rate&gt;0.99&#39;] }</code> (xem <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Bài 3.3</a>).</p></div>

<h3>4. sleep() và think time: tránh tự DDoS máy chủ và tránh sóng đồng bộ</h3>
<p>Giả sử LabFlow có <strong>20 sinh viên</strong> đang cùng xem danh sách phòng trống (<code>vus: 20</code>). Sinh viên thật mở danh sách, nhìn sức chứa phòng khoảng 2–5 giây rồi mới bấm chọn. Bây giờ thử tưởng tượng nếu bạn quên <code>sleep()</code> trong kịch bản k6: 20 VU lập tức biến thành <strong>20 con robot nuốt chửng bát phở trong 0,000 giây rồi đập bàn gọi bát tiếp theo liên thanh</strong>.</p>
<p>Bạn đã biết công thức chính xác từ định luật Little ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Bài 1.2</a> (<code>L = &lambda; &times; W</code>). Trong kịch bản k6 mô hình Đóng có số lượng <code>vus</code>, độ trễ phản hồi trung bình <code>W</code> và thời gian nghĩ (think time) <code>T</code>, thông lượng đạt được xấp xỉ:</p>
<p><code>RPS &approx; VUs / (W + T)</code></p>
<p>Ta ước lượng bậc độ lớn trước khi chạy mã (giả định rõ ràng: <code>VUs = 20</code>, connection pool CSDL có 4 kết nối, mỗi truy vấn tốn ~4 ms; khi 20 VU dội liên thanh, 20 yêu cầu xếp hàng sau 4 khe nên thời gian chờ+xử lý trung bình vào khoảng <code>5 &times; 4 ms &approx; 20 ms = 0,020 s</code>; còn khi thêm thời gian nghĩ <code>T = 0,25 s</code> làm dịu hàng đợi, <code>W</code> quanh mức <code>~0,007 s</code>):</p>
<ul>
<li><strong>Không có <code>sleep()</code> (<code>T = 0</code>):</strong> <code>RPS &approx; 20 / 0,020 &approx; 1.000 RPS</code> — chỉ 20 VU đã dội gần 1.000 yêu cầu/giây vào pool 4 kết nối!</li>
<li><strong>Có <code>sleep(0.25)</code> (<code>T = 0,25 s</code>):</strong> <code>RPS &approx; 20 / (0,007 + 0,250) &approx; 78 RPS</code> — giảm hơn <strong>12&times; lượng tải dội giả tạo</strong> từ đúng 20 VU đó!</li>
</ul>
<p>Và còn một câu hỏi tinh vi thứ hai: <strong><code>sleep(0.25)</code> cố định so với <code>sleep(0.15 + Math.random() * 0.20)</code> có độ lệch ngẫu nhiên (jitter) và so với khởi động lệch nhịp (staggered start)</strong>. Khi cả 20 VU khởi động cùng lúc ở <code>t = 0</code> và ngủ đúng cùng một khoảng cố định, chúng có xu hướng hành quân đều bước — cứ mỗi 250 ms lại dồn cục vào pool 4 kết nối thành từng cơn sóng, dễ làm thời gian xếp hàng <code>p95</code> và <code>p99</code> tăng lên. Để nhìn rõ hiện tượng dồn cục (&quot;burst&quot;) thay vì chỉ nhìn RPS trung bình cả giây, Demo 3 bên dưới đo thêm chỉ số <code>max_50ms_burst</code> — <strong>số yêu cầu lớn nhất rơi vào một cửa sổ 50 ms</strong>. Hãy so sánh trục thời gian qua sáu cửa sổ 50 ms liên tiếp:</p>

<table>
<thead>
<tr><th>Kiểu đến của 20 VU (nghĩ trung bình 250 ms)</th><th>0–50 ms</th><th>50–100 ms</th><th>100–150 ms</th><th>150–200 ms</th><th>200–250 ms</th><th>250–300 ms</th><th><code>max_50ms_burst</code> thường gặp</th></tr>
</thead>
<tbody>
<tr><td><strong>Sóng đồng bộ</strong> (<code>sleep(0.25s)</code> cố định, cùng xuất phát ở <code>t = 0</code>)</td><td><strong>20 req</strong> (4 chạy, 16 xếp hàng)</td><td>0</td><td>0</td><td>0</td><td>0</td><td><strong>20 req</strong> (lặp lại sóng)</td><td><code>~20</code></td></tr>
<tr><td><strong>Rải đều</strong> (khởi động lệch nhịp + <code>sleep</code> có jitter)</td><td>~3–4 req</td><td>~3–4 req</td><td>~3–4 req</td><td>~3–4 req</td><td>~3–4 req</td><td>~3–4 req</td><td><code>~6–9</code></td></tr>
</tbody>
</table>

<p>Có một chi tiết quan trọng mà Demo 3 sẽ tách ra đo riêng: nếu cả 20 VU vẫn xuất phát đồng loạt tại <code>t = 0</code>, <strong>chỉ riêng jitter</strong> không xoá được con sóng 20 yêu cầu ngay nhịp đầu tiên ở <code>t = 0</code> (đặc biệt lộ rõ trong bài đo ngắn!). Kết hợp <strong>khởi động lệch nhịp</strong> (tương tự tăng dần VU bằng <code>stages</code> trong k6) với <strong>jitter ngẫu nhiên</strong> mới làm phẳng được cả nhịp khởi động lẫn các vòng lặp sau (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-3-kich-ban">Bài 2.3</a>).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Truyền mili-giây vào <code>sleep()</code> của k6 theo thói quen Node.js!</strong> Trong JavaScript/Node.js, <code>setTimeout(fn, 1000)</code> chờ 1.000 <em>mili-giây</em> (1 giây). Nhưng trong Grafana k6, <strong><code>sleep(t)</code> nhận đơn vị là GIÂY</strong> (nhận cả số thập phân, ví dụ <code>sleep(0.5)</code> là 500 ms). Gõ nhầm <code>sleep(1000)</code> sẽ bắt mỗi VU ngủ suốt <strong>1.000 giây (~16 phút 40 giây)</strong> — bài test 30 giây của bạn chỉ bắn đúng 1 yêu cầu/VU rồi đứng im chờ hết giờ!</p></div>

<h4>Demo 3 (Phần A): Tách riêng Không sleep, sleep cố định, jitter thuần và jitter + lệch nhịp khởi động (trung vị 5 lần chạy)</h4>
<p>Để không lẫn hai yếu tố (jitter với khởi động lệch nhịp) và giảm nhiễu của một lần chạy đơn lẻ, <code>chay/perf-3-2-script-dau/03-sleep-think-time-va-summary.mjs</code> chạy <strong>4 chế độ tách biệt</strong> trên API LabFlow tại <code>127.0.0.1:19723</code> (pool CSDL mô phỏng 4 kết nối, ~4 ms/truy vấn), lấy <strong>trung vị qua 5 lần chạy</strong> (<code>VUS = 20</code>, <code>DURATION_MS = 2000</code> mỗi lần):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-3-2-script-dau/03-sleep-think-time-va-summary.mjs (trích lõi — 4 chế độ tách riêng)</span>
<span class="tok-comment">// Chỉ chế độ 4 mới lệch nhịp khởi động; chế độ 3 giữ cùng xuất phát t=0 để cô lập riêng jitter</span>
if (mode === &#39;jitter-staggered&#39;) {
  await delay((vuIdx / VUS) * MEAN_THINK_MS);
}
<span class="tok-comment">// Bên trong vòng lặp VU:</span>
if (mode === &#39;fixed-sleep&#39;) {
  await delay(MEAN_THINK_MS);                   <span class="tok-comment">// tương đương k6: sleep(0.25)</span>
} else if (mode === &#39;jitter-only&#39; || mode === &#39;jitter-staggered&#39;) {
  const jitterMs = 150 + Math.random() * 200;   <span class="tok-comment">// tương đương k6: sleep(0.15 + Math.random() * 0.2)</span>
  await delay(jitterMs);
}
<span class="tok-comment">// mode === &#39;no-sleep&#39;: không nghỉ giữa các yêu cầu (vòng lặp bắn liên thanh!)</span></code></pre>

<p>Chạy Demo 3 trên máy bạn (tốn ~40–45 giây cho 5 lần chạy &times; 4 chế độ):</p>
<pre><code class="language-bash">node chay/perf-3-2-script-dau/03-sleep-think-time-va-summary.mjs</code></pre>

<p>Output chạy thật (Phần A) đo trên máy soạn (macOS arm64, Node v26.8.1, trung vị 5 lần chạy cho mỗi chế độ — số trên máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Median of 5 trials per mode (numbers on your machine will differ)
Target: http://127.0.0.1:19723/api/rooms (DB pool=4, ~4ms query) | Closed model: VUs=20, duration=2000ms/trial

=== PART A: IMPACT OF sleep(), JITTER &amp; STAGGERED START (median of 5 trials, 20 VUs, 2s/trial) ===
1. NO sleep() (think=0ms)           | rps= 890.6 | http_p50= 22.33ms | http_p95= 24.35ms | http_p99= 25.35ms | iter_med= 22.33ms | max_50ms_burst=60
2. Fixed sleep(0.25s)               | rps=  76.9 | http_p50=  7.19ms | http_p95= 16.69ms | http_p99= 26.50ms | iter_med=258.02ms | max_50ms_burst=20
3. Jitter ONLY (0.15s..0.35s)       | rps=  71.4 | http_p50=  6.66ms | http_p95= 15.57ms | http_p99= 25.50ms | iter_med=262.30ms | max_50ms_burst=20
4. Jitter + staggered start         | rps=  68.4 | http_p50=  6.62ms | http_p95=  7.16ms | http_p99=  7.69ms | iter_med=253.89ms | max_50ms_burst=9
=&gt; Tight-loop flood vs think time (1 -&gt; 2): RPS 890.6 -&gt; 76.9 | http_p50 22.33ms -&gt; 7.19ms
=&gt; Fixed vs Jitter ONLY (2 -&gt; 3): http_p95 16.69ms -&gt; 15.57ms | http_p99 26.50ms -&gt; 25.50ms
=&gt; Fixed vs Jitter + staggered (2 -&gt; 4): max_50ms_burst 20 -&gt; 9 | http_p95 16.69ms -&gt; 7.16ms | http_p99 26.50ms -&gt; 7.69ms</div>

<p>Trước hết, cần nhớ một điểm quan trọng về định luật Little (<code>RPS = VUs / (W + T)</code>): đây là một <em>đẳng thức</em> ở trạng thái ổn định, nên thay <code>W</code> đo được vào công thức rồi thấy khớp là chuyện đương nhiên — đừng gọi đó là &quot;kiểm chứng&quot;. Giá trị thật của công thức là giúp dự đoán được RPS khi biết trước <code>W</code> và <code>T</code>, và hiểu ngay vì sao bỏ <code>sleep()</code> (<code>T = 0</code>) thì RPS vọt lên mạnh. Bây giờ hãy đọc điều mà 4 chế độ tách biệt vừa cho thấy:</p>
<ul>
<li><strong>Chế độ 1 &rarr; Chế độ 2 (Thêm thời gian nghĩ):</strong> RPS tụt từ cơn lũ giả tạo <code>890,6 RPS</code> xuống <code>76,9 RPS</code>, độ trễ trung vị giảm từ <code>22,33 ms</code> xuống <code>7,19 ms</code>. Nhưng <code>http_p95 = 16,69 ms</code>, <code>http_p99 = 26,50 ms</code> và <code>max_50ms_burst = 20</code> vẫn cao vì cả 20 VU đập đồng loạt vào pool 4 kết nối.</li>
<li><strong>Chế độ 2 &rarr; Chế độ 3 (Chỉ thêm jitter, KHÔNG lệch nhịp khởi động):</strong> Khi cô lập riêng jitter trong cửa sổ ngắn 2 giây, độ trễ đuôi chỉ nhích nhẹ (<code>http_p95: 16,69 ms &rarr; 15,57 ms</code>, <code>http_p99: 26,50 ms &rarr; 25,50 ms</code>) và <code>max_50ms_burst</code> vẫn là <code>20</code>! Vì sao? Bởi ở <code>t = 0</code> cả 20 VU vẫn đồng loạt bắn lượt đầu tiên — trong một bài đo ngắn 2 giây (~150–160 yêu cầu), riêng con sóng mở màn 20 yêu cầu đó đã chiếm hơn 12% tổng mẫu và kéo <code>p95</code>/<code>p99</code> lên trước khi jitter kịp làm tản các nhịp sau.</li>
<li><strong>Chế độ 2 &rarr; Chế độ 4 (Jitter + khởi động lệch nhịp):</strong> Khi <em>vừa</em> trải đều thời điểm khởi động VU trong 250 ms (giống tăng dần VU bằng <code>stages</code> trong k6) <em>vừa</em> dùng jitter cho <code>sleep()</code>, con sóng mở màn cũng biến mất: <code>max_50ms_burst</code> giảm <code>20 &rarr; 9</code>, <code>http_p95</code> giảm <code>16,69 ms &rarr; 7,16 ms</code> và <code>http_p99</code> giảm <code>26,50 ms &rarr; 7,69 ms</code>. <em>(Ghi chú trung thực về phép đo: RPS Chế độ 4 là <code>68,4</code> thấp hơn nhẹ so với <code>76,9</code> ở Chế độ 2 vì bước lệch nhịp khởi động 250 ms cắt bớt phần đầu của cửa sổ 2 giây. Theo công thức Little, kỳ vọng khi đo đủ lâu là khoảng <code>VUs / (W + T) &approx; 20 / (0,007 + 0,250) &approx; 78 RPS</code> — lưu ý đây là dự đoán lý thuyết, chưa chạy đo kiểm chứng.)</em></li>
</ul>

<div class="callout warn"><p><strong>Cảnh báo dao động số đo:</strong> Dù Demo 3 đã lấy trung vị qua 5 lần chạy ngắn (2 giây/lần), các phân vị đuôi (<code>p95</code>/<code>p99</code>) vẫn dao động đáng kể giữa các lần chạy trên máy cá nhân do bộ lập lịch hệ điều hành, sai số timer và chuỗi số ngẫu nhiên. Khi tự thực hành, bạn nên chạy lại kịch bản <strong>3–5 lần</strong> thay vì rút kết luận từ một lần đo duy nhất.</p></div>

<h3>5. Đọc bảng tóm tắt cuối của k6 từng dòng (và 4 chỗ người mới hay đọc nhầm)</h3>
<p>Khi chạy xong, k6 in ra một bảng tóm tắt cuối (end-of-test summary) ngay trên terminal. Vì máy soạn không cài tệp nhị phân <code>k6</code>, Phần B của Demo 3 (<code>03-sleep-think-time-va-summary.mjs</code>) in số đo chạy thật của Chế độ 4 (lượt cuối) theo tên các chỉ số tương ứng để bạn tập đọc:</p>

<div class="callout warn"><p><strong>Lưu ý — ĐÂY KHÔNG PHẢI output <code>k6</code> thật:</strong> Khối dưới đây chỉ là bảng mô phỏng do kịch bản Node tự in ra, không phải output của tệp nhị phân <code>k6</code>. Output của <code>k6 run</code> thật còn có thêm: dòng trạng thái chạy <code>running (…), 20/20 VUs</code>, dấu <code>✓</code>/<code>✗</code> trước tên các <code>check()</code> và các chỉ số gắn <code>thresholds</code> (ví dụ <code>✓ checks</code>, <code>✗ http_req_duration</code>), dòng con <code>{ expected_response:true }</code> ngay dưới <code>http_req_duration</code>, cùng các chặng chi tiết (<code>http_req_blocked</code>, <code>connecting</code>, <code>tls_handshaking</code>, <code>sending</code>, <code>receiving</code>).</p></div>

<div class="out">=== PART B: NODE-SIMULATED SUMMARY (NOT real k6 output — real numbers from Mode 4, last trial) ===
  checks.........................: 100.00%  310 out of 310
  data_received..................: 141.7 kB  62.0 kB/s
  data_sent......................: 11.8 kB  5.2 kB/s
  http_req_duration..............: avg=6.38ms min=4.40ms med=6.63ms max=7.91ms p(90)=7.02ms p(95)=7.18ms p(99)=7.81ms
  http_req_failed................: 0.00%   0 out of 155
  http_req_waiting...............: avg=6.35ms min=4.36ms med=6.61ms max=7.77ms p(90)=6.98ms p(95)=7.16ms p(99)=7.77ms
  http_reqs......................: 155     67.82/s
  iteration_duration.............: avg=259.45ms min=157.52ms med=253.36ms max=357.54ms p(90)=341.19ms p(95)=350.54ms p(99)=356.56ms
  iterations.....................: 155     67.82/s
  vus............................: 20      min=20 max=20
  vus_max........................: 20      min=20 max=20</div>

<p>Để so sánh, đây là hình dạng các dòng đặc trưng mà <strong><code>k6 run</code> thật thường in trên terminal</strong> (chỉ là minh hoạ bố cục — không chạy trên máy soạn):</p>

<pre><code class="language-text"># MINH HOẠ — hình dạng bảng tóm tắt của k6 run thật (KHÔNG chạy trên máy soạn; số liệu chỉ minh hoạ)
running (0m30.0s), 00/20 VUs, 2300 complete and 0 interrupted iterations
default ✓ [======================================] 20 VUs  30s

  ✓ status is 200
  ✓ body ok is true

  ✓ checks.........................: 100.00% ✓ 4600     ✗ 0
  ✗ http_req_duration..............: avg=18.4ms min=4.2ms med=12.1ms max=195ms p(90)=28.0ms p(95)=44.2ms p(99)=128.5ms
      { expected_response:true }...: avg=18.4ms min=4.2ms med=12.1ms max=195ms p(90)=28.0ms p(95)=44.2ms p(99)=128.5ms</code></pre>

<p>Hãy để ý ba tín hiệu đặc trưng trên output <code>k6</code> thật: (1) dòng <code>running (…), 00/20 VUs, … complete and 0 interrupted iterations</code> cho biết có bao nhiêu vòng lặp chạy trọn vẹn so với bị cắt ngang lúc tắt bài test; (2) ký hiệu <code>✓</code> / <code>✗</code> đứng đầu từng điều kiện <code>check()</code> và từng chỉ số có khai báo <code>thresholds</code> (ví dụ <code>✗ http_req_duration</code> báo hiệu đã vượt ngưỡng độ trễ và k6 sẽ thoát mã <code>99</code> — hẹn học kỹ cú pháp ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Bài 3.3</a>); và (3) dòng thụt lề <code>{ expected_response:true }</code> tách riêng độ trễ của các phản hồi hợp lệ. Khi đưa vào CI, đừng tách chữ từ log terminal — hãy dùng cờ <code>--summary-export=summary.json</code> hoặc hàm <code>handleSummary(data)</code> trong kịch bản để xuất tệp JSON chuẩn (hoặc JUnit/HTML) cho bước kiểm tự động (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Bài 4.5</a>).</p>

<p>Đừng đọc bảng tóm tắt từ trên xuống dưới một cách máy móc — hãy đọc theo <strong>4 tầng chẩn đoán</strong> để bắt bài test hỏng trước khi tin vào con số độ trễ:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · Hợp lệ trước</span><span class="lz-v"><code>checks</code> &amp; <code>http_req_failed</code> — API có trả lời đúng không đã? Lỗi <code>500</code> trả nhanh 1 ms thì chẳng có ý nghĩa gì!</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Độ trễ yêu cầu</span><span class="lz-v"><code>http_req_duration</code> (đặc biệt dòng <code>{ expected_response:true }</code> trong k6) &amp; <code>http_req_waiting</code> (TTFB) — Soi <code>med</code>, <code>p(95)</code>, <code>p(99)</code>, đừng chỉ nhìn <code>avg</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Bài 1.1</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Thông lượng &amp; vòng lặp</span><span class="lz-v"><code>http_reqs</code>, <code>iterations</code>, <code>iteration_duration</code> (ĐÃ GỒM <code>sleep()</code>!), <code>vus</code>, <code>vus_max</code> — Ta có tạo đúng mức RPS dự định không?</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · Băng thông payload</span><span class="lz-v"><code>data_received</code> &amp; <code>data_sent</code> — Phát hiện sớm JSON phình to do quên phân trang hoặc đụng trần băng thông mạng.</span></div>
</div>

<table>
<thead>
<tr><th>Chỉ số trong bảng tóm tắt</th><th>Kiểu</th><th>Số thật Demo 3 (Chế độ 4)</th><th>Thực chất đo cái gì</th><th>Dấu hiệu bất thường cần canh</th></tr>
</thead>
<tbody>
<tr><td><code>checks</code></td><td>Rate (Tỉ lệ)</td><td><code>100.00%</code> (310/310)</td><td>Tỉ lệ đạt trên toàn bộ điều kiện trong <code>check()</code></td><td>Dưới 100% (hoặc dưới SLO) — xem ngay các dòng <code>✗</code> in phía trên bảng để biết check nào trượt</td></tr>
<tr><td><code>http_req_failed</code></td><td>Rate (Tỉ lệ)</td><td><code>0.00%</code> (0/155)</td><td>Tỉ lệ yêu cầu lỗi tầng mạng hoặc trả mã ngoài 2xx/3xx theo mặc định</td><td><code>0,00%</code> nhưng <code>checks &lt; 100%</code> nghĩa là có lỗi nghiệp vụ ngầm trả HTTP 200!</td></tr>
<tr><td><code>http_req_duration</code></td><td>Trend (Xu hướng)</td><td><code>med=6.63ms p(95)=7.18ms p(99)=7.81ms</code></td><td>Tổng thời gian HTTP: <code>sending + waiting + receiving</code> (không gồm DNS/TCP/TLS connect)</td><td>k6 thật còn in dòng <code>{ expected_response:true }</code>; canh chừng nếu tổng thể nhanh hơn dòng phản hồi hợp lệ (lỗi 4xx/5xx trả nhanh!)</td></tr>
<tr><td><code>http_req_waiting</code></td><td>Trend</td><td><code>med=6.61ms p(95)=7.16ms</code></td><td>Thời gian chờ byte đầu tiên (TTFB — Time To First Byte: xử lý server + vòng mạng)</td><td>Sát <code>http_req_duration</code> nghĩa là server xử lý chiếm chính; chênh lớn nghĩa là tải thân phản hồi rất nặng (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-4-metric-tag">Bài 3.4</a>)</td></tr>
<tr><td><code>http_reqs</code></td><td>Counter (Bộ đếm)</td><td><code>155 (67.82/s)</code></td><td>Tổng số yêu cầu HTTP đã gửi và RPS trung bình</td><td>Thấp hơn dự tính ở mô hình Đóng &rArr; server bị chậm hoặc đặt <code>sleep()</code> quá lớn</td></tr>
<tr><td><code>iteration_duration</code></td><td>Trend</td><td><code>med=253.36ms p(95)=350.54ms</code></td><td>Trọn thời gian một lượt chạy <code>default()</code> <strong>BAO GỒM CẢ <code>sleep()</code></strong></td><td>Người mới hay hoảng khi thấy <code>350 ms</code> ở đây rồi báo cáo nhầm là độ trễ API!</td></tr>
<tr><td><code>iterations</code></td><td>Counter</td><td><code>155 (67.82/s)</code></td><td>Tổng số lượt chạy xong hàm <code>default()</code></td><td>Nếu tỉ lệ <code>http_reqs / iterations</code> tụt bất thường, vòng lặp đang bị thoát sớm hoặc văng lỗi!</td></tr>
<tr><td><code>data_received</code> / <code>data_sent</code></td><td>Counter</td><td><code>141.7 kB</code> / <code>11.8 kB</code></td><td>Tổng lượng byte nhận/gửi và tốc độ băng thông</td><td><code>data_received</code> phình lớn ở endpoint danh sách báo hiệu thiếu phân trang hoặc trả thừa cột</td></tr>
<tr><td><code>vus</code> / <code>vus_max</code></td><td>Gauge (Thước đo)</td><td><code>20</code> / <code>20</code></td><td>Số VU đang hoạt động và số VU tối đa đã cấp phát</td><td>k6 thật còn in <code>http_req_blocked</code>, <code>connecting</code>, <code>tls_handshaking</code>, <code>sending</code>, <code>receiving</code> (mổ sâu ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-4-metric-tag">Bài 3.4</a>)</td></tr>
</tbody>
</table>

<p><strong>Bốn chỗ người mới cực hay đọc nhầm bảng tóm tắt của k6:</strong></p>
<ol>
<li><strong>Báo cáo nhầm <code>iteration_duration</code> thành độ trễ API:</strong> Nhìn bảng Demo 3 Phần B phía trên: <code>http_req_duration med</code> chỉ là <strong><code>6,63 ms</code></strong>, còn <code>iteration_duration med</code> là <strong><code>253,36 ms</code></strong>! Phần ~247 ms chênh lệch đó chính là lệnh <code>sleep()</code> của bạn — không phải server chậm.</li>
<li><strong>Không biết mặc định k6 KHÔNG in <code>p(99)</code>:</strong> Mở hộp chạy ngay, k6 chỉ in <code>avg</code>, <code>min</code>, <code>med</code>, <code>max</code>, <code>p(90)</code>, <code>p(95)</code> — ẩn mất <code>p(99)</code>! Luôn thêm <code>summaryTrendStats: [&#39;avg&#39;, &#39;min&#39;, &#39;med&#39;, &#39;max&#39;, &#39;p(90)&#39;, &#39;p(95)&#39;, &#39;p(99)&#39;]</code> vào <code>options</code> (hoặc cờ <code>--summary-trend-stats</code> trên dòng lệnh) để cú vọt độ trễ đuôi (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Bài 1.1</a>) không lẩn giữa <code>p(95)</code> và <code>max</code>.</li>
<li><strong>Bỏ qua dòng <code>{ expected_response:true }</code> trên k6 thật:</strong> Khi API bắt đầu trả lỗi <code>500</code> hoặc <code>404</code> cực nhanh trong 1 ms, những phản hồi lỗi đó kéo độ trễ tổng thể <code>http_req_duration</code> <em>giảm giả xuống</em>! k6 thật tự in thêm dòng con <code>{ expected_response:true }</code> chỉ đo các yêu cầu thành công — luôn đối chiếu cả hai dòng.</li>
<li><strong>Thấy <code>http_req_failed: 0.00%</code> là yên tâm bỏ qua <code>checks</code>:</strong> Demo 2 Case 1 đã chứng minh lỗi nghiệp vụ trả HTTP <code>200 {&quot;ok&quot;:false}</code> không hề làm <code>http_req_failed</code> nhúc nhích, chỉ có <code>checks</code> mới bắt được.</li>
</ol>

<div class="note-ct"><strong>Liên hệ thực tế trên cuongthai.com &amp; LabFlow:</strong> Ba sự cố thật của cuongthai.com khớp từng mảnh vào đúng bài hôm nay. Ngày <strong>02/07/2026</strong>, một bản build dựng dở thiếu tuyến <code>/api/v1/gifs</code> trả <code>404</code> (dẫn tới việc thêm cửa kiểm smoke-test sau deploy — chính là việc kịch bản k6 1 VU tự động hoá). Ngày <strong>18/08/2026</strong>, dựng nhầm Dockerfile Alpine/musl làm Prisma sập khiến API trả <code>502</code> khoảng 7 phút — minh chứng sống động vì sao <code>check()</code> phải rào chắn <code>res.json()</code> khi gặp trang HTML <code>502</code>! Và ngày <strong>10/10/2026</strong>, chạy test cục bộ dính khoá Cloudflare R2 thật đã để lại <code>98</code> tệp rác trên bucket production kèm hàng chục email thật bị trả về — nhắc nhở rằng <code>teardown()</code> dọn sạch kết hợp cô lập hộp cát staging là bắt buộc trên chiếc VPS đơn 6 GB RAM.</div>

<h3>6. Tình huống &quot;Nếu… thì sao?&quot;, sự cố thật và góc kẻ xấu</h3>
<p>Hãy luyện phản xạ với ba tình huống &quot;Nếu… thì sao?&quot; rất hay gặp khi viết kịch bản đầu tiên:</p>
<ol>
<li><strong>Nếu <code>setup()</code> bị lỗi (ví dụ staging trả HTTP <code>503</code> ở bước kiểm <code>/api/health</code>) thì sao?</strong> k6 lập tức dừng cuộc chạy, bỏ qua cả <code>default()</code> lẫn <code>teardown()</code> và thoát với mã khác 0. Đó là điều tốt: dừng sớm sau 1 giây tốt hơn nhiều so với dội tải 10 phút vào một máy chủ đang chết rồi ra toàn biểu đồ rác.</li>
<li><strong>Nếu đang chạy bài test 5 phút mà bạn bấm <code>Ctrl+C</code> giữa chừng — <code>teardown(data)</code> có còn chạy dọn phòng test của LabFlow không?</strong> Bấm <code>Ctrl+C</code> <em>một lần</em> kích hoạt tắt êm (graceful stop): k6 đợi các vòng lặp đang dở hoàn tất (trong cửa sổ chờ tắt êm) rồi vẫn chạy <code>teardown(data)</code>. Bấm <code>Ctrl+C</code> <em>hai lần</em> sẽ giết cứng tiến trình và bỏ qua <code>teardown()</code> — vì thế kịch bản chuyên nghiệp luôn gắn tiền tố dễ nhận diện (như <code>k6-test-</code>) cho dữ liệu tạo ở <code>setup()</code> để job dọn định kỳ quét nốt nếu lỡ bị ngắt đột ngột.</li>
<li><strong>Nếu bạn đặt <code>vus: 50, duration: &#39;60s&#39;</code> kèm <code>sleep(1)</code> mà LabFlow chậm từ <code>10 ms</code> lên <code>500 ms</code> thì sao?</strong> Vì <code>vus</code> + <code>duration</code> là mô hình Đóng, mỗi vòng lặp giãn từ <code>1,01 s</code> thành <code>1,50 s</code> nên RPS thực tế âm thầm tụt từ <code>~49,5 RPS</code> xuống <code>~33,3 RPS</code>! Đây là hệ quả của mô hình Đóng (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Bài 2.2</a>). Nó cùng gốc với coordinated omission (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a>): máy phát tải ngừng gửi khi server chậm nên tải giảm và độ trễ đuôi bị đo thiếu. Khi cần giữ cứng nhịp lưu lượng bất kể server chậm, hãy chuyển sang executor mô hình Mở ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Bài 4.1</a>.</li>
</ol>

<p><strong>Sự cố thật củng cố thói quen viết kịch bản hôm nay:</strong></p>
<ul>
<li><strong>Cloudflare (18/11/2025, postmortem chính thức):</strong> Một thay đổi quyền trên CSDL ClickHouse làm tệp cấu hình tính năng Bot Management phình gần gấp đôi và kích hoạt lỗi <code>unwrap()</code> chưa xử lý trong proxy lõi FL2, gây ra hàng loạt lỗi HTTP 5xx trên diện rộng cho tới khi khắc phục. Với người viết kịch bản kiểm thử tải/smoke, bài học thực chiến rất rõ: bất kỳ lớp proxy hay CDN phía trước nào cũng có thể đột ngột trả trang HTML <code>5xx</code>, nên mã <code>check()</code> tuyệt đối không được gọi <code>res.json()</code> trần không rào chắn.</li>
<li><strong>HealthCare.gov (01/10/2013, định tính):</strong> Sự cố sập nặng ngay ngày mở cửa cho thấy cái giá phải trả khi thiếu các kịch bản hành trình người dùng nhỏ, lặp lại được sớm trước ngày ra mắt.</li>
<li><strong>cuongthai.com (02/07/2026, 18/08/2026 &amp; 10/10/2026):</strong> Thiếu tuyến API (<code>404</code>), sập runtime container (<code>502</code> khoảng 7 phút) và rác test chưa dọn (<code>98</code> tệp trên R2) ánh xạ trực tiếp sang <code>check()</code>, rào chắn parse JSON và <code>teardown()</code> + hộp cát staging.</li>
</ul>

<p><strong>Góc kẻ xấu &amp; an toàn — ngay cả kịch bản đầu tiên cũng có thể gây hoạ ở đâu (và cách phòng):</strong></p>
<ul>
<li><strong>Tự gây tấn công từ chối dịch vụ (self-DoS) do quên <code>sleep()</code>:</strong> Demo 3 vừa chứng minh chỉ 20 VU không có <code>sleep()</code> đã dội <code>890,6 RPS</code> vào pool 4 kết nối. Gõ nhầm <code>vus: 200</code> không <code>sleep()</code> vào máy chủ staging dùng chung — hay tệ hơn là bắn nhầm lên production — chẳng khác gì một cuộc tấn công làm tràn tầng ứng dụng (xem luật an toàn pháp lý ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>; cách phòng thủ lưu lượng tấn công sẽ học kỹ ở khoá <a href="/courses/ddos-protection">Chống DDoS &amp; Phòng thủ Lưu lượng</a>). <em>Cách phòng:</em> luôn chạy nháp <code>--vus 1 --iterations 1</code> trước, đặt kiểm tra danh sách tên miền cho phép cho <code>BASE_URL</code> ngay đầu <code>setup()</code>, và tuyệt đối chỉ bắn hệ thống của mình hoặc có văn bản đồng ý.</li>
<li><strong>Lộ khoá bí mật từ <code>setup()</code> ra nhật ký CI:</strong> Lập trình viên hay thêm <code>console.log(data)</code> trong <code>setup()</code> hoặc <code>default()</code> để gỡ lỗi — vô tình in thẳng Bearer token hay phiên đăng nhập ra log GitHub Actions. <em>Cách phòng:</em> chỉ in mã định danh không nhạy cảm (như <code>roomId</code>), không bao giờ in token hay mật khẩu.</li>
<li><strong>Tài khoản test có quyền cao bị bỏ quên nếu <code>teardown()</code> bị bỏ qua:</strong> Nếu <code>setup()</code> tự tạo tài khoản quản trị rồi runner bị tắt đột ngột trước khi tới <code>teardown()</code>, tài khoản thừa quyền đó nằm lại trên staging. <em>Cách phòng:</em> không tạo tài khoản đặc quyền động trong <code>setup()</code>; dùng tài khoản test quyền thấp dựng sẵn (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-5-auth-data">Bài 3.5</a>).</li>
</ul>

<h3>7. Ở công ty làm thế nào</h3>
<p>Ở các công ty sản phẩm và đội dự án lớn (như các dự án backend ở FPT Software), ngay cả kịch bản k6 đầu tiên đơn giản nhất cũng tuân theo năm kỷ luật rõ ràng:</p>
<ol>
<li><strong>Bắt buộc chạy nháp <code>1 VU / 1 vòng lặp</code> trước khi kéo tải:</strong> Trước khi chạy 50 VU suốt 10 phút trên staging, kỹ sư chạy <code>k6 run --vus 1 --iterations 1</code> để chắc chắn <code>setup()</code> tạo dữ liệu gọn, mọi <code>check()</code> đều xanh và <code>teardown()</code> xoá sạch không sót bản ghi nào.</li>
<li><strong>Pull Request chỉ có <code>check()</code> mà thiếu <code>thresholds</code> bị chặn ngay khi review:</strong> Người duyệt mã không cho merge kịch bản &quot;luôn xanh&quot; — mọi nhóm <code>check()</code> đều phải gắn tối thiểu một ngưỡng như <code>checks: [&#39;rate&gt;0.99&#39;]</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Bài 3.3</a>).</li>
<li><strong>Chuẩn hoá bật <code>p(99)</code> và xuất tóm tắt JSON:</strong> Cả đội thống nhất đặt <code>summaryTrendStats</code> có <code>p(99)</code> trong <code>options</code> và chạy kèm <code>--summary-export=summary.json</code> để báo cáo trước/sau gửi Tech Lead và chốt chống thoái lui trong CI (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Bài 4.5</a>) luôn theo dõi đủ độ trễ đuôi.</li>
<li><strong>Thời gian nghĩ có jitter rút từ log thật + lưới an toàn dọn dữ liệu:</strong> Mức <code>sleep()</code> lấy từ log nginx/analytics thật (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-3-kich-ban">Bài 2.3</a>) có cộng ngẫu nhiên, còn dữ liệu tạo trong <code>setup()</code> mang tiền tố cố định để cron hằng đêm quét sạch kể cả khi job CI bị ngắt giữa chừng.</li>
<li><strong>Báo trước trên kênh nhóm + lưu mã commit SHA:</strong> Mọi lần chạy staging đều thông báo mức RPS, thời lượng và người nhấn nút dừng, đồng thời ghi kèm mã commit đang deploy để lần ra đúng bản phát hành gây chậm nếu hiệu năng tụt.</li>
</ol>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chạy nháp cục bộ (1 VU, 1 vòng)</div><div class="lz-nsub">Kiểm tra <code>init</code>, <code>setup()</code>, <code>check()</code> có rào chắn và <code>teardown()</code> dọn sạch trên <code>127.0.0.1</code> trước khi đụng tới staging.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Gắn <code>sleep()</code> có jitter + bật <code>p(99)</code></div><div class="lz-nsub">Tránh vòng lặp tự DDoS và sóng đồng bộ; khai báo <code>p(99)</code> trong <code>summaryTrendStats</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nối ngưỡng SLO <code>thresholds</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Bài 3.3</a>)</div><div class="lz-nsub">Biến <code>checks</code> trượt và <code>p(95)</code>/<code>p(99)</code> chậm thành mã thoát <code>99</code> để CI chặn lỗi tự động.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đọc bảng tóm tắt 4 tầng &amp; lưu nhật ký</div><div class="lz-nsub">Soi tính hợp lệ trước (<code>checks</code>, <code>http_req_failed</code>), rồi độ trễ yêu cầu (không nhầm <code>iteration_duration</code>!), sau đó tới RPS &amp; băng thông.</div></div></div>
</div>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>[Thực tập sinh / Fresher] &quot;Bài test k6 của đội anh có <code>checks</code> chỉ đạt <code>72%</code> mà job GitHub Actions vẫn báo XANH (mã thoát <code>0</code>). Vì sao thế em, và sửa kiểu gì?&quot;</strong><br>
<em>Câu trả lời mẫu:</em> Theo thiết kế của k6, <code>check()</code> chỉ đánh giá điều kiện, ghi nhận tỉ lệ đạt/trượt vào chỉ số <code>checks</code> và trả về boolean — nó không ném ngoại lệ và không bao giờ làm tiến trình thoát mã khác 0. Muốn CI tự đánh đỏ khi check tụt dưới SLO, em phải thêm khối <code>thresholds</code> trong <code>options</code> (ví dụ <code>checks: [&#39;rate&gt;0.99&#39;]</code>), khi đó vi phạm ngưỡng sẽ làm k6 thoát mã <code>99</code>.<br>
<em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Tại sao k6 không dừng ngay ở lỗi đầu tiên như <code>expect()</code> của Jest?&quot; &rarr; Vì trong kiểm thử tải ta cần đo xem <em>bao nhiêu phần trăm</em> yêu cầu hỏng dưới tải (0,2% khác hẳn 30%) thay vì ngắt cả bài đo ngay khi gặp một lỗi thoáng qua.<br>
<em>Lỗi trả lời hay gặp:</em> Đoán rằng &quot;chắc gõ sai cú pháp hàm check&quot; hoặc tưởng <code>check()</code> hoạt động giống hệt <code>expect()</code> trong unit test.</li>

<li><strong>[Junior · 1–2 năm] &quot;Trình bày 4 giai đoạn vòng đời của một kịch bản k6. Nếu VU #1 tạo một đơn đặt phòng trong <code>default(data)</code> rồi đẩy ID vào mảng <code>data.bookingIds</code>, thì <code>teardown(data)</code> có xoá được đơn đó không?&quot;</strong><br>
<em>Câu trả lời mẫu:</em> Bốn giai đoạn là <code>init</code> (cấp ngoài, chạy mỗi VU, cho phép <code>open()</code> nhưng cấm gọi HTTP), <code>setup()</code> (chạy 1 lần trước VU, trả <code>data</code> tuần tự hoá được thành JSON), <code>default(data)</code> (lặp song song trên các VU) và <code>teardown(data)</code> (chạy 1 lần cuối bài). Đẩy ID vào <code>data.bookingIds</code> trong VU #1 sẽ <strong>không</strong> truyền được sang <code>teardown(data)</code> vì mỗi VU chạy trong máy ảo JS riêng với bản sao JSON độc lập, còn <code>teardown()</code> nhận đúng giá trị gốc của <code>setup()</code>. Cách làm đúng là gắn tiền tố đợt chạy do <code>setup()</code> cấp rồi xoá theo tiền tố trong <code>teardown()</code>.<br>
<em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Nếu <code>setup()</code> ném lỗi thì <code>teardown()</code> có chạy không?&quot; &rarr; Không ạ, k6 dừng ngay và bỏ qua cả <code>default()</code> lẫn <code>teardown()</code>.<br>
<em>Lỗi trả lời hay gặp:</em> Tưởng k6 dùng chung một vùng nhớ heap toàn cục giữa mọi VU như một tiến trình Node.js đơn lẻ.</li>

<li><strong>[Mid · 2–3 năm] &quot;Bạn đọc bảng tóm tắt k6 của đồng nghiệp thấy <code>http_req_duration</code> có <code>p(95) = 18 ms</code>, <code>iteration_duration</code> có <code>p(95) = 2.05 s</code>, và không thấy dòng <code>p(99)</code> đâu cả. Giải thích các số đó và vì sao nên dùng <code>sleep()</code> có jitter thay vì cố định?&quot;</strong><br>
<em>Câu trả lời mẫu:</em> API thật ra chỉ mất 18 ms ở p95; con số <code>2,05 s</code> của <code>iteration_duration</code> là hoàn toàn bình thường vì nó cộng cả thời gian <code>sleep()</code> (~2 giây) của vòng lặp. Không thấy <code>p(99)</code> vì mặc định <code>summaryTrendStats</code> của k6 chỉ in tới <code>p(95)</code> — phải khai báo rõ <code>summaryTrendStats</code> hoặc cờ <code>--summary-trend-stats</code> mới hiện <code>p(99)</code>. Nên cộng độ lệch ngẫu nhiên (jitter, ví dụ <code>sleep(1.5 + Math.random())</code>) vì <code>sleep(2)</code> cố định làm các VU thức dậy cùng nhịp thành từng cơn sóng đồng bộ, gây tranh chấp pool CSDL và dựng cột độ trễ đuôi giả.<br>
<em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Nếu lỡ viết <code>sleep(2000)</code> thì sao?&quot; &rarr; Vì <code>sleep()</code> của k6 tính theo <strong>giây</strong> chứ không phải mili-giây, mỗi VU sẽ ngủ suốt 2.000 giây (~33 phút) thay vì 2 giây.<br>
<em>Lỗi trả lời hay gặp:</em> Hoảng lên nhìn <code>iteration_duration = 2,05 s</code> rồi báo với cả đội rằng API chậm 2 giây mỗi request.</li>

<li><strong>[Senior / SRE · 3+ năm] &quot;Một bạn dev chạy <code>vus: 50, duration: &#39;5m&#39;</code> kèm <code>sleep(1)</code> cố định, thấy <code>http_req_failed: 0.00%</code> và <code>http_req_duration p(95) = 45 ms</code> nên kết luận API chịu tốt 50 RPS production. Bạn sẽ phản biện những điểm khuất nào đầu tiên?&quot;</strong><br>
<em>Câu trả lời mẫu:</em> Thứ nhất, <code>http_req_failed: 0.00%</code> không chứng minh nghiệp vụ đúng — thiếu <code>check()</code> rào chắn trên thân JSON sẽ bỏ lọt lỗi nghiệp vụ trả HTTP 200. Thứ hai, <code>vus</code> + <code>duration</code> + <code>sleep(1)</code> là <strong>mô hình Đóng</strong>: nếu server chậm đi dưới tải thật, VU ngừng gửi trong lúc chờ phản hồi nên RPS tự tụt — hệ quả cùng gốc với coordinated omission khiến độ trễ đuôi bị đo thiếu; muốn xác nhận chịu được 50 RPS phải chạy mô hình Mở (<code>constant-arrival-rate</code>). Thứ ba, <code>p(95)</code> tổng thể chưa lộ <code>p(99)</code> (bị ẩn mặc định), có thể bị méo nếu có lỗi trả nhanh (cần soi <code>expected_response:true</code>), còn <code>sleep(1)</code> cố định thiếu jitter dễ tạo sóng đồng bộ.<br>
<em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Vì sao dù <code>http_req_failed</code> chỉ là 3% vẫn phải soi riêng <code>http_req_duration{expected_response:true}</code>?&quot; &rarr; Vì các phản hồi lỗi <code>500</code>/<code>401</code> trả về cực nhanh trong 1 ms có thể kéo thống kê độ trễ tổng thể xuống thấp giả tạo, che khuất độ trễ thật của các yêu cầu thành công.<br>
<em>Lỗi trả lời hay gặp:</em> Chỉ nhận xét &quot;5 phút ngắn quá, chạy 1 tiếng đi&quot; mà bỏ sót các lỗ hổng về mô hình Đóng, lỗi 200 ngầm và <code>p(99)</code>.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li><strong>Tự đo vòng đời &amp; tính cô lập VU (Demo 1):</strong> Chạy <code>node chay/perf-3-2-script-dau/01-vong-doi-vu-isolation.mjs</code>. Xác nhận <code>leaked_sessions</code> giảm về <code>0</code> ở Lượt B và kiểm chứng việc <code>VU#1</code> sửa <code>data.originTag</code> không hề ảnh hưởng tới <code>VU#2</code>–<code>VU#4</code> hay <code>teardown(data)</code>. Tiếp theo, hạ tạm <code>THINK_TIME_MS</code> từ <code>150</code> xuống <code>50</code>, chạy lại và ghi xem Lượt A xả thêm bao nhiêu phiên rác chỉ trong 1,2 giây (nhớ trả lại <code>150</code> sau khi thử).</li>
<li><strong>Phá và sửa <code>check()</code> + threshold (Demo 2):</strong> Chạy <code>node chay/perf-3-2-script-dau/02-check-khong-lam-fail.mjs</code>. Đọc kỹ vì sao Case 2 báo tỉ lệ <code>checks</code> cao hơn Case 1 một cách đánh lừa dù văng tới <code>10</code> lỗi <code>SyntaxError</code>. Thử hạ tạm <code>CHECK_THRESHOLD_RATE</code> từ <code>0.95</code> xuống <code>0.85</code>, chạy lại để thấy Case 3 đổi từ <code>exit_code=99</code> về <code>exit_code=0</code> (nhớ trả lại <code>0.95</code> sau khi thử).</li>
<li><strong>Cảm nhận bước nhảy của think time và giải mã bảng tóm tắt (Demo 3):</strong> Chạy <code>node chay/perf-3-2-script-dau/03-sleep-think-time-va-summary.mjs</code>. Tập dùng công thức Little (<code>VUS / (W + T)</code>) với <code>MEAN_THINK_MS = 250</code> để thấy cách đổi <code>T</code> dự đoán mức đổi RPS, và so sánh Chế độ 3 (chỉ jitter) với Chế độ 4 (jitter + lệch nhịp khởi động). Sau đó đổi tạm <code>MAX_CONCURRENT_DB</code> từ <code>4</code> xuống <code>2</code>, chạy lại 3 lần để cảm nhận dao động giữa các lần đo và quan sát hàng đợi thay đổi ra sao qua cả 4 chế độ (trả lại <code>4</code> sau khi thử).</li>
<li><strong>Ghi thiết kế kịch bản k6 đầu tiên vào <code>perf-log.md</code> của LabFlow:</strong> Thêm mục Bài 3.2 vào tệp <code>perf-log.md</code> của dự án LabFlow (khởi tạo ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lab 0.4</a> và cập nhật ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-1-gioi-thieu">Bài 3.1</a>), ghi đủ số đo trước/sau của Demo 1–3 và phác thảo khung <code>setup()</code>, <code>check()</code> có rào chắn, <code>sleep()</code> có jitter và <code>teardown()</code> cho tuyến <code>GET /api/rooms</code> của LabFlow. (Nếu bạn đã cài <code>k6</code> trên máy ở Bài 3.1, chạy thử ngay <code>k6 run --vus 1 --iterations 1</code> vào API LabFlow cục bộ!)</li>
</ol>
<p><strong>Đạt khi:</strong> Cả ba kịch bản trong <code>chay/perf-3-2-script-dau/</code> chạy xong không có lỗi bất thường, bạn tự giải thích được bằng lời mình vì sao <code>checks=85%</code> ở Demo 2 Case 1 vẫn trả <code>exit_code=0</code>, vì sao <code>iteration_duration</code> cao hơn <code>http_req_duration</code> khoảng 247 ms ở Demo 3 Phần B, và đã lưu đủ bảng số đo trước/sau Demo 1–3 vào <code>perf-log.md</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Test Lifecycle (Vòng đời kịch bản 4 giai đoạn)</span><span class="v">Trình tự cố định trong k6: <code>init</code> (mỗi VU) &rarr; <code>setup()</code> (1 lần) &rarr; <code>default(data)</code> (vòng lặp VU) &rarr; <code>teardown(data)</code> (1 lần).</span></div>
<div class="kv"><span class="k">VU Data Isolation (Tính cô lập dữ liệu giữa các VU)</span><span class="v">Mỗi VU chạy trên máy ảo JS riêng với bản sao JSON độc lập của <code>data</code>; sửa đổi trong một VU không truyền sang VU khác hay <code>teardown()</code>.</span></div>
<div class="kv"><span class="k"><code>check()</code> (Hàm kiểm tra không chặn)</span><span class="v">Hàm ghi nhận tỉ lệ đạt/trượt của phản hồi và trả về boolean mà không ném ngoại lệ hay làm k6 thoát mã lỗi.</span></div>
<div class="kv"><span class="k"><code>sleep(seconds)</code> &amp; Think Time (Thời gian nghĩ)</span><span class="v">Tạm dừng VU theo đơn vị <strong>giây</strong> (không phải mili-giây) để mô phỏng nhịp đọc của người dùng thật và tránh vòng lặp tự DDoS.</span></div>
<div class="kv"><span class="k">Jitter (Độ lệch ngẫu nhiên)</span><span class="v">Làm ngẫu nhiên thời gian nghĩ quanh mức trung bình (ví dụ <code>0.15 + Math.random() * 0.2</code>) để các VU không đồng loạt đánh sóng vào server.</span></div>
<div class="kv"><span class="k"><code>http_req_duration</code> vs. <code>iteration_duration</code></span><span class="v"><code>http_req_duration</code> chỉ đo thời gian yêu cầu HTTP, còn <code>iteration_duration</code> đo trọn một vòng <code>default()</code> đã cộng cả <code>sleep()</code>.</span></div>
<div class="kv"><span class="k"><code>summaryTrendStats</code> (Cấu hình phân vị bảng tóm tắt)</span><span class="v">Tuỳ chọn trong <code>options</code> (hoặc cờ dòng lệnh) quyết định những phân vị nào được in ra cuối bài — cần bật rõ để thấy <code>p(99)</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><strong>Vòng đời 4 giai đoạn có luật chặt:</strong> <code>init</code> chạy cho từng VU cộng thêm một lần phụ để đọc <code>options</code> (chỉ ở đây gọi được <code>open()</code>, cấm HTTP &amp; tác dụng phụ); <code>setup()</code> chạy 1 lần trả <code>data</code> dạng JSON; <code>default(data)</code> lặp trên các VU cô lập; <code>teardown(data)</code> chạy 1 lần cuối cùng với <code>data</code> gốc của <code>setup()</code> (Demo 1: <code>sessions_created 32 &rarr; 1</code>, <code>leaked_sessions 32 &rarr; 0</code>).</li>
<li><strong><code>check()</code> chỉ ĐO — KHÔNG làm test rớt:</strong> Dù <code>checks</code> tụt về 0%, <code>k6 run</code> vẫn thoát mã <code>0</code> nếu bạn không đặt <code>thresholds</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Bài 3.3</a>). Luôn rào chắn <code>res.json()</code> trước trang HTML <code>5xx</code> và kiểm <code>const ok = check(...)</code> để bỏ qua bước sau khi bước trước hỏng (Demo 2: <code>0</code> ngoại lệ chưa bắt, <code>0</code> lệnh đặt phòng 400 rác).</li>
<li><strong><code>sleep()</code> tính bằng GIÂY, không phải mili-giây:</strong> Gõ <code>sleep(1000)</code> làm VU ngủ hơn 16 phút; quên <code>sleep()</code> biến 20 VU thành cơn lũ bắn liên thanh (Demo 3: <code>890,6 RPS</code>, <code>p95 = 24,35 ms</code>).</li>
<li><strong>Kết hợp <code>sleep()</code> có jitter với khởi động lệch nhịp (ramp-up):</strong> <code>sleep()</code> cố định cùng xuất phát ở <code>t = 0</code> cho <code>max_50ms_burst = 20</code>, <code>p95 = 16,69 ms</code>, <code>p99 = 26,50 ms</code>; chỉ riêng jitter trong lần chạy ngắn 2 giây vẫn dính con sóng khởi động đầu tiên (<code>p95 = 15,57 ms</code>, <code>p99 = 25,50 ms</code>), còn kết hợp thêm khởi động lệch nhịp kéo <code>max_50ms_burst</code> xuống <code>9</code>, <code>p95</code> xuống <code>7,16 ms</code> và <code>p99</code> xuống <code>7,69 ms</code> (trung vị 5 lần chạy; nên tự chạy 3–5 lần vì độ trễ đuôi dao động).</li>
<li><strong>Đọc bảng tóm tắt cuối theo 4 tầng:</strong> Kiểm tính hợp lệ trước (<code>checks</code>, <code>http_req_failed</code>), soi <code>http_req_duration</code> (kèm <code>{expected_response:true}</code> và bật <code>p(99)</code> qua <code>--summary-trend-stats</code>), để ý dấu <code>✓</code>/<code>✗</code> của <code>thresholds</code> trên output <code>k6</code> thật, không nhầm <code>iteration_duration</code> (đã gồm <code>sleep()</code>) thành độ trễ API, và dùng <code>--summary-export</code> / <code>handleSummary</code> để xuất JSON cho CI.</li>
<li><strong>Biết giới hạn mô hình Đóng:</strong> <code>vus</code> + <code>duration</code> + <code>sleep()</code> rất lý tưởng cho kịch bản đầu tiên và chạy smoke; tiếp theo, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Bài 3.3</a> biến check và độ trễ thành cổng đạt/rớt CI bằng <code>thresholds</code>, và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Bài 4.1</a> nâng cấp lên executor mô hình Mở.</li>
</ul>

<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6</span><span class="lc-sub">Nguồn gốc tra cứu vòng đời kịch bản (init/setup/default/teardown), http.get(), check(), sleep(), cờ dòng lệnh và mọi chỉ số trong bảng tóm tắt cuối.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 — Mô hình tải Mở và Đóng (Open vs Closed)</span><span class="lc-sub">Giải thích vì sao vus + duration + sleep() hoạt động theo mô hình Đóng và khi nào cần chuyển sang arrival-rate ở Chương 4.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Tài liệu chuẩn HTTP</span><span class="lc-sub">Tra cứu nhóm mã trạng thái (2xx, 4xx, 5xx), header và ngữ nghĩa phản hồi khi viết kiểm tra trong kịch bản k6.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Sách Google SRE — Giám sát hệ thống phân tán</span><span class="lc-sub">Giải thích vì sao phải tách độ trễ của yêu cầu thành công khỏi yêu cầu lỗi và luôn theo dõi phân vị đuôi (p95/p99).</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Blog Cloudflare — Báo cáo sự cố ngày 18/11/2025</span><span class="lc-sub">Báo cáo sự cố thật cho thấy lớp proxy biên có thể đột ngột trả lỗi 5xx — củng cố bài học luôn rào chắn khi gọi res.json() trong check().</span></span>
</a>
</div>
`,
    },
    {
      title: "3.3 — Thresholds: turning numbers into a pass/fail|||3.3 — Threshold: biến con số thành đạt/không đạt",
      slug: "perf-3-3-threshold",
      type: "LESSON",
      isFreePreview: true,
      description: "Cấu hình ngưỡng đạt/không đạt (thresholds) trong Grafana k6: http_req_duration p(95)<300, http_req_failed rate<0.01, expected_response:true, cầu dao dừng sớm abortOnFail/delayAbortEval và mã thoát khác 0 (99, 107, 108) để CI chặn thoái lui tự động.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.3 · k6 fundamentals</span>
<h2>Thresholds in Grafana k6: turning raw numbers into an automatic pass/fail gate for CI</h2>
<p class="lead">At the end of <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-2-script-dau">Lesson 3.2</a>, you proved live that k6&#39;s <code>check()</code> records failures without ever failing the test — even when 20% of responses broke, the process still exited with code <code>0</code> and CI showed a cheerful green checkmark. Today you close that gap permanently with <strong>thresholds</strong>. By the end of this lesson, you will translate LabFlow&#39;s SLO criteria (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Lesson 2.4</a>) into enforceable k6 rules (<code>http_req_duration p(95)&lt;300</code>, <code>http_req_failed rate&lt;0.01</code>, <code>checks rate&gt;0.99</code>), catch the fast-error latency illusion with <code>{expected_response:true}</code>, protect staging with <code>abortOnFail</code> + <code>delayAbortEval</code> without triggering cold-start false aborts, and verify real OS exit codes (<code>0</code>, <code>99</code>, <code>107</code>, <code>108</code>) through shell pipelines so CI never silently swallows a performance regression.</p>

<h3>1. Why thresholds exist: turning charts into a pass/fail verdict</h3>
<p>Picture a <strong>pho shop running a lunch-hour dress rehearsal before opening day</strong>. In Lesson 3.2, your quality-control inspector stood at the kitchen pass holding a clipboard (<code>check()</code>), writing down how long every bowl took and marking lukewarm bowls. At the end of the rehearsal, the inspector hands the shop owner a sheet saying &quot;p95 wait was 341 ms, 4% of orders failed.&quot; Without a written rule agreed in advance, people start arguing: &quot;341 ms feels okay-ish, maybe let&#39;s ship it?&quot; A <strong>threshold</strong> is the <em>automated red stamp</em> bolted onto the kitchen exit door: if p95 exceeds 300 ms OR failed orders reach 1%, the door locks automatically (non-zero exit code) and the shop is blocked from opening until the bottleneck is fixed.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3 — SLOs, error budgets, and burn rate</a>: that lesson explained how teams define Service Level Objectives (SLOs) and error budgets for production reliability. <em>Quick refresher:</em> an SLO states the numerical target your users expect (for example, 95% of requests under 300 ms and fewer than 1% failures).</p></div>
<p>In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Lesson 2.4</a>, you learned to write those pass/fail criteria down <em>before</em> starting a test. Here in Lesson 3.3, you encode those exact criteria directly into Grafana k6&#39;s <code>options.thresholds</code> block so k6 acts as an automated, objective judge.</p>

<p>In Grafana k6, a threshold is a boolean expression attached to a metric inside <code>export const options = { thresholds: { ... } }</code>. Every expression follows one strict grammar:</p>
<p><code>&lt;aggregation_method&gt; &lt;operator&gt; &lt;value&gt;</code> — where valid operators are <code>&lt;</code>, <code>&lt;=</code>, <code>&gt;</code>, <code>&gt;=</code>, <code>==</code>, and <code>!=</code>.</p>

<p>Because each k6 metric has a specific data type (we will inspect all four types and build custom ones in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-4-metric-tag">Lesson 3.4</a>), only the aggregation methods matching that metric&#39;s type are valid in a threshold:</p>

<table>
<thead>
<tr><th>k6 metric type</th><th>Built-in example</th><th>Valid aggregation methods</th><th>Real LabFlow threshold example</th></tr>
</thead>
<tbody>
<tr><td><strong>Trend</strong> (time/duration series)</td><td><code>http_req_duration</code>, <code>http_req_waiting</code></td><td><code>avg</code>, <code>min</code>, <code>med</code>, <code>max</code>, <code>p(N)</code> (any <code>0 &lt;= N &lt;= 100</code>, e.g., <code>p(95)</code>, <code>p(99)</code>, <code>p(99.9)</code>)</td><td><code>&#39;p(95)&lt;300&#39;</code>, <code>&#39;p(99)&lt;500&#39;</code> (units in milliseconds)</td></tr>
<tr><td><strong>Rate</strong> (ratio <code>0.0</code> to <code>1.0</code>)</td><td><code>http_req_failed</code>, <code>checks</code></td><td><code>rate</code></td><td><code>&#39;rate&lt;0.01&#39;</code> (under 1% failed), <code>&#39;rate&gt;0.99&#39;</code> (over 99% checks passed)</td></tr>
<tr><td><strong>Counter</strong> (running total)</td><td><code>http_reqs</code>, <code>iterations</code></td><td><code>count</code>, <code>rate</code> (per second)</td><td><code>&#39;rate&gt;=50&#39;</code> (at least 50 req/s achieved), <code>&#39;count&gt;=300&#39;</code> (minimum sample size)</td></tr>
<tr><td><strong>Gauge</strong> (point-in-time value)</td><td><code>vus</code>, <code>vus_max</code></td><td><code>value</code></td><td><code>&#39;value&gt;=10&#39;</code> (sanity check on active VUs)</td></tr>
</tbody>
</table>

<p>Follow how k6 turns raw HTTP samples into a CI pass/fail decision from start to finish:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · Collect</span><span class="lz-t">VUs emit metric samples</span><span class="lz-d">Every <code>http.get()</code>/<code>post()</code> records duration, failed flag (<code>0</code>/<code>1</code>), and <code>check()</code> pass/fail samples.</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · Mid-run check</span><span class="lz-t">Optional <code>abortOnFail</code></span><span class="lz-d">If enabled (and past <code>delayAbortEval</code>), k6 checks rules periodically and stops the run early if breached.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · Final verdict</span><span class="lz-t">Evaluate all thresholds</span><span class="lz-d">At test end, k6 computes final <code>p(95)</code>, <code>rate</code>, etc., printing <code>✓</code> (pass) or <code>✗</code> (fail) next to every rule.</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · Exit code</span><span class="lz-t">Return <code>0</code> or <code>99</code> to OS</span><span class="lz-d">Every rule passed &rArr; exit <code>0</code> (CI green). Even ONE rule crossed &rArr; exit <code>99</code> (CI red, PR/deploy blocked).</span></div>
</div>

<p>Here is a complete, production-ready LabFlow k6 script combining sample-count, latency, error-rate, and business-check thresholds (note: because this authoring machine does not have the <code>k6</code> binary installed, this script is printed as an exact Grafana k6 reference without a <code>.out</code> block; equivalent threshold evaluation on scripted profiles, abort logic, and real bash exit-code handling are executed live in Demos 1–3 below):</p>

<pre><code class="language-javascript"><span class="tok-comment">// k6/labflow-thresholds.js (illustration — NOT executed here because k6 is not installed;</span>
<span class="tok-comment">// equivalent threshold evaluation &amp; bash exit-code handling run live in Demos 1–3 below)</span>
import http from &#39;k6/http&#39;;
import { check, sleep } from &#39;k6&#39;;

const BASE_URL = __ENV.BASE_URL || &#39;http://127.0.0.1:3000&#39;;

export const options = {
  vus: 20,
  duration: &#39;2m&#39;,
  summaryTrendStats: [&#39;avg&#39;, &#39;min&#39;, &#39;med&#39;, &#39;max&#39;, &#39;p(90)&#39;, &#39;p(95)&#39;, &#39;p(99)&#39;],
  thresholds: {
    <span class="tok-comment">// 1. Minimum sample count on the SAME filter so an empty sub-metric cannot false-pass</span>
    &#39;http_reqs{expected_response:true}&#39;: [&#39;count&gt;=300&#39;],

    <span class="tok-comment">// 2. Latency SLO on VALID responses (immune to 1ms 503 fast-error distortion!)</span>
    &#39;http_req_duration{expected_response:true}&#39;: [&#39;p(95)&lt;300&#39;, &#39;p(99)&lt;500&#39;],

    <span class="tok-comment">// 3. Overall latency + fail-fast safety valve after 30s warm-up</span>
    http_req_duration: [
      &#39;p(95)&lt;300&#39;,
      { threshold: &#39;p(95)&lt;1500&#39;, abortOnFail: true, delayAbortEval: &#39;30s&#39; },
    ],

    <span class="tok-comment">// 4. Transport &amp; HTTP 4xx/5xx error rate (&lt; 1%), abort early if catastrophic (&gt;= 5%)</span>
    http_req_failed: [
      &#39;rate&lt;0.01&#39;,
      { threshold: &#39;rate&lt;0.05&#39;, abortOnFail: true, delayAbortEval: &#39;15s&#39; },
    ],

    <span class="tok-comment">// 5. Business-logic checks (catches silent HTTP 200 {ok:false} responses!)</span>
    checks: [&#39;rate&gt;0.99&#39;],
  },
};

export default function () {
  const res = http.get(BASE_URL + &#39;/api/rooms&#39;);

  const okStatus = check(res, {
    &#39;status is 200&#39;: (r) =&gt; r.status === 200,
  });

  if (okStatus) {
    try {
      const parsed = res.json();
      check(parsed, {
        &#39;rooms list non-empty&#39;: (p) =&gt; Boolean(p &amp;&amp; p.ok === true &amp;&amp; Array.isArray(p.rooms) &amp;&amp; p.rooms.length &gt; 0),
      });
    } catch (e) {
      check(null, { &#39;no script error&#39;: () =&gt; false });
    }
  }

  sleep(0.8 + Math.random() * 0.4);
}</code></pre>

<p>Notice one clean feature right away: a single metric can carry an <strong>array of multiple thresholds</strong>! In <code>http_req_failed</code> above, we put a strict SLO rule (<code>&#39;rate&lt;0.01&#39;</code> without <code>abortOnFail</code>, so a breach does not cut the run short and still exits <code>99</code> at the end) alongside a separate emergency circuit-breaker rule (<code>&#39;rate&lt;0.05&#39;</code> with <code>abortOnFail: true</code>). That way a borderline 1.5% error rate still runs to completion so you collect enough diagnostic logs and profiles, while a 40% database crash stops immediately to protect staging.</p>

<h3>2. Latency thresholds: http_req_duration p(95)&lt;300 and the fast-error trap</h3>
<p>Every latency threshold on <code>http_req_duration</code> uses <strong>milliseconds</strong> — so <code>&#39;p(95)&lt;300&#39;</code> means &quot;95% of requests must finish in strictly under 300 ms.&quot; Never write <code>&#39;avg&lt;300&#39;</code> as your sole latency gate: as you proved in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Lesson 1.1</a>, an average of 120 ms can easily hide 5% of LabFlow students waiting 2 full seconds. Pair <code>p(95)</code> with <code>p(99)</code> (for example, <code>[&#39;p(95)&lt;300&#39;, &#39;p(99)&lt;500&#39;]</code>) so extreme tail spikes cannot slip past the 95th percentile.</p>

<p>Now comes a subtle trap that fools even experienced backend engineers: <strong>why <code>http_req_duration</code> alone can report a FALSE PASS when your server is failing!</strong> Suppose out of 100 requests, nginx/Express rejects 30 with an instant <code>503 Service Unavailable</code> in <strong>1 millisecond</strong>, while 70 reach the backend and return HTTP <code>200</code>. Among those 70 valid requests, 65 finish normally in <code>~85–139 ms</code>, and <strong>only 5 are slow (<code>~345 ms</code>)</strong>. Look at the short math on those exact 5 slow requests:</p>
<ul>
<li><strong>Inside the 70 valid requests (<code>{expected_response:true}</code>):</strong> <code>5 / 70 = 7.1%</code> (strictly above 5%) are slow &rarr; the 95th percentile lands inside those 5 slow requests at <strong><code>~346 ms</code> (FAIL <code>&lt; 300 ms</code>)</strong>.</li>
<li><strong>Across all 100 requests mixed together:</strong> padding the bottom of the sorted array with 30 ultra-fast <code>1 ms</code> failures shrinks those same 5 slow requests down to just <code>5 / 100 = 5.0%</code> &rarr; the 95th percentile drops below the slow tail to the upper edge of the normal requests at <strong><code>~152 ms</code> (FALSE PASS <code>&lt; 300 ms</code>!)</strong>.</li>
</ul>
<p>That is why k6 automatically tags every HTTP sample with <code>expected_response:true</code> (or <code>false</code>) and lets you threshold the built-in sub-metric <code>&#39;http_req_duration{expected_response:true}&#39;: [&#39;p(95)&lt;300&#39;]</code>. (In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-4-metric-tag">Lesson 3.4</a>, you will extend this exact curly-brace syntax with your own custom tags to set separate latency budgets per endpoint like <code>{endpoint:booking}</code> vs. <code>{endpoint:rooms}</code>.)</p>

<h4>Demo 1: Flipping threshold verdicts (FAIL &rarr; PASS) under identical rules — and proving the fast-error p(95) illusion</h4>
<p>Let us demonstrate both effects live in <code>chay/perf-3-3-threshold/01-threshold-pass-fail-before-after.mjs</code> against a <strong>simulated</strong> local <code>node:http</code> server on <code>127.0.0.1:19724</code> (5 concurrent workers, 100 requests per run). Be clear about what is simulated here: there is no real database, index, or connection pool — the mock server switches <code>serverMode</code> to inject scripted <code>setTimeout</code> latencies and HTTP <code>503</code> errors so we can watch the <strong>exact same 5 threshold rules</strong> flip their verdict automatically without moving the goalposts:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-3-3-threshold/01-threshold-pass-fail-before-after.mjs (core excerpt — threshold evaluation)</span>
export const P95_THRESHOLD_MS = 300;
export const P99_THRESHOLD_MS = 500;
export const FAIL_RATE_THRESHOLD = 0.01;
export const CHECKS_RATE_THRESHOLD = 0.99;

const checksList = [
  { name: &#96;http_req_duration p(95)&lt;&#36;{P95_THRESHOLD_MS}&#96;, pass: p95All &lt; P95_THRESHOLD_MS, actual: &#96;&#36;{p95All.toFixed(1)}ms&#96; },
  { name: &#96;http_req_duration{expected_response:true} p(95)&lt;&#36;{P95_THRESHOLD_MS}&#96;, pass: p95Ok &lt; P95_THRESHOLD_MS, actual: &#96;&#36;{p95Ok.toFixed(1)}ms&#96; },
  { name: &#96;http_req_duration p(99)&lt;&#36;{P99_THRESHOLD_MS}&#96;, pass: p99All &lt; P99_THRESHOLD_MS, actual: &#96;&#36;{p99All.toFixed(1)}ms&#96; },
  { name: &#96;http_req_failed rate&lt;&#36;{FAIL_RATE_THRESHOLD}&#96;, pass: failRate &lt; FAIL_RATE_THRESHOLD, actual: &#96;&#36;{(failRate * 100).toFixed(2)}%&#96; },
  { name: &#96;checks rate&gt;&#36;{CHECKS_RATE_THRESHOLD}&#96;, pass: checkRate &gt; CHECKS_RATE_THRESHOLD, actual: &#96;&#36;{(checkRate * 100).toFixed(2)}%&#96; },
];
const exitCode = checksList.every((c) =&gt; c.pass) ? 0 : 99;</code></pre>

<p>Run Demo 1 on your machine (Node 22+, zero npm packages):</p>
<pre><code class="language-bash">node chay/perf-3-3-threshold/01-threshold-pass-fail-before-after.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, single run — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Single run (numbers on your machine will differ)
Target: http://127.0.0.1:19724/api/rooms | Closed model: 5 workers x 100 reqs

=== RUN 1: SCRIPTED DEGRADED PROFILE (injected slow tail + 4% HTTP 503) ===
  [FAIL] http_req_duration p(95)&lt;300                              | actual=341.6ms
  [FAIL] http_req_duration{expected_response:true} p(95)&lt;300      | actual=341.7ms
  [PASS] http_req_duration p(99)&lt;500                              | actual=343.0ms
  [FAIL] http_req_failed rate&lt;0.01                                | actual=4.00% (4/100)
  [FAIL] checks rate&gt;0.99                                         | actual=96.00% (96/100)
  =&gt; VERDICT: THRESHOLD CROSSED | k6_equiv_exit_code=99

=== RUN 2: FAST-ERROR TRAP (30% 1ms HTTP 503 + 5/70 slow valid reqs) ===
  [PASS] http_req_duration p(95)&lt;300                              | actual=151.8ms
  [FAIL] http_req_duration{expected_response:true} p(95)&lt;300      | actual=345.8ms
  [PASS] http_req_duration p(99)&lt;500                              | actual=345.8ms
  [FAIL] http_req_failed rate&lt;0.01                                | actual=30.00% (30/100)
  [FAIL] checks rate&gt;0.99                                         | actual=70.00% (70/100)
  =&gt; VERDICT: THRESHOLD CROSSED | k6_equiv_exit_code=99

=== RUN 3: SCRIPTED HEALTHY PROFILE (injected fast path + 0% errors, SAME thresholds) ===
  [PASS] http_req_duration p(95)&lt;300                              | actual=18.2ms
  [PASS] http_req_duration{expected_response:true} p(95)&lt;300      | actual=18.2ms
  [PASS] http_req_duration p(99)&lt;500                              | actual=33.6ms
  [PASS] http_req_failed rate&lt;0.01                                | actual=0.00% (0/100)
  [PASS] checks rate&gt;0.99                                         | actual=100.00% (100/100)
  =&gt; VERDICT: ALL THRESHOLDS PASSED | k6_equiv_exit_code=0

=== SUMMARY COMPARISON ===
Run 1 -&gt; Run 3 (same gate): p95(expected) 341.7ms -&gt; 18.2ms | http_req_failed 4.00% -&gt; 0.00% | exit_code 99 -&gt; 0
Fast-error trap: overall p95=151.8ms vs expected_response:true p95=345.8ms (failed=30.00%)</div>

<p>Read Run 2 twice — that single comparison is worth gold in real production debugging:</p>
<ul>
<li><strong>Run 1 &rarr; Run 3 (Same gate, scripted degraded vs. healthy server profiles):</strong> Switching <code>serverMode</code> from the scripted degraded profile (<code>p(95) = 341.7 ms</code>, <code>http_req_failed = 4.00%</code> &rarr; exit code <code>99</code>) to the scripted healthy profile (<code>p(95) = 18.2 ms</code>, <code>http_req_failed = 0.00%</code> &rarr; exit code <code>0</code>) shows how keeping the <em>exact same threshold gate</em> automatically flips the verdict from <code>99 &rarr; 0</code>. Remember: because both delays and <code>503</code>s are injected with <code>setTimeout</code>, the <code>341.7 &rarr; 18.2 ms</code> drop simply illustrates the threshold gate changing its verdict — it is not proof of any real DB index or pool optimization.</li>
<li><strong>Run 2 (The Fast-Error Illusion):</strong> Even though 30% of requests failed with HTTP 503 AND 5 of the 70 valid requests took <code>~345 ms</code> (<code>5/70 = 7.1%</code> &rarr; valid <code>p(95) = 345.8 ms</code>), the naive rule <code>http_req_duration p(95)&lt;300</code> printed <strong><code>[PASS] actual=151.8ms</code></strong>! Why? Because 30 fast 1 ms errors diluted those 5 slow valid requests down to <code>5/100 = 5%</code> of all 100 requests. Meanwhile, <code>http_req_duration{expected_response:true} p(95)&lt;300</code> saw through the illusion immediately and flagged <strong><code>[FAIL] actual=345.8ms</code></strong>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Writing ONLY <code>http_req_duration: [&#39;p(95)&lt;300&#39;]</code> without <code>{expected_response:true}</code> or <code>http_req_failed</code>.</strong> A broken Express deploy returning instant <code>502</code>/<code>503</code>/<code>401</code> errors in 1 ms can make overall <code>http_req_duration p(95)</code> look <em>faster</em> than a healthy server (Demo 1 Run 2: <code>151.8 ms</code> vs. real valid latency <code>345.8 ms</code>!). Always pair latency thresholds on <code>http_req_duration{expected_response:true}</code> with both <code>http_req_failed: [&#39;rate&lt;0.01&#39;]</code> AND <code>checks: [&#39;rate&gt;0.99&#39;]</code>.</p></div>

<h3>3. Error-rate thresholds: http_req_failed rate&lt;0.01, expectedStatuses and checks</h3>
<p>Writing <code>http_req_failed: [&#39;rate&lt;0.01&#39;]</code> looks deceptively simple — &quot;fewer than 1% of requests may fail&quot; — until you hit two real-world questions every developer encounters on week one:</p>
<ol>
<li><strong>First: note the decimal scale!</strong> <code>http_req_failed</code> is a <code>Rate</code> metric ranging from <code>0.0</code> to <code>1.0</code>, <strong>NOT</strong> <code>0</code> to <code>100</code>! Writing <code>&#39;rate&lt;1&#39;</code> means &quot;fewer than 100% failed&quot; — so a catastrophic <strong>99% outage</strong> would still PASS! Always remember: <code>1% = 0.01</code>, <code>0.5% = 0.005</code>, <code>0.1% = 0.001</code>, and <code>99% = 0.99</code>.</li>
<li><strong>Second: what counts as &quot;failed&quot; in <code>http_req_failed</code>?</strong> By default in Grafana k6, any response with HTTP status <code>200</code>–<code>399</code> counts as <strong>expected</strong> (<code>http_req_failed = 0</code>), while any <code>4xx</code>, <code>5xx</code>, timeout, DNS failure, or connection reset counts as <strong>failed</strong> (<code>http_req_failed = 1</code>). That creates two opposite edge cases:
  <ul>
  <li><em>Silent HTTP 200 business bugs:</em> If Express catches an exception and returns HTTP <code>200 {&quot;ok&quot;:false,&quot;error&quot;:&quot;DB_TIMEOUT&quot;}</code>, <code>http_req_failed</code> stays at <code>0.00%</code>! You MUST pair it with <code>checks: [&#39;rate&gt;0.99&#39;]</code> so body checks catch business failures.</li>
  <li><em>Intentional negative tests (expected 401/404/409):</em> Suppose your LabFlow load test intentionally tests booking conflict handling (expecting HTTP <code>409 Conflict</code>) or invalid-token rejection (expecting HTTP <code>401 Unauthorized</code>). By default, k6 marks every expected <code>409</code> or <code>401</code> as <code>http_req_failed = 1</code>, blowing up your <code>rate&lt;0.01</code> threshold!</li>
  </ul>
</li>
</ol>

<p>The clean k6 fix for intentional 4xx tests is <code>http.expectedStatuses(...)</code> — either globally via <code>http.setResponseCallback(...)</code> in the <code>init</code> stage, or scoped to one specific request via <code>responseCallback</code> in request params (prefer per-request so you never accidentally hide real <code>404</code> bugs on other routes!):</p>

<pre><code class="language-javascript"><span class="tok-comment">// k6/labflow-expected-statuses.js (illustration — official k6 expectedStatuses API)</span>
import http from &#39;k6/http&#39;;
import { check } from &#39;k6&#39;;

<span class="tok-comment">// Per-request callback: treat 201 (booked) AND 409 (slot already taken) as expected on POST /api/bookings</span>
const bookingStatuses = http.expectedStatuses(201, 409);

export const options = {
  thresholds: {
    http_req_failed: [&#39;rate&lt;0.01&#39;],
    &#39;http_req_duration{expected_response:true}&#39;: [&#39;p(95)&lt;300&#39;],
    checks: [&#39;rate&gt;0.99&#39;],
  },
};

export default function () {
  <span class="tok-comment">// Normal route: keeps default 200–399 expectation (a 404 here WILL trigger http_req_failed!)</span>
  const listRes = http.get(&#39;http://127.0.0.1:3000/api/rooms&#39;);
  check(listRes, { &#39;rooms 200&#39;: (r) =&gt; r.status === 200 });

  <span class="tok-comment">// Contended booking route: 201 or 409 are both valid business outcomes; 500/502 still fail!</span>
  const bookRes = http.post(
    &#39;http://127.0.0.1:3000/api/bookings&#39;,
    JSON.stringify({ roomId: &#39;A101&#39;, slot: &#39;09:00&#39; }),
    {
      headers: { &#39;Content-Type&#39;: &#39;application/json&#39; },
      responseCallback: bookingStatuses,
    },
  );
  check(bookRes, { &#39;booking 201 or 409&#39;: (r) =&gt; r.status === 201 || r.status === 409 });
}</code></pre>

<p>Think of layering your thresholds like a <strong>4-layer quality shield</strong> protecting LabFlow before every deploy:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 · Sample validity</span><span class="lz-v"><code>&#39;http_reqs{expected_response:true}&#39;: [&#39;count&gt;=300&#39;]</code> (plus a matching <code>count</code> threshold on <code>http_reqs</code> with the exact same tag for every other tagged sub-metric) — Ensure each filtered metric actually collected enough samples so an empty sub-metric or 10-request blip never produces fake statistical confidence (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Lesson 2.4</a> Rule of 3).</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Transport errors</span><span class="lz-v"><code>http_req_failed: [&#39;rate&lt;0.01&#39;]</code> — Catch 5xx crashes, 4xx missing routes, timeouts, and resets (with per-request <code>expectedStatuses</code> only where 4xx is genuinely expected).</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · Business checks</span><span class="lz-v"><code>checks: [&#39;rate&gt;0.99&#39;]</code> — Catch silent HTTP 200 errors, empty lists, or malformed JSON bodies that <code>http_req_failed</code> misses.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 · Tail latency</span><span class="lz-v"><code>&#39;http_req_duration{expected_response:true}&#39;: [&#39;p(95)&lt;300&#39;, &#39;p(99)&lt;500&#39;]</code> — Enforce user-visible tail latency on valid responses only, immune to fast-error distortion.</span></div>
</div>

<h3>4. Fail-fast circuit breaker: abortOnFail and delayAbortEval</h3>
<p>Imagine you schedule a <strong>30-minute soak test</strong> against LabFlow staging, and 10 seconds in, PostgreSQL runs out of connections so 40% of requests start returning HTTP <code>503</code>. By default, a breached threshold does <strong>not</strong> stop the test — even though k6 still evaluates thresholds periodically while a local test is running (roughly every 2 seconds), it lets the run continue all the way to the end before exiting with code <code>99</code>. That means k6 will happily keep hammering your broken staging server for the remaining 29 minutes and 50 seconds, wasting CI runner minutes, filling disk logs, and blocking your teammates from using staging!</p>

<p>Think of <strong><code>abortOnFail: true</code></strong> like a <strong>kitchen smoke detector wired to the gas shut-off valve</strong>. Instead of letting the 30-minute rehearsal keep running while the kitchen is already on fire, the moment a catastrophic threshold is crossed during k6&#39;s periodic check, k6 shuts off the VUs immediately, runs <code>teardown()</code> cleanup, and exits with code <strong><code>99</code></strong>.</p>

<p><strong>Wait — what about the very first 10 seconds when the stove is just warming up?</strong> Right after a fresh staging deploy, Redis is cold, Prisma is opening its first PostgreSQL connections, and V8/JVM JIT compilers are still warming up. The first 5–10 requests routinely take 250–400 ms before settling down to 10 ms. If you turn on <code>abortOnFail: true</code> <em>without</em> a grace period, those first cold requests will trip the smoke detector in second 1 and kill a completely healthy build! That is why k6 pairs <code>abortOnFail</code> with <strong><code>delayAbortEval</code></strong> (e.g., <code>&#39;30s&#39;</code> or <code>&#39;1m&#39;</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// k6/labflow-abort-on-fail.js (illustration — long-form object syntax for thresholds)</span>
export const options = {
  thresholds: {
    http_req_failed: [
      &#39;rate&lt;0.01&#39;, <span class="tok-comment">// Strict SLO (does not stop run early; fails with exit 99 at end)</span>
      {
        threshold: &#39;rate&lt;0.05&#39;, <span class="tok-comment">// Catastrophic circuit breaker (5%+ errors)</span>
        abortOnFail: true,
        delayAbortEval: &#39;15s&#39;,  <span class="tok-comment">// Ignore early abort checks for the first 15 seconds</span>
      },
    ],
    &#39;http_req_duration{expected_response:true}&#39;: [
      &#39;p(95)&lt;300&#39;,
      {
        threshold: &#39;p(95)&lt;1000&#39;, <span class="tok-comment">// Emergency latency ceiling (1s+)</span>
        abortOnFail: true,
        delayAbortEval: &#39;30s&#39;,   <span class="tok-comment">// Let cold caches &amp; DB pools warm up first</span>
      },
    ],
  },
};</code></pre>

<p>Notice two subtle engineering facts about <code>abortOnFail</code> and <code>delayAbortEval</code>:</p>
<ul>
<li><strong><code>delayAbortEval</code> only delays <em>when k6 starts checking for early abort</em> — it does NOT delete warm-up samples from the metric!</strong> Your grace period must be long enough that steady-state traffic dilutes any cold-start tail below 5% of total samples (for <code>p(95)</code>) before the first abort check fires.</li>
<li><strong>Use a looser limit for <code>abortOnFail</code> than for your final SLO:</strong> Set your final SLO to <code>p(95)&lt;300</code> / <code>rate&lt;0.01</code>, and set your <code>abortOnFail</code> breaker to something clearly catastrophic like <code>p(95)&lt;1000</code> / <code>rate&lt;0.05</code>. Otherwise a tiny temporary bump at <code>t = 31s</code> aborts a test whose full summary you actually wanted to inspect! Also note that in very high-concurrency runs, putting <code>abortOnFail: true</code> on dozens of thresholds adds extra CPU/RAM overhead because k6 must re-evaluate them continuously — keep <code>abortOnFail</code> focused on 1–2 top-level safety breakers.</li>
</ul>

<h4>Demo 2: Measuring fail-fast savings AND cold-start false aborts live</h4>
<p>In <code>chay/perf-3-3-threshold/02-abort-on-fail-va-delay-eval.mjs</code>, our local simulated LabFlow server on <code>127.0.0.1:19725</code> runs four controlled 3-second tests (6 VUs, periodic abort evaluation every 250 ms) covering both a 40% HTTP 503 outage (Runs A &amp; B) and a realistic cold-start warm-up where only the first 6 requests take ~260 ms before stabilizing at ~8 ms (Runs C1 &amp; C2):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-3-3-threshold/02-abort-on-fail-va-delay-eval.mjs (core excerpt — periodic abort evaluator)</span>
export const SCHEDULED_DURATION_MS = 3000;
export const ABORT_FAIL_RATE = 0.05;
export const ABORT_P95_MS = 200;
export const WARMUP_DELAY_EVAL_MS = 1800;

const evalTimer = setInterval(() =&gt; {
  if (stopped || !abortOnFail) return;
  const elapsed = performance.now() - runStartMs;
  if (elapsed &lt; delayAbortEvalMs) return; <span class="tok-comment">// Respect delayAbortEval grace period</span>
  const ev = evaluateThreshold();
  if (ev.breached) {
    stopped = true;
    abortedEarly = true;
  }
}, EVAL_INTERVAL_MS);</code></pre>

<p>Run Demo 2 on your machine:</p>
<pre><code class="language-bash">node chay/perf-3-3-threshold/02-abort-on-fail-va-delay-eval.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, single run — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Single run (numbers on your machine will differ)
Target: http://127.0.0.1:19725/api/rooms | Closed model: 6 VUs, scheduled=3000ms, eval_tick=250ms

=== RUN A: STAGING OUTAGE (40% 503) — abortOnFail: false ===
  config: abortOnFail=false | delayAbortEval=0ms | scheduled=3000ms
  actual_wall=3002ms | reqs_sent=480 | aborted_early=false | teardown_cleanup=OK
  final_metric: http_req_failed=40.00% (limit &lt;5.0%) -&gt; k6_equiv_exit_code=99

=== RUN B: STAGING OUTAGE (40% 503) — abortOnFail: true, delayAbortEval: 500ms ===
  config: abortOnFail=true | delayAbortEval=500ms | scheduled=3000ms
  actual_wall=503ms | reqs_sent=84 | aborted_early=true | teardown_cleanup=OK
  abort_trigger: http_req_failed=39.74% (limit &lt;5.0%) at t=502ms
  final_metric: http_req_failed=39.29% (limit &lt;5.0%) -&gt; k6_equiv_exit_code=99

=== RUN C1: COLD-START WARMUP — abortOnFail: true, NO delayAbortEval (0ms) [TRAP] ===
  config: abortOnFail=true | delayAbortEval=0ms | scheduled=3000ms
  actual_wall=504ms | reqs_sent=54 | aborted_early=true | teardown_cleanup=OK
  abort_trigger: http_req_duration p(95)=261.9ms (limit &lt;200ms) at t=501ms
  final_metric: http_req_duration p(95)=261.9ms (limit &lt;200ms) -&gt; k6_equiv_exit_code=99

=== RUN C2: COLD-START WARMUP — abortOnFail: true, delayAbortEval: 1800ms [FIXED] ===
  config: abortOnFail=true | delayAbortEval=1800ms | scheduled=3000ms
  actual_wall=3007ms | reqs_sent=546 | aborted_early=false | teardown_cleanup=OK
  final_metric: http_req_duration p(95)=9.9ms (limit &lt;200ms) -&gt; k6_equiv_exit_code=0

=== SUMMARY COMPARISON ===
Outage fail-fast (A -&gt; B): wall 3002ms -&gt; 503ms | reqs hammered 480 -&gt; 84 (82.5% fewer wasted reqs) | both exit 99
Cold-start guard (C1 -&gt; C2): aborted_early true (exit 99) -&gt; aborted_early false (exit 0)</div>

<p>Look at how clearly those four runs tell the whole story:</p>
<ul>
<li><strong>Run A &rarr; Run B (Outage protection):</strong> Turning on <code>abortOnFail: true</code> slashed wall-clock duration from <strong><code>3002 ms &rarr; 503 ms</code></strong> and reduced wasted load hammered into a failing staging server from <strong><code>480 &rarr; 84</code> requests (<code>82.5%</code> fewer wasted requests!)</strong>, while still running <code>teardown_cleanup=OK</code> and returning exit code <code>99</code>. Note that abort timing depends on when the outage starts, your <code>delayAbortEval</code> grace period, and the evaluation interval — not a fixed fraction of total test length: in a 20-minute soak test, if an outage hits from the start and <code>delayAbortEval: &#39;30s&#39;</code> is set, k6 cuts the run shortly after the 30-second mark, saving roughly 19.5 minutes of runner time and staging load.</li>
<li><strong>Run C1 &rarr; Run C2 (Cold-start guard):</strong> Even though the server was completely healthy after its first 6 cold requests (final steady-state <code>p(95) = 9.9 ms</code>!), Run C1 without <code>delayAbortEval</code> evaluated at <code>t = 501 ms</code> (only 54 samples total, so 6/54 = 11.1% &gt; 5% were cold) and triggered a <strong>false-positive abort (<code>exit 99</code>)</strong>. Adding <code>delayAbortEval: 1800ms</code> in Run C2 let steady-state samples accumulate first (546 total, so 6/546 = 1.1% &lt; 5%), and the healthy service passed cleanly with <code>p(95) = 9.9 ms</code> and <code>exit 0</code>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Enabling <code>abortOnFail: true</code> on strict latency thresholds without <code>delayAbortEval</code> (or making <code>delayAbortEval</code> too short).</strong> Because k6 computes cumulative percentiles from <code>t = 0</code>, evaluating <code>p(95)</code> during a cold-start warm-up causes flaky red CI builds even when the API is healthy (Demo 2 Run C1: <code>p(95) = 261.9 ms &rarr; exit 99</code> vs. Run C2&#39;s true steady-state <code>9.9 ms &rarr; exit 0</code>). Always pair <code>abortOnFail: true</code> with a generous <code>delayAbortEval</code> — and remember that <code>delayAbortEval</code> is silently ignored unless <code>abortOnFail: true</code> is also set!</p></div>

<h3>5. Non-zero exit codes so CI catches regressions (0, 99, 107, 108)</h3>
<p>A CI/CD runner (GitHub Actions, GitLab CI, Jenkins) does <strong>not</strong> read human-friendly charts or count red <code>✗</code> icons in your terminal log. The ONLY universal signal that turns a pipeline step green or red is the process&#39;s <strong>OS exit code (<code>$?</code>)</strong>: <code>0</code> means success, any non-zero integer (<code>1</code>–<code>255</code>) means failure.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/linux-bash/learn?lessonSlug=lnx-6-4-ma-thoat-dieu-kien">Linux &amp; Bash 6.4 — Exit codes, conditions, and case</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-2-4-buoc-ma-thoat">GitHub Actions 2.4 — Steps, exit codes, and the flag that hides failures</a>: those lessons taught how shells inspect <code>$?</code>, how pipes return only the rightmost command&#39;s exit code without <code>pipefail</code>, and how CI runners fail a step on non-zero exit codes. <em>Quick refresher:</em> exit <code>0</code> = green, non-zero = red.</p></div>
<p>Here we focus specifically on <strong>Grafana k6&#39;s dedicated exit codes</strong> and how to preserve exit code <code>99</code> all the way to your CI gate (full GitHub Actions workflow design and runner-noise mitigation come in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Lesson 4.5</a>).</p>

<p>Grafana k6 does not just dump a generic exit code <code>1</code> — it emits specific exit codes so your CI script or alert bot can immediately distinguish a <em>performance regression</em> from a <em>bug in your test script</em>:</p>

<table>
<thead>
<tr><th>k6 exit code</th><th>Official meaning</th><th>When it happens</th><th>What your CI / on-call team should do</th></tr>
</thead>
<tbody>
<tr><td><strong><code>0</code></strong></td><td>Success</td><td>Script finished cleanly and <strong>every</strong> threshold passed (or no thresholds were configured!)</td><td>Mark performance check GREEN; proceed to merge/deploy</td></tr>
<tr><td><strong><code>99</code></strong></td><td><code>ThresholdsHaveFailed</code></td><td>One or more thresholds were crossed (whether finished normally OR stopped early by <code>abortOnFail: true</code>)</td><td><strong>Block PR/deploy!</strong> Compare <code>summary.json</code> against baseline and investigate API regression</td></tr>
<tr><td><strong><code>107</code></strong></td><td><code>ScriptException</code></td><td>Fatal JavaScript exception that aborts the entire run (e.g., script syntax error, or uncaught exception in <code>init</code>, <code>setup()</code>, or <code>teardown()</code>)</td><td>Fix the k6 script syntax or <code>init</code>/<code>setup()</code>/<code>teardown()</code> bug before re-running</td></tr>
<tr><td><strong><code>108</code></strong></td><td><code>ScriptAborted</code></td><td>Script explicitly called <code>exec.test.abort(&#39;reason&#39;)</code> from <code>k6/execution</code> (e.g., staging health check failed)</td><td>Inspect abort message; staging environment or test preconditions were not ready</td></tr>
</tbody>
</table>

<div class="callout warn"><p><strong>Watch out — uncaught JS errors inside the VU <code>default</code> function do NOT make k6 exit <code>107</code>!</strong> If a VU hits a <code>TypeError</code> or calls unguarded <code>res.json()</code> on an HTML <code>502</code> inside <code>export default function ()</code>, k6 logs the exception, aborts only that iteration, and keeps running. Relying on <code>checks</code> or sample-count thresholds alone does <strong>not</strong> guarantee catching it: if an exception is thrown <em>before</em> <code>check()</code> runs, that iteration records zero check samples (so <code>checks</code> <code>rate</code> can still stay 100%), <code>iterations</code> still counts throwing iterations, and <code>count&gt;=300</code> still passes once enough other requests succeed — meaning the exception only appears in logs and k6 can still exit <strong><code>0</code></strong>! To make <code>checks: [&#39;rate&gt;0.99&#39;]</code> actually see script errors, call <code>check()</code> on the HTTP status <em>before</em> parsing, and wrap parsing/processing in <code>try/catch</code> to record a failed check — e.g., <code>catch (e) { check(null, { &#39;no script error&#39;: () =&gt; false }); }</code>.</p></div>

<p>Because exit code <code>99</code> is the bridge between k6 and CI, <strong>three silent shell mistakes</strong> will completely break your performance gate even when your thresholds are written perfectly:</p>
<ol>
<li><strong>Piping output without <code>set -o pipefail</code>:</strong> Writing <code>k6 run k6/labflow-thresholds.js | tee k6-report.txt</code> in a default shell returns the exit code of <code>tee</code> (which is <code>0</code> because writing the file succeeded!) — silently throwing away k6&#39;s exit code <code>99</code>!</li>
<li><strong>Leaving <code>--no-thresholds</code> or <code>|| true</code> in the CI command:</strong> Developers sometimes add <code>--no-thresholds</code> during local debugging (or <code>|| true</code> so a step uploads an artifact after failure) and forget to remove it. k6 disables threshold checks and exits <code>0</code> every time. (In GitHub Actions, upload artifacts in a separate step with <code>if: always()</code> instead of adding <code>|| true</code>!)</li>
<li><strong>Forgetting to inspect <code>$?</code> when wrapping k6 in a shell script:</strong> If a helper script runs <code>k6 run ...</code> followed by <code>echo &quot;Done!&quot;</code> without <code>set -e</code> (or saving <code>rc=$?</code>), the script exits with <code>echo</code>&#39;s exit code (<code>0</code>)!</li>
</ol>

<pre><code class="language-bash"><span class="tok-comment"># Illustration — safe vs. broken CI shell invocations for k6 (full GitHub Actions YAML in Lesson 4.5)</span>

<span class="tok-comment"># BROKEN: tee exits 0 even when k6 exits 99 -&gt; CI turns FALSE GREEN!</span>
k6 run k6/labflow-thresholds.js | tee k6-output.txt

<span class="tok-comment"># SAFE: enable pipefail AND export machine-readable summary JSON cleanly</span>
set -euo pipefail
k6 run --summary-export=k6-summary.json k6/labflow-thresholds.js | tee k6-output.txt</code></pre>

<h4>Demo 3: Testing real bash/pipe exit-code handling (0, 99, 107, 108) and catching the pipe trap live</h4>
<p>In <code>chay/perf-3-3-threshold/03-exit-code-ci-gate.mjs</code>, a local simulated server runs on <code>127.0.0.1:19726</code> while a Node child worker <strong>simulates</strong> k6&#39;s exit codes (<code>0</code>, <code>99</code>, <code>107</code>, <code>108</code>) via hardcoded <code>process.exit(...)</code> calls — this demo does not run the <code>k6</code> binary and therefore does not prove that k6 itself emits those codes. <strong>What IS tested for real</strong> is how <code>/bin/bash</code>, pipes (<code>| cat</code>), <code>set -o pipefail</code>, and OS exit status <code>$?</code> preserve or swallow those exit codes:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-3-3-threshold/03-exit-code-ci-gate.mjs (core excerpt — child worker exit codes)</span>
export const CI_FAIL_RATE_LIMIT = 0.01;
if (noThresholds) process.exit(0);           <span class="tok-comment">// --no-thresholds disables gate!</span>
if (rate &gt;= CI_FAIL_RATE_LIMIT) process.exit(99); <span class="tok-comment">// k6 ThresholdsHaveFailed</span>
process.exit(0);                              <span class="tok-comment">// All thresholds passed</span></code></pre>

<p>Run Demo 3 on your machine:</p>
<pre><code class="language-bash">node chay/perf-3-3-threshold/03-exit-code-ci-gate.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, real child-process and bash exit codes — latency/timing may vary, exit codes are deterministic):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Worker simulates k6 codes; real /bin/bash &amp; OS $? handling
Target: http://127.0.0.1:19726/api/check | Threshold: http_req_failed rate&lt;0.01

=== CASE 1: Healthy API (0% fail) — direct CI step ===
  shell_cmd : node &quot;03-exit-code-ci-gate.mjs&quot; --worker --mode=pass
  last_log  : [worker] ALL THRESHOLDS PASSED -&gt; exiting 0
  os_exit=$? : 0  =&gt; CI sees: GREEN (PASS)

=== CASE 2: Degraded API (20% 500) — direct CI step (threshold fails) ===
  shell_cmd : node &quot;03-exit-code-ci-gate.mjs&quot; --worker --mode=breach
  last_log  : [worker] THRESHOLD CROSSED: http_req_failed rate&lt;0.01 -&gt; exiting 99
  os_exit=$? : 99  =&gt; CI sees: RED (BLOCK MERGE/DEPLOY)

=== CASE 3: PIPE TRAP — degraded API piped to cat WITHOUT pipefail (like k6 | tee) ===
  shell_cmd : node &quot;03-exit-code-ci-gate.mjs&quot; --worker --mode=breach | cat
  last_log  : [worker] THRESHOLD CROSSED: http_req_failed rate&lt;0.01 -&gt; exiting 99
  os_exit=$? : 0  =&gt; CI sees: GREEN (PASS)

=== CASE 4: PIPE FIX — set -o pipefail preserves k6 exit code 99 through pipe ===
  shell_cmd : set -o pipefail; node &quot;03-exit-code-ci-gate.mjs&quot; --worker --mode=breach | cat
  last_log  : [worker] THRESHOLD CROSSED: http_req_failed rate&lt;0.01 -&gt; exiting 99
  os_exit=$? : 99  =&gt; CI sees: RED (BLOCK MERGE/DEPLOY)

=== CASE 5: FLAG TRAP — degraded API run with --no-thresholds ===
  shell_cmd : node &quot;03-exit-code-ci-gate.mjs&quot; --worker --mode=breach --no-thresholds
  last_log  : [worker] Threshold evaluation DISABLED (--no-thresholds) -&gt; exiting 0
  os_exit=$? : 0  =&gt; CI sees: GREEN (PASS)

=== CASE 6: Simulated k6 fatal script exception (107) vs test.abort() (108) — bash exit capture ===
  shell_cmd : node &quot;03-exit-code-ci-gate.mjs&quot; --worker --mode=script-exception; ec107=$?; node &quot;03-exit-code-ci-gate.mjs&quot; --worker --mode=test-abort; ec108=$?; echo &quot;captured: script_exception=$ec107, test_abort=$ec108&quot;; exit $ec108
  last_log  : captured: script_exception=107, test_abort=108
  os_exit=$? : 108  =&gt; CI sees: RED (BLOCK MERGE/DEPLOY)

=== EXIT CODE SUMMARY ===
Pass=0 | Breach=99 | Pipe_NO_pipefail=0 (SWALLOWED!) | Pipe_WITH_pipefail=99 | NoThresholds=0 (DISABLED!) | ScriptAbort=108</div>

<p>Look at Case 3 vs. Case 4 in that real bash output: the worker printed the EXACT same alarm line — <code>THRESHOLD CROSSED: http_req_failed rate&lt;0.01 -&gt; exiting 99</code> — yet in Case 3 without <code>set -o pipefail</code>, the shell returned <strong><code>os_exit=$? : 0 =&gt; CI sees: GREEN (PASS)</code></strong>! Adding <code>set -o pipefail</code> in Case 4 immediately restored <strong><code>os_exit=$? : 99 =&gt; CI sees: RED (BLOCK MERGE/DEPLOY)</code></strong>. And in Case 6, the worker exits with hardcoded <code>107</code> and <code>108</code> to simulate k6&#39;s fatal script exception and explicit abort codes so you can verify how bash captures and propagates distinct non-zero statuses via <code>$?</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Piping <code>k6 run ... | tee report.txt</code> without <code>set -o pipefail</code> (or leaving <code>--no-thresholds</code> / <code>|| true</code> in CI).</strong> Demo 3 Cases 3 and 5 just proved that your terminal log can scream &quot;THRESHOLD CROSSED -&gt; exiting 99&quot; while the CI runner still receives exit code <code>0</code> and auto-merges a broken build! Always test your CI gate once by intentionally setting an impossible threshold (like <code>p(95)&lt;1</code>) and confirming the CI pipeline actually turns RED before trusting it.</p></div>

<div class="note-ct"><strong>Real context on cuongthai.com &amp; LabFlow:</strong> Three real operational lessons from cuongthai.com directly explain why threshold gates and non-zero exit codes matter even on a single 6 GB VPS. On <strong>02/07/2026</strong>, an incomplete production build missed <code>/api/v1/gifs</code> and returned <code>404</code> &rarr; adding a post-deploy smoke gate where any <code>404</code> fails the check is identical to <code>http_req_failed: [&#39;rate==0&#39;]</code> on smoke routes. On <strong>18/08/2026</strong>, building with the wrong Alpine/musl Dockerfile left Prisma crashing and the API returning <code>502</code> for ~7 minutes &rarr; a pre-swap k6 smoke test with <code>http_req_failed: [{ threshold: &#39;rate&lt;0.05&#39;, abortOnFail: true }]</code> catches that in seconds with exit code <code>99</code>. And remember that <strong>Cloudflare cuts requests exceeding ~100–125 seconds (HTTP 524)</strong>: any endpoint whose tail latency creeps toward tens of seconds under load must be stopped by an automated threshold gate long before users ever see a <code>524</code> page!</div>

<h3>6. &quot;What if…?&quot; scenarios, real incidents and the attacker&#39;s angle</h3>
<p>Stress-test your understanding against three tricky &quot;What if…?&quot; situations:</p>
<ol>
<li><strong>What if a metric receives ZERO samples during the test (for example, you wrote a typo in a threshold key like <code>&#39;http_req_duration{expected_response:TRUE}&#39;</code> with uppercase <code>TRUE</code>, or a conditional endpoint was never called)?</strong> If a sub-metric collects zero samples, its value is empty/0, which can trivially satisfy <code>p(95)&lt;300</code> and quietly produce a FALSE PASS! Watch out: an unfiltered <code>http_reqs: [&#39;count&gt;=300&#39;]</code> does <strong>not</strong> block this bug because it counts <em>all</em> requests and still passes even when <code>{expected_response:TRUE}</code> collected zero samples. Instead, place the sample-count threshold on <code>http_reqs</code> with the <strong>exact same tag filter</strong> — for example, <code>&#39;http_reqs{expected_response:true}&#39;: [&#39;count&gt;=300&#39;]</code>, and for every other tagged sub-metric (such as <code>{endpoint:booking}</code>) add a matching <code>count</code> rule on <code>http_reqs</code> with that exact tag — plus verify during a local dry run that every threshold line in the summary shows real non-zero sample counts.</li>
<li><strong>What if <code>abortOnFail: true</code> kills the test at <code>t = 20s</code> — does <code>teardown(data)</code> still run to delete LabFlow&#39;s test data?</strong> Yes: threshold-triggered abort stops the VU execution phase cleanly, runs <code>teardown(data)</code> so seeded test records get cleaned up, prints the partial summary marking the breached threshold with <code>✗</code>, and exits with code <strong><code>99</code></strong> (still <code>99</code>, NOT <code>108</code> — exit <code>108</code> is specifically for explicit <code>exec.test.abort()</code> calls in JS).</li>
<li><strong>What if a developer wants to upload <code>k6-summary.json</code> as a CI artifact even when k6 exits <code>99</code>?</strong> Never append <code>|| true</code> to the <code>k6 run</code> line! Keep <code>k6 run --summary-export=k6-summary.json ...</code> failing naturally with exit code <code>99</code>, and configure the separate &quot;Upload summary artifact&quot; step in GitHub Actions with <code>if: always()</code> so the job turns RED <em>and</em> still preserves the JSON report for debugging (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Lesson 4.5</a>).</li>
</ol>

<p><strong>Real incidents that reinforce threshold discipline:</strong></p>
<ul>
<li><strong>Cloudflare (18/11/2025, official postmortem):</strong> A database permission change caused a Bot Management feature file to roughly double in size, crossing a hardcoded 200-feature preallocation limit in core proxy FL2 and causing widespread 5xx errors from 11:20 UTC until full recovery at 17:06 UTC. The engineering lesson maps directly to thresholds: automated validation gates must enforce strict numeric upper bounds (and fail the rollout non-zero when crossed) rather than trusting internally generated artifacts or silent warnings.</li>
<li><strong>CrowdStrike (19/07/2024, official RCA 06/08/2024 &amp; Microsoft estimate of 8.5 million Windows devices):</strong> A content update (Channel File 291) shipped without bounds checks and without staged rollout gates, crashing millions of machines. Automated pass/fail gates with hard non-zero aborts before progressive rollout exist specifically so a single bad change cannot blast past staging into production.</li>
<li><strong>cuongthai.com (02/07/2026 &amp; 18/08/2026):</strong> Missing route <code>404</code> and misbuilt Alpine/glibc container <code>502</code> (~7 minutes) both proved that &quot;Docker build green&quot; is meaningless without a live runtime threshold gate returning non-zero on failure.</li>
</ul>

<p><strong>The attacker&#39;s / abuse angle — how weak thresholds create blind spots (and how to defend):</strong></p>
<ul>
<li><strong>Masking DoS / slow-loris degradation behind fast-failing errors or loose averages:</strong> If an attacker triggers heavy queries on one endpoint while rate-limiting rejects other requests in 1 ms with <code>429</code>/<code>503</code>, a naive overall <code>avg</code> or unfiltered <code>http_req_duration</code> threshold can look falsely healthy while legitimate users time out (Demo 1 Run 2). <em>Defense:</em> always gate <code>http_req_duration{expected_response:true}</code> at <code>p(95)</code>/<code>p(99)</code> alongside strict <code>http_req_failed</code> and <code>checks</code> rates.</li>
<li><strong>Threshold tampering in Pull Requests:</strong> Under deadline pressure (or via a compromised PR), loosening <code>p(95)&lt;300</code> to <code>p(95)&lt;3000</code> or adding <code>--no-thresholds</code> makes a severe performance regression pass CI silently. <em>Defense:</em> protect your <code>k6/</code> threshold files with GitHub <code>CODEOWNERS</code> review requirements (see <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1 — Quality gates and rulesets</a>) and never permit <code>--no-thresholds</code> or <code>|| true</code> in CI scripts. Remember legal boundaries from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>: only run load tests against systems you own or have written authorization to test (all demos target <code>127.0.0.1</code> only).</li>
</ul>

<h3>7. How companies do this in practice</h3>
<p>In many backend and SRE teams, k6 thresholds are managed with five concrete operational practices:</p>
<ol>
<li><strong>Thresholds derive from SLOs and live in version control alongside the API:</strong> Numbers like <code>p(95)&lt;300</code> and <code>rate&lt;0.01</code> are never invented randomly by one developer — they are copied from the service&#39;s SLO / Test Charter (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Lesson 2.4</a>), reviewed by the Tech Lead, and stored right in the Git repository so every threshold change has a commit history and justification.</li>
<li><strong>Two-tier threshold design (SLO gate + Emergency <code>abortOnFail</code> breaker):</strong> Teams pair a tight end-of-run SLO threshold (e.g., <code>p(95)&lt;300</code>, <code>rate&lt;0.01</code>) with a wider fail-fast circuit breaker (e.g., <code>p(95)&lt;1200</code>, <code>rate&lt;0.05</code>, <code>abortOnFail: true</code>, <code>delayAbortEval: &#39;30s&#39;</code>) so staging is protected during outages without aborting borderline runs prematurely.</li>
<li><strong>Verify the CI gate fails RED before trusting GREEN (mutation test the gate):</strong> Whenever a team wires k6 into CI, the first test commit deliberately sets an impossible threshold (such as <code>p(95)&lt;1</code>) to prove that exit code <code>99</code> actually turns the PR check RED and blocks merging — catching missing <code>set -o pipefail</code> or stray <code>|| true</code> bugs on day one.</li>
<li><strong>Separate smoke thresholds (every PR) from full-load thresholds (nightly staging):</strong> Shared CI runners are noisy (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Lesson 4.5</a>), so per-PR smoke tests use forgiving latency budgets plus strict <code>http_req_failed == 0</code> and <code>checks == 100%</code>, while strict <code>p(95)</code>/<code>p(99)</code> latency SLOs run on dedicated staging hardware on a schedule or pre-release pipeline.</li>
<li><strong>Never silence exit code <code>99</code> to collect reports — separate reporting with <code>if: always()</code>:</strong> k6 runs with <code>--summary-export=summary.json</code>, and the CI pipeline uploads the JSON summary and posts a before/after diff comment on the PR in an <code>if: always()</code> step so developers see <em>why</em> the gate failed without weakening the red status.</li>
</ol>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Lock SLO numbers before running</div><div class="lz-nsub">Write <code>p(95)</code>/<code>p(99)</code> on <code>{expected_response:true}</code>, <code>http_req_failed</code>, <code>checks</code>, and minimum <code>http_reqs</code> count on the matching tag filters from your Test Charter.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Add wider <code>abortOnFail</code> + <code>delayAbortEval</code></div><div class="lz-nsub">Protect staging and CI minutes from 40% outages without tripping on cold-start warm-up spikes.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Preserve exit code <code>99</code> in shell &amp; CI</div><div class="lz-nsub">Use <code>set -euo pipefail</code>, forbid <code>--no-thresholds</code> / <code>|| true</code>, and verify the gate turns RED on a deliberate breach.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Compare before/after on the SAME gate</div><div class="lz-nsub">Fix the bottleneck, re-run with identical thresholds until exit code flips <code>99 &rarr; 0</code>, and attach the summary diff to the PR.</div></div></div>
</div>

<h3>8. What interviewers will ask</h3>
<ol>
<li><strong>[Intern / Fresher] &quot;In k6, how do you turn <code>http_req_duration</code> and <code>http_req_failed</code> into an automatic pass/fail gate for CI, and what mistake with <code>rate&lt;1</code> do beginners often make?&quot;</strong><br>
<em>Sample answer:</em> You declare a <code>thresholds</code> object inside <code>export const options</code> — for example, <code>&#39;http_req_duration{expected_response:true}&#39;: [&#39;p(95)&lt;300&#39;]</code>, <code>http_req_failed: [&#39;rate&lt;0.01&#39;]</code>, and <code>checks: [&#39;rate&gt;0.99&#39;]</code>. When any threshold is crossed, k6 exits with code <code>99</code> so CI marks the job RED. The classic beginner mistake is writing <code>rate&lt;1</code> thinking it means &quot;under 1%&quot; — because k6 <code>Rate</code> metrics are scaled <code>0.0</code> to <code>1.0</code>, <code>rate&lt;1</code> actually means &quot;under 100%,&quot; letting a 99% failure rate pass!<br>
<em>Follow-up &quot;why&quot;:</em> &quot;Why add <code>checks: [&#39;rate&gt;0.99&#39;]</code> if you already have <code>http_req_failed: [&#39;rate&lt;0.01&#39;]</code>?&quot; &rarr; Because <code>http_req_failed</code> only flags transport errors and non-2xx/3xx statuses; a bug returning HTTP <code>200 {&quot;ok&quot;:false}</code> leaves <code>http_req_failed</code> at <code>0%</code> and is only caught by a <code>checks</code> threshold.<br>
<em>Common mistake:</em> Thinking <code>check()</code> alone fails CI, or confusing decimal rate <code>0.01</code> with percentage <code>1</code>.</li>

<li><strong>[Junior · 1–2 years] &quot;Explain what <code>abortOnFail</code> and <code>delayAbortEval</code> do in k6 thresholds. When does turning on <code>abortOnFail</code> backfire?&quot;</strong><br>
<em>Sample answer:</em> By default, a breached threshold does not stop a k6 run: even though local k6 still evaluates thresholds periodically during the run (roughly every 2 seconds), it runs all the way to completion before exiting with code <code>99</code>. Setting <code>abortOnFail: true</code> tells k6 to stop immediately as soon as a periodic evaluation sees that threshold crossed (still running <code>teardown()</code> and exiting with code <code>99</code>), saving CI minutes and protecting staging during outages. It backfires if you enable it without <code>delayAbortEval</code> (or with too tight a limit) because cold caches, empty DB pools, or JIT warm-up during the first seconds spike cumulative <code>p(95)</code> and cause false-positive aborts on a healthy service.<br>
<em>Follow-up &quot;why&quot;:</em> &quot;Does <code>delayAbortEval: &#39;30s&#39;</code> exclude the first 30 seconds of samples from the final <code>p(95)</code> calculation?&quot; &rarr; No! It only delays <em>when k6 starts evaluating early abort</em>; all samples from <code>t = 0</code> still stay in the cumulative metric.<br>
<em>Common mistake:</em> Assuming <code>delayAbortEval</code> discards warm-up metrics, or thinking <code>abortOnFail</code> returns exit code <code>108</code> instead of <code>99</code>.</li>

<li><strong>[Mid · 2–3 years] &quot;Our k6 logs clearly printed <code>✗ http_req_failed</code> and said thresholds failed, yet the GitHub Actions job passed GREEN! Name three concrete reasons that happens and how you debug it.&quot;</strong><br>
<em>Sample answer:</em> First, piping k6 output like <code>k6 run script.js | tee report.txt</code> in a shell without <code>set -o pipefail</code> returns <code>tee</code>&#39;s exit code <code>0</code> and swallows k6&#39;s exit code <code>99</code>. Second, someone left <code>--no-thresholds</code>, <code>|| true</code>, or GitHub Actions <code>continue-on-error: true</code> on the step. Third, a wrapper shell script ran another command (like <code>echo done</code>) after <code>k6 run</code> without <code>set -e</code>, overwriting <code>$?</code> with <code>0</code>. To debug and prevent it, inspect the exact shell command and step exit code, enable <code>set -euo pipefail</code>, remove <code>|| true</code>, use <code>if: always()</code> for artifact uploads, and verify the pipeline fails RED against a deliberately impossible threshold.<br>
<em>Follow-up &quot;why&quot;:</em> &quot;How can your CI notification tell the difference between a real performance regression and a fatal script bug in k6?&quot; &rarr; By reading k6&#39;s exit code: <code>99</code> means <code>ThresholdsHaveFailed</code> (API breached SLO), <code>107</code> means <code>ScriptException</code> (a fatal script exception aborting the run — syntax error, or uncaught exception in <code>init</code>, <code>setup()</code>, or <code>teardown()</code>), and <code>108</code> means <code>ScriptAborted</code> (explicit <code>exec.test.abort()</code>). Importantly, an uncaught JS error inside the VU <code>default</code> function only drops that iteration and does <em>not</em> exit <code>107</code> — and plain <code>checks</code> or sample-count thresholds alone do not guarantee catching it (if an exception throws before <code>check()</code>, no check sample is recorded, so it only appears in logs and k6 can still exit <code>0</code>). You must call <code>check()</code> on the status before parsing and wrap parsing/processing in <code>try/catch</code> that records a failed check (e.g., <code>catch (e) { check(null, { &#39;no script error&#39;: () =&gt; false }); }</code>) so <code>checks: [&#39;rate&gt;0.99&#39;]</code> sees the error.<br>
<em>Common mistake:</em> Blaming k6 itself instead of checking shell pipes, <code>pipefail</code>, and wrapper scripts — or assuming a <code>TypeError</code> inside <code>default()</code> will make k6 exit <code>107</code>.</li>

<li><strong>[Senior / SRE · 3+ years] &quot;During a staging load test, overall <code>http_req_duration p(95)</code> dropped from <code>280 ms</code> down to <code>150 ms</code> after a deploy — looks like a huge speedup! Why would you immediately suspect a hidden outage, and how do you structure thresholds to prevent that blind spot?&quot;</strong><br>
<em>Sample answer:</em> A sudden drop in overall <code>p(95)</code> is a classic signature of <strong>fast-failing errors</strong> (for example, an auth regression returning <code>401</code> or a proxy/overload path returning <code>503</code> in 1 ms), which dilute slower valid requests and pull the overall 95th percentile downward. To prevent this blind spot, I always gate latency on the built-in sub-metric <code>http_req_duration{expected_response:true}</code> (at both <code>p(95)</code> and <code>p(99)</code>), pair it with strict <code>http_req_failed: [&#39;rate&lt;0.01&#39;]</code> and <code>checks: [&#39;rate&gt;0.99&#39;]</code>, add a minimum-sample guard on <code>http_reqs</code> with the <em>matching</em> tag filter (e.g., <code>&#39;http_reqs{expected_response:true}&#39;: [&#39;count&gt;=300&#39;]</code>, and similarly on <code>http_reqs</code> with the exact same tag for any custom sub-metric) so empty or tiny filtered groups cannot false-pass, and scope <code>http.expectedStatuses(...)</code> per request only when a 4xx status is genuinely part of the test.<br>
<em>Follow-up &quot;why&quot;:</em> &quot;Why shouldn&#39;t you call <code>http.setResponseCallback(http.expectedStatuses(200, 404))</code> globally across the entire script?&quot; &rarr; Because hiding <code>404</code> globally would let a broken missing route (like a misdeployed endpoint) silently pass <code>http_req_failed</code> across every other API call in the test.<br>
<em>Common mistake:</em> Celebrating the lower overall <code>p(95)</code> without checking error rates or filtering latency by <code>expected_response:true</code>.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li><strong>Test threshold pass/fail &amp; the fast-error illusion (Demo 1):</strong> Run <code>node chay/perf-3-3-threshold/01-threshold-pass-fail-before-after.mjs</code>. Confirm Run 2 prints <code>[PASS]</code> for raw <code>http_req_duration p(95)&lt;300</code> while <code>http_req_duration{expected_response:true} p(95)&lt;300</code> prints <code>[FAIL]</code>. Next, temporarily tighten <code>P95_THRESHOLD_MS</code> from <code>300</code> down to <code>15</code> and re-run to verify Run 3 flips from <code>exit_code=0</code> to <code>exit_code=99</code> (restore <code>300</code> afterward).</li>
<li><strong>Tune <code>abortOnFail</code> &amp; <code>delayAbortEval</code> against cold-start spikes (Demo 2):</strong> Run <code>node chay/perf-3-3-threshold/02-abort-on-fail-va-delay-eval.mjs</code> and note how many wasted requests Run B saved vs. Run A. Next, temporarily shorten <code>WARMUP_DELAY_EVAL_MS</code> from <code>1800</code> down to <code>700</code>, re-run, and watch Run C2 flip back into a false-positive abort (<code>aborted_early=true</code>, <code>exit 99</code>) because the 6 cold requests have not yet been diluted below 5% of cumulative samples! Restore <code>1800</code> afterward.</li>
<li><strong>Verify real OS exit codes &amp; the <code>pipefail</code> fix (Demo 3):</strong> Run <code>node chay/perf-3-3-threshold/03-exit-code-ci-gate.mjs</code>. Compare Case 3 (<code>os_exit=0</code>) vs. Case 4 (<code>os_exit=99</code>). Temporarily loosen <code>CI_FAIL_RATE_LIMIT</code> from <code>0.01</code> to <code>0.25</code>, re-run, and confirm Case 2 flips from <code>99</code> to <code>0</code> because <code>20% &lt; 25%</code> (restore <code>0.01</code> afterward).</li>
<li><strong>Add your Lesson 3.3 threshold specification to LabFlow&#39;s <code>perf-log.md</code>:</strong> Append a Lesson 3.3 entry to your LabFlow <code>perf-log.md</code> (started in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lab 0.4</a> and updated in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-2-script-dau">Lesson 3.2</a>): log your Demo 1–3 measurements and write the exact 4-layer <code>thresholds</code> block (<code>http_reqs{expected_response:true}</code> count, <code>http_req_failed</code> + <code>abortOnFail</code>/<code>delayAbortEval</code>, <code>checks</code>, and <code>http_req_duration{expected_response:true}</code>) for LabFlow&#39;s <code>GET /api/rooms</code> and <code>POST /api/bookings</code> routes.</li>
</ol>
<p><strong>Done when:</strong> All three scripts in <code>chay/perf-3-3-threshold/</code> run cleanly with exit code <code>0</code> (coordinator), you observed the exact <code>0 &harr; 99</code> flip when editing <code>P95_THRESHOLD_MS</code>, <code>WARMUP_DELAY_EVAL_MS</code>, and <code>CI_FAIL_RATE_LIMIT</code> (then restored them), and your 4-layer LabFlow threshold spec + Demo 1–3 results are saved in <code>perf-log.md</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Threshold</span><span class="v">A pass/fail rule in <code>options.thresholds</code> (e.g., <code>p(95)&lt;300</code>, <code>rate&lt;0.01</code>) that turns raw k6 metrics into an automated CI verdict.</span></div>
<div class="kv"><span class="k"><code>http_req_duration{expected_response:true}</code></span><span class="v">Built-in k6 sub-metric measuring latency of expected (by default 2xx/3xx) responses only, immune to fast-error distortion.</span></div>
<div class="kv"><span class="k"><code>http_req_failed</code></span><span class="v">Built-in <code>Rate</code> metric (<code>0.0</code> to <code>1.0</code>) counting transport errors and unexpected HTTP statuses (4xx/5xx by default).</span></div>
<div class="kv"><span class="k"><code>http.expectedStatuses(...)</code></span><span class="v">k6 helper (used via <code>responseCallback</code> or <code>http.setResponseCallback</code>) defining which HTTP status codes count as expected rather than failed.</span></div>
<div class="kv"><span class="k"><code>abortOnFail</code></span><span class="v">Long-form threshold option (<code>true</code>/<code>false</code>) that stops a k6 run immediately when breached, running <code>teardown()</code> and exiting <code>99</code>.</span></div>
<div class="kv"><span class="k"><code>delayAbortEval</code></span><span class="v">Grace-period duration (e.g., <code>&#39;30s&#39;</code>) delaying early abort checks during warm-up (requires <code>abortOnFail: true</code>; does not discard early samples).</span></div>
<div class="kv"><span class="k">Exit codes <code>0</code> / <code>99</code> / <code>107</code> / <code>108</code></span><span class="v">k6 process exit statuses for CI: <code>0</code> = pass, <code>99</code> = thresholds failed, <code>107</code> = fatal script exception (syntax/<code>init</code>/<code>setup()</code>/<code>teardown()</code>), <code>108</code> = explicit <code>exec.test.abort()</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><strong>Thresholds turn <code>check()</code> and charts into an objective CI gate:</strong> Without <code>options.thresholds</code>, k6 exits <code>0</code> even when checks collapse; with thresholds, crossing even one rule flips the exit code to <code>99</code> (Demo 1 illustrates the same gate flipping verdicts between scripted degraded and healthy profiles: <code>p(95) 341.7 ms &rarr; 18.2 ms</code>, <code>http_req_failed 4.00% &rarr; 0.00%</code>, <code>exit 99 &rarr; 0</code>).</li>
<li><strong>Guard against the fast-error latency illusion and decimal scale mistakes:</strong> Always threshold <code>http_req_duration{expected_response:true}</code> — and put a matching <code>count</code> guard on <code>http_reqs{expected_response:true}</code> (Demo 1 Run 2 showed 30% 1 ms <code>503</code>s diluted 5/70 slow valid requests down to 5/100, pulling raw <code>p(95)</code> to a false-passing <code>151.8 ms</code> while valid <code>p(95)</code> failed at <code>345.8 ms</code>) — and remember <code>Rate</code> metrics run <code>0.0</code>–<code>1.0</code> (<code>1% = 0.01</code>, never <code>1</code>!).</li>
<li><strong>Combine <code>http_req_failed</code> with <code>checks</code> and per-request <code>expectedStatuses</code>:</strong> <code>http_req_failed</code> catches 4xx/5xx and transport failures while <code>checks: [&#39;rate&gt;0.99&#39;]</code> catches silent HTTP 200 business errors (and catches parse/JS errors inside <code>default()</code> only if you check status first and wrap parsing/processing in <code>try/catch</code> recording a failed check — otherwise uncaught exceptions only appear in logs and k6 can still exit <code>0</code>); scope <code>http.expectedStatuses(...)</code> per request when testing intentional <code>409</code>/<code>401</code> flows.</li>
<li><strong>Use <code>abortOnFail</code> + <code>delayAbortEval</code> as a two-tier safety breaker:</strong> By default a failing threshold does not stop the test; enabling fail-fast aborts slashed outage load by <code>82.5%</code> in Demo 2 (<code>480 &rarr; 84</code> reqs, <code>3002 ms &rarr; 503 ms</code>), while <code>delayAbortEval</code> prevented a cold-start false abort (Run C1 <code>exit 99</code> &rarr; Run C2 <code>exit 0</code> at <code>p(95) = 9.9 ms</code>).</li>
<li><strong>Protect exit code <code>99</code> all the way to CI:</strong> Demo 3 (using a Node worker simulating k6 codes through real <code>/bin/bash</code> pipes) proved piping without <code>set -o pipefail</code> or leaving <code>--no-thresholds</code> turns exit <code>99</code> into a false-green <code>0</code>; always run with <code>set -euo pipefail</code>, separate artifact uploads with <code>if: always()</code>, and distinguish <code>99</code> (threshold) vs. <code>107</code> (fatal <code>init</code>/<code>setup</code>/<code>teardown</code>/syntax exception) vs. <code>108</code> (<code>test.abort()</code>).</li>
<li><strong>Next step:</strong> Right now our thresholds judge the whole test globally — in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-4-metric-tag">Lesson 3.4</a>, you will add custom metrics (<code>Trend</code>, <code>Rate</code>, <code>Counter</code>, <code>Gauge</code>), custom tags, and <code>group()</code> so each LabFlow endpoint gets its own laser-focused threshold!</li>
</ul>

<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Official Documentation</span><span class="lc-sub">Authoritative reference for thresholds expression grammar, abortOnFail, delayAbortEval, expectedStatuses, and k6 exit codes (0, 99, 107, 108).</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Alerting on SLOs</span><span class="lc-sub">How service-level objectives translate into concrete latency and error-rate gates before they are codified into load-test thresholds.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Explains why latency of failed responses must always be separated from latency of successful responses (the exact reason expected_response:true exists).</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP Reference</span><span class="lc-sub">Reference for 2xx, 3xx, 4xx, and 5xx status code classes used by k6&#39;s http_req_failed and http.expectedStatuses().</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — 18 November 2025 Outage Postmortem</span><span class="lc-sub">Real production postmortem illustrating why automated numeric validation bounds and fail-fast rollout gates prevent widespread 5xx incidents.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.3 · k6 căn bản</span>
<h2>Threshold trong Grafana k6: biến con số thành phán quyết đạt/không đạt cho CI</h2>
<p class="lead">Cuối <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-2-script-dau">Bài 3.2</a>, bạn đã chạy thật và chứng kiến <code>check()</code> của k6 chỉ ghi nhận lỗi chứ KHÔNG làm bài test thất bại — kể cả khi 20% phản hồi bị hỏng, tiến trình vẫn thoát mã <code>0</code> và CI hiện dấu tích xanh mượt. Hôm nay ta bịt kín lỗ hổng đó bằng <strong>threshold (ngưỡng đạt/không đạt)</strong>. Học xong bài này, bạn sẽ chuyển bộ tiêu chí SLO của LabFlow (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Bài 2.4</a>) thành các quy tắc tự động trong k6 (<code>http_req_duration p(95)&lt;300</code>, <code>http_req_failed rate&lt;0.01</code>, <code>checks rate&gt;0.99</code>), vạch trần bẫy lỗi trả nhanh bằng <code>{expected_response:true}</code>, dùng cầu dao dừng sớm <code>abortOnFail</code> + <code>delayAbortEval</code> bảo vệ staging mà không bị cắt nhầm lúc khởi động nguội, và kiểm chứng mã thoát hệ điều hành thật (<code>0</code>, <code>99</code>, <code>107</code>, <code>108</code>) qua đường ống shell để CI không bao giờ nuốt mất một pha tụt hiệu năng.</p>

<h3>1. Vì sao cần threshold: biến biểu đồ đẹp thành phán quyết đạt hay không đạt</h3>
<p>Hãy quay lại <strong>buổi tổng duyệt giờ trưa ở quán phở trước ngày khai trương</strong>. Ở Bài 3.2, nhân viên kiểm tra chất lượng (<code>check()</code>) đứng ngay cửa bếp cầm sổ tay ghi lại mỗi bát mất bao lâu và đánh dấu bát nào bị nguội. Xong buổi tổng duyệt, anh ấy đưa cho chủ quán tờ báo cáo: &quot;p95 hết 341 ms, 4% đơn lỗi.&quot; Nếu không có luật cứng chốt trước, mọi người sẽ bắt đầu tranh cãi cảm tính: &quot;341 ms cũng tạm ổn, hay cứ khai trương luôn đi?&quot; Một <strong>threshold (ngưỡng)</strong> chính là <em>con dấu đỏ tự động gắn ở cửa bếp</em>: hễ p95 vượt 300 ms HOẶC tỉ lệ đơn hỏng chạm 1%, cửa tự động khoá lại (mã thoát khác 0) và chặn không cho mở bán tới khi bạn xử lý xong nút thắt.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3 — SLO, ngân sách lỗi, tốc độ đốt</a>: bài đó đã giảng cách đặt Mục tiêu mức dịch vụ (SLO — Service Level Objective) và ngân sách lỗi (error budget) cho hệ thống production. <em>Nhắc nhanh:</em> SLO là con số cam kết với người dùng (ví dụ 95% yêu cầu dưới 300 ms và dưới 1% lỗi).</p></div>
<p>Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Bài 2.4</a>, bạn đã học nguyên tắc viết tiêu chí đạt/không đạt <em>trước khi</em> chạy test. Trong Bài 3.3 này, ta dịch thẳng các tiêu chí đó thành cú pháp <code>options.thresholds</code> của Grafana k6 để máy tự chấm điểm khách quan.</p>

<p>Trong Grafana k6, một threshold là một biểu thức điều kiện đúng/sai gắn vào một chỉ số (metric) bên trong <code>export const options = { thresholds: { ... } }</code>. Mọi biểu thức đều tuân theo đúng một cú pháp:</p>
<p><code>&lt;phương_thức_tổng_hợp&gt; &lt;toán_tử&gt; &lt;giá_trị&gt;</code> — các toán tử hợp lệ gồm <code>&lt;</code>, <code>&lt;=</code>, <code>&gt;</code>, <code>&gt;=</code>, <code>==</code> và <code>!=</code>.</p>

<p>Vì mỗi chỉ số của k6 thuộc một kiểu dữ liệu riêng (ta sẽ học kỹ cả bốn kiểu và tự định nghĩa chỉ số riêng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-4-metric-tag">Bài 3.4</a>), bạn chỉ được dùng đúng các phương thức tổng hợp (aggregation methods) tương ứng với kiểu đó:</p>

<table>
<thead>
<tr><th>Kiểu chỉ số k6</th><th>Ví dụ có sẵn</th><th>Phương thức tổng hợp hợp lệ</th><th>Ví dụ ngưỡng thực tế cho LabFlow</th></tr>
</thead>
<tbody>
<tr><td><strong>Trend</strong> (chuỗi giá trị thời gian)</td><td><code>http_req_duration</code>, <code>http_req_waiting</code></td><td><code>avg</code>, <code>min</code>, <code>med</code>, <code>max</code>, <code>p(N)</code> (mọi <code>0 &lt;= N &lt;= 100</code>, vd <code>p(95)</code>, <code>p(99)</code>, <code>p(99.9)</code>)</td><td><code>&#39;p(95)&lt;300&#39;</code>, <code>&#39;p(99)&lt;500&#39;</code> (đơn vị luôn là mili-giây)</td></tr>
<tr><td><strong>Rate</strong> (tỉ lệ từ <code>0.0</code> tới <code>1.0</code>)</td><td><code>http_req_failed</code>, <code>checks</code></td><td><code>rate</code></td><td><code>&#39;rate&lt;0.01&#39;</code> (lỗi dưới 1%), <code>&#39;rate&gt;0.99&#39;</code> (trên 99% check đạt)</td></tr>
<tr><td><strong>Counter</strong> (bộ đếm cộng dồn)</td><td><code>http_reqs</code>, <code>iterations</code></td><td><code>count</code>, <code>rate</code> (mỗi giây)</td><td><code>&#39;rate&gt;=50&#39;</code> (đạt tối thiểu 50 req/giây), <code>&#39;count&gt;=300&#39;</code> (đủ cỡ mẫu)</td></tr>
<tr><td><strong>Gauge</strong> (giá trị tức thời)</td><td><code>vus</code>, <code>vus_max</code></td><td><code>value</code></td><td><code>&#39;value&gt;=10&#39;</code> (kiểm tra nhanh số VU hoạt động)</td></tr>
</tbody>
</table>

<p>Hãy nhìn trọn mạch xử lý của k6 từ lúc bắn request tới lúc trả phán quyết cho CI:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · Thu mẫu</span><span class="lz-t">VU ghi nhận các mẫu chỉ số</span><span class="lz-d">Mỗi lệnh <code>http.get()</code>/<code>post()</code> ghi lại thời gian xử lý, cờ lỗi (<code>0</code>/<code>1</code>) và kết quả đạt/trượt của <code>check()</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · Soi giữa chừng</span><span class="lz-t">Tuỳ chọn <code>abortOnFail</code></span><span class="lz-d">Nếu bật (và đã qua thời gian chờ <code>delayAbortEval</code>), k6 định kỳ kiểm ngưỡng và ngắt sớm ngay khi vi phạm.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · Chốt sổ</span><span class="lz-t">Đánh giá toàn bộ ngưỡng</span><span class="lz-d">Cuối bài chạy, k6 tính <code>p(95)</code>, <code>rate</code>… cuối cùng rồi in dấu <code>✓</code> (đạt) hoặc <code>✗</code> (trượt) cạnh từng luật.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · Mã thoát</span><span class="lz-t">Trả <code>0</code> hoặc <code>99</code> về hệ điều hành</span><span class="lz-d">Mọi luật đều đạt &rArr; thoát <code>0</code> (CI xanh). Chỉ CẦN MỘT luật trượt &rArr; thoát <code>99</code> (CI đỏ, chặn PR/deploy).</span></div>
</div>

<p>Dưới đây là một kịch bản k6 đầy đủ cho LabFlow kết hợp cả ngưỡng cỡ mẫu, độ trễ, tỉ lệ lỗi và nghiệp vụ (lưu ý: đoạn này không chạy trực tiếp trong bài vì máy soạn không cài nhị phân <code>k6</code> — hành vi chấm ngưỡng trên kịch bản giả lập, cầu dao dừng sớm và xử lý mã thoát bash thật đều được chạy ở Demo 1–3 phía dưới):</p>

<pre><code class="language-javascript"><span class="tok-comment">// k6/labflow-thresholds.js (minh hoạ — KHÔNG chạy trên máy soạn vì không cài k6;</span>
<span class="tok-comment">// hành vi chấm ngưỡng &amp; xử lý mã thoát bash tương đương được chạy thật ở Demo 1–3 bên dưới)</span>
import http from &#39;k6/http&#39;;
import { check, sleep } from &#39;k6&#39;;

const BASE_URL = __ENV.BASE_URL || &#39;http://127.0.0.1:3000&#39;;

export const options = {
  vus: 20,
  duration: &#39;2m&#39;,
  summaryTrendStats: [&#39;avg&#39;, &#39;min&#39;, &#39;med&#39;, &#39;max&#39;, &#39;p(90)&#39;, &#39;p(95)&#39;, &#39;p(99)&#39;],
  thresholds: {
    <span class="tok-comment">// 1. Ngưỡng số mẫu tối thiểu trên ĐÚNG bộ lọc để chỉ số con rỗng không thể đạt giả</span>
    &#39;http_reqs{expected_response:true}&#39;: [&#39;count&gt;=300&#39;],

    <span class="tok-comment">// 2. Ngưỡng SLO độ trễ trên các phản hồi HỢP LỆ (miễn nhiễm bẫy lỗi 503 trả nhanh 1 ms!)</span>
    &#39;http_req_duration{expected_response:true}&#39;: [&#39;p(95)&lt;300&#39;, &#39;p(99)&lt;500&#39;],

    <span class="tok-comment">// 3. Độ trễ tổng thể + van an toàn dừng sớm sau 30 giây khởi động ấm</span>
    http_req_duration: [
      &#39;p(95)&lt;300&#39;,
      { threshold: &#39;p(95)&lt;1500&#39;, abortOnFail: true, delayAbortEval: &#39;30s&#39; },
    ],

    <span class="tok-comment">// 4. Tỉ lệ lỗi mạng &amp; HTTP 4xx/5xx (&lt; 1%), cắt sớm nếu sập nặng (&gt;= 5%)</span>
    http_req_failed: [
      &#39;rate&lt;0.01&#39;,
      { threshold: &#39;rate&lt;0.05&#39;, abortOnFail: true, delayAbortEval: &#39;15s&#39; },
    ],

    <span class="tok-comment">// 5. Ngưỡng nghiệp vụ từ check() (bắt lỗi mềm trả HTTP 200 {ok:false}!)</span>
    checks: [&#39;rate&gt;0.99&#39;],
  },
};

export default function () {
  const res = http.get(BASE_URL + &#39;/api/rooms&#39;);

  const okStatus = check(res, {
    &#39;status is 200&#39;: (r) =&gt; r.status === 200,
  });

  if (okStatus) {
    try {
      const parsed = res.json();
      check(parsed, {
        &#39;rooms list non-empty&#39;: (p) =&gt; Boolean(p &amp;&amp; p.ok === true &amp;&amp; Array.isArray(p.rooms) &amp;&amp; p.rooms.length &gt; 0),
      });
    } catch (e) {
      check(null, { &#39;no script error&#39;: () =&gt; false });
    }
  }

  sleep(0.8 + Math.random() * 0.4);
}</code></pre>

<p>Để ý một chi tiết rất tiện ngay trong khối trên: mỗi chỉ số nhận một <strong>mảng nhiều ngưỡng cùng lúc</strong>! Ở <code>http_req_failed</code>, ta đặt một ngưỡng SLO chặt (<code>&#39;rate&lt;0.01&#39;</code> không gắn <code>abortOnFail</code>, để bài vẫn chạy hết rồi mới thoát <code>99</code>) đi cùng một cầu dao khẩn cấp nới hơn (<code>&#39;rate&lt;0.05&#39;</code> kèm <code>abortOnFail: true</code>). Nhờ vậy, nếu lỗi mới chớm 1,5% thì bài đo vẫn chạy hết để bạn gom đủ log và profile đi sửa, còn nếu CSDL chết hẳn làm lỗi vọt 40% thì k6 cắt tải ngay để cứu staging.</p>

<h3>2. Ngưỡng độ trễ: http_req_duration p(95)&lt;300 và bẫy lỗi trả nhanh</h3>
<p>Mọi ngưỡng độ trễ trên <code>http_req_duration</code> đều tính bằng <strong>mili-giây (ms)</strong> — nên <code>&#39;p(95)&lt;300&#39;</code> nghĩa là &quot;95% số yêu cầu phải hoàn tất nghiêm ngặt dưới 300 ms.&quot; Đừng bao giờ chỉ viết mỗi <code>&#39;avg&lt;300&#39;</code> làm cổng duy nhất: bạn đã chứng minh ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Bài 1.1</a> rằng trung bình 120 ms vẫn dễ dàng giấu nhẹm 5% sinh viên dùng LabFlow phải chờ tận 2 giây. Hãy ghép cặp <code>p(95)</code> với <code>p(99)</code> (ví dụ <code>[&#39;p(95)&lt;300&#39;, &#39;p(99)&lt;500&#39;]</code>) để các đỉnh đuôi chậm không lọt qua khe 5% còn lại.</p>

<p>Nhưng có một cái bẫy tinh vi đánh lừa cả lập trình viên backend lâu năm: <strong>vì sao chỉ đặt <code>http_req_duration p(95)&lt;300</code> lại có thể báo ĐẠT GIẢ ngay khi máy chủ đang lỗi!</strong> Giả sử trong 100 yêu cầu gửi tới, nginx hoặc Express từ chối ngay 30 yêu cầu bằng lỗi <code>503 Service Unavailable</code> chỉ trong <strong>1 mili-giây</strong>, còn 70 yêu cầu lọt được xuống backend và trả HTTP <code>200</code>. Trong 70 yêu cầu hợp lệ đó, 65 yêu cầu chạy bình thường khoảng <code>85–139 ms</code>, chỉ có <strong>5 yêu cầu bị chậm (<code>~345 ms</code>)</strong>. Hãy làm phép tính ngắn trên đúng 5 yêu cầu chậm ấy:</p>
<ul>
<li><strong>Xét riêng 70 yêu cầu hợp lệ (<code>{expected_response:true}</code>):</strong> 5 trong 70 yêu cầu hợp lệ bị chậm — tức <code>5 / 70 = 7,1%</code> (vượt quá 5%) &rarr; mốc phân vị 95 rơi thẳng vào nhóm 5 yêu cầu chậm đó nên <strong><code>p(95) ≈ 346 ms</code> (TRƯỢT <code>&lt; 300 ms</code>)</strong>.</li>
<li><strong>Gộp cả 100 yêu cầu lại:</strong> 30 phản hồi lỗi <code>1 ms</code> đệm vào đầu mảng đã sắp xếp khiến đúng 5 yêu cầu chậm đó chỉ còn chiếm <code>5 / 100 = 5,0%</code> toàn bộ &rarr; mốc phân vị 95 tụt ra khỏi đuôi chậm, rơi về rìa trên của nhóm 65 yêu cầu bình thường còn <strong><code>p(95) ≈ 152 ms</code> (ĐẠT GIẢ <code>&lt; 300 ms</code>!)</strong>.</li>
</ul>
<p>Chính vì thế k6 tự động gắn nhãn <code>expected_response:true</code> (hoặc <code>false</code>) lên mọi yêu cầu HTTP và cho bạn đặt ngưỡng thẳng lên chỉ số con (sub-metric) có sẵn <code>&#39;http_req_duration{expected_response:true}&#39;: [&#39;p(95)&lt;300&#39;]</code>. (Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-4-metric-tag">Bài 3.4</a>, bạn sẽ dùng tiếp đúng cú pháp ngoặc nhọn này với tag tự gắn để đặt ngưỡng riêng từng endpoint như <code>{endpoint:booking}</code> và <code>{endpoint:rooms}</code>.)</p>

<h4>Demo 1: Cổng ngưỡng đổi phán quyết (FAIL &rarr; PASS) trên CÙNG bộ luật — và chứng minh ảo giác lỗi trả nhanh</h4>
<p>Ta chạy minh hoạ cả hai hiện tượng trong <code>chay/perf-3-3-threshold/01-threshold-pass-fail-before-after.mjs</code> đánh vào máy chủ <code>node:http</code> <strong>mô phỏng</strong> tại <code>127.0.0.1:19724</code> (5 luồng công việc song song, 100 yêu cầu mỗi lượt). Cần nói rõ phần nào là giả lập: ở đây không hề có CSDL, index hay connection pool thật — máy chủ chỉ đổi biến <code>serverMode</code> để chèn sẵn độ trễ bằng <code>setTimeout</code> và lỗi HTTP <code>503</code> nhằm minh hoạ cách <strong>ĐÚNG 5 ngưỡng như nhau</strong> tự động lật phán quyết mà không dời cột gôn:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-3-3-threshold/01-threshold-pass-fail-before-after.mjs (đoạn cốt lõi — bộ chấm ngưỡng)</span>
export const P95_THRESHOLD_MS = 300;
export const P99_THRESHOLD_MS = 500;
export const FAIL_RATE_THRESHOLD = 0.01;
export const CHECKS_RATE_THRESHOLD = 0.99;

const checksList = [
  { name: &#96;http_req_duration p(95)&lt;&#36;{P95_THRESHOLD_MS}&#96;, pass: p95All &lt; P95_THRESHOLD_MS, actual: &#96;&#36;{p95All.toFixed(1)}ms&#96; },
  { name: &#96;http_req_duration{expected_response:true} p(95)&lt;&#36;{P95_THRESHOLD_MS}&#96;, pass: p95Ok &lt; P95_THRESHOLD_MS, actual: &#96;&#36;{p95Ok.toFixed(1)}ms&#96; },
  { name: &#96;http_req_duration p(99)&lt;&#36;{P99_THRESHOLD_MS}&#96;, pass: p99All &lt; P99_THRESHOLD_MS, actual: &#96;&#36;{p99All.toFixed(1)}ms&#96; },
  { name: &#96;http_req_failed rate&lt;&#36;{FAIL_RATE_THRESHOLD}&#96;, pass: failRate &lt; FAIL_RATE_THRESHOLD, actual: &#96;&#36;{(failRate * 100).toFixed(2)}%&#96; },
  { name: &#96;checks rate&gt;&#36;{CHECKS_RATE_THRESHOLD}&#96;, pass: checkRate &gt; CHECKS_RATE_THRESHOLD, actual: &#96;&#36;{(checkRate * 100).toFixed(2)}%&#96; },
];
const exitCode = checksList.every((c) =&gt; c.pass) ? 0 : 99;</code></pre>

<p>Chạy Demo 1 trên máy của bạn (Node 22+, không cần cài gói npm nào):</p>
<pre><code class="language-bash">node chay/perf-3-3-threshold/01-threshold-pass-fail-before-after.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Single run (numbers on your machine will differ)
Target: http://127.0.0.1:19724/api/rooms | Closed model: 5 workers x 100 reqs

=== RUN 1: SCRIPTED DEGRADED PROFILE (injected slow tail + 4% HTTP 503) ===
  [FAIL] http_req_duration p(95)&lt;300                              | actual=341.6ms
  [FAIL] http_req_duration{expected_response:true} p(95)&lt;300      | actual=341.7ms
  [PASS] http_req_duration p(99)&lt;500                              | actual=343.0ms
  [FAIL] http_req_failed rate&lt;0.01                                | actual=4.00% (4/100)
  [FAIL] checks rate&gt;0.99                                         | actual=96.00% (96/100)
  =&gt; VERDICT: THRESHOLD CROSSED | k6_equiv_exit_code=99

=== RUN 2: FAST-ERROR TRAP (30% 1ms HTTP 503 + 5/70 slow valid reqs) ===
  [PASS] http_req_duration p(95)&lt;300                              | actual=151.8ms
  [FAIL] http_req_duration{expected_response:true} p(95)&lt;300      | actual=345.8ms
  [PASS] http_req_duration p(99)&lt;500                              | actual=345.8ms
  [FAIL] http_req_failed rate&lt;0.01                                | actual=30.00% (30/100)
  [FAIL] checks rate&gt;0.99                                         | actual=70.00% (70/100)
  =&gt; VERDICT: THRESHOLD CROSSED | k6_equiv_exit_code=99

=== RUN 3: SCRIPTED HEALTHY PROFILE (injected fast path + 0% errors, SAME thresholds) ===
  [PASS] http_req_duration p(95)&lt;300                              | actual=18.2ms
  [PASS] http_req_duration{expected_response:true} p(95)&lt;300      | actual=18.2ms
  [PASS] http_req_duration p(99)&lt;500                              | actual=33.6ms
  [PASS] http_req_failed rate&lt;0.01                                | actual=0.00% (0/100)
  [PASS] checks rate&gt;0.99                                         | actual=100.00% (100/100)
  =&gt; VERDICT: ALL THRESHOLDS PASSED | k6_equiv_exit_code=0

=== SUMMARY COMPARISON ===
Run 1 -&gt; Run 3 (same gate): p95(expected) 341.7ms -&gt; 18.2ms | http_req_failed 4.00% -&gt; 0.00% | exit_code 99 -&gt; 0
Fast-error trap: overall p95=151.8ms vs expected_response:true p95=345.8ms (failed=30.00%)</div>

<p>Hãy đọc kỹ Lượt 2 (Run 2) — chỉ một lần đối chiếu đó đáng giá bằng cả tuần gỡ lỗi production:</p>
<ul>
<li><strong>Lượt 1 &rarr; Lượt 3 (CÙNG bộ ngưỡng, đổi kịch bản giả lập chậm/lỗi sang khoẻ):</strong> Khi chuyển <code>serverMode</code> từ kịch bản chậm/lỗi dựng sẵn (<code>p(95) = 341,7 ms</code>, <code>http_req_failed = 4,00%</code> &rarr; mã thoát <code>99</code>) sang kịch bản khoẻ dựng sẵn (<code>p(95) = 18,2 ms</code>, <code>http_req_failed = 0,00%</code> &rarr; mã thoát <code>0</code>), giữ nguyên bộ ngưỡng cũ khiến mã thoát tự động lật sạch từ <code>99 &rarr; 0</code>. Lưu ý: vì độ trễ và lỗi <code>503</code> đều do <code>setTimeout</code> dựng sẵn, mức giảm <code>341,7 &rarr; 18,2 ms</code> chỉ minh hoạ cách cổng ngưỡng đổi phán quyết, không phải bằng chứng một tối ưu index hay connection pool có tác dụng.</li>
<li><strong>Lượt 2 (Ảo giác lỗi trả nhanh):</strong> Dù 30% yêu cầu chết bằng HTTP 503 VÀ 5 trong 70 yêu cầu hợp lệ chậm <code>~345 ms</code> (<code>5/70 = 7,1%</code> &rarr; <code>p(95)</code> hợp lệ đạt <code>345,8 ms</code>), dòng ngưỡng ngây thơ <code>http_req_duration p(95)&lt;300</code> vẫn in <strong><code>[PASS] actual=151.8ms</code></strong>! Vì sao? Vì 30 mẫu lỗi 1 ms đã pha loãng đúng 5 mẫu hợp lệ chậm xuống chỉ còn <code>5/100 = 5%</code> tổng 100 mẫu. Ngược lại, <code>http_req_duration{expected_response:true} p(95)&lt;300</code> nhìn xuyên qua màn sương ngay lập tức và báo <strong><code>[FAIL] actual=345.8ms</code></strong>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chỉ đặt mỗi <code>http_req_duration: [&#39;p(95)&lt;300&#39;]</code> mà bỏ quên <code>{expected_response:true}</code> và <code>http_req_failed</code>.</strong> Một bản deploy Express bị lỗi trả về ngay <code>502</code>/<code>503</code>/<code>401</code> trong 1 ms có thể kéo <code>http_req_duration p(95)</code> tổng thể <em>nhanh hơn</em> cả máy chủ khoẻ mạnh (Demo 1 Lượt 2: <code>151,8 ms</code> so với độ trễ thật của yêu cầu thành công là <code>345,8 ms</code>!). Luôn ghép ngưỡng độ trễ trên <code>http_req_duration{expected_response:true}</code> cùng cả <code>http_req_failed: [&#39;rate&lt;0.01&#39;]</code> VÀ <code>checks: [&#39;rate&gt;0.99&#39;]</code>.</p></div>

<h3>3. Ngưỡng tỉ lệ lỗi: http_req_failed rate&lt;0.01, expectedStatuses và checks</h3>
<p>Viết <code>http_req_failed: [&#39;rate&lt;0.01&#39;]</code> trông quá đơn giản — &quot;dưới 1% yêu cầu bị lỗi&quot; — cho tới khi bạn đụng hai câu hỏi thực tế ngay trong tuần đầu đi làm:</p>
<ol>
<li><strong>Thứ nhất: coi chừng thang thập phân!</strong> <code>http_req_failed</code> có kiểu <code>Rate</code> chạy từ <code>0.0</code> đến <code>1.0</code>, <strong>KHÔNG PHẢI</strong> <code>0</code> đến <code>100</code>! Nếu lỡ viết <code>&#39;rate&lt;1&#39;</code>, máy hiểu là &quot;dưới 100% bị lỗi&quot; — tức là hệ thống chết tới <strong>99%</strong> mà ngưỡng vẫn báo ĐẠT! Luôn nhớ bảng đổi nhanh: <code>1% = 0.01</code>, <code>0,5% = 0.005</code>, <code>0,1% = 0.001</code>, còn <code>99% = 0.99</code>.</li>
<li><strong>Thứ hai: k6 tính cái gì là &quot;failed&quot; trong <code>http_req_failed</code>?</strong> Mặc định, mọi phản hồi HTTP có mã <code>200</code>–<code>399</code> được coi là <strong>kỳ vọng (expected)</strong> (<code>http_req_failed = 0</code>), còn mọi mã <code>4xx</code>, <code>5xx</code>, quá hạn chờ (timeout), lỗi DNS hay đứt kết nối được coi là <strong>thất bại (failed)</strong> (<code>http_req_failed = 1</code>). Từ đó nảy sinh hai tình huống ngược nhau:
  <ul>
  <li><em>Lỗi nghiệp vụ mềm trả HTTP 200:</em> Nếu Express bắt ngoại lệ rồi trả HTTP <code>200 {&quot;ok&quot;:false,&quot;error&quot;:&quot;DB_TIMEOUT&quot;}</code>, <code>http_req_failed</code> vẫn đứng yên ở <code>0,00%</code>! Bắt buộc phải kèm <code>checks: [&#39;rate&gt;0.99&#39;]</code> để kiểm tra nội dung JSON.</li>
  <li><em>Bài test chủ đích kiểm tra lỗi 4xx (401/404/409 kỳ vọng):</em> Giả sử kịch bản LabFlow cố tình cho nhiều sinh viên đặt trùng một khung giờ để kiểm tra xử lý xung đột (kỳ vọng server trả <code>409 Conflict</code>) hoặc kiểm tra từ chối token hết hạn (<code>401 Unauthorized</code>). Mặc định, k6 gán mọi mã <code>409</code> và <code>401</code> đó vào <code>http_req_failed = 1</code>, làm nổ tung ngưỡng <code>rate&lt;0.01</code>!</li>
  </ul>
</li>
</ol>

<p>Cách xử lý chuẩn trong k6 là dùng <code>http.expectedStatuses(...)</code> — có thể đặt toàn cục bằng <code>http.setResponseCallback(...)</code> ở giai đoạn <code>init</code>, hoặc khoanh gọn cho từng request cụ thể qua tham số <code>responseCallback</code> (nên ưu tiên khoanh theo từng request để không vô tình che giấu lỗi <code>404</code> thật ở các tuyến API khác!):</p>

<pre><code class="language-javascript"><span class="tok-comment">// k6/labflow-expected-statuses.js (minh hoạ — API http.expectedStatuses chính thức của k6)</span>
import http from &#39;k6/http&#39;;
import { check } from &#39;k6&#39;;

<span class="tok-comment">// Chỉ định riêng cho tuyến đặt phòng: 201 (đặt xong) VÀ 409 (trùng lịch) đều là kết quả hợp lệ</span>
const bookingStatuses = http.expectedStatuses(201, 409);

export const options = {
  thresholds: {
    http_req_failed: [&#39;rate&lt;0.01&#39;],
    &#39;http_req_duration{expected_response:true}&#39;: [&#39;p(95)&lt;300&#39;],
    checks: [&#39;rate&gt;0.99&#39;],
  },
};

export default function () {
  <span class="tok-comment">// Tuyến thường: giữ mặc định 200–399 (nếu gặp 404 ở đây SẼ làm tăng http_req_failed!)</span>
  const listRes = http.get(&#39;http://127.0.0.1:3000/api/rooms&#39;);
  check(listRes, { &#39;rooms 200&#39;: (r) =&gt; r.status === 200 });

  <span class="tok-comment">// Tuyến đặt phòng tranh chấp: 201 hoặc 409 đều hợp lệ; lỗi 500/502 vẫn bị bắt chặt!</span>
  const bookRes = http.post(
    &#39;http://127.0.0.1:3000/api/bookings&#39;,
    JSON.stringify({ roomId: &#39;A101&#39;, slot: &#39;09:00&#39; }),
    {
      headers: { &#39;Content-Type&#39;: &#39;application/json&#39; },
      responseCallback: bookingStatuses,
    },
  );
  check(bookRes, { &#39;booking 201 or 409&#39;: (r) =&gt; r.status === 201 || r.status === 409 });
}</code></pre>

<p>Hãy hình dung bộ ngưỡng của bạn như một <strong>lá chắn chất lượng 4 tầng</strong> bảo vệ LabFlow trước mỗi lần phát hành:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · Đủ cỡ mẫu</span><span class="lz-v"><code>&#39;http_reqs{expected_response:true}&#39;: [&#39;count&gt;=300&#39;]</code> (và với mỗi sub-metric gắn tag khác, đặt thêm ngưỡng <code>count</code> trên <code>http_reqs</code> mang đúng tag đó) — Chắc chắn từng nhóm chỉ số con đều thu đủ mẫu, tránh chỉ số rỗng hoặc 10 mẫu thoáng qua tạo niềm tin thống kê giả (quy tắc <code>3/N</code> ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Bài 2.4</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Lỗi tầng HTTP</span><span class="lz-v"><code>http_req_failed: [&#39;rate&lt;0.01&#39;]</code> — Bắt lỗi 5xx sập dịch vụ, 4xx thiếu route, timeout và đứt kết nối (chỉ dùng <code>expectedStatuses</code> cho riêng tuyến có 4xx chủ đích).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Đúng nghiệp vụ</span><span class="lz-v"><code>checks: [&#39;rate&gt;0.99&#39;]</code> — Bắt lỗi mềm trả HTTP 200, danh sách rỗng hoặc JSON lỗi mà <code>http_req_failed</code> bỏ qua.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · Độ trễ đuôi</span><span class="lz-v"><code>&#39;http_req_duration{expected_response:true}&#39;: [&#39;p(95)&lt;300&#39;, &#39;p(99)&lt;500&#39;]</code> — Chốt độ trễ đuôi người dùng cảm nhận chỉ trên các phản hồi hợp lệ, tránh ảo giác lỗi trả nhanh.</span></div>
</div>

<h3>4. Cầu dao dừng sớm: abortOnFail và delayAbortEval</h3>
<p>Tưởng tượng bạn đặt lịch chạy bài <strong>soak test kéo dài 30 phút</strong> vào staging LabFlow, mới chạy được 10 giây thì PostgreSQL cạn kết nối khiến 40% yêu cầu trả về HTTP <code>503</code>. Theo mặc định, ngưỡng bị trượt <strong>không dừng bài chạy</strong> — dù bản chạy cục bộ của k6 vẫn định kỳ đánh giá ngưỡng trong lúc chạy (khoảng mỗi 2 giây), kết quả vẫn chạy tới hết thời lượng rồi mới thoát mã <code>99</code>. Nghĩa là k6 sẽ tiếp tục dội tải vào máy chủ đang hấp hối suốt 29 phút 50 giây còn lại, đốt sạch phút chạy CI runner, làm đầy đĩa log và khiến cả nhóm không dùng được staging!</p>

<p>Hãy liên tưởng <strong><code>abortOnFail: true</code> (ngắt ngay khi trượt ngưỡng)</strong> như <strong>cảm biến báo khói trong bếp quán phở nối thẳng vào van khoá ga tự động</strong>. Thay vì để ca tổng duyệt 30 phút chạy tới hết trong khi bếp đang cháy, ngay khoảnh khắc một ngưỡng khẩn cấp bị phá vỡ trong lượt đánh giá định kỳ của k6, k6 lập tức tắt các VU, chạy nốt <code>teardown()</code> để dọn dữ liệu rồi thoát với mã <strong><code>99</code></strong>.</p>

<p><strong>Khoan đã — còn 10 giây đầu khi bếp mới nhóm lửa thì sao?</strong> Ngay sau khi deploy bản mới lên staging, bộ đệm Redis còn rỗng, Prisma mới mở những kết nối PostgreSQL đầu tiên, còn trình biên dịch JIT của V8/JVM vẫn đang khởi động ấm (warm-up). Năm tới mười yêu cầu đầu tiên thường chậm 250–400 ms rồi mới ổn định về 10 ms. Nếu bạn bật <code>abortOnFail: true</code> mà <em>không</em> có thời gian ân hạn, vài yêu cầu khởi động nguội đó sẽ kích nổ báo khói ngay giây đầu tiên và giết oan một bản build hoàn toàn khoẻ mạnh! Vì vậy k6 luôn đi cặp <code>abortOnFail</code> với <strong><code>delayAbortEval</code> (trì hoãn đánh giá dừng sớm)</strong>, ví dụ <code>&#39;30s&#39;</code> hay <code>&#39;1m&#39;</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// k6/labflow-abort-on-fail.js (minh hoạ — cú pháp đối tượng đầy đủ cho thresholds)</span>
export const options = {
  thresholds: {
    http_req_failed: [
      &#39;rate&lt;0.01&#39;, <span class="tok-comment">// Ngưỡng SLO chặt (không dừng sớm; vẫn chạy hết rồi mới thoát 99)</span>
      {
        threshold: &#39;rate&lt;0.05&#39;, <span class="tok-comment">// Cầu dao thảm hoạ (lỗi từ 5% trở lên)</span>
        abortOnFail: true,
        delayAbortEval: &#39;15s&#39;,  <span class="tok-comment">// Bỏ qua việc kích dừng sớm trong 15 giây đầu</span>
      },
    ],
    &#39;http_req_duration{expected_response:true}&#39;: [
      &#39;p(95)&lt;300&#39;,
      {
        threshold: &#39;p(95)&lt;1000&#39;, <span class="tok-comment">// Trần độ trễ khẩn cấp (từ 1 giây trở lên)</span>
        abortOnFail: true,
        delayAbortEval: &#39;30s&#39;,   <span class="tok-comment">// Đợi cache nguội và pool CSDL ấm máy trước</span>
      },
    ],
  },
};</code></pre>

<p>Ghi nhớ hai điểm tinh tế khi dùng <code>abortOnFail</code> và <code>delayAbortEval</code>:</p>
<ul>
<li><strong><code>delayAbortEval</code> chỉ trì hoãn <em>thời điểm bắt đầu kiểm tra để dừng sớm</em> — nó KHÔNG xoá các mẫu khởi động nguội khỏi chỉ số!</strong> Thời gian chờ phải đủ dài để lượng yêu cầu ở trạng thái ổn định pha loãng nhóm mẫu nguội xuống dưới 5% tổng mẫu (với <code>p(95)</code>) trước lượt kiểm tra dừng sớm đầu tiên.</li>
<li><strong>Luôn đặt cầu dao <code>abortOnFail</code> nới hơn ngưỡng SLO cuối bài:</strong> SLO cuối là <code>p(95)&lt;300</code> / <code>rate&lt;0.01</code>, còn cầu dao dừng sớm đặt ở mức rõ ràng là hỏng nặng như <code>p(95)&lt;1000</code> / <code>rate&lt;0.05</code>. Nếu đặt khít nhau, một gợn chậm nhẹ ở giây 31 sẽ ngắt luôn bài đo mà bạn đang cần đủ dữ liệu để phân tích! Ngoài ra, khi chạy đồng thời rất lớn, gắn <code>abortOnFail: true</code> lên hàng chục ngưỡng sẽ tốn thêm CPU/RAM do k6 phải tính lại liên tục — chỉ nên đặt lên 1–2 cầu dao bảo vệ cấp cao nhất.</li>
</ul>

<h4>Demo 2: Đo thật lợi ích dừng sớm VÀ chứng minh cắt nhầm lúc khởi động nguội</h4>
<p>Trong <code>chay/perf-3-3-threshold/02-abort-on-fail-va-delay-eval.mjs</code>, máy chủ mô phỏng LabFlow cục bộ tại <code>127.0.0.1:19725</code> chạy bốn lượt test 3 giây có kiểm soát (6 VU, chu kỳ soi ngưỡng mỗi 250 ms) phủ cả hai tình huống: sự cố staging chết 40% HTTP 503 (Lượt A &amp; B) và tình huống khởi động nguội chỉ 6 yêu cầu đầu chậm ~260 ms rồi ổn định ở ~8 ms (Lượt C1 &amp; C2):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-3-3-threshold/02-abort-on-fail-va-delay-eval.mjs (đoạn cốt lõi — bộ soi dừng sớm định kỳ)</span>
export const SCHEDULED_DURATION_MS = 3000;
export const ABORT_FAIL_RATE = 0.05;
export const ABORT_P95_MS = 200;
export const WARMUP_DELAY_EVAL_MS = 1800;

const evalTimer = setInterval(() =&gt; {
  if (stopped || !abortOnFail) return;
  const elapsed = performance.now() - runStartMs;
  if (elapsed &lt; delayAbortEvalMs) return; <span class="tok-comment">// Tôn trọng khoảng ân hạn delayAbortEval</span>
  const ev = evaluateThreshold();
  if (ev.breached) {
    stopped = true;
    abortedEarly = true;
  }
}, EVAL_INTERVAL_MS);</code></pre>

<p>Chạy Demo 2 trên máy của bạn:</p>
<pre><code class="language-bash">node chay/perf-3-3-threshold/02-abort-on-fail-va-delay-eval.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Single run (numbers on your machine will differ)
Target: http://127.0.0.1:19725/api/rooms | Closed model: 6 VUs, scheduled=3000ms, eval_tick=250ms

=== RUN A: STAGING OUTAGE (40% 503) — abortOnFail: false ===
  config: abortOnFail=false | delayAbortEval=0ms | scheduled=3000ms
  actual_wall=3002ms | reqs_sent=480 | aborted_early=false | teardown_cleanup=OK
  final_metric: http_req_failed=40.00% (limit &lt;5.0%) -&gt; k6_equiv_exit_code=99

=== RUN B: STAGING OUTAGE (40% 503) — abortOnFail: true, delayAbortEval: 500ms ===
  config: abortOnFail=true | delayAbortEval=500ms | scheduled=3000ms
  actual_wall=503ms | reqs_sent=84 | aborted_early=true | teardown_cleanup=OK
  abort_trigger: http_req_failed=39.74% (limit &lt;5.0%) at t=502ms
  final_metric: http_req_failed=39.29% (limit &lt;5.0%) -&gt; k6_equiv_exit_code=99

=== RUN C1: COLD-START WARMUP — abortOnFail: true, NO delayAbortEval (0ms) [TRAP] ===
  config: abortOnFail=true | delayAbortEval=0ms | scheduled=3000ms
  actual_wall=504ms | reqs_sent=54 | aborted_early=true | teardown_cleanup=OK
  abort_trigger: http_req_duration p(95)=261.9ms (limit &lt;200ms) at t=501ms
  final_metric: http_req_duration p(95)=261.9ms (limit &lt;200ms) -&gt; k6_equiv_exit_code=99

=== RUN C2: COLD-START WARMUP — abortOnFail: true, delayAbortEval: 1800ms [FIXED] ===
  config: abortOnFail=true | delayAbortEval=1800ms | scheduled=3000ms
  actual_wall=3007ms | reqs_sent=546 | aborted_early=false | teardown_cleanup=OK
  final_metric: http_req_duration p(95)=9.9ms (limit &lt;200ms) -&gt; k6_equiv_exit_code=0

=== SUMMARY COMPARISON ===
Outage fail-fast (A -&gt; B): wall 3002ms -&gt; 503ms | reqs hammered 480 -&gt; 84 (82.5% fewer wasted reqs) | both exit 99
Cold-start guard (C1 -&gt; C2): aborted_early true (exit 99) -&gt; aborted_early false (exit 0)</div>

<p>Nhìn bốn lượt đo cạnh nhau là thấy ngay hai mặt của đồng xu:</p>
<ul>
<li><strong>Lượt A &rarr; Lượt B (Cứu staging khi sập):</strong> Bật <code>abortOnFail: true</code> cắt thời gian chạy từ <strong><code>3002 ms &rarr; 503 ms</code></strong> và giảm lượng tải rác nện vào máy chủ đang chết từ <strong><code>480 &rarr; 84</code> yêu cầu (giảm <code>82,5%</code> yêu cầu thừa!)</strong>, vẫn kịp chạy <code>teardown_cleanup=OK</code> và trả đúng mã thoát <code>99</code>. Lưu ý thời điểm cắt phụ thuộc lúc lỗi bắt đầu xảy ra, khoảng <code>delayAbortEval</code> và chu kỳ kiểm chứ <em>không</em> tỉ lệ theo độ dài bài chạy: với bài soak test 20 phút, nếu lỗi có ngay từ đầu và bạn đặt <code>delayAbortEval: &#39;30s&#39;</code> thì k6 sẽ cắt sau khoảng 30 giây, đỡ được khoảng 19,5 phút chạy runner và tải thừa vào staging.</li>
<li><strong>Lượt C1 &rarr; Lượt C2 (Chặn cắt nhầm khi khởi động nguội):</strong> Dù máy chủ hoàn toàn khoẻ mạnh sau đúng 6 yêu cầu đầu (độ trễ ổn định cuối bài <code>p(95) = 9,9 ms</code>!), Lượt C1 không có <code>delayAbortEval</code> kiểm ở mốc <code>t = 501 ms</code> (mới có 54 mẫu nên 6/54 = 11,1% &gt; 5% là mẫu nguội) và <strong>cắt nhầm báo lỗi giả (<code>exit 99</code>)</strong>. Thêm <code>delayAbortEval: 1800ms</code> ở Lượt C2 giúp tích luỹ đủ mẫu ổn định trước (546 mẫu, 6/546 = 1,1% &lt; 5%), nên dịch vụ khoẻ vượt qua sạch sẽ với <code>p(95) = 9,9 ms</code> và <code>exit 0</code>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bật <code>abortOnFail: true</code> trên ngưỡng độ trễ chặt mà quên <code>delayAbortEval</code> (hoặc đặt <code>delayAbortEval</code> quá ngắn).</strong> Vì k6 tính phân vị cộng dồn từ mốc <code>t = 0</code>, soi <code>p(95)</code> ngay trong lúc khởi động nguội sẽ tạo ra các bản dựng CI đỏ chập chờn dù API vẫn khoẻ (Demo 2 Lượt C1: <code>p(95) = 261,9 ms &rarr; exit 99</code> so với trạng thái thật của Lượt C2 là <code>9,9 ms &rarr; exit 0</code>). Luôn đi kèm <code>delayAbortEval</code> đủ rộng — và nhớ rằng <code>delayAbortEval</code> sẽ bị bỏ qua im lặng nếu bạn quên bật <code>abortOnFail: true</code>!</p></div>

<h3>5. Mã thoát khác 0 để CI bắt lỗi (0, 99, 107, 108) và bẫy nuốt mã trong shell</h3>
<p>Máy chạy CI/CD (GitHub Actions, GitLab CI, Jenkins) <strong>không</strong> đọc biểu đồ đẹp hay đếm dấu <code>✗</code> màu đỏ trên màn hình terminal. Tín hiệu duy nhất có tính toàn cầu để quyết định một bước pipeline xanh hay đỏ là <strong>mã thoát tiến trình của hệ điều hành (OS exit code — <code>$?</code>)</strong>: <code>0</code> là thành công, mọi số nguyên khác 0 (<code>1</code>–<code>255</code>) là thất bại.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-6-4-ma-thoat-dieu-kien">Linux &amp; Bash 6.4 — Mã thoát, điều kiện và case</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-2-4-buoc-ma-thoat">GitHub Actions 2.4 — Bước, mã thoát, và cái cờ giấu mất cú hỏng</a>: hai bài đó đã dạy cách shell đọc <code>$?</code>, vì sao đường ống (pipe) mặc định chỉ lấy mã thoát của lệnh cuối cùng nếu thiếu <code>pipefail</code>, và cách CI đánh đỏ bước chạy khi mã thoát khác 0. <em>Nhắc nhanh:</em> mã <code>0</code> = xanh, khác 0 = đỏ.</p></div>
<p>Ở đây ta đi sâu vào <strong>bảng mã thoát riêng của Grafana k6</strong> và cách giữ nguyên mã <code>99</code> đi trọn qua shell tới cổng CI (cách viết trọn tệp workflow GitHub Actions và xử lý nhiễu runner sẽ học ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Bài 4.5</a>).</p>

<p>Grafana k6 không chỉ trả một mã lỗi chung chung là <code>1</code> — nó trả các mã thoát riêng biệt để pipeline CI hoặc bot cảnh báo phân biệt ngay đâu là <em>API bị chậm/lỗi</em> và đâu là <em>lỗi gõ sai mã kịch bản test</em>:</p>

<table>
<thead>
<tr><th>Mã thoát k6</th><th>Ý nghĩa chính thức</th><th>Khi nào xảy ra</th><th>CI / kỹ sư trực nên làm gì</th></tr>
</thead>
<tbody>
<tr><td><strong><code>0</code></strong></td><td>Success (Thành công)</td><td>Kịch bản chạy xong sạch và <strong>mọi</strong> ngưỡng đều đạt (hoặc không khai báo ngưỡng nào!)</td><td>Đánh dấu cổng hiệu năng XANH; cho phép merge/deploy</td></tr>
<tr><td><strong><code>99</code></strong></td><td><code>ThresholdsHaveFailed</code> (Trượt ngưỡng)</td><td>Ít nhất một ngưỡng bị vượt (dù chạy hết giờ HAY bị dừng sớm bởi <code>abortOnFail: true</code>)</td><td><strong>Chặn PR/deploy!</strong> So <code>summary.json</code> với mốc chuẩn và truy tìm chỗ chậm trong API</td></tr>
<tr><td><strong><code>107</code></strong></td><td><code>ScriptException</code> (Ngoại lệ làm hỏng cả lần chạy)</td><td>Ngoại lệ nghiêm trọng làm sập toàn bộ phiên chạy (vd lỗi cú pháp kịch bản, hoặc ngoại lệ không được bắt trong <code>init</code>, <code>setup()</code>, <code>teardown()</code>)</td><td>Sửa lỗi cú pháp hoặc ngoại lệ ở <code>init</code>/<code>setup()</code>/<code>teardown()</code> của kịch bản k6 trước khi chạy lại</td></tr>
<tr><td><strong><code>108</code></strong></td><td><code>ScriptAborted</code> (Chủ động ngắt bằng mã)</td><td>Kịch bản gọi tường minh <code>exec.test.abort(&#39;lý do&#39;)</code> từ module <code>k6/execution</code> (vd staging chưa sẵn sàng)</td><td>Đọc thông điệp ngắt; kiểm tra môi trường staging hoặc điều kiện tiên quyết trước khi chạy lại</td></tr>
</tbody>
</table>

<div class="callout warn"><p><strong>Cẩn thận — lỗi JS không bắt trong hàm <code>default</code> của VU KHÔNG làm k6 thoát <code>107</code>!</strong> Nếu trong <code>export default function ()</code> xảy ra <code>TypeError</code> hoặc gọi <code>res.json()</code> trần trên HTML <code>502</code>, k6 chỉ ghi log ngoại lệ, dừng đúng iteration đó và tiếp tục chạy phần còn lại. Chỉ dựa vào ngưỡng <code>checks</code> hay ngưỡng số mẫu <strong>không</strong> bảo đảm bắt được lỗi này: nếu ngoại lệ ném ra <em>trước</em> khi tới <code>check()</code> thì iteration đó không ghi mẫu check nào (nên <code>rate</code> của <code>checks</code> vẫn có thể là 100%), bộ đếm <code>iterations</code> vẫn tính cả iteration bị ném lỗi, còn <code>count&gt;=300</code> vẫn đạt khi bài chạy đủ nhiều request khác — kết quả là ngoại lệ chỉ hiện trong log và k6 vẫn có thể thoát mã <strong><code>0</code></strong>! Để <code>checks: [&#39;rate&gt;0.99&#39;]</code> thấy được lỗi, hãy gọi <code>check()</code> cho mã trạng thái <em>trước</em> khi parse, đồng thời bọc phần parse/xử lý trong <code>try/catch</code> rồi ghi một thất bại vào check — ví dụ <code>catch (e) { check(null, { &#39;no script error&#39;: () =&gt; false }); }</code>.</p></div>

<p>Vì mã thoát <code>99</code> là sợi dây nối duy nhất giữa k6 và CI, <strong>ba lỗi shell âm thầm</strong> sau đây sẽ vô hiệu hoá hoàn toàn cổng hiệu năng dù bạn viết <code>thresholds</code> chuẩn tới đâu:</p>
<ol>
<li><strong>Dùng đường ống (pipe) mà quên <code>set -o pipefail</code>:</strong> Gõ <code>k6 run k6/labflow-thresholds.js | tee k6-report.txt</code> trong shell mặc định sẽ trả mã thoát của <code>tee</code> (bằng <code>0</code> vì ghi tệp xong!) — nuốt sạch mã <code>99</code> của k6!</li>
<li><strong>Để sót cờ <code>--no-thresholds</code> hoặc <code>|| true</code> trong lệnh CI:</strong> Lập trình viên hay thêm <code>--no-thresholds</code> lúc gỡ lỗi cục bộ (hoặc thêm <code>|| true</code> để bước sau kịp tải báo cáo lên artifact) rồi quên gỡ. Kết quả là k6 tắt chấm ngưỡng và thoát <code>0</code> mọi lần. (Trong GitHub Actions, hãy tải artifact ở bước riêng gắn <code>if: always()</code> thay vì viết <code>|| true</code>!)</li>
<li><strong>Bọc k6 trong một script shell nhưng không giữ <code>$?</code>:</strong> Nếu script chạy <code>k6 run ...</code> rồi chạy tiếp <code>echo &quot;Xong!&quot;</code> mà thiếu <code>set -e</code> (hoặc không lưu <code>rc=$?</code>), cả script sẽ thoát theo mã của lệnh <code>echo</code> (tức <code>0</code>)!</li>
</ol>

<pre><code class="language-bash"><span class="tok-comment"># Minh hoạ — lệnh shell hỏng vs. lệnh shell an toàn cho CI (workflow GitHub Actions đầy đủ ở Bài 4.5)</span>

<span class="tok-comment"># HỎNG: tee thoát 0 kể cả khi k6 thoát 99 -&gt; CI báo XANH GIẢ!</span>
k6 run k6/labflow-thresholds.js | tee k6-output.txt

<span class="tok-comment"># AN TOÀN: bật pipefail VÀ xuất thêm tệp JSON tóm tắt để bước if: always() lưu artifact</span>
set -euo pipefail
k6 run --summary-export=k6-summary.json k6/labflow-thresholds.js | tee k6-output.txt</code></pre>

<h4>Demo 3: Kiểm chứng thật cách bash/pipe xử lý mã thoát (0, 99, 107, 108) và bẫy nuốt mã</h4>
<p>Trong <code>chay/perf-3-3-threshold/03-exit-code-ci-gate.mjs</code>, một máy chủ mô phỏng chạy cục bộ ở <code>127.0.0.1:19726</code> trong khi tiến trình worker Node <strong>giả lập</strong> các mã thoát của k6 (<code>0</code>, <code>99</code>, <code>107</code>, <code>108</code>) bằng lời gọi <code>process.exit(...)</code> viết cứng — demo không chạy nhị phân <code>k6</code> nên không chứng minh bản thân k6 trả các mã này. <strong>Phần được kiểm chứng thật</strong> là cách <code>/bin/bash</code>, đường ống (<code>| cat</code>), <code>set -o pipefail</code> và mã thoát <code>$?</code> của hệ điều hành giữ nguyên hay nuốt mất các mã đó ra sao:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-3-3-threshold/03-exit-code-ci-gate.mjs (đoạn cốt lõi — mã thoát của tiến trình con)</span>
export const CI_FAIL_RATE_LIMIT = 0.01;
if (noThresholds) process.exit(0);                <span class="tok-comment">// --no-thresholds vô hiệu hoá cổng!</span>
if (rate &gt;= CI_FAIL_RATE_LIMIT) process.exit(99); <span class="tok-comment">// Mã 99 của k6: ThresholdsHaveFailed</span>
process.exit(0);                                  <span class="tok-comment">// Mọi ngưỡng đều đạt</span></code></pre>

<p>Chạy Demo 3 trên máy của bạn:</p>
<pre><code class="language-bash">node chay/perf-3-3-threshold/03-exit-code-ci-gate.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v26.8.1, mã thoát tiến trình con &amp; bash thật — thời gian có thể khác trên máy bạn nhưng mã thoát hoàn toàn tất định):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Worker simulates k6 codes; real /bin/bash &amp; OS $? handling
Target: http://127.0.0.1:19726/api/check | Threshold: http_req_failed rate&lt;0.01

=== CASE 1: Healthy API (0% fail) — direct CI step ===
  shell_cmd : node &quot;03-exit-code-ci-gate.mjs&quot; --worker --mode=pass
  last_log  : [worker] ALL THRESHOLDS PASSED -&gt; exiting 0
  os_exit=$? : 0  =&gt; CI sees: GREEN (PASS)

=== CASE 2: Degraded API (20% 500) — direct CI step (threshold fails) ===
  shell_cmd : node &quot;03-exit-code-ci-gate.mjs&quot; --worker --mode=breach
  last_log  : [worker] THRESHOLD CROSSED: http_req_failed rate&lt;0.01 -&gt; exiting 99
  os_exit=$? : 99  =&gt; CI sees: RED (BLOCK MERGE/DEPLOY)

=== CASE 3: PIPE TRAP — degraded API piped to cat WITHOUT pipefail (like k6 | tee) ===
  shell_cmd : node &quot;03-exit-code-ci-gate.mjs&quot; --worker --mode=breach | cat
  last_log  : [worker] THRESHOLD CROSSED: http_req_failed rate&lt;0.01 -&gt; exiting 99
  os_exit=$? : 0  =&gt; CI sees: GREEN (PASS)

=== CASE 4: PIPE FIX — set -o pipefail preserves k6 exit code 99 through pipe ===
  shell_cmd : set -o pipefail; node &quot;03-exit-code-ci-gate.mjs&quot; --worker --mode=breach | cat
  last_log  : [worker] THRESHOLD CROSSED: http_req_failed rate&lt;0.01 -&gt; exiting 99
  os_exit=$? : 99  =&gt; CI sees: RED (BLOCK MERGE/DEPLOY)

=== CASE 5: FLAG TRAP — degraded API run with --no-thresholds ===
  shell_cmd : node &quot;03-exit-code-ci-gate.mjs&quot; --worker --mode=breach --no-thresholds
  last_log  : [worker] Threshold evaluation DISABLED (--no-thresholds) -&gt; exiting 0
  os_exit=$? : 0  =&gt; CI sees: GREEN (PASS)

=== CASE 6: Simulated k6 fatal script exception (107) vs test.abort() (108) — bash exit capture ===
  shell_cmd : node &quot;03-exit-code-ci-gate.mjs&quot; --worker --mode=script-exception; ec107=$?; node &quot;03-exit-code-ci-gate.mjs&quot; --worker --mode=test-abort; ec108=$?; echo &quot;captured: script_exception=$ec107, test_abort=$ec108&quot;; exit $ec108
  last_log  : captured: script_exception=107, test_abort=108
  os_exit=$? : 108  =&gt; CI sees: RED (BLOCK MERGE/DEPLOY)

=== EXIT CODE SUMMARY ===
Pass=0 | Breach=99 | Pipe_NO_pipefail=0 (SWALLOWED!) | Pipe_WITH_pipefail=99 | NoThresholds=0 (DISABLED!) | ScriptAbort=108</div>

<p>Nhìn Case 3 đối chiếu thẳng với Case 4 trong output bash thật ở trên: tiến trình con in ra ĐÚNG CÙNG MỘT DÒNG BÁO ĐỘNG — <code>THRESHOLD CROSSED: http_req_failed rate&lt;0.01 -&gt; exiting 99</code> — vậy mà ở Case 3 khi thiếu <code>set -o pipefail</code>, shell vẫn trả về <strong><code>os_exit=$? : 0 =&gt; CI sees: GREEN (PASS)</code></strong>! Chỉ cần thêm <code>set -o pipefail</code> ở Case 4 là hệ điều hành lập tức giữ nguyên <strong><code>os_exit=$? : 99 =&gt; CI sees: RED (BLOCK MERGE/DEPLOY)</code></strong>. Còn ở Case 6, worker tự gọi <code>process.exit(107)</code> và <code>process.exit(108)</code> để giả lập mã lỗi nghiêm trọng và mã ngắt chủ động của k6, qua đó kiểm chứng thật cách bash bắt và truyền tiếp các mã thoát khác 0 qua <code>$?</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nối ống <code>k6 run ... | tee report.txt</code> mà quên <code>set -o pipefail</code> (hoặc để sót <code>--no-thresholds</code> / <code>|| true</code> trong CI).</strong> Demo 3 Case 3 và Case 5 vừa chứng minh nhật ký terminal có thể hét to &quot;THRESHOLD CROSSED -&gt; exiting 99&quot; nhưng CI vẫn nhận mã thoát <code>0</code> và cho merge bản lỗi! Trước khi tin vào bất kỳ cổng CI mới nào, hãy cố tình đặt một ngưỡng bất khả thi (như <code>p(95)&lt;1</code>) một lần để tự mắt thấy pipeline thật sự báo ĐỎ.</p></div>

<div class="note-ct"><strong>Chuyện thật trên cuongthai.com &amp; LabFlow:</strong> Ba bài học vận hành thật của cuongthai.com giải thích rõ vì sao cổng threshold + mã thoát khác 0 tối quan trọng ngay cả trên một VPS 6 GB. Ngày <strong>02/07/2026</strong>, một bản dựng thiếu tuyến <code>/api/v1/gifs</code> lên production và trả <code>404</code> &rarr; cửa kiểm smoke sau deploy chặn mọi <code>404</code> chính là tư duy <code>http_req_failed: [&#39;rate==0&#39;]</code> trên các route cốt lõi. Ngày <strong>18/08/2026</strong>, build nhầm Dockerfile Alpine/musl khiến Prisma sập và API chết <code>502</code> khoảng 7 phút &rarr; một bước smoke k6 trước khi tráo container gắn <code>http_req_failed: [{ threshold: &#39;rate&lt;0.05&#39;, abortOnFail: true }]</code> sẽ chặn đứng bản dựng đó trong vài giây với mã thoát <code>99</code>. Và đừng quên <strong>Cloudflare cắt mọi request quá ~100–125 giây (lỗi 524)</strong>: mọi endpoint bị chậm dần dưới tải phải bị cổng threshold bắt lại từ lâu trước khi người dùng thật nhìn thấy màn hình <code>524</code>!</div>

<h3>6. Tình huống &quot;Nếu… thì sao?&quot;, sự cố thật và góc kẻ xấu</h3>
<p>Rèn phản xạ với ba tình huống &quot;Nếu… thì sao?&quot; rất hay đụng khi đi làm:</p>
<ol>
<li><strong>Nếu một chỉ số không nhận được mẫu nào trong suốt bài chạy thì sao (ví dụ gõ nhầm chữ hoa <code>&#39;http_req_duration{expected_response:TRUE}&#39;</code> hoặc một nhánh điều kiện không bao giờ chạy tới)?</strong> Khi chỉ số con có 0 mẫu, giá trị tổng hợp rỗng/0 có thể dễ dàng thoả mãn <code>p(95)&lt;300</code> và lặng lẽ báo ĐẠT GIẢ! Lưu ý: đặt <code>http_reqs: [&#39;count&gt;=300&#39;]</code> trần sẽ <strong>không</strong> chặn được lỗi này, vì nó đếm <em>mọi</em> request nên vẫn đạt ngay cả khi <code>{expected_response:TRUE}</code> rỗng. Cách phòng đúng là đặt ngưỡng số mẫu trên <code>http_reqs</code> mang <strong>đúng bộ lọc tag đó</strong> — ví dụ <code>&#39;http_reqs{expected_response:true}&#39;: [&#39;count&gt;=300&#39;]</code>, và với mỗi sub-metric gắn tag khác (như <code>{endpoint:booking}</code>) cũng đặt ngưỡng <code>count</code> trên <code>http_reqs</code> cùng tag — đồng thời chạy nháp cục bộ để kiểm từng dòng ngưỡng trong bảng tóm tắt đều có số liệu thật khác 0.</li>
<li><strong>Nếu <code>abortOnFail: true</code> ngắt bài test ở giây thứ 20 — <code>teardown(data)</code> có còn chạy để xoá dữ liệu test của LabFlow không?</strong> Có: khi ngưỡng kích dừng sớm, k6 dừng pha chạy VU một cách gọn gàng, vẫn chạy <code>teardown(data)</code> để dọn sạch bản ghi đã tạo, in bảng tóm tắt phần đã đo kèm dấu <code>✗</code> ở ngưỡng vi phạm và thoát mã <strong><code>99</code></strong> (vẫn là <code>99</code>, KHÔNG phải <code>108</code> — mã <code>108</code> chỉ dùng khi mã JS gọi tường minh <code>exec.test.abort()</code>).</li>
<li><strong>Nếu muốn tải tệp <code>k6-summary.json</code> lên làm artifact CI kể cả khi k6 thoát <code>99</code> thì sao?</strong> Tuyệt đối không gắn <code>|| true</code> sau lệnh <code>k6 run</code>! Hãy để <code>k6 run --summary-export=k6-summary.json ...</code> thoát đúng mã <code>99</code> để đánh đỏ job, rồi đặt bước tải artifact riêng ngay phía sau với điều kiện <code>if: always()</code> của GitHub Actions để vừa chặn merge vừa giữ lại đầy đủ báo cáo cho đội gỡ lỗi (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Bài 4.5</a>).</li>
</ol>

<p><strong>Sự cố thật củng cố kỷ luật đặt ngưỡng chặn tự động:</strong></p>
<ul>
<li><strong>Cloudflare (18/11/2025, postmortem chính thức):</strong> Thay đổi quyền trên CSDL ClickHouse khiến tệp cấu hình Bot Management phình gần gấp đôi, vượt trần cấp phát trước 200 feature trong proxy lõi FL2 và gây lỗi 5xx diện rộng từ 11:20 UTC tới khi hồi phục hoàn toàn lúc 17:06 UTC. Bài học kỹ thuật ánh xạ thẳng sang threshold: mọi cổng kiểm tự động phải có ngưỡng giới hạn số học rõ ràng và chặn triển khai bằng mã lỗi khác 0 ngay khi vượt ngưỡng, không tin mù vào dữ liệu do chính hệ thống sinh ra.</li>
<li><strong>CrowdStrike (19/07/2024, báo cáo nguyên nhân chính thức 06/08/2024 &amp; ước tính của Microsoft 8,5 triệu máy Windows):</strong> Bản cập nhật nội dung Channel File 291 được đẩy ra mà thiếu kiểm biên và thiếu phát hành từng bước có cổng chặn, làm hàng triệu máy treo màn hình xanh. Các cổng đạt/không đạt tự động có mã thoát cứng trước mỗi chặng phát hành sinh ra chính để ngăn một thay đổi hỏng lọt thẳng từ staging sang production.</li>
<li><strong>cuongthai.com (02/07/2026 &amp; 18/08/2026):</strong> Lỗi thiếu route <code>404</code> và nhầm ảnh Alpine/glibc chết <code>502</code> ~7 phút đều khẳng định &quot;Docker build xanh&quot; là vô nghĩa nếu thiếu một cổng kiểm runtime trả mã khác 0 khi ngưỡng bị phá.</li>
</ul>

<p><strong>Góc kẻ xấu &amp; điểm mù bảo mật — ngưỡng yếu tạo kẽ hở ở đâu (và cách phòng):</strong></p>
<ul>
<li><strong>Che giấu sự cố quá tải/DoS sau lỗi trả nhanh hoặc giá trị trung bình:</strong> Khi kẻ tấn công đẩy truy vấn nặng vào một tuyến API trong khi tầng giới hạn tốc độ (rate limiter) trả <code>429</code>/<code>503</code> trong 1 ms cho các yêu cầu khác, ngưỡng <code>avg</code> hay <code>http_req_duration</code> không lọc có thể trông &quot;rất khoẻ&quot; trong khi người dùng thật bị treo timeout (Demo 1 Lượt 2). <em>Cách phòng:</em> luôn chốt ngưỡng <code>p(95)</code>/<code>p(99)</code> trên <code>http_req_duration{expected_response:true}</code> đi kèm <code>http_req_failed</code> và <code>checks</code>.</li>
<li><strong>Âm thầm nới lỏng ngưỡng trong Pull Request:</strong> Dưới áp lực deadline (hoặc từ một PR đáng ngờ), ai đó sửa <code>p(95)&lt;300</code> thành <code>p(95)&lt;3000</code> hoặc chèn <code>--no-thresholds</code> sẽ biến một pha tụt hiệu năng nặng thành dấu tích xanh trên CI. <em>Cách phòng:</em> bảo vệ thư mục kịch bản <code>k6/</code> bằng luật duyệt <code>CODEOWNERS</code> (xem <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1 — Cổng chất lượng và ruleset</a>) và cấm tuyệt đối <code>--no-thresholds</code> hay <code>|| true</code> trong workflow CI. Nhớ ranh giới pháp lý từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>: chỉ chạy load test lên hệ thống của mình hoặc có văn bản đồng ý (mọi demo trong bài chỉ gọi <code>127.0.0.1</code>).</li>
</ul>

<h3>7. Ở công ty làm thế nào</h3>
<p>Ở nhiều đội backend/SRE, bộ ngưỡng k6 được vận hành theo năm thông lệ rõ ràng:</p>
<ol>
<li><strong>Ngưỡng rút từ SLO và nằm chung Git với mã nguồn API:</strong> Các con số như <code>p(95)&lt;300</code> hay <code>rate&lt;0.01</code> không do một cá nhân nghĩ đại — chúng đi ra từ SLO và Bản cam kết đo (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Bài 2.4</a>), được Tech Lead duyệt và lưu trong kho Git để mọi lần nới/siết ngưỡng đều có lịch sử commit và lý do rõ ràng.</li>
<li><strong>Thiết kế ngưỡng hai tầng (Cổng SLO chặt + Cầu dao <code>abortOnFail</code> nới hơn):</strong> Đội luôn ghép một ngưỡng SLO cuối bài (vd <code>p(95)&lt;300</code>, <code>rate&lt;0.01</code>) với một cầu dao dừng sớm khẩn cấp (vd <code>p(95)&lt;1200</code>, <code>rate&lt;0.05</code>, <code>abortOnFail: true</code>, <code>delayAbortEval: &#39;30s&#39;</code>) để vừa bảo vệ staging khi sập nặng vừa không cắt ngang các ca đo mấp mé cần lấy số liệu phân tích.</li>
<li><strong>Thử làm cổng CI ĐỎ trước khi tin nó XANH (kiểm thử ngược cổng):</strong> Khi mới nối k6 vào CI, commit thử đầu tiên cố tình đặt ngưỡng bất khả thi (như <code>p(95)&lt;1</code>) để xác nhận chắc chắn mã thoát <code>99</code> làm PR báo ĐỎ và chặn merge — bắt ngay lỗi thiếu <code>set -o pipefail</code> hoặc sót <code>|| true</code> từ ngày đầu tiên.</li>
<li><strong>Tách ngưỡng smoke (mỗi PR) khỏi ngưỡng tải đầy đủ (chạy staging theo lịch):</strong> Máy runner dùng chung của CI hay bị nhiễu (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Bài 4.5</a>), nên smoke test trên từng PR siết chặt <code>http_req_failed == 0</code> và <code>checks == 100%</code> với trần độ trễ rộng tay hơn, còn bộ ngưỡng <code>p(95)</code>/<code>p(99)</code> khắt khe chạy trên staging riêng theo lịch hoặc trước mỗi bản phát hành.</li>
<li><strong>Không bao giờ nuốt mã <code>99</code> chỉ để lấy báo cáo — tách bước báo cáo bằng <code>if: always()</code>:</strong> k6 chạy kèm <code>--summary-export=summary.json</code>, rồi một bước CI riêng gắn <code>if: always()</code> tải tệp JSON lên và bình luận bảng so sánh trước/sau vào PR — giúp dev biết ngay <em>vì sao</em> đỏ mà vẫn giữ nguyên trạng thái chặn merge.</li>
</ol>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chốt số SLO trước khi chạy</div><div class="lz-nsub">Khai báo <code>p(95)</code>/<code>p(99)</code> trên <code>{expected_response:true}</code>, <code>http_req_failed</code>, <code>checks</code> và cỡ mẫu tối thiểu <code>http_reqs</code> trên đúng các bộ lọc tag từ Test Charter.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Gắn cầu dao <code>abortOnFail</code> + <code>delayAbortEval</code></div><div class="lz-nsub">Bảo vệ staging và phút CI trước sự cố sập 40% mà không cắt nhầm trong lúc khởi động nguội.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Giữ trọn mã thoát <code>99</code> tới cổng CI</div><div class="lz-nsub">Bật <code>set -euo pipefail</code>, cấm <code>--no-thresholds</code> / <code>|| true</code> và thử cố tình phá ngưỡng để xác nhận CI báo ĐỎ.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">So trước/sau trên CÙNG bộ ngưỡng</div><div class="lz-nsub">Sửa nút thắt, chạy lại giữ nguyên ngưỡng cũ tới khi mã thoát lật <code>99 &rarr; 0</code> rồi đính kèm báo cáo vào PR.</div></div></div>
</div>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>[Thực tập sinh / Fresher] &quot;Trong k6, em biến <code>http_req_duration</code> và <code>http_req_failed</code> thành cổng đạt/không đạt tự động cho CI như thế nào, và lỗi gì rất hay gặp với biểu thức <code>rate&lt;1</code>?&quot;</strong><br>
<em>Câu trả lời mẫu:</em> Em khai báo đối tượng <code>thresholds</code> trong <code>export const options</code> — ví dụ <code>&#39;http_req_duration{expected_response:true}&#39;: [&#39;p(95)&lt;300&#39;]</code>, <code>http_req_failed: [&#39;rate&lt;0.01&#39;]</code> và <code>checks: [&#39;rate&gt;0.99&#39;]</code>. Khi bất kỳ ngưỡng nào bị vượt, k6 thoát với mã <code>99</code> để CI đánh đỏ job. Lỗi kinh điển của người mới là viết <code>rate&lt;1</code> vì tưởng là &quot;dưới 1%&quot; — thật ra kiểu <code>Rate</code> của k6 chạy từ <code>0.0</code> đến <code>1.0</code>, nên <code>rate&lt;1</code> nghĩa là &quot;dưới 100%&quot;, hệ thống lỗi tới 99% vẫn vượt qua!<br>
<em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Đã có <code>http_req_failed: [&#39;rate&lt;0.01&#39;]</code> rồi, sao còn phải thêm <code>checks: [&#39;rate&gt;0.99&#39;]</code>?&quot; &rarr; Vì <code>http_req_failed</code> chỉ đếm lỗi mạng và mã ngoài dải 2xx/3xx; nếu backend lỗi nghiệp vụ nhưng vẫn trả HTTP <code>200 {&quot;ok&quot;:false}</code> thì <code>http_req_failed</code> vẫn là <code>0%</code>, chỉ ngưỡng <code>checks</code> mới bắt được.<br>
<em>Lỗi trả lời hay gặp:</em> Tưởng <code>check()</code> tự làm CI đỏ, hoặc nhầm thang thập phân <code>0.01</code> với con số phần trăm <code>1</code>.</li>

<li><strong>[Junior · 1–2 năm] &quot;Giải thích tác dụng của <code>abortOnFail</code> và <code>delayAbortEval</code> trong ngưỡng k6. Khi nào bật <code>abortOnFail</code> lại phản tác dụng?&quot;</strong><br>
<em>Câu trả lời mẫu:</em> Mặc định ngưỡng bị trượt không dừng bài chạy: dù bản chạy cục bộ của k6 vẫn đánh giá ngưỡng định kỳ trong lúc chạy (khoảng mỗi 2 giây), kết quả vẫn chạy tới hết thời lượng rồi mới thoát mã <code>99</code>. Bật <code>abortOnFail: true</code> yêu cầu k6 dừng lập tức ngay khi một lượt đánh giá định kỳ thấy ngưỡng bị vượt (vẫn chạy <code>teardown()</code> và thoát mã <code>99</code>), giúp tiết kiệm phút CI và không dội tải tiếp vào staging đang sập. Nó phản tác dụng nếu bật mà thiếu <code>delayAbortEval</code> (hoặc đặt ngưỡng quá sát) vì vài giây đầu khi cache nguội, pool CSDL mới mở hay JIT chưa ấm sẽ đẩy <code>p(95)</code> cộng dồn vượt trần và làm ngắt nhầm một bản build khoẻ mạnh.<br>
<em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Đặt <code>delayAbortEval: &#39;30s&#39;</code> có loại bỏ dữ liệu 30 giây đầu khỏi phép tính <code>p(95)</code> cuối bài không?&quot; &rarr; Không ạ! Nó chỉ trì hoãn <em>thời điểm bắt đầu xét dừng sớm</em>; mọi mẫu từ mốc <code>t = 0</code> vẫn nằm nguyên trong thống kê cộng dồn.<br>
<em>Lỗi trả lời hay gặp:</em> Tưởng <code>delayAbortEval</code> tự vứt bỏ mẫu warm-up, hoặc nhầm rằng <code>abortOnFail</code> trả mã thoát <code>108</code> thay vì <code>99</code>.</li>

<li><strong>[Mid · 2–3 năm] &quot;Log k6 trong GitHub Actions in rõ dấu <code>✗ http_req_failed</code> báo trượt ngưỡng, vậy mà job CI vẫn hiện XANH! Nêu ba nguyên nhân cụ thể và cách bạn kiểm tra/sửa?&quot;</strong><br>
<em>Câu trả lời mẫu:</em> Thứ nhất, lệnh chạy nối đường ống kiểu <code>k6 run script.js | tee report.txt</code> trong shell mặc định không có <code>set -o pipefail</code> sẽ lấy mã thoát <code>0</code> của <code>tee</code> và nuốt mất mã <code>99</code> của k6. Thứ hai, ai đó để sót cờ <code>--no-thresholds</code>, <code>|| true</code> hoặc <code>continue-on-error: true</code> trên bước CI. Thứ ba, một script bọc ngoài chạy thêm lệnh khác (như <code>echo done</code>) sau <code>k6 run</code> mà thiếu <code>set -e</code>, ghi đè <code>$?</code> thành <code>0</code>. Cách sửa: bật <code>set -euo pipefail</code>, gỡ <code>|| true</code>/<code>--no-thresholds</code>, tách bước upload artifact dùng <code>if: always()</code>, và thử cố tình đặt ngưỡng bất khả thi một lần để chắc chắn CI báo ĐỎ.<br>
<em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Làm sao bot thông báo CI phân biệt được API tụt hiệu năng thật với lỗi nghiêm trọng trong chính kịch bản k6?&quot; &rarr; Dựa vào mã thoát: <code>99</code> là <code>ThresholdsHaveFailed</code> (API trượt SLO), <code>107</code> là <code>ScriptException</code> (ngoại lệ làm hỏng cả lần chạy — lỗi cú pháp, hoặc ngoại lệ không bắt ở <code>init</code>, <code>setup()</code>, <code>teardown()</code>), còn <code>108</code> là <code>ScriptAborted</code> (gọi <code>exec.test.abort()</code>). Điểm rất quan trọng là lỗi JS không bắt trong hàm <code>default</code> của VU chỉ bỏ iteration đó chứ <em>không</em> thoát <code>107</code> — và riêng ngưỡng <code>checks</code> hay ngưỡng số mẫu cũng không bảo đảm bắt được (nếu ngoại lệ ném trước <code>check()</code> thì không ghi mẫu check nào nên chỉ hiện trong log và k6 vẫn có thể thoát <code>0</code>). Cách đúng là gọi <code>check()</code> cho status trước khi parse, và bọc phần parse/xử lý trong <code>try/catch</code> rồi ghi thất bại vào check (vd <code>catch (e) { check(null, { &#39;no script error&#39;: () =&gt; false }); }</code>) để <code>checks: [&#39;rate&gt;0.99&#39;]</code> thấy được lỗi.<br>
<em>Lỗi trả lời hay gặp:</em> Đổ lỗi cho phiên bản k6 mà quên kiểm đường ống shell, <code>pipefail</code> và script bọc ngoài — hoặc tưởng <code>TypeError</code> trong hàm <code>default()</code> sẽ làm k6 thoát <code>107</code>.</li>

<li><strong>[Senior / SRE · 3+ năm] &quot;Sau một bản deploy lên staging, <code>http_req_duration p(95)</code> tổng thể giảm từ <code>280 ms</code> xuống còn <code>150 ms</code> — nhìn như tối ưu thần kỳ! Vì sao anh/chị lại lập tức nghi ngờ hệ thống đang lỗi ngầm, và sẽ thiết kế bộ ngưỡng thế nào để không bị lừa?&quot;</strong><br>
<em>Câu trả lời mẫu:</em> <code>p(95)</code> tổng thể tụt mạnh đột ngột là dấu hiệu kinh điển của <strong>lỗi trả nhanh (fast-failing errors)</strong> — chẳng hạn lỗi xác thực trả <code>401</code> hoặc proxy quá tải trả <code>503</code> chỉ trong 1 ms — pha loãng nhóm yêu cầu thành công chậm và kéo phân vị 95 tổng thể đi xuống. Để bịt điểm mù này, tôi luôn đặt ngưỡng độ trễ trên chỉ số con <code>http_req_duration{expected_response:true}</code> (đủ cả <code>p(95)</code> và <code>p(99)</code>), đi kèm <code>http_req_failed: [&#39;rate&lt;0.01&#39;]</code> và <code>checks: [&#39;rate&gt;0.99&#39;]</code>, thêm ngưỡng cỡ mẫu tối thiểu trên <code>http_reqs</code> mang <em>đúng bộ lọc tag</em> (như <code>&#39;http_reqs{expected_response:true}&#39;: [&#39;count&gt;=300&#39;]</code>, và tương tự trên <code>http_reqs</code> cùng tag cho từng sub-metric khác) để chống đạt giả khi nhóm con rỗng hoặc thiếu mẫu, và chỉ khoanh <code>http.expectedStatuses(...)</code> theo từng request khi mã 4xx thật sự là kịch bản chủ đích.<br>
<em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Tại sao không nên gọi <code>http.setResponseCallback(http.expectedStatuses(200, 404))</code> toàn cục cho cả kịch bản?&quot; &rarr; Vì coi <code>404</code> là bình thường trên toàn cục sẽ che giấu luôn lỗi thiếu route (như deploy thiếu một endpoint) ở mọi tuyến API khác.<br>
<em>Lỗi trả lời hay gặp:</em> Vội mừng vì thấy <code>p(95)</code> tổng giảm mà không soi tỉ lệ lỗi hay tách <code>expected_response:true</code>.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li><strong>Kiểm chứng ngưỡng đạt/rớt và ảo giác lỗi trả nhanh (Demo 1):</strong> Chạy <code>node chay/perf-3-3-threshold/01-threshold-pass-fail-before-after.mjs</code>. Xác nhận Lượt 2 in <code>[PASS]</code> cho <code>http_req_duration p(95)&lt;300</code> tổng thể trong khi <code>http_req_duration{expected_response:true} p(95)&lt;300</code> in <code>[FAIL]</code>. Sau đó, thử siết tạm <code>P95_THRESHOLD_MS</code> từ <code>300</code> xuống <code>15</code> rồi chạy lại để thấy Lượt 3 lật từ <code>exit_code=0</code> sang <code>exit_code=99</code> (nhớ trả lại <code>300</code> sau khi thử).</li>
<li><strong>Chỉnh <code>abortOnFail</code> và <code>delayAbortEval</code> trước pha khởi động nguội (Demo 2):</strong> Chạy <code>node chay/perf-3-3-threshold/02-abort-on-fail-va-delay-eval.mjs</code> và ghi lại Lượt B tiết kiệm bao nhiêu phần trăm yêu cầu thừa so với Lượt A. Tiếp theo, rút ngắn tạm <code>WARMUP_DELAY_EVAL_MS</code> từ <code>1800</code> xuống <code>700</code>, chạy lại và quan sát Lượt C2 bị rơi ngược về cắt nhầm (<code>aborted_early=true</code>, <code>exit 99</code>) vì 6 mẫu nguội chưa kịp pha loãng xuống dưới 5% tổng mẫu! Nhớ trả lại <code>1800</code> sau khi thử.</li>
<li><strong>Tự kiểm mã thoát hệ điều hành thật và bản sửa <code>pipefail</code> (Demo 3):</strong> Chạy <code>node chay/perf-3-3-threshold/03-exit-code-ci-gate.mjs</code>. So Case 3 (<code>os_exit=0</code>) với Case 4 (<code>os_exit=99</code>). Thử nới tạm <code>CI_FAIL_RATE_LIMIT</code> từ <code>0.01</code> lên <code>0.25</code> rồi chạy lại để xác nhận Case 2 đổi từ <code>99</code> sang <code>0</code> vì <code>20% &lt; 25%</code> (nhớ trả lại <code>0.01</code> sau khi thử).</li>
<li><strong>Ghi đặc tả ngưỡng Bài 3.3 vào tệp <code>perf-log.md</code> của LabFlow:</strong> Thêm mục Bài 3.3 vào tệp <code>perf-log.md</code> của dự án LabFlow (khởi tạo ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lab 0.4</a> và cập nhật ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-2-script-dau">Bài 3.2</a>): lưu bảng số đo Demo 1–3 và viết trọn khối <code>thresholds</code> 4 tầng (<code>http_reqs{expected_response:true}</code> count, <code>http_req_failed</code> + <code>abortOnFail</code>/<code>delayAbortEval</code>, <code>checks</code>, và <code>http_req_duration{expected_response:true}</code>) cho hai tuyến <code>GET /api/rooms</code> và <code>POST /api/bookings</code> của LabFlow.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả ba kịch bản trong <code>chay/perf-3-3-threshold/</code> chạy xong sạch sẽ (tiến trình điều phối thoát mã <code>0</code>), bạn tự tay chứng kiến cú lật mã thoát <code>0 &harr; 99</code> khi chỉnh <code>P95_THRESHOLD_MS</code>, <code>WARMUP_DELAY_EVAL_MS</code>, <code>CI_FAIL_RATE_LIMIT</code> (và đã trả lại mặc định), đồng thời đã ghi bộ ngưỡng 4 tầng + kết quả Demo 1–3 vào <code>perf-log.md</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Threshold (Ngưỡng đạt/không đạt)</span><span class="v">Biểu thức điều kiện trong <code>options.thresholds</code> (vd <code>p(95)&lt;300</code>, <code>rate&lt;0.01</code>) biến số liệu k6 thành phán quyết tự động cho CI.</span></div>
<div class="kv"><span class="k"><code>http_req_duration{expected_response:true}</code> (Độ trễ phản hồi hợp lệ)</span><span class="v">Chỉ số con có sẵn của k6 chỉ đo độ trễ của các phản hồi kỳ vọng (mặc định 2xx/3xx), miễn nhiễm ảo giác lỗi trả nhanh.</span></div>
<div class="kv"><span class="k"><code>http_req_failed</code> (Tỉ lệ yêu cầu HTTP thất bại)</span><span class="v">Chỉ số kiểu <code>Rate</code> (<code>0.0</code>–<code>1.0</code>) đếm lỗi tầng mạng và mã HTTP ngoài kỳ vọng (mặc định 4xx/5xx).</span></div>
<div class="kv"><span class="k"><code>http.expectedStatuses(...)</code> (Danh sách mã kỳ vọng)</span><span class="v">Hàm k6 (dùng qua <code>responseCallback</code> hoặc <code>http.setResponseCallback</code>) quy định mã HTTP nào được coi là bình thường thay vì lỗi.</span></div>
<div class="kv"><span class="k"><code>abortOnFail</code> (Dừng ngay khi trượt ngưỡng)</span><span class="v">Tuỳ chọn dạng đối tượng (<code>true</code>/<code>false</code>) làm k6 ngắt bài chạy ngay khi ngưỡng bị vượt, vẫn chạy <code>teardown()</code> và thoát mã <code>99</code>.</span></div>
<div class="kv"><span class="k"><code>delayAbortEval</code> (Trì hoãn kiểm dừng sớm)</span><span class="v">Khoảng ân hạn (vd <code>&#39;30s&#39;</code>) tạm hoãn xét dừng sớm lúc khởi động nguội (chỉ có tác dụng khi bật <code>abortOnFail: true</code>; không xoá mẫu đầu).</span></div>
<div class="kv"><span class="k">Exit codes <code>0</code> / <code>99</code> / <code>107</code> / <code>108</code> (Mã thoát k6)</span><span class="v">Mã trả về hệ điều hành cho CI: <code>0</code> = đạt, <code>99</code> = trượt ngưỡng, <code>107</code> = ngoại lệ làm hỏng cả lần chạy (cú pháp/<code>init</code>/<code>setup()</code>/<code>teardown()</code>), <code>108</code> = gọi <code>exec.test.abort()</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><strong>Threshold biến <code>check()</code> và biểu đồ thành cổng CI khách quan:</strong> Không có <code>options.thresholds</code> thì k6 vẫn thoát <code>0</code> dù check trượt sạch; có ngưỡng, chỉ cần vượt một luật là mã thoát đổi sang <code>99</code> (Demo 1 minh hoạ đúng bộ ngưỡng cũ tự lật phán quyết giữa kịch bản giả lập chậm/lỗi và khoẻ: <code>p(95) 341,7 ms &rarr; 18,2 ms</code>, <code>http_req_failed 4,00% &rarr; 0,00%</code>, <code>exit 99 &rarr; 0</code>).</li>
<li><strong>Tránh ảo giác lỗi trả nhanh và nhầm thang thập phân:</strong> Luôn chốt độ trễ trên <code>http_req_duration{expected_response:true}</code> — kèm ngưỡng cỡ mẫu trên đúng bộ lọc <code>http_reqs{expected_response:true}</code> (Demo 1 Lượt 2 cho thấy 30% lỗi <code>503</code> 1 ms pha loãng 5/70 yêu cầu hợp lệ chậm xuống 5/100, kéo <code>p(95)</code> tổng xuống <code>151,8 ms</code> đạt giả trong khi <code>p(95)</code> hợp lệ trượt ở <code>345,8 ms</code>) — và nhớ <code>Rate</code> chạy từ <code>0.0</code> đến <code>1.0</code> (<code>1% = 0.01</code>, tuyệt đối không viết <code>1</code>!).</li>
<li><strong>Ghép <code>http_req_failed</code> với <code>checks</code> và <code>expectedStatuses</code> theo từng request:</strong> <code>http_req_failed</code> bắt lỗi mạng và 4xx/5xx còn <code>checks: [&#39;rate&gt;0.99&#39;]</code> bắt lỗi nghiệp vụ trả HTTP 200 (còn với lỗi parse/JS trong hàm <code>default()</code>, phải gọi <code>check()</code> cho status trước khi parse và bọc phần parse/xử lý trong <code>try/catch</code> ghi thất bại vào check để ngưỡng <code>checks</code> thấy được, nếu không ngoại lệ chỉ hiện trong log và k6 vẫn có thể thoát <code>0</code>); chỉ khoanh <code>http.expectedStatuses(...)</code> cho từng request khi thật sự test <code>409</code>/<code>401</code> chủ đích.</li>
<li><strong>Dùng <code>abortOnFail</code> + <code>delayAbortEval</code> làm cầu dao hai tầng:</strong> Mặc định ngưỡng trượt không dừng bài chạy; bật cầu dao dừng sớm cắt <code>82,5%</code> yêu cầu thừa trong Demo 2 (<code>480 &rarr; 84</code> req, <code>3002 ms &rarr; 503 ms</code>), còn <code>delayAbortEval</code> chặn cắt nhầm do khởi động nguội (Lượt C1 <code>exit 99</code> &rarr; Lượt C2 <code>exit 0</code> với <code>p(95) = 9,9 ms</code>).</li>
<li><strong>Bảo vệ mã thoát <code>99</code> đi trọn tới cổng CI:</strong> Demo 3 (worker Node giả lập mã k6 chạy qua <code>/bin/bash</code> thật) chứng minh nối ống thiếu <code>set -o pipefail</code> hay để sót <code>--no-thresholds</code> biến mã <code>99</code> thành mã <code>0</code> xanh giả; luôn chạy với <code>set -euo pipefail</code>, tải artifact ở bước <code>if: always()</code> riêng, và phân biệt <code>99</code> (trượt ngưỡng) với <code>107</code> (ngoại lệ hỏng cả lần chạy ở <code>init</code>/<code>setup</code>/<code>teardown</code>/cú pháp) và <code>108</code> (<code>test.abort()</code>).</li>
<li><strong>Bước tiếp theo:</strong> Hiện tại bộ ngưỡng vẫn chấm gộp cả bài — ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-4-metric-tag">Bài 3.4</a>, bạn sẽ thêm chỉ số tự định nghĩa (<code>Trend</code>, <code>Rate</code>, <code>Counter</code>, <code>Gauge</code>), tag riêng và <code>group()</code> để đặt ngưỡng chính xác cho từng endpoint của LabFlow!</li>
</ul>

<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6</span><span class="lc-sub">Nguồn tra cứu chuẩn về cú pháp biểu thức thresholds, abortOnFail, delayAbortEval, expectedStatuses và bảng mã thoát k6 (0, 99, 107, 108).</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Cảnh báo dựa trên SLO</span><span class="lc-sub">Cách chuyển mục tiêu mức dịch vụ (SLO) thành các ngưỡng độ trễ và tỉ lệ lỗi cụ thể trước khi mã hoá thành thresholds trong k6.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Sách Google SRE — Giám sát hệ thống phân tán</span><span class="lc-sub">Giải thích vì sao độ trễ của yêu cầu lỗi luôn phải tách khỏi độ trễ của yêu cầu thành công (chính là lý do có expected_response:true).</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Tài liệu chuẩn HTTP</span><span class="lc-sub">Tra cứu các nhóm mã trạng thái 2xx, 3xx, 4xx, 5xx mà http_req_failed và http.expectedStatuses() của k6 dựa vào.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Blog Cloudflare — Báo cáo sự cố ngày 18/11/2025</span><span class="lc-sub">Báo cáo sự cố production thật minh hoạ vì sao các cổng kiểm giới hạn số học và cơ chế chặn phát hành tự động ngăn ngừa sự cố 5xx diện rộng.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.4 — Built-in metrics, custom metrics and tags|||3.4 — Chỉ số có sẵn, chỉ số tự định nghĩa và tag",
      slug: "perf-3-4-metric-tag",
      type: "LESSON",
      isFreePreview: true,
      description: "Phân biệt http_req_waiting (TTFB) với http_req_duration, dùng bốn kiểu chỉ số tự định nghĩa (Counter, Gauge, Rate, Trend), gắn tag theo endpoint tránh bẫy nổ lực lượng nhãn và gom hành trình người dùng bằng group() trong Grafana k6.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.4 · k6 fundamentals</span>
<h2>Built-in metrics, custom metrics and tags in k6: seeing exactly which layer and which endpoint broke</h2>
<p class="lead">In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Lesson 3.3</a>, you turned raw latency and error numbers into an automatic pass/fail gate with <code>options.thresholds</code>. Yet one global threshold on <code>http_req_duration</code> still leaves you blind in two critical ways: it cannot tell you <em>whether</em> the server was slow or the response body was just huge, and a fast high-traffic endpoint can completely hide a broken low-traffic endpoint like <code>POST /api/bookings</code>. Today you will dissect k6&#39;s built-in HTTP timings (<code>http_req_waiting</code> vs. <code>http_req_duration</code>), build all four custom metric types (<code>Counter</code>, <code>Gauge</code>, <code>Rate</code>, <code>Trend</code>), tag traffic per endpoint without causing a high-cardinality memory explosion, and time multi-step user journeys cleanly with <code>group()</code>.</p>

<h3>1. Built-in HTTP timing breakdown: http_req_waiting vs http_req_duration</h3>
<p>Picture a <strong>pho shop at noon</strong>. A customer walks in, places an order, waits for the kitchen to cook, and then carries a giant stack of ten takeaway boxes to their motorbike. Looking only at the total clock from order to motorbike tells you &quot;it took 15 minutes&quot; — it does <em>not</em> tell you whether the broth pot was jammed (kitchen bottleneck) or the customer ordered ten heavy boxes and struggled to carry them out the door (transfer bottleneck). In Grafana k6, <code>http_req_duration</code> is that combined clock, while <code>http_req_waiting</code> isolates the kitchen wait.</p>

<p>Every time a VU calls <code>http.get()</code> or <code>http.post()</code>, k6 automatically splits the request&#39;s lifetime into six built-in <strong>Trend</strong> metrics (all measured in milliseconds). Look closely at which three segments sum into <code>http_req_duration</code> — and which three sit <em>outside</em> it:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Phase 1 · Blocked</span><span class="lz-t"><code>http_req_blocked</code></span><span class="lz-d">Time waiting for a free TCP connection slot or DNS lookup before starting. <strong>Not</strong> in <code>http_req_duration</code>.</span></div>
<div class="lz-step"><span class="lz-k">Phase 2 · TCP</span><span class="lz-t"><code>http_req_connecting</code></span><span class="lz-d">TCP 3-way handshake with the remote host. Drops to <code>0 ms</code> when Keep-Alive reuses sockets. <strong>Not</strong> in <code>http_req_duration</code>.</span></div>
<div class="lz-step"><span class="lz-k">Phase 3 · TLS</span><span class="lz-t"><code>http_req_tls_handshaking</code></span><span class="lz-d">HTTPS certificate negotiation. <code>0 ms</code> on plain HTTP or reused TLS sessions. <strong>Not</strong> in <code>http_req_duration</code>.</span></div>
<div class="lz-step"><span class="lz-k">Phase 4 · Send</span><span class="lz-t"><code>http_req_sending</code></span><span class="lz-d">Uploading request headers and body bytes. <strong>Included</strong> in <code>http_req_duration</code>.</span></div>
<div class="lz-step"><span class="lz-k">Phase 5 · TTFB</span><span class="lz-t"><code>http_req_waiting</code></span><span class="lz-d">Time To First Byte: waiting for the server/DB to compute and send the first byte of the response. <strong>Included</strong> in <code>http_req_duration</code>.</span></div>
<div class="lz-step"><span class="lz-k">Phase 6 · Download</span><span class="lz-t"><code>http_req_receiving</code></span><span class="lz-d">Reading remaining response bytes until EOF. Spikes on huge unpaginated JSON or uncompressed exports. <strong>Included</strong> in <code>http_req_duration</code>.</span></div>
</div>

<p>Memorize the exact k6 identity:</p>
<p><code>http_req_duration = http_req_sending + http_req_waiting + http_req_receiving</code></p>
<p>Notice what that formula buys you immediately during triage:</p>
<ul>
<li><strong>High <code>http_req_waiting</code>, tiny <code>http_req_receiving</code>:</strong> the server or database took a long time before writing the first byte (slow SQL query, lock contention, event-loop stall, slow upstream API). Adding gzip compression will barely help here — you need to profile the backend or database (Chapters 6–8).</li>
<li><strong>Low <code>http_req_waiting</code>, high <code>http_req_receiving</code>:</strong> the server sent the first byte quickly, and time accumulated while reading the rest of the body. Often this points to an oversized payload or throttled bandwidth (missing pagination, 50 unused JSON fields, missing gzip/brotli). <strong>Important exception:</strong> if the server <em>streams</em> the response (database cursor streaming, Server-Sent Events / SSE, or chunked writes that flush headers/first byte early and compute or query later chunks slowly), backend and SQL execution time after the first byte <em>also</em> lands inside <code>http_req_receiving</code>! Always check response size (<code>data_received</code> per request) and verify whether the endpoint streams before ruling out the database; only when <code>data_received</code>/req is huge (or bandwidth is constrained) on a non-streaming response is slimming or compressing the payload the direct fix.</li>
<li><strong>Low <code>http_req_duration</code>, high <code>http_req_connecting</code> or <code>http_req_tls_handshaking</code>:</strong> the API itself is fast, yet users still feel slowness because connections are not being reused (broken Keep-Alive, misconfigured nginx upstream — see <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Lesson 10.4</a>).</li>
</ul>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-4-5-keepalive-pool">Networking 4.5 — Keep-alive, connection pools, and timeouts</a>: that lesson explained how TCP handshakes work and why reusing open sockets avoids paying a fresh handshake on every request. Here in k6, you watch <code>http_req_connecting</code> directly to catch broken connection reuse under load.</p></div>

<p>Alongside the six timing phases, k6 emits a compact family of built-in summary metrics you already met in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-2-script-dau">Lesson 3.2</a>: <code>http_reqs</code> (Counter — total HTTP requests and RPS), <code>http_req_failed</code> (Rate — fraction of failed requests), <code>iterations</code> (Counter), <code>iteration_duration</code> (Trend — includes <code>sleep()</code>!), <code>data_sent</code> and <code>data_received</code> (Counters in bytes), <code>checks</code> (Rate), and <code>vus</code> / <code>vus_max</code> (Gauges). Together, comparing <code>http_req_waiting</code> against <code>http_req_duration</code> and <code>data_received</code> separates backend latency from payload bloat in seconds.</p>

<p>Here is how you enforce separate timing thresholds in a real Grafana k6 script (note: because this authoring machine does not have the <code>k6</code> binary installed, this script is printed as a syntax-accurate reference without a <code>.out</code> block; the exact timing decomposition and a real Before/After payload optimization run live in Demo 1 below):</p>

<pre><code class="language-javascript"><span class="tok-comment">// k6/labflow-timings.js (illustration — NOT executed here because k6 is not installed;</span>
<span class="tok-comment">// equivalent timing measurement &amp; Before/After optimization run live in Demo 1 below)</span>
import http from &#39;k6/http&#39;;
import { check, sleep } from &#39;k6&#39;;

const BASE_URL = __ENV.BASE_URL || &#39;http://127.0.0.1:3000&#39;;

export const options = {
  vus: 10,
  duration: &#39;30s&#39;,
  summaryTrendStats: [&#39;avg&#39;, &#39;min&#39;, &#39;med&#39;, &#39;max&#39;, &#39;p(90)&#39;, &#39;p(95)&#39;, &#39;p(99)&#39;],
  thresholds: {
    <span class="tok-comment">// Separate server compute time (TTFB) from full transfer duration</span>
    &#39;http_req_waiting{expected_response:true}&#39;: [&#39;p(95)&lt;150&#39;],
    &#39;http_req_receiving{expected_response:true}&#39;: [&#39;p(95)&lt;50&#39;],
    &#39;http_req_duration{expected_response:true}&#39;: [&#39;p(95)&lt;200&#39;],
    <span class="tok-comment">// Alert if connection reuse breaks (TCP connect climbs)</span>
    http_req_connecting: [&#39;p(95)&lt;20&#39;],
  },
};

export default function () {
  const res = http.get(BASE_URL + &#39;/api/reports/export?page=1&amp;limit=20&#39;);
  check(res, {
    &#39;status is 200&#39;: (r) =&gt; r.status === 200,
    <span class="tok-comment">// You can also inspect per-request timings directly on res.timings</span>
    &#39;TTFB under 150ms&#39;: (r) =&gt; r.timings.waiting &lt; 150,
  });
  sleep(0.5);
}</code></pre>

<h4>Demo 1: Separating <code>http_req_waiting</code> (TTFB) from <code>http_req_receiving</code> — and measuring a real Before/After export fix</h4>
<p>Let us run <code>chay/perf-3-4-metric-tag/01-waiting-vs-duration.mjs</code> against a local <code>node:http</code> server on <code>127.0.0.1:19727</code>. The script hooks into Node&#39;s real socket/response lifecycle (<code>socket</code>, <code>connect</code>, <code>finish</code>, <code>response</code>, <code>end</code>) to measure <code>connecting</code>, <code>sending</code>, <code>waiting</code>, <code>receiving</code>, and <code>duration = sending + waiting + receiving</code> across four cases: a slow-query endpoint (160 ms backend delay, 1.3 kB JSON), an unpaginated <strong>64 MB</strong> export (fast ~4 ms TTFB, streamed flat-out in 16 chunks of 4 MB with <strong>zero artificial chunk delay</strong> — we use 64 MB because local loopback moves multiple GB/s, whereas over a real WAN link even a few megabytes spikes <code>receiving</code>), the <strong>fixed</strong> paginated export (<code>?page=1&amp;limit=20</code>, 1.3 kB JSON), and the same slim endpoint with Keep-Alive disabled:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-3-4-metric-tag/01-waiting-vs-duration.mjs (core excerpt — no chunk delay, real timing hooks)</span>
export const PORT = 19727;
export const SAMPLES_PER_CASE = 20;
export const SLOW_QUERY_WAIT_MS = 160;
export const CHUNK_COUNT = 16;
export const CHUNK_BYTES = 4 * 1024 * 1024; <span class="tok-comment">// 4 MB x 16 = 64 MB sent flat-out over loopback</span>

<span class="tok-comment">// Case B server write loop: no setTimeout between chunks, backpressure-aware only</span>
const sendNext = () =&gt; {
  while (sent &lt; CHUNK_COUNT) {
    sent += 1;
    if (!res.write(HEAVY_CHUNK)) { res.once(&#39;drain&#39;, sendNext); return; }
  }
  res.end();
};

res.on(&#39;end&#39;, () =&gt; {
  const tEnd = performance.now();
  const connecting = reusedSocket ? 0 : Math.max(0, tConnect - tSocket);
  const sending = Math.max(0, tReqSent - tConnect);
  const waiting = Math.max(0, tFirstByte - tReqSent); <span class="tok-comment">// TTFB</span>
  const receiving = Math.max(0, tEnd - tFirstByte);
  <span class="tok-comment">// Exact k6 formula: http_req_duration excludes connecting</span>
  const duration = sending + waiting + receiving;
  resolve({ status: res.statusCode, reusedSocket, connecting, sending, waiting, receiving, duration, bytesReceived });
});</code></pre>

<p>Measured on the authoring machine (macOS arm64, Node v26.8.1), single run — your machine will vary:</p>
<div class="out">=== Demo 1: http_req_waiting (TTFB) vs http_req_receiving vs http_req_duration ===
Host: 127.0.0.1:19727 | Samples/case: 20 | Node: v26.8.1

[CASE A — Slow Backend/DB (small JSON)]
  path                 : /api/rooms/slow-query (keepAlive=true, reused=20/20)
  http_req_connecting  : med=0.00ms
  http_req_sending     : med=0.03ms
  http_req_waiting     : p(95)=162.47ms   (TTFB share=99.9% of duration)
  http_req_receiving   : p(95)=0.09ms
  http_req_duration    : p(95)=162.55ms   (sending + waiting + receiving)
  data_received        : 26.6 kB (1.3 kB/req)

[CASE B — BEFORE Fix: Huge 64MB Export (no chunk delay, real loopback transfer)]
  path                 : /api/reports/export (keepAlive=true, reused=20/20)
  http_req_connecting  : med=0.00ms
  http_req_sending     : med=0.03ms
  http_req_waiting     : p(95)=6.61ms   (TTFB share=19.8% of duration)
  http_req_receiving   : p(95)=32.06ms
  http_req_duration    : p(95)=38.36ms   (sending + waiting + receiving)
  data_received        : 1310720.0 kB (65536.0 kB/req)

[CASE C — AFTER Fix: Paginated Export (?page=1&amp;limit=20)]
  path                 : /api/reports/export?page=1&amp;limit=20 (keepAlive=true, reused=20/20)
  http_req_connecting  : med=0.00ms
  http_req_sending     : med=0.02ms
  http_req_waiting     : p(95)=5.29ms   (TTFB share=99.0% of duration)
  http_req_receiving   : p(95)=0.03ms
  http_req_duration    : p(95)=5.33ms   (sending + waiting + receiving)
  data_received        : 26.6 kB (1.3 kB/req)

[CASE D — Same Slim Endpoint WITHOUT Keep-Alive (fresh TCP each req)]
  path                 : /api/reports/export?page=1&amp;limit=20 (keepAlive=false, reused=0/20)
  http_req_connecting  : med=0.13ms
  http_req_sending     : med=0.02ms
  http_req_waiting     : p(95)=5.38ms   (TTFB share=99.3% of duration)
  http_req_receiving   : p(95)=0.05ms
  http_req_duration    : p(95)=5.45ms   (sending + waiting + receiving)
  data_received        : 26.6 kB (1.3 kB/req)

=== Before vs After Summary (Export Endpoint) ===
  http_req_duration p(95) : 38.36ms -&gt; 5.33ms (7.2x faster)
  http_req_receiving p(95): 32.06ms -&gt; 0.03ms
  data_received reduction : 1310720.0 kB -&gt; 26.6 kB (-99.998%)</div>

<p>Read Cases A and B side by side: their timing profiles point in exact opposite directions! In Case A, <code>http_req_waiting</code> is <code>162.47 ms</code> (99.9% of duration) with only <code>1.3 kB/req</code> — the server sat computing before returning a single byte. In Case B, <code>http_req_waiting</code> is only <code>6.61 ms</code> (19.8% of duration), while <code>http_req_receiving</code> takes <code>32.06 ms</code> purely to move <code>65536.0 kB/req</code> (64 MB) across local loopback with no artificial pause between chunks. Switching to pagination in Case C cut <code>http_req_duration p(95)</code> from <code>38.36 ms</code> to <code>5.33 ms</code> (<strong>7.2x faster</strong> even on multi-GB/s loopback; over a real WAN or mobile link the gap would be vastly larger) and cut transferred bytes by <strong>99.998%</strong>. And look at Case D: turning off Keep-Alive forced <code>reused=0/20</code> and raised <code>http_req_connecting</code> from <code>0.00 ms</code> to <code>0.13 ms</code> on local loopback — over a real WAN link with HTTPS, that hidden connect + TLS handshake outside <code>http_req_duration</code> can easily add tens of milliseconds to every single request.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Jumping to conclusions from <code>http_req_duration</code> alone (or blindly blaming network whenever <code>http_req_receiving</code> is high).</strong> If a teammate reports &quot;<code>http_req_duration p(95)</code> is high,&quot; never jump straight to adding database indexes without comparing <code>http_req_waiting</code> against <code>http_req_receiving</code> and checking <code>http_req_connecting</code> + <code>http_req_tls_handshaking</code>. Conversely, high <code>http_req_receiving</code> does <em>not</em> automatically rule out SQL or backend work: if the endpoint streams data (DB cursor, SSE, chunked writes), slow work after the first byte also shows up in <code>http_req_receiving</code>. Always check <code>data_received</code> per request and whether the server streams before deciding between <code>EXPLAIN ANALYZE</code>, slimming/compressing the payload, or fixing Keep-Alive / TLS reuse.</p></div>

<h3>2. Custom metrics in k6: Counter, Gauge, Rate and Trend</h3>
<p>Built-in HTTP metrics only see the <strong>transport layer</strong>: status codes, byte counts, and request timers. They have zero idea whether LabFlow actually confirmed a room booking, how many lab seats remained in the response JSON, whether Redis returned a cache hit via <code>X-Cache: HIT</code>, or how many milliseconds the server reported inside an <code>X-Db-Wait-Ms</code> debug header. For domain-level signals, Grafana k6 provides four custom metric classes in <code>k6/metrics</code>: <strong>Counter</strong>, <strong>Gauge</strong>, <strong>Rate</strong>, and <strong>Trend</strong>.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-1-bon-loai-chi-so">Observability 4.1 — What metrics are, and their four types</a>: that lesson introduced Prometheus&#39;s four server-side metric types (Counter, Gauge, Histogram, Summary). <em>Key difference in k6:</em> k6 keeps <code>Counter</code> and <code>Gauge</code>, replaces raw ratios with a dedicated <code>Rate</code> class, and replaces Histogram/Summary with <code>Trend</code> (which automatically computes min, med, avg, max, and any <code>p(N)</code> percentile you request).</p></div>

<p>Choose the right custom metric type using this decision stack before writing a single line of script:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Counter</span><span class="lz-v"><strong>Cumulative running total</strong> (monotonically adds values). Use for: confirmed bookings, cache hits, retries, soft-conflict errors. Threshold methods: <code>count</code>, <code>rate</code> (per second).</span></div>
<div class="lz-layer"><span class="lz-k">Gauge</span><span class="lz-v"><strong>Current point-in-time snapshot</strong> (goes up and down; summary prints last <code>value</code>, <code>min</code>, <code>max</code>). Use for: remaining lab seats, queue depth returned by an API, active in-flight items. Threshold method: <code>value</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Rate</span><span class="lz-v"><strong>Percentage of truthy/non-zero samples</strong> (<code>true</code>/<code>1</code> vs. <code>false</code>/<code>0</code>, range <code>0.0</code>–<code>1.0</code>). Use for: business booking success rate, cache hit ratio, SLA compliance ratio. Threshold method: <code>rate</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Trend</span><span class="lz-v"><strong>Statistical distribution of numbers</strong> (pass second arg <code>true</code> for millisecond time formatting: <code>new Trend(&#39;booking_db_ms&#39;, true)</code>). Use for: server-reported DB wait, payload size per request, queue wait time. Threshold methods: <code>avg</code>, <code>min</code>, <code>med</code>, <code>max</code>, <code>p(N)</code>.</span></div>
</div>

<p>One strict k6 rule you must never break: <strong>always construct custom metrics in the <code>init</code> context (top level of the module), NEVER inside <code>default()</code>!</strong> If you put <code>new Counter(...)</code> inside <code>default()</code>, k6 throws an error because metrics must be registered once during script initialization before VUs start emitting samples. Inside <code>default()</code>, you only call <code>metric.add(value, tags)</code>.</p>

<table>
<thead>
<tr><th>Custom metric</th><th>Init syntax (top level)</th><th>Recording inside <code>default()</code></th><th>Threshold example</th></tr>
</thead>
<tbody>
<tr><td><code>Counter</code></td><td><code>const bookingsOk = new Counter(&#39;labflow_bookings_confirmed&#39;);</code></td><td><code>bookingsOk.add(1, { endpoint: &#39;booking_create&#39; });</code></td><td><code>&#39;labflow_bookings_confirmed&#39;: [&#39;count&gt;=50&#39;]</code></td></tr>
<tr><td><code>Gauge</code></td><td><code>const slotsLeft = new Gauge(&#39;labflow_room_slots_left&#39;);</code></td><td><code>slotsLeft.add(data.slotsLeft);</code></td><td><code>&#39;labflow_room_slots_left&#39;: [&#39;value&gt;=0&#39;]</code></td></tr>
<tr><td><code>Rate</code></td><td><code>const bizOk = new Rate(&#39;labflow_booking_biz_ok&#39;);</code></td><td><code>bizOk.add(data.ok === true);</code></td><td><code>&#39;labflow_booking_biz_ok&#39;: [&#39;rate&gt;=0.95&#39;]</code></td></tr>
<tr><td><code>Trend</code></td><td><code>const dbWait = new Trend(&#39;labflow_booking_db_wait_ms&#39;, true);</code></td><td><code>dbWait.add(Number(res.headers[&#39;X-Db-Wait-Ms&#39;]));</code></td><td><code>&#39;labflow_booking_db_wait_ms&#39;: [&#39;p(95)&lt;100&#39;]</code></td></tr>
</tbody>
</table>

<h3>3. Tagging by endpoint: separating numbers so fast routes stop hiding slow ones</h3>
<p>Think back to our realistic LabFlow workload mix from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-3-kich-ban">Lesson 2.3</a>: during room-registration hour, students browse the room list repeatedly (<strong>80%</strong> <code>GET /api/rooms</code>, served from cache in ~10 ms), click a few room details (<strong>16%</strong> <code>GET /api/rooms/:id</code>, ~15 ms), and finally submit one booking (<strong>4%</strong> <code>POST /api/bookings</code>). Now imagine a missing composite index slows <code>POST /api/bookings</code> down to <strong>~360 ms</strong> — well over your 300 ms SLO — AND 25% of bookings fail softly with HTTP <code>200 { ok: false, reason: &quot;slot_conflict&quot; }</code>.</p>

<p>What happens if your k6 script only checks untagged <code>http_req_duration: [&#39;p(95)&lt;300&#39;]</code>? Do the quick math: <code>80% + 16% = 96%</code> of all requests finish under 20 ms! Because 96% is strictly greater than 95%, the <strong>95th percentile of all requests lands around ~20 ms — a cheerful green PASS</strong> while <em>every single student trying to book a lab room</em> waits ~350 ms! This is the <strong>traffic-mix masking effect</strong>, and it is why untagged global thresholds are dangerous on multi-endpoint APIs.</p>

<p><strong>Tags</strong> (key-value labels attached to metric samples) solve this cleanly. Grafana k6 has two categories of tags:</p>
<ul>
<li><strong>Built-in (system) tags:</strong> automatically added by k6 to every HTTP request — <code>method</code>, <code>status</code>, <code>expected_response</code>, <code>url</code>, <code>name</code>, <code>proto</code>, <code>group</code>, <code>scenario</code>, <code>error_code</code>.</li>
<li><strong>Custom tags:</strong> added by you in three places: per request via <code>http.get(url, { tags: { endpoint: &#39;rooms_list&#39;, name: &#39;GET /api/rooms&#39; } })</code>, on <code>check(res, {...}, { endpoint: &#39;booking_create&#39; })</code> or custom metric <code>.add(val, { endpoint: &#39;booking_create&#39; })</code>, and globally across the whole run via <code>options.tags = { env: &#39;staging&#39;, release: &#39;v1.4.2&#39; }</code>.</li>
</ul>

<p>Once tagged, you attach separate thresholds to each endpoint using curly-brace sub-metrics — and always pair each latency threshold with a sample-count threshold on the <em>exact same tag filter</em> (Lesson 3.3) so a typo in a tag name cannot silently pass with zero samples:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · Tag</span><span class="lz-t">Attach <code>endpoint</code> + normalized <code>name</code></span><span class="lz-d">Pass <code>{ tags: { endpoint: &#39;room_detail&#39;, name: &#39;GET /api/rooms/:id&#39; } }</code> on every dynamic URL.</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · Slice</span><span class="lz-t">Sub-metrics per route</span><span class="lz-d">k6 filters samples into <code>http_req_duration{endpoint:rooms_list}</code> vs. <code>http_req_duration{endpoint:booking_create}</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · Guard</span><span class="lz-t">Per-endpoint SLO + count</span><span class="lz-d">Set tight SLO for fast reads (<code>&lt;100ms</code>) and realistic SLO for writes (<code>&lt;300ms</code>) plus minimum <code>count</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · Verdict</span><span class="lz-t">Pinpoint failures in CI</span><span class="lz-d">Summary shows <code>✓ rooms_list</code> and <code>✗ booking_create</code> immediately — no blind global average.</span></div>
</div>

<p>Here is a complete Grafana k6 reference script combining all four custom metric types with per-endpoint tags and normalized <code>name</code> tags (illustration — not executed here because <code>k6</code> is not installed; the exact traffic-mix masking effect, all four custom metrics, and a Before/After fix run live in Demo 2 below):</p>

<pre><code class="language-javascript"><span class="tok-comment">// k6/labflow-custom-metrics-tags.js (illustration — NOT executed here;</span>
<span class="tok-comment">// equivalent tagging + 4 custom metrics + Before/After run live in Demo 2 below)</span>
import http from &#39;k6/http&#39;;
import { check, sleep } from &#39;k6&#39;;
import { Counter, Gauge, Rate, Trend } from &#39;k6/metrics&#39;;

const BASE_URL = __ENV.BASE_URL || &#39;http://127.0.0.1:3000&#39;;

<span class="tok-comment">// Custom metrics MUST be declared in the init context (top level)</span>
const bookingsConfirmed = new Counter(&#39;labflow_bookings_confirmed&#39;);
const cacheHits = new Counter(&#39;labflow_cache_hits&#39;);
const roomSlotsLeft = new Gauge(&#39;labflow_room_slots_left&#39;);
const bookingBizOk = new Rate(&#39;labflow_booking_biz_ok&#39;);
const bookingDbWait = new Trend(&#39;labflow_booking_db_wait_ms&#39;, true);

export const options = {
  vus: 10,
  duration: &#39;1m&#39;,
  tags: { env: &#39;staging&#39;, service: &#39;labflow-api&#39; }, <span class="tok-comment">// test-wide tags</span>
  thresholds: {
    <span class="tok-comment">// Per-endpoint error rate + latency + minimum sample count on the SAME tag</span>
    &#39;http_reqs{endpoint:booking_create}&#39;: [&#39;count&gt;=50&#39;],
    &#39;http_req_failed{endpoint:booking_create}&#39;: [&#39;rate&lt;0.01&#39;],
    &#39;http_req_duration{endpoint:rooms_list,expected_response:true}&#39;: [&#39;p(95)&lt;100&#39;],
    &#39;http_req_duration{endpoint:room_detail,expected_response:true}&#39;: [&#39;p(95)&lt;150&#39;],
    &#39;http_req_duration{endpoint:booking_create,expected_response:true}&#39;: [&#39;p(95)&lt;300&#39;],
    <span class="tok-comment">// Thresholds on custom business &amp; DB metrics</span>
    labflow_booking_biz_ok: [&#39;rate&gt;=0.90&#39;],
    labflow_booking_db_wait_ms: [&#39;p(95)&lt;120&#39;],
  },
};

export default function () {
  const roll = Math.random();

  if (roll &lt; 0.80) {
    const res = http.get(BASE_URL + &#39;/api/rooms&#39;, {
      tags: { endpoint: &#39;rooms_list&#39;, name: &#39;GET /api/rooms&#39; },
    });
    if (res.headers[&#39;X-Cache&#39;] === &#39;HIT&#39;) cacheHits.add(1);
    check(res, { &#39;rooms 200&#39;: (r) =&gt; r.status === 200 }, { endpoint: &#39;rooms_list&#39; });
  } else if (roll &lt; 0.96) {
    const roomId = 101 + Math.floor(Math.random() * 50);
    <span class="tok-comment">// Override &#39;name&#39; tag so 50 dynamic IDs collapse into ONE time series!</span>
    const res = http.get(BASE_URL + &#39;/api/rooms/&#39; + roomId, {
      tags: { endpoint: &#39;room_detail&#39;, name: &#39;GET /api/rooms/:id&#39; },
    });
    check(res, { &#39;detail 200&#39;: (r) =&gt; r.status === 200 }, { endpoint: &#39;room_detail&#39; });
  } else {
    const res = http.post(BASE_URL + &#39;/api/bookings&#39;, JSON.stringify({ roomId: 101 }), {
      headers: { &#39;Content-Type&#39;: &#39;application/json&#39; },
      tags: { endpoint: &#39;booking_create&#39;, name: &#39;POST /api/bookings&#39; },
    });
    const okStatus = check(res, { &#39;booking HTTP 200&#39;: (r) =&gt; r.status === 200 }, { endpoint: &#39;booking_create&#39; });
    if (okStatus) {
      const body = res.json();
      bookingBizOk.add(body &amp;&amp; body.ok === true);
      if (body &amp;&amp; body.ok) bookingsConfirmed.add(1);
      if (body &amp;&amp; typeof body.slotsLeft === &#39;number&#39;) roomSlotsLeft.add(body.slotsLeft);
      if (res.headers[&#39;X-Db-Wait-Ms&#39;]) bookingDbWait.add(Number(res.headers[&#39;X-Db-Wait-Ms&#39;]));
    } else {
      <span class="tok-comment">// Record non-200 HTTP failures as business failures too so 500s never vanish from the Rate</span>
      bookingBizOk.add(false);
    }
  }

  sleep(0.3);
}</code></pre>

<h4>Demo 2: Proving the 80/16/4 traffic-mix masking trap, tracking 4 custom metrics, and verifying Before vs. After</h4>
<p>Let us run <code>chay/perf-3-4-metric-tag/02-custom-metrics-va-tag-endpoint.mjs</code> against a simulated local <code>node:http</code> LabFlow server on <code>127.0.0.1:19728</code> (200 requests at concurrency 8: 80% <code>GET /api/rooms</code>, 16% <code>GET /api/rooms/:id</code>, 4% <code>POST /api/bookings</code>). Note clearly that this local demo switches a scripted <code>bookingMode</code> flag (no real Postgres yet — real database indexing comes in Chapter 8) and keeps booking sample count small (<code>n=8</code>) so the run completes in ~1 second. <strong>Statistical caveat:</strong> with only <code>n=8</code> samples, <code>p(95)</code> is literally the <strong>maximum value</strong> (the single slowest request out of 8, since <code>ceil(0.95 &times; 8) = 8</code>), so in real staging runs you should ensure at least 100+ samples per critical endpoint via <code>&#39;http_reqs{endpoint:booking_create}&#39;: [&#39;count&gt;=100&#39;]</code> (paired with <code>http_req_failed{endpoint:booking_create}</code>) so <code>p(95)</code> is statistically stable:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-3-4-metric-tag/02-custom-metrics-va-tag-endpoint.mjs (core excerpt)</span>
export const PORT = 19728;
export const TOTAL_REQUESTS = 200;
export const OVERALL_P95_SLO_MS = 300;
export const BOOKING_P95_SLO_MS = 300;
export const ROOMS_P95_SLO_MS = 100;
export const BOOKING_BIZ_SUCCESS_MIN = 0.9;

if (item.endpoint === &#39;booking_create&#39;) {
  const parsed = JSON.parse(res.body);
  bookingBizRate.add(parsed.ok === true);
  if (parsed.ok) bookingsConfirmed.add(1);
  slotsLeftGauge.add(parsed.slotsLeft);
  bookingDbTrend.add(Number(res.headers[&#39;x-db-wait-ms&#39;] || 0));
}</code></pre>

<p>Measured on the authoring machine (macOS arm64, Node v26.8.1), single run — your machine will vary:</p>
<div class="out">=== Demo 2: Endpoint Tagging + 4 Custom Metric Types (Before vs After) ===
Host: 127.0.0.1:19728 | Concurrency: 8 | Node: v26.8.1

[RUN 1 — BEFORE Fix (POST /api/bookings slow + 25% soft conflict)] (total=200: 80% rooms, 16% detail, 4% booking)
  --- 1. Built-in UNTAGGED (hides slow 4% endpoint!) ---
  http_req_duration (ALL)                  : p(95)=19.6ms  [PASS &lt;300ms]
  --- 2. Built-in TAGGED by {endpoint} (exposes real bottleneck) ---
  http_req_duration{endpoint:rooms_list}   : p(95)=12.5ms  (n=160) [PASS &lt;100ms]
  http_req_duration{endpoint:room_detail}  : p(95)=20.0ms  (n=32)
  http_req_duration{endpoint:booking_create}: p(95)=358.5ms (n=8) [FAIL &lt;300ms]
  --- 3. Custom Metrics (Counter / Gauge / Rate / Trend) ---
  [Counter] labflow_bookings_confirmed     : count=6
  [Counter] labflow_cache_hits             : count=160/160
  [Gauge]   labflow_room_slots_left        : value=6 (min=6, max=11)
  [Rate]    labflow_booking_biz_ok         : rate=75.0% (6/8) [FAIL &gt;=90%]
  [Trend]   labflow_booking_db_wait_ms     : med=346.0ms p(95)=356.0ms
  =&gt; Simulated k6 exit — UNTAGGED only: exit=0 | TAGGED + Custom: exit=99 (Node exits 0)

[RUN 2 — AFTER Fix (indexed booking query + conflict resolved)] (total=200: 80% rooms, 16% detail, 4% booking)
  --- 1. Built-in UNTAGGED (hides slow 4% endpoint!) ---
  http_req_duration (ALL)                  : p(95)=19.9ms  [PASS &lt;300ms]
  --- 2. Built-in TAGGED by {endpoint} (exposes real bottleneck) ---
  http_req_duration{endpoint:rooms_list}   : p(95)=11.7ms  (n=160) [PASS &lt;100ms]
  http_req_duration{endpoint:room_detail}  : p(95)=20.0ms  (n=32)
  http_req_duration{endpoint:booking_create}: p(95)=34.9ms (n=8) [PASS &lt;300ms]
  --- 3. Custom Metrics (Counter / Gauge / Rate / Trend) ---
  [Counter] labflow_bookings_confirmed     : count=8
  [Counter] labflow_cache_hits             : count=160/160
  [Gauge]   labflow_room_slots_left        : value=4 (min=4, max=11)
  [Rate]    labflow_booking_biz_ok         : rate=100.0% (8/8) [PASS &gt;=90%]
  [Trend]   labflow_booking_db_wait_ms     : med=25.0ms p(95)=34.0ms
  =&gt; Simulated k6 exit — UNTAGGED only: exit=0 | TAGGED + Custom: exit=0 (Node exits 0)

=== Before vs After Summary ===
  UNTAGGED p(95)        : 19.6ms -&gt; 19.9ms (looked green BEFORE even when broken!)
  booking_create p(95)  : 358.5ms -&gt; 34.9ms
  booking_biz_ok rate   : 75.0% -&gt; 100.0%</div>

<p>Stare at that Before vs. After summary — it is one of the highest-leverage lessons in all of performance engineering. In Run 1, the untagged <code>http_req_duration p(95)</code> was <code>19.6 ms</code> (simulated <code>exit=0</code>, green!), practically indistinguishable from Run 2&#39;s <code>19.9 ms</code>! Yet the tagged sub-metric caught <code>booking_create</code> at <code>358.5 ms</code> (FAIL <code>&lt; 300 ms</code>), the custom <code>Rate</code> caught the 25% soft conflict (<code>75.0%</code>, FAIL <code>&gt;= 90%</code>), and the custom <code>Trend</code> pinpointed the exact database wait (<code>p(95)=356.0 ms</code>). After the fix in Run 2, <code>booking_create p(95)</code> dropped to <code>34.9 ms</code>, business success rose to <code>100.0%</code>, and the simulated verdict flipped from <code>exit=99</code> to <code>exit=0</code>. Note that <code>exit=99</code> printed here is a <strong>simulated k6 exit code</strong> so both Run 1 and Run 2 complete in one command — the Node.js process itself still exits with <code>0</code> (so <code>echo &#36;?</code> returns <code>0</code>), whereas a real <code>k6 run</code> terminates with OS exit code <code>99</code> whenever any threshold fails.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-4-luc-luong-nhan">Observability 4.4 — Label cardinality: how you crash your own monitoring</a> and <a href="/courses/nodejs/learn?lessonSlug=nodejs-15-4-metrics-prometheus">Node.js 15.4 — Metrics and the label that ate 939 MB</a>: both lessons proved that putting unbounded values (like user IDs, request IDs, or raw URLs) into metric labels multiplies time series until RAM explodes. Here in k6, the exact same rule applies to <strong>tags</strong>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — High-cardinality tag explosion from dynamic URLs (<code>/api/rooms/101</code>, <code>?cursor=...</code>).</strong> By default, k6 sets both the <code>url</code> and <code>name</code> tags to the exact URL you requested. If a 10-minute load test hits 50,000 unique room IDs or pagination cursors, k6 creates 50,000 separate metric series in memory — and when you stream results to Prometheus/Grafana in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-4-xuat-so-lieu">Lesson 4.4</a>, you can OOM-crash the monitoring server! <strong>Fix:</strong> always normalize the <code>name</code> tag explicitly via <code>{ tags: { name: &#39;GET /api/rooms/:id&#39;, endpoint: &#39;room_detail&#39; } }</code>, OR use k6&#39;s built-in tagged template <code>http.url&#96;&#36;{BASE_URL}/api/rooms/&#36;{id}&#96;</code> (which auto-sets <code>name</code> to the parameterized template while keeping the real URL for the request), and drop raw <code>url</code> from <code>options.systemTags</code> when exporting to time-series databases.</p></div>

<h3>4. group() for user journeys — and two gotchas that trip up almost everyone</h3>
<p>Tags slice metrics <em>per request</em>. What if your product manager asks a higher-level question: <em>&quot;How long does the whole <strong>Browse Rooms</strong> screen take when the frontend fires two API calls back-to-back (<code>GET /api/rooms</code> + <code>GET /api/rooms/:id</code>), before the student clicks Book?&quot;</em> That is what <code>group(name, fn)</code> in <code>k6</code> is built for.</p>

<p>When you wrap a block of steps inside <code>group(&#39;Browse Rooms&#39;, () =&gt; { ... })</code>, k6 does two things automatically:</p>
<ol>
<li>It emits a built-in Trend metric named <strong><code>group_duration</code></strong> measuring total wall-clock time from the start to the end of the callback function.</li>
<li>It attaches a built-in <strong><code>group</code> tag</strong> (formatted with a leading double-colon, e.g., <code>::Browse Rooms</code>, or <code>::Parent::Child</code> if nested) to every HTTP request, <code>check()</code>, and custom metric executed inside that block.</li>
</ol>

<p>Now watch out for the two notorious <code>group()</code> gotchas:</p>
<ul>
<li><strong>Gotcha #1 — The triple-colon threshold syntax (<code>group:::Name</code>):</strong> because k6 tags top-level groups with a leading <code>::</code> (e.g., <code>::Browse Rooms</code>), and threshold filters use a single <code>:</code> between key and value (<code>key:value</code>), combining them produces <strong>THREE colons</strong>: <code>&#39;group_duration{group:::Browse Rooms}&#39;: [&#39;p(95)&lt;100&#39;]</code>! Writing only one colon (<code>group:Browse Rooms</code>) matches zero samples and creates a silent false pass!</li>
<li><strong>Gotcha #2 — Putting <code>sleep()</code> inside <code>group()</code>:</strong> <code>group_duration</code> measures the entire callback — including any <code>sleep()</code> you put inside it. Put <code>sleep(2)</code> inside <code>group(&#39;Browse Rooms&#39;, ...)</code> and your journey latency suddenly jumps by 2,000 ms, tripping your threshold even when the server answered in 25 ms! Always place <code>sleep()</code> <strong>between</strong> groups, never inside them — and avoid wrapping a single HTTP request in a <code>group()</code> (use a plain <code>endpoint</code> tag instead, and keep groups flat without deep nesting).</li>
</ul>

<p>Here is the clean Grafana k6 journey pattern (illustration — not executed here because <code>k6</code> is not installed; Demo 3 below executes both the <code>sleep()</code>-inside-<code>group()</code> trap and the high-cardinality tag explosion live):</p>

<pre><code class="language-javascript"><span class="tok-comment">// k6/labflow-groups-journey.js (illustration — NOT executed here;</span>
<span class="tok-comment">// equivalent group_duration trap &amp; tag cardinality explosion run live in Demo 3 below)</span>
import http from &#39;k6/http&#39;;
import { check, group, sleep } from &#39;k6&#39;;

const BASE_URL = __ENV.BASE_URL || &#39;http://127.0.0.1:3000&#39;;

export const options = {
  vus: 5,
  duration: &#39;30s&#39;,
  thresholds: {
    <span class="tok-comment">// Notice the THREE colons: key &quot;group&quot; + &quot;:&quot; + value &quot;::Browse Rooms&quot;</span>
    &#39;group_duration{group:::Browse Rooms}&#39;: [&#39;p(95)&lt;100&#39;],
    &#39;group_duration{group:::Create Booking}&#39;: [&#39;p(95)&lt;120&#39;],
    &#39;http_req_duration{group:::Browse Rooms,expected_response:true}&#39;: [&#39;p(95)&lt;60&#39;],
  },
};

export default function () {
  group(&#39;Browse Rooms&#39;, () =&gt; {
    const r1 = http.get(BASE_URL + &#39;/api/rooms&#39;, { tags: { name: &#39;GET /api/rooms&#39; } });
    check(r1, { &#39;list 200&#39;: (r) =&gt; r.status === 200 });

    const r2 = http.get(BASE_URL + &#39;/api/rooms/101&#39;, { tags: { name: &#39;GET /api/rooms/:id&#39; } });
    check(r2, { &#39;detail 200&#39;: (r) =&gt; r.status === 200 });
    <span class="tok-comment">// NEVER put sleep() here — it would inflate group_duration!</span>
  });

  <span class="tok-comment">// RIGHT: place think time BETWEEN groups</span>
  sleep(0.25);

  group(&#39;Create Booking&#39;, () =&gt; {
    const r3 = http.post(BASE_URL + &#39;/api/bookings&#39;, JSON.stringify({ roomId: 101 }), {
      headers: { &#39;Content-Type&#39;: &#39;application/json&#39; },
      tags: { name: &#39;POST /api/bookings&#39; },
    });
    check(r3, { &#39;booking 201&#39;: (r) =&gt; r.status === 201 });
  });

  sleep(0.5);
}</code></pre>

<h4>Demo 3: Measuring <code>sleep()</code> inside vs. outside <code>group()</code> AND measuring high-cardinality tag explosion</h4>
<p>Run <code>chay/perf-3-4-metric-tag/03-group-journey-va-cardinality.mjs</code> against <code>127.0.0.1:19729</code>. Part A runs the <code>&#39;Browse Rooms&#39;</code> (2 requests) &rarr; <code>&#39;Create Booking&#39;</code> (1 request) journey twice — first with <code>THINK_TIME_MS = 250</code> accidentally placed <em>inside</em> the group block, then moved <em>outside</em> between groups. Part B records <code>5,000</code> requests to dynamic URLs (<code>/api/rooms/room-&lt;i&gt;?cursor=...&amp;ts=...</code>) and compares unique time-series count and heap growth before and after normalizing the <code>name</code> tag:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-3-4-metric-tag/03-group-journey-va-cardinality.mjs (core excerpt)</span>
<span class="tok-comment">// NOTE: timedGroup() below is a local Node.js helper, NOT k6&#39;s built-in group() API:</span>
<span class="tok-comment">// in real k6, group(name, fn) takes (name, fn) only, does NOT support async callbacks,</span>
<span class="tok-comment">// and rejects names containing &#39;::&#39; because k6 adds the &#39;::&#39; prefix automatically.</span>
export const PORT = 19729;
export const JOURNEY_ITERS = 15;
export const THINK_TIME_MS = 250;
export const BROWSE_GROUP_SLO_MS = 100;
export const CARDINALITY_SAMPLES = 5000;

await timedGroup(&#39;Browse Rooms&#39;, browseDurations, async () =&gt; {
  httpDurations.push(await reqOnce(&#39;GET&#39;, &#39;/api/rooms&#39;, agent));
  httpDurations.push(await reqOnce(&#39;GET&#39;, &#96;/api/rooms/&#36;{101 + (i % 5)}&#96;, agent));
  if (sleepInsideGroup) await wait(THINK_TIME_MS); <span class="tok-comment">// TRAP!</span>
});
if (!sleepInsideGroup) await wait(THINK_TIME_MS);  <span class="tok-comment">// RIGHT!</span></code></pre>

<p>Measured on the authoring machine (macOS arm64, Node v26.8.1), single run — your machine will vary:</p>
<div class="out">=== Demo 3: group() Journey Timing &amp; High-Cardinality Tag Trap ===
Host: 127.0.0.1:19729 | Node: v26.8.1

[PART A1 — WRONG: sleep(250ms) placed INSIDE group(&quot;Browse Rooms&quot;)] (iters=15, thinkTime=250ms)
  http_req_duration (individual reqs)          : p(95)=30.5ms
  group_duration{group:::Browse Rooms}         : p(95)=280.6ms [FAIL &lt;100ms]
  group_duration{group:::Create Booking}       : p(95)=30.8ms [PASS &lt;120ms]
  =&gt; k6_equiv_exit_code=99 (simulated; Node process exits 0)

[PART A2 — RIGHT: sleep(250ms) placed OUTSIDE group()] (iters=15, thinkTime=250ms)
  http_req_duration (individual reqs)          : p(95)=30.7ms
  group_duration{group:::Browse Rooms}         : p(95)=25.2ms [PASS &lt;100ms]
  group_duration{group:::Create Booking}       : p(95)=30.9ms [PASS &lt;120ms]
  =&gt; k6_equiv_exit_code=0 (simulated; Node process exits 0)

  group_duration{group:::Browse Rooms} delta: 280.6ms -&gt; 25.2ms

=== Part B: High-Cardinality Tag Explosion (Dynamic URL vs Normalized name Tag) ===
  Requests recorded        : 5000
  BEFORE (raw dynamic URL) : unique_series=5000 | approx_heap_delta=2719.5 kB
  AFTER  (normalized name) : unique_series=1    | approx_heap_delta=196.0 kB
  Series reduction         : 5000 -&gt; 1 (5000x fewer time series!)</div>

<p>Look at both halves of Demo 3:</p>
<ul>
<li><strong>Part A:</strong> individual <code>http_req_duration p(95)</code> was almost identical in both runs (<code>30.5 ms</code> vs. <code>30.7 ms</code>), yet placing <code>sleep(250ms)</code> inside the <code>Browse Rooms</code> group inflated <code>group_duration{group:::Browse Rooms}</code> to <code>280.6 ms</code> and flipped the simulated k6 exit code to <code>99</code>. Moving that single <code>sleep()</code> line outside the group dropped <code>group_duration</code> to the true journey sum of <code>25.2 ms</code> (simulated <code>exit=0</code>). As in Demo 2, <code>k6_equiv_exit_code=99</code> is a printed simulation so Part A2 and Part B can still run — the Node.js process exits with <code>0</code> (<code>echo &#36;?</code> outputs <code>0</code>).</li>
<li><strong>Part B:</strong> leaving dynamic IDs/cursors inside the tag key created <strong>5,000 unique series</strong> (~2.72 MB of JS map overhead for just one metric over 5,000 requests). Scale that up to 10 built-in HTTP metrics across a 500,000-request soak test and you generate millions of series — crashing k6 or Prometheus. Normalizing <code>name: &#39;GET /api/rooms/:id&#39;</code> collapsed all 5,000 requests into <strong>1 single time series</strong> (5,000x fewer series); note that <code>approx_heap_delta</code> (<code>196.0 kB</code>) is still non-zero in the normalized branch because the demo stores raw sample values in an array and V8 GC adds run-to-run noise, whereas <code>unique_series</code> stays strictly flat at <code>1</code>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Putting <code>sleep()</code> inside <code>group()</code> OR missing the triple colon in <code>group:::Name</code>.</strong> Both mistakes silently corrupt your test verdict in opposite directions: <code>sleep()</code> inside <code>group()</code> causes <em>false failures</em> (blaming the API for user think time), while typing <code>group:Browse Rooms</code> instead of <code>group:::Browse Rooms</code> causes <em>false passes</em> (zero matching samples!). Always keep <code>sleep()</code> between groups, double-check the three colons <code>group:::</code>, and pair every <code>group_duration</code> threshold with a matching request count threshold.</p></div>

<div class="note-ct"><p><strong>Real-world connection — cuongthai.com:</strong> Three real experiences on <code>cuongthai.com</code> illustrate why dissecting timings and tags matters in production. First, Cloudflare cuts requests that wait past <strong>~100–125 seconds</strong> with HTTP <code>524</code>: watching <code>http_req_waiting</code> (TTFB) warns you long before an AI endpoint hits Cloudflare&#39;s timeout. Second, when testing LLM gateways on <code>cuongthai.com</code>, one gateway performed <em>&quot;fake streaming&quot;</em> — using a streaming protocol yet flushing hundreds of chunks in the exact same millisecond (so users never saw text appear gradually), whereas another gateway streamed tokens gradually; if you measured both gateways with k6, you would expect the fake-streaming gateway to show a high <code>http_req_waiting</code> and near-zero <code>http_req_receiving</code>, while a genuinely streaming gateway would show a much lower <code>http_req_waiting</code> followed by steady <code>http_req_receiving</code>. Third, on <code>02/07/2026</code> a partial build left <code>/api/v1/gifs</code> returning <code>404</code> — without per-endpoint tags, a low-traffic route breaks invisibly behind high-traffic <code>200 OK</code> feed requests.</p></div>

<h3>5. &quot;What if…?&quot; scenarios, real incidents, and the attacker&#39;s angle</h3>
<p>Before shipping your instrumented k6 scripts, pressure-test your understanding against three tricky <strong>&quot;What if…?&quot;</strong> edge cases:</p>
<ol>
<li><strong>What if you attach a custom tag with a typo inside <code>options.thresholds</code> (e.g., <code>{endpoint:book_create}</code> instead of <code>{endpoint:booking_create}</code>)?</strong> In k6, a sub-metric with zero matching samples does not automatically error out — it can evaluate as a silent pass! Guard every tagged latency threshold with a matching count threshold on the <em>exact same tag filter</em>, such as <code>&#39;http_reqs{endpoint:booking_create}&#39;: [&#39;count&gt;=50&#39;]</code>.</li>
<li><strong>What if you want a custom <code>Trend</code> to show milliseconds in k6&#39;s summary instead of plain raw numbers?</strong> Pass <code>true</code> as the second constructor argument: <code>new Trend(&#39;labflow_booking_db_wait_ms&#39;, true)</code>. Without <code>true</code>, k6 treats the values as unitless floats and prints <code>avg=344</code> instead of <code>avg=344ms</code>.</li>
<li><strong>What if two tests run against staging at the same time?</strong> Remember the real <code>cuongthai.com</code> lesson where <code>Upstream stream ended without a terminal response event</code> was nearly blamed on a broken model before realizing an overlapping benchmark was saturating the server. Always attach run-level tags via <code>options.tags = { run_id: __ENV.RUN_ID, env: &#39;staging&#39; }</code> (or <code>k6 run --tag run_id=pr-412</code>) and coordinate staging slots before running.</li>
</ol>

<p><strong>Real-world engineering lessons (verified public sources):</strong></p>
<ul>
<li><strong>Discord&#39;s storage migration (06/03/2023):</strong> When Discord migrated trillions of messages from 177 Cassandra nodes to 72 ScyllaDB nodes plus Rust data services with request coalescing, they reported read latency and write latency <em>separately</em> — showing historical message read <code>p99</code> dropped from <code>40–125 ms</code> to <code>15 ms</code> while write <code>p99</code> dropped from <code>5–70 ms</code> to <code>5 ms</code>. Reporting read and write <code>p99</code> independently lets engineers verify each path&#39;s distinct latency profile rather than collapsing both into one blended number.</li>
<li><strong>Cloudflare outage (18/11/2025):</strong> A database permission change caused a Bot Management feature file to double past a fixed 200-feature preallocation limit in the FL2 core proxy, triggering widespread <code>5xx</code> errors. The same engineering principle governs metrics and tags: <strong>never leave cardinality or array/map growth unbounded</strong> — treat dynamic URLs and tag values as untrusted inputs with strict normalization.</li>
</ul>

<p><strong>Attacker / bad-actor angle (and how to defend):</strong></p>
<ul>
<li><strong>Metric cardinality bombing (Observability DoS):</strong> An attacker sends thousands of requests with random path IDs or cache-busting query strings (<code>/api/rooms/99999?cb=&lt;uuid&gt;</code>). If your server middleware or load-test exporter puts raw URLs into Prometheus/Grafana labels, memory usage spikes until the monitoring pipeline OOMs — blinding your on-call team right before a real attack. <em>Defense:</em> always label by normalized Express/Spring route template (<code>/api/rooms/:id</code>), drop query strings, and enforce a small fixed set of custom tags.</li>
<li><strong>Asymmetric slow-endpoint targeting:</strong> Real attackers never waste botnet traffic on your cheap cached <code>GET /api/rooms</code> endpoint; they hammer your heavy 4% write or export endpoints (<code>POST /api/bookings</code>, <code>GET /api/reports/export</code>). If your load tests only track untagged global <code>p(95)</code>, you leave an expensive endpoint unguarded in production. <em>Defense:</em> tag and threshold every heavy route individually, paginate/cap export sizes, and apply per-route rate limits (see <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3 — Rate limiting</a>; always keep your own load tests strictly on <code>127.0.0.1</code> or authorized staging per <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>).</li>
</ul>

<h3>6. How companies do this in practice</h3>
<p>On production engineering teams (FPT Software enterprise projects, e-commerce flash-sale prep, fintech APIs), metric and tag discipline is standardized across the repository before anyone writes complex scenarios:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Lock a small tag taxonomy</div><div class="lz-nsub">Define a shared allowlist of tag keys in <code>k6/lib/tags.js</code>: <code>endpoint</code> (10–30 route names max), <code>flow</code> (<code>read</code>/<code>write</code>), <code>env</code>, and <code>release</code>. Code review rejects any raw user ID or UUID inside a tag.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Wrap HTTP helpers to normalize <code>name</code></div><div class="lz-nsub">Teams rarely call bare <code>http.get()</code> everywhere; they wrap a tiny helper <code>apiGet(template, params)</code> that automatically sets <code>tags.name</code> and <code>tags.endpoint</code> so dynamic URLs never leak into time series.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Track 3–5 domain custom metrics</div><div class="lz-nsub">Pair RED HTTP metrics with a handful of business metrics (<code>bookings_confirmed</code> Counter, <code>booking_biz_ok</code> Rate, <code>db_wait_ms</code> Trend) so soft business failures cannot pass behind HTTP 200.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Correlate tags with Grafana &amp; CI</div><div class="lz-nsub">Keep tag names aligned with your Prometheus/Grafana server labels so in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-4-xuat-so-lieu">Lesson 4.4</a> you can overlay k6&#39;s <code>http_req_waiting{endpoint:booking_create}</code> directly on top of PostgreSQL query latency.</div></div></div>
</div>

<p>In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-5-auth-data">Lesson 3.5</a>, we will feed real authentication tokens and multi-user CSV/<code>SharedArray</code> datasets into these tagged endpoints; and in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-2-nhieu-scenario">Lesson 4.2</a>, you will combine per-endpoint tags with per-scenario thresholds so browsing, booking, and background traffic run side-by-side cleanly.</p>

<h3>7. What interviewers will ask</h3>
<ol>
<li><strong>Intern / Fresher — &quot;In k6, what is the difference between <code>http_req_waiting</code> and <code>http_req_duration</code>? If <code>http_req_duration</code> is 400 ms but <code>http_req_waiting</code> is 10 ms, where is the bottleneck?&quot;</strong>
  <ul>
  <li><em>Model answer:</em> <code>http_req_waiting</code> is Time To First Byte (TTFB) — how long the server took to compute and send the first byte. <code>http_req_duration = http_req_sending + http_req_waiting + http_req_receiving</code> (and excludes TCP connect/TLS). If duration is 400 ms while waiting is only 10 ms, the remaining ~390 ms is mostly <code>http_req_receiving</code> (or <code>sending</code>). That points to one of two causes: (1) an oversized response payload or slow network link (missing pagination, unused JSON fields, missing gzip/brotli), <em>or</em> (2) a streaming/chunked server (DB cursor streaming, SSE, chunked writes) that flushed the first byte early and spent time querying or generating subsequent chunks slowly. Always check <code>data_received</code> per request and whether the endpoint streams before ruling out backend/SQL work.</li>
  <li><em>Follow-up &quot;why&quot;:</em> &quot;What if both <code>http_req_duration</code> and <code>http_req_waiting</code> are 15 ms, yet users complain the API feels slow?&quot; &rarr; Check <code>http_req_blocked</code>, <code>http_req_connecting</code>, and <code>http_req_tls_handshaking</code> (excluded from <code>http_req_duration</code>), plus frontend waterfalls (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-1-cwv">Lesson 11.1</a>).</li>
  <li><em>Common mistake:</em> Saying <code>http_req_duration</code> includes TCP handshake and TLS negotiation — it does not!</li>
  </ul>
</li>
<li><strong>Junior (1–2 years) — &quot;Why can an overall <code>http_req_duration p(95) &lt; 300ms</code> pass when your checkout/booking API takes 500 ms? How do you fix it in k6?&quot;</strong>
  <ul>
  <li><em>Model answer:</em> Traffic-mix masking: if checkout/booking is only 4% of total requests and the other 96% are fast cached reads under 20 ms, the combined 95th percentile falls inside the fast 96% and passes falsely. Fix it by tagging every request with a low-cardinality <code>endpoint</code> tag (e.g., <code>{ tags: { endpoint: &#39;booking_create&#39;, name: &#39;POST /api/bookings&#39; } }</code>) and setting separate thresholds on <code>&#39;http_req_duration{endpoint:booking_create,expected_response:true}&#39;</code> paired with a minimum sample-count threshold <code>&#39;http_reqs{endpoint:booking_create}&#39;: [&#39;count&gt;=100&#39;]</code>.</li>
  <li><em>Follow-up &quot;why&quot;:</em> &quot;Why did you also override the <code>name</code> tag on dynamic URLs like <code>/api/rooms/101</code>?&quot; &rarr; To prevent high-cardinality time-series explosion when thousands of unique IDs are requested.</li>
  <li><em>Common mistake:</em> Suggesting &quot;just lower the global threshold to <code>p(99)&lt;300</code>&quot; — that still conflates read SLOs with write SLOs and makes triage impossible.</li>
  </ul>
</li>
<li><strong>Mid-level (2–3 years) — &quot;Pick the right k6 custom metric type (<code>Counter</code>, <code>Gauge</code>, <code>Rate</code>, <code>Trend</code>) for: (a) tracking cache hit ratio, (b) tracking current queue depth, (c) tracking server-side DB wait from an HTTP header, (d) counting confirmed orders.&quot;</strong>
  <ul>
  <li><em>Model answer:</em> (a) <code>Rate</code> (pass <code>true</code> on hit, <code>false</code> on miss &rarr; gives ratio <code>0.0</code>–<code>1.0</code>); (b) <code>Gauge</code> (goes up and down, reports latest/min/max); (c) <code>Trend</code> with <code>isTime=true</code> (<code>new Trend(&#39;db_wait_ms&#39;, true)</code> &rarr; computes p50/p95/p99); (d) <code>Counter</code> (monotonically sums total confirmed orders and orders/sec). All four must be initialized in the <code>init</code> context, never inside <code>default()</code>.</li>
  <li><em>Follow-up &quot;why&quot;:</em> &quot;Why not use two <code>Counter</code>s instead of a <code>Rate</code> for cache hit ratio?&quot; &rarr; You cannot divide two Counters inside a k6 threshold expression, whereas a <code>Rate</code> metric directly supports <code>&#39;cache_hit_rate&#39;: [&#39;rate&gt;=0.85&#39;]</code>.</li>
  <li><em>Common mistake:</em> Using <code>Gauge</code> for request latency (loses all percentile distribution and only keeps last/min/max) or instantiating metrics inside <code>default()</code>.</li>
  </ul>
</li>
<li><strong>Senior / SRE (3+ years) — &quot;A teammate wrapped a multi-step checkout flow in <code>group()</code> and suddenly CI started failing <code>group_duration{group:::Checkout} p(95)&lt;400</code> even though every individual HTTP request is under 30 ms. What are the two most likely causes?&quot;</strong>
  <ul>
  <li><em>Model answer:</em> First, check whether a <code>sleep()</code> (think time) was placed <em>inside</em> the <code>group()</code> callback — <code>group_duration</code> measures wall-clock time of the entire callback including <code>sleep()</code>. Second, check whether the group executes many sequential requests (a waterfall of 15 calls &times; 30 ms = 450 ms) or expensive synchronous JS work (like parsing huge JSON or hashing) inside the callback. Also check the opposite bug: if someone fixes the threshold by typing <code>group:Checkout</code> (one colon instead of three <code>group:::Checkout</code>), it will falsely pass with 0 samples.</li>
  <li><em>Follow-up &quot;why&quot;:</em> &quot;When would you avoid <code>group()</code> altogether and use plain custom tags instead?&quot; &rarr; For single-request categorization or deeply nested flows where tags are flatter, cheaper, and easier to query in Prometheus/Grafana.</li>
  <li><em>Common mistake:</em> Assuming <code>group_duration</code> only sums the HTTP request durations inside the group and ignores <code>sleep()</code> or local JS execution time.</li>
  </ul>
</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run Demo 1 (<code>node chay/perf-3-4-metric-tag/01-waiting-vs-duration.mjs</code>), then edit <code>CHUNK_BYTES</code> from <code>4 * 1024 * 1024</code> to <code>8 * 1024 * 1024</code> (doubling the unpaginated export from 64 MB to 128 MB, with zero artificial chunk delay) while leaving <code>SLOW_QUERY_WAIT_MS</code> unchanged. Re-run and verify that <code>http_req_receiving p(95)</code> increases roughly proportionally (on our machine, from ~32 ms to ~58 ms) while <code>http_req_waiting p(95)</code> stays low (~6–7 ms).</li>
<li>Run Demo 2 (<code>node chay/perf-3-4-metric-tag/02-custom-metrics-va-tag-endpoint.mjs</code>). Tightening LabFlow&#39;s booking SLO, change <code>BOOKING_P95_SLO_MS</code> from <code>300</code> to <code>30</code> (leaving <code>OVERALL_P95_SLO_MS = 300</code> unchanged) and re-run: confirm that even Run 2 now prints <code>[FAIL &lt;30ms]</code> for <code>http_req_duration{endpoint:booking_create}</code> and flips the simulated k6 exit code to <code>exit=99</code> (while the Node process itself exits <code>0</code>), even though the untagged global <code>p(95)</code> still prints ~20 ms <code>[PASS &lt;300ms]</code>!</li>
<li>Run Demo 3 (<code>node chay/perf-3-4-metric-tag/03-group-journey-va-cardinality.mjs</code>). Change <code>CARDINALITY_SAMPLES</code> from <code>5000</code> to <code>20000</code> and verify that <strong>only <code>unique_series</code></strong> stays constant at <code>1</code> for normalized <code>name</code> tags (versus scaling linearly to <code>20000</code> for raw dynamic URLs); note that <code>approx_heap_delta</code> can grow in <em>both</em> branches (the <code>samples</code> array still grows with sample count and V8 GC adds noise), with the raw dynamic URL branch consuming substantially more heap.</li>
<li>Record your LabFlow tag taxonomy (at least 4 normalized <code>endpoint</code> names, 2 custom metrics, and 1 <code>group()</code> journey rule) into your <code>perf-log.md</code> notebook from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lesson 0.4</a> so it is ready for the Chapter 3 Lab.</li>
</ol>
<p><strong>Done when:</strong> you have run all three scripts locally with zero errors, observed <code>http_req_receiving</code> grow independently of <code>http_req_waiting</code> when doubling <code>CHUNK_BYTES</code>, triggered simulated <code>exit=99</code> (<code>[FAIL &lt;30ms]</code>) on <code>booking_create</code> while untagged <code>p(95)</code> stayed green, seen <code>unique_series=20000</code> collapse to <code>1</code>, and logged your LabFlow metric + tag spec in <code>perf-log.md</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">http_req_waiting (TTFB)</span><span class="v">Time To First Byte: how long the client waits after sending a request until the first byte of the server&#39;s response arrives.</span></div>
<div class="kv"><span class="k">http_req_duration</span><span class="v">Built-in k6 Trend equal to <code>sending + waiting + receiving</code>; it does NOT include <code>blocked</code>, <code>connecting</code>, or <code>tls_handshaking</code>.</span></div>
<div class="kv"><span class="k">Counter / Gauge / Rate / Trend</span><span class="v">The four custom metric types in <code>k6/metrics</code> for totals, point-in-time values, pass/fail ratios, and percentile distributions.</span></div>
<div class="kv"><span class="k">Tag (Metric label)</span><span class="v">A key-value pair attached to k6 samples (such as <code>{ endpoint: &#39;booking_create&#39; }</code>) to slice metrics and thresholds by route or flow.</span></div>
<div class="kv"><span class="k">High cardinality</span><span class="v">Having thousands or millions of unique tag values (e.g., raw IDs in URLs), which explodes memory usage in k6 and Prometheus.</span></div>
<div class="kv"><span class="k">Traffic-mix masking</span><span class="v">When a high-volume fast endpoint dominates an untagged aggregate <code>p(95)</code>, hiding a slow low-volume critical endpoint.</span></div>
<div class="kv"><span class="k">group() &amp; group_duration</span><span class="v">k6 helper that wraps a multi-step user journey, attaches a <code>::Name</code> group tag, and times the full callback (including any inner <code>sleep()</code>!).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><code>http_req_duration = http_req_sending + http_req_waiting + http_req_receiving</code>; comparing <code>http_req_waiting</code> (TTFB) against <code>http_req_receiving</code> — together with <code>data_received</code>/req and whether the server streams — separates backend/DB slowness from oversized payloads, while <code>connecting</code>/<code>tls_handshaking</code> expose broken Keep-Alive.</li>
<li>Declare all custom metrics (<code>Counter</code>, <code>Gauge</code>, <code>Rate</code>, <code>Trend</code>) in the <code>init</code> context (top level), pass <code>true</code> to <code>new Trend(name, true)</code> for millisecond formatting, and use them to catch business failures invisible to HTTP status codes.</li>
<li>Never rely solely on untagged global <code>http_req_duration</code>: an 80/16/4 traffic mix lets a <code>19.6 ms</code> overall <code>p(95)</code> hide a <code>358.5 ms</code> booking bottleneck! Always tag by <code>endpoint</code> and threshold each critical route plus its sample <code>count</code> and <code>http_req_failed</code> rate.</li>
<li>Always normalize dynamic URLs via <code>{ tags: { name: &#39;GET /api/rooms/:id&#39; } }</code> (or <code>http.url</code>) to prevent high-cardinality time-series explosion in k6 and Prometheus.</li>
<li>Use <code>group()</code> to measure multi-step journeys via <code>group_duration{group:::Name}</code> (three colons!), and always place <code>sleep()</code> <em>between</em> groups rather than inside them.</li>
<li>Check both transport and business metrics before and after every change — a real optimization proves itself in the exact tagged sub-metric and custom metric you targeted.</li>
</ul>

<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Official Documentation — Metrics, Tags &amp; Groups</span><span class="lc-sub">Complete reference for built-in HTTP timings, custom metrics (Counter/Gauge/Rate/Trend), systemTags, http.url, and group().</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP Protocol &amp; Connection Management</span><span class="lc-sub">Reference for HTTP request/response phases, Keep-Alive connection reuse, status codes, and payload compression headers.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Why separating latency of successful vs. failed requests and tracking per-endpoint signals prevents blind spots under load.</span></span>
</a>
<a class="link-card" href="https://www.brendangregg.com/usemethod.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg — The USE Method</span><span class="lc-sub">How to map high http_req_waiting vs. high http_req_receiving down to the exact saturated host resource.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages</span><span class="lc-sub">Discord&#39;s engineering article on migrating from Cassandra to ScyllaDB, reporting historical read p99 and write p99 latencies separately.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.4 · k6 căn bản</span>
<h2>Chỉ số có sẵn, chỉ số tự định nghĩa và tag trong k6: nhìn rõ tầng nào chậm và endpoint nào hỏng</h2>
<p class="lead">Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Bài 3.3</a>, bạn đã biến các con số độ trễ và lỗi thành chốt chặn đạt/không đạt tự động bằng <code>options.thresholds</code>. Thế nhưng chỉ đặt một ngưỡng tổng trên <code>http_req_duration</code> vẫn khiến bạn mù ở hai chỗ cực kỳ nguy hiểm: nó không nói cho bạn biết <em>tầng nào</em> đang chậm (server nghĩ lâu hay tải body quá nặng?), và một endpoint nhanh có lưu lượng lớn có thể che khuất hoàn toàn một endpoint đặt phòng đang vỡ trận. Hôm nay bạn sẽ mổ xẻ từng pha thời gian của k6 (<code>http_req_waiting</code> so với <code>http_req_duration</code>), tự dựng đủ bốn kiểu chỉ số tự định nghĩa (<code>Counter</code>, <code>Gauge</code>, <code>Rate</code>, <code>Trend</code>), gắn <strong>tag (nhãn phân loại)</strong> theo từng endpoint mà không dính bẫy nổ bộ nhớ, và đo cả hành trình nhiều bước bằng <code>group()</code>.</p>

<h3>1. Giải phẫu thời gian có sẵn trong k6: http_req_waiting so với http_req_duration</h3>
<p>Hãy tưởng tượng <strong>quán phở giờ trưa</strong>. Một khách bước vào, gọi món, đứng chờ bếp nấu, rồi khệ nệ bê một thùng mười hộp mang về ra tận xe máy. Nếu bạn chỉ bấm một chiếc đồng hồ tổng từ lúc gọi món tới lúc ra tới xe và thấy &quot;mất 15 phút&quot;, bạn sẽ <em>không biết</em> bếp đang nghẽn nồi nước dùng (nút thắt xử lý) hay do khách mua quá nhiều hộp nặng nên bê ra cửa lâu (nút thắt truyền tải). Trong Grafana k6, <code>http_req_duration</code> chính là chiếc đồng hồ tổng đó, còn <code>http_req_waiting</code> tách riêng đúng khoảng thời gian bếp đang nấu.</p>

<p>Mỗi lần một VU gọi <code>http.get()</code> hay <code>http.post()</code>, k6 tự động chia vòng đời yêu cầu thành sáu chỉ số có sẵn dạng <strong>Trend</strong> (đơn vị mili-giây). Hãy nhìn thật kỹ ba đoạn nào CỘNG VÀO <code>http_req_duration</code> — và ba đoạn nào nằm <em>NGOÀI</em> nó:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Pha 1 · Chặn</span><span class="lz-t"><code>http_req_blocked</code></span><span class="lz-d">Thời gian chờ chỗ kết nối TCP trống hoặc tra DNS trước khi bắt đầu. <strong>Không</strong> nằm trong <code>http_req_duration</code>.</span></div>
<div class="lz-step"><span class="lz-k">Pha 2 · Bắt tay TCP</span><span class="lz-t"><code>http_req_connecting</code></span><span class="lz-d">Bắt tay TCP 3 bước với máy chủ. Rơi về <code>0 ms</code> khi Keep-Alive tái sử dụng kết nối. <strong>Không</strong> nằm trong <code>http_req_duration</code>.</span></div>
<div class="lz-step"><span class="lz-k">Pha 3 · Bắt tay TLS</span><span class="lz-t"><code>http_req_tls_handshaking</code></span><span class="lz-d">Thương lượng chứng chỉ HTTPS. Bằng <code>0 ms</code> với HTTP thường hoặc phiên TLS dùng lại. <strong>Không</strong> nằm trong <code>http_req_duration</code>.</span></div>
<div class="lz-step"><span class="lz-k">Pha 4 · Gửi đi</span><span class="lz-t"><code>http_req_sending</code></span><span class="lz-d">Đẩy header và body yêu cầu lên máy chủ. <strong>Có cộng</strong> vào <code>http_req_duration</code>.</span></div>
<div class="lz-step"><span class="lz-k">Pha 5 · TTFB</span><span class="lz-t"><code>http_req_waiting</code></span><span class="lz-d">Time To First Byte (thời gian tới byte đầu tiên): chờ server/CSDL xử lý xong và nhả byte đầu tiên của phản hồi. <strong>Có cộng</strong> vào <code>http_req_duration</code>.</span></div>
<div class="lz-step"><span class="lz-k">Pha 6 · Nhận về</span><span class="lz-t"><code>http_req_receiving</code></span><span class="lz-d">Tải phần còn lại của thân phản hồi cho tới byte cuối. Nhảy vọt khi trả JSON khổng lồ không phân trang hoặc không nén. <strong>Có cộng</strong> vào <code>http_req_duration</code>.</span></div>
</div>

<p>Thuộc lòng đúng đẳng thức của k6:</p>
<p><code>http_req_duration = http_req_sending + http_req_waiting + http_req_receiving</code></p>
<p>Nhìn ngay giá trị thực chiến của đẳng thức này khi bạn đi chẩn đoán sự cố chậm:</p>
<ul>
<li><strong><code>http_req_waiting</code> cao, <code>http_req_receiving</code> bé tí:</strong> máy chủ hoặc CSDL mất nhiều thời gian tính toán trước khi trả được byte đầu tiên (truy vấn SQL chậm, kẹt khoá, nghẽn event loop, gọi API bên thứ ba chậm). Bật nén gzip ở đây gần như vô ích — bạn cần profile backend hoặc soi SQL (Chương 6–8).</li>
<li><strong><code>http_req_waiting</code> thấp, <code>http_req_receiving</code> cao vút:</strong> máy chủ trả byte đầu nhanh, còn thời gian lại tích tụ trong lúc đọc phần thân phản hồi. Thường đây là dấu hiệu khối dữ liệu trả về quá to hoặc băng thông hẹp (quên phân trang, trả thừa 50 cột JSON không dùng, tắt gzip/brotli). <strong>Ngoại lệ quan trọng:</strong> nếu máy chủ <em>stream</em> phản hồi (cursor CSDL, Server-Sent Events / SSE, hoặc ghi từng khúc trả header/byte đầu sớm rồi mới tính toán hay truy vấn chậm các khúc sau), thời gian xử lý backend và SQL sau byte đầu <em>cũng</em> rơi vào <code>http_req_receiving</code>! Luôn kiểm kích thước phản hồi (<code>data_received</code> trên mỗi yêu cầu) và xem endpoint có stream hay không trước khi loại trừ CSDL; chỉ khi <code>data_received</code>/req lớn (hoặc mạng hẹp) trên phản hồi không stream thì cắt gọn/nén payload mới là thuốc đúng bệnh.</li>
<li><strong><code>http_req_duration</code> thấp, nhưng <code>http_req_connecting</code> hoặc <code>http_req_tls_handshaking</code> cao:</strong> bản thân API rất nhanh, nhưng người dùng vẫn thấy chậm vì mỗi yêu cầu lại phải mở kết nối TCP/TLS mới (hỏng Keep-Alive, cấu hình nginx upstream sai — xem <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Bài 10.4</a>).</li>
</ul>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-4-5-keepalive-pool">Networking 4.5 — Keep-alive, pool kết nối và timeout trong code của bạn</a>: bài đó đã giải thích cơ chế bắt tay TCP và vì sao tái sử dụng socket giúp tránh trả thuế kết nối lặp lại. Sang k6 ở đây, bạn soi thẳng chỉ số <code>http_req_connecting</code> để phát hiện lỗi mất Keep-Alive ngay dưới tải.</p></div>

<p>Cùng với sáu pha thời gian, k6 cung cấp sẵn nhóm chỉ số tổng quan bạn đã gặp ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-2-script-dau">Bài 3.2</a>: <code>http_reqs</code> (Counter — tổng số yêu cầu và RPS), <code>http_req_failed</code> (Rate — tỉ lệ lỗi), <code>iterations</code> (Counter — số vòng lặp), <code>iteration_duration</code> (Trend — có cộng cả <code>sleep()</code>!), <code>data_sent</code> và <code>data_received</code> (Counter tính bằng byte), <code>checks</code> (Rate), và <code>vus</code> / <code>vus_max</code> (Gauge). Đặt <code>http_req_waiting</code> cạnh <code>http_req_duration</code> và <code>data_received</code> giúp bạn tách rạch ròi lỗi chậm do backend hay do payload quá béo chỉ trong vài giây.</p>

<p>Dưới đây là cách viết ngưỡng tách riêng thời gian chờ server với thời gian nhận dữ liệu trong kịch bản Grafana k6 thật (đoạn này không chạy trực tiếp trong bài vì máy soạn không cài <code>k6</code>; phép đo tách từng pha và tối ưu Trước/Sau tương đương chạy thật ở Demo 1 ngay bên dưới):</p>

<pre><code class="language-javascript"><span class="tok-comment">// k6/labflow-timings.js (minh hoạ — KHÔNG chạy trên máy soạn vì không cài k6;</span>
<span class="tok-comment">// hành vi đo tách pha &amp; tối ưu Trước/Sau tương đương chạy thật ở Demo 1 bên dưới)</span>
import http from &#39;k6/http&#39;;
import { check, sleep } from &#39;k6&#39;;

const BASE_URL = __ENV.BASE_URL || &#39;http://127.0.0.1:3000&#39;;

export const options = {
  vus: 10,
  duration: &#39;30s&#39;,
  summaryTrendStats: [&#39;avg&#39;, &#39;min&#39;, &#39;med&#39;, &#39;max&#39;, &#39;p(90)&#39;, &#39;p(95)&#39;, &#39;p(99)&#39;],
  thresholds: {
    <span class="tok-comment">// Tách thời gian server tính toán (TTFB) khỏi tổng thời gian tải</span>
    &#39;http_req_waiting{expected_response:true}&#39;: [&#39;p(95)&lt;150&#39;],
    &#39;http_req_receiving{expected_response:true}&#39;: [&#39;p(95)&lt;50&#39;],
    &#39;http_req_duration{expected_response:true}&#39;: [&#39;p(95)&lt;200&#39;],
    <span class="tok-comment">// Bắt lỗi hỏng Keep-Alive nếu thời gian bắt tay TCP tăng vọt</span>
    http_req_connecting: [&#39;p(95)&lt;20&#39;],
  },
};

export default function () {
  const res = http.get(BASE_URL + &#39;/api/reports/export?page=1&amp;limit=20&#39;);
  check(res, {
    &#39;status is 200&#39;: (r) =&gt; r.status === 200,
    <span class="tok-comment">// Có thể đọc trực tiếp từng pha của yêu cầu qua res.timings</span>
    &#39;TTFB under 150ms&#39;: (r) =&gt; r.timings.waiting &lt; 150,
  });
  sleep(0.5);
}</code></pre>

<h4>Demo 1: Tách <code>http_req_waiting</code> (TTFB) khỏi <code>http_req_receiving</code> — và đo thật Trước/Sau khi tối ưu API xuất báo cáo</h4>
<p>Hãy chạy <code>chay/perf-3-4-metric-tag/01-waiting-vs-duration.mjs</code> đánh vào máy chủ <code>node:http</code> dựng cục bộ tại <code>127.0.0.1:19727</code>. Chương trình bám thẳng vào các sự kiện socket và phản hồi của Node (<code>socket</code>, <code>connect</code>, <code>finish</code>, <code>response</code>, <code>end</code>) để đo đúng <code>connecting</code>, <code>sending</code>, <code>waiting</code>, <code>receiving</code> và <code>duration = sending + waiting + receiving</code> trên bốn tình huống: endpoint truy vấn chậm (160 ms ở server, JSON 1,3 kB), endpoint xuất báo cáo <strong>64 MB</strong> không phân trang (server trả byte đầu sau ~4 ms, đẩy thẳng 16 khúc &times; 4 MB với <strong>không hề có độ trễ nghỉ giả giữa các khúc</strong> — chọn 64 MB vì mạng loopback nội bộ truyền tới nhiều GB/s, còn qua mạng WAN thật chỉ vài MB đã đủ làm <code>receiving</code> tăng vọt), bản <strong>đã sửa</strong> có phân trang (<code>?page=1&amp;limit=20</code>, JSON 1,3 kB), và cùng bản gọn đó khi tắt Keep-Alive:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-3-4-metric-tag/01-waiting-vs-duration.mjs (đoạn lõi — không trễ nghỉ khúc, bám sự kiện đo pha)</span>
export const PORT = 19727;
export const SAMPLES_PER_CASE = 20;
export const SLOW_QUERY_WAIT_MS = 160;
export const CHUNK_COUNT = 16;
export const CHUNK_BYTES = 4 * 1024 * 1024; <span class="tok-comment">// 4 MB x 16 = 64 MB đẩy thẳng qua loopback</span>

<span class="tok-comment">// Vòng ghi Case B phía server: KHÔNG setTimeout giữa các khúc, chỉ tôn trọng backpressure</span>
const sendNext = () =&gt; {
  while (sent &lt; CHUNK_COUNT) {
    sent += 1;
    if (!res.write(HEAVY_CHUNK)) { res.once(&#39;drain&#39;, sendNext); return; }
  }
  res.end();
};

res.on(&#39;end&#39;, () =&gt; {
  const tEnd = performance.now();
  const connecting = reusedSocket ? 0 : Math.max(0, tConnect - tSocket);
  const sending = Math.max(0, tReqSent - tConnect);
  const waiting = Math.max(0, tFirstByte - tReqSent); <span class="tok-comment">// TTFB</span>
  const receiving = Math.max(0, tEnd - tFirstByte);
  <span class="tok-comment">// Đúng công thức k6: http_req_duration KHÔNG cộng connecting</span>
  const duration = sending + waiting + receiving;
  resolve({ status: res.statusCode, reusedSocket, connecting, sending, waiting, receiving, duration, bytesReceived });
});</code></pre>

<p>Đo trên máy soạn (macOS arm64, Node v26.8.1), một lần chạy — máy bạn sẽ khác:</p>
<div class="out">=== Demo 1: http_req_waiting (TTFB) vs http_req_receiving vs http_req_duration ===
Host: 127.0.0.1:19727 | Samples/case: 20 | Node: v26.8.1

[CASE A — Slow Backend/DB (small JSON)]
  path                 : /api/rooms/slow-query (keepAlive=true, reused=20/20)
  http_req_connecting  : med=0.00ms
  http_req_sending     : med=0.03ms
  http_req_waiting     : p(95)=162.47ms   (TTFB share=99.9% of duration)
  http_req_receiving   : p(95)=0.09ms
  http_req_duration    : p(95)=162.55ms   (sending + waiting + receiving)
  data_received        : 26.6 kB (1.3 kB/req)

[CASE B — BEFORE Fix: Huge 64MB Export (no chunk delay, real loopback transfer)]
  path                 : /api/reports/export (keepAlive=true, reused=20/20)
  http_req_connecting  : med=0.00ms
  http_req_sending     : med=0.03ms
  http_req_waiting     : p(95)=6.61ms   (TTFB share=19.8% of duration)
  http_req_receiving   : p(95)=32.06ms
  http_req_duration    : p(95)=38.36ms   (sending + waiting + receiving)
  data_received        : 1310720.0 kB (65536.0 kB/req)

[CASE C — AFTER Fix: Paginated Export (?page=1&amp;limit=20)]
  path                 : /api/reports/export?page=1&amp;limit=20 (keepAlive=true, reused=20/20)
  http_req_connecting  : med=0.00ms
  http_req_sending     : med=0.02ms
  http_req_waiting     : p(95)=5.29ms   (TTFB share=99.0% of duration)
  http_req_receiving   : p(95)=0.03ms
  http_req_duration    : p(95)=5.33ms   (sending + waiting + receiving)
  data_received        : 26.6 kB (1.3 kB/req)

[CASE D — Same Slim Endpoint WITHOUT Keep-Alive (fresh TCP each req)]
  path                 : /api/reports/export?page=1&amp;limit=20 (keepAlive=false, reused=0/20)
  http_req_connecting  : med=0.13ms
  http_req_sending     : med=0.02ms
  http_req_waiting     : p(95)=5.38ms   (TTFB share=99.3% of duration)
  http_req_receiving   : p(95)=0.05ms
  http_req_duration    : p(95)=5.45ms   (sending + waiting + receiving)
  data_received        : 26.6 kB (1.3 kB/req)

=== Before vs After Summary (Export Endpoint) ===
  http_req_duration p(95) : 38.36ms -&gt; 5.33ms (7.2x faster)
  http_req_receiving p(95): 32.06ms -&gt; 0.03ms
  data_received reduction : 1310720.0 kB -&gt; 26.6 kB (-99.998%)</div>

<p>Đặt Case A cạnh Case B mà xem: hồ sơ thời gian của hai ca chỉ về <strong>hai hướng trái ngược hoàn toàn</strong>! Ở Case A, <code>http_req_waiting</code> là <code>162,47 ms</code> (chiếm 99,9% thời gian) với chỉ <code>1,3 kB/req</code> — máy chủ ngồi tính toán mãi mới nhả byte đầu. Ở Case B, <code>http_req_waiting</code> chỉ có <code>6,61 ms</code> (19,8% thời gian), còn <code>http_req_receiving</code> mất <code>32,06 ms</code> thuần tuý để kéo <code>65536,0 kB/req</code> (64 MB) qua loopback không hề chèn nghỉ giữa các khúc. Đổi sang phân trang ở Case C lập tức kéo <code>http_req_duration p(95)</code> từ <code>38,36 ms</code> xuống <code>5,33 ms</code> (<strong>nhanh gấp 7,2 lần</strong> ngay trên loopback tốc độ nhiều GB/s; qua mạng Internet/4G thật mức chênh sẽ lớn hơn rất nhiều) và giảm <strong>99,998%</strong> lượng dữ liệu truyền tải. Còn ở Case D, tắt Keep-Alive khiến <code>reused=0/20</code> và đẩy <code>http_req_connecting</code> từ <code>0,00 ms</code> lên <code>0,13 ms</code> trên mạng nội bộ 127.0.0.1 — khi chạy qua mạng Internet có HTTPS thật, phần bắt tay TCP + TLS nằm ngoài <code>http_req_duration</code> này có thể cộng thêm hàng chục mili-giây vào mỗi lượt gọi.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Kết luận vội chỉ từ <code>http_req_duration</code> (hoặc thấy <code>http_req_receiving</code> cao liền loại trừ ngay SQL/backend).</strong> Nếu đồng đội báo &quot;<code>http_req_duration p(95)</code> đang cao&quot;, đừng vội lao vào thêm index CSDL trước khi đối chiếu <code>http_req_waiting</code> với <code>http_req_receiving</code> và ngó qua <code>http_req_connecting</code> + <code>http_req_tls_handshaking</code>. Ngược lại, <code>http_req_receiving</code> cao cũng <em>không</em> tự động chứng minh lỗi do payload hay mạng: nếu endpoint có stream dữ liệu (cursor CSDL, SSE, ghi từng khúc), phần xử lý/SQL chậm sau byte đầu cũng dồn vào <code>http_req_receiving</code>. Luôn kiểm <code>data_received</code>/req và xem server có stream hay không trước khi chọn giữa <code>EXPLAIN ANALYZE</code>, cắt gọn/nén payload, hay sửa Keep-Alive / tái sử dụng phiên TLS.</p></div>

<h3>2. Chỉ số tự định nghĩa (Custom metrics) trong k6: Counter, Gauge, Rate và Trend</h3>
<p>Các chỉ số HTTP có sẵn chỉ nhìn thấy <strong>tầng giao vận</strong>: mã trạng thái, số byte và đồng hồ mạng. Chúng hoàn toàn mù tịt về nghiệp vụ: LabFlow có thật sự xác nhận được đơn đặt phòng không, trong JSON trả về còn bao nhiêu chỗ trống, Redis có trúng cache qua header <code>X-Cache: HIT</code> không, hay thời gian CSDL nội bộ trong header <code>X-Db-Wait-Ms</code> là bao nhiêu. Để đo những tín hiệu đặc thù của sản phẩm, Grafana k6 cung cấp bốn lớp chỉ số tự định nghĩa trong mô-đun <code>k6/metrics</code>: <strong>Counter (bộ đếm cộng dồn)</strong>, <strong>Gauge (đồng hồ tức thời)</strong>, <strong>Rate (tỉ lệ)</strong> và <strong>Trend (phân bố xu hướng)</strong>.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-1-bon-loai-chi-so">Observability 4.1 — Chỉ số là gì, và bốn loại của nó</a>: bài đó giới thiệu bốn kiểu chỉ số phía máy chủ của Prometheus (Counter, Gauge, Histogram, Summary). <em>Điểm khác biệt khi sang k6:</em> k6 giữ nguyên <code>Counter</code> và <code>Gauge</code>, tách riêng kiểu <code>Rate</code> cho tỉ lệ đúng/sai, và dùng <code>Trend</code> thay cho Histogram/Summary (tự tính sẵn min, med, avg, max và mọi phân vị <code>p(N)</code> bạn cần).</p></div>

<p>Dùng chồng quyết định sau để chọn đúng kiểu chỉ số tự định nghĩa trước khi viết dòng mã đầu tiên:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Counter</span><span class="lz-v"><strong>Tổng cộng dồn</strong> (chỉ tăng, cộng thêm giá trị mới). Dùng cho: số lượt đặt phòng thành công, số lần trúng cache, số lượt retry, số lỗi nghiệp vụ. Ngưỡng hỗ trợ: <code>count</code>, <code>rate</code> (mỗi giây).</span></div>
<div class="lz-layer"><span class="lz-k">Gauge</span><span class="lz-v"><strong>Giá trị tức thời tại một thời điểm</strong> (lên xuống tuỳ ý; bảng tóm tắt in giá trị cuối <code>value</code>, <code>min</code>, <code>max</code>). Dùng cho: số ghế trống còn lại, độ dài hàng đợi API trả về, số tác vụ đang chạy. Ngưỡng hỗ trợ: <code>value</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Rate</span><span class="lz-v"><strong>Tỉ lệ mẫu khác 0 / đúng</strong> (<code>true</code>/<code>1</code> so với <code>false</code>/<code>0</code>, thang <code>0.0</code>–<code>1.0</code>). Dùng cho: tỉ lệ đặt phòng thành công về nghiệp vụ, tỉ lệ trúng cache, tỉ lệ đạt SLA. Ngưỡng hỗ trợ: <code>rate</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Trend</span><span class="lz-v"><strong>Phân bố thống kê của tập số</strong> (truyền tham số thứ hai <code>true</code> để định dạng mili-giây: <code>new Trend(&#39;booking_db_ms&#39;, true)</code>). Dùng cho: thời gian truy vấn DB từ header, kích thước payload từng yêu cầu, độ trễ xếp hàng. Ngưỡng hỗ trợ: <code>avg</code>, <code>min</code>, <code>med</code>, <code>max</code>, <code>p(N)</code>.</span></div>
</div>

<p>Có một luật cứng trong k6 bạn tuyệt đối không được quên: <strong>luôn khởi tạo chỉ số tự định nghĩa ở pha <code>init</code> (cấp ngoài cùng của tệp), KHÔNG BAO GIỜ tạo bên trong hàm <code>default()</code>!</strong> Nếu bạn đặt <code>new Counter(...)</code> trong <code>default()</code>, k6 sẽ báo lỗi ngay lập tức vì mọi chỉ số phải được đăng ký trước khi các VU bắt đầu chạy. Bên trong <code>default()</code>, bạn chỉ gọi <code>metric.add(giá_trị, tags)</code>.</p>

<table>
<thead>
<tr><th>Kiểu chỉ số</th><th>Khởi tạo ở pha <code>init</code> (ngoài cùng)</th><th>Ghi mẫu trong <code>default()</code></th><th>Ví dụ đặt ngưỡng (threshold)</th></tr>
</thead>
<tbody>
<tr><td><code>Counter</code></td><td><code>const bookingsOk = new Counter(&#39;labflow_bookings_confirmed&#39;);</code></td><td><code>bookingsOk.add(1, { endpoint: &#39;booking_create&#39; });</code></td><td><code>&#39;labflow_bookings_confirmed&#39;: [&#39;count&gt;=50&#39;]</code></td></tr>
<tr><td><code>Gauge</code></td><td><code>const slotsLeft = new Gauge(&#39;labflow_room_slots_left&#39;);</code></td><td><code>slotsLeft.add(data.slotsLeft);</code></td><td><code>&#39;labflow_room_slots_left&#39;: [&#39;value&gt;=0&#39;]</code></td></tr>
<tr><td><code>Rate</code></td><td><code>const bizOk = new Rate(&#39;labflow_booking_biz_ok&#39;);</code></td><td><code>bizOk.add(data.ok === true);</code></td><td><code>&#39;labflow_booking_biz_ok&#39;: [&#39;rate&gt;=0.95&#39;]</code></td></tr>
<tr><td><code>Trend</code></td><td><code>const dbWait = new Trend(&#39;labflow_booking_db_wait_ms&#39;, true);</code></td><td><code>dbWait.add(Number(res.headers[&#39;X-Db-Wait-Ms&#39;]));</code></td><td><code>&#39;labflow_booking_db_wait_ms&#39;: [&#39;p(95)&lt;100&#39;]</code></td></tr>
</tbody>
</table>

<h3>3. Gắn tag theo endpoint: tách số để tuyến nhanh không che giấu tuyến chậm</h3>
<p>Nhớ lại tỉ lệ lưu lượng thực tế của LabFlow ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-3-kich-ban">Bài 2.3</a>: giờ mở đăng ký phòng lab, sinh viên mở danh sách phòng liên tục (<strong>80%</strong> <code>GET /api/rooms</code>, lấy từ cache ~10 ms), bấm xem vài phòng chi tiết (<strong>16%</strong> <code>GET /api/rooms/:id</code>, ~15 ms), rồi cuối cùng mới bấm đặt phòng một lần (<strong>4%</strong> <code>POST /api/bookings</code>). Bây giờ giả sử thiếu một index ghép làm <code>POST /api/bookings</code> bị chậm lên <strong>~360 ms</strong> — vượt xa SLO 300 ms — ĐỒNG THỜI 25% lượt đặt bị từ chối mềm với HTTP <code>200 { ok: false, reason: &quot;slot_conflict&quot; }</code>.</p>

<p>Điều gì xảy ra nếu kịch bản k6 của bạn chỉ đặt một ngưỡng gộp <code>http_req_duration: [&#39;p(95)&lt;300&#39;]</code>? Thử nhẩm nhanh: <code>80% + 16% = 96%</code> tổng số yêu cầu hoàn tất dưới 20 ms! Vì 96% lớn hơn hẳn 95%, nên <strong>phân vị p95 của toàn bộ hệ thống rơi gọn ở mức ~20 ms — báo XANH ĐẠT ngon lành</strong> trong khi <em>100% sinh viên bấm đặt phòng</em> đều phải chờ ~350 ms! Đây gọi là <strong>hiệu ứng che lấp do trộn lưu lượng (traffic-mix masking)</strong>, và đó là lý do ngưỡng tổng không gắn tag cực kỳ nguy hiểm trên API có nhiều endpoint.</p>

<p><strong>Tag (nhãn cặp khoá–giá trị gắn lên mẫu chỉ số)</strong> giải quyết dứt điểm bài toán này. Grafana k6 có hai nhóm tag:</p>
<ul>
<li><strong>Tag hệ thống có sẵn (system tags):</strong> k6 tự gắn cho mọi yêu cầu HTTP — <code>method</code>, <code>status</code>, <code>expected_response</code>, <code>url</code>, <code>name</code>, <code>proto</code>, <code>group</code>, <code>scenario</code>, <code>error_code</code>.</li>
<li><strong>Tag tự định nghĩa (custom tags):</strong> do bạn gắn ở ba chỗ: theo từng yêu cầu qua <code>http.get(url, { tags: { endpoint: &#39;rooms_list&#39;, name: &#39;GET /api/rooms&#39; } })</code>, trên <code>check(res, {...}, { endpoint: &#39;booking_create&#39; })</code> hay chỉ số tự định nghĩa <code>.add(val, { endpoint: &#39;booking_create&#39; })</code>, và gắn chung cho toàn lần chạy qua <code>options.tags = { env: &#39;staging&#39;, release: &#39;v1.4.2&#39; }</code>.</li>
</ul>

<p>Khi đã có tag, bạn gắn ngưỡng riêng cho từng endpoint bằng cú pháp dấu ngoặc nhọn — và nhớ luôn kẹp thêm ngưỡng đếm cỡ mẫu <code>count</code> trên <em>đúng bộ lọc tag đó</em> (Bài 3.3) để gõ nhầm tên tag không bị lọt xanh giả vì 0 mẫu:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · Gắn tag</span><span class="lz-t">Gắn <code>endpoint</code> + chuẩn hoá <code>name</code></span><span class="lz-d">Truyền <code>{ tags: { endpoint: &#39;room_detail&#39;, name: &#39;GET /api/rooms/:id&#39; } }</code> cho mọi URL có tham số động.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · Tách nhánh</span><span class="lz-t">Chỉ số con theo từng tuyến</span><span class="lz-d">k6 lọc riêng <code>http_req_duration{endpoint:rooms_list}</code> tách biệt với <code>http_req_duration{endpoint:booking_create}</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · Đặt rào</span><span class="lz-t">SLO riêng + cỡ mẫu tối thiểu</span><span class="lz-d">Tuyến đọc giữ chặt (<code>&lt;100ms</code>), tuyến ghi đặt thực tế (<code>&lt;300ms</code>), kèm ngưỡng <code>count</code> tối thiểu.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · Phán quyết</span><span class="lz-t">Chỉ mặt điểm tên trong CI</span><span class="lz-d">Bảng tổng kết in rõ <code>✓ rooms_list</code> và <code>✗ booking_create</code> — không còn con số gộp mù mờ.</span></div>
</div>

<p>Dưới đây là kịch bản Grafana k6 hoàn chỉnh kết hợp đủ bốn kiểu chỉ số tự định nghĩa với tag theo endpoint và chuẩn hoá tag <code>name</code> (đoạn minh hoạ — không chạy trên máy soạn vì không cài <code>k6</code>; hiệu ứng che lấp 80/16/4, cả bốn kiểu chỉ số và phép đo Trước/Sau chạy thật ở Demo 2 bên dưới):</p>

<pre><code class="language-javascript"><span class="tok-comment">// k6/labflow-custom-metrics-tags.js (minh hoạ — KHÔNG chạy trên máy soạn;</span>
<span class="tok-comment">// hành vi gắn tag + 4 kiểu chỉ số + Trước/Sau chạy thật ở Demo 2 bên dưới)</span>
import http from &#39;k6/http&#39;;
import { check, sleep } from &#39;k6&#39;;
import { Counter, Gauge, Rate, Trend } from &#39;k6/metrics&#39;;

const BASE_URL = __ENV.BASE_URL || &#39;http://127.0.0.1:3000&#39;;

<span class="tok-comment">// Chỉ số tự định nghĩa BẮT BUỘC khai báo ở pha init (ngoài cùng)</span>
const bookingsConfirmed = new Counter(&#39;labflow_bookings_confirmed&#39;);
const cacheHits = new Counter(&#39;labflow_cache_hits&#39;);
const roomSlotsLeft = new Gauge(&#39;labflow_room_slots_left&#39;);
const bookingBizOk = new Rate(&#39;labflow_booking_biz_ok&#39;);
const bookingDbWait = new Trend(&#39;labflow_booking_db_wait_ms&#39;, true);

export const options = {
  vus: 10,
  duration: &#39;1m&#39;,
  tags: { env: &#39;staging&#39;, service: &#39;labflow-api&#39; }, <span class="tok-comment">// tag gắn chung cho cả bài test</span>
  thresholds: {
    <span class="tok-comment">// Ngưỡng tỉ lệ lỗi + độ trễ từng endpoint + đếm cỡ mẫu tối thiểu trên CÙNG tag</span>
    &#39;http_reqs{endpoint:booking_create}&#39;: [&#39;count&gt;=50&#39;],
    &#39;http_req_failed{endpoint:booking_create}&#39;: [&#39;rate&lt;0.01&#39;],
    &#39;http_req_duration{endpoint:rooms_list,expected_response:true}&#39;: [&#39;p(95)&lt;100&#39;],
    &#39;http_req_duration{endpoint:room_detail,expected_response:true}&#39;: [&#39;p(95)&lt;150&#39;],
    &#39;http_req_duration{endpoint:booking_create,expected_response:true}&#39;: [&#39;p(95)&lt;300&#39;],
    <span class="tok-comment">// Ngưỡng trên chỉ số nghiệp vụ &amp; DB tự định nghĩa</span>
    labflow_booking_biz_ok: [&#39;rate&gt;=0.90&#39;],
    labflow_booking_db_wait_ms: [&#39;p(95)&lt;120&#39;],
  },
};

export default function () {
  const roll = Math.random();

  if (roll &lt; 0.80) {
    const res = http.get(BASE_URL + &#39;/api/rooms&#39;, {
      tags: { endpoint: &#39;rooms_list&#39;, name: &#39;GET /api/rooms&#39; },
    });
    if (res.headers[&#39;X-Cache&#39;] === &#39;HIT&#39;) cacheHits.add(1);
    check(res, { &#39;rooms 200&#39;: (r) =&gt; r.status === 200 }, { endpoint: &#39;rooms_list&#39; });
  } else if (roll &lt; 0.96) {
    const roomId = 101 + Math.floor(Math.random() * 50);
    <span class="tok-comment">// Ghi đè tag &#39;name&#39; để 50 ID động gom về ĐÚNG MỘT chuỗi thời gian!</span>
    const res = http.get(BASE_URL + &#39;/api/rooms/&#39; + roomId, {
      tags: { endpoint: &#39;room_detail&#39;, name: &#39;GET /api/rooms/:id&#39; },
    });
    check(res, { &#39;detail 200&#39;: (r) =&gt; r.status === 200 }, { endpoint: &#39;room_detail&#39; });
  } else {
    const res = http.post(BASE_URL + &#39;/api/bookings&#39;, JSON.stringify({ roomId: 101 }), {
      headers: { &#39;Content-Type&#39;: &#39;application/json&#39; },
      tags: { endpoint: &#39;booking_create&#39;, name: &#39;POST /api/bookings&#39; },
    });
    const okStatus = check(res, { &#39;booking HTTP 200&#39;: (r) =&gt; r.status === 200 }, { endpoint: &#39;booking_create&#39; });
    if (okStatus) {
      const body = res.json();
      bookingBizOk.add(body &amp;&amp; body.ok === true);
      if (body &amp;&amp; body.ok) bookingsConfirmed.add(1);
      if (body &amp;&amp; typeof body.slotsLeft === &#39;number&#39;) roomSlotsLeft.add(body.slotsLeft);
      if (res.headers[&#39;X-Db-Wait-Ms&#39;]) bookingDbWait.add(Number(res.headers[&#39;X-Db-Wait-Ms&#39;]));
    } else {
      <span class="tok-comment">// Ghi nhận cả lỗi HTTP khác 200 là thất bại nghiệp vụ để lỗi 500 không biến mất khỏi Rate</span>
      bookingBizOk.add(false);
    }
  }

  sleep(0.3);
}</code></pre>

<h4>Demo 2: Chứng minh bẫy che lấp 80/16/4, chạy đủ 4 chỉ số tự định nghĩa và đo Trước/Sau</h4>
<p>Chạy <code>chay/perf-3-4-metric-tag/02-custom-metrics-va-tag-endpoint.mjs</code> đánh vào máy chủ LabFlow giả lập cục bộ tại <code>127.0.0.1:19728</code> (200 yêu cầu ở mức đồng thời 8: 80% <code>GET /api/rooms</code>, 16% <code>GET /api/rooms/:id</code>, 4% <code>POST /api/bookings</code>). Lưu ý rõ: demo cục bộ này đổi cờ <code>bookingMode</code> giả lập độ trễ (chưa gắn PostgreSQL thật — phần index CSDL thật nằm ở Chương 8) và giữ cỡ mẫu đặt phòng nhỏ (<code>n=8</code>) để chạy xong trong ~1 giây. <strong>Lưu ý thống kê:</strong> với chỉ <code>n=8</code> mẫu, phân vị <code>p(95)</code> chính là <strong>giá trị lớn nhất</strong> (mẫu chậm nhất trong 8 lượt, vì <code>ceil(0,95 &times; 8) = 8</code>), nên chưa ổn định; khi chạy staging thật bạn luôn cần ít nhất 100+ mẫu cho mỗi endpoint quan trọng qua <code>&#39;http_reqs{endpoint:booking_create}&#39;: [&#39;count&gt;=100&#39;]</code> (kẹp cùng <code>http_req_failed{endpoint:booking_create}</code>) để <code>p(95)</code> có ý nghĩa thống kê:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-3-4-metric-tag/02-custom-metrics-va-tag-endpoint.mjs (đoạn lõi)</span>
export const PORT = 19728;
export const TOTAL_REQUESTS = 200;
export const OVERALL_P95_SLO_MS = 300;
export const BOOKING_P95_SLO_MS = 300;
export const ROOMS_P95_SLO_MS = 100;
export const BOOKING_BIZ_SUCCESS_MIN = 0.9;

if (item.endpoint === &#39;booking_create&#39;) {
  const parsed = JSON.parse(res.body);
  bookingBizRate.add(parsed.ok === true);
  if (parsed.ok) bookingsConfirmed.add(1);
  slotsLeftGauge.add(parsed.slotsLeft);
  bookingDbTrend.add(Number(res.headers[&#39;x-db-wait-ms&#39;] || 0));
}</code></pre>

<p>Đo trên máy soạn (macOS arm64, Node v26.8.1), một lần chạy — máy bạn sẽ khác:</p>
<div class="out">=== Demo 2: Endpoint Tagging + 4 Custom Metric Types (Before vs After) ===
Host: 127.0.0.1:19728 | Concurrency: 8 | Node: v26.8.1

[RUN 1 — BEFORE Fix (POST /api/bookings slow + 25% soft conflict)] (total=200: 80% rooms, 16% detail, 4% booking)
  --- 1. Built-in UNTAGGED (hides slow 4% endpoint!) ---
  http_req_duration (ALL)                  : p(95)=19.6ms  [PASS &lt;300ms]
  --- 2. Built-in TAGGED by {endpoint} (exposes real bottleneck) ---
  http_req_duration{endpoint:rooms_list}   : p(95)=12.5ms  (n=160) [PASS &lt;100ms]
  http_req_duration{endpoint:room_detail}  : p(95)=20.0ms  (n=32)
  http_req_duration{endpoint:booking_create}: p(95)=358.5ms (n=8) [FAIL &lt;300ms]
  --- 3. Custom Metrics (Counter / Gauge / Rate / Trend) ---
  [Counter] labflow_bookings_confirmed     : count=6
  [Counter] labflow_cache_hits             : count=160/160
  [Gauge]   labflow_room_slots_left        : value=6 (min=6, max=11)
  [Rate]    labflow_booking_biz_ok         : rate=75.0% (6/8) [FAIL &gt;=90%]
  [Trend]   labflow_booking_db_wait_ms     : med=346.0ms p(95)=356.0ms
  =&gt; Simulated k6 exit — UNTAGGED only: exit=0 | TAGGED + Custom: exit=99 (Node exits 0)

[RUN 2 — AFTER Fix (indexed booking query + conflict resolved)] (total=200: 80% rooms, 16% detail, 4% booking)
  --- 1. Built-in UNTAGGED (hides slow 4% endpoint!) ---
  http_req_duration (ALL)                  : p(95)=19.9ms  [PASS &lt;300ms]
  --- 2. Built-in TAGGED by {endpoint} (exposes real bottleneck) ---
  http_req_duration{endpoint:rooms_list}   : p(95)=11.7ms  (n=160) [PASS &lt;100ms]
  http_req_duration{endpoint:room_detail}  : p(95)=20.0ms  (n=32)
  http_req_duration{endpoint:booking_create}: p(95)=34.9ms (n=8) [PASS &lt;300ms]
  --- 3. Custom Metrics (Counter / Gauge / Rate / Trend) ---
  [Counter] labflow_bookings_confirmed     : count=8
  [Counter] labflow_cache_hits             : count=160/160
  [Gauge]   labflow_room_slots_left        : value=4 (min=4, max=11)
  [Rate]    labflow_booking_biz_ok         : rate=100.0% (8/8) [PASS &gt;=90%]
  [Trend]   labflow_booking_db_wait_ms     : med=25.0ms p(95)=34.0ms
  =&gt; Simulated k6 exit — UNTAGGED only: exit=0 | TAGGED + Custom: exit=0 (Node exits 0)

=== Before vs After Summary ===
  UNTAGGED p(95)        : 19.6ms -&gt; 19.9ms (looked green BEFORE even when broken!)
  booking_create p(95)  : 358.5ms -&gt; 34.9ms
  booking_biz_ok rate   : 75.0% -&gt; 100.0%</div>

<p>Hãy nhìn thật kỹ bảng tóm tắt Trước/Sau trên — đây là một trong những bài học đáng giá nhất của cả ngành kỹ thuật hiệu năng. Ở Lượt 1, chỉ số tổng không gắn tag <code>http_req_duration p(95)</code> là <code>19,6 ms</code> (mã thoát mô phỏng <code>exit=0</code>, xanh rì!), gần như y hệt <code>19,9 ms</code> của Lượt 2! Nhưng nhờ tách tag, chỉ số con đã tóm gọn <code>booking_create</code> ở mức <code>358,5 ms</code> (TRƯỢT <code>&lt; 300 ms</code>), chỉ số <code>Rate</code> tự định nghĩa bắt sống 25% lỗi nghiệp vụ mềm (<code>75,0%</code>, TRƯỢT <code>&gt;= 90%</code>), và <code>Trend</code> chỉ thẳng thời gian chờ CSDL (<code>p(95)=356,0 ms</code>). Sau khi sửa ở Lượt 2, <code>booking_create p(95)</code> tụt xuống <code>34,9 ms</code>, tỉ lệ đặt phòng thành công lên <code>100,0%</code>, và kết quả mô phỏng lật từ <code>exit=99</code> sang <code>exit=0</code>. Lưu ý rằng <code>exit=99</code> in ra ở đây là <strong>mã thoát k6 mô phỏng</strong> để cả Lượt 1 và Lượt 2 cùng chạy hết trong một lệnh — bản thân tiến trình Node vẫn thoát mã <code>0</code> (nên kiểm <code>echo &#36;?</code> sẽ thấy <code>0</code>), còn khi chạy <code>k6 run</code> thật thì tiến trình k6 sẽ thoát thẳng mã <code>99</code> khi có ngưỡng trượt.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-4-luc-luong-nhan">Observability 4.4 — Lực lượng nhãn: cách bạn tự làm sập hệ thống theo dõi của mình</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-15-4-metrics-prometheus">Node.js 15.4 — Metric, và cái nhãn ngốn 939MB</a>: hai bài đó đã chứng minh việc nhét giá trị không giới hạn (user ID, request ID, URL thô) vào nhãn chỉ số làm nhân bùng số chuỗi thời gian tới mức tràn RAM. Trong k6, quy tắc sống còn này áp y nguyên cho <strong>tag</strong>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nổ lực lượng nhãn (High-cardinality tag explosion) từ URL động (<code>/api/rooms/101</code>, <code>?cursor=...</code>).</strong> Mặc định k6 đặt cả hai tag <code>url</code> lẫn <code>name</code> bằng đúng chuỗi URL bạn gọi. Nếu một bài test 10 phút gọi 50.000 mã phòng hoặc con trỏ phân trang khác nhau, k6 sẽ đẻ ra 50.000 chuỗi chỉ số riêng biệt trong RAM — và khi đẩy dữ liệu sang Prometheus/Grafana ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-4-xuat-so-lieu">Bài 4.4</a>, bạn có thể làm chết OOM luôn máy chủ giám sát! <strong>Cách tránh:</strong> luôn chuẩn hoá tag <code>name</code> tường minh qua <code>{ tags: { name: &#39;GET /api/rooms/:id&#39;, endpoint: &#39;room_detail&#39; } }</code>, HOẶC dùng mẫu chuỗi gắn nhãn có sẵn <code>http.url&#96;&#36;{BASE_URL}/api/rooms/&#36;{id}&#96;</code> (k6 tự đặt <code>name</code> thành mẫu đã che tham số trong khi vẫn gửi đúng URL thật), và loại bỏ <code>url</code> thô khỏi <code>options.systemTags</code> khi đẩy sang cơ sở dữ liệu chuỗi thời gian.</p></div>

<h3>4. group() cho hành trình người dùng — và hai cái bẫy hầu như ai cũng vấp</h3>
<p>Tag giúp bạn tách số <em>theo từng yêu cầu đơn lẻ</em>. Nhưng nếu quản lý sản phẩm hỏi ở tầm cao hơn: <em>&quot;Cả màn hình <strong>Xem phòng (Browse Rooms)</strong> mất bao lâu khi frontend phải bắn liên tiếp hai API (<code>GET /api/rooms</code> + <code>GET /api/rooms/:id</code>) trước lúc sinh viên bấm Đặt?&quot;</em> Đó là lúc bạn dùng <code>group(tên, hàm)</code> của <code>k6</code>.</p>

<p>Khi bạn bọc một cụm bước vào <code>group(&#39;Browse Rooms&#39;, () =&gt; { ... })</code>, k6 tự động làm hai việc:</p>
<ol>
<li>Phát ra chỉ số Trend có sẵn tên <strong><code>group_duration</code></strong> đo tổng thời gian đồng hồ từ lúc bước vào tới lúc thoát khỏi hàm callback.</li>
<li>Tự động gắn tag <strong><code>group</code></strong> (có tiền tố HAI dấu hai chấm, ví dụ <code>::Browse Rooms</code>, hoặc <code>::Cha::Con</code> nếu lồng nhau) lên mọi yêu cầu HTTP, <code>check()</code> và chỉ số tự định nghĩa chạy bên trong khối đó.</li>
</ol>

<p>Bây giờ hãy coi chừng hai cái bẫy khét tiếng của <code>group()</code>:</p>
<ul>
<li><strong>Bẫy số 1 — Cú pháp BA dấu hai chấm (<code>group:::Tên</code>):</strong> vì k6 gắn tiền tố <code>::</code> cho nhóm cấp ngoài cùng (<code>::Browse Rooms</code>), còn bộ lọc ngưỡng lại cần một dấu <code>:</code> ngăn giữa tên khoá và giá trị (<code>khoá:giá_trị</code>), ghép lại thành <strong>BA dấu hai chấm liền nhau</strong>: <code>&#39;group_duration{group:::Browse Rooms}&#39;: [&#39;p(95)&lt;100&#39;]</code>! Nếu bạn chỉ gõ một dấu (<code>group:Browse Rooms</code>), bộ lọc khớp đúng 0 mẫu và lọt xanh giả!</li>
<li><strong>Bẫy số 2 — Đặt <code>sleep()</code> BÊN TRONG <code>group()</code>:</strong> <code>group_duration</code> đo trọn thời gian chạy hàm callback — bao gồm cả <code>sleep()</code> nằm trong đó. Chỉ cần lỡ tay đặt <code>sleep(2)</code> bên trong <code>group(&#39;Browse Rooms&#39;, ...)</code> là độ trễ hành trình nhảy vọt thêm 2.000 ms, báo trượt ngưỡng oan uổng dù server trả trong 25 ms! Luôn đặt <code>sleep()</code> <strong>ở giữa</strong> các <code>group()</code>, tuyệt đối không đặt bên trong — và không bọc một yêu cầu lẻ vào <code>group()</code> (hãy dùng tag <code>endpoint</code> cho gọn, đồng thời giữ nhóm phẳng, tránh lồng nhau nhiều tầng).</li>
</ul>

<p>Dưới đây là khuôn viết hành trình sạch bằng <code>group()</code> trong Grafana k6 (đoạn minh hoạ — không chạy trên máy soạn vì không cài <code>k6</code>; Demo 3 bên dưới chạy thật cả bẫy <code>sleep()</code> trong <code>group()</code> lẫn phép đo nổ lực lượng nhãn):</p>

<pre><code class="language-javascript"><span class="tok-comment">// k6/labflow-groups-journey.js (minh hoạ — KHÔNG chạy trên máy soạn;</span>
<span class="tok-comment">// hành vi đo group_duration &amp; nổ lực lượng nhãn chạy thật ở Demo 3 bên dưới)</span>
import http from &#39;k6/http&#39;;
import { check, group, sleep } from &#39;k6&#39;;

const BASE_URL = __ENV.BASE_URL || &#39;http://127.0.0.1:3000&#39;;

export const options = {
  vus: 5,
  duration: &#39;30s&#39;,
  thresholds: {
    <span class="tok-comment">// Chú ý BA dấu hai chấm: khoá &quot;group&quot; + &quot;:&quot; + giá trị &quot;::Browse Rooms&quot;</span>
    &#39;group_duration{group:::Browse Rooms}&#39;: [&#39;p(95)&lt;100&#39;],
    &#39;group_duration{group:::Create Booking}&#39;: [&#39;p(95)&lt;120&#39;],
    &#39;http_req_duration{group:::Browse Rooms,expected_response:true}&#39;: [&#39;p(95)&lt;60&#39;],
  },
};

export default function () {
  group(&#39;Browse Rooms&#39;, () =&gt; {
    const r1 = http.get(BASE_URL + &#39;/api/rooms&#39;, { tags: { name: &#39;GET /api/rooms&#39; } });
    check(r1, { &#39;list 200&#39;: (r) =&gt; r.status === 200 });

    const r2 = http.get(BASE_URL + &#39;/api/rooms/101&#39;, { tags: { name: &#39;GET /api/rooms/:id&#39; } });
    check(r2, { &#39;detail 200&#39;: (r) =&gt; r.status === 200 });
    <span class="tok-comment">// TUYỆT ĐỐI không đặt sleep() ở đây — sẽ làm phồng group_duration!</span>
  });

  <span class="tok-comment">// ĐÚNG: đặt thời gian nghĩ (think time) GIỮA hai group</span>
  sleep(0.25);

  group(&#39;Create Booking&#39;, () =&gt; {
    const r3 = http.post(BASE_URL + &#39;/api/bookings&#39;, JSON.stringify({ roomId: 101 }), {
      headers: { &#39;Content-Type&#39;: &#39;application/json&#39; },
      tags: { name: &#39;POST /api/bookings&#39; },
    });
    check(r3, { &#39;booking 201&#39;: (r) =&gt; r.status === 201 });
  });

  sleep(0.5);
}</code></pre>

<h4>Demo 3: Đo thật bẫy <code>sleep()</code> trong <code>group()</code> VÀ đo thật vụ nổ lực lượng nhãn</h4>
<p>Chạy <code>chay/perf-3-4-metric-tag/03-group-journey-va-cardinality.mjs</code> trên <code>127.0.0.1:19729</code>. Phần A chạy hành trình <code>&#39;Browse Rooms&#39;</code> (2 yêu cầu) &rarr; <code>&#39;Create Booking&#39;</code> (1 yêu cầu) hai lượt: lượt đầu cố tình đặt <code>THINK_TIME_MS = 250</code> <em>bên trong</em> khối nhóm, lượt sau chuyển ra <em>bên ngoài</em> giữa hai nhóm. Phần B ghi nhận <code>5.000</code> yêu cầu tới các URL động (<code>/api/rooms/room-&lt;i&gt;?cursor=...&amp;ts=...</code>) rồi đối chiếu số chuỗi thời gian duy nhất và mức tăng bộ nhớ heap trước và sau khi chuẩn hoá tag <code>name</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-3-4-metric-tag/03-group-journey-va-cardinality.mjs (đoạn lõi)</span>
<span class="tok-comment">// LƯU Ý: timedGroup() bên dưới là hàm tự viết bằng Node.js, KHÔNG phải API group() của k6:</span>
<span class="tok-comment">// trong k6 thật, group(tên, hàm) chỉ nhận 2 tham số, KHÔNG hỗ trợ hàm async,</span>
<span class="tok-comment">// và tên chứa &#39;::&#39; sẽ bị báo lỗi vì k6 tự động gắn tiền tố &#39;::&#39;.</span>
export const PORT = 19729;
export const JOURNEY_ITERS = 15;
export const THINK_TIME_MS = 250;
export const BROWSE_GROUP_SLO_MS = 100;
export const CARDINALITY_SAMPLES = 5000;

await timedGroup(&#39;Browse Rooms&#39;, browseDurations, async () =&gt; {
  httpDurations.push(await reqOnce(&#39;GET&#39;, &#39;/api/rooms&#39;, agent));
  httpDurations.push(await reqOnce(&#39;GET&#39;, &#96;/api/rooms/&#36;{101 + (i % 5)}&#96;, agent));
  if (sleepInsideGroup) await wait(THINK_TIME_MS); <span class="tok-comment">// BẪY!</span>
});
if (!sleepInsideGroup) await wait(THINK_TIME_MS);  <span class="tok-comment">// ĐÚNG!</span></code></pre>

<p>Đo trên máy soạn (macOS arm64, Node v26.8.1), một lần chạy — máy bạn sẽ khác:</p>
<div class="out">=== Demo 3: group() Journey Timing &amp; High-Cardinality Tag Trap ===
Host: 127.0.0.1:19729 | Node: v26.8.1

[PART A1 — WRONG: sleep(250ms) placed INSIDE group(&quot;Browse Rooms&quot;)] (iters=15, thinkTime=250ms)
  http_req_duration (individual reqs)          : p(95)=30.5ms
  group_duration{group:::Browse Rooms}         : p(95)=280.6ms [FAIL &lt;100ms]
  group_duration{group:::Create Booking}       : p(95)=30.8ms [PASS &lt;120ms]
  =&gt; k6_equiv_exit_code=99 (simulated; Node process exits 0)

[PART A2 — RIGHT: sleep(250ms) placed OUTSIDE group()] (iters=15, thinkTime=250ms)
  http_req_duration (individual reqs)          : p(95)=30.7ms
  group_duration{group:::Browse Rooms}         : p(95)=25.2ms [PASS &lt;100ms]
  group_duration{group:::Create Booking}       : p(95)=30.9ms [PASS &lt;120ms]
  =&gt; k6_equiv_exit_code=0 (simulated; Node process exits 0)

  group_duration{group:::Browse Rooms} delta: 280.6ms -&gt; 25.2ms

=== Part B: High-Cardinality Tag Explosion (Dynamic URL vs Normalized name Tag) ===
  Requests recorded        : 5000
  BEFORE (raw dynamic URL) : unique_series=5000 | approx_heap_delta=2719.5 kB
  AFTER  (normalized name) : unique_series=1    | approx_heap_delta=196.0 kB
  Series reduction         : 5000 -&gt; 1 (5000x fewer time series!)</div>

<p>Nhìn cả hai phần của Demo 3 sẽ thấy con số nói rõ hơn vạn lời lý thuyết:</p>
<ul>
<li><strong>Phần A:</strong> độ trễ yêu cầu lẻ <code>http_req_duration p(95)</code> gần như giống hệt ở cả hai lượt (<code>30,5 ms</code> so với <code>30,7 ms</code>), nhưng chỉ vì đặt <code>sleep(250ms)</code> trong nhóm <code>Browse Rooms</code> mà <code>group_duration{group:::Browse Rooms}</code> bị thổi lên <code>280,6 ms</code> và lật mã thoát k6 mô phỏng sang <code>99</code>. Nhấc đúng một dòng <code>sleep()</code> đó ra ngoài nhóm lập tức trả <code>group_duration</code> về đúng tổng hành trình thật <code>25,2 ms</code> (mã mô phỏng <code>exit=0</code>). Tương tự Demo 2, <code>k6_equiv_exit_code=99</code> chỉ là chuỗi mã thoát mô phỏng do script in ra để Phần A2 và Phần B chạy tiếp — tiến trình Node vẫn thoát mã <code>0</code> (kiểm <code>echo &#36;?</code> sẽ ra <code>0</code>).</li>
<li><strong>Phần B:</strong> để nguyên ID và cursor động trong khoá tag đã sinh ra <strong>5.000 chuỗi riêng biệt</strong> (~2,72 MB bộ nhớ Map chỉ cho 1 chỉ số trên 5.000 yêu cầu). Nhân lên 10 chỉ số HTTP có sẵn trong một bài soak test 500.000 yêu cầu là hàng triệu chuỗi — đủ quật ngã k6 hoặc Prometheus vì hết RAM. Chuẩn hoá <code>name: &#39;GET /api/rooms/:id&#39;</code> gom gọn toàn bộ 5.000 yêu cầu về <strong>đúng 1 chuỗi duy nhất</strong> (giảm 5.000 lần số chuỗi); lưu ý <code>approx_heap_delta</code> (<code>196,0 kB</code>) ở nhánh chuẩn hoá vẫn khác 0 vì script còn lưu mảng mẫu <code>samples</code> và chịu nhiễu từ bộ thu gom rác V8 (GC), còn <code>unique_series</code> giữ đúng bằng <code>1</code>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đặt <code>sleep()</code> bên trong <code>group()</code> HOẶC quên ba dấu hai chấm ở <code>group:::Tên</code>.</strong> Hai lỗi này bóp méo kết quả theo hai chiều ngược nhau: <code>sleep()</code> nằm trong <code>group()</code> gây <em>trượt oan</em> (đổ thời gian khách nghĩ lên đầu API), còn gõ <code>group:Browse Rooms</code> thay vì <code>group:::Browse Rooms</code> lại gây <em>đạt giả</em> (khớp 0 mẫu!). Luôn đặt <code>sleep()</code> giữa các nhóm, kiểm kỹ ba dấu <code>group:::</code>, và kẹp thêm ngưỡng <code>count</code> cho từng nhóm quan trọng.</p></div>

<div class="note-ct"><p><strong>Gắn với thực tế cuongthai.com:</strong> Ba trải nghiệm thật trên <code>cuongthai.com</code> cho thấy tách pha thời gian và gắn tag hữu ích ra sao ngoài đời. Thứ nhất, Cloudflare cắt đứt mọi yêu cầu chờ quá <strong>~100–125 giây</strong> với lỗi HTTP <code>524</code>: soi <code>http_req_waiting</code> (TTFB) cảnh báo rất sớm trước khi một tuyến AI chạm trần timeout của Cloudflare. Thứ hai, khi đo các cổng LLM trên <code>cuongthai.com</code>, có một cổng chơi chiêu <em>&quot;stream giả&quot;</em> — giao thức là stream nhưng xả cả trăm mẩu (chunk) về trong cùng một mili-giây (người dùng không thấy chữ chạy dần), trong khi cổng khác thì chảy dần thật; nếu đo hai cổng đó bằng k6 thì dự kiến thấy cổng stream giả có <code>http_req_waiting</code> cao và <code>http_req_receiving</code> gần như bằng 0, còn cổng stream thật có <code>http_req_waiting</code> thấp hơn nhiều và <code>http_req_receiving</code> kéo dài đều đặn. Thứ ba, ngày <code>02/07/2026</code> bản build dở thiếu tuyến <code>/api/v1/gifs</code> trả <code>404</code> — nếu không gắn tag theo từng endpoint, một tuyến ít lưu lượng sẽ chết âm thầm sau lưng hàng nghìn lượt gọi feed <code>200 OK</code>.</p></div>

<h3>5. Tình huống &quot;Nếu… thì sao?&quot;, sự cố thật và góc kẻ xấu</h3>
<p>Trước khi đưa kịch bản có tag và chỉ số tự định nghĩa vào dự án, hãy tự kiểm ba tình huống <strong>&quot;Nếu… thì sao?&quot;</strong> rất hay gặp:</p>
<ol>
<li><strong>Nếu bạn gõ sai chính tả tên tag trong <code>options.thresholds</code> (ví dụ gõ <code>{endpoint:book_create}</code> thay vì <code>{endpoint:booking_create}</code>) thì sao?</strong> Trong k6, một chỉ số con khớp 0 mẫu không tự động ném lỗi cú pháp — nó có thể lọt qua như thể đạt! Cách khoá chặt là luôn đặt thêm ngưỡng đếm mẫu <code>count</code> trên <em>đúng bộ lọc tag đó</em>, ví dụ <code>&#39;http_reqs{endpoint:booking_create}&#39;: [&#39;count&gt;=50&#39;]</code>.</li>
<li><strong>Nếu bạn muốn chỉ số <code>Trend</code> tự định nghĩa in đẹp theo đơn vị mili-giây thay vì số trơn thì sao?</strong> Truyền <code>true</code> ở tham số thứ hai lúc khởi tạo: <code>new Trend(&#39;labflow_booking_db_wait_ms&#39;, true)</code>. Bỏ quên <code>true</code> thì k6 coi đó là số không đơn vị và chỉ in <code>avg=344</code> thay vì <code>avg=344ms</code>.</li>
<li><strong>Nếu hai người trong đội vô tình chạy hai bài test tải chồng lên staging cùng lúc thì sao?</strong> Nhớ lại sự cố thật trên <code>cuongthai.com</code> khi lỗi <code>Upstream stream ended without a terminal response event</code> suýt bị kết luận là &quot;model hỏng&quot; trước khi phát hiện có phép đo khác chạy chồng. Luôn gắn tag nhận diện lượt chạy qua <code>options.tags = { run_id: __ENV.RUN_ID, env: &#39;staging&#39; }</code> (hoặc <code>k6 run --tag run_id=pr-412</code>) và báo lịch trên kênh nhóm trước khi bấm chạy.</li>
</ol>

<p><strong>Bài học từ sự cố và hệ thống lớn có thật (đã kiểm nguồn):</strong></p>
<ul>
<li><strong>Cuộc chuyển đổi lưu trữ của Discord (06/03/2023):</strong> Khi Discord chuyển hàng nghìn tỉ tin nhắn từ 177 nút Cassandra sang 72 nút ScyllaDB kèm tầng data services viết bằng Rust có gom yêu cầu trùng (request coalescing), họ báo cáo chỉ số đọc và ghi <em>riêng biệt</em> — ghi nhận <code>p99</code> đọc tin cũ giảm từ <code>40–125 ms</code> xuống <code>15 ms</code>, còn ghi giảm từ <code>5–70 ms</code> xuống <code>5 ms</code>. Báo cáo tách riêng <code>p99</code> đọc và ghi cho phép kỹ sư kiểm chứng cải thiện trên từng đường riêng thay vì gộp chung thành một con số pha loãng.</li>
<li><strong>Sự cố Cloudflare (18/11/2025):</strong> Thay đổi quyền truy cập CSDL ClickHouse khiến tệp đặc trưng Bot Management phình gần gấp đôi, vượt giới hạn cấp phát trước 200 feature trong proxy lõi FL2, gây lỗi <code>5xx</code> diện rộng. Cùng một quy luật kỹ thuật áp cho chỉ số và tag: <strong>tuyệt đối không để lực lượng nhãn hoặc bảng tra cứu phình không giới hạn</strong> — luôn xem URL động và giá trị tag như dữ liệu cần chuẩn hoá chặt.</li>
</ul>

<p><strong>Góc kẻ xấu / hacker (và cách phòng thủ):</strong></p>
<ul>
<li><strong>Bom lực lượng nhãn (Cardinality bombing / Metric DoS):</strong> Kẻ xấu bắn hàng chục nghìn yêu cầu mang ID ngẫu nhiên hoặc tham số phá cache (<code>/api/rooms/99999?cb=&lt;uuid&gt;</code>). Nếu middleware phía server hoặc bộ đẩy số liệu ghi thẳng URL thô vào nhãn Prometheus/Grafana, RAM sẽ phình tới mức hệ thống giám sát chết OOM — làm mù đội trực sự cố ngay trước đòn tấn công chính. <em>Cách phòng:</em> luôn gắn nhãn bằng mẫu route đã chuẩn hoá (<code>/api/rooms/:id</code>), cắt bỏ query string, và chốt danh sách giá trị tag cố định.</li>
<li><strong>Đánh thẳng vào endpoint đắt nhất (Asymmetric resource exhaustion):</strong> Kẻ tấn công không dại gì bắn vào <code>GET /api/rooms</code> có cache (80% lưu lượng bình thường); chúng nhắm thẳng vào nhóm 4% tuyến ghi hoặc xuất dữ liệu nặng (<code>POST /api/bookings</code>, <code>GET /api/reports/export</code>). Nếu bài load test chỉ xem <code>p(95)</code> tổng không gắn tag, bạn sẽ đẩy nguyên một điểm yếu dễ bị đánh sập lên production. <em>Cách phòng:</em> gắn tag và đặt ngưỡng riêng cho mọi tuyến nặng, bắt buộc phân trang/giới hạn cỡ xuất, và kẹp giới hạn tần suất theo từng tuyến (xem <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3 — Giới hạn tần suất</a>; luôn nhớ bài load test của chính bạn chỉ được bắn vào <code>127.0.0.1</code> hoặc staging đã xin phép theo <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>).</li>
</ul>

<h3>6. Ở công ty làm thế nào</h3>
<p>Ở các đội kỹ thuật chuyên nghiệp (dự án FPT Software, hệ thống thương mại điện tử chuẩn bị flash sale, cổng thanh toán), kỷ luật về chỉ số và tag luôn được chuẩn hoá thành khung dùng chung trước khi viết kịch bản phức tạp:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chốt bộ từ điển tag gọn</div><div class="lz-nsub">Định nghĩa sẵn danh sách khoá tag được phép trong <code>k6/lib/tags.js</code>: <code>endpoint</code> (tối đa 10–30 tên tuyến), <code>flow</code> (<code>read</code>/<code>write</code>), <code>env</code>, <code>release</code>. Code review chặn ngay mọi PR nhét user ID hay UUID vào tag.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bọc hàm gọi HTTP để tự chuẩn hoá <code>name</code></div><div class="lz-nsub">Ít đội gọi <code>http.get()</code> trần khắp nơi; họ viết hàm bọc nhỏ <code>apiGet(template, params)</code> tự gán <code>tags.name</code> và <code>tags.endpoint</code> để URL động không bao giờ lọt vào chuỗi thời gian.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Giữ 3–5 chỉ số nghiệp vụ cốt lõi</div><div class="lz-nsub">Kẹp cùng chỉ số HTTP kiểu RED là vài chỉ số sản phẩm (<code>bookings_confirmed</code> Counter, <code>booking_biz_ok</code> Rate, <code>db_wait_ms</code> Trend) để lỗi nghiệp vụ mềm không thể trốn sau mã HTTP 200.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đồng bộ tên tag với Grafana &amp; CI</div><div class="lz-nsub">Đặt tên tag khớp với nhãn Prometheus/Grafana của backend để sang <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-4-xuat-so-lieu">Bài 4.4</a> bạn chồng thẳng đường <code>http_req_waiting{endpoint:booking_create}</code> của k6 lên trên đường độ trễ truy vấn PostgreSQL.</div></div></div>
</div>

<p>Sang <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-5-auth-data">Bài 3.5</a>, bạn sẽ nạp token đăng nhập thật và bộ dữ liệu nhiều người dùng qua CSV/<code>SharedArray</code> vào đúng các tuyến đã gắn tag này; và ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-2-nhieu-scenario">Bài 4.2</a>, bạn sẽ kết hợp tag theo endpoint với ngưỡng theo từng scenario để chạy song song luồng đọc, ghi và lưu lượng nền.</p>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>Intern / Fresher — &quot;Trong k6, <code>http_req_waiting</code> khác gì <code>http_req_duration</code>? Nếu <code>http_req_duration</code> là 400 ms nhưng <code>http_req_waiting</code> chỉ có 10 ms, nút thắt nằm ở đâu?&quot;</strong>
  <ul>
  <li><em>Câu trả lời mẫu:</em> <code>http_req_waiting</code> là TTFB (thời gian chờ tới byte đầu tiên do server xử lý). <code>http_req_duration = http_req_sending + http_req_waiting + http_req_receiving</code> (không gồm bắt tay TCP/TLS). Nếu tổng mất 400 ms mà waiting chỉ 10 ms thì gần 390 ms còn lại rơi vào <code>http_req_receiving</code> (hoặc <code>sending</code>). Điều này có hai khả năng chính: (1) thân phản hồi quá nặng hoặc đường truyền chậm (quên phân trang, trả thừa trường JSON, thiếu gzip/brotli), <em>hoặc</em> (2) máy chủ stream/ghi từng khúc (cursor CSDL, SSE, chunked) trả byte đầu sớm rồi mới truy vấn hay tính toán chậm các khúc sau. Vì vậy luôn kiểm <code>data_received</code> trên mỗi yêu cầu và xem endpoint có stream hay không trước khi loại trừ backend/SQL.</li>
  <li><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Nếu cả <code>http_req_duration</code> lẫn <code>http_req_waiting</code> đều chỉ 15 ms mà người dùng vẫn kêu chậm thì kiểm gì tiếp?&quot; &rarr; Soi <code>http_req_blocked</code>, <code>http_req_connecting</code> và <code>http_req_tls_handshaking</code> (không nằm trong <code>http_req_duration</code>), cộng thêm thác request ở frontend (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-1-cwv">Bài 11.1</a>).</li>
  <li><em>Lỗi hay gặp:</em> Nói <code>http_req_duration</code> đã cộng cả thời gian bắt tay TCP và TLS — hoàn toàn sai với định nghĩa của k6!</li>
  </ul>
</li>
<li><strong>Junior (1–2 năm) — &quot;Vì sao ngưỡng tổng <code>http_req_duration p(95) &lt; 300ms</code> vẫn có thể báo ĐẠT khi API đặt hàng/đặt phòng đang chậm tới 500 ms? Sửa thế nào trong k6?&quot;</strong>
  <ul>
  <li><em>Câu trả lời mẫu:</em> Do hiệu ứng che lấp khi trộn lưu lượng: nếu tuyến đặt phòng chỉ chiếm 4% tổng lưu lượng còn 96% là tuyến đọc cache dưới 20 ms, phân vị p95 gộp chung sẽ rơi vào nhóm 96% nhanh và báo xanh giả. Cách sửa là gắn tag <code>endpoint</code> có lực lượng thấp (ví dụ <code>{ tags: { endpoint: &#39;booking_create&#39;, name: &#39;POST /api/bookings&#39; } }</code>) và đặt ngưỡng riêng <code>&#39;http_req_duration{endpoint:booking_create,expected_response:true}&#39;</code> kèm ngưỡng cỡ mẫu tối thiểu <code>&#39;http_reqs{endpoint:booking_create}&#39;: [&#39;count&gt;=100&#39;]</code>.</li>
  <li><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Vì sao bạn phải ghi đè cả tag <code>name</code> trên các URL động như <code>/api/rooms/101</code>?&quot; &rarr; Để chặn vụ nổ lực lượng nhãn (high cardinality) khi hàng nghìn ID động đẻ ra hàng nghìn chuỗi thời gian riêng biệt.</li>
  <li><em>Lỗi hay gặp:</em> Chỉ đề xuất &quot;hạ ngưỡng tổng xuống <code>p(99)&lt;300</code>&quot; — làm vậy vẫn trộn lẫn SLO của tuyến đọc với tuyến ghi và không khoanh vùng được lỗi.</li>
  </ul>
</li>
<li><strong>Mid-level (2–3 năm) — &quot;Chọn đúng kiểu chỉ số tự định nghĩa trong k6 (<code>Counter</code>, <code>Gauge</code>, <code>Rate</code>, <code>Trend</code>) cho: (a) tỉ lệ trúng cache, (b) độ dài hàng đợi hiện tại, (c) thời gian chờ DB đọc từ header HTTP, (d) tổng số đơn xác nhận.&quot;</strong>
  <ul>
  <li><em>Câu trả lời mẫu:</em> (a) <code>Rate</code> (đẩy <code>true</code> khi trúng, <code>false</code> khi trượt &rarr; ra tỉ lệ <code>0.0</code>–<code>1.0</code>); (b) <code>Gauge</code> (tăng giảm tự do, báo giá trị cuối/min/max); (c) <code>Trend</code> có <code>isTime=true</code> (<code>new Trend(&#39;db_wait_ms&#39;, true)</code> &rarr; tính p50/p95/p99); (d) <code>Counter</code> (cộng dồn tổng đơn và tốc độ đơn/giây). Cả bốn phải khởi tạo ở pha <code>init</code>, không được tạo trong <code>default()</code>.</li>
  <li><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Sao không dùng hai cái <code>Counter</code> (trúng và tổng) thay cho <code>Rate</code>?&quot; &rarr; Vì biểu thức ngưỡng trong k6 không cho phép chia hai <code>Counter</code> cho nhau, còn <code>Rate</code> cho đặt thẳng <code>&#39;cache_hit_rate&#39;: [&#39;rate&gt;=0.85&#39;]</code>.</li>
  <li><em>Lỗi hay gặp:</em> Dùng <code>Gauge</code> để đo độ trễ (mất sạch các phân vị p95/p99, chỉ còn giá trị cuối/min/max) hoặc khởi tạo metric bên trong hàm <code>default()</code>.</li>
  </ul>
</li>
<li><strong>Senior / SRE (3+ năm) — &quot;Đồng đội bọc luồng thanh toán nhiều bước bằng <code>group()</code> và CI lập tức báo trượt <code>group_duration{group:::Checkout} p(95)&lt;400</code> dù từng yêu cầu HTTP lẻ đều dưới 30 ms. Hai nguyên nhân khả dĩ nhất là gì?&quot;</strong>
  <ul>
  <li><em>Câu trả lời mẫu:</em> Thứ nhất, kiểm ngay xem có lỡ đặt <code>sleep()</code> (thời gian nghĩ) <em>bên trong</em> hàm callback của <code>group()</code> không — vì <code>group_duration</code> bấm trọn đồng hồ cả khối kể cả <code>sleep()</code>. Thứ hai, kiểm xem bên trong nhóm có chạy nối tiếp quá nhiều yêu cầu (thác 15 yêu cầu &times; 30 ms = 450 ms) hoặc xử lý JS nặng đồng bộ (parse JSON khổng lồ, băm dữ liệu) hay không. Đồng thời cảnh giác lỗi ngược lại: gõ <code>group:Checkout</code> (thiếu thành một dấu hai chấm thay vì ba <code>group:::Checkout</code>) sẽ khớp 0 mẫu và lọt xanh giả.</li>
  <li><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Khi nào bạn bỏ hẳn <code>group()</code> để dùng tag thuần?&quot; &rarr; Khi chỉ phân loại từng yêu cầu lẻ hoặc luồng lồng nhau phức tạp; tag phẳng dễ lọc, ít chi phí hơn và sạch hơn khi vẽ biểu đồ trên Prometheus/Grafana.</li>
  <li><em>Lỗi hay gặp:</em> Tưởng nhầm <code>group_duration</code> chỉ cộng tổng thời gian các lệnh HTTP bên trong mà bỏ qua <code>sleep()</code> và thời gian chạy mã JS.</li>
  </ul>
</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy Demo 1 (<code>node chay/perf-3-4-metric-tag/01-waiting-vs-duration.mjs</code>), rồi đổi hằng số <code>CHUNK_BYTES</code> từ <code>4 * 1024 * 1024</code> lên <code>8 * 1024 * 1024</code> (tăng gấp đôi kích thước báo cáo chưa phân trang từ 64 MB lên 128 MB, không hề có độ trễ nghỉ giữa các khúc) trong khi giữ nguyên <code>SLOW_QUERY_WAIT_MS</code>. Chạy lại và xác nhận <code>http_req_receiving p(95)</code> tăng gần tỉ lệ thuận (trên máy soạn từ ~32 ms lên ~58 ms) còn <code>http_req_waiting p(95)</code> vẫn đứng thấp (~6–7 ms).</li>
<li>Chạy Demo 2 (<code>node chay/perf-3-4-metric-tag/02-custom-metrics-va-tag-endpoint.mjs</code>). Siết chặt SLO đặt phòng của LabFlow bằng cách đổi <code>BOOKING_P95_SLO_MS</code> từ <code>300</code> xuống <code>30</code> (giữ nguyên <code>OVERALL_P95_SLO_MS = 300</code>) rồi chạy lại: xác nhận ngay cả Lượt 2 cũng in <code>[FAIL &lt;30ms]</code> cho <code>http_req_duration{endpoint:booking_create}</code> và lật mã thoát k6 mô phỏng sang <code>exit=99</code> (trong khi tiến trình Node vẫn thoát <code>0</code>), dù <code>p(95)</code> tổng không gắn tag vẫn báo ~20 ms <code>[PASS &lt;300ms]</code>!</li>
<li>Chạy Demo 3 (<code>node chay/perf-3-4-metric-tag/03-group-journey-va-cardinality.mjs</code>). Tăng <code>CARDINALITY_SAMPLES</code> từ <code>5000</code> lên <code>20000</code> và xác nhận <strong>chỉ có <code>unique_series</code></strong> giữ nguyên hằng số <code>1</code> khi chuẩn hoá tag <code>name</code> (so với phình tuyến tính lên <code>20000</code> ở URL động thô); lưu ý <code>approx_heap_delta</code> của <em>cả hai</em> nhánh đều có thể tăng (vì mảng <code>samples</code> vẫn dài theo số mẫu và heap chịu nhiễu do GC), trong đó nhánh URL thô tốn RAM hơn rõ rệt.</li>
<li>Ghi bảng quy ước tag cho LabFlow (ít nhất 4 tên <code>endpoint</code> đã chuẩn hoá, 2 chỉ số tự định nghĩa và 1 ngưỡng <code>group()</code> cho hành trình) vào sổ <code>perf-log.md</code> đã tạo ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Bài 0.4</a> để dùng ngay trong bài Lab Chương 3.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn chạy trơn cả ba tệp demo trên máy mình không lỗi, nhìn tận mắt <code>http_req_receiving</code> tăng độc lập với <code>http_req_waiting</code> khi tăng gấp đôi <code>CHUNK_BYTES</code>, kích được mã thoát mô phỏng <code>exit=99</code> (<code>[FAIL &lt;30ms]</code>) trên <code>booking_create</code> dù <code>p(95)</code> tổng vẫn xanh, thấy <code>unique_series=20000</code> co gọn về <code>1</code>, và ghi xong quy ước metric + tag của LabFlow vào <code>perf-log.md</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">http_req_waiting (thời gian tới byte đầu — TTFB)</span><span class="v">Khoảng chờ từ lúc gửi xong yêu cầu tới khi nhận được byte đầu tiên từ máy chủ; phản ánh độ chậm xử lý của backend/CSDL.</span></div>
<div class="kv"><span class="k">http_req_duration (thời lượng yêu cầu HTTP)</span><span class="v">Chỉ số Trend có sẵn bằng <code>sending + waiting + receiving</code>; KHÔNG bao gồm <code>blocked</code>, <code>connecting</code> hay <code>tls_handshaking</code>.</span></div>
<div class="kv"><span class="k">Counter / Gauge / Rate / Trend (bốn kiểu chỉ số tự định nghĩa)</span><span class="v">Bốn lớp trong <code>k6/metrics</code> đo lần lượt: tổng cộng dồn, giá trị tức thời, tỉ lệ đúng/sai và phân bố phân vị.</span></div>
<div class="kv"><span class="k">Tag (nhãn phân loại chỉ số)</span><span class="v">Cặp khoá–giá trị gắn lên mẫu k6 (như <code>{ endpoint: &#39;booking_create&#39; }</code>) để tách số liệu và đặt ngưỡng riêng từng tuyến.</span></div>
<div class="kv"><span class="k">High cardinality (lực lượng nhãn cao)</span><span class="v">Tình trạng tag chứa hàng nghìn đến hàng triệu giá trị khác nhau (như ID động trong URL), làm nổ RAM của k6 và Prometheus.</span></div>
<div class="kv"><span class="k">Traffic-mix masking (che lấp do trộn lưu lượng)</span><span class="v">Hiện tượng tuyến nhanh chiếm tỉ trọng lớn kéo <code>p(95)</code> tổng xuống thấp, che khuất hoàn toàn một tuyến quan trọng ít lưu lượng đang chậm.</span></div>
<div class="kv"><span class="k">group() &amp; group_duration (nhóm hành trình &amp; thời lượng nhóm)</span><span class="v">Hàm k6 gom chuỗi bước người dùng, gắn tag <code>::Tên</code> và đo tổng thời gian cả khối callback (kể cả <code>sleep()</code> nằm bên trong!).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><code>http_req_duration = http_req_sending + http_req_waiting + http_req_receiving</code>; so sánh <code>http_req_waiting</code> (TTFB) với <code>http_req_receiving</code> — kết hợp kiểm <code>data_received</code>/req và xem server có stream hay không — giúp tách lỗi chậm backend/CSDL khỏi lỗi trả payload quá nặng, còn <code>connecting</code>/<code>tls_handshaking</code> bắt lỗi hỏng Keep-Alive.</li>
<li>Mọi chỉ số tự định nghĩa (<code>Counter</code>, <code>Gauge</code>, <code>Rate</code>, <code>Trend</code>) phải khởi tạo ở pha <code>init</code> (ngoài cùng tệp), truyền <code>true</code> cho <code>new Trend(tên, true)</code> để hiện đơn vị mili-giây, và dùng để bắt lỗi nghiệp vụ mềm mà mã HTTP 200 không thấy.</li>
<li>Đừng bao giờ chỉ đặt ngưỡng trên <code>http_req_duration</code> không gắn tag: tỉ lệ lưu lượng 80/16/4 khiến <code>p(95)</code> tổng <code>19,6 ms</code> che kín tuyến đặt phòng chậm <code>358,5 ms</code>! Luôn gắn tag <code>endpoint</code> và đặt ngưỡng riêng kèm cỡ mẫu <code>count</code> cùng tỉ lệ lỗi <code>http_req_failed</code>.</li>
<li>Luôn chuẩn hoá URL động bằng <code>{ tags: { name: &#39;GET /api/rooms/:id&#39; } }</code> (hoặc <code>http.url</code>) để triệt tiêu vụ nổ lực lượng nhãn trên k6 và Prometheus.</li>
<li>Dùng <code>group()</code> đo cả hành trình qua <code>group_duration{group:::Tên}</code> (chú ý BA dấu hai chấm!), và luôn đặt <code>sleep()</code> ở <em>giữa</em> các nhóm thay vì bên trong.</li>
<li>Đo trước, sửa sau, đo lại trên đúng chỉ số con đã gắn tag và chỉ số nghiệp vụ mục tiêu để chứng minh mỗi tối ưu đều có bằng chứng thật.</li>
</ul>

<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6 — Metrics, Tags &amp; Groups</span><span class="lc-sub">Tra cứu đầy đủ các pha thời gian HTTP có sẵn, 4 kiểu chỉ số tự định nghĩa, systemTags, http.url và group().</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Giao thức HTTP &amp; quản lý kết nối</span><span class="lc-sub">Tài liệu nền về vòng đời yêu cầu/phản hồi HTTP, tái sử dụng kết nối Keep-Alive, mã trạng thái và header nén dữ liệu.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Sách Google SRE — Giám sát hệ thống phân tán</span><span class="lc-sub">Lý giải vì sao phải tách độ trễ yêu cầu thành công khỏi thất bại và theo dõi tín hiệu riêng theo từng tuyến dưới tải.</span></span>
</a>
<a class="link-card" href="https://www.brendangregg.com/usemethod.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg — Phương pháp USE</span><span class="lc-sub">Cách lần từ http_req_waiting cao hoặc http_req_receiving cao xuống đúng tài nguyên máy chủ đang bão hoà.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — Cách Discord lưu hàng nghìn tỉ tin nhắn</span><span class="lc-sub">Bài viết kỹ thuật của Discord về cuộc chuyển đổi từ Cassandra sang ScyllaDB, báo cáo riêng độ trễ p99 đường đọc và đường ghi.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.5 — Auth flows and test data: tokens, SharedArray, CSV|||3.5 — Luồng đăng nhập và dữ liệu test: token, SharedArray, CSV",
      slug: "perf-3-5-auth-data",
      type: "LESSON",
      isFreePreview: true,
      description: "Chọn đúng chiến lược đăng nhập dưới tải (setup(), cache token theo từng VU và tự refresh khi hết hạn), nạp dữ liệu CSV lớn tiết kiệm RAM bằng SharedArray và phân vùng duy nhất, tách tài khoản test tổng hợp khỏi người dùng thật, và dọn dữ liệu sau test bằng run_id cùng teardown() bất biến.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.5 · k6 fundamentals</span>
<h2>Auth flows and test data in k6: authenticating cleanly, sharing CSVs via SharedArray, and leaving staging spotless</h2>
<p class="lead">In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-4-metric-tag">Lesson 3.4</a>, you tagged every LabFlow endpoint and measured custom domain metrics without exploding cardinality. Yet real APIs rarely let anonymous traffic book rooms or submit orders — every meaningful endpoint requires authentication and realistic, varied user data. Today you will choose the right login strategy under load (<code>setup()</code> vs. per-VU token cache + proactive refresh), load large CSV user pools with <code>SharedArray</code> without crashing the load generator, isolate synthetic test accounts and secrets from real users, and guarantee clean staging databases via run-scoped, idempotent <code>teardown()</code> cleanup.</p>

<h3>1. Login once in setup() or per VU — and why logging in inside default() ruins your benchmark</h3>
<p>Picture a <strong>busy pho shop at a tech expo with an ID check-in desk</strong>. Suppose every time a guest wants to order a bowl, refill iced tea, or pay, they have to walk back outside, hand over their national ID card, and wait for security to verify it from scratch. The kitchen is almost idle, yet the line wraps around the block because everyone is stuck at the ID desk! Calling <code>POST /api/auth/login</code> inside k6&#39;s <code>default()</code> loop on every iteration creates that exact distortion: password hashing algorithms like <code>bcrypt</code>, <code>scrypt</code>, and <code>Argon2id</code> are <em>deliberately slow and CPU-heavy</em> to stop offline brute-force attacks. Put login inside every iteration, and you accidentally benchmark password hashing instead of your actual business API.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/web-security/learn?lessonSlug=sec-4-1-mat-khau">Web Security 4.1 — Password storage (bcrypt, argon2)</a>, <a href="/courses/web-security/learn?lessonSlug=sec-4-3-jwt">Web Security 4.3 — JWT pitfalls</a>, and <a href="/courses/api-design/learn?lessonSlug=api-6-1-xac-thuc">API Design 6.1 — Authentication</a>: those lessons explained why password hashes must be intentionally slow and how JWTs/sessions work. Here in performance testing, you measure how <code>scrypt</code>/<code>bcrypt</code> CPU cost collides with load testing, how sharing one token across all VUs trips per-user rate limits or hot-row contention, and how to refresh expiring tokens mid-test without causing fake <code>401</code> failures.</p></div>

<p>Now flip to the opposite extreme: what if 16 guests check in once using <em>one</em> shared VIP wristband (logging in once in <code>setup()</code> and handing that single JWT to every VU)? The check-in bottleneck disappears — but the moment all 16 VUs start posting bookings under the exact same <code>user_id</code>, three artificial artifacts appear immediately:</p>
<ul>
<li><strong>Per-user rate limits fire (<code>429 Too Many Requests</code>):</strong> real APIs cap how many bookings or writes one user can submit per minute. All VUs pretending to be one person hit that ceiling within seconds.</li>
<li><strong>Single-user hot rows and locks:</strong> updating the same user&#39;s balance, quota counter, or active-session row turns a normal workload into artificial database lock contention.</li>
<li><strong>Fake cache hits:</strong> every <code>GET /api/me/bookings</code> hits the exact same Redis key over and over, inflating your cache hit ratio artificially (remember <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-3-kich-ban">Lesson 2.3</a>).</li>
</ul>

<p>Use this four-layer decision stack to pick the right authentication strategy for every test you write:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Single token in setup()</span><span class="lz-v">Log in <strong>once</strong> in <code>setup()</code>, return <code>{ token }</code> to all VUs. <strong>Use ONLY for:</strong> quick smoke tests or read-only catalog endpoints that do not enforce per-user quotas, per-user caching, or user-scoped row locks.</span></div>
<div class="lz-layer"><span class="lz-k">2. Per-VU token cache</span><span class="lz-v">Each VU owns its own dedicated test account from a pool, logs in <strong>once</strong> (either pre-fetched in <code>setup()</code> for small pools or lazily on VU iteration 0), caches the JWT in a VU-local variable, and reuses it across steady-state iterations. <strong>Default choice</strong> for load and stress tests.</span></div>
<div class="lz-layer"><span class="lz-k">3. Per-VU cache + proactive refresh</span><span class="lz-v">Store both <code>vuToken</code> and <code>vuExpiresAt</code> per VU; whenever <code>Date.now() &gt;= vuExpiresAt - 30_000</code> (or on a <code>401</code> retry), call <code>/api/auth/refresh</code> or re-login. <strong>Mandatory</strong> for soak tests longer than your access token TTL (e.g., 15-minute JWT in a 2-hour soak test).</span></div>
<div class="lz-layer"><span class="lz-k">4. Dedicated login scenario</span><span class="lz-v">Want to benchmark <code>POST /api/auth/login</code> itself (e.g., flash-sale login spike at 08:00)? Isolate it in its <strong>own low-RPS scenario</strong> (previewing <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-2-nhieu-scenario">Lesson 4.2</a>) with its own latency SLO — never mix it blindly into every booking iteration.</span></div>
</div>

<p>What if your app uses <strong>cookie-based sessions</strong> instead of <code>Authorization: Bearer &lt;jwt&gt;</code>? In Grafana k6, each VU gets its own isolated cookie jar (<code>http.cookieJar()</code>), <strong>but by default k6 resets the cookie jar after every iteration</strong> (<code>noCookiesReset</code> defaults to <code>false</code>). That means if a VU logs in once on iteration 0 and receives a <code>Set-Cookie</code> header, iteration 1 will lose the session unless you explicitly set <code>export const options = { noCookiesReset: true };</code>. Also note that cookies set during <code>setup()</code> do <em>not</em> automatically copy into VU jars: if you pass a cookie from <code>setup()</code> via <code>data</code> and write it into <code>http.cookieJar()</code> <em>without</em> enabling <code>noCookiesReset: true</code>, you must set that cookie again on every iteration.</p>

<p>Let us compare the two code patterns side by side (note: because this authoring machine does not have the <code>k6</code> binary installed, both k6 scripts below are printed as syntax-accurate references without <code>.out</code> blocks; the exact three-strategy comparison and short-TTL soak simulation run live in Demo 1 right after). First, <strong>Option 1 — logging in once in <code>setup()</code></strong> (for smoke tests or read-only flows without per-user quotas):</p>

<pre><code class="language-javascript"><span class="tok-comment">// k6/labflow-auth-setup.js (illustration — NOT executed here because k6 is not installed;</span>
<span class="tok-comment">// use ONLY for smoke tests or read-only endpoints without per-user quotas)</span>
import http from &#39;k6/http&#39;;
import { check, sleep } from &#39;k6&#39;;

const BASE_URL = __ENV.BASE_URL || &#39;http://127.0.0.1:3000&#39;;

export function setup() {
  const res = http.post(
    BASE_URL + &#39;/api/auth/login&#39;,
    JSON.stringify({
      email: &#39;lt_shared@labflow.test&#39;,
      password: __ENV.LOADTEST_USER_PASSWORD,
    }),
    { headers: { &#39;Content-Type&#39;: &#39;application/json&#39; }, tags: { endpoint: &#39;auth_login&#39; } }
  );
  check(res, { &#39;setup login 200&#39;: (r) =&gt; r.status === 200 });
  return { token: res.json(&#39;accessToken&#39;) };
}

export default function (data) {
  const res = http.get(BASE_URL + &#39;/api/rooms&#39;, {
    headers: { Authorization: &#39;Bearer &#39; + data.token },
    tags: { endpoint: &#39;rooms_list&#39; },
  });
  check(res, { &#39;rooms 200&#39;: (r) =&gt; r.status === 200 });
  sleep(0.5);
}</code></pre>

<p>Second, <strong>Option 2 — per-VU cached tokens with proactive refresh and <code>401</code> retry</strong> (the default choice for write-heavy load, stress, and soak tests):</p>

<pre><code class="language-javascript"><span class="tok-comment">// k6/labflow-auth-per-vu.js (illustration — NOT executed here because k6 is not installed;</span>
<span class="tok-comment">// equivalent 3-strategy comparison + short-TTL refresh run live in Demo 1 below)</span>
import http from &#39;k6/http&#39;;
import { check, sleep } from &#39;k6&#39;;
import { SharedArray } from &#39;k6/data&#39;;
import exec from &#39;k6/execution&#39;;

const BASE_URL = __ENV.BASE_URL || &#39;http://127.0.0.1:3000&#39;;
const TEST_PASS = __ENV.LOADTEST_USER_PASSWORD; <span class="tok-comment">// Never hardcode passwords in Git</span>

const users = new SharedArray(&#39;labflow_users&#39;, () =&gt;
  open(&#39;./test-users.csv&#39;).trim().split(&#39;&#92;n&#39;).slice(1).map((line) =&gt; {
    <span class="tok-comment">// CSV columns: email,password,student_code,preferred_room (skip col 2; password comes from __ENV)</span>
    const [email, , studentCode, preferredRoom] = line.split(&#39;,&#39;);
    return { email, studentCode, preferredRoom };
  })
);

<span class="tok-comment">// VU-local variables: isolated inside each VU&#39;s JS runtime, preserved across iterations</span>
let cachedToken = null;
let tokenExpiresAt = 0;

function ensureToken(email) {
  const refreshBufferMs = 30_000; <span class="tok-comment">// Refresh 30s before JWT expiry</span>
  if (cachedToken &amp;&amp; Date.now() &lt; tokenExpiresAt - refreshBufferMs) {
    return cachedToken;
  }
  const res = http.post(
    BASE_URL + &#39;/api/auth/login&#39;,
    JSON.stringify({ email, password: TEST_PASS }),
    { headers: { &#39;Content-Type&#39;: &#39;application/json&#39; }, tags: { endpoint: &#39;auth_login&#39; } }
  );
  if (check(res, { &#39;login 200&#39;: (r) =&gt; r.status === 200 })) {
    const body = res.json();
    cachedToken = body.accessToken;
    tokenExpiresAt = body.expiresAt;
  } else {
    cachedToken = null;
    tokenExpiresAt = 0;
  }
  return cachedToken;
}

export default function () {
  const user = users[(exec.vu.idInTest - 1) % users.length];
  const token = ensureToken(user.email);
  if (!token) {
    sleep(1); <span class="tok-comment">// Back off on login failure so VUs do not hammer /api/auth/login</span>
    return;
  }

  const params = {
    headers: { Authorization: &#39;Bearer &#39; + token, &#39;Content-Type&#39;: &#39;application/json&#39; },
    tags: { endpoint: &#39;booking_create&#39;, name: &#39;POST /api/bookings&#39; },
  };
  let res = http.post(BASE_URL + &#39;/api/bookings&#39;, JSON.stringify({ room: user.preferredRoom }), params);
  if (res.status === 401) {
    <span class="tok-comment">// Token expired early or revoked: invalidate cache, re-login once, and retry</span>
    cachedToken = null;
    tokenExpiresAt = 0;
    const freshToken = ensureToken(user.email);
    if (!freshToken) {
      sleep(1);
      return;
    }
    params.headers.Authorization = &#39;Bearer &#39; + freshToken;
    res = http.post(BASE_URL + &#39;/api/bookings&#39;, JSON.stringify({ room: user.preferredRoom }), params);
  }
  check(res, { &#39;booking 201&#39;: (r) =&gt; r.status === 201 });
  sleep(0.5);
}</code></pre>

<h4>Demo 1: Measuring all three auth strategies + short-TTL token refresh under real <code>scrypt</code> and JWT load</h4>
<p>Let us run <code>chay/perf-3-5-auth-data/01-auth-strategies-compare.mjs</code> against a real local <code>node:http</code> API on <code>127.0.0.1:19730</code>. The server performs real asynchronous <code>crypto.scrypt</code> password verification (<code>N=16384</code>) on <code>POST /api/auth/login</code>, verifies real HMAC-SHA256 JWTs on <code>GET /api/rooms</code> and <code>POST /api/bookings</code>, and enforces a realistic per-user rate limit of <code>USER_RATE_LIMIT = 15</code> bookings per user. All three strategies run the exact same closed workload (<code>16 VUs &times; 8 iterations = 128 journeys</code>) with zero confounding sleep differences, followed by Part D simulating a short-lived token (<code>SHORT_TTL_MS = 180</code> ms) expiring mid-soak:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-3-5-auth-data/01-auth-strategies-compare.mjs (core excerpt)</span>
export const PORT = 19730;
export const NUM_VUS = 16;
export const ITERS_PER_VU = 8;
export const SCRYPT_COST_N = 16384; <span class="tok-comment">// Real async password hashing cost</span>
export const USER_RATE_LIMIT = 15;  <span class="tok-comment">// Max 15 bookings/window per individual user</span>
export const SHORT_TTL_MS = 180;    <span class="tok-comment">// Short token TTL for Part D soak-refresh test</span>

<span class="tok-comment">// Server enforces per-user rate limit on POST /api/bookings</span>
const hits = (userBookingHits.get(user) || 0) + 1;
userBookingHits.set(user, hits);
if (hits &gt; USER_RATE_LIMIT) {
  stats.bookings429 += 1;
  res.writeHead(429, { &#39;Content-Type&#39;: &#39;application/json&#39;, &#39;Retry-After&#39;: &#39;1&#39; });
  res.end(JSON.stringify({ ok: false, error: &#39;per_user_rate_limit_exceeded&#39;, user }));
  return;
}</code></pre>

<p>Measured on the authoring machine (macOS arm64, Node v26.8.1), single run — your machine will vary:</p>
<div class="out">=== Demo 1: Auth Strategies Under Load (16 VUs x 8 iters = 128 journeys) ===
Host: 127.0.0.1:19730 | scrypt N=16384 | per-user limit=15 | Node: v26.8.1

[STRATEGY A — ANTI-PATTERN: Login inside default() every iteration]
  elapsed              : 1.17s | total_http_reqs=384 (328.7 req/s)
  login_calls (scrypt) : 128 | login p(95)=136.7ms
  GET /api/rooms       : ok=128 | p(95)=4.6ms
  POST /api/bookings   : ok=128 | 429_rate_limit=0 | 401_expired=0 | p(95)=7.2ms
  iteration_total      : p(50)=142.9ms | p(95)=147.2ms

[STRATEGY B — SETUP SINGLE TOKEN: 1 login shared by all 16 VUs]
  elapsed              : 0.09s | total_http_reqs=257 (2947.0 req/s)
  login_calls (scrypt) : 1 | login p(95)=36.3ms
  GET /api/rooms       : ok=128 | p(95)=5.2ms
  POST /api/bookings   : ok=15 | 429_rate_limit=113 | 401_expired=0 | p(95)=6.4ms
  iteration_total      : p(50)=5.7ms | p(95)=11.6ms

[STRATEGY C — PER-VU TOKEN CACHE (16 dedicated test accounts, login once)]
  elapsed              : 0.24s | total_http_reqs=272 (1111.2 req/s)
  login_calls (scrypt) : 16 | login p(95)=146.3ms
  GET /api/rooms       : ok=128 | p(95)=5.3ms
  POST /api/bookings   : ok=128 | 429_rate_limit=0 | 401_expired=0 | p(95)=7.8ms
  iteration_total      : p(50)=12.0ms | p(95)=13.1ms

[PART D — Short-TTL Soak Simulation (TTL=180ms, 4 VUs x 6 iters = 24 calls)]
  D1 (NO refresh — token expires)  : rooms_ok=12/24 | 401_expired=12
  D2 (Proactive refresh before exp): rooms_ok=24/24 | 401_expired=0 | refreshes=4

=== Comparison Summary (Before vs After) ===
  Strategy A (login every iter) : logins=128 | bookings_ok=128/128 | 429=0 | iter_p95=147.2ms | rps=328.7
  Strategy B (1 shared token)   : logins=1 | bookings_ok=15/128 | 429=113 | iter_p95=11.6ms | rps=2947.0
  Strategy C (per-VU cached)    : logins=16 | bookings_ok=128/128 | 429=0 | iter_p95=13.1ms | rps=1111.2
  A -&gt; C improvement            : logins 128 -&gt; 16 (-88%) | iter_p95 147.2ms -&gt; 13.1ms (11.3x faster)</div>

<p>Look at how every single number tells a clear story:</p>
<ul>
<li><strong>Strategy A (Anti-pattern) vs. Strategy C (Per-VU cache):</strong> calling <code>POST /api/auth/login</code> inside <code>default()</code> forced <code>128</code> total <code>scrypt</code> hashes (up to <code>16</code> in flight at once across the 16 VUs). Because Node.js runs <code>crypto.scrypt</code> on libuv&#39;s thread pool — which defaults to only <code>4</code> worker threads at a time — the remaining requests queued up behind those 4 threads, stretching <code>login p(95)</code> to <code>136.7 ms</code> (versus <code>36.3 ms</code> for a single uncontested login in Strategy B), pushing <code>iteration_total p(95)</code> to <code>147.2 ms</code>, and capping throughput at <code>328.7 req/s</code> — even though <code>GET /api/rooms</code> and <code>POST /api/bookings</code> themselves only took <code>4.6–7.2 ms</code>! Switching to per-VU cached tokens cut <code>scrypt</code> calls by <strong>88%</strong> (<code>128 &rarr; 16</code>, and in a longer 10-minute run the savings approach 99.9%) and sped up steady-state journeys by <strong>11.3x</strong> (<code>147.2 ms &rarr; 13.1 ms</code>) with <code>1111.2 req/s</code>.</li>
<li><strong>Strategy B (Single shared token in <code>setup()</code>):</strong> notice the deceptive throughput number — <code>2947.0 req/s</code> and <code>iter_p95 = 11.6 ms</code>! Why was it &quot;even faster&quot; than Strategy C? Because <strong>113 out of 128 bookings (88%) were rejected instantly with HTTP <code>429 Too Many Requests</code></strong> without ever touching booking logic! Only <code>15/128</code> bookings succeeded.</li>
<li><strong>Part D (Soak-test expiration):</strong> without proactive refresh, half the calls (<code>12/24</code>) died with HTTP <code>401 expired</code>. Adding a 45 ms refresh buffer dropped <code>401</code> errors to <code>0/24</code> with only <code>4</code> clean refreshes.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Benchmarking <code>bcrypt</code>/<code>scrypt</code> by mistake OR celebrating fast <code>429</code> rejections from a single shared token.</strong> Never put <code>POST /api/auth/login</code> inside every iteration of a business-flow script unless you are specifically load-testing the login endpoint in its own scenario. Conversely, never trust a high RPS figure from a single <code>setup()</code> token without verifying <code>http_req_failed == 0</code> and checking that per-user rate limits or hot-row locks were not triggered.</p></div>

<h3>2. SharedArray and loading CSV files: saving hundreds of megabytes on the load generator</h3>
<p>Once each VU needs its own test account (plus realistic search keywords, room IDs, or booking payloads), you will store thousands of rows in a CSV or JSON file. Now ask a question that trips up almost every k6 beginner: <strong>what happens when you write <code>const users = JSON.parse(open(&#39;./users.json&#39;))</code> at the top of a k6 script and run 500 VUs?</strong></p>

<p>Think of a <strong>lecture hall with 500 students reading a 1,000-page textbook</strong>. Because each k6 VU runs inside its own isolated Goja JavaScript VM (recall <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-1-gioi-thieu">Lesson 3.1</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-2-script-dau">Lesson 3.2</a>), calling <code>open()</code> and parsing at the top level is like <em>photocopying 500 separate 1,000-page books</em> — one full copy stuffed into every single VU&#39;s memory! Even a modest 5 MB CSV expands to ~25–40 MB of JavaScript objects and strings once parsed. Multiply 30 MB &times; 500 VUs and your load generator demands <strong>~15 GB of RAM</strong> before sending a single HTTP request, crashing with Out-Of-Memory (OOM) or stalling in garbage collection and turning the load generator itself into the bottleneck (see <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a>).</p>

<p><strong><code>SharedArray</code></strong> (imported from <code>k6/data</code>) puts <em>one shared reference textbook</em> on the center desk. Its callback runs <strong>only once</strong> during initialization, stores the resulting array as a single read-only copy inside Go&#39;s shared memory, and hands every VU a lightweight proxy that reads only the exact row requested on demand:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Without SharedArray</span><span class="lz-t">N VUs &times; full JS array</span><span class="lz-d"><code>open()</code> + parse runs in every VU&#39;s JS VM. RAM scales linearly as <code>O(VUs &times; rows)</code>; startup crawls and OOM kills the runner.</span></div>
<div class="lz-step"><span class="lz-k">With SharedArray</span><span class="lz-t">1 read-only Go backing copy</span><span class="lz-d"><code>new SharedArray(&#39;users&#39;, fn)</code> executes <code>fn</code> once, stores 1 copy in Go memory, and serves elements on demand. RAM stays <code>O(rows)</code>.</span></div>
<div class="lz-step"><span class="lz-k">Row assignment</span><span class="lz-t">Pick unique vs. random index</span><span class="lz-d">Use <code>exec.vu.idInTest - 1</code> for 1 account per VU, or <code>exec.scenario.iterationInTest</code> for unique one-time items (zero <code>409</code> collisions).</span></div>
<div class="lz-step"><span class="lz-k">Read-only rule</span><span class="lz-t">Never mutate SharedArray</span><span class="lz-d">You cannot call <code>users.push()</code> or mutate items across VUs; keep per-VU mutable state (like cached tokens) in plain VU-local variables.</span></div>
</div>

<p>Two critical details when working with <code>SharedArray</code> and CSV in Grafana k6:</p>
<ol>
<li><strong>Parsing CSV cleanly:</strong> for simple comma-separated test files with no embedded commas or quotes (like <code>email,student_code,preferred_room</code>), splitting lines inside <code>new SharedArray(...)</code> takes 5 lines and zero dependencies. For complex CSVs containing quoted commas or multiline fields, Grafana k6&#39;s official docs recommend importing <code>papaparse</code> (not built into k6 — add <code>import papaparse from &#39;https://jslib.k6.io/papaparse/5.1.1/index.js&#39;;</code>) and calling <code>papaparse.parse(open(&#39;./data.csv&#39;), { header: true }).data</code> <em>inside</em> the <code>SharedArray</code> callback so it parses only once.</li>
<li><strong>Picking rows without artificial collisions:</strong> if 120 bookings pick from 120 test accounts using <code>Math.random()</code>, sampling with replacement means ~37% of picks are repeats (triggering fake <code>409 Conflict</code> or duplicate-email errors) while ~37% of accounts are never touched! Instead, import <code>exec</code> from <code>k6/execution</code>:
  <ul>
  <li><strong>One stable account per VU:</strong> <code>const user = users[(exec.vu.idInTest - 1) % users.length];</code> (note: <code>idInTest</code> is <strong>1-based</strong>, so subtract 1!).</li>
  <li><strong>One strictly unique row per iteration (e.g., one-time voucher, unique signup email, non-overlapping room slot):</strong> <code>const row = items[exec.scenario.iterationInTest];</code> (note: <code>iterationInTest</code> is <strong>0-based</strong> and unique across all VUs — even across cloud, distributed <code>k6-operator</code>, or <code>--execution-segment</code> runs, though indices on each machine are non-contiguous; only independent standalone k6 processes without segments restart at 0 and require manual CSV sharding. Always make sure <code>items.length</code> is at least as large as total iterations!).</li>
  </ul>
</li>
</ol>

<pre><code class="language-javascript"><span class="tok-comment">// k6/labflow-sharedarray-csv.js (illustration — NOT executed here because k6 is not installed;</span>
<span class="tok-comment">// equivalent memory + unique-partitioning benchmark runs live in Demo 2 below)</span>
import http from &#39;k6/http&#39;;
import { check } from &#39;k6&#39;;
import { SharedArray } from &#39;k6/data&#39;;
import exec from &#39;k6/execution&#39;;

<span class="tok-comment">// Runs ONCE in init context; 1 read-only copy shared across all VUs</span>
const bookingsData = new SharedArray(&#39;booking_slots&#39;, function () {
  const lines = open(&#39;./booking-slots.csv&#39;).trim().split(&#39;&#92;n&#39;);
  return lines.slice(1).map((line) =&gt; {
    const [email, roomCode, slotIso] = line.split(&#39;,&#39;);
    return { email, roomCode, slotIso };
  });
});

export const options = {
  scenarios: {
    unique_bookings: {
      executor: &#39;shared-iterations&#39;,
      vus: 12,
      iterations: 120, <span class="tok-comment">// Must be &lt;= bookingsData.length for 100% unique rows</span>
    },
  },
};

export default function () {
  <span class="tok-comment">// Strictly unique row per iteration (0..119) — zero duplicate 409 conflicts</span>
  const row = bookingsData[exec.scenario.iterationInTest];
  const res = http.post(
    &#39;http://127.0.0.1:3000/api/bookings&#39;,
    JSON.stringify({ email: row.email, room: row.roomCode, slot: row.slotIso }),
    { headers: { &#39;Content-Type&#39;: &#39;application/json&#39; }, tags: { endpoint: &#39;booking_create&#39; } }
  );
  check(res, { &#39;created 201&#39;: (r) =&gt; r.status === 201 });
}</code></pre>

<h4>Demo 2: Measuring real RAM savings (12 isolated VU runtimes) and random vs. unique row partitioning</h4>
<p>Because each k6 VU runs in an isolated JavaScript runtime, we can reproduce the exact same memory behavior in Node.js using <code>node:worker_threads</code> (12 isolated V8 runtimes), running each mode in a clean child process so OS RSS (Resident Set Size) measurements are never polluted by leftover memory pages. <code>chay/perf-3-5-auth-data/02-sharedarray-csv-memory.mjs</code> generates a real 50,000-row synthetic CSV (<code>test-users.csv</code>, <code>2,832.1 kB</code> on disk) and compares naive per-VU file parsing against a single shared read-only <code>SharedArrayBuffer</code> backing store — plus Part B, an in-memory simulation (no HTTP requests sent) using a seeded pseudorandom generator (PRNG) and a <code>Set</code> to count duplicate picks against a deterministic sequential index modeling <code>exec.scenario.iterationInTest</code> over 120 picks from a pool of 120:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-3-5-auth-data/02-sharedarray-csv-memory.mjs (core excerpt)</span>
export const NUM_VUS = 12;
export const CSV_ROWS = 50000;
export const PARTITION_ITERS = 10; <span class="tok-comment">// 12 VUs x 10 iters = 120 bookings</span>

<span class="tok-comment">// SharedArray pattern: parse CSV ONCE in main, pack into ONE read-only SharedArrayBuffer</span>
const sharedData = new SharedArrayBuffer(totalBytes);
const sharedOffsets = new SharedArrayBuffer((dataLines.length + 1) * 4);
<span class="tok-comment">// Inside each VU worker: decode ONLY the single row needed, never clone 50,000 objects</span>
function getSharedUser(idx) {
  const line = decoder.decode(rawBytes.subarray(offsets[idx], offsets[idx + 1]));
  const [email, password, student_code, preferred_room] = line.split(&#39;,&#39;);
  return { email, password, student_code, preferred_room };
}</code></pre>

<p>Measured on the authoring machine (macOS arm64, Node v26.8.1), single run — your machine will vary:</p>
<div class="out">=== Demo 2: SharedArray vs Per-VU CSV Parsing + Unique Data Partitioning ===
CSV file: test-users.csv | rows=50000 | file_size=2832.1 kB | VUs=12 | Node: v26.8.1

[PART A — Clean Subprocess Memory Footprint Across 12 Isolated VU Runtimes]
  BEFORE (Naive per-VU open+parse) : total_vu_heap=215.4 MB | process_rss=431.9 MB | init_time=124ms | sample=lt_u00001@labflow.test
  AFTER  (SharedArray 1x backing)  : total_vu_heap=81.4 MB | shared_buf=2.91 MB | process_rss=198.5 MB | init_time=56ms | sample=lt_u00001@labflow.test
  Memory Reduction                 : RSS 431.9 MB -&gt; 198.5 MB (2.2x less RAM) | VU heap 215.4 MB -&gt; 81.4 MB

[PART B — In-Memory Simulation: Seeded Random Pick vs Deterministic Index (120 picks, pool of 120, Set)]
  Seeded PRNG pick (random-like)   : unique_indices=72/120 | duplicate_picks=48 (would be 409 if unique)
  Deterministic index (iter-like)  : unique_indices=120/120 | duplicate_picks=0</div>

<p>Look closely at those numbers from Demo 2:</p>
<ul>
<li><strong>Part A (Memory amplification):</strong> a seemingly tiny <code>2.83 MB</code> CSV file expanded into <code>215.4 - 81.4 = 134.0 MB</code> of extra JS heap across just <code>12</code> VUs (~<code>11.2 MB</code> per VU) and pushed OS RSS from <code>198.5 MB</code> up to <code>431.9 MB</code> (<strong>2.2x more RAM</strong>), while more than doubling startup time (<code>56 ms &rarr; 124 ms</code>). Let us do a transparent <em>back-of-the-envelope estimate</em> (assuming linear per-VU heap growth of ~11.2 MB/VU with this same 50,000-row CSV): at <strong>200 VUs</strong>, naive parsing would consume roughly <code>200 &times; 11.2 MB &approx; 2.24 GB</code> of extra heap alone — enough to OOM-kill a 2 GB CI runner! With the single-copy <code>SharedArray</code> backing store (<code>2.91 MB</code> total regardless of VU count), the data overhead stays flat at <code>2.91 MB</code>.</li>
<li><strong>Part B (In-memory simulation — seeded random pick vs. deterministic index):</strong> no HTTP requests are sent here; the script counts repeat indices inside a <code>Set</code> using a seeded PRNG (for reproducibility) versus a deterministic sequential index <code>(vu - 1) * 10 + iter</code> modeling <code>exec.scenario.iterationInTest</code>. Picking 120 times randomly from a pool of 120 hit only <code>72/120</code> unique indices — <strong>simulation: <code>48</code> duplicate picks, which would turn into HTTP <code>409 Conflict</code> errors if the API enforces a unique constraint</strong>! Switching to deterministic sequential indexing hit all <code>120/120</code> indices with <strong><code>0</code> duplicate picks</strong>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Parsing CSV/JSON outside <code>SharedArray</code> (or calling <code>new SharedArray()</code> inside <code>default()</code>).</strong> Parsing outside <code>SharedArray</code> multiplies memory by the number of VUs until the load generator OOMs; putting <code>new SharedArray()</code> inside <code>default()</code> throws an error because <code>SharedArray</code> and <code>open()</code> are only legal in the <code>init</code> context. Also remember: never store a 50,000-row dataset inside <code>setup()</code>&#39;s return value — <code>setup()</code> serializes its return object into JSON and copies it to every VU, recreating the exact same RAM explosion!</p></div>

<h3>3. Dedicated synthetic test accounts, never real users — and keeping secrets out of Git</h3>
<p>Students building a capstone project (like LabFlow in SWP391) or junior engineers running their first staging load test often feel tempted to &quot;save time&quot; by exporting 500 real user accounts from production or reusing their own personal account + password inside the k6 script. <strong>Never do this.</strong> Using real accounts or production personal data (PII — Personally Identifiable Information) in load tests causes four severe failures:</p>
<ol>
<li><strong>Corrupted user state:</strong> real users wake up to 400 phantom room bookings, exhausted daily quotas, or locked accounts because a load test tripped brute-force lockout rules.</li>
<li><strong>External side effects &amp; real bills:</strong> if booking triggers a confirmation email, SMS OTP, push notification, or Cloudflare R2 upload, using real emails blasts real customers (damaging domain reputation and causing email bounces) and burns real third-party API quotas — violating the golden safety rule from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>.</li>
<li><strong>Leaked PII &amp; passwords in Git:</strong> committing <code>test-users.csv</code> containing real emails or real password hashes to GitHub is an immediate data breach.</li>
<li><strong>Non-reproducible results:</strong> real accounts change over time (users cancel bookings, change passwords, get banned), making before/after performance comparisons unreliable.</li>
</ol>

<p>Instead, follow a strict <strong>synthetic test-account contract</strong> across staging and local labs:</p>

<table>
<thead>
<tr><th>Dimension</th><th>Dangerous habit (Real / Prod accounts)</th><th>Clean practice (Dedicated synthetic pool)</th></tr>
</thead>
<tbody>
<tr><td>Email domain</td><td><code>@gmail.com</code>, <code>@fpt.edu.vn</code> (real deliverable addresses)</td><td>Reserved non-routable domain per RFC 2606: <code>lt_u00001@labflow.test</code></td></tr>
<tr><td>Database marker</td><td>Indistinguishable from real customers</td><td>Explicit boolean column <code>is_load_test = TRUE</code> (indexed)</td></tr>
<tr><td>Passwords &amp; API keys</td><td>Hardcoded in k6 script or committed CSV</td><td>Injected via <code>__ENV.LOADTEST_USER_PASSWORD</code> / CI Secrets (see <a href="/courses/authentication/learn?lessonSlug=auth-11-1-bi-mat">Auth 11.1 — Secrets</a>)</td></tr>
<tr><td>Outbound mail / R2 / payment</td><td>Hits real SMTP, production R2 bucket, live gateway</td><td>Staging sandbox sink (<code>EMAIL_SINK=local</code>, staging-only bucket, mock payment)</td></tr>
<tr><td>Safety guard on API</td><td>None — accepts any account in load test</td><td>When <code>LOAD_TEST_MODE=true</code>, reject non-<code>@labflow.test</code> logins with HTTP <code>403</code></td></tr>
</tbody>
</table>

<div class="note-ct"><p><strong>Real lesson from cuongthai.com (10/10/2026):</strong> During a local dev/test run on <code>cuongthai.com</code>, real production Cloudflare R2 credentials were loaded by mistake — leaving <strong>98 junk test files</strong> inside the production bucket that had to be deleted manually. In a separate automated run, real report emails went out to fake addresses and caused dozens of email bounces. The permanent fix on <code>cuongthai.com</code> was a mandatory storage + email sandbox whenever the app is not in production (automatically enabled in test environments). Apply that exact same rule to every k6 load test: synthetic <code>.test</code> addresses, staging-only credentials, and hard-sandboxed outbound side effects.</p></div>

<h3>4. Cleaning up test data after the run: run_id tagging, idempotent teardown(), and keeping staging clean</h3>
<p>Imagine a <strong>concert rehearsal crew</strong> who finishes sound-check and leaves 3,000 empty plastic bottles scattered across the stage floor before the next rehearsal. Every subsequent load test on an uncleaned staging database suffers from the exact same creeping distortion:</p>
<ul>
<li><strong>Table growth &amp; drifting query plans:</strong> Run 1 writes 3,000 bookings; Run 2 writes 3,000 more; by Friday staging has 150,000 junk rows. Your &quot;Before vs. After&quot; optimization benchmark is no longer apples-to-apples because query latency drifts with table size (recall <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-5-moi-truong">Lesson 2.5</a>; we will dissect query plans and bloat deeply in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-1-neu-da-hoc-pg">Lesson 8.1</a>).</li>
<li><strong>Unique-constraint and capacity exhaustion:</strong> all lab room slots for next week are already booked by yesterday&#39;s load test, so today&#39;s run returns <code>409 Conflict</code> instead of <code>201 Created</code>.</li>
<li><strong>Dead tuples &amp; bloat:</strong> deleting tens of thousands of rows without running <code>VACUUM ANALYZE</code> leaves dead tuples and stale planner statistics behind.</li>
</ul>

<div class="callout ok"><p>↪ Related reading in <a href="/courses/testing/learn?lessonSlug=tst-4-4-co-lap">Testing 4.4 — Isolation: transactions, truncating tables, and fixtures</a>: unit and integration tests can wrap each test inside a rolled-back DB transaction. Load tests hit real HTTP endpoints across dozens of concurrent transactions, so rollback is impossible — instead, you isolate and clean up by <strong><code>run_id</code></strong>.</p></div>

<p>Remember a crucial k6 lifecycle rule from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-2-script-dau">Lesson 3.2</a>: <strong>VUs CANNOT push created booking IDs into <code>data.ids</code> inside <code>default()</code> and expect <code>teardown(data)</code> to see them</strong>, because every VU gets an isolated copy of <code>data</code>! The clean pattern that works at any scale — even with 1,000 VUs or distributed runners — is <strong>run-scoped tagging generated once in <code>setup()</code></strong>:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · Seed</span><span class="lz-t">Pre-seed synthetic pool</span><span class="lz-d">Create <code>lt_u001..lt_u500@labflow.test</code> once with <code>is_load_test = TRUE</code> before testing starts.</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · setup()</span><span class="lz-t">Generate <code>runId</code></span><span class="lz-d">Generate <code>lt_run_&lt;timestamp&gt;</code> (or read <code>__ENV.RUN_ID</code>) and return <code>{ runId }</code> to all VUs and <code>teardown()</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · default()</span><span class="lz-t">Stamp every write</span><span class="lz-d">Send <code>X-Load-Test-Run-Id: data.runId</code>; staging API saves it into <code>bookings.load_test_run_id</code> (indexed).</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · teardown()</span><span class="lz-t">Idempotent delete</span><span class="lz-d">Call <code>DELETE /api/test-admin/cleanup?runId=...</code> (staging-only!), deleting ONLY rows matching <code>run_id</code> AND <code>is_load_test = TRUE</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 5 · Verify</span><span class="lz-t">VACUUM + check 0 leaked</span><span class="lz-d">Verify <code>0</code> leaked test rows remain and run <code>VACUUM ANALYZE</code> to mark dead-tuple space reusable and refresh planner stats (note: in PostgreSQL this usually does not shrink table/index files on disk — to guarantee an identical physical baseline, restore a DB snapshot or rebuild the database).</span></div>
</div>

<p>Here is how the Grafana k6 script and the production PostgreSQL cleanup SQL fit together (note: the k6 snippet is an unexecuted syntax reference because <code>k6</code> is not installed on this machine; the full safety-guard, pollution, and idempotent cleanup measurement runs live in Demo 3 below):</p>

<pre><code class="language-javascript"><span class="tok-comment">// k6/labflow-run-cleanup.js (illustration — NOT executed here; live DB demo in Demo 3 below)</span>
import http from &#39;k6/http&#39;;
import { check } from &#39;k6&#39;;

const BASE_URL = __ENV.BASE_URL || &#39;http://127.0.0.1:3000&#39;;
const ADMIN_TOKEN = __ENV.STAGING_CLEANUP_TOKEN;

export function setup() {
  const runId = __ENV.RUN_ID || (&#39;lt_run_&#39; + Date.now());
  <span class="tok-comment">// Optional pre-run idempotent sweep if re-running a fixed CI RUN_ID</span>
  http.del(BASE_URL + &#39;/api/test-admin/cleanup?runId=&#39; + runId, null, {
    headers: { &#39;X-Test-Admin-Token&#39;: ADMIN_TOKEN },
  });
  return { runId };
}

export default function (data) {
  const res = http.post(
    BASE_URL + &#39;/api/bookings&#39;,
    JSON.stringify({ room: &#39;LAB-A101&#39;, loadTestRunId: data.runId }),
    { headers: { &#39;Content-Type&#39;: &#39;application/json&#39;, &#39;X-Load-Test-Run-Id&#39;: data.runId } }
  );
  check(res, { &#39;booking 201&#39;: (r) =&gt; r.status === 201 });
}

export function teardown(data) {
  const res = http.del(BASE_URL + &#39;/api/test-admin/cleanup?runId=&#39; + data.runId, null, {
    headers: { &#39;X-Test-Admin-Token&#39;: ADMIN_TOKEN },
  });
  check(res, { &#39;cleanup 200&#39;: (r) =&gt; r.status === 200 });
}</code></pre>

<p>And on your staging PostgreSQL backend (Express/Prisma or Spring Boot), guard the cleanup query with <strong>three locks</strong> — route disabled when <code>NODE_ENV === &#39;production&#39;</code>, strict regex on <code>runId</code>, and a join verifying <code>u.is_load_test = TRUE</code>:</p>

<pre><code class="language-sql"><span class="tok-comment">-- Production-grade staging cleanup SQL for PostgreSQL (double safety belt)</span>
<span class="tok-keyword">DELETE FROM</span> bookings b
<span class="tok-keyword">USING</span> users u
<span class="tok-keyword">WHERE</span> b.user_id = u.id
  <span class="tok-keyword">AND</span> u.is_load_test = <span class="tok-keyword">TRUE</span>
  <span class="tok-keyword">AND</span> b.load_test_run_id = $1;

<span class="tok-comment">-- After large delete, mark dead-tuple space reusable (usually does NOT shrink files on disk) and refresh planner stats</span>
<span class="tok-keyword">VACUUM ANALYZE</span> bookings;</code></pre>

<h4>Demo 3: Proving the test-account safety guard, uncleaned DB pollution, and idempotent <code>teardown()</code> recovery</h4>
<p>Let us run <code>chay/perf-3-5-auth-data/03-test-accounts-cleanup-db.mjs</code> on <code>127.0.0.1:19736</code> backed by a real disk-persisted relational database via Node&#39;s built-in <code>node:sqlite</code> (we use <code>node:sqlite</code> here so every learner can run the demo immediately with zero external setup; if you want to run the PostgreSQL variant locally, use <code>cong-cu/pg-tam.mjs</code> that you built in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a> with the SQL above). The demo tests: (A) blocking a real account (<code>cuong@fpt.edu.vn</code>) while allowing a synthetic account (<code>lt_u001@labflow.test</code>), (B) writing <code>3,000</code> load-test bookings on top of <code>200</code> real baseline rows and measuring DB file growth + summary query slowdown when cleanup is skipped, and (C) executing run-scoped <code>teardown()</code> twice (proving idempotency) plus <code>VACUUM</code> and rejecting a malformed <code>runId</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-3-5-auth-data/03-test-accounts-cleanup-db.mjs (core excerpt)</span>
export const API_PORT = 19736;
export const BASELINE_REAL_ROWS = 200;
export const LOAD_TEST_ROWS = 3000;
export const LOAD_TEST_EMAIL_SUFFIX = &#39;@labflow.test&#39;;

<span class="tok-comment">// Double-checked cleanup: requires valid lt_run_* format AND is_load_test = 1</span>
const cleanupStmt = db.prepare(&#96;
  DELETE FROM bookings
  WHERE load_test_run_id = ?
    AND user_id IN (SELECT id FROM users WHERE is_load_test = 1)
&#96;);</code></pre>

<p>Measured on the authoring machine (macOS arm64, Node v26.8.1), single run — your machine will vary:</p>
<div class="out">=== Demo 3: Test-Account Safety Guard &amp; Post-Test Database Cleanup ===
API: 127.0.0.1:19736 | DB: node:sqlite (disk file) | Node: v26.8.1

[PART A — Dedicated Test Account Guard]
  Real user (cuong@fpt.edu.vn)      : HTTP 403 (blocked_real_account_in_load_test)
  Test user (lt_u001@labflow.test)  : HTTP 200 (synthetic_test_user)

[PART B — Database Pollution vs Run-Scoped teardown() Cleanup]
  1. Baseline (clean staging)       : real_rows=200 | test_rows=0 | db_file=104.0 kB | summary_med=0.03ms
  2. AFTER Run 1 (NO cleanup!)      : real_rows=200 | test_rows=3000 | db_file=1364.0 kB | summary_med=0.47ms
  3. AFTER teardown() + VACUUM      : real_rows=200 | test_rows=0 | db_file=104.0 kB | summary_med=0.03ms

[PART C — Cleanup Verification &amp; Safety Checks]
  teardown() call #1 (lt_run_001)   : HTTP 200 | deletedRows=3000
  teardown() call #2 (idempotent)   : HTTP 200 | deletedRows=0 (safe to re-run!)
  invalid runId (&quot;all_rows&quot;)        : HTTP 400 (invalid_run_id_format)
  real user rows preserved          : 200 -&gt; 200 (100% intact)
  leaked load-test rows remaining   : 3000 -&gt; 0
  summary query recovery            : 0.47ms -&gt; 0.03ms (14.8x faster after cleanup)</div>

<p>Read Part B and Part C carefully: leaving just <code>3,000</code> uncleaned test rows inflated the database file over <strong>13x</strong> (<code>104.0 kB &rarr; 1364.0 kB</code>) and slowed the summary aggregation query by <strong>14.8x</strong> (<code>0.03 ms &rarr; 0.47 ms</code>) — meaning the next developer running a benchmark on the same staging box would start from a completely corrupted baseline! After run-scoped <code>teardown()</code> + <code>VACUUM</code>, all <code>3,000</code> test rows disappeared, all <code>200</code> real baseline rows remained <strong>100% intact</strong>, calling <code>teardown()</code> a second time cleanly deleted <code>0</code> rows (idempotent), and the query returned to <code>0.03 ms</code>. <strong>Important PostgreSQL vs. SQLite difference:</strong> the file shrank back to exactly <code>104.0 kB</code> here because <em>SQLite&#39;s</em> <code>VACUUM</code> rewrites the entire database file from scratch. In <strong>PostgreSQL</strong>, regular <code>VACUUM ANALYZE</code> marks dead-tuple space reusable inside existing pages and refreshes planner statistics, but usually does <em>not</em> shrink table or index files on disk. If you need an identical physical baseline on PostgreSQL staging between benchmarks, restore a clean snapshot or rebuild the database (<code>VACUUM FULL</code> does shrink files, but takes an exclusive lock that blocks all table access).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Collecting IDs in <code>data</code> inside <code>default()</code> for <code>teardown()</code> OR leaving a cleanup route mounted in production.</strong> First, mutating <code>data.ids.push(id)</code> inside <code>default()</code> NEVER reaches <code>teardown(data)</code> in k6 — always generate a <code>runId</code> once in <code>setup()</code> and stamp writes on the server. Second, a <code>DELETE /api/test-admin/cleanup</code> endpoint must NEVER even be registered when <code>NODE_ENV === &#39;production&#39;</code>, and its SQL must always require both a strict <code>lt_run_*</code> prefix and <code>is_load_test = TRUE</code>.</p></div>

<h3>5. &quot;What if…?&quot; scenarios, real incidents, and the attacker&#39;s angle</h3>
<p>Before wiring auth and test data into your LabFlow suite, walk through three realistic <strong>&quot;What if…?&quot;</strong> edge cases:</p>
<ol>
<li><strong>What if a 2-hour soak test uses JWTs with a 15-minute expiration?</strong> If you only log in once in <code>setup()</code> or iteration 0 without refresh logic, every single request starts failing with HTTP <code>401</code> at minute 15:01 (exactly as Demo 1 Part D1 showed). Cache <code>tokenExpiresAt</code> per VU and refresh proactively 30–60 seconds before expiry, or retry once on <code>401</code>.</li>
<li><strong>What if someone hits <code>Ctrl+C</code> twice or the CI runner crashes mid-test so <code>teardown()</code> never runs?</strong> Because every write carries <code>load_test_run_id = &#39;lt_run_...&#39;</code>, recovery is trivial and safe: wire an idempotent cleanup step into CI&#39;s <code>if: always()</code> block (using the same <code>RUN_ID</code>) plus a nightly staging job that purges any <code>load_test_run_id IS NOT NULL</code> rows older than 24 hours.</li>
<li><strong>What if your CSV only has 100 test accounts, but you need to run 500 VUs?</strong> For read-mostly browsing with no per-user rate limit, wrapping with modulo <code>users[(exec.vu.idInTest - 1) % users.length]</code> is acceptable (5 VUs share each account). For write-heavy flows with per-user quotas or unique constraints, modulo sharing reintroduces Strategy B&#39;s <code>429</code>/<code>409</code> collisions — seed at least 1 dedicated synthetic account per VU (or per unique write) first!</li>
</ol>

<p><strong>Lessons from real, verified incidents:</strong></p>
<ul>
<li><strong>cuongthai.com (10/10/2026):</strong> Dev/test execution accidentally picked up production Cloudflare R2 credentials (leaving 98 junk files on the production bucket) and triggered real outbound report emails to fake addresses (causing dozens of bounces). Never let test tooling inherit production keys or real external sinks.</li>
<li><strong>GitLab.com (31/01/2017):</strong> During a heavy database spam incident, an engineer accidentally deleted the data directory on the <em>primary</em> database thinking it was the secondary, and silent backup failures led to roughly six hours of lost data. The data-hygiene lesson applies directly to load-test cleanup: <strong>never run hand-typed destructive cleanup commands</strong> without environment isolation, dedicated non-production credentials, and SQL guardrails (<code>is_load_test = TRUE</code>).</li>
<li><strong>Cloudflare (18/11/2025):</strong> An internally generated Bot Management feature file unexpectedly doubled in size and breached a pre-allocated 200-feature limit in the core FL2 proxy, causing widespread <code>5xx</code> errors. Treat your own test-data files (<code>test-users.csv</code>) with the same memory discipline: bound dataset size, share one read-only copy via <code>SharedArray</code>, and verify runner RAM headroom before scaling VUs.</li>
</ul>

<p><strong>The attacker&#39;s angle (and how to defend):</strong></p>
<ul>
<li><strong>Login CPU exhaustion &amp; credential stuffing:</strong> attackers deliberately mimic Demo 1 Strategy A — flooding <code>POST /api/auth/login</code> with thousands of requests to saturate server CPU inside <code>bcrypt</code>/<code>scrypt</code> while normal users time out. <em>Defense:</em> enforce strict per-IP and per-account rate limits on login (see <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3 — Rate limiting</a>), tune password-hash cost by measurement, and add edge bot protection (covered in depth in <a href="/courses/ddos-protection">DDoS Protection</a>).</li>
<li><strong>Leaked test accounts &amp; exposed cleanup endpoints:</strong> if weak-password synthetic accounts (<code>lt_u001@labflow.test</code>) or <code>DELETE /api/test-admin/cleanup</code> ever leak onto production, attackers gain instant authenticated access or a destructive wipe endpoint. <em>Defense:</em> never seed load-test accounts into production, keep test passwords strictly in CI secrets via <code>__ENV</code>, hard-block test-admin routes whenever <code>NODE_ENV === &#39;production&#39;</code>, and always follow the legal/safety boundaries in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>.</li>
</ul>

<h3>6. How teams do this in production companies</h3>
<p>At mature engineering organizations (FPT Software enterprise backends, banking/e-commerce teams preparing flash sales), auth and test data are never ad-hoc CSVs hacked together five minutes before a test. They follow a four-step repeatable pipeline:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Versioned synthetic seed script</div><div class="lz-nsub">A script (e.g., <code>scripts/seed-loadtest.ts</code>) creates <code>N</code> synthetic accounts (<code>is_load_test = true</code>, <code>@labflow.test</code>) on staging and outputs a fresh <code>test-users.csv</code> ignored by Git (<code>.gitignore</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Shared auth helper library</div><div class="lz-nsub">Teams centralize <code>SharedArray</code> loading, VU-local token caching, and proactive refresh inside <code>k6/lib/auth.js</code> so every scenario reuses the same battle-tested flow without duplicating login logic.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Secrets injected via CI &amp; __ENV</div><div class="lz-nsub">Passwords, OAuth client secrets, and staging cleanup tokens arrive via GitHub Actions Secrets (<code>-e LOADTEST_USER_PASSWORD=...</code>) and never touch repository history or stdout logs.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Two-layer guaranteed cleanup</div><div class="lz-nsub"><code>teardown()</code> removes <code>run_id</code>-tagged rows immediately; a CI <code>if: always()</code> step + nightly staging snapshot restore guarantees zero leftover drift even after hard crashes.</div></div></div>
</div>

<p>You now have every core building block of Chapter 3 — scripts, lifecycle, thresholds, metrics, tags, groups, auth flows, <code>SharedArray</code>, and cleanup! Put them all together in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-6-lab">Lesson 3.6 — Lab Chapter 3</a>, and then in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-2-nhieu-scenario">Lesson 4.2</a> you will run a dedicated low-RPS login scenario alongside browsing and booking traffic simultaneously.</p>

<h3>7. What interviewers will ask</h3>
<ol>
<li><strong>Intern / Fresher — &quot;In k6, should you call <code>POST /api/auth/login</code> inside <code>setup()</code> or inside <code>default()</code>? What breaks if you log in on every iteration?&quot;</strong>
  <ul>
  <li><em>Model answer:</em> Never log in on every iteration of <code>default()</code> unless you are explicitly benchmarking the login endpoint itself. Password hashing (<code>bcrypt</code>/<code>scrypt</code>/<code>Argon2id</code>) is intentionally CPU-heavy, so logging in every iteration saturates server CPU and distorts latency on your business endpoints (in Demo 1, iteration p95 jumped 11.3x). For smoke/read-only tests, logging in once in <code>setup()</code> is fine; for realistic write-heavy load tests, assign each VU its own dedicated synthetic test account, log in once per VU, and cache the token in a VU-local variable.</li>
  <li><em>Follow-up &quot;why&quot;:</em> &quot;Why can&#39;t you just use one single token from <code>setup()</code> for 200 VUs posting bookings?&quot; &rarr; All 200 VUs share one <code>user_id</code>, tripping per-user rate limits (<code>429</code>), causing artificial DB lock contention on one user&#39;s row, and inflating per-user cache hit rates.</li>
  <li><em>Common mistake:</em> Saying &quot;always log in once in <code>setup()</code> for every load test&quot; without mentioning per-user rate limits, hot rows, or token expiration in long soak tests.</li>
  </ul>
</li>
<li><strong>Junior (1–2 years) — &quot;Your k6 test reads a 15 MB <code>users.csv</code> with <code>open()</code> and parses it at top level; at 200 VUs the load generator crashes with Out-Of-Memory. Why, and how do you fix it?&quot;</strong>
  <ul>
  <li><em>Model answer:</em> In k6, every VU runs its own isolated JS runtime and executes top-level <code>init</code> code independently, so parsing a 15 MB CSV at top level creates 200 full copies of the parsed JS object array in RAM (easily several gigabytes). Wrap the <code>open()</code> + CSV parse inside <code>new SharedArray(&#39;users&#39;, () =&gt; ...)</code> from <code>k6/data</code> in the <code>init</code> context: k6 runs the loader once, stores one read-only copy in Go memory, and shares it across all 200 VUs.</li>
  <li><em>Follow-up &quot;why&quot;:</em> &quot;Why doesn&#39;t returning the 50,000-user array from <code>setup()</code> solve the memory problem?&quot; &rarr; Because k6 serializes <code>setup()</code>&#39;s return value to JSON and clones a separate copy into every VU&#39;s runtime, recreating the exact same <code>O(VUs &times; rows)</code> RAM explosion.</li>
  <li><em>Common mistake:</em> Trying to mutate <code>SharedArray</code> (e.g., <code>users.pop()</code> to hand out unique users) — <code>SharedArray</code> is read-only; instead use <code>exec.vu.idInTest</code> or <code>exec.scenario.iterationInTest</code> from <code>k6/execution</code> for unique indexing.</li>
  </ul>
</li>
<li><strong>Mid-level (2–3 years) — &quot;You have 10,000 unique voucher codes in a CSV and 50 VUs redeeming them. Your teammate used <code>Math.random()</code> and 35% of requests failed with <code>409 Already Redeemed</code>. How do you fix it in k6?&quot;</strong>
  <ul>
  <li><em>Model answer:</em> Random sampling with replacement inevitably picks duplicate rows (birthday paradox), creating fake <code>409</code> errors that obscure real API failures. Load the CSV into a <code>SharedArray</code> and index deterministically using <code>exec.scenario.iterationInTest</code> from <code>k6/execution</code> (which assigns unique 0-based indices across all VUs — including across cloud, <code>k6-operator</code>, or <code>--execution-segment</code> runs), ensuring total planned iterations never exceed the CSV row count.</li>
  <li><em>Follow-up &quot;why&quot;:</em> &quot;What if you scale out to 4 distributed k6 machines in Kubernetes?&quot; &rarr; If you coordinate them with <code>--execution-segment</code> or <code>k6-operator</code>, <code>exec.scenario.iterationInTest</code> stays globally unique with no overlap across all 4 machines (though indices on each machine are non-contiguous, so each machine still needs the full CSV to index into). Only when you launch 4 completely independent k6 processes without declaring execution segments does each machine restart <code>iterationInTest</code> at 0 — in that case, you must pre-split the CSV into 4 non-overlapping shards (or add a per-node offset).</li>
  <li><em>Common mistake:</em> Using <code>exec.vu.iterationInInstance</code> (which resets per VU, so every VU starts at index 0 and collides immediately!).</li>
  </ul>
</li>
<li><strong>Senior / SRE (3+ years) — &quot;Design the auth lifecycle and data-cleanup architecture for a 2-hour write-heavy soak test on staging where JWTs expire in 15 minutes and real customer data must never be touched.&quot;</strong>
  <ul>
  <li><em>Model answer:</em> (1) Pre-seed a dedicated synthetic pool (<code>lt_u*@domain.test</code>, <code>is_load_test = TRUE</code>, passwords injected via CI Secrets <code>__ENV</code>) with outbound email/storage routed to a local sandbox. (2) Load accounts via <code>SharedArray</code>, assign one account per VU via <code>exec.vu.idInTest - 1</code>, cache <code>{ accessToken, expiresAt }</code> in VU-local variables, and refresh proactively 60 seconds before <code>exp</code> via <code>/api/auth/refresh</code> (plus a single <code>401</code> fallback). (3) Generate one <code>runId = lt_run_&lt;id&gt;</code> in <code>setup()</code>, stamp every write on the server into an indexed <code>load_test_run_id</code> column, and delete via an idempotent staging-only endpoint (hard-disabled in production, SQL double-checking <code>is_load_test = TRUE</code>) called in both <code>teardown()</code> and CI&#39;s <code>if: always()</code> hook, followed by <code>VACUUM ANALYZE</code>.</li>
  <li><em>Follow-up &quot;why&quot;:</em> &quot;Why not just push created booking IDs into an array returned by <code>setup()</code> and delete them in <code>teardown()</code>?&quot; &rarr; k6 VUs do not share mutable JS memory with each other or with <code>teardown()</code>, and a hard crash would lose the in-memory ID list anyway.</li>
  <li><em>Common mistake:</em> Relying solely on <code>teardown()</code> without an idempotent <code>run_id</code> sweeper — one killed CI runner leaves hundreds of thousands of orphan rows polluting staging permanently.</li>
  </ul>
</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run Demo 1 (<code>node chay/perf-3-5-auth-data/01-auth-strategies-compare.mjs</code>). Then edit <code>USER_RATE_LIMIT</code> from <code>15</code> to <code>5</code> and <code>SHORT_TTL_MS</code> from <code>180</code> to <code>100</code>, and re-run: verify that Strategy B&#39;s <code>429_rate_limit</code> climbs from <code>113</code> to <code>123</code> (<code>128 - 5</code>), while Strategy C (and Strategy A) climbs from <code>0</code> to <code>48</code> (<code>16 &times; (8 - 5) = 48</code>, because the per-user limit <code>5</code> is now lower than the <code>8</code> bookings each VU sends). Next, try setting <code>USER_RATE_LIMIT = 8</code> (matching <code>ITERS_PER_VU</code>) and confirm B hits <code>120</code> while C stays at <code>0</code>. In Part D2, verify proactive refresh triggers more refreshes while keeping <code>401_expired=0</code>.</li>
<li>Run Demo 2 (<code>node chay/perf-3-5-auth-data/02-sharedarray-csv-memory.mjs</code>). Increase <code>NUM_VUS</code> from <code>12</code> to <code>20</code> (keeping <code>CSV_ROWS = 50000</code>) and re-run: verify that naive <code>total_vu_heap</code> and <code>process_rss</code> scale sharply upward while <code>shared_buf</code> stays completely flat at <code>2.91 MB</code>.</li>
<li>Run Demo 3 (<code>node chay/perf-3-5-auth-data/03-test-accounts-cleanup-db.mjs</code>). Increase <code>LOAD_TEST_ROWS</code> from <code>3000</code> to <code>10000</code> and test changing the real-account check in your own copy: confirm that skipping cleanup bloats <code>db_file</code> and slows <code>summary_med</code> even further, while run-scoped <code>teardown()</code> + <code>VACUUM</code> deletes all <code>10000</code> test rows and leaves all <code>200</code> real baseline rows untouched.</li>
<li>Record your LabFlow synthetic test-account convention (<code>lt_u0001@labflow.test</code>, <code>is_load_test</code>, <code>__ENV</code> secret names, and <code>lt_run_*</code> cleanup contract) inside the <code>perf-log.md</code> notebook from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lesson 0.4</a> so you are ready for Lab Chapter 3.</li>
</ol>
<p><strong>Done when:</strong> all three demos run cleanly on your machine, you observe Strategy B&#39;s <code>429</code> count hit <code>123</code> and Strategy C&#39;s hit <code>48</code> at <code>USER_RATE_LIMIT = 5</code> (and B=<code>120</code>, C=<code>0</code> at <code>USER_RATE_LIMIT = 8</code>), you see <code>shared_buf</code> stay constant at <code>2.91 MB</code> at <code>20</code> VUs, you confirm <code>10000</code> test rows delete cleanly with <code>200</code> real rows intact, and your LabFlow auth + data hygiene rules are written into <code>perf-log.md</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">VU-local token cache</span><span class="v">A module-level variable inside each VU&#39;s isolated JS runtime storing that VU&#39;s JWT and expiry timestamp so it logs in once and refreshes only when needed.</span></div>
<div class="kv"><span class="k">Proactive token refresh</span><span class="v">Renewing an access token shortly before its <code>exp</code> timestamp during long soak tests to prevent bursts of fake HTTP <code>401</code> errors.</span></div>
<div class="kv"><span class="k">SharedArray (k6/data)</span><span class="v">A read-only array initialized once in Go memory and shared across all VUs, avoiding <code>O(VUs &times; rows)</code> RAM duplication from per-VU parsing.</span></div>
<div class="kv"><span class="k">Unique data partitioning</span><span class="v">Assigning non-overlapping dataset rows via <code>exec.vu.idInTest</code> or <code>exec.scenario.iterationInTest</code> instead of <code>Math.random()</code> to eliminate duplicate <code>409</code> conflicts.</span></div>
<div class="kv"><span class="k">Synthetic test account</span><span class="v">A dedicated non-human account (e.g., <code>lt_u001@labflow.test</code>, <code>is_load_test = TRUE</code>) isolated from real users, PII, and real outbound email/storage.</span></div>
<div class="kv"><span class="k">Run-scoped tagging (run_id)</span><span class="v">Generating one <code>lt_run_*</code> ID in <code>setup()</code> and stamping every database write so cleanup deletes all rows from that run without tracking individual IDs in VU memory.</span></div>
<div class="kv"><span class="k">Idempotent cleanup</span><span class="v">A deletion routine that produces the same clean state whether run once in <code>teardown()</code> or re-run after a crash (second call safely deletes <code>0</code> rows).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Never put <code>POST /api/auth/login</code> inside every iteration of <code>default()</code>: password hashing (<code>scrypt</code>/<code>bcrypt</code>) saturates CPU and ruined Demo 1 by <strong>11.3x</strong> (<code>147.2 ms</code> vs. <code>13.1 ms</code>).</li>
<li>Sharing one single JWT from <code>setup()</code> across all VUs is only safe for simple read-only/smoke checks — on write flows it trips per-user rate limits (<code>113/128</code> bookings rejected with <code>429</code> in Demo 1) and creates hot-row contention.</li>
<li>Use <strong>per-VU dedicated test accounts with VU-local token caching</strong>, and add <strong>proactive refresh before <code>exp</code></strong> so soak tests never fail mid-run with <code>401</code>.</li>
<li>Always load CSV/JSON datasets inside <code>new SharedArray(...)</code> in the <code>init</code> context (cutting RSS by <strong>2.2x</strong> across just 12 VUs in Demo 2), and slice unique rows with <code>exec.vu.idInTest</code> / <code>exec.scenario.iterationInTest</code> instead of <code>Math.random()</code>.</li>
<li>Use synthetic <code>.test</code> accounts flagged <code>is_load_test = TRUE</code>, pass passwords via <code>__ENV</code> secrets, and sandbox outbound email/R2 so test runs can never pollute production or message real users.</li>
<li>Tag every load-test write with a <code>setup()</code>-generated <code>run_id</code> and wipe it with an idempotent staging-only <code>teardown()</code> cleanup + <code>VACUUM ANALYZE</code> (which marks dead space reusable and refreshes planner stats in PostgreSQL; restore a snapshot or rebuild staging whenever you need an identical physical file baseline).</li>
</ul>

<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Official Docs — Data Parameterization, SharedArray &amp; Execution</span><span class="lc-sub">Official reference for k6/data SharedArray, k6/execution unique IDs, CSV parsing, cookie jars, and setup()/teardown() lifecycle.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP Authentication, Cookies &amp; Status Codes</span><span class="lc-sub">Reference for Authorization: Bearer tokens, Set-Cookie jars, 401 Unauthorized, 409 Conflict, and 429 Too Many Requests.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation — DELETE, Partial Indexes &amp; VACUUM</span><span class="lc-sub">Authoritative guide to DELETE ... USING joins, partial indexes on load_test_run_id, and marking dead tuples reusable while updating planner stats with VACUUM ANALYZE.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Postmortem — Database Outage of January 31, 2017</span><span class="lc-sub">Real-world incident showing why destructive database operations require strict environment isolation and automated guardrails.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering — 18 November 2025 Outage</span><span class="lc-sub">Postmortem illustrating why unbounded internal data files must always be size-bounded and validated before loading into memory.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.5 · k6 căn bản</span>
<h2>Luồng đăng nhập và dữ liệu test trong k6: xác thực đúng chỗ, tiết kiệm RAM bằng SharedArray và dọn sạch staging sau khi đo</h2>
<p class="lead">Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-4-metric-tag">Bài 3.4</a>, bạn đã gắn tag cho từng tuyến API của LabFlow và đo được chỉ số nghiệp vụ tự định nghĩa mà không bị nổ lực lượng nhãn. Nhưng API thật ngoài đời hiếm khi cho khách vãng lai đặt phòng hay tạo đơn hàng — mọi tuyến quan trọng đều đòi hỏi xác thực (authentication) và bộ dữ liệu người dùng đa dạng. Hôm nay bạn sẽ chọn đúng chiến lược đăng nhập dưới tải (<code>setup()</code> so với cache token theo từng VU kèm tự làm mới trước khi hết hạn), nạp tệp CSV hàng chục nghìn dòng bằng <code>SharedArray</code> mà không làm máy phát tải chết OOM, tách biệt hoàn toàn tài khoản test tổng hợp khỏi người dùng thật, và dọn sạch CSDL staging bằng <code>run_id</code> cùng <code>teardown()</code> bất biến (idempotent).</p>

<h3>1. Đăng nhập một lần trong setup() hay mỗi VU — và vì sao đăng nhập trong default() phá hỏng bài đo</h3>
<p>Hãy tưởng tượng một <strong>quán phở đông khách đặt trong hội chợ công nghệ có bàn kiểm tra căn cước (check-in) ngoài cổng</strong>. Giả sử cứ mỗi lần khách muốn gọi thêm bát phở, xin thêm trà đá hay thanh toán, họ lại phải đi ngược ra cổng, nộp căn cước cho bảo vệ soi từ đầu. Bếp nấu gần như nhàn rỗi, nhưng hàng người vẫn tắc dài ngoài cửa vì ai cũng kẹt ở bàn check-in! Gọi <code>POST /api/auth/login</code> bên trong vòng lặp <code>default()</code> của k6 ở <em>mọi</em> lượt chạy tạo ra đúng sự méo mó đó: các hàm băm mật khẩu như <code>bcrypt</code>, <code>scrypt</code> hay <code>Argon2id</code> được thiết kế <em>cố tình chậm và tốn CPU</em> để chặn kẻ xấu dò mật khẩu. Nhét đăng nhập vào mọi vòng lặp nghĩa là bạn vô tình đo sức chịu đựng của hàm băm mật khẩu thay vì đo API đặt phòng LabFlow!</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/web-security/learn?lessonSlug=sec-4-1-mat-khau">Web Security 4.1 — Lưu mật khẩu (bcrypt, argon2)</a>, <a href="/courses/web-security/learn?lessonSlug=sec-4-3-jwt">Web Security 4.3 — Những cái bẫy của JWT</a> và <a href="/courses/api-design/learn?lessonSlug=api-6-1-xac-thuc">API Design 6.1 — Xác thực</a>: các bài đó đã giải thích vì sao hàm băm mật khẩu phải cố tình chậm và JWT/session hoạt động ra sao. Ở khoá hiệu năng này, bạn đo trực tiếp cái giá CPU của <code>scrypt</code>/<code>bcrypt</code> khi đụng tải, thấy 3 sai lệch giả khi nhồi tất cả VU vào 1 token duy nhất từ <code>setup()</code>, và xử lý làm mới token hết hạn giữa soak test để không nổ lỗi <code>401</code> oan.</p></div>

<p>Giờ thử nhảy sang thái cực ngược lại: nếu 16 vị khách chỉ check-in đúng 1 lần rồi <em>dùng chung một chiếc vòng tay VIP</em> (đăng nhập 1 lần trong <code>setup()</code> và phát đúng 1 JWT cho toàn bộ VU) thì sao? Nút thắt ở bàn check-in biến mất ngay — nhưng ngay khi 16 VU cùng bắn lệnh đặt phòng dưới chung một <code>user_id</code>, ba hiện tượng méo mó lập tức lộ ra:</p>
<ul>
<li><strong>Vướng giới hạn tần suất theo từng người dùng (per-user rate limit — HTTP <code>429 Too Many Requests</code>):</strong> API thật thường giới hạn mỗi tài khoản chỉ được đặt tối đa X lần mỗi phút. Hàng chục VU giả danh cùng một người sẽ chạm trần chỉ sau vài giây.</li>
<li><strong>Tranh chấp dòng nóng (hot-row lock contention):</strong> nhiều VU cùng cập nhật số dư, hạn mức (quota) hoặc bản ghi phiên của đúng một người dùng làm phát sinh khoá hàng giả tạo trong CSDL.</li>
<li><strong>Trúng cache giả (false cache hit):</strong> mọi lệnh <code>GET /api/me/bookings</code> cùng hỏi đúng một khoá Redis lặp đi lặp lại, thổi phồng giả tỉ lệ trúng bộ đệm (nhớ lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-3-kich-ban">Bài 2.3</a>).</li>
</ul>

<p>Dùng chồng quyết định 4 mức dưới đây để chọn đúng chiến lược xác thực cho từng loại bài test:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Một token trong setup()</span><span class="lz-v">Đăng nhập <strong>1 lần duy nhất</strong> ở <code>setup()</code>, trả <code>{ token }</code> cho mọi VU. <strong>CHỈ dùng cho:</strong> smoke test nhanh hoặc tuyến chỉ đọc danh mục chung không có rate limit theo người dùng, không có cache/khoá riêng theo <code>user_id</code>.</span></div>
<div class="lz-layer"><span class="lz-k">2. Cache token theo từng VU</span><span class="lz-v">Mỗi VU giữ một tài khoản test riêng từ bể tài khoản, đăng nhập <strong>1 lần</strong> (lấy sẵn trong <code>setup()</code> với bể nhỏ hoặc đăng nhập lười ở lượt đầu tiên của VU), lưu JWT vào biến cục bộ của VU rồi tái sử dụng suốt phần đo ổn định. <strong>Lựa chọn mặc định</strong> cho load test và stress test.</span></div>
<div class="lz-layer"><span class="lz-k">3. Cache theo VU + tự làm mới (proactive refresh)</span><span class="lz-v">Mỗi VU lưu cả <code>vuToken</code> lẫn mốc hết hạn <code>vuExpiresAt</code>; hễ <code>Date.now() &gt;= vuExpiresAt - 30_000</code> (hoặc gặp <code>401</code>) thì gọi <code>/api/auth/refresh</code> hoặc đăng nhập lại. <strong>Bắt buộc</strong> cho soak test kéo dài hơn tuổi thọ token (vd JWT sống 15 phút trong soak test 2 giờ).</span></div>
<div class="lz-layer"><span class="lz-k">4. Scenario đăng nhập riêng</span><span class="lz-v">Muốn đo sức chịu đựng của chính tuyến <code>POST /api/auth/login</code> (vd cơn bão sinh viên đăng nhập lúc 08:00 sáng)? Tách nó thành một <strong>scenario tốc độ thấp riêng biệt</strong> (xem trước <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-2-nhieu-scenario">Bài 4.2</a>) với SLO riêng — đừng trộn mù vào từng lượt đặt phòng.</span></div>
</div>

<p>Nếu hệ thống của bạn dùng <strong>phiên qua cookie (cookie-based session)</strong> thay vì header <code>Authorization: Bearer &lt;jwt&gt;</code> thì sao? Trong Grafana k6, mỗi VU có một hũ cookie cô lập riêng (<code>http.cookieJar()</code>), <strong>nhưng mặc định k6 sẽ xoá sạch hũ cookie sau mỗi vòng lặp</strong> (<code>noCookiesReset</code> mặc định là <code>false</code>). Nghĩa là nếu VU đăng nhập một lần ở lượt đầu và nhận <code>Set-Cookie</code>, sang lượt sau VU sẽ mất phiên trừ khi bạn bật tường minh <code>export const options = { noCookiesReset: true };</code>. Ngoài ra, cookie nhận trong <code>setup()</code> <em>không</em> tự sao chép sang hũ cookie của từng VU: nếu bạn truyền cookie từ <code>setup()</code> qua <code>data</code> và chép vào <code>http.cookieJar()</code> mà <em>không</em> bật <code>noCookiesReset: true</code>, bạn phải đặt lại cookie đó ở mỗi vòng lặp.</p>

<p>Hãy đặt hai mẫu mã cạnh nhau để so sánh (lưu ý: hai đoạn mã k6 bên dưới không chạy ở đây vì máy soạn không cài nhị phân <code>k6</code> — không kèm khối <code>.out</code>; phép đo so sánh 3 chiến lược và mô phỏng tự làm mới token chạy thật ở Demo 1 ngay sau đó). Trước hết, <strong>Phương án 1 — đăng nhập một lần trong <code>setup()</code></strong> (chỉ dùng cho smoke test hoặc tuyến chỉ đọc không có hạn mức theo từng người dùng):</p>

<pre><code class="language-javascript"><span class="tok-comment">// k6/labflow-auth-setup.js (minh hoạ — KHÔNG chạy ở đây vì máy soạn không cài k6;</span>
<span class="tok-comment">// CHỈ dùng cho smoke test hoặc tuyến chỉ đọc không có hạn mức theo user)</span>
import http from &#39;k6/http&#39;;
import { check, sleep } from &#39;k6&#39;;

const BASE_URL = __ENV.BASE_URL || &#39;http://127.0.0.1:3000&#39;;

export function setup() {
  const res = http.post(
    BASE_URL + &#39;/api/auth/login&#39;,
    JSON.stringify({
      email: &#39;lt_shared@labflow.test&#39;,
      password: __ENV.LOADTEST_USER_PASSWORD,
    }),
    { headers: { &#39;Content-Type&#39;: &#39;application/json&#39; }, tags: { endpoint: &#39;auth_login&#39; } }
  );
  check(res, { &#39;setup login 200&#39;: (r) =&gt; r.status === 200 });
  return { token: res.json(&#39;accessToken&#39;) };
}

export default function (data) {
  const res = http.get(BASE_URL + &#39;/api/rooms&#39;, {
    headers: { Authorization: &#39;Bearer &#39; + data.token },
    tags: { endpoint: &#39;rooms_list&#39; },
  });
  check(res, { &#39;rooms 200&#39;: (r) =&gt; r.status === 200 });
  sleep(0.5);
}</code></pre>

<p>Thứ hai, <strong>Phương án 2 — cache token theo từng VU kèm tự làm mới chủ động và thử lại khi gặp <code>401</code></strong> (lựa chọn mặc định cho load test, stress test và soak test có ghi dữ liệu):</p>

<pre><code class="language-javascript"><span class="tok-comment">// k6/labflow-auth-per-vu.js (minh hoạ — KHÔNG chạy ở đây vì máy soạn không cài k6;</span>
<span class="tok-comment">// phép đo so sánh 3 chiến lược + tự refresh token ngắn hạn chạy thật ở Demo 1 bên dưới)</span>
import http from &#39;k6/http&#39;;
import { check, sleep } from &#39;k6&#39;;
import { SharedArray } from &#39;k6/data&#39;;
import exec from &#39;k6/execution&#39;;

const BASE_URL = __ENV.BASE_URL || &#39;http://127.0.0.1:3000&#39;;
const TEST_PASS = __ENV.LOADTEST_USER_PASSWORD; <span class="tok-comment">// Tuyệt đối không ghi cứng mật khẩu vào Git</span>

const users = new SharedArray(&#39;labflow_users&#39;, () =&gt;
  open(&#39;./test-users.csv&#39;).trim().split(&#39;&#92;n&#39;).slice(1).map((line) =&gt; {
    <span class="tok-comment">// Các cột CSV: email,password,student_code,preferred_room (bỏ qua cột 2 vì mật khẩu lấy từ __ENV)</span>
    const [email, , studentCode, preferredRoom] = line.split(&#39;,&#39;);
    return { email, studentCode, preferredRoom };
  })
);

<span class="tok-comment">// Biến cục bộ của VU: cô lập trong JS VM của từng VU, giữ nguyên qua các vòng lặp</span>
let cachedToken = null;
let tokenExpiresAt = 0;

function ensureToken(email) {
  const refreshBufferMs = 30_000; <span class="tok-comment">// Tự làm mới sớm 30 giây trước khi JWT hết hạn</span>
  if (cachedToken &amp;&amp; Date.now() &lt; tokenExpiresAt - refreshBufferMs) {
    return cachedToken;
  }
  const res = http.post(
    BASE_URL + &#39;/api/auth/login&#39;,
    JSON.stringify({ email, password: TEST_PASS }),
    { headers: { &#39;Content-Type&#39;: &#39;application/json&#39; }, tags: { endpoint: &#39;auth_login&#39; } }
  );
  if (check(res, { &#39;login 200&#39;: (r) =&gt; r.status === 200 })) {
    const body = res.json();
    cachedToken = body.accessToken;
    tokenExpiresAt = body.expiresAt;
  } else {
    cachedToken = null;
    tokenExpiresAt = 0;
  }
  return cachedToken;
}

export default function () {
  const user = users[(exec.vu.idInTest - 1) % users.length];
  const token = ensureToken(user.email);
  if (!token) {
    sleep(1); <span class="tok-comment">// Nghỉ ngắn khi login hỏng để VU không quay vòng dồn dập vào /api/auth/login</span>
    return;
  }

  const params = {
    headers: { Authorization: &#39;Bearer &#39; + token, &#39;Content-Type&#39;: &#39;application/json&#39; },
    tags: { endpoint: &#39;booking_create&#39;, name: &#39;POST /api/bookings&#39; },
  };
  let res = http.post(BASE_URL + &#39;/api/bookings&#39;, JSON.stringify({ room: user.preferredRoom }), params);
  if (res.status === 401) {
    <span class="tok-comment">// Token hết hạn sớm hoặc bị thu hồi: xoá cache, đăng nhập lại một lần rồi thử lại</span>
    cachedToken = null;
    tokenExpiresAt = 0;
    const freshToken = ensureToken(user.email);
    if (!freshToken) {
      sleep(1);
      return;
    }
    params.headers.Authorization = &#39;Bearer &#39; + freshToken;
    res = http.post(BASE_URL + &#39;/api/bookings&#39;, JSON.stringify({ room: user.preferredRoom }), params);
  }
  check(res, { &#39;booking 201&#39;: (r) =&gt; r.status === 201 });
  sleep(0.5);
}</code></pre>

<h4>Demo 1: Đo thật ba chiến lược đăng nhập + làm mới token ngắn hạn dưới tải <code>scrypt</code> và JWT thật</h4>
<p>Chạy <code>chay/perf-3-5-auth-data/01-auth-strategies-compare.mjs</code> gọi vào máy chủ <code>node:http</code> thật trên <code>127.0.0.1:19730</code>. Máy chủ kiểm tra mật khẩu bằng <code>crypto.scrypt</code> bất đồng bộ thật (<code>N=16384</code>) ở tuyến <code>POST /api/auth/login</code>, xác minh chữ ký JWT HMAC-SHA256 thật ở <code>GET /api/rooms</code> và <code>POST /api/bookings</code>, đồng thời áp giới hạn tần suất theo từng tài khoản <code>USER_RATE_LIMIT = 15</code> lượt đặt phòng. Cả ba chiến lược chạy trên <em>cùng một khối lượng tải mô hình đóng</em> (<code>16 VU &times; 8 vòng lặp = 128 hành trình</code>, không chèn thời gian nghỉ lệch giữa các chiến lược), sau đó Phần D mô phỏng token tuổi thọ ngắn (<code>SHORT_TTL_MS = 180</code> ms) hết hạn giữa chừng:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-3-5-auth-data/01-auth-strategies-compare.mjs (trích đoạn lõi)</span>
export const PORT = 19730;
export const NUM_VUS = 16;
export const ITERS_PER_VU = 8;
export const SCRYPT_COST_N = 16384; <span class="tok-comment">// Chi phí băm mật khẩu bất đồng bộ thật</span>
export const USER_RATE_LIMIT = 15;  <span class="tok-comment">// Tối đa 15 lượt đặt phòng/cửa sổ cho MỖI tài khoản</span>
export const SHORT_TTL_MS = 180;    <span class="tok-comment">// Tuổi thọ token ngắn cho Phần D kiểm thử tự refresh</span>

<span class="tok-comment">// Máy chủ áp giới hạn tần suất theo từng user trên POST /api/bookings</span>
const hits = (userBookingHits.get(user) || 0) + 1;
userBookingHits.set(user, hits);
if (hits &gt; USER_RATE_LIMIT) {
  stats.bookings429 += 1;
  res.writeHead(429, { &#39;Content-Type&#39;: &#39;application/json&#39;, &#39;Retry-After&#39;: &#39;1&#39; });
  res.end(JSON.stringify({ ok: false, error: &#39;per_user_rate_limit_exceeded&#39;, user }));
  return;
}</code></pre>

<p>Đo trên máy soạn (macOS arm64, Node v26.8.1), một lần chạy — máy bạn sẽ khác:</p>
<div class="out">=== Demo 1: Auth Strategies Under Load (16 VUs x 8 iters = 128 journeys) ===
Host: 127.0.0.1:19730 | scrypt N=16384 | per-user limit=15 | Node: v26.8.1

[STRATEGY A — ANTI-PATTERN: Login inside default() every iteration]
  elapsed              : 1.17s | total_http_reqs=384 (328.7 req/s)
  login_calls (scrypt) : 128 | login p(95)=136.7ms
  GET /api/rooms       : ok=128 | p(95)=4.6ms
  POST /api/bookings   : ok=128 | 429_rate_limit=0 | 401_expired=0 | p(95)=7.2ms
  iteration_total      : p(50)=142.9ms | p(95)=147.2ms

[STRATEGY B — SETUP SINGLE TOKEN: 1 login shared by all 16 VUs]
  elapsed              : 0.09s | total_http_reqs=257 (2947.0 req/s)
  login_calls (scrypt) : 1 | login p(95)=36.3ms
  GET /api/rooms       : ok=128 | p(95)=5.2ms
  POST /api/bookings   : ok=15 | 429_rate_limit=113 | 401_expired=0 | p(95)=6.4ms
  iteration_total      : p(50)=5.7ms | p(95)=11.6ms

[STRATEGY C — PER-VU TOKEN CACHE (16 dedicated test accounts, login once)]
  elapsed              : 0.24s | total_http_reqs=272 (1111.2 req/s)
  login_calls (scrypt) : 16 | login p(95)=146.3ms
  GET /api/rooms       : ok=128 | p(95)=5.3ms
  POST /api/bookings   : ok=128 | 429_rate_limit=0 | 401_expired=0 | p(95)=7.8ms
  iteration_total      : p(50)=12.0ms | p(95)=13.1ms

[PART D — Short-TTL Soak Simulation (TTL=180ms, 4 VUs x 6 iters = 24 calls)]
  D1 (NO refresh — token expires)  : rooms_ok=12/24 | 401_expired=12
  D2 (Proactive refresh before exp): rooms_ok=24/24 | 401_expired=0 | refreshes=4

=== Comparison Summary (Before vs After) ===
  Strategy A (login every iter) : logins=128 | bookings_ok=128/128 | 429=0 | iter_p95=147.2ms | rps=328.7
  Strategy B (1 shared token)   : logins=1 | bookings_ok=15/128 | 429=113 | iter_p95=11.6ms | rps=2947.0
  Strategy C (per-VU cached)    : logins=16 | bookings_ok=128/128 | 429=0 | iter_p95=13.1ms | rps=1111.2
  A -&gt; C improvement            : logins 128 -&gt; 16 (-88%) | iter_p95 147.2ms -&gt; 13.1ms (11.3x faster)</div>

<p>Đọc kỹ từng con số từ Demo 1:</p>
<ul>
<li><strong>Chiến lược A (Phản mẫu) so với Chiến lược C (Cache theo từng VU):</strong> đặt <code>POST /api/auth/login</code> trong <code>default()</code> ép máy chủ chạy tổng cộng <code>128</code> phép băm <code>scrypt</code>, với tối đa <code>16</code> yêu cầu đồng thời (16 VU). Vì <code>crypto.scrypt</code> của Node.js chạy trên thread pool của libuv — mặc định chỉ xử lý <code>4</code> phép cùng lúc — nên phần còn lại phải xếp hàng chờ, đẩy <code>login p(95)</code> lên tới <code>136,7 ms</code> (so với <code>36,3 ms</code> khi chỉ có 1 lượt đăng nhập không phải xếp hàng ở Chiến lược B), kéo <code>iteration_total p(95)</code> lên <code>147,2 ms</code> và bóp thông lượng còn <code>328,7 req/s</code> — trong khi chính <code>GET /api/rooms</code> và <code>POST /api/bookings</code> chỉ tốn có <code>4,6–7,2 ms</code>! Đổi sang cache token theo từng VU cắt giảm <strong>88%</strong> lượt băm <code>scrypt</code> (<code>128 &rarr; 16</code>, và trong bài đo 10 phút con số tiết kiệm lên tới hơn 99%), giúp hành trình ổn định nhanh gấp <strong>11,3 lần</strong> (<code>147,2 ms &rarr; 13,1 ms</code>) với thông lượng <code>1111,2 req/s</code>.</li>
<li><strong>Chiến lược B (Một token dùng chung từ <code>setup()</code>):</strong> nhìn con số thông lượng cực đẹp đánh lừa mắt — <code>2947,0 req/s</code> và <code>iter_p95 = 11,6 ms</code>! Vì sao nó lại &quot;nhanh hơn cả Chiến lược C&quot;? Vì <strong>113 trên 128 lượt đặt phòng (88%) bị đá văng ngay lập tức bằng mã HTTP <code>429 Too Many Requests</code></strong> mà chưa hề chạy vào logic đặt phòng! Chỉ có đúng <code>15/128</code> lượt đặt phòng thành công.</li>
<li><strong>Phần D (Mô phỏng token hết hạn giữa soak test):</strong> không có cơ chế tự làm mới, đúng một nửa số yêu cầu (<code>12/24</code>) chết với mã <code>401 expired</code>. Chỉ cần thêm khoảng đệm làm mới sớm 45 ms, lỗi <code>401</code> rơi về <code>0/24</code> với đúng <code>4</code> lần làm mới êm ái.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Vô tình benchmark <code>bcrypt</code>/<code>scrypt</code> HOẶC vui mừng vì RPS cao giả từ lỗi <code>429</code> khi dùng chung một token.</strong> Đừng bao giờ gọi <code>POST /api/auth/login</code> trong mọi vòng lặp <code>default()</code> trừ khi bạn chủ đích đo tuyến đăng nhập trong một scenario riêng. Ngược lại, đừng bao giờ tin con số RPS cao chót vót khi 1 token từ <code>setup()</code> dùng chung cho nhiều VU nếu bạn chưa kiểm tra <code>http_req_failed == 0</code> và xác nhận không hề chạm per-user rate limit hay khoá dòng nóng.</p></div>

<h3>2. SharedArray và nạp tệp CSV: tiết kiệm hàng trăm MB RAM trên máy phát tải</h3>
<p>Một khi mỗi VU cần một tài khoản test riêng (kèm từ khoá tìm kiếm, mã phòng hay khung giờ đặt phòng đa dạng), bạn sẽ chứa hàng chục nghìn dòng dữ liệu trong tệp CSV hoặc JSON. Hãy đặt câu hỏi khiến gần như mọi người mới dùng k6 đều vấp: <strong>điều gì xảy ra nếu bạn viết <code>const users = JSON.parse(open(&#39;./users.json&#39;))</code> ở đầu tệp k6 rồi chạy 500 VU?</strong></p>

<p>Hãy liên tưởng tới một <strong>giảng đường 500 sinh viên đọc chung cuốn giáo trình dày 1.000 trang</strong>. Vì mỗi VU trong k6 chạy trong một máy ảo JavaScript Goja riêng biệt (nhớ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-1-gioi-thieu">Bài 3.1</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-2-script-dau">Bài 3.2</a>), gọi <code>open()</code> rồi phân tích JSON/CSV ở ngoài cùng tệp giống như <em>photocopy 500 cuốn giáo trình dày cộp</em> phát mỗi sinh viên một cuốn nặng cả xe tải! Một tệp CSV chỉ 5 MB trên đĩa khi phân tích thành mảng đối tượng và chuỗi JS có thể phình thành ~25–40 MB. Nhân 30 MB &times; 500 VU là máy phát tải đòi tới <strong>~15 GB RAM</strong> trước khi kịp gửi một request nào — dẫn tới chết OOM (Out-Of-Memory) hoặc khựng vì thu gom rác, biến chính máy phát tải thành nút thắt (xem <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a>).</p>

<p><strong><code>SharedArray</code></strong> (nhập từ <code>k6/data</code> — mảng chia sẻ chỉ đọc) giải quyết bằng cách đặt <em>đúng một cuốn sách tham khảo chung</em> giữa phòng. Hàm callback bên trong nó chỉ chạy <strong>đúng một lần</strong> ở pha khởi tạo, cất mảng kết quả thành một bản sao chỉ-đọc duy nhất trong bộ nhớ Go, và mỗi VU chỉ nhận một đối tượng đại diện siêu nhẹ để tra đúng dòng mình cần:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Không dùng SharedArray</span><span class="lz-t">N VU &times; trọn mảng JS</span><span class="lz-d"><code>open()</code> + parse chạy lặp lại trong từng JS VM của mỗi VU. RAM phình tuyến tính <code>O(VU &times; số dòng)</code>; khởi động chậm và dễ chết OOM.</span></div>
<div class="lz-step"><span class="lz-k">Dùng SharedArray</span><span class="lz-t">1 bản sao chỉ-đọc trong Go</span><span class="lz-d"><code>new SharedArray(&#39;users&#39;, fn)</code> chạy <code>fn</code> 1 lần, giữ 1 bản trong bộ nhớ Go, trả phần tử theo yêu cầu. RAM giữ ở <code>O(số dòng)</code>.</span></div>
<div class="lz-step"><span class="lz-k">Phân bổ dòng</span><span class="lz-t">Duy nhất so với ngẫu nhiên</span><span class="lz-d">Dùng <code>exec.vu.idInTest - 1</code> để mỗi VU giữ 1 tài khoản, hoặc <code>exec.scenario.iterationInTest</code> cho dữ liệu dùng 1 lần (triệt tiêu lỗi trùng <code>409</code>).</span></div>
<div class="lz-step"><span class="lz-k">Luật chỉ-đọc</span><span class="lz-t">Không sửa SharedArray</span><span class="lz-d">Không được gọi <code>users.push()</code> hay ghi đè phần tử để chia sẻ trạng thái giữa các VU; biến thay đổi (như token) giữ trong biến cục bộ của VU.</span></div>
</div>

<p>Hai điểm kỹ thuật sống còn khi làm việc với <code>SharedArray</code> và CSV trong Grafana k6:</p>
<ol>
<li><strong>Phân tích CSV gọn và đúng:</strong> với tệp CSV đơn giản không chứa dấu phẩy nằm trong ngoặc kép (như <code>email,student_code,preferred_room</code>), tách dòng ngay trong callback <code>new SharedArray(...)</code> chỉ mất 5 dòng mã và không cần thư viện ngoài. Với tệp CSV phức tạp có dấu ngoặc kép hay xuống dòng trong ô, tài liệu chính thức Grafana k6 khuyên nạp thư viện <code>papaparse</code> (không có sẵn trong k6 — cần thêm dòng <code>import papaparse from &#39;https://jslib.k6.io/papaparse/5.1.1/index.js&#39;;</code>) rồi gọi <code>papaparse.parse(open(&#39;./data.csv&#39;), { header: true }).data</code> <em>bên trong</em> callback của <code>SharedArray</code> để chỉ phân tích đúng 1 lần.</li>
<li><strong>Chia dòng không bị trùng giả:</strong> nếu 120 lượt đặt phòng bốc ngẫu nhiên từ 120 tài khoản bằng <code>Math.random()</code>, nghịch lý ngày sinh khiến khoảng hơn một phần ba (~37%) lượt bốc bị trùng (gây bão <code>409 Conflict</code> hoặc lỗi trùng email giả) trong khi hơn một phần ba (~37%) tài khoản chẳng bao giờ được gọi! Thay vào đó, nhập <code>exec</code> từ <code>k6/execution</code>:
  <ul>
  <li><strong>Mỗi VU một tài khoản ổn định:</strong> <code>const user = users[(exec.vu.idInTest - 1) % users.length];</code> (nhớ <code>idInTest</code> đếm <strong>từ 1</strong> nên phải trừ 1!).</li>
  <li><strong>Mỗi vòng lặp một dòng duy nhất (vd mã giảm giá dùng 1 lần, email đăng ký mới, khung giờ đặt phòng không trùng):</strong> <code>const row = items[exec.scenario.iterationInTest];</code> (<code>iterationInTest</code> đếm <strong>từ 0</strong> và duy nhất trên toàn bộ các VU — kể cả khi chạy cloud, phân tán bằng <code>k6-operator</code> hay chia <code>--execution-segment</code>, dù chỉ số trên từng máy không liên tục; chỉ khi chạy nhiều tiến trình k6 độc lập không khai báo segment thì mỗi máy mới đếm lại từ 0 và phải tự chia CSV. Luôn đảm bảo số dòng tệp &ge; tổng số vòng lặp!).</li>
  </ul>
</li>
</ol>

<pre><code class="language-javascript"><span class="tok-comment">// k6/labflow-sharedarray-csv.js (minh hoạ — KHÔNG chạy ở đây vì máy soạn không cài k6;</span>
<span class="tok-comment">// phép đo RAM thật + phân vùng duy nhất chạy trực tiếp ở Demo 2 bên dưới)</span>
import http from &#39;k6/http&#39;;
import { check } from &#39;k6&#39;;
import { SharedArray } from &#39;k6/data&#39;;
import exec from &#39;k6/execution&#39;;

<span class="tok-comment">// Chỉ chạy 1 lần ở pha init; 1 bản chỉ-đọc chia sẻ cho mọi VU</span>
const bookingsData = new SharedArray(&#39;booking_slots&#39;, function () {
  const lines = open(&#39;./booking-slots.csv&#39;).trim().split(&#39;&#92;n&#39;);
  return lines.slice(1).map((line) =&gt; {
    const [email, roomCode, slotIso] = line.split(&#39;,&#39;);
    return { email, roomCode, slotIso };
  });
});

export const options = {
  scenarios: {
    unique_bookings: {
      executor: &#39;shared-iterations&#39;,
      vus: 12,
      iterations: 120, <span class="tok-comment">// Phải &lt;= bookingsData.length để 100% dòng là duy nhất</span>
    },
  },
};

export default function () {
  <span class="tok-comment">// Mỗi vòng lặp lấy đúng 1 dòng duy nhất (0..119) — 0 lỗi trùng 409</span>
  const row = bookingsData[exec.scenario.iterationInTest];
  const res = http.post(
    &#39;http://127.0.0.1:3000/api/bookings&#39;,
    JSON.stringify({ email: row.email, room: row.roomCode, slot: row.slotIso }),
    { headers: { &#39;Content-Type&#39;: &#39;application/json&#39; }, tags: { endpoint: &#39;booking_create&#39; } }
  );
  check(res, { &#39;created 201&#39;: (r) =&gt; r.status === 201 });
}</code></pre>

<h4>Demo 2: Đo thật mức tiết kiệm RAM trên 12 máy ảo VU cô lập và so sánh chia ngẫu nhiên với chia duy nhất</h4>
<p>Vì mỗi VU của k6 chạy trong một JS runtime cô lập, ta tái hiện đúng hành vi bộ nhớ đó bằng <code>node:worker_threads</code> (12 máy ảo V8 riêng biệt), chạy mỗi chế độ trong một tiến trình con sạch để chỉ số RSS (Resident Set Size — bộ nhớ RAM thật hệ điều hành cấp phát) không bị dính trang nhớ sót lại. <code>chay/perf-3-5-auth-data/02-sharedarray-csv-memory.mjs</code> sinh tệp CSV thật 50.000 dòng (<code>test-users.csv</code>, nặng <code>2.832,1 kB</code> trên đĩa) và so sánh việc từng VU tự mở &amp; phân tích tệp với việc phân tích đúng 1 lần vào một <code>SharedArrayBuffer</code> chỉ-đọc duy nhất — kèm Phần B là phép mô phỏng trong bộ nhớ (không gửi HTTP request) dùng bộ sinh số giả ngẫu nhiên có seed (PRNG) và <code>Set</code> đếm chỉ số trùng so với chỉ số tuần tự tự tính mô phỏng <code>exec.scenario.iterationInTest</code> trên 120 lượt bốc từ bể 120 phần tử:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-3-5-auth-data/02-sharedarray-csv-memory.mjs (trích đoạn lõi)</span>
export const NUM_VUS = 12;
export const CSV_ROWS = 50000;
export const PARTITION_ITERS = 10; <span class="tok-comment">// 12 VU x 10 lượt = 120 lượt đặt phòng</span>

<span class="tok-comment">// Mẫu SharedArray: phân tích CSV 1 lần ở luồng chính, nén vào 1 SharedArrayBuffer chỉ-đọc</span>
const sharedData = new SharedArrayBuffer(totalBytes);
const sharedOffsets = new SharedArrayBuffer((dataLines.length + 1) * 4);
<span class="tok-comment">// Trong từng Worker VU: chỉ giải mã đúng 1 dòng cần dùng, KHÔNG nhân bản 50.000 đối tượng</span>
function getSharedUser(idx) {
  const line = decoder.decode(rawBytes.subarray(offsets[idx], offsets[idx + 1]));
  const [email, password, student_code, preferred_room] = line.split(&#39;,&#39;);
  return { email, password, student_code, preferred_room };
}</code></pre>

<p>Đo trên máy soạn (macOS arm64, Node v26.8.1), một lần chạy — máy bạn sẽ khác:</p>
<div class="out">=== Demo 2: SharedArray vs Per-VU CSV Parsing + Unique Data Partitioning ===
CSV file: test-users.csv | rows=50000 | file_size=2832.1 kB | VUs=12 | Node: v26.8.1

[PART A — Clean Subprocess Memory Footprint Across 12 Isolated VU Runtimes]
  BEFORE (Naive per-VU open+parse) : total_vu_heap=215.4 MB | process_rss=431.9 MB | init_time=124ms | sample=lt_u00001@labflow.test
  AFTER  (SharedArray 1x backing)  : total_vu_heap=81.4 MB | shared_buf=2.91 MB | process_rss=198.5 MB | init_time=56ms | sample=lt_u00001@labflow.test
  Memory Reduction                 : RSS 431.9 MB -&gt; 198.5 MB (2.2x less RAM) | VU heap 215.4 MB -&gt; 81.4 MB

[PART B — In-Memory Simulation: Seeded Random Pick vs Deterministic Index (120 picks, pool of 120, Set)]
  Seeded PRNG pick (random-like)   : unique_indices=72/120 | duplicate_picks=48 (would be 409 if unique)
  Deterministic index (iter-like)  : unique_indices=120/120 | duplicate_picks=0</div>

<p>Nhìn kỹ những con số thật vừa đo từ Demo 2:</p>
<ul>
<li><strong>Phần A (Hệ số phình RAM):</strong> tệp CSV tưởng nhỏ xíu <code>2,83 MB</code> trên đĩa đã nở thành <code>215,4 - 81,4 = 134,0 MB</code> heap JS tăng thêm chỉ với <code>12</code> VU (~<code>11,2 MB</code> mỗi VU) và đẩy RSS hệ điều hành từ <code>198,5 MB</code> lên <code>431,9 MB</code> (<strong>tốn RAM gấp 2,2 lần</strong>), đồng thời tăng hơn gấp đôi thời gian khởi động (<code>56 ms &rarr; 124 ms</code>). Ta làm phép tính ước lượng nhanh (ghi rõ giả định: mỗi VU tốn thêm tuyến tính ~11,2 MB heap cho cùng tệp 50.000 dòng này): ở mức <strong>200 VU</strong>, cách nạp thô sẽ ngốn khoảng <code>200 &times; 11,2 MB &approx; 2,24 GB</code> heap phụ thêm — đủ làm máy runner CI 2 GB RAM chết OOM! Trong khi đó với <code>SharedArray</code>, bộ đệm chia sẻ đứng im ở <code>2,91 MB</code> bất kể số VU tăng tới đâu.</li>
<li><strong>Phần B (Mô phỏng trong bộ nhớ — bốc ngẫu nhiên có seed so với chỉ số tuần tự):</strong> phần này không gửi request HTTP nào mà chỉ dùng <code>Set</code> đếm chỉ số trùng giữa bộ sinh số giả ngẫu nhiên có seed (để kết quả lặp lại được) và chỉ số tuần tự tự tính <code>(vu - 1) * 10 + iter</code> mô phỏng <code>exec.scenario.iterationInTest</code>. Bốc ngẫu nhiên 120 lượt từ bể 120 chỉ số chỉ chạm được <code>72/120</code> chỉ số khác nhau — <strong>mô phỏng: <code>48</code> lượt bốc trùng, sẽ thành lỗi <code>409 Conflict</code> nếu API có ràng buộc duy nhất</strong>! Chuyển sang chỉ số tuần tự xác định chạm trọn <code>120/120</code> chỉ số với <strong><code>0</code> lượt bốc trùng</strong>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Phân tích CSV/JSON ngoài <code>SharedArray</code> (hoặc nhét mảng 50.000 dòng vào giá trị trả về của <code>setup()</code>).</strong> Phân tích ở ngoài <code>SharedArray</code> nhân bộ nhớ lên theo số VU tới khi máy phát tải chết OOM; còn trả mảng lớn từ <code>setup()</code> cũng dính bẫy y hệt vì k6 tuần tự hoá (serialize) dữ liệu <code>setup()</code> thành JSON rồi chép bản riêng cho từng VU! Và nhớ: <code>new SharedArray()</code> lẫn <code>open()</code> chỉ được gọi ở pha <code>init</code>, gọi trong <code>default()</code> sẽ báo lỗi ngay.</p></div>

<h3>3. Tài khoản test riêng, không dùng tài khoản thật — và cô lập bí mật khỏi mã nguồn</h3>
<p>Sinh viên làm đồ án (như LabFlow trong SWP391) hay kỹ sư mới chạy load test staging lần đầu rất hay nảy ý định &quot;cho nhanh&quot;: xuất 500 tài khoản người dùng thật từ production hoặc lấy luôn tài khoản cá nhân của mình dán vào kịch bản k6. <strong>Tuyệt đối không làm vậy.</strong> Dùng tài khoản thật hoặc dữ liệu cá nhân (PII — Personally Identifiable Information, thông tin định danh cá nhân) trong load test kéo theo 4 hậu quả nặng nề:</p>
<ol>
<li><strong>Làm hỏng trạng thái người dùng thật:</strong> khách thật mở app thấy 400 lượt đặt phòng ma, cạn hạn mức ngày, hoặc bị khoá tài khoản vì bài test kích hoạt luật chống dò mật khẩu.</li>
<li><strong>Tác dụng phụ ra ngoài &amp; tốn tiền thật:</strong> nếu đặt phòng có bắn email xác nhận, gửi SMS OTP, thông báo đẩy hay tải tệp lên Cloudflare R2, dùng email thật sẽ xả thư rác vào hộp thư khách (gây trả thư hàng loạt — email bounce, hỏng uy tín tên miền) và đốt hạn mức API bên thứ ba — vi phạm trực tiếp luật an toàn ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>.</li>
<li><strong>Rò rỉ PII và mật khẩu lên Git:</strong> đẩy tệp <code>test-users.csv</code> chứa email/mật khẩu thật lên GitHub là một sự cố lộ lọt dữ liệu ngay lập tức.</li>
<li><strong>Kết quả không tái lập được:</strong> tài khoản thật đổi mật khẩu, bị xoá hay đổi dữ liệu theo thời gian khiến phép đo trước–sau mất tính so sánh.</li>
</ol>

<p>Thay vào đó, hãy áp bộ <strong>quy ước tài khoản test tổng hợp (synthetic test-account contract)</strong> xuyên suốt môi trường staging và máy lab:</p>

<table>
<thead>
<tr><th>Khía cạnh</th><th>Thói quen nguy hiểm (Tài khoản thật / bản sao prod)</th><th>Cách làm sạch (Bể tài khoản test tổng hợp)</th></tr>
</thead>
<tbody>
<tr><td>Tên miền email</td><td><code>@gmail.com</code>, <code>@fpt.edu.vn</code> (địa chỉ thật gửi thư đi được)</td><td>Tên miền dành riêng theo chuẩn RFC 2606 không định tuyến ra Internet: <code>lt_u00001@labflow.test</code></td></tr>
<tr><td>Đánh dấu trong CSDL</td><td>Trộn lẫn không phân biệt được với người thật</td><td>Cột boolean tường minh <code>is_load_test = TRUE</code> (có index)</td></tr>
<tr><td>Mật khẩu &amp; khoá API</td><td>Ghi cứng trong kịch bản k6 hoặc tệp CSV đưa lên Git</td><td>Tiêm qua <code>__ENV.LOADTEST_USER_PASSWORD</code> / CI Secrets (đọc thêm <a href="/courses/authentication/learn?lessonSlug=auth-11-1-bi-mat">Authentication 11.1 — Bí mật</a>)</td></tr>
<tr><td>Email / R2 / thanh toán</td><td>Bắn vào SMTP thật, bucket R2 production, cổng thanh toán thật</td><td>Hộp cát (sandbox) staging (<code>EMAIL_SINK=local</code>, bucket riêng staging, cổng thanh toán giả lập)</td></tr>
<tr><td>Rào chắn trên API</td><td>Không có — nhận bất kỳ tài khoản nào</td><td>Khi <code>LOAD_TEST_MODE=true</code>, từ chối mọi đăng nhập không mang đuôi <code>@labflow.test</code> bằng mã HTTP <code>403</code></td></tr>
</tbody>
</table>

<div class="note-ct"><p><strong>Bài học thật từ cuongthai.com (10/10/2026):</strong> Trong một lần chạy test/dev ở máy cá nhân trên <code>cuongthai.com</code>, tiến trình vô tình nạp nhầm khoá Cloudflare R2 thật — để lại <strong>98 tệp rác</strong> trên bucket production phải đi dọn tay. Ở một lượt chạy tự động khác, hệ thống gửi email báo cáo thật ra ngoài tới các địa chỉ giả, gây hàng chục thư bị trả về (bounce). Cách sửa triệt để trên <code>cuongthai.com</code> là dựng cơ chế &quot;hộp cát&quot; lưu trữ + email bắt buộc tự bật ở mọi môi trường không phải production. Hãy mang nguyên luật đó vào mọi bài k6: địa chỉ đuôi <code>.test</code>, khoá chỉ của staging và khoá chặt mọi tác dụng phụ ra ngoài.</p></div>

<h3>4. Dọn dữ liệu sau test: run_id, teardown() có tính bất biến (idempotent) và giữ staging sạch</h3>
<p>Hãy tưởng tượng <strong>đội tổng duyệt sân khấu</strong> thử loa xong rồi bỏ nguyên 3.000 vỏ chai nước trên sàn cho ca duyệt kế tiếp. Mọi lượt đo tải sau đó trên một CSDL staging không được dọn đều chịu đúng sự sai lệch tích luỹ đó:</p>
<ul>
<li><strong>Bảng phình dần &amp; kế hoạch truy vấn trượt đi:</strong> Lượt 1 ghi 3.000 dòng đặt phòng; Lượt 2 thêm 3.000 dòng nữa; tới cuối tuần staging có 150.000 dòng rác. Phép đo &quot;Trước – Sau tối ưu&quot; không còn so trên cùng mặt bằng dữ liệu nữa (nhớ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-5-moi-truong">Bài 2.5</a>; ta sẽ mổ xẻ kế hoạch truy vấn và phình bảng sâu ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-1-neu-da-hoc-pg">Bài 8.1</a>).</li>
<li><strong>Cạn khung giờ / đụng ràng buộc duy nhất:</strong> toàn bộ phòng lab tuần sau đã bị bài test hôm qua đặt kín, khiến lượt chạy hôm nay toàn trả <code>409 Conflict</code> thay vì <code>201 Created</code>.</li>
<li><strong>Bản ghi chết (dead tuples) và phình bảng:</strong> xoá hàng chục nghìn dòng mà quên <code>VACUUM ANALYZE</code> sẽ để lại bản ghi chết và thống kê bộ lập kế hoạch bị cũ.</li>
</ul>

<div class="callout ok"><p>↪ Đọc thêm ở <a href="/courses/testing/learn?lessonSlug=tst-4-4-co-lap">Testing 4.4 — Cô lập: transaction, xoá bảng và dữ liệu mẫu</a>: unit test và integration test có thể bọc từng test trong một transaction rồi rollback. Load test bắn qua HTTP thật với hàng chục transaction đồng thời nên không thể rollback — thay vào đó, ta cô lập và dọn theo <strong><code>run_id</code></strong>.</p></div>

<p>Nhớ lại quy tắc vòng đời cực quan trọng của k6 từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-2-script-dau">Bài 3.2</a>: <strong>các VU KHÔNG THỂ đẩy ID bản ghi vừa tạo vào mảng <code>data.ids</code> trong <code>default()</code> rồi chờ <code>teardown(data)</code> xoá</strong>, vì mỗi VU chỉ nhận một bản sao cô lập của <code>data</code>! Khuôn mẫu sạch chạy tốt ở mọi quy mô — kể cả 1.000 VU hay chạy phân tán nhiều máy — là <strong>gắn nhãn theo mã lượt chạy (<code>run_id</code>) sinh đúng một lần trong <code>setup()</code></strong>:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · Nạp mồi</span><span class="lz-t">Tạo sẵn bể tài khoản test</span><span class="lz-d">Tạo sẵn <code>lt_u001..lt_u500@labflow.test</code> có <code>is_load_test = TRUE</code> trước khi bắt đầu đo.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · setup()</span><span class="lz-t">Sinh <code>runId</code> duy nhất</span><span class="lz-d">Sinh <code>lt_run_&lt;timestamp&gt;</code> (hoặc đọc <code>__ENV.RUN_ID</code>) rồi trả <code>{ runId }</code> cho mọi VU và <code>teardown()</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · default()</span><span class="lz-t">Đóng dấu mọi lệnh ghi</span><span class="lz-d">Gửi kèm header <code>X-Load-Test-Run-Id: data.runId</code>; API staging lưu vào cột <code>bookings.load_test_run_id</code> (có index).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · teardown()</span><span class="lz-t">Xoá bất biến (idempotent)</span><span class="lz-d">Gọi <code>DELETE /api/test-admin/cleanup?runId=...</code> (chỉ bật trên staging!), chỉ xoá dòng khớp <code>run_id</code> VÀ <code>is_load_test = TRUE</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5 · Xác minh</span><span class="lz-t">VACUUM + kiểm còn 0 dòng rác</span><span class="lz-d">Xác nhận còn <code>0</code> dòng test rò rỉ và chạy <code>VACUUM ANALYZE</code> để đánh dấu chỗ trống bản ghi chết dùng lại và cập nhật thống kê planner (lưu ý: trên PostgreSQL lệnh này thường không thu nhỏ tệp bảng/index — muốn nền vật lý giống hệt thì khôi phục bản chụp snapshot hoặc dựng lại CSDL).</span></div>
</div>

<p>Dưới đây là cách kịch bản Grafana k6 và câu lệnh SQL dọn dẹp trên PostgreSQL phối hợp với nhau (đoạn k6 chỉ minh hoạ cú pháp vì máy soạn không cài <code>k6</code> — không kèm <code>.out</code>; phần đo rào chắn, phình dữ liệu và dọn bất biến chạy thật ở Demo 3 ngay dưới):</p>

<pre><code class="language-javascript"><span class="tok-comment">// k6/labflow-run-cleanup.js (minh hoạ — KHÔNG chạy ở đây; chạy thật với CSDL ở Demo 3 bên dưới)</span>
import http from &#39;k6/http&#39;;
import { check } from &#39;k6&#39;;

const BASE_URL = __ENV.BASE_URL || &#39;http://127.0.0.1:3000&#39;;
const ADMIN_TOKEN = __ENV.STAGING_CLEANUP_TOKEN;

export function setup() {
  const runId = __ENV.RUN_ID || (&#39;lt_run_&#39; + Date.now());
  <span class="tok-comment">// Tuỳ chọn: quét dọn trước nếu chạy lại cùng một RUN_ID của CI</span>
  http.del(BASE_URL + &#39;/api/test-admin/cleanup?runId=&#39; + runId, null, {
    headers: { &#39;X-Test-Admin-Token&#39;: ADMIN_TOKEN },
  });
  return { runId };
}

export default function (data) {
  const res = http.post(
    BASE_URL + &#39;/api/bookings&#39;,
    JSON.stringify({ room: &#39;LAB-A101&#39;, loadTestRunId: data.runId }),
    { headers: { &#39;Content-Type&#39;: &#39;application/json&#39;, &#39;X-Load-Test-Run-Id&#39;: data.runId } }
  );
  check(res, { &#39;booking 201&#39;: (r) =&gt; r.status === 201 });
}

export function teardown(data) {
  const res = http.del(BASE_URL + &#39;/api/test-admin/cleanup?runId=&#39; + data.runId, null, {
    headers: { &#39;X-Test-Admin-Token&#39;: ADMIN_TOKEN },
  });
  check(res, { &#39;cleanup 200&#39;: (r) =&gt; r.status === 200 });
}</code></pre>

<p>Ở backend PostgreSQL staging (Express/Prisma hoặc Spring Boot), luôn khoá câu lệnh dọn bằng <strong>ba lớp chốt</strong> — không gắn route khi <code>NODE_ENV === &#39;production&#39;</code>, kiểm tra regex chặt trên <code>runId</code>, và nối bảng kiểm tra <code>u.is_load_test = TRUE</code>:</p>

<pre><code class="language-sql"><span class="tok-comment">-- Câu lệnh dọn dữ liệu trên PostgreSQL staging (hai lớp khoá an toàn)</span>
<span class="tok-keyword">DELETE FROM</span> bookings b
<span class="tok-keyword">USING</span> users u
<span class="tok-keyword">WHERE</span> b.user_id = u.id
  <span class="tok-keyword">AND</span> u.is_load_test = <span class="tok-keyword">TRUE</span>
  <span class="tok-keyword">AND</span> b.load_test_run_id = $1;

<span class="tok-comment">-- Sau khi xoá hàng loạt, đánh dấu chỗ trống bản ghi chết để dùng lại (thường KHÔNG thu nhỏ tệp trên đĩa) và cập nhật thống kê planner</span>
<span class="tok-keyword">VACUUM ANALYZE</span> bookings;</code></pre>

<h4>Demo 3: Chứng minh rào chắn tài khoản test, phình CSDL khi quên dọn và khôi phục bất biến trong <code>teardown()</code></h4>
<p>Chạy <code>chay/perf-3-5-auth-data/03-test-accounts-cleanup-db.mjs</code> trên <code>127.0.0.1:19736</code> kết nối với một tệp CSDL quan hệ thật ghi trên đĩa qua <code>node:sqlite</code> tích hợp sẵn trong Node (dùng <code>node:sqlite</code> ở đây để bạn chạy ngay không cần dựng dịch vụ ngoài; nếu muốn thử biến thể PostgreSQL thật trên máy mình, bạn chỉ cần dùng <code>cong-cu/pg-tam.mjs</code> đã dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a> cùng câu SQL phía trên). Demo kiểm chứng 3 điều: (A) chặn tài khoản thật (<code>cuong@fpt.edu.vn</code>) và cho phép tài khoản test tổng hợp (<code>lt_u001@labflow.test</code>), (B) ghi <code>3.000</code> dòng đặt phòng load test chồng lên <code>200</code> dòng nền thật để đo mức phình tệp và độ chậm truy vấn tổng hợp khi quên dọn, và (C) gọi <code>teardown()</code> hai lần liên tiếp (chứng minh tính bất biến — idempotent) kèm <code>VACUUM</code> và kiểm từ chối <code>runId</code> sai định dạng:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-3-5-auth-data/03-test-accounts-cleanup-db.mjs (trích đoạn lõi)</span>
export const API_PORT = 19736;
export const BASELINE_REAL_ROWS = 200;
export const LOAD_TEST_ROWS = 3000;
export const LOAD_TEST_EMAIL_SUFFIX = &#39;@labflow.test&#39;;

<span class="tok-comment">// Dọn dữ liệu hai lớp chốt: đúng định dạng lt_run_* VÀ thuộc user is_load_test = 1</span>
const cleanupStmt = db.prepare(&#96;
  DELETE FROM bookings
  WHERE load_test_run_id = ?
    AND user_id IN (SELECT id FROM users WHERE is_load_test = 1)
&#96;);</code></pre>

<p>Đo trên máy soạn (macOS arm64, Node v26.8.1), một lần chạy — máy bạn sẽ khác:</p>
<div class="out">=== Demo 3: Test-Account Safety Guard &amp; Post-Test Database Cleanup ===
API: 127.0.0.1:19736 | DB: node:sqlite (disk file) | Node: v26.8.1

[PART A — Dedicated Test Account Guard]
  Real user (cuong@fpt.edu.vn)      : HTTP 403 (blocked_real_account_in_load_test)
  Test user (lt_u001@labflow.test)  : HTTP 200 (synthetic_test_user)

[PART B — Database Pollution vs Run-Scoped teardown() Cleanup]
  1. Baseline (clean staging)       : real_rows=200 | test_rows=0 | db_file=104.0 kB | summary_med=0.03ms
  2. AFTER Run 1 (NO cleanup!)      : real_rows=200 | test_rows=3000 | db_file=1364.0 kB | summary_med=0.47ms
  3. AFTER teardown() + VACUUM      : real_rows=200 | test_rows=0 | db_file=104.0 kB | summary_med=0.03ms

[PART C — Cleanup Verification &amp; Safety Checks]
  teardown() call #1 (lt_run_001)   : HTTP 200 | deletedRows=3000
  teardown() call #2 (idempotent)   : HTTP 200 | deletedRows=0 (safe to re-run!)
  invalid runId (&quot;all_rows&quot;)        : HTTP 400 (invalid_run_id_format)
  real user rows preserved          : 200 -&gt; 200 (100% intact)
  leaked load-test rows remaining   : 3000 -&gt; 0
  summary query recovery            : 0.47ms -&gt; 0.03ms (14.8x faster after cleanup)</div>

<p>Đọc kỹ Phần B và Phần C: bỏ quên chỉ <code>3.000</code> dòng test đã làm tệp CSDL phình hơn <strong>13 lần</strong> (<code>104,0 kB &rarr; 1364,0 kB</code>) và kéo truy vấn gom nhóm chậm đi <strong>14,8 lần</strong> (<code>0,03 ms &rarr; 0,47 ms</code>) — đồng nghĩa đồng đội chạy bài đo kế tiếp trên cùng máy staging sẽ nhận một nền dữ liệu méo hoàn toàn! Sau khi gọi <code>teardown()</code> theo <code>run_id</code> cộng <code>VACUUM</code>, toàn bộ <code>3.000</code> dòng rác biến mất, <code>200</code> dòng thật vẫn <strong>nguyên vẹn 100%</strong>, gọi <code>teardown()</code> lần hai trả <code>deletedRows=0</code> an toàn (bất biến), và tốc độ truy vấn trở về <code>0,03 ms</code>. <strong>Điểm khác biệt quan trọng giữa PostgreSQL và SQLite:</strong> tệp CSDL ở đây thu nhỏ về đúng <code>104,0 kB</code> là do <code>VACUUM</code> của <em>SQLite</em> ghi lại toàn bộ tệp từ đầu. Còn với <strong>PostgreSQL</strong>, <code>VACUUM ANALYZE</code> thường <em>không</em> thu nhỏ tệp bảng hay index trên đĩa — nó chỉ đánh dấu chỗ trống bản ghi chết để tái sử dụng cho các lệnh ghi sau và cập nhật thống kê planner. Nếu muốn nền vật lý giống hệt nhau giữa các lượt đo trên PostgreSQL staging, hãy khôi phục bản chụp (snapshot) hoặc dựng lại CSDL (<code>VACUUM FULL</code> có thu nhỏ tệp nhưng khoá bảng độc quyền, chặn mọi truy cập trong lúc chạy).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gom ID vào mảng <code>data</code> trong <code>default()</code> để chờ <code>teardown()</code> xoá HOẶC để sót route dọn dữ liệu lên production.</strong> Thứ nhất, gọi <code>data.ids.push(id)</code> trong <code>default()</code> KHÔNG BAO GIỜ truyền được tới <code>teardown(data)</code> trong k6 — hãy luôn sinh một <code>runId</code> duy nhất trong <code>setup()</code> và đóng dấu ở phía server. Thứ hai, tuyến <code>DELETE /api/test-admin/cleanup</code> tuyệt đối không được đăng ký khi <code>NODE_ENV === &#39;production&#39;</code>, và câu SQL của nó luôn phải chốt kép cả tiền tố <code>lt_run_*</code> lẫn <code>is_load_test = TRUE</code>.</p></div>

<h3>5. Tình huống &quot;Nếu… thì sao?&quot;, sự cố thật và góc kẻ xấu</h3>
<p>Trước khi ghép xác thực và dữ liệu test vào bộ kiểm thử LabFlow, hãy tự trả lời ba tình huống <strong>&quot;Nếu… thì sao?&quot;</strong> thực tế:</p>
<ol>
<li><strong>Nếu bài soak test chạy 2 tiếng nhưng JWT chỉ sống 15 phút thì sao?</strong> Nếu bạn chỉ đăng nhập 1 lần trong <code>setup()</code> hoặc lượt 0 mà không có cơ chế làm mới, từ phút 15:01 mọi request sẽ vỡ thành bão <code>401</code> (y hệt Demo 1 Phần D1). Hãy lưu <code>tokenExpiresAt</code> cục bộ theo từng VU và tự làm mới trước hạn 30–60 giây, kèm một nhánh thử lại khi gặp <code>401</code>.</li>
<li><strong>Nếu ai đó bấm <code>Ctrl+C</code> hai lần hoặc máy runner CI bị giết giữa chừng khiến <code>teardown()</code> không kịp chạy thì sao?</strong> Vì mọi bản ghi đều mang dấu <code>load_test_run_id = &#39;lt_run_...&#39;</code>, việc dọn bù cực kỳ an toàn: gắn lệnh gọi dọn bất biến vào bước <code>if: always()</code> của CI (dùng đúng <code>RUN_ID</code>) cộng thêm một cron hằng đêm trên staging quét sạch các dòng có <code>load_test_run_id IS NOT NULL</code> cũ hơn 24 giờ.</li>
<li><strong>Nếu tệp CSV của bạn chỉ có 100 tài khoản test nhưng bạn cần chạy 500 VU thì sao?</strong> Với luồng chỉ đọc không có giới hạn tần suất theo người dùng, dùng phép chia lấy dư <code>users[(exec.vu.idInTest - 1) % users.length]</code> vẫn chấp nhận được (5 VU dùng chung 1 tài khoản). Nhưng với luồng ghi có hạn mức riêng hoặc ràng buộc duy nhất, dùng chung như vậy sẽ tái hiện đúng lỗi <code>429</code>/<code>409</code> của Chiến lược B — hãy chạy script tạo sẵn ít nhất 1 tài khoản test riêng cho mỗi VU (hoặc cho mỗi lệnh ghi duy nhất)!</li>
</ol>

<p><strong>Bài học từ sự cố thật đã kiểm nguồn:</strong></p>
<ul>
<li><strong>cuongthai.com (10/10/2026):</strong> Chạy test/dev cục bộ vô tình dùng khoá Cloudflare R2 thật (để lại 98 tệp rác trên bucket production) và một lượt chạy tự động bắn email thật tới địa chỉ giả gây hàng chục thư trả về. Tuyệt đối không để công cụ test thừa hưởng khoá production hay cổng gửi thư thật.</li>
<li><strong>GitLab.com (31/01/2017):</strong> Trong lúc xử lý sự cố tải spam CSDL, kỹ sư xoá nhầm thư mục dữ liệu trên máy <em>chính</em> vì tưởng là máy phụ, cộng thêm các cơ chế sao lưu hỏng im lặng khiến mất khoảng 6 giờ dữ liệu. Bài học cho khâu dọn dữ liệu sau load test: <strong>tuyệt đối không gõ tay lệnh xoá dữ liệu</strong> thiếu cô lập môi trường, thiếu tài khoản chỉ-staging và thiếu chốt <code>is_load_test = TRUE</code>.</li>
<li><strong>Cloudflare (18/11/2025):</strong> Một tệp đặc trưng Bot Management tự sinh nội bộ phình gần gấp đôi, vượt giới hạn cấp phát trước 200 feature trong proxy lõi FL2 gây lỗi <code>5xx</code> diện rộng. Hãy đối xử với chính tệp dữ liệu test của bạn (<code>test-users.csv</code>) bằng cùng kỷ luật bộ nhớ: kiểm soát kích thước tệp, chia sẻ 1 bản chỉ-đọc qua <code>SharedArray</code>, và kiểm khoảng trống RAM máy phát tải trước khi tăng số VU.</li>
</ul>

<p><strong>Góc kẻ xấu / hacker (và cách phòng thủ):</strong></p>
<ul>
<li><strong>Đánh cạn CPU qua tuyến đăng nhập &amp; nhồi mật khẩu (Credential stuffing):</strong> kẻ tấn công cố tình mô phỏng Chiến lược A trong Demo 1 — bắn hàng nghìn lệnh <code>POST /api/auth/login</code> để đốt sạch CPU máy chủ trong <code>bcrypt</code>/<code>scrypt</code>, làm người dùng thật treo hết thời gian chờ. <em>Cách phòng:</em> siết giới hạn tần suất theo IP và theo tài khoản trên tuyến đăng nhập (xem <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3 — Giới hạn tần suất</a>), đo chỉnh độ khó hàm băm hợp lý, và đặt lớp chống bot ở biên (sẽ học kỹ ở <a href="/courses/ddos-protection">DDoS Protection</a>).</li>
<li><strong>Lộ tài khoản test &amp; hở tuyến dọn dữ liệu:</strong> nếu tài khoản test đặt mật khẩu yếu (<code>lt_u001@labflow.test</code>) hoặc tuyến <code>DELETE /api/test-admin/cleanup</code> lọt lên production, kẻ xấu có ngay vé đăng nhập hợp lệ hoặc nút xoá dữ liệu từ xa. <em>Cách phòng:</em> không bao giờ tạo tài khoản load test trên production, cất mật khẩu test hoàn toàn trong CI Secrets qua <code>__ENV</code>, chặn cứng route dọn dữ liệu khi <code>NODE_ENV === &#39;production&#39;</code>, và luôn tuân thủ giới hạn pháp lý/an toàn ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>.</li>
</ul>

<h3>6. Ở công ty làm thế nào</h3>
<p>Ở các đội ngũ phát triển chuyên nghiệp (dự án backend FPT Software, đội thương mại điện tử hay ngân hàng trước ngày cao điểm), xác thực và dữ liệu test không bao giờ là tệp CSV ghép vội 5 phút trước giờ đo. Họ chạy theo dây chuyền 4 bước lặp lại được:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Script tạo bể dữ liệu test có quản lý phiên bản</div><div class="lz-nsub">Một script riêng (vd <code>scripts/seed-loadtest.ts</code>) sinh sẵn <code>N</code> tài khoản tổng hợp (<code>is_load_test = true</code>, <code>@labflow.test</code>) trên staging và xuất tệp <code>test-users.csv</code> nằm trong <code>.gitignore</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Thư viện xác thực dùng chung</div><div class="lz-nsub">Đội gom gọn phần nạp <code>SharedArray</code>, cache token theo VU và tự làm mới trước hạn vào <code>k6/lib/auth.js</code> để mọi scenario tái sử dụng mà không lặp lại code đăng nhập.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tiêm bí mật qua CI &amp; __ENV</div><div class="lz-nsub">Mật khẩu test, OAuth client secret và mã dọn staging được truyền từ GitHub Actions Secrets (<code>-e LOADTEST_USER_PASSWORD=...</code>), tuyệt đối không nằm trong lịch sử Git hay in ra log.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Dọn dữ liệu hai lớp bảo hiểm</div><div class="lz-nsub"><code>teardown()</code> xoá ngay các dòng mang <code>run_id</code>; cộng thêm bước <code>if: always()</code> trong CI và lịch khôi phục bản chụp staging hằng đêm để máy đo không bao giờ bị trôi nền dữ liệu.</div></div></div>
</div>

<p>Bạn đã nắm trọn bộ mảnh ghép cốt lõi của Chương 3 — kịch bản, vòng đời, threshold, chỉ số, tag, group, luồng đăng nhập, <code>SharedArray</code> và dọn dữ liệu! Hãy ghép tất cả lại thành bài hoàn chỉnh ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-6-lab">Bài 3.6 — Lab Chương 3</a>, rồi sang <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-2-nhieu-scenario">Bài 4.2</a> để chạy song song một scenario đăng nhập tốc độ thấp cùng lưu lượng đọc và đặt phòng thật.</p>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>Intern / Fresher — &quot;Trong k6, nên gọi <code>POST /api/auth/login</code> ở <code>setup()</code> hay trong <code>default()</code>? Điều gì hỏng nếu đăng nhập ở mọi vòng lặp?&quot;</strong>
  <ul>
  <li><em>Câu trả lời mẫu:</em> Không bao giờ đăng nhập ở mọi vòng lặp trong <code>default()</code> trừ khi bạn chủ đích đo riêng tuyến đăng nhập. Hàm băm mật khẩu (<code>bcrypt</code>/<code>scrypt</code>/<code>Argon2id</code>) cố tình nặng CPU nên gọi liên tục sẽ làm bão hoà CPU và kéo chậm giả toàn bộ hành trình (trong Demo 1, p95 hành trình chậm đi 11,3 lần). Với smoke test hoặc tuyến chỉ đọc đơn giản, đăng nhập 1 lần trong <code>setup()</code> là ổn; với load test có ghi dữ liệu thật, hãy cấp cho mỗi VU một tài khoản test riêng, đăng nhập 1 lần rồi cache token trong biến cục bộ của VU.</li>
  <li><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Sao không đăng nhập 1 lần trong <code>setup()</code> rồi lấy 1 token đó cho 200 VU đặt phòng luôn cho gọn?&quot; &rarr; Vì cả 200 VU đều mang chung 1 <code>user_id</code>, lập tức đụng per-user rate limit (<code>429</code>), tạo tranh chấp khoá trên cùng một dòng người dùng trong CSDL, và tạo tỉ lệ trúng cache giả.</li>
  <li><em>Lỗi hay gặp:</em> Trả lời cứng nhắc &quot;cứ luôn đăng nhập 1 lần ở <code>setup()</code> cho mọi bài test&quot; mà quên mất rate limit theo người dùng, dòng nóng và chuyện token hết hạn trong soak test.</li>
  </ul>
</li>
<li><strong>Junior (1–2 năm) — &quot;Kịch bản k6 đọc tệp <code>users.csv</code> nặng 15 MB bằng <code>open()</code> rồi phân tích ở đầu tệp; chạy 200 VU thì máy phát tải chết OOM. Vì sao và sửa thế nào?&quot;</strong>
  <ul>
  <li><em>Câu trả lời mẫu:</em> Trong k6, mỗi VU chạy trên một JS runtime cô lập và tự thực thi lại đoạn mã pha <code>init</code>, nên phân tích tệp 15 MB ở ngoài cùng sẽ nhân bản thành 200 mảng đối tượng JS riêng biệt trong RAM (dễ chạm vài gigabyte). Cách sửa là bọc <code>open()</code> + hàm phân tích CSV vào bên trong <code>new SharedArray(&#39;users&#39;, () =&gt; ...)</code> của <code>k6/data</code> ở pha <code>init</code>: k6 chỉ chạy hàm nạp đúng 1 lần, cất 1 bản chỉ-đọc trong bộ nhớ Go và chia sẻ cho cả 200 VU.</li>
  <li><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Nếu mình đọc CSV trong <code>setup()</code> rồi <code>return users</code> thì có tiết kiệm RAM như <code>SharedArray</code> không?&quot; &rarr; Không! k6 chuyển đổi (serialize) giá trị trả về của <code>setup()</code> sang JSON rồi nhân bản thành bản riêng cho từng VU, nên vẫn bị nổ RAM theo <code>O(VU &times; số dòng)</code>.</li>
  <li><em>Lỗi hay gặp:</em> Cố gọi <code>users.pop()</code> trên <code>SharedArray</code> để lấy dòng không trùng — <code>SharedArray</code> là chỉ-đọc; phải dùng <code>exec.vu.idInTest</code> hoặc <code>exec.scenario.iterationInTest</code> từ <code>k6/execution</code> để định chỉ số duy nhất.</li>
  </ul>
</li>
<li><strong>Mid-level (2–3 năm) — &quot;Bạn có 10.000 mã giảm giá dùng một lần trong CSV và 50 VU đổi mã. Đồng đội dùng <code>Math.random()</code> khiến 35% request dính lỗi <code>409 Already Redeemed</code>. Sửa sao trong k6?&quot;</strong>
  <ul>
  <li><em>Câu trả lời mẫu:</em> Bốc ngẫu nhiên có hoàn lại chắc chắn sinh trùng lặp (nghịch lý ngày sinh), tạo ra bão lỗi <code>409</code> giả che mất lỗi API thật. Nạp CSV vào <code>SharedArray</code> rồi lấy chỉ số xác định bằng <code>exec.scenario.iterationInTest</code> từ <code>k6/execution</code> (cấp chỉ số từ 0 duy nhất qua mọi VU — kể cả khi chạy cloud, phân tán bằng <code>k6-operator</code> hay chia <code>--execution-segment</code>), đảm bảo tổng số vòng lặp không vượt quá số dòng CSV.</li>
  <li><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Nếu chạy phân tán trên 4 máy k6 ở Kubernetes thì sao?&quot; &rarr; Nếu điều phối bằng <code>--execution-segment</code> hoặc <code>k6-operator</code>, chỉ số <code>exec.scenario.iterationInTest</code> vẫn duy nhất toàn cục và không trùng giữa 4 máy (chỉ có điều chỉ số trên mỗi máy không liên tục, nên máy nào cũng cần đủ tệp CSV để tra). Chỉ khi bạn tự chạy 4 tiến trình k6 độc lập mà không khai báo segment, mỗi máy mới đếm lại từ 0 — lúc đó mới phải chia sẵn CSV thành 4 mảnh không giao nhau (hoặc cộng độ lệch phân vùng theo từng nút).</li>
  <li><em>Lỗi hay gặp:</em> Nhầm sang dùng <code>exec.vu.iterationInInstance</code> (bộ đếm riêng của từng VU bắt đầu từ 0, nên cả 50 VU lập tức đụng nhau ngay ở dòng 0!).</li>
  </ul>
</li>
<li><strong>Senior / SRE (3+ năm) — &quot;Thiết kế luồng xác thực và kiến trúc dọn dữ liệu cho một bài soak test ghi nặng kéo dài 2 tiếng trên staging, biết JWT hết hạn sau 15 phút và dữ liệu khách thật tuyệt đối không được đụng tới.&quot;</strong>
  <ul>
  <li><em>Câu trả lời mẫu:</em> (1) Tạo sẵn bể tài khoản test tổng hợp (<code>lt_u*@domain.test</code>, <code>is_load_test = TRUE</code>, mật khẩu tiêm qua CI Secrets <code>__ENV</code>), khoá email và lưu trữ vào hộp cát cục bộ. (2) Nạp tài khoản qua <code>SharedArray</code>, gán 1 tài khoản/VU qua <code>exec.vu.idInTest - 1</code>, cache <code>{ accessToken, expiresAt }</code> trong biến cục bộ của VU và tự làm mới sớm 60 giây trước <code>exp</code> bằng <code>/api/auth/refresh</code> (kèm nhánh thử lại khi gặp <code>401</code>). (3) Sinh một <code>runId = lt_run_&lt;id&gt;</code> ở <code>setup()</code>, đóng dấu mọi lệnh ghi vào cột <code>load_test_run_id</code> có index trên server, và gọi endpoint dọn bất biến chỉ bật trên staging (tắt cứng ở production, SQL kiểm kép <code>is_load_test = TRUE</code>) ở cả <code>teardown()</code> lẫn bước <code>if: always()</code> của CI, kết thúc bằng <code>VACUUM ANALYZE</code>.</li>
  <li><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Sao không đẩy ID đơn vừa tạo vào mảng trả về từ <code>setup()</code> rồi xoá ở <code>teardown()</code>?&quot; &rarr; Các VU trong k6 không dùng chung bộ nhớ JS thay đổi được với nhau hay với <code>teardown()</code>, hơn nữa nếu tiến trình chết đột ngột thì danh sách ID trong RAM cũng mất sạch.</li>
  <li><em>Lỗi hay gặp:</em> Chỉ trông chờ vào <code>teardown()</code> mà không có cơ chế quét dọn bất biến theo <code>run_id</code> — chỉ một lần runner CI bị ngắt giữa chừng là hàng trăm nghìn dòng rác nằm vĩnh viễn làm hỏng staging.</li>
  </ul>
</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy Demo 1 (<code>node chay/perf-3-5-auth-data/01-auth-strategies-compare.mjs</code>). Sau đó sửa <code>USER_RATE_LIMIT</code> từ <code>15</code> xuống <code>5</code> và <code>SHORT_TTL_MS</code> từ <code>180</code> xuống <code>100</code> rồi chạy lại: xác nhận số lỗi <code>429_rate_limit</code> của Chiến lược B vọt từ <code>113</code> lên <code>123</code> (<code>128 - 5</code>), đồng thời Chiến lược C (và Chiến lược A) tăng từ <code>0</code> lên <code>48</code> (<code>16 &times; (8 - 5) = 48</code>, vì hạn mức <code>5</code> lúc này thấp hơn <code>8</code> lượt đặt phòng mỗi VU). Thử đổi tiếp <code>USER_RATE_LIMIT = 8</code> (bằng <code>ITERS_PER_VU</code>) để thấy B còn <code>120</code> lỗi còn C về lại <code>0</code>. Ở Phần D2, xác nhận cơ chế tự làm mới tăng số lượt <code>refreshes</code> nhưng vẫn giữ <code>401_expired=0</code>.</li>
<li>Chạy Demo 2 (<code>node chay/perf-3-5-auth-data/02-sharedarray-csv-memory.mjs</code>). Tăng <code>NUM_VUS</code> từ <code>12</code> lên <code>20</code> (giữ nguyên <code>CSV_ROWS = 50000</code>) rồi chạy lại: xác nhận <code>total_vu_heap</code> và <code>process_rss</code> của cách nạp thô tăng vọt mạnh trong khi <code>shared_buf</code> vẫn đứng im tuyệt đối ở <code>2,91 MB</code>.</li>
<li>Chạy Demo 3 (<code>node chay/perf-3-5-auth-data/03-test-accounts-cleanup-db.mjs</code>). Tăng <code>LOAD_TEST_ROWS</code> từ <code>3000</code> lên <code>10000</code> rồi chạy lại: xác nhận bỏ quên dọn làm <code>db_file</code> phình lớn hơn nữa và kéo <code>summary_med</code> chậm rõ rệt, còn sau <code>teardown()</code> + <code>VACUUM</code> thì sạch toàn bộ <code>10000</code> dòng test trong khi <code>200</code> dòng nền thật vẫn nguyên vẹn.</li>
<li>Ghi quy ước tài khoản test và dọn dữ liệu cho LabFlow (<code>lt_u0001@labflow.test</code>, cột <code>is_load_test</code>, tên biến mật khẩu <code>__ENV</code>, và hợp đồng dọn theo <code>lt_run_*</code>) vào sổ <code>perf-log.md</code> tạo ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Bài 0.4</a> để dùng ngay cho bài Lab Chương 3.</li>
</ol>
<p><strong>Đạt khi:</strong> cả ba tệp demo chạy trơn trên máy bạn không lỗi, bạn thấy tận mắt lỗi <code>429</code> của Chiến lược B tăng lên <code>123</code> và Chiến lược C lên <code>48</code> khi hạ <code>USER_RATE_LIMIT</code> xuống <code>5</code> (và B=<code>120</code>, C=<code>0</code> khi đặt <code>8</code>), thấy <code>shared_buf</code> giữ nguyên <code>2,91 MB</code> ở mức <code>20</code> VU, xác nhận xoá sạch <code>10000</code> dòng test mà <code>200</code> dòng thật vẫn còn nguyên, và hoàn thành quy ước auth + dữ liệu LabFlow trong <code>perf-log.md</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">VU-local token cache (bộ đệm token cục bộ của VU)</span><span class="v">Biến ở cấp module trong JS VM riêng của mỗi VU lưu JWT và mốc hết hạn, giúp VU chỉ đăng nhập một lần rồi tái sử dụng qua mọi vòng lặp.</span></div>
<div class="kv"><span class="k">Proactive token refresh (tự làm mới token chủ động)</span><span class="v">Đổi token mới sớm trước mốc <code>exp</code> trong các bài soak test dài để tránh bão lỗi HTTP <code>401</code> giả giữa chừng.</span></div>
<div class="kv"><span class="k">SharedArray (mảng chia sẻ chỉ-đọc)</span><span class="v">Cấu trúc trong <code>k6/data</code> khởi tạo một bản sao chỉ-đọc duy nhất trong bộ nhớ Go cho mọi VU, triệt tiêu tình trạng nhân bản RAM <code>O(VU &times; số dòng)</code>.</span></div>
<div class="kv"><span class="k">Unique data partitioning (phân vùng dữ liệu duy nhất)</span><span class="v">Gán dòng dữ liệu không chồng lấn bằng <code>exec.vu.idInTest</code> hoặc <code>exec.scenario.iterationInTest</code> thay cho <code>Math.random()</code> để loại bỏ lỗi trùng <code>409</code>.</span></div>
<div class="kv"><span class="k">Synthetic test account (tài khoản test tổng hợp)</span><span class="v">Tài khoản giả lập dành riêng cho test (vd <code>lt_u001@labflow.test</code>, <code>is_load_test = TRUE</code>), tách biệt hoàn toàn khỏi người dùng thật, PII và email/R2 thật.</span></div>
<div class="kv"><span class="k">Run-scoped tagging (gắn nhãn theo mã lượt chạy — run_id)</span><span class="v">Sinh một mã <code>lt_run_*</code> trong <code>setup()</code> và đóng dấu mọi lệnh ghi ở server để dọn sạch toàn bộ lượt chạy mà không cần gom ID trong bộ nhớ VU.</span></div>
<div class="kv"><span class="k">Idempotent cleanup (dọn dẹp bất biến)</span><span class="v">Thao tác xoá cho cùng một trạng thái sạch dù chạy 1 lần trong <code>teardown()</code> hay chạy bù nhiều lần sau sự cố (lần sau xoá <code>0</code> dòng an toàn).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Tuyệt đối không đặt <code>POST /api/auth/login</code> trong mọi vòng lặp <code>default()</code>: hàm băm mật khẩu (<code>scrypt</code>/<code>bcrypt</code>) làm bão hoà CPU và kéo chậm Demo 1 tới <strong>11,3 lần</strong> (<code>147,2 ms</code> so với <code>13,1 ms</code>).</li>
<li>Đăng nhập 1 lần trong <code>setup()</code> rồi phát chung 1 JWT cho mọi VU chỉ phù hợp với smoke test hoặc luồng chỉ đọc đơn giản — trên luồng ghi nó kích hoạt per-user rate limit (<code>113/128</code> lệnh đặt phòng bị từ chối <code>429</code> trong Demo 1) và khoá dòng nóng.</li>
<li>Lựa chọn chuẩn cho load test thật là <strong>mỗi VU một tài khoản test riêng kèm cache token cục bộ</strong>, và bổ sung <strong>tự làm mới trước hạn <code>exp</code></strong> để soak test dài không vỡ vì lỗi <code>401</code>.</li>
<li>Luôn nạp tệp CSV/JSON bên trong <code>new SharedArray(...)</code> ở pha <code>init</code> (giảm RSS tới <strong>2,2 lần</strong> ngay ở 12 VU trong Demo 2), và chia dòng duy nhất bằng <code>exec.vu.idInTest</code> / <code>exec.scenario.iterationInTest</code> thay vì <code>Math.random()</code>.</li>
<li>Dùng tài khoản tổng hợp đuôi <code>.test</code> gắn cờ <code>is_load_test = TRUE</code>, tiêm mật khẩu qua biến <code>__ENV</code>, và khoá chặt hộp cát email/R2 để bài test không bao giờ làm rác production hay gửi thư tới người thật.</li>
<li>Đóng dấu mọi lệnh ghi bằng <code>run_id</code> sinh trong <code>setup()</code> rồi dọn bằng <code>teardown()</code> bất biến (kèm bước CI <code>if: always()</code>) và <code>VACUUM ANALYZE</code> (trên PostgreSQL lệnh này đánh dấu chỗ trống để tái sử dụng và cập nhật thống kê planner; muốn nền tệp vật lý giống hệt thì khôi phục bản chụp snapshot hoặc dựng lại CSDL staging).</li>
</ul>

<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6 — Tham số hoá dữ liệu, SharedArray &amp; Execution</span><span class="lc-sub">Tài liệu gốc về k6/data SharedArray, định danh duy nhất trong k6/execution, đọc CSV, cookie jar và vòng đời setup()/teardown().</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Xác thực HTTP, Cookie &amp; Mã trạng thái</span><span class="lc-sub">Tra cứu chuẩn về header Authorization: Bearer, Set-Cookie, mã 401 Unauthorized, 409 Conflict và 429 Too Many Requests.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL — DELETE, Partial Index &amp; VACUUM</span><span class="lc-sub">Hướng dẫn chuẩn về câu lệnh DELETE ... USING, chỉ mục bán phần cho load_test_run_id và đánh dấu chỗ trống bản ghi chết dùng lại cùng cập nhật thống kê bằng VACUUM ANALYZE.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Báo cáo sự cố GitLab.com — Sự cố CSDL ngày 31/01/2017</span><span class="lc-sub">Bài học thực tế cho thấy mọi thao tác xoá dữ liệu đều cần cô lập môi trường nghiêm ngặt và rào chắn tự động.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering — Sự cố ngày 18/11/2025</span><span class="lc-sub">Postmortem giải thích vì sao mọi tệp dữ liệu nội bộ đều phải được giới hạn kích thước và kiểm soát chặt bộ nhớ trước khi nạp.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.6 — 🧪 Lab 3: k6 audit, metrics, auth & CI gate + 🛠 Project Milestone 3|||3.6 — 🧪 Lab chương 3 + 🛠 Mốc dự án 3",
      slug: "perf-3-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài lab tổng hợp Chương 3 và Mốc dự án 3: bóc trần 7 lỗi kịch bản k6 xanh giả trên LabFlow v3.0, dựng bộ đo đầy đủ (vòng đời 4 pha, rào chắn tài khoản test + cache/refresh JWT theo VU, tách waiting vs receiving, 4 chỉ số tự định nghĩa, tag chuẩn hoá chống nổ lực lượng nhãn, group() đặt sleep() đúng chỗ, ngưỡng gắn tag + abortOnFail/delayAbortEval, dọn dữ liệu teardown() bất biến), sửa theo Luật vàng và kiểm chéo SharedArray, /bin/bash pipefail và ab.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lab 3.6 &amp; Project Milestone 3 · Production-Grade k6 Suite End to End</span>
<h2>Audit a false-green k6 script, rebuild a complete tagged suite with clean data and CI exit gates, and ship Milestone 3</h2>
<p class="lead">This lab pulls all five lessons of Chapter 3 into one realistic engineering ticket: expose seven k6 scripting defects hiding behind an &ldquo;exit 0&rdquo; merge request on LabFlow v3.0, rebuild the complete lifecycle (<code>init &rarr; setup &rarr; default &rarr; teardown</code>) with per-VU cached JWT + proactive refresh, synthetic account guardrails, custom metrics, normalized per-endpoint tags, proper <code>group()</code>/<code>sleep()</code> placement, layered thresholds + <code>abortOnFail</code>/<code>delayAbortEval</code>, and idempotent <code>run_id</code> cleanup, cross-check <code>SharedArray</code> memory, real <code>/bin/bash</code> <code>pipefail</code> exit codes, and <code>ab</code>, and ship Project Milestone 3.</p>

<div class="callout ok"><p><strong>🧭 Full Chapter 3 synthesis:</strong> This lab unites every Chapter 3 skill — <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-1-gioi-thieu">3.1 k6 in context</a> (Go multi-threaded core + isolated per-VU JS runtimes, why single-URL <code>ab</code> produces false greens), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-2-script-dau">3.2 First script &amp; lifecycle</a> (<code>init/setup/default/teardown</code>, per-VU <code>data</code> isolation, <code>check()</code> exiting <code>0</code> without thresholds, guarding <code>res.json()</code>, jittered <code>sleep()</code> in seconds), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">3.3 Thresholds &amp; CI gates</a> (<code>{expected_response:true}</code> against the Fast-Error Trap, <code>expectedStatuses</code>, minimum sample counts, <code>abortOnFail</code> + <code>delayAbortEval</code>, exit codes <code>0/99/107/108</code> and <code>set -o pipefail</code>), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-4-metric-tag">3.4 Metrics, tags &amp; groups</a> (<code>http_req_waiting</code> vs. <code>http_req_receiving</code>, <code>Counter/Gauge/Rate/Trend</code>, endpoint tagging, cardinality normalization, keeping <code>sleep()</code> outside <code>group()</code>), and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-5-auth-data">3.5 Auth flows &amp; test data</a> (per-VU token cache + refresh, <code>SharedArray</code> + deterministic CSV indexing, <code>@labflow.test</code> guardrails, idempotent <code>run_id</code> teardown cleanup).</p></div>

<div class="callout ok"><p>↪ Already covered in foundation courses (quick refresher if needed): <a href="/courses/api-design/learn?lessonSlug=api-0-1-http">API Design 0.1</a> &amp; <a href="/courses/api-design/learn?lessonSlug=api-1-3-status">1.3</a> (HTTP responses and status codes), <a href="/courses/testing/learn?lessonSlug=tst-1-1-cau-truc">Testing 1.1</a> &amp; <a href="/courses/testing/learn?lessonSlug=tst-4-4-co-lap">4.4</a> (assertions and data isolation), <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-1-bon-loai-chi-so">Observability 4.1</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-4-luc-luong-nhan">4.4</a> &amp; <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">9.3</a> (metric types, label cardinality, SLOs), <a href="/courses/linux-bash/learn?lessonSlug=lnx-6-4-ma-thoat-dieu-kien">Linux/Bash 6.4</a> &amp; <a href="/courses/github-actions/learn?lessonSlug=ga-2-4-buoc-ma-thoat">GitHub Actions 2.4</a> (shell exit codes and CI gates), <a href="/courses/web-security/learn?lessonSlug=sec-4-1-mat-khau">Web Security 4.1</a> &amp; <a href="/courses/web-security/learn?lessonSlug=sec-4-3-jwt">4.3</a> (slow password hashing and JWT), and <a href="/courses/authentication/learn?lessonSlug=auth-11-1-bi-mat">Authentication 11.1</a> (keeping secrets out of Git). Here we combine all of them into a single, honest k6 load-testing suite.</p></div>

<h3>1. Context and real-world assignment</h3>
<p>After locking your Milestone 2 Test Charter (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-6-lab">Lab 2.6</a>), your SWP391 or OJT backend team adopts Grafana k6 for <strong>LabFlow v3.0</strong> (backed by an on-disk database, real <code>crypto.scrypt</code> password hashing, HMAC-SHA256 JWT tokens, per-user booking rate limits, and a <code>/api/reports/export</code> endpoint). A junior teammate pushes a first k6 script and posts in Slack: <em>&ldquo;k6 finished cleanly with exit code 0! Global <code>http_req_duration p(95)</code> is 17.95 ms (&lt; 100 ms) and <code>checks</code> hit 98.02% — ready to merge into <code>main</code>!&rdquo;</em></p>
<p>The Tech Lead blocks the PR and assigns you ticket <strong>PERF-306</strong>: <em>&ldquo;An exit code 0 script with no thresholds is not a green build. Audit every Chapter 3 defect in this script on LabFlow v3.0, rebuild the full authenticated, tagged, self-cleaning k6 harness and production script (<code>k6/labflow-m3-suite.js</code>), fix each API defect strictly one change at a time under the Golden Rule, verify <code>SharedArray</code> memory, real <code>/bin/bash</code> <code>pipefail</code> propagation, and <code>ab</code> cross-checks, then tag Milestone 3.&rdquo;</em></p>
<p>Think of this lab as <strong>auditing the opening-day inspection sheet of a busy pho shop</strong>. Your teammate lumped together waiters handing out menus (80% fast reads) with just 4% slow pho orders (plus a handful of fast <code>503</code> turn-aways at the door) to claim &ldquo;95% of guests are served in 18 seconds,&rdquo; forced every returning customer to re-verify their ID card before every single sip of broth (<code>scrypt</code> inside <code>default()</code>), left their stopwatch running while guests chatted at the table (<code>sleep()</code> inside <code>group()</code>), never inspected the kitchen counter where 1 in 4 bowls came out empty (Soft HTTP 200), wrote a different label for every bowl serial number (cardinality explosion), left dirty bowls stacked on every table after closing (no <code>teardown()</code>), and taped over the fire alarm so the shop always signed off &ldquo;PASSED&rdquo; (<code>exit 0</code>).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Stage 1 · Audit &amp; Auth</span><span class="lz-t">Expose 7 defects &amp; fix auth (3.2 &amp; 3.5)</span><span class="lz-d">Run the naive starter to see false-green exit <code>0</code>, enforce the <code>@labflow.test</code> guardrail (<code>403</code> on real email), and compare per-iter login vs. 1 shared token (<code>429</code> trap) vs. per-VU cache + proactive JWT refresh.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2 · Metrics &amp; Tags</span><span class="lz-t">Split phases, tags, groups &amp; Golden Rule (3.2–3.4)</span><span class="lz-d">Prove <code>sleep()</code> inside <code>group()</code> fails, expose blended global <code>p(95)</code> + 16 MB <code>receiving</code> bloat + <code>503</code> + Soft 200, then isolate <code>FIX 1</code> (paginate), <code>FIX 2</code> (remove <code>503</code>), <code>FIX 3</code> (fix Soft 200), and <code>FIX 4</code> (cut simulated booking wait) one change at a time until exit flips <code>99 &rarr; 0</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 3 · Circuit Breaker</span><span class="lz-t">Simulate <code>abortOnFail</code> &amp; <code>delayAbortEval</code> (3.3)</span><span class="lz-d">Illustrate via a Node polling loop how early abort cuts wasted outage traffic while keeping <code>teardown()</code> alive, and how <code>delayAbortEval</code> avoids false cold-start aborts.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 4 · Clean Staging</span><span class="lz-t">Idempotent <code>teardown()</code> + <code>VACUUM</code> (3.5)</span><span class="lz-d">Stamp every write with <code>run_id</code> from <code>setup()</code>, delete only test rows in <code>teardown()</code>, prove repeated deletes are idempotent (<code>0</code> rows) and reject malformed <code>runId</code> with <code>400</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 5 · Cross-Check &amp; M3</span><span class="lz-t"><code>SharedArray</code>, <code>bash pipefail</code>, <code>ab</code> &amp; Milestone 3</span><span class="lz-d">Measure real V8 worker RAM reduction + deterministic CSV indexing, prove real <code>/bin/bash</code> <code>| tee</code> swallows exit <code>99</code> without <code>pipefail</code>, cross-check <code>ab</code>, and deliver <code>k6/labflow-m3-suite.js</code>.</span></div>
</div>

<h3>2. Required tasks</h3>
<p>Complete these <strong>five required tasks</strong> yourself before consulting the reference solution:</p>
<ol>
  <li><strong>Expose all seven Chapter 3 defects in the starter:</strong> Run <code>chay/perf-3-6-lab/01-naive-k6-audit-starter.mjs</code> and explain how each defect creates a false-green &ldquo;exit 0&rdquo; verdict: (1) logging in via <code>scrypt</code> inside <code>default()</code> with no <code>teardown()</code>, (2) <code>check()</code> failing + unguarded <code>JSON.parse</code> throwing <code>SyntaxError</code> on <code>503</code> HTML while still exiting <code>0</code>, (3) <code>POST /api/bookings</code> making up only <code>24/600 = 4.0%</code> (&lt; 5% tail) diluted by 80% fast reads + fast <code>503</code>s on <code>GET /api/rooms</code> hiding slow bookings and Soft HTTP 200 failures, (4) unbounded dynamic URL cardinality and skipping <code>/api/reports/export</code>, (5) <code>sleep()</code> placed inside <code>group(&#39;Browse Rooms&#39;)</code>, (6) using real email <code>cuong@fpt.edu.vn</code> + leaving junk test rows in the database, and (7) missing CI threshold/<code>pipefail</code> exit-code gating.</li>
  <li><strong>Enforce account guardrails and fix authentication (3.2 &amp; 3.5):</strong> Verify the API rejects non-synthetic emails (<code>cuong@fpt.edu.vn &rarr; HTTP 403</code>) while allowing <code>@labflow.test</code> (<code>HTTP 200</code>). Measure Strategy A (login every iteration), Strategy B (1 shared token hitting per-user <code>429</code> rate limits), Strategy C (per-VU cached token), and a short-TTL soak run proving proactive refresh eliminates <code>401</code> expiry bursts.</li>
  <li><strong>Build the complete tagged, custom-metric suite and apply the Golden Rule (3.2–3.4):</strong> Illustrate VU <code>setup()</code> data isolation, keep <code>sleep()</code> outside <code>group()</code>, normalize dynamic URLs into fixed tag names (<code>4</code> series instead of <code>579</code>), separate <code>http_req_waiting</code> from <code>http_req_receiving</code> on <code>GET /api/reports/export</code>, track all four custom metric types (<code>Counter</code>, <code>Gauge</code>, <code>Rate</code>, <code>Trend</code>), enforce tagged thresholds with <code>{expected_response:true}</code> + minimum sample counts (<code>n &gt;= 30</code>) + clean <code>409</code> conflict separation, and apply <code>FIX 1</code> (paginate export), <code>FIX 2</code> (remove <code>503</code>), <code>FIX 3</code> (fix Soft 200), and <code>FIX 4</code> (cut simulated booking wait) strictly one change at a time (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-9-bat-dau-hoc-xong">Golden Rule, Lesson 0.9</a>).</li>
  <li><strong>Illustrate <code>abortOnFail</code> + <code>delayAbortEval</code> and verify idempotent <code>teardown()</code> cleanup (3.3 &amp; 3.5):</strong> Simulate how <code>abortOnFail</code> cuts wasted outage requests while still calling <code>teardown()</code> and exiting <code>99</code>, how <code>delayAbortEval</code> prevents false cold-start aborts, and verify on real on-disk SQLite how <code>DELETE /api/test-runs/:runId</code> + <code>VACUUM</code> restores DB size/speed while staying idempotent and rejecting invalid IDs (<code>400</code>).</li>
  <li><strong>Run the independent cross-checks and ship Project Milestone 3:</strong> Measure real <code>SharedArrayBuffer</code> vs. per-VU CSV RAM across isolated <code>worker_threads</code> + deterministic indexing, verify real <code>/bin/bash</code> <code>| tee</code> behavior with vs. without <code>set -o pipefail</code> (using a simulated exit-code worker for k6 codes <code>0/99/107/108</code>), cross-check against real ApacheBench <code>ab</code>, and write the production Grafana k6 script + Milestone 3 repo artifacts under tag <code>milestone-3</code>.</li>
</ol>

<div class="callout danger"><p><strong>Legal &amp; safety reminder (mandatory):</strong> Every runnable script in this lab targets <code>127.0.0.1</code> only (ports <code>19731–19734</code>), enforces hard exit timers (except the interactive standalone server), cleans up temporary SQLite/CSV files in <code>finally</code>, and blocks non-<code>@labflow.test</code> emails. Never point k6 or <code>ab</code> at external domains, school portals, or production servers without written authorization (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>).</p></div>

<h3>3. Starter code (runs for real — Node.js built-ins only)</h3>
<p>The starter script <code>chay/perf-3-6-lab/01-naive-k6-audit-starter.mjs</code> runs on Node 22+ with zero npm installs (needs Node &ge; 22.13 for <code>node:sqlite</code> without flags). It launches LabFlow v3.0 on <code>127.0.0.1:19731</code> (150 real rows in SQLite, real <code>crypto.scrypt</code> login, fast <code>503</code> HTML responses on <code>GET /api/rooms</code> whenever <code>reqSeq % 8 === 0</code> — producing <code>10</code> HTML <code>503</code>s in this run, or <code>1.67%</code> of total requests, typically ~2% — and 130 ms slow <code>POST /api/bookings</code> with 25% Soft HTTP 200 failures) and executes your teammate&rsquo;s flawed k6-style script:</p>

<pre><code class="language-javascript">// chay/perf-3-6-lab/01-naive-k6-audit-starter.mjs (core excerpt — full file in chay/perf-3-6-lab/)
// Teammate's naive runner committing 7 Chapter 3 defects at once:
for (let it = 0; it &lt; ITERS_PER_VU; it++) {
  // DEFECT 1 &amp; 6: Real account + hardcoded password + scrypt login inside default() every iter!
  const loginRes = await sendReq(agent, 'POST', '/api/auth/login', {
    email: 'cuong@fpt.edu.vn', password: 'hardcoded-password-in-git',
  });
  const token = JSON.parse(loginRes.body).token;

  const gStart = performance.now();
  for (let r = 0; r &lt; 5; r++) {
    // DEFECT 4: Dynamic nonce query string explodes URL tag cardinality!
    const p = r === 0 ? '/api/rooms' : &#96;/api/rooms/&#36;{roomId}?nonce=&#36;{vuIdx}-&#36;{it}-&#36;{r}&#96;;
    const res = await sendReq(agent, 'GET', p, null, token);
    // DEFECT 2: Unguarded JSON.parse on 503 HTML throws SyntaxError; check() has NO threshold!
    try { const j = JSON.parse(res.body); if (res.status === 200 &amp;&amp; j.ok) checksPassed++; }
    catch { unguardedParseErrors++; }
  }
  await new Promise((r) =&gt; setTimeout(r, 80)); // DEFECT 5: sleep() placed INSIDE group()!
  groupDurationsWithSleep.push(performance.now() - gStart);

  if (it % 4 === 0) {
    // DEFECT 3 &amp; 6: Only checks status &lt; 300 (misses Soft HTTP 200!), never cleans test rows!
    const bRes = await sendReq(agent, 'POST', '/api/bookings', { roomId: 1, email: 'cuong@fpt.edu.vn' }, token);
    if (bRes.status &gt;= 200 &amp;&amp; bRes.status &lt; 300) checksPassed++;
  }
}</code></pre>

<p>Run the starter to inspect the false-green output and hidden crime scene:</p>
<pre><code class="language-bash">node chay/perf-3-6-lab/01-naive-k6-audit-starter.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, one run — your machine will differ):</p>
<div class="out">=== Lab 3.6 Starter — Teammate's Naive k6-Style Suite on LabFlow v3.0 (127.0.0.1:19731, 1 run) ===
Env: darwin arm64 | Node v26.8.1 | VUs=6 x 16 iters
Naive Summary : http_reqs=600 | http_req_duration p(50)=0.36ms p(95)=17.95ms p(99)=135.02ms
Naive Checks  : checks=98.02% (494/504) | http_req_failed=1.67% | parse_errors=10
Naive Group   : group_duration{group:::Browse Rooms} p(95)=86.43ms (includes 80ms sleep!)
Naive Gate    : NO thresholds configured + global p(95)=17.95ms &lt; 100ms =&gt; k6_equiv_exit_code=0
Naive Verdict : "ALL GREEN — EXIT 0, READY TO MERGE TO MAIN!"
--- Hidden Chapter 3 Crime Scene from /_audit ---
  [Defect 1 - 3.2/3.5 Auth &amp; Lifecycle] logins=96 in default() (burned scrypt CPU on every iter!) | cleanupCalled=0
  [Defect 2 - 3.2 check() &amp; JSON guard] check() failed (98.02%) + 10 unhandled SyntaxErrors on 503 HTML, yet exit_code=0 (no thresholds!)
  [Defect 3 - 3.3 Blended + Fast-503  ] bookings=24/600 (4.0% &lt; 5% tail) + 80% fast reads + 10 fast 503s on /api/rooms (1.67% of total) kept global p(95)=17.95ms while POST /api/bookings took ~130ms &amp; had 6/24 Soft HTTP 200 failures!
  [Defect 4 - 3.4 Tags &amp; Cardinality  ] unique_url_series=387 (unbounded dynamic URLs!) | GET /api/reports/export called=0 times (never tested waiting vs receiving!)
  [Defect 5 - 3.4 group() + sleep()   ] Browse Rooms group_duration inflated to 86.43ms because sleep(80ms) sat inside group()
  [Defect 6 - 3.5 Real Account &amp; Junk ] realAccountUsed=96 times (cuong@fpt.edu.vn!) | leftover_test_rows_in_db=18 (real_rows=150) — zero teardown cleanup!
  [Defect 7 - 3.3 CI Exit Code        ] Without thresholds + set -o pipefail, CI never sees exit code 99!</div>

<p><strong>Look closely at how realistic this trap is:</strong> The main reason global <code>p(95) = 17.95 ms</code> completely missed the <code>~130 ms</code> booking endpoint is traffic dilution: <code>POST /api/bookings</code> is only <strong><code>24/600 = 4.0%</code></strong> of total requests — strictly below the 5% tail of <code>p(95)</code> — drowned out by <code>480</code> fast reads (80%) and <code>96</code> logins! On top of that, <code>10</code> fast <code>503</code> HTML responses on <code>GET /api/rooms</code> (<code>1.67%</code> of all requests) triggered <code>10</code> unhandled <code>SyntaxError</code>s, <code>checks</code> dropped to <code>98.02%</code>, <code>6/24</code> (<code>25%</code>) of bookings silently failed with Soft HTTP 200, <code>387</code> unique URL series polluted metrics, <code>96</code> real-account logins burned <code>scrypt</code> CPU, and <code>18</code> junk rows stayed in SQLite forever — yet the script STILL exited <code>0</code>!</p>

<h3>4. Three-tier hints (open one tier at a time)</h3>
<p>Try designing your fix first. Read Tier 1 for direction, Tier 2 for structure, and Tier 3 only when ready to verify details.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tier 1 · Direction</span><span class="lz-v">Fix the <strong>measurement &amp; hygiene pipeline</strong> before optimizing backend code. First enforce <code>@labflow.test</code> accounts and move login out of every iteration into a per-VU token cache (not 1 shared token, which trips per-user rate limits). Next, attach fixed <code>tags: { endpoint, name }</code> to every request, move <code>sleep()</code> outside <code>group()</code>, and write explicit <code>thresholds</code> on tagged <code>{expected_response:true}</code> latencies, custom business <code>Rate</code>, and minimum sample <code>count</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 2 · Structure</span><span class="lz-v">Split your verification into 4 stages: (1) Auth comparison (login/iter vs. 1 shared token vs. per-VU cache + short-TTL proactive refresh); (2) A strict Golden-Rule loop on <code>:19732</code> where 24 fast reads per booking keep bookings at ~4% of total requests, isolating <strong>one change per step</strong>: <code>FIX 1</code> (paginate export only), <code>FIX 2</code> (remove <code>503</code> only), <code>FIX 3</code> (fix Soft 200 only), and <code>FIX 4</code> (lower simulated booking wait <code>setTimeout</code> <code>110 &rarr; 12 ms</code>); (3) A simulated <code>abortOnFail</code> + <code>delayAbortEval</code> polling loop on <code>:19733</code> illustrating early stop + <code>teardown()</code> safety; (4) On-disk SQLite bloat + idempotent <code>DELETE /api/test-runs/:runId</code> + <code>VACUUM</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 3 · Near solution</span><span class="lz-v">Keep <code>thresholds</code> strict: <code>booking_create</code> <code>req p(95) &lt;= 50 ms</code> AND <code>n &gt;= 30</code>, <code>report_export p(95) &lt;= 25 ms</code>, <code>labflow_booking_biz_ok &gt;= 99%</code> (excluding valid <code>409</code> conflicts into a separate <code>Counter</code>), and <code>group:::Browse Rooms p(95) &lt;= 60 ms</code>. In Part 2 (<code>03-ci-exitcode-sharedarray-and-ab.mjs</code>), isolate naive CSV parsing vs. <code>SharedArrayBuffer</code> in separate child processes with 12 <code>worker_threads</code>, run real <code>/bin/bash -c</code> tests comparing <code>| tee</code> with and without <code>set -o pipefail</code>, and run async <code>execFile(&#39;/usr/sbin/ab&#39;)</code> so you never deadlock the Node server&rsquo;s own event loop!</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Trusting &ldquo;exit 0&rdquo; from <code>check()</code> or an unfiltered global <code>http_req_duration p(95)</code>.</strong> In Stage 2B below, global unfiltered <code>p(95)</code> is only <strong><code>14.5 ms</code></strong> (well under 50 ms!) because bookings are only ~4% of total requests while fast reads and fast <code>503</code>s fill the rest — yet Tier-0 <code>booking_create</code> is actually <strong><code>114.6 ms</code></strong> with <strong><code>25%</code> Soft HTTP 200 failures</strong>, and <code>report_export</code> transfers <strong><code>98.3 MB</code></strong>! Even worse, in Part B of the cross-check, piping a failing command through <code>k6 run ... | tee out.log</code> <em>without</em> <code>set -o pipefail</code> turns exit code <strong><code>99</code></strong> back into <strong><code>0</code></strong>, making GitHub Actions show a green checkmark on a broken release (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Lesson 3.3</a> &amp; <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-4-metric-tag">3.4</a>).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Mutating <code>setup()</code> data across VUs, sharing 1 token for write tests, or putting <code>sleep()</code> inside <code>group()</code>.</strong> In k6, each VU receives its own cloned copy of <code>setup()</code>&rsquo;s return object (so pushing created IDs in <code>default()</code> never reaches <code>teardown()</code> — always generate a <code>runId</code> upfront in <code>setup()</code> instead). Sharing 1 token across 8 VUs in Stage 1 triggered <strong><code>151/176</code> HTTP <code>429</code></strong> rate-limit rejections, while placing <code>sleep(80ms)</code> inside <code>group(&#39;Browse Rooms&#39;)</code> in Stage 2A turned a healthy server (<code>booking p95 = 15.1 ms</code>) into a false <strong><code>117.2 ms</code> FAIL</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-2-script-dau">Lesson 3.2</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-4-metric-tag">3.4</a> &amp; <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-5-auth-data">3.5</a>).</p></div>

<h3>5. Grading rubric (Total: 10 points)</h3>
<p>Score your own solution honestly against these five criteria before marking Lab 3.6 complete:</p>
<table>
  <thead>
    <tr><th>Criterion</th><th>Full-credit bar</th><th>Points</th></tr>
  </thead>
  <tbody>
    <tr><td>1. Starter audit &amp; Auth hygiene (3.2 &amp; 3.5)</td><td>Identifies all 7 defects in <code>01-naive-k6-audit-starter.mjs</code> (including the 4% booking dilution behind global <code>p(95)</code>); proves real-email <code>403</code> guardrail; compares per-iter login vs. 1 shared token (<code>429</code> trap) vs. per-VU cache and proves proactive refresh eliminates <code>401</code> expiry bursts.</td><td>2.0</td></tr>
    <tr><td>2. Metrics, tags, groups &amp; Golden Rule (3.4)</td><td>Illustrates VU <code>data</code> isolation and proves the <code>sleep()</code>-in-<code>group()</code> trap; normalizes URLs (<code>579 &rarr; 4</code> series); separates <code>waiting</code> vs. <code>receiving</code> on <code>report_export</code>; uses all 4 custom metric types; isolates <strong>each</strong> fix (<code>FIX 1</code> &rarr; <code>FIX 4</code>, 1 change/step) until tagged thresholds flip <code>99 &rarr; 0</code>.</td><td>2.0</td></tr>
    <tr><td>3. Thresholds, <code>abortOnFail</code> &amp; CI gate (3.3)</td><td>Enforces <code>{expected_response:true}</code> + minimum sample count + clean <code>409</code> separation (separate <code>Counter</code> + dedicated <code>201</code> latency <code>Trend</code>); simulates outage early-abort + <code>delayAbortEval</code>; verifies real <code>/bin/bash</code> <code>set -o pipefail</code> preserves exit <code>99</code> across <code>| tee</code>.</td><td>2.0</td></tr>
    <tr><td>4. <code>SharedArray</code>, <code>ab</code> &amp; idempotent cleanup (3.1 &amp; 3.5)</td><td>Measures real worker-thread RSS/heap savings + deterministic CSV indexing (<code>0</code> dupes); proves <code>ab</code> false green vs. 2-step check; restores on-disk SQLite DB via idempotent <code>DELETE /api/test-runs/:runId</code> + <code>VACUUM</code> while rejecting bad IDs (<code>400</code>).</td><td>2.0</td></tr>
    <tr><td>5. Production k6 script &amp; Milestone 3 repo</td><td>Writes complete, valid <code>k6/labflow-m3-suite.js</code> (handling <code>409</code> cleanly, zero Node-only imports), runs/documents standalone server + CSV setup, exports Milestone 3 JSON report, notes measurement limits, updates <code>perf-log.md</code>, and tags <code>milestone-3</code>.</td><td>2.0</td></tr>
  </tbody>
</table>

<h3>✅ Reference solution (read only after trying)</h3>
<h4>Part 1 — Complete Chapter 3 audit &amp; Golden Rule suite (<code>02-chapter3-complete-suite-solution.mjs</code>)</h4>
<p>This script uses Node.js built-ins only (no npm installs) and runs all five stages in ~13 seconds across two loopback ports (<code>127.0.0.1:19732</code> for LabFlow v3.0 API + on-disk SQLite, <code>127.0.0.1:19733</code> for the simulated <code>abortOnFail</code>/<code>delayAbortEval</code> loop). Notice clearly what is <strong>measured for real</strong> (HTTP over loopback, <code>crypto.scrypt</code>, 16 MB payload transfer, on-disk SQLite bloat + <code>VACUUM</code>) versus what is <strong>simulated in JS</strong> to illustrate k6 semantics (<code>JSON.parse(JSON.stringify())</code> VU cloning, <code>setInterval</code> abort polling, <code>status === 409</code> check, and lowering <code>setTimeout</code> <code>110 &rarr; 12 ms</code> rather than real SQL tuning):</p>

<pre><code class="language-javascript">// chay/perf-3-6-lab/02-chapter3-complete-suite-solution.mjs (core tagged-threshold excerpt)
const passBookCount = bookCount &gt;= 30;                 // Lesson 3.3: block 0-sample false PASS
const passBookSlo   = bookP95 &lt;= BOOKING_P95_SLO_MS;   // {endpoint:booking_create,expected_response:true}
const passExpSlo    = expDurP95 &lt;= EXPORT_P95_SLO_MS;  // catches high http_req_receiving bloat
const passFailRate  = failPct &lt; 1.0;                   // http_req_failed rate &lt; 0.01
const passBizRate   = bizPct &gt;= 99.0;                  // custom Rate catches Soft HTTP 200
const passGroup     = grpP95 &lt;= BROWSE_GROUP_P95_SLO_MS; // group_duration{group:::Browse Rooms}
const allPass = passBookCount &amp;&amp; passBookSlo &amp;&amp; passExpSlo &amp;&amp; passFailRate &amp;&amp; passBizRate &amp;&amp; passGroup;
const k6Exit  = allPass ? 0 : 99;                      // simulated k6 exit (Node runner exits 0)</code></pre>

<pre><code class="language-bash">node chay/perf-3-6-lab/02-chapter3-complete-suite-solution.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, one run — your machine will differ):</p>
<div class="out">=== Lab 3.6 Reference Solution — End-to-End Chapter 3 k6 Audit on LabFlow v3.0 ===
Env: darwin arm64 | Node v26.8.1 | Ports: API :19732, Abort :19733

--- [Stage 1] Account Guardrail, Auth Strategies &amp; Proactive Refresh (Lessons 3.2 &amp; 3.5) ---
  Guardrail Real Account : cuong@fpt.edu.vn     -&gt; HTTP 403 (blocked_real_account_in_load_test)
  Guardrail Test Account : lt_u001@labflow.test -&gt; HTTP 200 (synthetic_allowed)
  Strategy A (login/iter): logins=176 | bookings_ok=176/176 | 429=0 | iter_p50=36.9ms | iter_p95=45.2ms
  Strategy B (1 token)   : logins=1   | bookings_ok=25/176 | 429=151 (RATE LIMIT TRAP!) | iter_p50=0.7ms | iter_p95=19.0ms
  Strategy C (per-VU)    : logins=8   | bookings_ok=176/176 | 429=0 | iter_p50=19.3ms | iter_p95=21.5ms
  Soak Refresh (TTL=160ms): NO refresh -&gt; ok=16/24, 401=8 | Proactive refresh -&gt; ok=24/24, 401=0, refreshes=4

--- [Stage 2] Tagged Journey, Custom Metrics, waiting vs receiving &amp; Golden Rule (1 change/step) ---
  [2A. TRAP: sleep(80ms) INSIDE group()]
    Global (UNFILTERED TRAP) : http_reqs=906 | p(95)=2.7ms | http_req_failed=0.00%
    Tagged booking_create    : n=36 (min&gt;=30:OK) | req p(95)=15.1ms (SLO&lt;=50ms:PASS) | sim_db_wait p(95)=12.0ms
    Tagged report_export     : waiting p(95)=0.45ms | receiving p(95)=0.02ms | duration p(95)=0.46ms (SLO&lt;=25ms:PASS) | data=6.4kB
    Custom Metrics           : confirmed(Counter)=36 | slots_left(Gauge)=4 | biz_ok(Rate)=100.0% (36/36:PASS)
    Group &amp; Cardinality      : group:::Browse Rooms p(95)=117.2ms (SLO&lt;=60ms:FAIL) | tags_series=4 (vs raw=579)
    Simulated k6 Exit Code   : 99 (FAIL) [Node runner exits 0]
  [2B. BEFORE (503 + 16MB export + Soft200 + 110ms booking wait)]
    Global (UNFILTERED TRAP) : http_reqs=906 | p(95)=14.5ms | http_req_failed=5.30%
    Tagged booking_create    : n=36 (min&gt;=30:OK) | req p(95)=114.6ms (SLO&lt;=50ms:FAIL) | sim_db_wait p(95)=110.0ms
    Tagged report_export     : waiting p(95)=5.54ms | receiving p(95)=27.33ms | duration p(95)=32.87ms (SLO&lt;=25ms:FAIL) | data=98304.3kB
    Custom Metrics           : confirmed(Counter)=27 | slots_left(Gauge)=13 | biz_ok(Rate)=75.0% (27/36:FAIL)
    Group &amp; Cardinality      : group:::Browse Rooms p(95)=112.4ms (SLO&lt;=60ms:FAIL) | tags_series=4 (vs raw=579)
    Simulated k6 Exit Code   : 99 (FAIL) [Node runner exits 0]
  [2C. FIX 1 (ONLY paginate export 16MB -&gt; 1.1KB)]
    Global (UNFILTERED TRAP) : http_reqs=906 | p(95)=2.9ms | http_req_failed=6.18%
    Tagged booking_create    : n=36 (min&gt;=30:OK) | req p(95)=114.2ms (SLO&lt;=50ms:FAIL) | sim_db_wait p(95)=110.0ms
    Tagged report_export     : waiting p(95)=0.39ms | receiving p(95)=0.01ms | duration p(95)=0.39ms (SLO&lt;=25ms:PASS) | data=6.4kB
    Custom Metrics           : confirmed(Counter)=27 | slots_left(Gauge)=13 | biz_ok(Rate)=75.0% (27/36:FAIL)
    Group &amp; Cardinality      : group:::Browse Rooms p(95)=34.6ms (SLO&lt;=60ms:PASS) | tags_series=4 (vs raw=579)
    Simulated k6 Exit Code   : 99 (FAIL) [Node runner exits 0]
  [2D. FIX 2 (+ ONLY remove 503 on /api/rooms)]
    Global (UNFILTERED TRAP) : http_reqs=906 | p(95)=4.5ms | http_req_failed=0.00%
    Tagged booking_create    : n=36 (min&gt;=30:OK) | req p(95)=115.0ms (SLO&lt;=50ms:FAIL) | sim_db_wait p(95)=110.0ms
    Tagged report_export     : waiting p(95)=0.56ms | receiving p(95)=0.02ms | duration p(95)=0.57ms (SLO&lt;=25ms:PASS) | data=6.4kB
    Custom Metrics           : confirmed(Counter)=27 | slots_left(Gauge)=13 | biz_ok(Rate)=75.0% (27/36:FAIL)
    Group &amp; Cardinality      : group:::Browse Rooms p(95)=38.4ms (SLO&lt;=60ms:PASS) | tags_series=4 (vs raw=579)
    Simulated k6 Exit Code   : 99 (FAIL) [Node runner exits 0]
  [2E. FIX 3 (+ ONLY fix Soft HTTP 200 on bookings)]
    Global (UNFILTERED TRAP) : http_reqs=906 | p(95)=2.8ms | http_req_failed=0.00%
    Tagged booking_create    : n=36 (min&gt;=30:OK) | req p(95)=114.7ms (SLO&lt;=50ms:FAIL) | sim_db_wait p(95)=110.0ms
    Tagged report_export     : waiting p(95)=0.52ms | receiving p(95)=0.01ms | duration p(95)=0.53ms (SLO&lt;=25ms:PASS) | data=6.4kB
    Custom Metrics           : confirmed(Counter)=36 | slots_left(Gauge)=4 | biz_ok(Rate)=100.0% (36/36:PASS)
    Group &amp; Cardinality      : group:::Browse Rooms p(95)=31.2ms (SLO&lt;=60ms:PASS) | tags_series=4 (vs raw=579)
    Simulated k6 Exit Code   : 99 (FAIL) [Node runner exits 0]
  [2F. FIX 4 (+ ONLY cut simulated booking wait setTimeout 110-&gt;12ms)]
    Global (UNFILTERED TRAP) : http_reqs=906 | p(95)=2.9ms | http_req_failed=0.00%
    Tagged booking_create    : n=36 (min&gt;=30:OK) | req p(95)=15.5ms (SLO&lt;=50ms:PASS) | sim_db_wait p(95)=12.0ms
    Tagged report_export     : waiting p(95)=1.34ms | receiving p(95)=0.00ms | duration p(95)=1.35ms (SLO&lt;=25ms:PASS) | data=6.4kB
    Custom Metrics           : confirmed(Counter)=36 | slots_left(Gauge)=4 | biz_ok(Rate)=100.0% (36/36:PASS)
    Group &amp; Cardinality      : group:::Browse Rooms p(95)=30.6ms (SLO&lt;=60ms:PASS) | tags_series=4 (vs raw=579)
    Simulated VU Iso &amp; 409   : JSON-clone vu1="mutated-by-vu1", vu2..6="from-setup" (ok=true) | conflict_409(Counter)=1 (excluded from biz_ok)
    Simulated k6 Exit Code   : 0 (PASS) [Node runner exits 0]

--- [Stage 3] Simulated abortOnFail + delayAbortEval (setInterval) + teardown() Safety (Lesson 3.3, :19733) ---
  A. Outage 40% 503 (abortOnFail=false)        | wall=2206ms | reqs=330 | err=40.0% | p95= 14.9ms | abort=NO         | teardown=OK | exit=99
  B. Outage 40% 503 (abort=true, delay=400ms)  | wall= 483ms | reqs= 72 | err=40.3% | p95= 14.7ms | abort=YES@454ms | teardown=OK | exit=99
  C1. Cold-start (abort=true, delay=0ms TRAP)  | wall= 320ms | reqs= 18 | err= 0.0% | p95=223.0ms | abort=YES@303ms | teardown=OK | exit=99
  C2. Cold-start (abort=true, delay=1400ms)    | wall=2235ms | reqs=354 | err= 0.0% | p95=  8.7ms | abort=NO         | teardown=OK | exit=0

--- [Stage 4] Idempotent teardown() Cleanup + VACUUM on Disk SQLite (Lesson 3.5) ---
  Baseline DB        : real_rows=200 | test_rows=0 | db_file=80.0 kB | summary=0.22ms
  After Load (+3000) : real_rows=200 | test_rows=3000 | db_file=1180.0 kB | summary=0.78ms
  teardown() #1      : HTTP 200 | deletedRows=3000 -&gt; real=200 | test=0 | db_file=80.0 kB | summary=0.17ms
  teardown() #2      : HTTP 200 | deletedRows=0 (idempotent!)
  Invalid runId guard: DELETE /api/test-runs/all_rows -&gt; HTTP 400 (invalid_run_id_format)

--- [Stage 5] Milestone 3 k6 Audit Report JSON ---
{
  "milestone": "milestone-3",
  "ticket": "PERF-306",
  "auth_and_guardrail": {
    "guardrail_real_status": 403,
    "guardrail_test_status": 200,
    "strategy_a_iter_p95_ms": 45.2,
    "strategy_b_429_count": 151,
    "strategy_c_iter_p95_ms": 21.5,
    "soak_401_before": 8,
    "soak_401_after": 0
  },
  "golden_rule_suite": {
    "sleep_inside_group_trap_ms": 117.2,
    "before": {
      "global_p95_ms": 14.5,
      "http_req_failed_pct": 5.3,
      "booking_p95_ms": 114.6,
      "export_recv_p95_ms": 27.33,
      "biz_ok_pct": 75,
      "group_p95_ms": 112.4,
      "k6_exit": 99
    },
    "fix1_paginate": {
      "http_req_failed_pct": 6.18,
      "booking_p95_ms": 114.2,
      "export_recv_p95_ms": 0.01,
      "biz_ok_pct": 75,
      "group_p95_ms": 34.6,
      "k6_exit": 99
    },
    "fix2_no_503": {
      "http_req_failed_pct": 0,
      "booking_p95_ms": 115,
      "biz_ok_pct": 75,
      "group_p95_ms": 38.4,
      "k6_exit": 99
    },
    "fix3_no_soft200": {
      "global_p95_ms": 2.8,
      "booking_p95_ms": 114.7,
      "biz_ok_pct": 100,
      "group_p95_ms": 31.2,
      "k6_exit": 99
    },
    "fix4_sim_db_wait": {
      "booking_p95_ms": 15.5,
      "sim_db_wait_ms": 12,
      "export_recv_p95_ms": 0,
      "biz_ok_pct": 100,
      "group_p95_ms": 30.6,
      "normalized_series": 4,
      "k6_exit": 0
    }
  },
  "abort_on_fail_sim": {
    "outage_reqs_saved_pct": 78.2,
    "coldstart_no_delay_exit": 99,
    "coldstart_with_delay_exit": 0
  },
  "cleanup_hygiene": {
    "real_rows_preserved": "200 -&gt; 200",
    "test_rows_after": 0,
    "idempotent_second_delete": 0,
    "invalid_run_id_status": 400
  },
  "overall_verdict": "PASS"
}</div>

<h4>Reading the Chapter 3 evidence like a senior engineer</h4>
<table>
  <thead>
    <tr><th>Phase (Stage 2, 906 reqs, 1 change/step)</th><th>Global p(95) (TRAP)</th><th><code>http_req_failed</code></th><th><code>booking_create</code> req p(95) (SLO &le;50 ms)</th><th><code>report_export</code> recv / data</th><th><code>biz_ok</code> (SLO &ge;99%)</th><th><code>Browse Rooms</code> group p(95)</th><th>Sim. k6 Exit</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>2A. <code>sleep(80ms)</code> inside <code>group()</code></strong></td><td>2.7 ms</td><td>0.00%</td><td>15.1 ms (PASS)</td><td>0.02 ms / 6.4 kB</td><td>100.0%</td><td><strong>117.2 ms (FAIL)</strong></td><td><strong>99</strong></td></tr>
    <tr><td><strong>2B. BEFORE</strong> (all 4 defects live)</td><td><strong>14.5 ms (FALSE GREEN!)</strong></td><td><strong>5.30% (FAIL)</strong></td><td><strong>114.6 ms (FAIL)</strong></td><td><strong>27.33 ms / 98.3 MB (FAIL)</strong></td><td><strong>75.0% (FAIL)</strong></td><td><strong>112.4 ms (FAIL)</strong></td><td><strong>99</strong></td></tr>
    <tr><td><strong>2C. FIX 1</strong> (ONLY paginate export)</td><td><strong>2.9 ms (FALSE GREEN!)</strong></td><td><strong>6.18% (FAIL)</strong></td><td><strong>114.2 ms (FAIL)</strong></td><td>0.01 ms / 6.4 kB (PASS)</td><td><strong>75.0% (FAIL)</strong></td><td><strong>34.6 ms (PASS)</strong></td><td><strong>99</strong></td></tr>
    <tr><td><strong>2D. FIX 2</strong> (+ ONLY remove <code>503</code>)</td><td>4.5 ms</td><td><strong>0.00% (PASS)</strong></td><td><strong>115.0 ms (FAIL)</strong></td><td>0.02 ms / 6.4 kB (PASS)</td><td><strong>75.0% (FAIL)</strong></td><td>38.4 ms (PASS)</td><td><strong>99</strong></td></tr>
    <tr><td><strong>2E. FIX 3</strong> (+ ONLY fix Soft 200)</td><td><strong>2.8 ms (FALSE GREEN!)</strong></td><td>0.00%</td><td><strong>114.7 ms (FAIL)</strong></td><td>0.01 ms / 6.4 kB (PASS)</td><td><strong>100.0% (PASS)</strong></td><td>31.2 ms (PASS)</td><td><strong>99</strong></td></tr>
    <tr><td><strong>2F. FIX 4</strong> (+ ONLY cut sim. wait 110&rarr;12 ms)</td><td>2.9 ms</td><td>0.00%</td><td><strong>15.5 ms (PASS)</strong></td><td>0.00 ms / 6.4 kB (PASS)</td><td>100.0% (PASS)</td><td>30.6 ms (PASS)</td><td><strong>0 (PASS)</strong></td></tr>
  </tbody>
</table>

<p><strong>Four critical engineering notes to defend in code review:</strong></p>
<ol>
  <li><strong>Why separating <code>FIX 1</code> &rarr; <code>FIX 4</code> one change at a time matters (Golden Rule):</strong> Look at Row <strong>2C (<code>FIX 1</code>)</strong> — paginating <code>report_export</code> <em>alone</em> (<code>98,304.3 kB &rarr; 6.4 kB</code>, <code>-99.99%</code>, <code>receiving 27.33 &rarr; 0.01 ms</code>) also dropped <code>Browse Rooms</code> group latency from <strong><code>112.4 &rarr; 34.6 ms</code></strong>! If we had bundled <code>503</code> and Soft 200 into the same deploy, we could never prove which change fixed <code>Browse Rooms</code> (the real cause was the 16 MB payload stalling the shared Node event loop/loopback!). Next, <strong>2D (<code>FIX 2</code>)</strong> isolated removing <code>503</code>s (<code>http_req_failed 6.18% &rarr; 0.00%</code>), <strong>2E (<code>FIX 3</code>)</strong> isolated fixing Soft HTTP 200 (<code>biz_ok 75.0% &rarr; 100.0%</code>) while global <code>p(95)</code> looked ultra-fast at <strong><code>2.8 ms</code></strong> even though <code>booking_create</code> was still <code>114.7 ms</code> (exit stayed <code>99</code>), and finally <strong>2F (<code>FIX 4</code>)</strong> lowered the simulated booking wait (<code>setTimeout 110 &rarr; 12 ms</code>, illustrating latency reduction rather than real SQL tuning), cutting <code>booking_create</code> request <code>p(95)</code> <code>7.4&times;</code> (<code>114.7 &rarr; 15.5 ms</code>) and flipping exit to <code>0</code>.</li>
  <li><strong>Auth strategy math:</strong> In Stage 1, moving from per-iteration <code>scrypt</code> login (<code>176</code> logins, <code>iter_p95 = 45.2 ms</code>) to per-VU cached tokens (<code>8</code> logins, <code>-95.5%</code>) dropped <code>iter_p95</code> <strong><code>2.1&times;</code></strong> to <code>21.5 ms</code> with <code>0</code> HTTP <code>429</code> errors — whereas 1 shared token hit <strong><code>151/176</code></strong> rate-limit rejections! On the short-TTL (<code>160 ms</code>) soak test, proactive refresh eliminated all <code>8/24</code> HTTP <code>401</code> expiry errors via <code>4</code> clean refreshes.</li>
  <li><strong>Simulated <code>abortOnFail</code> &amp; <code>delayAbortEval</code> discipline (Stage 3):</strong> Stage 3 uses a custom Node <code>setInterval</code> polling loop over loopback HTTP to <em>simulate</em> k6&rsquo;s documented <code>abortOnFail</code>/<code>delayAbortEval</code> semantics (it illustrates the concept and tradeoff, and does <em>not</em> verify k6&rsquo;s internal Go engine). In the simulation, enabling early abort during a 40% <code>503</code> outage cut wasted requests by <strong><code>78.2%</code></strong> (<code>330 &rarr; 72</code>) and wall time from <code>2206 &rarr; 483 ms</code> while still running <code>teardown=OK</code> and reporting exit <code>99</code>; on cold-start, <code>delayAbortEval=0</code> aborted early at <code>303 ms</code> whereas <code>delayAbortEval=1400ms</code> let warm-up finish (<code>p95 = 8.7 ms</code>, <code>exit = 0</code>).</li>
  <li><strong>SQLite <code>VACUUM</code> vs. PostgreSQL <code>VACUUM ANALYZE</code>:</strong> Stage 4 ran on real on-disk <code>node:sqlite</code>, where <code>VACUUM</code> rewrites the database file and shrinks it straight back from <code>1180.0 kB &rarr; 80.0 kB</code> (and summary time <code>0.78 &rarr; 0.17 ms</code>, <code>4.6&times;</code> faster). On real PostgreSQL (using <code>cong-cu/pg-tam.mjs</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>), <code>DELETE ... USING</code> followed by standard <code>VACUUM ANALYZE</code> cleans up test rows, marks dead tuples reusable, and updates planner stats — it does <strong>not</strong> shrink OS file size or reset physical page/index layout. Whenever you need a <strong>physically identical baseline</strong> across heavy PostgreSQL benchmarks, you must <strong>restore a staging snapshot / template database (or rebuild the DB from scratch)</strong>.</li>
</ol>

<div class="callout warn"><p><strong>Measurement limits &amp; validity caveats — read before drawing conclusions:</strong></p>
<ul>
  <li><strong>Closed-model load generation (Coordinated Omission):</strong> Both the Node demo loops (fixed VUs waiting for each response before sending the next) and k6&rsquo;s shorthand <code>vus: 10, duration: &#39;3m&#39;</code> in Part 3 are <strong>closed models</strong>. When the server slows down (e.g., 110 ms bookings or 16 MB exports), VUs naturally throttle their own request rate instead of new requests arriving on schedule — hiding queue buildup and under-reporting tail latency. Before certifying capacity, upgrade to open-model <code>constant-arrival-rate</code> executors in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Lesson 4.1</a>.</li>
  <li><strong>Single run per phase, no warm-up, small sample count:</strong> Each phase in Stage 2 runs only <strong>once</strong> with zero warm-up discard window and a compressed <code>n = 36</code> booking sample so the whole lab finishes in ~13 seconds. JIT compilation, GC pauses, and OS scheduling cause single-run jitter. For real release sign-off, include a warm-up phase and size the run to your error-rate SLO: by the Rule of 3 (<code>3/N</code> — ~95% confidence upper bound on the error rate when 0 errors are observed; <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Lesson 2.4</a>), an error SLO of <code>&lt; 1%</code> requires at least ~300 error-free requests per key endpoint, and stricter SLOs need proportionally more (<code>&lt; 0.1% &rarr; 3,000</code>). That rule only bounds zero-error rates — <code>p95</code>/<code>p99</code> latency stability must be checked separately via repeated runs and inspecting run-to-run spread (median and range).</li>
  <li><strong>Load generator shares the same Node.js process as the server:</strong> Putting the HTTP client and server in one Node process makes the classroom demo zero-setup, but causes heavy work like the <strong>16 MB</strong> export to stall the shared event loop and distort unrelated endpoints (that is why <code>FIX 1</code> alone dropped <code>Browse Rooms</code> from <code>112.4 &rarr; 34.6 ms</code>!). Real load tests must always run the load generator in a <strong>separate process</strong> (ideally a separate machine) from the System Under Test.</li>
</ul></div>

<h4>Part 2 — Independent cross-check: <code>SharedArray</code> memory, real <code>/bin/bash</code> <code>pipefail</code> &amp; <code>ab</code> (<code>03-ci-exitcode-sharedarray-and-ab.mjs</code>)</h4>
<p>This script runs three independent real-OS checks: 12 isolated V8 <code>worker_threads</code> reading a 45,000-row CSV (<code>1518.3 kB</code>), real <code>/bin/bash</code> subshells testing <code>| tee</code> with and without <code>set -o pipefail</code> (driven by a hardcoded <code>--exit-worker</code> Node helper that simulates k6&rsquo;s documented exit codes <code>0/99/107/108</code> and <code>--no-thresholds</code> — only the bash <code>| tee</code>/<code>pipefail</code> propagation is real OS verification here, not k6 itself), and real ApacheBench (<code>/usr/sbin/ab</code> 2.3) against a broken LabFlow server on <code>127.0.0.1:19734</code>:</p>

<pre><code class="language-bash">node chay/perf-3-6-lab/03-ci-exitcode-sharedarray-and-ab.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, ApacheBench 2.3, one run — your machine will differ):</p>
<div class="out">=== Lab 3.6 Cross-Check — SharedArray Memory + Real /bin/bash Exit Gate + ApacheBench (ab) ===
Env: darwin arm64 | Node v26.8.1

--- [Part A] SharedArray vs Per-VU CSV (45000 rows, 1518.3 kB, 12 V8 worker_threads) ---
  BEFORE (Per-VU parse)  : process_rss=354.1 MB | total_vu_heap=226.5 MB | init=156ms
  AFTER  (SharedArray)   : process_rss=186.8 MB | total_vu_heap=122.9 MB | shared_buf=1.48 MB | init=100ms
  Memory Reduction       : RSS 1.90x lower | init 1.56x faster
  Index Strategy (100/100): Random pick -&gt; unique=62/100, dupes=38 (would 409) | Deterministic -&gt; unique=100/100, dupes=0

--- [Part B] Real /bin/bash Pipefail Gate (simulated exit-worker codes 0/99/107/108) ---
  1. Simulated exit 0 (PASS)                  =&gt; $?=0
  2. Simulated exit 99 (ThresholdsHaveFailed) =&gt; $?=99
  3. Real bash | tee WITHOUT pipefail (TRAP!) =&gt; $?=0 (SWALLOWED 99!)
  4. Real bash | tee WITH set -o pipefail     =&gt; $?=99 (CAUGHT!)
  5. Simulated --no-thresholds (worker -&gt; 0)  =&gt; $?=0 (DISABLED!)
  6. Simulated 107 / 108 (hardcoded exit)     =&gt; $?=107 / $?=108

--- [Part C] Real ApacheBench (ab 2.3) vs Multi-Step Check on LabFlow (127.0.0.1:19734) ---
  ab -n 20000 -c 10 -k /api/rooms : RPS=29832.62 | Failed=0 | p95=0ms (FALSE GREEN on broken server!)
  2-step k6-style check (20 runs) : booking p95=32.6ms | biz_checks=16/20 (80.0%) =&gt; k6_equiv_exit=99 (CAUGHT!)</div>

<p><strong>Takeaways from the three cross-checks:</strong> (1) Sharing one read-only backing buffer across 12 V8 worker threads cut total process RSS <strong><code>1.90&times;</code></strong> (<code>354.1 &rarr; 186.8 MB</code>) and total VU heap from <code>226.5 &rarr; 122.9 MB</code> (note: exact MB figures are V8&rsquo;s and illustrate the linear <code>O(VU &times; rows)</code> trend — real k6 Goja&rsquo;s memory per object differs, yet scales linearly the same way without <code>SharedArray</code>), while deterministic indexing eliminated all <code>38/100</code> random duplicate picks. (2) Real <code>/bin/bash</code> proved that piping a failing exit-<code>99</code> command through <code>| tee</code> silently turns <strong><code>99</code></strong> into <strong><code>0</code></strong> unless <code>set -o pipefail</code> is enabled (remember that lines 1, 2, 5, and 6 use a hardcoded <code>process.exit</code> simulator to illustrate k6&rsquo;s documented exit codes, whereas lines 3–4 verify real bash pipe behavior). (3) Real <code>ab</code> blasted <code>GET /api/rooms</code> at <strong><code>29,832.62 RPS</code></strong> with <code>Failed=0</code> and <code>p95=0 ms</code> on a server whose booking endpoint was failing <code>20%</code> of orders with Soft HTTP 200 — caught immediately by a 2-step check (<code>exit = 99</code>).</p>

<h4>Part 3 — Complete production Grafana k6 script (<code>k6/labflow-m3-suite.js</code>) + standalone server, CI &amp; PostgreSQL cleanup</h4>
<p><em>(Honesty note: <code>k6</code> is not installed on the authoring machine, so <code>k6/labflow-m3-suite.js</code> and the PostgreSQL SQL below are reference syntax verified against official k6/PostgreSQL docs rather than executed here. In Parts 1–2 above, HTTP traffic, <code>crypto.scrypt</code>, 16 MB payload <code>receiving</code>, on-disk SQLite <code>VACUUM</code>, V8 <code>worker_threads</code> memory, real <code>/bin/bash</code> <code>| tee</code> + <code>pipefail</code>, and <code>ab 2.3</code> ran for real — whereas VU JSON cloning, <code>setInterval</code> abort polling, hardcoded <code>process.exit(99/107/108)</code>, <code>status === 409</code> checks, and changing <code>setTimeout(110 &rarr; 12 ms)</code> were <strong>JavaScript simulations</strong> illustrating k6 rules, not proofs of real k6 internals or SQL optimization. To run this k6 script for real on your machine, use the standalone server <code>chay/perf-3-6-lab/labflow-standalone-server.mjs</code> + CSV setup below, or point <code>BASE_URL</code> at your own staging API.)</em></p>

<pre><code class="language-javascript">// k6/labflow-m3-suite.js — Production Chapter 3 Suite for LabFlow v3.0 (Milestone 3)
import http from 'k6/http';
import { check, group, sleep } from 'k6';
import { SharedArray } from 'k6/data';
import { Counter, Gauge, Rate, Trend } from 'k6/metrics';
import exec from 'k6/execution';

// 1. Load CSV ONCE in init phase via SharedArray (O(rows), read-only across all VUs)
const users = new SharedArray('labflow_test_users', () =&gt;
  open('./data/test-users.csv').trim().split('&#92;n').slice(1).map((line) =&gt; {
    const [email, studentCode, preferredRoom] = line.split(',');
    return { email, studentCode, preferredRoom: Number(preferredRoom) };
  })
);

// 2. Declare custom metrics in init phase (separate 409 counter &amp; 201-only duration Trend!)
const bookingsConfirmed      = new Counter('labflow_bookings_confirmed');
const bookingsConflict409    = new Counter('labflow_bookings_conflict_409');
const roomSlotsLeft          = new Gauge('labflow_room_slots_left');
const bookingBizOk           = new Rate('labflow_booking_biz_ok');
const bookingCreatedDuration = new Trend('labflow_booking_created_duration', true);
const bookingDbWaitMs        = new Trend('labflow_booking_db_wait_ms', true);

const BASE_URL = __ENV.BASE_URL || 'http://127.0.0.1:19732';
const TEST_PASSWORD = __ENV.LOADTEST_USER_PASSWORD; // Injected via env/CI Secrets — NEVER committed!
// Marks 201 and 409 as expected_response:true (so 409 does not trip http_req_failed)
const bookingExpected = http.expectedStatuses(201, 409);

export const options = {
  vus: 10,
  duration: '3m', // Closed-model shorthand (subject to Coordinated Omission); Chapter 4.1 upgrades to arrival-rate
  summaryTrendStats: ['avg', 'min', 'med', 'p(90)', 'p(95)', 'p(99)', 'max'],
  thresholds: {
    // Minimum sample-count guards prevent 0-sample false PASS from tag typos
    'http_reqs{endpoint:booking_create}': ['count&gt;=300'],
    'http_reqs{endpoint:report_export}': ['count&gt;=30'],
    // Gate 201-only duration in dedicated Trend so fast 409 responses cannot dilute booking p(95)!
    labflow_booking_created_duration: [
      'p(95)&lt;300',
      { threshold: 'p(95)&lt;800', abortOnFail: true, delayAbortEval: '30s' },
    ],
    // Also track combined expected_response (201+409) latency on the endpoint tag
    'http_req_duration{endpoint:booking_create,expected_response:true}': ['p(95)&lt;300'],
    'http_req_duration{endpoint:report_export,expected_response:true}': ['p(95)&lt;250'],
    'http_req_failed{endpoint:booking_create}': ['rate&lt;0.01'],
    http_req_failed: [
      'rate&lt;0.01',
      { threshold: 'rate&lt;0.10', abortOnFail: true, delayAbortEval: '30s' }, // safety circuit breaker
    ],
    // Business correctness (catches Soft HTTP 200; valid 409 conflicts are NOT added to this Rate)
    labflow_booking_biz_ok: ['rate&gt;=0.99'],
    checks: ['rate&gt;0.99'],
    'group_duration{group:::Browse Rooms}': ['p(95)&lt;200'],
  },
};

// 3. setup() runs ONCE — generates unique runId for teardown() cleanup
export function setup() {
  if (!TEST_PASSWORD) throw new Error('Missing LOADTEST_USER_PASSWORD env var');
  return { runId: &#96;run_m3_&#36;{Date.now()}&#96; };
}

// Per-VU cached JWT state (lives inside each VU's isolated JS runtime)
let vuToken = null;
let vuTokenExpiresAt = 0;

function ensureToken(user) {
  if (vuToken &amp;&amp; Date.now() &lt; vuTokenExpiresAt - 30000) return vuToken; // proactive refresh 30s early
  const res = http.post(
    &#96;&#36;{BASE_URL}/api/auth/login&#96;,
    JSON.stringify({ email: user.email, password: TEST_PASSWORD }),
    { headers: { 'Content-Type': 'application/json' }, tags: { endpoint: 'auth_login', name: 'POST /api/auth/login' } }
  );
  const ok = check(res, { 'login 200': (r) =&gt; r.status === 200 });
  if (!ok) { sleep(1); return null; }
  const body = res.json();
  vuToken = body.token;
  vuTokenExpiresAt = Date.now() + (body.expiresInMs || 900000);
  return vuToken;
}

export default function (data) {
  // Deterministic 1-based VU index into SharedArray (no random collisions)
  const user = users[(exec.vu.idInTest - 1) % users.length];
  const token = ensureToken(user);
  if (!token) return;
  const authHeaders = { Authorization: &#96;Bearer &#36;{token}&#96;, 'Content-Type': 'application/json' };

  // 4. group() contains ONLY API calls — NEVER put sleep() inside group()!
  group('Browse Rooms', () =&gt; {
    const listRes = http.get(&#96;&#36;{BASE_URL}/api/rooms&#96;, {
      headers: authHeaders, tags: { endpoint: 'rooms_list', name: 'GET /api/rooms' },
    });
    const listOk = check(listRes, {
      'rooms 200': (r) =&gt; r.status === 200,
      'rooms ok json': (r) =&gt; { try { return r.status === 200 &amp;&amp; r.json('ok') === true; } catch { return false; } },
    });
    if (!listOk) return;

    // Normalized URL tag prevents high-cardinality explosion from dynamic room IDs
    const roomId = user.preferredRoom;
    http.get(http.url&#96;&#36;{BASE_URL}/api/rooms/&#36;{roomId}&#96;, {
      headers: authHeaders, tags: { endpoint: 'room_detail', name: 'GET /api/rooms/:id' },
    });
  });

  // Jittered think time in SECONDS (NOT ms!) OUTSIDE group()
  sleep(0.5 + Math.random() * 0.5);

  if (exec.scenario.iterationInTest % 10 === 0) {
    const expRes = http.get(&#96;&#36;{BASE_URL}/api/reports/export?page=1&amp;limit=20&#96;, {
      headers: authHeaders, tags: { endpoint: 'report_export', name: 'GET /api/reports/export' },
    });
    check(expRes, { 'export 200': (r) =&gt; r.status === 200 });
  }

  const bookRes = http.post(
    &#96;&#36;{BASE_URL}/api/bookings&#96;,
    JSON.stringify({ roomId: user.preferredRoom, runId: data.runId }),
    {
      headers: authHeaders,
      responseCallback: bookingExpected,
      tags: { endpoint: 'booking_create', name: 'POST /api/bookings' },
    }
  );
  let parsed = null;
  try {
    if (bookRes.status === 201 || bookRes.status === 200 || bookRes.status === 409) {
      parsed = bookRes.json();
    }
  } catch {}
  const isCreated = bookRes.status === 201 &amp;&amp; parsed !== null &amp;&amp; parsed.ok === true;
  const isExpectedConflict =
    bookRes.status === 409 &amp;&amp; parsed !== null &amp;&amp; parsed.ok === false &amp;&amp; typeof parsed.error === 'string';

  if (isExpectedConflict) {
    // Expected slot-full conflict: count separately, do NOT penalize bookingBizOk Rate or dilute 201 Trend!
    bookingsConflict409.add(1);
  } else {
    bookingBizOk.add(isCreated);
    if (isCreated) {
      bookingsConfirmed.add(1);
      bookingCreatedDuration.add(bookRes.timings.duration);
      if (typeof parsed.slotsLeft === 'number') roomSlotsLeft.add(parsed.slotsLeft);
      if (typeof parsed.dbWaitMs === 'number') bookingDbWaitMs.add(parsed.dbWaitMs);
    }
  }
  check(bookRes, {
    'booking 201 ok:true or valid 409 conflict': () =&gt; isCreated || isExpectedConflict,
  });
}

// 5. teardown() ALWAYS runs (even after abortOnFail) — idempotent run_id cleanup!
export function teardown(data) {
  const res = http.del(&#96;&#36;{BASE_URL}/api/test-runs/&#36;{data.runId}&#96;, null, {
    tags: { endpoint: 'test_cleanup', name: 'DELETE /api/test-runs/:runId' },
  });
  check(res, { 'teardown cleanup 200': (r) =&gt; r.status === 200 });
}</code></pre>

<p><strong>How to run <code>k6/labflow-m3-suite.js</code> for real on your machine:</strong> Note that demo <code>02</code> only runs its API server on port <code>19732</code> for ~13 seconds and caps each user at 25 bookings (to demonstrate the <code>429</code> trap). Instead, start the persistent standalone server <code>chay/perf-3-6-lab/labflow-standalone-server.mjs</code> (default limit <code>5000</code> bookings/user, stays alive until Ctrl+C) in Terminal 1, generate <code>k6/data/test-users.csv</code>, export <code>BASE_URL</code> and <code>LOADTEST_USER_PASSWORD</code>, and run k6 inside a subshell with <code>set -euo pipefail</code> in Terminal 2 — or point <code>BASE_URL</code> at your own staging API. <em>Interactive shell note:</em> put a standalone <code>set -euo pipefail</code> line only inside a script file or CI step, never directly in an interactive terminal — otherwise <code>-e</code> immediately exits your shell when k6 returns <code>99</code> (or any command fails), potentially closing the terminal window and losing both output and <code>$?</code>:</p>
<pre><code class="language-bash"># Terminal 1 — Start the persistent standalone LabFlow server (separate process from k6!)
LOADTEST_USER_PASSWORD=labflow-dev-pass node chay/perf-3-6-lab/labflow-standalone-server.mjs

# Terminal 2 — Generate synthetic CSV, export env vars, and run k6 inside a subshell with pipefail
mkdir -p k6/data
node -e "const fs=require('fs');const rows=['email,student_code,preferred_room'];for(let i=1;i&lt;=50;i++)rows.push('lt_u'+String(i).padStart(3,'0')+'@labflow.test,SE'+(180000+i)+','+((i%10)+1));fs.writeFileSync('k6/data/test-users.csv',rows.join('&#92;n')+'&#92;n');"
export BASE_URL=http://127.0.0.1:19732
export LOADTEST_USER_PASSWORD=labflow-dev-pass
( set -euo pipefail; k6 run --summary-export=k6-summary.json k6/labflow-m3-suite.js | tee k6-run.log ); echo "exit=$?"</code></pre>

<pre><code class="language-sql">-- Production-safe PostgreSQL teardown SQL (double-guarded by run_id + is_load_test = TRUE)
DELETE FROM bookings b
USING users u
WHERE b.user_id = u.id
  AND b.run_id = $1
  AND b.is_load_test = TRUE
  AND u.email LIKE '%@labflow.test';
-- Reclaim dead tuples for reuse &amp; refresh planner stats (use cong-cu/pg-tam.mjs from Lesson 0.3 for local PG)
VACUUM ANALYZE bookings;</code></pre>

<h3>🚀 Stretch challenges</h3>
<ul>
  <li><strong>Stretch 1 — Prove the 0-sample tag typo trap:</strong> In <code>02-chapter3-complete-suite-solution.mjs</code>, temporarily change the minimum sample guard <code>bookCount &gt;= 30</code> to <code>0</code> and skip pushing <code>booking_create</code> samples as if you misspelled <code>endpoint:booking_cretae</code>. Confirm how a broken threshold silently reports <code>PASS</code> unless paired with a minimum <code>count</code> guard (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Lesson 3.3</a>).</li>
  <li><strong>Stretch 2 — Trigger real <code>401</code> reactive retry alongside proactive refresh:</strong> In <code>02-chapter3-complete-suite-solution.mjs</code>, shrink <code>SHORT_JWT_TTL_MS</code> from <code>160</code> to <code>60</code> ms and simulate an unexpected server key rotation mid-soak. Add a reactive <code>if (res.status === 401) { vuToken = null; retryOnce(); }</code> fallback and verify <code>0</code> final request errors.</li>
  <li><strong>Stretch 3 — Scale <code>SharedArray</code> to 20 workers and estimate 200-VU RAM:</strong> In <code>03-ci-exitcode-sharedarray-and-ab.mjs</code>, raise <code>NUM_WORKERS</code> from <code>12</code> to <code>20</code> (keeping <code>CSV_ROWS = 45000</code>), measure the exact per-worker incremental heap delta, and compute a documented back-of-the-envelope RAM estimate for 200 VUs on your laptop vs. a 2 GB CI runner.</li>
</ul>

<h3>🛠 Project Milestone 3: Production-Grade k6 Suite, Clean Test Data &amp; CI Gate</h3>
<p>Apply everything from Chapter 3 directly to the <strong>course-long project topic</strong> you started in Milestone 0 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lab 0.4</a>), audited in Milestone 1 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-6-lab">Lab 1.6</a>), and chartered in Milestone 2 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-6-lab">Lab 2.6</a>). Milestone 2 locked <em>what</em> to measure; <strong>Milestone 3</strong> turns that charter into an automated, self-cleaning, CI-gated Grafana k6 test suite ready for Chapter 4&rsquo;s multi-scenario arrival-rate upgrades and GitHub Actions automation.</p>

<h4>What Milestone 3 means for each suggested topic</h4>
<table>
  <thead>
    <tr><th>Chosen topic</th><th>Your Chapter 3 deliverables for Milestone 3</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>LabFlow (Default)</strong></td><td><code>k6/labflow-m3-suite.js</code> + synthetic <code>@labflow.test</code> CSV in <code>SharedArray</code> · per-VU cached JWT + refresh · tagged <code>rooms_list</code>/<code>room_detail</code>/<code>report_export</code>/<code>booking_create</code> thresholds + <code>expectedStatuses(201, 409)</code> · <code>run_id</code> idempotent <code>teardown()</code>.</td></tr>
    <tr><td><strong>Mini E-commerce Flash Sale</strong></td><td><code>SharedArray</code> SKU &amp; synthetic buyer CSV · per-VU auth · custom <code>Rate</code> for Soft-200 out-of-stock responses + <code>Trend</code> for checkout DB wait · normalized <code>GET /api/products/:sku</code> tag · <code>abortOnFail</code> + <code>delayAbortEval</code> · order <code>run_id</code> cleanup.</td></tr>
    <tr><td><strong>Event Ticketing / Clinic Booking</strong></td><td><code>group()</code> per journey step (Browse &rarr; Hold &rarr; Confirm) with jittered <code>sleep()</code> strictly outside · deterministic seat/slot indexing to prevent fake <code>409</code> collisions · <code>expectedStatuses(201, 409)</code> · idempotent seat-hold teardown.</td></tr>
    <tr><td><strong>Online Quiz / Exam System</strong></td><td><code>SharedArray</code> student roster · per-VU token cache + proactive refresh for 90-minute exam soak · separate tags for question fetch vs. answer submit · <code>waiting</code> vs. <code>receiving</code> audit on heavy media/question payloads · attempt <code>run_id</code> cleanup.</td></tr>
    <tr><td><strong>Community Blog &amp; API (like cuongthai.com)</strong></td><td>Normalized <code>GET /articles/:slug</code> &amp; <code>GET /api/v1/...</code> tags (zero cardinality blowup) · sandboxed R2/email verification + synthetic test accounts · <code>waiting</code> vs. <code>receiving</code> check on feed/media routes · CI <code>set -o pipefail</code> gate.</td></tr>
    <tr><td><strong>Self-chosen topic (SWP391 / personal API)</strong></td><td>Complete <code>k6/m3-suite.js</code> with 4-phase lifecycle, <code>SharedArray</code> data, per-VU auth, &ge;2 custom metrics, normalized per-endpoint thresholds (with <code>count</code> + <code>expected_response:true</code>), <code>abortOnFail</code>, and idempotent <code>teardown()</code>.</td></tr>
  </tbody>
</table>

<h4>Deliverables to commit in Git for Project Milestone 3</h4>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>k6/m3-suite.js</code> + <code>k6/data/test-users.csv</code> (synthetic <code>@*.test</code> only, zero secrets)</div><div class="lz-nsub">Implements <code>init/setup/default/teardown</code>, <code>SharedArray</code>, per-VU token cache + refresh, <code>Counter/Gauge/Rate/Trend</code>, normalized endpoint tags, <code>sleep()</code> outside <code>group()</code>, layered thresholds with <code>abortOnFail</code> + <code>delayAbortEval</code>, and <code>run_id</code> cleanup.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>docs/m3-k6-audit-and-hygiene.md</code> — Audit Log, Threshold Spec &amp; Cleanup Proof</div><div class="lz-nsub">Documents the 7 starter defects fixed, why each threshold and <code>delayAbortEval</code> value was chosen, how real accounts/PII/R2/email are sandboxed, and the CI wrapper command using <code>set -o pipefail</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>manifests/m3-k6-audit-report.json</code> &amp; <code>perf-log.md</code> (tagged <code>milestone-3</code>)</div><div class="lz-nsub">Stores the BEFORE &rarr; FIX 1 &rarr; FIX 2 &rarr; FIX 3 &rarr; FIX 4 numbers pinned to commit SHAs, proves <code>0</code> leftover test rows after <code>teardown()</code>, notes measurement limits, and appends every Golden-Rule run to <code>perf-log.md</code>.</div></div></div>
</div>

<div class="note-ct"><p><strong>Real incidents, &ldquo;What if…?&rdquo;, and attacker perspective for Milestone 3:</strong> (1) <strong>Lessons from <code>cuongthai.com</code>:</strong> on <strong>10/10/2026</strong>, running dev/test locally with live R2 and email credentials left <strong>98 junk files</strong> on the production R2 bucket and sent real bounced emails to fake addresses — the exact reason Milestone 3 requires <code>@labflow.test</code> accounts, <code>__ENV</code> secrets, sandboxed storage/email, and idempotent <code>run_id</code> cleanup. On <strong>02/07/2026</strong> (stale build missing <code>/api/v1/gifs</code> returning <code>404</code>) and <strong>18/08/2026</strong> (Alpine/musl vs. Prisma glibc causing ~7 min of <code>502</code> outages), a smoke test with <code>checks</code> + thresholds (exit code <code>99</code>) run against the <strong>actual built container image or deployed artifact</strong> can catch such failures before switching production traffic (whereas a CI test running only against dev code or a different build cannot detect Dockerfile/packaging regressions). Remember also that Cloudflare cuts requests past ~100–125 s with HTTP <code>524</code>, so separating <code>http_req_waiting</code> vs. <code>receiving</code> matters for long responses. (2) <strong>Public postmortems:</strong> <a href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">Discord (06/03/2023)</a> reported read and write <code>p99</code> separately (historical reads <code>40–125 ms &rarr; 15 ms</code>, writes <code>5–70 ms &rarr; 5 ms</code>) instead of hiding writes inside blended reads; <a href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">Cloudflare (18/11/2025)</a> showed how unbounded internal data growth (a Bot Management feature file doubling past a 200-feature limit in FL2) can cause widespread <code>5xx</code> failures; <a href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">GitLab.com (31/01/2017)</a> underscored why destructive cleanup/maintenance commands must carry strict guards (never run an unguarded delete like <code>all_rows</code>); and qualitatively, <strong>HealthCare.gov (01/10/2013)</strong> and <strong>Ticketmaster (15/11/2022)</strong> remind us what happens when load behavior is verified too late. (3) <strong>&ldquo;What if…?&rdquo; edge cases &amp; attacker angle:</strong> What if a CI runner gets killed mid-test before <code>teardown()</code> runs? Schedule a nightly staging sweeper job deleting rows where <code>is_load_test = TRUE AND created_at &lt; NOW() - INTERVAL &#39;2 hours&#39;</code>. What do attackers exploit? Credential stuffing against <code>scrypt</code>/<code>bcrypt</code> login routes (CPU exhaustion), randomized URL query strings causing observability cardinality DoS, or leaked test accounts/cleanup endpoints exposed in production. <strong>Defend by:</strong> enforcing per-IP &amp; per-account rate limits (<a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3</a>; traffic defense in depth in <a href="/courses/ddos-protection">DDoS Protection</a> once published), normalizing metric labels, disabling <code>/api/test-runs/*</code> unless <code>LOAD_TEST_MODE=true</code> on isolated staging, and protecting <code>k6/</code> threshold files via GitHub branch rulesets (<a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1</a>).</p></div>

<div class="callout ok"><p><strong>🎯 Project Milestone 3 — Done when:</strong></p><ul><li><code>k6/m3-suite.js</code> passes syntax/review checks with zero Node-only APIs, zero hardcoded passwords, <code>SharedArray</code> synthetic data, per-VU auth + refresh, custom metrics (separating <code>409</code> conflicts from <code>201</code> success Rate/Trend), normalized tags, <code>sleep()</code> outside <code>group()</code>, <code>{expected_response:true}</code> + <code>count</code> + <code>abortOnFail</code> thresholds, and idempotent <code>teardown()</code>.</li><li>All three verification scripts in <code>chay/perf-3-6-lab/</code> run cleanly on your machine and prove BEFORE &rarr; FIX 1..FIX 4 (1 change/step), real <code>/bin/bash</code> <code>pipefail</code> catching exit <code>99</code>, and <code>0</code> leftover test rows.</li><li><code>docs/m3-k6-audit-and-hygiene.md</code>, <code>manifests/m3-k6-audit-report.json</code>, and updated <code>perf-log.md</code> are committed and tagged <code>milestone-3</code>.</li></ul></div>

<h3>How companies do this</h3>
<p>Engineering teams running k6 in production workflows treat load-test code with the same discipline as application code:</p>
<ol>
  <li><strong>Versioned <code>tests/perf/</code> folder with PR code review &amp; <code>CODEOWNERS</code>:</strong> Threshold definitions and k6 scripts live right beside backend code so no developer can quietly loosen <code>p(95)&lt;300</code> to <code>p(95)&lt;3000</code> in a PR without SRE/Tech Lead approval.</li>
  <li><strong>Mandatory dry-run &amp; red-gate verification:</strong> Before trusting a new CI k6 job, engineers intentionally break one threshold to confirm the pipeline turns <strong>red</strong> (exit <code>99</code>, not silently swallowed by <code>| tee</code> or <code>|| true</code>) and uploads <code>k6-summary.json</code> via <code>if: always()</code>.</li>
  <li><strong>Dedicated synthetic test-user pools + secrets vault:</strong> Staging seeds thousands of <code>@*.test</code> accounts marked <code>is_load_test = TRUE</code>, injects credentials solely through CI Secrets (<code>__ENV</code>), and routes email/storage to sandboxes so staging load tests never touch real customer data or external quotas.</li>
  <li><strong>Tag taxonomy &amp; cardinality budget:</strong> Teams standardize a short allow-list of custom tags (<code>endpoint</code>, <code>flow</code>, <code>name</code>) and ban raw IDs, UUIDs, or user emails in tags before wiring k6 into Prometheus/Grafana (covered in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-4-xuat-so-lieu">Lesson 4.4</a>).</li>
  <li><strong>Two-layer hygiene (<code>teardown()</code> + scheduled sweeper):</strong> Every load run cleans its own <code>run_id</code> in <code>teardown()</code>, and a nightly staging cron sweeps orphaned <code>is_load_test = TRUE</code> rows from crashed CI jobs so staging databases never silently bloat across sprints.</li>
</ol>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] &ldquo;In k6, our <code>check()</code> rate dropped to 85%, yet GitHub Actions passed with exit code 0. Why did that happen and how do you fix it?&rdquo;</strong><br/>
    <em>Sample answer:</em> By design, <code>check()</code> only records pass/fail ratios and <em>never</em> fails a k6 run on its own — without <code>options.thresholds</code>, k6 still exits <code>0</code>. Fix it by adding <code>thresholds: { checks: [&#39;rate&gt;0.99&#39;] }</code> (which makes k6 exit <code>99</code> on breach), guarding <code>res.json()</code> inside <code>try/catch</code> so <code>502</code>/<code>503</code> HTML does not throw uncaught exceptions, and ensuring the CI shell uses <code>set -o pipefail</code> if piping output to <code>tee</code>.<br/>
    <em>Follow-up &ldquo;Why?&rdquo;:</em> &ldquo;Why doesn&rsquo;t k6 abort on the very first failed <code>check()</code> like <code>expect()</code> in Vitest?&rdquo; — Because under load, 0.1% transient failures may be within your SLO error budget; you want the full statistical distribution across thousands of requests, then evaluate pass/fail via thresholds.<br/>
    <em>Common mistake:</em> Saying &ldquo;wrap <code>check()</code> in <code>throw new Error()</code>&rdquo; (an uncaught error inside <code>default()</code> only aborts that iteration and does not even guarantee exit code <code>107</code>).</li>
  <li><strong>[1–2 years] &ldquo;Our k6 run showed global <code>http_req_duration p(95) = 14 ms</code>, yet customers complain checkout takes over 100 ms and fails 25% of the time. What two k6 mistakes hid this?&rdquo;</strong><br/>
    <em>Sample answer:</em> First, <strong>blended traffic &amp; fast-error masking</strong>: 95%+ fast reads plus fast 1 ms <code>503</code> errors drag global <code>p(95)</code> down to 14 ms, hiding a slow 4% checkout route (in our lab, <code>booking_create</code> was <code>114.6 ms</code>!). Fix it with per-endpoint tags and <code>{endpoint:booking_create,expected_response:true}</code> thresholds (or a dedicated <code>201</code>-only <code>Trend</code> if <code>409</code> is marked expected) plus a minimum <code>count</code> guard. Second, <strong>Soft HTTP 200</strong>: <code>http_req_failed</code> treats HTTP <code>200 { ok: false }</code> as a success; you must track business success in a custom <code>Rate</code> metric and gate it in <code>thresholds</code>.<br/>
    <em>Follow-up &ldquo;Why?&rdquo;:</em> &ldquo;What if <code>report_export</code> shows <code>http_req_duration = 33 ms</code> while <code>http_req_waiting = 6 ms</code>?&rdquo; — Most time (~27 ms) was spent in <code>http_req_receiving</code> downloading a huge unpaginated payload (check <code>data_received</code> per request and whether the endpoint streams/chunks rows before blaming SQL).<br/>
    <em>Common mistake:</em> Lowering the global <code>http_req_duration</code> threshold instead of splitting thresholds per tagged endpoint.</li>
  <li><strong>[1–2 years] &ldquo;Why did our 50-VU authenticated k6 test either max out server CPU during login OR fail 85% of requests with HTTP 429, and how do you architect auth + CSV data cleanly?&rdquo;</strong><br/>
    <em>Sample answer:</em> Calling <code>POST /api/auth/login</code> inside <code>default()</code> runs slow password hashing (<code>scrypt</code>/<code>bcrypt</code>) on every iteration, turning the test into a login-CPU benchmark instead of testing business APIs. Moving to 1 shared token in <code>setup()</code> fixes login CPU but funnels all VUs through one user ID, triggering per-user rate limits (<code>429</code> — <code>151/176</code> in our lab) or hot-row contention. The clean pattern is loading synthetic <code>@*.test</code> accounts once via <code>SharedArray</code>, assigning one account per VU deterministically (<code>exec.vu.idInTest - 1</code>), caching each VU&rsquo;s JWT in module-level per-VU variables, and proactively refreshing before JWT expiry.<br/>
    <em>Follow-up &ldquo;Why?&rdquo;:</em> &ldquo;Why not collect created booking IDs into <code>data.ids.push(id)</code> inside <code>default()</code> so <code>teardown(data)</code> can delete them?&rdquo; — Because k6 gives every VU its own isolated JSON-cloned copy of <code>setup()</code>&rsquo;s return value; mutations in <code>default()</code> are invisible to other VUs and to <code>teardown()</code>. Generate a <code>runId</code> in <code>setup()</code>, stamp writes with it, and run an idempotent <code>DELETE /api/test-runs/:runId</code> in <code>teardown()</code>.<br/>
    <em>Common mistake:</em> Returning a 50,000-row parsed array from <code>setup()</code> (k6 duplicates it into every VU&rsquo;s heap, defeating <code>SharedArray</code>!).</li>
  <li><strong>[3+ years] &ldquo;Walk through how you wire k6 thresholds, <code>abortOnFail</code>, tag cardinality, and staging data hygiene into a team&rsquo;s CI/CD pipeline.&rdquo;</strong><br/>
    <em>Sample answer:</em> Keep two threshold tiers: tight SLO thresholds without <code>abortOnFail</code> (so CI fails with exit <code>99</code> while preserving full distribution data) and looser safety-cutoff thresholds with <code>abortOnFail: true</code> + <code>delayAbortEval</code> (skipping cold-start warm-up while aborting real outages early and still running <code>teardown()</code>). Enforce minimum <code>http_reqs{endpoint:...}</code> <code>count</code> guards so tag typos cannot pass with 0 samples. Normalize dynamic URLs via <code>http.url</code> / <code>tags.name</code> so cardinality stays bounded (e.g. 4 series instead of hundreds/thousands). Run k6 under <code>set -euo pipefail</code>, upload <code>--summary-export</code> with <code>if: always()</code>, enforce <code>LOAD_TEST_MODE=true</code> + synthetic accounts + sandboxed external services, and back <code>teardown()</code> with a scheduled staging cleanup cron.<br/>
    <em>Follow-up &ldquo;Why?&rdquo;:</em> &ldquo;If <code>abortOnFail</code> triggers mid-run, does k6 exit <code>108</code> or <code>99</code>, and does <code>teardown()</code> still execute?&rdquo; — It exits <strong><code>99</code></strong> (<code>ThresholdsHaveFailed</code>, whereas <code>108</code> is explicit <code>exec.test.abort()</code>) and <code>teardown()</code> still executes so cleanup runs safely.<br/>
    <em>Common mistake:</em> Using <code>|| true</code> to allow artifact upload after k6 fails — that erases exit code <code>99</code> and turns the CI job green; use the CI step&rsquo;s <code>if: always()</code> instead.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run the starter <code>node chay/perf-3-6-lab/01-naive-k6-audit-starter.mjs</code>. Record how <code>global p(95) = 17.95 ms</code> (because bookings are only <code>24/600 = 4.0%</code> &lt; 5% tail) and <code>exit_code = 0</code> hid <code>96</code> per-iteration logins, <code>10</code> HTML <code>503</code> parse errors on <code>GET /api/rooms</code> (<code>1.67%</code> of total), <code>6/24</code> Soft HTTP 200 booking failures, <code>387</code> unbounded URL series, <code>86.43 ms</code> group inflation, and <code>18</code> leftover DB rows.</li>
<li>Run the full reference solution <code>node chay/perf-3-6-lab/02-chapter3-complete-suite-solution.mjs</code>. Trace all 5 stages: <code>403</code> real-account guardrail &amp; Strategy C (<code>21.5 ms</code> vs. Strategy A <code>45.2 ms</code> &amp; Strategy B <code>151</code> <code>429</code>s), Stage 2 Golden Rule 1 change/step (<code>2A</code> sleep-in-group FAIL &rarr; <code>2B</code> BEFORE &rarr; <code>2C</code> FIX 1 paginate cutting <code>Browse Rooms</code> <code>112.4 &rarr; 34.6 ms</code> &rarr; <code>2D</code> FIX 2 removing <code>503</code> &rarr; <code>2E</code> FIX 3 fixing Soft 200 while exit stays <code>99</code> &rarr; <code>2F</code> FIX 4 lowering simulated booking wait <code>110 &rarr; 12 ms</code> so request <code>p(95)</code> drops <code>114.7 &rarr; 15.5 ms</code> and exit flips <code>0</code>), Stage 3 simulated <code>abortOnFail</code> saving <code>78.2%</code> outage requests + <code>delayAbortEval</code>, and Stage 4 idempotent SQLite <code>teardown()</code> shrinking the DB file from <code>1180.0 &rarr; 80.0 kB</code>.</li>
<li>Run the independent cross-check <code>node chay/perf-3-6-lab/03-ci-exitcode-sharedarray-and-ab.mjs</code> (requires <code>/bin/bash</code> and <code>/usr/sbin/ab</code>). Observe <code>SharedArray</code> cutting RSS <code>1.90&times;</code> across 12 workers, real <code>/bin/bash</code> <code>| tee</code> without <code>pipefail</code> swallowing exit <code>99</code> into <code>0</code>, and <code>ab</code> reporting <code>29,832.62 RPS / Failed=0</code> on a broken booking API.</li>
<li>Hands-on experiment: in <code>02-chapter3-complete-suite-solution.mjs</code>, tighten <code>BOOKING_P95_SLO_MS</code> from <code>50.0</code> to <code>10.0</code> (or lower <code>WARMUP_DELAY_EVAL_MS</code> from <code>1400</code> to <code>200</code>) and re-run to verify that Stage 2F (or Stage 3 C2) flips from <code>exit=0 (PASS)</code> to <code>exit=99 (FAIL)</code> — proving your gate really turns red when SLOs break (then restore the original values).</li>
<li>Commit <code>k6/m3-suite.js</code>, <code>k6/data/test-users.csv</code>, <code>docs/m3-k6-audit-and-hygiene.md</code>, <code>manifests/m3-k6-audit-report.json</code>, and your updated <code>perf-log.md</code> in your course project repository under Git tag <code>milestone-3</code>.</li>
</ol>
<pre><code class="language-bash">node chay/perf-3-6-lab/01-naive-k6-audit-starter.mjs
node chay/perf-3-6-lab/02-chapter3-complete-suite-solution.mjs
node chay/perf-3-6-lab/03-ci-exitcode-sharedarray-and-ab.mjs</code></pre>
<p><strong>Done when:</strong> All three scripts exit with code <code>0</code> on your machine; <code>02-chapter3-complete-suite-solution.mjs</code> prints <code>2B..2E =&gt; Simulated k6 Exit Code : 99 (FAIL)</code>, <code>2F =&gt; Simulated k6 Exit Code : 0 (PASS)</code>, <code>teardown() #2 =&gt; deletedRows=0 (idempotent!)</code>, and <code>"overall_verdict": "PASS"</code>; <code>03-ci-exitcode-sharedarray-and-ab.mjs</code> prints <code>Real bash | tee WITH set -o pipefail =&gt; $?=99 (CAUGHT!)</code>; and your project repo is tagged <code>milestone-3</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">k6 4-phase lifecycle</span><span class="v"><code>init</code> (once per VU + validation, no HTTP) &rarr; <code>setup()</code> (once, returns cloned <code>data</code>) &rarr; <code>default(data)</code> (loops per VU) &rarr; <code>teardown(data)</code> (once at end, even after <code>abortOnFail</code>).</span></div>
  <div class="kv"><span class="k"><code>check()</code> vs. <code>thresholds</code></span><span class="v"><code>check()</code> only records pass/fail ratios and exits <code>0</code>; <code>thresholds</code> turn metrics into automated PASS (<code>0</code>) / FAIL (<code>99</code>) CI gates.</span></div>
  <div class="kv"><span class="k"><code>expected_response:true</code></span><span class="v">Built-in k6 sub-metric tag filtering out unexpected <code>4xx</code>/<code>5xx</code> errors; if <code>409</code> is marked expected via <code>expectedStatuses(201, 409)</code>, track <code>201</code> latency in a separate <code>Trend</code> so fast <code>409</code>s cannot dilute it.</span></div>
  <div class="kv"><span class="k"><code>abortOnFail</code> &amp; <code>delayAbortEval</code></span><span class="v">Circuit-breaker threshold options that stop a failing test early (still running <code>teardown()</code> and exiting <code>99</code>) after skipping an initial warm-up window.</span></div>
  <div class="kv"><span class="k"><code>http_req_waiting</code> vs. <code>receiving</code></span><span class="v"><code>waiting</code> (TTFB) measures server/DB think time until byte 1; <code>receiving</code> measures downloading the response body (spiking on huge unpaginated payloads).</span></div>
  <div class="kv"><span class="k">Tag cardinality &amp; <code>group()</code></span><span class="v">Bounding unique tag values via normalized <code>name</code>/<code>http.url</code> prevents RAM blowups; keeping <code>sleep()</code> outside <code>group()</code> keeps <code>group_duration{group:::Name}</code> honest.</span></div>
  <div class="kv"><span class="k"><code>SharedArray</code> &amp; per-VU JWT cache</span><span class="v">Loading CSV once in <code>init</code> cuts RAM from <code>O(VU &times; rows)</code> to <code>O(rows)</code>; caching + proactively refreshing each VU&rsquo;s token avoids both <code>scrypt</code> storms and shared-account <code>429</code>s.</span></div>
  <div class="kv"><span class="k">Idempotent <code>run_id</code> cleanup</span><span class="v">Stamping test writes with <code>setup()</code>&rsquo;s <code>runId</code> and deleting only <code>is_load_test = TRUE</code> rows in <code>teardown()</code> so repeated calls are safe and staging stays clean.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A naive k6-style script without thresholds exited <code>0</code> with <code>global p(95) = 17.95 ms</code> (mainly because bookings were only <code>24/600 = 4.0%</code> &lt; 5% tail) while hiding seven Chapter 3 defects — including <code>96</code> per-iteration <code>scrypt</code> logins, <code>10</code> HTML <code>503</code> parse crashes on <code>GET /api/rooms</code> (<code>1.67%</code> of total), <code>6/24</code> Soft HTTP 200 booking failures, <code>387</code> unbounded URL series, inflated <code>group_duration</code>, and <code>18</code> leftover DB rows.</li>
  <li>Enforce synthetic <code>@labflow.test</code> accounts (<code>403</code> on real emails), cache one JWT per VU with proactive refresh before expiry (cutting <code>iter_p95</code> <code>2.1&times;</code> from <code>45.2 &rarr; 21.5 ms</code> with <code>0</code> <code>429</code>s and <code>0</code> <code>401</code>s vs. <code>151</code> <code>429</code>s on 1 shared token), and load large CSVs once via <code>SharedArray</code> with deterministic indexing (<code>1.90&times;</code> lower RSS across 12 V8 workers, <code>0</code> duplicate picks).</li>
  <li>Never trust global unfiltered <code>http_req_duration p(95)</code>: in Stage 2B/2E, global <code>p(95)</code> looked green (<code>14.5 ms</code> and <code>2.8 ms</code>) while tagged <code>booking_create</code> was still <code>114.6 ms</code> / <code>114.7 ms</code>! Pair normalized endpoint tags with <code>{expected_response:true}</code>, custom <code>Counter/Gauge/Rate/Trend</code> metrics (separating expected <code>409</code> conflicts from <code>201</code> success Rate/Trend), minimum sample <code>count</code> guards, and <code>sleep()</code> strictly outside <code>group()</code>.</li>
  <li>Apply the Golden Rule strictly one change at a time: <code>FIX 1</code> paginated <code>report_export</code> (<code>98.3 MB &rarr; 6.4 kB</code>, <code>receiving 27.33 &rarr; 0.01 ms</code>, which alone also cut <code>Browse Rooms</code> <code>112.4 &rarr; 34.6 ms</code>); <code>FIX 2</code> removed <code>503</code>s (<code>6.18% &rarr; 0.00%</code>); <code>FIX 3</code> fixed Soft HTTP 200 (<code>75% &rarr; 100%</code>) while exit stayed <code>99</code>; and <code>FIX 4</code> cut the simulated booking wait (<code>setTimeout 110 &rarr; 12 ms</code>), dropping <code>booking_create</code> request <code>p(95)</code> from <code>114.7 &rarr; 15.5 ms</code> and flipping exit to <code>0</code>.</li>
  <li>Use <code>abortOnFail</code> + <code>delayAbortEval</code> in k6 (illustrated via Stage 3&rsquo;s <code>setInterval</code> simulation: <code>78.2%</code> fewer outage requests while keeping <code>teardown()</code> alive and avoiding cold-start false aborts), always enable <code>set -o pipefail</code> when piping to <code>| tee</code> (verified in real <code>/bin/bash</code>), and remember that closed-model <code>vus/duration</code> + single shared-process runs require warm-up, repeated runs, process separation, and Chapter 4.1 arrival-rate scenarios before production sign-off.</li>
  <li>Keep staging spotless with <code>run_id</code> stamped in <code>setup()</code> and idempotent <code>DELETE /api/test-runs/:runId</code> + <code>VACUUM</code> on SQLite (<code>1180.0 &rarr; 80.0 kB</code>, <code>200 &rarr; 200</code> real rows preserved, <code>400</code> on malformed IDs; on PostgreSQL, restore a snapshot/template for physically identical baselines), then lock Project Milestone 3 under Git tag <code>milestone-3</code> before advancing to Chapter 4.</li>
</ul>

<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Official Documentation</span><span class="lc-sub">Primary reference for lifecycle, checks, thresholds, abortOnFail, custom metrics, tags, groups, SharedArray, and exit codes.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Alerting on SLOs</span><span class="lc-sub">How engineering teams turn service-level objectives and error budgets into objective pass/fail gates.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Apache HTTP Server — ab (ApacheBench)</span><span class="lc-sub">Official reference for the single-endpoint closed-model tool cross-checked in Part C of 03-ci-exitcode-sharedarray-and-ab.mjs.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Reference for DELETE ... USING and VACUUM ANALYZE when running Milestone 3 cleanup on PostgreSQL staging.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Postmortem (18/11/2025)</span><span class="lc-sub">Real-world lesson on bounding internal generated data growth and maintaining global safety kill-switches.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Database Outage Postmortem (31/01/2017)</span><span class="lc-sub">Why destructive database cleanup commands require strict format validation, scoping, and tested backups.</span></span>
</a>
<div class="note-ct"><p><strong>Next up:</strong> Lock in everything from Chapter 3 with the 8-question scenario check in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-7-quiz">Quiz 3.7</a>, then upgrade your Milestone 3 k6 script from simple <code>vus/duration</code> to open-model arrival-rate scenarios and multi-flow mixes in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Lesson 4.1</a>.</p></div>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Lab 3.6 &amp; Mốc dự án 3 · Bộ kịch bản k6 chuẩn sản xuất từ đầu tới cuối</span>
<h2>Kiểm toán kịch bản k6 xanh giả, dựng lại bộ đo gắn tag, dữ liệu sạch &amp; cổng CI, và hoàn thành Mốc dự án 3</h2>
<p class="lead">Bài lab này gom trọn năm bài học của Chương 3 vào một phiếu việc kỹ thuật giống hệt khi đi làm: vạch trần bảy lỗi kịch bản k6 ẩn sau báo cáo &ldquo;mã thoát 0&rdquo; trên LabFlow v3.0, dựng lại trọn vòng đời (<code>init &rarr; setup &rarr; default &rarr; teardown</code>) có bộ nhớ đệm JWT theo từng người dùng ảo (VU — Virtual User) kèm làm mới chủ động, rào chắn tài khoản test giả lập, 4 kiểu chỉ số tự định nghĩa, nhãn (tag) chuẩn hoá theo tuyến đường (endpoint), đặt <code>group()</code>/<code>sleep()</code> đúng chỗ, ngưỡng (threshold) nhiều tầng + cầu dao dừng sớm (<code>abortOnFail</code>/<code>delayAbortEval</code>) và dọn dữ liệu bất biến theo <code>run_id</code>, kiểm chéo bộ nhớ <code>SharedArray</code>, mã thoát <code>/bin/bash</code> <code>pipefail</code> và <code>ab</code>, rồi chốt Mốc dự án 3.</p>

<div class="callout ok"><p><strong>🧭 Tổng hợp trọn Chương 3:</strong> Bài lab nối liền cả 5 kỹ năng của Chương 3 — <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-1-gioi-thieu">3.1 k6 trong bối cảnh</a> (lõi Go đa luồng + máy ảo JS tách biệt từng VU, vì sao <code>ab</code> một URL hay cho xanh giả), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-2-script-dau">3.2 Kịch bản đầu tiên &amp; vòng đời</a> (<code>init/setup/default/teardown</code>, tính cô lập <code>data</code> giữa các VU, <code>check()</code> thoát <code>0</code> nếu thiếu ngưỡng, rào chắn <code>res.json()</code>, <code>sleep()</code> tính bằng giây có dao động ngẫu nhiên), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">3.3 Threshold &amp; cổng CI</a> (<code>{expected_response:true}</code> chống Bẫy lỗi trả nhanh, <code>expectedStatuses</code>, ngưỡng số mẫu tối thiểu, <code>abortOnFail</code> + <code>delayAbortEval</code>, mã thoát <code>0/99/107/108</code> và <code>set -o pipefail</code>), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-4-metric-tag">3.4 Chỉ số, tag &amp; group</a> (<code>http_req_waiting</code> so với <code>http_req_receiving</code>, <code>Counter/Gauge/Rate/Trend</code>, gắn tag theo endpoint, chuẩn hoá URL chống nổ lực lượng nhãn, để <code>sleep()</code> ngoài <code>group()</code>), và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-5-auth-data">3.5 Luồng đăng nhập &amp; dữ liệu test</a> (cache + làm mới token theo VU, <code>SharedArray</code> + chỉ số CSV xác định, rào chắn <code>@labflow.test</code>, dọn <code>run_id</code> bất biến trong <code>teardown()</code>).</p></div>

<div class="callout ok"><p>↪ Đã học ở các khoá nền (xem lại nhanh nếu cần): <a href="/courses/api-design/learn?lessonSlug=api-0-1-http">Thiết kế API 0.1</a> &amp; <a href="/courses/api-design/learn?lessonSlug=api-1-3-status">1.3</a> (phản hồi HTTP và mã trạng thái), <a href="/courses/testing/learn?lessonSlug=tst-1-1-cau-truc">Kiểm thử 1.1</a> &amp; <a href="/courses/testing/learn?lessonSlug=tst-4-4-co-lap">4.4</a> (khẳng định và cô lập dữ liệu), <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-1-bon-loai-chi-so">Quan sát &amp; Giám sát 4.1</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-4-luc-luong-nhan">4.4</a> &amp; <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">9.3</a> (4 loại chỉ số, lực lượng nhãn, SLO), <a href="/courses/linux-bash/learn?lessonSlug=lnx-6-4-ma-thoat-dieu-kien">Linux/Bash 6.4</a> &amp; <a href="/courses/github-actions/learn?lessonSlug=ga-2-4-buoc-ma-thoat">GitHub Actions 2.4</a> (mã thoát shell và cổng CI), <a href="/courses/web-security/learn?lessonSlug=sec-4-1-mat-khau">Bảo mật Web 4.1</a> &amp; <a href="/courses/web-security/learn?lessonSlug=sec-4-3-jwt">4.3</a> (băm mật khẩu chậm và JWT), và <a href="/courses/authentication/learn?lessonSlug=auth-11-1-bi-mat">Xác thực 11.1</a> (tách bí mật khỏi Git). Ở đây ta ghép tất cả vào một bộ kiểm thử tải k6 trung thực.</p></div>

<h3>1. Bối cảnh và yêu cầu công việc thực tế</h3>
<p>Sau khi khoá Bản cam kết kiểm thử (Test Charter) ở Mốc 2 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-6-lab">Lab 2.6</a>), nhóm đồ án <strong>SWP391</strong> hoặc đội backend thực tập (OJT) của bạn đưa Grafana k6 vào <strong>LabFlow v3.0</strong> (có cơ sở dữ liệu ghi tệp thật trên đĩa, băm mật khẩu <code>crypto.scrypt</code> thật, JWT ký HMAC-SHA256, giới hạn tần suất đặt phòng theo từng tài khoản, và thêm tuyến xuất báo cáo <code>GET /api/reports/export</code>). Một bạn cùng nhóm đẩy kịch bản k6 đầu tay lên và nhắn trên Slack: <em>&ldquo;k6 chạy xong sạch sẽ, mã thoát 0! <code>http_req_duration p(95)</code> toàn cục có 17,95 ms (&lt; 100 ms) và <code>checks</code> đạt 98,02% — gộp (merge) vào nhánh <code>main</code> luôn nhé!&rdquo;</em></p>
<p>Tech Lead chặn PR lại và giao bạn phiếu việc <strong>PERF-306</strong>: <em>&ldquo;Kịch bản thoát mã 0 khi chưa đặt ngưỡng (threshold) chẳng chứng minh được gì. Hãy kiểm toán toàn bộ lỗi Chương 3 trong kịch bản đó trên LabFlow v3.0, dựng lại trọn bộ đo có xác thực, gắn tag, tự dọn dữ liệu cùng kịch bản k6 chuẩn sản xuất (<code>k6/labflow-m3-suite.js</code>), sửa từng lỗi API đúng từng thay đổi một theo Luật vàng, kiểm chéo bộ nhớ <code>SharedArray</code>, hành vi <code>pipefail</code> thật của <code>/bin/bash</code> và <code>ab</code>, rồi chốt thẻ Git <code>milestone-3</code>.&rdquo;</em></p>
<p>Hãy liên tưởng bài lab này như <strong>kiểm tra lại tờ biên bản tổng duyệt ngày khai trương của một quán phở giờ trưa</strong>. Bạn cùng nhóm trộn chung lượt phục vụ phát thực đơn (80% lượt đọc siêu nhanh) với chỉ 4% lượt gọi phở chậm (cộng thêm một số lượt từ chối ngay cửa <code>503</code> trả nhanh) để tuyên bố &ldquo;95% khách chờ dưới 18 giây&rdquo;; bắt khách quen nào cũng phải xuất trình lại căn cước trước mỗi lần gọi thêm quẩy (gọi <code>scrypt</code> ngay trong <code>default()</code>); bấm đồng hồ đo thời gian nấu phở nhưng lại tính gộp cả lúc khách ngồi nói chuyện (đặt <code>sleep()</code> bên trong <code>group()</code>); chẳng thèm nhìn quầy bếp nơi cứ 4 bát có 1 bát mang ra chỉ có nước trong (lỗi mềm Soft HTTP 200); dán một mã nhãn riêng cho từng số seri bát (nổ lực lượng nhãn); ăn xong bỏ nguyên đống bát bẩn lại quán (không có <code>teardown()</code>); và dán băng keo che chuông báo cháy để biên bản lúc nào cũng đóng dấu &ldquo;ĐẠT&rdquo; (<code>exit 0</code>).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chặng 1 · Kiểm toán &amp; Auth</span><span class="lz-t">Vạch 7 lỗi &amp; sửa đăng nhập (3.2 &amp; 3.5)</span><span class="lz-d">Chạy mã khởi đầu để thấy mã thoát <code>0</code> xanh giả, bật rào chắn <code>@labflow.test</code> (<code>403</code> với email thật), đối chiếu đăng nhập mỗi vòng vs 1 token chung (bẫy <code>429</code>) vs cache theo VU + làm mới JWT chủ động.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 2 · Chỉ số &amp; Tag</span><span class="lz-t">Tách pha, tag, group &amp; Luật vàng (3.2–3.4)</span><span class="lz-d">Chứng minh <code>sleep()</code> trong <code>group()</code> làm trượt oan, bóc trần <code>p(95)</code> toàn cục xanh giả + <code>receiving</code> phình 16 MB + <code>503</code> + Soft 200, rồi tách riêng <code>FIX 1</code> (phân trang), <code>FIX 2</code> (bỏ <code>503</code>), <code>FIX 3</code> (sửa Soft 200) và <code>FIX 4</code> (hạ thời gian chờ đặt phòng mô phỏng) đúng từng thay đổi một tới khi mã thoát lật <code>99 &rarr; 0</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 3 · Cầu dao dừng sớm</span><span class="lz-t">Mô phỏng <code>abortOnFail</code> &amp; <code>delayAbortEval</code> (3.3)</span><span class="lz-d">Minh hoạ bằng vòng lặp kiểm tra định kỳ trong Node cách dừng sớm cắt lưu lượng thừa khi hệ thống sập mà vẫn chạy <code>teardown()</code>, và cách <code>delayAbortEval</code> tránh cắt nhầm lúc khởi động nguội.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 4 · Giữ staging sạch</span><span class="lz-t"><code>teardown()</code> bất biến + <code>VACUUM</code> (3.5)</span><span class="lz-d">Đóng dấu <code>run_id</code> từ <code>setup()</code> lên mọi bản ghi ghi mới, xoá riêng dòng test trong <code>teardown()</code>, chứng minh gọi lại trả <code>0</code> dòng (bất biến) và chặn <code>runId</code> sai định dạng bằng <code>400</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 5 · Kiểm chéo &amp; M3</span><span class="lz-t"><code>SharedArray</code>, <code>bash pipefail</code>, <code>ab</code> &amp; Mốc 3</span><span class="lz-d">Đo thật mức giảm RAM trên nhiều luồng V8 + chỉ số CSV xác định, chứng minh <code>/bin/bash</code> thật với <code>| tee</code> nuốt mã <code>99</code> khi thiếu <code>pipefail</code>, kiểm chéo <code>ab</code> và hoàn thiện <code>k6/labflow-m3-suite.js</code>.</span></div>
</div>

<h3>2. Yêu cầu bắt buộc</h3>
<p>Hãy tự giải quyết <strong>năm yêu cầu đánh số</strong> dưới đây trước khi đọc lời giải tham khảo:</p>
<ol>
  <li><strong>Vạch trần trọn 7 lỗi Chương 3 trong mã khởi đầu:</strong> Chạy <code>chay/perf-3-6-lab/01-naive-k6-audit-starter.mjs</code> và giải thích vì sao từng lỗi tạo ra kết quả &ldquo;thoát mã 0&rdquo; giả tạo: (1) gọi đăng nhập <code>scrypt</code> trong <code>default()</code> và không có <code>teardown()</code>, (2) <code>check()</code> trượt + <code>JSON.parse</code> trần văng <code>SyntaxError</code> khi gặp trang HTML <code>503</code> nhưng vẫn thoát <code>0</code>, (3) <code>POST /api/bookings</code> chỉ chiếm <code>24/600 = 4,0%</code> (dưới đuôi 5% của <code>p(95)</code>), bị 80% lượt đọc nhanh cùng các lượt <code>503</code> trả nhanh trên <code>GET /api/rooms</code> pha loãng nên giấu luôn đặt phòng chậm và lỗi mềm Soft HTTP 200, (4) URL động làm nổ lực lượng nhãn và bỏ qua hoàn toàn <code>/api/reports/export</code>, (5) đặt <code>sleep()</code> bên trong <code>group(&#39;Browse Rooms&#39;)</code>, (6) dùng email thật <code>cuong@fpt.edu.vn</code> + bỏ lại rác trong CSDL, và (7) thiếu cổng ngưỡng/<code>pipefail</code> nên CI không thấy mã thoát <code>99</code>.</li>
  <li><strong>Bật rào chắn tài khoản và sửa luồng xác thực (3.2 &amp; 3.5):</strong> Xác minh API chặn email không phải miền test (<code>cuong@fpt.edu.vn &rarr; HTTP 403</code>) và cho phép <code>@labflow.test</code> (<code>HTTP 200</code>). Đo Chiến lược A (đăng nhập mỗi vòng), Chiến lược B (1 token dùng chung dính giới hạn tần suất <code>429</code>), Chiến lược C (cache token theo từng VU), và lượt soak TTL ngắn chứng minh làm mới chủ động (proactive refresh) triệt tiêu lỗi <code>401</code> hết hạn.</li>
  <li><strong>Dựng trọn bộ chỉ số, tag, group và sửa đúng Luật vàng (3.2–3.4):</strong> Minh hoạ tính cô lập dữ liệu <code>setup()</code> giữa các VU, đặt <code>sleep()</code> ngoài <code>group()</code>, chuẩn hoá URL động thành tên tag cố định (<code>4</code> chuỗi thay vì <code>579</code>), tách <code>http_req_waiting</code> (thời gian chờ byte đầu — TTFB) khỏi <code>http_req_receiving</code> (thời gian tải thân phản hồi) trên <code>GET /api/reports/export</code>, đo đủ 4 loại chỉ số tự định nghĩa (<code>Counter</code>, <code>Gauge</code>, <code>Rate</code>, <code>Trend</code>), áp ngưỡng gắn tag có <code>{expected_response:true}</code> + số mẫu tối thiểu (<code>n &gt;= 30</code>) + tách gọn xung đột <code>409</code>, và áp đúng từng thay đổi một <code>FIX 1</code> (phân trang export), <code>FIX 2</code> (bỏ <code>503</code>), <code>FIX 3</code> (sửa Soft 200) rồi <code>FIX 4</code> (hạ chờ đặt phòng mô phỏng) (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-9-bat-dau-hoc-xong">Luật vàng, Bài 0.9</a>).</li>
  <li><strong>Minh hoạ <code>abortOnFail</code> + <code>delayAbortEval</code> và kiểm chứng <code>teardown()</code> bất biến (3.3 &amp; 3.5):</strong> Mô phỏng cách <code>abortOnFail</code> cắt sớm lượng yêu cầu vô ích lúc sự cố mà vẫn chạy <code>teardown()</code> và thoát <code>99</code>, cách <code>delayAbortEval</code> tránh cắt nhầm khi khởi động nguội, và kiểm chứng trên SQLite ghi tệp thật rằng <code>DELETE /api/test-runs/:runId</code> + <code>VACUUM</code> đưa tệp CSDL về kích thước/tốc độ gốc, gọi lặp lại trả <code>0</code> dòng (bất biến — idempotent) và từ chối ID sai định dạng bằng <code>400</code>.</li>
  <li><strong>Chạy kiểm chéo độc lập và chốt Mốc dự án 3:</strong> Đo thật bộ nhớ <code>SharedArrayBuffer</code> so với đọc CSV từng VU trên các <code>worker_threads</code> cô lập + chỉ số xác định, kiểm chứng hành vi <code>| tee</code> của <code>/bin/bash</code> thật có/không có <code>set -o pipefail</code> (dùng worker mô phỏng mã thoát k6 <code>0/99/107/108</code>), kiểm chéo với ApacheBench <code>ab</code> thật, rồi viết kịch bản Grafana k6 chuẩn sản xuất và nộp Mốc dự án 3 dưới thẻ Git <code>milestone-3</code>.</li>
</ol>

<div class="callout danger"><p><strong>Nhắc nhở an toàn &amp; pháp lý (bắt buộc):</strong> Mọi kịch bản chạy thật trong bài chỉ trỏ tới <code>127.0.0.1</code> (các cổng <code>19731–19734</code>), có hẹn giờ tự thoát (trừ máy chủ độc lập chạy tương tác), dọn sạch tệp SQLite/CSV tạm trong khối <code>finally</code> và chặn mọi email ngoài <code>@labflow.test</code>. Tuyệt đối không bắn k6 hay <code>ab</code> vào tên miền ngoài, cổng trường học hay máy chủ thật khi chưa có văn bản đồng ý (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>).</p></div>

<h3>3. Mã khởi đầu (chạy thật — chỉ dùng mô-đun có sẵn của Node.js)</h3>
<p>Tệp khởi đầu <code>chay/perf-3-6-lab/01-naive-k6-audit-starter.mjs</code> chạy thẳng trên Node 22+ không cần cài thêm gói (cần Node &ge; 22.13 cho <code>node:sqlite</code> không cần cờ). Kịch bản tự bật LabFlow v3.0 tại <code>127.0.0.1:19731</code> (150 dòng thật trong SQLite, đăng nhập <code>crypto.scrypt</code> thật, trả lỗi <code>503</code> HTML nhanh trên <code>GET /api/rooms</code> khi <code>reqSeq % 8 === 0</code> — lần chạy này phát sinh <code>10</code> lượt <code>503</code> HTML trên <code>GET /api/rooms</code>, tương đương <code>1,67%</code> tổng request, thường rơi quanh ~2% — và <code>POST /api/bookings</code> chậm 130 ms có 25% lỗi mềm Soft HTTP 200) rồi chạy kịch bản lỗi của bạn cùng nhóm:</p>

<pre><code class="language-javascript">// chay/perf-3-6-lab/01-naive-k6-audit-starter.mjs (đoạn trích lõi — tệp đầy đủ nằm ở chay/perf-3-6-lab/)
// Kịch bản ngây thơ của đồng đội phạm liền 7 lỗi Chương 3:
for (let it = 0; it &lt; ITERS_PER_VU; it++) {
  // LỖI 1 &amp; 6: Dùng email thật + mật khẩu cứng + chạy scrypt login ngay trong default() mỗi vòng!
  const loginRes = await sendReq(agent, 'POST', '/api/auth/login', {
    email: 'cuong@fpt.edu.vn', password: 'hardcoded-password-in-git',
  });
  const token = JSON.parse(loginRes.body).token;

  const gStart = performance.now();
  for (let r = 0; r &lt; 5; r++) {
    // LỖI 4: Chuỗi truy vấn nonce động làm nổ lực lượng nhãn URL!
    const p = r === 0 ? '/api/rooms' : &#96;/api/rooms/&#36;{roomId}?nonce=&#36;{vuIdx}-&#36;{it}-&#36;{r}&#96;;
    const res = await sendReq(agent, 'GET', p, null, token);
    // LỖI 2: JSON.parse trần gặp HTML 503 sẽ văng SyntaxError; check() KHÔNG có threshold!
    try { const j = JSON.parse(res.body); if (res.status === 200 &amp;&amp; j.ok) checksPassed++; }
    catch { unguardedParseErrors++; }
  }
  await new Promise((r) =&gt; setTimeout(r, 80)); // LỖI 5: đặt sleep() BÊN TRONG group()!
  groupDurationsWithSleep.push(performance.now() - gStart);

  if (it % 4 === 0) {
    // LỖI 3 &amp; 6: Chỉ kiểm mã &lt; 300 (lọt Soft HTTP 200!), không hề dọn dòng rác sau test!
    const bRes = await sendReq(agent, 'POST', '/api/bookings', { roomId: 1, email: 'cuong@fpt.edu.vn' }, token);
    if (bRes.status &gt;= 200 &amp;&amp; bRes.status &lt; 300) checksPassed++;
  }
}</code></pre>

<p>Chạy tệp khởi đầu để tận mắt thấy báo cáo xanh giả và hiện trường sự cố:</p>
<pre><code class="language-bash">node chay/perf-3-6-lab/01-naive-k6-audit-starter.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">=== Lab 3.6 Starter — Teammate's Naive k6-Style Suite on LabFlow v3.0 (127.0.0.1:19731, 1 run) ===
Env: darwin arm64 | Node v26.8.1 | VUs=6 x 16 iters
Naive Summary : http_reqs=600 | http_req_duration p(50)=0.36ms p(95)=17.95ms p(99)=135.02ms
Naive Checks  : checks=98.02% (494/504) | http_req_failed=1.67% | parse_errors=10
Naive Group   : group_duration{group:::Browse Rooms} p(95)=86.43ms (includes 80ms sleep!)
Naive Gate    : NO thresholds configured + global p(95)=17.95ms &lt; 100ms =&gt; k6_equiv_exit_code=0
Naive Verdict : "ALL GREEN — EXIT 0, READY TO MERGE TO MAIN!"
--- Hidden Chapter 3 Crime Scene from /_audit ---
  [Defect 1 - 3.2/3.5 Auth &amp; Lifecycle] logins=96 in default() (burned scrypt CPU on every iter!) | cleanupCalled=0
  [Defect 2 - 3.2 check() &amp; JSON guard] check() failed (98.02%) + 10 unhandled SyntaxErrors on 503 HTML, yet exit_code=0 (no thresholds!)
  [Defect 3 - 3.3 Blended + Fast-503  ] bookings=24/600 (4.0% &lt; 5% tail) + 80% fast reads + 10 fast 503s on /api/rooms (1.67% of total) kept global p(95)=17.95ms while POST /api/bookings took ~130ms &amp; had 6/24 Soft HTTP 200 failures!
  [Defect 4 - 3.4 Tags &amp; Cardinality  ] unique_url_series=387 (unbounded dynamic URLs!) | GET /api/reports/export called=0 times (never tested waiting vs receiving!)
  [Defect 5 - 3.4 group() + sleep()   ] Browse Rooms group_duration inflated to 86.43ms because sleep(80ms) sat inside group()
  [Defect 6 - 3.5 Real Account &amp; Junk ] realAccountUsed=96 times (cuong@fpt.edu.vn!) | leftover_test_rows_in_db=18 (real_rows=150) — zero teardown cleanup!
  [Defect 7 - 3.3 CI Exit Code        ] Without thresholds + set -o pipefail, CI never sees exit code 99!</div>

<p><strong>Nhìn kỹ hiện trường từng dòng:</strong> Nguyên nhân <em>chính</em> khiến <code>p(95) = 17,95 ms</code> bỏ lọt hoàn toàn tuyến đặt phòng <code>~130 ms</code> là do pha loãng lưu lượng: <code>POST /api/bookings</code> chỉ chiếm <strong><code>24/600 = 4,0%</code></strong> tổng số request — thấp hơn hẳn đuôi 5% của <code>p(95)</code> — nên bị <code>480</code> lượt đọc nhanh (80%) và <code>96</code> lượt đăng nhập che khuất! Cộng thêm <code>10</code> lượt <code>503</code> HTML trả nhanh trên <code>GET /api/rooms</code> (<code>1,67%</code> tổng request) gây <code>10</code> lỗi phân tích JSON, <code>checks</code> tụt xuống <code>98,02%</code>, <code>6/24</code> (<code>25%</code>) lượt đặt phòng hỏng âm thầm bằng Soft HTTP 200, <code>387</code> chuỗi URL động làm phình nhãn, <code>96</code> lượt đăng nhập bằng email thật đốt CPU <code>scrypt</code>, và <code>18</code> dòng rác nằm lì trong SQLite — vậy mà kịch bản vẫn thoát mã <code>0</code>!</p>

<h3>4. Gợi ý theo 3 bậc (mở từng bậc một)</h3>
<p>Tự phác thảo giải pháp trước. Kẹt hướng nghĩ mới xem Bậc 1, cần khung kiến trúc xem Bậc 2, gần viết xong mới đối chiếu Bậc 3.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Bậc 1 · Hướng nghĩ</span><span class="lz-v">Đừng vội sửa mã backend — hãy sửa <strong>bộ thước đo và vệ sinh dữ liệu</strong> trước. Đầu tiên bật rào chắn tài khoản <code>@labflow.test</code> và đưa đăng nhập ra khỏi từng vòng lặp vào biến bộ đệm JWT riêng của từng VU (đừng dùng chung 1 token kẻo dính giới hạn tần suất <code>429</code>). Tiếp theo gắn <code>tags: { endpoint, name }</code> cố định cho mọi request, chuyển <code>sleep()</code> ra ngoài <code>group()</code>, và viết <code>thresholds</code> tường minh trên <code>{expected_response:true}</code>, chỉ số <code>Rate</code> nghiệp vụ và số mẫu tối thiểu <code>count</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 2 · Cấu trúc</span><span class="lz-v">Tách bài giải thành 4 chặng: (1) So sánh đăng nhập (mỗi vòng vs 1 token chung vs cache theo VU + làm mới trước khi hết TTL); (2) Vòng Luật vàng nghiêm ngặt trên cổng <code>:19732</code> với 24 lượt đọc nhanh trên mỗi lượt đặt phòng (~4% tổng lưu lượng), cô lập <strong>đúng từng thay đổi một</strong>: <code>FIX 1</code> (chỉ phân trang export), <code>FIX 2</code> (chỉ bỏ <code>503</code>), <code>FIX 3</code> (chỉ sửa Soft 200) và <code>FIX 4</code> (chỉ hạ chờ đặt phòng mô phỏng <code>setTimeout 110 &rarr; 12 ms</code>); (3) Vòng lặp mô phỏng <code>abortOnFail</code> + <code>delayAbortEval</code> tại <code>:19733</code> minh hoạ dừng sớm mà vẫn chạy <code>teardown()</code>; (4) Đo tệp SQLite phình trên đĩa + <code>DELETE /api/test-runs/:runId</code> bất biến + <code>VACUUM</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 3 · Gần lời giải</span><span class="lz-v">Đặt ngưỡng chặt: <code>booking_create</code> <code>req p(95) &lt;= 50 ms</code> VÀ <code>n &gt;= 30</code>, <code>report_export p(95) &lt;= 25 ms</code>, <code>labflow_booking_biz_ok &gt;= 99%</code> (tách xung đột <code>409</code> hợp lệ sang <code>Counter</code> riêng), và <code>group:::Browse Rooms p(95) &lt;= 60 ms</code>. Ở Phần 2 (<code>03-ci-exitcode-sharedarray-and-ab.mjs</code>), tách việc đọc CSV từng VU vs <code>SharedArrayBuffer</code> ra hai tiến trình con sạch gồm 12 <code>worker_threads</code>, gọi <code>/bin/bash -c</code> thật kiểm <code>| tee</code> có/không có <code>set -o pipefail</code>, và gọi <code>/usr/sbin/ab</code> bằng hàm bất đồng bộ <code>execFile</code> (không dùng <code>execFileSync</code> kẻo chặn luôn vòng lặp sự kiện của máy chủ Node trong cùng tiến trình!).</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tin vào mã thoát <code>0</code> của <code>check()</code> hoặc <code>http_req_duration p(95)</code> toàn cục chưa lọc.</strong> Ở Chặng 2B bên dưới, <code>p(95)</code> toàn cục chỉ là <strong><code>14,5 ms</code></strong> (thấp hơn hẳn ngưỡng 50 ms!) vì lượt đặt phòng chỉ chiếm ~4% tổng request trong khi lượt đọc nhanh và lỗi <code>503</code> trả nhanh chiếm phần còn lại — nhưng thực tế tuyến cốt lõi <code>booking_create</code> đang chậm tới <strong><code>114,6 ms</code></strong> kèm <strong><code>25%</code> lỗi mềm Soft HTTP 200</strong>, còn <code>report_export</code> truyền tới <strong><code>98,3 MB</code></strong>! Nặng hơn, ở Phần B bài kiểm chéo, dẫn đầu ra lệnh lỗi qua <code>k6 run ... | tee out.log</code> mà <em>quên</em> <code>set -o pipefail</code> sẽ biến mã thoát <strong><code>99</code></strong> thành <strong><code>0</code></strong>, khiến GitHub Actions hiện tích xanh trên bản phát hành hỏng (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Bài 3.3</a> &amp; <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-4-metric-tag">Bài 3.4</a>).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Sửa đối tượng <code>data</code> từ <code>setup()</code> giữa các VU, dùng chung 1 token cho bài ghi, hoặc nhét <code>sleep()</code> vào trong <code>group()</code>.</strong> Trong k6, mỗi VU nhận một bản sao tách biệt (clone) của đối tượng <code>setup()</code> trả về, nên đẩy ID đặt phòng vào mảng <code>data</code> trong <code>default()</code> sẽ không bao giờ tới được <code>teardown()</code> — hãy sinh <code>runId</code> ngay từ <code>setup()</code>. Dùng chung 1 token cho 8 VU ở Chặng 1 làm <strong><code>151/176</code></strong> lượt đặt phòng bị từ chối với HTTP <code>429</code>, còn đặt <code>sleep(80ms)</code> trong <code>group(&#39;Browse Rooms&#39;)</code> ở Chặng 2A biến một máy chủ khoẻ mạnh (<code>booking p95 = 15,1 ms</code>) thành cú trượt giả <strong><code>117,2 ms</code> FAIL</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-2-script-dau">Bài 3.2</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-4-metric-tag">3.4</a> &amp; <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-5-auth-data">3.5</a>).</p></div>

<h3>5. Bảng tiêu chí chấm điểm (Rubric — tổng 10 điểm)</h3>
<p>Tự chấm trung thực bài làm của bạn theo 5 tiêu chí dưới đây trước khi đánh dấu xong Lab 3.6:</p>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Mức đạt trọn điểm</th><th>Điểm</th></tr>
  </thead>
  <tbody>
    <tr><td>1. Kiểm toán mã khởi đầu &amp; Auth sạch (3.2 &amp; 3.5)</td><td>Chỉ ra đủ 7 lỗi trong <code>01-naive-k6-audit-starter.mjs</code> (gồm lý do booking chỉ chiếm 4% làm loãng <code>p(95)</code>); chứng minh rào chắn <code>403</code> cho email thật; đo đủ 3 chiến lược đăng nhập (vạch bẫy <code>429</code> của 1 token) và chứng minh làm mới chủ động xoá sạch lỗi <code>401</code>.</td><td>2.0</td></tr>
    <tr><td>2. Chỉ số, tag, group &amp; Luật vàng (3.4)</td><td>Minh hoạ cô lập <code>data</code> giữa các VU và chứng minh bẫy <code>sleep()</code> trong <code>group()</code>; chuẩn hoá URL (<code>579 &rarr; 4</code> chuỗi); tách <code>waiting</code> vs <code>receiving</code> trên <code>report_export</code>; dùng đủ 4 chỉ số tự định nghĩa; tách riêng <strong>từng</strong> sửa đổi (<code>FIX 1</code> &rarr; <code>FIX 4</code>, mỗi bước 1 thay đổi) tới khi mã thoát lật <code>99 &rarr; 0</code>.</td><td>2.0</td></tr>
    <tr><td>3. Threshold, <code>abortOnFail</code> &amp; cổng CI (3.3)</td><td>Đặt đủ <code>{expected_response:true}</code> + số mẫu tối thiểu + tách sạch <code>409</code> (<code>Counter</code> riêng + <code>Trend</code> riêng cho <code>201</code>); mô phỏng dừng sớm + <code>delayAbortEval</code>; kiểm chứng <code>/bin/bash</code> thật giữ mã <code>99</code> qua <code>| tee</code> nhờ <code>set -o pipefail</code>.</td><td>2.0</td></tr>
    <tr><td>4. <code>SharedArray</code>, <code>ab</code> &amp; dọn dữ liệu bất biến (3.1 &amp; 3.5)</td><td>Đo giảm RSS/heap thật qua <code>worker_threads</code> + chỉ số CSV xác định (<code>0</code> trùng); chứng minh <code>ab</code> xanh giả vs kiểm tra 2 bước; phục hồi tệp SQLite qua <code>DELETE /api/test-runs/:runId</code> bất biến + <code>VACUUM</code> và chặn ID sai (<code>400</code>).</td><td>2.0</td></tr>
    <tr><td>5. Kịch bản k6 chuẩn &amp; kho Mốc dự án 3</td><td>Viết đủ <code>k6/labflow-m3-suite.js</code> (xử lý <code>409</code> sạch, không import mô-đun Node), chạy/ghi rõ cách dựng server độc lập + CSV, xuất báo cáo JSON Mốc 3, nêu giới hạn số đo, cập nhật <code>perf-log.md</code> và gắn thẻ Git <code>milestone-3</code>.</td><td>2.0</td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<h4>Phần 1 — Bộ kiểm toán trọn Chương 3 &amp; Luật vàng (<code>02-chapter3-complete-suite-solution.mjs</code>)</h4>
<p>Tệp chỉ dùng mô-đun tích hợp sẵn của Node.js (không cần cài gói npm) và chạy đủ năm chặng trong ~13 giây trên hai cổng nội bộ (<code>127.0.0.1:19732</code> cho API LabFlow v3.0 + SQLite trên đĩa, <code>127.0.0.1:19733</code> cho vòng lặp mô phỏng <code>abortOnFail</code>/<code>delayAbortEval</code>). Cần phân biệt rõ phần <strong>đo thật</strong> (HTTP qua loopback, <code>crypto.scrypt</code>, tải payload 16 MB, phình tệp SQLite trên đĩa + <code>VACUUM</code>) với phần <strong>mô phỏng bằng JavaScript</strong> để minh hoạ quy tắc của k6 (cô lập VU bằng <code>JSON.parse(JSON.stringify())</code>, vòng lặp <code>setInterval</code> cho <code>abortOnFail</code>, kiểm <code>status === 409</code>, và hạ <code>setTimeout</code> <code>110 &rarr; 12 ms</code> chứ không phải tối ưu truy vấn SQL thật):</p>

<pre><code class="language-javascript">// chay/perf-3-6-lab/02-chapter3-complete-suite-solution.mjs (đoạn trích bộ đánh giá ngưỡng gắn tag)
const passBookCount = bookCount &gt;= 30;                 // Bài 3.3: chặn đạt giả 0 mẫu khi gõ sai tên tag
const passBookSlo   = bookP95 &lt;= BOOKING_P95_SLO_MS;   // {endpoint:booking_create,expected_response:true}
const passExpSlo    = expDurP95 &lt;= EXPORT_P95_SLO_MS;  // bắt phình payload ở pha http_req_receiving
const passFailRate  = failPct &lt; 1.0;                   // http_req_failed rate &lt; 0.01
const passBizRate   = bizPct &gt;= 99.0;                  // chỉ số Rate tự định nghĩa bắt Soft HTTP 200
const passGroup     = grpP95 &lt;= BROWSE_GROUP_P95_SLO_MS; // group_duration{group:::Browse Rooms}
const allPass = passBookCount &amp;&amp; passBookSlo &amp;&amp; passExpSlo &amp;&amp; passFailRate &amp;&amp; passBizRate &amp;&amp; passGroup;
const k6Exit  = allPass ? 0 : 99;                      // mã thoát k6 mô phỏng (tiến trình Node vẫn thoát 0)</code></pre>

<pre><code class="language-bash">node chay/perf-3-6-lab/02-chapter3-complete-suite-solution.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">=== Lab 3.6 Reference Solution — End-to-End Chapter 3 k6 Audit on LabFlow v3.0 ===
Env: darwin arm64 | Node v26.8.1 | Ports: API :19732, Abort :19733

--- [Stage 1] Account Guardrail, Auth Strategies &amp; Proactive Refresh (Lessons 3.2 &amp; 3.5) ---
  Guardrail Real Account : cuong@fpt.edu.vn     -&gt; HTTP 403 (blocked_real_account_in_load_test)
  Guardrail Test Account : lt_u001@labflow.test -&gt; HTTP 200 (synthetic_allowed)
  Strategy A (login/iter): logins=176 | bookings_ok=176/176 | 429=0 | iter_p50=36.9ms | iter_p95=45.2ms
  Strategy B (1 token)   : logins=1   | bookings_ok=25/176 | 429=151 (RATE LIMIT TRAP!) | iter_p50=0.7ms | iter_p95=19.0ms
  Strategy C (per-VU)    : logins=8   | bookings_ok=176/176 | 429=0 | iter_p50=19.3ms | iter_p95=21.5ms
  Soak Refresh (TTL=160ms): NO refresh -&gt; ok=16/24, 401=8 | Proactive refresh -&gt; ok=24/24, 401=0, refreshes=4

--- [Stage 2] Tagged Journey, Custom Metrics, waiting vs receiving &amp; Golden Rule (1 change/step) ---
  [2A. TRAP: sleep(80ms) INSIDE group()]
    Global (UNFILTERED TRAP) : http_reqs=906 | p(95)=2.7ms | http_req_failed=0.00%
    Tagged booking_create    : n=36 (min&gt;=30:OK) | req p(95)=15.1ms (SLO&lt;=50ms:PASS) | sim_db_wait p(95)=12.0ms
    Tagged report_export     : waiting p(95)=0.45ms | receiving p(95)=0.02ms | duration p(95)=0.46ms (SLO&lt;=25ms:PASS) | data=6.4kB
    Custom Metrics           : confirmed(Counter)=36 | slots_left(Gauge)=4 | biz_ok(Rate)=100.0% (36/36:PASS)
    Group &amp; Cardinality      : group:::Browse Rooms p(95)=117.2ms (SLO&lt;=60ms:FAIL) | tags_series=4 (vs raw=579)
    Simulated k6 Exit Code   : 99 (FAIL) [Node runner exits 0]
  [2B. BEFORE (503 + 16MB export + Soft200 + 110ms booking wait)]
    Global (UNFILTERED TRAP) : http_reqs=906 | p(95)=14.5ms | http_req_failed=5.30%
    Tagged booking_create    : n=36 (min&gt;=30:OK) | req p(95)=114.6ms (SLO&lt;=50ms:FAIL) | sim_db_wait p(95)=110.0ms
    Tagged report_export     : waiting p(95)=5.54ms | receiving p(95)=27.33ms | duration p(95)=32.87ms (SLO&lt;=25ms:FAIL) | data=98304.3kB
    Custom Metrics           : confirmed(Counter)=27 | slots_left(Gauge)=13 | biz_ok(Rate)=75.0% (27/36:FAIL)
    Group &amp; Cardinality      : group:::Browse Rooms p(95)=112.4ms (SLO&lt;=60ms:FAIL) | tags_series=4 (vs raw=579)
    Simulated k6 Exit Code   : 99 (FAIL) [Node runner exits 0]
  [2C. FIX 1 (ONLY paginate export 16MB -&gt; 1.1KB)]
    Global (UNFILTERED TRAP) : http_reqs=906 | p(95)=2.9ms | http_req_failed=6.18%
    Tagged booking_create    : n=36 (min&gt;=30:OK) | req p(95)=114.2ms (SLO&lt;=50ms:FAIL) | sim_db_wait p(95)=110.0ms
    Tagged report_export     : waiting p(95)=0.39ms | receiving p(95)=0.01ms | duration p(95)=0.39ms (SLO&lt;=25ms:PASS) | data=6.4kB
    Custom Metrics           : confirmed(Counter)=27 | slots_left(Gauge)=13 | biz_ok(Rate)=75.0% (27/36:FAIL)
    Group &amp; Cardinality      : group:::Browse Rooms p(95)=34.6ms (SLO&lt;=60ms:PASS) | tags_series=4 (vs raw=579)
    Simulated k6 Exit Code   : 99 (FAIL) [Node runner exits 0]
  [2D. FIX 2 (+ ONLY remove 503 on /api/rooms)]
    Global (UNFILTERED TRAP) : http_reqs=906 | p(95)=4.5ms | http_req_failed=0.00%
    Tagged booking_create    : n=36 (min&gt;=30:OK) | req p(95)=115.0ms (SLO&lt;=50ms:FAIL) | sim_db_wait p(95)=110.0ms
    Tagged report_export     : waiting p(95)=0.56ms | receiving p(95)=0.02ms | duration p(95)=0.57ms (SLO&lt;=25ms:PASS) | data=6.4kB
    Custom Metrics           : confirmed(Counter)=27 | slots_left(Gauge)=13 | biz_ok(Rate)=75.0% (27/36:FAIL)
    Group &amp; Cardinality      : group:::Browse Rooms p(95)=38.4ms (SLO&lt;=60ms:PASS) | tags_series=4 (vs raw=579)
    Simulated k6 Exit Code   : 99 (FAIL) [Node runner exits 0]
  [2E. FIX 3 (+ ONLY fix Soft HTTP 200 on bookings)]
    Global (UNFILTERED TRAP) : http_reqs=906 | p(95)=2.8ms | http_req_failed=0.00%
    Tagged booking_create    : n=36 (min&gt;=30:OK) | req p(95)=114.7ms (SLO&lt;=50ms:FAIL) | sim_db_wait p(95)=110.0ms
    Tagged report_export     : waiting p(95)=0.52ms | receiving p(95)=0.01ms | duration p(95)=0.53ms (SLO&lt;=25ms:PASS) | data=6.4kB
    Custom Metrics           : confirmed(Counter)=36 | slots_left(Gauge)=4 | biz_ok(Rate)=100.0% (36/36:PASS)
    Group &amp; Cardinality      : group:::Browse Rooms p(95)=31.2ms (SLO&lt;=60ms:PASS) | tags_series=4 (vs raw=579)
    Simulated k6 Exit Code   : 99 (FAIL) [Node runner exits 0]
  [2F. FIX 4 (+ ONLY cut simulated booking wait setTimeout 110-&gt;12ms)]
    Global (UNFILTERED TRAP) : http_reqs=906 | p(95)=2.9ms | http_req_failed=0.00%
    Tagged booking_create    : n=36 (min&gt;=30:OK) | req p(95)=15.5ms (SLO&lt;=50ms:PASS) | sim_db_wait p(95)=12.0ms
    Tagged report_export     : waiting p(95)=1.34ms | receiving p(95)=0.00ms | duration p(95)=1.35ms (SLO&lt;=25ms:PASS) | data=6.4kB
    Custom Metrics           : confirmed(Counter)=36 | slots_left(Gauge)=4 | biz_ok(Rate)=100.0% (36/36:PASS)
    Group &amp; Cardinality      : group:::Browse Rooms p(95)=30.6ms (SLO&lt;=60ms:PASS) | tags_series=4 (vs raw=579)
    Simulated VU Iso &amp; 409   : JSON-clone vu1="mutated-by-vu1", vu2..6="from-setup" (ok=true) | conflict_409(Counter)=1 (excluded from biz_ok)
    Simulated k6 Exit Code   : 0 (PASS) [Node runner exits 0]

--- [Stage 3] Simulated abortOnFail + delayAbortEval (setInterval) + teardown() Safety (Lesson 3.3, :19733) ---
  A. Outage 40% 503 (abortOnFail=false)        | wall=2206ms | reqs=330 | err=40.0% | p95= 14.9ms | abort=NO         | teardown=OK | exit=99
  B. Outage 40% 503 (abort=true, delay=400ms)  | wall= 483ms | reqs= 72 | err=40.3% | p95= 14.7ms | abort=YES@454ms | teardown=OK | exit=99
  C1. Cold-start (abort=true, delay=0ms TRAP)  | wall= 320ms | reqs= 18 | err= 0.0% | p95=223.0ms | abort=YES@303ms | teardown=OK | exit=99
  C2. Cold-start (abort=true, delay=1400ms)    | wall=2235ms | reqs=354 | err= 0.0% | p95=  8.7ms | abort=NO         | teardown=OK | exit=0

--- [Stage 4] Idempotent teardown() Cleanup + VACUUM on Disk SQLite (Lesson 3.5) ---
  Baseline DB        : real_rows=200 | test_rows=0 | db_file=80.0 kB | summary=0.22ms
  After Load (+3000) : real_rows=200 | test_rows=3000 | db_file=1180.0 kB | summary=0.78ms
  teardown() #1      : HTTP 200 | deletedRows=3000 -&gt; real=200 | test=0 | db_file=80.0 kB | summary=0.17ms
  teardown() #2      : HTTP 200 | deletedRows=0 (idempotent!)
  Invalid runId guard: DELETE /api/test-runs/all_rows -&gt; HTTP 400 (invalid_run_id_format)

--- [Stage 5] Milestone 3 k6 Audit Report JSON ---
{
  "milestone": "milestone-3",
  "ticket": "PERF-306",
  "auth_and_guardrail": {
    "guardrail_real_status": 403,
    "guardrail_test_status": 200,
    "strategy_a_iter_p95_ms": 45.2,
    "strategy_b_429_count": 151,
    "strategy_c_iter_p95_ms": 21.5,
    "soak_401_before": 8,
    "soak_401_after": 0
  },
  "golden_rule_suite": {
    "sleep_inside_group_trap_ms": 117.2,
    "before": {
      "global_p95_ms": 14.5,
      "http_req_failed_pct": 5.3,
      "booking_p95_ms": 114.6,
      "export_recv_p95_ms": 27.33,
      "biz_ok_pct": 75,
      "group_p95_ms": 112.4,
      "k6_exit": 99
    },
    "fix1_paginate": {
      "http_req_failed_pct": 6.18,
      "booking_p95_ms": 114.2,
      "export_recv_p95_ms": 0.01,
      "biz_ok_pct": 75,
      "group_p95_ms": 34.6,
      "k6_exit": 99
    },
    "fix2_no_503": {
      "http_req_failed_pct": 0,
      "booking_p95_ms": 115,
      "biz_ok_pct": 75,
      "group_p95_ms": 38.4,
      "k6_exit": 99
    },
    "fix3_no_soft200": {
      "global_p95_ms": 2.8,
      "booking_p95_ms": 114.7,
      "biz_ok_pct": 100,
      "group_p95_ms": 31.2,
      "k6_exit": 99
    },
    "fix4_sim_db_wait": {
      "booking_p95_ms": 15.5,
      "sim_db_wait_ms": 12,
      "export_recv_p95_ms": 0,
      "biz_ok_pct": 100,
      "group_p95_ms": 30.6,
      "normalized_series": 4,
      "k6_exit": 0
    }
  },
  "abort_on_fail_sim": {
    "outage_reqs_saved_pct": 78.2,
    "coldstart_no_delay_exit": 99,
    "coldstart_with_delay_exit": 0
  },
  "cleanup_hygiene": {
    "real_rows_preserved": "200 -&gt; 200",
    "test_rows_after": 0,
    "idempotent_second_delete": 0,
    "invalid_run_id_status": 400
  },
  "overall_verdict": "PASS"
}</div>

<h4>Đọc bằng chứng Chương 3 như một kỹ sư có kinh nghiệm</h4>
<table>
  <thead>
    <tr><th>Giai đoạn (Chặng 2, 906 req, 1 thay đổi/bước)</th><th>Global p(95) (BẪY)</th><th><code>http_req_failed</code></th><th><code>booking_create</code> req p(95) (SLO &le;50 ms)</th><th><code>report_export</code> recv / data</th><th><code>biz_ok</code> (SLO &ge;99%)</th><th><code>Browse Rooms</code> group p(95)</th><th>Mã thoát k6 (mô phỏng)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>2A. <code>sleep(80ms)</code> trong <code>group()</code></strong></td><td>2,7 ms</td><td>0,00%</td><td>15,1 ms (ĐẠT)</td><td>0,02 ms / 6,4 kB</td><td>100,0%</td><td><strong>117,2 ms (TRƯỢT)</strong></td><td><strong>99</strong></td></tr>
    <tr><td><strong>2B. TRƯỚC SỬA</strong> (đủ 4 lỗi)</td><td><strong>14,5 ms (XANH GIẢ!)</strong></td><td><strong>5,30% (TRƯỢT)</strong></td><td><strong>114,6 ms (TRƯỢT)</strong></td><td><strong>27,33 ms / 98,3 MB (TRƯỢT)</strong></td><td><strong>75,0% (TRƯỢT)</strong></td><td><strong>112,4 ms (TRƯỢT)</strong></td><td><strong>99</strong></td></tr>
    <tr><td><strong>2C. FIX 1</strong> (CHỈ phân trang export)</td><td><strong>2,9 ms (XANH GIẢ!)</strong></td><td><strong>6,18% (TRƯỢT)</strong></td><td><strong>114,2 ms (TRƯỢT)</strong></td><td>0,01 ms / 6,4 kB (ĐẠT)</td><td><strong>75,0% (TRƯỢT)</strong></td><td><strong>34,6 ms (ĐẠT)</strong></td><td><strong>99</strong></td></tr>
    <tr><td><strong>2D. FIX 2</strong> (+ CHỈ bỏ <code>503</code>)</td><td>4,5 ms</td><td><strong>0,00% (ĐẠT)</strong></td><td><strong>115,0 ms (TRƯỢT)</strong></td><td>0,02 ms / 6,4 kB (ĐẠT)</td><td><strong>75,0% (TRƯỢT)</strong></td><td>38,4 ms (ĐẠT)</td><td><strong>99</strong></td></tr>
    <tr><td><strong>2E. FIX 3</strong> (+ CHỈ sửa Soft 200)</td><td><strong>2,8 ms (XANH GIẢ!)</strong></td><td>0,00%</td><td><strong>114,7 ms (TRƯỢT)</strong></td><td>0,01 ms / 6,4 kB (ĐẠT)</td><td><strong>100,0% (ĐẠT)</strong></td><td>31,2 ms (ĐẠT)</td><td><strong>99</strong></td></tr>
    <tr><td><strong>2F. FIX 4</strong> (+ CHỈ hạ chờ mô phỏng 110&rarr;12 ms)</td><td>2,9 ms</td><td>0,00%</td><td><strong>15,5 ms (ĐẠT)</strong></td><td>0,00 ms / 6,4 kB (ĐẠT)</td><td>100,0% (ĐẠT)</td><td>30,6 ms (ĐẠT)</td><td><strong>0 (ĐẠT)</strong></td></tr>
  </tbody>
</table>

<p><strong>Bốn điểm kỹ thuật cốt lõi bạn phải bảo vệ được khi review mã:</strong></p>
<ol>
  <li><strong>Vì sao phải tách rời <code>FIX 1</code> &rarr; <code>FIX 4</code> mỗi bước một thay đổi (Luật vàng):</strong> Nhìn dòng <strong>2C (<code>FIX 1</code>)</strong> — chỉ riêng việc phân trang <code>report_export</code> (<code>98.304,3 kB &rarr; 6,4 kB</code>, giảm <code>99,99%</code>, pha tải về <code>receiving 27,33 &rarr; 0,01 ms</code>) đã kéo luôn <code>Browse Rooms</code> từ <strong><code>112,4 &rarr; 34,6 ms</code></strong>! Nếu gộp chung cả bỏ <code>503</code> và sửa Soft 200 vào cùng một đợt sửa, ta sẽ không bao giờ chứng minh được thay đổi nào giúp <code>Browse Rooms</code> nhanh lên (thủ phạm thật là payload 16 MB làm nghẽn vòng lặp sự kiện Node/loopback dùng chung!). Tiếp theo, <strong>2D (<code>FIX 2</code>)</strong> tách riêng việc bỏ <code>503</code> (<code>http_req_failed 6,18% &rarr; 0,00%</code>), <strong>2E (<code>FIX 3</code>)</strong> tách riêng việc sửa Soft HTTP 200 (<code>biz_ok 75,0% &rarr; 100,0%</code>) trong khi <code>p(95)</code> toàn cục nhìn siêu nhanh <strong><code>2,8 ms</code></strong> dù <code>booking_create</code> vẫn kẹt ở <code>114,7 ms</code> (mã thoát vẫn <code>99</code>), và cuối cùng <strong>2F (<code>FIX 4</code>)</strong> hạ độ trễ đặt phòng mô phỏng (<code>setTimeout 110 &rarr; 12 ms</code>, minh hoạ cơ chế chứ không phải tối ưu SQL thật), đưa <code>p(95)</code> của cả request đặt phòng giảm <code>7,4&times;</code> (<code>114,7 &rarr; 15,5 ms</code>) và lật cổng sang <code>0</code>.</li>
  <li><strong>Con số của 3 chiến lược đăng nhập:</strong> Ở Chặng 1, chuyển từ đăng nhập <code>scrypt</code> mỗi vòng (<code>176</code> lượt đăng nhập, <code>iter_p95 = 45,2 ms</code>) sang cache token theo từng VU (<code>8</code> lượt, giảm <code>95,5%</code>) kéo <code>iter_p95</code> nhanh gấp <strong><code>2,1&times;</code></strong> xuống <code>21,5 ms</code> với <code>0</code> lỗi <code>429</code> — còn 1 token dùng chung bị chặn tới <strong><code>151/176</code></strong> lượt <code>429</code>! Với lượt soak có thời hạn token ngắn (<code>160 ms</code>), làm mới chủ động xoá sạch toàn bộ <code>8/24</code> lỗi <code>401</code> hết hạn chỉ bằng <code>4</code> lượt làm mới.</li>
  <li><strong>Mô phỏng <code>abortOnFail</code> &amp; <code>delayAbortEval</code> (Chặng 3):</strong> Chặng 3 dùng vòng lặp <code>setInterval</code> tự viết trong Node trên HTTP loopback để <em>mô phỏng</em> cơ chế <code>abortOnFail</code>/<code>delayAbortEval</code> theo tài liệu k6 (chỉ minh hoạ ý tưởng và đánh đổi, <em>không</em> chứng minh hành vi lõi Go của k6 thật). Trong mô phỏng này, khi sự cố 40% <code>503</code> xảy ra, bật dừng sớm cắt bỏ <strong><code>78,2%</code></strong> yêu cầu vô ích (<code>330 &rarr; 72</code>) và rút thời gian chạy từ <code>2206 &rarr; 483 ms</code> mà vẫn chạy trọn <code>teardown=OK</code> cùng mã thoát <code>99</code>; còn khi khởi động nguội, <code>delayAbortEval=0</code> cắt nhầm ở <code>303 ms</code> trong khi <code>delayAbortEval=1400ms</code> để hệ thống ấm lên rồi mới soi (<code>p95 = 8,7 ms</code>, <code>exit = 0</code>).</li>
  <li><strong>Phân biệt <code>VACUUM</code> của SQLite và <code>VACUUM ANALYZE</code> của PostgreSQL:</strong> Chặng 4 chạy trên <code>node:sqlite</code> ghi tệp thật trên đĩa, nơi <code>VACUUM</code> viết lại toàn bộ tệp nên thu nhỏ thẳng từ <code>1180,0 kB &rarr; 80,0 kB</code> (và truy vấn tổng hợp nhanh gấp <code>4,6&times;</code>: <code>0,78 &rarr; 0,17 ms</code>). Trên PostgreSQL thật (dựng bằng <code>cong-cu/pg-tam.mjs</code> ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>), <code>DELETE ... USING</code> kèm <code>VACUUM ANALYZE</code> chỉ xoá dữ liệu test, đánh dấu chỗ trống để tái sử dụng và cập nhật thống kê planner — <strong>không</strong> thu nhỏ tệp hệ điều hành hay đặt lại bố cục trang/chỉ mục vật lý. Khi cần một <strong>nền vật lý giống hệt nhau</strong> qua các lượt benchmark nặng trên PostgreSQL, chỉ <strong>khôi phục bản chụp (snapshot) / CSDL mẫu (template) hoặc dựng lại CSDL từ đầu</strong> mới làm được điều đó.</li>
</ol>

<div class="callout warn"><p><strong>Giới hạn của số đo — cần biết trước khi kết luận:</strong></p>
<ul>
  <li><strong>Cả demo lẫn <code>vus/duration</code> đều là mô hình Đóng (dính Coordinated Omission):</strong> Vòng lặp Node trong bài (số VU cố định, chờ xong phản hồi cũ mới gửi lượt mới) cũng như cách viết gọn <code>vus: 10, duration: &#39;3m&#39;</code> trong kịch bản k6 ở Phần 3 đều thuộc <strong>mô hình Đóng</strong>. Khi máy chủ chậm lại (ví dụ đặt phòng 110 ms hoặc xuất báo cáo 16 MB), chính các VU tự chậm nhịp gửi đi thay vì người dùng mới tiếp tục đổ tới đều đặn — làm ẩn hàng đợi và đánh giá thấp độ trễ đuôi. Trước khi kết luận năng lực chịu tải, hãy nâng cấp sang bộ thực thi mô hình Mở <code>constant-arrival-rate</code> ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Bài 4.1</a>.</li>
  <li><strong>Mỗi pha chỉ chạy 1 lần, không warm-up và cỡ mẫu nhỏ:</strong> Mỗi bước ở Chặng 2 chỉ chạy đúng <strong>1 lần</strong> không có pha làm nóng (warm-up) và chỉ lấy <code>n = 36</code> lượt đặt phòng để cả bài lab chạy gọn trong ~13 giây. Biên dịch JIT, thu gom rác GC và lịch CPU hệ điều hành sẽ gây nhiễu giữa các lần chạy. Khi chốt phát hành thật, bắt buộc phải có pha warm-up và tính cỡ mẫu theo SLO lỗi: theo Quy tắc số 3 (<code>3/N</code> — cận trên tỉ lệ lỗi ở độ tin cậy ~95% khi thấy 0 lỗi; <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Bài 2.4</a>), nếu SLO lỗi là <code>&lt; 1%</code> thì cần ít nhất khoảng 300 request không lỗi mỗi tuyến chính; SLO chặt hơn cần nhiều hơn (<code>&lt; 0,1% &rarr; 3.000</code>). Quy tắc này không phải cỡ mẫu chung cho độ trễ — độ ổn định của <code>p95</code>/<code>p99</code> phải kiểm riêng bằng cách chạy lặp nhiều lần và xem biên độ dao động (trung vị và khoảng biến thiên).</li>
  <li><strong>Máy tạo tải dùng chung một tiến trình Node.js với máy chủ API:</strong> Đặt cả máy khách lẫn máy chủ trong cùng tiến trình Node giúp bài lab chạy bằng một lệnh duy nhất, nhưng khi phát sinh tác vụ nặng như xuất báo cáo <strong>16 MB</strong>, vòng lặp sự kiện dùng chung bị nghẽn làm méo luôn độ trễ của các tuyến không liên quan (chính vì thế mà riêng <code>FIX 1</code> đã kéo <code>Browse Rooms</code> từ <code>112,4 &rarr; 34,6 ms</code>!). Khi đo tải thật, luôn phải tách máy tạo tải sang <strong>tiến trình riêng</strong> (tốt nhất là máy riêng) khỏi hệ thống cần kiểm thử.</li>
</ul></div>

<h4>Phần 2 — Kiểm chéo độc lập: bộ nhớ <code>SharedArray</code>, <code>/bin/bash</code> <code>pipefail</code> thật &amp; <code>ab</code> (<code>03-ci-exitcode-sharedarray-and-ab.mjs</code>)</h4>
<p>Kịch bản này chạy ba phép kiểm chéo thật ở mức hệ điều hành: 12 <code>worker_threads</code> V8 tách biệt đọc tệp CSV 45.000 dòng (<code>1518,3 kB</code>), shell <code>/bin/bash</code> thật kiểm đường ống <code>| tee</code> có và không có <code>set -o pipefail</code> (được cấp mã thoát từ một helper <code>--exit-worker</code> viết cứng <code>process.exit</code> để mô phỏng các mã <code>0/99/107/108</code> và cờ <code>--no-thresholds</code> theo tài liệu k6 — chỉ hành vi <code>| tee</code>/<code>pipefail</code> của bash ở đây là kiểm chứng hệ điều hành thật, không phải kiểm chứng nhị phân k6), và ApacheBench (<code>/usr/sbin/ab</code> 2.3) thật bắn vào máy chủ LabFlow đang lỗi tại <code>127.0.0.1:19734</code>:</p>

<pre><code class="language-bash">node chay/perf-3-6-lab/03-ci-exitcode-sharedarray-and-ab.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v26.8.1, ApacheBench 2.3, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">=== Lab 3.6 Cross-Check — SharedArray Memory + Real /bin/bash Exit Gate + ApacheBench (ab) ===
Env: darwin arm64 | Node v26.8.1

--- [Part A] SharedArray vs Per-VU CSV (45000 rows, 1518.3 kB, 12 V8 worker_threads) ---
  BEFORE (Per-VU parse)  : process_rss=354.1 MB | total_vu_heap=226.5 MB | init=156ms
  AFTER  (SharedArray)   : process_rss=186.8 MB | total_vu_heap=122.9 MB | shared_buf=1.48 MB | init=100ms
  Memory Reduction       : RSS 1.90x lower | init 1.56x faster
  Index Strategy (100/100): Random pick -&gt; unique=62/100, dupes=38 (would 409) | Deterministic -&gt; unique=100/100, dupes=0

--- [Part B] Real /bin/bash Pipefail Gate (simulated exit-worker codes 0/99/107/108) ---
  1. Simulated exit 0 (PASS)                  =&gt; $?=0
  2. Simulated exit 99 (ThresholdsHaveFailed) =&gt; $?=99
  3. Real bash | tee WITHOUT pipefail (TRAP!) =&gt; $?=0 (SWALLOWED 99!)
  4. Real bash | tee WITH set -o pipefail     =&gt; $?=99 (CAUGHT!)
  5. Simulated --no-thresholds (worker -&gt; 0)  =&gt; $?=0 (DISABLED!)
  6. Simulated 107 / 108 (hardcoded exit)     =&gt; $?=107 / $?=108

--- [Part C] Real ApacheBench (ab 2.3) vs Multi-Step Check on LabFlow (127.0.0.1:19734) ---
  ab -n 20000 -c 10 -k /api/rooms : RPS=29832.62 | Failed=0 | p95=0ms (FALSE GREEN on broken server!)
  2-step k6-style check (20 runs) : booking p95=32.6ms | biz_checks=16/20 (80.0%) =&gt; k6_equiv_exit=99 (CAUGHT!)</div>

<p><strong>Bài học từ ba phép kiểm chéo:</strong> (1) Dùng chung một bộ đệm chỉ-đọc giữa 12 luồng V8 giảm tổng bộ nhớ RSS tới <strong><code>1,90&times;</code></strong> (<code>354,1 &rarr; 186,8 MB</code>) và tổng heap các VU từ <code>226,5 &rarr; 122,9 MB</code> (lưu ý: số MB là của V8 chỉ minh hoạ xu hướng tăng tuyến tính <code>O(VU &times; dòng)</code>, không dùng để dự toán chính xác RAM của máy ảo Goja trong k6 thật), đồng thời chia chỉ số xác định xoá sạch toàn bộ <code>38/100</code> lượt bốc trùng. (2) Shell <code>/bin/bash</code> thật chứng minh việc dẫn một lệnh thoát mã <strong><code>99</code></strong> qua <code>| tee</code> sẽ âm thầm biến thành <strong><code>0</code></strong> nếu thiếu <code>set -o pipefail</code> (lưu ý các dòng 1, 2, 5, 6 dùng worker <code>process.exit</code> viết cứng để minh hoạ mã thoát theo tài liệu k6, còn dòng 3–4 mới là kiểm chứng bash thật). (3) Công cụ <code>ab</code> thật bắn <code>GET /api/rooms</code> đạt <strong><code>29.832,62 RPS</code></strong>, <code>Failed=0</code>, <code>p95=0 ms</code> trên đúng máy chủ đang làm hỏng <code>20%</code> đơn đặt phòng bằng Soft HTTP 200 — lỗi mà phép kiểm tra 2 bước kiểu k6 bắt gọn ngay (<code>exit = 99</code>).</p>

<h4>Phần 3 — Kịch bản Grafana k6 chuẩn sản xuất (<code>k6/labflow-m3-suite.js</code>) + máy chủ độc lập, lệnh CI &amp; SQL PostgreSQL</h4>
<p><em>(Ghi chú trung thực: máy soạn không cài <code>k6</code> nên <code>k6/labflow-m3-suite.js</code> và đoạn SQL PostgreSQL dưới đây là cú pháp tham chiếu đối chiếu tài liệu chính thức, chưa chạy trực tiếp bằng nhị phân <code>k6</code> trên máy soạn. Ở Phần 1–2 phía trên, các phần chạy đo thật là HTTP qua loopback, băm <code>crypto.scrypt</code>, tải payload 16 MB, SQLite <code>VACUUM</code> trên đĩa, bộ nhớ V8 <code>worker_threads</code>, đường ống <code>| tee</code> + <code>pipefail</code> trong <code>/bin/bash</code> thật và <code>ab 2.3</code> — còn cô lập VU bằng <code>JSON.parse(JSON.stringify())</code>, vòng lặp <code>setInterval</code> cho <code>abortOnFail</code>, <code>process.exit(99/107/108)</code> viết cứng, kiểm <code>status === 409</code> và đổi <code>setTimeout(110 &rarr; 12 ms)</code> chỉ là <strong>mô phỏng bằng JavaScript</strong> để minh hoạ quy tắc, không chứng minh hành vi lõi k6 hay tối ưu CSDL thật. Để chạy k6 thật trên máy bạn, hãy bật máy chủ độc lập <code>chay/perf-3-6-lab/labflow-standalone-server.mjs</code> + tạo CSV như hướng dẫn bên dưới, hoặc trỏ <code>BASE_URL</code> sang API staging của riêng bạn.)</em></p>

<pre><code class="language-javascript">// k6/labflow-m3-suite.js — Bộ kịch bản Chương 3 chuẩn sản xuất cho LabFlow v3.0 (Mốc dự án 3)
import http from 'k6/http';
import { check, group, sleep } from 'k6';
import { SharedArray } from 'k6/data';
import { Counter, Gauge, Rate, Trend } from 'k6/metrics';
import exec from 'k6/execution';

// 1. Nạp CSV MỘT LẦN ở pha init qua SharedArray (tốn O(dòng), chỉ-đọc giữa mọi VU)
const users = new SharedArray('labflow_test_users', () =&gt;
  open('./data/test-users.csv').trim().split('&#92;n').slice(1).map((line) =&gt; {
    const [email, studentCode, preferredRoom] = line.split(',');
    return { email, studentCode, preferredRoom: Number(preferredRoom) };
  })
);

// 2. Khai báo chỉ số tự định nghĩa ở pha init (tách riêng Counter 409 &amp; Trend độ trễ chỉ cho 201!)
const bookingsConfirmed      = new Counter('labflow_bookings_confirmed');
const bookingsConflict409    = new Counter('labflow_bookings_conflict_409');
const roomSlotsLeft          = new Gauge('labflow_room_slots_left');
const bookingBizOk           = new Rate('labflow_booking_biz_ok');
const bookingCreatedDuration = new Trend('labflow_booking_created_duration', true);
const bookingDbWaitMs        = new Trend('labflow_booking_db_wait_ms', true);

const BASE_URL = __ENV.BASE_URL || 'http://127.0.0.1:19732';
const TEST_PASSWORD = __ENV.LOADTEST_USER_PASSWORD; // Tiêm qua biến môi trường/CI Secrets — KHÔNG lưu trong Git!
// Coi cả 201 và 409 là expected_response:true (để 409 hết chỗ không kích hoạt http_req_failed)
const bookingExpected = http.expectedStatuses(201, 409);

export const options = {
  vus: 10,
  duration: '3m', // Lối viết gọn mô hình Đóng (dính Coordinated Omission); Bài 4.1 sẽ nâng lên arrival-rate
  summaryTrendStats: ['avg', 'min', 'med', 'p(90)', 'p(95)', 'p(99)', 'max'],
  thresholds: {
    // Ngưỡng cỡ mẫu tối thiểu chặn đạt giả 0 mẫu do gõ sai tên tag
    'http_reqs{endpoint:booking_create}': ['count&gt;=300'],
    'http_reqs{endpoint:report_export}': ['count&gt;=30'],
    // Đặt cổng SLO riêng trên Trend chỉ tính 201 để phản hồi 409 trả nhanh không làm loãng p(95) đặt thành công!
    labflow_booking_created_duration: [
      'p(95)&lt;300',
      { threshold: 'p(95)&lt;800', abortOnFail: true, delayAbortEval: '30s' },
    ],
    // Theo dõi thêm độ trễ tổng hợp expected_response (201+409) theo tag endpoint
    'http_req_duration{endpoint:booking_create,expected_response:true}': ['p(95)&lt;300'],
    'http_req_duration{endpoint:report_export,expected_response:true}': ['p(95)&lt;250'],
    'http_req_failed{endpoint:booking_create}': ['rate&lt;0.01'],
    http_req_failed: [
      'rate&lt;0.01',
      { threshold: 'rate&lt;0.10', abortOnFail: true, delayAbortEval: '30s' }, // cầu dao an toàn
    ],
    // Đúng nghiệp vụ (bắt Soft HTTP 200; xung đột 409 hợp lệ KHÔNG cộng vào Rate này)
    labflow_booking_biz_ok: ['rate&gt;=0.99'],
    checks: ['rate&gt;0.99'],
    'group_duration{group:::Browse Rooms}': ['p(95)&lt;200'],
  },
};

// 3. setup() chạy MỘT LẦN — sinh runId duy nhất để teardown() dọn sạch
export function setup() {
  if (!TEST_PASSWORD) throw new Error('Missing LOADTEST_USER_PASSWORD env var');
  return { runId: &#96;run_m3_&#36;{Date.now()}&#96; };
}

// Bộ đệm JWT riêng từng VU (nằm trong máy ảo JS cô lập của từng VU)
let vuToken = null;
let vuTokenExpiresAt = 0;

function ensureToken(user) {
  if (vuToken &amp;&amp; Date.now() &lt; vuTokenExpiresAt - 30000) return vuToken; // làm mới chủ động sớm 30 giây
  const res = http.post(
    &#96;&#36;{BASE_URL}/api/auth/login&#96;,
    JSON.stringify({ email: user.email, password: TEST_PASSWORD }),
    { headers: { 'Content-Type': 'application/json' }, tags: { endpoint: 'auth_login', name: 'POST /api/auth/login' } }
  );
  const ok = check(res, { 'login 200': (r) =&gt; r.status === 200 });
  if (!ok) { sleep(1); return null; }
  const body = res.json();
  vuToken = body.token;
  vuTokenExpiresAt = Date.now() + (body.expiresInMs || 900000);
  return vuToken;
}

export default function (data) {
  // Chia tài khoản xác định theo số VU (đánh số từ 1) trong SharedArray — không bốc trùng ngẫu nhiên
  const user = users[(exec.vu.idInTest - 1) % users.length];
  const token = ensureToken(user);
  if (!token) return;
  const authHeaders = { Authorization: &#96;Bearer &#36;{token}&#96;, 'Content-Type': 'application/json' };

  // 4. group() CHỈ chứa lệnh gọi API — TUYỆT ĐỐI không đặt sleep() bên trong!
  group('Browse Rooms', () =&gt; {
    const listRes = http.get(&#96;&#36;{BASE_URL}/api/rooms&#96;, {
      headers: authHeaders, tags: { endpoint: 'rooms_list', name: 'GET /api/rooms' },
    });
    const listOk = check(listRes, {
      'rooms 200': (r) =&gt; r.status === 200,
      'rooms ok json': (r) =&gt; { try { return r.status === 200 &amp;&amp; r.json('ok') === true; } catch { return false; } },
    });
    if (!listOk) return;

    // Chuẩn hoá nhãn URL chặn nổ lực lượng nhãn do mã phòng động
    const roomId = user.preferredRoom;
    http.get(http.url&#96;&#36;{BASE_URL}/api/rooms/&#36;{roomId}&#96;, {
      headers: authHeaders, tags: { endpoint: 'room_detail', name: 'GET /api/rooms/:id' },
    });
  });

  // Thời gian nghĩ có dao động ngẫu nhiên tính bằng GIÂY (KHÔNG phải ms!) đặt NGOÀI group()
  sleep(0.5 + Math.random() * 0.5);

  if (exec.scenario.iterationInTest % 10 === 0) {
    const expRes = http.get(&#96;&#36;{BASE_URL}/api/reports/export?page=1&amp;limit=20&#96;, {
      headers: authHeaders, tags: { endpoint: 'report_export', name: 'GET /api/reports/export' },
    });
    check(expRes, { 'export 200': (r) =&gt; r.status === 200 });
  }

  const bookRes = http.post(
    &#96;&#36;{BASE_URL}/api/bookings&#96;,
    JSON.stringify({ roomId: user.preferredRoom, runId: data.runId }),
    {
      headers: authHeaders,
      responseCallback: bookingExpected,
      tags: { endpoint: 'booking_create', name: 'POST /api/bookings' },
    }
  );
  let parsed = null;
  try {
    if (bookRes.status === 201 || bookRes.status === 200 || bookRes.status === 409) {
      parsed = bookRes.json();
    }
  } catch {}
  const isCreated = bookRes.status === 201 &amp;&amp; parsed !== null &amp;&amp; parsed.ok === true;
  const isExpectedConflict =
    bookRes.status === 409 &amp;&amp; parsed !== null &amp;&amp; parsed.ok === false &amp;&amp; typeof parsed.error === 'string';

  if (isExpectedConflict) {
    // Xung đột hết chỗ hợp lệ: đếm bằng Counter riêng, KHÔNG cộng trượt vào bookingBizOk hay làm loãng Trend 201!
    bookingsConflict409.add(1);
  } else {
    bookingBizOk.add(isCreated);
    if (isCreated) {
      bookingsConfirmed.add(1);
      bookingCreatedDuration.add(bookRes.timings.duration);
      if (typeof parsed.slotsLeft === 'number') roomSlotsLeft.add(parsed.slotsLeft);
      if (typeof parsed.dbWaitMs === 'number') bookingDbWaitMs.add(parsed.dbWaitMs);
    }
  }
  check(bookRes, {
    'booking 201 ok:true or valid 409 conflict': () =&gt; isCreated || isExpectedConflict,
  });
}

// 5. teardown() LUÔN chạy (kể cả khi dừng sớm bởi abortOnFail) — dọn run_id bất biến!
export function teardown(data) {
  const res = http.del(&#96;&#36;{BASE_URL}/api/test-runs/&#36;{data.runId}&#96;, null, {
    tags: { endpoint: 'test_cleanup', name: 'DELETE /api/test-runs/:runId' },
  });
  check(res, { 'teardown cleanup 200': (r) =&gt; r.status === 200 });
}</code></pre>

<p><strong>Cách chạy thật <code>k6/labflow-m3-suite.js</code> trên máy của bạn:</strong> Lưu ý máy chủ cổng <code>19732</code> trong demo <code>02</code> tự tắt sau ~13 giây và chỉ cho tối đa 25 lượt đặt/user (để minh hoạ bẫy <code>429</code>). Hãy chạy máy chủ độc lập <code>chay/perf-3-6-lab/labflow-standalone-server.mjs</code> (giới hạn mặc định <code>5000</code> lượt/user, chạy liên tục tới khi nhấn Ctrl+C) ở Terminal 1, sinh tệp <code>k6/data/test-users.csv</code>, xuất <code>BASE_URL</code> và <code>LOADTEST_USER_PASSWORD</code> rồi bọc lệnh chạy <code>k6</code> kèm <code>set -euo pipefail</code> trong subshell ở Terminal 2 — hoặc đổi <code>BASE_URL</code> sang API staging của riêng bạn. <em>Lưu ý shell tương tác:</em> chỉ đặt <code>set -euo pipefail</code> ở đầu dòng riêng trong tệp script hoặc bước CI, không gõ thẳng vào shell tương tác vì khi <code>k6</code> trả <code>99</code> (hoặc một lệnh bất kỳ lỗi), <code>-e</code> sẽ làm shell thoát ngay, có thể đóng cửa sổ terminal và làm mất cả kết quả lẫn <code>$?</code>:</p>
<pre><code class="language-bash"># Terminal 1 — Bật máy chủ LabFlow độc lập (tách hẳn tiến trình khỏi k6!)
LOADTEST_USER_PASSWORD=labflow-dev-pass node chay/perf-3-6-lab/labflow-standalone-server.mjs

# Terminal 2 — Sinh CSV giả lập, xuất biến môi trường và chạy k6 trong subshell với pipefail
mkdir -p k6/data
node -e "const fs=require('fs');const rows=['email,student_code,preferred_room'];for(let i=1;i&lt;=50;i++)rows.push('lt_u'+String(i).padStart(3,'0')+'@labflow.test,SE'+(180000+i)+','+((i%10)+1));fs.writeFileSync('k6/data/test-users.csv',rows.join('&#92;n')+'&#92;n');"
export BASE_URL=http://127.0.0.1:19732
export LOADTEST_USER_PASSWORD=labflow-dev-pass
( set -euo pipefail; k6 run --summary-export=k6-summary.json k6/labflow-m3-suite.js | tee k6-run.log ); echo "exit=$?"</code></pre>

<pre><code class="language-sql">-- SQL dọn dữ liệu an toàn trên PostgreSQL (khoá kép theo run_id + is_load_test = TRUE)
DELETE FROM bookings b
USING users u
WHERE b.user_id = u.id
  AND b.run_id = $1
  AND b.is_load_test = TRUE
  AND u.email LIKE '%@labflow.test';
-- Đánh dấu chỗ trống để tái sử dụng &amp; cập nhật thống kê planner (dùng cong-cu/pg-tam.mjs ở Bài 0.3 nếu chạy PG cục bộ)
VACUUM ANALYZE bookings;</code></pre>

<h3>🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Thử thách 1 — Chứng minh bẫy đạt giả 0 mẫu do gõ sai tên tag:</strong> Trong <code>02-chapter3-complete-suite-solution.mjs</code>, tạm sửa ngưỡng mẫu tối thiểu <code>bookCount &gt;= 30</code> thành <code>0</code> và bỏ qua việc đẩy mẫu vào mảng <code>booking_create</code> như khi gõ nhầm <code>endpoint:booking_cretae</code>. Xác nhận ngưỡng sẽ lặng lẽ báo <code>PASS</code> nếu thiếu lá chắn <code>count</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Bài 3.3</a>).</li>
  <li><strong>Thử thách 2 — Bổ sung thử lại phản ứng khi gặp <code>401</code> bên cạnh làm mới chủ động:</strong> Trong <code>02-chapter3-complete-suite-solution.mjs</code>, rút <code>SHORT_JWT_TTL_MS</code> từ <code>160</code> xuống <code>60</code> ms và giả lập xoay khoá bí mật bất ngờ giữa lượt soak. Thêm nhánh dự phòng <code>if (res.status === 401) { vuToken = null; retryOnce(); }</code> và kiểm chứng kết quả cuối đạt <code>0</code> lỗi.</li>
  <li><strong>Thử thách 3 — Tăng quy mô <code>SharedArray</code> lên 20 luồng và ước lượng RAM cho 200 VU:</strong> Trong <code>03-ci-exitcode-sharedarray-and-ab.mjs</code>, nâng <code>NUM_WORKERS</code> từ <code>12</code> lên <code>20</code> (giữ <code>CSV_ROWS = 45000</code>), đo mức tăng heap trên mỗi luồng rồi tự tính phép ước lượng RAM minh bạch (back-of-the-envelope) cho 200 VU trên máy cá nhân so với máy chạy CI 2 GB RAM.</li>
</ul>

<h3>🛠 Mốc dự án 3: Bộ kịch bản k6 chuẩn sản xuất, dữ liệu sạch &amp; cổng CI</h3>
<p>Bây giờ hãy áp toàn bộ Chương 3 vào đúng <strong>đề tài dự án xuyên suốt</strong> bạn đã đăng ký ở Mốc 0 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lab 0.4</a>), kiểm toán thước đo ở Mốc 1 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-6-lab">Lab 1.6</a>) và chốt Test Charter ở Mốc 2 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-6-lab">Lab 2.6</a>). Mốc 2 khoá <em>đo cái gì</em>; <strong>Mốc 3</strong> biến bản cam kết đó thành bộ kịch bản Grafana k6 tự động, tự dọn sạch dữ liệu và gắn được cổng mã thoát CI, sẵn sàng để Chương 4 nâng lên nhiều kịch bản arrival-rate và GitHub Actions.</p>

<h4>Mốc dự án 3 nghĩa là gì với từng đề tài gợi ý</h4>
<table>
  <thead>
    <tr><th>Đề tài bạn chọn</th><th>Đầu ra Chương 3 cho Mốc dự án 3</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>LabFlow (Mặc định)</strong></td><td><code>k6/labflow-m3-suite.js</code> + CSV giả lập <code>@labflow.test</code> trong <code>SharedArray</code> · cache + làm mới JWT theo VU · ngưỡng gắn tag <code>rooms_list</code>/<code>room_detail</code>/<code>report_export</code>/<code>booking_create</code> + <code>expectedStatuses(201, 409)</code> · <code>teardown()</code> dọn <code>run_id</code> bất biến.</td></tr>
    <tr><td><strong>Sàn thương mại Flash Sale mini</strong></td><td><code>SharedArray</code> cho danh sách sản phẩm (SKU) &amp; người mua giả lập · đăng nhập theo VU · chỉ số <code>Rate</code> bắt Soft-200 hết hàng + <code>Trend</code> chờ CSDL thanh toán · chuẩn hoá tag <code>GET /api/products/:sku</code> · <code>abortOnFail</code> + <code>delayAbortEval</code> · dọn đơn theo <code>run_id</code>.</td></tr>
    <tr><td><strong>Đặt vé sự kiện / Lịch khám</strong></td><td><code>group()</code> theo từng bước hành trình (Xem &rarr; Giữ chỗ &rarr; Xác nhận) đặt <code>sleep()</code> hoàn toàn bên ngoài · chia chỉ số ghế/khung giờ xác định tránh trùng <code>409</code> giả · <code>expectedStatuses(201, 409)</code> · dọn khoá giữ chỗ bất biến.</td></tr>
    <tr><td><strong>Hệ thống thi trắc nghiệm online</strong></td><td><code>SharedArray</code> danh sách thí sinh · cache token + làm mới chủ động cho ca thi soak 90 phút · tách tag lấy đề với nộp bài · đo <code>waiting</code> vs <code>receiving</code> với đề nhiều ảnh · dọn bài thi test theo <code>run_id</code>.</td></tr>
    <tr><td><strong>Blog cộng đồng &amp; API (giống cuongthai.com)</strong></td><td>Chuẩn hoá tag <code>GET /articles/:slug</code> &amp; <code>GET /api/v1/...</code> (không nổ lực lượng nhãn) · xác minh hộp cát R2/email + tài khoản test giả lập · kiểm <code>waiting</code> vs <code>receiving</code> trên bảng tin/media · cổng CI có <code>set -o pipefail</code>.</td></tr>
    <tr><td><strong>Đề tài tự chọn (SWP391 / API riêng)</strong></td><td>Hoàn chỉnh <code>k6/m3-suite.js</code> đủ vòng đời 4 pha, dữ liệu <code>SharedArray</code>, xác thực theo VU, &ge;2 chỉ số tự định nghĩa, ngưỡng chuẩn hoá theo endpoint (kèm <code>count</code> + <code>expected_response:true</code>), <code>abortOnFail</code> và <code>teardown()</code> bất biến.</td></tr>
  </tbody>
</table>

<h4>Đầu ra cần commit vào Git cho Mốc dự án 3</h4>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>k6/m3-suite.js</code> + <code>k6/data/test-users.csv</code> (chỉ dùng <code>@*.test</code>, không chứa mật khẩu)</div><div class="lz-nsub">Triển khai trọn <code>init/setup/default/teardown</code>, <code>SharedArray</code>, cache + refresh token theo VU, <code>Counter/Gauge/Rate/Trend</code>, tag endpoint chuẩn hoá, <code>sleep()</code> ngoài <code>group()</code>, ngưỡng có <code>abortOnFail</code> + <code>delayAbortEval</code> và dọn <code>run_id</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>docs/m3-k6-audit-and-hygiene.md</code> — Nhật ký kiểm toán, đặc tả ngưỡng &amp; bằng chứng dọn sạch</div><div class="lz-nsub">Ghi rõ 7 lỗi khởi đầu đã sửa, lý do chọn từng ngưỡng và <code>delayAbortEval</code>, cách cô lập tài khoản thật/PII/R2/email, cùng lệnh vỏ CI dùng <code>set -o pipefail</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>manifests/m3-k6-audit-report.json</code> &amp; <code>perf-log.md</code> (gắn thẻ Git <code>milestone-3</code>)</div><div class="lz-nsub">Lưu số đo TRƯỚC &rarr; FIX 1 &rarr; FIX 2 &rarr; FIX 3 &rarr; FIX 4 gắn mã commit SHA, chứng minh còn <code>0</code> dòng rác sau <code>teardown()</code>, ghi chú giới hạn số đo và nối từng lượt đo Luật vàng vào <code>perf-log.md</code>.</div></div></div>
</div>

<div class="note-ct"><p><strong>Sự cố thật, tình huống &ldquo;Nếu… thì sao?&rdquo; và góc kẻ xấu cho Mốc dự án 3:</strong> (1) <strong>Bài học từ chính <code>cuongthai.com</code>:</strong> ngày <strong>10/10/2026</strong>, chạy test/dev ở máy cá nhân với khoá R2 và email thật đã để lại <strong>98 tệp rác</strong> trên bucket R2 production và gửi hàng chục thư trả về tới địa chỉ giả — đúng lý do Mốc 3 bắt buộc tài khoản <code>@labflow.test</code>, bí mật qua <code>__ENV</code>, hộp cát lưu trữ/email và dọn <code>run_id</code> bất biến. Các sự cố <strong>02/07/2026</strong> (bản build cũ thiếu <code>/api/v1/gifs</code> trả <code>404</code>) và <strong>18/08/2026</strong> (nhầm Dockerfile Alpine/musl với Prisma glibc gây API chết <code>502</code> ~7 phút) cho thấy bài kiểm tra khói (smoke test) có <code>checks</code> + ngưỡng thoát mã <code>99</code> chạy trên <strong>đúng image/bản deploy thực tế</strong> có thể phát hiện sớm lỗi trước khi chuyển lưu lượng production (còn bài test CI chỉ chạy trên mã dev hoặc bản build khác sẽ không bắt được lỗi đóng gói/Dockerfile). Nhớ thêm Cloudflare cắt request quá ~100–125 giây (lỗi <code>524</code>), nên tách <code>http_req_waiting</code> với <code>receiving</code> rất quan trọng với tuyến trả dữ liệu lớn. (2) <strong>Sự cố công khai đã kiểm nguồn:</strong> <a href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">Discord (06/03/2023)</a> báo cáo riêng <code>p99</code> đọc và ghi (đọc tin cũ <code>40–125 ms &rarr; 15 ms</code>, ghi <code>5–70 ms &rarr; 5 ms</code>) chứ không trộn chung vào một số toàn cục; <a href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">Cloudflare (18/11/2025)</a> cho thấy dữ liệu tự sinh phình ngoài giới hạn (tệp đặc trưng Bot Management vượt trần 200 feature trong proxy lõi FL2) có thể kéo sập <code>5xx</code> diện rộng; <a href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">GitLab.com (31/01/2017)</a> nhắc nhở lệnh dọn/bảo trì CSDL phải có rào chắn chặt (không bao giờ chấp nhận tham số nguy hiểm kiểu <code>all_rows</code>); và định tính từ <strong>HealthCare.gov (01/10/2013)</strong> cùng <strong>Ticketmaster (15/11/2022)</strong> nhắc hậu quả của việc kiểm chứng tải quá muộn. (3) <strong>Tình huống &ldquo;Nếu… thì sao?&rdquo; &amp; góc kẻ xấu:</strong> Nếu runner CI bị ngắt giữa chừng trước khi <code>teardown()</code> kịp chạy thì sao? Đặt thêm tác vụ quét hằng đêm trên staging xoá các dòng có <code>is_load_test = TRUE AND created_at &lt; NOW() - INTERVAL &#39;2 hours&#39;</code>. Kẻ xấu lợi dụng gì? Nhồi đăng nhập (credential stuffing) đánh cạn CPU hàm <code>scrypt</code>/<code>bcrypt</code>, gửi tham số truy vấn ngẫu nhiên làm nổ lực lượng nhãn hệ thống giám sát (cardinality DoS), hoặc dò tài khoản test/tuyến dọn dữ liệu bị lộ lên production. <strong>Cách phòng:</strong> giới hạn tần suất theo IP &amp; theo tài khoản (<a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">Thiết kế API 5.3</a>; sẽ học kỹ phòng thủ lưu lượng ở <a href="/courses/ddos-protection">Chống DDoS</a>), chuẩn hoá nhãn chỉ số, khoá tuyến <code>/api/test-runs/*</code> chỉ bật khi <code>LOAD_TEST_MODE=true</code> trên staging nội bộ, và khoá thư mục ngưỡng <code>k6/</code> bằng luật bảo vệ nhánh (<a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1</a>).</p></div>

<div class="callout ok"><p><strong>🎯 Mốc dự án 3 — Đạt khi:</strong></p><ul><li><code>k6/m3-suite.js</code> sạch lỗi cú pháp, không dùng API riêng của Node, không cứng mật khẩu, có <code>SharedArray</code> giả lập, xác thực theo VU + làm mới chủ động, chỉ số tự định nghĩa (tách xung đột <code>409</code> khỏi Rate/Trend thành công <code>201</code>), tag chuẩn hoá, <code>sleep()</code> ngoài <code>group()</code>, ngưỡng <code>{expected_response:true}</code> + <code>count</code> + <code>abortOnFail</code> và <code>teardown()</code> bất biến.</li><li>Cả ba kịch bản trong <code>chay/perf-3-6-lab/</code> chạy thành công trên máy bạn, chứng minh tiến trình TRƯỚC &rarr; FIX 1..FIX 4 (1 thay đổi/bước), <code>/bin/bash</code> <code>pipefail</code> thật bắt mã <code>99</code>, và còn <code>0</code> dòng rác sau dọn.</li><li>Đã commit <code>docs/m3-k6-audit-and-hygiene.md</code>, <code>manifests/m3-k6-audit-report.json</code> cùng <code>perf-log.md</code> cập nhật và gắn thẻ Git <code>milestone-3</code>.</li></ul></div>

<h3>Ở công ty làm thế nào</h3>
<p>Các đội kỹ thuật vận hành k6 chuyên nghiệp quản trị mã kiểm thử tải nghiêm ngặt như mã sản phẩm:</p>
<ol>
  <li><strong>Lưu chung trong <code>tests/perf/</code> có duyệt PR &amp; <code>CODEOWNERS</code>:</strong> Kịch bản k6 và tệp ngưỡng nằm cạnh mã backend để không ai âm thầm nới <code>p(95)&lt;300</code> thành <code>p(95)&lt;3000</code> trong một PR mà không qua Tech Lead/SRE duyệt.</li>
  <li><strong>Bắt buộc thử làm cổng CI &ldquo;đỏ&rdquo; trước khi tin &ldquo;xanh&rdquo;:</strong> Trước khi đưa job k6 mới vào CI, kỹ sư cố tình phá một ngưỡng để kiểm chứng pipeline thực sự báo đỏ (mã thoát <code>99</code>, không bị <code>| tee</code> hay <code>|| true</code> nuốt mất) và vẫn tải được <code>k6-summary.json</code> nhờ <code>if: always()</code>.</li>
  <li><strong>Kho tài khoản giả lập riêng + quản lý bí mật:</strong> Môi trường staging gieo sẵn hàng nghìn tài khoản <code>@*.test</code> gắn cờ <code>is_load_test = TRUE</code>, tiêm mật khẩu duy nhất qua CI Secrets (<code>__ENV</code>), và chuyển hướng email/lưu trữ vào hộp cát để tuyệt đối không đụng dữ liệu khách thật.</li>
  <li><strong>Quy ước bộ nhãn (tag taxonomy) &amp; ngân sách lực lượng nhãn:</strong> Đội chốt danh sách nhỏ các nhãn được phép (<code>endpoint</code>, <code>flow</code>, <code>name</code>) và cấm đưa ID động, UUID hay email người dùng vào nhãn trước khi nối k6 sang Prometheus/Grafana (học ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-4-xuat-so-lieu">Bài 4.4</a>).</li>
  <li><strong>Vệ sinh dữ liệu 2 lớp (<code>teardown()</code> + tác vụ quét định kỳ):</strong> Mỗi lần chạy tự xoá theo <code>run_id</code> trong <code>teardown()</code>, kèm một cron hằng đêm dọn các dòng <code>is_load_test = TRUE</code> mồ côi nếu runner CI từng chết đột ngột.</li>
</ol>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Thực tập sinh / Fresher] &ldquo;Trong k6, tỉ lệ <code>check()</code> tụt còn 85% mà GitHub Actions vẫn báo xanh mã thoát 0. Vì sao và bạn sửa thế nào?&rdquo;</strong><br/>
    <em>Câu trả lời mẫu:</em> Theo thiết kế, <code>check()</code> chỉ thống kê tỉ lệ đạt/trượt chứ <em>không</em> tự làm bài test thất bại — thiếu <code>options.thresholds</code> thì k6 vẫn thoát <code>0</code>. Cách sửa là thêm <code>thresholds: { checks: [&#39;rate&gt;0.99&#39;] }</code> (trượt sẽ thoát mã <code>99</code>), bọc <code>res.json()</code> trong <code>try/catch</code> để HTML <code>502</code>/<code>503</code> không văng ngoại lệ chưa bắt, và bật <code>set -o pipefail</code> trong shell CI nếu nối đường ống với <code>tee</code>.<br/>
    <em>Câu hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> &ldquo;Sao k6 không dừng ngay ở <code>check()</code> sai đầu tiên như <code>expect()</code> trong Vitest?&rdquo; — Vì dưới tải lớn, tỉ lệ lỗi lẻ 0,1% có thể vẫn nằm trong ngân sách lỗi SLO; ta cần đo trọn phân phối hàng nghìn yêu cầu rồi mới phán quyết bằng ngưỡng.<br/>
    <em>Lỗi hay gặp:</em> Trả lời &ldquo;ném <code>throw new Error()</code> khi <code>check()</code> sai&rdquo; (lỗi văng trong <code>default()</code> chỉ huỷ vòng lặp đó chứ không bảo đảm mã thoát <code>107</code>).</li>
  <li><strong>[1–2 năm] &ldquo;Chạy k6 thấy <code>http_req_duration p(95)</code> toàn cục là 14 ms, nhưng khách vẫn kêu bước thanh toán chậm quá 100 ms và lỗi 25%. Hai lỗi k6 nào đã giấu chuyện đó?&rdquo;</strong><br/>
    <em>Câu trả lời mẫu:</em> Thứ nhất là <strong>hiệu ứng trộn lưu lượng &amp; bẫy lỗi trả nhanh</strong>: hơn 95% lượt đọc nhanh cộng lỗi <code>503</code> trả trong 1 ms kéo <code>p(95)</code> toàn cục xuống 14 ms, che khuất hoàn toàn 4% lượt ghi chậm (như <code>booking_create</code> đạt <code>114,6 ms</code> trong bài lab!). Sửa bằng tag theo endpoint và ngưỡng <code>{endpoint:booking_create,expected_response:true}</code> (hoặc <code>Trend</code> riêng chỉ cho <code>201</code> nếu có đánh dấu <code>409</code> là hợp lệ) kèm ngưỡng cỡ mẫu tối thiểu <code>count</code>. Thứ hai là <strong>lỗi mềm Soft HTTP 200</strong>: <code>http_req_failed</code> coi HTTP <code>200 { ok: false }</code> là thành công; phải đo bằng chỉ số <code>Rate</code> tự định nghĩa và đặt ngưỡng cho nó.<br/>
    <em>Câu hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> &ldquo;Nếu <code>report_export</code> có <code>http_req_duration = 33 ms</code> nhưng <code>http_req_waiting = 6 ms</code> thì nút thắt nằm đâu?&rdquo; — Phần lớn thời gian (~27 ms) nằm ở pha tải về <code>http_req_receiving</code> do payload quá lớn chưa phân trang (kiểm tra <code>data_received</code>/req và xem tuyến có stream/chunk hay không trước khi đổ cho SQL).<br/>
    <em>Lỗi hay gặp:</em> Siết chặt ngưỡng <code>http_req_duration</code> toàn cục thay vì tách ngưỡng theo từng endpoint đã gắn tag.</li>
  <li><strong>[1–2 năm] &ldquo;Sao chạy k6 50 VU có đăng nhập thì hoặc CPU máy chủ chạm trần ngay bước login, hoặc 85% request bị 429? Bạn thiết kế luồng auth + CSV thế nào cho sạch?&rdquo;</strong><br/>
    <em>Câu trả lời mẫu:</em> Gọi <code>POST /api/auth/login</code> trong <code>default()</code> bắt máy chủ băm mật khẩu chậm (<code>scrypt</code>/<code>bcrypt</code>) ở mọi vòng lặp, biến bài test thành bài đo CPU login. Đưa về 1 token dùng chung trong <code>setup()</code> thì mọi VU dồn vào cùng một tài khoản nên dính giới hạn tần suất theo user (<code>429</code> — bị tới <code>151/176</code> lượt trong lab) hoặc tranh chấp dòng nóng. Cách chuẩn là nạp tài khoản giả lập <code>@*.test</code> một lần qua <code>SharedArray</code>, gán xác định mỗi VU một tài khoản (<code>exec.vu.idInTest - 1</code>), lưu đệm JWT ở biến cấp module riêng của từng VU và làm mới chủ động trước khi token hết hạn.<br/>
    <em>Câu hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> &ldquo;Sao không <code>data.ids.push(id)</code> trong <code>default()</code> để <code>teardown(data)</code> xoá?&rdquo; — Vì k6 sao chép tách biệt (clone) đối tượng <code>data</code> cho từng VU; thay đổi trong <code>default()</code> không truyền sang VU khác hay <code>teardown()</code>. Hãy sinh <code>runId</code> trong <code>setup()</code>, đóng dấu lên bản ghi ghi mới, rồi gọi <code>DELETE /api/test-runs/:runId</code> bất biến trong <code>teardown()</code>.<br/>
    <em>Lỗi hay gặp:</em> Đọc CSV 50.000 dòng rồi trả mảng đó từ <code>setup()</code> (k6 sẽ nhân bản mảng vào heap từng VU, mất sạch tác dụng của <code>SharedArray</code>!).</li>
  <li><strong>[3+ năm] &ldquo;Trình bày cách bạn đưa ngưỡng k6, <code>abortOnFail</code>, kiểm soát lực lượng nhãn và vệ sinh dữ liệu staging vào quy trình CI/CD của cả đội.&rdquo;</strong><br/>
    <em>Câu trả lời mẫu:</em> Tách hai tầng ngưỡng: ngưỡng SLO chặt không gắn <code>abortOnFail</code> (để CI thất bại mã <code>99</code> mà vẫn giữ trọn phân phối số đo) và ngưỡng cầu dao nới hơn có <code>abortOnFail: true</code> + <code>delayAbortEval</code> (bỏ qua khởi động nguội nhưng ngắt sớm sự cố nặng và vẫn chạy <code>teardown()</code>). Kèm ngưỡng <code>count</code> trên từng <code>http_reqs{endpoint:...}</code> chặn đạt giả 0 mẫu do gõ sai tag. Chuẩn hoá URL động bằng <code>http.url</code> / <code>tags.name</code> giữ lực lượng nhãn cố định. Gọi k6 dưới <code>set -euo pipefail</code>, tải tệp <code>--summary-export</code> bằng <code>if: always()</code>, bắt buộc <code>LOAD_TEST_MODE=true</code> + tài khoản giả lập + hộp cát dịch vụ ngoài, và kèm cron dọn rác staging phòng runner chết giữa chừng.<br/>
    <em>Câu hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> &ldquo;Khi <code>abortOnFail</code> cắt ngang giữa chừng, k6 thoát mã <code>108</code> hay <code>99</code>, và <code>teardown()</code> có chạy không?&rdquo; — Thoát mã <strong><code>99</code></strong> (<code>ThresholdsHaveFailed</code>; còn <code>108</code> là gọi tường minh <code>exec.test.abort()</code>) và <code>teardown()</code> vẫn chạy bình thường để dọn dữ liệu.<br/>
    <em>Lỗi hay gặp:</em> Thêm <code>|| true</code> sau lệnh <code>k6 run</code> để bước tải tệp báo cáo phía sau kịp chạy — làm vậy sẽ xoá sạch mã <code>99</code> khiến CI xanh giả; phải dùng <code>if: always()</code> của bước tải tệp.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy mã khởi đầu <code>node chay/perf-3-6-lab/01-naive-k6-audit-starter.mjs</code>. Ghi lại cách <code>global p(95) = 17,95 ms</code> (chủ yếu vì lượt đặt phòng chỉ chiếm <code>24/600 = 4,0%</code> &lt; đuôi 5%) và <code>exit_code = 0</code> đã che giấu <code>96</code> lượt đăng nhập mỗi vòng, <code>10</code> lỗi phân tích HTML <code>503</code> trên <code>GET /api/rooms</code> (<code>1,67%</code> tổng request), <code>6/24</code> lỗi mềm Soft HTTP 200, <code>387</code> chuỗi URL động, <code>86,43 ms</code> độ trễ nhóm bị độn và <code>18</code> dòng rác nằm lại CSDL.</li>
<li>Chạy trọn lời giải tham khảo <code>node chay/perf-3-6-lab/02-chapter3-complete-suite-solution.mjs</code>. Theo dõi đủ 5 chặng: rào chắn <code>403</code> &amp; Chiến lược C (<code>21,5 ms</code> vs A <code>45,2 ms</code> &amp; B dính <code>151</code> lỗi <code>429</code>), Chặng 2 Luật vàng 1 thay đổi/bước (<code>2A</code> lỗi <code>sleep</code> trong <code>group</code> &rarr; <code>2B</code> TRƯỚC &rarr; <code>2C</code> FIX 1 phân trang kéo <code>Browse Rooms</code> <code>112,4 &rarr; 34,6 ms</code> &rarr; <code>2D</code> FIX 2 bỏ <code>503</code> &rarr; <code>2E</code> FIX 3 sửa Soft 200 nhưng vẫn thoát <code>99</code> &rarr; <code>2F</code> FIX 4 hạ chờ đặt phòng mô phỏng <code>110 &rarr; 12 ms</code> làm <code>p(95)</code> request giảm <code>114,7 &rarr; 15,5 ms</code> và thoát <code>0</code>), Chặng 3 mô phỏng <code>abortOnFail</code> tiết kiệm <code>78,2%</code> yêu cầu sự cố + <code>delayAbortEval</code>, và Chặng 4 <code>teardown()</code> bất biến thu nhỏ tệp SQLite từ <code>1180,0 &rarr; 80,0 kB</code>.</li>
<li>Chạy kiểm chéo độc lập <code>node chay/perf-3-6-lab/03-ci-exitcode-sharedarray-and-ab.mjs</code> (cần <code>/bin/bash</code> và <code>/usr/sbin/ab</code>). Quan sát <code>SharedArray</code> giảm RSS <code>1,90&times;</code> trên 12 luồng, <code>/bin/bash</code> thật với <code>| tee</code> thiếu <code>pipefail</code> nuốt mã <code>99</code> thành <code>0</code>, và <code>ab</code> báo <code>29.832,62 RPS / Failed=0</code> trên API đặt phòng đang hỏng.</li>
<li>Thí nghiệm tự tay: mở <code>02-chapter3-complete-suite-solution.mjs</code>, siết hằng số <code>BOOKING_P95_SLO_MS</code> từ <code>50.0</code> xuống <code>10.0</code> (hoặc hạ <code>WARMUP_DELAY_EVAL_MS</code> từ <code>1400</code> xuống <code>200</code>) rồi chạy lại để thấy Chặng 2F (hoặc Chặng 3 C2) lật từ <code>exit=0 (PASS)</code> sang <code>exit=99 (FAIL)</code> — xác nhận cổng thật sự bật đỏ khi vi phạm SLO (xong nhớ trả lại giá trị cũ).</li>
<li>Commit <code>k6/m3-suite.js</code>, <code>k6/data/test-users.csv</code>, <code>docs/m3-k6-audit-and-hygiene.md</code>, <code>manifests/m3-k6-audit-report.json</code> cùng <code>perf-log.md</code> cập nhật vào kho dự án của bạn dưới thẻ Git <code>milestone-3</code>.</li>
</ol>
<pre><code class="language-bash">node chay/perf-3-6-lab/01-naive-k6-audit-starter.mjs
node chay/perf-3-6-lab/02-chapter3-complete-suite-solution.mjs
node chay/perf-3-6-lab/03-ci-exitcode-sharedarray-and-ab.mjs</code></pre>
<p><strong>Đạt khi:</strong> Cả ba tệp thoát mã <code>0</code> trên máy bạn; <code>02-chapter3-complete-suite-solution.mjs</code> in <code>2B..2E =&gt; Simulated k6 Exit Code : 99 (FAIL)</code>, <code>2F =&gt; Simulated k6 Exit Code : 0 (PASS)</code>, <code>teardown() #2 =&gt; deletedRows=0 (idempotent!)</code> và <code>"overall_verdict": "PASS"</code>; <code>03-ci-exitcode-sharedarray-and-ab.mjs</code> in <code>Real bash | tee WITH set -o pipefail =&gt; $?=99 (CAUGHT!)</code>; và kho dự án đã gắn thẻ <code>milestone-3</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">k6 4-phase lifecycle (vòng đời 4 pha của k6)</span><span class="v"><code>init</code> (chạy mỗi VU + kiểm tra, cấm HTTP) &rarr; <code>setup()</code> (1 lần, trả <code>data</code> bản sao) &rarr; <code>default(data)</code> (lặp mỗi VU) &rarr; <code>teardown(data)</code> (1 lần cuối bài, chạy cả khi dừng sớm).</span></div>
  <div class="kv"><span class="k"><code>check()</code> vs. <code>thresholds</code> (kiểm tra vs ngưỡng)</span><span class="v"><code>check()</code> chỉ đếm tỉ lệ đúng/sai và luôn thoát <code>0</code>; <code>thresholds</code> mới biến số đo thành phán quyết CI đạt (<code>0</code>) hay trượt (<code>99</code>).</span></div>
  <div class="kv"><span class="k"><code>expected_response:true</code> (nhãn phản hồi hợp lệ)</span><span class="v">Nhãn phụ có sẵn của k6 lọc bỏ lỗi <code>4xx</code>/<code>5xx</code> bất ngờ; khi đánh dấu <code>409</code> là hợp lệ bằng <code>expectedStatuses(201, 409)</code>, cần tách độ trễ <code>201</code> ra <code>Trend</code> riêng để <code>409</code> trả nhanh không làm loãng <code>p(95)</code>.</span></div>
  <div class="kv"><span class="k"><code>abortOnFail</code> &amp; <code>delayAbortEval</code> (cầu dao dừng sớm &amp; độ trễ soi)</span><span class="v">Tuỳ chọn cắt ngang bài test khi sự cố nặng (vẫn chạy <code>teardown()</code> và thoát <code>99</code>) sau khi bỏ qua giai đoạn khởi động nguội ban đầu.</span></div>
  <div class="kv"><span class="k"><code>http_req_waiting</code> vs. <code>receiving</code> (chờ byte đầu vs tải thân)</span><span class="v"><code>waiting</code> (TTFB) là thời gian máy chủ/CSDL xử lý tới byte đầu; <code>receiving</code> là thời gian tải toàn bộ thân phản hồi (nhảy vọt khi trả payload khổng lồ).</span></div>
  <div class="kv"><span class="k">Tag cardinality &amp; <code>group()</code> (lực lượng nhãn &amp; nhóm hành trình)</span><span class="v">Chuẩn hoá URL bằng <code>name</code>/<code>http.url</code> chặn nổ số chuỗi tốn RAM; để <code>sleep()</code> ngoài <code>group()</code> giúp <code>group_duration{group:::Tên}</code> đo đúng thời gian API.</span></div>
  <div class="kv"><span class="k"><code>SharedArray</code> &amp; per-VU JWT cache (mảng dùng chung &amp; đệm token theo VU)</span><span class="v">Nạp CSV 1 lần trong <code>init</code> giảm RAM từ <code>O(VU &times; dòng)</code> về <code>O(dòng)</code>; lưu đệm + làm mới JWT theo từng VU tránh cả bão CPU <code>scrypt</code> lẫn lỗi <code>429</code> dùng chung 1 tài khoản.</span></div>
  <div class="kv"><span class="k">Idempotent <code>run_id</code> cleanup (dọn dữ liệu bất biến theo mã lượt chạy)</span><span class="v">Đóng dấu <code>runId</code> từ <code>setup()</code> vào mọi bản ghi test và chỉ xoá dòng <code>is_load_test = TRUE</code> trong <code>teardown()</code> để gọi nhiều lần vẫn an toàn và staging luôn sạch.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Kịch bản kiểu k6 thiếu ngưỡng vẫn thoát mã <code>0</code> với <code>global p(95) = 17,95 ms</code> (chủ yếu vì đặt phòng chỉ chiếm <code>24/600 = 4,0%</code> &lt; đuôi 5%) dù giấu liền bảy lỗi Chương 3 — gồm <code>96</code> lượt đăng nhập <code>scrypt</code> mỗi vòng, <code>10</code> lỗi phân tích HTML <code>503</code> trên <code>GET /api/rooms</code> (<code>1,67%</code> tổng request), <code>6/24</code> lỗi mềm Soft HTTP 200, <code>387</code> chuỗi URL động, <code>group_duration</code> bị độn và <code>18</code> dòng rác nằm lại CSDL.</li>
  <li>Bắt buộc dùng tài khoản giả lập <code>@labflow.test</code> (<code>403</code> với email thật), cache một JWT cho mỗi VU kèm làm mới chủ động trước khi hết hạn (kéo <code>iter_p95</code> nhanh hơn <code>2,1&times;</code> từ <code>45,2 &rarr; 21,5 ms</code>, <code>0</code> lỗi <code>429</code> và <code>0</code> lỗi <code>401</code> so với <code>151</code> lỗi <code>429</code> khi dùng chung 1 token), và nạp CSV lớn một lần bằng <code>SharedArray</code> kết hợp chia chỉ số xác định (giảm RSS <code>1,90&times;</code> trên 12 luồng V8, <code>0</code> lượt trùng).</li>
  <li>Tuyệt đối không tin <code>http_req_duration p(95)</code> toàn cục chưa lọc: ở Chặng 2B/2E, <code>p(95)</code> toàn cục nhìn rất xanh (<code>14,5 ms</code> và <code>2,8 ms</code>) trong khi <code>booking_create</code> gắn tag vẫn chậm <code>114,6 ms</code> / <code>114,7 ms</code>! Hãy ghép tag chuẩn hoá theo endpoint với <code>{expected_response:true}</code>, 4 chỉ số tự định nghĩa (tách xung đột <code>409</code> hợp lệ khỏi Rate/Trend thành công <code>201</code>), ngưỡng cỡ mẫu tối thiểu <code>count</code> và đặt <code>sleep()</code> ngoài <code>group()</code>.</li>
  <li>Áp đúng Luật vàng mỗi lần một thay đổi: <code>FIX 1</code> phân trang <code>report_export</code> (<code>98,3 MB &rarr; 6,4 kB</code>, <code>receiving 27,33 &rarr; 0,01 ms</code>, riêng thay đổi này đã kéo <code>Browse Rooms</code> từ <code>112,4 &rarr; 34,6 ms</code>); <code>FIX 2</code> bỏ <code>503</code> (<code>6,18% &rarr; 0,00%</code>); <code>FIX 3</code> sửa Soft HTTP 200 (<code>75% &rarr; 100%</code>) nhưng mã thoát vẫn là <code>99</code>; và <code>FIX 4</code> hạ thời gian chờ đặt phòng mô phỏng (<code>setTimeout 110 &rarr; 12 ms</code>), kéo <code>p(95)</code> của cả request đặt phòng từ <code>114,7 &rarr; 15,5 ms</code> và đưa bài test về mã thoát <code>0</code>.</li>
  <li>Dùng <code>abortOnFail</code> + <code>delayAbortEval</code> trong k6 (được minh hoạ qua mô phỏng <code>setInterval</code> ở Chặng 3: cắt <code>78,2%</code> yêu cầu thừa lúc sự cố mà vẫn chạy <code>teardown()</code> và tránh cắt nhầm khởi động nguội), luôn bật <code>set -o pipefail</code> khi nối ống <code>| tee</code> (đã kiểm chứng trên <code>/bin/bash</code> thật), và nhớ giới hạn của mô hình Đóng (<code>vus/duration</code>) cùng phép chạy đơn chung tiến trình — cần warm-up, lặp nhiều lần, tách tiến trình tạo tải và nâng lên <code>arrival-rate</code> ở Bài 4.1 trước khi kết luận cho production.</li>
  <li>Giữ staging sạch bóng bằng <code>run_id</code> sinh trong <code>setup()</code> và <code>DELETE /api/test-runs/:runId</code> bất biến + <code>VACUUM</code> trên SQLite (<code>1180,0 &rarr; 80,0 kB</code>, bảo toàn nguyên vẹn <code>200 &rarr; 200</code> dòng thật, chặn ID sai bằng <code>400</code>; còn trên PostgreSQL phải khôi phục snapshot/template nếu muốn nền vật lý giống hệt), rồi chốt Mốc dự án 3 dưới thẻ Git <code>milestone-3</code> trước khi bước sang Chương 4.</li>
</ul>

<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6</span><span class="lc-sub">Tra cứu gốc về vòng đời 4 pha, checks, thresholds, abortOnFail, chỉ số tự định nghĩa, tags, groups, SharedArray và mã thoát.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Alerting on SLOs</span><span class="lc-sub">Cách các đội kỹ thuật chuyển SLO và ngân sách lỗi thành ngưỡng đạt/không đạt khách quan.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Apache HTTP Server — ab (ApacheBench)</span><span class="lc-sub">Tài liệu chính thức của công cụ mô hình Đóng một endpoint được kiểm chéo ở Phần C tệp 03-ci-exitcode-sharedarray-and-ab.mjs.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL</span><span class="lc-sub">Tra cứu cú pháp DELETE ... USING và VACUUM ANALYZE khi chạy bước dọn dữ liệu Mốc 3 trên staging PostgreSQL.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Báo cáo sự cố Cloudflare (18/11/2025)</span><span class="lc-sub">Bài học thực tế về kiểm soát kích thước dữ liệu tự sinh và giữ công tắc tắt an toàn toàn cục.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Báo cáo sự cố CSDL GitLab.com (31/01/2017)</span><span class="lc-sub">Vì sao mọi lệnh xoá/dọn CSDL đều cần kiểm định dạng chặt chẽ, phạm vi rõ ràng và bản sao lưu đã kiểm thử.</span></span>
</a>
<div class="note-ct"><p><strong>Bước tiếp theo:</strong> Khoá chặt kiến thức Chương 3 với bộ 8 câu trắc nghiệm tình huống ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-7-quiz">Kiểm tra Chương 3 (Bài 3.7)</a>, sau đó nâng cấp kịch bản k6 Mốc 3 từ <code>vus/duration</code> cơ bản lên các scenario mô hình Mở (arrival-rate) và trộn nhiều luồng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Bài 4.1</a>.</p></div>
</div>
`,
    },
    {
      title: "3.7 — Chapter 3 quiz|||3.7 — Kiểm tra Chương 3",
      slug: "perf-3-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 3: kiến trúc lõi Go + JS VM của k6, vòng đời 4 pha và check()/sleep(), threshold + abortOnFail + mã thoát CI, http_req_waiting vs receiving + custom metrics + tag/group(), xác thực + SharedArray + dọn dữ liệu teardown(), và tổng hợp Mốc dự án 3.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.7 · Chapter 3 Quiz</span>
<h2>Verify you can write trustworthy Grafana k6 suites before scaling to Chapter 4</h2>
<p class="lead">Eight scenario questions in 20 minutes covering every lesson of Chapter 3 — from k6's Go core + isolated JS VMs and 4-stage lifecycle to <code>check()</code> vs. <code>thresholds</code>, <code>abortOnFail</code> and CI exit codes, <code>http_req_waiting</code> vs. <code>receiving</code>, custom metrics, endpoint tags and <code>group()</code>, per-VU auth + <code>SharedArray</code> + idempotent <code>teardown()</code> cleanup, and Milestone 3. Note: all benchmark numbers cited across the review map, trap boxes, and quiz questions come from the Node.js simulations of Lessons 3.1–3.6 (plus real <code>ab</code> runs where noted), not real k6 CLI output — use them to diagnose k6 mechanics, keeping in mind that real k6 runs produce different absolute numbers.</p>

<div class="callout ok">
<p><strong>Target: 7/8.</strong> The two engineering instincts that turn a toy script into a reliable k6 gate: (1) <em>never trust an exit code <code>0</code> until you verify how it can fail</em> — pair guarded <code>check()</code> with <code>options.thresholds</code> on <code>{expected_response:true}</code> and tagged low-volume routes, declare each tag name once as a shared constant across the request, latency threshold, and companion <code>http_reqs</code> <code>count</code> guard (a <code>count</code> guard alone only catches a wrong request tag or a shared-string mismatch, not an isolated typo in the latency selector), and enable <code>set -o pipefail</code> whenever piping <code>k6 run</code>; and (2) <em>respect VU isolation and staging hygiene</em> — remember k6 is NOT Node.js, never mutate <code>setup()</code> <code>data</code> expecting <code>teardown()</code> to see it, load big CSVs via <code>SharedArray</code>, cache tokens per VU, and delete only synthetic <code>run_id</code> test rows.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
<li>I understand why k6 uses a Go core with isolated JS VMs (NOT Node.js — no <code>node:fs</code> or <code>axios</code>), why <code>ab</code> on one static GET URL gives false greens, how to connect Docker k6 to a host API via <code>host.docker.internal</code>, and what k6 OSS already includes (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-1-gioi-thieu">Lesson 3.1</a>).</li>
<li>I can trace the 4-stage lifecycle (<code>init</code> → <code>setup</code> → <code>default</code> → <code>teardown</code>), explain VU <code>data</code> isolation, guard <code>res.json()</code> inside <code>check()</code>, pass <code>sleep()</code> in seconds with jitter + staggered start, and separate <code>http_req_duration</code> from <code>iteration_duration</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-2-script-dau">Lesson 3.2</a>).</li>
<li>I can write <code>options.thresholds</code> across <code>Trend</code>/<code>Rate</code>/<code>Counter</code>/<code>Gauge</code> (decimal <code>0.0–1.0</code> for <code>Rate</code>), defeat fast-503 masking with <code>{expected_response:true}</code>, scope <code>http.expectedStatuses()</code> per request, pair <code>abortOnFail</code> with <code>delayAbortEval</code>, and preserve exit code <code>99</code> through <code>set -o pipefail</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Lesson 3.3</a>).</li>
<li>I can separate backend wait (<code>http_req_waiting</code> / TTFB) from payload download (<code>http_req_receiving</code>), instantiate <code>Counter</code>/<code>Gauge</code>/<code>Rate</code>/<code>Trend</code> in <code>init</code>, tag low-volume routes without exploding URL cardinality, and place <code>sleep()</code> outside <code>group()</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-4-metric-tag">Lesson 3.4</a>).</li>
<li>I can choose per-VU token caching + proactive JWT refresh over login-per-iter or one shared token, share CSV data via <code>SharedArray</code> with deterministic indexing, enforce synthetic <code>@labflow.test</code> accounts + <code>__ENV</code> secrets, and clean up <code>run_id</code> rows in an idempotent <code>teardown()</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-5-auth-data">Lesson 3.5</a>).</li>
<li>I can audit a naive k6 suite on LabFlow v3.0, isolate fixes one change per step under the Golden Rule, separate intentional <code>409</code> conflicts into a dedicated <code>Counter</code>, and state measurement caveats honestly in a Milestone 3 report (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-6-lab">Lab 3</a>).</li>
</ul>

<h3>Symbol &amp; k6 shorthand quick reference</h3>
<table>
<thead><tr><th>Symbol / API</th><th>Meaning in Chapter 3 metrics &amp; quiz questions</th></tr></thead>
<tbody>
<tr><td><code>init / setup / default / teardown</code></td><td>k6's four lifecycle stages: <code>init</code> runs per VU (+ options pass, no <code>http.*</code>), <code>setup()</code> runs once and sends serialized copies of <code>data</code>, <code>default(data)</code> loops per VU, and <code>teardown(data)</code> runs once at the end.</td></tr>
<tr><td><code>check()</code> vs <code>thresholds</code></td><td><code>check()</code> only records pass/fail ratios and exits <code>0</code> on its own; <code>options.thresholds</code> turns metric limits into an automated PASS (<code>0</code>) or FAIL (<code>99</code>) gate.</td></tr>
<tr><td><code>sleep(sec)</code></td><td>Pauses a VU in <strong>seconds</strong> (e.g., <code>sleep(0.25)</code> = 250 ms; <code>sleep(250)</code> = 4 min 10 s); included in <code>iteration_duration</code> and inside any enclosing <code>group_duration</code>, NOT in <code>http_req_duration</code>.</td></tr>
<tr><td><code>{expected_response:true}</code></td><td>Built-in k6 sub-metric filter selecting only expected HTTP statuses (default <code>200–399</code> or overridden via <code>http.expectedStatuses(...)</code>), preventing fast <code>503</code> errors from dragging <code>p(95)</code> down.</td></tr>
<tr><td><code>abortOnFail</code> / <code>delayAbortEval</code></td><td>Threshold options that stop a broken test early (still running <code>teardown()</code> and exiting <code>99</code>) while postponing early-abort checks during cold-start warm-up without erasing early samples. Local k6 evaluates thresholds roughly every ~2 s (the Lesson 3.3 Node.js simulator polls every 250 ms, so real k6 cuts later and sends a different number of extra requests).</td></tr>
<tr><td>Exit codes <code>0 / 99 / 107 / 108</code></td><td>k6 process exit codes: <code>0</code> = PASS, <code>99</code> = <code>ThresholdsHaveFailed</code>, <code>107</code> = fatal <code>ScriptException</code> (init/setup/teardown/syntax; NOT unhandled errors inside <code>default()</code>), <code>108</code> = <code>ScriptAborted</code> (<code>exec.test.abort()</code>).</td></tr>
<tr><td><code>http_req_duration</code></td><td>Equals <code>http_req_sending + http_req_waiting + http_req_receiving</code> — excludes <code>blocked</code>, <code>connecting</code>, and <code>tls_handshaking</code>.</td></tr>
<tr><td><code>Counter / Gauge / Rate / Trend</code></td><td>Four custom metric classes in <code>k6/metrics</code> (MUST be created in <code>init</code>): cumulative total, latest value, <code>0.0–1.0</code> boolean pass ratio, and percentile distribution (pass <code>true</code> as 2nd arg of <code>new Trend(name, true)</code> for ms).</td></tr>
<tr><td><code>group_duration{group:::Name}</code></td><td>Wall time inside a top-level <code>group('Name', fn)</code> callback; note the triple colon (<code>group:</code> + prefix <code>::Name</code>) and keep <code>sleep()</code> outside <code>group()</code>.</td></tr>
<tr><td><code>SharedArray</code> / <code>exec.*</code></td><td>Read-only dataset loaded once in <code>init</code> and shared across VUs to avoid <code>O(VUs × rows)</code> RAM; pair with <code>exec.vu.idInTest - 1</code> or <code>exec.scenario.iterationInTest</code> for zero-duplicate row partitioning.</td></tr>
</tbody>
</table>

<div class="callout ok">
<p><strong>What interviewers ask — and what engineering teams do in production:</strong></p>
<ul>
<li><em>"Why does k6 refuse <code>import fs from 'node:fs'</code>, and why did my 500-VU script OOM?"</em> — k6 is a Go binary embedding isolated JS VMs per VU, not Node.js. Without <code>SharedArray</code>, every VU parses its own copy of large CSV/JSON fixtures in <code>init</code> (scaling RAM linearly as <code>O(VUs × rows)</code>) — and returning a huge array from <code>setup()</code> still clones it into every VU.</li>
<li><em>"My k6 checks dropped to 85% and <code>res.json()</code> threw a JSON parse error (<code>GoError</code> in k6; <code>SyntaxError</code> in the Node.js simulation), yet GitHub Actions passed green — why?"</em> — Three layered traps: <code>check()</code> never fails a test without <code>options.thresholds</code>, unhandled exceptions in <code>default()</code> do not exit <code>107</code> (and skip checks), and piping <code>k6 run ... | tee k6.log</code> without <code>set -o pipefail</code> swallows k6's exit code <code>99</code> behind <code>tee</code>'s <code>0</code>.</li>
<li><em>"<code>http_req_duration p(95)</code> is 19.6 ms, yet users complain booking takes 350 ms — what happened?"</em> — Blended traffic hides a 4% slow write under 96% fast reads, and fast 1 ms <code>503</code> errors drag combined <code>p(95)</code> down. Declare each tag name once as a constant (e.g., <code>const TAG_BOOKING = 'booking_create'</code>) and reuse it across the request tags, the <code>{expected_response:true}</code> latency threshold, and a companion <code>http_reqs</code> <code>count</code> guard — a standalone <code>count</code> guard only catches a wrong request tag or a shared-string mismatch, not an isolated typo inside the latency selector.</li>
<li><em>"How do you handle auth tokens and test data cleanup in a k6 load test?"</em> — Cache one token per VU across dedicated synthetic <code>@labflow.test</code> accounts (with proactive refresh before JWT <code>exp</code> in soak tests), load credentials via <code>SharedArray</code> + <code>__ENV</code> secrets, stamp every write with a <code>setup()</code>-generated <code>run_id</code>, and remove only those rows via an idempotent <code>teardown()</code> endpoint gated by <code>is_load_test = TRUE</code>.</li>
</ul>
<p><strong>In real companies:</strong> Teams version k6 scripts under <code>tests/perf/</code> with PR reviews and branch rulesets/CODEOWNERS protecting threshold files from silent loosening, run a fast smoke gate on every PR with <code>set -o pipefail</code> and <code>if: always()</code> artifact upload for <code>--summary-export</code>, normalize all dynamic URLs so Prometheus cardinality never spikes, isolate load-test traffic on sandboxed email/storage accounts, and verify zero leftover test rows after every staging run.</p>
</div>

<h3>Chapter 3 arc at a glance</h3>
<p>Think of turning your pho-shop rehearsal from ad-hoc tasting notes into a signed kitchen quality binder: first you swap a single-button timer for a multi-station kitchen rig with separate cook stations (<strong>3.1 k6 Go core + isolated JS VMs</strong>), then you script opening, serving, customer pacing, and closing cleanup in strict order (<strong>3.2 Lifecycle, <code>check()</code> &amp; <code>sleep()</code></strong>), bolt on an automatic red-stamp rejection gate and gas shutoff valve (<strong>3.3 <code>thresholds</code>, <code>abortOnFail</code> &amp; CI exit codes</strong>), separate broth cooking time from bagging-10-bowls takeout time and label each dish so slow specials cannot hide behind fast drinks (<strong>3.4 <code>waiting</code> vs. <code>receiving</code>, custom metrics, tags &amp; <code>group()</code></strong>), hand every guest their own rehearsal badge from one shared roster and sweep all test bowls after closing (<strong>3.5 Auth, <code>SharedArray</code> &amp; idempotent cleanup</strong>), and certify the full LabFlow v3.0 suite one fix at a time (<strong>3.6 Lab 3</strong>).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Lesson 3.1</span><span class="lz-t">k6 architecture</span><span class="lz-d">Go core + isolated JS VMs (not Node.js), multi-step journeys beating ab false greens, Docker host.docker.internal, and k6 OSS vs Cloud.</span></div>
<div class="lz-step"><span class="lz-k">2. Lesson 3.2</span><span class="lz-t">First script &amp; lifecycle</span><span class="lz-d">init/setup/default/teardown isolation, guarded check() returning exit 0 alone, sleep() in seconds + jitter/stagger, and summary reading.</span></div>
<div class="lz-step"><span class="lz-k">3. Lesson 3.3</span><span class="lz-t">Thresholds &amp; CI gates</span><span class="lz-d">4 metric types, {expected_response:true}, scoped expectedStatuses(), abortOnFail + delayAbortEval, exit codes 0/99/107/108, and pipefail.</span></div>
<div class="lz-step"><span class="lz-k">4. Lesson 3.4</span><span class="lz-t">Metrics, tags &amp; group()</span><span class="lz-d">waiting vs receiving, Counter/Gauge/Rate/Trend in init, endpoint tags + count guards, sleep() outside group(), and URL normalization.</span></div>
<div class="lz-step"><span class="lz-k">5. Lessons 3.5–3.6</span><span class="lz-t">Auth, data &amp; Lab 3</span><span class="lz-d">Per-VU token cache + proactive refresh, SharedArray + deterministic CSV split, synthetic @labflow.test + idempotent run_id teardown, and Milestone 3.</span></div>
</div>

<div class="callout warn">
<p><strong>Real incidents — why Chapter 3 guardrails exist:</strong> On <strong>06/03/2023 (Discord)</strong>, engineers reported <code>p99</code> separately for old-message reads (<code>40–125 ms → 15 ms</code>) and writes (<code>5–70 ms → 5 ms</code>) when moving from 177 Cassandra nodes to 72 ScyllaDB nodes + Rust data services — illustrating why Lesson 3.4 insists on tagging reads and writes separately instead of staring at one blended average. On <strong>18/11/2025 (Cloudflare)</strong>, a ClickHouse permission change duplicated rows in an auto-generated Bot Management feature file past a pre-allocated 200-feature limit in core proxy FL2, where an unhandled Rust <code>unwrap()</code> crashed the proxy and triggered widespread <code>5xx</code> errors — a reminder to validate auto-generated config files like untrusted user input (size limits, duplicate rows), reject bad revisions and handle errors gracefully instead of crashing, and keep a kill switch ready. And on <strong>cuongthai.com</strong>, two real incidents directly motivate Chapter 3's hygiene rules: on <strong>02/07/2026</strong> a stale build missing <code>/api/v1/gifs</code> returned <code>404</code> (motivating automated post-deploy checks + thresholds), and on <strong>10/10/2026</strong> local tests using real keys left <code>98</code> junk files on the production Cloudflare R2 bucket and sent dozens of bounced emails to fake addresses (motivating Lesson 3.5's mandatory storage/email sandboxes and synthetic <code>@labflow.test</code> accounts).</p>
</div>

<h3>Review map by question</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">Q1</span><div class="lz-nbody"><div class="lz-ntitle">k6 Go core vs Node.js, ab false green &amp; Docker localhost trap</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-1-gioi-thieu">Lesson 3.1</a> (Node.js sim Demo 2 60-VU per-VU copy vs shared <code>279.1 → 13.1 ms</code>; Demo 3 real <code>ab</code> <code>65,298.66 RPS</code> vs Node.js sim 2-step <code>exit 99</code>; Docker <code>host.docker.internal</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q2</span><div class="lz-nbody"><div class="lz-ntitle">4-stage lifecycle, VU data isolation, sleep() seconds &amp; summary</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-2-script-dau">Lesson 3.2</a> (Node.js sim Demo 1 VU <code>data</code> copy isolation + <code>runId</code> cleanup pattern, Demo 3A <code>max_50ms_burst 20 → 9</code>, Demo 3B <code>http_req_duration</code> vs <code>iteration_duration</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q3</span><div class="lz-nbody"><div class="lz-ntitle">Guarded check(), decimal Rate, {expected_response:true} &amp; 409</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-2-script-dau">Lesson 3.2</a> (Node.js sim Demo 2 <code>res.json()</code> parse error [<code>GoError</code> in k6; <code>SyntaxError</code> in Node sim] + <code>exit 0</code>) and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Lesson 3.3</a> (Node.js sim Demo 1 <code>151.8</code> vs <code>345.8 ms</code>, <code>expectedStatuses(201, 409)</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q4</span><div class="lz-nbody"><div class="lz-ntitle">abortOnFail, delayAbortEval, exit codes 0/99/107/108 &amp; pipefail</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Lesson 3.3</a> (Node.js sim Demo 2 polling every 250 ms vs ~2 s in real k6: <code>480 → 84</code> reqs &amp; cold-start <code>delayAbortEval</code>; Demo 3 <code>| tee</code> swallowing <code>99 → 0</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q5</span><div class="lz-nbody"><div class="lz-ntitle">http_req_waiting vs receiving &amp; 4 custom metric classes</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-4-metric-tag">Lesson 3.4</a> (Node.js sim Demo 1 <code>162.47 ms</code> TTFB vs <code>32.06 ms</code> 64 MB receiving, Section 2 <code>Counter/Gauge/Rate/Trend</code> in <code>init</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q6</span><div class="lz-nbody"><div class="lz-ntitle">Endpoint tagging, sleep() outside group() &amp; URL cardinality</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-4-metric-tag">Lesson 3.4</a> (Node.js sim Demo 2 <code>19.6</code> vs <code>358.5 ms</code> + shared tag constant with <code>count</code> guard, Demo 3A <code>group:::Browse Rooms</code> <code>280.6 → 25.2 ms</code>, Demo 3B <code>5,000 → 1</code> series).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q7</span><div class="lz-nbody"><div class="lz-ntitle">Per-VU auth + refresh, SharedArray CSV &amp; idempotent cleanup</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-5-auth-data">Lesson 3.5</a> (Node.js sim Demo 1 Strategies A/B/C + TTL soak, Demo 2 <code>SharedArray</code> + <code>0</code> dupes, Demo 3 <code>@labflow.test</code> + idempotent <code>run_id</code> cleanup).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q8</span><div class="lz-nbody"><div class="lz-ntitle">Milestone 3 synthesis: Golden Rule audit on LabFlow v3.0</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-6-lab">Lab 3</a> (Node.js sim Starter audit + real <code>ab</code>, Stage 2B–2F one-change-per-step fixes, <code>conflict_409</code> Counter, and honest caveats including shared Node.js process).</div></div></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Trap — The triple false-green CI pipeline in k6.</strong> A broken release can slip straight through CI with exit code <code>0</code> in three silent ways: (1) writing <code>check()</code> without <code>options.thresholds</code> (or writing <code>rate&lt;1</code> thinking it means 1%, or misspelling a tag selector instead of declaring the tag name once as a shared constant across the request, latency threshold, and companion <code>http_reqs</code> <code>count</code> guard); (2) gating latency on unfiltered <code>http_req_duration</code> where fast <code>503</code> errors drag <code>p(95)</code> down from <code>345.8 ms</code> to <code>151.8 ms</code> (in the Lesson 3.3 Node.js simulation); and (3) piping <code>k6 run ... | tee k6.log</code> without <code>set -o pipefail</code>, letting <code>tee</code>'s exit code <code>0</code> overwrite k6's exit code <code>99</code>. Always prove your CI gate turns RED on a real breach before trusting GREEN.</p>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Trap — Treating k6 like a shared-memory Node.js script.</strong> Because each VU runs in its own isolated JS runtime, four classic bugs hit beginners on day one: (1) pushing IDs into <code>data</code> inside <code>default()</code> expecting <code>teardown(data)</code> to clean them up (each VU only mutates its own copy); (2) parsing a 50,000-row CSV per VU in <code>init</code> — or returning that huge array from <code>setup()</code> — instead of using <code>SharedArray</code>; (3) putting <code>sleep()</code> in milliseconds (<code>sleep(250)</code> = 250 seconds!) or placing <code>sleep()</code> inside <code>group()</code>; and (4) hitting dynamic URLs without normalizing <code>tags.name</code> or <code>http.url</code>, exploding metric cardinality from <code>1</code> series to thousands.</p>
</div>

<h3>Where to go next</h3>
<p>Score 7/8 or higher and your k6 fundamentals are solid — head straight into Chapter 4 to upgrade from shorthand closed <code>vus + duration</code> scripts to open-model <code>arrival-rate</code> executors, multi-scenario mixes, Prometheus streaming, and real CI workflows: <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">4.1 — Scenarios and executors: constant-vus, ramping-vus, constant-arrival-rate, ramping-arrival-rate</a>. If you score below 6/8, study every explanation on the questions you missed, jump back to the exact lesson in the map above, and retake the quiz until these k6 reflexes feel effortless.</p>
<p><strong>Cross-course foundations to deepen Chapter 3 topics:</strong></p>
<ul>
<li><strong>HTTP, status codes, rate limits &amp; testing assertions:</strong> <a href="/courses/api-design/learn?lessonSlug=api-0-1-http">API Design 0.1</a>, <a href="/courses/api-design/learn?lessonSlug=api-1-3-status">API Design 1.3</a>, <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3</a>, <a href="/courses/testing/learn?lessonSlug=tst-1-1-cau-truc">Testing 1.1</a>, and <a href="/courses/testing/learn?lessonSlug=tst-4-4-co-lap">Testing 4.4</a>.</li>
<li><strong>Observability metrics, cardinality, SLOs &amp; Grafana stack:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-1-bon-loai-chi-so">Observability 4.1</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-4-luc-luong-nhan">Observability 4.4</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3</a>, and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-10-1-danh-cho-ai">Observability 10.1</a>.</li>
<li><strong>Auth, secrets, Docker, Bash exit codes &amp; CI quality gates:</strong> <a href="/courses/web-security/learn?lessonSlug=sec-4-1-mat-khau">Web Security 4.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-4-3-jwt">Web Security 4.3</a>, <a href="/courses/authentication/learn?lessonSlug=auth-11-1-bi-mat">Authentication 11.1</a>, <a href="/courses/docker/learn?lessonSlug=dk-2-1-docker-run">Docker 2.1</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-6-4-ma-thoat-dieu-kien">Linux &amp; Bash 6.4</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-2-4-buoc-ma-thoat">GitHub Actions 2.4</a>, and <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1</a>.</li>
</ul>

<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Official Documentation</span><span class="lc-sub">Authoritative reference for k6 test lifecycle, checks, thresholds, abortOnFail, exit codes, built-in &amp; custom metrics, tags, groups, and SharedArray.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache HTTP Server — ab (ApacheBench) Manual</span><span class="lc-sub">Official reference for ApacheBench flags and limits — helpful for understanding why single-URL closed tools miss multi-step API bugs.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Alerting on SLOs</span><span class="lc-sub">Official engineering guide connecting service-level objectives and error budgets to concrete automated pass/fail thresholds.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages (2023)</span><span class="lc-sub">Production case study tracking separate read vs. write p99 latency targets instead of blending them into one global number.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cloudflare — 18 November 2025 Outage Postmortem</span><span class="lc-sub">Official incident report showing how duplicate rows in a generated feature file exceeded a 200-item cap and hit an unhandled unwrap() crash causing global 5xx errors.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.7 · Kiểm tra Chương 3</span>
<h2>Kiểm tra năng lực viết bộ kịch bản Grafana k6 trung thực trước khi sang Chương 4</h2>
<p class="lead">Tám câu hỏi tình huống trong 20 phút phủ trọn mọi bài của Chương 3 — từ lõi Go + máy ảo JS cô lập của k6 và vòng đời 4 pha cho tới <code>check()</code> vs <code>thresholds</code>, <code>abortOnFail</code> và mã thoát CI, <code>http_req_waiting</code> vs <code>receiving</code>, chỉ số tự định nghĩa, tag endpoint và <code>group()</code>, xác thực theo từng VU + <code>SharedArray</code> + dọn dữ liệu <code>teardown()</code> luỹ đẳng (idempotent: chạy nhiều lần kết quả vẫn như một lần), và tổng hợp Mốc dự án 3. Lưu ý: mọi số đo trong bản đồ ôn, hộp bẫy và câu hỏi đều lấy từ chương trình mô phỏng bằng Node.js của Bài 3.1–3.6 (riêng <code>ab</code> là chạy thật), không phải output k6 thật — dùng để nắm cơ chế k6, còn khi chạy k6 thật con số tuyệt đối sẽ khác.</p>

<div class="callout ok">
<p><strong>Mục tiêu: đạt từ 7/8 trở lên.</strong> Hai phản xạ kỹ thuật biến một kịch bản thử nghiệm thành cổng k6 đáng tin: (1) <em>không bao giờ tin mã thoát <code>0</code> trước khi tự kiểm chứng cách nó báo đỏ</em> — luôn ghép <code>check()</code> có rào chắn với <code>options.thresholds</code> trên <code>{expected_response:true}</code> và tuyến quan trọng đã gắn tag, khai báo tên tag một lần bằng hằng số dùng chung cho request, ngưỡng độ trễ và ngưỡng <code>count</code> đi kèm trên <code>http_reqs</code> (vì ngưỡng <code>count</code> riêng lẻ chỉ bắt khi tag ở request sai hoặc dùng chung chuỗi tag, không bắt được lỗi gõ nhầm nằm riêng ở selector độ trễ), và bật <code>set -o pipefail</code> mỗi khi nối ống lệnh <code>k6 run</code>; và (2) <em>tôn trọng tính cô lập VU và vệ sinh staging</em> — nhớ k6 KHÔNG phải Node.js, đừng sửa <code>data</code> từ <code>setup()</code> trong <code>default()</code> để chờ <code>teardown()</code> thấy, nạp CSV lớn qua <code>SharedArray</code>, cache token theo từng VU và chỉ xoá dòng test gắn <code>run_id</code>.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi giải thích được vì sao k6 dùng lõi Go kèm máy ảo JS cô lập theo từng VU (KHÔNG phải Node.js — không có <code>node:fs</code> hay <code>axios</code>), vì sao <code>ab</code> bắn một URL GET tĩnh dễ xanh giả, cách nối k6 trong Docker ra API máy chủ qua <code>host.docker.internal</code>, và k6 OSS đã bao gồm những gì (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-1-gioi-thieu">Bài 3.1</a>).</li>
<li>Tôi lần theo đúng vòng đời 4 pha (<code>init</code> → <code>setup</code> → <code>default</code> → <code>teardown</code>), giải thích tính cô lập <code>data</code> giữa các VU, rào chắn <code>res.json()</code> trong <code>check()</code>, truyền <code>sleep()</code> theo GIÂY kèm jitter + khởi động lệch nhịp, và tách bạch <code>http_req_duration</code> khỏi <code>iteration_duration</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-2-script-dau">Bài 3.2</a>).</li>
<li>Tôi viết đúng <code>options.thresholds</code> cho cả 4 kiểu <code>Trend</code>/<code>Rate</code>/<code>Counter</code>/<code>Gauge</code> (thang thập phân <code>0,0–1,0</code> cho <code>Rate</code>), chặn bẫy lỗi <code>503</code> trả nhanh bằng <code>{expected_response:true}</code>, giới hạn <code>http.expectedStatuses()</code> theo từng yêu cầu, ghép <code>abortOnFail</code> với <code>delayAbortEval</code> và giữ nguyên mã thoát <code>99</code> qua <code>set -o pipefail</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Bài 3.3</a>).</li>
<li>Tôi tách được thời gian chờ backend (<code>http_req_waiting</code> / TTFB) khỏi thời gian tải payload (<code>http_req_receiving</code>), khởi tạo <code>Counter</code>/<code>Gauge</code>/<code>Rate</code>/<code>Trend</code> ở pha <code>init</code>, gắn tag cho tuyến ít lưu lượng mà không làm nổ lực lượng nhãn URL, và đặt <code>sleep()</code> bên ngoài <code>group()</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-4-metric-tag">Bài 3.4</a>).</li>
<li>Tôi chọn được chiến lược cache token theo từng VU + làm mới JWT chủ động thay vì đăng nhập mọi lượt hay dùng chung 1 token, nạp CSV qua <code>SharedArray</code> kèm chia chỉ số xác định, siết tài khoản ảo <code>@labflow.test</code> + bí mật <code>__ENV</code>, và dọn dòng <code>run_id</code> bằng <code>teardown()</code> luỹ đẳng (idempotent: chạy nhiều lần kết quả vẫn như một lần) (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-5-auth-data">Bài 3.5</a>).</li>
<li>Tôi soát lỗi được bộ kịch bản k6 ngây thơ trên LabFlow v3.0, tách từng bản sửa theo Luật vàng 1 thay đổi/bước, tách xung đột <code>409</code> chủ đích vào <code>Counter</code> riêng, và ghi rõ giới hạn phép đo trong báo cáo Mốc dự án 3 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-6-lab">Lab 3</a>).</li>
</ul>

<h3>Bảng ký hiệu &amp; cú pháp k6 dùng trong bài</h3>
<table>
<thead><tr><th>Ký hiệu / API</th><th>Ý nghĩa trong số liệu Chương 3 và câu hỏi kiểm tra</th></tr></thead>
<tbody>
<tr><td><code>init / setup / default / teardown</code></td><td>Bốn pha vòng đời của k6: <code>init</code> chạy cho mỗi VU (+ lượt đọc <code>options</code>, cấm <code>http.*</code>), <code>setup()</code> chạy 1 lần rồi gửi bản sao tuần tự hoá của <code>data</code>, <code>default(data)</code> chạy lặp từng VU, và <code>teardown(data)</code> chạy 1 lần cuối bài.</td></tr>
<tr><td><code>check()</code> vs <code>thresholds</code></td><td><code>check()</code> chỉ đếm tỉ lệ đúng/sai và tự nó luôn thoát <code>0</code>; <code>options.thresholds</code> mới biến ngưỡng chỉ số thành cổng phán quyết ĐẠT (<code>0</code>) hay RỚT (<code>99</code>).</td></tr>
<tr><td><code>sleep(sec)</code></td><td>Tạm nghỉ VU tính bằng <strong>GIÂY</strong> (vd <code>sleep(0.25)</code> = 250 ms; <code>sleep(250)</code> = 4 phút 10 giây); được cộng vào <code>iteration_duration</code> và <code>group_duration</code> bao quanh nó, KHÔNG cộng vào <code>http_req_duration</code>.</td></tr>
<tr><td><code>{expected_response:true}</code></td><td>Bộ lọc sub-metric sẵn có của k6 chỉ tính trên các mã HTTP được coi là hợp lệ (mặc định <code>200–399</code> hoặc tuỳ chỉnh bằng <code>http.expectedStatuses(...)</code>), ngăn lỗi <code>503</code> trả nhanh kéo tụt <code>p(95)</code>.</td></tr>
<tr><td><code>abortOnFail</code> / <code>delayAbortEval</code></td><td>Tuỳ chọn cầu dao giúp dừng sớm bài đo khi hệ thống hỏng (vẫn chạy <code>teardown()</code> và thoát <code>99</code>) đồng thời hoãn thời điểm xét cắt sớm lúc khởi động nguội mà không xoá mẫu đầu khỏi thống kê cộng dồn. Lưu ý: k6 chạy cục bộ đánh giá ngưỡng khoảng mỗi 2 giây (bộ mô phỏng Node ở Bài 3.3 soi mỗi 250 ms, nên k6 thật sẽ cắt muộn hơn và số request thừa khác).</td></tr>
<tr><td>Mã thoát <code>0 / 99 / 107 / 108</code></td><td>Mã thoát tiến trình k6: <code>0</code> = ĐẠT, <code>99</code> = <code>ThresholdsHaveFailed</code>, <code>107</code> = <code>ScriptException</code> nghiêm trọng (ở init/setup/teardown/cú pháp; KHÔNG phải lỗi không bắt trong <code>default()</code>), <code>108</code> = <code>ScriptAborted</code> (<code>exec.test.abort()</code>).</td></tr>
<tr><td><code>http_req_duration</code></td><td>Bằng <code>http_req_sending + http_req_waiting + http_req_receiving</code> — KHÔNG gồm <code>blocked</code>, <code>connecting</code> và <code>tls_handshaking</code>.</td></tr>
<tr><td><code>Counter / Gauge / Rate / Trend</code></td><td>Bốn lớp chỉ số tự định nghĩa trong <code>k6/metrics</code> (BẮT BUỘC khởi tạo ở pha <code>init</code>): tổng cộng dồn, giá trị mới nhất, tỉ lệ đúng/sai thang <code>0,0–1,0</code>, và phân phối phân vị (truyền <code>true</code> ở tham số thứ 2 của <code>new Trend(name, true)</code> để hiện ms).</td></tr>
<tr><td><code>group_duration{group:::Name}</code></td><td>Tổng thời gian bên trong hàm callback của <code>group('Name', fn)</code> cấp 1; chú ý cú pháp ba dấu hai chấm (<code>group:</code> + tiền tố <code>::Name</code>) và luôn đặt <code>sleep()</code> ngoài <code>group()</code>.</td></tr>
<tr><td><code>SharedArray</code> / <code>exec.*</code></td><td>Mảng dữ liệu chỉ-đọc nạp một lần ở pha <code>init</code> và chia sẻ giữa các VU để tránh tốn RAM <code>O(VU × dòng)</code>; kết hợp <code>exec.vu.idInTest - 1</code> hoặc <code>exec.scenario.iterationInTest</code> để chia dòng không trùng.</td></tr>
</tbody>
</table>

<div class="callout ok">
<p><strong>Phỏng vấn viên sẽ hỏi — và ở công ty thật làm thế nào:</strong></p>
<ul>
<li><em>"Vì sao k6 báo lỗi khi <code>import fs from 'node:fs'</code>, và vì sao kịch bản 500 VU của em bị OOM?"</em> — k6 là tệp nhị phân Go nhúng máy ảo JS cô lập cho từng VU, không phải Node.js. Nếu không dùng <code>SharedArray</code>, mỗi VU sẽ tự phân tích một bản sao tệp CSV/JSON lớn ở pha <code>init</code> (RAM tăng tuyến tính <code>O(VU × dòng)</code>) — và trả cả mảng lớn từ <code>setup()</code> cũng vẫn nhân bản sang mọi VU.</li>
<li><em>"<code>checks</code> của k6 tụt còn 85% và <code>res.json()</code> ném lỗi parse JSON (<code>GoError</code> trong k6; mô phỏng Node hiện <code>SyntaxError</code>), sao GitHub Actions vẫn báo xanh?"</em> — Ba lớp bẫy chồng nhau: <code>check()</code> tự nó không làm rớt bài nếu thiếu <code>options.thresholds</code>, ngoại lệ không bắt trong <code>default()</code> không thoát mã <code>107</code> (mà còn bỏ qua check), và nối ống <code>k6 run ... | tee k6.log</code> thiếu <code>set -o pipefail</code> sẽ để mã <code>0</code> của <code>tee</code> nuốt mất mã <code>99</code> của k6.</li>
<li><em>"<code>http_req_duration p(95)</code> chỉ 19,6 ms, sao khách kêu đặt phòng mất 350 ms?"</em> — Lưu lượng trộn che lấp 4% lệnh ghi chậm dưới 96% lệnh đọc nhanh, còn lỗi <code>503</code> trả trong 1 ms kéo tụt <code>p(95)</code> gộp. Hãy khai báo tên tag một lần bằng hằng số (vd <code>const TAG_BOOKING = 'booking_create'</code>) rồi dùng chung cho request, ngưỡng độ trễ lọc <code>{expected_response:true}</code> và ngưỡng <code>count</code> tối thiểu trên <code>http_reqs</code> — vì ngưỡng <code>count</code> chỉ bắt được lỗi khi tag ở request sai hoặc dùng chung chuỗi tag, chứ không bắt được lỗi gõ nhầm nằm riêng ở selector độ trễ.</li>
<li><em>"Bạn xử lý token đăng nhập và dọn dữ liệu sau load test bằng k6 thế nào?"</em> — Cache một token riêng cho mỗi VU trên bộ tài khoản ảo <code>@labflow.test</code> (có làm mới chủ động trước <code>exp</code> trong soak test), nạp thông tin qua <code>SharedArray</code> + bí mật <code>__ENV</code>, đóng dấu mọi bản ghi bằng <code>run_id</code> sinh từ <code>setup()</code> và xoá riêng chúng bằng <code>teardown()</code> luỹ đẳng (idempotent: chạy nhiều lần kết quả vẫn như một lần) có kiểm kép <code>is_load_test = TRUE</code>.</li>
</ul>
<p><strong>Ở công ty thật làm thế nào:</strong> Đội kỹ thuật lưu kịch bản k6 trong <code>tests/perf/</code> kèm review PR và branch ruleset/CODEOWNERS bảo vệ tệp ngưỡng khỏi bị âm thầm nới lỏng, chạy cổng smoke nhanh mỗi PR với <code>set -o pipefail</code> và bước <code>if: always()</code> để tải lên tệp <code>--summary-export</code>, chuẩn hoá mọi URL động để không làm nổ lực lượng nhãn Prometheus, cô lập tải test trên hộp cát email/lưu trữ riêng, và kiểm tra xác nhận 0 dòng rác sau mỗi lần chạy trên staging.</p>
</div>

<h3>Ôn nhanh mạch Chương 3</h3>
<p>Hãy hình dung bước nâng cấp buổi tổng duyệt quán phở từ vài tờ ghi chú rời rạc sang cuốn sổ kiểm định chất lượng có chữ ký: trước tiên bạn đổi chiếc đồng hồ bấm giây một nút sang dàn bếp nhiều trạm chạy song song độc lập (<strong>3.1 Lõi Go + máy ảo JS cô lập của k6</strong>), tiếp đó viết thành quy trình mở ca, phục vụ có nhịp nghỉ khách thật và đóng ca dọn bếp theo đúng thứ tự (<strong>3.2 Vòng đời, <code>check()</code> &amp; <code>sleep()</code></strong>), gắn thêm con dấu đỏ từ chối tự động cùng van khoá ga khẩn cấp (<strong>3.3 <code>thresholds</code>, <code>abortOnFail</code> &amp; mã thoát CI</strong>), tách rạch ròi thời gian bếp nấu với thời gian đóng gói 10 hộp mang về và dán nhãn từng món để món đặc biệt bị chậm không chìm giữa hàng trăm ly trà đá (<strong>3.4 <code>waiting</code> vs <code>receiving</code>, custom metrics, tag &amp; <code>group()</code></strong>), phát thẻ tổng duyệt riêng cho từng khách từ một cuốn danh sách chung rồi thu dọn sạch bát thử cuối ca (<strong>3.5 Xác thực, <code>SharedArray</code> &amp; dọn dữ liệu luỹ đẳng (idempotent)</strong>), và nghiệm thu trọn bộ LabFlow v3.0 theo từng thay đổi một (<strong>3.6 Lab 3</strong>).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Bài 3.1</span><span class="lz-t">Kiến trúc k6</span><span class="lz-d">Lõi Go + máy ảo JS cô lập (không phải Node.js), hành trình nhiều bước thắng xanh giả của ab, Docker host.docker.internal và k6 OSS vs Cloud.</span></div>
<div class="lz-step"><span class="lz-k">2. Bài 3.2</span><span class="lz-t">Kịch bản &amp; vòng đời</span><span class="lz-d">Cô lập init/setup/default/teardown, check() có rào chắn thoát 0 nếu thiếu ngưỡng, sleep() bằng giây + jitter/lệch nhịp và đọc bảng tóm tắt.</span></div>
<div class="lz-step"><span class="lz-k">3. Bài 3.3</span><span class="lz-t">Threshold &amp; cổng CI</span><span class="lz-d">4 kiểu chỉ số, {expected_response:true}, expectedStatuses() theo request, abortOnFail + delayAbortEval, mã thoát 0/99/107/108 và pipefail.</span></div>
<div class="lz-step"><span class="lz-k">4. Bài 3.4</span><span class="lz-t">Metric, tag &amp; group()</span><span class="lz-d">waiting vs receiving, Counter/Gauge/Rate/Trend ở pha init, tag endpoint + chốt count, sleep() ngoài group() và chuẩn hoá URL.</span></div>
<div class="lz-step"><span class="lz-k">5. Bài 3.5–3.6</span><span class="lz-t">Auth, dữ liệu &amp; Lab 3</span><span class="lz-d">Cache token theo VU + làm mới chủ động, SharedArray + chia chỉ số CSV xác định, @labflow.test + dọn run_id luỹ đẳng (idempotent) và Mốc dự án 3.</span></div>
</div>

<div class="callout warn">
<p><strong>Sự cố thật — vì sao các hàng rào của Chương 3 bắt buộc phải có:</strong> Ngày <strong>06/03/2023 (Discord)</strong>, đội kỹ thuật công bố tách bạch <code>p99</code> đọc tin cũ (<code>40–125 ms → 15 ms</code>) với <code>p99</code> ghi (<code>5–70 ms → 5 ms</code>) khi chuyển từ 177 nút Cassandra sang 72 nút ScyllaDB + tầng dịch vụ Rust — minh hoạ trực tiếp lý do Bài 3.4 bắt buộc gắn tag tách đọc/ghi thay vì nhìn một con số gộp. Ngày <strong>18/11/2025 (Cloudflare)</strong>, thay đổi quyền truy cập ClickHouse làm truy vấn sinh tệp đặc trưng Bot Management trả dòng trùng và vượt giới hạn cấp phát trước 200 feature trong proxy lõi FL2 — nơi một lệnh <code>unwrap()</code> không xử lý lỗi đã làm proxy sập ngay, kéo theo lỗi <code>5xx</code> diện rộng — bài học là phải kiểm tệp cấu hình tự sinh như dữ liệu người dùng nhập (giới hạn kích thước, kiểm trùng dòng), từ chối bản mới và xử lý lỗi thay vì để tiến trình sập, đồng thời luôn có công tắc tắt tính năng. Còn ngay trên <strong>cuongthai.com</strong>, hai sự cố thật gắn trực tiếp với kỷ luật Chương 3: ngày <strong>02/07/2026</strong> bản build dở thiếu <code>/api/v1/gifs</code> trả <code>404</code> (lý do phải có kiểm tra tự động + ngưỡng sau deploy), và ngày <strong>10/10/2026</strong> chạy test cục bộ với khoá thật để lại <code>98</code> tệp rác trên bucket Cloudflare R2 production cùng hàng chục thư trả về tới địa chỉ giả (lý do Bài 3.5 bắt buộc hộp cát lưu trữ/email và tài khoản ảo <code>@labflow.test</code>).</p>
</div>

<h3>Bản đồ ôn lại theo từng câu hỏi</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">Câu 1</span><div class="lz-nbody"><div class="lz-ntitle">Lõi Go của k6 vs Node.js, bẫy xanh giả ab &amp; localhost trong Docker</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-1-gioi-thieu">Bài 3.1</a> (mô phỏng Node Demo 2 60 VU bản sao riêng vs dùng chung <code>279,1 → 13,1 ms</code>; Demo 3 <code>ab</code> thật <code>65.298,66 RPS</code> vs mô phỏng Node 2 bước <code>exit 99</code>; Docker <code>host.docker.internal</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 2</span><div class="lz-nbody"><div class="lz-ntitle">Vòng đời 4 pha, cô lập data theo VU, sleep() tính bằng giây &amp; tóm tắt</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-2-script-dau">Bài 3.2</a> (mô phỏng Node Demo 1 cô lập bản sao <code>data</code> + mẫu dọn theo <code>runId</code>, Demo 3A <code>max_50ms_burst 20 → 9</code>, Demo 3B <code>http_req_duration</code> vs <code>iteration_duration</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 3</span><div class="lz-nbody"><div class="lz-ntitle">Rào chắn check(), thang thập phân Rate, {expected_response:true} &amp; 409</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-2-script-dau">Bài 3.2</a> (mô phỏng Node Demo 2 lỗi parse JSON từ <code>res.json()</code> [<code>GoError</code> trong k6; <code>SyntaxError</code> ở mô phỏng Node] + <code>exit 0</code>) và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Bài 3.3</a> (mô phỏng Node Demo 1 <code>151,8</code> vs <code>345,8 ms</code>, <code>expectedStatuses(201, 409)</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 4</span><div class="lz-nbody"><div class="lz-ntitle">abortOnFail, delayAbortEval, mã thoát 0/99/107/108 &amp; pipefail</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Bài 3.3</a> (mô phỏng Node Demo 2 soi mỗi 250 ms vs ~2 s ở k6 thật: cắt <code>480 → 84</code> req &amp; <code>delayAbortEval</code> lúc nguội; Demo 3 <code>| tee</code> nuốt mã <code>99 → 0</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 5</span><div class="lz-nbody"><div class="lz-ntitle">http_req_waiting vs receiving &amp; 4 lớp chỉ số tự định nghĩa</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-4-metric-tag">Bài 3.4</a> (mô phỏng Node Demo 1 <code>162,47 ms</code> TTFB vs <code>32,06 ms</code> receiving 64 MB, Mục 2 <code>Counter/Gauge/Rate/Trend</code> ở pha <code>init</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 6</span><div class="lz-nbody"><div class="lz-ntitle">Tag theo endpoint, đặt sleep() ngoài group() &amp; lực lượng nhãn URL</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-4-metric-tag">Bài 3.4</a> (mô phỏng Node Demo 2 <code>19,6</code> vs <code>358,5 ms</code> + hằng số tag dùng chung kèm ngưỡng <code>count</code>, Demo 3A <code>group:::Browse Rooms</code> <code>280,6 → 25,2 ms</code>, Demo 3B <code>5.000 → 1</code> chuỗi).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 7</span><div class="lz-nbody"><div class="lz-ntitle">Cache token theo VU + refresh, SharedArray CSV &amp; dọn dữ liệu luỹ đẳng (idempotent)</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-5-auth-data">Bài 3.5</a> (mô phỏng Node Demo 1 Chiến lược A/B/C + TTL soak, Demo 2 <code>SharedArray</code> + <code>0</code> trùng, Demo 3 <code>@labflow.test</code> + dọn <code>run_id</code> luỹ đẳng).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 8</span><div class="lz-nbody"><div class="lz-ntitle">Tổng hợp Mốc 3: Luật vàng soát lỗi bộ k6 trên LabFlow v3.0</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-6-lab">Lab 3</a> (mô phỏng Node soát mã khởi đầu + <code>ab</code> thật, Chặng 2B–2F sửa 1 thay đổi/bước, tách <code>conflict_409</code> và ghi rõ giới hạn số đo gồm chạy chung tiến trình Node).</div></div></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy — Bộ ba đường ống CI "xanh giả" trong k6.</strong> Một bản phát hành lỗi vẫn có thể lọt thẳng qua CI với mã thoát <code>0</code> theo ba đường im lặng: (1) viết <code>check()</code> mà quên <code>options.thresholds</code> (hoặc viết <code>rate&lt;1</code> tưởng là 1%, hoặc gõ sai selector tag thay vì khai báo tên tag một lần bằng hằng số dùng chung cho request, ngưỡng độ trễ và ngưỡng <code>count</code> trên <code>http_reqs</code>); (2) đặt ngưỡng độ trễ trên <code>http_req_duration</code> trần để lỗi <code>503</code> trả nhanh kéo <code>p(95)</code> từ <code>345,8 ms</code> tụt xuống <code>151,8 ms</code> (trong mô phỏng Node Bài 3.3); và (3) nối ống <code>k6 run ... | tee k6.log</code> thiếu <code>set -o pipefail</code>, khiến mã <code>0</code> của <code>tee</code> đè mất mã <code>99</code> của k6. Luôn thử cố tình làm cổng CI báo ĐỎ trước khi tin màu XANH.</p>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy — Đối xử với k6 như một kịch bản Node.js dùng chung bộ nhớ.</strong> Vì mỗi VU chạy trong một máy ảo JS cô lập riêng, bốn lỗi kinh điển rất dễ dính ngay ngày đầu: (1) đẩy ID vào <code>data</code> trong <code>default()</code> rồi chờ <code>teardown(data)</code> dọn (mỗi VU chỉ sửa bản sao của riêng nó); (2) phân tích tệp CSV 50.000 dòng trong từng VU ở pha <code>init</code> — hoặc trả cả mảng lớn từ <code>setup()</code> — thay vì dùng <code>SharedArray</code>; (3) gõ <code>sleep()</code> theo mili-giây (<code>sleep(250)</code> = 250 giây!) hoặc đặt <code>sleep()</code> bên trong <code>group()</code>; và (4) gọi URL động mà không chuẩn hoá <code>tags.name</code> hay <code>http.url</code>, làm nổ lực lượng nhãn từ <code>1</code> chuỗi lên hàng nghìn chuỗi.</p>
</div>

<h3>Bước tiếp theo sau bài kiểm tra</h3>
<p>Đạt từ 7/8 trở lên là bạn đã nắm vững toàn bộ nền tảng k6 của Chương 3 — hãy tiến thẳng sang Chương 4 để nâng cấp từ lối viết tắt mô hình đóng <code>vus + duration</code> lên các executor tải mở <code>arrival-rate</code>, trộn nhiều scenario song song, đẩy số liệu sang Prometheus và gắn vào CI thật: <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">4.1 — Scenario và executor: constant-vus, ramping-vus, constant-arrival-rate, ramping-arrival-rate</a>. Nếu dưới 6/8, hãy đọc thật kỹ phần giải thích của từng câu sai, mở đúng bài trong bản đồ phía trên để ôn lại rồi làm lại bài kiểm tra cho tới khi các phản xạ k6 trở thành thói quen.</p>
<p><strong>Đọc nối tiếp ở các khoá khác để đào sâu nền tảng Chương 3:</strong></p>
<ul>
<li><strong>HTTP, mã trạng thái, giới hạn tần suất &amp; khẳng định kiểm thử:</strong> <a href="/courses/api-design/learn?lessonSlug=api-0-1-http">API Design 0.1</a>, <a href="/courses/api-design/learn?lessonSlug=api-1-3-status">API Design 1.3</a>, <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3</a>, <a href="/courses/testing/learn?lessonSlug=tst-1-1-cau-truc">Testing 1.1</a> và <a href="/courses/testing/learn?lessonSlug=tst-4-4-co-lap">Testing 4.4</a>.</li>
<li><strong>Chỉ số giám sát, lực lượng nhãn, SLO &amp; ngăn xếp Grafana:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-1-bon-loai-chi-so">Observability 4.1</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-4-luc-luong-nhan">Observability 4.4</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-10-1-danh-cho-ai">Observability 10.1</a>.</li>
<li><strong>Xác thực, bí mật, Docker, mã thoát Bash &amp; cổng chất lượng CI:</strong> <a href="/courses/web-security/learn?lessonSlug=sec-4-1-mat-khau">Web Security 4.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-4-3-jwt">Web Security 4.3</a>, <a href="/courses/authentication/learn?lessonSlug=auth-11-1-bi-mat">Authentication 11.1</a>, <a href="/courses/docker/learn?lessonSlug=dk-2-1-docker-run">Docker 2.1</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-6-4-ma-thoat-dieu-kien">Linux &amp; Bash 6.4</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-2-4-buoc-ma-thoat">GitHub Actions 2.4</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1</a>.</li>
</ul>

<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6</span><span class="lc-sub">Tài liệu chuẩn về vòng đời k6, checks, thresholds, abortOnFail, mã thoát, chỉ số có sẵn và tự định nghĩa, tags, groups và SharedArray.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache HTTP Server — Tài liệu ab (ApacheBench)</span><span class="lc-sub">Tài liệu chính thức về các cờ và giới hạn của ApacheBench — giúp hiểu rõ vì sao công cụ đóng một URL dễ bỏ lọt lỗi hành trình API.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Alerting on SLOs</span><span class="lc-sub">Tài liệu kỹ thuật chính thức kết nối SLO và ngân sách lỗi với các ngưỡng đạt/không đạt tự động rõ ràng.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — Lưu trữ hàng nghìn tỷ tin nhắn (2023)</span><span class="lc-sub">Bài học thực tế tách riêng chỉ số p99 cho thao tác đọc và ghi thay vì gộp chung vào một con số toàn cục.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cloudflare — Báo cáo sự cố ngày 18/11/2025</span><span class="lc-sub">Postmortem chính thức minh hoạ cách dòng trùng trong tệp sinh tự động vượt trần 200 mục và gặp lỗi unwrap() làm sập proxy, gây lỗi 5xx diện rộng.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 1200,
        "questions": [
          {
            "question": "(Numbers from the Lesson 3.1 Node.js simulation, not real k6 output; ab is a real ApacheBench run.)\nOn LabFlow, a teammate hits three snags while adopting Grafana k6:\n- Check 1: Running ab on GET /api/rooms against a buggy build (24 ms stall + 5% Soft HTTP 200 conflict on POST /api/bookings) prints 65,298.66 RPS, Failed = 0, p95 = 0 ms — whereas a 2-step k6-style journey reports biz_checks = 95.0%, booking p95 = 24.47 ms (exit 99).\n- Check 2: They try importing node:fs in a k6 script (which fails immediately); separately, a 60-VU Node.js simulation comparing each VU holding its own copy of a 1.2 MB JSON file vs sharing one read-only copy shows init = 279.1 ms (+92.6 MB heap) vs 13.1 ms (+10.8 MB).\n- Check 3: Running docker run --rm -i grafana/k6 run - targeting http://localhost:3000 on macOS returns connection refused.\nWhich diagnosis fixes ALL three issues accurately?|||(Số đo từ mô phỏng bằng Node của Bài 3.1, không phải output k6 thật; riêng ab là chạy ApacheBench thật.)\nTrên LabFlow, một đồng đội gặp ba vướng mắc khi bắt đầu dùng Grafana k6:\n- Điểm 1: Chạy ab vào GET /api/rooms trên bản lỗi (kẹt 24 ms + 5% xung đột Soft HTTP 200 ở POST /api/bookings) ra 65.298,66 RPS, Failed = 0, p95 = 0 ms — còn hành trình 2 bước kiểu k6 báo biz_checks = 95,0%, booking p95 = 24,47 ms (exit 99).\n- Điểm 2: Họ thử import node:fs trong kịch bản k6 (lỗi ngay); riêng mô phỏng Node với 60 VU so chi phí mỗi VU giữ một bản sao JSON 1,2 MB với dùng chung một bản chỉ-đọc cho thấy init = 279,1 ms (+92,6 MB heap) so với 13,1 ms (+10,8 MB).\n- Điểm 3: Chạy docker run --rm -i grafana/k6 run - trỏ vào http://localhost:3000 trên macOS bị báo connection refused.\nChẩn đoán nào sửa ĐÚNG cả ba vấn đề?",
            "options": [
              "k6 runs on top of Node.js so upgrade k6 to unlock node:fs, raise ab concurrency to -c 100 so it exercises POST /api/bookings, and pass --no-thresholds in Docker so connection refused does not fail the run.|||k6 chạy trên nền Node.js nên nâng cấp k6 để dùng node:fs, nâng đồng thời ab lên -c 100 để gọi POST /api/bookings, và truyền --no-thresholds trong Docker để connection refused không làm rớt lượt chạy.",
              "ab proved the server handles 65k RPS with 0 errors so the 2-step journey is overly strict; migrate straight to Grafana Cloud k6 because k6 OSS strips out checks, thresholds, and multi-core VU execution locally.|||ab chứng minh máy chủ chịu 65k RPS không lỗi nên hành trình 2 bước quá khắt khe; chuyển ngay sang Grafana Cloud k6 vì k6 OSS trên máy cá nhân bị cắt tính năng checks, thresholds và chạy VU đa nhân.",
              "ab missed POST /api/bookings and Soft 200 on one static GET; k6 runs a Go core with isolated JS VMs (no node:fs — use open() + SharedArray to avoid per-VU copies); and Docker localhost is the container, so use host.docker.internal.|||ab chỉ bắn một GET tĩnh nên lọt lỗi POST và Soft 200; k6 dùng lõi Go kèm máy ảo JS cô lập (không có node:fs — dùng open() + SharedArray để tránh mỗi VU giữ một bản sao); và localhost trong Docker là chính container, hãy trỏ host.docker.internal.",
              "Move fs.readFileSync() from init into default() so every VU frees RAM between requests, pull grafana/k6:latest to enable Node.js core modules, and swap localhost for 127.0.0.1 inside Docker to reach the host API.|||Chuyển fs.readFileSync() từ pha init vào default() để mỗi VU giải phóng RAM giữa các lượt, dùng thẻ grafana/k6:latest để bật module lõi Node.js, và đổi localhost thành 127.0.0.1 trong Docker để gọi ra máy chủ."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right (Lesson 3.1 Demos 2–3, Sections 2–4): (1) ab only hammers one static GET endpoint without JSON body assertions, producing a 65k RPS false green while missing the 24.47 ms stall and 5% Soft HTTP 200 failures on POST /api/bookings; (2) k6 embeds isolated JS runtimes inside a Go binary (not Node.js, so node:fs and axios cannot be imported — and as the Lesson 3.1 Node.js simulation illustrates, giving 60 isolated VUs separate copies of a 1.2 MB JSON file multiplied init time ~21x and heap delta ~8.6x, which open() + SharedArray avoids); and (3) inside a Docker container, localhost/127.0.0.1 points to the container's own loopback, requiring host.docker.internal (plus --add-host=host.docker.internal:host-gateway on Linux) or a shared Docker network. B is the most tempting trap: believing k6 OSS is feature-crippled compared to Grafana Cloud k6 (k6 OSS runs the exact same Go engine, checks, thresholds, and multi-core VU scheduler locally).|||C đúng (Bài 3.1 Demo 2–3, Mục 2–4): (1) ab chỉ bắn lặp một URL GET tĩnh và không kiểm nội dung JSON nên tạo màu xanh giả 65k RPS trong khi bỏ lọt hẳn cú kẹt 24,47 ms và 5% lỗi Soft HTTP 200 trên POST /api/bookings; (2) k6 nhúng các máy ảo JS cô lập bên trong lõi Go (không phải Node.js nên không thể import node:fs hay axios — và như mô phỏng Node của Bài 3.1 minh hoạ, việc 60 VU mỗi VU giữ một bản sao JSON 1,2 MB làm thời gian khởi tạo tăng ~21× và heap tăng ~8,6×, cần dùng open() + SharedArray); và (3) bên trong container Docker, localhost/127.0.0.1 trỏ vào chính container đó, cần dùng host.docker.internal (thêm --add-host=host.docker.internal:host-gateway trên Linux) hoặc chung mạng Docker. B là bẫy dễ dính nhất: tưởng k6 OSS bị cắt tính năng so với Grafana Cloud k6 (thực tế k6 OSS chạy đúng cùng lõi Go đa nhân, checks và thresholds y hệt)."
          },
          {
            "question": "(Numbers from the Lesson 3.2 Node.js simulation, not real k6 output.)\nA teammate writes their first k6 script for LabFlow (20 VUs, DB pool = 4):\n- Inside default(), each VU creates a new session and runs data.createdIds.push(id), expecting teardown(data) to delete all created sessions at the end.\n- They initially write sleep(250) thinking it means 250 ms; after switching to fixed sleep(0.25) without staggered start, 20 VUs hit max_50ms_burst = 20 and http_p99 = 26.50 ms — whereas jitter (0.15s..0.35s) + staggered start drops burst to 9 and http_p99 to 7.69 ms (while iteration_duration med = 253.89 ms).\nWhich critique identifies EVERY bug and the proper cleanup pattern?|||(Số đo từ mô phỏng bằng Node của Bài 3.2, không phải output k6 thật.)\nMột đồng đội viết kịch bản k6 đầu tiên cho LabFlow (20 VU, DB pool = 4):\n- Trong default(), mỗi VU tạo một phiên mới rồi chạy data.createdIds.push(id) với kỳ vọng teardown(data) sẽ xoá hết các phiên đó ở cuối bài.\n- Ban đầu họ gõ sleep(250) vì tưởng là 250 ms; sau khi sửa thành sleep(0.25) cố định không lệch nhịp khởi động, 20 VU chạm max_50ms_burst = 20 và http_p99 = 26,50 ms — còn jitter (0,15s..0,35s) + khởi động lệch nhịp kéo dồn sóng xuống 9 và http_p99 xuống 7,69 ms (trong khi iteration_duration med = 253,89 ms).\nNhận xét nào bắt ĐÚNG mọi lỗi và nêu đúng cách dọn dữ liệu?",
            "options": [
              "Never push IDs into data (each VU gets a copy); instead generate runId in setup(), tag every write in default() with data.runId, and have teardown(data) call a cleanup API by data.runId; use sleep() in SECONDS (0.25) with jitter + stagger; read http_req_duration, not iteration_duration.|||Đừng push ID vào data (mỗi VU nhận bản sao riêng); thay vào đó sinh runId ở setup(), mọi lệnh ghi trong default() gắn data.runId rồi teardown(data) gọi API xoá theo data.runId; truyền sleep() theo GIÂY (0.25) kèm jitter + lệch nhịp; đọc http_req_duration, không phải iteration_duration.",
              "Declaring const createdIds = [] in the init stage makes createdIds.push(id) visible to teardown(data) because all VUs share one JS heap; and iteration_duration med = 253.89 ms proves LabFlow regressed past 250 ms even when http_p99 is 7.69 ms.|||Khai báo const createdIds = [] ở pha init sẽ làm createdIds.push(id) hiện ở teardown(data) vì mọi VU dùng chung một heap JS; còn iteration_duration med = 253,89 ms chứng minh LabFlow đã chậm quá 250 ms ngay cả khi http_p99 chỉ là 7,69 ms.",
              "k6 sleep() takes milliseconds like setTimeout() so sleep(250) was valid; removing sleep() completely gives the most realistic user load, and calling http.post() in the init stage creates and tracks all test sessions before VUs start running.|||sleep() của k6 nhận mili-giây như setTimeout() nên sleep(250) hợp lệ; bỏ hẳn sleep() cho tải người dùng thực tế nhất, và gọi http.post() ở pha init giúp tạo trước đồng thời theo dõi toàn bộ phiên thử nghiệm trước khi các VU bắt đầu chạy.",
              "Adding random jitter (0.15s..0.35s) alone without staggering VU startup already removes the initial t=0 launch burst completely, teardown(data) automatically receives every VU's last mutated data object, and k6 prints p(99) by default without summaryTrendStats.|||Chỉ cần thêm jitter ngẫu nhiên (0,15s..0,35s) không cần lệch nhịp khởi động là đã xoá sạch sóng nổ t=0 ban đầu, teardown(data) tự động nhận bản data đã sửa mới nhất từ mỗi VU, và k6 mặc định in sẵn p(99) mà không cần cấu hình summaryTrendStats."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right (Lesson 3.2 Demos 1 and 3, Sections 2, 4, and 5): (1) setup() runs once and sends a serialized copy of data to each VU and to teardown(data), so mutating data.createdIds inside default() never reaches teardown(data) (and init forbids http.* calls and is not shared across VUs). The right cleanup pattern is: setup() generates a unique runId and returns { runId }, every session/write inside default(data) attaches data.runId, and teardown(data) calls a cleanup API (e.g., DELETE /api/test-runs/${data.runId}) to remove all rows matching data.runId; (2) sleep() takes SECONDS (sleep(250) sleeps 4 min 10 s!); (3) Demo 3A showed jitter alone still hit burst = 20 at t=0 until staggered start dropped burst to 9 and p99 to 7.69 ms; and (4) iteration_duration (253.89 ms) includes sleep(), whereas API latency is http_req_duration. D is the most tempting trap: assuming jitter alone clears the t=0 wave, expecting teardown() to see VU mutations, and forgetting k6 omits p(99) unless summaryTrendStats is set.|||A đúng (Bài 3.2 Demo 1 và 3, Mục 2, 4 và 5): (1) setup() chạy một lần rồi gửi bản sao tuần tự hoá riêng của data cho từng VU và cho teardown(data), nên sửa data.createdIds trong default() không bao giờ tới được teardown(data) (pha init cũng cấm gọi http.* và không dùng chung bộ nhớ giữa các VU). Cách dọn đúng là: setup() sinh một runId duy nhất rồi trả về { runId }, mọi phiên/lệnh ghi trong default(data) đều gắn data.runId, và teardown(data) gọi API xoá theo data.runId (vd DELETE /api/test-runs/${data.runId}) để dọn sạch toàn bộ bản ghi của lượt chạy đó; (2) sleep() tính bằng GIÂY (sleep(250) ngủ tận 4 phút 10 giây!); (3) Demo 3A cho thấy chỉ jitter vẫn dính burst = 20 ở t=0, thêm khởi động lệch nhịp mới kéo burst xuống 9 và p99 xuống 7,69 ms; và (4) iteration_duration (253,89 ms) gộp cả sleep(), còn độ trễ API thật nằm ở http_req_duration. D là bẫy dễ dính nhất: tưởng chỉ cần jitter là hết sóng t=0, tưởng teardown() thấy thay đổi từ VU, và quên k6 mặc định không in p(99) nếu không đặt summaryTrendStats."
          },
          {
            "question": "(Numbers from the Lesson 3.2 & 3.3 Node.js simulations, not real k6 output.)\nYou inspect two LabFlow fault-injection runs:\n- Run A (check() only, unguarded res.json() on 10% HTTP 502 HTML + 10% HTTP 200 {\"ok\":false}, no thresholds): checks = 94.44%, 10 unhandled JSON parse errors from res.json() (GoError in k6; SyntaxError in the Node.js simulation), exit_code = 0.\n- Run B (30% fast 1 ms HTTP 503 + slow valid requests): http_req_duration p(95) = 151.8 ms (<300 ms PASS) vs http_req_duration{expected_response:true} p(95) = 345.8 ms (<300 ms FAIL).\nAlso, a teammate wrote 'http_req_failed': ['rate<1'] intending \"< 1%\", and intentional HTTP 409 Conflict replies on double-booked slots are inflating http_req_failed.\nWhich setup fixes EVERY one of these traps?|||(Số đo từ mô phỏng bằng Node của Bài 3.2 & 3.3, không phải output k6 thật.)\nBạn kiểm tra hai lượt đo LabFlow có tiêm lỗi:\n- Lượt A (chỉ dùng check(), gọi res.json() trần trên 10% HTTP 502 HTML + 10% HTTP 200 {\"ok\":false}, không đặt thresholds): checks = 94,44%, 10 lỗi parse JSON chưa bắt từ res.json() (GoError trong k6; mô phỏng Node hiện SyntaxError), exit_code = 0.\n- Lượt B (30% HTTP 503 trả trong 1 ms + một số yêu cầu hợp lệ chậm): http_req_duration p(95) = 151,8 ms (<300 ms PASS) so với http_req_duration{expected_response:true} p(95) = 345,8 ms (<300 ms FAIL).\nNgoài ra, đồng đội viết 'http_req_failed': ['rate<1'] với ý định \"< 1%\", còn các phản hồi HTTP 409 Conflict chủ đích khi trùng lịch lại bị cộng vào http_req_failed.\nCấu hình nào xử lý ĐÚNG toàn bộ các bẫy này?",
            "options": [
              "Keep check() without thresholds because k6 automatically returns exit code 99 once checks drop below 95%, keep rate<1 to mean 1%, and gate on bare http_req_duration p(95)<300 so fast 503s stay in the percentile.|||Giữ check() không cần thresholds vì k6 tự thoát mã 99 khi checks tụt dưới 95%, giữ rate<1 với nghĩa 1%, và đặt ngưỡng trên http_req_duration p(95)<300 trần để lỗi 503 nhanh vẫn nằm trong phân vị.",
              "Replace k6 check() with Vitest expect() so the script aborts on the first bad reply, keep bare http_req_duration, and set http.setResponseCallback(http.expectedStatuses({ min: 200, max: 599 })) globally.|||Thay check() của k6 bằng expect() của Vitest để dừng ngay ở phản hồi lỗi đầu tiên, giữ http_req_duration trần, và đặt http.setResponseCallback(http.expectedStatuses({ min: 200, max: 599 })) toàn cục.",
              "Leave unguarded res.json() before check() so HTML 502 responses force k6 exit code 107 automatically, raise the latency threshold to p(95)<400, and pass --no-thresholds in CI whenever 409 conflicts happen.|||Giữ nguyên res.json() trần trước check() để phản hồi HTML 502 tự ép k6 thoát mã 107, nới ngưỡng độ trễ lên p(95)<400, và thêm cờ --no-thresholds trong CI mỗi khi có xung đột 409.",
              "Guard res.json() + return early on failed check(), enforce options.thresholds with rate<0.01 (0.0–1.0 scale), gate http_req_duration{expected_response:true}, and scope http.expectedStatuses(201, 409) to booking only.|||Rào chắn res.json() + return sớm khi check() rớt, đặt options.thresholds với rate<0.01 (thang 0,0–1,0), lọc http_req_duration{expected_response:true}, và gắn http.expectedStatuses(201, 409) riêng cho đặt phòng."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right (Lesson 3.2 Demo 2 and Lesson 3.3 Demo 1, Sections 2–3): (1) check() only counts pass/fail ratios and exits 0 unless backed by options.thresholds — and unguarded res.json() on 502 HTML throws a JSON parse error (GoError in k6; SyntaxError in the Node.js simulation) inside default(), skipping checks to artificially inflate checks to 94.44% while STILL exiting 0 (NOT 107!); (2) k6 Rate thresholds use 0.0–1.0 decimals, so rate<1 means <100%, never <1% (must be rate<0.01); (3) 30% fast 1 ms 503s drag overall http_req_duration p(95) down to a fake-passing 151.8 ms while valid requests sit at 345.8 ms — filtering {expected_response:true} catches it; and (4) scoping responseCallback: http.expectedStatuses(201, 409) to POST /api/bookings keeps 409 out of http_req_failed without hiding 4xx/5xx on other routes. A is the most tempting trap: assuming check() fails the test on its own and misreading rate<1 as 1%.|||D đúng (Bài 3.2 Demo 2 và Bài 3.3 Demo 1, Mục 2–3): (1) check() chỉ đếm tỉ lệ và thoát mã 0 nếu thiếu options.thresholds — còn gọi res.json() trần trên HTML 502 ném lỗi parse JSON (GoError trong k6; mô phỏng Node hiện SyntaxError) ngay trong default(), bỏ qua check làm tỉ lệ checks tăng giả thành 94,44% mà vẫn thoát 0 (KHÔNG phải 107!); (2) kiểu Rate của k6 dùng thang thập phân 0,0–1,0 nên rate<1 nghĩa là dưới 100%, không phải 1% (phải viết rate<0.01); (3) 30% lỗi 503 trả trong 1 ms kéo tụt http_req_duration p(95) chung xuống 151,8 ms xanh giả trong khi nhóm hợp lệ chậm tới 345,8 ms — bộ lọc {expected_response:true} lôi nó ra ngay; và (4) gắn responseCallback: http.expectedStatuses(201, 409) riêng trên lệnh POST /api/bookings giúp 409 không làm nhiễu http_req_failed mà không che giấu lỗi 4xx/5xx ở các route khác. A là bẫy dễ dính nhất: tưởng check() tự đánh rớt bài và đọc nhầm rate<1 thành 1%."
          },
          {
            "question": "(Numbers from the Lesson 3.3 Node.js simulation, not real k6 output — this simulator polls thresholds every 250 ms; real local k6 evaluates roughly every 2 s, so real k6 cuts later with a different extra-request count.)\nYou audit three threshold and CI exit-code observations:\n- Outage (40% HTTP 503, 3000 ms run): abortOnFail: false sends 480 reqs (exit 99); abortOnFail: true with delayAbortEval = 500 ms stops at 503 ms after 84 reqs (teardown_cleanup = OK, exit 99).\n- Cold-start (first 6 reqs take 260 ms warming cache): abortOnFail: true with delayAbortEval = 0 ms falsely cuts at 504 ms (exit 99); delayAbortEval = 1800 ms finishes cleanly (exit 0).\n- CI pipeline: k6 run tests/perf/smoke.js | tee k6.log logs THRESHOLDS CROSSED (k6 exited 99), yet the GitHub Actions job finishes GREEN ($? = 0).\nWhich explanation and fix is completely accurate?|||(Số đo từ mô phỏng bằng Node của Bài 3.3, không phải output k6 thật — bộ mô phỏng này soi ngưỡng mỗi 250 ms; k6 chạy cục bộ đánh giá khoảng mỗi 2 s, nên k6 thật cắt muộn hơn và số request thừa khác.)\nBạn rà soát ba kết quả về ngưỡng và mã thoát CI:\n- Sự cố (40% HTTP 503, bài đo 3000 ms): abortOnFail: false bắn hết 480 req (exit 99); abortOnFail: true kèm delayAbortEval = 500 ms cắt ở 503 ms sau 84 req (teardown_cleanup = OK, exit 99).\n- Khởi động nguội (6 req đầu tốn 260 ms làm ấm cache): abortOnFail: true với delayAbortEval = 0 ms cắt nhầm ở 504 ms (exit 99); delayAbortEval = 1800 ms chạy trọn và đạt (exit 0).\n- Đường ống CI: lệnh k6 run tests/perf/smoke.js | tee k6.log in rõ THRESHOLDS CROSSED (k6 thoát 99), nhưng job GitHub Actions vẫn báo XANH ($? = 0).\nGiải thích và cách sửa nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "abortOnFail skips teardown() and exits 108 (ScriptAborted), delayAbortEval deletes cold-start samples from the final p(95), and appending || true after | tee preserves k6 exit code 99 for the CI job.|||abortOnFail bỏ qua teardown() và thoát mã 108 (ScriptAborted), delayAbortEval xoá mẫu khởi động nguội khỏi p(95) cuối, và thêm || true sau | tee giúp giữ nguyên mã thoát 99 của k6 cho job CI.",
              "abortOnFail stops outages early while still running teardown() and exiting 99; delayAbortEval postpones early abort without erasing warm-up samples; and set -o pipefail stops | tee swallowing exit 99 into 0.|||abortOnFail cắt sớm lúc sự cố mà vẫn chạy teardown() và thoát 99; delayAbortEval hoãn xét cắt sớm chứ không xoá mẫu làm ấm; và set -o pipefail chặn | tee nuốt mã 99 thành 0.",
              "Without set -o pipefail, bash merges k6 exit 99 and tee exit 0 into 107 (ScriptException), so pass --no-thresholds to k6 run and parse k6.log with grep to decide pass or fail inside the CI step.|||Thiếu set -o pipefail, bash gộp mã 99 của k6 với mã 0 của tee thành 107 (ScriptException), nên hãy truyền --no-thresholds cho k6 run rồi dùng grep đọc k6.log để quyết định đạt/rớt trong bước CI.",
              "Unhandled JS exceptions inside default() always terminate k6 immediately with exit code 107, so abortOnFail only applies to checks and never needs delayAbortEval once concurrency exceeds 5 VUs.|||Ngoại lệ JS không bắt trong default() luôn dừng ngay k6 với mã thoát 107, nên abortOnFail chỉ áp cho checks và không bao giờ cần delayAbortEval khi độ đồng thời vượt 5 VU."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right (Lesson 3.3 Demos 2–3, Sections 4–5): (1) abortOnFail: true stops a broken run early while still executing teardown() and returning exit code 99 (ThresholdsHaveFailed — whereas 108 is ScriptAborted from exec.test.abort() and 107 is ScriptException from fatal init/setup/teardown/syntax errors). Note the timing caveat: the Lesson 3.3 Node.js simulator polls thresholds every 250 ms (giving 503 ms / 504 ms cutoffs and 84 reqs), whereas real local k6 evaluates thresholds roughly every 2 seconds, so real k6 cuts later and sends a different number of extra requests; (2) delayAbortEval only postpones when abortOnFail starts checking during cold-start warm-up without erasing early samples from cumulative metrics; and (3) in bash without set -o pipefail, a pipe returns the LAST command's exit code (tee = 0), silently swallowing k6's exit 99 into green CI (enable set -o pipefail, and use if: always() in GitHub Actions to upload k6-summary.json — never || true or --no-thresholds). A is the most tempting trap: believing abortOnFail skips teardown() / exits 108 and thinking delayAbortEval discards warm-up samples.|||B đúng (Bài 3.3 Demo 2–3, Mục 4–5): (1) abortOnFail: true cắt sớm bài đo khi hệ thống hỏng nhưng vẫn chạy teardown() và thoát mã 99 (ThresholdsHaveFailed — còn 108 là ScriptAborted từ exec.test.abort() và 107 là ScriptException từ lỗi nghiêm trọng ở init/setup/teardown/cú pháp). Lưu ý quan trọng về mốc cắt: bộ mô phỏng Node của Bài 3.3 soi ngưỡng mỗi 250 ms (nên ra mốc 503 ms / 504 ms và 84 req), trong khi k6 thật chạy cục bộ đánh giá ngưỡng khoảng mỗi 2 giây nên cắt muộn hơn và số request thừa sẽ khác; (2) delayAbortEval chỉ hoãn thời điểm xét cắt sớm lúc khởi động nguội, KHÔNG xoá các mẫu đầu khỏi chỉ số cộng dồn; và (3) trong bash thiếu set -o pipefail, đường ống trả mã thoát của lệnh CUỐI (tee = 0), âm thầm nuốt mã 99 của k6 thành CI xanh giả (cần bật set -o pipefail, và dùng if: always() trong GitHub Actions để tải k6-summary.json — không dùng || true hay --no-thresholds). A là bẫy dễ dính nhất: tưởng abortOnFail bỏ qua teardown() / thoát 108 và nghĩ delayAbortEval xoá bỏ mẫu khởi động nguội."
          },
          {
            "question": "(Numbers from the Lesson 3.4 Node.js simulation, not real k6 output.)\nYou profile two slow LabFlow endpoints using HTTP timing breakdowns and need 4 custom business metrics:\n- Endpoint 1 (GET /api/rooms/slow-query): http_req_waiting p(95) = 162.47 ms (99.9% of duration), http_req_receiving = 0.09 ms, small 1.3 kB body.\n- Endpoint 2 (GET /api/reports/export): http_req_waiting p(95) = 6.61 ms, http_req_receiving p(95) = 32.06 ms, 64 MB body (paginating cut duration p(95) 7.2x).\nYou also want custom metrics for: (1) total confirmed bookings, (2) latest remaining room slots, (3) business-valid booking rate, and (4) DB wait time in ms.\nWhich diagnosis and k6/metrics design is right?|||(Số đo từ mô phỏng bằng Node của Bài 3.4, không phải output k6 thật.)\nBạn phân tích hai endpoint chậm trên LabFlow bằng bảng tách pha thời gian HTTP và cần 4 chỉ số nghiệp vụ tự định nghĩa:\n- Endpoint 1 (GET /api/rooms/slow-query): http_req_waiting p(95) = 162,47 ms (99,9% tổng thời lượng), http_req_receiving = 0,09 ms, thân gói nhỏ 1,3 kB.\n- Endpoint 2 (GET /api/reports/export): http_req_waiting p(95) = 6,61 ms, http_req_receiving p(95) = 32,06 ms, thân gói 64 MB (phân trang kéo duration p(95) giảm 7,2×).\nBạn cũng cần 4 chỉ số cho: (1) tổng lượt đặt phòng thành công, (2) số suất phòng trống mới nhất, (3) tỉ lệ đặt phòng hợp lệ nghiệp vụ, và (4) thời gian chờ CSDL tính bằng ms.\nChẩn đoán và thiết kế k6/metrics nào ĐÚNG?",
            "options": [
              "Endpoint 1 is backend/DB-bound (waiting/TTFB) while Endpoint 2 is payload-bound (receiving 64 MB; duration = sending + waiting + receiving); create Counter, Gauge, Rate, and new Trend(name, true) in init.|||Endpoint 1 nghẽn backend/CSDL (waiting/TTFB) còn Endpoint 2 nghẽn tải payload (receiving 64 MB; duration = sending + waiting + receiving); tạo Counter, Gauge, Rate và new Trend(name, true) ở pha init.",
              "http_req_duration equals blocked + connecting + tls_handshaking + sending + waiting + receiving, so 32.06 ms receiving proves Keep-Alive is off; instantiate Counter/Gauge/Rate/Trend inside default().|||http_req_duration bằng blocked + connecting + tls_handshaking + sending + waiting + receiving, nên 32,06 ms receiving chứng minh Keep-Alive tắt; tạo Counter/Gauge/Rate/Trend bên trong default().",
              "Both endpoints need a PostgreSQL index since any http_req_duration above 30 ms comes from SQL scans; map confirmed bookings to Gauge, valid ratio to Counter, and DB wait ms to new Trend(name, false).|||Cả hai endpoint đều cần index PostgreSQL vì mọi http_req_duration quá 30 ms đều từ quét SQL; gán lượt đặt phòng cho Gauge, tỉ lệ hợp lệ cho Counter, còn chờ CSDL ms cho new Trend(name, false).",
              "http_req_waiting measures client-side queue time inside k6 before sending bytes, so 162.47 ms means the k6 runner is saturated; switch Rate to Counter and double the VU count to clear the client queue.|||http_req_waiting đo thời gian chờ trong hàng đợi gửi cục bộ của k6 trước khi gửi byte, nên 162,47 ms nghĩa là máy k6 bão hoà; đổi Rate sang Counter và tăng gấp đôi số VU để xả hàng đợi client."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right (Lesson 3.4 Demo 1 and Sections 1–2): k6 defines http_req_duration = http_req_sending + http_req_waiting + http_req_receiving (excluding blocked, connecting, and tls_handshaking — Keep-Alive OFF shows up in http_req_connecting, not receiving). When waiting (TTFB) is 99.9% on a 1.3 kB reply (Endpoint 1), look at backend/DB; when waiting is 6.61 ms while receiving is 32.06 ms on a 64 MB body (Endpoint 2), shrink/paginate/compress the payload (while also checking whether the server streams chunks after the first byte). All k6 custom metrics MUST be created in the init stage: Counter for cumulative totals, Gauge for latest value (with min/max), Rate for boolean pass ratios, and new Trend(name, true) so k6 formats stats in milliseconds. B is the most tempting trap: thinking http_req_duration includes connecting/tls and creating custom metrics inside default() (which throws an error in k6).|||A đúng (Bài 3.4 Demo 1 và Mục 1–2): k6 định nghĩa http_req_duration = http_req_sending + http_req_waiting + http_req_receiving (KHÔNG tính blocked, connecting và tls_handshaking — tắt Keep-Alive sẽ lộ ở http_req_connecting chứ không phải receiving). Khi waiting (TTFB) chiếm 99,9% trên gói 1,3 kB (Endpoint 1), nút thắt nằm ở backend/CSDL; khi waiting chỉ 6,61 ms còn receiving tới 32,06 ms trên phản hồi 64 MB (Endpoint 2), cần phân trang/thu gọn payload (đồng thời kiểm tra xem API có stream từng mẩu sau byte đầu hay không). Mọi chỉ số tự định nghĩa của k6 BẮT BUỘC khởi tạo ở pha init: Counter cho tổng cộng dồn, Gauge cho giá trị mới nhất (kèm min/max), Rate cho tỉ lệ đúng/sai, và new Trend(name, true) để k6 hiện đơn vị mili-giây. B là bẫy dễ dính nhất: tưởng http_req_duration gồm cả connecting/tls và khởi tạo custom metrics bên trong default() (k6 sẽ báo lỗi ngay)."
          },
          {
            "question": "(Numbers from the Lesson 3.4 Node.js simulation, not real k6 output.)\nYou observe three metric-design issues on a LabFlow traffic mix (80% GET /api/rooms, 16% GET /api/rooms/:id, 4% POST /api/bookings):\n- Masking: Untagged http_req_duration reports p(95) = 19.6 ms (<300 ms PASS), hiding tagged http_req_duration{endpoint:booking_create} p(95) = 358.5 ms (FAIL).\n- Group timing: Putting sleep(0.25) inside group('Browse Rooms', ...) inflates group_duration{group:::Browse Rooms} p(95) to 280.6 ms (FAIL <100 ms); moving sleep() outside drops it to 25.2 ms (PASS).\n- Cardinality: Raw dynamic URLs (/api/rooms/${id}?ts=${Date.now()}) across 5,000 requests create 5,000 unique series vs 1 series when normalized.\nWhich set of rules fixes ALL three issues?|||(Số đo từ mô phỏng bằng Node của Bài 3.4, không phải output k6 thật.)\nBạn ghi nhận ba vấn đề thiết kế chỉ số trên hỗn hợp lưu lượng LabFlow (80% GET /api/rooms, 16% GET /api/rooms/:id, 4% POST /api/bookings):\n- Che lấp: http_req_duration không gắn tag báo p(95) = 19,6 ms (<300 ms PASS), che kín tuyến http_req_duration{endpoint:booking_create} p(95) = 358,5 ms (FAIL).\n- Đo nhóm: Đặt sleep(0.25) bên trong group('Browse Rooms', ...) đẩy group_duration{group:::Browse Rooms} p(95) lên 280,6 ms (FAIL <100 ms); đưa sleep() ra ngoài kéo xuống 25,2 ms (PASS).\n- Lực lượng nhãn: URL động thô (/api/rooms/${id}?ts=${Date.now()}) qua 5.000 lượt tạo ra 5.000 chuỗi duy nhất so với 1 chuỗi khi chuẩn hoá.\nBộ quy tắc nào sửa gọn CẢ BA vấn đề?",
            "options": [
              "Keep sleep() inside group() so group_duration reflects realistic dwell time, avoid endpoint tags to keep Prometheus series low, and filter group thresholds with a single colon as group_duration{group:Browse Rooms}.|||Giữ sleep() trong group() để group_duration phản ánh đúng thời gian dừng đọc, tránh gắn tag endpoint cho nhẹ Prometheus, và lọc ngưỡng nhóm bằng một dấu hai chấm dạng group_duration{group:Browse Rooms}.",
              "Because POST /api/bookings is only 4% of traffic (<5% tail), tighten the single untagged http_req_duration limit to 15 ms instead of tagging endpoints, and attach user_id + request_id tags for tracing.|||Vì POST /api/bookings chỉ chiếm 4% lưu lượng (<5% đuôi), hãy siết ngưỡng http_req_duration trần duy nhất xuống 15 ms thay vì gắn tag endpoint, và gắn tag user_id + request_id để truy vết.",
              "Any misspelled tag selector like 'http_req_duration{endpoint:book_create}': ['p(95)<300'] automatically exits k6 with code 107, so declaring tag constants and adding a companion http_reqs count guard is unnecessary.|||Bất kỳ bộ lọc tag gõ nhầm nào như 'http_req_duration{endpoint:book_create}': ['p(95)<300'] đều tự thoát k6 mã 107, nên không cần khai báo hằng số tag hay đặt kèm ngưỡng đếm count trên http_reqs.",
              "Declare each endpoint tag once as a shared constant across the request, latency threshold, and companion http_reqs count guard; put sleep() outside group() with group_duration{group:::Browse Rooms}; and normalize URLs via tags.name or http.url.|||Khai báo mỗi tên tag endpoint một lần bằng hằng số dùng chung cho request, ngưỡng độ trễ và ngưỡng count trên http_reqs; đặt sleep() ngoài group() với group_duration{group:::Browse Rooms}; và chuẩn hoá URL qua tags.name hoặc http.url."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right (Lesson 3.4 Demos 2–3, Sections 3–5): (1) 96% fast reads mathematically bury a 4% slow write below p(95) — tagging isolates POST /api/bookings (358.5 ms). Crucially, k6 lets a 0-sample sub-metric pass silently (NOT exit 107!), AND a standalone guard 'http_reqs{endpoint:booking_create}': ['count>=...'] does NOT catch a typo sitting ONLY in the latency selector 'http_req_duration{endpoint:book_create}' (that latency threshold still passes on 0 samples while the count guard stays green). The count guard only catches mismatches when the request tag is wrong or when all three — the request tag, latency threshold, and http_reqs count guard — reuse ONE shared tag constant (e.g., const TAG_BOOKING = 'booking_create'); (2) group_duration includes wall time inside the callback, so keep sleep() OUTSIDE group() and use triple colons (group_duration{group:::Browse Rooms}); and (3) normalize dynamic URLs via tags.name or http.url to collapse 5,000 series back to 1 (never put unbounded IDs like user_id or request_id in metric tags). C is the most tempting trap: assuming k6 fails with exit 107 on a typo'd tag selector when 0-sample thresholds silently PASS.|||D đúng (Bài 3.4 Demo 2–3, Mục 3–5): (1) 96% lệnh đọc nhanh về mặt toán học chôn vùi hoàn toàn 4% lệnh ghi chậm dưới mốc p(95) — gắn tag tách riêng POST /api/bookings (358,5 ms). Điểm mấu chốt: k6 cho sub-metric 0 mẫu qua im lặng (KHÔNG thoát 107!), VÀ riêng một ngưỡng 'http_reqs{endpoint:booking_create}': ['count>=...'] KHÔNG bắt được lỗi gõ nhầm chỉ nằm ở selector độ trễ 'http_req_duration{endpoint:book_create}' (selector đó vẫn đạt trên 0 mẫu trong khi guard vẫn xanh). Ngưỡng count chỉ bắt lỗi khi tag ở request sai hoặc khi guard dùng cùng chuỗi tag — vì vậy bắt buộc khai báo tên tag một lần bằng hằng số (vd const TAG_BOOKING = 'booking_create') và dùng chung cho request, ngưỡng độ trễ và ngưỡng count; (2) group_duration đo trọn thời gian bên trong callback nên sleep() phải nằm NGOÀI group() với cú pháp ba dấu hai chấm (group_duration{group:::Browse Rooms}); và (3) chuẩn hoá URL động bằng tags.name hoặc http.url kéo 5.000 chuỗi về 1 (tuyệt đối không gắn user_id hay request_id vào tag chỉ số). C là bẫy dễ dính nhất: tưởng k6 sẽ thoát mã 107 khi gõ sai selector tag trong khi ngưỡng 0 mẫu âm thầm báo PASS."
          },
          {
            "question": "(Numbers from the Lesson 3.5 Node.js simulation, not real k6 output.)\nOn LabFlow (16 VUs x 8 iters = 128 journeys, per-user booking limit = 15), you compare auth, CSV loading, and cleanup:\n- Strategy A (login every iter in default()): slow scrypt cost pushes iter_p95 = 147.2 ms.\n- Strategy B (1 shared token from setup()): hits 113 HTTP 429 per-user rate-limit errors.\n- Strategy C (per-VU cached token across 16 accounts): iter_p95 = 13.1 ms, 0 errors 429; in a short-TTL soak, proactive refresh cuts 401 errors from 12 to 0.\n- Data & cleanup: on a 50,000-row CSV across 12 VUs, SharedArray cuts per-VU RAM duplication and deterministic indexing cuts duplicate picks from 48 to 0; skipping teardown() leaves 3,000 test rows bloating SQLite.\nWhich combined design follows ALL Lesson 3.5 best practices?|||(Số đo từ mô phỏng bằng Node của Bài 3.5, không phải output k6 thật.)\nTrên LabFlow (16 VU x 8 lượt = 128 hành trình, giới hạn 15 lần đặt phòng/tài khoản), bạn so sánh xác thực, nạp CSV và dọn dẹp:\n- Chiến lược A (đăng nhập mọi lượt trong default()): tốn CPU scrypt đẩy iter_p95 = 147,2 ms.\n- Chiến lược B (1 token chung từ setup()): dính 113 lỗi giới hạn tần suất HTTP 429 theo tài khoản.\n- Chiến lược C (cache token theo từng VU trên 16 tài khoản riêng): iter_p95 = 13,1 ms, 0 lỗi 429; ở bài chạy dài TTL ngắn, làm mới chủ động kéo lỗi 401 từ 12 về 0.\n- Dữ liệu & dọn dẹp: với CSV 50.000 dòng cho 12 VU, SharedArray giảm nhân bản RAM theo VU và chia chỉ số xác định kéo trùng lặp từ 48 về 0; bỏ quên teardown() để lại 3.000 dòng rác làm phình SQLite.\nThiết kế tổng hợp nào tuân đúng MỌI thực hành tốt của Bài 3.5?",
            "options": [
              "Use Strategy B (1 shared token in setup()) for all load tests to cut scrypt CPU, parse the CSV inside setup() and return the full array to default(data), pick rows via Math.random(), and reuse real student accounts.|||Dùng Chiến lược B (1 token chung ở setup()) cho mọi load test để giảm CPU scrypt, phân tích CSV trong setup() rồi trả cả mảng sang default(data), bốc dòng bằng Math.random(), và dùng lại tài khoản sinh viên thật.",
              "Cache 1 token per VU with proactive JWT refresh, load the CSV via SharedArray + deterministic exec.* indexing, restrict runs to @labflow.test accounts with __ENV secrets, and delete setup() run_id rows in an idempotent teardown().|||Cache 1 token mỗi VU kèm làm mới JWT chủ động, nạp CSV qua SharedArray + chỉ số exec.* xác định, giới hạn tài khoản @labflow.test với bí mật __ENV, và xoá dòng run_id của setup() bằng teardown() luỹ đẳng (idempotent: chạy nhiều lần kết quả vẫn như một lần).",
              "Keep Strategy A (login every iteration) so scrypt stays exercised on 100% of API requests, mutate the SharedArray item in place (users[i].used = true) to avoid duplicates, and run TRUNCATE bookings inside teardown().|||Giữ Chiến lược A (đăng nhập mọi lượt) để scrypt luôn chạy trên 100% yêu cầu API, sửa trực tiếp phần tử SharedArray (users[i].used = true) để tránh trùng, và chạy TRUNCATE bookings trong teardown().",
              "Rely on http.cookieJar() with default noCookiesReset: false to keep session cookies alive across iterations without re-logging in, and push every created bookingId into data.ids inside default() for teardown(data) to delete.|||Dựa vào http.cookieJar() với mặc định noCookiesReset: false để giữ cookie phiên qua các vòng lặp mà không cần đăng nhập lại, và đẩy từng bookingId mới tạo vào data.ids trong default() để teardown(data) xoá."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right (Lesson 3.5 Demos 1–3, Sections 1–4): (1) Strategy C (per-VU cached token across dedicated test accounts) avoids both Strategy A's artificial scrypt CPU tax (147.2 -> 13.1 ms) and Strategy B's per-user 429 rate-limit collisions (113 errors), while proactive refresh before exp keeps long soak tests free of 401s; (2) SharedArray in init shares one read-only backing copy across all VUs (returning a huge array from setup() still serializes a copy into EVERY VU, defeating RAM savings, and SharedArray elements cannot be mutated!), and exec.vu.idInTest - 1 / exec.scenario.iterationInTest eliminates birthday-paradox duplicates (48 -> 0); (3) RFC 2606 @labflow.test accounts + is_load_test = TRUE + __ENV secrets + storage/email sandboxes prevent real-user harm (like cuongthai.com's 10/10/2026 98 R2 junk files and bounced emails); and (4) stamping a run_id generated in setup() lets an idempotent teardown() safely delete only that run's rows without touching real staging data. A is the most tempting trap: returning the CSV array from setup() (which still clones RAM per VU) and reusing 1 shared token on write endpoints with per-user rate limits.|||B đúng (Bài 3.5 Demo 1–3, Mục 1–4): (1) Chiến lược C (cache 1 token mỗi VU trên tài khoản test riêng) tránh được cả bẫy đốt CPU scrypt giả của A (147,2 -> 13,1 ms) lẫn bão lỗi 429 do chung tài khoản của B (113 lỗi), còn làm mới chủ động trước exp giữ soak test sạch lỗi 401; (2) SharedArray ở pha init giữ một bản gốc chỉ-đọc chung cho mọi VU (lưu ý: trả mảng lớn từ setup() vẫn nhân bản sang MỌI VU làm mất tác dụng tiết kiệm RAM, còn phần tử SharedArray không sửa được!), và exec.vu.idInTest - 1 / exec.scenario.iterationInTest xoá sổ lỗi bốc trùng (48 -> 0); (3) tài khoản ảo @labflow.test chuẩn RFC 2606 + cờ is_load_test = TRUE + bí mật qua __ENV + hộp cát email/lưu trữ chặn rủi ro đụng dữ liệu thật (như sự cố 10/10/2026 trên cuongthai.com với 98 tệp rác R2 và hàng chục thư trả về); và (4) đóng dấu run_id tạo ở setup() giúp teardown() xoá luỹ đẳng (idempotent: chạy nhiều lần kết quả vẫn như một lần) an toàn mà không chạm tới dữ liệu thật. A là bẫy hấp dẫn nhất: tưởng trả mảng CSV từ setup() sẽ tiết kiệm RAM và dùng chung 1 token cho tuyến ghi có giới hạn tần suất theo tài khoản."
          },
          {
            "question": "(Numbers from the Lab 3 Node.js simulation, not real k6 output; ab is a real ApacheBench run.)\nIn Lab 3 (PERF-306 on LabFlow v3.0), a naive suite exits 0 (Global p95 = 17.95 ms) and ab on /api/rooms reports 29,832.62 RPS, Failed = 0. Your audited suite applies the Golden Rule one fix at a time:\n- 2B (BEFORE): http_req_failed = 5.30%, export recv = 27.33 ms, biz_ok = 75.0%, booking p95 = 114.6 ms, group:::Browse Rooms = 112.4 ms -> exit 99.\n- 2C (FIX 1 — paginate 16 MB export): export recv = 0.01 ms, group = 34.6 ms (PASS), http_req_failed = 6.18% (FAIL), booking still ~114 ms -> exit 99.\n- 2D (FIX 2 — remove 503): http_req_failed = 0.00% (PASS), biz_ok = 75.0% (FAIL) -> exit 99.\n- 2E (FIX 3 — fix Soft 200): Global p95 = 2.8 ms, biz_ok = 100.0% (PASS), booking = 114.7 ms (FAIL) -> exit 99.\n- 2F (FIX 4 — cut booking wait): booking = 15.5 ms (PASS), conflict_409 (Counter) = 1 -> exit 0.\nWhich Milestone 3 report is engineering-grade?|||(Số đo từ mô phỏng bằng Node của Lab 3, không phải output k6 thật; riêng ab là chạy ApacheBench thật.)\nỞ Lab 3 (PERF-306 trên LabFlow v3.0), bộ test ngây thơ thoát 0 (Global p95 = 17,95 ms) và ab vào /api/rooms báo 29.832,62 RPS, Failed = 0. Bộ test đã soát lỗi của bạn đi theo Luật vàng từng thay đổi một:\n- 2B (TRƯỚC SỬA): http_req_failed = 5,30%, export recv = 27,33 ms, biz_ok = 75,0%, booking p95 = 114,6 ms, group:::Browse Rooms = 112,4 ms -> exit 99.\n- 2C (FIX 1 — phân trang export 16 MB): export recv = 0,01 ms, group = 34,6 ms (PASS), http_req_failed = 6,18% (FAIL), booking vẫn ~114 ms -> exit 99.\n- 2D (FIX 2 — gỡ 503): http_req_failed = 0,00% (PASS), biz_ok = 75,0% (FAIL) -> exit 99.\n- 2E (FIX 3 — sửa Soft 200): Global p95 = 2,8 ms, biz_ok = 100,0% (PASS), booking = 114,7 ms (FAIL) -> exit 99.\n- 2F (FIX 4 — hạ chờ booking): booking = 15,5 ms (PASS), conflict_409 (Counter) = 1 -> exit 0.\nBáo cáo Mốc dự án 3 nào đạt chuẩn kỹ thuật?",
            "options": [
              "Ship right after 2E (FIX 3) since Global p95 = 2.8 ms, http_req_failed = 0.00%, and biz_ok = 100.0% are green; count intentional 409 conflicts as failures inside biz_ok; and quote ab's 29,832.62 RPS as production capacity.|||Phát hành ngay sau 2E (FIX 3) vì Global p95 = 2,8 ms, http_req_failed = 0,00% và biz_ok = 100,0% đều xanh; tính 409 chủ đích thành lỗi trong biz_ok; và lấy 29.832,62 RPS của ab làm công suất production.",
              "Merge all four fixes in one unmeasured commit since only the final exit 0 matters, and treat 2F (n = 36 bookings, closed model, single local run) as final production sign-off without needing arrival-rate scenarios.|||Gộp cả bốn bản sửa vào một commit không đo tách vì chỉ cần kết quả cuối exit 0, và coi 2F (n = 36 lượt đặt phòng, mô hình đóng, chạy cục bộ 1 lần) là bản nghiệm thu production không cần scenario arrival-rate.",
              "Golden Rule isolation proved FIX 1 cleared export recv (and Browse Rooms group in this harness) while tagged booking_create kept 2E RED until FIX 4; require pipefail, isolate 409 in a Counter, and note caveats (n = 36, closed local run, shared Node process).|||Tách từng bước theo Luật vàng cho thấy FIX 1 xử lý export recv (và hạ luôn group Browse Rooms trong bộ đo này) còn tag booking_create giữ 2E ĐỎ tới FIX 4; bật pipefail, tách 409 vào Counter và ghi rõ giới hạn đo (n = 36, mô hình đóng cục bộ, chung tiến trình Node).",
              "Roll back FIX 1 because http_req_failed rose from 5.30% to 6.18% in 2C (proving pagination broke /api/rooms), drop the booking_create threshold, and skip teardown() verification since SQLite auto-shrinks without VACUUM.|||Hoàn tác FIX 1 vì http_req_failed nhích từ 5,30% lên 6,18% ở 2C (chứng minh phân trang làm hỏng /api/rooms), gỡ ngưỡng booking_create, và bỏ kiểm teardown() vì SQLite tự thu nhỏ tệp không cần VACUUM."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right (Lesson 3.6 Lab 3 Stages 2–5): (1) ab (29,832.62 RPS) and the naive script (17.95 ms global, exit 0) both missed four defects, and step 2E still looked fake-green globally (2.8 ms) until tagged booking_create caught 114.7 ms and kept exit = 99 until FIX 4; (2) why did group:::Browse Rooms drop from 112.4 to 34.6 ms after FIX 1? NOT because of per-request JSON serialization — the 16 MB body is pre-serialized once via JSON.stringify at startup. Instead, the mock server and load generator share a SINGLE Node.js process, so sending/receiving 16 MB over loopback stalled the shared event loop — making that cross-endpoint speedup a measurement artifact of the shared-process harness, not proof for production; (3) why did http_req_failed shift from 5.30% to 6.18% in 2C (Option D's trap)? The mock returns 503 on GET /api/rooms whenever the global request counter (reqSeq) is divisible by 5, so speeding up export changed request interleaving and slightly shifted how many /api/rooms calls hit multiples of 5 — NOT a regression from FIX 1; and (4) isolate intentional 409 conflicts in a Counter (with expectedStatuses(201, 409)), enforce set -o pipefail, and state all caveats honestly (n = 36, closed model, single local run, shared Node process). A is the most tempting trap: shipping after 2E purely because Global p95 = 2.8 ms and biz_ok = 100% look green.|||C đúng (Bài 3.6 Lab 3 Chặng 2–5): (1) cả ab (29.832,62 RPS) lẫn bộ test ngây thơ (global 17,95 ms, exit 0) đều lọt 4 lỗi thật, và bước 2E vẫn xanh giả toàn cục (2,8 ms) nhờ ngưỡng tag booking_create giữ mã thoát 99 ở 114,7 ms tới tận FIX 4; (2) vì sao group:::Browse Rooms giảm từ 112,4 xuống 34,6 ms sau FIX 1? KHÔNG phải vì serialize JSON theo từng request — thân 16 MB đã được JSON.stringify sẵn một lần lúc khởi động. Nguyên nhân thật là máy tạo tải và server chạy CHUNG MỘT TIẾN TRÌNH Node, nên việc gửi/nhận 16 MB chặn event loop chung — đây là nhiễu của cách đo chung tiến trình chứ chưa chứng minh được cho production; (3) vì sao http_req_failed nhích từ 5,30% lên 6,18% ở 2C (bẫy ở đáp án D)? Mock server trả 503 trên GET /api/rooms khi số thứ tự request toàn cục (reqSeq) chia hết cho 5, nên khi export nhanh hơn làm đổi thứ tự đến xen kẽ, số request /api/rooms rơi vào bội số của 5 hơi thay đổi — hoàn toàn không phải do FIX 1; và (4) tách 409 chủ đích sang Counter riêng (kèm expectedStatuses(201, 409)), bật set -o pipefail và ghi trung thực mọi giới hạn đo (n = 36, mô hình đóng, chạy cục bộ 1 lần, chung tiến trình Node). A là bẫy hấp dẫn nhất: phát hành ngay sau 2E chỉ vì thấy Global p95 = 2,8 ms và biz_ok = 100% đã xanh."
          }
        ]
      },
    },
  ],
};
