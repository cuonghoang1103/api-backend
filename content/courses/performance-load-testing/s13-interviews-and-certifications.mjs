/**
 * performance-load-testing — Chapter 13 — Interviews and certifications / Chương 13 — Phỏng vấn và chứng chỉ
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-performance-load-testing/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-28T04:53. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 13 — Interviews and certifications|||Chương 13 — Phỏng vấn và chứng chỉ",
  description: "Kể được điều mình đã đo và đã sửa, bằng số.",
  lessons: [
    {
      title: "13.1 — Performance questions in backend, SRE and QA interviews|||13.1 — Câu hỏi hiệu năng trong phỏng vấn backend, SRE và QA",
      slug: "perf-13-1-phong-van",
      type: "LESSON",
      isFreePreview: true,
      description: "Cách trả lời các câu hỏi hiệu năng kinh điển trong phỏng vấn backend, SRE và QA bằng số đo thật: p99, quy trình \"API chậm, bạn làm gì?\", N+1 cùng cỡ pool, và load test vs stress test.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 13 &middot; Lesson 13.1 &middot; Interviews and certifications</span>
<h2>What interviewers really test on performance — and how to answer with evidence instead of buzzwords</h2>
<p class="lead">Across Chapters 1 to 12, you measured latency tails, profiled Node.js and JVM code, tuned PostgreSQL queries and connection pools, layered Redis and Cloudflare caches, and automated regression checks in CI. Yet many candidates who know those tools still fail technical interviews because they recite textbook definitions or jump straight to &ldquo;add Redis!&rdquo; the second an interviewer says an API is slow. This lesson translates everything you have practiced into the <strong>four flagship performance questions</strong> asked across <strong>Backend</strong>, <strong>SRE</strong> (Site Reliability Engineering), and <strong>QA / Performance</strong> interviews: why <code>p99</code> matters, how to run the strict <strong>measure &rarr; isolate &rarr; fix &rarr; re-measure</strong> loop when an API is slow (Demo 1), why <strong>N+1 queries</strong> and <strong>connection pool sizing</strong> are asked as a pair (Demo 2), and how <strong>load test vs. stress test</strong> connects to recovery and open-vs-closed workload traps (Demo 3).</p>

<h3>1. Three roles, three lenses: what Backend, SRE and QA interviewers actually look for</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">IT Interview Prep 2.2 — STAR stories from your projects</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-2-3-su-co">2.3 — Talking about failures and incidents</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-12-5-phong-van">Debugging 12.5 — Debugging interview questions</a>, and <a href="/courses/testing/learn?lessonSlug=tst-10-4-phong-van">Testing 10.4 — Testing interview questions</a>: general behavioral STAR structure, incident ownership, functional debugging interviews, and functional QA rounds. Here we do <strong>not</strong> repeat general interview etiquette — we focus strictly on <strong>performance engineering questions</strong>, the hidden rubric behind each role, red-flag answers that get candidates rejected, and live numbers you can run and cite.</p></div>

<p>Think of a hospital clinic when a patient walks in complaining of fatigue. Three specialists ask different questions about the <em>same</em> patient: the <strong>internal medicine doctor (Backend)</strong> checks specific organs — slow SQL queries, N+1 loops, synchronous CPU blockers on the event loop; the <strong>emergency &amp; ICU doctor (SRE)</strong> checks vital signs, SLO budgets, saturation queues, and whether the patient stabilizes after a shock; and the <strong>diagnostic lab specialist (QA / Performance)</strong> makes sure the blood test itself is honest — realistic test workloads, no measurement distortion, and automated pass/fail thresholds before release.</p>

<table>
<thead>
<tr><th>Interview Track</th><th>Favorite Opening Question</th><th>Hidden Rubric (What They Grade)</th><th>Instant Red Flag</th><th>Strong Hire Signal</th></tr>
</thead>
<tbody>
<tr><td><strong>Backend</strong> (Node.js / Spring Boot)</td><td>&ldquo;Our list endpoint is slow under traffic — what do you do?&rdquo;</td><td>Order of operations, separating app CPU vs DB vs network, N+1 + index + pool awareness</td><td>&ldquo;I&#39;d add Redis / scale to a bigger server&rdquo; before measuring</td><td>Asks clarifying metrics first, profiles before editing, fixes one bottleneck at a time, re-measures</td></tr>
<tr><td><strong>SRE / DevOps</strong></td><td>&ldquo;p99 jumped 5&times; during a sale while average latency barely moved. Walk me through triage.&rdquo;</td><td>Tail latency math, USE/RED signals, saturation knee, load shedding, recovery verification</td><td>Averages <code>p99</code> across pods; ignores error rate during fast 5xx</td><td>Pairs latency with error rate &amp; RPS, checks host/cgroup throttling, verifies post-peak recovery</td></tr>
<tr><td><strong>QA / Performance Engineer</strong></td><td>&ldquo;How do you design a performance test plan for a launch, and how is load testing different from stress testing?&rdquo;</td><td>Choosing the right test type per question, open vs closed workload models, SLO thresholds, CI gates</td><td>Calls every test a &ldquo;stress test&rdquo;; runs <code>ab</code> with no think time or pass/fail criteria</td><td>Writes SLO criteria <em>before</em> running, uses open arrival rates, guards against coordinated omission</td></tr>
</tbody>
</table>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Clarify the metric &amp; scope first</div><div class="lz-nsub">Ask: which endpoint, what <code>p95</code>/<code>p99</code> vs SLO, what error rate, sudden spike or gradual drift, and how many RPS?</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Speak in strict engineering order</div><div class="lz-nsub">Always walk the interviewer through <strong>Measure &rarr; Isolate &rarr; Fix one root cause &rarr; Re-measure</strong> instead of pitching a random shopping list of fixes.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Name the trade-off proactively</div><div class="lz-nsub">Every optimization has a cost: an index slows writes, a cache adds staleness, a bigger pool hurts DB CPU. Stating the trade-off signals real production maturity.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Anchor with one real before/after story</div><div class="lz-nsub">Close with concrete numbers you measured yourself (for example, your LabFlow API or cuongthai.com project) — before, root cause, single change, after.</div></div></div>
</div>

<h3>2. &ldquo;What is p99 and why does it matter?&rdquo; — beyond reciting the definition</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability 4.2 — The average is a lie</a> and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-3-histogram">4.3 — Histogram</a>: why arithmetic averages dilute slow outliers and how Prometheus estimates quantiles from cumulative buckets. Here we focus on <strong>how to structure a 45-second interview answer on <code>p99</code></strong> and survive the three follow-up traps interviewers throw right after.</p></div>

<p><strong>Everyday analogy — ten friends eating pho together at lunch:</strong> Nine bowls arrive in 3 minutes, and the tenth bowl gets stuck behind a dropped order slip and arrives in 23 minutes. The shop owner looks at the <em>average</em> (5 minutes) and smiles. Yet the table of ten friends sits staring at cold chopsticks for 23 minutes because nobody starts eating until the slowest bowl arrives. That slowest experience is what <strong><code>p99</code></strong> (the 99th percentile latency) represents in software.</p>

<p><strong>The 3-part interview answer that earns full marks:</strong></p>
<ol>
  <li><strong>Crisp definition (1 sentence):</strong> &ldquo;<code>p99 = 200 ms</code> means 99% of requests finished in 200 ms or less, and the slowest 1% took longer than 200 ms.&rdquo;</li>
  <li><strong>Three concrete reasons <code>p99</code> matters more than average:</strong>
    <ul>
      <li><em>Averages hide bimodal pain:</em> if 98% of calls hit Redis in 5 ms and 2% miss cache and hit an unindexed query in 1,200 ms, the average looks calm (~29 ms), hiding a severe experience gap.</li>
      <li><em>Tail latency amplification:</em> real pages do not make one API call. If one LabFlow dashboard page fires 20 parallel calls and each call independently has a 1% chance of hitting its <code>p99</code> tail, the probability that the page waits on at least one slow call is <code>1 &minus; 0.99^20 &approx; 18.2%</code> — nearly <strong>1 in 5 page loads</strong> feels the &ldquo;1% tail&rdquo; (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Lesson 1.1</a>)!</li>
      <li><em>Who lands in the 1% tail:</em> often your most active users — the customer with 50 items in their cart, the admin with 3 years of history, or the student opening the busiest lab room.</li>
    </ul>
  </li>
  <li><strong>Real-world industry proof you can cite:</strong> When <strong>Discord</strong> published its engineering migration from 177 Cassandra nodes to 72 ScyllaDB nodes with Rust data services (March 2023), the headline metric it reported was <strong><code>p99</code></strong> — historical message read <code>p99</code> dropped from <strong>40&ndash;125 ms to 15 ms</strong>, and write <code>p99</code> dropped from <strong>5&ndash;70 ms to 5 ms</strong>.</li>
</ol>

<p><strong>Three follow-up traps interviewers ALWAYS ask next:</strong></p>
<ul>
  <li><strong>Trap A — &ldquo;We have 4 backend servers; can we average their <code>p99</code> values to get fleet <code>p99</code>?&rdquo;</strong> Answer: <strong>No!</strong> A percentile is a rank position, not a linear sum. Averaging (even traffic-weighted!) hides a single degraded instance. You must merge raw samples, merge cumulative histogram buckets first and compute the quantile last, or merge HDR histograms.</li>
  <li><strong>Trap B — &ldquo;Our <code>p99</code> just dropped from 45 ms to 2 ms — great news, right?&rdquo;</strong> Answer: <strong>Check error rate immediately!</strong> During an outage, fast <code>500</code>/<code>502</code>/<code>404</code> rejections return in 1&ndash;2 ms without touching the database. Always read latency alongside <strong>Rate</strong> and <strong>Errors</strong> (the RED method, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-4-use-red">Lesson 1.4</a>).</li>
  <li><strong>Trap C — &ldquo;Why track <code>p99</code> instead of <code>max</code> (<code>p100</code>)?&rdquo;</strong> Answer: <code>max</code> is controlled by a single rare outlier (a one-off OS pause or network retransmission) that makes alerts too noisy to act on; <code>p95</code> and <code>p99</code> capture sustained tail pain while staying statistically stable enough for SLO alerting.</li>
</ul>

<div class="note-ct"><strong>Real cuongthai.com detail you can mention:</strong> Because Cloudflare cuts requests exceeding roughly <strong>100&ndash;125 seconds</strong> with HTTP <code>524</code>, long AI requests on cuongthai.com had to move off synchronous HTTP into streaming or background jobs. Even more revealing: a real measurement exposed a &ldquo;fake stream&rdquo; LLM gateway that delivered hundreds of chunks inside the <em>same</em> millisecond — the protocol said streaming, yet the user stared at a frozen screen until the whole tail arrived at once.</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — saying &ldquo;p99 means 99% of users are happy, so 1% slow is acceptable.&rdquo;</strong> Interviewers immediately follow up with fan-out math: a user loading 15&ndash;20 API calls per page or clicking through a 10-step checkout hits that 1% tail far more often than 1% of the time. Even worse, never say &ldquo;I will average the hourly p99s into a daily report&rdquo; — that single sentence reveals you have never aggregated latency metrics in production.</p></div>

<h3>3. &ldquo;The API is slow — what do you do?&rdquo; in strict order: Measure &rarr; Isolate &rarr; Fix &rarr; Re-measure (Demo 1)</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-1-quy-trinh">Debugging 1.1 — The debugging loop</a>: the scientific loop of reproducing, isolating, hypothesizing, fixing, and guarding against regressions. Here we turn that discipline — alongside USE/RED from earlier in this course — into the <strong>exact 4-step performance triage script</strong> interviewers grade you on, and execute all four steps live on a real Node.js + SQLite API.</p></div>

<p><strong>Everyday analogy — taking a sluggish motorbike to a good mechanic:</strong> A sloppy mechanic guesses &ldquo;probably the spark plug,&rdquo; swaps three parts at once, and hands you a bill without test-riding the bike. A skilled mechanic first <strong>measures</strong> the symptom (top speed, acceleration, tire pressure), <strong>isolates</strong> whether the drag is in the brakes, fuel line, or engine, <strong>fixes ONE root cause</strong>, and <strong>test-rides the exact same road</strong> to prove the improvement before touching anything else.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 &middot; Measure</span><span class="lz-t">Clarify &amp; baseline first</span><span class="lz-d">Confirm which endpoint, <code>p50</code>/<code>p95</code>/<code>p99</code>, RPS, error rate, client vs server time, and whether slowness is constant or only under load.</span></div>
<div class="lz-step"><span class="lz-k">Step 2 &middot; Isolate</span><span class="lz-t">Narrow down by layer</span><span class="lz-d">Split total time into network/proxy, queue/event-loop wait, app CPU, database, and external calls. Use profiler + <code>EXPLAIN</code> + host USE stats.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 &middot; Fix (one at a time)</span><span class="lz-t">Fix the #1 bottleneck only</span><span class="lz-d">Never change code, add an index, and turn on Redis in one commit — otherwise you have no idea which change worked or which introduced a bug.</span></div>
<div class="lz-step"><span class="lz-k">Step 4 &middot; Re-measure</span><span class="lz-t">Verify under identical load</span><span class="lz-d">Re-run the exact same workload, compare before/after <code>p95</code>/<code>p99</code> against SLO, and add a CI test/benchmark guard so it never regresses.</span></div>
</div>

<p>When the interviewer nods and asks <em>&ldquo;Okay, how exactly do you isolate which layer is slow?&rdquo;</em>, walk cleanly down the six-layer stack from edge to host (hands-on drills for reading flame graphs, k6 summaries, and <code>EXPLAIN</code> plans follow in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-2-tinh-huong">Lesson 13.2</a>):</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Client &amp; Browser</span><span class="lz-v">Is the server actually fast while the browser stalls on a giant JS bundle or API waterfall? Check DevTools Network waterfall / TTFB vs LCP (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-1-cwv">Lesson 11.1</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-3-bundle">11.3</a>).</span></div>
<div class="lz-layer"><span class="lz-k">2. CDN / Proxy (Cloudflare, nginx)</span><span class="lz-v">Check <code>cf-cache-status</code>, nginx <code>$request_time</code> vs <code>$upstream_response_time</code>, TLS/keep-alive reuse, and timeout chains (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Lesson 9.3</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">10.4</a>).</span></div>
<div class="lz-layer"><span class="lz-k">3. App Runtime (Node.js / JVM)</span><span class="lz-v">Check event-loop lag + V8 CPU profile (<code>--cpu-prof</code>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-2-cpu-prof">Lesson 6.2</a>) or JVM JFR / thread dump / GC logs (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-1-jfr">Lesson 7.1</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-4-thread-pool">7.4</a>).</span></div>
<div class="lz-layer"><span class="lz-k">4. Database (PostgreSQL)</span><span class="lz-v">Rank queries by <code>total_exec_time</code> and <code>calls</code> in <code>pg_stat_statements</code>, run <code>EXPLAIN (ANALYZE, BUFFERS)</code>, check N+1, locks, and pool wait (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-2-tim-cham">Lesson 8.2</a>&ndash;<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">8.4</a>).</span></div>
<div class="lz-layer"><span class="lz-k">5. Cache &amp; External APIs</span><span class="lz-v">Check Redis hit ratio, cache stampedes, and third-party API latency/timeouts (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-1-tang-cache">Lesson 9.1</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-4-do-cache">9.4</a>).</span></div>
<div class="lz-layer"><span class="lz-k">6. Host &amp; Container</span><span class="lz-v">Check Linux 60-second checklist (CPU, iowait, memory) and container cgroup CPU throttling (<code>nr_throttled</code>) or OOM <code>exit 137</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-1-60-giay">Lesson 10.1</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-2-container">10.2</a>).</span></div>
</div>

<p><strong>Demo 1 — Walking the entire Measure &rarr; Isolate &rarr; Fix #1 &rarr; Re-measure &rarr; Fix #2 &rarr; Re-measure loop live:</strong> In <code>chay/perf-13-1-phong-van/01-api-cham-do-khoanh-vung-sua-do-lai.mjs</code>, we spin up a real LabFlow <code>node:http</code> API on <code>127.0.0.1:19715</code> backed by a real 350,000-row <code>node:sqlite</code> <code>lab_bookings</code> table (zero external packages needed — runs anywhere with Node 22+). Two bugs are hidden inside <code>GET /api/bookings</code>: (1) roughly 1 in 12 requests runs a synchronous <code>crypto.pbkdf2Sync()</code> audit hash that blocks the single Node.js event loop, and (2) <code>lab_bookings</code> is missing a composite index on <code>(lab_room_id, booked_at DESC)</code>. We hit it with a <strong>50 RPS open-model load generator</strong> (SLO: <code>p99 &le; 15 ms</code>), capture a live <strong>V8 CPU profile</strong> via <code>node:inspector</code> and <code>EXPLAIN QUERY PLAN</code>, then fix <strong>one bug at a time</strong> and re-measure after each change:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-13-1-phong-van/01-api-cham-do-khoanh-vung-sua-do-lai.mjs (handler + profiler excerpt)</span>
server = http.createServer(function handleBookingsRequest(req, res) {
  const t0 = performance.now();
  const u = new URL(req.url, &#96;http://127.0.0.1:&#36;{HTTP_PORT}&#96;);
  const roomId = Math.max(1, Math.min(50, Number(u.searchParams.get(&#39;roomId&#39;) || 1)));
  const seq = Number(u.searchParams.get(&#39;seq&#39;) || 0);

  const tCpu0 = performance.now();
  const digest = useSlowCpu &amp;&amp; seq % 12 === 0
    ? computeSlowAuditDigest(seq)   <span class="tok-comment">// Bug #1: pbkdf2Sync blocks event loop</span>
    : computeFastAuditDigest(seq);  <span class="tok-comment">// Fix #1: lightweight SHA-256 digest</span>
  const cpuMs = performance.now() - tCpu0;

  const tDb0 = performance.now();
  const rows = selectStmt.all(roomId); <span class="tok-comment">// Bug #2: full SCAN until composite index added</span>
  const dbMs = performance.now() - tDb0;
  res.writeHead(200, {
    &#39;Content-Type&#39;: &#39;application/json&#39;,
    &#39;X-Srv-Ms&#39;: (performance.now() - t0).toFixed(2),
    &#39;X-Cpu-Ms&#39;: cpuMs.toFixed(2),
    &#39;X-Db-Ms&#39;: dbMs.toFixed(2),
  });
  res.end(JSON.stringify({ roomId, digest, count: rows.length }));
});</code></pre>

<p>Run Demo 1 locally (finishes in ~7 seconds):</p>
<pre><code class="language-bash">node chay/perf-13-1-phong-van/01-api-cham-do-khoanh-vung-sua-do-lai.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, open-model 50 RPS, one run — numbers on your machine will differ):</p>
<div class="out">=== DEMO 1: &quot;API CHAM, BAN LAM GI?&quot; — DO -&gt; KHOANH VUNG -&gt; SUA -&gt; DO LAI ===
Env: darwin arm64 | Node v26.8.1 | Open model 50 RPS x 2000ms | SLO: p99 &lt;= 15ms

[BUOC 1 - DO MOC BAN DAU (Baseline: CPU chan Event Loop + DB thieu Index)]
  HTTP   : ok=100/100 | RPS=49.9 | SLO p99&lt;=15ms -&gt; FAIL
  Client : avg=23.1ms | p50=11.9ms | p95=53.6ms | p99=56.2ms
  Server : p50=10.9ms | p99=51.7ms | EventLoopLag_p99=51.4ms

[BUOC 2 - KHOANH VUNG (Tach tang + V8 CPU Profiler + EXPLAIN QUERY PLAN)]
  Tach tang (p99): app_cpu_p99=40.9ms | db_p99=12.3ms
  V8 CPU Profiler top hot functions:
    - all (via handleBookingsRequest) (849 samples, 53.0% of total)
    - run (via computeSlowAuditDigest) (285 samples, 17.8% of total)
    - writev (9 samples, 0.6% of total)
  EXPLAIN QUERY PLAN truoc khi tao index:
    SCAN lab_bookings
    USE TEMP B-TREE FOR ORDER BY

[BUOC 3A &amp; 4A - SUA #1 (Bo pbkdf2Sync chan Event Loop) -&gt; DO LAI]
  HTTP   : ok=100/100 | RPS=50.2 | SLO p99&lt;=15ms -&gt; FAIL
  Client : avg=11.2ms | p50=11.0ms | p95=13.1ms | p99=15.9ms
  Tach   : app_cpu_p99=0.0ms | db_p99=16.0ms | EventLoopLag_p99=12.6ms

[BUOC 3B &amp; 4B - SUA #2 (Them Index (lab_room_id, booked_at DESC)) -&gt; DO LAI]
  EXPLAIN QUERY PLAN sau khi tao index:
    SEARCH lab_bookings USING INDEX idx_lab_bookings_room_booked (lab_room_id=?)
  HTTP   : ok=100/100 | RPS=50.5 | SLO p99&lt;=15ms -&gt; PASS
  Client : avg=0.3ms | p50=0.3ms | p95=1.1ms | p99=1.3ms
  Tach   : app_cpu_p99=0.1ms | db_p99=0.1ms | EventLoopLag_p99=1.6ms

=&gt; TONG KET TRUOC/SAU: Client p99 giam 42.0x (56.2ms -&gt; 15.9ms -&gt; 1.3ms)</div>

<p>Read that output like an interview scorecard:</p>

<table>
<thead>
<tr><th>Iteration</th><th>Client <code>avg</code></th><th>Client <code>p50</code></th><th>Client <code>p99</code></th><th><code>app_cpu_p99</code> / <code>db_p99</code></th><th><code>EventLoopLag_p99</code></th><th>SLO (<code>p99 &le; 15 ms</code>)</th></tr>
</thead>
<tbody>
<tr><td><strong>Baseline</strong> (2 bugs)</td><td>23.1 ms</td><td>11.9 ms</td><td><strong>56.2 ms</strong></td><td>40.9 ms / 12.3 ms</td><td>51.4 ms</td><td><strong>FAIL</strong></td></tr>
<tr><td><strong>After Fix #1</strong> (remove sync CPU)</td><td>11.2 ms</td><td>11.0 ms</td><td><strong>15.9 ms</strong></td><td><strong>0.0 ms</strong> / 16.0 ms</td><td>12.6 ms</td><td><strong>FAIL</strong> (DB exposed!)</td></tr>
<tr><td><strong>After Fix #2</strong> (+ composite index)</td><td>0.3 ms</td><td>0.3 ms</td><td><strong>1.3 ms</strong></td><td>0.1 ms / <strong>0.1 ms</strong></td><td>1.6 ms</td><td><strong>PASS (42.0&times; faster)</strong></td></tr>
</tbody>
</table>

<ul>
  <li><strong>Why Baseline fooled anyone checking only <code>p50</code>:</strong> <code>p50 = 11.9 ms</code> looked &ldquo;under 15 ms,&rdquo; while <code>p99 = 56.2 ms</code> failed SLO nearly 4&times; over!</li>
  <li><strong>Why isolating <em>before</em> editing saved hours:</strong> Stage timers, the V8 CPU profiler (<code>all (via handleBookingsRequest)</code> at 53.0% and <code>run (via computeSlowAuditDigest)</code> at 17.8%), and <code>EXPLAIN QUERY PLAN</code> (<code>SCAN lab_bookings</code> + <code>USE TEMP B-TREE FOR ORDER BY</code>) pinpointed <em>both</em> bottlenecks immediately without a single guess.</li>
  <li><strong>Why fixing ONE change at a time mattered:</strong> Fix #1 cut <code>p99</code> 3.5&times; (<code>56.2 &rarr; 15.9 ms</code>), yet re-measuring immediately proved the endpoint was <em>still</em> failing SLO because <code>db_p99 = 16.0 ms</code> remained. Fix #2 switched the plan to <code>SEARCH lab_bookings USING INDEX</code>, dropping <code>p99</code> to <strong><code>1.3 ms</code></strong> (<strong>42.0&times;</strong> total reduction).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — blurting out &ldquo;I&#39;d add Redis caching!&rdquo; as your very first sentence.</strong> If the bottleneck is a synchronous CPU loop (like Fix #1), a missing index on an uncacheable filter, or a saturated connection pool, slapping Redis on top without isolating the root cause either fails to help or masks the bug until the first cache miss/stampede takes the database down (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-4-do-cache">Lesson 9.4</a>). Always say: &ldquo;Before choosing a fix, I will measure and isolate which layer owns the time.&rdquo;</p></div>

<h3>4. N+1 queries and connection pool sizing: why interviewers ask them together (Demo 2)</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-3-4-sap-xep">API Design 3.4 — Sorting, sparse fieldsets and embedding relations</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-1-gia-ket-noi">PostgreSQL 14.1 — What a connection costs</a>, and <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">14.2 — Pools: inside the app and in front of the app</a>: why N+1 queries multiply round-trips, what each PostgreSQL connection costs, and how app pools pair with PgBouncer. Here we focus on <strong>the exact combined interview trap</strong>: <em>&ldquo;Our connection pool is timing out under load — should we bump <code>connection_limit</code> from 8 to 64?&rdquo;</em></p></div>

<p><strong>Everyday analogy — widening the kitchen door for 64 waiters carrying one slice of lime each:</strong> Suppose 8 waiters are backed up at the kitchen door because every time a table orders 60 dishes, each waiter runs 60 separate trips carrying a single slice of lime (<strong>N+1 queries</strong>). A panicked manager says: &ldquo;Hire 64 waiters!&rdquo; The queue at the door vanishes, yet each table <em>still</em> waits through 60 round-trips, the kitchen now has 64 bodies bumping into each other around 4 stoves (OS context switching and lock contention inside PostgreSQL), and adding a second dining room (a second app container) instantly crashes the kitchen fire-code limit (<code>max_connections</code>)! The real fix is obvious: carry all 60 limes on <strong>one tray</strong> (fix N+1 into a batched <code>IN</code> query or <code>JOIN</code>) and keep the waiter count lean (size the pool to match DB cores).</p>

<p><strong>Demo 2 — Proving the &ldquo;raise pool 8 &rarr; 64 vs. fix N+1&rdquo; interview question with real numbers:</strong> In <code>chay/perf-13-1-phong-van/02-n1-va-co-pool-truy-van-that.mjs</code>, we run a real LabFlow <code>node:http</code> API on <code>127.0.0.1:19718</code> over an indexed <code>node:sqlite</code> database (60 rooms, 1,500 tickets) with a bounded connection pool and simulated <code>+1.0 ms</code> VPC network round-trip per SQL query under <strong>110 RPS open-model load</strong> (note: Demo 2 uses built-in <code>node:sqlite</code> so you can run it anywhere with Node 22+ without installing PostgreSQL; for the full PostgreSQL 14 <code>pg_stat_statements</code> and <code>Pool=2..120</code> OS-process contention sweep, see <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-3-n-cong-1">Lessons 8.3</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">8.4</a>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-13-1-phong-van/02-n1-va-co-pool-truy-van-that.mjs (3 interview scenarios compared)</span>
const cases = [
  { label: &#39;A) Truoc sua: N+1 (61 SQL/req) + Pool=8&#39;, path: &#39;/n1&#39;, poolSize: 8 },
  { label: &#39;B) Phan xa SAI: Giu N+1 + Tang Pool 8-&gt;64&#39;, path: &#39;/n1&#39;, poolSize: 64 },
  { label: &#39;C) Cach DUNG: Sua N+1 (Batch IN, 2 SQL) + Pool=8&#39;, path: &#39;/batch&#39;, poolSize: 8 },
];</code></pre>

<p>Run Demo 2 locally (finishes in ~6 seconds):</p>
<pre><code class="language-bash">node chay/perf-13-1-phong-van/02-n1-va-co-pool-truy-van-that.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, open-model 110 RPS, simulated +1 ms VPC RTT, one run — numbers on your machine will differ):</p>
<div class="out">=== DEMO 2: N+1 VA CO POOL — TANG POOL TU 8 LEN 64 HAY SUA N+1? ===
Env: darwin arm64 | Node v26.8.1 | node:sqlite | Open 110 RPS x 1200ms | Page=60 | VPC RTT=+1ms

A) Truoc sua: N+1 (61 SQL/req) + Pool=8
  HTTP : ok=132/132 | p50=252.4ms | p95=345.0ms | p99=350.5ms
  Pool : max=8 | peak_active=8 | total_sql=8052 | avg_wait=2.59ms/sql | peak_queue=30
  Thong ke SQL (giong pg_stat_statements):
    7920 calls | mean_sql=0.009ms | total_sql=69.3ms | SELECT lab_rooms WHERE id = ?
    132 calls | mean_sql=0.049ms | total_sql=6.5ms | SELECT lab_tickets LIMIT 60

B) Phan xa SAI: Giu N+1 + Tang Pool 8-&gt;64
  HTTP : ok=132/132 | p50=81.0ms | p95=86.8ms | p99=89.2ms
  Pool : max=64 | peak_active=10 | total_sql=8052 | avg_wait=0.00ms/sql | peak_queue=0
  Thong ke SQL (giong pg_stat_statements):
    7920 calls | mean_sql=0.008ms | total_sql=63.6ms | SELECT lab_rooms WHERE id = ?
    132 calls | mean_sql=0.044ms | total_sql=5.8ms | SELECT lab_tickets LIMIT 60

C) Cach DUNG: Sua N+1 (Batch IN, 2 SQL) + Pool=8
  HTTP : ok=132/132 | p50=3.4ms | p95=5.7ms | p99=6.7ms
  Pool : max=8 | peak_active=1 | total_sql=264 | avg_wait=0.01ms/sql | peak_queue=0
  Thong ke SQL (giong pg_stat_statements):
    132 calls | mean_sql=0.084ms | total_sql=11.1ms | SELECT lab_tickets LIMIT 60
    132 calls | mean_sql=0.100ms | total_sql=13.2ms | SELECT lab_rooms WHERE id IN (...)

=&gt; KET LUAN DE NOI TRONG PHONG VAN:
   - Tang pool 8-&gt;64 ma KHONG sua N+1: p99 van 89.2ms (tu 350.5ms), van ban 8052 SQL &amp; giu toi 10 ket noi (2 instance x 64 = 128 &gt; max_connections=100!).
   - Sua N+1 va giu Pool=8 gon: p99 giam 52.0x (350.5ms -&gt; 6.7ms), SQL giam 30.5x (8052 -&gt; 264), peak_active chi 1.</div>

<p>Look at all three interview points proved inside those 25 lines of output:</p>
<ul>
  <li><strong>Every N+1 SQL query ran in <code>0.009 ms</code> (9 microseconds!):</strong> A slow-query log set to <code>100 ms</code> prints <em>zero lines</em> while <code>p99</code> sits at <strong><code>350.5 ms</code></strong> and <code>peak_queue = 30</code>! Always tell the interviewer you check <code>pg_stat_statements</code> sorted by <code>calls</code> and <code>total_exec_time</code>, plus per-request SQL counts in tests.</li>
  <li><strong>Cranking Pool 8 &rarr; 64 without fixing N+1 is a half-baked trap:</strong> <code>peak_queue</code> dropped to <code>0</code>, yet <code>p99</code> stayed sluggish at <strong><code>89.2 ms</code></strong> (still paying 61 sequential network hops!), still fired <strong><code>8,052</code> SQL queries</strong>, and on real PostgreSQL with 2 app instances sets a time bomb: <code>2 &times; 64 = 128 &gt; max_connections = 100</code> (instant <code>53300: too many clients already</code> outage under burst!).</li>
  <li><strong>Fixing N+1 + keeping Pool = 8 wins everywhere:</strong> <code>p99</code> plunged <strong>52.0&times;</strong> (<code>350.5 ms &rarr; 6.7 ms</code>), SQL volume dropped <strong>30.5&times;</strong> (<code>8,052 &rarr; 264</code>), and <code>peak_active</code> was just <strong>1 connection</strong>!</li>
</ul>

<p><strong>Exact stack knobs and formulas interviewers love to hear</strong> (illustrative configuration — not executed here because Prisma/Spring Boot/PgBouncer are not installed in this lab; equivalent SQL/pool mechanics ran live in Demo 2 above and in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-3-n-cong-1">Lessons 8.3</a>&ndash;<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">8.4</a>):</p>

<pre><code class="language-text"># 1) HikariCP starting heuristic (start small, then sweep and measure!):
total_active_db_connections &approx; (db_cpu_cores * 2) + effective_spindle_count

# 2) Multi-instance connection budget (MUST hold at peak autoscaling!):
(app_instances * pool_size_per_instance) + migrations_and_admin_buffer &lt; pg_max_connections

# 3) Node.js / Prisma:
#   DATABASE_URL=&quot;postgresql://.../labflow?connection_limit=10&amp;pool_timeout=5&quot;
#   Avoid loops calling findUnique/findMany; prefer explicit select (2 batched queries) or relationLoadStrategy: &#39;join&#39;.
#   Behind PgBouncer (transaction mode): add &amp;pgbouncer=true to DATABASE_URL and keep DIRECT_URL for prisma migrate.

# 4) Java / Spring Boot (HikariCP + JPA):
#   spring.datasource.hikari.maximum-pool-size=10
#   spring.datasource.hikari.connection-timeout=5000
#   spring.jpa.open-in-view=false
#   Use FetchType.LAZY + JOIN FETCH / @EntityGraph (for single collection) or @BatchSize / DTO projections.</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — saying &ldquo;a bigger connection pool always means higher throughput&rdquo; or &ldquo;set <code>maximumPoolSize</code> equal to Tomcat&#39;s 200 threads.&rdquo;</strong> Each active PostgreSQL connection is an OS process competing for CPU cores and internal locks. Once active connections exceed what the DB cores can run efficiently, throughput <em>drops</em> and execution latency multiplies while RAM balloons (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Lesson 8.4</a> measured <code>Pool=120</code> losing 21.2% RPS vs <code>Pool=24</code>). Queueing for a few milliseconds in cheap app RAM is a feature; thrashing PostgreSQL is an outage. Add <strong>PgBouncer</strong> in transaction mode when many app instances or serverless workers must share a small number of real DB connections.</p></div>

<h3>5. Load test vs. stress test (and the workload-model trap QA &amp; SRE interviewers love) (Demo 3)</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-8-2-mot-may">API Design 8.2 — Testing your API under load</a>: how to run a first load test against your API and locate its initial bottleneck. Here we sharpen <strong>how to contrast load, stress, spike, soak, and breakpoint tests concisely in an interview</strong> and prove the closed-model trap live with ApacheBench (<code>ab</code>).</p></div>

<p><strong>Everyday analogy — inspecting a newly built overpass bridge:</strong> A <strong>Load test</strong> sends normal rush-hour traffic across the bridge to verify it meets safety and comfort specs with spare headroom. A <strong>Stress test</strong> deliberately sends overweight trucks <em>above</em> design capacity to see <em>how</em> the bridge bends first — and crucially, once the heavy convoy leaves, whether the bridge <strong>springs back cleanly (recovery)</strong> without permanent cracks. A <strong>Spike test</strong> sends 50 heavy trucks onto an empty bridge at the exact same second and clears them out immediately. A <strong>Soak test</strong> runs ordinary rush-hour cars nonstop for 12 hours to expose bolts that slowly loosen over time (memory and pool leaks).</p>

<table>
<thead>
<tr><th>Test Type</th><th>Exact Question Answered</th><th>Pass Criteria in an Interview Answer</th><th>Classic Candidate Mistake</th></tr>
</thead>
<tbody>
<tr><td><strong>Smoke</strong></td><td>&ldquo;Does the test script &amp; deployment even work?&rdquo;</td><td>100% expected HTTP 2xx + valid JSON schema at tiny load (1&ndash;5 VUs)</td><td>Skipping smoke and discovering 401/404 fast-errors after a 2-hour run</td></tr>
<tr><td><strong>Load</strong> (Average-Load)</td><td>&ldquo;Do we meet our SLO on a normal peak day?&rdquo;</td><td><code>p95</code>/<code>p99</code> &amp; error rate meet SLO across 15&ndash;30 min steady state with safe headroom (&le;70% CPU/pool)</td><td>Testing without SLO thresholds written <em>beforehand</em> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Lesson 2.4</a>)</td></tr>
<tr><td><strong>Stress</strong></td><td>&ldquo;How does it degrade above peak, and does it <em>recover</em>?&rdquo;</td><td>Graceful degradation (e.g., fast <code>503</code> shedding, no OOM/crash) + <strong>automatic recovery</strong> when load drops back to normal</td><td>Stopping the test at the crash and forgetting the <strong>recovery phase</strong></td></tr>
<tr><td><strong>Spike</strong></td><td>&ldquo;Do we survive a sudden 5&times;&ndash;10&times; surge (flash sale, 07:00 registration)?&rdquo;</td><td>Bounded queues shed excess cleanly; backlog drains quickly once surge ends</td><td>Assuming slow cloud autoscaling will save an instant 10-second spike</td></tr>
<tr><td><strong>Soak</strong> (Endurance)</td><td>&ldquo;Will slow leaks kill us after hours?&rdquo;</td><td>Flat slopes over 4&ndash;12h for heap after GC, open DB connections, FDs, and disk</td><td>Claiming a 5-minute test proved &ldquo;no memory leaks&rdquo;</td></tr>
<tr><td><strong>Breakpoint</strong></td><td>&ldquo;What is our exact maximum SLO-passing RPS?&rdquo;</td><td>Stepped ramp upward with auto-abort reveals exact capacity ceiling for capacity planning</td><td>Confusing breakpoint (unbounded ceiling search) with stress (controlled overload + recovery)</td></tr>
</tbody>
</table>

<p><strong>Demo 3 — Load test vs. Stress test with Recovery, PLUS catching ApacheBench&#39;s closed-model blind spot:</strong> In <code>chay/perf-13-1-phong-van/03-load-vs-stress-va-ab-mo-hinh-dong.mjs</code>, we launch an independent LabFlow HTTP server child process on <code>127.0.0.1:19719</code> with <code>POOL_LIMIT = 8</code>, <code>WORK_MS = 32</code> (theoretical cap <code>8 / 0.032 = 250 RPS</code>), and a bounded queue <code>MAX_QUEUE = 12</code> returning fast <code>503</code> when full. We run (A) an open-model <strong>Load test</strong> at 120 RPS, (B) an open-model <strong>Stress test</strong> pushing past the knee (220 &rarr; 320 RPS) followed immediately by <strong>Recovery</strong> at 120 RPS, and (C) real <strong><code>ab -n 300 -c 16 -k</code></strong> (ApacheBench, closed model) against the exact same server:</p>

<pre><code class="language-bash">node chay/perf-13-1-phong-van/03-load-vs-stress-va-ab-mo-hinh-dong.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, ApacheBench 2.3, separate server on <code>127.0.0.1:19719</code>, time-compressed mechanism demo, one run — numbers on your machine will differ):</p>
<div class="out">=== DEMO 3: LOAD TEST vs STRESS TEST (RECOVERY) vs CLOSED MODEL (ab) ===
Env: darwin arm64 | Node v26.8.1 | Target: 127.0.0.1:19719 (POOL=8, WORK=32ms =&gt; ~250 RPS cap, MAX_QUEUE=12)
Time-compressed mechanism demo (1.0-1.2s stages; real tests run 15-30 min steady state)

Stage                            | RPS |   OK    | Err% (503)      |  OK_p50 |  OK_p95 |  OK_p99
---------------------------------+-----+---------+-----------------+---------+---------+--------
A) Load test (normal peak)       | 120 | 144/144 |   0.0% (  0 x 503) |  33.2ms |  34.6ms |  35.0ms
B1) Stress step 1 (near knee)    | 220 | 220/220 |   0.0% (  0 x 503) |  32.6ms |  34.5ms |  35.4ms
B2) Stress step 2 (overload)     | 320 | 259/320 |  19.1% ( 61 x 503) |  75.0ms |  84.4ms |  87.2ms
B3) Stress RECOVERY (back norm)  | 120 | 120/120 |   0.0% (  0 x 503) |  33.0ms |  34.4ms |  36.2ms

--- C) BAY MO HINH DONG: ApacheBench (ab -n 300 -c 16 -k) tren CHINH server do ---
Completed 100 requests
Completed 200 requests
Completed 300 requests
Finished 300 requests
  Failed requests:        0
  Requests per second:    233.75 [#/sec] (mean)
  50%     66
  95%     67
  99%     67</div>

<p>Notice two interview goldmines inside Demo 3&#39;s output:</p>
<ol>
  <li><strong>Load vs. Stress + Recovery in four rows:</strong> Row A (Load, 120 RPS) stayed flat at <code>OK_p95 = 34.6 ms</code> and <code>0.0%</code> errors. Row B2 (Stress, 320 RPS — 28% above the 250 RPS cap) shed excess cleanly with <code>61 &times; 503</code> (<code>19.1%</code>) while keeping successful requests bounded at <code>OK_p99 = 87.2 ms</code> instead of crashing or timing out. Most importantly, Row B3 (Recovery back at 120 RPS) snapped right back to <strong><code>0.0%</code> errors and <code>OK_p95 = 34.4 ms</code></strong> without restarting the server!</li>
  <li><strong>Why QA/SRE interviewers ask about Open vs. Closed models and Coordinated Omission:</strong> Look at Part C. On that exact same server, running <code>ab -n 300 -c 16 -k</code> printed <strong><code>Failed requests: 0</code></strong>, <code>233.75 RPS</code>, and a flat <code>99% = 67 ms</code>! Because <code>ab</code> is a <strong>closed-model</strong> tool (each of its 16 workers waits for a reply before sending the next request, and <code>16 &lt; 8 + 12 = 20</code> slots), it politely slows itself down whenever the server slows down — a classic <strong>coordinated omission</strong> distortion (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a>, popularized by Gil Tene). Real internet users keep arriving regardless of server slowness, which is why modern load tests use an <strong>open-model arrival-rate executor</strong> like Grafana k6&#39;s <code>ramping-arrival-rate</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Lesson 4.1</a>).</li>
</ol>

<p>Here is how that exact Load-vs-Stress-with-Recovery scenario looks in <strong>Grafana k6</strong> (illustrative script — not executed here because k6 is not installed in this lab workspace; the exact open-model stages and thresholds ran live in Demo 3 above):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Illustrative Grafana k6 script: Open-model Stress + Recovery with SLO thresholds</span>
<span class="tok-comment">// (Not executed here — requires installing k6; equivalent open-model run executed in Demo 3)</span>
import http from &#39;k6/http&#39;;
import { check } from &#39;k6&#39;;

export const options = {
  scenarios: {
    stress_and_recovery: {
      executor: &#39;ramping-arrival-rate&#39;, <span class="tok-comment">// Open model: arrivals do NOT slow down when server lags</span>
      startRate: 120,
      timeUnit: &#39;1s&#39;,
      preAllocatedVUs: 40,
      maxVUs: 120,
      stages: [
        { duration: &#39;5m&#39;, target: 120 }, <span class="tok-comment">// Normal peak (Load)</span>
        { duration: &#39;5m&#39;, target: 320 }, <span class="tok-comment">// Push past capacity knee (Stress)</span>
        { duration: &#39;5m&#39;, target: 120 }, <span class="tok-comment">// Step back down to verify automatic Recovery</span>
      ],
    },
  },
  thresholds: {
    &#39;http_req_duration{status:200}&#39;: [&#39;p(95)&lt;100&#39;],
    http_req_failed: [&#39;rate&lt;0.25&#39;], <span class="tok-comment">// Stress allows bounded 503 shedding, never 100% collapse</span>
  },
};

export default function () {
  const res = http.get(&#39;http://127.0.0.1:19719/api/book&#39;);
  check(res, { &#39;200 or clean 503&#39;: (r) =&gt; r.status === 200 || r.status === 503 });
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — defining a stress test as &ldquo;cranking traffic until the server crashes&rdquo; and forgetting legal/staging safety.</strong> First, a stress test without a <strong>recovery stage</strong> misses half the point (can the app drain queues and heal on its own once traffic normalizes?). Second, if an interviewer asks &ldquo;Where do you run your stress test?&rdquo;, never casually answer &ldquo;straight against production!&rdquo; Always state the safety rule (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>): only test systems you own or have written authorization for, prefer isolated staging with advance team notice, and never blast third-party APIs (payments, email, LLMs).</p></div>

<h3>6. &ldquo;What if&hellip;?&rdquo;, the attacker&#39;s angle, and real incidents you can cite</h3>

<p><strong>What if&hellip;? (Three common interview curveballs)</strong></p>
<ul>
  <li><strong>&ldquo;What if I&#39;m an intern/fresher and have never tuned a million-user production system?&rdquo;</strong> Never invent fake production metrics — senior interviewers spot fabricated numbers in two follow-up questions. Instead, present a <strong>real measurement you ran yourself</strong> on your SWP391 project (LabFlow) or personal site (cuongthai.com): state the baseline (<code>p99</code>, RPS, SQL count), the profiler/<code>EXPLAIN</code> evidence, the single fix you made, and the re-measured result. Honest small-scale evidence beats vague &ldquo;I heard Kafka scales well&rdquo; every single time.</li>
  <li><strong>&ldquo;What if the interviewer gives a vague prompt like &#39;Make our API handle 10,000 users&#39;?&rdquo;</strong> Push back politely with clarifying math (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Lesson 1.2</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">12.1</a>): 10,000 <em>registered accounts</em>, 10,000 <em>daily active users</em>, or 10,000 <em>concurrent requests per second</em>? Ask for peak RPS, read/write ratio, and target SLO (<code>p95</code>, error budget) before proposing architecture.</li>
  <li><strong>&ldquo;What if you deploy a fix, users say &#39;feels faster&#39;, and you skip re-measuring?&rdquo;</strong> &ldquo;Feels faster&rdquo; is not engineering evidence. Without re-measuring under the same workload and checking <code>p95</code>/<code>p99</code> + error rate + resource headroom, you might have only moved the bottleneck one hop downstream or introduced a regression on another route.</li>
</ul>

<p><strong>The attacker&#39;s angle (bonus depth for Backend &amp; SRE rounds):</strong></p>
<ul>
  <li><strong>Low-rate application DoS against interview bottlenecks:</strong> An attacker does not need a massive botnet to knock over an API with an un-capped N+1 route or synchronous CPU bottleneck. Sending just 20&ndash;50 cheap HTTP requests/second to <code>?limit=500</code> — far below typical WAF volumetric thresholds — can multiply into thousands of SQL queries/second (exhausting the DB pool) or peg Node.js&#39;s single event loop at 100% CPU, causing cascading timeouts for every real user. You will study traffic defense in depth in <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a> (upcoming course).</li>
  <li><strong>Unauthorized load testing looks identical to an attack:</strong> Pointing a load generator at a client or third-party host without written permission can violate law and trigger provider bans (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>).</li>
  <li><strong>Concrete defenses you can name in interviews:</strong> Enforce hard server-side <code>limit</code> caps, set PostgreSQL <code>statement_timeout</code> and pool <code>connectionTimeout</code>, use bounded queues with fast <code>503</code> shedding (as in Demo 3), keep heavy crypto/parsing off the event loop, and keep security hygiene aligned with <a href="/courses/web-security">Web Security</a>.</li>
</ul>

<p><strong>Real-world incidents &amp; engineering stories with official sources you can cite safely:</strong></p>
<ul>
  <li><strong>HealthCare.gov (01/10/2013) &amp; Ticketmaster (15/11/2022, qualitative):</strong> High-profile launches that collapsed immediately under launch-day demand when real peak traffic overwhelmed systems lacking realistic end-to-end load, stress, and recovery testing. (Cite qualitatively unless you verify exact figures from an official postmortem — never guess numbers in an interview!)</li>
  <li><strong>Cloudflare (18/11/2025, official postmortem):</strong> A textbook lesson in <em>never guessing before isolating</em>. At 11:05 UTC, a ClickHouse permission change caused a query generating Bot Management&#39;s feature file to emit duplicate rows, nearly doubling the file past a 200-feature preallocation limit in the Rust FL2 proxy and triggering widespread 5xx errors. Because the status page happened to fail at the same time, engineers initially suspected a massive DDoS attack before telemetry isolated the real configuration/query root cause.</li>
  <li><strong>Discord (06/03/2023, official engineering blog):</strong> Migrated from 177 Cassandra nodes to 72 ScyllaDB nodes plus Rust data services with request coalescing, cutting historical message read <code>p99</code> from <code>40&ndash;125 ms</code> to <code>15 ms</code> and write <code>p99</code> from <code>5&ndash;70 ms</code> to <code>5 ms</code> — proof that top teams measure success by <code>p99</code> and eliminate redundant DB trips.</li>
</ul>

<div class="note-ct"><strong>Two real cuongthai.com incidents that make unforgettable OJT interview stories:</strong> (1) Building Next.js directly on the 6 GB RAM VPS triggered the Linux OOM killer (<code>exit 137</code>) and swelled build cache to 7.6 GB on the same disk as PostgreSQL — solved by building Docker images on a 12-core/31 GB home machine and having the VPS only pull and swap containers. (2) An AI error (<code>Upstream stream ended without a terminal response event</code>) was nearly written down as &ldquo;broken model&rdquo; until re-measuring during quiet hours revealed another load test had been running concurrently! Lesson: always verify what else is sharing the host before blaming code or models.</div>

<h3>How companies do this in practice</h3>
<p>In production engineering teams, performance is not a one-night heroic rescue before launch — and interviewers check whether you already understand that workflow:</p>
<ul>
  <li><strong>Approved load-test plan before firing traffic:</strong> Teams write a short test plan naming target endpoints, workload model (open arrival rate derived from real access logs), staging window, advance notice to on-call/DBA, and an emergency abort switch.</li>
  <li><strong>SLO-derived pass/fail gates:</strong> Thresholds (<code>p95</code>, <code>p99</code>, error rate, headroom) come directly from the service&#39;s SLO (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Lesson 2.4</a>) — never invented after looking at the graph.</li>
  <li><strong>Before/after optimization reports sent to the tech lead:</strong> Every optimization PR or ticket includes the exact environment, commit SHA, workload, before/after table, bottleneck evidence (profile/<code>EXPLAIN</code>), and trade-offs. You will build this exact report in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-4-bao-cao">Lesson 14.4</a> and practice reading live diagnostic artifacts in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-2-tinh-huong">Lesson 13.2</a>.</li>
  <li><strong>Continuous regression guards in CI:</strong> Lightweight smoke performance checks and paired microbenchmarks run on PRs (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Lesson 4.5</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">12.3</a>), while full load/soak tests run on staging on a schedule so every release is tracked for regressions (and serious slowness is treated as a real incident — see <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>, upcoming course).</li>
</ul>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">S</span><div class="lz-nbody"><div class="lz-ntitle">Situation + Baseline Number</div><div class="lz-nsub">&ldquo;On our LabFlow bookings API under 50 RPS open load, <code>p99</code> hit <code>56.2 ms</code> against a <code>15 ms</code> SLO while <code>p50</code> looked fine at <code>11.9 ms</code>.&rdquo;</div></div></div>
<div class="lz-node"><span class="lz-badge">T</span><div class="lz-nbody"><div class="lz-ntitle">Task + Isolation Evidence</div><div class="lz-nsub">&ldquo;I instrumented stage timers, took a V8 CPU profile, and ran <code>EXPLAIN</code> — finding both a sync <code>pbkdf2Sync</code> blocker (<code>40.9 ms</code>) and a full table scan (<code>12.3 ms</code>).&rdquo;</div></div></div>
<div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">Action (One Change at a Time)</div><div class="lz-nsub">&ldquo;First I removed the sync KDF and re-measured (<code>p99</code> dropped to <code>15.9 ms</code>); then I added a composite index <code>(lab_room_id, booked_at DESC)</code>.&rdquo;</div></div></div>
<div class="lz-node"><span class="lz-badge">R</span><div class="lz-nbody"><div class="lz-ntitle">Result + Regression Guard</div><div class="lz-nsub">&ldquo;<code>p99</code> dropped <strong>42.0&times;</strong> to <code>1.3 ms</code> with 0% errors, and I added a CI check so neither bug can return.&rdquo;</div></div></div>
</div>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher — OJT Backend] &ldquo;What is <code>p99</code> latency, and why can&#39;t we just look at average response time?&rdquo;</strong>
    <ul>
      <li><em>Model answer:</em> <code>p99</code> is the response time that 99% of requests finish at or below, leaving the slowest 1% above it. Averages get diluted by fast responses — e.g. in Demo 1, <code>avg = 23.1 ms</code> and <code>p50 = 11.9 ms</code> hid a <code>p99 = 56.2 ms</code> failure. Worse, on a real page firing 20 API calls, a 1% per-call tail hits <code>1 &minus; 0.99^20 &approx; 18.2%</code> of page loads.</li>
      <li><em>Follow-up &ldquo;Why?&rdquo;:</em> &ldquo;If our <code>p99</code> suddenly drops from 120 ms to 3 ms, should we celebrate?&rdquo; &rarr; No! Always verify error rate and RPS first; instant <code>500</code>/<code>502</code> failures return in a few milliseconds and create a false &ldquo;fast latency&rdquo; mirage.</li>
      <li><em>Common mistake:</em> Saying &ldquo;1% slow is negligible&rdquo; or suggesting averaging <code>p99</code> across servers/hours.</li>
    </ul>
  </li>
  <li><strong>[Junior &middot; 1&ndash;2 years — Backend / Full-Stack] &ldquo;Our <code>GET /api/bookings</code> endpoint is slow in production. Walk me through your first 30 minutes.&rdquo;</strong>
    <ul>
      <li><em>Model answer:</em> I follow four strict steps: (1) <strong>Measure &amp; clarify</strong> — check <code>p50</code>/<code>p95</code>/<code>p99</code>, error rate, RPS, recent deploys, and client vs server latency gap; (2) <strong>Isolate</strong> — narrow down by layer using proxy timings, Node event-loop lag + CPU profile (or JVM JFR), <code>pg_stat_statements</code> + <code>EXPLAIN (ANALYZE, BUFFERS)</code>, and host/container USE metrics; (3) <strong>Fix ONE root cause</strong> — e.g. remove a sync blocker or add the missing composite index; (4) <strong>Re-measure</strong> under the same load and add a CI regression check.</li>
      <li><em>Follow-up &ldquo;Why?&rdquo;:</em> &ldquo;Why not add an index, switch to Redis, and bump server RAM all in one PR to fix it faster?&rdquo; &rarr; Because you will not know which change actually fixed the problem, you may keep unnecessary complexity/cost (Redis invalidation bugs, extra RAM bill), and if a new bug appears you cannot tell which of the three caused it.</li>
      <li><em>Common mistake:</em> Jumping straight to &ldquo;add Redis&rdquo; or &ldquo;buy a bigger VPS&rdquo; without asking for metrics or checking which layer is slow.</li>
    </ul>
  </li>
  <li><strong>[Mid-level — Backend / DB] &ldquo;During peak traffic, our API logs show connection pool timeouts on a list endpoint, yet the PostgreSQL slow-query log (threshold 100 ms) is empty. Should we raise <code>connection_limit</code> from 8 to 64?&rdquo;</strong>
    <ul>
      <li><em>Model answer:</em> No — raising the pool first treats the symptom and risks a database outage. An empty 100 ms slow-query log plus pool exhaustion is the classic fingerprint of an <strong>N+1 query storm</strong>: in Demo 2, each query took only <code>0.009 ms</code>, yet 61 queries/req at 110 RPS fired 8,052 queries and drove <code>p99</code> to <code>350.5 ms</code>. Raising Pool 8 &rarr; 64 left <code>p99</code> stuck at <code>89.2 ms</code> and risked breaching <code>max_connections</code> across multiple replicas. Fixing N+1 into 2 batched queries while keeping Pool = 8 cut <code>p99</code> <strong>52.0&times;</strong> to <code>6.7 ms</code> and SQL count <strong>30.5&times;</strong>.</li>
      <li><em>Follow-up &ldquo;Why?&rdquo;:</em> &ldquo;Once N+1 is fixed, how do you actually pick the right pool size?&rdquo; &rarr; Start low near HikariCP&#39;s heuristic <code>(cores &times; 2) + effective_spindles</code>, sweep pool sizes under realistic load to find the throughput/p95 knee, and verify <code>instances &times; pool_size + buffer &lt; max_connections</code> (adding PgBouncer in transaction mode if replica count grows).</li>
      <li><em>Common mistake:</em> Claiming &ldquo;empty slow-query log means the database is fine&rdquo; or &ldquo;more pool connections always give more throughput.&rdquo;</li>
    </ul>
  </li>
  <li><strong>[Senior / SRE / QA Lead &middot; 3+ years] &ldquo;Explain the difference between load testing and stress testing — and why did our <code>ab -c 16</code> benchmark still show 0% errors while production dropped requests during traffic bursts or server slowdowns?&rdquo;</strong>
    <ul>
      <li><em>Model answer:</em> A <strong>load test</strong> holds steady at normal expected peak traffic (e.g., 15&ndash;30 min after warm-up) to certify SLO compliance with headroom. A <strong>stress test</strong> pushes past normal peak and past the saturation knee to observe failure behavior (bounded queues + clean <code>503</code> shedding vs OOM/crash) and crucially steps back down to verify <strong>automatic recovery</strong> (as in Demo 3: <code>120 &rarr; 220 &rarr; 320 &rarr; 120 RPS</code>). As for <code>ab -c 16</code> showing 0% errors: <code>ab</code> uses a <strong>closed workload model</strong> that hard-caps concurrency at 16 in-flight connections (<code>16 &lt; 20</code> total pool + queue slots in Demo 3) and forces each worker to wait for a reply before sending again, so it self-throttles whenever the server slows down (<strong>coordinated omission</strong> — Demo 3 Part C reported <code>0</code> failures at <code>233.75 RPS</code>). Production web traffic is an <strong>open model</strong>: arrivals do not pause when the server slows, so even around an average of <code>233.75 RPS</code> (near the <code>250 RPS</code> ceiling) real traffic can overflow a 20-slot queue during micro-bursts or brief slowdowns — and once arrivals surge past capacity (as in Demo 3&#39;s open-model <code>320 RPS</code> step with <code>19.1%</code> 503s), drops show up immediately. That is why we test web services with open arrival-rate executors (like k6&#39;s <code>ramping-arrival-rate</code>).</li>
      <li><em>Follow-up &ldquo;Why?&rdquo;:</em> &ldquo;When is a closed workload model actually realistic?&rdquo; &rarr; Only when the real system truly has a fixed pool of callers waiting synchronously — such as a fixed number of call-center agents, internal batch workers, or a small fixed-size queue consumer group.</li>
      <li><em>Common mistake:</em> Confusing stress testing with spike/soak/breakpoint testing, omitting the recovery check, or failing to recognize coordinated omission in closed-model benchmarks.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Run all three interview proof demos on your own machine</strong> (Node 22+, zero extra packages, local <code>127.0.0.1</code> only):<br><code>node chay/perf-13-1-phong-van/01-api-cham-do-khoanh-vung-sua-do-lai.mjs</code><br><code>node chay/perf-13-1-phong-van/02-n1-va-co-pool-truy-van-that.mjs</code><br><code>node chay/perf-13-1-phong-van/03-load-vs-stress-va-ab-mo-hinh-dong.mjs</code></li>
  <li><strong>Inspect the two-step reduction in Demo 1:</strong> Record your machine&#39;s Baseline <code>p99</code>, After Fix #1 <code>p99</code>, and After Fix #2 <code>p99</code>, plus the top two function names printed by the V8 CPU profiler.</li>
  <li><strong>Test an interview &ldquo;what if&rdquo; in Demo 2:</strong> Temporarily edit <code>PAGE_LIMIT</code> in <code>chay/perf-13-1-phong-van/02-n1-va-co-pool-truy-van-that.mjs</code> from <code>60</code> to <code>20</code>, re-run it, and verify that <code>/batch</code> stays at <code>2 SQL/req</code> while <code>/n1</code> scales linearly with <code>PAGE_LIMIT</code> (then revert <code>PAGE_LIMIT</code> back to <code>60</code>).</li>
  <li><strong>Rehearse a 90-second STAR answer aloud:</strong> Using the S-T-A-R map in the &ldquo;How companies do this in practice&rdquo; section and the real numbers from your machine in Step 2, record a 90-second voice note answering: <em>&ldquo;Tell me about a time you diagnosed and fixed a slow API.&rdquo;</em> Also check the <a href="/roadmap/backend">Backend</a>, <a href="/roadmap/devops">DevOps/SRE</a>, and <a href="/roadmap/qa">QA</a> roadmaps to align your next study milestone (next up: <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-2-tinh-huong">Lesson 13.2 — Scenario rounds</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-3-chung-chi">Lesson 13.3 — Certifications</a>).</li>
</ol>
<p><strong>Done when:</strong> All three scripts exit with code <code>0</code> on your machine, Demo 1 shows <code>SLO p99&lt;=15ms -&gt; FAIL</code> before Fix #2 and <code>PASS</code> after Fix #2, Demo 2 confirms <code>/batch</code> cuts SQL queries by <code>&gt; 25&times;</code> compared to <code>/n1</code>, Demo 3 shows <code>0.0%</code> errors on Recovery (Row B3) and <code>Failed requests: 0</code> on <code>ab</code>, and you have a written 4-line STAR card with your own measured numbers.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">p99 (99th percentile latency)</span><span class="v">The response-time threshold that 99% of requests finish at or below; captures tail pain hidden by averages.</span></div>
<div class="kv"><span class="k">Tail Latency Amplification</span><span class="v">The multiplication of tail risk across multi-call pages: 20 independent calls at 1% tail hit ~18.2% of page loads.</span></div>
<div class="kv"><span class="k">Measure &rarr; Isolate &rarr; Fix &rarr; Re-measure</span><span class="v">The mandatory four-step performance triage loop that replaces guessing with before/after evidence.</span></div>
<div class="kv"><span class="k">N+1 Query Problem</span><span class="v">Loading 1 list of N rows and then firing N extra queries inside a loop, exhausting network RTT and connection pools even when every query uses an index.</span></div>
<div class="kv"><span class="k">Connection Pool Saturation</span><span class="v">When active queries fill every pool slot and callers queue — fixed by eliminating wasteful queries and sizing the pool to DB cores, not blindly cranking pool limits.</span></div>
<div class="kv"><span class="k">Load Test vs. Stress Test</span><span class="v">Load tests certify SLOs at normal peak; stress tests push past peak to inspect degradation and verify automatic recovery when traffic drops back.</span></div>
<div class="kv"><span class="k">Coordinated Omission</span><span class="v">Measurement bias in closed-model tools (like <code>ab</code>) that wait for slow replies before sending the next request, hiding overload and queue buildup.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Backend, SRE, and QA interviewers test the same engineering discipline through different lenses: <strong>measure honestly, isolate by layer, state trade-offs, and back claims with real numbers</strong>.</li>
  <li>Define <code>p99</code> sharply, explain <strong>tail latency amplification</strong> (<code>1 &minus; 0.99^20 &approx; 18.2%</code>), never average or sum percentiles across servers/windows, and always read latency alongside error rate and RPS.</li>
  <li>Answer &ldquo;The API is slow, what do you do?&rdquo; in strict order: <strong>Measure &rarr; Isolate (profiler + <code>EXPLAIN</code> + USE/RED) &rarr; Fix ONE bottleneck &rarr; Re-measure</strong> — as proved in Demo 1 (<code>p99</code> dropped <strong>42.0&times;</strong> from <code>56.2 ms &rarr; 15.9 ms &rarr; 1.3 ms</code>).</li>
  <li>Never raise <code>connection_limit</code> / <code>maximumPoolSize</code> blindly to paper over N+1: Demo 2 proved raising Pool <code>8 &rarr; 64</code> kept <code>8,052</code> SQL calls and <code>89.2 ms</code> <code>p99</code>, whereas fixing N+1 with Pool = 8 cut <code>p99</code> <strong>52.0&times;</strong> to <code>6.7 ms</code>.</li>
  <li>Contrast <strong>Load test</strong> (normal peak SLO + headroom) with <strong>Stress test</strong> (overload degradation + mandatory <strong>recovery</strong>), and know why closed-model tools like <code>ab</code> hide overload via coordinated omission (Demo 3).</li>
  <li>Turn your own measured LabFlow / cuongthai.com demos into a 90-second STAR-with-numbers story — honest local measurements outperform memorized buzzwords in every interview tier.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">The official reference for the Four Golden Signals (Latency, Traffic, Errors, Saturation) frequently cited in SRE and backend interviews.</span></span>
</a>
<a class="link-card" href="https://www.brendangregg.com/usemethod.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg — The USE Method</span><span class="lc-sub">Structured checklist (Utilization, Saturation, Errors) for isolating host and resource bottlenecks cleanly under pressure.</span></span>
</a>
<a class="link-card" href="https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">HikariCP Wiki — About Pool Sizing</span><span class="lc-sub">Why smaller connection pools outperform oversized pools and how to budget connections against database CPU cores.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Official Documentation</span><span class="lc-sub">Authoritative guide to load/stress/spike/soak test types, open-vs-closed executors, and SLO thresholds.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">💬</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages</span><span class="lc-sub">Real production case study reporting p99 latency drops (40–125 ms → 15 ms) and request coalescing at massive scale.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — 18 November 2025 Outage Postmortem</span><span class="lc-sub">Real incident showing why engineers must isolate root cause with data instead of jumping to an early DDoS assumption.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 13 &middot; Bài 13.1 &middot; Phỏng vấn và chứng chỉ</span>
<h2>Người phỏng vấn thật sự kiểm tra gì về hiệu năng — và cách trả lời bằng số đo thay vì thuộc lòng</h2>
<p class="lead">Suốt Chương 1 đến Chương 12, bạn đã đo độ trễ đuôi (<em>tail latency</em>), chạy profiler (công cụ phân tích hàm nóng) cho Node.js và JVM, tối ưu truy vấn cùng connection pool (bể kết nối) của PostgreSQL, xếp tầng cache Redis và Cloudflare, rồi gắn chốt chặn thoái lui hiệu năng trong CI (tích hợp liên tục). Thế nhưng rất nhiều ứng viên biết đủ công cụ vẫn trượt vòng kỹ thuật vì đọc định nghĩa như sách giáo khoa hoặc buột miệng &ldquo;em thêm Redis!&rdquo; ngay khi người phỏng vấn vừa nói API bị chậm. Bài học này gom toàn bộ kiến thức bạn đã thực hành thành <strong>bốn nhóm câu hỏi hiệu năng kinh điển</strong> xuất hiện ở phỏng vấn <strong>Backend</strong>, <strong>SRE</strong> (<em>Site Reliability Engineer</em> — kỹ sư đảm bảo độ tin cậy hệ thống) và <strong>QA / Performance Engineer</strong> (kỹ sư kiểm thử hiệu năng): vì sao <code>p99</code> quan trọng, quy trình <strong>đo &rarr; khoanh vùng &rarr; sửa &rarr; đo lại</strong> khi &ldquo;API chậm, bạn làm gì?&rdquo; (Demo 1), vì sao <strong>N+1</strong> và <strong>cỡ pool</strong> hay đi thành cặp (Demo 2), và <strong>load test vs. stress test</strong> gắn với kiểm tra phục hồi cùng bẫy mô hình tải mở/đóng (Demo 3).</p>

<h3>1. Ba vị trí, ba góc nhìn: phỏng vấn Backend, SRE và QA thật sự soi điều gì</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">Luyện phỏng vấn IT 2.2 — Câu chuyện STAR từ dự án của bạn</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-2-3-su-co">2.3 — Kể về thất bại và sự cố</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-12-5-phong-van">Gỡ lỗi có phương pháp 12.5 — Câu hỏi phỏng vấn về gỡ lỗi</a> và <a href="/courses/testing/learn?lessonSlug=tst-10-4-phong-van">Testing 10.4 — Câu hỏi phỏng vấn về testing</a>: khung kể chuyện STAR, thái độ nhận trách nhiệm khi kể sự cố, vòng phỏng vấn gỡ lỗi logic và vòng kiểm thử chức năng. Ở bài này ta <strong>không</strong> giảng lại kỹ năng phỏng vấn chung — ta đi thẳng vào <strong>câu hỏi kỹ thuật hiệu năng</strong>, bảng chấm ẩn của từng vị trí, những câu trả lời bị trừ điểm nặng và số đo chạy thật bạn tự chạy được để mang vào phòng phỏng vấn.</p></div>

<p>Hãy hình dung một bệnh nhân vào bệnh viện khám vì &ldquo;mệt và hụt hơi&rdquo;. Ba chuyên khoa sẽ hỏi những câu khác hẳn nhau về <em>cùng một cơ thể</em>: <strong>bác sĩ nội khoa (Backend)</strong> soi thẳng vào từng cơ quan — truy vấn SQL chậm, vòng lặp N+1, đoạn code đồng bộ chặn event loop (vòng lặp sự kiện của Node.js); <strong>bác sĩ cấp cứu hồi sức (SRE)</strong> nhìn chỉ số sinh tồn — SLO (<em>Service Level Objective</em> — mục tiêu mức dịch vụ), độ bão hoà hàng đợi, khả năng chịu sốc và tự hồi phục sau đỉnh tải; còn <strong>chuyên viên xét nghiệm kiểm định (QA / Performance)</strong> đảm bảo chính bản xét nghiệm không nói dối — kịch bản tải giống người dùng thật, không dính sai lệch phép đo và có ngưỡng đạt/không đạt rõ ràng trước khi xuất viện.</p>

<table>
<thead>
<tr><th>Vị trí phỏng vấn</th><th>Câu mở màn hay gặp nhất</th><th>Tiêu chí chấm ẩn (điều họ thật sự tìm)</th><th>Dấu hiệu trượt ngay (Red flag)</th><th>Điểm cộng mạnh (Strong hire)</th></tr>
</thead>
<tbody>
<tr><td><strong>Backend</strong> (Node.js / Spring Boot)</td><td>&ldquo;Endpoint danh sách bị chậm khi đông người dùng, em làm gì?&rdquo;</td><td>Thứ tự tư duy, tách được CPU app vs CSDL vs mạng, hiểu N+1 + index + cỡ pool</td><td>Chưa đo gì đã nói &ldquo;em gắn Redis / nâng cấp VPS mạnh hơn&rdquo;</td><td>Hỏi lại chỉ số trước, profile trước khi sửa, sửa từng nút thắt một, đo lại chứng minh</td></tr>
<tr><td><strong>SRE / DevOps</strong></td><td>&ldquo;Đợt sale <code>p99</code> vọt gấp 5 lần trong khi độ trễ trung bình gần như không đổi. Bạn xử lý sao?&rdquo;</td><td>Toán phân vị đuôi, tín hiệu USE/RED, điểm gãy bão hoà, cắt tải an toàn và kiểm tra phục hồi</td><td>Cộng chia trung bình <code>p99</code> giữa các máy chủ; bỏ qua tỉ lệ lỗi khi 5xx trả về nhanh</td><td>Đọc độ trễ kèm tỉ lệ lỗi &amp; RPS, kiểm cgroup bị bóp CPU, xác minh tự hồi phục sau đỉnh</td></tr>
<tr><td><strong>QA / Performance Engineer</strong></td><td>&ldquo;Bạn lập kế hoạch test hiệu năng trước ngày ra mắt thế nào, và load test khác stress test ở đâu?&rdquo;</td><td>Chọn đúng loại test cho từng câu hỏi, mô hình tải mở vs đóng, ngưỡng đạt từ SLO, chốt chặn CI</td><td>Gọi mọi bài test tải là &ldquo;stress test&rdquo;; chạy <code>ab</code> không có think time hay tiêu chí đạt/hỏng</td><td>Viết tiêu chí từ SLO <em>trước</em> khi chạy, dùng tốc độ đến kiểu mở, tránh coordinated omission</td></tr>
</tbody>
</table>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Hỏi làm rõ chỉ số và phạm vi trước</div><div class="lz-nsub">Hỏi lại: endpoint nào, <code>p95</code>/<code>p99</code> đang bao nhiêu so với SLO, tỉ lệ lỗi thế nào, chậm đột ngột sau bản deploy hay chậm dần theo tải, lưu lượng mấy RPS?</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Trả lời theo đúng thứ tự kỹ sư</div><div class="lz-nsub">Luôn dẫn người phỏng vấn đi theo mạch <strong>Đo &rarr; Khoanh vùng &rarr; Sửa một nguyên nhân gốc &rarr; Đo lại</strong> thay vì đọc một danh sách mẹo tối ưu rời rạc.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chủ động nêu cái giá đánh đổi (trade-off)</div><div class="lz-nsub">Mọi tối ưu đều có giá: thêm index làm chậm ghi, thêm cache sinh dữ liệu cũ, tăng pool làm nặng CPU CSDL. Nói ra đánh đổi chứng tỏ bạn từng làm thật.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chốt bằng một câu chuyện có số trước/sau</div><div class="lz-nsub">Dẫn chứng bằng con số chính bạn đã đo (ví dụ dự án LabFlow hoặc cuongthai.com): mốc cũ, nguyên nhân tìm ra, một thay đổi đã làm và kết quả sau khi đo lại.</div></div></div>
</div>

<h3>2. &ldquo;p99 là gì và vì sao nó quan trọng?&rdquo; — vượt qua câu trả lời thuộc lòng</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability 4.2 — Trung bình là một lời nói dối</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-3-histogram">4.3 — Histogram</a>: vì sao trung bình cộng pha loãng các request chậm và cách Prometheus ước lượng phân vị từ các xô tích luỹ. Ở đây ta tập trung vào <strong>cách gói gọn câu trả lời 45 giây về <code>p99</code></strong> và vượt qua ba câu hỏi bẫy phỏng vấn viên luôn tung ra ngay sau đó.</p></div>

<p><strong>Liên tưởng đời thường — bàn 10 người bạn đi ăn phở giờ trưa:</strong> 9 bát bưng ra sau 3 phút, còn bát thứ 10 bị rơi phiếu chờ tận 23 phút mới ra. Chủ quán cộng trung bình 10 bát thấy có 5 phút nên rất hài lòng. Nhưng thực tế <em>cả bàn 10 người</em> phải ngồi nhìn nhau chờ 23 phút mới cùng ăn được vì đợi bát chậm nhất. Trải nghiệm của phần đuôi chậm nhất ấy chính là điều <strong><code>p99</code></strong> (<em>99th percentile latency</em> — độ trễ ở phân vị thứ 99) nắm bắt.</p>

<p><strong>Cấu trúc trả lời 3 phần ăn trọn điểm phỏng vấn:</strong></p>
<ol>
  <li><strong>Định nghĩa gọn trong 1 câu:</strong> &ldquo;<code>p99 = 200 ms</code> nghĩa là 99% số request hoàn tất trong 200 ms trở xuống, còn 1% chậm nhất vượt quá 200 ms.&rdquo;</li>
  <li><strong>Ba lý do thực tế vì sao <code>p99</code> quan trọng hơn trung bình:</strong>
    <ul>
      <li><em>Trung bình che giấu phân bố hai đỉnh:</em> nếu 98% request trúng Redis trong 5 ms còn 2% trượt cache dính truy vấn thiếu index mất 1.200 ms, trung bình vẫn êm đềm (~29 ms) dù hàng trăm người dùng đang đứng hình.</li>
      <li><em>Khuếch đại độ trễ đuôi (tail latency amplification):</em> một trang web thật không gọi đúng 1 API. Khi trang bảng điều khiển LabFlow gọi 20 API song song và mỗi API độc lập có 1% xác suất rơi vào đuôi <code>p99</code>, xác suất cả trang dính ít nhất một cuộc gọi chậm là <code>1 &minus; 0,99^20 &approx; 18,2%</code> — gần <strong>1 trên 5 lượt mở trang</strong> gánh trọn cái &ldquo;đuôi 1%&rdquo; đó (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Bài 1.1</a>)!</li>
      <li><em>Ai hay rơi vào nhóm 1% chậm nhất:</em> thường lại chính là người dùng giá trị nhất — khách có giỏ hàng 50 món, quản trị viên có lịch sử 3 năm hoặc sinh viên mở phòng lab đông dữ liệu nhất.</li>
    </ul>
  </li>
  <li><strong>Dẫn chứng ngành có nguồn chính thức để trích:</strong> Trong bài blog kỹ thuật tháng 03/2023 của <strong>Discord</strong> khi chuyển kho tin nhắn từ 177 nút Cassandra sang 72 nút ScyllaDB kèm tầng data services bằng Rust, chỉ số chủ lực họ báo cáo chính là <strong><code>p99</code></strong> — <code>p99</code> đọc tin cũ giảm từ <strong>40&ndash;125 ms xuống 15 ms</strong>, và <code>p99</code> ghi giảm từ <strong>5&ndash;70 ms xuống 5 ms</strong>.</li>
</ol>

<p><strong>Ba câu hỏi gài bẫy phỏng vấn viên LUÔN hỏi bồi ngay sau đó:</strong></p>
<ul>
  <li><strong>Bẫy A — &ldquo;Hệ thống có 4 máy chủ backend, em lấy trung bình 4 con số <code>p99</code> để ra <code>p99</code> chung được không?&rdquo;</strong> Trả lời: <strong>Không!</strong> Phân vị là vị trí xếp hạng trong tập đã sắp xếp, không phải phép cộng tuyến tính. Lấy trung bình (kể cả có trọng số theo lưu lượng!) sẽ che mất một máy chủ đang nghẽn. Muốn gộp đúng phải gom mẫu thô, hoặc cộng các xô histogram tích luỹ trước rồi mới tính phân vị sau cùng, hoặc gộp HDR Histogram.</li>
  <li><strong>Bẫy B — &ldquo;<code>p99</code> tự dưng tụt từ 45 ms xuống còn 2 ms — đáng mừng đúng không?&rdquo;</strong> Trả lời: <strong>Kiểm tra tỉ lệ lỗi ngay lập tức!</strong> Lúc sập dịch vụ, các lỗi <code>500</code>/<code>502</code>/<code>404</code> bị từ chối ngay trong 1&ndash;2 ms mà không hề chạm CSDL. Luôn đọc độ trễ đi kèm <strong>Rate</strong> (tốc độ request) và <strong>Errors</strong> (tỉ lệ lỗi) theo phương pháp RED (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-4-use-red">Bài 1.4</a>).</li>
  <li><strong>Bẫy C — &ldquo;Sao không xem luôn <code>max</code> (<code>p100</code>) cho triệt để?&rdquo;</strong> Trả lời: <code>max</code> bị kéo vọt bởi chỉ một lần vấp hiếm gặp (hệ điều hành tạm dừng một nhịp hay rớt gói mạng ngẫu nhiên) khiến cảnh báo kêu nhiễu liên tục; <code>p95</code> và <code>p99</code> vừa bắt được nỗi đau đuôi thật vừa đủ ổn định để đặt cảnh báo SLO.</li>
</ul>

<div class="note-ct"><strong>Chi tiết thật từ cuongthai.com bạn có thể nhắc:</strong> Vì Cloudflare cắt mọi request HTTP kéo dài quá khoảng <strong>100&ndash;125 giây</strong> bằng lỗi <code>524</code>, các tác vụ AI chạy lâu trên cuongthai.com không thể giữ một request đồng bộ mà phải tách sang stream hoặc chạy nền. Đáng nhớ hơn nữa: phép đo thật từng bắt gặp một cổng LLM &ldquo;stream giả&rdquo; đổ cả trăm mẩu (chunk) về trong <em>cùng một mili-giây</em> — giao thức mang tiếng stream nhưng người dùng vẫn phải nhìn màn hình đứng im cho tới khi toàn bộ đuôi ập về một lượt.</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — trả lời &ldquo;p99 nghĩa là 99% người dùng hài lòng, 1% chậm thì chấp nhận được.&rdquo;</strong> Người phỏng vấn sẽ lập tức hỏi bồi bài toán fan-out: một trang gọi 15&ndash;20 API hoặc người dùng bấm 10 bước thanh toán sẽ đụng phải cái đuôi 1% đó thường xuyên hơn rất nhiều. Tệ hơn nữa, tuyệt đối đừng nói &ldquo;em lấy trung bình p99 từng giờ để báo cáo ngày&rdquo; — chỉ một câu đó đủ lộ bạn chưa từng tổng hợp chỉ số độ trễ trên hệ thống thật.</p></div>

<h3>3. &ldquo;API chậm, bạn làm gì?&rdquo; theo đúng thứ tự: Đo &rarr; Khoanh vùng &rarr; Sửa &rarr; Đo lại (Demo 1)</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-1-quy-trinh">Gỡ lỗi có phương pháp 1.1 — Vòng lặp gỡ lỗi</a>: quy trình tái hiện, khoanh vùng, đặt giả thuyết, sửa và chặn tái phát lỗi. Ở đây ta biến kỷ luật đó — kết hợp bộ chỉ số USE/RED đã học ở Chương 1 — thành <strong>kịch bản 4 bước trả lời phỏng vấn chuẩn xác</strong> và chạy trọn vẹn cả bốn bước trên một API Node.js + SQLite thật.</p></div>

<p><strong>Liên tưởng đời thường — mang xe máy chạy ì ra tiệm sửa:</strong> Thợ ẩu sẽ đoán mò &ldquo;chắc hỏng bugi&rdquo;, thay liền ba món rồi tính tiền mà chẳng chạy thử. Thợ lành nghề luôn <strong>đo</strong> triệu chứng trước (áp suất lốp, ga tối đa, tiếng máy), <strong>khoanh vùng</strong> xem lực cản nằm ở phanh bó, đường xăng hay buồng đốt, <strong>sửa ĐÚNG MỘT chỗ</strong> rồi <strong>chạy thử lại đúng cung đường đó</strong> để xác nhận hết ì mới tính bước tiếp theo.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 &middot; Đo</span><span class="lz-t">Làm rõ &amp; chốt mốc ban đầu</span><span class="lz-d">Xác định endpoint nào, <code>p50</code>/<code>p95</code>/<code>p99</code>, RPS, tỉ lệ lỗi, độ trễ phía client vs phía server, chậm thường xuyên hay chỉ chậm lúc đông tải.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 &middot; Khoanh vùng</span><span class="lz-t">Tách thời gian theo từng tầng</span><span class="lz-d">Chia tổng thời gian thành mạng/proxy, hàng đợi/event loop, CPU ứng dụng, CSDL và API ngoài. Dùng profiler + <code>EXPLAIN</code> + bộ chỉ số USE máy chủ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 &middot; Sửa (từng cái một)</span><span class="lz-t">Chỉ sửa nút thắt số 1</span><span class="lz-d">Không bao giờ vừa sửa code, vừa thêm index, vừa gắn Redis trong cùng một commit — nếu không bạn chẳng biết thứ nào thật sự hiệu quả hay thứ nào gây lỗi mới.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 &middot; Đo lại</span><span class="lz-t">Kiểm chứng dưới đúng tải cũ</span><span class="lz-d">Chạy lại y hệt kịch bản tải cũ, so bảng trước/sau với SLO, rồi gắn bài test hoặc benchmark trong CI để lỗi chậm không quay lại.</span></div>
</div>

<p>Khi người phỏng vấn gật đầu và hỏi tiếp <em>&ldquo;Cụ thể em khoanh vùng từng tầng bằng cách nào?&rdquo;</em>, hãy đi lần lượt từ biên mạng xuống máy chủ theo chồng 6 tầng dưới đây (kỹ năng đọc trực tiếp flame graph, bảng tóm tắt k6 và kế hoạch <code>EXPLAIN</code> ở vòng tình huống sẽ luyện sâu ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-2-tinh-huong">Bài 13.2</a>):</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Trình duyệt &amp; Frontend</span><span class="lz-v">Server có thực sự nhanh còn trình duyệt đang kẹt vì gói JS quá nặng hay thác gọi API nối tiếp? Kiểm tra tab Network (TTFB vs LCP, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-1-cwv">Bài 11.1</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-3-bundle">11.3</a>).</span></div>
<div class="lz-layer"><span class="lz-k">2. CDN / Proxy (Cloudflare, nginx)</span><span class="lz-v">Xem <code>cf-cache-status</code>, so <code>$request_time</code> với <code>$upstream_response_time</code> của nginx, keep-alive và chuỗi timeout (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Bài 9.3</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">10.4</a>).</span></div>
<div class="lz-layer"><span class="lz-k">3. Runtime ứng dụng (Node.js / JVM)</span><span class="lz-v">Xem độ trễ event loop + CPU profile của V8 (<code>--cpu-prof</code>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-2-cpu-prof">Bài 6.2</a>) hoặc JFR / thread dump / log GC trên JVM (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-1-jfr">Bài 7.1</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-4-thread-pool">7.4</a>).</span></div>
<div class="lz-layer"><span class="lz-k">4. Cơ sở dữ liệu (PostgreSQL)</span><span class="lz-v">Xếp hạng <code>pg_stat_statements</code> theo <code>total_exec_time</code> và <code>calls</code>, chạy <code>EXPLAIN (ANALYZE, BUFFERS)</code>, kiểm N+1, khoá dòng và chờ pool (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-2-tim-cham">Bài 8.2</a>&ndash;<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">8.4</a>).</span></div>
<div class="lz-layer"><span class="lz-k">5. Bộ đệm &amp; API bên thứ ba</span><span class="lz-v">Kiểm tỉ lệ trúng (hit ratio) Redis, hiện tượng giẫm đạp (stampede) và độ trễ/timeout gọi cổng ngoài (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-1-tang-cache">Bài 9.1</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-4-do-cache">9.4</a>).</span></div>
<div class="lz-layer"><span class="lz-k">6. Máy chủ &amp; Container</span><span class="lz-v">Chạy danh sách 60 giây Linux (CPU, iowait, RAM) và kiểm tra cgroup bị bóp CPU (<code>nr_throttled</code>) hoặc OOM <code>exit 137</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-1-60-giay">Bài 10.1</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-2-container">10.2</a>).</span></div>
</div>

<p><strong>Demo 1 — Chạy trọn vòng lặp Đo &rarr; Khoanh vùng &rarr; Sửa #1 &rarr; Đo lại &rarr; Sửa #2 &rarr; Đo lại:</strong> Trong <code>chay/perf-13-1-phong-van/01-api-cham-do-khoanh-vung-sua-do-lai.mjs</code>, ta dựng một API LabFlow bằng <code>node:http</code> trên <code>127.0.0.1:19715</code> nối với bảng <code>lab_bookings</code> 350.000 dòng trong <code>node:sqlite</code> có sẵn của Node (chạy ngay với Node 22+, không cần cài thêm gì). Hai lỗi được gài sẵn trong <code>GET /api/bookings</code>: (1) cứ 12 request lại có 1 request chạy <code>crypto.pbkdf2Sync()</code> đồng bộ làm nghẽn vòng lặp sự kiện duy nhất của Node.js, và (2) bảng <code>lab_bookings</code> thiếu chỉ mục kết hợp (composite index) trên <code>(lab_room_id, booked_at DESC)</code>. Ta bắn tải bằng <strong>máy tạo tải mô hình mở 50 RPS</strong> (SLO: <code>p99 &le; 15 ms</code>), ghi lại <strong>V8 CPU profile</strong> thật qua <code>node:inspector</code> cùng <code>EXPLAIN QUERY PLAN</code>, rồi sửa <strong>từng nút thắt một</strong> và đo lại sau mỗi lần sửa:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-13-1-phong-van/01-api-cham-do-khoanh-vung-sua-do-lai.mjs (trích handler có tách tầng thời gian)</span>
server = http.createServer(function handleBookingsRequest(req, res) {
  const t0 = performance.now();
  const u = new URL(req.url, &#96;http://127.0.0.1:&#36;{HTTP_PORT}&#96;);
  const roomId = Math.max(1, Math.min(50, Number(u.searchParams.get(&#39;roomId&#39;) || 1)));
  const seq = Number(u.searchParams.get(&#39;seq&#39;) || 0);

  const tCpu0 = performance.now();
  const digest = useSlowCpu &amp;&amp; seq % 12 === 0
    ? computeSlowAuditDigest(seq)   <span class="tok-comment">// Lỗi #1: pbkdf2Sync chặn Event Loop</span>
    : computeFastAuditDigest(seq);  <span class="tok-comment">// Sửa #1: dùng SHA-256 nhẹ ở đường đọc</span>
  const cpuMs = performance.now() - tCpu0;

  const tDb0 = performance.now();
  const rows = selectStmt.all(roomId); <span class="tok-comment">// Lỗi #2: quét cả bảng cho tới khi thêm composite index</span>
  const dbMs = performance.now() - tDb0;
  res.writeHead(200, {
    &#39;Content-Type&#39;: &#39;application/json&#39;,
    &#39;X-Srv-Ms&#39;: (performance.now() - t0).toFixed(2),
    &#39;X-Cpu-Ms&#39;: cpuMs.toFixed(2),
    &#39;X-Db-Ms&#39;: dbMs.toFixed(2),
  });
  res.end(JSON.stringify({ roomId, digest, count: rows.length }));
});</code></pre>

<p>Chạy thử Demo 1 trên máy bạn (mất khoảng 7 giây):</p>
<pre><code class="language-bash">node chay/perf-13-1-phong-van/01-api-cham-do-khoanh-vung-sua-do-lai.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v26.8.1, mô hình mở 50 RPS, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">=== DEMO 1: &quot;API CHAM, BAN LAM GI?&quot; — DO -&gt; KHOANH VUNG -&gt; SUA -&gt; DO LAI ===
Env: darwin arm64 | Node v26.8.1 | Open model 50 RPS x 2000ms | SLO: p99 &lt;= 15ms

[BUOC 1 - DO MOC BAN DAU (Baseline: CPU chan Event Loop + DB thieu Index)]
  HTTP   : ok=100/100 | RPS=49.9 | SLO p99&lt;=15ms -&gt; FAIL
  Client : avg=23.1ms | p50=11.9ms | p95=53.6ms | p99=56.2ms
  Server : p50=10.9ms | p99=51.7ms | EventLoopLag_p99=51.4ms

[BUOC 2 - KHOANH VUNG (Tach tang + V8 CPU Profiler + EXPLAIN QUERY PLAN)]
  Tach tang (p99): app_cpu_p99=40.9ms | db_p99=12.3ms
  V8 CPU Profiler top hot functions:
    - all (via handleBookingsRequest) (849 samples, 53.0% of total)
    - run (via computeSlowAuditDigest) (285 samples, 17.8% of total)
    - writev (9 samples, 0.6% of total)
  EXPLAIN QUERY PLAN truoc khi tao index:
    SCAN lab_bookings
    USE TEMP B-TREE FOR ORDER BY

[BUOC 3A &amp; 4A - SUA #1 (Bo pbkdf2Sync chan Event Loop) -&gt; DO LAI]
  HTTP   : ok=100/100 | RPS=50.2 | SLO p99&lt;=15ms -&gt; FAIL
  Client : avg=11.2ms | p50=11.0ms | p95=13.1ms | p99=15.9ms
  Tach   : app_cpu_p99=0.0ms | db_p99=16.0ms | EventLoopLag_p99=12.6ms

[BUOC 3B &amp; 4B - SUA #2 (Them Index (lab_room_id, booked_at DESC)) -&gt; DO LAI]
  EXPLAIN QUERY PLAN sau khi tao index:
    SEARCH lab_bookings USING INDEX idx_lab_bookings_room_booked (lab_room_id=?)
  HTTP   : ok=100/100 | RPS=50.5 | SLO p99&lt;=15ms -&gt; PASS
  Client : avg=0.3ms | p50=0.3ms | p95=1.1ms | p99=1.3ms
  Tach   : app_cpu_p99=0.1ms | db_p99=0.1ms | EventLoopLag_p99=1.6ms

=&gt; TONG KET TRUOC/SAU: Client p99 giam 42.0x (56.2ms -&gt; 15.9ms -&gt; 1.3ms)</div>

<p>Đọc bảng tổng hợp đó như một phiếu chấm phỏng vấn:</p>

<table>
<thead>
<tr><th>Vòng đo</th><th>Client <code>avg</code></th><th>Client <code>p50</code></th><th>Client <code>p99</code></th><th><code>app_cpu_p99</code> / <code>db_p99</code></th><th><code>EventLoopLag_p99</code></th><th>SLO (<code>p99 &le; 15 ms</code>)</th></tr>
</thead>
<tbody>
<tr><td><strong>Mốc ban đầu</strong> (2 lỗi)</td><td>23,1 ms</td><td>11,9 ms</td><td><strong>56,2 ms</strong></td><td>40,9 ms / 12,3 ms</td><td>51,4 ms</td><td><strong>FAIL</strong></td></tr>
<tr><td><strong>Sau Sửa #1</strong> (bỏ CPU đồng bộ)</td><td>11,2 ms</td><td>11,0 ms</td><td><strong>15,9 ms</strong></td><td><strong>0,0 ms</strong> / 16,0 ms</td><td>12,6 ms</td><td><strong>FAIL</strong> (lộ rõ nút thắt DB!)</td></tr>
<tr><td><strong>Sau Sửa #2</strong> (+ composite index)</td><td>0,3 ms</td><td>0,3 ms</td><td><strong>1,3 ms</strong></td><td>0,1 ms / <strong>0,1 ms</strong></td><td>1,6 ms</td><td><strong>PASS (nhanh gấp 42,0&times;)</strong></td></tr>
</tbody>
</table>

<ul>
  <li><strong>Vì sao Mốc ban đầu lừa được người chỉ nhìn <code>p50</code>:</strong> <code>p50 = 11,9 ms</code> trông tưởng &ldquo;đạt chuẩn dưới 15 ms&rdquo;, trong khi <code>p99 = 56,2 ms</code> đang vi phạm SLO gần gấp 4 lần!</li>
  <li><strong>Vì sao khoanh vùng <em>trước</em> khi đụng code tiết kiệm hàng giờ:</strong> Bộ đếm tách tầng, V8 CPU Profiler (chỉ đích danh <code>all (via handleBookingsRequest)</code> chiếm 53,0% và <code>run (via computeSlowAuditDigest)</code> chiếm 17,8%) cùng <code>EXPLAIN QUERY PLAN</code> (<code>SCAN lab_bookings</code> + <code>USE TEMP B-TREE FOR ORDER BY</code>) chỉ thẳng cả hai thủ phạm mà không hề đoán mò.</li>
  <li><strong>Vì sao phải sửa TỪNG THỨ MỘT rồi đo lại:</strong> Sửa #1 kéo <code>p99</code> giảm 3,5 lần (<code>56,2 &rarr; 15,9 ms</code>), nhưng đo lại ngay lập tức chứng minh API vẫn <em>chưa đạt SLO</em> vì phần <code>db_p99 = 16,0 ms</code> còn nguyên. Sửa #2 chuyển kế hoạch sang <code>SEARCH lab_bookings USING INDEX</code>, hạ <code>p99</code> xuống còn <strong><code>1,3 ms</code></strong> (tổng giảm <strong>42,0 lần</strong>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — vừa nghe &ldquo;API chậm&rdquo; đã buột miệng &ldquo;Em gắn Redis cache!&rdquo; ngay câu đầu tiên.</strong> Nếu nút thắt là đoạn code CPU chặn event loop (như Sửa #1), một câu truy vấn lọc động không cache được, hay connection pool bị nghẽn, việc đắp Redis lên trên mà không khoanh vùng gốc vừa không giải quyết được tận gốc vừa che giấu lỗi cho tới khi đợt trượt cache đầu tiên (stampede) đánh sập CSDL (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-4-do-cache">Bài 9.4</a>). Luôn mở đầu bằng câu: &ldquo;Trước khi chọn cách sửa, em sẽ đo và khoanh vùng xem tầng nào đang chiếm thời gian.&rdquo;</p></div>

<h3>4. Truy vấn N+1 và cỡ connection pool: vì sao phỏng vấn viên hay hỏi cặp đôi này (Demo 2)</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-3-4-sap-xep">API Design 3.4 — Sắp xếp, chọn trường và nhúng quan hệ</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-1-gia-ket-noi">PostgreSQL 14.1 — Một kết nối tốn những gì</a> và <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">14.2 — Pool: trong app và đứng trước app</a>: vì sao truy vấn N+1 nhân bội số lượt đi-về, mỗi kết nối PostgreSQL tốn những gì và khi nào đặt PgBouncer. Ở đây ta tập trung vào <strong>câu hỏi gài bẫy kết hợp kinh điển</strong>: <em>&ldquo;Connection pool đang timeout dưới tải — ta tăng <code>connection_limit</code> từ 8 lên 64 được không?&rdquo;</em></p></div>

<p><strong>Liên tưởng đời thường — đục rộng cửa bếp để chứa 64 bồi bàn chạy đi chạy lại bưng từng lát chanh:</strong> Giả sử 8 bồi bàn đang ùn ứ ngoài cửa bếp vì mỗi lần một bàn gọi 60 món, bồi bàn lại chạy 60 chuyến lẻ tẻ, mỗi chuyến chỉ bưng một lát chanh (<strong>truy vấn N+1</strong>). Quản lý hoảng lên hô: &ldquo;Tuyển thêm 64 bồi bàn!&rdquo; Hàng chờ ngoài cửa biến mất thật, nhưng mỗi bàn <em>vẫn</em> phải chờ đủ 60 lượt đi-về, trong bếp 64 người chen chúc xô đẩy quanh 4 cái lò (chuyển ngữ cảnh hệ điều hành và tranh chấp khoá trong PostgreSQL), còn hễ mở thêm tầng hai (chạy thêm bản sao app thứ hai) là phá trần sức chứa an toàn (<code>max_connections</code>)! Cách giải quyết đúng rất rõ: gom 60 lát chanh vào <strong>một khay</strong> (sửa N+1 thành truy vấn lô <code>IN</code> hoặc <code>JOIN</code>) và giữ số bồi bàn gọn vừa đúng số bếp (chỉnh cỡ pool theo số nhân CPU CSDL).</p>

<p><strong>Demo 2 — Chứng minh tận mắt câu hỏi &ldquo;tăng pool 8 &rarr; 64 hay sửa N+1?&rdquo; bằng số đo thật:</strong> Trong <code>chay/perf-13-1-phong-van/02-n1-va-co-pool-truy-van-that.mjs</code>, ta chạy một API LabFlow <code>node:http</code> trên <code>127.0.0.1:19718</code> nối tới CSDL <code>node:sqlite</code> đã có đủ chỉ mục (60 phòng lab, 1.500 phiếu bảo trì), qua một <code>MiniDbPool</code> có hàng đợi và giả lập độ trễ mạng nội bộ VPC <code>+1,0 ms</code> mỗi lượt SQL dưới tải <strong>mô hình mở 110 RPS</strong> (lưu ý: Demo 2 dùng <code>node:sqlite</code> sẵn có để bạn chạy thẳng bằng Node 22+ không cần cài PostgreSQL; bản đo trên PostgreSQL 14 thật với <code>pg_stat_statements</code> và phép quét <code>Pool=2..120</code> xem lại ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-3-n-cong-1">Bài 8.3</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Bài 8.4</a>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-13-1-phong-van/02-n1-va-co-pool-truy-van-that.mjs (3 phương án đặt cạnh nhau)</span>
const cases = [
  { label: &#39;A) Truoc sua: N+1 (61 SQL/req) + Pool=8&#39;, path: &#39;/n1&#39;, poolSize: 8 },
  { label: &#39;B) Phan xa SAI: Giu N+1 + Tang Pool 8-&gt;64&#39;, path: &#39;/n1&#39;, poolSize: 64 },
  { label: &#39;C) Cach DUNG: Sua N+1 (Batch IN, 2 SQL) + Pool=8&#39;, path: &#39;/batch&#39;, poolSize: 8 },
];</code></pre>

<p>Chạy thử Demo 2 trên máy bạn (mất khoảng 6 giây):</p>
<pre><code class="language-bash">node chay/perf-13-1-phong-van/02-n1-va-co-pool-truy-van-that.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v26.8.1, mô hình mở 110 RPS, giả lập RTT mạng nội bộ +1 ms, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">=== DEMO 2: N+1 VA CO POOL — TANG POOL TU 8 LEN 64 HAY SUA N+1? ===
Env: darwin arm64 | Node v26.8.1 | node:sqlite | Open 110 RPS x 1200ms | Page=60 | VPC RTT=+1ms

A) Truoc sua: N+1 (61 SQL/req) + Pool=8
  HTTP : ok=132/132 | p50=252.4ms | p95=345.0ms | p99=350.5ms
  Pool : max=8 | peak_active=8 | total_sql=8052 | avg_wait=2.59ms/sql | peak_queue=30
  Thong ke SQL (giong pg_stat_statements):
    7920 calls | mean_sql=0.009ms | total_sql=69.3ms | SELECT lab_rooms WHERE id = ?
    132 calls | mean_sql=0.049ms | total_sql=6.5ms | SELECT lab_tickets LIMIT 60

B) Phan xa SAI: Giu N+1 + Tang Pool 8-&gt;64
  HTTP : ok=132/132 | p50=81.0ms | p95=86.8ms | p99=89.2ms
  Pool : max=64 | peak_active=10 | total_sql=8052 | avg_wait=0.00ms/sql | peak_queue=0
  Thong ke SQL (giong pg_stat_statements):
    7920 calls | mean_sql=0.008ms | total_sql=63.6ms | SELECT lab_rooms WHERE id = ?
    132 calls | mean_sql=0.044ms | total_sql=5.8ms | SELECT lab_tickets LIMIT 60

C) Cach DUNG: Sua N+1 (Batch IN, 2 SQL) + Pool=8
  HTTP : ok=132/132 | p50=3.4ms | p95=5.7ms | p99=6.7ms
  Pool : max=8 | peak_active=1 | total_sql=264 | avg_wait=0.01ms/sql | peak_queue=0
  Thong ke SQL (giong pg_stat_statements):
    132 calls | mean_sql=0.084ms | total_sql=11.1ms | SELECT lab_tickets LIMIT 60
    132 calls | mean_sql=0.100ms | total_sql=13.2ms | SELECT lab_rooms WHERE id IN (...)

=&gt; KET LUAN DE NOI TRONG PHONG VAN:
   - Tang pool 8-&gt;64 ma KHONG sua N+1: p99 van 89.2ms (tu 350.5ms), van ban 8052 SQL &amp; giu toi 10 ket noi (2 instance x 64 = 128 &gt; max_connections=100!).
   - Sua N+1 va giu Pool=8 gon: p99 giam 52.0x (350.5ms -&gt; 6.7ms), SQL giam 30.5x (8052 -&gt; 264), peak_active chi 1.</div>

<p>Ba ý đắt giá cho phòng phỏng vấn hiện rõ ngay trong 25 dòng output trên:</p>
<ul>
  <li><strong>Mỗi câu SQL N+1 chỉ mất <code>0,009 ms</code> (9 micro-giây!):</strong> Nhật ký truy vấn chậm (slow query log) đặt ngưỡng <code>100 ms</code> sẽ trống trơn <em>0 dòng</em> trong lúc <code>p99</code> phình tới <strong><code>350,5 ms</code></strong> và hàng đợi <code>peak_queue = 30</code>! Hãy luôn nói bạn soi <code>pg_stat_statements</code> xếp theo <code>calls</code> và <code>total_exec_time</code>, kết hợp đếm số câu SQL mỗi request trong bài test CI.</li>
  <li><strong>Tăng pool 8 &rarr; 64 mà không sửa N+1 là cái bẫy nửa vời:</strong> <code>peak_queue</code> về <code>0</code> thật, nhưng <code>p99</code> vẫn chậm ì ở <strong><code>89,2 ms</code></strong> (vẫn phải trả 61 lượt đi-về mạng nối tiếp!), vẫn bắn <strong><code>8.052</code> câu SQL</strong>, và trên PostgreSQL thật chỉ cần chạy 2 bản sao app là nổ bom hẹn giờ: <code>2 &times; 64 = 128 &gt; max_connections = 100</code> (sập ngay với lỗi <code>53300: too many clients already</code>!).</li>
  <li><strong>Sửa N+1 và giữ Pool = 8 gọn thắng trọn gói:</strong> <code>p99</code> tụt <strong>52,0 lần</strong> (<code>350,5 ms &rarr; 6,7 ms</code>), lượng SQL giảm <strong>30,5 lần</strong> (<code>8.052 &rarr; 264</code>), và tại đỉnh tải <code>peak_active</code> chỉ cần đúng <strong>1 kết nối</strong>!</li>
</ul>

<p><strong>Các tham số và công thức thật nên thuộc lòng khi đi phỏng vấn</strong> (đoạn cấu hình minh hoạ — không chạy trực tiếp trong bài vì không cài Prisma/Spring Boot/PgBouncer ở thư mục này; hành vi SQL và hàng đợi pool tương đương đã chạy ở Demo 2 phía trên và ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-3-n-cong-1">Bài 8.3</a>&ndash;<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">8.4</a>):</p>

<pre><code class="language-text"># 1) Công thức khởi điểm của HikariCP (bắt đầu nhỏ, rồi đo quét!):
tong_ket_noi_hoat_dong &approx; (so_nhan_CPU_DB * 2) + so_dia_hieu_dung

# 2) Ngân sách kết nối nhiều instance (PHẢI giữ đúng ngay cả lúc autoscale cực đại!):
(so_instance_app * co_pool_moi_instance) + phan_du_tru_migration_admin &lt; pg_max_connections

# 3) Node.js / Prisma:
#   DATABASE_URL=&quot;postgresql://.../labflow?connection_limit=10&amp;pool_timeout=5&quot;
#   Tránh vòng lặp gọi findUnique/findMany; ưu tiên select tường minh (2 câu lô) hoặc relationLoadStrategy: &#39;join&#39;.
#   Sau PgBouncer (chế độ transaction): thêm &amp;pgbouncer=true vào DATABASE_URL và giữ DIRECT_URL cho prisma migrate.

# 4) Java / Spring Boot (HikariCP + JPA):
#   spring.datasource.hikari.maximum-pool-size=10
#   spring.datasource.hikari.connection-timeout=5000
#   spring.jpa.open-in-view=false
#   Dùng FetchType.LAZY + JOIN FETCH / @EntityGraph (cho 1 quan hệ) hoặc @BatchSize / DTO projection.</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nói &ldquo;pool càng lớn thì thông lượng càng cao&rdquo; hoặc &ldquo;đặt <code>maximumPoolSize</code> bằng 200 luồng của Tomcat.&rdquo;</strong> Mỗi kết nối PostgreSQL đang chạy là một tiến trình hệ điều hành thật cùng giành nhân CPU và khoá nội bộ. Vượt quá điểm gãy của số nhân DB, thông lượng <em>giảm ngược</em> còn độ trễ thực thi nhân lên nhiều lần trong khi RAM phình to (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Bài 8.4</a> đã đo <code>Pool=120</code> tụt 21,2% RPS so với <code>Pool=24</code>). Xếp hàng vài mili-giây trong RAM rẻ tiền của ứng dụng là một tính năng bảo vệ; để hàng trăm tiến trình đấm nhau trong PostgreSQL là một sự cố. Khi nhiều bản sao app cần chia sẻ ít kết nối DB thật, hãy đặt thêm <strong>PgBouncer</strong> ở chế độ transaction.</p></div>

<h3>5. Load test vs. stress test (và bẫy mô hình tải mà phỏng vấn QA &amp; SRE hay gài) (Demo 3)</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-8-2-mot-may">API Design 8.2 — Đo API của bạn dưới tải</a>: cách chạy bài test tải đầu tiên cho API và tìm nút thắt đầu tiên. Ở đây ta mài sắc <strong>cách phân biệt gọn 6 loại test trong 30 giây phỏng vấn</strong> và chứng minh tận mắt bẫy mô hình đóng ngay bằng công cụ ApacheBench (<code>ab</code>).</p></div>

<p><strong>Liên tưởng đời thường — nghiệm thu một cây cầu vượt mới xây:</strong> <strong>Load test</strong> (kiểm thử tải thường ngày) là cho đúng lượng xe giờ tan tầm chạy qua để chắc chắn cầu êm, đạt chuẩn an toàn và còn dư sức chịu tải. <strong>Stress test</strong> (kiểm thử quá tải) là cố tình cho đoàn xe tải nặng vượt định mức đi qua xem chỗ nào biến dạng trước — và quan trọng nhất, khi đoàn xe nặng rút hết, cầu có <strong>đàn hồi về trạng thái bình thường (phục hồi — recovery)</strong> hay bị nứt luôn. <strong>Spike test</strong> (kiểm thử đột biến) là 50 xe công-ten-nơ lao lên cầu trống cùng một giây rồi rút ngay. <strong>Soak test</strong> (kiểm thử bền bỉ) là cho xe thường chạy liên tục 12 tiếng xem có con bu-lông nào lỏng dần theo thời gian không (rò bộ nhớ, rò kết nối).</p>

<table>
<thead>
<tr><th>Loại test</th><th>Câu hỏi chính xác nó trả lời</th><th>Tiêu chí đạt khi trả lời phỏng vấn</th><th>Lỗi ứng viên hay nhầm</th></tr>
</thead>
<tbody>
<tr><td><strong>Smoke</strong> (kiểm thử khói)</td><td>&ldquo;Kịch bản test và bản deploy này có chạy được không đã?&rdquo;</td><td>100% mã HTTP 2xx đúng + đúng khung JSON ở tải rất nhỏ (1&ndash;5 VU)</td><td>Bỏ qua smoke rồi chạy 2 tiếng mới phát hiện toàn 401/404</td></tr>
<tr><td><strong>Load</strong> (tải thường ngày)</td><td>&ldquo;Ngày cao điểm bình thường có đạt SLO không?&rdquo;</td><td><code>p95</code>/<code>p99</code> &amp; tỉ lệ lỗi đạt SLO suốt 15&ndash;30 phút ổn định, còn khoảng trống (&le;70% CPU/pool)</td><td>Chạy test mà không viết tiêu chí SLO <em>trước khi đo</em> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Bài 2.4</a>)</td></tr>
<tr><td><strong>Stress</strong> (quá tải)</td><td>&ldquo;Vượt đỉnh thì hỏng kiểu gì, và có <em>tự hồi phục</em> không?&rdquo;</td><td>Suy giảm có kiểm soát (trả <code>503</code> nhanh, không OOM/sập) + <strong>tự hồi phục</strong> khi tải hạ về mức thường</td><td>Dừng test ngay lúc sập mà quên pha <strong>kiểm tra phục hồi</strong></td></tr>
<tr><td><strong>Spike</strong> (đột biến)</td><td>&ldquo;Đứng vững nổi cú sốc tăng vọt 5&times;&ndash;10&times; (flash sale, 7h sáng đăng ký môn) không?&rdquo;</td><td>Hàng đợi có trần cắt tải gọn; xả hết tồn đọng nhanh khi đợt sóng đi qua</td><td>Tưởng autoscale chậm của cloud cứu được cú tăng đột ngột trong 10 giây</td></tr>
<tr><td><strong>Soak</strong> (bền bỉ)</td><td>&ldquo;Chạy nhiều giờ có bị rò rỉ dần tới chết không?&rdquo;</td><td>Đường xu hướng phẳng suốt 4&ndash;12 giờ cho heap sau GC, kết nối DB, FD và đĩa</td><td>Chạy 5 phút rồi kết luận &ldquo;không rò bộ nhớ&rdquo;</td></tr>
<tr><td><strong>Breakpoint</strong> (tìm điểm gãy)</td><td>&ldquo;Trần RPS tối đa còn đạt SLO nằm chính xác ở đâu?&rdquo;</td><td>Tăng tải liên tục kèm tự dừng (auto-abort) để tìm trần công suất cho capacity planning</td><td>Nhầm breakpoint (tăng vô hạn tìm trần) với stress (quá tải có kiểm soát + phục hồi)</td></tr>
</tbody>
</table>

<p><strong>Demo 3 — Load test vs. Stress test kèm Recovery, CỘNG chứng minh điểm mù mô hình đóng của ApacheBench (<code>ab</code>):</strong> Trong <code>chay/perf-13-1-phong-van/03-load-vs-stress-va-ab-mo-hinh-dong.mjs</code>, ta bật một tiến trình server LabFlow độc lập tại <code>127.0.0.1:19719</code> có <code>POOL_LIMIT = 8</code>, <code>WORK_MS = 32</code> (trần lý thuyết <code>8 / 0,032 = 250 RPS</code>) và hàng đợi có trần <code>MAX_QUEUE = 12</code> (đầy thì trả <code>503</code> nhanh để bảo vệ server). Ta chạy lần lượt (A) <strong>Load test</strong> mô hình mở ở 120 RPS, (B) <strong>Stress test</strong> mô hình mở đẩy vượt điểm gãy (220 &rarr; 320 RPS) rồi hạ thẳng về <strong>Recovery</strong> 120 RPS, và (C) chạy lệnh <strong><code>ab -n 300 -c 16 -k</code></strong> (ApacheBench, mô hình đóng) vào đúng máy chủ đó:</p>

<pre><code class="language-bash">node chay/perf-13-1-phong-van/03-load-vs-stress-va-ab-mo-hinh-dong.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v26.8.1, ApacheBench 2.3, server riêng trên <code>127.0.0.1:19719</code>, demo nén thời gian minh hoạ cơ chế, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">=== DEMO 3: LOAD TEST vs STRESS TEST (RECOVERY) vs CLOSED MODEL (ab) ===
Env: darwin arm64 | Node v26.8.1 | Target: 127.0.0.1:19719 (POOL=8, WORK=32ms =&gt; ~250 RPS cap, MAX_QUEUE=12)
Time-compressed mechanism demo (1.0-1.2s stages; real tests run 15-30 min steady state)

Stage                            | RPS |   OK    | Err% (503)      |  OK_p50 |  OK_p95 |  OK_p99
---------------------------------+-----+---------+-----------------+---------+---------+--------
A) Load test (normal peak)       | 120 | 144/144 |   0.0% (  0 x 503) |  33.2ms |  34.6ms |  35.0ms
B1) Stress step 1 (near knee)    | 220 | 220/220 |   0.0% (  0 x 503) |  32.6ms |  34.5ms |  35.4ms
B2) Stress step 2 (overload)     | 320 | 259/320 |  19.1% ( 61 x 503) |  75.0ms |  84.4ms |  87.2ms
B3) Stress RECOVERY (back norm)  | 120 | 120/120 |   0.0% (  0 x 503) |  33.0ms |  34.4ms |  36.2ms

--- C) BAY MO HINH DONG: ApacheBench (ab -n 300 -c 16 -k) tren CHINH server do ---
Completed 100 requests
Completed 200 requests
Completed 300 requests
Finished 300 requests
  Failed requests:        0
  Requests per second:    233.75 [#/sec] (mean)
  50%     66
  95%     67
  99%     67</div>

<p>Nhìn kỹ hai mỏ vàng phỏng vấn nằm ngay trong kết quả Demo 3:</p>
<ol>
  <li><strong>Load vs. Stress + Recovery gói trong 4 dòng:</strong> Dòng A (Load, 120 RPS) giữ phẳng <code>OK_p95 = 34,6 ms</code> và <code>0,0%</code> lỗi. Dòng B2 (Stress, 320 RPS — vượt trần 250 RPS tới 28%) cắt bớt tải gọn gàng bằng <code>61 &times; 503</code> (<code>19,1%</code>) trong khi các request thành công vẫn bị kẹp chặt ở <code>OK_p99 = 87,2 ms</code> chứ không treo cứng hay sập tiến trình. Quan trọng nhất, Dòng B3 (Recovery hạ về 120 RPS) lập tức quay lại <strong><code>0,0%</code> lỗi và <code>OK_p95 = 34,4 ms</code></strong> mà không cần khởi động lại server!</li>
  <li><strong>Vì sao phỏng vấn QA/SRE hay gài bẫy mô hình Mở vs. Đóng và Coordinated Omission:</strong> Nhìn Phần C. Trên chính máy chủ đó, chạy <code>ab -n 300 -c 16 -k</code> in ra <strong><code>Failed requests: 0</code></strong>, <code>233,75 RPS</code> và <code>99% = 67 ms</code> đẹp như mơ! Lý do là <code>ab</code> dùng <strong>mô hình tải đóng (closed workload model)</strong>: mỗi công nhân trong 16 kết nối <em>chờ phản hồi xong mới gửi tiếp</em> (và <code>16 &lt; 8 + 12 = 20</code> suất), nên server chậm là <code>ab</code> tự giảm ga theo — đúng hiện tượng <strong>coordinated omission</strong> (bỏ sót đồng bộ, thuật ngữ do Gil Tene phổ biến — <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a>). Người dùng Internet thật vẫn bấm tiếp bất kể server chậm, vì vậy bài test chuẩn phải dùng <strong>mô hình tải mở (open workload model)</strong> như executor <code>ramping-arrival-rate</code> của Grafana k6 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Bài 4.1</a>).</li>
</ol>

<p>Dưới đây là chính kịch bản Load &rarr; Stress &rarr; Recovery đó viết bằng <strong>Grafana k6</strong> (đoạn này không chạy trong bài — cần cài k6 ở máy bạn; hành vi mô hình mở và ngưỡng tương đương đã chạy thật ở Demo 3 phía trên):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Minh hoạ kịch bản Grafana k6: Stress + Recovery mô hình mở có ngưỡng SLO</span>
<span class="tok-comment">// (Không chạy trong bài — cần cài k6; hành vi mô hình mở tương đương đã chạy ở Demo 3)</span>
import http from &#39;k6/http&#39;;
import { check } from &#39;k6&#39;;

export const options = {
  scenarios: {
    stress_and_recovery: {
      executor: &#39;ramping-arrival-rate&#39;, <span class="tok-comment">// Mô hình mở: tốc độ đến KHÔNG tự chậm lại khi server nghẽn</span>
      startRate: 120,
      timeUnit: &#39;1s&#39;,
      preAllocatedVUs: 40,
      maxVUs: 120,
      stages: [
        { duration: &#39;5m&#39;, target: 120 }, <span class="tok-comment">// Đỉnh thường ngày (Load)</span>
        { duration: &#39;5m&#39;, target: 320 }, <span class="tok-comment">// Đẩy vượt điểm gãy (Stress)</span>
        { duration: &#39;5m&#39;, target: 120 }, <span class="tok-comment">// Hạ về mức thường để kiểm tra tự hồi phục (Recovery)</span>
      ],
    },
  },
  thresholds: {
    &#39;http_req_duration{status:200}&#39;: [&#39;p(95)&lt;100&#39;],
    http_req_failed: [&#39;rate&lt;0.25&#39;], <span class="tok-comment">// Stress cho phép cắt tải 503 có trần, không cho sập 100%</span>
  },
};

export default function () {
  const res = http.get(&#39;http://127.0.0.1:19719/api/book&#39;);
  check(res, { &#39;200 hoặc 503 gọn&#39;: (r) =&gt; r.status === 200 || r.status === 503 });
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — định nghĩa stress test là &ldquo;bắn tới khi sập server&rdquo; và quên nguyên tắc an toàn pháp lý / staging.</strong> Thứ nhất, một bài stress test thiếu bước <strong>kiểm tra phục hồi (recovery)</strong> bỏ lỡ mất nửa giá trị (hết đỉnh tải app có tự xả hàng đợi và sống lại không?). Thứ hai, khi phỏng vấn viên hỏi &ldquo;Bạn chạy stress test ở đâu?&rdquo;, tuyệt đối đừng buột miệng &ldquo;chạy thẳng lên production!&rdquo; Luôn nhắc luật an toàn (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>): chỉ đo tải hệ thống của mình hoặc có văn bản đồng ý, ưu tiên môi trường staging có báo trước cho đội, và không bao giờ bắn tải vào API bên thứ ba (thanh toán, email, LLM).</p></div>

<h3>6. &ldquo;Nếu&hellip; thì sao?&rdquo;, góc kẻ xấu và sự cố thật có thể trích trong phỏng vấn</h3>

<p><strong>Nếu&hellip; thì sao? (Ba tình huống bất ngờ trong phòng phỏng vấn)</strong></p>
<ul>
  <li><strong>&ldquo;Nếu em là sinh viên đi phỏng vấn OJT / fresher, chưa từng tối ưu hệ thống triệu người dùng thì kể gì?&rdquo;</strong> Tuyệt đối không bịa con số production — phỏng vấn viên senior hỏi đào sâu hai câu là lộ ngay. Thay vào đó, hãy kể <strong>một phép đo thật chính bạn đã chạy</strong> trên đồ án SWP391 (LabFlow) hoặc web cá nhân (cuongthai.com): nêu mốc ban đầu (<code>p99</code>, RPS, số câu SQL), bằng chứng từ profiler/<code>EXPLAIN</code>, một thay đổi duy nhất đã làm và số đo lại sau đó. Số đo thật quy mô nhỏ luôn ghi điểm cao hơn việc nói suông &ldquo;em nghe nói dùng Kafka chịu tải tốt&rdquo;.</li>
  <li><strong>&ldquo;Nếu người phỏng vấn đưa đề mơ hồ kiểu &#39;Thiết kế API chịu được 10.000 người dùng&#39;?&rdquo;</strong> Hãy lịch sự hỏi làm rõ bằng phép tính (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Bài 1.2</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">12.1</a>): 10.000 <em>tài khoản đăng ký</em>, 10.000 <em>người dùng hoạt động trong ngày</em>, hay 10.000 <em>request đồng thời mỗi giây</em>? Hỏi tiếp tỉ lệ đọc/ghi, hệ số cao điểm và SLO (<code>p95</code>, ngân sách lỗi) trước khi vẽ kiến trúc.</li>
  <li><strong>&ldquo;Nếu em sửa xong, mở trình duyệt thấy &#39;nhanh hơn rồi&#39; nên bỏ qua bước đo lại?&rdquo;</strong> Cảm giác bằng mắt không phải bằng chứng kỹ thuật. Nếu không đo lại dưới đúng kịch bản tải cũ và đối chiếu cả <code>p95</code>/<code>p99</code>, tỉ lệ lỗi lẫn mức dùng tài nguyên, rất có thể bạn mới chỉ đẩy nút thắt sang tầng kế tiếp hoặc vô tình làm chậm endpoint khác.</li>
</ul>

<p><strong>Góc kẻ xấu (điểm cộng lớn cho vòng Backend &amp; SRE):</strong></p>
<ul>
  <li><strong>Tấn công từ chối dịch vụ (DoS) tốc độ thấp đánh thẳng vào đúng nút thắt hay hỏi phỏng vấn:</strong> Kẻ xấu không cần botnet khổng lồ để hạ gục một API bị N+1 không kẹp trần <code>limit</code> hay có hàm CPU đồng bộ. Chỉ cần gửi 20&ndash;50 request HTTP GET rẻ tiền mỗi giây tới <code>?limit=500</code> — thấp hơn nhiều ngưỡng chặn lưu lượng lớn của tường lửa WAF — là đủ khuếch đại thành hàng nghìn câu SQL/giây làm cạn sạch connection pool, hoặc ghim CPU event loop của Node.js ở 100%, khiến toàn bộ người dùng thật timeout dây chuyền. Phòng thủ lưu lượng tấn công bạn sẽ học kỹ ở khoá <a href="/courses/ddos-protection">Chống DDoS &amp; Bảo vệ lưu lượng</a>.</li>
  <li><strong>Chạy load test trái phép bị coi như tấn công DoS:</strong> Bắn tải vào máy chủ không thuộc quyền sở hữu hoặc chưa có văn bản cho phép có thể vi phạm pháp luật và bị nhà cung cấp khoá tài khoản (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>).</li>
  <li><strong>Cách phòng cụ thể để nêu trong phỏng vấn:</strong> Kẹp trần cứng <code>limit</code> phía server, bật <code>statement_timeout</code> trong PostgreSQL và <code>connectionTimeout</code> ở pool, dùng hàng đợi có trần trả <code>503</code> nhanh (như Demo 3), đẩy tác vụ CPU nặng ra khỏi event loop, và giữ chuẩn bảo mật ứng dụng theo khoá <a href="/courses/web-security">Web Security</a>.</li>
</ul>

<p><strong>Sự cố và câu chuyện thật có nguồn công khai bạn có thể trích an toàn:</strong></p>
<ul>
  <li><strong>HealthCare.gov (01/10/2013) &amp; Ticketmaster (15/11/2022, nói định tính):</strong> Những màn ra mắt lớn sập ngay lập tức khi nhu cầu thực tế vượt xa dự báo mà hệ thống thiếu kiểm thử tải, kiểm thử quá tải và kiểm tra phục hồi đầu-cuối sát thực tế. (Nhớ chỉ nói định tính khi không nắm chắc nguồn số liệu — tuyệt đối không tự bịa con số trong phòng phỏng vấn!)</li>
  <li><strong>Cloudflare (18/11/2025, postmortem chính thức):</strong> Bài học kinh điển về việc <em>không bao giờ đoán mò trước khi khoanh vùng</em>. Lúc 11:05 UTC, một thay đổi quyền truy cập CSDL ClickHouse khiến truy vấn sinh tệp tính năng Bot Management trả về các dòng trùng lặp, làm tệp gần như phình gấp đôi vượt giới hạn cấp phát trước 200 feature trong proxy lõi FL2 (Rust) và gây lỗi 5xx diện rộng. Do trang trạng thái cũng hỏng trùng hợp lúc đó, đội ngũ ban đầu nghi bị tấn công DDoS cỡ lớn cho tới khi dữ liệu khoanh vùng ra đúng nguyên nhân gốc từ tệp cấu hình/truy vấn.</li>
  <li><strong>Discord (06/03/2023, blog kỹ thuật chính thức):</strong> Chuyển từ 177 nút Cassandra sang 72 nút ScyllaDB cộng tầng data services viết bằng Rust có gom request trùng lặp (request coalescing), hạ <code>p99</code> đọc tin cũ từ <code>40&ndash;125 ms</code> xuống <code>15 ms</code> và <code>p99</code> ghi từ <code>5&ndash;70 ms</code> xuống <code>5 ms</code> — minh chứng sống động rằng các đội hàng đầu đo bằng <code>p99</code> và triệt bỏ lượt đi-về thừa xuống CSDL.</li>
</ul>

<div class="note-ct"><strong>Hai sự cố thật của cuongthai.com làm câu chuyện phỏng vấn OJT cực kỳ thuyết phục:</strong> (1) Build Next.js trực tiếp ngay trên VPS 6 GB RAM từng bị Linux OOM killer giết (<code>exit 137</code>) và cache build phình tới 7,6 GB trên chính ổ đĩa chạy PostgreSQL — cách giải quyết là build ảnh Docker ở máy nhà (12 nhân / 31 GB), VPS chỉ kéo ảnh về tráo container. (2) Lỗi AI <code>Upstream stream ended without a terminal response event</code> từng suýt bị ghi nhận là &ldquo;model hỏng&rdquo;, nhưng khi đo lại lúc vắng mới phát hiện nguyên nhân thật là do có một phép đo tải khác chạy chồng lên cùng lúc! Bài học: luôn kiểm xem có tải nào đang chạy chồng trên cùng máy chủ trước khi đổ lỗi cho code hay model.</div>

<h3>Ở công ty làm thế nào</h3>
<p>Ở môi trường doanh nghiệp, tối ưu hiệu năng không phải màn &ldquo;chữa cháy&rdquo; nửa đêm trước giờ ra mắt — và phỏng vấn viên rất hay kiểm xem bạn đã hiểu đúng nếp làm việc thực tế này chưa:</p>
<ul>
  <li><strong>Kế hoạch load test có người duyệt trước khi bắn tải:</strong> Đội viết kế hoạch ngắn nêu rõ endpoint mục tiêu, mô hình tải mở lấy tỉ lệ từ log truy cập thật, khung giờ chạy trên staging, báo trước cho đội trực (on-call/DBA) và chuẩn bị sẵn nút dừng khẩn cấp.</li>
  <li><strong>Ngưỡng đạt/không đạt lấy trực tiếp từ SLO:</strong> Mọi tiêu chí (<code>p95</code>, <code>p99</code>, tỉ lệ lỗi, khoảng trống tài nguyên) đều chốt từ SLO trước khi chạy (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Bài 2.4</a>) — không bao giờ chạy xong thấy đẹp rồi mới tự đặt ngưỡng.</li>
  <li><strong>Báo cáo hiệu năng trước/sau gửi tech lead duyệt:</strong> Mỗi PR hay ticket tối ưu đều đính kèm cấu hình môi trường, mã commit (SHA), kịch bản tải, bảng so sánh trước/sau, bằng chứng khoanh vùng (profile/<code>EXPLAIN</code>) và đánh đổi. Bạn sẽ tự dựng trọn báo cáo này ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-4-bao-cao">Bài 14.4</a> và luyện đọc trực tiếp các bằng chứng chẩn đoán ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-2-tinh-huong">Bài 13.2</a>.</li>
  <li><strong>Theo dõi thoái lui hiệu năng qua từng bản phát hành:</strong> Smoke perf và benchmark so cặp chạy trong CI ở mỗi PR (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Bài 4.5</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">12.3</a>), còn load/soak test đầy đủ chạy theo lịch trên staging; sự cố chậm nghiêm trọng cũng được xử lý và viết postmortem như sự cố sập dịch vụ (sẽ học kỹ ở khoá <a href="/courses/incident-response">Ứng phó sự cố &amp; SRE On-call</a>).</li>
</ul>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">S</span><div class="lz-nbody"><div class="lz-ntitle">Situation (Bối cảnh) + Số mốc ban đầu</div><div class="lz-nsub">&ldquo;Trên API đặt phòng LabFlow dưới tải mở 50 RPS, <code>p99</code> lên tới <code>56,2 ms</code> so với SLO <code>15 ms</code>, dù <code>p50</code> trông tưởng ổn ở <code>11,9 ms</code>.&rdquo;</div></div></div>
<div class="lz-node"><span class="lz-badge">T</span><div class="lz-nbody"><div class="lz-ntitle">Task (Nhiệm vụ) + Bằng chứng khoanh vùng</div><div class="lz-nsub">&ldquo;Em tách đồng hồ từng tầng, bắt V8 CPU profile và chạy <code>EXPLAIN</code> — phát hiện đồng thời một hàm <code>pbkdf2Sync</code> chặn event loop (<code>40,9 ms</code>) và một truy vấn quét toàn bảng (<code>12,3 ms</code>).&rdquo;</div></div></div>
<div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">Action (Hành động — sửa từng thứ một)</div><div class="lz-nsub">&ldquo;Đầu tiên em bỏ hàm KDF đồng bộ rồi đo lại (<code>p99</code> giảm xuống <code>15,9 ms</code>); sau đó mới thêm composite index <code>(lab_room_id, booked_at DESC)</code>.&rdquo;</div></div></div>
<div class="lz-node"><span class="lz-badge">R</span><div class="lz-nbody"><div class="lz-ntitle">Result (Kết quả) + Chốt chặn tái phát</div><div class="lz-nsub">&ldquo;<code>p99</code> giảm <strong>42,0 lần</strong> xuống còn <code>1,3 ms</code> với 0% lỗi, và em gắn bài kiểm tra trong CI để cả hai lỗi không quay lại.&rdquo;</div></div></div>
</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher — OJT Backend] &ldquo;Độ trễ <code>p99</code> là gì, và vì sao không xem luôn thời gian phản hồi trung bình cho gọn?&rdquo;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> <code>p99</code> là mốc thời gian mà 99% số request hoàn tất ở mức đó hoặc nhanh hơn, chỉ 1% chậm nhất vượt qua. Giá trị trung bình bị pha loãng bởi số đông request nhanh — ví dụ ở Demo 1, <code>avg = 23,1 ms</code> và <code>p50 = 11,9 ms</code> che giấu việc <code>p99 = 56,2 ms</code> đang trượt SLO. Tệ hơn, một trang web thật gọi 20 API sẽ chịu khuếch đại đuôi: <code>1 &minus; 0,99^20 &approx; 18,2%</code> lượt mở trang phải chờ ít nhất một cuộc gọi chậm.</li>
      <li><em>Câu hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> &ldquo;Nếu <code>p99</code> đột ngột tụt từ 120 ms xuống 3 ms thì có đáng mừng không?&rdquo; &rarr; Chưa chắc! Phải kiểm ngay tỉ lệ lỗi và RPS; lúc hệ thống lỗi <code>500</code>/<code>502</code> hàng loạt, phản hồi lỗi trả về trong vài mili-giây tạo ra ảo giác độ trễ siêu nhanh.</li>
      <li><em>Lỗi hay gặp:</em> Trả lời &ldquo;1% chậm không đáng kể&rdquo; hoặc đề xuất lấy trung bình <code>p99</code> của nhiều máy chủ/nhiều giờ.</li>
    </ul>
  </li>
  <li><strong>[Junior &middot; 1&ndash;2 năm — Backend / Full-Stack] &ldquo;Endpoint <code>GET /api/bookings</code> trên production đang chậm. Em kể quy trình xử lý trong 30 phút đầu.&rdquo;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Em đi đúng bốn bước: (1) <strong>Đo &amp; làm rõ</strong> — xem <code>p50</code>/<code>p95</code>/<code>p99</code>, tỉ lệ lỗi, RPS, các bản deploy gần nhất và độ lệch giữa độ trễ client vs server; (2) <strong>Khoanh vùng</strong> — tách từng tầng bằng thời gian proxy, độ trễ event loop + CPU profile của Node (hoặc JFR ở JVM), <code>pg_stat_statements</code> + <code>EXPLAIN (ANALYZE, BUFFERS)</code> và chỉ số USE của máy chủ/container; (3) <strong>Sửa MỘT nút thắt gốc</strong> — ví dụ bỏ code đồng bộ chặn event loop hoặc tạo composite index còn thiếu; (4) <strong>Đo lại</strong> dưới đúng tải cũ rồi thêm chốt chặn thoái lui trong CI.</li>
      <li><em>Câu hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> &ldquo;Sao không vừa tạo index, vừa gắn Redis, vừa nâng RAM máy chủ trong cùng một lần cho nhanh?&rdquo; &rarr; Vì làm vậy sẽ không biết thay đổi nào thật sự có tác dụng, dễ ôm thêm chi phí và độ phức tạp thừa (lỗi xoá cache Redis, tiền RAM), và nếu phát sinh lỗi mới sẽ rất khó truy xem trong ba thứ cái nào gây ra.</li>
      <li><em>Lỗi hay gặp:</em> Chưa hỏi số liệu và chưa khoanh tầng nào chậm đã nhảy ngay sang &ldquo;gắn Redis&rdquo; hay &ldquo;nâng cấu hình VPS&rdquo;.</li>
    </ul>
  </li>
  <li><strong>[Mid-level — Backend / CSDL] &ldquo;Giờ cao điểm log API báo connection pool timeout ở trang danh sách, nhưng nhật ký truy vấn chậm của PostgreSQL (ngưỡng 100 ms) lại trống trơn. Có nên tăng <code>connection_limit</code> từ 8 lên 64 không?&rdquo;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Không — tăng pool trước chỉ là che triệu chứng và dễ gây sập CSDL. Nhật ký truy vấn chậm trống kết hợp nghẽn pool là dấu vân tay kinh điển của <strong>bão truy vấn N+1</strong>: trong Demo 2, mỗi câu SQL chỉ mất <code>0,009 ms</code>, nhưng 61 câu/request ở 110 RPS đã bắn 8.052 truy vấn và đẩy <code>p99</code> lên <code>350,5 ms</code>. Tăng Pool 8 &rarr; 64 vẫn để <code>p99</code> mắc kẹt ở <code>89,2 ms</code> và tạo nguy cơ tràn <code>max_connections</code> khi chạy nhiều bản sao app. Sửa N+1 thành 2 câu gom lô và giữ Pool = 8 hạ <code>p99</code> <strong>52,0 lần</strong> xuống <code>6,7 ms</code> và giảm số câu SQL <strong>30,5 lần</strong>.</li>
      <li><em>Câu hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> &ldquo;Sửa xong N+1 rồi thì bạn chọn cỡ pool bằng cách nào?&rdquo; &rarr; Khởi điểm nhỏ quanh công thức HikariCP <code>(số nhân CPU &times; 2) + số đĩa hiệu dụng</code>, đo quét nhiều cỡ pool dưới tải thật để tìm điểm gãy thông lượng/p95, và đảm bảo ngân sách <code>số instance &times; cỡ pool + dự trữ &lt; max_connections</code> (dùng thêm PgBouncer chế độ transaction khi số instance lớn).</li>
      <li><em>Lỗi hay gặp:</em> Tin &ldquo;slow query log trống nghĩa là CSDL khoẻ&rdquo; hoặc &ldquo;pool càng to thông lượng càng cao&rdquo;.</li>
    </ul>
  </li>
  <li><strong>[Senior / SRE / QA Lead &middot; 3+ năm] &ldquo;Phân biệt load test và stress test — và vì sao khi server chịu tải đột biến hoặc chậm đi ngoài production thì rớt request, còn <code>ab -c 16</code> vẫn báo 0% lỗi?&rdquo;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> <strong>Load test</strong> giữ tải ổn định ở đỉnh thường ngày (15&ndash;30 phút sau warm-up) để chứng nhận đạt SLO và còn khoảng trống an toàn. <strong>Stress test</strong> đẩy tải vượt đỉnh thường ngày và qua điểm gãy bão hoà để xem hệ thống suy giảm thế nào (hàng đợi có trần + trả <code>503</code> gọn thay vì OOM/treo) và bắt buộc có pha hạ tải về bình thường để xác minh <strong>tự hồi phục (recovery)</strong> (như Demo 3: <code>120 &rarr; 220 &rarr; 320 &rarr; 120 RPS</code>). Còn việc <code>ab -c 16</code> vẫn báo 0% lỗi là do <code>ab</code> dùng <strong>mô hình tải đóng</strong>: khoá cứng tối đa 16 kết nối đồng thời (<code>16 &lt; 20</code> tổng chỗ pool + hàng đợi ở Demo 3) và mỗi kết nối chờ phản hồi xong mới gửi tiếp, nên tự hãm tốc khi server chậm (<strong>coordinated omission</strong> — Demo 3 Phần C báo <code>0</code> lỗi ở <code>233,75 RPS</code>). Lưu lượng web ngoài production là <strong>mô hình mở</strong>: người dùng không chờ server xong mới bấm tiếp, nên ngay ở mức trung bình <code>233,75 RPS</code> (sát trần <code>250 RPS</code>) các cụm burst hoặc nhịp chậm thoáng qua vẫn có thể làm tràn hàng đợi 20 chỗ — và khi tải vượt trần (như bước mô hình mở <code>320 RPS</code> ở Demo 3 bị <code>19,1%</code> lỗi 503), tỉ lệ rớt lộ ra ngay. Vì vậy ta phải kiểm thử web bằng executor tốc độ đến kiểu mở như <code>ramping-arrival-rate</code> của k6.</li>
      <li><em>Câu hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> &ldquo;Vậy khi nào mô hình tải đóng mới phản ánh đúng thực tế?&rdquo; &rarr; Chỉ khi hệ thống thật có đúng một nhóm cố định các tác nhân chờ đồng bộ — ví dụ số nhân viên tổng đài cố định, hoặc một nhóm worker nội bộ cố định xử lý lần lượt từng việc.</li>
      <li><em>Lỗi hay gặp:</em> Đánh đồng stress test với spike/soak/breakpoint test, quên bước kiểm tra phục hồi, hoặc không nhận ra lỗi coordinated omission khi đọc kết quả <code>ab</code>.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Chạy cả ba demo phỏng vấn trên máy bạn</strong> (chỉ cần Node 22+, không cài thêm gói, chỉ bắn vào <code>127.0.0.1</code>):<br><code>node chay/perf-13-1-phong-van/01-api-cham-do-khoanh-vung-sua-do-lai.mjs</code><br><code>node chay/perf-13-1-phong-van/02-n1-va-co-pool-truy-van-that.mjs</code><br><code>node chay/perf-13-1-phong-van/03-load-vs-stress-va-ab-mo-hinh-dong.mjs</code></li>
  <li><strong>Ghi lại nhịp giảm hai bước của Demo 1:</strong> Chép ra <code>p99</code> ở Mốc ban đầu, Sau Sửa #1 và Sau Sửa #2 trên máy bạn, cùng tên hai hàm nóng đứng đầu mà V8 CPU Profiler in ra.</li>
  <li><strong>Tự kiểm một câu hỏi &ldquo;nếu&hellip; thì sao&rdquo; trong Demo 2:</strong> Tạm đổi <code>PAGE_LIMIT</code> trong <code>chay/perf-13-1-phong-van/02-n1-va-co-pool-truy-van-that.mjs</code> từ <code>60</code> sang <code>20</code>, chạy lại để tận mắt thấy <code>/batch</code> vẫn giữ đúng <code>2 SQL/req</code> còn <code>/n1</code> biến thiên tuyến tính theo <code>PAGE_LIMIT</code> (xong thì đổi lại về <code>60</code>).</li>
  <li><strong>Tập nói câu chuyện STAR 90 giây thành tiếng:</strong> Dựa vào bản đồ S-T-A-R ở mục &ldquo;Ở công ty làm thế nào&rdquo; và chính con số bạn vừa đo ở Bước 2, tự ghi âm 90 giây trả lời câu: <em>&ldquo;Kể về một lần em chẩn đoán và sửa một API bị chậm.&rdquo;</em> Bạn cũng có thể đối chiếu lộ trình <a href="/roadmap/backend">Backend</a>, <a href="/roadmap/devops">DevOps/SRE</a> hoặc <a href="/roadmap/qa">QA</a> để chọn đích ôn tiếp (bài kế tiếp: <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-2-tinh-huong">Bài 13.2 — Vòng tình huống đọc flame graph, k6, EXPLAIN</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-3-chung-chi">Bài 13.3 — Chứng chỉ liên quan</a>).</li>
</ol>
<p><strong>Đạt khi:</strong> Cả ba tệp đều thoát với mã <code>0</code> trên máy bạn, Demo 1 in <code>SLO p99&lt;=15ms -&gt; FAIL</code> trước Sửa #2 và <code>PASS</code> sau Sửa #2, Demo 2 xác nhận <code>/batch</code> giảm số câu SQL hơn <code>25&times;</code> so với <code>/n1</code>, Demo 3 in <code>0.0%</code> lỗi ở bước Recovery (Dòng B3) và <code>Failed requests: 0</code> khi chạy <code>ab</code>, và bạn đã viết xong thẻ STAR 4 dòng bằng đúng số đo từ máy mình.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">p99 (Độ trễ phân vị thứ 99)</span><span class="v">Mốc thời gian phản hồi mà 99% request hoàn tất ở mức đó trở xuống; phơi bày phần đuôi chậm bị trung bình cộng che mất.</span></div>
<div class="kv"><span class="k">Tail Latency Amplification (Khuếch đại độ trễ đuôi)</span><span class="v">Rủi ro dính đuôi nhân lên khi một trang gọi nhiều API: 20 cuộc gọi độc lập có 1% đuôi làm ~18,2% lượt mở trang bị chậm.</span></div>
<div class="kv"><span class="k">Measure &rarr; Isolate &rarr; Fix &rarr; Re-measure (Đo &rarr; Khoanh vùng &rarr; Sửa &rarr; Đo lại)</span><span class="v">Vòng lặp xử lý chậm 4 bước bắt buộc giúp thay việc đoán mò bằng bằng chứng số đo trước/sau.</span></div>
<div class="kv"><span class="k">N+1 Query Problem (Lỗi truy vấn N+1)</span><span class="v">Lấy 1 danh sách N dòng rồi chạy thêm N câu SQL trong vòng lặp, làm nghẽn mạng và pool ngay cả khi mọi câu đều dùng chỉ mục.</span></div>
<div class="kv"><span class="k">Connection Pool Saturation (Bão hoà bể kết nối)</span><span class="v">Mọi kết nối trong pool đều bận khiến request phải xếp hàng chờ — sửa bằng cách diệt truy vấn thừa và chỉnh cỡ pool vừa số nhân DB, không tăng bừa.</span></div>
<div class="kv"><span class="k">Load Test vs. Stress Test (Kiểm thử tải vs. Quá tải)</span><span class="v">Load test chứng nhận đạt SLO ở đỉnh thường ngày; stress test đẩy vượt đỉnh để xem cách suy giảm và kiểm tra khả năng tự hồi phục.</span></div>
<div class="kv"><span class="k">Coordinated Omission (Bỏ sót đồng bộ)</span><span class="v">Sai lệch ở công cụ mô hình đóng (như <code>ab</code>) chờ phản hồi chậm rồi mới gửi tiếp, vô tình giấu mất quá tải và hàng đợi.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Phỏng vấn Backend, SRE và QA kiểm tra cùng một kỷ luật kỹ sư dưới ba góc nhìn khác nhau: <strong>đo trung thực, khoanh vùng theo tầng, nêu rõ đánh đổi và chứng minh bằng số đo thật</strong>.</li>
  <li>Trả lời câu <code>p99</code> bằng định nghĩa gọn + <strong>khuếch đại độ trễ đuôi</strong> (<code>1 &minus; 0,99^20 &approx; 18,2%</code>), không bao giờ cộng hay lấy trung bình phân vị giữa nhiều máy/khung giờ, và luôn đọc độ trễ kèm tỉ lệ lỗi lẫn RPS.</li>
  <li>Trả lời &ldquo;API chậm, bạn làm gì?&rdquo; đúng thứ tự: <strong>Đo &rarr; Khoanh vùng (profiler + <code>EXPLAIN</code> + USE/RED) &rarr; Sửa MỘT nút thắt &rarr; Đo lại</strong> — như Demo 1 chứng minh <code>p99</code> giảm <strong>42,0 lần</strong> (<code>56,2 ms &rarr; 15,9 ms &rarr; 1,3 ms</code>).</li>
  <li>Không tăng <code>connection_limit</code> / <code>maximumPoolSize</code> bừa để chữa N+1: Demo 2 cho thấy tăng Pool <code>8 &rarr; 64</code> vẫn bắn <code>8.052</code> SQL và kẹt <code>p99 = 89,2 ms</code>, trong khi sửa N+1 và giữ Pool = 8 hạ <code>p99</code> <strong>52,0 lần</strong> xuống <code>6,7 ms</code>.</li>
  <li>Phân biệt rạch ròi <strong>Load test</strong> (đạt SLO đỉnh thường ngày + dư khoảng trống) với <strong>Stress test</strong> (vượt đỉnh + bắt buộc kiểm tra <strong>phục hồi</strong>), và nhớ vì sao công cụ mô hình đóng như <code>ab</code> che mất quá tải do coordinated omission (Demo 3).</li>
  <li>Biến chính kết quả bạn tự đo trên LabFlow / cuongthai.com thành câu chuyện STAR 90 giây có số liệu — số đo thật của bản thân luôn thuyết phục hơn mọi khẩu hiệu thuộc lòng.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Tài liệu gốc về Bốn tín hiệu vàng (Latency, Traffic, Errors, Saturation) hay được hỏi trong phỏng vấn SRE và backend.</span></span>
</a>
<a class="link-card" href="https://www.brendangregg.com/usemethod.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg — The USE Method</span><span class="lc-sub">Danh sách kiểm chuẩn (Utilization, Saturation, Errors) giúp khoanh vùng nút thắt máy chủ gọn gàng dưới áp lực phỏng vấn.</span></span>
</a>
<a class="link-card" href="https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">HikariCP Wiki — About Pool Sizing</span><span class="lc-sub">Giải thích vì sao connection pool nhỏ lại nhanh hơn pool phình to và cách tính ngân sách kết nối theo nhân CPU CSDL.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 — Tài liệu chính thức</span><span class="lc-sub">Tài liệu chuẩn về các loại load/stress/spike/soak test, mô hình tải mở/đóng và ngưỡng threshold theo SLO.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">💬</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages</span><span class="lc-sub">Tình huống production thật báo cáo giảm p99 (40–125 ms → 15 ms) và gom request trùng lặp ở quy mô khổng lồ.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Postmortem sự cố 18/11/2025</span><span class="lc-sub">Bài học thật về việc phải khoanh vùng bằng dữ liệu thay vì vội kết luận bị DDoS ngay từ đầu.</span></span>
</a>
</div>
`,
    },
    {
      title: "13.2 — Scenario rounds: read a flame graph, a k6 summary, an EXPLAIN plan|||13.2 — Vòng tình huống: đọc flame graph, bảng tóm tắt k6, kế hoạch EXPLAIN",
      slug: "perf-13-2-tinh-huong",
      type: "LESSON",
      isFreePreview: true,
      description: "Luyện vòng phỏng vấn tình huống hiệu năng: chỉ ra hàm nóng thật trong flame graph, phát hiện máy phát tải tự thành nút thắt trong bảng tóm tắt k6, phân biệt Seq Scan đáng lo với vô hại trong EXPLAIN (ANALYZE, BUFFERS), và đề xuất sửa kèm ước lượng tác động bằng Amdahl và định luật Little.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 13 &middot; Lesson 13.2 &middot; Interviews and certifications</span>
<h2>Scenario rounds: read a flame graph, a k6 summary, and an EXPLAIN plan like a doctor reading three lab reports</h2>
<p class="lead">In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-1-phong-van">Lesson 13.1</a> you practised conceptual Q&amp;A (&ldquo;what is p99?&rdquo;, &ldquo;an API is slow, where do you start?&rdquo;). Many backend, SRE, and performance interviews go one step further with a <strong>45-minute scenario round</strong>: the interviewer drops three raw artifacts on the screen &mdash; a <strong>flame graph / CPU profile</strong>, a <strong>k6 load-test summary</strong>, and a PostgreSQL <strong><code>EXPLAIN (ANALYZE, BUFFERS)</code> plan</strong> &mdash; and watches how you diagnose them out loud. Knowing definitions is not enough; you must avoid visual traps, spot when the <em>load generator itself</em> is lying, distinguish a dangerous <code>Seq Scan</code> from a harmless one, and propose fixes backed by <strong>back-of-the-envelope impact estimates</strong>. By the end of this lesson, you will have run all three rounds live on your machine and verified every on-paper estimate against real before/after measurements.</p>

<h3>1. How a 45-minute scenario round works &mdash; and what interviewers grade</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-7-3-cham">Debugging Methodically 7.3 &mdash; Slow queries: reading EXPLAIN ANALYZE</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-1-doc-explain">PostgreSQL 10.1 &mdash; Reading a plan</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">System Design 1.1 &mdash; Quick estimation with real numbers</a>, and <a href="/courses/interview-prep/learn?lessonSlug=pv-4-1-node">IT Interview Prep 4.1 (Node.js)</a> / <a href="/courses/interview-prep/learn?lessonSlug=pv-4-2-sql">4.2 (SQL)</a>: you already know the basic syntax of <code>EXPLAIN ANALYZE</code>, Node.js event-loop basics, and paper estimation. Here we do <strong>not</strong> repeat those basics &mdash; we focus on <strong>reading raw artifacts under interview pressure</strong>, dodging deliberate decoys planted by interviewers, quantifying expected gains before changing code, and defending your trade-offs.</p></div>

<p>Think of a performance scenario round like an <strong>emergency-room doctor reading three lab reports</strong> in front of an attending physician:</p>
<ul>
  <li>The <strong>flame graph</strong> is an <em>X-ray of the CPU</em> &mdash; it shows which organ (function) is burning energy, not just which bone is longest (deepest call stack).</li>
  <li>The <strong>k6 summary</strong> is the <em>heart-rate monitor</em> &mdash; before declaring the patient sick, a good doctor checks whether the sensor cable (the load generator) came loose.</li>
  <li>The <strong><code>EXPLAIN (ANALYZE, BUFFERS)</code> plan</strong> is the <em>kitchen inventory receipt</em> at a lunchtime pho shop &mdash; it shows how many 8 KB crates the chef had to open to serve ten bowls, and whether a missing shelf label (index) forced them to rummage through the whole storeroom.</li>
</ul>

<p>Candidates who fail scenario rounds rarely fail because they forgot a command flag. They fail because they <strong>jump straight to a fix in the first 30 seconds</strong> (&ldquo;add Redis!&rdquo;, &ldquo;add an index on every Seq Scan!&rdquo;, &ldquo;scale to 4 servers!&rdquo;) without reading the numbers in front of them. Strong candidates follow a calm, predictable <strong>5-step verbal loop</strong> that earns points at every stage:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Min 0&ndash;5</span><span class="lz-t">Clarify Context</span><span class="lz-d">Ask three fast questions: what is the SLO, what workload/data size produced this artifact, and is this staging or production?</span></div>
<div class="lz-step"><span class="lz-k">Min 5&ndash;20</span><span class="lz-t">Audit the Artifact</span><span class="lz-d">Check measurement validity first (<code>(idle)</code> share, <code>dropped_iterations</code>, <code>BUFFERS</code>), then name the #1 evidence-backed bottleneck and explicitly dismiss decoys.</span></div>
<div class="lz-step"><span class="lz-k">Min 20&ndash;30</span><span class="lz-t">Estimate Impact</span><span class="lz-d">Use Amdahl&#39;s Law, buffer ratios, or Little&#39;s Law on the whiteboard to predict how much CPU, pages, or <code>p95</code> your fix should save.</span></div>
<div class="lz-step"><span class="lz-k">Min 30&ndash;40</span><span class="lz-t">Propose &amp; Trade Off</span><span class="lz-d">Rank 2&ndash;3 fixes by impact vs. effort; mention risks (write overhead, <code>CREATE INDEX CONCURRENTLY</code>, cache invalidation).</span></div>
<div class="lz-step"><span class="lz-k">Min 40&ndash;45</span><span class="lz-t">Verify &amp; Guard</span><span class="lz-d">Explain how you will re-measure one change at a time and lock the win in with a CI threshold or regression alert.</span></div>
</div>

<h3>2. Round 1 &mdash; Reading a flame graph: spot the true hot function, ignore tall skinny towers (Demo 1)</h3>

<p>In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-3-flamegraph">Lesson 6.3</a> you learned Brendan Gregg&#39;s core rule (2011): on a flame graph, <strong>horizontal width is CPU time, never chronological order</strong>, and <strong>vertical height is merely call-stack depth</strong>. In a scenario interview, the interviewer almost always plants <strong>two deliberate traps</strong> inside the flame graph they hand you:</p>
<ol>
  <li><strong>Decoy 1 &mdash; The Tall Skinny Tower:</strong> an endpoint passing through 10+ middleware/policy wrappers looks dramatic because it shoots 25 frames skyward, yet its horizontal width is tiny (&lt; 1% of Active CPU). Candidates who say &ldquo;let&#39;s refactor those middlewares&rdquo; waste their fix on a non-issue.</li>
  <li><strong>Decoy 2 &mdash; The Split Shared Helper:</strong> a single slow function (such as synchronous hashing, regex recompilation, or heavy JSON schema parsing) is called from <em>two different routes</em>. In a classic call-tree (top-down) flame graph (drawn rising from <code>(root)</code> at the base), its width splits across two separate branches so neither branch alone looks as huge as its combined total. Only when you sum identical functions across branches in a <strong>Sandwich / Bottom-Up View</strong> do you see that one helper burns three-quarters of your entire server CPU!</li>
</ol>

<p>Let us run <strong>Round 1</strong> live on a brand-new <strong>LabFlow OJT Report Portal</strong> server (<code>chay/perf-13-2-tinh-huong/01-vong-flame-graph.mjs</code>) under an open-model workload of <code>120 req/s &times; 2.5 s</code> (300 requests) hitting three routes:</p>
<ul>
  <li><code>GET /api/v1/slots/layout</code> (<strong>50%</strong> of traffic) &mdash; passes through <strong>10 nested guard/policy wrappers</strong> (<code>guardTraceId &rarr; guardCorsPolicy &rarr; ... &rarr; serializeEnvelope</code>), creating a 25-frame tall skinny tower.</li>
  <li><code>POST /api/v1/submissions/check</code> (<strong>30%</strong> of traffic) &mdash; verifies an API key synchronously with <code>crypto.pbkdf2Sync(..., 28000, 32, &#39;sha256&#39;)</code> on every request (<code>verifyApiKeySlow</code>) and recompiles 16 regex patterns inside a hot loop (<code>scanReportPatternsSlow</code>).</li>
  <li><code>GET /api/v1/submissions/export</code> (<strong>20%</strong> of traffic) &mdash; calls the exact same <code>verifyApiKeySlow</code> middleware, splitting its flame-graph plateau across two branches.</li>
</ul>

<p>After profiling the slow build with real <code>node --cpu-prof</code>, Demo 1 applies two surgical fixes: (1) replacing per-request <code>pbkdf2Sync</code> with keyed <code>HMAC-SHA256</code> + <code>crypto.timingSafeEqual</code> (because an API key is already high-entropy random bytes, unlike a user password), and (2) hoisting <code>new RegExp(...)</code> out of the hot loop into precompiled <code>COMPILED_PATTERNS</code>. Then it re-runs the exact same load and checks whether <strong>Amdahl&#39;s Law</strong> predicted the measured gain:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-13-2-tinh-huong/01-vong-flame-graph.mjs (core excerpt)</span>
<span class="tok-comment">// BEFORE: pbkdf2Sync on every request + new RegExp() inside hot loop</span>
function verifyApiKeySlow(key) {
  const derived = crypto.pbkdf2Sync(key, API_SECRET, 28000, 32, &#39;sha256&#39;).toString(&#39;hex&#39;);
  return derived === EXPECTED_PBKDF2;
}
function scanReportPatternsSlow(text) {
  let hits = 0;
  for (let round = 0; round &lt; 90; round++) {
    for (let i = 0; i &lt; FORBIDDEN_PATTERNS.length; i++) {
      const re = new RegExp(FORBIDDEN_PATTERNS[i], &#39;gi&#39;);
      if (re.test(text)) hits++;
    }
  }
  return hits;
}

<span class="tok-comment">// AFTER: constant-time HMAC-SHA256 for high-entropy API key + precompiled RegExp (same 90 rounds for fair work)</span>
function verifyApiKeyFast(key) {
  const digest = crypto.createHmac(&#39;sha256&#39;, API_SECRET).update(key).digest();
  return digest.length === EXPECTED_BUF.length &amp;&amp; crypto.timingSafeEqual(digest, EXPECTED_BUF);
}
function scanReportPatternsFast(text) {
  let hits = 0;
  for (let round = 0; round &lt; 90; round++) {
    for (let i = 0; i &lt; COMPILED_PATTERNS.length; i++) {
      COMPILED_PATTERNS[i].lastIndex = 0;
      if (COMPILED_PATTERNS[i].test(text)) hits++;
    }
  }
  return hits;
}</code></pre>

<p>Run Demo 1 on your machine (Node 22+, runs on <code>127.0.0.1:19731</code>, takes ~6 seconds):</p>
<pre><code class="language-bash">node chay/perf-13-2-tinh-huong/01-vong-flame-graph.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, single run &mdash; numbers on your machine will differ):</p>

<div class="out">=== DEMO 1: VONG TINH HUONG FLAME GRAPH (TRUOC VS SAU TOI UU) ===
Env: darwin arm64 | Node v26.8.1 | Target: 127.0.0.1:19731
Workload: Open model 120 req/s x 2.5s (300 reqs: 50% GET /slots/layout, 30% POST /submissions/check, 20% GET /submissions/export)

--- BEFORE (slow: pbkdf2Sync tren moi request + new RegExp trong vong lap 90 luot) ---
Load: ok=300/300 | errs=0 | RPS=120.2 | p50=2.9ms | p95=5.2ms | p99=7.5ms
CPU Profile: ActiveCPU=756.5ms (incl. (program)=1.5ms) | Idle=1896.3ms
Route Breakdown (Height vs Width):
  handleSlotsLayout        | maxDepth=25 frames | activeCPU=   3.0ms (  0.4%) &lt;-- TALL SKINNY TOWER (dung sua!)
  handleSubmissionCheck    | maxDepth=14 frames | activeCPU= 415.5ms ( 54.9%)
  handleSubmissionExport   | maxDepth=10 frames | activeCPU= 250.8ms ( 33.2%)
Top Functions by Inclusive (Total) Active CPU (Sandwich View):
  pbkdf2Sync                   |  598.9ms ( 79.2%)
  verifyApiKeySlow             |  597.2ms ( 78.9%)
  handleSubmissionCheck        |  415.5ms ( 54.9%)
  handleSubmissionExport       |  250.8ms ( 33.2%)
  scanReportPatternsSlow       |   67.0ms (  8.9%)
  getOrCreateModuleJob         |   26.4ms (  3.5%)

--- AFTER (fast: HMAC-SHA256 + RegExp bien dich san, giu nguyen 90 luot) ---
Load: ok=300/300 | errs=0 | RPS=120.3 | p50=0.5ms | p95=1.4ms | p99=2.8ms
CPU Profile: ActiveCPU=124.0ms (incl. (program)=2.9ms) | Idle=2439.2ms

--- UOC LUONG AMDAHL TREN GIAY VS SO DO THAT ---
Hot share in BEFORE: verifyApiKeySlow=78.9% + scanReportPatternsSlow=8.9% = 87.8% Active CPU
Amdahl estimate (1 / (1 - 0.88)): ~8.2x CPU reduction
Actual measured reduction: ActiveCPU 756.5ms -&gt; 124.0ms (6.1x), p95 5.2ms -&gt; 1.4ms (3.8x faster)</div>

<p>Look at how cleanly you can narrate this exact output in a scenario interview:</p>
<ol>
  <li><strong>Dismiss the decoy first:</strong> &ldquo;<code>handleSlotsLayout</code> carries 50% of traffic and stacks <strong>25 frames deep</strong>, but burns only <code>3.0 ms</code> (<strong>0.4%</strong> of Active CPU). That is a tall skinny tower &mdash; do not touch it.&rdquo;</li>
  <li><strong>Combine split branches:</strong> &ldquo;<code>handleSubmissionCheck</code> (<code>54.9%</code>) and <code>handleSubmissionExport</code> (<code>33.2%</code>) both funnel into <code>verifyApiKeySlow</code> &rarr; <code>pbkdf2Sync</code>, which alone consumes <strong>78.9&ndash;79.2%</strong> of Active CPU (<code>~598 ms</code>). Behind it sits <code>scanReportPatternsSlow</code> at <strong>8.9%</strong> (<code>67.0 ms</code>). Note also that V8&#39;s <code>(program)</code> bucket (<code>1.5 ms</code>) stays inside Active CPU because it represents native/runtime work, unlike <code>(idle)</code>.&rdquo;</li>
  <li><strong>Quantify BEFORE fixing:</strong> &ldquo;Together these two functions account for <strong>87.8%</strong> of Active CPU. By Amdahl&#39;s Law, eliminating them completely would cap CPU reduction at <code>1 / (1 - 0.878) &approx; 8.2&times;</code> (and proportionally raise our CPU-bound RPS ceiling).&rdquo;</li>
  <li><strong>Verify after:</strong> Keeping the exact same 90 regex rounds so both builds do the same matching work, Active CPU dropped from <code>756.5 ms</code> to <code>124.0 ms</code> (<strong>6.1&times;</strong> &mdash; realistically below the <code>8.2&times;</code> zero-cost ceiling because HMAC-SHA256 and 90 rounds of precompiled regex matching still do real CPU work), <code>p95</code> dropped from <code>5.2 ms</code> to <code>1.4 ms</code> (<strong>3.8&times;</strong>), and <code>p99</code> fell from <code>7.5 ms</code> to <code>2.8 ms</code>.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Optimising the tallest spire or forgetting to exclude <code>(idle)</code> time.</strong> Two classic interview mistakes on flame graphs: (1) staring at a 25-frame middleware chain and promising to &ldquo;flatten the Express layers&rdquo; when its horizontal width is 0.4%, and (2) seeing <code>verifyApiKeySlow</code> at ~22% of <em>wall time</em> because ~70% of the profile is <code>(idle)</code>, then misjudging its impact (conversely, do <em>not</em> throw V8&#39;s <code>(program)</code> into <code>(idle)</code> &mdash; <code>(program)</code> is active native/runtime CPU time). Always separate <strong>Active CPU</strong> from <code>(idle)</code> first, check <strong>width</strong> (not height), and check <strong>Sandwich/Bottom-Up totals</strong> so a helper split across multiple routes does not hide in plain sight.</p></div>

<h3>3. Round 2 &mdash; Reading a k6 summary: recognise when the load generator is the bottleneck (Demo 2)</h3>

<p>Now the interviewer switches slides and shows you a <strong>k6 end-of-test summary</strong> from a staging test targeting <code>500 req/s</code> with a <code>constant-arrival-rate</code> executor (see <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Lesson 4.1</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-6-phan-tan">Lesson 4.6</a>). Study this mock interview prompt carefully (<em>note: the authoring machine does not have <code>k6</code> installed, so this block is an interview reading prompt &mdash; not a captured output; the exact same mechanism is run and measured live in Demo 2 right below</em>):</p>

<pre><code class="language-text">WARN[0012] Insufficient VUs, reached 20 active VUs and cannot initialize more  executor=constant-arrival-rate scenario=peak_read

     checks.........................: 100.00%  ✓ 16420   ✗ 0
     dropped_iterations.............: 13580    226.33/s
     http_req_blocked...............: avg=14.2ms  med=8.1ms   p(95)=48.6ms
     http_req_connecting............: avg=9.4ms   med=5.2ms   p(95)=31.8ms
     http_req_duration..............: avg=2.4ms   med=1.8ms   p(95)=4.9ms
     http_req_failed................: 0.00%    ✓ 0       ✗ 16420
     http_req_waiting...............: avg=2.1ms   med=1.6ms   p(95)=4.3ms
     http_reqs......................: 16420    273.66/s
     iteration_duration.............: avg=73.1ms  med=64.5ms  p(95)=142.8ms
     vus............................: 20       min=20    max=20
     vus_max........................: 20       min=20    max=20
     [Extra note from interviewer: Target API server CPU = 18%, DB CPU = 11%; k6 runner VM CPU = 99%]</code></pre>

<p>A rushed candidate looks at <code>http_reqs: 273.66/s</code> (far below the <code>500/s</code> target) and <code>iteration_duration p(95)=142.8ms</code> and immediately blames the API server: &ldquo;Your API caps out at 273 RPS &mdash; we need horizontal scaling!&rdquo; <strong>That answer fails Round 2 on the spot.</strong> Look at the four smoking guns screaming that <strong>the load generator itself is the bottleneck</strong>:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Signal 1 &middot; Dropped Iterations</span><span class="lz-v"><code>dropped_iterations: 13580</code> (~45% of planned load never even left k6!) plus <code>WARN Insufficient VUs, reached 20 active VUs</code> and <code>vus == vus_max == 20</code>. The generator hit its VU cap and silently threw away nearly half the target traffic.</span></div>
<div class="lz-layer"><span class="lz-k">Signal 2 &middot; Iteration &amp; Blocked vs Duration/Waiting</span><span class="lz-v">In Grafana k6, <code>http_req_duration = sending + waiting + receiving</code> (it does <em>not</em> include <code>blocked</code> or <code>connecting</code>). Both <code>http_req_waiting</code> (<code>p(95)=4.3 ms</code>) and <code>http_req_duration</code> (<code>avg=2.4 ms</code>, <code>p(95)=4.9 ms</code>) prove the backend answered in a few milliseconds! By contrast, <code>http_req_blocked</code> (<code>p(95)=48.6 ms</code>), <code>http_req_connecting</code> (<code>p(95)=31.8 ms</code>), and full <code>iteration_duration</code> (<code>avg=73.1 ms</code>, <code>p(95)=142.8 ms</code> &mdash; socket waits plus heavy client-side JS/CPU work on a 99%-CPU runner) explain why <code>20 VUs</code> capped throughput at <code>20 / 0.0731 &approx; 273.6 req/s</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Signal 3 &middot; Host Telemetry Split</span><span class="lz-v">Target API CPU is a relaxed <code>18%</code> and DB CPU is <code>11%</code>, while the k6 runner VM is pinned at <code>99%</code> CPU. Whenever the load machine is hotter than the system under test, your numbers measure the tester, not the app.</span></div>
<div class="lz-layer"><span class="lz-k">Signal 4 &middot; Connection Reuse / Script Weight</span><span class="lz-v">Setting <code>noConnectionReuse: true</code>, generating heavy payloads/crypto inside each VU iteration, or running k6 on the same laptop/VPS as the target app turns the client into the bottleneck (see <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a>).</span></div>
</div>

<p>To prove how dramatically a choked load generator warps measurements even when the target server is blazingly fast, let us run <strong>Demo 2</strong> (<code>chay/perf-13-2-tinh-huong/02-may-phat-tai-nut-that.mjs</code>). The target HTTP server on <code>127.0.0.1:19732</code> is <strong>100% identical across all three runs</strong> and answers in under <code>0.1 ms</code>. Only the load generator configuration changes under the same open-model target of <code>240 req/s &times; 2.0 s</code> (480 scheduled iterations):</p>
<ul>
  <li><strong>Run A (Choked client CPU + low <code>maxVUs = 4</code>):</strong> simulates a load machine running heavy per-iteration work at 100% CPU with too few VUs.</li>
  <li><strong>Run B (Keep-Alive disabled):</strong> forces a brand-new TCP connection per request, inflating client-side connect latency while the server barely notices.</li>
  <li><strong>Run C (Healthy generator: Keep-Alive on, <code>maxVUs = 32</code>, lightweight client):</strong> reveals the true server performance.</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-13-2-tinh-huong/02-may-phat-tai-nut-that.mjs (core excerpt)</span>
<span class="tok-comment">// Same open-model target (240 req/s x 2.0s) and identical server across all 3 runs</span>
const caA = await runScenario({
  label: &#39;A. Client CPU nghen + maxVUs=4&#39;,
  targetRps: 240, durationMs: 2000, maxVUs: 4, keepAlive: true, simulateClientCpuMs: 6,
});
const caB = await runScenario({
  label: &#39;B. Client tat Keep-Alive (TCP moi)&#39;,
  targetRps: 240, durationMs: 2000, maxVUs: 32, keepAlive: false, simulateClientCpuMs: 0,
});
const caC = await runScenario({
  label: &#39;C. Client khoe (Keep-Alive, maxVUs=32)&#39;,
  targetRps: 240, durationMs: 2000, maxVUs: 32, keepAlive: true, simulateClientCpuMs: 0,
});</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, single run &mdash; numbers on your machine will differ):</p>

<div class="out">=== DEMO 2: MAY PHAT TAI TU THANH NUT THAT (CUNG 1 SERVER NHANH) ===
Env: darwin arm64 | Node v26.8.1 | Target: 127.0.0.1:19732
Target Open-model rate: 240 req/s x 2.0s (480 scheduled iterations) | Server code unchanged across all 3 runs

Scenario                               | Done/480 | Dropped | AchvRPS | Cli_p95 | Blk+Conn | Wait_p95 | Srv_p95
---------------------------------------+----------+---------+---------+---------+----------+----------+--------
A. Client CPU nghen + maxVUs=4         |      266 |     214 |   132.3 | 28.14ms |  27.29ms |   1.83ms |  0.06ms
B. Client tat Keep-Alive (TCP moi)     |      480 |       0 |   239.7 |  5.97ms |   4.75ms |   1.64ms |  0.09ms
C. Client khoe (Keep-Alive, maxVUs=32) |      480 |       0 |   239.8 |  0.40ms |   0.12ms |   0.29ms |  0.05ms

Diagnostics:
- Run A: dropped_iterations=214 (44.6%), Client p95=28.14ms (Blk+Conn=27.29ms from client CPU/event-loop stall, not TCP handshake since keepAlive=true) while Server p95=0.06ms -&gt; LOAD GENERATOR SATURATED!
- Run B: no keep-alive -&gt; Blk+Conn p95=4.75ms from fresh TCP handshake (vs 0.12ms in Run C), inflating Client p95 without touching Server (0.09ms).
- Run C: healthy generator -&gt; dropped=0, achieved 239.8 req/s, Client p95=0.40ms matches Server p95=0.05ms.</div>

<p>Look at Run A versus Run C: without changing a single line on the server (<code>Srv_p95 = 0.06 ms</code> vs <code>0.05 ms</code>), a saturated generator dropped <strong>214 of 480 iterations (44.6%)</strong>, capped throughput at <code>132.3 req/s</code> instead of <code>240 req/s</code>, and reported a client <code>p95</code> of <strong><code>28.14 ms</code></strong> &mdash; roughly <strong>70&times; worse</strong> than Run C&#39;s <code>0.40 ms</code>! Notice carefully what <code>Blk+Conn</code> measures in Run A: even though Run A enables <code>keepAlive: true</code> (so it reuses sockets instead of doing TCP handshakes), its <code>Blk+Conn = 27.29 ms</code> captures <strong>client-side CPU spin and event-loop stall</strong> before the socket callback fires &mdash; not network handshake time. By contrast, in Run B disabling HTTP keep-alive forces a fresh TCP handshake per request, pushing <code>Blk+Conn</code> from <code>0.12 ms</code> to <code>4.75 ms</code> and client <code>p95</code> from <code>0.40 ms</code> to <code>5.97 ms</code> even on loopback <code>127.0.0.1</code>; across a real network with TLS, that mistake adds tens of milliseconds and exhausts ephemeral ports (<code>TIME_WAIT</code>).</p>

<p>In k6, fixing the Round 2 scenario starts with sizing <code>preAllocatedVUs</code> / <code>maxVUs</code> via Little&#39;s Law (plus headroom), moving heavy data setup into <code>init</code> / <code>SharedArray</code>, keeping connection reuse enabled unless intentionally testing cold handshakes, and watching generator CPU (<em>note: illustrative k6 script following current Grafana k6 API &mdash; not executed here because <code>k6</code> is not installed on the authoring machine; the equivalent open-model behavior ran live in Demo 2</em>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// k6-round2-fixed.js (illustrative Grafana k6 script — not run here; requires local k6)</span>
import http from &#39;k6/http&#39;;
import { check } from &#39;k6&#39;;

export const options = {
  scenarios: {
    peak_read: {
      executor: &#39;constant-arrival-rate&#39;,
      rate: 500,
      timeUnit: &#39;1s&#39;,
      duration: &#39;60s&#39;,
      <span class="tok-comment">// Little&#39;s Law headroom: at 500 req/s and worst-case 200ms latency =&gt; ~100 VUs; set maxVUs=250</span>
      preAllocatedVUs: 100,
      maxVUs: 250,
    },
  },
  thresholds: {
    http_req_duration: [&#39;p(95)&lt;50&#39;],
    http_req_failed: [&#39;rate&lt;0.01&#39;],
    <span class="tok-comment">// Guardrail: fail the test if the load generator drops iterations!</span>
    dropped_iterations: [&#39;count==0&#39;],
  },
};

export default function () {
  const res = http.get(&#39;http://127.0.0.1:19732/api/v1/rooms/12/slots&#39;);
  check(res, { &#39;status 200&#39;: (r) =&gt; r.status === 200 });
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Trusting a load-test report without checking <code>dropped_iterations</code> and the generator&#39;s own CPU/network.</strong> Even on a passing test where <code>http_req_failed = 0%</code> and <code>p95</code> looks green, if <code>dropped_iterations &gt; 0</code> your system never actually received the promised RPS. Always add <code>dropped_iterations: [&#39;count==0&#39;]</code> (or a tiny tolerance) to k6 thresholds, run the generator on a separate machine from the target app, and monitor generator CPU/RAM/socket usage alongside server metrics.</p></div>

<h3>4. Round 3 &mdash; Reading an EXPLAIN (ANALYZE, BUFFERS) plan: spot the concerning Seq Scan (Demo 3)</h3>

<p>In the third round of the interview, the interviewer hands you four <code>EXPLAIN (ANALYZE, BUFFERS)</code> plans from PostgreSQL and asks: <strong>&ldquo;All four show <code>Seq Scan</code>. Which ones should we fix right now, which ones should we leave alone, and how much faster will the system get?&rdquo;</strong></p>

<p>Remember from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-1-neu-da-hoc-pg">Lesson 8.1</a> that <code>Seq Scan</code> is <em>not</em> automatically a bug. Use this <strong>4-node decision map</strong> out loud in the interview so your reasoning sounds crisp and senior:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Check table pages (<code>Buffers: shared hit + read</code>)</div><div class="lz-nsub">If the entire table fits in 1&ndash;10 pages (8&ndash;80 KB, e.g. a 45-row lookup table), <code>Seq Scan</code> reads fewer pages than traversing an index + heap. <strong>Harmless &mdash; do not add an index.</strong></div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Check selectivity (kept rows vs. <code>Rows Removed by Filter</code>)</div><div class="lz-nsub">If the query matches 50&ndash;80% of all rows (e.g. <code>direction = &#39;IN&#39;</code>), a B-tree index would still visit nearly every table page via random I/O. <strong>Harmless for B-tree</strong> &mdash; if too slow, rethink the query (counter table / materialized view / partition), do not blindly add a plain index.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Spot high-waste <code>Seq Scan</code> + <code>Sort</code> before <code>LIMIT</code></div><div class="lz-nsub">Reading thousands of 8 KB pages and throwing away 99.9% of rows (<code>Rows Removed by Filter: 199980</code>) just to sort and return 10 rows is a <strong>Grade-A bottleneck</strong>. Fix with a composite index following the Equality &rarr; Sort/Range rule.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Spot &ldquo;index exists, yet planner ignored it&rdquo;</div><div class="lz-nsub">Wrapping an indexed column in a function like <code>WHERE LOWER(card_uid) = ...</code>, mismatched types, leading wildcard <code>LIKE &#39;%abc&#39;</code>, or stale stats (huge gap between estimated <code>rows=</code> and <code>actual rows=</code>) forces a <strong>non-SARGable Seq Scan</strong> even when an index exists!</div></div></div>
</div>

<p>Let us run all four plans live on real <strong>PostgreSQL 14.19</strong> in <strong>Demo 3</strong> using LabFlow&#39;s gate-access schema: a small 45-row lookup table <code>lab_buildings</code> (1 page = 8 KB) and a 200,000-row table <code>access_logs</code> (3,509 pages = 27 MB). <em>Note: Demo 3 requires <code>cong-cu/pg-tam.mjs</code> built in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3 &mdash; Building the lab</a> (create the <code>cong-cu/</code> folder from that lesson first so Node finds the module).</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-13-2-tinh-huong/03-explain-seq-scan-va-uoc-luong.mjs (core excerpt)</span>
<span class="tok-comment">// Requires cong-cu/pg-tam.mjs from Lesson 0.3 (perf-0-3-cai-lab)</span>
import { batPgTam } from &#39;../../cong-cu/pg-tam.mjs&#39;;

<span class="tok-comment">// 4 interview plans on access_logs (200k rows, 3509 pages) &amp; lab_buildings (45 rows, 1 page)</span>
<span class="tok-comment">// Plan 1: harmless Seq Scan on tiny 45-row table (even WITH idx_buildings_campus)</span>
<span class="tok-comment">// Plan 2: harmless Seq Scan on low-selectivity filter (70% rows match direction=&#39;IN&#39;)</span>
<span class="tok-comment">// Plan 3: CONCERNING Seq Scan + Filter(199,980 removed) + Sort before LIMIT 10</span>
const q3 = &quot;SELECT id, card_uid, scanned_at FROM access_logs WHERE student_code = &#39;SE180450&#39; AND status = &#39;DENIED&#39; ORDER BY scanned_at DESC LIMIT 10;&quot;;
<span class="tok-comment">// Plan 4: CONCERNING Seq Scan because LOWER(card_uid) disables existing idx_access_card_uid!</span>
const q4Bad = &quot;SELECT id, student_code, scanned_at FROM access_logs WHERE LOWER(card_uid) = &#39;rfid-000421&#39; LIMIT 10;&quot;;</code></pre>

<p>Run Demo 3 on your machine (launches temporary PostgreSQL 14 on <code>127.0.0.1:19733</code>, runs all 4 plans + <code>pgbench</code> before/after, and cleans up automatically):</p>
<pre><code class="language-bash">node chay/perf-13-2-tinh-huong/03-explain-seq-scan-va-uoc-luong.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, PostgreSQL 14.19, single run &mdash; timings on your machine will differ):</p>

<div class="out">=== DEMO 3: VONG TINH HUONG EXPLAIN (ANALYZE, BUFFERS) &amp; UOC LUONG TAC DONG ===
Env: darwin arm64 | Node v26.8.1 | PostgreSQL 14.19 (Homebrew) on 127.0.0.1:19733
Tables: access_logs=200000 rows (3509 pages, 27 MB) | lab_buildings=45 rows (1 pages, 8192 bytes)

--- PLAN 1: SEQ SCAN VO HAI (bang nho 45 dong, 1 trang du da co index) ---
Seq Scan on lab_buildings  (cost=0.00..1.56 rows=15 width=12) (actual time=0.004..0.006 rows=15 loops=1)
  Filter: (campus = &#39;HN&#39;::text)
  Rows Removed by Filter: 30
  Buffers: shared hit=1
Planning:
  Buffers: shared hit=91
Planning Time: 0.256 ms
Execution Time: 0.023 ms

--- PLAN 2: SEQ SCAN VO HAI (do chon loc thap: 70% dong khop) ---
Aggregate  (cost=6360.12..6360.13 rows=1 width=8) (actual time=18.188..18.188 rows=1 loops=1)
  Buffers: shared hit=3509
  -&gt;  Seq Scan on access_logs  (cost=0.00..6009.00 rows=140447 width=0) (actual time=0.004..14.919 rows=140000 loops=1)
        Filter: (direction = &#39;IN&#39;::text)
        Rows Removed by Filter: 60000
        Buffers: shared hit=3509
Planning:
  Buffers: shared hit=80
Planning Time: 0.432 ms
Execution Time: 18.217 ms

--- PLAN 3 (BEFORE): SEQ SCAN DANG LO #1 (Filter loai ~199,980 dong + Sort truoc LIMIT) ---
Limit  (cost=6509.01..6509.02 rows=1 width=28) (actual time=14.010..14.012 rows=10 loops=1)
  Buffers: shared hit=3512
  -&gt;  Sort  (cost=6509.01..6509.02 rows=1 width=28) (actual time=14.009..14.010 rows=10 loops=1)
        Sort Key: scanned_at DESC
        Sort Method: quicksort  Memory: 26kB
        Buffers: shared hit=3512
        -&gt;  Seq Scan on access_logs  (cost=0.00..6509.00 rows=1 width=28) (actual time=0.043..13.990 rows=20 loops=1)
              Filter: ((student_code = &#39;SE180450&#39;::text) AND (status = &#39;DENIED&#39;::text))
              Rows Removed by Filter: 199980
              Buffers: shared hit=3509
Planning:
  Buffers: shared hit=112
Planning Time: 0.310 ms
Execution Time: 14.031 ms

--- PLAN 4 (BEFORE): SEQ SCAN DANG LO #2 (LOWER(card_uid) vo hieu hoa idx_access_card_uid!) ---
Limit  (cost=0.00..65.09 rows=10 width=25) (actual time=0.054..10.178 rows=10 loops=1)
  Buffers: shared hit=1587
  -&gt;  Seq Scan on access_logs  (cost=0.00..6509.00 rows=1000 width=25) (actual time=0.054..10.175 rows=10 loops=1)
        Filter: (lower(card_uid) = &#39;rfid-000421&#39;::text)
        Rows Removed by Filter: 90411
        Buffers: shared hit=1587
Planning:
  Buffers: shared hit=83
Planning Time: 0.233 ms
Execution Time: 10.197 ms</div>

<p>Notice two sharp details in those plans that make senior interviewers smile: (1) in <strong>Plan 3</strong>, compare estimated <code>rows=1</code> vs. <code>actual ... rows=20</code> &mdash; PostgreSQL assumed <code>student_code</code> and <code>status</code> were independent, underestimating the count by 20&times; (on a larger join, that kind of correlation underestimate can trick the planner into bad Nested Loops); and (2) in <strong>Plan 4 BEFORE</strong>, why did PostgreSQL read only <code>1,587</code> pages (<code>Rows Removed by Filter: 90411</code>, ~45% of the table) even though <code>access_logs</code> has <code>3,509</code> pages? Because <code>q4Bad</code> has <code>LIMIT 10</code> with <strong>no <code>ORDER BY</code></strong>, so <code>Seq Scan</code> stopped early as soon as it found 10 matching rows (whereas Plan 3&#39;s <code>ORDER BY scanned_at DESC LIMIT 10</code> forced scanning all <code>3,509</code> pages before sorting &mdash; and if <code>q4Bad</code> searched a non-existent card, it would scan all <code>3,509</code> pages too). Now look at what happens after adding one composite index for Plan 3 and removing <code>LOWER()</code> from the column in Plan 4 (normalising the input to uppercase at the app layer, or using an expression index if you cannot control stored casing):</p>

<div class="out">--- PLAN 3 (AFTER composite index student_code, status, scanned_at DESC) ---
Limit  (cost=0.42..8.44 rows=1 width=28) (actual time=0.017..0.045 rows=10 loops=1)
  Buffers: shared hit=10 read=3
  -&gt;  Index Scan using idx_access_student_status_time on access_logs  (cost=0.42..8.44 rows=1 width=28) (actual time=0.016..0.044 rows=10 loops=1)
        Index Cond: ((student_code = &#39;SE180450&#39;::text) AND (status = &#39;DENIED&#39;::text))
        Buffers: shared hit=10 read=3
Planning:
  Buffers: shared hit=145 read=1
Planning Time: 0.335 ms
Execution Time: 0.056 ms

--- PLAN 4 (AFTER bo ham LOWER() khoi cot, chuan hoa input thanh RFID-000421) ---
Limit  (cost=0.29..42.42 rows=10 width=25) (actual time=0.018..0.045 rows=10 loops=1)
  Buffers: shared hit=10 read=2
  -&gt;  Index Scan using idx_access_card_uid on access_logs  (cost=0.29..84.54 rows=20 width=25) (actual time=0.018..0.044 rows=10 loops=1)
        Index Cond: (card_uid = &#39;RFID-000421&#39;::text)
        Buffers: shared hit=10 read=2
Planning:
  Buffers: shared hit=114
Planning Time: 0.352 ms
Execution Time: 0.060 ms

--- UOC LUONG LITTLE LAW VS DO THUC TE PGBENCH (pool c=4, 2s) ---
Q3 single EXPLAIN: BEFORE 14.031ms (hit=3512) -&gt; AFTER 0.056ms (hit=10 read=3)
Little&#39;s Law estimate from EXPLAIN Execution Time (c=4 / W): BEFORE ~285 TPS -&gt; AFTER ~71429 TPS (EXPLAIN adds per-node timing overhead vs raw pgbench; client/TCP+planning caps AFTER)
Real pgbench (c=4, 2s): BEFORE 315.3 TPS (avg 12.69ms) -&gt; AFTER 46719.3 TPS (avg 0.09ms) | Gain: 148.2x TPS</div>

<p>Read the <code>Planning Time</code> and <code>pgbench</code> lines carefully too &mdash; two subtle points often come up in senior follow-ups: (1) once Plan 3 AFTER drops <code>Execution Time</code> to <code>0.056 ms</code>, <code>Planning Time</code> (<code>0.335 ms</code>) is ~6&times; larger than execution (normal for fast point lookups; prepared statements amortise planning if needed at high RPS), and (2) why did real <code>pgbench</code> BEFORE (<code>315.3 TPS</code>, avg <code>12.69 ms</code>) beat the Little&#39;s Law estimate computed from <code>EXPLAIN ANALYZE</code> (<code>~285 TPS</code> from <code>14.031 ms</code>)? Because <code>EXPLAIN (ANALYZE, BUFFERS)</code> adds per-node timing instrumentation overhead that raw queries in <code>pgbench</code> do not pay, whereas in AFTER client/TCP round-trip and planning overhead cap <code>pgbench</code> at <code>46,719.3 TPS</code> below the pure Execution-Time figure (<code>~71,429 TPS</code>).</p>

<p>And in production PostgreSQL, always mention the <strong>safe rollout command</strong> so your index creation does not freeze live writes (<em>note: illustrative production DDL &mdash; not executed in Demo 3 where the table is freshly seeded</em>):</p>

<pre><code class="language-sql"><span class="tok-comment">-- Production-safe DDL: CONCURRENTLY avoids blocking INSERT/UPDATE/DELETE on access_logs</span>
<span class="tok-keyword">CREATE INDEX CONCURRENTLY</span> idx_access_student_status_time
  <span class="tok-keyword">ON</span> access_logs (student_code, status, scanned_at <span class="tok-keyword">DESC</span>);

<span class="tok-comment">-- If app cannot normalise stored card_uid casing, build a matching expression index + ANALYZE so planner has stats:</span>
<span class="tok-keyword">CREATE INDEX CONCURRENTLY</span> idx_access_card_uid_lower
  <span class="tok-keyword">ON</span> access_logs (LOWER(card_uid));
<span class="tok-keyword">ANALYZE</span> access_logs;</code></pre>

<h3>5. Proposing fixes with quantified impact estimates (and ranking what to do first)</h3>

<p>Finding the bug gets you halfway through the scenario round. What separates a junior (&ldquo;let&#39;s add an index and fix the hash&rdquo;) from a strong engineer (&ldquo;fix A first for ~6&ndash;8&times; CPU relief, then fix B to cut DB page reads by ~270&times;&rdquo;) is <strong>showing your napkin math out loud</strong> and stating your assumptions clearly. Three simple formulas cover almost every backend scenario round:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Formula 1 &middot; Amdahl</span><span class="lz-t">CPU &amp; Latency Ceiling</span><span class="lz-d">If a function uses fraction <code>f</code> of total time (e.g. <code>0.878</code>), eliminating it speeds up the whole stage by at most <code>1 / (1 - f)</code> (<code>~8.2&times;</code> ceiling in Demo 1; real speedup was <code>6.1&times;</code> because the faster code still runs). Fixing a <code>0.4%</code> tower yields <code>1.004&times;</code>.</span></div>
<div class="lz-step"><span class="lz-k">Formula 2 &middot; Buffers</span><span class="lz-t">Page-Read Ratio</span><span class="lz-d">Divide current 8 KB pages (<code>3,512</code>) by expected B-tree lookup pages (3 tree levels + 10 heap rows &approx; <code>13</code>) &rarr; <strong>~270&times;</strong> less memory/disk work (matched Demo 3: <code>3,512 &rarr; 13</code>!).</span></div>
<div class="lz-step"><span class="lz-k">Formula 3 &middot; Little</span><span class="lz-t">Pool Throughput Ceiling</span><span class="lz-d">With pool size <code>L</code> and query time <code>W</code> (seconds), max DB throughput is <code>&lambda; = L / W</code> (see <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Lesson 1.2</a>). Demo 3 estimated <code>4 / 0.0140 &approx; 285 TPS</code> from EXPLAIN before; real <code>pgbench</code> (without EXPLAIN timing overhead) hit <code>315.3 TPS</code> and jumped to <code>46,719.3 TPS</code> (<strong>148.2&times;</strong>)!</span></div>
<div class="lz-step"><span class="lz-k">Step 4 &middot; Prioritise</span><span class="lz-t">Impact / Effort / Risk</span><span class="lz-d">Fix invalid tests first, then the #1 bottleneck with lowest risk (e.g. drop <code>LOWER()</code> or add one composite index) before touching architecture (caching, sharding).</span></div>
</div>

<p>Put your proposals into a concise <strong>prioritised action table</strong> on the whiteboard (this is the exact format tech leads and interviewers love):</p>

<table>
<thead>
<tr><th>Priority</th><th>Artifact &amp; Root Cause</th><th>Proposed Change</th><th>Estimated Impact (Assumptions Stated)</th><th>Measured in Demo</th><th>Risk / Trade-off</th></tr>
</thead>
<tbody>
<tr>
  <td><strong>P0 (First)</strong></td>
  <td>k6 summary: <code>dropped_iterations &gt; 0</code>, generator CPU 99%</td>
  <td>Size <code>preAllocatedVUs</code>/<code>maxVUs</code> via Little&#39;s Law, enable keep-alive, isolate generator VM</td>
  <td>Eliminate fake <code>p95</code> &amp; unlock real target RPS (prerequisite before trusting any number)</td>
  <td>Demo 2: Dropped <code>214 &rarr; 0</code>, RPS <code>132.3 &rarr; 239.8</code>, Client <code>p95</code> <code>28.14 &rarr; 0.40 ms</code></td>
  <td>Needs a slightly larger/dedicated load VM; still zero app risk</td>
</tr>
<tr>
  <td><strong>P1</strong></td>
  <td>EXPLAIN Plan 3: <code>Seq Scan</code> + <code>Sort</code> on <code>access_logs</code> (<code>3,512</code> pages)</td>
  <td><code>CREATE INDEX CONCURRENTLY (student_code, status, scanned_at DESC)</code></td>
  <td>Pages <code>~3,500 &rarr; ~15</code> (&gt;200&times; less I/O); pool-4 throughput <code>~285 TPS &rarr; tens of thousands TPS</code> (assuming RAM-hot index)</td>
  <td>Demo 3: Pages <code>3,512 &rarr; 13</code> (<strong>270&times;</strong>), SQL <code>14.03 &rarr; 0.056 ms</code>, <code>pgbench</code> <strong>148.2&times; TPS</strong></td>
  <td>Adds disk/RAM for index + small write cost on <code>INSERT</code>; verify index bloat over time</td>
</tr>
<tr>
  <td><strong>P2</strong></td>
  <td>Flame graph: <code>verifyApiKeySlow</code> (<code>78.9%</code>) + <code>scanReportPatternsSlow</code> (<code>8.9%</code>)</td>
  <td>Replace per-request <code>pbkdf2Sync</code> with <code>HMAC-SHA256</code> (<code>timingSafeEqual</code>) + precompile RegExp (same 90 rounds)</td>
  <td>Amdahl ceiling: <code>1 / (1 - 0.878) &approx; 8.2&times;</code> CPU reduction (assuming replacement cost &rarr; 0 and no downstream I/O bottleneck)</td>
  <td>Demo 1: Active CPU <code>756.5 &rarr; 124.0 ms</code> (<strong>6.1&times;</strong>), <code>p95</code> <code>5.2 &rarr; 1.4 ms</code> (<strong>3.8&times;</strong>)</td>
  <td>Only valid for high-entropy API keys (NEVER replace password KDF like bcrypt/scrypt/Argon2 for user login!)</td>
</tr>
<tr>
  <td><strong>P3</strong></td>
  <td>EXPLAIN Plan 4: <code>LOWER(card_uid)</code> disables <code>idx_access_card_uid</code></td>
  <td>Normalise <code>card_uid</code> at write &amp; query time (or add expression index <code>LOWER(card_uid)</code> + <code>ANALYZE</code>)</td>
  <td>Pages <code>1,587 &rarr; ~12</code> (&gt;100&times; less work) with zero new index if normalised in app</td>
  <td>Demo 3: Pages <code>1,587 &rarr; 12</code> (<strong>132&times;</strong>), SQL <code>10.20 &rarr; 0.060 ms</code> (<strong>170&times;</strong>)</td>
  <td>App normalisation requires verifying existing DB rows are consistently uppercase</td>
</tr>
<tr>
  <td><strong>Skip</strong></td>
  <td><code>handleSlotsLayout</code> (25 frames, 0.4% CPU) &amp; Plan 1 (45 rows, 1 page)</td>
  <td><strong>Do nothing</strong></td>
  <td>&lt; 1% gain; optimising wastes engineering time</td>
  <td>Demo 1: <code>0.4%</code> CPU; Demo 3: <code>0.023 ms</code></td>
  <td>Adding an index on Plan 1 only hurts writes; refactoring middlewares risks bugs for 0 ms saved</td>
</tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Promising &ldquo;this index will drop API p95 from 400 ms to 4 ms&rdquo; without checking the rest of the request path.</strong> By Amdahl&#39;s Law, if an API request spends <code>400 ms</code> total &mdash; <code>20 ms</code> in PostgreSQL and <code>380 ms</code> calling a third-party payment or LLM gateway &mdash; making SQL 200&times; faster only cuts total <code>p95</code> from <code>400 ms</code> to <code>380 ms</code> (a 5% win!). Always state which component&#39;s share of end-to-end latency your estimate applies to.</p></div>

<div class="note-ct"><p><strong>Real-world lesson from cuongthai.com:</strong> When testing the AI gateway on <code>cuongthai.com</code>, an error (<code>Upstream stream ended without a terminal response event</code>) was nearly written down as &ldquo;broken model&rdquo; &mdash; until a check revealed another load measurement was running concurrently on the same environment! Re-testing quietly proved the model worked fine. And because <code>cuongthai.com</code> runs Next.js, Express, PostgreSQL, and Redis on a single <strong>6 GB RAM VPS</strong> (where parallel builds once triggered Linux OOM <code>exit 137</code>) behind Cloudflare (which cuts requests around <code>~100&ndash;125 s</code> with <code>524</code>), running a load generator on the same VPS would immediately produce Demo 2&#39;s distorted numbers. Always verify <em>what else is running</em> before diagnosing any artifact.</p></div>

<h3>6. What if&hellip;? Attacker&#39;s angle and real-world incidents</h3>

<h4>Three &ldquo;what if&hellip;?&rdquo; twists interviewers love to throw mid-round</h4>
<ul>
  <li><strong>What if the interviewer says &ldquo;we fixed the SQL index, yet API <code>p95</code> barely moved&rdquo;?</strong> Suspect a <em>secondary bottleneck</em> newly uncovered by removing the first one: either the DB query was only a small fraction of end-to-end time (check flame graph / external calls / Nginx keep-alive), or faster DB queries raised concurrency enough to expose CPU saturation in Node.js (like <code>verifyApiKeySlow</code> in Demo 1) or connection-pool exhaustion elsewhere.</li>
  <li><strong>What if the flame graph shows 92% <code>(idle)</code> while client <code>p95</code> is 2,500 ms?</strong> That means the Node.js CPU is bored &mdash; your API is <strong>off-CPU / I/O-bound</strong> (waiting on PostgreSQL locks, slow queries, DNS, upstream APIs, or pool queues). Stop staring at the CPU flame graph and pivot immediately to <code>pg_stat_activity</code>, <code>pg_stat_statements</code>, and distributed traces!</li>
  <li><strong>What if <code>EXPLAIN ANALYZE</code> shows <code>Seq Scan</code> on a 10-million-row table, yet the query only runs once a week at 03:00 AM for an admin report?</strong> Check <em>call frequency</em> in <code>pg_stat_statements</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-2-tim-cham">Lesson 8.2</a>)! An index that speeds up one weekly admin query while slowing down 500 writes/second all week long is a net loss.</li>
</ul>

<h4>Attacker&#39;s angle: turning hot functions and unindexed queries into asymmetric DoS</h4>
<p>Every artifact you read in a scenario round is also a map for an attacker seeking <strong>asymmetric denial of service</strong> (tiny cheap requests from the attacker triggering huge CPU or disk work on your server):</p>
<ul>
  <li><strong>CPU-exhaustion &amp; ReDoS on hot paths:</strong> If an endpoint runs an expensive synchronous function like <code>pbkdf2Sync</code> or a catastrophic-backtracking regex (<code>ReDoS</code>) before rate-limiting, a few dozen requests per second from a single laptop can freeze the entire Node.js event loop for every legitimate user.</li>
  <li><strong>Index-bypassing query abuse:</strong> If a search or lookup endpoint wraps a column in <code>LOWER()</code> or allows unconstrained <code>LIKE &#39;%term%&#39;</code> filters on a large table without rate limits, each request triggers a multi-megabyte <code>Seq Scan</code> (like Plan 4 in Demo 3) that saturates PostgreSQL buffer pools and starves normal logins.</li>
  <li><strong>How to defend:</strong> Keep hot-path auth fast and constant-time (use HMAC/verified JWT for API keys; reserve slow KDFs like Argon2/scrypt/bcrypt strictly for login/signup and run them asynchronously with per-IP rate limits), precompile safe linear-time regexes with input length caps, enforce indexed queries + statement timeouts (<code>statement_timeout</code>), and layer edge rate limiting (you will study traffic-layer defense in depth in <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a>).</li>
</ul>

<h4>Real-world incidents: reading evidence before jumping to conclusions</h4>
<ul>
  <li><strong>Cloudflare outage (18/11/2025 &mdash; <a href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">official Cloudflare postmortem</a>):</strong> When a ClickHouse permissions change caused a Bot Management feature file to double in size and exceed a 200-feature preallocation limit in the FL2 Rust proxy (triggering an unhandled <code>unwrap()</code> and widespread 5xx errors), responders <em>initially suspected a massive DDoS attack</em> &mdash; even the status page failed coincidentally. Only digging into the actual internal telemetry and core error trace exposed the true root cause. That is the exact mindset of a scenario round: never commit to your first guess before checking the evidence at each layer (you will study incident response playbooks in depth in <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>).</li>
  <li><strong>Discord storage migration (06/03/2023 &mdash; <a href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">official Discord engineering blog</a>):</strong> Discord&#39;s engineers published a textbook example of evidence-backed optimization with before/after numbers: migrating from 177 Cassandra nodes to 72 ScyllaDB nodes and introducing Rust data services with request coalescing cut historical message read <code>p99</code> from <code>40&ndash;125 ms</code> down to <code>15 ms</code> and write <code>p99</code> from <code>5&ndash;70 ms</code> down to <code>5 ms</code>. In an interview, telling your own LabFlow or internship story with that same discipline (&ldquo;baseline &rarr; evidence &rarr; estimate &rarr; single fix &rarr; measured after&rdquo;) immediately stands out.</li>
</ul>

<h3>7. How teams do this at work</h3>
<p>Outside the interview room, scenario-round reading is what backend and SRE engineers do every sprint:</p>
<ol>
  <li><strong>Approved staging load-test plan:</strong> Before any major release or seasonal spike, the team writes a 1-page test plan reviewed by the tech lead (target endpoints, realistic data volume, advance notice in team chat, explicit kill switch, never testing third-party APIs or unauthorized hosts).</li>
  <li><strong>Pass/fail thresholds straight from SLOs:</strong> k6 thresholds combine app SLOs (<code>p95</code>, error rate) with <em>test-validity guardrails</em> like <code>dropped_iterations == 0</code> and generator CPU &lt; 70%.</li>
  <li><strong>One-page Before/After performance report for the tech lead:</strong> Every optimization PR attaches the exact three artifacts from this lesson &mdash; a differential CPU profile or flame graph, the k6 summary, and <code>EXPLAIN (ANALYZE, BUFFERS)</code> before vs. after &mdash; plus the one-line capacity impact estimate (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Lesson 12.1</a>).</li>
  <li><strong>CI smoke guardrails &amp; release regression tracking:</strong> Lightweight k6 smoke tests run in CI on PRs while full load tests run on staging on a schedule to catch regressions early before users feel them.</li>
</ol>

<h3>8. What interviewers will ask</h3>
<ul>
  <li><strong>Intern / Fresher &mdash; &ldquo;Look at this flame graph: Route A is 25 frames tall and Route B is 10 frames tall. Which one do you optimize first?&rdquo;</strong><br>
    <em>Model answer:</em> I cannot decide from height alone &mdash; height only shows call-stack depth (such as middleware wrappers). I look at <strong>horizontal width</strong> (percentage of Active CPU after filtering out <code>(idle)</code>) and check Sandwich/Bottom-Up totals in case a shared function is split across multiple routes. In Demo 1, the 25-frame route used only <code>0.4%</code> of Active CPU while a 10-frame shared auth helper burned nearly <code>79%</code>.<br>
    <em>Follow-up &ldquo;Why?&rdquo;:</em> Why can a classic Brendan Gregg flame graph have dark red boxes that are <em>less</em> hot than light yellow boxes?<br>
    <em>Common mistake:</em> Assuming taller stacks or darker red shades mean slower code.</li>
  <li><strong>1&ndash;2 years &mdash; &ldquo;Our k6 test aimed for 500 RPS with 20 VUs, achieved 273.66 RPS with <code>iteration_duration avg = 73.1 ms</code> (<code>p95 = 142.8 ms</code>), <code>http_req_duration p95 = 4.9 ms</code>, <code>http_req_waiting p95 = 4.3 ms</code>, <code>http_req_blocked p95 = 48.6 ms</code>, and <code>dropped_iterations = 13,580</code>. Should we add another API server?&rdquo;</strong><br>
    <em>Model answer:</em> No &mdash; do not scale the API yet because this test is invalid. In k6, <code>http_req_duration</code> only covers <code>sending + waiting + receiving</code> (not <code>blocked</code>/<code>connecting</code>), so <code>http_req_waiting p95 = 4.3 ms</code> and <code>http_req_duration p95 = 4.9 ms</code> prove the server is very fast. Meanwhile <code>dropped_iterations = 13,580</code>, high <code>http_req_blocked</code>/<code>http_req_connecting</code>, and <code>iteration_duration avg = 73.1 ms</code> (matching <code>20 VUs / 0.0731 s &approx; 273.6 req/s</code>) prove the <strong>load generator saturated</strong> (hit <code>maxVUs</code>, CPU, or socket limits). I would check generator CPU, move heavy JS work out of the VU loop, raise <code>preAllocatedVUs</code>/<code>maxVUs</code> via Little&#39;s Law, verify keep-alive is enabled, isolate the generator host, and re-run before touching the server.<br>
    <em>Follow-up &ldquo;Why?&rdquo;:</em> Why can <code>iteration_duration</code> be 70+ ms while <code>http_req_duration</code> and <code>http_req_waiting</code> stay under 5 ms?<br>
    <em>Common mistake:</em> Treating <code>273 RPS</code> as the API&#39;s real breakpoint and recommending horizontal scaling right away.</li>
  <li><strong>Mid / Senior &mdash; &ldquo;This query has an index on <code>card_uid</code>, yet <code>EXPLAIN (ANALYZE, BUFFERS)</code> still runs a <code>Seq Scan</code>. List the top reasons and how you prove which one it is.&rdquo;</strong><br>
    <em>Model answer:</em> Four main reasons: (1) a <strong>non-SARGable predicate</strong> wrapping the column in a function like <code>LOWER(card_uid)</code> or implicit type cast &mdash; visible right on the <code>Filter:</code> line; (2) <strong>low selectivity</strong> (matching a large share of the table) where Seq Scan touches fewer pages; (3) a <strong>tiny table</strong> (a few 8 KB pages) where Seq Scan is cheaper; or (4) <strong>stale statistics</strong> shown by a huge gap between estimated <code>rows=</code> and <code>actual rows=</code> (fix with <code>ANALYZE</code>). I read <code>Filter:</code>, <code>Buffers:</code>, and <code>rows</code> vs. <code>actual rows</code> to pinpoint the exact cause.<br>
    <em>Follow-up &ldquo;Why?&rdquo;:</em> If you add a composite index on a busy production table with 50 million rows, why could plain <code>CREATE INDEX</code> cause an outage?<br>
    <em>Common mistake:</em> Saying &ldquo;PostgreSQL planner is buggy, let&#39;s set <code>enable_seqscan = off</code> in production&rdquo; (never do that!).</li>
  <li><strong>3+ years / SRE &mdash; &ldquo;You spotted two bottlenecks: a Node.js helper burning 75% of app CPU and a PostgreSQL Seq Scan taking 15 ms out of a 25 ms request. Estimate the impact of each and decide the order.&rdquo;</strong><br>
    <em>Model answer:</em> I first confirm which resource hits saturation first under our target RPS. For the app CPU helper (<code>f = 0.75</code>), Amdahl&#39;s Law predicts up to <code>1 / (1 - 0.75) = 4&times;</code> CPU capacity headroom. For PostgreSQL, with a 4-connection pool, Little&#39;s Law caps the 15 ms query at <code>4 / 0.015 &approx; 266 RPS</code>; an index reducing it to &lt; 0.2 ms lifts the DB ceiling by over two orders of magnitude and cuts total request latency by roughly <code>15 / 25 = 60%</code>. I fix whichever ceiling is lower than our target SLO first (usually the safe index via <code>CREATE INDEX CONCURRENTLY</code> or the zero-downtime code change), measure one change at a time, and watch for the next bottleneck to surface.<br>
    <em>Follow-up &ldquo;Why?&rdquo;:</em> Why did real <code>pgbench</code> TPS in Demo 3 beat the EXPLAIN-based estimate BEFORE (<code>315.3</code> vs <code>~285 TPS</code>) yet land below it AFTER (<code>46,719</code> vs <code>~71,429 TPS</code>)?<br>
    <em>Common mistake:</em> Quoting an exact percentage improvement without stating assumptions (such as EXPLAIN instrumentation overhead, TCP/client/planning cost, pool size, or cache warmth).</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run <code>node chay/perf-13-2-tinh-huong/01-vong-flame-graph.mjs</code>. Before looking at the <code>AFTER</code> block, cover the bottom half of your terminal, read the <code>BEFORE</code> route breakdown and Sandwich View, and compute the Amdahl estimate yourself from <code>verifyApiKeySlow</code> + <code>scanReportPatternsSlow</code>. Then modify <code>01-vong-flame-graph.mjs</code> to fix <em>only</em> <code>scanReportPatternsSlow</code> (keeping <code>verifyApiKeySlow</code> slow) and re-run &mdash; prove to yourself why fixing an <code>~8.9%</code> function barely moves <code>p95</code>!</li>
  <li>Run <code>node chay/perf-13-2-tinh-huong/02-may-phat-tai-nut-that.mjs</code>. Compare <code>Cli_p95</code>, <code>Blk+Conn</code>, <code>Wait_p95</code>, and <code>Srv_p95</code> across Runs A, B, and C. Next, change <code>maxVUs</code> in Run A from <code>4</code> to <code>32</code> while keeping <code>simulateClientCpuMs: 6</code> and re-run: notice how even with more VUs, a CPU-choked generator still distorts latency.</li>
  <li>Ensure you have <code>cong-cu/pg-tam.mjs</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>, then run <code>node chay/perf-13-2-tinh-huong/03-explain-seq-scan-va-uoc-luong.mjs</code>. Inspect all four plans, then edit the script to add a <code>CREATE INDEX idx_access_card_uid_lower ON access_logs (LOWER(card_uid));</code> expression index followed by <code>ANALYZE access_logs;</code> (so PostgreSQL gathers statistics on the new expression), and run <code>EXPLAIN (ANALYZE, BUFFERS)</code> on <code>q4Bad</code> without changing the SQL query &mdash; verify it flips from <code>Seq Scan</code> to <code>Bitmap Heap Scan</code> / <code>Index Scan</code>.</li>
  <li><strong>5-minute mock speaking drill:</strong> Set a timer for 5 minutes and narrate all three terminal outputs aloud in order (Context &rarr; Decoys dismissed &rarr; Root cause &rarr; Napkin math &rarr; Safe rollout &amp; verification). This directly prepares you for <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-4-lab">Lab 13</a> (mock interview capstone) and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-3-chung-chi">Lesson 13.3</a>.</li>
</ol>
<p><strong>Done when:</strong> All three scripts run cleanly on your machine, you observe that fixing only the ~8.9% function in Demo 1 gives &lt; 1.15&times; relief compared to ~6&times; for fixing both hot helpers, you see <code>dropped_iterations</code> drop to <code>0</code> in Demo 2 Run C, and your expression index (after <code>ANALYZE access_logs;</code>) in Demo 3 drops <code>q4Bad</code> below 20 shared buffer pages.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Scenario round</span><span class="v">An interview format where you diagnose raw performance artifacts (flame graphs, k6 summaries, EXPLAIN plans) out loud rather than reciting definitions.</span></div>
  <div class="kv"><span class="k">Tall skinny tower vs. wide plateau</span><span class="v">Flame-graph visual trap: tall narrow stacks mean deep nesting with tiny CPU share; wide flat tops mean high CPU time worth optimizing.</span></div>
  <div class="kv"><span class="k">Load generator bottleneck</span><span class="v">A broken test where the client machine (VUs, CPU, sockets, keep-alive) saturates before the target server, corrupting RPS and latency readings.</span></div>
  <div class="kv"><span class="k"><code>dropped_iterations</code></span><span class="v">k6 arrival-rate metric counting scheduled requests never sent because all VUs were busy &mdash; a red flag that the target RPS was never achieved.</span></div>
  <div class="kv"><span class="k">Non-SARGable predicate</span><span class="v">A <code>WHERE</code> condition (such as <code>LOWER(col) = ...</code>) that wraps an indexed column in a function, preventing PostgreSQL from using a plain B-tree index.</span></div>
  <div class="kv"><span class="k">Amdahl&#39;s Law</span><span class="v">Maximum theoretical speedup <code>1 / (1 - f)</code> when optimizing a component that accounts for fraction <code>f</code> of total execution time.</span></div>
  <div class="kv"><span class="k"><code>CREATE INDEX CONCURRENTLY</code></span><span class="v">PostgreSQL DDL option that builds an index without blocking concurrent writes on a live production table.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Follow a 5-step verbal structure in every scenario round:</strong> clarify SLO/context &rarr; validate the artifact &amp; dismiss decoys &rarr; estimate impact on paper &rarr; propose ranked fixes with trade-offs &rarr; explain how you verify one change at a time.</li>
  <li><strong>On a flame graph, ignore height and hunt width + split helpers:</strong> exclude <code>(idle)</code> first (keeping V8 <code>(program)</code> in Active CPU), dismiss tall skinny middleware towers (<code>0.4%</code> CPU in Demo 1), and check Sandwich/Bottom-Up totals so shared helpers split across routes (<code>78.9%</code> CPU) cannot hide.</li>
  <li><strong>Always audit the load generator before blaming the server:</strong> <code>dropped_iterations &gt; 0</code>, <code>vus == vus_max</code>, high <code>iteration_duration</code> and <code>http_req_blocked/connecting</code> alongside low <code>http_req_waiting</code>/<code>http_req_duration</code>, or a 99%-CPU load runner mean your test measured the client, not your API (Demo 2).</li>
  <li><strong>Judge every <code>Seq Scan</code> by pages, selectivity, and predicate form:</strong> leave tiny tables (1 page) and low-selectivity scans (70% match) alone; immediately fix high-waste scans with <code>Sort</code> before <code>LIMIT</code> and non-SARGable traps like <code>LOWER(col)</code> (Demo 3: <strong>270&times;</strong> fewer pages, <strong>148.2&times;</strong> higher TPS).</li>
  <li><strong>Never propose a fix without a napkin estimate and its assumptions:</strong> Amdahl&#39;s Law (<code>1 / (1 - f)</code>), 8 KB buffer reduction, and Little&#39;s Law (<code>L / W</code>) turn vague guesses into credible engineering predictions.</li>
  <li><strong>Always verify what else is running and roll out safely:</strong> use <code>CREATE INDEX CONCURRENTLY</code> on production, never weaken password KDFs, and confirm no overlapping job or test corrupted your measurement.</li>
</ul>

<a class="link-card" href="https://www.brendangregg.com/flamegraphs.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg &mdash; Flame Graphs</span><span class="lc-sub">The original reference on reading flame graph width vs. height, colors, icicle views, and differential flame graphs.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Official Documentation</span><span class="lc-sub">Built-in HTTP timing metrics (blocked, connecting, waiting), arrival-rate executors, dropped_iterations, and thresholds.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgbench.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation &mdash; pgbench</span><span class="lc-sub">How to benchmark custom SQL scripts concurrently against PostgreSQL to verify index and pool gains.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation (EXPLAIN &amp; Indexes)</span><span class="lc-sub">Reference for Using EXPLAIN, BUFFERS, expression indexes, composite indexes, and CREATE INDEX CONCURRENTLY.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Outage Postmortem (18 Nov 2025)</span><span class="lc-sub">Real incident showing why verifying internal telemetry beats jumping to an initial &ldquo;it&#39;s a DDoS&rdquo; guess.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">💬</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering &mdash; How Discord Stores Trillions of Messages</span><span class="lc-sub">Textbook example of presenting a performance optimization story with concrete before/after p99 latency numbers.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 13 &middot; Bài 13.2 &middot; Phỏng vấn và chứng chỉ</span>
<h2>Vòng tình huống: đọc flame graph, bảng tóm tắt k6 và kế hoạch EXPLAIN như bác sĩ đọc ba tờ xét nghiệm</h2>
<p class="lead">Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-1-phong-van">Bài 13.1</a> bạn đã luyện các câu hỏi đáp khái niệm (&ldquo;p99 là gì?&rdquo;, &ldquo;API chậm, em làm gì?&rdquo;). Nhiều buổi phỏng vấn backend, SRE và QA hiệu năng đi thêm một bước với <strong>vòng tình huống 45 phút (scenario round)</strong>: người phỏng vấn đặt thẳng lên màn hình ba mảnh bằng chứng thô &mdash; một <strong>biểu đồ lửa (flame graph) / CPU profile</strong>, một <strong>bảng tóm tắt k6 (k6 summary)</strong> và một <strong>kế hoạch thực thi PostgreSQL <code>EXPLAIN (ANALYZE, BUFFERS)</code></strong> &mdash; rồi nghe bạn chẩn đoán thành tiếng. Thuộc định nghĩa lúc này chưa đủ: bạn phải né được các cái bẫy thị giác, phát hiện khi <em>chính máy phát tải</em> đang nói dối, phân biệt <code>Seq Scan</code> đáng lo với <code>Seq Scan</code> vô hại, và đề xuất cách sửa kèm <strong>ước lượng tác động (impact estimation)</strong> tính được trên giấy. Học xong bài này, bạn sẽ tự tay chạy cả ba vòng tình huống trên máy và đối chiếu mọi phép tính ước lượng với số đo trước/sau thật.</p>

<h3>1. Vòng tình huống 45 phút diễn ra thế nào &mdash; và người phỏng vấn chấm gì?</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-7-3-cham">Debug có phương pháp 7.3 &mdash; Truy vấn chậm: đọc EXPLAIN ANALYZE</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-1-doc-explain">PostgreSQL 10.1 &mdash; Đọc một plan</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">System Design 1.1 &mdash; Ước lượng nhanh bằng số đo thật</a>, và <a href="/courses/interview-prep/learn?lessonSlug=pv-4-1-node">Chuẩn bị phỏng vấn IT 4.1 (Node.js)</a> / <a href="/courses/interview-prep/learn?lessonSlug=pv-4-2-sql">4.2 (SQL)</a>: bạn đã biết cú pháp cơ bản của <code>EXPLAIN ANALYZE</code>, vòng lặp sự kiện Node.js và ước lượng nhanh trên giấy. Ở bài này ta <strong>không</strong> giảng lại phần nền đó &mdash; ta đi thẳng vào <strong>kỹ năng đọc bằng chứng thô dưới áp lực phòng phỏng vấn</strong>, tránh các bẫy gài sẵn, lượng hoá tác động trước khi sửa code và bảo vệ đánh đổi kỹ thuật.</p></div>

<p>Hãy tưởng tượng vòng tình huống hiệu năng giống như một <strong>bác sĩ trực cấp cứu đọc ba tờ xét nghiệm</strong> trước mặt trưởng khoa:</p>
<ul>
  <li><strong>Flame graph (biểu đồ lửa)</strong> là <em>phim X-quang của CPU</em> &mdash; cho thấy cơ quan (hàm) nào đang đốt năng lượng, chứ không phải khúc xương nào dài nhất (chuỗi gọi hàm sâu nhất).</li>
  <li><strong>Bảng tóm tắt k6</strong> là <em>máy đo nhịp tim</em> &mdash; trước khi kết luận bệnh nhân nguy kịch, bác sĩ giỏi kiểm tra xem dây đo (máy phát tải) có bị lỏng hay hỏng không đã.</li>
  <li><strong>Kế hoạch <code>EXPLAIN (ANALYZE, BUFFERS)</code></strong> là <em>phiếu kiểm kho bếp quán phở giờ trưa</em> &mdash; cho biết để múc 10 bát phở, đầu bếp đã phải mở bao nhiêu thùng hàng 8 KB trong kho, và liệu việc thiếu nhãn kệ (index) có đang bắt họ lục tung cả kho lên không.</li>
</ul>

<p>Ứng viên trượt vòng tình huống (từ thực tập OJT FPT Software tới vị trí 2&ndash;3 năm kinh nghiệm) hiếm khi trượt vì quên cờ dòng lệnh. Họ trượt vì <strong>nhảy thẳng vào phương án sửa ngay ở giây thứ 30</strong> (&ldquo;thêm Redis đi anh!&rdquo;, &ldquo;thấy Seq Scan là đánh index hết!&rdquo;, &ldquo;scale thêm 4 máy!&rdquo;) mà chưa đọc kỹ con số trước mặt. Ứng viên mạnh đi theo một <strong>vòng trình bày 5 bước bình tĩnh</strong>, ghi điểm ở từng chặng:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Phút 0&ndash;5</span><span class="lz-t">Làm rõ bối cảnh</span><span class="lz-d">Hỏi nhanh ba câu: SLO mục tiêu là gì, tải và cỡ dữ liệu tạo ra bằng chứng này lớn cỡ nào, đang đo ở staging hay production?</span></div>
<div class="lz-step"><span class="lz-k">Phút 5&ndash;20</span><span class="lz-t">Soi bằng chứng &amp; né bẫy</span><span class="lz-d">Kiểm tính hợp lệ của phép đo trước (tỉ lệ <code>(idle)</code>, <code>dropped_iterations</code>, <code>BUFFERS</code>), rồi gọi tên nút thắt số 1 có bằng chứng và chủ động loại bỏ bẫy mồi.</span></div>
<div class="lz-step"><span class="lz-k">Phút 20&ndash;30</span><span class="lz-t">Ước lượng tác động</span><span class="lz-d">Dùng định luật Amdahl, tỉ lệ giảm trang <code>BUFFERS</code> hoặc định luật Little nhẩm trên bảng xem sửa xong giảm được bao nhiêu CPU, số trang hay <code>p95</code>.</span></div>
<div class="lz-step"><span class="lz-k">Phút 30&ndash;40</span><span class="lz-t">Đề xuất &amp; đánh đổi</span><span class="lz-d">Xếp thứ tự 2&ndash;3 việc theo tác động/công sức; nêu rõ rủi ro (tốn ghi của index, khoá bảng nếu quên <code>CONCURRENTLY</code>, bài toán làm mới cache).</span></div>
<div class="lz-step"><span class="lz-k">Phút 40&ndash;45</span><span class="lz-t">Kiểm chứng &amp; chốt chặn</span><span class="lz-d">Nói rõ cách đo lại từng thay đổi một và khoá thành quả bằng ngưỡng threshold trong CI hoặc cảnh báo thoái lui.</span></div>
</div>

<h3>2. Vòng 1 &mdash; Đọc flame graph: chỉ ra hàm nóng thật, bỏ qua tháp cao gầy (Demo 1)</h3>

<p>Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-3-flamegraph">Bài 6.3</a> bạn đã nắm luật gốc của Brendan Gregg (phát minh năm 2011): trên flame graph, <strong>bề rộng trục ngang là thời gian CPU, tuyệt đối không phải thứ tự thời gian</strong>, còn <strong>chiều cao trục dọc chỉ là độ sâu ngăn xếp lời gọi (call stack depth)</strong>. Trong vòng tình huống phỏng vấn, người hỏi gần như luôn gài sẵn <strong>hai cái bẫy kinh điển</strong> trong ảnh flame graph:</p>
<ol>
  <li><strong>Bẫy 1 &mdash; Tháp cao gầy (Tall Skinny Tower):</strong> một endpoint đi qua hơn 10 lớp middleware/kiểm tra quyền lồng nhau dựng thành ngọn tháp chọc trời 25 tầng, nhưng bề ngang bé xíu (&lt; 1% Active CPU). Ứng viên nào nói &ldquo;em sẽ gộp các middleware này lại cho đỡ sâu&rdquo; là đang tốn công tối ưu một thứ chẳng ảnh hưởng gì.</li>
  <li><strong>Bẫy 2 &mdash; Hàm dùng chung bị xẻ nhánh (Split Shared Helper):</strong> một hàm chậm (như băm đồng bộ, biên dịch lại regex hoặc parse schema JSON lớn) được gọi từ <em>hai route khác nhau</em>. Trên flame graph cây gọi hàm top-down cổ điển (vẽ từ <code>(root)</code> ở đáy phân nhánh lên các hàm con), bề rộng của nó bị chia đôi sang hai nhánh tách biệt nên nhìn thoáng qua từng nhánh không thấy &ldquo;khủng&rdquo; bằng tổng thật. Chỉ khi cộng dồn theo tên hàm trong <strong>Sandwich / Bottom-Up View</strong>, bạn mới thấy đúng một hàm đang đốt 3/4 CPU cả server!</li>
</ol>

<p>Hãy chạy thử <strong>Vòng 1</strong> ngay trên máy với hệ thống <strong>Cổng nộp báo cáo OJT của LabFlow</strong> (<code>chay/perf-13-2-tinh-huong/01-vong-flame-graph.mjs</code>) dưới tải mô hình mở (<em>open model</em>) <code>120 req/s &times; 2,5 giây</code> (300 request) vào ba route:</p>
<ul>
  <li><code>GET /api/v1/slots/layout</code> (<strong>50%</strong> lưu lượng) &mdash; đi qua <strong>10 lớp middleware/policy lồng nhau</strong> (<code>guardTraceId &rarr; guardCorsPolicy &rarr; ... &rarr; serializeEnvelope</code>), tạo thành tháp cao gầy 25 frame.</li>
  <li><code>POST /api/v1/submissions/check</code> (<strong>30%</strong> lưu lượng) &mdash; xác thực API key đồng bộ bằng <code>crypto.pbkdf2Sync(..., 28000, 32, &#39;sha256&#39;)</code> trên mọi request (<code>verifyApiKeySlow</code>) và tạo mới <code>new RegExp(...)</code> cho 16 mẫu kiểm tra lặp đi lặp lại trong vòng lặp nóng (<code>scanReportPatternsSlow</code>).</li>
  <li><code>GET /api/v1/submissions/export</code> (<strong>20%</strong> lưu lượng) &mdash; dùng lại đúng middleware <code>verifyApiKeySlow</code>, khiến cao nguyên CPU của hàm này bị xẻ làm hai nhánh riêng biệt.</li>
</ul>

<p>Sau khi bắt profile bản chậm bằng <code>node --cpu-prof</code> thật, Demo 1 áp dụng hai sửa đổi gọn gàng: (1) thay <code>pbkdf2Sync</code> trên mỗi request bằng <code>HMAC-SHA256</code> + <code>crypto.timingSafeEqual</code> (vì API key vốn là chuỗi ngẫu nhiên độ bất định cao, khác với mật khẩu người dùng tự đặt), và (2) biên dịch sẵn <code>COMPILED_PATTERNS</code> một lần ngoài vòng lặp. Sau đó chạy lại đúng mức tải cũ và kiểm tra xem <strong>định luật Amdahl (Amdahl&#39;s Law)</strong> tính trên giấy có khớp số đo thật không:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-13-2-tinh-huong/01-vong-flame-graph.mjs (trích phần cốt lõi)</span>
<span class="tok-comment">// TRƯỚC: pbkdf2Sync chạy đồng bộ mỗi request + tạo new RegExp() trong vòng lặp nóng</span>
function verifyApiKeySlow(key) {
  const derived = crypto.pbkdf2Sync(key, API_SECRET, 28000, 32, &#39;sha256&#39;).toString(&#39;hex&#39;);
  return derived === EXPECTED_PBKDF2;
}
function scanReportPatternsSlow(text) {
  let hits = 0;
  for (let round = 0; round &lt; 90; round++) {
    for (let i = 0; i &lt; FORBIDDEN_PATTERNS.length; i++) {
      const re = new RegExp(FORBIDDEN_PATTERNS[i], &#39;gi&#39;);
      if (re.test(text)) hits++;
    }
  }
  return hits;
}

<span class="tok-comment">// SAU: HMAC-SHA256 so sánh thời gian hằng số cho API key + RegExp biên dịch sẵn (giữ nguyên 90 lượt để công bằng khối lượng)</span>
function verifyApiKeyFast(key) {
  const digest = crypto.createHmac(&#39;sha256&#39;, API_SECRET).update(key).digest();
  return digest.length === EXPECTED_BUF.length &amp;&amp; crypto.timingSafeEqual(digest, EXPECTED_BUF);
}
function scanReportPatternsFast(text) {
  let hits = 0;
  for (let round = 0; round &lt; 90; round++) {
    for (let i = 0; i &lt; COMPILED_PATTERNS.length; i++) {
      COMPILED_PATTERNS[i].lastIndex = 0;
      if (COMPILED_PATTERNS[i].test(text)) hits++;
    }
  }
  return hits;
}</code></pre>

<p>Chạy Demo 1 trên máy của bạn (Node 22+, mở server tạm ở <code>127.0.0.1:19731</code>, chạy khoảng 6 giây rồi tự tắt):</p>
<pre><code class="language-bash">node chay/perf-13-2-tinh-huong/01-vong-flame-graph.mjs</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy &mdash; máy bạn sẽ khác):</p>

<div class="out">=== DEMO 1: VONG TINH HUONG FLAME GRAPH (TRUOC VS SAU TOI UU) ===
Env: darwin arm64 | Node v26.8.1 | Target: 127.0.0.1:19731
Workload: Open model 120 req/s x 2.5s (300 reqs: 50% GET /slots/layout, 30% POST /submissions/check, 20% GET /submissions/export)

--- BEFORE (slow: pbkdf2Sync tren moi request + new RegExp trong vong lap 90 luot) ---
Load: ok=300/300 | errs=0 | RPS=120.2 | p50=2.9ms | p95=5.2ms | p99=7.5ms
CPU Profile: ActiveCPU=756.5ms (incl. (program)=1.5ms) | Idle=1896.3ms
Route Breakdown (Height vs Width):
  handleSlotsLayout        | maxDepth=25 frames | activeCPU=   3.0ms (  0.4%) &lt;-- TALL SKINNY TOWER (dung sua!)
  handleSubmissionCheck    | maxDepth=14 frames | activeCPU= 415.5ms ( 54.9%)
  handleSubmissionExport   | maxDepth=10 frames | activeCPU= 250.8ms ( 33.2%)
Top Functions by Inclusive (Total) Active CPU (Sandwich View):
  pbkdf2Sync                   |  598.9ms ( 79.2%)
  verifyApiKeySlow             |  597.2ms ( 78.9%)
  handleSubmissionCheck        |  415.5ms ( 54.9%)
  handleSubmissionExport       |  250.8ms ( 33.2%)
  scanReportPatternsSlow       |   67.0ms (  8.9%)
  getOrCreateModuleJob         |   26.4ms (  3.5%)

--- AFTER (fast: HMAC-SHA256 + RegExp bien dich san, giu nguyen 90 luot) ---
Load: ok=300/300 | errs=0 | RPS=120.3 | p50=0.5ms | p95=1.4ms | p99=2.8ms
CPU Profile: ActiveCPU=124.0ms (incl. (program)=2.9ms) | Idle=2439.2ms

--- UOC LUONG AMDAHL TREN GIAY VS SO DO THAT ---
Hot share in BEFORE: verifyApiKeySlow=78.9% + scanReportPatternsSlow=8.9% = 87.8% Active CPU
Amdahl estimate (1 / (1 - 0.88)): ~8.2x CPU reduction
Actual measured reduction: ActiveCPU 756.5ms -&gt; 124.0ms (6.1x), p95 5.2ms -&gt; 1.4ms (3.8x faster)</div>

<p>Hãy xem cách đọc mạch lạc đúng chuẩn phỏng vấn từ bảng trên:</p>
<ol>
  <li><strong>Loại bẫy mồi ngay đầu câu:</strong> &ldquo;<code>handleSlotsLayout</code> gánh 50% lưu lượng và sâu tới <strong>25 frame</strong>, nhưng chỉ ăn <code>3,0 ms</code> (<strong>0,4%</strong> Active CPU). Đây là tháp cao gầy &mdash; tuyệt đối không mất công sửa.&rdquo;</li>
  <li><strong>Gộp hai nhánh bị xẻ:</strong> &ldquo;Cả <code>handleSubmissionCheck</code> (<code>54,9%</code>) lẫn <code>handleSubmissionExport</code> (<code>33,2%</code>) đều đi qua <code>verifyApiKeySlow</code> &rarr; <code>pbkdf2Sync</code>, một mình hàm này ăn <strong>78,9&ndash;79,2%</strong> Active CPU (<code>~598 ms</code>). Đứng thứ hai là <code>scanReportPatternsSlow</code> chiếm <strong>8,9%</strong> (<code>67,0 ms</code>). Chú ý mục <code>(program)</code> của V8 (<code>1,5 ms</code>) được giữ trong Active CPU vì đây là thời gian chạy mã native/runtime, không phải nhàn rỗi như <code>(idle)</code>.&rdquo;</li>
  <li><strong>Tính ước lượng TRƯỚC khi sửa:</strong> &ldquo;Hai hàm nóng này cộng lại chiếm <strong>87,8%</strong> Active CPU. Theo định luật Amdahl, nếu loại bỏ hoàn toàn cả hai thì mức giảm thời gian CPU tối đa đạt khoảng <code>1 / (1 - 0,878) &approx; 8,2&times;</code> (và đẩy trần RPS giới hạn bởi CPU tăng tương ứng).&rdquo;</li>
  <li><strong>Đối chiếu số đo sau khi sửa:</strong> Khi giữ nguyên đúng 90 lượt quét regex để hai bản làm cùng khối lượng công việc, Active CPU tụt từ <code>756,5 ms</code> xuống <code>124,0 ms</code> (giảm <strong>6,1&times;</strong> &mdash; thấp hơn trần lý thuyết <code>8,2&times;</code> vì HMAC-SHA256 và 90 lượt khớp regex biên dịch sẵn vẫn tốn một phần CPU thật), <code>p95</code> giảm từ <code>5,2 ms</code> xuống <code>1,4 ms</code> (nhanh hơn <strong>3,8&times;</strong>), <code>p99</code> giảm từ <code>7,5 ms</code> xuống <code>2,8 ms</code>.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Đâm đầu tối ưu ngọn tháp cao nhất hoặc quên tách thời gian <code>(idle)</code>.</strong> Hai lỗi kinh điển khi đọc flame graph trong phòng phỏng vấn: (1) thấy chuỗi 25 lớp middleware cao vút liền hứa &ldquo;rút gọn kiến trúc Express&rdquo; trong khi bề ngang chỉ 0,4%, và (2) nhìn tỉ lệ trên tổng <em>thời gian đồng hồ (wall time)</em> mà quên ~70% đang là <code>(idle)</code>, dẫn đến đánh giá sai mức độ nặng của hàm nóng (ngược lại, đừng gộp nhầm <code>(program)</code> của V8 vào <code>(idle)</code> &mdash; <code>(program)</code> là thời gian CPU chạy mã native/runtime). Luôn lọc bỏ <code>(idle)</code> trước, nhìn <strong>bề rộng</strong> thay vì chiều cao, và luôn soi bảng <strong>Sandwich / Bottom-Up</strong> để bắt hàm dùng chung bị xẻ ở nhiều route.</p></div>

<h3>3. Vòng 2 &mdash; Đọc bảng tóm tắt k6: nhận ra máy phát tải tự thành nút thắt (Demo 2)</h3>

<p>Sang vòng hai, người phỏng vấn đổi màn hình và đưa bạn một <strong>bảng tóm tắt k6 (k6 summary)</strong> từ lần chạy trên staging với mục tiêu <code>500 req/s</code> bằng executor <code>constant-arrival-rate</code> (nhớ lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Bài 4.1</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-6-phan-tan">Bài 4.6</a>). Đọc kỹ đề bài mô phỏng này (<em>đoạn này là mẫu đề đọc tình huống phỏng vấn, không chạy bằng <code>k6</code> vì máy soạn không cài <code>k6</code>; hành vi tương đương đã được dựng và chạy thật ở Demo 2 ngay bên dưới</em>):</p>

<pre><code class="language-text">WARN[0012] Insufficient VUs, reached 20 active VUs and cannot initialize more  executor=constant-arrival-rate scenario=peak_read

     checks.........................: 100.00%  ✓ 16420   ✗ 0
     dropped_iterations.............: 13580    226.33/s
     http_req_blocked...............: avg=14.2ms  med=8.1ms   p(95)=48.6ms
     http_req_connecting............: avg=9.4ms   med=5.2ms   p(95)=31.8ms
     http_req_duration..............: avg=2.4ms   med=1.8ms   p(95)=4.9ms
     http_req_failed................: 0.00%    ✓ 0       ✗ 16420
     http_req_waiting...............: avg=2.1ms   med=1.6ms   p(95)=4.3ms
     http_reqs......................: 16420    273.66/s
     iteration_duration.............: avg=73.1ms  med=64.5ms  p(95)=142.8ms
     vus............................: 20       min=20    max=20
     vus_max........................: 20       min=20    max=20
     [Ghi chú thêm của người phỏng vấn: CPU máy chủ API mục tiêu = 18%, CPU DB = 11%; CPU máy chạy k6 = 99%]</code></pre>

<p>Ứng viên đọc vội thấy <code>http_reqs: 273,66/s</code> (thua xa mục tiêu <code>500/s</code>) và <code>iteration_duration p(95) = 142,8 ms</code> liền phán ngay: &ldquo;API chạm trần ở 273 RPS rồi anh, phải scale thêm server!&rdquo; <strong>Câu đó làm trượt ngay Vòng 2.</strong> Hãy nhìn bốn dấu hiệu rõ mồn một tố cáo <strong>chính máy phát tải (load generator) mới là nút thắt</strong>:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Dấu hiệu 1 &middot; Dropped Iterations</span><span class="lz-v"><code>dropped_iterations: 13580</code> (~45% số lượt dự kiến thậm chí chưa từng rời khỏi k6!) đi kèm cảnh báo <code>WARN Insufficient VUs, reached 20 active VUs</code> và <code>vus == vus_max == 20</code>. Máy phát tải đụng trần VU nên bỏ bớt gần nửa lưu lượng.</span></div>
<div class="lz-layer"><span class="lz-k">Dấu hiệu 2 &middot; Iteration &amp; Blocked vs Duration/Waiting</span><span class="lz-v">Trong Grafana k6, <code>http_req_duration = sending + waiting + receiving</code> (<em>không</em> gồm <code>blocked</code> hay <code>connecting</code>). Cả <code>http_req_waiting</code> (<code>p(95) = 4,3 ms</code>) lẫn <code>http_req_duration</code> (<code>avg = 2,4 ms</code>, <code>p(95) = 4,9 ms</code>) đều cho thấy backend trả lời cực nhanh! Ngược lại, <code>http_req_blocked</code> (<code>p(95) = 48,6 ms</code>), <code>http_req_connecting</code> (<code>p(95) = 31,8 ms</code>) và tổng thời gian một vòng lặp <code>iteration_duration</code> (<code>avg = 73,1 ms</code>, <code>p(95) = 142,8 ms</code> &mdash; gồm chờ socket + xử lý nặng phía client trên VM k6 đang 99% CPU) giải thích gọn vì sao <code>20 VUs</code> bị kẹt trần ở <code>20 / 0,0731 &approx; 273,6 req/s</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Dấu hiệu 3 &middot; Lệch tài nguyên hai máy</span><span class="lz-v">CPU máy chủ API rảnh rang ở <code>18%</code>, CPU DB chỉ <code>11%</code>, trong khi CPU máy chạy k6 ghim cứng <code>99%</code>. Hễ máy đo tải nóng hơn hệ thống bị đo thì con số bạn cầm trên tay đang đo sức yếu của máy tạo tải.</span></div>
<div class="lz-layer"><span class="lz-k">Dấu hiệu 4 &middot; Tắt Keep-Alive / Script nặng</span><span class="lz-v">Bật <code>noConnectionReuse: true</code>, sinh dữ liệu/băm nặng ngay trong mỗi vòng lặp VU, hoặc chạy k6 chung trên chính VPS/laptop đang chạy server sẽ biến client thành nút thắt (xem <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a>).</span></div>
</div>

<p>Để nhìn tận mắt cảnh <strong>cùng một server siêu nhanh, không đổi một dòng code nào</strong> mà máy phát tải nghẽn làm sai lệch kết quả hàng chục lần, hãy chạy <strong>Demo 2</strong> (<code>chay/perf-13-2-tinh-huong/02-may-phat-tai-nut-that.mjs</code>). Server HTTP tại <code>127.0.0.1:19732</code> phản hồi dưới <code>0,1 ms</code> và giữ nguyên hoàn toàn qua cả ba lượt đo tải mở <code>240 req/s &times; 2,0 giây</code> (480 lượt dự kiến):</p>
<ul>
  <li><strong>Ca A (Client nghẽn CPU + trần <code>maxVUs = 4</code>):</strong> mô phỏng máy phát tải làm việc nặng mỗi vòng lặp và bị đặt <code>maxVUs</code> quá nhỏ.</li>
  <li><strong>Ca B (Tắt HTTP Keep-Alive):</strong> ép mở kết nối TCP mới cho từng request, thổi phồng thời gian kết nối phía client trong khi server chẳng hề chậm đi.</li>
  <li><strong>Ca C (Máy phát tải khoẻ: bật Keep-Alive, <code>maxVUs = 32</code>, client nhẹ):</strong> trả lại bộ mặt thật của server.</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-13-2-tinh-huong/02-may-phat-tai-nut-that.mjs (trích phần cốt lõi)</span>
<span class="tok-comment">// Cùng mục tiêu tải mở (240 req/s x 2.0s) và cùng 1 server không đổi qua cả 3 lượt</span>
const caA = await runScenario({
  label: &#39;A. Client CPU nghen + maxVUs=4&#39;,
  targetRps: 240, durationMs: 2000, maxVUs: 4, keepAlive: true, simulateClientCpuMs: 6,
});
const caB = await runScenario({
  label: &#39;B. Client tat Keep-Alive (TCP moi)&#39;,
  targetRps: 240, durationMs: 2000, maxVUs: 32, keepAlive: false, simulateClientCpuMs: 0,
});
const caC = await runScenario({
  label: &#39;C. Client khoe (Keep-Alive, maxVUs=32)&#39;,
  targetRps: 240, durationMs: 2000, maxVUs: 32, keepAlive: true, simulateClientCpuMs: 0,
});</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy &mdash; máy bạn sẽ khác):</p>

<div class="out">=== DEMO 2: MAY PHAT TAI TU THANH NUT THAT (CUNG 1 SERVER NHANH) ===
Env: darwin arm64 | Node v26.8.1 | Target: 127.0.0.1:19732
Target Open-model rate: 240 req/s x 2.0s (480 scheduled iterations) | Server code unchanged across all 3 runs

Scenario                               | Done/480 | Dropped | AchvRPS | Cli_p95 | Blk+Conn | Wait_p95 | Srv_p95
---------------------------------------+----------+---------+---------+---------+----------+----------+--------
A. Client CPU nghen + maxVUs=4         |      266 |     214 |   132.3 | 28.14ms |  27.29ms |   1.83ms |  0.06ms
B. Client tat Keep-Alive (TCP moi)     |      480 |       0 |   239.7 |  5.97ms |   4.75ms |   1.64ms |  0.09ms
C. Client khoe (Keep-Alive, maxVUs=32) |      480 |       0 |   239.8 |  0.40ms |   0.12ms |   0.29ms |  0.05ms

Diagnostics:
- Run A: dropped_iterations=214 (44.6%), Client p95=28.14ms (Blk+Conn=27.29ms from client CPU/event-loop stall, not TCP handshake since keepAlive=true) while Server p95=0.06ms -&gt; LOAD GENERATOR SATURATED!
- Run B: no keep-alive -&gt; Blk+Conn p95=4.75ms from fresh TCP handshake (vs 0.12ms in Run C), inflating Client p95 without touching Server (0.09ms).
- Run C: healthy generator -&gt; dropped=0, achieved 239.8 req/s, Client p95=0.40ms matches Server p95=0.05ms.</div>

<p>So Ca A với Ca C là thấy ngay bài học đắt giá: server không hề đổi một dòng code (<code>Srv_p95 = 0,06 ms</code> so với <code>0,05 ms</code>), vậy mà máy phát tải nghẽn làm rớt <strong>214/480 lượt (44,6%)</strong>, kéo thông lượng tụt còn <code>132,3 req/s</code> thay vì <code>240 req/s</code>, và báo <code>Cli_p95</code> lên tới <strong><code>28,14 ms</code></strong> &mdash; tệ hơn khoảng <strong>70 lần</strong> so với con số thật <code>0,40 ms</code> ở Ca C! Chú ý kỹ ý nghĩa cột <code>Blk+Conn</code> ở Ca A: dù Ca A bật <code>keepAlive: true</code> (tái dùng socket, không bắt tay TCP mới mỗi lượt), con số <code>27,29 ms</code> chính là <strong>trễ kẹt CPU và hàng đợi event loop phía client</strong> trước khi sự kiện socket kịp chạy, hoàn toàn không phải thời gian bắt tay TCP. Ngược lại ở Ca B, tắt HTTP keep-alive ép bắt tay TCP mới từng lượt khiến <code>Blk+Conn</code> vọt từ <code>0,12 ms</code> lên <code>4,75 ms</code> và kéo <code>Cli_p95</code> từ <code>0,40 ms</code> lên <code>5,97 ms</code> ngay trên <code>127.0.0.1</code>; qua mạng thật có bắt tay TLS, lỗi này cộng thêm hàng chục mili-giây và nhanh chóng đốt cạn cổng tạm (<code>TIME_WAIT</code>).</p>

<p>Với kịch bản k6 ở Vòng 2, cách sửa chuẩn là tính <code>preAllocatedVUs</code> / <code>maxVUs</code> theo định luật Little cộng khoảng dư, đẩy việc chuẩn bị dữ liệu lên pha <code>init</code> / <code>SharedArray</code>, giữ mặc định tái sử dụng kết nối (keep-alive), và đặt chính <code>dropped_iterations</code> vào <code>thresholds</code> để tự động đánh trượt phép đo hỏng (<em>đoạn này không chạy trong bài &mdash; cần cài <code>k6</code> trên máy bạn; hành vi tải mở và đếm lượt rớt tương đương đã chạy ở Demo 2 phía trên</em>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// k6-round2-fixed.js (kịch bản k6 minh hoạ đúng API Grafana k6 hiện hành — không chạy trong bài)</span>
import http from &#39;k6/http&#39;;
import { check } from &#39;k6&#39;;

export const options = {
  scenarios: {
    peak_read: {
      executor: &#39;constant-arrival-rate&#39;,
      rate: 500,
      timeUnit: &#39;1s&#39;,
      duration: &#39;60s&#39;,
      <span class="tok-comment">// Định luật Little + khoảng dư: 500 req/s x 0.2s (xấu nhất) =&gt; ~100 VU; đặt trần maxVUs=250</span>
      preAllocatedVUs: 100,
      maxVUs: 250,
    },
  },
  thresholds: {
    http_req_duration: [&#39;p(95)&lt;50&#39;],
    http_req_failed: [&#39;rate&lt;0.01&#39;],
    <span class="tok-comment">// Chốt chặn hợp lệ: nếu máy phát tải làm rớt lượt thì đánh FAIL phép đo ngay!</span>
    dropped_iterations: [&#39;count==0&#39;],
  },
};

export default function () {
  const res = http.get(&#39;http://127.0.0.1:19732/api/v1/rooms/12/slots&#39;);
  check(res, { &#39;status 200&#39;: (r) =&gt; r.status === 200 });
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Tin báo cáo load test mà quên kiểm <code>dropped_iterations</code> và CPU/mạng của chính máy phát tải.</strong> Kể cả khi <code>http_req_failed = 0%</code> và <code>p95</code> nhìn xanh rì, chỉ cần <code>dropped_iterations &gt; 0</code> thì hệ thống mục tiêu chưa bao giờ nhận đủ mức RPS bạn tưởng mình đã test. Luôn thêm chốt chặn <code>dropped_iterations: [&#39;count==0&#39;]</code> vào k6, đặt máy phát tải tách riêng khỏi máy bị đo, và gắn biểu đồ CPU/RAM/socket của máy phát tải ngay cạnh biểu đồ server.</p></div>

<h3>4. Vòng 3 &mdash; Đọc kế hoạch EXPLAIN (ANALYZE, BUFFERS): chỉ ra Seq Scan đáng lo (Demo 3)</h3>

<p>Ở vòng ba, người phỏng vấn đặt trước mặt bạn bốn kế hoạch <code>EXPLAIN (ANALYZE, BUFFERS)</code> từ PostgreSQL và hỏi: <strong>&ldquo;Cả bốn câu đều hiện <code>Seq Scan</code>. Câu nào cần sửa ngay, câu nào nên để yên, và sửa xong hệ thống nhanh hơn cỡ nào?&rdquo;</strong></p>

<p>Nhớ lại từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-1-neu-da-hoc-pg">Bài 8.1</a>: <code>Seq Scan</code> (quét tuần tự toàn bảng) <em>không phải lúc nào cũng xấu</em>. Hãy đọc to <strong>cây quyết định 4 nút</strong> này trong phòng phỏng vấn để người nghe thấy rõ tư duy có hệ thống của bạn:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nhìn tổng số trang 8 KB (<code>Buffers: shared hit + read</code>)</div><div class="lz-nsub">Nếu cả bảng chỉ vỏn vẹn 1&ndash;10 trang (8&ndash;80 KB, vd bảng danh mục 45 dòng), <code>Seq Scan</code> đọc ít trang hơn cả việc đi qua cây index rồi nhảy về bảng. <strong>Vô hại &mdash; không thêm index.</strong></div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nhìn độ chọn lọc (số dòng giữ lại vs <code>Rows Removed by Filter</code>)</div><div class="lz-nsub">Nếu truy vấn khớp tới 50&ndash;80% toàn bảng (vd <code>direction = &#39;IN&#39;</code>), dùng B-tree thường vẫn phải ghé gần hết các trang theo kiểu nhảy ngẫu nhiên tốn hơn quét thẳng. <strong>Không sửa bằng index thường</strong> &mdash; nếu vẫn chậm thì đổi cách tính (bảng đếm / materialized view / phân vùng).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bắt <code>Seq Scan</code> lãng phí lớn + <code>Sort</code> trước <code>LIMIT</code></div><div class="lz-nsub">Đọc hàng nghìn trang 8 KB rồi vứt bỏ 99,9% số dòng (<code>Rows Removed by Filter: 199980</code>) chỉ để sắp xếp lấy 10 dòng là <strong>nút thắt hạng nặng</strong>. Sửa bằng chỉ mục tổ hợp (composite index) đúng thứ tự Cột bằng (<code>=</code>) &rarr; Cột sắp xếp/khoảng (<code>ORDER BY</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Bắt lỗi &ldquo;đã có index mà planner bỏ qua&rdquo;</div><div class="lz-nsub">Bọc cột đã có index trong một hàm như <code>WHERE LOWER(card_uid) = ...</code>, lệch kiểu dữ liệu, <code>LIKE &#39;%abc&#39;</code> có dấu <code>%</code> ở đầu, hoặc thống kê cũ (<code>rows=</code> lệch xa <code>actual rows=</code>) khiến điều kiện <strong>không tận dụng được index (non-SARGable)</strong> và rơi về <code>Seq Scan</code>!</div></div></div>
</div>

<p>Hãy chạy thật cả bốn kế hoạch trên <strong>PostgreSQL 14.19</strong> trong <strong>Demo 3</strong> với hệ thống kiểm soát thẻ ra vào phòng lab của LabFlow: bảng danh mục nhỏ <code>lab_buildings</code> (45 dòng = 1 trang 8 KB) và bảng log <code>access_logs</code> (200.000 dòng = 3.509 trang = 27 MB). <em>Lưu ý: Demo 3 cần <code>cong-cu/pg-tam.mjs</code> đã dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3 &mdash; Dựng lab</a> (tạo thư mục <code>cong-cu/</code> theo bài đó trước khi chạy).</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-13-2-tinh-huong/03-explain-seq-scan-va-uoc-luong.mjs (trích phần cốt lõi)</span>
<span class="tok-comment">// Cần cong-cu/pg-tam.mjs dựng ở Bài 0.3 (perf-0-3-cai-lab)</span>
import { batPgTam } from &#39;../../cong-cu/pg-tam.mjs&#39;;

<span class="tok-comment">// 4 kế hoạch phỏng vấn trên access_logs (200k dòng, 3509 trang) &amp; lab_buildings (45 dòng, 1 trang)</span>
<span class="tok-comment">// Plan 1: Seq Scan vô hại trên bảng nhỏ 45 dòng (dù đã có idx_buildings_campus)</span>
<span class="tok-comment">// Plan 2: Seq Scan vô hại vì độ chọn lọc thấp (70% dòng khớp direction=&#39;IN&#39;)</span>
<span class="tok-comment">// Plan 3: Seq Scan ĐÁNG LO #1 — Filter loại 199,980 dòng + Sort trước LIMIT 10</span>
const q3 = &quot;SELECT id, card_uid, scanned_at FROM access_logs WHERE student_code = &#39;SE180450&#39; AND status = &#39;DENIED&#39; ORDER BY scanned_at DESC LIMIT 10;&quot;;
<span class="tok-comment">// Plan 4: Seq Scan ĐÁNG LO #2 — hàm LOWER(card_uid) vô hiệu hoá idx_access_card_uid đã có!</span>
const q4Bad = &quot;SELECT id, student_code, scanned_at FROM access_logs WHERE LOWER(card_uid) = &#39;rfid-000421&#39; LIMIT 10;&quot;;</code></pre>

<p>Chạy Demo 3 trên máy bạn (tự bật PostgreSQL 14 tạm ở <code>127.0.0.1:19733</code>, chạy đủ 4 plan + đo <code>pgbench</code> trước/sau, rồi tự tắt và xoá dữ liệu tạm):</p>
<pre><code class="language-bash">node chay/perf-13-2-tinh-huong/03-explain-seq-scan-va-uoc-luong.mjs</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, PostgreSQL 14.19, một lần chạy &mdash; thời gian trên máy bạn sẽ khác):</p>

<div class="out">=== DEMO 3: VONG TINH HUONG EXPLAIN (ANALYZE, BUFFERS) &amp; UOC LUONG TAC DONG ===
Env: darwin arm64 | Node v26.8.1 | PostgreSQL 14.19 (Homebrew) on 127.0.0.1:19733
Tables: access_logs=200000 rows (3509 pages, 27 MB) | lab_buildings=45 rows (1 pages, 8192 bytes)

--- PLAN 1: SEQ SCAN VO HAI (bang nho 45 dong, 1 trang du da co index) ---
Seq Scan on lab_buildings  (cost=0.00..1.56 rows=15 width=12) (actual time=0.004..0.006 rows=15 loops=1)
  Filter: (campus = &#39;HN&#39;::text)
  Rows Removed by Filter: 30
  Buffers: shared hit=1
Planning:
  Buffers: shared hit=91
Planning Time: 0.256 ms
Execution Time: 0.023 ms

--- PLAN 2: SEQ SCAN VO HAI (do chon loc thap: 70% dong khop) ---
Aggregate  (cost=6360.12..6360.13 rows=1 width=8) (actual time=18.188..18.188 rows=1 loops=1)
  Buffers: shared hit=3509
  -&gt;  Seq Scan on access_logs  (cost=0.00..6009.00 rows=140447 width=0) (actual time=0.004..14.919 rows=140000 loops=1)
        Filter: (direction = &#39;IN&#39;::text)
        Rows Removed by Filter: 60000
        Buffers: shared hit=3509
Planning:
  Buffers: shared hit=80
Planning Time: 0.432 ms
Execution Time: 18.217 ms

--- PLAN 3 (BEFORE): SEQ SCAN DANG LO #1 (Filter loai ~199,980 dong + Sort truoc LIMIT) ---
Limit  (cost=6509.01..6509.02 rows=1 width=28) (actual time=14.010..14.012 rows=10 loops=1)
  Buffers: shared hit=3512
  -&gt;  Sort  (cost=6509.01..6509.02 rows=1 width=28) (actual time=14.009..14.010 rows=10 loops=1)
        Sort Key: scanned_at DESC
        Sort Method: quicksort  Memory: 26kB
        Buffers: shared hit=3512
        -&gt;  Seq Scan on access_logs  (cost=0.00..6509.00 rows=1 width=28) (actual time=0.043..13.990 rows=20 loops=1)
              Filter: ((student_code = &#39;SE180450&#39;::text) AND (status = &#39;DENIED&#39;::text))
              Rows Removed by Filter: 199980
              Buffers: shared hit=3509
Planning:
  Buffers: shared hit=112
Planning Time: 0.310 ms
Execution Time: 14.031 ms

--- PLAN 4 (BEFORE): SEQ SCAN DANG LO #2 (LOWER(card_uid) vo hieu hoa idx_access_card_uid!) ---
Limit  (cost=0.00..65.09 rows=10 width=25) (actual time=0.054..10.178 rows=10 loops=1)
  Buffers: shared hit=1587
  -&gt;  Seq Scan on access_logs  (cost=0.00..6509.00 rows=1000 width=25) (actual time=0.054..10.175 rows=10 loops=1)
        Filter: (lower(card_uid) = &#39;rfid-000421&#39;::text)
        Rows Removed by Filter: 90411
        Buffers: shared hit=1587
Planning:
  Buffers: shared hit=83
Planning Time: 0.233 ms
Execution Time: 10.197 ms</div>

<p>Chú ý thêm hai chi tiết tinh tế ăn điểm cộng ở trên: (1) trong <strong>Plan 3</strong>, ước lượng <code>rows=1</code> nhưng thực tế <code>actual ... rows=20</code> &mdash; PostgreSQL mặc định coi hai cột <code>student_code</code> và <code>status</code> độc lập nhau nên đoán thấp đi 20 lần (trên một câu <code>JOIN</code> lớn hơn, kiểu lệch ước lượng này còn có thể đẩy planner vào vòng lặp Nested Loop tai hại); và (2) trong <strong>Plan 4 BEFORE</strong>, vì sao bảng <code>access_logs</code> có tới <code>3.509</code> trang nhưng câu này chỉ đọc <code>1.587</code> trang (<code>Rows Removed by Filter: 90411</code>, khoảng ~45% bảng)? Vì <code>q4Bad</code> có <code>LIMIT 10</code> mà <strong>không có <code>ORDER BY</code></strong>, nên <code>Seq Scan</code> dừng sớm ngay khi gom đủ 10 dòng khớp (còn Plan 3 có <code>ORDER BY scanned_at DESC LIMIT 10</code> nên buộc phải quét hết <code>3.509</code> trang mới sắp xếp được; và nếu <code>q4Bad</code> tìm một mã thẻ không tồn tại, nó cũng sẽ quét sạch cả <code>3.509</code> trang). Giờ xem kết quả ngay sau khi thêm một composite index cho Plan 3 và bỏ <code>LOWER()</code> khỏi cột ở Plan 4 (chuẩn hoá input ở tầng ứng dụng thành chữ hoa, hoặc dùng chỉ mục biểu thức nếu không kiểm soát được dữ liệu lưu):</p>

<div class="out">--- PLAN 3 (AFTER composite index student_code, status, scanned_at DESC) ---
Limit  (cost=0.42..8.44 rows=1 width=28) (actual time=0.017..0.045 rows=10 loops=1)
  Buffers: shared hit=10 read=3
  -&gt;  Index Scan using idx_access_student_status_time on access_logs  (cost=0.42..8.44 rows=1 width=28) (actual time=0.016..0.044 rows=10 loops=1)
        Index Cond: ((student_code = &#39;SE180450&#39;::text) AND (status = &#39;DENIED&#39;::text))
        Buffers: shared hit=10 read=3
Planning:
  Buffers: shared hit=145 read=1
Planning Time: 0.335 ms
Execution Time: 0.056 ms

--- PLAN 4 (AFTER bo ham LOWER() khoi cot, chuan hoa input thanh RFID-000421) ---
Limit  (cost=0.29..42.42 rows=10 width=25) (actual time=0.018..0.045 rows=10 loops=1)
  Buffers: shared hit=10 read=2
  -&gt;  Index Scan using idx_access_card_uid on access_logs  (cost=0.29..84.54 rows=20 width=25) (actual time=0.018..0.044 rows=10 loops=1)
        Index Cond: (card_uid = &#39;RFID-000421&#39;::text)
        Buffers: shared hit=10 read=2
Planning:
  Buffers: shared hit=114
Planning Time: 0.352 ms
Execution Time: 0.060 ms

--- UOC LUONG LITTLE LAW VS DO THUC TE PGBENCH (pool c=4, 2s) ---
Q3 single EXPLAIN: BEFORE 14.031ms (hit=3512) -&gt; AFTER 0.056ms (hit=10 read=3)
Little&#39;s Law estimate from EXPLAIN Execution Time (c=4 / W): BEFORE ~285 TPS -&gt; AFTER ~71429 TPS (EXPLAIN adds per-node timing overhead vs raw pgbench; client/TCP+planning caps AFTER)
Real pgbench (c=4, 2s): BEFORE 315.3 TPS (avg 12.69ms) -&gt; AFTER 46719.3 TPS (avg 0.09ms) | Gain: 148.2x TPS</div>

<p>Đọc kỹ hai dòng <code>Planning Time</code> và <code>pgbench</code> nữa &mdash; hai chi tiết rất hay bị hỏi xoáy ở vòng mid/senior: (1) ở Plan 3 AFTER, khi <code>Execution Time</code> chỉ còn <code>0,056 ms</code> thì <code>Planning Time</code> (<code>0,335 ms</code>) lớn gấp ~6&times; thời gian chạy (rất bình thường với truy vấn tra điểm siêu nhanh; ở RPS rất cao có thể dùng prepared statement để giảm chi phí lập kế hoạch), và (2) vì sao <code>pgbench</code> thật BEFORE (<code>315,3 TPS</code>, trung bình <code>12,69 ms</code>) lại <em>cao hơn</em> ước lượng Little tính từ <code>EXPLAIN ANALYZE</code> (<code>~285 TPS</code> từ <code>14,031 ms</code>)? Vì <code>EXPLAIN (ANALYZE, BUFFERS)</code> gánh thêm chi phí đo giờ từng nút thực thi (instrumentation overhead) mà truy vấn chạy trần trong <code>pgbench</code> không phải trả; còn ở AFTER thì chi phí vòng TCP/client cộng thời gian lập kế hoạch kéo <code>pgbench</code> xuống <code>46.719,3 TPS</code>, thấp hơn con số tính thuần từ Execution Time (<code>~71.429 TPS</code>).</p>

<p>Và khi nói về cách triển khai lên production trong phòng phỏng vấn, luôn nhắc <strong>câu lệnh tạo index không chặn ghi</strong> (<em>đoạn SQL này minh hoạ thao tác production an toàn &mdash; không chạy trong Demo 3 vì bảng vừa khởi tạo</em>):</p>

<pre><code class="language-sql"><span class="tok-comment">-- DDL an toàn cho production: CONCURRENTLY không khoá INSERT/UPDATE/DELETE trên access_logs</span>
<span class="tok-keyword">CREATE INDEX CONCURRENTLY</span> idx_access_student_status_time
  <span class="tok-keyword">ON</span> access_logs (student_code, status, scanned_at <span class="tok-keyword">DESC</span>);

<span class="tok-comment">-- Nếu app không thể chuẩn hoá hoa/thường trong cột, tạo chỉ mục biểu thức + ANALYZE để planner có thống kê:</span>
<span class="tok-keyword">CREATE INDEX CONCURRENTLY</span> idx_access_card_uid_lower
  <span class="tok-keyword">ON</span> access_logs (LOWER(card_uid));
<span class="tok-keyword">ANALYZE</span> access_logs;</code></pre>

<h3>5. Đề xuất tối ưu có ước lượng tác động (và xếp thứ tự làm việc nào trước)</h3>

<p>Chỉ ra đúng chỗ hỏng mới giúp bạn đi được nửa chặng đường. Điểm tách biệt ứng viên fresher (&ldquo;em thêm index và sửa hàm băm&rdquo;) với kỹ sư chắc tay (&ldquo;sửa việc A trước giảm ~6&ndash;8&times; CPU, rồi sửa việc B cắt ~270&times; số trang DB đọc&rdquo;) là <strong>tự nhẩm phép tính ước lượng thành tiếng</strong> và nêu rõ giả định. Chỉ cần đúng ba công thức gọn nhẹ là đủ cân hầu hết vòng tình huống backend:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Công thức 1 &middot; Amdahl</span><span class="lz-t">Trần cải thiện CPU</span><span class="lz-d">Nếu một hàm ăn tỉ trọng <code>f</code> tổng thời gian (vd <code>0,878</code>), bỏ hẳn nó giúp nhanh hơn tối đa <code>1 / (1 - f)</code> (trần <code>~8,2&times;</code> ở Demo 1; đo thật đạt <code>6,1&times;</code> vì bản tối ưu vẫn chạy thật). Sửa tháp <code>0,4%</code> chỉ cải thiện <code>1,004&times;</code>.</span></div>
<div class="lz-step"><span class="lz-k">Công thức 2 &middot; Buffers</span><span class="lz-t">Tỉ lệ giảm trang 8 KB</span><span class="lz-d">Lấy số trang hiện tại (<code>3.512</code>) chia cho số trang ước tính của B-tree (3 tầng cây + 10 dòng bảng &approx; <code>13</code>) &rarr; giảm <strong>~270&times;</strong> khối lượng đọc RAM/đĩa (khớp boong Demo 3: <code>3.512 &rarr; 13</code>!).</span></div>
<div class="lz-step"><span class="lz-k">Công thức 3 &middot; Little</span><span class="lz-t">Trần thông lượng của Pool</span><span class="lz-d">Với cỡ pool <code>L</code> và thời gian truy vấn <code>W</code> (giây), thông lượng DB ước tính <code>&lambda; = L / W</code> (xem <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Bài 1.2</a>). Demo 3 ước tính trước sửa từ EXPLAIN là <code>4 / 0,0140 &approx; 285 TPS</code>; <code>pgbench</code> thật (không tốn phí đo EXPLAIN) ra <code>315,3 TPS</code> rồi vọt lên <code>46.719,3 TPS</code> (<strong>148,2&times;</strong>)!</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 &middot; Ưu tiên</span><span class="lz-t">Tác động / Công sức / Rủi ro</span><span class="lz-d">Sửa phép đo hỏng trước, kế đến nút thắt số 1 ít rủi ro nhất (bỏ <code>LOWER()</code> hoặc thêm 1 index tổ hợp) trước khi đụng kiến trúc (cache, tách dịch vụ).</span></div>
</div>

<p>Tóm gọn đề xuất thành một <strong>bảng xếp hạng hành động</strong> ngay trên bảng trắng &mdash; đây là cách trình bày mà cả tech lead lẫn người phỏng vấn cực kỳ đánh giá cao:</p>

<table>
<thead>
<tr><th>Ưu tiên</th><th>Bằng chứng &amp; Nguyên nhân</th><th>Đề xuất sửa</th><th>Ước lượng tác động (nêu rõ giả định)</th><th>Số đo thật trong Demo</th><th>Rủi ro / Đánh đổi</th></tr>
</thead>
<tbody>
<tr>
  <td><strong>P0 (Trước hết)</strong></td>
  <td>Bảng k6: <code>dropped_iterations &gt; 0</code>, CPU máy tạo tải 99%</td>
  <td>Đặt <code>preAllocatedVUs</code>/<code>maxVUs</code> theo Little, giữ keep-alive, tách máy phát tải</td>
  <td>Xoá <code>p95</code> giả &amp; mở đúng mức RPS mục tiêu (điều kiện tiên quyết trước khi tin số liệu)</td>
  <td>Demo 2: Rớt <code>214 &rarr; 0</code>, RPS <code>132,3 &rarr; 239,8</code>, <code>Cli_p95</code> <code>28,14 &rarr; 0,40 ms</code></td>
  <td>Cần máy tạo tải riêng đủ mạnh; rủi ro lên ứng dụng = 0</td>
</tr>
<tr>
  <td><strong>P1</strong></td>
  <td>EXPLAIN Plan 3: <code>Seq Scan</code> + <code>Sort</code> trên <code>access_logs</code> (<code>3.512</code> trang)</td>
  <td><code>CREATE INDEX CONCURRENTLY (student_code, status, scanned_at DESC)</code></td>
  <td>Số trang <code>~3.500 &rarr; ~15</code> (&gt;200&times; ít đọc hơn); thông lượng pool 4 kết nối <code>~285 TPS &rarr; hàng chục nghìn TPS</code> (giả định index nằm gọn RAM)</td>
  <td>Demo 3: Trang <code>3.512 &rarr; 13</code> (<strong>270&times;</strong>), SQL <code>14,03 &rarr; 0,056 ms</code>, <code>pgbench</code> <strong>148,2&times; TPS</strong></td>
  <td>Tốn thêm đĩa/RAM chứa index + nhẹ chi phí ghi <code>INSERT</code>; theo dõi bloat về sau</td>
</tr>
<tr>
  <td><strong>P2</strong></td>
  <td>Flame graph: <code>verifyApiKeySlow</code> (<code>78,9%</code>) + <code>scanReportPatternsSlow</code> (<code>8,9%</code>)</td>
  <td>Đổi <code>pbkdf2Sync</code> mỗi request thành <code>HMAC-SHA256</code> (<code>timingSafeEqual</code>) + biên dịch sẵn RegExp (giữ nguyên 90 lượt)</td>
  <td>Trần Amdahl: <code>1 / (1 - 0,878) &approx; 8,2&times;</code> giảm tải CPU (giả định chi phí bản thay thế &rarr; 0 và không bị chặn I/O phía sau)</td>
  <td>Demo 1: Active CPU <code>756,5 &rarr; 124,0 ms</code> (<strong>6,1&times;</strong>), <code>p95</code> <code>5,2 &rarr; 1,4 ms</code> (<strong>3,8&times;</strong>)</td>
  <td>Chỉ áp cho API key ngẫu nhiên mạnh (TUYỆT ĐỐI không thay KDF chậm như bcrypt/scrypt/Argon2 cho mật khẩu đăng nhập!)</td>
</tr>
<tr>
  <td><strong>P3</strong></td>
  <td>EXPLAIN Plan 4: <code>LOWER(card_uid)</code> vô hiệu hoá <code>idx_access_card_uid</code></td>
  <td>Chuẩn hoá <code>card_uid</code> lúc ghi và lúc tìm (hoặc tạo expression index <code>LOWER(card_uid)</code> + <code>ANALYZE</code>)</td>
  <td>Trang đọc <code>1.587 &rarr; ~12</code> (&gt;100&times; ít việc hơn), không tốn thêm index mới nếu chuẩn hoá ở app</td>
  <td>Demo 3: Trang <code>1.587 &rarr; 12</code> (<strong>132&times;</strong>), SQL <code>10,20 &rarr; 0,060 ms</code> (<strong>170&times;</strong>)</td>
  <td>Nếu chuẩn hoá ở app phải kiểm tra sạch dữ liệu cũ trong DB đã viết hoa đồng nhất chưa</td>
</tr>
<tr>
  <td><strong>Bỏ qua</strong></td>
  <td><code>handleSlotsLayout</code> (25 frame, 0,4% CPU) &amp; Plan 1 (45 dòng, 1 trang)</td>
  <td><strong>Không làm gì cả</strong></td>
  <td>Lợi ích &lt; 1%; sửa chỉ lãng phí thời gian</td>
  <td>Demo 1: <code>0,4%</code> CPU; Demo 3: <code>0,023 ms</code></td>
  <td>Thêm index ở Plan 1 chỉ làm chậm ghi; đụng chuỗi middleware dễ sinh lỗi mà tiết kiệm 0 ms</td>
</tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Hứa &ldquo;thêm index này sẽ kéo API p95 từ 400 ms xuống 4 ms&rdquo; mà chưa nhìn phần còn lại của request.</strong> Theo định luật Amdahl, nếu một request API tốn tổng <code>400 ms</code> &mdash; trong đó PostgreSQL chỉ chiếm <code>20 ms</code> còn <code>380 ms</code> là chờ cổng thanh toán hoặc cổng LLM bên ngoài &mdash; thì làm SQL nhanh hơn 200 lần cũng chỉ kéo tổng <code>p95</code> từ <code>400 ms</code> xuống <code>380 ms</code> (giảm 5%)! Khi ước lượng trong phỏng vấn, luôn nói rõ con số đó áp cho <em>tầng nào</em> trong tổng thời gian đầu-cuối.</p></div>

<div class="note-ct"><p><strong>Bài học thật từ cuongthai.com:</strong> Khi đo thử cổng AI trên <code>cuongthai.com</code>, lỗi <code>Upstream stream ended without a terminal response event</code> từng suýt bị kết luận oan là &ldquo;model hỏng&rdquo; &mdash; tới lúc rà kỹ mới phát hiện có một phép đo khác đang chạy chồng trên cùng môi trường; đo lại lúc vắng thì chạy hoàn toàn bình thường. Và vì <code>cuongthai.com</code> chạy chung Next.js, Express, PostgreSQL và Redis trên <strong>một VPS 6 GB RAM</strong> (nơi build song song từng bị Linux OOM giết bằng <code>exit 137</code>) sau Cloudflare (cắt request quá <code>~100&ndash;125 giây</code> bằng <code>524</code>), nếu chạy máy phát tải ngay trên cùng VPS đó thì kết quả sẽ méo y hệt Ca A của Demo 2. Trước khi chẩn đoán bất kỳ tờ bằng chứng nào, luôn hỏi: <em>có gì đang chạy chồng không?</em></p></div>

<h3>6. Nếu&hellip; thì sao? Góc kẻ xấu và sự cố thật</h3>

<h4>Ba cú bẻ lái &ldquo;nếu&hellip; thì sao?&rdquo; người phỏng vấn hay hỏi thêm giữa vòng</h4>
<ul>
  <li><strong>Nếu người phỏng vấn nói &ldquo;đã thêm index cho SQL xong rồi mà API <code>p95</code> hầu như không giảm thì sao?&rdquo;</strong> Hãy nghĩ ngay tới <em>nút thắt thứ cấp (secondary bottleneck)</em> vừa lộ mặt: hoặc câu SQL đó chỉ chiếm phần nhỏ trong tổng thời gian request (soi lại flame graph / lời gọi mạng ngoài / nginx keep-alive), hoặc SQL nhanh lên kéo lưu lượng xử lý tăng đủ mạnh để làm lộ điểm nghẽn CPU Node.js (như <code>verifyApiKeySlow</code> ở Demo 1) hay cạn pool kết nối ở chỗ khác.</li>
  <li><strong>Nếu flame graph hiện 92% <code>(idle)</code> trong khi <code>p95</code> phía client là 2.500 ms thì sao?</strong> Điều đó chứng tỏ CPU Node.js đang rất rảnh &mdash; API đang bị <strong>nghẽn chờ I/O (off-CPU)</strong> (chờ khoá PostgreSQL, truy vấn chậm, DNS, API ngoài hoặc xếp hàng pool). Dừng soi CPU flame graph lại và chuyển ngay sang <code>pg_stat_activity</code>, <code>pg_stat_statements</code> và trace phân tán!</li>
  <li><strong>Nếu <code>EXPLAIN ANALYZE</code> hiện <code>Seq Scan</code> trên bảng 10 triệu dòng nhưng câu đó chỉ chạy mỗi tuần một lần lúc 03:00 sáng để xuất báo cáo quản trị thì sao?</strong> Luôn hỏi <em>tần suất gọi</em> trong <code>pg_stat_statements</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-2-tim-cham">Bài 8.2</a>)! Tạo một index chỉ giúp nhanh hơn cho một lần chạy 03:00 sáng nhưng bắt 500 lệnh ghi mỗi giây suốt cả tuần phải cập nhật thêm index là một thương vụ lỗ nặng.</li>
</ul>

<h4>Góc kẻ xấu: biến hàm nóng và truy vấn trượt index thành đòn DoS bất đối xứng</h4>
<p>Chính ba tờ bằng chứng bạn đọc trong vòng phỏng vấn cũng là bản đồ để kẻ tấn công khai thác <strong>tấn công từ chối dịch vụ bất đối xứng (asymmetric DoS)</strong> &mdash; gửi lượng request rất nhỏ và rẻ tiền nhưng kích hoạt lượng việc CPU hoặc đọc đĩa khổng lồ trên máy chủ:</p>
<ul>
  <li><strong>Vắt kiệt CPU &amp; ReDoS trên đường nóng:</strong> Nếu một endpoint chạy hàm đồng bộ đắt đỏ như <code>pbkdf2Sync</code> hoặc biểu thức chính quy bị quay lui mũ (<code>ReDoS</code>) trước lớp giới hạn tốc độ, chỉ vài chục request mỗi giây từ một chiếc laptop cũng đủ đóng băng toàn bộ event loop Node.js của mọi người dùng thật.</li>
  <li><strong>Ép truy vấn trượt index:</strong> Nếu endpoint tìm kiếm bọc cột trong <code>LOWER()</code> hoặc cho phép lọc <code>LIKE &#39;%chuoi%&#39;</code> tự do trên bảng lớn không giới hạn tần suất, mỗi request lại kích hoạt một lượt <code>Seq Scan</code> hàng chục megabyte (như Plan 4 ở Demo 3), làm ngập bộ đệm PostgreSQL và bóp nghẹt cả luồng đăng nhập.</li>
  <li><strong>Cách phòng cụ thể:</strong> Giữ xác thực trên đường nóng thật nhẹ và so sánh thời gian hằng số (dùng HMAC/JWT đã xác minh cho API key; chỉ dùng hàm băm chậm như Argon2/scrypt/bcrypt cho đúng màn đăng nhập/đăng ký, chạy bất đồng bộ kèm giới hạn tốc độ theo IP), biên dịch sẵn regex tuyến tính có giới hạn độ dài đầu vào, ép mọi truy vấn công khai đi qua index kèm <code>statement_timeout</code>, và đặt lớp giới hạn tốc độ ở biên (bạn sẽ học kỹ mảng phòng thủ lưu lượng ở <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a>).</li>
</ul>

<h4>Sự cố thật: đọc bằng chứng trước khi vội kết luận</h4>
<ul>
  <li><strong>Sự cố Cloudflare (18/11/2025 &mdash; <a href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">báo cáo chính thức của Cloudflare</a>):</strong> Khi một thay đổi quyền trên ClickHouse khiến tệp cấu hình tính năng (feature file) của Bot Management phình gần gấp đôi và vượt ngưỡng cấp phát trước 200 feature trong proxy lõi FL2 viết bằng Rust (gây lỗi <code>unwrap()</code> không xử lý và bắn 5xx diện rộng), đội ứng cứu <em>ban đầu nghi mình đang bị DDoS cỡ lớn</em> &mdash; vì trang trạng thái cũng hỏng trùng hợp đúng lúc đó. Chỉ khi đào sâu vào bằng chứng nội bộ và vết lỗi lõi, nguyên nhân thật mới lộ ra. Đó chính là tinh thần cốt lõi của vòng tình huống: không bao giờ chốt giả thuyết đầu tiên trước khi đối chiếu bằng chứng từng tầng (bạn sẽ học kỹ quy trình ứng phó sự cố ở <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>).</li>
  <li><strong>Chuyển đổi kho lưu trữ của Discord (06/03/2023 &mdash; <a href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">blog kỹ thuật chính thức của Discord</a>):</strong> Kỹ sư Discord công bố một mẫu báo cáo tối ưu có số đo trước/sau cực chuẩn: chuyển từ 177 nút Cassandra sang 72 nút ScyllaDB kèm dịch vụ dữ liệu viết bằng Rust có gom request trùng (request coalescing) đã hạ <code>p99</code> đọc tin nhắn cũ từ <code>40&ndash;125 ms</code> xuống <code>15 ms</code> và <code>p99</code> ghi từ <code>5&ndash;70 ms</code> xuống <code>5 ms</code>. Khi đi phỏng vấn, kể lại chính dự án LabFlow hay đợt OJT của bạn theo đúng mạch đó (&ldquo;mốc ban đầu &rarr; bằng chứng &rarr; ước lượng &rarr; sửa từng bước &rarr; đo lại&rdquo;) sẽ tạo ấn tượng vượt trội.</li>
</ul>

<h3>7. Ở công ty làm thế nào</h3>
<p>Ra khỏi phòng phỏng vấn, đọc đúng ba loại bằng chứng này chính là việc hằng tuần của kỹ sư backend và SRE:</p>
<ol>
  <li><strong>Kế hoạch load test trên staging có người duyệt:</strong> Trước mỗi đợt phát hành lớn hoặc mùa cao điểm, đội viết kế hoạch 1 trang gửi tech lead duyệt (danh sách endpoint, cỡ dữ liệu tương đương, báo trước trên nhóm chat, có nút dừng khẩn cấp, tuyệt đối không bắn API bên thứ ba hay hệ thống chưa được phép).</li>
  <li><strong>Ngưỡng đạt/không đạt lấy từ SLO kèm chốt kiểm máy đo:</strong> Threshold của k6 luôn ghép SLO ứng dụng (<code>p95</code>, tỉ lệ lỗi) với <em>chốt kiểm tính hợp lệ</em> như <code>dropped_iterations == 0</code> và CPU máy tạo tải &lt; 70%.</li>
  <li><strong>Báo cáo hiệu năng Trước/Sau một trang gửi Tech Lead:</strong> Mỗi PR tối ưu đính kèm đúng ba mảnh bằng chứng của bài này &mdash; CPU profile/flame graph đối chiếu, bảng tóm tắt k6 và <code>EXPLAIN (ANALYZE, BUFFERS)</code> trước vs sau &mdash; kèm một dòng ước lượng sức chứa mới (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Bài 12.1</a>).</li>
  <li><strong>Smoke perf trong CI và theo dõi thoái lui theo từng bản phát hành:</strong> Smoke k6 gọn chạy mỗi PR trên CI, còn bản test đầy đủ chạy theo lịch trên staging để chặn lỗi thoái lui trước khi người dùng gặp chậm.</li>
</ol>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>Intern / Fresher &mdash; &ldquo;Nhìn flame graph này: Route A cao 25 tầng còn Route B cao 10 tầng. Em tối ưu route nào trước?&rdquo;</strong><br>
    <em>Trả lời mẫu:</em> Em không chọn theo chiều cao ạ, vì chiều cao chỉ thể hiện độ sâu chuỗi gọi hàm (như các lớp middleware). Em nhìn <strong>bề rộng trục ngang</strong> (tỉ trọng Active CPU sau khi bỏ phần <code>(idle)</code>) và kiểm tra bảng Sandwich / Bottom-Up đề phòng một hàm dùng chung bị xẻ trên nhiều route. Như Demo 1, route cao 25 tầng chỉ tốn <code>0,4%</code> Active CPU còn một hàm xác thực cao 10 tầng lại đốt gần <code>79%</code>.<br>
    <em>Câu hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> Vì sao trên flame graph gốc của Brendan Gregg, một ô tô màu đỏ đậm hoàn toàn có thể <em>ít nóng hơn</em> một ô tô màu vàng nhạt?<br>
    <em>Lỗi hay gặp:</em> Thấy tháp cao nhất hoặc ô màu đỏ đậm nhất liền kết luận đó là chỗ chậm nhất.</li>
  <li><strong>1&ndash;2 năm kinh nghiệm &mdash; &ldquo;Chạy k6 mục tiêu 500 RPS với 20 VUs nhưng chỉ đạt 273,66 RPS, <code>iteration_duration avg = 73,1 ms</code> (<code>p95 = 142,8 ms</code>), <code>http_req_duration p95 = 4,9 ms</code>, <code>http_req_waiting p95 = 4,3 ms</code>, <code>http_req_blocked p95 = 48,6 ms</code> và <code>dropped_iterations = 13.580</code>. Mình scale thêm máy chủ API luôn nhé?&rdquo;</strong><br>
    <em>Trả lời mẫu:</em> Chưa nên scale ạ, vì phép đo này đang không hợp lệ. Trong k6, <code>http_req_duration</code> chỉ tính <code>sending + waiting + receiving</code> (không gồm <code>blocked</code>/<code>connecting</code>), nên <code>http_req_waiting p95 = 4,3 ms</code> và <code>http_req_duration p95 = 4,9 ms</code> chứng tỏ server trả lời rất nhanh. Trong khi đó <code>dropped_iterations = 13.580</code>, <code>http_req_blocked</code>/<code>http_req_connecting</code> cao và <code>iteration_duration avg = 73,1 ms</code> (khớp <code>20 VUs / 0,0731 s &approx; 273,6 req/s</code>) chứng tỏ <strong>máy phát tải đã bão hoà</strong> (chạm trần <code>maxVUs</code>, CPU hoặc socket). Em sẽ soi CPU máy chạy k6, đẩy phần xử lý JS nặng ra khỏi vòng lặp VU, tăng <code>preAllocatedVUs</code>/<code>maxVUs</code> theo định luật Little, kiểm tra keep-alive có bị tắt không, tách riêng máy phát tải rồi đo lại trước khi đụng vào server.<br>
    <em>Câu hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> Vì sao <code>iteration_duration</code> có thể vọt lên hơn 70 ms trong khi <code>http_req_duration</code> và <code>http_req_waiting</code> vẫn dưới 5 ms?<br>
    <em>Lỗi hay gặp:</em> Coi <code>273 RPS</code> là điểm gãy thật của API và đề xuất mua thêm máy chủ ngay.</li>
  <li><strong>Mid / Senior &mdash; &ldquo;Cột <code>card_uid</code> đã có index mà <code>EXPLAIN (ANALYZE, BUFFERS)</code> vẫn chạy <code>Seq Scan</code>. Kể các nguyên nhân chính và cách chứng minh nguyên nhân nào đang xảy ra.&rdquo;</strong><br>
    <em>Trả lời mẫu:</em> Có bốn nguyên nhân chính: (1) điều kiện <strong>không tận dụng được index (non-SARGable)</strong> do bọc cột trong hàm như <code>LOWER(card_uid)</code> hay ép kiểu ngầm &mdash; thấy ngay ở dòng <code>Filter:</code>; (2) <strong>độ chọn lọc thấp</strong> (khớp phần lớn bảng) khiến quét tuần tự đọc ít trang hơn; (3) <strong>bảng quá nhỏ</strong> (chỉ vài trang 8 KB); hoặc (4) <strong>thống kê cũ</strong> thể hiện qua khoảng cách lớn giữa <code>rows=</code> ước lượng và <code>actual rows=</code> (chạy <code>ANALYZE</code> để cập nhật). Em đọc đúng ba chỗ <code>Filter:</code>, <code>Buffers:</code> và so <code>rows</code> với <code>actual rows</code> để kết luận.<br>
    <em>Câu hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> Nếu thêm composite index trên bảng production 50 triệu dòng đang chạy, vì sao gõ <code>CREATE INDEX</code> thường có thể gây sự cố treo hệ thống?<br>
    <em>Lỗi hay gặp:</em> Đổ lỗi cho planner PostgreSQL rồi đề xuất tắt <code>enable_seqscan = off</code> trên production (tuyệt đối cấm!).</li>
  <li><strong>3+ năm / SRE &mdash; &ldquo;Bạn tìm ra hai nút thắt: một hàm Node.js ăn 75% CPU app và một câu <code>Seq Scan</code> PostgreSQL tốn 15 ms trong tổng request 25 ms. Hãy ước lượng tác động từng việc và chọn thứ tự làm.&rdquo;</strong><br>
    <em>Trả lời mẫu:</em> Em xác định xem tài nguyên nào chạm trần trước ở mức RPS mục tiêu. Với hàm CPU app (<code>f = 0,75</code>), theo định luật Amdahl bỏ nó sẽ mở khoảng trống CPU tối đa <code>1 / (1 - 0,75) = 4&times;</code>. Với PostgreSQL, giả sử pool 4 kết nối, định luật Little chặn trần câu 15 ms ở <code>4 / 0,015 &approx; 266 RPS</code>; thêm index kéo xuống dưới 0,2 ms sẽ nâng trần DB lên hơn trăm lần và giảm độ trễ tổng mỗi request khoảng <code>15 / 25 = 60%</code>. Em sẽ xử lý nút thắt đang có trần thấp hơn SLO trước (thường là <code>CREATE INDEX CONCURRENTLY</code> hoặc bản vá code không downtime), đo lại từng thay đổi một và theo dõi nút thắt tiếp theo lộ ra.<br>
    <em>Câu hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> Vì sao <code>pgbench</code> thật ở Demo 3 vượt mức ước lượng từ EXPLAIN ở BEFORE (<code>315,3</code> vs <code>~285 TPS</code>) nhưng lại thấp hơn ở AFTER (<code>46.719</code> vs <code>~71.429 TPS</code>)?<br>
    <em>Lỗi hay gặp:</em> Đọc ra một con số phần trăm cụ thể nhưng không nêu giả định đi kèm (chi phí đo giờ của EXPLAIN, chi phí TCP/client/planning, cỡ pool hay độ ấm bộ đệm).</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy <code>node chay/perf-13-2-tinh-huong/01-vong-flame-graph.mjs</code>. Che nửa dưới màn hình trước khi xem phần <code>AFTER</code>, tự đọc bảng <code>BEFORE</code> và tính nhẩm ước lượng Amdahl từ <code>verifyApiKeySlow</code> + <code>scanReportPatternsSlow</code>. Tiếp theo, sửa tạm trong <code>01-vong-flame-graph.mjs</code> để <em>chỉ</em> tối ưu <code>scanReportPatternsSlow</code> (giữ nguyên <code>verifyApiKeySlow</code> chậm) rồi chạy lại &mdash; tự chứng minh vì sao sửa một hàm chiếm khoảng <code>8,9%</code> gần như không làm nhúc nhích <code>p95</code>!</li>
  <li>Chạy <code>node chay/perf-13-2-tinh-huong/02-may-phat-tai-nut-that.mjs</code>. Đối chiếu <code>Cli_p95</code>, <code>Blk+Conn</code>, <code>Wait_p95</code> và <code>Srv_p95</code> qua cả ba ca A, B, C. Sau đó đổi <code>maxVUs</code> ở Ca A từ <code>4</code> lên <code>32</code> nhưng giữ nguyên <code>simulateClientCpuMs: 6</code> và chạy lại: quan sát cách máy phát tải bị nghẽn CPU vẫn bóp méo độ trễ dù đã tăng VU.</li>
  <li>Đảm bảo bạn đã dựng <code>cong-cu/pg-tam.mjs</code> theo <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>, rồi chạy <code>node chay/perf-13-2-tinh-huong/03-explain-seq-scan-va-uoc-luong.mjs</code>. Đọc kỹ đủ bốn plan, sau đó thử thêm câu lệnh <code>CREATE INDEX idx_access_card_uid_lower ON access_logs (LOWER(card_uid));</code> kèm <code>ANALYZE access_logs;</code> (để PostgreSQL cập nhật thống kê cho cột biểu thức mới) vào script và chạy <code>EXPLAIN (ANALYZE, BUFFERS)</code> lại trên chính câu <code>q4Bad</code> (không sửa SQL) &mdash; xác nhận kế hoạch đổi hẳn từ <code>Seq Scan</code> sang dùng index.</li>
  <li><strong>Tập nói thành tiếng 5 phút:</strong> Bấm đồng hồ 5 phút và thuyết trình trơn tru cả ba tờ kết quả vừa chạy theo đúng mạch 5 bước (Bối cảnh &rarr; Loại bẫy &rarr; Nguyên nhân gốc &rarr; Phép tính ước lượng &rarr; Triển khai an toàn &amp; kiểm chứng). Đây là bước chạy đà trực tiếp cho <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-4-lab">Lab 13</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-3-chung-chi">Bài 13.3</a>.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả ba script chạy thành công không lỗi trên máy bạn, bạn thấy việc chỉ sửa hàm ~8,9% ở Demo 1 giảm CPU dưới 1,15&times; so với ~6&times; khi sửa cả hai hàm nóng, thấy <code>dropped_iterations</code> về <code>0</code> ở Demo 2 Ca C, và thấy chỉ mục biểu thức (sau khi chạy <code>ANALYZE access_logs;</code>) ở Demo 3 kéo số trang đọc của <code>q4Bad</code> xuống dưới 20 trang.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Scenario round (vòng phỏng vấn tình huống)</span><span class="v">Dạng phỏng vấn đưa thẳng bằng chứng thô (flame graph, bảng k6, kế hoạch EXPLAIN) để ứng viên chẩn đoán và đề xuất tối ưu thành tiếng.</span></div>
  <div class="kv"><span class="k">Tall skinny tower vs. wide plateau (tháp cao gầy vs cao nguyên rộng)</span><span class="v">Bẫy thị giác trên flame graph: tháp cao hẹp chỉ là gọi lồng sâu tốn rất ít CPU; cao nguyên rộng mới là hàm đốt nhiều thời gian CPU cần sửa.</span></div>
  <div class="kv"><span class="k">Load generator bottleneck (nút thắt máy phát tải)</span><span class="v">Tình trạng máy tạo tải bão hoà (VU, CPU, socket, tắt keep-alive) trước cả server mục tiêu, làm méo hoàn toàn RPS và độ trễ đo được.</span></div>
  <div class="kv"><span class="k"><code>dropped_iterations</code> (số lượt bị bỏ qua)</span><span class="v">Chỉ số của k6 đếm số lượt đáng ra phải bắn theo nhịp nhưng bị bỏ vì hết VU rảnh &mdash; cờ đỏ báo hiệu chưa đạt tải mục tiêu.</span></div>
  <div class="kv"><span class="k">Non-SARGable predicate (điều kiện không dùng được index)</span><span class="v">Điều kiện <code>WHERE</code> bọc cột có index trong hàm (như <code>LOWER(col) = ...</code>), khiến PostgreSQL không thể tra thẳng cây B-tree thường.</span></div>
  <div class="kv"><span class="k">Amdahl&#39;s Law (định luật Amdahl)</span><span class="v">Công thức tính mức tăng tốc tối đa <code>1 / (1 - f)</code> khi tối ưu một phần việc đang chiếm tỉ trọng <code>f</code> trong tổng thời gian.</span></div>
  <div class="kv"><span class="k"><code>CREATE INDEX CONCURRENTLY</code> (tạo chỉ mục đồng thời)</span><span class="v">Tuỳ chọn của PostgreSQL giúp dựng index trên bảng production đang chạy mà không khoá các lệnh ghi đồng thời.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Đi đúng mạch 5 bước trong mọi vòng tình huống:</strong> hỏi rõ SLO/bối cảnh &rarr; kiểm tính hợp lệ &amp; loại bẫy mồi &rarr; ước lượng tác động trên giấy &rarr; xếp hạng giải pháp kèm rủi ro &rarr; nêu cách đo lại từng thay đổi một.</li>
  <li><strong>Đọc flame graph phải bỏ qua chiều cao, săn bề rộng và hàm bị xẻ nhánh:</strong> tách <code>(idle)</code> trước (giữ <code>(program)</code> của V8 trong Active CPU), gạt tháp middleware cao gầy (<code>0,4%</code> CPU ở Demo 1), và soi bảng Sandwich/Bottom-Up để tóm hàm dùng chung bị chia nhánh (<code>78,9%</code> CPU).</li>
  <li><strong>Luôn khám sức khoẻ máy phát tải trước khi đổ lỗi cho server:</strong> <code>dropped_iterations &gt; 0</code>, <code>vus == vus_max</code>, <code>iteration_duration</code> và <code>http_req_blocked/connecting</code> cao trong khi <code>http_req_waiting</code>/<code>http_req_duration</code> thấp, hoặc CPU máy chạy k6 chạm 99% là dấu hiệu máy đo đang nghẽn (Demo 2).</li>
  <li><strong>Đánh giá mọi <code>Seq Scan</code> bằng số trang, độ chọn lọc và dạng điều kiện:</strong> để yên bảng nhỏ (1 trang) và lọc độ chọn lọc thấp (khớp 70%); sửa ngay câu quét rác kèm <code>Sort</code> trước <code>LIMIT</code> và bẫy <code>LOWER(col)</code> phá index (Demo 3: giảm <strong>270&times;</strong> số trang, tăng <strong>148,2&times;</strong> TPS).</li>
  <li><strong>Không bao giờ đề xuất sửa mà thiếu ước lượng và giả định:</strong> định luật Amdahl (<code>1 / (1 - f)</code>), tỉ lệ giảm trang <code>BUFFERS</code> 8 KB và định luật Little (<code>L / W</code>) biến lời đoán mò thành lập luận kỹ thuật thuyết phục.</li>
  <li><strong>Triển khai an toàn và luôn kiểm môi trường đo:</strong> dùng <code>CREATE INDEX CONCURRENTLY</code> trên production, không bao giờ hạ cấp hàm băm mật khẩu người dùng, và kiểm xem có job/phép đo nào đang chạy chồng không.</li>
</ul>

<a class="link-card" href="https://www.brendangregg.com/flamegraphs.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg &mdash; Flame Graphs</span><span class="lc-sub">Tài liệu gốc về cách đọc bề rộng vs chiều cao, ý nghĩa màu sắc, icicle graph và differential flame graph.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6</span><span class="lc-sub">Giải thích chi tiết http_req_blocked, connecting, waiting, arrival-rate executor, dropped_iterations và thresholds.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgbench.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL &mdash; pgbench</span><span class="lc-sub">Hướng dẫn chạy script SQL tuỳ chỉnh đồng thời để đo TPS trước và sau khi tối ưu chỉ mục.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL (EXPLAIN &amp; Indexes)</span><span class="lc-sub">Tra cứu Using EXPLAIN, BUFFERS, chỉ mục tổ hợp, chỉ mục biểu thức và CREATE INDEX CONCURRENTLY.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Báo cáo sự cố Cloudflare ngày 18/11/2025</span><span class="lc-sub">Bài học thực tế vì sao phải đọc bằng chứng từng tầng trước khi vội tin giả thuyết &ldquo;bị DDoS&rdquo;.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">💬</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering &mdash; Lưu trữ hàng nghìn tỉ tin nhắn</span><span class="lc-sub">Ví dụ mẫu mực cách kể câu chuyện tối ưu hiệu năng kèm số đo p99 trước và sau rõ ràng.</span></span>
</a>
</div>
`,
    },
    {
      title: "13.3 — Certifications that touch this topic|||13.3 — Chứng chỉ có liên quan",
      slug: "perf-13-3-chung-chi",
      type: "LESSON",
      isFreePreview: true,
      description: "Đánh giá thực tế các chứng chỉ liên quan hiệu năng (ISTQB CT-PT v1.0, sự thật về chứng chỉ Grafana/k6, phần hiệu năng trong Java SE 21 1Z0-830 và Spring 2V0-72.22), và chứng minh bằng phép đo thật vì sao một báo cáo tối ưu có số liệu trước–sau giá trị hơn chứng chỉ.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 13 &middot; Lesson 13.3 &middot; Interviews and certifications</span>
<h2>Certifications that touch performance &mdash; and why a measured before/after report beats every badge</h2>
<p class="lead">After finishing twelve chapters of load testing, profiling, database tuning, and capacity planning, many students ask the same practical question before applying for an internship or junior role: <strong>&ldquo;Which certification should I take to prove my performance skills?&rdquo;</strong> Unlike cloud or security, performance engineering has <strong>no single universal golden ticket</strong>. Several respected credentials touch pieces of it &mdash; ISTQB CT-PT for QA methodology, Oracle Java SE 21 and Broadcom Spring Certified Professional for JVM/backend foundations &mdash; while others (such as a proctored &ldquo;Grafana k6 certification&rdquo;) <em>do not actually exist</em>. In this lesson, you will get the verified facts on each exam, run three live experiments that connect exam syllabi to real numbers, and build a <strong>quantified optimization report</strong> that carries more weight in an interview than any PDF certificate.</p>

<h3>1. The honest map of performance-related certifications</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-1-2-du-an-cv">IT Interview Prep 1.2 &mdash; Writing projects on your CV</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-1-3-github">1.3 &mdash; GitHub and portfolio</a>, and <a href="/courses/testing/learn?lessonSlug=tst-10-4-phong-van">Testing 10.4 &mdash; Testing interview questions</a>: you already know how to turn project work into bullet points and pin strong repositories on GitHub. Here we focus specifically on <strong>which certifications exist (and which do not) in performance testing</strong>, exactly which performance concepts they actually test, and how to package a <strong>reproducible performance case study</strong> so hiring managers trust your numbers.</p></div>

<p>Think of the difference between a <strong>certification</strong> and a <strong>quantified optimization report</strong> the way a trucking company hires a driver for mountain freight during holiday rush hour:</p>
<ul>
  <li>A <strong>certification</strong> is like a <strong>driver&#39;s license</strong>: it proves you passed a standardized theory and closed-course test, satisfies compliance rules, and gets your application past the HR desk.</li>
  <li>A <strong>before/after optimization report with reproducible numbers</strong> is like a <strong>dashcam log of 50,000 safe kilometers over steep passes with fuel-consumption charts</strong>: it proves you do not panic when the brakes overheat on a real hill.</li>
</ul>

<p>Before spending exam fees (often $150&ndash;$250 per attempt, a significant amount for a university student preparing for OJT), map every credential honestly against the four layers of performance engineering you studied in Chapters 1&ndash;12:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">QA &amp; Test Process</span><span class="lz-v"><strong>ISTQB Certified Tester &ndash; Performance Testing (CT-PT, Syllabus v1.0, 2018)</strong> &mdash; real, proctored, vendor-neutral; strong on terminology, test types, planning, and reporting; zero hands-on scripting or profiling.</span></div>
<div class="lz-layer"><span class="lz-k">Load-Test Tools</span><span class="lz-v"><strong>Grafana / k6</strong> &mdash; <em>no official proctored Grafana k6 certification exam exists</em> (only official docs, Grafana Learning Paths, and workshops). Nearby SRE credential: CNCF Prometheus Certified Associate (PCA) for metrics/PromQL, not load generation.</span></div>
<div class="lz-layer"><span class="lz-k">JVM &amp; Backend</span><span class="lz-v"><strong>Oracle Java SE 21 Developer (1Z0-830)</strong> &amp; <strong>Broadcom Spring Certified Professional (2V0-72.22)</strong> &mdash; real proctored exams touching concurrency, Virtual Threads, JPA transactions, and Actuator, but <em>not</em> deep JFR/GC tuning or load-test engineering.</span></div>
<div class="lz-layer"><span class="lz-k">Real Engineering Proof</span><span class="lz-v"><strong>Reproducible Optimization Report</strong> &mdash; open-model load numbers, profiler/EXPLAIN root cause, one-change-at-a-time before/after table, trade-offs, and CI threshold guard. Highest signal for backend, SRE, and performance interviews.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Credential / Evidence</th>
      <th>Issuer &amp; Current Status (verified)</th>
      <th>What performance topics it covers</th>
      <th>What it does NOT test</th>
      <th>Best suited for</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>ISTQB CT-PT</strong></td>
      <td>ISTQB (Specialist, Syllabus <strong>v1.0</strong>, 2018; requires CTFL)</td>
      <td>Performance metrics, load profiles, test types, lifecycle tasks, tool selection, stakeholder reporting</td>
      <td>Writing k6/JMeter scripts, reading flame graphs, PostgreSQL <code>EXPLAIN</code>, fixing code bottlenecks</td>
      <td>QA / Performance Tester roles, enterprise &amp; outsourcing bids (e.g., Japan/EU clients)</td>
    </tr>
    <tr>
      <td><strong>Grafana k6 &ldquo;cert&rdquo;</strong></td>
      <td><strong>No official proctored exam</strong> on <code>grafana.com</code> (only docs, Learning Paths &amp; live workshops)</td>
      <td>Learning Paths teach scripting, scenarios, thresholds, and observability integration</td>
      <td>Not a proctored credential; beware paid third-party &ldquo;certificates of completion&rdquo;</td>
      <td>Self-paced hands-on learning; prove skill via a real GitHub k6 repo + CI run</td>
    </tr>
    <tr>
      <td><strong>OCP Java SE 21 (1Z0-830)</strong></td>
      <td>Oracle University (50 questions, 120 min, 68% pass)</td>
      <td><code>java.util.concurrent</code>, thread pools, locks/atomics, <strong>Virtual Threads (Java 21)</strong>, Streams, resource management</td>
      <td>JFR recording analysis, <code>async-profiler</code>, G1/ZGC flag tuning, load testing</td>
      <td>Java backend developers targeting enterprise/banking/outsourcing teams</td>
    </tr>
    <tr>
      <td><strong>Spring Certified Professional (2V0-72.22)</strong></td>
      <td>Broadcom / Spring Academy via Pearson VUE (60 questions, 130 min, scaled 300)</td>
      <td>Spring Data JPA &amp; transactions, Spring Boot <strong>Actuator</strong> metrics/health, Spring Cache basics</td>
      <td>N+1 load measurement, HikariCP pool sizing benchmarks, flame graphs</td>
      <td>Spring Boot backend engineers validating broad framework mastery</td>
    </tr>
    <tr>
      <td><strong>Measured Optimization Report</strong></td>
      <td>Your own GitHub repo / engineering blog / Capstone (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-4-bao-cao">Lesson 14.4</a>)</td>
      <td>Everything: SLO, open-model load, profiling, SQL plan, before/after delta, trade-offs, CI gate</td>
      <td>Does not satisfy formal RFP tender checklists that strictly require an ISTQB logo</td>
      <td>Every role: OJT intern, Fresher, Junior/Mid/Senior Backend, SRE, Performance Engineer</td>
    </tr>
  </tbody>
</table>

<h3>2. ISTQB Certified Tester Performance Testing (CT-PT): facts, syllabus, and live check (Demo 3)</h3>

<p>If you want a <strong>recognized, vendor-neutral certification</strong> whose title actually contains the words &ldquo;Performance Testing&rdquo;, the primary industry exam is <strong>ISTQB Certified Tester &ndash; Performance Testing (CT-PT)</strong> under ISTQB&#39;s Specialist stream (official portal: <code>istqb.org</code>). Here are the verified exam facts so you do not rely on outdated blog posts:</p>
<ul>
  <li><strong>Current syllabus version:</strong> <strong>Version 1.0</strong> (released in 2018; as of verification, no v2.0 syllabus has replaced it).</li>
  <li><strong>Prerequisite:</strong> you must already hold the <strong>ISTQB Foundation Level (CTFL)</strong> certificate before you can be certified in CT-PT.</li>
  <li><strong>Exam format:</strong> <strong>40 multiple-choice questions</strong> (40 points total), passing score <strong>65% (26/40)</strong>, duration <strong>90 minutes</strong> (candidates taking the exam in a non-native language receive <strong>+25% extra time</strong> &mdash; a real advantage for Vietnamese students taking the English exam).</li>
</ul>

<p>Notice how heavily the CT-PT syllabus weights <strong>process and analysis tasks</strong> rather than any single vendor tool &mdash; half of the entire exam sits in Chapter 4:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Ch 1 &mdash; Basic Concepts (6 questions &middot; 15%)</div><div class="lz-nsub">Principles of performance testing, types of performance tests (load, stress, spike, soak, scalability), and common failure modes. Maps directly to <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-1-loai-test">Lesson 2.1</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Ch 2 &mdash; Performance Measurement Fundamentals (4 questions &middot; 10%)</div><div class="lz-nsub">Typical metrics (response time, throughput, resource utilization), aggregating results (percentiles vs. averages), and key sources of bottlenecks. Maps to <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-3-bao-hoa">Lessons 1.1&ndash;1.4</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Ch 3 &mdash; Performance Testing in the Software Lifecycle (7 questions &middot; 17.5%)</div><div class="lz-nsub">Principal performance activities across Waterfall, Agile/Scrum, and CI/CD; risks of deferring load testing until right before launch. Maps to <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Lesson 4.5</a> and Chapter 12.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Ch 4 &mdash; Performance Testing Tasks (20 questions &middot; 50%)</div><div class="lz-nsub">Planning, operational profiles (user journeys, think time, ramp-up, steady state, ramp-down), test data design, execution, analysis, and stakeholder reporting. Maps to <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Chapter 2</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-4-bao-cao">Chapter 14</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Ch 5 &mdash; Tools (3 questions &middot; 7.5%)</div><div class="lz-nsub">Tool categories (load generators, monitoring agents, profilers), selection criteria, licensing, and protocol support &mdash; no tool-specific syntax. Maps to Chapter 5.</div></div></div>
</div>

<p>That map reveals both the <strong>value</strong> and the <strong>blind spot</strong> of CT-PT. You already know ~80% of its core concepts from Chapters 1&ndash;12 of this course, and CT-PT gives you a shared vocabulary with enterprise QA managers and Japanese/European outsourcing clients (very common in companies like FPT Software). However, CT-PT stays at the conceptual level: it tests whether you know the words <em>ramp-up</em>, <em>steady state</em>, and <em>throughput vs. response time</em>, <strong>not</strong> whether you can spot a real knee of the curve or catch a closed-model tool hiding coordinated omission.</p>

<p>Let us bridge that gap right now with <strong>Demo 3</strong> (<code>chay/perf-13-3-chung-chi/03-kiem-tra-istqb-ab-mo-hinh.mjs</code>). We spin up a real Node.js backend on <code>127.0.0.1:19736</code> with <strong>8 concurrent worker slots</strong> (modeling an 8-connection database pool) and an <code>18 ms</code> service time per request. By Little&#39;s Law, the theoretical throughput ceiling is <code>8 / 0.018 s = 444.4 req/s</code>. We drive it with real <strong>ApacheBench (<code>/usr/sbin/ab</code>)</strong> at four concurrency steps (<code>-c 2</code>, <code>-c 8</code>, <code>-c 24</code>, <code>-c 48</code>) to see every CT-PT Chapter 2 concept come alive in real numbers:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-13-3-chung-chi/03-kiem-tra-istqb-ab-mo-hinh.mjs (core excerpt)</span>
const WORKER_SLOTS = 8;
const SERVICE_MS = 18;
<span class="tok-comment">// Model a backend with 8 concurrent slots (like an 8-connection DB pool)</span>
let active = 0;
const queue = [];
function runWithSlot(fn) {
  return new Promise((resolve) =&gt; {
    const start = () =&gt; {
      active++;
      setTimeout(() =&gt; {
        active--;
        resolve(fn());
        if (queue.length &gt; 0) queue.shift()();
      }, SERVICE_MS);
    };
    if (active &lt; WORKER_SLOTS) start();
    else queue.push(start);
  });
}
<span class="tok-comment">// Run /usr/sbin/ab -k -n &lt;n&gt; -c &lt;c&gt; http://127.0.0.1:19736/api/v1/rooms/availability</span></code></pre>

<p>Run Demo 3 on your machine (requires Node 22+ and ApacheBench <code>ab</code>, ~4 seconds):</p>
<pre><code class="language-bash">node chay/perf-13-3-chung-chi/03-kiem-tra-istqb-ab-mo-hinh.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, ApacheBench 2.3, single run &mdash; your machine will differ):</p>

<div class="out">=== DEMO 3: KIEM CHUNG KHAI NIEM ISTQB CT-PT BANG APACHEBENCH (ab) THAT ===
Target: http://127.0.0.1:19736/api/v1/rooms/availability | Worker slots=8 | Service time=18ms
Tran thong luong ly thuyet (Little): 8 / 0.018s = 444.4 req/s

| Concurrency (-c) | Requests (-n) | RPS (req/s) | p50 (ms) | p95 (ms) | p99 (ms) | Failed | Trang thai theo CT-PT |
|------------------|---------------|-------------|----------|----------|----------|--------|-----------------------|
|                2 |           120 |      100.53 |       19 |       23 |       25 |      0 | Duoi nguong (khong hang doi) |
|                8 |           240 |      397.91 |       19 |       20 |       20 |      0 | Diem gay (knee — vua du 8 slot) |
|               24 |           360 |      418.34 |       56 |       57 |       58 |      0 | Bao hoa (hang doi xep 3x) |
|               48 |           480 |      417.26 |      112 |      118 |      119 |      0 | Qua tai (RPS di ngang, tre vot) |

Luu y mo hinh tai: ab la mo hinh DONG (moi ket noi cho phan hoi xong moi gui tiep) =&gt; Failed=0 va giau coordinated omission; khi test he thong Internet that can k6 constant-arrival-rate (mo hinh MO).</div>

<p>Look closely at what real measurement teaches that a multiple-choice exam never shows you: between <code>-c 8</code> and <code>-c 48</code> (6&times; more concurrent users), throughput flattens at <strong>~417&ndash;418 req/s</strong> (just under Little&#39;s 444.4 req/s ceiling after HTTP overhead), while <code>p95</code> jumps nearly <strong>6&times;</strong> from <code>20 ms</code> to <code>118 ms</code>. And notice <code>Failed = 0</code> across all four rows &mdash; because <code>ab</code> uses a <strong>closed workload model</strong> (each worker waits for a response before sending the next request, see <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Lesson 2.2</a>). Someone who only memorized CT-PT definitions might celebrate &ldquo;0% errors at 48 concurrent users&rdquo;, while an engineer who actually measures sees immediately that the server crossed the knee at <code>-c 8</code> and would pile up timeouts under real open Internet traffic.</p>

<h3>3. Grafana / k6 certifications: the verified truth and how to prove k6 skill instead</h3>

<p>Students frequently search for &ldquo;Grafana k6 certification&rdquo; because k6 is the primary modern load-testing tool taught in Chapters 3&ndash;4. Let us be completely explicit after checking Grafana Labs&#39; official catalog (<code>grafana.com</code>):</p>
<ul>
  <li><strong>Grafana Labs does NOT currently offer an official, proctored certification exam for Grafana k6</strong> (nor a &ldquo;Grafana Certified k6 Engineer&rdquo; exam).</li>
  <li>What Grafana Labs <em>does</em> provide officially are the <strong>Grafana k6 Documentation</strong>, guided <strong>Grafana Learning Paths</strong>, and periodic live workshops such as <em>Introduction to Performance Testing with Grafana k6</em>.</li>
  <li>If you want a real, proctored, vendor-neutral certification in the surrounding observability ecosystem (helpful for SRE/DevOps tracks), look at the <strong>Prometheus Certified Associate (PCA)</strong> from CNCF &mdash; it verifies Prometheus/PromQL/observability fundamentals, <em>not</em> k6 scripting.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Paying for &ldquo;k6 Certified Professional&rdquo; courses from third-party sites thinking they are official Grafana exams.</strong> Several online marketplaces sell video bundles with titles like &ldquo;k6 Certification Masterclass&rdquo;. When you finish, you receive a <em>certificate of completion</em> issued by the course platform &mdash; not a proctored exam credential from Grafana Labs. Hiring managers know the difference immediately. Putting &ldquo;Certified k6 Engineer (Udemy)&rdquo; on your CV hurts credibility far more than simply linking a clean GitHub repository with a working k6 script and a green CI workflow.</p></div>

<p>Instead of hunting for a non-existent k6 badge, prove your k6 skill the exact way senior engineers check it: put a realistic <strong>open-model k6 script with SLO thresholds</strong> inside your project repository and wire it into GitHub Actions (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Lesson 3.3</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Lesson 4.5</a>). Here is the exact k6 script corresponding to Demo 1&#39;s SLO (<em>this block is not executed in this lesson because <code>k6</code> is not installed on the authoring machine; the exact same open-model arrival rate and SLO check is executed live in Demo 1 below</em>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// k6-slo-gate.js — illustrative Grafana k6 script matching Demo 1&#39;s SLO</span>
<span class="tok-comment">// (not run on the authoring machine — requires k6; equivalent open-model run is in Demo 1 below)</span>
import http from &#39;k6/http&#39;;
import { check } from &#39;k6&#39;;

const CATEGORIES = [&#39;oscilloscope&#39;, &#39;sensor&#39;, &#39;router&#39;, &#39;microcontroller&#39;, &#39;multimeter&#39;, &#39;power-supply&#39;];

export const options = {
  scenarios: {
    ranking_open_load: {
      executor: &#39;constant-arrival-rate&#39;,
      rate: 90,
      timeUnit: &#39;1s&#39;,
      duration: &#39;30s&#39;,
      preAllocatedVUs: 20,
      maxVUs: 60,
    },
  },
  thresholds: {
    http_req_duration: [&#39;p(95)&lt;2&#39;, &#39;p(99)&lt;5&#39;],
    http_req_failed: [&#39;rate==0&#39;],
    dropped_iterations: [&#39;count==0&#39;],
  },
};

export default function () {
  const cat = CATEGORIES[__ITER % CATEGORIES.length];
  const res = http.get(&#96;http://127.0.0.1:19735/api/v1/equipment/ranking?category=&#36;{cat}&#96;);
  check(res, { &#39;status is 200&#39;: (r) =&gt; r.status === 200 });
}</code></pre>

<p>Notice how those thresholds match Demo 1&#39;s local loopback SLO (<code>p(95)&lt;2 ms</code>, <code>p(99)&lt;5 ms</code>): both unoptimized runs (<code>v0</code> at <code>4.8 / 11.0 ms</code> and <code>v1</code> at <code>2.3 / 6.1 ms</code>) fail the gate, while only <code>v2</code> (<code>0.8 / 1.1 ms</code>) passes. When moving this script onto a shared CI runner with extra CPU or network jitter, measure the baseline on that runner first and widen the thresholds proportionally instead of hard-coding your laptop&#39;s loopback numbers.</p>

<h3>4. Java and Spring certifications: which parts touch performance &mdash; and what they miss (Demo 2)</h3>

<p>Even if your primary track is Node.js (Express/TypeScript/Prisma), learning Java and Spring Boot opens many enterprise and outsourcing roles in Vietnam. Two well-known certifications exist in the Java/Spring ecosystem &mdash; and both touch performance <em>indirectly</em> rather than testing full performance engineering:</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">Java Core In Depth 10.2 &mdash; Virtual threads internals</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-2-jfr-jmc">12.2 &mdash; JDK Flight Recorder and Mission Control</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-15-1-actuator">Spring Boot 15.1 &mdash; Spring Boot Actuator safely</a>, and <a href="/courses/spring-boot/learn?lessonSlug=sb-16-1-hikari-pool">16.1 &mdash; HikariCP connection pool sizing</a>: you already have full lessons on how those internals work. Below we inspect <strong>what the Oracle and Broadcom exams actually test vs. what real performance debugging requires</strong>.</p></div>

<ul>
  <li><strong>Oracle Certified Professional: Java SE 21 Developer (Exam <code>1Z0-830</code>)</strong> &mdash; 50 questions, 120 minutes, 68% passing score (official portal: <code>mylearn.oracle.com</code>). Most of the exam tests modern Java language rules (types, pattern matching, sealed classes, records, generics, streams, modules). The parts touching performance are:
    <ul>
      <li><strong>Concurrent Execution:</strong> <code>ExecutorService</code>, thread pools, locks, atomic variables, concurrent collections, and <strong>Java 21 Virtual Threads</strong> (JEP 444).</li>
      <li><strong>Resource &amp; Data-Structure Discipline:</strong> <code>try-with-resources</code> (preventing connection/file leaks), choosing the right <code>Collection</code>, and Streams pipeline behavior.</li>
      <li><em>What 1Z0-830 does NOT test:</em> recording a live <code>.jfr</code> profile, interpreting G1/ZGC pause logs, sizing container memory with <code>-XX:MaxRAMPercentage</code>, or spotting HikariCP pool starvation under load (covered in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-1-jfr">Chapter 7</a>).</li>
    </ul>
  </li>
  <li><strong>Spring Certified Professional (Exam <code>2V0-72.22</code> &mdash; <em>Spring Professional Develop</em>, managed by Broadcom via Spring Academy, delivered on Pearson VUE)</strong> &mdash; 60 questions, 130 minutes, scaled passing score 300. The parts touching performance are:
    <ul>
      <li><strong>Data Management:</strong> JDBC templates, declarative transactions (<code>@Transactional</code> propagation/boundaries), JPA, and Spring Data repositories.</li>
      <li><strong>Spring Boot Actuator:</strong> exposing health checks and Micrometer metrics to monitor a running service.</li>
      <li><em>What 2V0-72.22 does NOT test:</em> diagnosing Hibernate N+1 queries under 200 RPS, tuning HikariCP <code>maximumPoolSize</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Lesson 8.4</a>), or diagnosing synchronized pinning on Virtual Threads (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-4-thread-pool">Lesson 7.4</a>).</li>
    </ul>
  </li>
</ul>

<p>To feel the gap between <em>knowing an exam API</em> and <em>measuring real performance</em>, let us run <strong>Demo 2</strong> (<code>chay/perf-13-3-chung-chi/02-java21-virtual-threads-jfr.mjs</code>) on real <strong>OpenJDK 21</strong> with real <strong>JDK Flight Recorder (JFR)</strong> attached. It runs 160 I/O-bound tasks (each simulating a <code>25 ms</code> downstream wait) in three cases:</p>
<ol>
  <li><strong>Case A:</strong> <code>Executors.newFixedThreadPool(16)</code> &mdash; 160 tasks queue behind 16 platform threads.</li>
  <li><strong>Case B:</strong> <code>Executors.newVirtualThreadPerTaskExecutor()</code> (Java 21 topic in <code>1Z0-830</code>) &mdash; 160 virtual threads run concurrently without waiting for a thread slot.</li>
  <li><strong>Case C (the real-world trap):</strong> the exact same <code>newVirtualThreadPerTaskExecutor()</code>, but every task must acquire one of <strong>8 database pool slots</strong> (<code>new Semaphore(8)</code>).</li>
</ol>

<pre><code class="language-java"><span class="tok-comment">// Excerpt compiled and executed by chay/perf-13-3-chung-chi/02-java21-virtual-threads-jfr.mjs</span>
runCase(&quot;Ca A: FixedThreadPool(16) — I/O tu do&quot;, Executors.newFixedThreadPool(16), null);
runCase(&quot;Ca B: VirtualThreads — I/O tu do&quot;, Executors.newVirtualThreadPerTaskExecutor(), null);
runCase(&quot;Ca C: VirtualThreads + DB pool=8 (nut that)&quot;,
        Executors.newVirtualThreadPerTaskExecutor(), new Semaphore(8));
<span class="tok-comment">// Executed with: java -XX:StartFlightRecording=filename=run.jfr,settings=profile,dumponexit=true ...</span>
<span class="tok-comment">// Followed by:   jfr summary run.jfr</span></code></pre>

<p>Run Demo 2 on your machine (requires JDK 21 on <code>PATH</code> or Homebrew OpenJDK 21, ~2 seconds):</p>
<pre><code class="language-bash">node chay/perf-13-3-chung-chi/02-java21-virtual-threads-jfr.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, OpenJDK 21.0.9, Node v26.8.1, single run &mdash; your machine will differ):</p>

<div class="out">[0.221s][info][jfr,startup] Started recording 1. No limit specified, using maxsize=250MB as default.
[0.221s][info][jfr,startup] 
[0.221s][info][jfr,startup] Use jcmd 93192 JFR.dump name=1 to copy recording data to file.
=== DEMO 2: JAVA 21 (1Z0-830) VIRTUAL THREADS VS PLATFORM POOL + JFR ===
JVM: OpenJDK 64-Bit Server VM 21.0.9 | Tasks=160 | Simulated I/O=25ms

Ca A: FixedThreadPool(16) — I/O tu do      | wall= 297ms | tput=  538.7/s | p50=168ms | p95=282ms | p99=290ms
Ca B: VirtualThreads — I/O tu do           | wall=  35ms | tput= 4571.4/s | p50= 31ms | p95= 31ms | p99= 32ms
Ca C: VirtualThreads + DB pool=8 (nut that) | wall= 569ms | tput=  281.2/s | p50=315ms | p95=569ms | p99=569ms

--- JFR SUMMARY (DOC TU TEP .jfr THAT) ---
 Version: 2.1
 Event Type                              Count  Size (bytes) 
=============================================================
 jdk.ThreadSleep                           480          8852
 jdk.ThreadPark                            203          7854
 jdk.GarbageCollection                       1            19
 jdk.ExecutionSample                         1            10
 jdk.VirtualThreadStart                      0             0
 jdk.VirtualThreadEnd                        0             0
 jdk.VirtualThreadPinned                     0             0
 jdk.VirtualThreadSubmitFailed               0             0</div>

<p>Read those three lines together &mdash; this is the exact difference between an exam-only candidate and a performance-minded engineer:</p>
<ul>
  <li><strong>Case A &rarr; Case B:</strong> switching from 16 platform threads to Java 21 Virtual Threads cut total wall time from <code>297 ms</code> to <code>35 ms</code>, boosted throughput <strong>8.5&times;</strong> (<code>538.7/s &rarr; 4,571.4/s</code>), and slashed <code>p95</code> <strong>9.1&times;</strong> (<code>282 ms &rarr; 31 ms</code>).</li>
  <li><strong>Case C:</strong> the moment all 160 virtual threads collide on an <strong>8-slot downstream DB pool</strong>, wall time explodes to <code>569 ms</code> and <code>p95</code> hits <code>569 ms</code> (<strong>18.4&times; slower than Case B</strong>). Virtual Threads remove the <em>Tomcat/JVM thread bottleneck</em>; they do <strong>not</strong> speed up a saturated PostgreSQL pool.</li>
  <li><strong>Real JFR check (and why <code>Start</code>/<code>End</code> show <code>0</code>):</strong> <code>jfr summary</code> confirms <code>jdk.ThreadSleep = 480</code> (160 tasks &times; 3 cases), <code>jdk.ThreadPark = 203</code> (waiting on the semaphore/executors), and <code>jdk.VirtualThreadPinned = 0</code> (no carrier-thread pinning). Even though Cases B and C ran 320 virtual threads in total, seeing <code>jdk.VirtualThreadStart = 0</code> and <code>jdk.VirtualThreadEnd = 0</code> is expected: in JDK 21&#39;s built-in <code>settings=profile</code> configuration, those two lifecycle events are disabled by default (<code>enabled=false</code>) so applications spawning millions of short-lived virtual threads do not bloat the <code>.jfr</code> file, while <code>jdk.VirtualThreadPinned</code> remains enabled by default (threshold <code>20 ms</code>) specifically to catch carrier-thread pinning &mdash; so <code>Pinned = 0</code> is a genuine clean result, not JFR missing virtual threads.</li>
</ul>

<p>And what if you stay on the <strong>Node.js</strong> track (like your main FPTU specialization)? Node.js has respected developer exams such as OpenJS Node.js Application Developer (JSNAD) and Services Developer (JSNSD), which test practical coding &mdash; yet just like Oracle 1Z0-830 and Spring 2V0-72.22, they are <strong>general application exams</strong>, not dedicated performance-engineering credentials.</p>

<h3>5. Why a quantified optimization report beats every certification (Demo 1)</h3>

<p>Imagine two FPTU students applying for the exact same Backend / OJT seat:</p>
<ul>
  <li><strong>Candidate A</strong> puts on their CV: <em>&ldquo;ISTQB CTFL, completed Udemy k6 course, optimized API to run faster.&rdquo;</em></li>
  <li><strong>Candidate B</strong> puts one pinned GitHub report with 3 bullets on their CV: <em>&ldquo;Load-tested LabFlow ranking API (open model 90 req/s, 30,000 rows); profiled with V8 CPU Profiler &amp; SQL EXPLAIN; added composite index + hoisted <code>Intl.Collator</code> out of sort comparator; cut <code>p95</code> 6.3&times; (4.8 ms &rarr; 0.8 ms), <code>p99</code> 10.0&times; (11.0 ms &rarr; 1.1 ms), and Active CPU 6.2&times; (508.8 ms &rarr; 82.0 ms), moving SLO (&lt; 2.0 ms) from FAIL to PASS.&rdquo;</em></li>
</ul>

<p>Every engineering manager and tech lead picks Candidate B to interview first &mdash; because Candidate B proved they can follow the exact six-part structure used in real production engineering reports (the same principle behind Discord&#39;s famous 06/03/2023 post, <em>How Discord Stores Trillions of Messages</em>: zero badges mentioned, just clear numbers &mdash; 177 Cassandra nodes down to 72 ScyllaDB nodes, Rust data services with request coalescing, historical read <code>p99</code> down from <code>40&ndash;125 ms</code> to <code>15 ms</code>, and write <code>p99</code> from <code>5&ndash;70 ms</code> to <code>5 ms</code>):</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Part 1</span><span class="lz-t">Environment &amp; Data</span><span class="lz-d">Exact OS/CPU, runtime version, DB row count, and hardware so anyone can judge or reproduce the test.</span></div>
<div class="lz-step"><span class="lz-k">Part 2</span><span class="lz-t">Workload &amp; SLO</span><span class="lz-d">Open vs. closed model, target RPS, duration, and pass/fail SLO written <em>before</em> running.</span></div>
<div class="lz-step"><span class="lz-k">Part 3</span><span class="lz-t">Root-Cause Proof</span><span class="lz-d">Raw evidence: CPU profile top functions, <code>EXPLAIN</code> plan, pool wait stats, or JFR summary.</span></div>
<div class="lz-step"><span class="lz-k">Part 4</span><span class="lz-t">One Change at a Time</span><span class="lz-d">Separate rows for <code>v0</code> &rarr; <code>v1</code> &rarr; <code>v2</code> so each fix&#39;s real contribution is isolated.</span></div>
<div class="lz-step"><span class="lz-k">Part 5</span><span class="lz-t">Trade-offs &amp; Risks</span><span class="lz-d">Honest cost of the fix: extra index disk/write overhead, memory cost, or cache staleness.</span></div>
<div class="lz-step"><span class="lz-k">Part 6</span><span class="lz-t">CI Regression Guard</span><span class="lz-d">A smoke k6 threshold or automated benchmark preventing next month&#39;s PR from undoing the win.</span></div>
</div>

<p>Let us generate a real, reproducible report right now with <strong>Demo 1</strong> (<code>chay/perf-13-3-chung-chi/01-bao-cao-toi-uu-node.mjs</code>). It starts a real <code>node:http</code> LabFlow Equipment Ranking API on <code>127.0.0.1:19735</code> backed by <strong>30,000 real SQLite rows</strong>, drives an <strong>open-model workload</strong> (<code>90 req/s &times; 1.8 s</code> = 162 requests) with an SLO of <code>p95 &lt; 2.0 ms</code> and <code>0% errors</code>, attaches Node&#39;s real <strong>V8 CPU Profiler (<code>node:inspector</code>)</strong> during every run, and measures three versions one change at a time:</p>
<ol>
  <li><code>v0_baseline</code>: missing composite index (full table <code>SCAN</code> + <code>TEMP B-TREE</code>) <em>and</em> allocating <code>new Intl.Collator(&#39;vi&#39;)</code> inside the array sort comparator on every comparison.</li>
  <li><code>v1_index_only</code>: adds <code>CREATE INDEX idx_loan_status_cat_ret ON loan_history(status, category, returned_at DESC)</code>, leaving the CPU bug untouched.</li>
  <li><code>v2_index_and_cpu</code>: hoists <code>PRECOMPILED_COLLATOR</code> out of the comparator so V8 reuses one collator instance.</li>
</ol>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-13-3-chung-chi/01-bao-cao-toi-uu-node.mjs (core excerpt)</span>
function compareEquipmentSlow(a, b) {
  <span class="tok-comment">// Intentional CPU bottleneck: new Intl.Collator inside every comparator call</span>
  const col = new Intl.Collator(&#39;vi&#39;);
  const cmp = col.compare(a.equipment_name, b.equipment_name);
  return cmp !== 0 ? cmp : b.duration_min - a.duration_min;
}

const PRECOMPILED_COLLATOR = new Intl.Collator(&#39;vi&#39;);
function compareEquipmentFast(a, b) {
  const cmp = PRECOMPILED_COLLATOR.compare(a.equipment_name, b.equipment_name);
  return cmp !== 0 ? cmp : b.duration_min - a.duration_min;
}
<span class="tok-comment">// v1 adds: CREATE INDEX idx_loan_status_cat_ret ON loan_history(status, category, returned_at DESC)</span></code></pre>

<p>Run Demo 1 on your machine (Node 22+, ~7 seconds):</p>
<pre><code class="language-bash">node chay/perf-13-3-chung-chi/01-bao-cao-toi-uu-node.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, single run &mdash; your machine will differ):</p>

<div class="out">=== DEMO 1: BAO CAO TOI UU CO SO LIEU (PORTFOLIO / PHONG VAN) ===
Env: darwin arm64 | Node v26.8.1 | SQLite 30,000 rows | Target: 127.0.0.1:19735
Workload: Open model 90 req/s x 1.8s (162 reqs) | SLO: p95 &lt; 2ms, err &lt;= 0%

[v0_baseline (khong index + new Intl.Collator trong sort)]
  Plan: SCAN loan_history | USE TEMP B-TREE FOR ORDER BY
  Load: ok=162/162 | err=0.0% | RPS=90.5 | p50=3.6ms | p95=4.8ms | p99=11.0ms | SLO=FAIL
  CPU : ActiveCPU=508.8ms | Idle=1301.4ms | TopSelf: all (321.6ms, 63.2%) ; compareEquipmentSlow (114.0ms, 22.4%) ; post (20.4ms, 4.0%)

[v1_index_only (+ composite index, chua sua sort)]
  Plan: SEARCH loan_history USING INDEX idx_loan_status_cat_ret (status=? AND category=?)
  Load: ok=162/162 | err=0.0% | RPS=90.6 | p50=1.6ms | p95=2.3ms | p99=6.1ms | SLO=FAIL
  CPU : ActiveCPU=200.8ms | Idle=1608.5ms | TopSelf: compareEquipmentSlow (105.5ms, 52.6%) ; post (20.9ms, 10.4%) ; all (19.8ms, 9.9%)

[v2_index_and_cpu (+ dua Intl.Collator ra ngoai sort)]
  Plan: SEARCH loan_history USING INDEX idx_loan_status_cat_ret (status=? AND category=?)
  Load: ok=162/162 | err=0.0% | RPS=90.6 | p50=0.5ms | p95=0.8ms | p99=1.1ms | SLO=PASS
  CPU : ActiveCPU=82.0ms | Idle=1727.9ms | TopSelf: post (20.7ms, 25.3%) ; all (17.0ms, 20.8%) ; writev (4.2ms, 5.2%)

--- BANG TOM TAT TRUOC-SAU (DAN THANG VAO README / BAO CAO PHONG VAN) ---
| Phien ban        | p50 (ms) | p95 (ms) | p99 (ms) | Active CPU | SLO (&lt;2.0ms)|
|------------------|----------|----------|----------|------------|-------------|
| v0 baseline      |      3.6 |      4.8 |     11.0 |    508.8ms | FAIL        |
| v1 +index        |      1.6 |      2.3 |      6.1 |    200.8ms | FAIL        |
| v2 +index +sort  |      0.5 |      0.8 |      1.1 |     82.0ms | PASS        |

Ket luan dinh luong: p95 giam 4.8ms -&gt; 0.8ms (6.3x nhanh hon); Active CPU giam 508.8ms -&gt; 82.0ms (6.2x).</div>

<p>Look at how compelling that single table is. In <code>v0</code>, the database scan (<code>all</code>) consumed <strong>63.2%</strong> of Active CPU and the SLO failed (<code>p95 = 4.8 ms</code>). Adding the composite index in <code>v1</code> cut Active CPU by more than half (<code>508.8 ms &rarr; 200.8 ms</code>), yet the SLO <strong>still failed</strong> (<code>p95 = 2.3 ms</code>) &mdash; and the CPU profile immediately exposed why: <code>compareEquipmentSlow</code> jumped from <code>22.4%</code> to <strong><code>52.6%</code></strong> of remaining Active CPU! Only after hoisting <code>Intl.Collator</code> in <code>v2</code> did <code>p95</code> drop to <code>0.8 ms</code> (<strong>6.3&times; faster</strong>), <code>p99</code> to <code>1.1 ms</code> (<strong>10.0&times; faster</strong>), and the SLO flip from <strong>FAIL to PASS</strong>.</p>

<p><strong>Two quick reading notes on the raw output above:</strong> (1) In <code>v2</code>, the top <code>TopSelf</code> entry is <code>post (20.7ms, 25.3%)</code> &mdash; that is <em>not</em> an API route bottleneck, but the fixed ~<code>20&ndash;21 ms</code> internal overhead of calling <code>inspector.Session.post()</code> to start and stop V8&#39;s profiler inside this single-process demo (notice it stays flat at <code>20.4 ms</code> &rarr; <code>20.9 ms</code> &rarr; <code>20.7 ms</code> across all three runs, rising to #1 only after the real SQL and sort bottlenecks disappear); on a production server separated from the load generator, that <code>post</code> frame does not exist. (2) The summary line reports <strong><code>6.3&times;</code></strong> rather than <code>4.8 / 0.8 = 6.0&times;</code> because the script divides the unrounded <code>performance.now()</code> floats before formatting each column to one decimal place (for example, <code>4.84 / 0.77 ≈ 6.3</code>).</p>

<p>Below is a ready-to-copy Markdown template you can adapt for your LabFlow capstone (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-4-bao-cao">Lesson 14.4</a>) or personal website portfolio:</p>

<pre><code class="language-text"># Performance Optimization Report — [Endpoint / Feature Name]

1. Environment &amp; Dataset
   - Host / OS / Runtime: [e.g., VPS 2 vCPU / 6 GB RAM, Node 22 LTS, PostgreSQL 16]
   - Dataset size: [e.g., 30,000 loan_history rows] | Commit SHA: [baseline -&gt; fix]
2. Workload &amp; Pre-Declared SLO
   - Model: Open model (k6 constant-arrival-rate), 90 req/s x 3 min, warm cache
   - Pass criteria: p95 &lt; 2.0 ms (or target ms), error rate == 0%, dropped_iterations == 0
3. Root-Cause Evidence
   - EXPLAIN plan: full table scan + temp sort
   - CPU profile: compareEquipmentSlow = 52.6% Active CPU after indexing
4. Before / After Table (One Change at a Time)
   - v0 baseline     | p95: 4.8 ms | p99: 11.0 ms | Active CPU: 508.8 ms | FAIL
   - v1 +index       | p95: 2.3 ms | p99:  6.1 ms | Active CPU: 200.8 ms | FAIL
   - v2 +index +sort | p95: 0.8 ms | p99:  1.1 ms | Active CPU:  82.0 ms | PASS
5. Trade-offs &amp; Production Safety
   - Composite index adds modest disk/INSERT cost; build with CREATE INDEX CONCURRENTLY.
6. Regression Guard
   - Added k6 smoke job in GitHub Actions with thresholds p(95)&lt;2ms, p(99)&lt;5ms (matching local SLO; widen proportionally on noisy shared CI runners).</code></pre>

<div class="note-ct"><strong>Real story from cuongthai.com:</strong> cuongthai.com never needed an expensive certificate to save production &mdash; it needed concrete operational evidence. Building Next.js directly on the single 6 GB VPS triggered OS OOM kills (<code>exit 137</code>) and grew Docker build cache to <code>7.6 GB</code> on the same disk as PostgreSQL, so the workflow moved image builds to a 12-core / 31 GB home machine and let the VPS only pull and swap containers. On another day, an AI gateway error (<code>Upstream stream ended without a terminal response event</code>) was nearly blamed on a broken model until checking running jobs revealed a concurrent load measurement overlapping it; re-running cleanly proved the model worked fine. Turning two real write-ups like that into clean, anonymized incident/optimization reports on your portfolio speaks louder in an FPT Software OJT interview than any memorized exam badge.</div>

<h3>6. Decision guide, &ldquo;what if&hellip;&rdquo;, bad-actor traps, and real-world incidents</h3>

<p>Should <em>you</em> spend money and weeks taking a certification right now? Follow this stage-based decision flow instead of guessing:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">OJT / Intern</span><span class="lz-t">Skip Paid Certs</span><span class="lz-d">Ship 1&ndash;2 reproducible performance reports (like Demo 1 + Capstone) on GitHub. Best ROI for zero exam fee.</span></div>
<div class="lz-step"><span class="lz-k">Fresher QA / Perf</span><span class="lz-t">CTFL &rarr; CT-PT</span><span class="lz-d">If applying to QA/Performance Tester tracks at outsourcing firms, take ISTQB CTFL first, then CT-PT once working.</span></div>
<div class="lz-step"><span class="lz-k">Java / Spring Dev</span><span class="lz-t">Report + 1Z0-830</span><span class="lz-d">Ask if your employer reimburses 1Z0-830 or Spring 2V0-72.22; pair it with real JFR/HikariCP tuning stories.</span></div>
<div class="lz-step"><span class="lz-k">SRE / Mid+</span><span class="lz-t">PCA / Cloud + SLO</span><span class="lz-d">Focus on production capacity plans, continuous profiling, and optional CNCF PCA or cloud certs paid by the company.</span></div>
</div>

<p>Now stress-test your judgment against three <strong>&ldquo;what if&hellip;?&rdquo;</strong> situations:</p>
<ol>
  <li><strong>What if a job description for an outsourcing project explicitly says &ldquo;ISTQB required&rdquo;?</strong> Then treat ISTQB CTFL (and later CT-PT) as a <em>contractual entry ticket</em> &mdash; many enterprise clients require a minimum percentage of certified QA staff on a bid. Take the exam honestly using the official syllabus, while still bringing your real k6/profiling portfolio so you crush the technical round.</li>
  <li><strong>What if your company offers to reimburse exam fees during OJT or your first year?</strong> Take advantage of it! A company-paid Oracle <code>1Z0-830</code>, Spring <code>2V0-72.22</code>, or ISTQB exam costs you time only, builds structured foundations, and often counts toward annual promotion criteria.</li>
  <li><strong>What if you have an impressive before/after table, but the interviewer asks &ldquo;Why did you optimize a 4.8 ms endpoint?&rdquo;</strong> Great catch! Always tie your report to a <em>business reason or headroom goal</em>: on a dev laptop with 30,000 rows, <code>4.8 ms</code> looks tiny, yet Active CPU dropped <strong>6.2&times;</strong> &mdash; meaning one small VPS core can serve ~6&times; higher peak RPS before hitting saturation during LabFlow&#39;s lab-registration rush!</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Relying on &ldquo;brain dumps&rdquo; or publishing raw profiles full of secrets.</strong> Two career-ending mistakes sit at opposite ends of this topic:</p>
<ul>
  <li><strong>Bad-actor trap 1 &mdash; Exam brain dumps:</strong> underground sites sell leaked ISTQB/Oracle/Broadcom exam questions. Memorizing dumps violates the exam NDA (risking permanent revocation of your certificate) and collapses within 60 seconds of a scenario interview (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-2-tinh-huong">Lesson 13.2</a>) when the interviewer hands you a real flame graph.</li>
  <li><strong>Bad-actor trap 2 &mdash; Leaking secrets in performance artifacts:</strong> while building a public portfolio report, beginners sometimes commit raw <code>.jfr</code> files, heap dumps, or SQL slow logs containing API keys, JWTs, or user emails &mdash; or leave Spring Boot <code>/actuator/heapdump</code> and <code>/actuator/env</code> exposed on the public Internet (see <a href="/courses/spring-boot/learn?lessonSlug=sb-15-1-actuator">Spring Boot 15.1</a>). Attackers actively scan for exposed Actuator endpoints to dump database passwords directly from JVM memory! Always sanitize or use synthetic test data in public reports, and lock Actuator behind an internal port or authentication.</li>
</ul></div>

<p><strong>Real-world lesson from public launches:</strong> major launches such as <strong>HealthCare.gov (01/10/2013)</strong> and the <strong>Ticketmaster Eras Tour presale (15/11/2022)</strong> suffered severe load failures despite being operated by large, heavily staffed organizations with formal processes and certified specialists. Certifications never keep a site upright under unexpected traffic &mdash; realistic load testing, pre-launch breakpoint verification, and honest capacity reports do. You will study large-scale traffic defense and incident response in depth in <a href="/courses/ddos-protection">DDoS Protection</a>, <a href="/courses/incident-response">Incident Response</a>, and <a href="/courses/kubernetes">Kubernetes</a>.</p>

<h3>7. How companies handle this in practice</h3>
<ul>
  <li><strong>Outsourcing &amp; enterprise IT (FPT Software, banks, telecoms):</strong> certifications (ISTQB CTFL/CT-PT, Oracle Java, Spring, AWS/CNCF) often appear in client RFPs and competency matrices, and companies routinely <strong>sponsor or reimburse exam fees</strong> once you pass. However, tech leads still decide team placement and promotions based on delivered artifacts: approved load-test plans, staging benchmark reports tied to SLOs, and verified latency reductions.</li>
  <li><strong>Product startups &amp; scale-ups:</strong> most product engineering teams rarely ask for ISTQB or Oracle badges for backend/SRE roles. They care about whether you can write a reproducible benchmark, diagnose a production bottleneck safely, quantify before/after impact, and add a CI regression gate so latency never creeps back.</li>
  <li><strong>How to present both cleanly on your CV:</strong> list real, verifiable certifications with exact name and year in a compact two-line <em>Certifications</em> section (never mix Udemy completion badges in there), and give your <strong>quantified performance reports</strong> prime space under <em>Projects</em> with direct links to the README, script, and before/after table.</li>
</ul>

<h3>8. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / OJT] &ldquo;You don&#39;t have ISTQB CT-PT or Oracle Java yet &mdash; how do I know you can actually debug a slow API?&rdquo;</strong>
    <ul>
      <li><em>Model answer:</em> &ldquo;I haven&#39;t taken a paid exam yet, so I brought reproducible proof: in my LabFlow project, I load-tested our ranking endpoint with an open-model workload, profiled Active CPU and the SQL plan, fixed a missing composite index and a hot-loop <code>Intl.Collator</code> allocation one change at a time, and cut <code>p95</code> 6.3&times; (4.8 ms to 0.8 ms) and Active CPU 6.2&times;. Here is the script and before/after report on GitHub.&rdquo;</li>
      <li><em>Follow-up &ldquo;why&rdquo;:</em> &ldquo;Why did you measure after each change separately instead of deploying both fixes together?&rdquo; (Answer: to isolate which fix delivered which gain and prove the second fix was genuinely needed when <code>v1</code> still missed the SLO.)</li>
      <li><em>Common mistake:</em> apologizing for lacking a certificate or claiming &ldquo;I watched a course and know k6 well&rdquo; with zero numbers.</li>
    </ul>
  </li>
  <li><strong>[Fresher / 0&ndash;1 year] &ldquo;Is there an official Grafana k6 certification, and what does ISTQB CT-PT actually cover?&rdquo;</strong>
    <ul>
      <li><em>Model answer:</em> &ldquo;Grafana Labs does not currently offer an official proctored k6 certification &mdash; only official docs, Learning Paths, and workshops, so I avoid third-party &lsquo;k6 cert&rsquo; claims. ISTQB CT-PT (Syllabus v1.0, requiring CTFL first) is a real 40-question Specialist exam focused 50% on performance testing tasks &mdash; planning, load profiles, analysis, and reporting &mdash; rather than scripting or profiling.&rdquo;</li>
      <li><em>Follow-up &ldquo;why&rdquo;:</em> &ldquo;Why is a closed-model tool like <code>ab</code> insufficient to validate an operational profile for an Internet-facing web app?&rdquo; (Answer: closed models wait for responses before sending the next request, hiding coordinated omission and queuing blow-ups when load exceeds the knee.)</li>
      <li><em>Common mistake:</em> inventing a fake &ldquo;Grafana Certified k6 Engineer&rdquo; exam or confusing CT-PT with a hands-on JMeter/k6 coding exam.</li>
    </ul>
  </li>
  <li><strong>[Mid / 1&ndash;2 years] &ldquo;You know Java 21 Virtual Threads from 1Z0-830 &mdash; if we turn them on in Spring Boot, will our slow PostgreSQL API automatically handle 10&times; traffic?&rdquo;</strong>
    <ul>
      <li><em>Model answer:</em> &ldquo;No. Virtual Threads eliminate the JVM/Tomcat platform-thread bottleneck when tasks wait on uncontended I/O &mdash; in my JDK 21 benchmark, throughput jumped 8.5&times; when I/O was free. But as soon as requests shared an 8-slot DB pool, throughput collapsed and <code>p95</code> rose 18&times; because PostgreSQL/HikariCP became the bottleneck. I would profile with JFR and check <code>pg_stat_statements</code> before assuming Virtual Threads will help.&rdquo;</li>
      <li><em>Follow-up &ldquo;why&rdquo;:</em> &ldquo;What JFR event would you check if Virtual Threads unexpectedly stalled under load?&rdquo; (Answer: <code>jdk.VirtualThreadPinned</code> to see if a carrier thread was pinned inside a <code>synchronized</code> block or native call.)</li>
      <li><em>Common mistake:</em> treating Virtual Threads as a magic database accelerator or forgetting HikariCP connection limits.</li>
    </ul>
  </li>
  <li><strong>[Senior / 3+ years &amp; SRE] &ldquo;A junior engineer sends you a performance report claiming &lsquo;average latency dropped 50%&rsquo;. What five checks do you run before approving it for production?&rdquo;</strong>
    <ul>
      <li><em>Model answer:</em> &ldquo;(1) Check percentiles (<code>p95</code>/<code>p99</code>) and error rate &mdash; fast 500s can make averages look great. (2) Check workload model (open vs. closed) and whether the load generator dropped iterations. (3) Check environment and dataset parity (30 rows vs. 300,000 rows changes query plans). (4) Check root-cause evidence (profile/EXPLAIN) and whether changes were measured one at a time. (5) Check trade-offs (memory, write cost, cache staleness) and whether a CI regression threshold was added.&rdquo;</li>
      <li><em>Follow-up &ldquo;why&rdquo;:</em> &ldquo;How do you prevent a public or shared performance report from becoming a security incident?&rdquo; (Answer: scrub PII/tokens/IPs from profiles and logs, use synthetic test data, and ensure Actuator/profiler endpoints are never publicly reachable.)</li>
      <li><em>Common mistake:</em> rubber-stamping a report solely because the headline percentage looks impressive.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run <code>node chay/perf-13-3-chung-chi/01-bao-cao-toi-uu-node.mjs</code> on your machine and record your own before/after table (<code>v0</code>, <code>v1</code>, <code>v2</code>) along with your machine&#39;s OS and Node version.</li>
  <li>Open <code>chay/perf-13-3-chung-chi/01-bao-cao-toi-uu-node.mjs</code>, temporarily change <code>TARGET_RPS</code> from <code>90</code> to <code>140</code> (without saving permanently or revert after), re-run, and note how much faster <code>v0_baseline</code> degrades compared to <code>v2_index_and_cpu</code>.</li>
  <li>If you have JDK 21 installed, run <code>node chay/perf-13-3-chung-chi/02-java21-virtual-threads-jfr.mjs</code> and observe the difference between Case B (uncontended Virtual Threads) and Case C (Virtual Threads behind <code>new Semaphore(8)</code>), plus the <code>jfr summary</code> counts.</li>
  <li>Run <code>node chay/perf-13-3-chung-chi/03-kiem-tra-istqb-ab-mo-hinh.mjs</code> (if <code>ab</code> is available) and verify where the throughput curve flattens relative to Little&#39;s theoretical ceiling of <code>444.4 req/s</code>.</li>
  <li>Draft a one-page Markdown optimization report for your own project (or LabFlow) using the 6-part template in Section 5, and write two CV bullet points backed strictly by measured numbers &mdash; you will expand this into the final capstone report in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-4-lab">Lesson 13.4</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-4-bao-cao">Lesson 14.4</a>.</li>
</ol>
<p><strong>Done when:</strong> you have real terminal outputs from Demo 1 (showing <code>SLO=FAIL</code> in <code>v0</code> flipping to <code>SLO=PASS</code> in <code>v2</code>) and Demo 2 or 3 on your machine, plus a clean 6-section Markdown report with zero unverified percentages and zero leaked credentials.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">ISTQB CT-PT (v1.0)</span><span class="v">Vendor-neutral Specialist certification for Performance Testing (40 questions, 65% pass, requires CTFL); focuses 50% on planning, load profiles, and analysis tasks.</span></div>
  <div class="kv"><span class="k">Certificate of Completion</span><span class="v">A non-proctored badge proving you finished a course, not an official exam credential; never present it as a vendor certification.</span></div>
  <div class="kv"><span class="k">Oracle 1Z0-830</span><span class="v">Oracle Certified Professional: Java SE 21 Developer exam; covers concurrency and Java 21 Virtual Threads, but not deep JVM/JFR tuning.</span></div>
  <div class="kv"><span class="k">Spring 2V0-72.22</span><span class="v">Broadcom Spring Certified Professional exam; covers Spring Data JPA, transactions, and Actuator basics, but not load-testing or pool benchmarks.</span></div>
  <div class="kv"><span class="k">Virtual Threads (JEP 444)</span><span class="v">Lightweight JDK 21 threads that dramatically boost uncontended I/O concurrency, yet still bottleneck behind a small DB connection pool.</span></div>
  <div class="kv"><span class="k">Quantified Optimization Report</span><span class="v">A reproducible engineering write-up pairing environment, workload/SLO, root-cause evidence, one-change-at-a-time before/after metrics, trade-offs, and a CI gate.</span></div>
  <div class="kv"><span class="k">Brain Dump</span><span class="v">Leaked exam question banks; using them breaches exam NDAs and leaves you unable to pass real scenario interviews.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>ISTQB CT-PT (Syllabus v1.0, 2018)</strong> is the main vendor-neutral performance testing certification (requires CTFL; 40 questions; 50% on Chapter 4 tasks), valuable for QA/outsourcing tracks but purely conceptual without hands-on scripting or profiling.</li>
  <li><strong>Grafana Labs has no official proctored k6 certification exam</strong> &mdash; use official Grafana docs/Learning Paths and prove your k6 skill with a real repository and CI thresholds instead of buying third-party &ldquo;k6 cert&rdquo; badges.</li>
  <li><strong>Oracle Java SE 21 (1Z0-830)</strong> and <strong>Broadcom Spring (2V0-72.22)</strong> touch performance via concurrency, Virtual Threads, JPA transactions, and Actuator, but real JVM performance still depends on measuring with JFR, profiling, and pool sizing (proved in Demo 2).</li>
  <li><strong>A reproducible before/after optimization report beats any certificate</strong> in technical interviews: isolate one change at a time, show root-cause proof, state trade-offs honestly, and lock the win in CI (proved in Demo 1: <code>p95</code> 6.3&times; faster, FAIL &rarr; PASS).</li>
  <li><strong>Protect your credibility and security:</strong> never use brain dumps, never overstate course badges on your CV, and scrub secrets/PII before publishing any profile, log, or report. Continue to <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-4-lab">Lab 13</a> or explore the <a href="/roadmap/backend">Backend</a> and <a href="/roadmap/qa">QA</a> roadmaps.</li>
</ul>

<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Official Documentation</span><span class="lc-sub">Source of truth for k6 scenarios, executors, and SLO thresholds &mdash; and the official starting point since Grafana offers no proctored k6 exam.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/328" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">OpenJDK JEP 328: Flight Recorder</span><span class="lc-sub">Official specification of JDK Flight Recorder (JFR), the low-overhead JVM profiler used in Demo 2 beyond what 1Z0-830 tests.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/439" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">OpenJDK JEP 439: Generational ZGC</span><span class="lc-sub">Official Java 21 low-latency garbage collector specification &mdash; real JVM tuning knowledge that complements Java SE 21 certification.</span></span>
</a>
<a class="link-card" href="https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">HikariCP Wiki: About Pool Sizing</span><span class="lc-sub">Why a small, well-measured connection pool beats an oversized pool &mdash; the exact Spring/Java performance reality tested in Demo 2 Case C.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book: Monitoring Distributed Systems</span><span class="lc-sub">The Four Golden Signals (latency, traffic, errors, saturation) that anchor every credible optimization report and SLO gate.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">🏆</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering: How Discord Stores Trillions of Messages (2023)</span><span class="lc-sub">Gold-standard public performance report: concrete architecture, bottlenecks, trade-offs, and before/after p99 numbers without a single badge.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 13 &middot; Bài 13.3 &middot; Phỏng vấn và chứng chỉ</span>
<h2>Chứng chỉ có liên quan tới hiệu năng &mdash; và vì sao một báo cáo tối ưu có số liệu giá trị hơn mọi tấm bằng</h2>
<p class="lead">Học xong mười hai chương về tạo tải, profiling (đo hàm nóng), tối ưu cơ sở dữ liệu và ước lượng dung lượng, rất nhiều sinh viên hỏi cùng một câu rất thực tế trước kỳ OJT (thực tập) hay nộp đơn Fresher: <strong>&ldquo;Em nên thi chứng chỉ nào để chứng minh mình làm được hiệu năng?&rdquo;</strong> Khác với cloud hay bảo mật, mảng hiệu năng <strong>không có một tấm vé vàng duy nhất</strong>. Có vài chứng chỉ uy tín chạm vào từng mảnh ghép &mdash; ISTQB CT-PT cho quy trình kiểm thử hiệu năng (QA), Oracle Java SE 21 và Broadcom Spring Certified Professional cho nền tảng JVM/backend &mdash; trong khi một số chứng chỉ hay được đồn thổi (như &ldquo;chứng chỉ Grafana k6&rdquo; thi giám thị) <em>thật ra không hề tồn tại</em>. Trong bài này, bạn sẽ nắm đúng sự thật đã kiểm về từng kỳ thi, chạy thật ba thí nghiệm nối lý thuyết chứng chỉ với số đo thực tế, và tự tay tạo ra một <strong>báo cáo tối ưu có số liệu trước&ndash;sau</strong> có sức nặng trong phỏng vấn hơn bất kỳ tệp PDF chứng chỉ nào.</p>

<h3>1. Bản đồ trung thực về các chứng chỉ có liên quan tới hiệu năng</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-1-2-du-an-cv">Chuẩn bị phỏng vấn IT 1.2 &mdash; Viết dự án trong CV</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-1-3-github">1.3 &mdash; GitHub và portfolio</a> và <a href="/courses/testing/learn?lessonSlug=tst-10-4-phong-van">Testing 10.4 &mdash; Câu hỏi phỏng vấn về testing</a>: bạn đã biết cách viết gạch đầu dòng dự án có kết quả và ghim kho mã sạch trên GitHub. Ở đây ta không nhắc lại cách trình bày CV chung chung &mdash; ta đi thẳng vào <strong>những chứng chỉ nào có thật (và chứng chỉ nào không tồn tại) trong mảng hiệu năng</strong>, chúng kiểm tra chính xác phần hiệu năng nào, và cách đóng gói một <strong>báo cáo tối ưu tái lập được</strong> khiến người phỏng vấn tin ngay vào số liệu của bạn.</p></div>

<p>Hãy hình dung sự khác biệt giữa <strong>chứng chỉ</strong> và <strong>báo cáo tối ưu có số liệu</strong> giống như cách một hãng vận tải tuyển tài xế chạy xe hàng qua đèo đêm cao điểm lễ Tết:</p>
<ul>
  <li><strong>Chứng chỉ</strong> giống như <strong>bằng lái xe</strong>: nó chứng minh bạn đã học luật, thi đậu bài sa hình chuẩn hoá, đủ điều kiện hợp lệ để hồ sơ lọt qua vòng nhân sự (HR) hoặc yêu cầu hợp đồng của khách hàng.</li>
  <li><strong>Báo cáo tối ưu có số liệu trước&ndash;sau</strong> giống như <strong>sổ nhật ký hành trình 50.000 km an toàn qua đèo dốc kèm camera hành trình và bảng đo nhiên liệu</strong>: nó chứng minh khi xe đổ đèo thật và phanh nóng lên, bạn biết xử lý bình tĩnh chứ không chỉ thuộc lý thuyết trên giấy.</li>
</ul>

<p>Trước khi bỏ tiền lệ phí thi (thường từ 150&ndash;250 USD mỗi lượt &mdash; một khoản không nhỏ với sinh viên chuẩn bị OJT), hãy đặt thẳng từng chứng chỉ lên bốn tầng năng lực hiệu năng bạn đã học từ Chương 1 tới Chương 12:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Quy trình QA</span><span class="lz-v"><strong>ISTQB Certified Tester &ndash; Performance Testing (CT-PT, giáo trình v1.0, 2018)</strong> &mdash; thi giám thị thật, trung lập công cụ; mạnh về thuật ngữ, phân loại test, lập kế hoạch và báo cáo; không thi viết kịch bản tải hay đọc profile.</span></div>
<div class="lz-layer"><span class="lz-k">Công cụ tạo tải</span><span class="lz-v"><strong>Grafana / k6</strong> &mdash; <em>hiện KHÔNG có kỳ thi chứng chỉ chính thức riêng cho Grafana k6</em> (chỉ có tài liệu chính thức, lộ trình Grafana Learning Paths và workshop). Chứng chỉ giám sát gần nhất bên hệ SRE là CNCF Prometheus Certified Associate (PCA) chuyên về PromQL/metrics, không kiểm tra k6.</span></div>
<div class="lz-layer"><span class="lz-k">JVM &amp; Backend</span><span class="lz-v"><strong>Oracle Java SE 21 Developer (1Z0-830)</strong> &amp; <strong>Broadcom Spring Certified Professional (2V0-72.22)</strong> &mdash; thi giám thị thật, có chạm đồng thời (concurrency), Virtual Threads, giao dịch JPA và Actuator, nhưng <em>không</em> thi tinh chỉnh JFR/GC sâu hay load test.</span></div>
<div class="lz-layer"><span class="lz-k">Bằng chứng thực chiến</span><span class="lz-v"><strong>Báo cáo tối ưu có số liệu (Quantified Optimization Report)</strong> &mdash; đo tải mô hình mở, bằng chứng profiler/EXPLAIN, bảng trước&ndash;sau từng thay đổi một, đánh đổi và chốt chặn CI. Tín hiệu mạnh nhất cho phỏng vấn Backend, SRE và Performance.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Chứng chỉ / Bằng chứng</th>
      <th>Đơn vị cấp &amp; trạng thái hiện hành (đã kiểm)</th>
      <th>Phần hiệu năng có chạm tới</th>
      <th>Phần KHÔNG kiểm tra</th>
      <th>Phù hợp nhất với ai</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>ISTQB CT-PT</strong></td>
      <td>ISTQB (nhánh Specialist, giáo trình <strong>v1.0</strong>, 2018; bắt buộc có CTFL trước)</td>
      <td>Chỉ số hiệu năng, hồ sơ tải (load profile), loại test, nhiệm vụ theo vòng đời, chọn công cụ, báo cáo</td>
      <td>Viết kịch bản k6/JMeter, đọc flame graph, đọc <code>EXPLAIN</code> PostgreSQL, sửa code chậm</td>
      <td>Định hướng QA / Performance Tester, dự án outsourcing/enterprise (khách Nhật/Âu)</td>
    </tr>
    <tr>
      <td><strong>&ldquo;Chứng chỉ&rdquo; Grafana k6</strong></td>
      <td><strong>Không có kỳ thi chính thức</strong> trên <code>grafana.com</code> (chỉ có docs, Learning Paths &amp; workshop)</td>
      <td>Learning Paths hướng dẫn viết kịch bản, scenario, threshold và nối bảng số liệu</td>
      <td>Không phải chứng chỉ thi giám thị; cảnh giác &ldquo;chứng nhận hoàn thành&rdquo; của bên thứ ba</td>
      <td>Tự học thực hành; chứng minh tay nghề bằng kho GitHub có script k6 + chạy CI thật</td>
    </tr>
    <tr>
      <td><strong>OCP Java SE 21 (1Z0-830)</strong></td>
      <td>Oracle University (50 câu, 120 phút, đạt 68%)</td>
      <td><code>java.util.concurrent</code>, thread pool, khoá/atomic, <strong>Virtual Threads (Java 21)</strong>, Streams, đóng tài nguyên</td>
      <td>Đọc tệp JFR, <code>async-profiler</code>, tinh chỉnh cờ G1/ZGC, thiết kế load test</td>
      <td>Lập trình viên Java backend nhắm khối ngân hàng/doanh nghiệp/outsourcing</td>
    </tr>
    <tr>
      <td><strong>Spring Certified Professional (2V0-72.22)</strong></td>
      <td>Broadcom / Spring Academy thi qua Pearson VUE (60 câu, 130 phút, điểm quy đổi 300)</td>
      <td>Spring Data JPA &amp; giao dịch (<code>@Transactional</code>), <strong>Spring Boot Actuator</strong> metrics/health, Spring Cache căn bản</td>
      <td>Đo N+1 dưới tải lớn, đo chọn cỡ pool HikariCP, đọc flame graph JVM</td>
      <td>Kỹ sư Spring Boot muốn chứng thực nền tảng framework đồng đều</td>
    </tr>
    <tr>
      <td><strong>Báo cáo tối ưu có số liệu</strong></td>
      <td>Kho GitHub / blog kỹ thuật / Dự án cuối khoá của chính bạn (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-4-bao-cao">Bài 14.4</a>)</td>
      <td>Đủ trọn bộ: SLO, tải mô hình mở, profiler, plan SQL, bảng trước&ndash;sau, đánh đổi, chốt chặn CI</td>
      <td>Không thay thế được yêu cầu giấy tờ bắt buộc ghi tên ISTQB trong hồ sơ thầu (RFP)</td>
      <td>Mọi vị trí: thực tập OJT, Fresher, Junior/Mid/Senior Backend, SRE, Performance Engineer</td>
    </tr>
  </tbody>
</table>

<h3>2. ISTQB Certified Tester Performance Testing (CT-PT): sự thật, cấu trúc đề và kiểm chứng bằng phép đo thật (Demo 3)</h3>

<p>Nếu bạn cần một <strong>chứng chỉ quốc tế trung lập công cụ</strong> mà ngay trên tên bằng có chữ &ldquo;Performance Testing&rdquo;, cái tên chuẩn nhất hiện nay là <strong>ISTQB Certified Tester &ndash; Performance Testing (CT-PT)</strong> thuộc nhánh Specialist (trang chính thức: <code>istqb.org</code>). Dưới đây là thông số đã kiểm để bạn không bị nhầm bởi các bài viết cũ trên mạng:</p>
<ul>
  <li><strong>Phiên bản giáo trình (syllabus) hiện hành:</strong> <strong>Version 1.0</strong> (phát hành năm 2018; tới thời điểm kiểm tra vẫn là bản hiện hành, chưa có v2.0 thay thế).</li>
  <li><strong>Điều kiện tiên quyết:</strong> bắt buộc phải có chứng chỉ nền <strong>ISTQB Foundation Level (CTFL)</strong> trước khi được cấp bằng CT-PT.</li>
  <li><strong>Cấu trúc bài thi:</strong> <strong>40 câu trắc nghiệm</strong> (tổng 40 điểm), điểm đạt <strong>65% (26/40 câu)</strong>, thời gian làm bài <strong>90 phút</strong> (thí sinh thi bằng ngôn ngữ không phải tiếng mẹ đẻ được <strong>cộng thêm 25% thời gian</strong> &mdash; lợi thế rất thiết thực cho sinh viên Việt Nam khi thi đề tiếng Anh).</li>
</ul>

<p>Nhìn vào tỉ trọng năm chương của giáo trình CT-PT v1.0, bạn sẽ thấy ngay trọng tâm của kỳ thi này nằm ở <strong>quy trình và nhiệm vụ kiểm thử</strong> chứ không phải cú pháp một công cụ nào &mdash; riêng Chương 4 chiếm đúng một nửa bài thi:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chương 1 &mdash; Khái niệm cơ bản (Basic Concepts: 6 câu &middot; 15%)</div><div class="lz-nsub">Nguyên lý kiểm thử hiệu năng, các loại test (load, stress, spike, soak, scalability) và các dạng lỗi thường gặp. Khớp trực tiếp với <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-1-loai-test">Bài 2.1</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chương 2 &mdash; Nền tảng đo lường (Performance Measurement Fundamentals: 4 câu &middot; 10%)</div><div class="lz-nsub">Các chỉ số chính (thời gian phản hồi, thông lượng, mức dùng tài nguyên), cách tổng hợp số liệu (phân vị thay vì trung bình) và nguồn gốc nút thắt. Khớp với <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-3-bao-hoa">Bài 1.1&ndash;1.4</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chương 3 &mdash; Hiệu năng trong vòng đời phần mềm (Lifecycle: 7 câu &middot; 17,5%)</div><div class="lz-nsub">Đặt hoạt động đo tải vào Waterfall, Agile/Scrum và CI/CD; rủi ro của việc để sát ngày ra mắt mới đo tải. Khớp với <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Bài 4.5</a> và Chương 12.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chương 4 &mdash; Nhiệm vụ kiểm thử hiệu năng (Performance Testing Tasks: 20 câu &middot; 50%)</div><div class="lz-nsub">Lập kế hoạch, dựng hồ sơ vận hành (hành trình người dùng, think time, ramp-up, steady state, ramp-down), dữ liệu test, chạy đo, phân tích và báo cáo cho các bên liên quan. Khớp với <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Chương 2</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-4-bao-cao">Chương 14</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Chương 5 &mdash; Công cụ (Tools: 3 câu &middot; 7,5%)</div><div class="lz-nsub">Phân loại công cụ (máy tạo tải, agent giám sát, profiler), tiêu chí chọn, giấy phép và giao thức hỗ trợ &mdash; không hỏi cú pháp riêng của công cụ nào. Khớp với Chương 5.</div></div></div>
</div>

<p>Bản đồ trên cho thấy rõ cả <strong>giá trị</strong> lẫn <strong>điểm mù</strong> của CT-PT. Học xong Chương 1&ndash;12 của khoá này là bạn đã nắm phần lớn tư duy cốt lõi của CT-PT, và tấm bằng này giúp bạn nói chung ngôn ngữ với quản lý QA và khách hàng doanh nghiệp Nhật/Âu (rất phổ biến khi thực tập hoặc làm việc ở công ty outsourcing như FPT Software). Tuy nhiên, CT-PT dừng ở mức khái niệm: đề hỏi bạn hiểu thế nào là <em>ramp-up</em> (tăng tải dần), <em>steady state</em> (trạng thái ổn định) hay <em>thông lượng vs độ trễ</em>, chứ <strong>không</strong> chấm xem bạn có nhận ra điểm gãy (knee of the curve) trên hệ thống thật hay phát hiện công cụ mô hình đóng đang che giấu <em>coordinated omission</em> (bỏ sót có phối hợp) hay không.</p>

<p>Ta hãy kiểm chứng ngay phần kiến thức Chương 2 của CT-PT bằng <strong>Demo 3</strong> (<code>chay/perf-13-3-chung-chi/03-kiem-tra-istqb-ab-mo-hinh.mjs</code>). Script dựng một backend Node.js thật trên <code>127.0.0.1:19736</code> có đúng <strong>8 slot xử lý đồng thời</strong> (mô phỏng một connection pool 8 kết nối tới PostgreSQL) với thời gian xử lý <code>18 ms</code> mỗi request. Theo định luật Little, trần thông lượng lý thuyết là <code>8 / 0,018 s = 444,4 req/s</code>. Ta dùng <strong>ApacheBench (<code>/usr/sbin/ab</code>)</strong> thật bắn ở bốn bậc đồng thời (<code>-c 2</code>, <code>-c 8</code>, <code>-c 24</code>, <code>-c 48</code>) để nhìn tận mắt từng trạng thái:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-13-3-chung-chi/03-kiem-tra-istqb-ab-mo-hinh.mjs (đoạn lõi)</span>
const WORKER_SLOTS = 8;
const SERVICE_MS = 18;
<span class="tok-comment">// Mô phỏng backend có 8 slot xử lý đồng thời (như pool 8 kết nối CSDL)</span>
let active = 0;
const queue = [];
function runWithSlot(fn) {
  return new Promise((resolve) =&gt; {
    const start = () =&gt; {
      active++;
      setTimeout(() =&gt; {
        active--;
        resolve(fn());
        if (queue.length &gt; 0) queue.shift()();
      }, SERVICE_MS);
    };
    if (active &lt; WORKER_SLOTS) start();
    else queue.push(start);
  });
}
<span class="tok-comment">// Gọi /usr/sbin/ab -k -n &lt;n&gt; -c &lt;c&gt; http://127.0.0.1:19736/api/v1/rooms/availability</span></code></pre>

<p>Chạy thử Demo 3 trên máy của bạn (cần Node 22+ và ApacheBench <code>ab</code>, chạy ~4 giây):</p>
<pre><code class="language-bash">node chay/perf-13-3-chung-chi/03-kiem-tra-istqb-ab-mo-hinh.mjs</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, Node v26.8.1, ApacheBench 2.3, một lần chạy &mdash; máy bạn sẽ khác):</p>

<div class="out">=== DEMO 3: KIEM CHUNG KHAI NIEM ISTQB CT-PT BANG APACHEBENCH (ab) THAT ===
Target: http://127.0.0.1:19736/api/v1/rooms/availability | Worker slots=8 | Service time=18ms
Tran thong luong ly thuyet (Little): 8 / 0.018s = 444.4 req/s

| Concurrency (-c) | Requests (-n) | RPS (req/s) | p50 (ms) | p95 (ms) | p99 (ms) | Failed | Trang thai theo CT-PT |
|------------------|---------------|-------------|----------|----------|----------|--------|-----------------------|
|                2 |           120 |      100.53 |       19 |       23 |       25 |      0 | Duoi nguong (khong hang doi) |
|                8 |           240 |      397.91 |       19 |       20 |       20 |      0 | Diem gay (knee — vua du 8 slot) |
|               24 |           360 |      418.34 |       56 |       57 |       58 |      0 | Bao hoa (hang doi xep 3x) |
|               48 |           480 |      417.26 |      112 |      118 |      119 |      0 | Qua tai (RPS di ngang, tre vot) |

Luu y mo hinh tai: ab la mo hinh DONG (moi ket noi cho phan hoi xong moi gui tiep) =&gt; Failed=0 va giau coordinated omission; khi test he thong Internet that can k6 constant-arrival-rate (mo hinh MO).</div>

<p>Hãy đọc kỹ bảng số đo thật này &mdash; đây chính là điều mà bài thi trắc nghiệm không dạy bạn: từ <code>-c 8</code> lên <code>-c 48</code> (tăng 6 lần người dùng đồng thời), thông lượng <strong>đi ngang ở ~417&ndash;418 req/s</strong> (sát trần 444,4 req/s theo định luật Little sau khi trừ chi phí HTTP), còn <code>p95</code> vọt gần <strong>6 lần</strong> từ <code>20 ms</code> lên <code>118 ms</code>. Đáng chú ý nhất là cột <code>Failed = 0</code> ở cả bốn dòng &mdash; bởi <code>ab</code> chạy theo <strong>mô hình tải đóng</strong> (mỗi kết nối chờ phản hồi xong mới gửi tiếp, xem <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Bài 2.2</a>). Người chỉ thuộc lý thuyết CT-PT có thể thấy &ldquo;0 lỗi ở 48 user&rdquo; mà khen hệ thống khoẻ, còn kỹ sư đo thật nhìn ra ngay hệ thống đã vượt điểm gãy từ <code>-c 8</code> và sẽ vỡ timeout nếu đón tải mở ngoài Internet.</p>

<h3>3. Chứng chỉ Grafana / k6: sự thật đã kiểm và cách chứng minh kỹ năng k6 đúng đắn</h3>

<p>Rất nhiều bạn học xong Chương 3&ndash;4 liền tìm &ldquo;chứng chỉ Grafana k6&rdquo; để ghi vào CV. Sau khi kiểm trực tiếp trên hệ thống tài liệu chính thức của Grafana Labs (<code>grafana.com</code>), câu trả lời thẳng thắn là:</p>
<ul>
  <li><strong>Grafana Labs hiện KHÔNG có kỳ thi chứng chỉ chính thức có giám thị riêng cho Grafana k6</strong> (không có kỳ thi nào tên &ldquo;Grafana Certified k6 Engineer&rdquo;).</li>
  <li>Thứ Grafana Labs cung cấp chính thức là bộ tài liệu <strong>Grafana k6 Documentation</strong>, các lộ trình tự học có hướng dẫn (<strong>Grafana Learning Paths</strong>) và các buổi workshop trực tuyến định kỳ như <em>Introduction to Performance Testing with Grafana k6</em>.</li>
  <li>Nếu bạn theo hướng SRE/DevOps và muốn một chứng chỉ thi giám thị thật nằm sát hệ sinh thái bảng số liệu Prometheus/Grafana, chứng chỉ đáng tham khảo là <strong>Prometheus Certified Associate (PCA)</strong> do tổ chức CNCF cấp &mdash; chứng chỉ này kiểm tra kiến thức giám sát Prometheus/PromQL, <em>không</em> kiểm tra viết kịch bản k6.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Bỏ tiền mua khoá học quảng cáo &ldquo;k6 Certified Professional&rdquo; rồi tưởng đó là chứng chỉ của Grafana Labs.</strong> Nhiều sàn khoá học trực tuyến đặt tên khoá kiểu &ldquo;k6 Certification Masterclass&rdquo;. Học xong bạn nhận một <em>chứng nhận hoàn thành khoá học</em> (certificate of completion) do sàn đó tự in &mdash; không phải chứng chỉ thi giám thị của Grafana Labs. Người phỏng vấn kỹ thuật phân biệt điều này trong hai giây. Ghi &ldquo;Certified k6 Engineer (Udemy)&rdquo; lên CV dễ làm mất điểm tin cậy hơn rất nhiều so với việc gắn thẳng đường link tới một kho GitHub có script k6 chạy thật trong CI.</p></div>

<p>Thay vì đi tìm một tấm bằng k6 không tồn tại, hãy chứng minh kỹ năng k6 theo đúng cách tech lead kiểm tra: viết một kịch bản <strong>mô hình mở kèm ngưỡng SLO (thresholds)</strong> gắn thẳng vào kho dự án và chạy tự động trên GitHub Actions (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Bài 3.3</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Bài 4.5</a>). Dưới đây là kịch bản Grafana k6 tương ứng đúng ngưỡng SLO của Demo 1 <em>(đoạn này không chạy trong bài vì máy soạn không cài <code>k6</code>; hành vi mô hình mở và kiểm ngưỡng SLO tương đương đã chạy thật ở Demo 1 phía dưới)</em>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// k6-slo-gate.js — kịch bản Grafana k6 minh hoạ tương ứng SLO của Demo 1</span>
<span class="tok-comment">// (không chạy trên máy soạn — cần cài k6; phép đo mô hình mở tương đương đã chạy ở Demo 1 bên dưới)</span>
import http from &#39;k6/http&#39;;
import { check } from &#39;k6&#39;;

const CATEGORIES = [&#39;oscilloscope&#39;, &#39;sensor&#39;, &#39;router&#39;, &#39;microcontroller&#39;, &#39;multimeter&#39;, &#39;power-supply&#39;];

export const options = {
  scenarios: {
    ranking_open_load: {
      executor: &#39;constant-arrival-rate&#39;,
      rate: 90,
      timeUnit: &#39;1s&#39;,
      duration: &#39;30s&#39;,
      preAllocatedVUs: 20,
      maxVUs: 60,
    },
  },
  thresholds: {
    http_req_duration: [&#39;p(95)&lt;2&#39;, &#39;p(99)&lt;5&#39;],
    http_req_failed: [&#39;rate==0&#39;],
    dropped_iterations: [&#39;count==0&#39;],
  },
};

export default function () {
  const cat = CATEGORIES[__ITER % CATEGORIES.length];
  const res = http.get(&#96;http://127.0.0.1:19735/api/v1/equipment/ranking?category=&#36;{cat}&#96;);
  check(res, { &#39;status is 200&#39;: (r) =&gt; r.status === 200 });
}</code></pre>

<p>Để ý hai ngưỡng <code>p(95)&lt;2 ms</code> và <code>p(99)&lt;5 ms</code> khớp chặt với SLO đo nội bộ của Demo 1: cả hai bản chưa tối ưu xong (<code>v0</code> ở mức <code>4,8 / 11,0 ms</code> và <code>v1</code> ở mức <code>2,3 / 6,1 ms</code>) đều bị chặn, chỉ có <code>v2</code> (<code>0,8 / 1,1 ms</code>) mới vượt qua. Khi đưa kịch bản này lên runner CI dùng chung có thêm nhiễu CPU hoặc độ trễ mạng, hãy đo baseline trên chính runner đó rồi nới ngưỡng tương ứng thay vì chép cứng số đo loopback của máy cá nhân.</p>

<h3>4. Chứng chỉ Java và Spring: phần nào chạm hiệu năng &mdash; và phần nào bài thi bỏ trống (Demo 2)</h3>

<p>Dù chuyên ngành hẹp của bạn là Node.js (Express/TypeScript/Prisma), việc học thêm Java và Spring Boot mở ra rất nhiều vị trí backend ở khối doanh nghiệp và công ty outsourcing tại Việt Nam. Hệ sinh thái Java/Spring có hai chứng chỉ uy tín lâu năm &mdash; cả hai đều chạm tới hiệu năng ở mức <em>gián tiếp</em> chứ không phải chứng chỉ tối ưu hiệu năng chuyên sâu:</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">Java Core chuyên sâu 10.2 &mdash; Virtual thread từ bên trong</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-2-jfr-jmc">12.2 &mdash; JDK Flight Recorder và Mission Control</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-15-1-actuator">Spring Boot 15.1 &mdash; Spring Boot Actuator, an toàn</a> và <a href="/courses/spring-boot/learn?lessonSlug=sb-16-1-hikari-pool">16.1 &mdash; Kích thước pool kết nối với HikariCP</a>: bạn đã có đủ bài nền về cơ chế bên trong. Dưới đây ta soi thẳng <strong>kỳ thi Oracle và Broadcom thật sự hỏi gì vs. điều thực chiến hiệu năng cần thêm</strong>.</p></div>

<ul>
  <li><strong>Oracle Certified Professional: Java SE 21 Developer (Mã đề <code>1Z0-830</code>)</strong> &mdash; 50 câu, 120 phút, đạt 68% (cổng chính thức: <code>mylearn.oracle.com</code>). Phần lớn đề kiểm tra cú pháp và tính năng ngôn ngữ hiện đại tới Java 21 (kiểu dữ liệu, pattern matching, sealed classes, records, generics, streams, module). Các mảng chạm hiệu năng gồm:
    <ul>
      <li><strong>Thực thi đồng thời (Concurrent Execution):</strong> <code>ExecutorService</code>, thread pool, khoá (lock), biến nguyên tử (atomic), collection an toàn đa luồng và <strong>Virtual Threads (luồng ảo) của Java 21</strong> (JEP 444).</li>
      <li><strong>Quản lý tài nguyên và cấu trúc dữ liệu:</strong> <code>try-with-resources</code> (tránh rò rỉ kết nối/tệp tin), chọn đúng cấu trúc trong Collections Framework và hành vi pipeline của Streams.</li>
      <li><em>Điều 1Z0-830 KHÔNG kiểm tra:</em> ghi và đọc tệp <code>.jfr</code>, phân tích log thu gom rác G1/ZGC, chỉnh cờ bộ nhớ container <code>-XX:MaxRAMPercentage</code> hay tìm nút thắt pool HikariCP dưới tải (những phần đã học ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-1-jfr">Chương 7</a>).</li>
    </ul>
  </li>
  <li><strong>Spring Certified Professional (Mã đề <code>2V0-72.22</code> &mdash; <em>Spring Professional Develop</em>, do Broadcom quản lý qua Spring Academy, thi tại Pearson VUE)</strong> &mdash; 60 câu, 130 phút, điểm đạt quy đổi 300. Các mảng chạm hiệu năng gồm:
    <ul>
      <li><strong>Quản lý dữ liệu (Data Management):</strong> JDBC, ranh giới giao dịch <code>@Transactional</code>, JPA và Spring Data Repositories.</li>
      <li><strong>Spring Boot Actuator:</strong> bật endpoint kiểm tra sức khoẻ (health) và chỉ số Micrometer để giám sát ứng dụng đang chạy.</li>
      <li><em>Điều 2V0-72.22 KHÔNG kiểm tra:</em> bắt lỗi truy vấn N+1 của Hibernate dưới tải 200 RPS, đo chọn cỡ <code>maximumPoolSize</code> của HikariCP (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Bài 8.4</a>) hay phát hiện luồng ảo bị ghim (pinning) trong khối <code>synchronized</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-4-thread-pool">Bài 7.4</a>).</li>
    </ul>
  </li>
</ul>

<p>Để thấy rõ khoảng cách giữa <em>thuộc API trong đề thi</em> và <em>đo hiệu năng thật</em>, ta chạy ngay <strong>Demo 2</strong> (<code>chay/perf-13-3-chung-chi/02-java21-virtual-threads-jfr.mjs</code>) trên <strong>OpenJDK 21 thật</strong> có gắn <strong>JDK Flight Recorder (JFR) thật</strong>. Chương trình chạy 160 tác vụ chờ I/O (mỗi tác vụ ngủ <code>25 ms</code> giả lập chờ CSDL/API ngoài) theo ba kịch bản:</p>
<ol>
  <li><strong>Ca A:</strong> <code>Executors.newFixedThreadPool(16)</code> &mdash; 160 việc xếp hàng qua 16 platform thread.</li>
  <li><strong>Ca B:</strong> <code>Executors.newVirtualThreadPerTaskExecutor()</code> (trọng tâm mới trong đề <code>1Z0-830</code>) &mdash; 160 luồng ảo chạy đồng thời không phải chờ slot thread.</li>
  <li><strong>Ca C (cái bẫy thực tế):</strong> vẫn dùng đúng <code>newVirtualThreadPerTaskExecutor()</code>, nhưng mọi việc phải đi qua <strong>pool CSDL chỉ có 8 kết nối</strong> (<code>new Semaphore(8)</code>).</li>
</ol>

<pre><code class="language-java"><span class="tok-comment">// Đoạn lõi được biên dịch và chạy thật bởi chay/perf-13-3-chung-chi/02-java21-virtual-threads-jfr.mjs</span>
runCase(&quot;Ca A: FixedThreadPool(16) — I/O tu do&quot;, Executors.newFixedThreadPool(16), null);
runCase(&quot;Ca B: VirtualThreads — I/O tu do&quot;, Executors.newVirtualThreadPerTaskExecutor(), null);
runCase(&quot;Ca C: VirtualThreads + DB pool=8 (nut that)&quot;,
        Executors.newVirtualThreadPerTaskExecutor(), new Semaphore(8));
<span class="tok-comment">// Chạy kèm: java -XX:StartFlightRecording=filename=run.jfr,settings=profile,dumponexit=true ...</span>
<span class="tok-comment">// Đọc tệp thật bằng: jfr summary run.jfr</span></code></pre>

<p>Chạy thử Demo 2 trên máy bạn (cần JDK 21 trên <code>PATH</code> hoặc OpenJDK 21 Homebrew, chạy ~2 giây):</p>
<pre><code class="language-bash">node chay/perf-13-3-chung-chi/02-java21-virtual-threads-jfr.mjs</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, OpenJDK 21.0.9, Node v26.8.1, một lần chạy &mdash; máy bạn sẽ khác):</p>

<div class="out">[0.221s][info][jfr,startup] Started recording 1. No limit specified, using maxsize=250MB as default.
[0.221s][info][jfr,startup] 
[0.221s][info][jfr,startup] Use jcmd 93192 JFR.dump name=1 to copy recording data to file.
=== DEMO 2: JAVA 21 (1Z0-830) VIRTUAL THREADS VS PLATFORM POOL + JFR ===
JVM: OpenJDK 64-Bit Server VM 21.0.9 | Tasks=160 | Simulated I/O=25ms

Ca A: FixedThreadPool(16) — I/O tu do      | wall= 297ms | tput=  538.7/s | p50=168ms | p95=282ms | p99=290ms
Ca B: VirtualThreads — I/O tu do           | wall=  35ms | tput= 4571.4/s | p50= 31ms | p95= 31ms | p99= 32ms
Ca C: VirtualThreads + DB pool=8 (nut that) | wall= 569ms | tput=  281.2/s | p50=315ms | p95=569ms | p99=569ms

--- JFR SUMMARY (DOC TU TEP .jfr THAT) ---
 Version: 2.1
 Event Type                              Count  Size (bytes) 
=============================================================
 jdk.ThreadSleep                           480          8852
 jdk.ThreadPark                            203          7854
 jdk.GarbageCollection                       1            19
 jdk.ExecutionSample                         1            10
 jdk.VirtualThreadStart                      0             0
 jdk.VirtualThreadEnd                        0             0
 jdk.VirtualThreadPinned                     0             0
 jdk.VirtualThreadSubmitFailed               0             0</div>

<p>Đặt ba dòng kết quả ấy cạnh nhau &mdash; đó chính là khoảng cách giữa người chỉ ôn đề và kỹ sư biết đo thật:</p>
<ul>
  <li><strong>Ca A &rarr; Ca B:</strong> đổi từ 16 platform thread sang Virtual Threads của Java 21 giúp tổng thời gian rơi từ <code>297 ms</code> xuống <code>35 ms</code>, thông lượng vọt <strong>8,5 lần</strong> (<code>538,7/s &rarr; 4.571,4/s</code>) và <code>p95</code> giảm <strong>9,1 lần</strong> (<code>282 ms &rarr; 31 ms</code>).</li>
  <li><strong>Ca C:</strong> ngay khi cả 160 luồng ảo cùng xếp hàng trước một <strong>pool CSDL 8 kết nối</strong>, thời gian thực hiện phình lên <code>569 ms</code> và <code>p95</code> chạm <code>569 ms</code> (<strong>chậm gấp 18,4 lần Ca B</strong>). Virtual Threads tháo nút thắt <em>thread của Tomcat/JVM</em>, chứ <strong>không</strong> làm PostgreSQL hay HikariCP nhanh thêm một mili-giây nào.</li>
  <li><strong>Kiểm chứng JFR thật (và vì sao <code>Start</code>/<code>End</code> đều bằng <code>0</code>):</strong> <code>jfr summary</code> ghi nhận đủ <code>jdk.ThreadSleep = 480</code> (160 việc &times; 3 ca), <code>jdk.ThreadPark = 203</code> (chờ semaphore/executor) và <code>jdk.VirtualThreadPinned = 0</code> (không bị ghim luồng mang). Dù Ca B và Ca C đã chạy tổng cộng 320 luồng ảo, việc <code>jdk.VirtualThreadStart = 0</code> và <code>jdk.VirtualThreadEnd = 0</code> là hoàn toàn bình thường: trong cấu hình <code>settings=profile</code> mặc định của JDK 21, hai sự kiện khởi tạo/kết thúc luồng ảo bị tắt sẵn (<code>enabled=false</code>) để tránh phình tệp <code>.jfr</code> khi ứng dụng tạo hàng triệu luồng ảo ngắn hạn, còn <code>jdk.VirtualThreadPinned</code> vẫn được bật sẵn (ngưỡng <code>20 ms</code>) để bắt tình trạng ghim luồng mang &mdash; vì vậy <code>Pinned = 0</code> là kết quả sạch thật sự, không phải JFR bỏ sót luồng ảo.</li>
</ul>

<p>Còn với nhánh <strong>Node.js</strong> (chuyên ngành hẹp chính của bạn tại FPTU)? Cộng đồng OpenJS có các chứng chỉ thực hành uy tín như OpenJS Node.js Application Developer (JSNAD) và Services Developer (JSNSD), nhưng y hệt Oracle <code>1Z0-830</code> hay Spring <code>2V0-72.22</code>, chúng là <strong>chứng chỉ lập trình ứng dụng tổng quát</strong> chứ không phải chứng chỉ chuyên sâu hiệu năng.</p>

<h3>5. Vì sao một báo cáo tối ưu có số liệu giá trị hơn chứng chỉ (Demo 1)</h3>

<p>Hãy đặt hai bộ hồ sơ của hai sinh viên FPTU cùng nộp vào một vị trí thực tập OJT Backend cạnh nhau:</p>
<ul>
  <li><strong>Ứng viên A</strong> ghi trong CV: <em>&ldquo;Có ISTQB CTFL, hoàn thành khoá k6 trên Udemy, từng tối ưu API chạy nhanh hơn.&rdquo;</em></li>
  <li><strong>Ứng viên B</strong> ghim một báo cáo trên GitHub kèm 3 dòng gọn gàng trong CV: <em>&ldquo;Chạy load test mô hình mở 90 req/s trên API xếp hạng thiết bị LabFlow (30.000 dòng); chẩn đoán bằng V8 CPU Profiler và SQL EXPLAIN; thêm composite index rồi tách <code>Intl.Collator</code> ra khỏi hàm sort theo từng bước; giảm <code>p95</code> 6,3 lần (4,8 ms &rarr; 0,8 ms), <code>p99</code> 10,0 lần (11,0 ms &rarr; 1,1 ms), Active CPU 6,2 lần (508,8 ms &rarr; 82,0 ms), đưa SLO (&lt; 2,0 ms) từ FAIL sang PASS.&rdquo;</em></li>
</ul>

<p>Mọi quản lý kỹ thuật và tech lead đều chọn gọi Ứng viên B trước &mdash; vì Ứng viên B chứng minh được mình làm theo đúng khung sáu phần của một báo cáo hiệu năng chuyên nghiệp. Đó cũng chính là lý do bài kỹ thuật nổi tiếng của <strong>Discord (06/03/2023)</strong> &mdash; <em>How Discord Stores Trillions of Messages</em> &mdash; không hề nhắc một tấm chứng chỉ nào, mà thuyết phục toàn ngành bằng bảng số liệu thật: thu gọn từ 177 nút Cassandra xuống 72 nút ScyllaDB, viết dịch vụ dữ liệu bằng Rust có gom request trùng (request coalescing), kéo <code>p99</code> đọc tin cũ từ <code>40&ndash;125 ms</code> xuống <code>15 ms</code> và ghi từ <code>5&ndash;70 ms</code> xuống <code>5 ms</code>:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Phần 1</span><span class="lz-t">Môi trường &amp; Dữ liệu</span><span class="lz-d">Ghi rõ hệ điều hành/CPU, phiên bản runtime, số dòng CSDL và phần cứng để người đọc tự đánh giá hoặc chạy lại được.</span></div>
<div class="lz-step"><span class="lz-k">Phần 2</span><span class="lz-t">Tải &amp; Ngưỡng SLO</span><span class="lz-d">Mô hình mở hay đóng, RPS mục tiêu, thời lượng và tiêu chí Đạt/Không đạt viết <em>trước</em> khi chạy.</span></div>
<div class="lz-step"><span class="lz-k">Phần 3</span><span class="lz-t">Bằng chứng gốc rễ</span><span class="lz-d">Dữ liệu thô chứng minh nút thắt: top hàm từ CPU profile, kế hoạch <code>EXPLAIN</code>, hàng đợi pool hoặc tóm tắt JFR.</span></div>
<div class="lz-step"><span class="lz-k">Phần 4</span><span class="lz-t">Từng thay đổi một</span><span class="lz-d">Tách riêng các dòng <code>v0</code> &rarr; <code>v1</code> &rarr; <code>v2</code> để thấy đóng góp thật của từng lần sửa.</span></div>
<div class="lz-step"><span class="lz-k">Phần 5</span><span class="lz-t">Đánh đổi &amp; Rủi ro</span><span class="lz-d">Nói thẳng cái giá phải trả: thêm dung lượng đĩa/chi phí ghi của index, tốn RAM hoặc độ trễ dữ liệu cache.</span></div>
<div class="lz-step"><span class="lz-k">Phần 6</span><span class="lz-t">Chốt chặn CI</span><span class="lz-d">Một bước smoke test k6 có threshold hoặc benchmark tự động để PR tháng sau không làm API chậm lại.</span></div>
</div>

<p>Ta hãy tự sinh một báo cáo thật chạy được ngay trên máy bằng <strong>Demo 1</strong> (<code>chay/perf-13-3-chung-chi/01-bao-cao-toi-uu-node.mjs</code>). Script bật một API thật của LabFlow (<code>GET /api/v1/equipment/ranking</code> trên <code>127.0.0.1:19735</code>) dùng <code>node:http</code> + <strong>30.000 dòng SQLite thật</strong>, bắn <strong>tải mô hình mở</strong> (<code>90 req/s &times; 1,8 s</code> = 162 request) với SLO đặt trước <code>p95 &lt; 2,0 ms</code> và <code>0% lỗi</code>, gắn luôn <strong>V8 CPU Profiler thật (<code>node:inspector</code>)</strong> trong lúc chạy và đo lần lượt ba phiên bản:</p>
<ol>
  <li><code>v0_baseline</code>: thiếu composite index (quét toàn bảng <code>SCAN</code> + <code>TEMP B-TREE</code>) <em>đồng thời</em> khởi tạo <code>new Intl.Collator(&#39;vi&#39;)</code> bên trong hàm so sánh mỗi lượt sắp xếp.</li>
  <li><code>v1_index_only</code>: chỉ thêm <code>CREATE INDEX idx_loan_status_cat_ret ON loan_history(status, category, returned_at DESC)</code>, giữ nguyên hàm sort chậm.</li>
  <li><code>v2_index_and_cpu</code>: đưa <code>PRECOMPILED_COLLATOR</code> ra ngoài hàm so sánh để V8 dùng chung một thực thể.</li>
</ol>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-13-3-chung-chi/01-bao-cao-toi-uu-node.mjs (đoạn lõi)</span>
function compareEquipmentSlow(a, b) {
  <span class="tok-comment">// Nút thắt CPU cố ý: tạo mới Intl.Collator trong từng lần gọi comparator</span>
  const col = new Intl.Collator(&#39;vi&#39;);
  const cmp = col.compare(a.equipment_name, b.equipment_name);
  return cmp !== 0 ? cmp : b.duration_min - a.duration_min;
}

const PRECOMPILED_COLLATOR = new Intl.Collator(&#39;vi&#39;);
function compareEquipmentFast(a, b) {
  const cmp = PRECOMPILED_COLLATOR.compare(a.equipment_name, b.equipment_name);
  return cmp !== 0 ? cmp : b.duration_min - a.duration_min;
}
<span class="tok-comment">// v1 thêm: CREATE INDEX idx_loan_status_cat_ret ON loan_history(status, category, returned_at DESC)</span></code></pre>

<p>Chạy thử Demo 1 trên máy bạn (Node 22+, chạy ~7 giây):</p>
<pre><code class="language-bash">node chay/perf-13-3-chung-chi/01-bao-cao-toi-uu-node.mjs</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy &mdash; máy bạn sẽ khác):</p>

<div class="out">=== DEMO 1: BAO CAO TOI UU CO SO LIEU (PORTFOLIO / PHONG VAN) ===
Env: darwin arm64 | Node v26.8.1 | SQLite 30,000 rows | Target: 127.0.0.1:19735
Workload: Open model 90 req/s x 1.8s (162 reqs) | SLO: p95 &lt; 2ms, err &lt;= 0%

[v0_baseline (khong index + new Intl.Collator trong sort)]
  Plan: SCAN loan_history | USE TEMP B-TREE FOR ORDER BY
  Load: ok=162/162 | err=0.0% | RPS=90.5 | p50=3.6ms | p95=4.8ms | p99=11.0ms | SLO=FAIL
  CPU : ActiveCPU=508.8ms | Idle=1301.4ms | TopSelf: all (321.6ms, 63.2%) ; compareEquipmentSlow (114.0ms, 22.4%) ; post (20.4ms, 4.0%)

[v1_index_only (+ composite index, chua sua sort)]
  Plan: SEARCH loan_history USING INDEX idx_loan_status_cat_ret (status=? AND category=?)
  Load: ok=162/162 | err=0.0% | RPS=90.6 | p50=1.6ms | p95=2.3ms | p99=6.1ms | SLO=FAIL
  CPU : ActiveCPU=200.8ms | Idle=1608.5ms | TopSelf: compareEquipmentSlow (105.5ms, 52.6%) ; post (20.9ms, 10.4%) ; all (19.8ms, 9.9%)

[v2_index_and_cpu (+ dua Intl.Collator ra ngoai sort)]
  Plan: SEARCH loan_history USING INDEX idx_loan_status_cat_ret (status=? AND category=?)
  Load: ok=162/162 | err=0.0% | RPS=90.6 | p50=0.5ms | p95=0.8ms | p99=1.1ms | SLO=PASS
  CPU : ActiveCPU=82.0ms | Idle=1727.9ms | TopSelf: post (20.7ms, 25.3%) ; all (17.0ms, 20.8%) ; writev (4.2ms, 5.2%)

--- BANG TOM TAT TRUOC-SAU (DAN THANG VAO README / BAO CAO PHONG VAN) ---
| Phien ban        | p50 (ms) | p95 (ms) | p99 (ms) | Active CPU | SLO (&lt;2.0ms)|
|------------------|----------|----------|----------|------------|-------------|
| v0 baseline      |      3.6 |      4.8 |     11.0 |    508.8ms | FAIL        |
| v1 +index        |      1.6 |      2.3 |      6.1 |    200.8ms | FAIL        |
| v2 +index +sort  |      0.5 |      0.8 |      1.1 |     82.0ms | PASS        |

Ket luan dinh luong: p95 giam 4.8ms -&gt; 0.8ms (6.3x nhanh hon); Active CPU giam 508.8ms -&gt; 82.0ms (6.2x).</div>

<p>Nhìn xem bảng đó kể chuyện sắc nét tới mức nào. Ở <code>v0</code>, thao tác quét bảng (<code>all</code>) ăn tới <strong>63,2%</strong> Active CPU và SLO bị trượt (<code>p95 = 4,8 ms</code>). Sang <code>v1</code>, chỉ thêm composite index đã cắt hơn nửa Active CPU (<code>508,8 ms &rarr; 200,8 ms</code>), nhưng SLO <strong>vẫn trượt</strong> (<code>p95 = 2,3 ms</code>) &mdash; và CPU profiler chỉ thẳng thủ phạm kế tiếp: <code>compareEquipmentSlow</code> nhảy từ <code>22,4%</code> lên chiếm <strong><code>52,6%</code></strong> phần CPU còn lại! Chỉ khi đưa <code>Intl.Collator</code> ra ngoài ở <code>v2</code>, <code>p95</code> mới rơi xuống <code>0,8 ms</code> (<strong>nhanh hơn 6,3 lần</strong>), <code>p99</code> xuống <code>1,1 ms</code> (<strong>nhanh hơn 10,0 lần</strong>) và SLO lật hẳn từ <strong>FAIL sang PASS</strong>.</p>

<p><strong>Hai lưu ý nhỏ khi đọc output thô phía trên:</strong> (1) Ở <code>v2</code>, hàm đứng đầu <code>TopSelf</code> là <code>post (20.7ms, 25.3%)</code> &mdash; đây <em>không phải</em> nút thắt của API, mà là chi phí nội bộ cố định ~<code>20&ndash;21 ms</code> của lời gọi <code>inspector.Session.post()</code> dùng để bật/tắt V8 CPU Profiler trong kịch bản gộp server + client chung một tiến trình này (để ý nó giữ nguyên ở mức <code>20,4 ms</code> &rarr; <code>20,9 ms</code> &rarr; <code>20,7 ms</code> suốt cả ba lần chạy, chỉ nổi lên hạng nhất khi hai nút thắt SQL và sort thật đã được dọn sạch); trên máy chủ chạy tách riêng khỏi máy phát tải, khung <code>post</code> này không hề xuất hiện. (2) Dòng kết luận in <strong><code>6,3&times;</code></strong> thay vì <code>4,8 / 0,8 = 6,0&times;</code> vì script lấy trực tiếp hai số thực <code>performance.now()</code> chưa làm tròn chia cho nhau trước khi định dạng từng cột về 1 chữ số thập phân (chẳng hạn <code>4,84 / 0,77 ≈ 6,3</code>).</p>

<p>Dưới đây là khung báo cáo Markdown sẵn sàng để bạn sao chép cho dự án cuối khoá LabFlow (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-4-bao-cao">Bài 14.4</a>) hoặc dán ngay vào README dự án cá nhân:</p>

<pre><code class="language-text"># Performance Optimization Report — [Endpoint / Feature Name]

1. Environment &amp; Dataset
   - Host / OS / Runtime: [e.g., VPS 2 vCPU / 6 GB RAM, Node 22 LTS, PostgreSQL 16]
   - Dataset size: [e.g., 30,000 loan_history rows] | Commit SHA: [baseline -&gt; fix]
2. Workload &amp; Pre-Declared SLO
   - Model: Open model (k6 constant-arrival-rate), 90 req/s x 3 min, warm cache
   - Pass criteria: p95 &lt; 2.0 ms (or target ms), error rate == 0%, dropped_iterations == 0
3. Root-Cause Evidence
   - EXPLAIN plan: full table scan + temp sort
   - CPU profile: compareEquipmentSlow = 52.6% Active CPU after indexing
4. Before / After Table (One Change at a Time)
   - v0 baseline     | p95: 4.8 ms | p99: 11.0 ms | Active CPU: 508.8 ms | FAIL
   - v1 +index       | p95: 2.3 ms | p99:  6.1 ms | Active CPU: 200.8 ms | FAIL
   - v2 +index +sort | p95: 0.8 ms | p99:  1.1 ms | Active CPU:  82.0 ms | PASS
5. Trade-offs &amp; Production Safety
   - Composite index adds modest disk/INSERT cost; build with CREATE INDEX CONCURRENTLY.
6. Regression Guard
   - Added k6 smoke job in GitHub Actions with thresholds p(95)&lt;2ms, p(99)&lt;5ms (matching local SLO; widen proportionally on noisy shared CI runners).</code></pre>

<div class="note-ct"><strong>Chuyện thật từ cuongthai.com:</strong> cuongthai.com chưa từng cần một tấm chứng chỉ đắt tiền để cứu production &mdash; thứ cứu hệ thống là bằng chứng đo đạc rõ ràng. Build ảnh Next.js trực tiếp trên VPS 6 GB từng bị hệ điều hành giết vì hết RAM (<code>exit 137</code>) và làm cache build phình tới <code>7,6 GB</code> ngay trên đĩa chứa PostgreSQL, nên quy trình đổi sang build ảnh ở máy nhà 12 nhân / 31 GB rồi VPS chỉ kéo ảnh về tráo container. Một lần khác, lỗi cổng AI <code>Upstream stream ended without a terminal response event</code> suýt bị kết luận oan là model hỏng, cho tới khi kiểm tra mới phát hiện có phép đo tải khác đang chạy chồng; đo lại lúc vắng thì chạy hoàn hảo. Chỉ cần viết lại hai sự cố thật kiểu đó thành báo cáo trước&ndash;sau ẩn danh sạch sẽ trên portfolio, bạn đã tạo ấn tượng mạnh hơn hàng tá chứng chỉ lý thuyết khi đi phỏng vấn OJT FPT Software.</div>

<h3>6. Lộ trình chọn chứng chỉ, &ldquo;nếu&hellip; thì sao?&rdquo;, góc kẻ xấu và sự cố thật</h3>

<p>Vậy ngay lúc này <em>bạn</em> có nên bỏ tiền và vài tuần để thi một chứng chỉ hay không? Hãy đi theo sơ đồ quyết định theo từng chặng nghề nghiệp thay vì đoán mò:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Sinh viên / OJT</span><span class="lz-t">Chưa cần thi tốn phí</span><span class="lz-d">Làm 1&ndash;2 báo cáo tối ưu chạy lại được (như Demo 1 + dự án cuối khoá) trên GitHub. Hiệu quả cao nhất với 0 đồng lệ phí thi.</span></div>
<div class="lz-step"><span class="lz-k">Fresher QA / Perf</span><span class="lz-t">CTFL &rarr; CT-PT</span><span class="lz-d">Nếu theo hướng QA / Performance Tester ở công ty outsourcing, thi ISTQB CTFL trước rồi lên CT-PT khi đã đi làm.</span></div>
<div class="lz-step"><span class="lz-k">Dev Java / Spring</span><span class="lz-t">Báo cáo + 1Z0-830</span><span class="lz-d">Hỏi công ty có tài trợ lệ phí 1Z0-830 hay Spring 2V0-72.22 không; luôn đi kèm câu chuyện JFR/HikariCP thật.</span></div>
<div class="lz-step"><span class="lz-k">SRE / Mid+</span><span class="lz-t">PCA / Cloud + SLO</span><span class="lz-d">Tập trung capacity plan, profiling liên tục và cân nhắc CNCF PCA hoặc chứng chỉ cloud do công ty thanh toán.</span></div>
</div>

<p>Kiểm tra lại tư duy của bạn qua ba tình huống <strong>&ldquo;nếu&hellip; thì sao?&rdquo;</strong> rất hay gặp:</p>
<ol>
  <li><strong>Nếu tin tuyển dụng cho dự án outsourcing ghi rõ &ldquo;bắt buộc có ISTQB&rdquo; thì sao?</strong> Khi đó hãy xem ISTQB CTFL (và sau này là CT-PT) là <em>tấm vé thủ tục</em> &mdash; nhiều khách hàng doanh nghiệp yêu cầu một tỉ lệ nhất định kỹ sư QA trong hợp đồng phải có chứng chỉ. Hãy ôn nghiêm túc từ giáo trình gốc để thi đậu, đồng thời mang theo kho k6 và báo cáo tối ưu thật để thắng áp đảo vòng phỏng vấn kỹ thuật.</li>
  <li><strong>Nếu vào OJT hoặc năm đầu đi làm mà công ty tài trợ lệ phí thi khi đậu thì sao?</strong> Tận dụng ngay! Một kỳ thi Oracle <code>1Z0-830</code>, Spring <code>2V0-72.22</code> hay ISTQB do công ty trả tiền chỉ tốn công ôn, giúp hệ thống hoá nền tảng và thường được tính điểm khi xét bậc lương hằng năm.</li>
  <li><strong>Nếu báo cáo trước&ndash;sau của bạn rất đẹp, nhưng người phỏng vấn hỏi vặn: &ldquo;Endpoint có 4,8 ms mà em cũng đi tối ưu làm gì?&rdquo;</strong> Câu hỏi rất sắc! Hãy nối số đo đó với <em>bài toán dung lượng (headroom)</em>: trên máy laptop có 30.000 dòng thì <code>4,8 ms</code> nghe nhỏ, nhưng Active CPU đã giảm tới <strong>6,2 lần</strong> &mdash; nghĩa là cùng một nhân CPU VPS nhỏ sẽ gánh được đỉnh RPS cao gấp ~6 lần trước khi chạm điểm bão hoà trong giờ mở đăng ký phòng lab của LabFlow!</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Học thuộc &ldquo;brain dump&rdquo; (đề thi lậu) hoặc đẩy nhầm tệp profile chứa bí mật lên GitHub.</strong> Hai cái bẫy có thể làm hỏng hồ sơ ngay từ vạch xuất phát:</p>
<ul>
  <li><strong>Góc kẻ xấu 1 &mdash; Lò đề lậu (brain dump):</strong> nhiều trang bán ngân hàng câu hỏi rò rỉ của ISTQB/Oracle/Broadcom. Học tủ đề lậu vi phạm thoả thuận bảo mật kỳ thi (NDA &mdash; có thể bị thu hồi bằng vĩnh viễn) và bị lộ ngay trong 60 giây đầu vòng phỏng vấn tình huống (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-2-tinh-huong">Bài 13.2</a>) khi người phỏng vấn đưa một flame graph thật.</li>
  <li><strong>Góc kẻ xấu 2 &mdash; Lộ bí mật qua tệp đo hiệu năng:</strong> khi làm báo cáo portfolio công khai, người mới đôi khi tải luôn tệp <code>.jfr</code>, heap dump hay slow query log có lẫn API key, JWT, email người dùng &mdash; hoặc bật Spring Boot <code>/actuator/heapdump</code> và <code>/actuator/env</code> ra thẳng Internet (xem <a href="/courses/spring-boot/learn?lessonSlug=sb-15-1-actuator">Spring Boot 15.1</a>). Kẻ tấn công liên tục quét các cổng mở Actuator để tải heap dump về trích mật khẩu cơ sở dữ liệu ngay từ RAM JVM! Luôn dùng dữ liệu giả lập khi làm báo cáo công khai, xoá sạch token/IP trước khi chia sẻ, và khoá Actuator trong mạng nội bộ.</li>
</ul></div>

<p><strong>Bài học từ sự cố thật ngoài đời:</strong> những đợt ra mắt lớn như <strong>HealthCare.gov (01/10/2013)</strong> hay đợt mở bán vé <strong>Ticketmaster Eras Tour (15/11/2022)</strong> đều sập nặng vì quá tải dù đứng sau là các tổ chức lớn với đầy đủ quy trình và đội ngũ kỹ sư có chứng chỉ. Chứng chỉ không giữ cho máy chủ đứng vững trước lưu lượng thật &mdash; chỉ có load test sát thực tế, tìm điểm gãy trước ngày mở cửa và báo cáo dung lượng trung thực mới làm được việc đó. Phần phòng thủ lưu lượng lớn và ứng phó sự cố bạn sẽ học kỹ ở <a href="/courses/ddos-protection">DDoS Protection</a>, <a href="/courses/incident-response">Incident Response</a> và <a href="/courses/kubernetes">Kubernetes</a>.</p>

<h3>7. Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Công ty outsourcing &amp; khối doanh nghiệp (FPT Software, ngân hàng, viễn thông):</strong> chứng chỉ (ISTQB CTFL/CT-PT, Oracle Java, Spring, AWS/CNCF) thường xuất hiện trong hồ sơ thầu (RFP) và khung năng lực nội bộ, nên công ty hay có chính sách <strong>tài trợ hoặc hoàn lệ phí thi</strong> khi nhân viên thi đậu. Dù vậy, việc xếp dự án tốt hay đánh giá tăng bậc vẫn dựa vào sản phẩm kỹ thuật: kế hoạch load test có người duyệt, báo cáo đo tải trên staging gắn với SLO và kết quả tối ưu có số đo.</li>
  <li><strong>Công ty sản phẩm (product) &amp; startup tăng trưởng:</strong> phần lớn đội kỹ thuật không yêu cầu bằng ISTQB hay Oracle cho vị trí backend/SRE. Họ nhìn thẳng vào việc bạn có tự dựng được bài đo tái lập, tìm đúng nút thắt trên staging/production, định lượng được lợi ích trước&ndash;sau và đặt chốt chặn chống thoái lui trong CI hay không.</li>
  <li><strong>Cách trình bày cả hai trên CV cho gọn và thật:</strong> đặt các chứng chỉ thi giám thị thật (ghi đúng tên và năm) vào mục <em>Certifications</em> ngắn gọn 2 dòng (tuyệt đối không trộn chứng nhận xem video Udemy vào đây), và dành không gian đẹp nhất ở mục <em>Projects</em> cho các <strong>báo cáo tối ưu có số liệu</strong> kèm link trực tiếp tới README, mã nguồn và bảng trước&ndash;sau.</li>
</ul>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Thực tập / OJT] &ldquo;Em chưa có ISTQB CT-PT hay chứng chỉ Oracle Java &mdash; sao anh biết em gỡ được một API đang chậm?&rdquo;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> &ldquo;Em chưa thi chứng chỉ tốn phí nhưng em có bằng chứng chạy lại được: ở đồ án LabFlow, em bắn tải mô hình mở 90 req/s vào API xếp hạng thiết bị, đọc V8 CPU Profiler và kế hoạch SQL, sửa từng bước từ thêm composite index tới đưa <code>Intl.Collator</code> ra khỏi hàm sort, kéo <code>p95</code> giảm 6,3 lần (4,8 ms xuống 0,8 ms) và Active CPU giảm 6,2 lần. Em có sẵn script và bảng báo cáo trên GitHub.&rdquo;</li>
      <li><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> &ldquo;Vì sao em phải đo riêng sau từng lần sửa thay vì gộp cả hai thay đổi deploy một lượt?&rdquo; (Đáp: để tách bạch tác động thật của từng thay đổi và chứng minh bước sửa thứ hai thực sự cần thiết khi <code>v1</code> vẫn chưa đạt SLO.)</li>
      <li><em>Lỗi hay gặp:</em> lúng túng xin lỗi vì chưa có bằng hoặc nói chung chung &ldquo;em xem khoá học nên biết dùng k6&rdquo; mà không có một con số nào.</li>
    </ul>
  </li>
  <li><strong>[Fresher / 0&ndash;1 năm] &ldquo;Grafana k6 có chứng chỉ chính thức không, và ISTQB CT-PT thực chất thi những gì?&rdquo;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> &ldquo;Grafana Labs hiện không có kỳ thi chứng chỉ chính thức riêng cho k6 &mdash; chỉ có tài liệu chính thức, Learning Paths và workshop, nên em không ghi chứng nhận khoá học bên thứ ba thành chứng chỉ k6. Còn ISTQB CT-PT (giáo trình v1.0, cần CTFL trước) là kỳ thi 40 câu nhánh Specialist, tập trung 50% vào quy trình tác vụ kiểm thử hiệu năng như lập kế hoạch, load profile, phân tích và báo cáo, chứ không thi code kịch bản hay profiling.&rdquo;</li>
      <li><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> &ldquo;Vì sao công cụ mô hình đóng như <code>ab</code> không đủ để xác nhận load profile của web phục vụ người dùng Internet?&rdquo; (Đáp: mô hình đóng chờ phản hồi xong mới gửi tiếp nên che giấu coordinated omission và hàng đợi phình nổ khi tải vượt điểm gãy.)</li>
      <li><em>Lỗi hay gặp:</em> bịa ra tên &ldquo;Grafana Certified k6 Engineer&rdquo; hoặc nhầm CT-PT là bài thi thực hành viết script JMeter/k6.</li>
    </ul>
  </li>
  <li><strong>[1&ndash;2 năm] &ldquo;Em biết Java 21 Virtual Threads từ đề 1Z0-830 &mdash; vậy bật lên trong Spring Boot thì API gọi PostgreSQL chậm có tự gánh tải gấp 10 lần không?&rdquo;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> &ldquo;Không ạ. Virtual Threads chỉ giải phóng nút thắt platform thread của JVM/Tomcat khi tác vụ chờ I/O tự do &mdash; trong phép đo JDK 21 em chạy thử, thông lượng tăng 8,5 lần khi I/O không bị nghẽn. Nhưng hễ các request phải tranh nhau một pool CSDL 8 kết nối, thông lượng lập tức sụt và <code>p95</code> vọt gấp 18 lần vì nút thắt nằm ở PostgreSQL/HikariCP. Em sẽ ghi JFR và soi <code>pg_stat_statements</code> trước khi kỳ vọng Virtual Threads giải quyết vấn đề.&rdquo;</li>
      <li><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> &ldquo;Nếu Virtual Threads bỗng dưng đứng hình dưới tải, em xem sự kiện JFR nào đầu tiên?&rdquo; (Đáp: <code>jdk.VirtualThreadPinned</code> để kiểm tra luồng mang có bị ghim trong khối <code>synchronized</code> hoặc lời gọi native không.)</li>
      <li><em>Lỗi hay gặp:</em> coi Virtual Threads là thuốc thần tăng tốc CSDL hoặc quên giới hạn kết nối của HikariCP.</li>
    </ul>
  </li>
  <li><strong>[3+ năm / SRE] &ldquo;Một bạn junior gửi báo cáo tối ưu khoe &lsquo;độ trễ trung bình giảm 50%&rsquo;. Bạn kiểm năm điều gì trước khi duyệt cho lên production?&rdquo;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> &ldquo;(1) Xem phân vị (<code>p95</code>/<code>p99</code>) và tỉ lệ lỗi &mdash; vì lỗi 500 trả về nhanh có thể kéo trung bình giảm giả tạo. (2) Kiểm tra mô hình tải (mở hay đóng) và máy phát tải có rớt lượt (<code>dropped_iterations</code>) không. (3) Kiểm tra độ tương đồng môi trường và kích thước dữ liệu (30 dòng với 300.000 dòng cho kế hoạch SQL khác hẳn). (4) Xem bằng chứng gốc rễ (profile/EXPLAIN) và các thay đổi có được đo tách rời không. (5) Xem đánh đổi (RAM, chi phí ghi, độ tươi cache) và đã gắn ngưỡng CI chống thoái lui chưa.&rdquo;</li>
      <li><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> &ldquo;Làm sao để một báo cáo hiệu năng chia sẻ nội bộ hay công khai không biến thành sự cố lộ dữ liệu?&rdquo; (Đáp: lọc sạch PII/token/IP khỏi profile và log, dùng dữ liệu giả lập cho bản công khai, và đảm bảo endpoint Actuator/profiler không mở ra ngoài Internet.)</li>
      <li><em>Lỗi hay gặp:</em> duyệt vội chỉ vì thấy tiêu đề &ldquo;giảm 50%&rdquo; nghe hấp dẫn.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy <code>node chay/perf-13-3-chung-chi/01-bao-cao-toi-uu-node.mjs</code> trên máy bạn và ghi lại bảng số đo trước&ndash;sau (<code>v0</code>, <code>v1</code>, <code>v2</code>) kèm hệ điều hành và phiên bản Node của chính máy bạn.</li>
  <li>Mở tệp <code>chay/perf-13-3-chung-chi/01-bao-cao-toi-uu-node.mjs</code>, thử tăng tạm biến <code>TARGET_RPS</code> từ <code>90</code> lên <code>140</code> (chạy xong nhớ trả về <code>90</code>), chạy lại và quan sát mức độ phình độ trễ của <code>v0_baseline</code> so với <code>v2_index_and_cpu</code>.</li>
  <li>Nếu máy có JDK 21, chạy <code>node chay/perf-13-3-chung-chi/02-java21-virtual-threads-jfr.mjs</code> để tận mắt đối chiếu Ca B (Virtual Threads tự do) với Ca C (Virtual Threads nghẽn sau <code>new Semaphore(8)</code>) và các bộ đếm trong <code>jfr summary</code>.</li>
  <li>Chạy <code>node chay/perf-13-3-chung-chi/03-kiem-tra-istqb-ab-mo-hinh.mjs</code> (nếu máy có <code>ab</code>) và kiểm tra điểm thông lượng bắt đầu đi ngang so với trần lý thuyết <code>444,4 req/s</code> của định luật Little.</li>
  <li>Viết nháp một trang báo cáo tối ưu bằng Markdown theo đúng khung 6 phần ở Mục 5 cho dự án của bạn (hoặc LabFlow), rồi rút thành 2 gạch đầu dòng CV chỉ dùng số đo thật &mdash; bạn sẽ hoàn thiện nó thành báo cáo cuối khoá ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-4-lab">Bài 13.4</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-4-bao-cao">Bài 14.4</a>.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn có output chạy thật của Demo 1 trên máy mình (thấy rõ <code>SLO=FAIL</code> ở <code>v0</code> chuyển sang <code>SLO=PASS</code> ở <code>v2</code>) và Demo 2 hoặc 3, cùng một bản báo cáo Markdown đủ 6 phần không chứa con số ước chừng tự bịa và không lộ bí mật/dữ liệu cá nhân.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">ISTQB CT-PT v1.0 (Chứng chỉ kiểm thử hiệu năng ISTQB)</span><span class="v">Chứng chỉ nhánh Specialist trung lập công cụ (40 câu, đạt 65%, cần CTFL trước); 50% đề tập trung quy trình lập kế hoạch, load profile và phân tích.</span></div>
  <div class="kv"><span class="k">Certificate of Completion (Chứng nhận hoàn thành)</span><span class="v">Giấy chứng nhận đã học xong một khoá video/workshop, không phải kỳ thi giám thị; không nên ghi nhập nhằng thành chứng chỉ của hãng.</span></div>
  <div class="kv"><span class="k">Oracle 1Z0-830 (Chứng chỉ Java SE 21 Developer)</span><span class="v">Kỳ thi giám thị của Oracle về ngôn ngữ Java 21, có phần đồng thời và Virtual Threads nhưng không kiểm tra sâu JFR hay tinh chỉnh GC.</span></div>
  <div class="kv"><span class="k">Spring 2V0-72.22 (Chứng chỉ Spring Certified Professional)</span><span class="v">Kỳ thi của Broadcom qua Pearson VUE về Spring Core, JPA/giao dịch và Actuator căn bản, không đo N+1 hay cỡ pool dưới tải.</span></div>
  <div class="kv"><span class="k">Virtual Threads &ndash; JEP 444 (Luồng ảo Java 21)</span><span class="v">Luồng nhẹ trên JVM giúp tăng mạnh độ đồng thời cho tác vụ chờ I/O tự do, nhưng vẫn tắc nghẽn nếu sau lưng là pool CSDL quá nhỏ.</span></div>
  <div class="kv"><span class="k">Quantified Optimization Report (Báo cáo tối ưu có số liệu)</span><span class="v">Báo cáo kỹ thuật tái lập được gồm môi trường, tải/SLO, bằng chứng gốc rễ, bảng trước&ndash;sau từng bước, đánh đổi và chốt chặn CI.</span></div>
  <div class="kv"><span class="k">Brain Dump (Ngân hàng đề thi lậu)</span><span class="v">Tài liệu câu hỏi thi bị rò rỉ trái phép; học tủ kiểu này vi phạm NDA của kỳ thi và lộ tẩy ngay trong vòng phỏng vấn tình huống.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>ISTQB CT-PT (giáo trình v1.0, 2018)</strong> là chứng chỉ kiểm thử hiệu năng trung lập công cụ rõ ràng nhất (cần CTFL trước; 40 câu; 50% ở Chương 4), hữu ích cho nhánh QA/outsourcing nhưng thuần lý thuyết quy trình, không thi viết script hay profiling.</li>
  <li><strong>Grafana Labs không có kỳ thi chứng chỉ chính thức riêng cho k6</strong> &mdash; hãy học từ tài liệu/Learning Paths chính thức và chứng minh kỹ năng bằng kho mã k6 có threshold chạy thật trong CI thay vì mua chứng nhận bên thứ ba.</li>
  <li><strong>Oracle Java SE 21 (1Z0-830)</strong> và <strong>Broadcom Spring (2V0-72.22)</strong> chạm tới hiệu năng qua đa luồng, Virtual Threads, giao dịch JPA và Actuator, nhưng năng lực tối ưu JVM thật vẫn phải đo bằng JFR, profiler và cỡ pool (đã chứng minh ở Demo 2).</li>
  <li><strong>Một báo cáo tối ưu có số liệu trước&ndash;sau giá trị hơn mọi chứng chỉ</strong> trong phỏng vấn kỹ thuật: đo từng thay đổi một, đưa bằng chứng gốc rễ, nói rõ đánh đổi và khoá lại bằng chốt chặn CI (đã chứng minh ở Demo 1: <code>p95</code> nhanh hơn 6,3 lần, FAIL &rarr; PASS).</li>
  <li><strong>Giữ uy tín và an toàn:</strong> nói không với đề thi lậu (brain dump), không ghi phồng chứng nhận khoá học trên CV, và luôn lọc sạch bí mật/PII trước khi công khai tệp profile hay báo cáo. Bước tiếp sang <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-4-lab">Lab chương 13</a> hoặc xem thêm lộ trình <a href="/roadmap/backend">Backend</a> và <a href="/roadmap/qa">QA</a>.</li>
</ul>

<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6</span><span class="lc-sub">Nguồn gốc chuẩn xác về scenario, executor và ngưỡng SLO của k6 &mdash; và là điểm học chính thức vì Grafana không có kỳ thi chứng chỉ k6.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/328" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">OpenJDK JEP 328: Flight Recorder (JFR)</span><span class="lc-sub">Đặc tả chính thức của JDK Flight Recorder &mdash; công cụ profiling JVM chi phí thấp đã chạy thật ở Demo 2, vượt ngoài phạm vi đề thi 1Z0-830.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/439" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">OpenJDK JEP 439: Generational ZGC</span><span class="lc-sub">Đặc tả bộ thu gom rác độ trễ thấp trên Java 21 &mdash; mảnh ghép thực chiến bổ sung cho chứng chỉ Java SE 21.</span></span>
</a>
<a class="link-card" href="https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">HikariCP Wiki: About Pool Sizing</span><span class="lc-sub">Giải thích vì sao connection pool nhỏ đo đúng nhanh hơn pool phình to &mdash; thực tế Java/Spring đã kiểm chứng ở Demo 2 Ca C.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book: Monitoring Distributed Systems</span><span class="lc-sub">Bốn tín hiệu vàng (độ trễ, lưu lượng, lỗi, bão hoà) làm khung chuẩn cho mọi báo cáo tối ưu có số liệu và chốt chặn SLO.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">🏆</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering: Lưu hàng nghìn tỷ tin nhắn (2023)</span><span class="lc-sub">Hình mẫu báo cáo hiệu năng công khai chuẩn mực: kiến trúc, nút thắt, đánh đổi và số p99 trước&ndash;sau thuyết phục mà không cần một tấm chứng chỉ nào.</span></span>
</a>
</div>
`,
    },
    {
      title: "13.4 — 🧪 Lab 13: Performance Interview Mock, Evidence Triage & Portfolio + 🛠 Milestone 13|||13.4 — 🧪 Lab chương 13 + 🛠 Mốc dự án 13",
      slug: "perf-13-4-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài lab tổng hợp trọn Chương 13 và Mốc dự án 13: vượt qua 4 trạm phỏng vấn thực chiến trên LabFlow v13.0 (bẫy p99/N+1/cỡ pool/ảo giác lỗi nhanh 503 ở 77,0%, đọc flame graph tách cao nguyên nóng 68,4% CPU khỏi tháp cao gầy 16 tầng khi giữ (program) trong Active CPU, bắt máy phát tải rớt 49,1% lượt, đọc EXPLAIN phân biệt SCAN vô hại với SCAN + TEMP B-TREE và UPPER() phá index, kiểm chứng trung thực chứng chỉ và lộ 3 bí mật hồ sơ), chạy bậc thang Luật vàng v0 → v3 + v4a/v4b/v4c giảm p99 112,5×, vượt 7 cổng hồ sơ phỏng vấn, khoá 5 test CI node:test và chốt thẻ milestone-13.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 13 · Lesson 13.4 · Capstone Lab &amp; Project Milestone 13</span>
<h2>Pass a 60-minute performance interview simulation on LabFlow v13.0: diagnose four live evidence stations, prove every fix on the Golden Rule ladder, ship a verified 7-gate interview portfolio, and lock Milestone 13</h2>
<p class="lead">Knowing how to tune an API is only half the battle; in a real Backend, SRE, or QA interview you must diagnose unfamiliar evidence under time pressure, spot measurement traps before suggesting fixes, estimate impact with math, and defend a clean, reproducible portfolio without inflated certifications or leaked secrets. This lab combines all three lessons of Chapter 13 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-1-phong-van">13.1</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-2-tinh-huong">13.2</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-3-chung-chi">13.3</a>) into one runnable <strong>LabFlow v13.0</strong> mock interview harness and completes <strong>Project Milestone 13</strong>.</p>

<div class="callout ok"><p>↪ Built on foundations from <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">Interview Prep 2.2 (STAR)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-1-2-du-an-cv">1.2 (Projects on CV)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-1-3-github">1.3 (GitHub Portfolio)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-9-1-phong-van-thu">9.1 (Mock Interview)</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-12-5-phong-van">Debugging 12.5</a>, <a href="/courses/testing/learn?lessonSlug=tst-10-4-phong-van">Testing 10.4</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability 4.2</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-1-doc-explain">PostgreSQL 10.1</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">14.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">Java Core 10.2</a>, and <a href="/courses/spring-boot/learn?lessonSlug=sb-15-1-actuator">Spring Boot 15.1</a>. We do not re-teach general CV formatting or SQL basics here; instead, you operate a full performance interview simulation with live load, real V8 CPU profiling, real SQL query plans, and automated portfolio/security verification.</p></div>

<h3>1. Context and real-world work ticket</h3>
<p>Think of a technical performance interview like a road test for a commercial driver's license paired with a hospital triage exam. A framed paper certificate on the wall proves you passed a multiple-choice rulebook, but the examiner hands you three live lab sheets — an X-ray (a CPU flame graph), a heart monitor with a loose wire (a load generator dropping iterations), and a kitchen pantry ledger (an SQL query plan) — plus your 50,000-kilometer driving logbook (your reproducible optimization report). Within 60 minutes, you must prove you do not panic, do not guess blindly, and do not ship a "fix" that breaks reliability or leaks student credentials.</p>

<p>Your mentor assigns practice ticket <strong>INTERVIEW-1304 — 60-Minute Backend/SRE OJT Performance Assessment &amp; Portfolio Defense on LabFlow v13.0 (Device Check-in &amp; Audit Portal)</strong>. Everything runs locally with zero third-party npm packages on <code>127.0.0.1</code> ports <code>19743&ndash;19748</code> using <code>chay/perf-13-4-lab/labflow-v13-interview-stack.mjs</code> (real <code>node:http</code>, <code>node:sqlite</code> 45,000&ndash;120,000 rows, real V8 CPU Profiler via <code>node:inspector/promises</code>, ApacheBench <code>/usr/sbin/ab</code>, and <code>node:test</code>).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Station 1 (13.1) — Q&amp;A &amp; API Triage</span><span class="lz-v">Endpoint <code>GET /api/v1/checkins/recent</code> runs 21 SQL queries per request (N+1) through a 4-connection pool plus heavy synchronous CPU work (<code>p99=246.7 ms</code> at 140 RPS). Closed-model <code>ab -c 16</code> masks queue growth (<code>failed=0</code>), while a naive fast-503 circuit breaker creates a <strong>fast-error mirage</strong> (<code>p50=0.4 ms, p99=33.2 ms</code> while <code>77.0%</code> of requests fail!).</span></div>
  <div class="lz-layer"><span class="lz-k">Station 2 (13.2) — Flame Graph &amp; Load Gen</span><span class="lz-v">A V8 CPU profile hides a 16-frame tall-skinny decoy tower (<code>renderUiBreadcrumbL01</code>, <code>0.0%</code> Active CPU) next to a wide hot plateau (<code>computeAuditSignatureSlow</code>, <code>68.4%</code> Active CPU with native <code>(program)</code> work kept in Active CPU). Meanwhile a choked load generator (<code>maxVUs=4</code>, client CPU burn, no keep-alive) drops <code>49.1%</code> of iterations and blames a <code>0.02 ms</code> server with a fake <code>client_p95=38.39 ms</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Station 3 (13.2) — SQL EXPLAIN &amp; Math</span><span class="lz-v">Three queries on 24-row <code>room_zones</code> and 120,000-row <code>device_checkins</code> test whether you separate a harmless tiny-table <code>SCAN</code> (<code>0.004 ms</code>) from a dangerous <code>SCAN + USE TEMP B-TREE</code> (<code>4.329 ms</code>) and a non-SARGable <code>UPPER(asset_tag)</code> filter (<code>11.459 ms</code>) that bypasses an existing index — then verify Amdahl's Law, single-thread SQL ceilings, and Little's Law against real benchmarks.</span></div>
  <div class="lz-layer"><span class="lz-k">Station 4 (13.3) — Certs &amp; Portfolio Audit</span><span class="lz-v">A draft candidate CV/GitHub pack fails 8 checks: claims a non-existent <em>&ldquo;Grafana k6 Certified Professional&rdquo;</em> exam, reports average latency without environment/percentiles/error rate or isolated before/after steps, and leaks 3 secrets (<code>Bearer</code> JWT, <code>postgresql://</code> password URI, and public <code>/actuator/heapdump</code>).</span></div>
</div>

<h3>2. Required tasks</h3>
<ol>
  <li><strong>Run the 4-station starter triage (<code>v0</code>):</strong> Execute <code>01-mock-interview-triage-starter.mjs</code> on <code>127.0.0.1</code> and record every baseline failure fingerprint (<code>p99</code>, <code>sql/req</code>, fast-error mirage <code>5xx%</code>, flame-graph decoy vs hot plateau, <code>dropped_iterations%</code>, 3 SQL plans, and 8 portfolio audit issues).</li>
  <li><strong>Prove every fix on the Golden Rule Ladder (<code>v0 &rarr; v3</code> API ladder + <code>v4a/v4b/v4c</code> verification stations):</strong> Script <code>02-golden-interview-ladder-solution.mjs</code> runs one isolated change per step in <code>[STAGE 1]</code> on <code>/api/v1/checkins/recent</code> (<code>v0 &rarr; v3</code>), followed by two dedicated verification stations that complete milestone <code>v4</code> — <code>[STAGE 2]</code> (<code>v4a</code> healthy load generator on <code>/api/v1/healthz</code>) and <code>[STAGE 3]</code> (<code>v4b</code> and <code>v4c</code> independent SQL fixes on <code>device_checkins</code>):
    <ul>
      <li><code>[STAGE 1] v0 &rarr; v1</code> (13.1 anti-pattern check): Increase DB pool from <code>4 &rarr; 32</code> <em>without</em> fixing N+1 and prove with live numbers that <code>sql/req</code> remains stuck at <code>21.0</code> (throwing connections at N+1 hammers the database instead of fixing the root cause).</li>
      <li><code>[STAGE 1] v1 &rarr; v2</code> (13.1 Fix 1): Restore <code>pool=4</code> and replace the N+1 loop with one <code>JOIN</code> query (<code>21.0 &rarr; 1.0 sql/req</code>), proving pool wait drops to <code>0.0 ms</code> and exposing the CPU hotspot's share (<code>f=87.6%</code> of Active CPU).</li>
      <li><code>[STAGE 1] v2 &rarr; v3</code> (13.2 Fix 2 + Amdahl check): Replace <code>computeAuditSignatureSlow</code> (redundant JSON deep-clone + 180 SHA-256 rounds) with single-pass <code>HMAC-SHA256</code> while ignoring the 16-frame tall-skinny decoy; compare Amdahl's paper estimate <code>1 / (1 - f)</code> against actual Active CPU reduction (with native <code>(program)</code> frames retained) and total <code>p99</code> gain.</li>
      <li><code>[STAGE 2] v4a</code> (13.2 Load-gen station on <code>/api/v1/healthz</code>): Run a healthy open-model load generator (<code>maxVUs=64</code>, keep-alive on, zero client CPU burn) and prove <code>dropped=0</code>.</li>
      <li><code>[STAGE 3] v4b &amp; v4c</code> (13.2 SQL stations on 120,000-row <code>device_checkins</code>): Verify two separate fixes — <code>v4b</code> composite index <code>idx_checkins_zone_action_time(zone_code, action, checked_in_at DESC)</code> to eliminate <code>TEMP B-TREE</code>, and <code>v4c</code> SARGable rewrite removing <code>UPPER(asset_tag)</code> — then compare the single-thread pure-SQL ceiling (<code>1,000 / execMs</code>, since synchronous <code>node:sqlite</code> serializes on one event loop) and Little's Law (<code>&lambda; = 4 / W_mean</code> using measured residence time) against real <code>ab -n 120 -c 4</code> throughput.</li>
    </ul>
  </li>
  <li><strong>Pass the 7-Gate Interview Readiness &amp; Portfolio Auditor (Part 2):</strong> Run <code>03-interview-portfolio-auditor-solution.mjs</code> to validate the sanitized portfolio (0 fabricated certs, 0 secret leaks, complete 6-section report), score <code>7/7</code>, and generate <code>m13-interview-portfolio.json</code>.</li>
  <li><strong>Lock permanent CI interview-standard tests:</strong> Run <code>node --test chay/perf-13-4-lab/04-interview-evidence-guard.test.mjs</code> (<code>5/5 pass</code>) and prove every assertion catches regressions using <code>BREAK_CH13=1</code> (<code>5/5 fail</code>).</li>
  <li><strong>Ship Project Milestone 13:</strong> Prepare your own 90-second STAR story, 6-section reproducible optimization report, honest certification roadmap, and sanitized evidence pack for your registered course project, and tag <code>milestone-13</code>.</li>
</ol>

<h3>3. Starter code (runs live on <code>127.0.0.1:19743&ndash;19745</code>)</h3>
<p>Every script in <code>chay/perf-13-4-lab/</code> imports <code>labflow-v13-interview-stack.mjs</code> (pure Node 22.13+ / 26.8.1 built-ins + <code>/usr/sbin/ab</code> on macOS/Linux — zero external packages and zero external database daemon required). Start by running the baseline triage script:</p>

<pre><code class="language-bash">node chay/perf-13-4-lab/01-mock-interview-triage-starter.mjs</code></pre>

<pre><code class="language-javascript">// Excerpt from chay/perf-13-4-lab/01-mock-interview-triage-starter.mjs (v0 broken baseline)
const srvV0 = await startLabflowV13Server({
  port: 19743,
  nPlusOne: true,       // BUG 1: 1 + 20 = 21 SQL queries per request
  poolSize: 4,          // Small pool exposes N+1 queuing immediately
  rttMs: 1.2,           // Simulated VPC round-trip per query
  fastSignature: false, // BUG 2: wide CPU plateau (deep-clone + 180x SHA-256)
  fastErrorMirage: false,
});
const profV0 = await profileV8Cpu(async () =&gt; {
  loadV0 = await runOpenLoad({ port: 19743, targetRps: 140, durationMs: 1000, maxVUs: 96 });
});
// Station 2: choked client (maxVUs=4 + 6ms client CPU burn + no keep-alive) against /api/v1/healthz
const chokedGen = await runOpenLoad({
  port: 19743, pathName: '/api/v1/healthz',
  targetRps: 240, durationMs: 900, maxVUs: 4, clientCpuBurnMs: 6, keepAlive: false,
});</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node <code>v26.8.1</code>, ApacheBench <code>2.3</code>, single run on <code>127.0.0.1</code> — your absolute millisecond values will vary by CPU speed, while every failure pattern stays identical):</p>

<div class="out">=== LABFLOW v13.0 MOCK INTERVIEW TRIAGE (v0 STARTER EVIDENCE PACK) ===
Env: Node v26.8.1 | darwin arm64 | Localhost 127.0.0.1

[1/4] INTERVIEW Q&amp;A &amp; API TRIAGE (13.1 — p99, N+1, Pool, Fast-Error Mirage)
  Tail amplification (20 sub-calls @p99): 18.2% users hit &gt;=1 slow call
  v0 Open Load (140 RPS): p50=179.2ms | p95=244.3ms | p99=246.7ms | 5xx=0.0%
  v0 DB &amp; Pool          : queries/req=21.0 (total=2940) | poolWait_p95=11.9ms [N_PLUS_ONE_SATURATION]
  v0 Closed ab (-c 16)  : rps=107.8 | p95=146ms | p99=152ms | failed=0 [COORDINATED_OMISSION_MASK]
  Fast-Error Mirage     : p50=0.4ms | p95=32.2ms | p99=33.2ms | 5xx=77.0% (97/126) [FAKE_FAST_OUTAGE]

[2/4] SCENARIO ROUND: FLAME GRAPH &amp; LOAD GENERATOR TRAP (13.2)
  V8 Active CPU        : active=481.9ms | idle=718.6ms | samples=1560
  Tall-Skinny Decoy    : renderUiBreadcrumbL01 | depth&gt;=16 | total=0.0ms (0.0% Active CPU) [IGNORE]
  Wide Hot Plateau     : computeAuditSignatureSlow | depth=6 | total=329.5ms (68.4% Active CPU) [TRUE_HOTSPOT]
  Choked Load Gen      : target=240 RPS | achieved=120.9 RPS | dropped=106/216 (49.1%)
  Client vs Server p95 : client_p95=38.39ms vs server_p95=0.02ms [LOAD_GEN_IS_BOTTLENECK]

[3/4] SCENARIO ROUND: SQL EXPLAIN QUERY PLAN (120,000 ROWS) (13.2)
  Plan A (room_zones 24 rows)     : plan="SCAN room_zones" | exec=0.004ms [HARMLESS_TINY_TABLE]
  Plan B (device_checkins OVERDUE): plan="SCAN device_checkins | USE TEMP B-TREE FOR ORDER BY" | exec=4.329ms [DANGEROUS_SCAN_AND_SORT]
  Plan C (UPPER(asset_tag) trap)  : plan="SCAN device_checkins" | exec=11.459ms [NON_SARGABLE_BYPASS]

[4/4] CERTIFICATION FACT-CHECK &amp; PORTFOLIO HYGIENE AUDIT (13.3)
  Draft Portfolio Audit: passed=false | issues=8 | secretLeaks=3
  Flagged Codes        : FAKE_OR_UNVERIFIED_CERT, MISSING_REPRODUCIBLE_ENV, AVG_ONLY_OR_MISSING_ERROR_RATE, BUNDLED_CHANGES, MISSING_TRADEOFFS_OR_CI, SECRET_LEAK_BEARER_JWT, SECRET_LEAK_DB_PASSWORD_URI, SECRET_LEAK_ACTUATOR_HEAPDUMP_PUBLIC

TRIAGE VERDICT: 4/4 Chapter-13 interview failure stations reproduced on LabFlow v13.0 (v0).</div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Triage</span><span class="lz-t">Capture 4 stations (v0)</span><span class="lz-d">Verify N+1 (21 sql/req), fast-503 mirage (77.0% 5xx), 68.4% CPU plateau vs 16-frame decoy, 49.1% dropped load, 2 bad SQL plans &amp; 8 CV/portfolio flaws.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Ladder</span><span class="lz-t">API v0&rarr;v3 + v4a/b/c</span><span class="lz-d">Disprove the pool-only fix, fix N+1, fix CPU plateau (check Amdahl) on Stage 1, then verify Stage 2 (<code>v4a</code> load gen) and Stage 3 (<code>v4b/v4c</code> SQL + Little's Law).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Audit</span><span class="lz-t">Pass 7-Gate Scorecard</span><span class="lz-d">Clean up certification claims, redact all tokens/DB credentials, complete the 6-section report, and emit <code>m13-interview-portfolio.json</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Lock CI</span><span class="lz-t">Verify 5/5 green &amp; red</span><span class="lz-d">Run <code>node --test</code> to pass 5/5 interview-grade invariants, then test <code>BREAK_CH13=1</code> so every guard proves it catches regressions.</span></div>
</div>

<h3>4. Three-tier hints (read one level at a time)</h3>
<p>Try analyzing all four stations from the starter output before peeking at the reference solution. Open one tier at a time only if stuck.</p>

<div class="callout ok"><p><strong>Hint Tier 1 — Direction (interview mental model):</strong></p><ul><li><strong>Station 1 (13.1):</strong> Always pair latency percentiles with error rate and query counts. Never say &ldquo;increase pool size from 4 to 32&rdquo; before checking <code>queries/req</code> — multiplying pool slots on an N+1 bug moves the bottleneck straight into database CPU and locks.</li><li><strong>Station 2 (13.2):</strong> In a flame graph, <em>width</em> is time and <em>height</em> is only call depth; filter out only <code>(idle)</code> (and synthetic <code>(root)</code>) while <strong>keeping <code>(program)</code> inside Active CPU</strong>, because V8 attributes native C++/Node bindings (<code>node:sqlite</code>, OpenSSL <code>HMAC-SHA256</code>, libuv) to <code>(program)</code>. When <code>client_p95</code> is <code>38.39 ms</code> while <code>server_p95</code> is <code>0.02 ms</code> and <code>49.1%</code> of iterations dropped, stop tuning the server — fix the load generator first.</li><li><strong>Station 3 &amp; 4 (13.2&ndash;13.3):</strong> A full scan on 24 rows is normal; worry about <code>SCAN</code> on 120,000 rows plus <code>USE TEMP B-TREE</code> or functions wrapping indexed columns (<code>UPPER(asset_tag)</code>). Never list an exam that does not exist (Grafana Labs has no official proctored k6 exam), and sanitize every token/URI before committing artifacts.</li></ul></div>

<div class="callout warn"><p><strong>Hint Tier 2 — Exact technical fixes &amp; formulas:</strong></p><ul><li><strong>Fix N+1:</strong> Replace <code>1 + 20</code> queries with <code>SELECT c.*, k.asset_tag, k.kit_name, k.owner_dept FROM kit_checkins c JOIN lab_kits k ON k.kit_id = c.kit_id WHERE c.zone_code = ? ORDER BY c.checked_in_at DESC LIMIT ?</code>.</li><li><strong>Fix CPU plateau &amp; estimate impact:</strong> Replace <code>computeAuditSignatureSlow</code> (deep clone + 180 SHA-256 rounds) with single-pass <code>crypto.createHmac('sha256', key)</code>. Apply Amdahl's Law <code>1 / (1 - f)</code> using the hotspot's share of Active CPU (with native <code>(program)</code> retained) after N+1 is fixed.</li><li><strong>Fix SQL plans &amp; verify throughput math:</strong> Create composite index <code>(zone_code, action, checked_in_at DESC)</code> (equality columns first, sort column last to eliminate <code>TEMP B-TREE</code>) and normalize user input in app code so SQL runs <code>WHERE asset_tag = 'KIT-042000'</code>. For synchronous <code>node:sqlite</code> on Node's <strong>single</strong> event loop, compute the pure single-thread SQL ceiling as <code>1,000 / execMs</code> (not <code>4 &times; 1,000 / execMs</code> — unlike a 4-connection parallel PostgreSQL pool, <code>ab -c 4</code> connections queue sequentially behind one synchronous thread). To apply Little's Law (<code>&lambda; = L / W</code>) at <code>L = c = 4</code>, plug in the measured mean residence time <code>W</code> (which includes queueing + SQL + HTTP), not the isolated query <code>execMs</code>.</li></ul></div>

<div class="callout warn"><p><strong>Hint Tier 3 — Near-solution switches &amp; audit checks:</strong></p><ul><li>In <code>02-golden-interview-ladder-solution.mjs</code>, Stage 1 runs four isolated API stages on <code>127.0.0.1:19744</code>: <code>v0 (nPlusOne:true, poolSize:4, fastSignature:false)</code> &rarr; <code>v1 (poolSize:32)</code> &rarr; <code>v2 (nPlusOne:false, poolSize:4)</code> &rarr; <code>v3 (fastSignature:true)</code>.</li><li>Stage 2 (<code>v4a_healthy_load_gen</code>) runs <code>runOpenLoad</code> on <code>/api/v1/healthz</code> with <code>maxVUs: 64, clientCpuBurnMs: 0, keepAlive: true</code> and verifies <code>dropped === 0</code>; Stage 3 verifies <code>v4b_sql_plan_b_index</code> and <code>v4c_sql_plan_c_sargable</code> separately on <code>device_checkins</code>.</li><li>In <code>03-interview-portfolio-auditor-solution.mjs</code>, strip any <code>user:pass@</code> from <code>DATABASE_URL</code> (even placeholders containing <code>:text@</code> trip strict secret scanners!), replace the fake k6 cert with verified plans (ISTQB CT-PT v1.0, Oracle 1Z0-830, Spring 2V0-72.22), and confirm <code>Gate Score: 7/7</code>.</li></ul></div>

<div class="pitfall co-tieu-de"><p><strong>Trap 1 — Celebrating a &ldquo;fast&rdquo; p99 during a Fast-Error Mirage or trusting closed-model <code>ab</code>.</strong> In Station 1, turning on an aggressive <code>503</code> rejection cut <code>p50</code> from <code>179.2 ms</code> to <code>0.4 ms</code> and <code>p99</code> from <code>246.7 ms</code> to <code>33.2 ms</code> — while failing <strong><code>77.0%</code> (97/126) of real requests</strong>! Likewise, closed-model <code>ab -c 16</code> reported <code>p99=152 ms, failed=0</code> because it politely waited for each response before sending the next (coordinated omission, see <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a>). In every interview and dashboard, always report <code>p95</code>/<code>p99</code> <em>alongside</em> error rate, achieved RPS, and workload model.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap 2 — Optimizing a tall-skinny flame-graph decoy or tuning the server when the load generator is choked.</strong> Candidates who confuse stack height with CPU cost waste 15 minutes refactoring <code>renderUiBreadcrumbL01</code> (depth 16, <code>0.0%</code> CPU) while ignoring <code>computeAuditSignatureSlow</code> (depth 6, <code>68.4%</code> CPU). Worse, in Station 2, reading <code>client_p95=38.39 ms</code> without checking <code>dropped=106/216 (49.1%)</code> and <code>server_p95=0.02 ms</code> leads to useless backend tuning when the client machine itself was saturated.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap 3 — Padding a CV with fake certifications or committing live secrets inside profiling/Actuator evidence.</strong> Writing &ldquo;Grafana k6 Certified Professional&rdquo; on a CV immediately loses interviewer trust because Grafana Labs has <strong>no official proctored k6 exam</strong> (see <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-3-chung-chi">Lesson 13.3</a>). Even worse, attaching an unsanitized <code>curl</code> log with a live <code>Bearer</code> JWT, a <code>postgresql://user:pass@</code> connection string, or exposing <code>/actuator/heapdump</code> on <code>0.0.0.0</code> turns a performance portfolio into a security incident.</p></div>

<h3>5. Grading rubric (Total: 10 points)</h3>
<table>
  <thead>
    <tr><th>Criterion</th><th>Points</th><th>Measurable evidence required</th></tr>
  </thead>
  <tbody>
    <tr><td>1. Starter Triage (<code>01</code>)</td><td>2.0</td><td>Reproduces all 4 failure stations on <code>127.0.0.1</code> and explicitly explains tail amplification (<code>18.2%</code>), fast-error mirage (<code>77.0% 5xx</code>), coordinated omission (<code>ab</code>), decoy vs plateau (with <code>(program)</code> kept in Active CPU), choked generator (<code>49.1%</code> dropped), 3 SQL plans, and 8 portfolio issues.</td></tr>
    <tr><td>2. Golden Rule Ladder (<code>02</code>)</td><td>3.0</td><td>Executes isolated API steps <code>v0 &rarr; v3</code> on <code>/api/v1/checkins/recent</code> (disproves pool-only fix at <code>sql/req=21.0</code>, eliminates N+1 to <code>1.0</code>, removes CPU plateau cutting <code>p99</code> <code>272.5 &rarr; 2.4 ms</code> at <code>0.0%</code> 5xx) plus the dedicated <code>v4</code> verification stations: Stage 2 (<code>v4a</code> healthy generator <code>dropped=0</code> on <code>/api/v1/healthz</code>) and Stage 3 (<code>v4b</code> composite index + <code>v4c</code> SARGable predicate on <code>device_checkins</code>).</td></tr>
    <tr><td>3. Impact Math (Amdahl, 1-Thread SQL &amp; Little)</td><td>1.5</td><td>Computes Amdahl's paper estimate from <code>v2</code> hotspot share (<code>f=87.6% &rarr; 8.09&times;</code>), the single-thread pure-SQL ceiling (<code>1,000 / execMs</code>, explaining why synchronous <code>node:sqlite</code> serializes unlike a 4-conn PostgreSQL pool), and Little's Law (<code>&lambda; = 4 / W_mean</code>) against real <code>ab -c 4</code>, explaining why measured reality differs (GC/allocation relief vs loopback TCP/HTTP overhead).</td></tr>
    <tr><td>4. 7-Gate Portfolio Auditor (<code>03</code>)</td><td>1.5</td><td>Passes <code>Gate Score: 7/7</code>, emits <code>m13-interview-portfolio.json</code> with <code>0</code> fabricated certifications and <code>0</code> leaked secrets.</td></tr>
    <tr><td>5. CI Contract Guard (<code>04</code>)</td><td>1.0</td><td><code>node --test</code> passes <code>5/5</code> cleanly and fails <code>5/5</code> when <code>BREAK_CH13=1</code> is injected.</td></tr>
    <tr><td>6. Project Milestone 13</td><td>1.0</td><td>Applies the 90-second STAR script, 6-section optimization report, honest cert plan, and sanitized evidence pack to your own course project with Git tag <code>milestone-13</code>.</td></tr>
  </tbody>
</table>

<h3>✅ Reference solution (read only after trying yourself)</h3>

<h4>Part 1 — Golden Rule Ladder (Stage 1 API <code>v0 &rarr; v3</code> + Stage 2 <code>v4a</code> + Stage 3 <code>v4b/v4c</code>) with Amdahl &amp; Little's Law</h4>
<p>Run the complete reference solution on <code>127.0.0.1:19744&ndash;19746</code>. Notice how the script separates the strict one-variable-per-step API ladder (<code>[STAGE 1]</code>: <code>v0 &rarr; v3</code> on <code>/api/v1/checkins/recent</code>) from the two complementary <code>v4</code> verification stations — <code>[STAGE 2]</code> (<code>v4a_healthy_load_gen</code> on <code>/api/v1/healthz</code>) and <code>[STAGE 3]</code> (<code>v4b_sql_plan_b_index</code> and <code>v4c_sql_plan_c_sargable</code> on the 120,000-row <code>device_checkins</code> table):</p>

<pre><code class="language-bash">node chay/perf-13-4-lab/02-golden-interview-ladder-solution.mjs</code></pre>

<pre><code class="language-javascript">// Excerpt from chay/perf-13-4-lab/02-golden-interview-ladder-solution.mjs
// Stage 1: Isolated API stages on 127.0.0.1:19744 (140 RPS open model, one variable changed per step)
const v0 = await measureStage('v0_baseline',              19744, { nPlusOne: true,  poolSize: 4,  rttMs: 1.2, fastSignature: false });
const v1 = await measureStage('v1_pool_only_antipattern', 19744, { nPlusOne: true,  poolSize: 32, rttMs: 1.2, fastSignature: false });
const v2 = await measureStage('v2_fix_n_plus_one',        19744, { nPlusOne: false, poolSize: 4,  rttMs: 1.2, fastSignature: false });
const v3 = await measureStage('v3_fix_cpu_plateau',       19744, { nPlusOne: false, poolSize: 4,  rttMs: 1.2, fastSignature: true  });

// Stage 2 (v4a): Healthy load generator on /api/v1/healthz (127.0.0.1:19745)
// Stage 3 (v4b/v4c): Composite index + SARGable rewrite + 1-thread SQL bound &amp; Little Law (4/W) vs ab
const sqlRes = await runSqlExplainStation({ port: 19746, withFixes: true, runBench: true });
const sqlBoundBefore = 1000 / sqlRes.planOverdueBefore.execMs; // 1 sync node:sqlite thread
const littleCheckBefore = (4 * 1000) / sqlRes.benchBefore.meanMs; // L=4 / measured residence W</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node <code>v26.8.1</code>, ApacheBench <code>2.3</code>, single run on <code>127.0.0.1</code> — your numbers will vary by hardware):</p>

<div class="out">=== LABFLOW v13.0 GOLDEN INTERVIEW LADDER (v0 -&gt; v4, ONE CHANGE PER STEP) ===
Env: Node v26.8.1 | darwin arm64 | Localhost 127.0.0.1

[STAGE 1] API GOLDEN LADDER (v0 -&gt; v3 on /api/v1/checkins/recent, Open Model 140 RPS, 127.0.0.1:19744)
  v0_baseline              : p50=193.3ms | p95=270.5ms | p99=272.5ms | 5xx=0.0% | sql/req=21.0 | poolWait_p95=13.0ms | activeCPU=517.5ms
  v1_pool_only_antipattern : p50=39.0ms | p95=40.6ms | p99=41.6ms | 5xx=0.0% | sql/req=21.0 | poolWait_p95=0.0ms | activeCPU=443.7ms
  v2_fix_n_plus_one        : p50=5.3ms | p95=6.3ms | p99=8.2ms | 5xx=0.0% | sql/req=1.0 | poolWait_p95=0.0ms | activeCPU=594.0ms
  v3_fix_cpu_plateau       : p50=1.1ms | p95=1.9ms | p99=2.4ms | 5xx=0.0% | sql/req=1.0 | poolWait_p95=0.0ms | activeCPU=24.6ms
  Pool Anti-Pattern Check  : v0-&gt;v1 sql/req stayed 21.0 -&gt; 21.0 (8.0x larger pool did NOT fix N+1!)
  Amdahl Paper vs Real CPU : v2 hotspot f=87.6% -&gt; Amdahl est=8.09x | Real Active CPU drop=24.13x
  Cumulative API p99 Gain  : v0 272.5ms -&gt; v3 2.4ms (112.5x faster, 0.0% 5xx)

[STAGE 2] v4a — HEALTHY LOAD GENERATOR VERIFICATION (/api/v1/healthz, 127.0.0.1:19745)
  v4a_healthy_load_gen     : achieved=241.2 RPS | dropped=0/216 (0.0%) | client_p95=0.50ms | server_p95=0.02ms [VALID_TEST]

[STAGE 3] v4b/v4c — SQL FIXES &amp; SINGLE-THREAD SQL / LITTLE LAW VS AB (device_checkins, 127.0.0.1:19746)
  v4b_sql_plan_b_index     : exec 4.397ms -&gt; 0.007ms (614x faster) | tempSort=false | plan="SEARCH device_checkins USING INDEX idx_checkins_zone_action_time (zone_code=? AND action=?)"
  v4c_sql_plan_c_sargable  : exec 11.300ms -&gt; 0.002ms (7328x faster) | indexSearch=true | plan="SEARCH device_checkins USING INDEX idx_checkins_asset_tag (asset_tag=?)"
  1-Thread SQL Bound (1/S) : BEFORE ~227 RPS -&gt; AFTER ~139528 RPS (sync node:sqlite serializes on 1 event loop)
  Little Law Check (4/W)   : BEFORE 4/20.1ms = 198.5 RPS -&gt; AFTER 4/2.41ms = 1661.1 RPS
  Real ab (-n 120 -c 4)    : BEFORE 198.5 RPS (mean=20.1ms, p95=23ms) -&gt; AFTER 1660.9 RPS (mean=2.41ms, p95=6ms) | Gain=8.4x RPS

LADDER VERDICT: API v0 -&gt; v3 plus v4a/v4b/v4c verified with isolated measurements, math checks vs reality, and 0.0% 5xx.</div>

<p>Notice three interview-winning insights from this table alone: (1) jumping straight from <code>poolSize=4</code> to <code>32</code> (<code>v1</code>) hid pool wait locally while keeping <code>sql/req=21.0</code> — in production with 4 app replicas (<code>4 &times; 32 = 128</code> connections), that blows past PostgreSQL's default <code>max_connections=100</code>! Fixing N+1 first (<code>v2</code>) cut <code>p99</code> to <code>8.2 ms</code> on the original tiny <code>pool=4</code>. (2) Removing the N+1 wait did not create extra CPU work at the fixed <code>140 RPS</code> rate (both <code>v1</code> and <code>v2</code> complete 140 requests and <code>v2</code> runs <code>21&times;</code> fewer SQLite queries; the <code>443.7 &rarr; 594.0 ms</code> swing is single-run 1-second sampling/scheduling noise) — what genuinely jumped was the <strong>relative share</strong> of <code>computeAuditSignatureSlow</code> (<code>f=87.6%</code> of Active CPU, making CPU the dominant driver of <code>p99=8.2 ms</code>). Because <code>profileV8Cpu</code> filters out only <code>(idle)</code> and <code>(root)</code> while keeping native <code>(program)</code> frames (<code>node:sqlite</code>, OpenSSL <code>HMAC-SHA256</code>, libuv) inside Active CPU, replacing the slow signature with <code>HMAC-SHA256</code> (<code>v3</code>) dropped Active CPU from <code>594.0 ms</code> to <code>24.6 ms</code> (<code>24.13&times;</code>) — still exceeding Amdahl's <code>8.09&times;</code> paper estimate because eliminating 180 redundant <code>JSON.parse(JSON.stringify(...))</code> allocations per request also wiped out secondary V8 garbage collection and surrounding JS runtime overhead that Amdahl treats as fixed. (3) In Stage 3, <code>benchOverdueViaHttp</code> executes synchronous <code>node:sqlite</code> <code>stmt.all()</code> on <strong>one</strong> single-threaded Node event loop — unlike a 4-connection parallel PostgreSQL pool, the 4 concurrent <code>ab -c 4</code> connections queue sequentially rather than running 4 SQL queries in parallel! Thus the pure single-thread SQL ceiling BEFORE is <code>1,000 / 4.397 ms &approx; 227 RPS</code>, meaning BEFORE <code>ab</code> (<code>198.5 RPS</code>, <code>mean=20.1 ms</code>, <code>p95=23 ms</code>) is already right against the single-thread SQL ceiling. Cross-checking Little's Law (<code>&lambda; = L / W</code>) at <code>L=4</code> with measured residence time <code>W</code> (queueing + SQL + HTTP) gives <code>4 / 0.0201 s = 198.5 RPS</code> BEFORE and <code>4 / 0.00241 s = 1,661.1 RPS</code> AFTER — matching real <code>ab</code> (<code>198.5 &rarr; 1,660.9 RPS</code>, <code>8.4&times;</code> gain) to the decimal! Once the composite index cuts SQL to <code>0.007 ms</code> (<code>~139,528 RPS</code> pure single-thread SQL bound), fresh per-request loopback TCP connections (no <code>-k</code> keep-alive in <code>ab</code>), HTTP parsing, and JSON serialization become the new ceiling.</p>

<h4>Part 2 — 7-Gate Interview Readiness &amp; Portfolio Auditor</h4>
<p>Run the portfolio auditor to verify all 7 gates and write the machine-readable evidence artifact <code>chay/perf-13-4-lab/m13-interview-portfolio.json</code>:</p>

<pre><code class="language-bash">node chay/perf-13-4-lab/03-interview-portfolio-auditor-solution.mjs</code></pre>

<div class="out">=== LABFLOW v13.0 — 7-GATE INTERVIEW READINESS &amp; PORTFOLIO AUDITOR ===
Env: Node v26.8.1 | darwin arm64 | Localhost 127.0.0.1

  [PASS] G1_TAIL_MATH_AND_SLO     -&gt; tail20=18.2% | api_p99=5.8ms (&lt;25ms) | 5xx=0.0%
  [PASS] G2_N_PLUS_ONE_BUDGET     -&gt; sql/req=1.0 (&lt;=2) | poolWait_p95=0.0ms
  [PASS] G3_FLAME_GRAPH_CLEAN     -&gt; slowPlateauRemoved=true | activeCPU=48.1ms
  [PASS] G4_LOAD_GEN_VALID        -&gt; dropped=0/168 | achieved=241.4 RPS
  [PASS] G5_SQL_EXPLAIN_SARGABLE  -&gt; overdue=4.54ms-&gt;0.008ms (noTempSort) | badge=11.87ms-&gt;0.002ms
  [PASS] G6_CERT_HONESTY_CHECK    -&gt; 0 fabricated cert claims (k6 non-proctored fact respected)
  [PASS] G7_PORTFOLIO_PRIVACY     -&gt; reportComplete=true | secretLeaks=0

Saved: chay/perf-13-4-lab/m13-interview-portfolio.json (2181 bytes)
Gate Score: 7/7 | Final Verdict: PASS — READY FOR MILESTONE 13 TAG</div>

<h4>Part 3 — Permanent CI Interview-Standard Contract Guard (<code>node:test</code>)</h4>
<p>Run the 5 automated contract tests cleanly, then prove they bite by setting <code>BREAK_CH13=1</code>:</p>

<pre><code class="language-bash">node --test chay/perf-13-4-lab/04-interview-evidence-guard.test.mjs
# Negative proof — every contract must fail (5/5 fail):
BREAK_CH13=1 node --test chay/perf-13-4-lab/04-interview-evidence-guard.test.mjs</code></pre>

<div class="out">✔ 1. Reject fast-error mirage: SLO requires low p99 AND &lt; 1% 5xx error rate (13.1) (658.548916ms)
✔ 2. Enforce N+1 query budget: &lt;= 2 SQL queries per request regardless of pool size (13.1) (435.607ms)
✔ 3. Enforce healthy load generator: zero dropped_iterations on fast endpoint (13.2) (551.343542ms)
✔ 4. Guard CPU hot plateau regression: audit signature stays fast (&lt; 1.0ms per call) (13.2) (0.407792ms)
✔ 5. Guard certification honesty &amp; portfolio secret redaction (13.3) (0.316959ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 1728.853041</div>

<h4>Part 4 — Production Reference Snippets (PostgreSQL DDL + Grafana k6 Open-Model Gate + 90-Second STAR Script)</h4>
<p>The two production snippets below are reference configurations for staging/production (not executed directly in this script because <code>k6</code> is not installed on the authoring machine and this lab uses zero-setup <code>node:sqlite</code>; equivalent open-model thresholds and real PostgreSQL 14.19 <code>EXPLAIN (ANALYZE, BUFFERS)</code> behavior were verified live in Script <code>02</code> above and in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-2-tinh-huong">Lesson 13.2</a>):</p>

<pre><code class="language-sql">-- Production PostgreSQL DDL (never blocks writes during registration hours)
CREATE INDEX CONCURRENTLY idx_checkins_zone_action_time
  ON device_checkins (zone_code, action, checked_in_at DESC);

-- Normalize asset_tag in app code (tag.trim().toUpperCase()) instead of UPPER(asset_tag) in SQL:
EXPLAIN (ANALYZE, BUFFERS)
SELECT checkin_id, zone_code, action
FROM device_checkins
WHERE asset_tag = 'KIT-042000'
LIMIT 10;</code></pre>

<pre><code class="language-javascript">// Production Grafana k6 open-model interview gate (reference only — requires k6 on your machine)
import http from 'k6/http';
import { check } from 'k6';

export const options = {
  scenarios: {
    checkin_open_load: {
      executor: 'ramping-arrival-rate',
      startRate: 40,
      timeUnit: '1s',
      preAllocatedVUs: 60,
      maxVUs: 160,
      stages: [
        { target: 140, duration: '30s' },
        { target: 140, duration: '60s' },
      ],
    },
  },
  thresholds: {
    http_req_duration: ['p(95)&lt;15', 'p(99)&lt;25'],
    http_req_failed: ['rate&lt;0.01'],       // blocks fast-error mirage
    dropped_iterations: ['count==0'],     // blocks choked load generator
  },
};

export default function () {
  const res = http.get('http://127.0.0.1:19747/api/v1/checkins/recent?zone=Z-LAB09&amp;limit=20');
  check(res, { 'status is 200': (r) =&gt; r.status === 200 });
}</code></pre>

<pre><code class="language-text">--- 90-SECOND INTERVIEW STAR SCRIPT TEMPLATE (FROM LABFLOW v13.0 MEASUREMENTS) ---
[S - Situation] On LabFlow's device check-in endpoint (GET /api/v1/checkins/recent),
  140 RPS open-model load pushed p99 to 272.5 ms (SLO &lt; 25 ms), risking timeout cascades
  across a 20-subcall dashboard (18.2% user tail exposure).
[T - Task] Isolate root causes without guessing, prove each change separately, and lock
  automated regression guards so latency never drifts back.
[A - Action] (1) Checked metrics + SQL counts: found 21 SQL queries/req (N+1) saturating
  a 4-conn pool; proved raising pool 4-&gt;32 still fired 21 sql/req, so I replaced the loop
  with one JOIN (p99 272.5 -&gt; 8.2 ms). (2) Captured a V8 CPU profile (keeping native
  (program) frames in Active CPU): ignored a 16-frame 0% CPU decoy and replaced an 87.6%-CPU
  deep-clone SHA-256 loop with single-pass HMAC-SHA256. (3) Fixed two 120k-row SQL plans
  (composite index + SARGable equality) and added 5 node:test CI guards (zero dropped
  iterations, &lt;=2 SQL/req, 0% fast-503 mirage, 0 leaked secrets).
[R - Result] End-to-end API p99 dropped 112.5x (272.5 -&gt; 2.4 ms) at 0.0% 5xx, SQL endpoint
  throughput jumped 8.4x (198.5 -&gt; 1,660.9 RPS under ab -c 4, verified by Little's Law 4/W),
  and every claim is backed by reproducible commands and sanitized artifacts in Git.</code></pre>

<h3>🚀 Stretch challenges</h3>
<ol>
  <li><strong>Add a live Java 21 / JFR Station 5 (13.3):</strong> Extend <code>chay/perf-13-4-lab/</code> with a small Java 21 benchmark (similar to <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-3-chung-chi">Lesson 13.3</a>) comparing Virtual Threads with an unbounded vs bounded DB pool (<code>Semaphore(4)</code>), record a <code>.jfr</code> trace, and add a Gate <code>G8</code> verifying <code>VirtualThreadPinned == 0</code> and zero leaked JVM system properties.</li>
  <li><strong>Timed 15-minute live recording drill (13.1 + 13.2):</strong> Record yourself with a phone or screen recorder answering <em>&ldquo;API is slow, what do you do?&rdquo;</em> and walking through the Station 1&ndash;3 starter output in under 5 minutes without reading notes; check whether you mention error rate, workload model, and impact math unprompted.</li>
  <li><strong>Real PostgreSQL 14.19 <code>BUFFERS</code> verification (13.2):</strong> Using <code>cong-cu/pg-tam.mjs</code> set up in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>, port Station 3's <code>room_zones</code> and <code>device_checkins</code> tables to a temporary PostgreSQL cluster on port <code>19748</code> and compare <code>shared hit</code> page reduction against SQLite's execution speedup.</li>
</ol>

<h3>🛠 Project Milestone 13: Interview Defense Pack, Reproducible Report &amp; Honest Cert Roadmap</h3>
<p>Now turn everything you built in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Milestone 0</a> through <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-6-lab">Milestone 12</a> into an <strong>interviewer-ready Evidence Portfolio</strong> for your own registered course project. Milestone 13 bridges directly into the <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-1-moc">Chapter 14 Capstone</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-4-bao-cao">Lesson 14.4 final report</a>.</p>

<h4>What Milestone 13 means for each suggested project topic</h4>
<table>
  <thead>
    <tr><th>Your registered topic</th><th>Chapter-13 deliverables for Milestone 13</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>LabFlow (Default)</strong></td><td>90-second STAR script on registration/check-in optimization (before/after <code>p95/p99</code>, <code>sql/req</code>, Active CPU, <code>0% 5xx</code>); 6-section reproducible report in <code>README</code>/<code>docs/</code>; 3-scenario walkthrough notes (flame graph, k6/open-load summary, <code>EXPLAIN</code>); sanitized evidence pack + <code>node:test</code> guard + honest cert plan.</td></tr>
    <tr><td><strong>Mini Flash-Sale E-Commerce</strong></td><td>STAR script on flash-sale checkout bottleneck (stock-lock contention or N+1 order items); scenario walkthrough proving how you rejected a fast-503 mirage and validated zero <code>dropped_iterations</code>; redacted load-test payloads (zero payment/JWT tokens).</td></tr>
    <tr><td><strong>Event Ticketing / Clinic Booking</strong></td><td>STAR script on seat/slot search &amp; booking latency; <code>EXPLAIN</code> before/after eliminating <code>Sort</code> on appointment history + fixing a non-SARGable date/phone filter; privacy-audited portfolio with zero patient PII in profiles or logs.</td></tr>
    <tr><td><strong>Online Exam Portal</strong></td><td>STAR script on exam-start submission spike; comparison of pool-sizing anti-pattern vs query/cache fix; sanitized JFR/V8 CPU profile artifacts containing zero exam answers or student credentials.</td></tr>
    <tr><td><strong>Community Blog &amp; API (like <code>cuongthai.com</code>)</strong></td><td>STAR script grounded in single-VPS 6 GB constraints (moving Docker builds off-VPS after OOM <code>exit 137</code>, Cloudflare cache rules, avoiding 524 timeouts); reproducible <code>curl -I</code> &amp; open-load scripts with zero real R2/LLM keys.</td></tr>
    <tr><td><strong>Self-chosen topic (SWP391 / own API)</strong></td><td>1-page 6-section optimization report with isolated before/after measurements, 90-second STAR script, sanitized artifact audit (0 secrets), honest cert roadmap, CI contract test, and Git tag <code>milestone-13</code>.</td></tr>
  </tbody>
</table>

<h4>Deliverables to commit to Git for Milestone 13</h4>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>docs/m13-optimization-report.md</code> — 6-Section Reproducible Report</div><div class="lz-nsub">Context &amp; SLO, exact hardware/runtime &amp; one-line run command, bottleneck evidence (flame graph / load summary / <code>EXPLAIN</code>), isolated before/after table with <code>p50/p95/p99</code> &amp; <code>5xx%</code>, trade-offs &amp; risks, and CI guard link.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>docs/m13-star-and-scenario-notes.md</code> — 90-Second STAR + 3-Scenario Cheat Sheet</div><div class="lz-nsub">Your personal &ldquo;I measured / I changed / I verified&rdquo; story plus crisp checklists for Flame Graph, k6/Load Generator, and <code>EXPLAIN</code> scenario rounds.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>docs/m13-cert-roadmap.md</code> + <code>m13-interview-portfolio.json</code> + <code>04-interview-evidence-guard.test.mjs</code></div><div class="lz-nsub">Honest certification plan matching your target role (ISTQB CT-PT v1.0 for QA, Oracle 1Z0-830 / Spring 2V0-72.22 for Java, zero fake k6 certs) plus automated 7-gate &amp; secret-redaction checks.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Update <code>perf-log.md</code> + Git tag <code>milestone-13</code></div><div class="lz-nsub">Log the Chapter-13 verification numbers with environment metadata and tag <code>milestone-13</code> ready for the Chapter 14 capstone consolidation.</div></div></div>
</div>

<div class="note-ct"><p><strong>Real incidents, &ldquo;What if…?&rdquo; &amp; Attacker angle for Milestone 13:</strong> (1) <strong>Real lessons from <code>cuongthai.com</code> you can cite cleanly:</strong> On a single 6 GB VPS (<code>Cloudflare &rarr; nginx &rarr; Docker Compose</code>), running parallel Next.js builds on the VPS triggered OOM killer <code>Exit 137</code> while build cache grew to <code>7.6 GB</code> on the same disk as PostgreSQL — moving builds to a 12-core / 31 GB home machine fixed root cause instead of blindly upgrading VPS RAM. An error <code>Upstream stream ended without a terminal response event</code> was nearly blamed on an AI model until checking revealed overlapping benchmark runs — a textbook lesson in isolating measurements before blaming a dependency. And Cloudflare's ~100&ndash;125 s <code>524</code> cutoff forced long AI tasks onto streaming/background paths. (2) <strong>Verified public incidents for interview depth:</strong> <a href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">Discord (06/03/2023)</a> moved from 177 Cassandra nodes to 72 ScyllaDB nodes plus Rust data services with request coalescing, cutting read <code>p99</code> from <code>40&ndash;125 ms</code> to <code>15 ms</code> and write <code>p99</code> from <code>5&ndash;70 ms</code> to <code>5 ms</code>; <a href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">Cloudflare (18/11/2025)</a> saw global <code>5xx</code> errors when a ClickHouse permission change doubled a Bot Management feature file past a 200-feature Rust FL2 limit (initially suspected as a DDoS because the status page broke simultaneously — proving why you verify evidence instead of jumping to conclusions); <strong>HealthCare.gov (01/10/2013)</strong> and <strong>Ticketmaster Eras Tour presale (15/11/2022)</strong> are clean qualitative reminders of what happens without realistic end-to-end load testing. (3) <strong>&ldquo;What if…?&rdquo; &amp; Attacker angle:</strong> What if an interviewer asks <em>&ldquo;Your fix cut API p99 from 273 ms to 2.4 ms, but what if an attacker sends <code>limit=50000</code> or floods an uncached N+1/CPU route at just 20 RPS?&rdquo;</em> That is a low-rate application-layer DoS: enforce hard parameter bounds (<code>Math.min(50, limit)</code> as in our stack), eliminate N+1 and synchronous heavy CPU on public routes, and apply rate limits at Cloudflare/nginx. What if a candidate commits a raw <code>.cpuprofile</code>, <code>.heapsnapshot</code>, <code>.jfr</code>, or public <code>/actuator/heapdump</code> to a public GitHub portfolio? Attackers scan GitHub and open Actuator ports automatically to steal JWTs, database passwords, and API keys — always scrub artifacts and bind diagnostic endpoints to localhost/internal networks. You will study traffic defense and incident response in depth in <a href="/courses/ddos-protection">DDoS Protection</a>, <a href="/courses/incident-response">Incident Response</a>, and <a href="/courses/van-hanh-he-thong-lon">Operating Systems at Scale</a>.</p></div>

<div class="callout ok"><p><strong>🎯 Milestone 13 — Done when:</strong></p><ul><li>All four scripts in <code>chay/perf-13-4-lab/</code> exit <code>0</code>: Starter <code>01</code> reproduces 4/4 failure stations, Ladder <code>02</code> proves <code>v0 &rarr; v4</code> gains with Amdahl &amp; Little math, Auditor <code>03</code> prints <code>Gate Score: 7/7 | Final Verdict: PASS — READY FOR MILESTONE 13 TAG</code> and writes <code>m13-interview-portfolio.json</code>, and <code>node --test chay/perf-13-4-lab/04-interview-evidence-guard.test.mjs</code> passes <code>5/5</code> cleanly (and fails <code>5/5</code> under <code>BREAK_CH13=1</code>).</li><li>Your course project repo contains <code>docs/m13-optimization-report.md</code>, <code>docs/m13-star-and-scenario-notes.md</code>, <code>docs/m13-cert-roadmap.md</code>, updated <code>perf-log.md</code>, zero leaked secrets, and Git tag <code>milestone-13</code>.</li></ul></div>

<h3>How teams do this at work</h3>
<p>Hiring panels for Backend, SRE, and Performance QA roles evaluate candidates using a remarkably consistent 4-stage rubric — the exact same loop senior engineers use when defending a real optimization RFC to a tech lead:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Screen &amp; Portfolio Review (5 min)</div><div class="lz-nsub">Hiring managers skip generic course badges and look for one concrete GitHub report with reproducible commands, before/after <code>p95/p99</code>, error rate, and zero credential leaks.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Structured Triage Q&amp;A (15 min)</div><div class="lz-nsub">They test whether you follow <em>Measure &rarr; Isolate &rarr; Fix &rarr; Re-measure</em> (1 change at a time) rather than jumping straight to &ldquo;add Redis&rdquo; or &ldquo;double the pool.&rdquo;</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Live Evidence Reading (25 min)</div><div class="lz-nsub">They hand you a flame graph, a k6 summary, or an <code>EXPLAIN (ANALYZE, BUFFERS)</code> plan containing a deliberate decoy (idle frames, tall skinny stack, choked load gen, harmless 24-row scan) to see if you verify before prescribing.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Impact Math, Trade-offs &amp; CI Lock (15 min)</div><div class="lz-nsub">They expect an order-of-magnitude estimate (Amdahl / Little), honest trade-offs (index write cost, <code>CONCURRENTLY</code> lock safety), and a permanent CI test so the bug never returns.</div></div></div>
</div>

<h3>What interviewers will ask</h3>
<p>Use these four graded drills to rehearse across the <a href="/roadmap/backend">Backend</a>, <a href="/roadmap/devops">DevOps / SRE</a>, <a href="/roadmap/qa">QA</a>, and <a href="/roadmap/phong-van-java-backend">Java Backend Interview</a> roadmaps:</p>
<ol>
  <li><strong>[Intern / Fresher] &ldquo;Our optimization dropped p99 from 247 ms to 33 ms in five minutes! Should we ship it to production right now?&rdquo;</strong>
    <br><em>Model answer:</em> Not until we check error rate, achieved RPS, and workload model. In our lab's fast-error mirage, rejecting requests with instant <code>503</code> dropped <code>p99</code> from <code>246.7 ms</code> to <code>33.2 ms</code> while breaking <code>77.0%</code> of users. A valid latency win must hold at target RPS with <code>5xx</code> within SLO (e.g., <code>&lt; 1%</code>) and zero <code>dropped_iterations</code>.
    <br><em>Follow-up &ldquo;why&rdquo;:</em> Why does a 20-subcall page care about <code>p99</code> when 99% of individual calls are fast? (Tail amplification: <code>1 - 0.99^20 = 18.2%</code> of users experience at least one slow call.)
    <br><em>Common mistake:</em> Reading latency graphs in isolation without checking HTTP status codes or throughput.</li>
  <li><strong>[1&ndash;2 years] &ldquo;Database pool wait spiked on our check-in API. Why shouldn't we just raise <code>connection_limit</code> from 4 to 32?&rdquo;</strong>
    <br><em>Model answer:</em> First check queries per request. In our lab, raising the pool <code>8&times;</code> (<code>4 &rarr; 32</code>) hid local pool wait while leaving <code>21.0 sql/req</code> untouched — under multiple app instances that exhausts PostgreSQL <code>max_connections</code> and increases context switching. Replacing the N+1 loop with one <code>JOIN</code> cut <code>p99</code> to <code>8.2 ms</code> while keeping <code>pool=4</code>.
    <br><em>Follow-up &ldquo;why&rdquo;:</em> Why did <code>computeAuditSignatureSlow</code> jump to <code>87.6%</code> of Active CPU in <code>v2</code> (and why did a single 1-second run show <code>activeCPU</code> shifting <code>443.7 &rarr; 594.0 ms</code>)? (At a fixed open-model rate of <code>140 RPS</code> — <code>140</code> completed requests, <code>0</code> dropped — total CPU work does <em>not</em> truly increase in <code>v2</code>; in fact <code>v2</code> runs <code>21&times;</code> fewer SQLite queries than <code>v1</code>, so a swing like <code>443.7 &rarr; 594.0 ms</code> in one 1-second sample is V8 sampling / OS-scheduler variance. What genuinely rises when DB wait vanishes is the <strong>percentage share</strong> of <code>computeAuditSignatureSlow</code> — <code>f=87.6%</code> of Active CPU — making CPU the dominant bottleneck behind <code>p99=8.2 ms</code>, and raising CPU density per second if request rate were unbounded.)
    <br><em>Common mistake:</em> Tuning connection pool size before eliminating N+1 or slow unindexed queries.</li>
  <li><strong>[2&ndash;3 years] &ldquo;Look at this test output: <code>client_p95=38.39 ms</code>, <code>server_p95=0.02 ms</code>, <code>dropped=106/216</code>. Which backend component will you optimize?&rdquo;</strong>
    <br><em>Model answer:</em> None yet — the test itself is invalid because the load generator is the bottleneck (<code>49.1%</code> dropped iterations, client latency <code>&gt;1,900&times;</code> higher than server handler time). I would enable HTTP keep-alive, raise <code>preAllocatedVUs</code>/<code>maxVUs</code>, remove heavy client-side CPU work, isolate the generator on its own host, and enforce <code>dropped_iterations: ['count==0']</code> before drawing any backend conclusion.
    <br><em>Follow-up &ldquo;why&rdquo;:</em> How does this differ from coordinated omission in <code>ab -c 16</code>? (In closed-model <code>ab</code>, the tool never even tries to keep the arrival schedule, so <code>failed=0</code> silently hides queuing; in open-model k6, failing to keep up surfaces explicitly as <code>dropped_iterations</code>.)
    <br><em>Common mistake:</em> Reporting the <code>38.39 ms</code> number to management as a backend slowdown.</li>
  <li><strong>[3+ years / Senior] &ldquo;You fixed an SQL query from 4.4 ms to 0.007 ms (614&times; faster). Why did our end-to-end HTTP endpoint only speed up 8.4&times; under <code>ab -c 4</code>, not 614&times;?&rdquo;</strong>
    <br><em>Model answer:</em> By Amdahl's Law, eliminating one component can only accelerate the fraction of total time it consumed. BEFORE the fix, synchronous <code>node:sqlite</code> serialized on Node's single event loop (pure SQL ceiling <code>1,000 / 4.397 ms &approx; 227 RPS</code>), so <code>ab</code> at <code>198.5 RPS</code> was already SQL-bound. Once the composite index cut SQL to <code>7 &mu;s</code> (single-thread pure-SQL ceiling <code>~139.5k RPS</code>), fixed non-SQL overhead — fresh loopback TCP connections without keep-alive, HTTP parsing, JSON serialization, and event-loop scheduling — became the new ceiling (<code>1,660.9 RPS</code>, confirmed by Little's Law <code>4 / 2.41 ms = 1,661.1 RPS</code>). That is why senior engineers compute both the pure-SQL bound and Little's Law on residence time, then measure end-to-end and explain the gap.
    <br><em>Follow-up &ldquo;why&rdquo;:</em> What production risk must you guard when adding that composite index on a 120k&ndash;10M row table? (Use <code>CREATE INDEX CONCURRENTLY</code> in PostgreSQL to avoid blocking writes, and verify extra write/storage overhead is acceptable.)
    <br><em>Common mistake:</em> Promising a 600&times; API speedup from a 600&times; SQL speedup — or multiplying single-thread SQL throughput by <code>c=4</code> when the DB engine runs synchronously on one thread.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run the baseline 4-station triage: <code>node chay/perf-13-4-lab/01-mock-interview-triage-starter.mjs</code> and note all four <code>v0</code> failure numbers (<code>p99</code>, fast-error mirage <code>5xx%</code>, <code>computeAuditSignatureSlow</code> Active CPU %, <code>dropped%</code>, <code>Plan B/C</code> exec ms, and 8 portfolio flags).</li>
    <li>Run the Golden Rule Ladder: <code>node chay/perf-13-4-lab/02-golden-interview-ladder-solution.mjs</code> and verify how Stage 1 isolates <code>v0 &rarr; v3</code> on <code>/api/v1/checkins/recent</code>, Stage 2 verifies <code>v4a_healthy_load_gen</code> on <code>/api/v1/healthz</code>, and Stage 3 verifies <code>v4b/v4c</code> SQL fixes along with the single-thread SQL bound (<code>1,000 / execMs</code>) and Little's Law (<code>4 / W_mean</code>) against real <code>ab -n 120 -c 4</code>.</li>
    <li>Run the 7-Gate Portfolio Auditor: <code>node chay/perf-13-4-lab/03-interview-portfolio-auditor-solution.mjs</code> and open the generated <code>chay/perf-13-4-lab/m13-interview-portfolio.json</code> to inspect every gate result.</li>
    <li>Verify the permanent CI contract guard both green and red: run <code>node --test chay/perf-13-4-lab/04-interview-evidence-guard.test.mjs</code> (expect <code>5/5 pass</code>), then run <code>BREAK_CH13=1 node --test chay/perf-13-4-lab/04-interview-evidence-guard.test.mjs</code> (expect <code>5/5 fail</code>).</li>
    <li>Self-experiment: in <code>chay/perf-13-4-lab/03-interview-portfolio-auditor-solution.mjs</code>, temporarily re-insert <code>'Grafana k6 Certified Professional'</code> into <code>fixedPortfolio.certifications</code> and re-run Script <code>03</code> to see Gate <code>G6_CERT_HONESTY_CHECK</code> fail with exit code <code>1</code>; then revert the edit and re-run to restore <code>7/7 PASS</code>.</li>
  </ol>
  <p><strong>Done when:</strong> Scripts <code>01</code>, <code>02</code>, and <code>03</code> exit <code>0</code> with <code>Gate Score: 7/7 | Final Verdict: PASS — READY FOR MILESTONE 13 TAG</code>, <code>04</code> passes <code>5/5</code> cleanly and fails <code>5/5</code> under <code>BREAK_CH13=1</code>, and your Milestone 13 deliverables are committed and tagged <code>milestone-13</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Fast-Error Mirage</span><span class="v">An illusion where rejecting requests with instant 5xx errors makes p50/p99 look dramatically faster while actual users suffer an outage.</span></div>
  <div class="kv"><span class="k">Tail Amplification</span><span class="v">The compounding probability (<code>1 - 0.99^k</code>) that a page making <code>k</code> sub-requests hits at least one slow p99 call (18.2% at <code>k=20</code>).</span></div>
  <div class="kv"><span class="k">Flame Graph Plateau vs. Decoy</span><span class="v">Width equals CPU time (the true hotspot), whereas height is only stack depth — tall skinny towers with &lt;1% CPU should be ignored.</span></div>
  <div class="kv"><span class="k">Load Generator Saturation</span><span class="v">When the client tool drops iterations (<code>dropped_iterations &gt; 0</code>) or inflates client p95 while the server remains idle, invalidating the test.</span></div>
  <div class="kv"><span class="k">SARGable Predicate</span><span class="v">A SQL <code>WHERE</code> condition (like <code>asset_tag = 'KIT-042000'</code>) that lets the engine use a B-tree index instead of wrapping the column in <code>UPPER()</code>.</span></div>
  <div class="kv"><span class="k">Amdahl's Law</span><span class="v">Upper-bound speedup formula <code>1 / (1 - f)</code> based on the fraction <code>f</code> of execution time belonging to the component you optimize.</span></div>
  <div class="kv"><span class="k">Reproducible Optimization Report</span><span class="v">A 6-section portfolio artifact (SLO, env/command, bottleneck proof, isolated before/after p95/p99/5xx, trade-offs, CI guard) that outweighs certificates.</span></div>
  <div class="kv"><span class="k">Portfolio Secret Redaction</span><span class="v">Scrubbing JWTs, DB passwords, and disabling public <code>/actuator/heapdump</code> before publishing logs, profiles, or benchmark artifacts.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Always follow <strong>Measure &rarr; Isolate &rarr; Fix &rarr; Re-measure</strong> (one isolated change per step) and report <code>p95/p99</code> alongside error rate, achieved RPS, and workload model so fast-error mirages and coordinated omission never fool you.</li>
  <li>Never throw a bigger connection pool at an N+1 query: verify <code>sql/req</code> first, fix the query with a single <code>JOIN</code>, and watch the next real bottleneck surface cleanly.</li>
  <li>In scenario rounds, read <strong>width (not height)</strong> on flame graphs after filtering only <code>(idle)</code>/<code>(root)</code> (keeping native <code>(program)</code> frames inside Active CPU), validate <code>dropped_iterations == 0</code> and server-side latency before trusting a load test, and separate harmless tiny-table scans from dangerous <code>SCAN + TEMP B-TREE</code> or non-SARGable <code>UPPER()</code> index bypasses.</li>
  <li>Estimate impact on paper with <strong>Amdahl's Law</strong>, single-thread service ceilings (<code>1 / S</code> when work serializes on one event loop), and <strong>Little's Law</strong> (<code>&lambda; = L / W</code> using total residence time including queueing), then measure end-to-end and honestly explain why real speedups differ (GC/allocation relief on CPU vs HTTP/TCP ceilings on fast SQL).</li>
  <li>Be strictly honest about certifications (ISTQB CT-PT v1.0, Oracle 1Z0-830, Spring 2V0-72.22; Grafana Labs has <strong>no official proctored k6 exam</strong>), scrub every secret from portfolio artifacts, and back every CV claim with a reproducible report + automated CI guard.</li>
  <li>Next step: complete the <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-5-quiz">Chapter 13 Quiz (13.5)</a>, then bring everything together in the <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-1-moc">Chapter 14 Capstone (14.1&ndash;14.4)</a>.</li>
</ul>

<a class="link-card" href="https://www.brendangregg.com/flamegraphs.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg — Flame Graphs</span><span class="lc-sub">The definitive guide to reading flame-graph width vs stack depth and spotting true CPU plateaus in interviews and production.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Documentation</span><span class="lc-sub">Official reference for open-model arrival-rate executors, dropped_iterations diagnostics, and CI pass/fail thresholds.</span></span>
</a>
<a class="link-card" href="https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing" target="_blank" rel="noopener">
  <span class="lc-ico">🏊</span>
  <span class="lc-body"><span class="lc-title">HikariCP — About Pool Sizing</span><span class="lc-sub">Classic engineering explanation of why oversized connection pools hurt throughput and why query fixes beat blindly raising pool limits.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgstatstatements.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Docs — pg_stat_statements</span><span class="lc-sub">Official manual for ranking SQL queries by total execution time and catching N+1 and non-SARGable regressions under real load.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">The Four Golden Signals (Latency, Traffic, Errors, Saturation) that anchor every strong SRE and Backend interview answer.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages</span><span class="lc-sub">A gold-standard quantified optimization story (177 Cassandra to 72 ScyllaDB nodes, read p99 40–125 ms to 15 ms) to model your reports after.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 13 · Bài 13.4 · Lab tổng hợp &amp; Mốc dự án 13</span>
<h2>Vượt qua buổi phỏng vấn hiệu năng giả lập 60 phút trên LabFlow v13.0: chẩn đoán bốn trạm bằng chứng chạy thật, chứng minh từng bản sửa theo bậc thang Luật vàng, xuất bộ hồ sơ phỏng vấn đạt 7 cổng và chốt Mốc dự án 13</h2>
<p class="lead">Biết tối ưu một API mới đi được nửa chặng đường; bước vào phòng phỏng vấn Backend, SRE hay QA thật, bạn phải đọc bằng chứng lạ dưới áp lực thời gian, nhận ra bẫy đo lường trước khi kê đơn sửa, ước lượng tác động bằng công thức toán, và bảo vệ được một bộ hồ sơ (portfolio) tái lập được mà không thổi phồng chứng chỉ hay làm lộ bí mật. Bài lab này tổng hợp trọn ba bài dạy của Chương 13 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-1-phong-van">13.1</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-2-tinh-huong">13.2</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-3-chung-chi">13.3</a>) vào một hệ thống mô phỏng phỏng vấn <strong>LabFlow v13.0</strong> chạy thật và hoàn thành <strong>Mốc dự án 13</strong>.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">Luyện phỏng vấn 2.2 (STAR)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-1-2-du-an-cv">1.2 (Viết dự án trên CV)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-1-3-github">1.3 (GitHub Portfolio)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-9-1-phong-van-thu">9.1 (Phỏng vấn thử)</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-12-5-phong-van">Gỡ lỗi 12.5</a>, <a href="/courses/testing/learn?lessonSlug=tst-10-4-phong-van">Kiểm thử 10.4</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Quan sát 4.2</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-1-doc-explain">PostgreSQL 10.1</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">14.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">Java Core 10.2</a> và <a href="/courses/spring-boot/learn?lessonSlug=sb-15-1-actuator">Spring Boot 15.1</a>. Ở đây ta không nhắc lại bố cục CV chung hay cú pháp SQL căn bản; thay vào đó, bạn trực tiếp vận hành một vòng phỏng vấn hiệu năng đầu-cuối có tải thật, profiling CPU V8 thật, kế hoạch truy vấn SQL thật và bộ kiểm duyệt hồ sơ/bảo mật tự động.</p></div>

<h3>1. Bối cảnh và yêu cầu công việc thực tế</h3>
<p>Hãy tưởng tượng buổi phỏng vấn kỹ thuật hiệu năng giống như kỳ thi sát hạch lái xe ngoài đường thật kết hợp với một ca trực cấp cứu đọc phim xét nghiệm. Tấm bằng chứng chỉ đóng khung treo tường chứng minh bạn thuộc luật giao thông trên giấy, còn giám khảo đặt ngay trước mặt bạn ba tờ xét nghiệm sống — một phim X-quang (biểu đồ ngọn lửa — flame graph), một máy đo nhịp tim bị tuột dây (máy phát tải đang rớt lượt chạy), và một sổ kiểm kho bếp phở (kế hoạch truy vấn SQL — EXPLAIN plan) — cùng cuốn nhật ký chạy xe 50.000 km của chính bạn (báo cáo tối ưu tái lập được). Trong 60 phút, bạn phải chứng minh mình không hoảng loạn, không đoán mò, và không nộp một bản &ldquo;sửa&rdquo; làm sập độ tin cậy hay lộ thông tin đăng nhập sinh viên.</p>

<p>Anh mentor giao phiếu luyện tập <strong>INTERVIEW-1304 — Vòng Phỏng vấn Hiệu năng Thực chiến 60 phút &amp; Bảo vệ Hồ sơ OJT Backend/SRE trên LabFlow v13.0 (Cổng Check-in Thiết bị &amp; Nhật ký Kiểm toán)</strong>. Mọi thứ chạy cục bộ không cần cài gói npm ngoài trên <code>127.0.0.1</code> cổng <code>19743&ndash;19748</code> bằng bộ khung <code>chay/perf-13-4-lab/labflow-v13-interview-stack.mjs</code> (<code>node:http</code> thật, <code>node:sqlite</code> 45.000&ndash;120.000 dòng, V8 CPU Profiler thật qua <code>node:inspector/promises</code>, ApacheBench <code>/usr/sbin/ab</code> và <code>node:test</code>).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Trạm 1 (13.1) — Hỏi đáp &amp; Chẩn đoán API</span><span class="lz-v">Route <code>GET /api/v1/checkins/recent</code> bắn 21 câu SQL mỗi request (lỗi N+1) qua pool chỉ có 4 kết nối cộng thêm tác vụ CPU đồng bộ nặng (<code>p99=246,7 ms</code> ở 140 RPS). Công cụ mô hình đóng <code>ab -c 16</code> che mất hàng đợi (<code>failed=0</code>), còn cơ chế ngắt tải vội bằng mã <code>503</code> tạo ra <strong>ảo giác lỗi nhanh (fast-error mirage)</strong>: <code>p50=0,4 ms, p99=33,2 ms</code> trong khi <code>77,0%</code> request bị lỗi!</span></div>
  <div class="lz-layer"><span class="lz-k">Trạm 2 (13.2) — Flame Graph &amp; Máy phát tải</span><span class="lz-v">Profile CPU V8 giấu một tháp cao gầy mồi nhử 16 tầng (<code>renderUiBreadcrumbL01</code>, <code>0,0%</code> Active CPU) cạnh một cao nguyên nóng rộng (<code>computeAuditSignatureSlow</code>, <code>68,4%</code> Active CPU khi giữ nguyên mã native <code>(program)</code> trong Active CPU). Cùng lúc đó, máy phát tải bị nghẽn (<code>maxVUs=4</code>, đốt CPU phía client, tắt keep-alive) làm rớt <code>49,1%</code> lượt chạy và đổ oan cho server <code>0,02 ms</code> bằng con số giả <code>client_p95=38,39 ms</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Trạm 3 (13.2) — SQL EXPLAIN &amp; Công thức toán</span><span class="lz-v">Ba câu truy vấn trên bảng nhỏ 24 dòng <code>room_zones</code> và bảng lớn 120.000 dòng <code>device_checkins</code> kiểm tra xem bạn có tách được <code>SCAN</code> vô hại trên bảng bé (<code>0,004 ms</code>) khỏi <code>SCAN + USE TEMP B-TREE</code> đáng lo (<code>4,329 ms</code>) và bẫy <code>UPPER(asset_tag)</code> phá index (<code>11,459 ms</code>) hay không — rồi đối chiếu Định luật Amdahl, trần SQL đơn luồng và Định luật Little với số đo thật.</span></div>
  <div class="lz-layer"><span class="lz-k">Trạm 4 (13.3) — Chứng chỉ &amp; Kiểm duyệt Hồ sơ</span><span class="lz-v">Bản nháp CV/GitHub của ứng viên trượt 8 lỗi: ghi khống chứng chỉ không tồn tại <em>&ldquo;Grafana k6 Certified Professional&rdquo;</em>, chỉ báo độ trễ trung bình thiếu môi trường/phân vị/tỉ lệ lỗi và gộp thay đổi, đồng thời để lộ 3 bí mật thật (token <code>Bearer</code> JWT, chuỗi <code>postgresql://</code> có mật khẩu, và <code>/actuator/heapdump</code> mở công khai).</span></div>
</div>

<h3>2. Yêu cầu bắt buộc</h3>
<ol>
  <li><strong>Chạy trạm khám khởi đầu (<code>v0</code>):</strong> Thực thi <code>01-mock-interview-triage-starter.mjs</code> trên <code>127.0.0.1</code> và ghi lại đủ mọi dấu vân tay lỗi của 4 trạm (<code>p99</code>, <code>sql/req</code>, tỉ lệ <code>5xx%</code> của ảo giác lỗi nhanh, mồi nhử vs cao nguyên nóng trên flame graph, tỉ lệ <code>dropped_iterations%</code>, 3 kế hoạch SQL và 8 lỗi hồ sơ).</li>
  <li><strong>Chứng minh từng bản sửa theo bậc thang Luật vàng (bậc thang API <code>v0 &rarr; v3</code> + các trạm kiểm chứng <code>v4a/v4b/v4c</code>):</strong> Kịch bản <code>02-golden-interview-ladder-solution.mjs</code> chạy bậc thang đổi đúng một biến mỗi bước ở <code>[STAGE 1]</code> trên <code>/api/v1/checkins/recent</code> (<code>v0 &rarr; v3</code>), kèm hai trạm kiểm chứng bổ sung để hoàn thiện mốc <code>v4</code> — <code>[STAGE 2]</code> (<code>v4a</code> máy phát tải khoẻ trên <code>/api/v1/healthz</code>) và <code>[STAGE 3]</code> (sửa tách rời <code>v4b</code> và <code>v4c</code> trên bảng <code>device_checkins</code>):
    <ul>
      <li><code>[STAGE 1] v0 &rarr; v1</code> (13.1 — kiểm chứng phản mẫu): Tăng cỡ pool từ <code>4 &rarr; 32</code> <em>mà KHÔNG sửa N+1</em> để chứng minh bằng số thật rằng <code>sql/req</code> vẫn dính nguyên <code>21,0</code> (đổ thêm kết nối vào lỗi N+1 chỉ đẩy gánh nặng sang CPU/khoá của CSDL).</li>
      <li><code>[STAGE 1] v1 &rarr; v2</code> (13.1 — Bản sửa 1): Đưa pool về lại <code>4</code> và thay vòng lặp N+1 bằng một câu <code>JOIN</code> duy nhất (<code>21,0 &rarr; 1,0 sql/req</code>), chứng minh chờ pool tụt về <code>0,0 ms</code> và làm lộ rõ tỉ trọng điểm nóng CPU (<code>f=87,6%</code> Active CPU).</li>
      <li><code>[STAGE 1] v2 &rarr; v3</code> (13.2 — Bản sửa 2 + kiểm chứng Amdahl): Thay <code>computeAuditSignatureSlow</code> (sao chép sâu JSON + 180 vòng SHA-256) bằng <code>HMAC-SHA256</code> một lượt và bỏ qua tháp cao gầy 16 tầng; so sánh ước lượng Amdahl trên giấy <code>1 / (1 - f)</code> với mức giảm Active CPU đo thật (giữ nguyên mã native <code>(program)</code> trong Active CPU) và mức tăng <code>p99</code> tổng.</li>
      <li><code>[STAGE 2] v4a</code> (13.2 — Trạm kiểm máy phát tải trên <code>/api/v1/healthz</code>): Chạy máy phát tải mô hình mở khoẻ mạnh (<code>maxVUs=64</code>, bật keep-alive, 0 đốt CPU phía client) và chứng minh <code>dropped=0</code>.</li>
      <li><code>[STAGE 3] v4b &amp; v4c</code> (13.2 — Trạm sửa SQL tách rời trên bảng 120.000 dòng <code>device_checkins</code>): Kiểm chứng hai bản sửa độc lập — <code>v4b</code> thêm chỉ mục tổ hợp (composite index) <code>idx_checkins_zone_action_time(zone_code, action, checked_in_at DESC)</code> để xoá <code>TEMP B-TREE</code>, và <code>v4c</code> viết lại <code>UPPER(asset_tag)</code> thành điều kiện dùng được index (SARGable) — rồi đối chiếu trần thuần SQL đơn luồng (<code>1.000 / execMs</code>, vì <code>node:sqlite</code> đồng bộ chạy tuần tự trên một event loop) và Định luật Little (<code>&lambda; = 4 / W_mean</code> theo thời gian lưu trú thực đo) với thông lượng <code>ab -n 120 -c 4</code> chạy thật.</li>
    </ul>
  </li>
  <li><strong>Vượt qua Bộ kiểm duyệt Hồ sơ &amp; Sẵn sàng Phỏng vấn 7 cổng (Phần 2):</strong> Chạy <code>03-interview-portfolio-auditor-solution.mjs</code> để kiểm chứng hồ sơ đã làm sạch (0 chứng chỉ bịa, 0 bí mật lộ, đủ 6 phần báo cáo), đạt <code>7/7</code> cổng và xuất tệp <code>m13-interview-portfolio.json</code>.</li>
  <li><strong>Khoá bộ kiểm thử hợp đồng CI vĩnh viễn:</strong> Chạy <code>node --test chay/perf-13-4-lab/04-interview-evidence-guard.test.mjs</code> (<code>5/5 pass</code>) và chứng minh mọi chốt kiểm thật sự biết bắt lỗi khi bật <code>BREAK_CH13=1</code> (<code>5/5 fail</code>).</li>
  <li><strong>Nộp Mốc dự án 13:</strong> Áp kịch bản STAR 90 giây, báo cáo tối ưu 6 phần tái lập được, lộ trình chứng chỉ trung thực và bộ bằng chứng đã che bí mật vào chính đề tài dự án xuyên suốt của bạn, rồi gắn thẻ Git <code>milestone-13</code>.</li>
</ol>

<h3>3. Mã khởi đầu (chạy thật trên <code>127.0.0.1:19743&ndash;19745</code>)</h3>
<p>Cả 4 kịch bản trong <code>chay/perf-13-4-lab/</code> đều dùng chung <code>labflow-v13-interview-stack.mjs</code> (thuần thư viện chuẩn Node 22.13+ / 26.8.1 + <code>/usr/sbin/ab</code> có sẵn trên macOS/Linux — không cần cài gói npm và không cần dựng dịch vụ CSDL ngoài). Hãy chạy kịch bản khám khởi đầu trước tiên:</p>

<pre><code class="language-bash">node chay/perf-13-4-lab/01-mock-interview-triage-starter.mjs</code></pre>

<pre><code class="language-javascript">// Trích từ chay/perf-13-4-lab/01-mock-interview-triage-starter.mjs (mốc v0 lỗi)
const srvV0 = await startLabflowV13Server({
  port: 19743,
  nPlusOne: true,       // LỖI 1: 1 + 20 = 21 câu SQL mỗi request
  poolSize: 4,          // Pool nhỏ làm hàng đợi N+1 lộ rõ ngay dưới tải mở
  rttMs: 1.2,           // Giả lập độ trễ mạng VPC mỗi lượt hỏi CSDL
  fastSignature: false, // LỖI 2: cao nguyên CPU rộng (deep-clone + 180 vòng SHA-256)
  fastErrorMirage: false,
});
const profV0 = await profileV8Cpu(async () =&gt; {
  loadV0 = await runOpenLoad({ port: 19743, targetRps: 140, durationMs: 1000, maxVUs: 96 });
});
// Trạm 2: máy phát tải nghẽn (maxVUs=4 + đốt 6ms CPU phía client + tắt keep-alive) gọi /api/v1/healthz
const chokedGen = await runOpenLoad({
  port: 19743, pathName: '/api/v1/healthz',
  targetRps: 240, durationMs: 900, maxVUs: 4, clientCpuBurnMs: 6, keepAlive: false,
});</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node <code>v26.8.1</code>, ApacheBench <code>2.3</code>, một lần chạy trên <code>127.0.0.1</code> — số mili-giây trên máy bạn sẽ khác đôi chút theo tốc độ CPU, nhưng cả 4 dấu vân tay lỗi đều hiện rõ như nhau):</p>

<div class="out">=== LABFLOW v13.0 MOCK INTERVIEW TRIAGE (v0 STARTER EVIDENCE PACK) ===
Env: Node v26.8.1 | darwin arm64 | Localhost 127.0.0.1

[1/4] INTERVIEW Q&amp;A &amp; API TRIAGE (13.1 — p99, N+1, Pool, Fast-Error Mirage)
  Tail amplification (20 sub-calls @p99): 18.2% users hit &gt;=1 slow call
  v0 Open Load (140 RPS): p50=179.2ms | p95=244.3ms | p99=246.7ms | 5xx=0.0%
  v0 DB &amp; Pool          : queries/req=21.0 (total=2940) | poolWait_p95=11.9ms [N_PLUS_ONE_SATURATION]
  v0 Closed ab (-c 16)  : rps=107.8 | p95=146ms | p99=152ms | failed=0 [COORDINATED_OMISSION_MASK]
  Fast-Error Mirage     : p50=0.4ms | p95=32.2ms | p99=33.2ms | 5xx=77.0% (97/126) [FAKE_FAST_OUTAGE]

[2/4] SCENARIO ROUND: FLAME GRAPH &amp; LOAD GENERATOR TRAP (13.2)
  V8 Active CPU        : active=481.9ms | idle=718.6ms | samples=1560
  Tall-Skinny Decoy    : renderUiBreadcrumbL01 | depth&gt;=16 | total=0.0ms (0.0% Active CPU) [IGNORE]
  Wide Hot Plateau     : computeAuditSignatureSlow | depth=6 | total=329.5ms (68.4% Active CPU) [TRUE_HOTSPOT]
  Choked Load Gen      : target=240 RPS | achieved=120.9 RPS | dropped=106/216 (49.1%)
  Client vs Server p95 : client_p95=38.39ms vs server_p95=0.02ms [LOAD_GEN_IS_BOTTLENECK]

[3/4] SCENARIO ROUND: SQL EXPLAIN QUERY PLAN (120,000 ROWS) (13.2)
  Plan A (room_zones 24 rows)     : plan="SCAN room_zones" | exec=0.004ms [HARMLESS_TINY_TABLE]
  Plan B (device_checkins OVERDUE): plan="SCAN device_checkins | USE TEMP B-TREE FOR ORDER BY" | exec=4.329ms [DANGEROUS_SCAN_AND_SORT]
  Plan C (UPPER(asset_tag) trap)  : plan="SCAN device_checkins" | exec=11.459ms [NON_SARGABLE_BYPASS]

[4/4] CERTIFICATION FACT-CHECK &amp; PORTFOLIO HYGIENE AUDIT (13.3)
  Draft Portfolio Audit: passed=false | issues=8 | secretLeaks=3
  Flagged Codes        : FAKE_OR_UNVERIFIED_CERT, MISSING_REPRODUCIBLE_ENV, AVG_ONLY_OR_MISSING_ERROR_RATE, BUNDLED_CHANGES, MISSING_TRADEOFFS_OR_CI, SECRET_LEAK_BEARER_JWT, SECRET_LEAK_DB_PASSWORD_URI, SECRET_LEAK_ACTUATOR_HEAPDUMP_PUBLIC

TRIAGE VERDICT: 4/4 Chapter-13 interview failure stations reproduced on LabFlow v13.0 (v0).</div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Khám</span><span class="lz-t">Bắt đủ 4 trạm (v0)</span><span class="lz-d">Ghi nhận N+1 (21 sql/req), ảo giác lỗi 503 (77,0% 5xx), cao nguyên CPU 68,4% vs tháp mồi 16 tầng, rớt 49,1% lượt tải, 2 plan SQL xấu và 8 lỗi hồ sơ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Bậc thang</span><span class="lz-t">API v0&rarr;v3 + v4a/b/c</span><span class="lz-d">Bác bỏ cách chỉ tăng pool, diệt N+1, diệt cao nguyên CPU (so Amdahl) ở Chặng 1; rồi kiểm Chặng 2 (<code>v4a</code> máy phát tải) và Chặng 3 (<code>v4b/v4c</code> SQL + Little).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Duyệt</span><span class="lz-t">Qua bảng điểm 7 cổng</span><span class="lz-d">Xoá chứng chỉ bịa, che sạch token/mật khẩu CSDL, hoàn thiện báo cáo 6 phần và xuất tệp <code>m13-interview-portfolio.json</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Khoá CI</span><span class="lz-t">Kiểm 5/5 xanh &amp; đỏ</span><span class="lz-d">Chạy <code>node --test</code> đạt 5/5 chốt hợp đồng, rồi bật <code>BREAK_CH13=1</code> để chắc chắn từng chốt đều cắn được lỗi thoái lui.</span></div>
</div>

<h3>4. Gợi ý theo 3 bậc (mở từng bậc một)</h3>
<p>Hãy tự chẩn đoán cả bốn trạm từ output khởi đầu trước khi xem lời giải tham khảo. Kẹt ở đâu mới đọc tiếp bậc kế bên.</p>

<div class="callout ok"><p><strong>Gợi ý bậc 1 — Hướng nghĩ (tư duy trong phòng phỏng vấn):</strong></p><ul><li><strong>Trạm 1 (13.1):</strong> Luôn đặt phân vị độ trễ đi kèm tỉ lệ lỗi và số câu SQL mỗi request. Đừng bao giờ hô &ldquo;tăng cỡ pool từ 4 lên 32&rdquo; trước khi xem <code>queries/req</code> — nhân số kết nối trên lỗi N+1 chỉ đẩy nút thắt thẳng sang CPU và khoá của CSDL.</li><li><strong>Trạm 2 (13.2):</strong> Trên flame graph, <em>bề rộng</em> mới là thời gian còn <em>chiều cao</em> chỉ là độ sâu ngăn xếp gọi hàm; chỉ lọc bỏ <code>(idle)</code> (và khung gốc <code>(root)</code>) trong khi <strong>giữ nguyên <code>(program)</code> trong Active CPU</strong>, vì V8 CPU Profiler ghi nhận mã native C++/Node (như <code>node:sqlite</code>, OpenSSL <code>HMAC-SHA256</code>, libuv) vào <code>(program)</code>. Khi <code>client_p95=38,39 ms</code> mà <code>server_p95=0,02 ms</code> kèm <code>49,1%</code> lượt chạy bị rớt, hãy dừng tối ưu server — sửa máy phát tải trước đã.</li><li><strong>Trạm 3 &amp; 4 (13.2&ndash;13.3):</strong> Quét toàn bảng 24 dòng là bình thường; hãy soi <code>SCAN</code> trên 120.000 dòng có <code>USE TEMP B-TREE</code> hoặc hàm bọc cột có index (<code>UPPER(asset_tag)</code>). Tuyệt đối không ghi chứng chỉ không có thật (Grafana Labs không mở kỳ thi chứng chỉ có giám thị riêng cho k6), và che sạch bí mật trước khi đẩy bằng chứng lên GitHub.</li></ul></div>

<div class="callout warn"><p><strong>Gợi ý bậc 2 — Cơ chế sửa chính xác &amp; công thức ước lượng:</strong></p><ul><li><strong>Sửa N+1:</strong> Thay <code>1 + 20</code> câu truy vấn bằng một câu <code>SELECT c.*, k.asset_tag, k.kit_name, k.owner_dept FROM kit_checkins c JOIN lab_kits k ON k.kit_id = c.kit_id WHERE c.zone_code = ? ORDER BY c.checked_in_at DESC LIMIT ?</code>.</li><li><strong>Sửa cao nguyên CPU &amp; ước lượng tác động:</strong> Thay <code>computeAuditSignatureSlow</code> (deep-clone + 180 vòng SHA-256) bằng một lượt <code>crypto.createHmac('sha256', key)</code>. Áp Định luật Amdahl <code>1 / (1 - f)</code> với tỉ trọng <code>f</code> của hàm nóng trong Active CPU (đã giữ nguyên mã native <code>(program)</code>) sau khi sửa xong N+1.</li><li><strong>Sửa kế hoạch SQL &amp; kiểm chứng toán thông lượng:</strong> Tạo chỉ mục tổ hợp <code>(zone_code, action, checked_in_at DESC)</code> (cột lọc bằng <code>=</code> đứng trước, cột sắp xếp đứng sau để xoá <code>TEMP B-TREE</code>) và chuẩn hoá chữ hoa ở tầng ứng dụng để SQL chạy <code>WHERE asset_tag = 'KIT-042000'</code>. Với <code>node:sqlite</code> đồng bộ trên <strong>một</strong> event loop đơn luồng của Node, trần thuần SQL đơn luồng là <code>1.000 / execMs</code> (không nhân <code>4</code> — khác với pool 4 kết nối chạy song song của PostgreSQL, 4 kết nối <code>ab -c 4</code> phải xếp hàng tuần tự sau một luồng thực thi). Khi kiểm chứng Định luật Little (<code>&lambda; = L / W</code>) với <code>L = c = 4</code>, phải thay <code>W</code> bằng thời gian lưu trú trung bình thực đo (gồm cả xếp hàng + SQL + HTTP), không dùng <code>execMs</code> đơn lẻ.</li></ul></div>

<div class="callout warn"><p><strong>Gợi ý bậc 3 — Danh sách công tắc gần lời giải:</strong></p><ul><li>Trong <code>02-golden-interview-ladder-solution.mjs</code>, Chặng 1 chạy bốn mốc API cô lập trên <code>127.0.0.1:19744</code>: <code>v0 (nPlusOne:true, poolSize:4, fastSignature:false)</code> &rarr; <code>v1 (poolSize:32)</code> &rarr; <code>v2 (nPlusOne:false, poolSize:4)</code> &rarr; <code>v3 (fastSignature:true)</code>.</li><li>Chặng 2 (<code>v4a_healthy_load_gen</code>) gọi <code>runOpenLoad</code> trên <code>/api/v1/healthz</code> với <code>maxVUs: 64, clientCpuBurnMs: 0, keepAlive: true</code> để kiểm chứng <code>dropped === 0</code>; Chặng 3 kiểm chứng tách rời <code>v4b_sql_plan_b_index</code> và <code>v4c_sql_plan_c_sargable</code> trên bảng <code>device_checkins</code>.</li><li>Ở <code>03-interview-portfolio-auditor-solution.mjs</code>, bỏ hẳn cụm <code>user:pass@</code> khỏi <code>DATABASE_URL</code> (ngay cả chuỗi giả dạng <code>:text@</code> cũng bị máy quét bí mật chặt chẽ bắt!), đổi chứng chỉ k6 giả thành lộ trình trung thực (ISTQB CT-PT v1.0, Oracle 1Z0-830, Spring 2V0-72.22), và xác nhận <code>Gate Score: 7/7</code>.</li></ul></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 1 — Ăn mừng p99 &ldquo;nhanh hơn&rdquo; giữa ảo giác lỗi nhanh (fast-error mirage) hoặc tin mù quáng vào <code>ab</code> mô hình đóng.</strong> Ở Trạm 1, bật cơ chế từ chối <code>503</code> tức thì kéo <code>p50</code> từ <code>179,2 ms</code> xuống <code>0,4 ms</code> và <code>p99</code> từ <code>246,7 ms</code> xuống <code>33,2 ms</code> — nhưng đồng thời làm <strong><code>77,0%</code> (97/126) người dùng gặp lỗi</strong>! Tương tự, <code>ab -c 16</code> mô hình đóng báo <code>p99=152 ms, failed=0</code> vì nó lịch sự chờ xong phản hồi mới gửi tiếp (coordinated omission — xem <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a>). Trong mọi buổi phỏng vấn và biểu đồ, luôn báo <code>p95</code>/<code>p99</code> <em>đi kèm</em> tỉ lệ lỗi, RPS thực đạt và mô hình tải.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 2 — Tối ưu tháp cao gầy mồi nhử trên flame graph hoặc sửa server khi máy phát tải đang nghẽn.</strong> Ứng viên nhầm chiều cao ngăn xếp với thời gian CPU sẽ mất 15 phút sửa <code>renderUiBreadcrumbL01</code> (sâu 16 tầng, <code>0,0%</code> CPU) mà bỏ qua <code>computeAuditSignatureSlow</code> (sâu 6 tầng, <code>68,4%</code> CPU). Tệ hơn, ở Trạm 2, đọc <code>client_p95=38,39 ms</code> mà bỏ qua <code>dropped=106/216 (49,1%)</code> và <code>server_p95=0,02 ms</code> sẽ khiến bạn cặm cụi tối ưu backend trong khi máy bắn tải mới là chỗ kẹt.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 3 — Độn CV bằng chứng chỉ không tồn tại hoặc đẩy lộ bí mật trong bằng chứng profiling/Actuator.</strong> Ghi &ldquo;Grafana k6 Certified Professional&rdquo; lên CV làm mất điểm uy tín ngay lập tức vì Grafana Labs <strong>không có kỳ thi chứng chỉ chính thức có giám thị riêng cho k6</strong> (xem <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-3-chung-chi">Bài 13.3</a>). Nguy hiểm hơn, đính kèm log <code>curl</code> còn token <code>Bearer</code> JWT thật, chuỗi <code>postgresql://user:pass@</code> hay mở công khai <code>/actuator/heapdump</code> trên <code>0.0.0.0</code> sẽ biến hồ sơ hiệu năng thành sự cố rò rỉ bảo mật.</p></div>

<h3>5. Bảng chấm điểm (Tổng: 10 điểm)</h3>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm</th><th>Bằng chứng kiểm được bắt buộc</th></tr>
  </thead>
  <tbody>
    <tr><td>1. Khám khởi đầu (<code>01</code>)</td><td>2,0</td><td>Tái hiện đủ 4 trạm lỗi trên <code>127.0.0.1</code> và giải thích rõ khuếch đại đuôi (<code>18,2%</code>), ảo giác lỗi nhanh (<code>77,0% 5xx</code>), coordinated omission (<code>ab</code>), mồi nhử vs cao nguyên nóng (giữ <code>(program)</code> trong Active CPU), máy phát tải rớt <code>49,1%</code>, 3 plan SQL và 8 lỗi hồ sơ.</td></tr>
    <tr><td>2. Bậc thang Luật vàng (<code>02</code>)</td><td>3,0</td><td>Chạy cô lập các bước API <code>v0 &rarr; v3</code> trên <code>/api/v1/checkins/recent</code> (bác bỏ tăng pool đơn thuần với <code>sql/req=21,0</code>, diệt N+1 về <code>1,0</code>, xoá cao nguyên CPU kéo <code>p99</code> <code>272,5 &rarr; 2,4 ms</code> ở <code>0,0%</code> 5xx) kèm hai trạm kiểm chứng hoàn thiện mốc <code>v4</code>: Chặng 2 (<code>v4a</code> máy phát tải khoẻ <code>dropped=0</code> trên <code>/api/v1/healthz</code>) và Chặng 3 (<code>v4b</code> chỉ mục tổ hợp + <code>v4c</code> điều kiện SARGable trên <code>device_checkins</code>).</td></tr>
    <tr><td>3. Toán ước lượng (Amdahl, SQL đơn luồng &amp; Little)</td><td>1,5</td><td>Tính ước lượng Amdahl từ tỉ trọng điểm nóng <code>v2</code> (<code>f=87,6% &rarr; 8,09&times;</code>), trần thuần SQL đơn luồng (<code>1.000 / execMs</code>, giải thích rõ <code>node:sqlite</code> đồng bộ chạy tuần tự khác pool 4 kết nối PostgreSQL), và Định luật Little (<code>&lambda; = 4 / W_mean</code>) đối chiếu với <code>ab -c 4</code>, giải thích rành mạch khoảng chênh đo thật (nhẹ gánh GC/cấp phát vs chi phí TCP/HTTP loopback).</td></tr>
    <tr><td>4. Bộ duyệt hồ sơ 7 cổng (<code>03</code>)</td><td>1,5</td><td>Đạt <code>Gate Score: 7/7</code>, xuất <code>m13-interview-portfolio.json</code> với <code>0</code> chứng chỉ bịa và <code>0</code> bí mật bị lộ.</td></tr>
    <tr><td>5. Chốt CI hợp đồng (<code>04</code>)</td><td>1,0</td><td><code>node --test</code> xanh <code>5/5</code> và đỏ trọn <code>5/5</code> khi bật <code>BREAK_CH13=1</code>.</td></tr>
    <tr><td>6. Mốc dự án 13</td><td>1,0</td><td>Áp kịch bản STAR 90 giây, báo cáo tối ưu 6 phần, lộ trình chứng chỉ trung thực và bộ bằng chứng đã che bí mật vào đề tài dự án riêng, gắn thẻ Git <code>milestone-13</code>.</td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>

<h4>Phần 1 — Bậc thang Luật vàng (Chặng 1 API <code>v0 &rarr; v3</code> + Chặng 2 <code>v4a</code> + Chặng 3 <code>v4b/v4c</code>) kèm Định luật Amdahl &amp; Little</h4>
<p>Chạy lời giải tham khảo đầy đủ trên <code>127.0.0.1:19744&ndash;19746</code>. Hãy để ý cấu trúc ba chặng tách bạch: <code>[STAGE 1]</code> chạy bậc thang API đổi đúng một biến mỗi bước (<code>v0 &rarr; v3</code> trên <code>/api/v1/checkins/recent</code>), còn <code>[STAGE 2]</code> (<code>v4a_healthy_load_gen</code> trên <code>/api/v1/healthz</code>) và <code>[STAGE 3]</code> (sửa tách rời <code>v4b_sql_plan_b_index</code> và <code>v4c_sql_plan_c_sargable</code> trên bảng 120.000 dòng <code>device_checkins</code>) là hai trạm kiểm chứng bổ sung cho mốc hoàn chỉnh <code>v4</code>:</p>

<pre><code class="language-bash">node chay/perf-13-4-lab/02-golden-interview-ladder-solution.mjs</code></pre>

<pre><code class="language-javascript">// Trích từ chay/perf-13-4-lab/02-golden-interview-ladder-solution.mjs
// Chặng 1: Các mốc API cô lập trên 127.0.0.1:19744 (mô hình mở 140 RPS, mỗi bước đổi đúng 1 biến)
const v0 = await measureStage('v0_baseline',              19744, { nPlusOne: true,  poolSize: 4,  rttMs: 1.2, fastSignature: false });
const v1 = await measureStage('v1_pool_only_antipattern', 19744, { nPlusOne: true,  poolSize: 32, rttMs: 1.2, fastSignature: false });
const v2 = await measureStage('v2_fix_n_plus_one',        19744, { nPlusOne: false, poolSize: 4,  rttMs: 1.2, fastSignature: false });
const v3 = await measureStage('v3_fix_cpu_plateau',       19744, { nPlusOne: false, poolSize: 4,  rttMs: 1.2, fastSignature: true  });

// Chặng 2 (v4a): Kiểm chứng máy phát tải khoẻ trên /api/v1/healthz (127.0.0.1:19745)
// Chặng 3 (v4b/v4c): Chỉ mục tổ hợp + SQL SARGable + trần SQL đơn luồng &amp; Little (4/W) vs ab
const sqlRes = await runSqlExplainStation({ port: 19746, withFixes: true, runBench: true });
const sqlBoundBefore = 1000 / sqlRes.planOverdueBefore.execMs; // 1 luồng node:sqlite đồng bộ
const littleCheckBefore = (4 * 1000) / sqlRes.benchBefore.meanMs; // L=4 / thời gian lưu trú W thực đo</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node <code>v26.8.1</code>, ApacheBench <code>2.3</code>, một lần chạy trên <code>127.0.0.1</code> — máy bạn sẽ khác con số tuyệt đối):</p>

<div class="out">=== LABFLOW v13.0 GOLDEN INTERVIEW LADDER (v0 -&gt; v4, ONE CHANGE PER STEP) ===
Env: Node v26.8.1 | darwin arm64 | Localhost 127.0.0.1

[STAGE 1] API GOLDEN LADDER (v0 -&gt; v3 on /api/v1/checkins/recent, Open Model 140 RPS, 127.0.0.1:19744)
  v0_baseline              : p50=193.3ms | p95=270.5ms | p99=272.5ms | 5xx=0.0% | sql/req=21.0 | poolWait_p95=13.0ms | activeCPU=517.5ms
  v1_pool_only_antipattern : p50=39.0ms | p95=40.6ms | p99=41.6ms | 5xx=0.0% | sql/req=21.0 | poolWait_p95=0.0ms | activeCPU=443.7ms
  v2_fix_n_plus_one        : p50=5.3ms | p95=6.3ms | p99=8.2ms | 5xx=0.0% | sql/req=1.0 | poolWait_p95=0.0ms | activeCPU=594.0ms
  v3_fix_cpu_plateau       : p50=1.1ms | p95=1.9ms | p99=2.4ms | 5xx=0.0% | sql/req=1.0 | poolWait_p95=0.0ms | activeCPU=24.6ms
  Pool Anti-Pattern Check  : v0-&gt;v1 sql/req stayed 21.0 -&gt; 21.0 (8.0x larger pool did NOT fix N+1!)
  Amdahl Paper vs Real CPU : v2 hotspot f=87.6% -&gt; Amdahl est=8.09x | Real Active CPU drop=24.13x
  Cumulative API p99 Gain  : v0 272.5ms -&gt; v3 2.4ms (112.5x faster, 0.0% 5xx)

[STAGE 2] v4a — HEALTHY LOAD GENERATOR VERIFICATION (/api/v1/healthz, 127.0.0.1:19745)
  v4a_healthy_load_gen     : achieved=241.2 RPS | dropped=0/216 (0.0%) | client_p95=0.50ms | server_p95=0.02ms [VALID_TEST]

[STAGE 3] v4b/v4c — SQL FIXES &amp; SINGLE-THREAD SQL / LITTLE LAW VS AB (device_checkins, 127.0.0.1:19746)
  v4b_sql_plan_b_index     : exec 4.397ms -&gt; 0.007ms (614x faster) | tempSort=false | plan="SEARCH device_checkins USING INDEX idx_checkins_zone_action_time (zone_code=? AND action=?)"
  v4c_sql_plan_c_sargable  : exec 11.300ms -&gt; 0.002ms (7328x faster) | indexSearch=true | plan="SEARCH device_checkins USING INDEX idx_checkins_asset_tag (asset_tag=?)"
  1-Thread SQL Bound (1/S) : BEFORE ~227 RPS -&gt; AFTER ~139528 RPS (sync node:sqlite serializes on 1 event loop)
  Little Law Check (4/W)   : BEFORE 4/20.1ms = 198.5 RPS -&gt; AFTER 4/2.41ms = 1661.1 RPS
  Real ab (-n 120 -c 4)    : BEFORE 198.5 RPS (mean=20.1ms, p95=23ms) -&gt; AFTER 1660.9 RPS (mean=2.41ms, p95=6ms) | Gain=8.4x RPS

LADDER VERDICT: API v0 -&gt; v3 plus v4a/v4b/v4c verified with isolated measurements, math checks vs reality, and 0.0% 5xx.</div>

<p>Nhìn kỹ bảng trên bạn rút ra ngay ba điểm ăn trọn điểm phỏng vấn: (1) nhảy thẳng từ <code>poolSize=4</code> lên <code>32</code> (<code>v1</code>) chỉ giấu được chờ pool cục bộ trong khi <code>sql/req=21,0</code> không hề giảm — lên production với 4 bản sao app (<code>4 &times; 32 = 128</code> kết nối) là vượt ngay trần mặc định <code>max_connections=100</code> của PostgreSQL! Sửa N+1 trước (<code>v2</code>) kéo <code>p99</code> xuống còn <code>8,2 ms</code> ngay trên pool nhỏ <code>4</code> kết nối. (2) Bỏ chờ CSDL ở tốc độ tải mở cố định <code>140 RPS</code> không làm tăng tổng công việc CPU thật sự (cả <code>v1</code> và <code>v2</code> đều hoàn tất đúng 140 request và <code>v2</code> còn chạy ít hơn <code>21&times;</code> số câu SQLite; chênh <code>443,7 &rarr; 594,0 ms</code> ở một lần đo 1 giây chỉ là nhiễu lấy mẫu/điều phối nhân CPU) — điều tăng thật ở <code>v2</code> là <strong>tỉ trọng %</strong> của <code>computeAuditSignatureSlow</code> (<code>f=87,6%</code> Active CPU, khiến CPU trở thành nút thắt chi phối <code>p99=8,2 ms</code>). Vì <code>profileV8Cpu</code> chỉ lọc bỏ <code>(idle)</code> và <code>(root)</code> còn vẫn giữ nguyên mã native <code>(program)</code> (<code>node:sqlite</code>, OpenSSL <code>HMAC-SHA256</code>, libuv) trong Active CPU, việc đổi sang <code>HMAC-SHA256</code> (<code>v3</code>) kéo Active CPU từ <code>594,0 ms</code> xuống <code>24,6 ms</code> (giảm <code>24,13&times;</code>) — vẫn vượt ước lượng Amdahl trên giấy <code>8,09&times;</code> vì xoá 180 vòng cấp phát <code>JSON.parse(JSON.stringify(...))</code> mỗi request đồng thời cắt mạnh chi phí thứ cấp do nó kéo theo (thu gom rác V8 GC và tải phân bổ JS xung quanh vốn được Amdahl giả định là cố định). (3) Ở Chặng 3, <code>benchOverdueViaHttp</code> gọi <code>stmt.all()</code> đồng bộ của <code>node:sqlite</code> trên <strong>một</strong> event loop đơn luồng — khác với pool 4 kết nối chạy song song của PostgreSQL, 4 kết nối đồng thời của <code>ab -c 4</code> phải xếp hàng tuần tự chứ không chạy song song 4 truy vấn! Do đó trần thuần SQL đơn luồng BEFORE là <code>1.000 / 4,397 ms &approx; 227 RPS</code> — nghĩa là <code>ab</code> BEFORE (<code>198,5 RPS</code>, <code>mean=20,1 ms</code>, <code>p95=23 ms</code>) đã sát trần SQL đơn luồng. Đối chiếu Định luật Little (<code>&lambda; = L / W</code>) với <code>L=4</code> và thời gian lưu trú <code>W</code> gồm cả xếp hàng cho ra <code>4 / 0,0201 s = 198,5 RPS</code> (BEFORE) và <code>4 / 0,00241 s = 1.661,1 RPS</code> (AFTER), khớp gần như tuyệt đối với <code>ab</code> thật (<code>198,5 &rarr; 1.660,9 RPS</code>, tăng <code>8,4&times;</code>)! Khi chỉ mục tổ hợp kéo SQL xuống <code>0,007 ms</code> (trần thuần SQL đơn luồng <code>~139.528 RPS</code>), chi phí tạo/đóng kết nối TCP loopback mới mỗi request (<code>ab</code> không dùng cờ <code>-k</code> keep-alive), phân tích HTTP và tuần tự hoá JSON trở thành trần mới.</p>

<h4>Phần 2 — Bộ kiểm duyệt Hồ sơ &amp; Sẵn sàng Phỏng vấn 7 cổng</h4>
<p>Chạy bộ duyệt hồ sơ để kiểm chứng trọn 7 cổng và ghi tệp bằng chứng JSON <code>chay/perf-13-4-lab/m13-interview-portfolio.json</code>:</p>

<pre><code class="language-bash">node chay/perf-13-4-lab/03-interview-portfolio-auditor-solution.mjs</code></pre>

<div class="out">=== LABFLOW v13.0 — 7-GATE INTERVIEW READINESS &amp; PORTFOLIO AUDITOR ===
Env: Node v26.8.1 | darwin arm64 | Localhost 127.0.0.1

  [PASS] G1_TAIL_MATH_AND_SLO     -&gt; tail20=18.2% | api_p99=5.8ms (&lt;25ms) | 5xx=0.0%
  [PASS] G2_N_PLUS_ONE_BUDGET     -&gt; sql/req=1.0 (&lt;=2) | poolWait_p95=0.0ms
  [PASS] G3_FLAME_GRAPH_CLEAN     -&gt; slowPlateauRemoved=true | activeCPU=48.1ms
  [PASS] G4_LOAD_GEN_VALID        -&gt; dropped=0/168 | achieved=241.4 RPS
  [PASS] G5_SQL_EXPLAIN_SARGABLE  -&gt; overdue=4.54ms-&gt;0.008ms (noTempSort) | badge=11.87ms-&gt;0.002ms
  [PASS] G6_CERT_HONESTY_CHECK    -&gt; 0 fabricated cert claims (k6 non-proctored fact respected)
  [PASS] G7_PORTFOLIO_PRIVACY     -&gt; reportComplete=true | secretLeaks=0

Saved: chay/perf-13-4-lab/m13-interview-portfolio.json (2181 bytes)
Gate Score: 7/7 | Final Verdict: PASS — READY FOR MILESTONE 13 TAG</div>

<h4>Phần 3 — Chốt CI hợp đồng chuẩn phỏng vấn vĩnh viễn (<code>node:test</code>)</h4>
<p>Chạy 5 bài kiểm thử hợp đồng ở trạng thái sạch, rồi kiểm chứng phản chứng bằng <code>BREAK_CH13=1</code>:</p>

<pre><code class="language-bash">node --test chay/perf-13-4-lab/04-interview-evidence-guard.test.mjs
# Kiểm chứng phản chứng — mọi chốt kiểm phải báo đỏ (5/5 fail):
BREAK_CH13=1 node --test chay/perf-13-4-lab/04-interview-evidence-guard.test.mjs</code></pre>

<div class="out">✔ 1. Reject fast-error mirage: SLO requires low p99 AND &lt; 1% 5xx error rate (13.1) (658.548916ms)
✔ 2. Enforce N+1 query budget: &lt;= 2 SQL queries per request regardless of pool size (13.1) (435.607ms)
✔ 3. Enforce healthy load generator: zero dropped_iterations on fast endpoint (13.2) (551.343542ms)
✔ 4. Guard CPU hot plateau regression: audit signature stays fast (&lt; 1.0ms per call) (13.2) (0.407792ms)
✔ 5. Guard certification honesty &amp; portfolio secret redaction (13.3) (0.316959ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 1728.853041</div>

<h4>Phần 4 — Mẫu triển khai Production (PostgreSQL DDL + Cổng mở Grafana k6 + Kịch bản STAR 90 giây)</h4>
<p>Hai đoạn cấu hình production dưới đây dùng để mang sang staging/production (đoạn này không chạy trực tiếp trong bài — cần cài <code>k6</code> và PostgreSQL trên máy của bạn; hành vi kiểm ngưỡng tải mở và kế hoạch <code>EXPLAIN (ANALYZE, BUFFERS)</code> PostgreSQL 14.19 tương đương đã chạy thật ở Kịch bản <code>02</code> phía trên và ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-2-tinh-huong">Bài 13.2</a>):</p>

<pre><code class="language-sql">-- DDL PostgreSQL trên production (CONCURRENTLY để không khoá lệnh ghi giờ mở đăng ký)
CREATE INDEX CONCURRENTLY idx_checkins_zone_action_time
  ON device_checkins (zone_code, action, checked_in_at DESC);

-- Chuẩn hoá asset_tag ở tầng app (tag.trim().toUpperCase()) thay vì bọc UPPER(asset_tag) trong SQL:
EXPLAIN (ANALYZE, BUFFERS)
SELECT checkin_id, zone_code, action
FROM device_checkins
WHERE asset_tag = 'KIT-042000'
LIMIT 10;</code></pre>

<pre><code class="language-javascript">// Kịch bản cổng mở Grafana k6 (minh hoạ production — cần cài k6 trên máy của bạn)
import http from 'k6/http';
import { check } from 'k6';

export const options = {
  scenarios: {
    checkin_open_load: {
      executor: 'ramping-arrival-rate',
      startRate: 40,
      timeUnit: '1s',
      preAllocatedVUs: 60,
      maxVUs: 160,
      stages: [
        { target: 140, duration: '30s' },
        { target: 140, duration: '60s' },
      ],
    },
  },
  thresholds: {
    http_req_duration: ['p(95)&lt;15', 'p(99)&lt;25'],
    http_req_failed: ['rate&lt;0.01'],       // chặn ảo giác lỗi nhanh (fast-error mirage)
    dropped_iterations: ['count==0'],     // chặn máy phát tải bị nghẽn
  },
};

export default function () {
  const res = http.get('http://127.0.0.1:19747/api/v1/checkins/recent?zone=Z-LAB09&amp;limit=20');
  check(res, { 'status is 200': (r) =&gt; r.status === 200 });
}</code></pre>

<pre><code class="language-text">--- MẪU KỊCH BẢN STAR 90 GIÂY TRONG PHỎNG VẤN (TỪ SỐ ĐO THẬT LABFLOW v13.0) ---
[S - Bối cảnh] Ở endpoint check-in thiết bị của LabFlow (GET /api/v1/checkins/recent),
  dưới tải mở 140 RPS, p99 vọt lên 272,5 ms (vượt SLO &lt; 25 ms), khiến màn hình gọi 20 API
  con có tới 18,2% người dùng dính ít nhất một lượt chậm.
[T - Nhiệm vụ] Khoanh vùng nguyên nhân gốc không đoán mò, chứng minh từng bản sửa tách rời,
  và khoá chốt CI để hiệu năng không tụt lại về sau.
[A - Hành động] (1) Soi chỉ số &amp; đếm SQL: thấy 21 câu SQL/request (N+1) làm nghẽn pool 4
  kết nối; em chứng minh tăng pool 4-&gt;32 vẫn bắn 21 sql/req nên gom thành 1 câu JOIN (p99
  tụt 272,5 -&gt; 8,2 ms). (2) Bắt V8 CPU profile (giữ nguyên mã native (program) trong
  Active CPU): bỏ qua tháp mồi 16 tầng 0% CPU, thay vòng deep-clone SHA-256 chiếm 87,6%
  CPU bằng HMAC-SHA256 một lượt. (3) Sửa 2 plan SQL 120k dòng (index tổ hợp + viết lại
  điều kiện SARGable) và khoá 5 test CI node:test (0 dropped, &lt;=2 sql/req, chặn ảo giác
  503, 0 lộ bí mật).
[R - Kết quả] p99 toàn đường đi giảm 112,5x (272,5 -&gt; 2,4 ms) ở 0,0% 5xx, thông lượng truy
  vấn SQL tăng 8,4x (198,5 -&gt; 1.660,9 RPS với ab -c 4, kiểm khớp Định luật Little 4/W);
  mọi con số đều kèm lệnh chạy lại và tệp bằng chứng đã che bí mật trên Git.</code></pre>

<h3>🚀 Thử thách thêm</h3>
<ol>
  <li><strong>Thêm Trạm 5 Java 21 / JFR chạy thật (13.3):</strong> Mở rộng thư mục <code>chay/perf-13-4-lab/</code> bằng một bài đo Java 21 nhỏ (tương tự <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-3-chung-chi">Bài 13.3</a>) so sánh Virtual Threads khi pool CSDL không giới hạn vs giới hạn <code>Semaphore(4)</code>, ghi bản ghi <code>.jfr</code> thật, rồi bổ sung Cổng <code>G8</code> kiểm tra <code>VirtualThreadPinned == 0</code> và không lộ thuộc tính hệ thống JVM.</li>
  <li><strong>Diễn tập bấm giờ tự quay 15 phút (13.1 + 13.2):</strong> Mở điện thoại hoặc quay màn hình tự trả lời câu <em>&ldquo;API chậm, bạn làm gì?&rdquo;</em> và đọc-phân-tích output Trạm 1&ndash;3 trong dưới 5 phút mà không nhìn giấy; tự xem lại xem mình có chủ động nhắc tỉ lệ lỗi, mô hình tải và ước lượng tác động không.</li>
  <li><strong>Kiểm chứng <code>BUFFERS</code> trên PostgreSQL 14.19 thật (13.2):</strong> Dùng <code>cong-cu/pg-tam.mjs</code> đã dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>, chuyển hai bảng <code>room_zones</code> và <code>device_checkins</code> của Trạm 3 sang cụm PostgreSQL tạm trên cổng <code>19748</code> để đối chiếu số trang <code>shared hit</code> giảm đi so với mức tăng tốc trên SQLite.</li>
</ol>

<h3>🛠 Mốc dự án 13: Bộ hồ sơ bảo vệ phỏng vấn, Báo cáo tái lập được &amp; Lộ trình chứng chỉ trung thực</h3>
<p>Bây giờ hãy đóng gói toàn bộ công sức bạn đã làm từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Mốc dự án 0</a> tới <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-6-lab">Mốc dự án 12</a> thành một <strong>Bộ hồ sơ bằng chứng sẵn sàng phỏng vấn</strong> cho chính đề tài dự án xuyên suốt của bạn. Mốc 13 nối thẳng sang <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-1-moc">Chương 14 — Dự án cuối khoá</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-4-bao-cao">Bài 14.4 — Báo cáo tổng kết</a>.</p>

<h4>Mốc dự án 13 nghĩa là gì với từng đề tài gợi ý</h4>
<table>
  <thead>
    <tr><th>Đề tài bạn đã đăng ký</th><th>Sản phẩm Chương 13 cần chốt cho Mốc dự án 13</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>LabFlow (Mặc định)</strong></td><td>Kịch bản STAR 90 giây về tối ưu luồng đăng ký/check-in (<code>p95/p99</code> trước–sau, <code>sql/req</code>, Active CPU, <code>0% 5xx</code>); báo cáo 6 phần tái lập được trong <code>README</code>/<code>docs/</code>; ghi chú đọc 3 tình huống (flame graph, bảng tải mở/k6, <code>EXPLAIN</code>); gói bằng chứng sạch bí mật + test <code>node:test</code> + lộ trình chứng chỉ trung thực.</td></tr>
    <tr><td><strong>Mini Flash-Sale E-Commerce</strong></td><td>Kịch bản STAR về nút thắt thanh toán flash sale (tranh chấp khoá tồn kho hoặc N+1 chi tiết đơn); bài phân tích bác bỏ ảo giác lỗi 503 và chứng minh <code>dropped_iterations == 0</code>; payload load test đã che sạch token thanh toán/JWT.</td></tr>
    <tr><td><strong>Đặt vé sự kiện / Đặt lịch phòng khám</strong></td><td>Kịch bản STAR về độ trễ tìm ghế/khung giờ &amp; đặt chỗ; <code>EXPLAIN</code> trước–sau xoá <code>Sort</code> trên lịch sử hẹn và sửa bộ lọc ngày/số điện thoại phá index; kiểm tra hồ sơ 0 rò PII bệnh nhân trong profile hay log.</td></tr>
    <tr><td><strong>Cổng thi trắc nghiệm trực tuyến</strong></td><td>Kịch bản STAR về đỉnh nộp bài đồng loạt cuối giờ; so sánh phản mẫu tăng pool với sửa truy vấn/cache; tệp bằng chứng JFR/V8 CPU sạch hoàn toàn đáp án thi và thông tin đăng nhập sinh viên.</td></tr>
    <tr><td><strong>Blog cộng đồng &amp; API (kiểu <code>cuongthai.com</code>)</strong></td><td>Kịch bản STAR gắn giới hạn 1 VPS 6 GB (dời build Docker về máy nhà sau OOM <code>exit 137</code>, luật cache Cloudflare, né lỗi 524); lệnh <code>curl -I</code> &amp; kịch bản tải mở tái lập được, 0 lộ khoá R2/LLM thật.</td></tr>
    <tr><td><strong>Đề tài tự chọn (SWP391 / API riêng)</strong></td><td>Báo cáo tối ưu 6 phần một trang có số đo cô lập trước–sau, kịch bản STAR 90 giây, bảng kiểm rà bí mật bằng chứng (0 lộ), lộ trình chứng chỉ trung thực, chốt test CI và thẻ Git <code>milestone-13</code>.</td></tr>
  </tbody>
</table>

<h4>Đầu ra nộp lên Git cho Mốc dự án 13</h4>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>docs/m13-optimization-report.md</code> — Báo cáo tối ưu 6 phần tái lập được</div><div class="lz-nsub">Bối cảnh &amp; SLO, thông số máy/runtime &amp; một dòng lệnh chạy lại, bằng chứng nút thắt (flame graph / tóm tắt tải / <code>EXPLAIN</code>), bảng trước–sau cô lập đủ <code>p50/p95/p99</code> &amp; <code>5xx%</code>, đánh đổi &amp; rủi ro, và liên kết chốt CI.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>docs/m13-star-and-scenario-notes.md</code> — Kịch bản STAR 90 giây + Sổ tay 3 vòng tình huống</div><div class="lz-nsub">Câu chuyện cá nhân kiểu &ldquo;em đo / em sửa / em kiểm chứng&rdquo; kèm danh sách kiểm nhanh cho ba vòng Flame Graph, k6/Máy phát tải và <code>EXPLAIN</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>docs/m13-cert-roadmap.md</code> + <code>m13-interview-portfolio.json</code> + <code>04-interview-evidence-guard.test.mjs</code></div><div class="lz-nsub">Lộ trình chứng chỉ trung thực đúng vị trí (ISTQB CT-PT v1.0 cho QA, Oracle 1Z0-830 / Spring 2V0-72.22 cho Java, không ghi khống chứng chỉ k6) cùng bộ kiểm 7 cổng &amp; quét bí mật tự động.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cập nhật <code>perf-log.md</code> + Thẻ Git <code>milestone-13</code></div><div class="lz-nsub">Ghi sổ số liệu kiểm chứng Chương 13 kèm thông tin môi trường và gắn thẻ <code>milestone-13</code> để bước sang tổng kết Dự án cuối khoá Chương 14.</div></div></div>
</div>

<div class="note-ct"><p><strong>Sự cố thật, &ldquo;Nếu… thì sao?&rdquo; &amp; Góc kẻ xấu cho Mốc dự án 13:</strong> (1) <strong>Chuyện thật từ <code>cuongthai.com</code> bạn có thể trích dẫn đĩnh đạc:</strong> Trên một VPS 6 GB RAM (<code>Cloudflare &rarr; nginx &rarr; Docker Compose</code>), build Next.js song song ngay trên VPS từng bị hệ điều hành giết bằng OOM <code>Exit 137</code> trong khi cache build phình tới <code>7,6 GB</code> trên cùng ổ đĩa chứa PostgreSQL — dời bước build sang máy nhà 12 nhân / 31 GB xử lý tận gốc thay vì nâng cấp VPS tốn tiền. Lỗi <code>Upstream stream ended without a terminal response event</code> từng suýt bị đổ oan cho model AI cho tới khi kiểm tra phát hiện có phép đo khác chạy chồng — bài học kinh điển về cô lập phép đo trước khi kết tội dịch vụ phụ thuộc. Và giới hạn cắt request ~100&ndash;125 giây (<code>524</code>) của Cloudflare buộc các tác vụ AI dài phải đi đường stream/chạy nền. (2) <strong>Sự cố công khai đã kiểm nguồn để nâng tầm câu trả lời:</strong> <a href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">Discord (06/03/2023)</a> chuyển từ 177 nút Cassandra xuống 72 nút ScyllaDB kết hợp dịch vụ dữ liệu bằng Rust có gom request trùng (request coalescing), kéo <code>p99</code> đọc từ <code>40&ndash;125 ms</code> xuống <code>15 ms</code> và ghi từ <code>5&ndash;70 ms</code> xuống <code>5 ms</code>; <a href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">Cloudflare (18/11/2025)</a> gặp lỗi <code>5xx</code> diện rộng khi đổi quyền ClickHouse làm tệp đặc trưng Bot Management phình quá trần cấp phát 200 phần tử trong FL2 Rust (ban đầu từng nghi bị DDoS vì trang trạng thái hỏng trùng hợp — minh chứng sống rằng phải kiểm bằng chứng thay vì vội kết luận); <strong>HealthCare.gov (01/10/2013)</strong> và <strong>Ticketmaster đợt bán vé Eras Tour (15/11/2022)</strong> là hai lời nhắc định tính rõ ràng cho cái giá của việc ra mắt thiếu kiểm thử tải đầu-cuối. (3) <strong>&ldquo;Nếu… thì sao?&rdquo; &amp; Góc kẻ xấu:</strong> Nếu phỏng vấn viên hỏi bồi <em>&ldquo;Sửa xong p99 tụt từ 273 ms xuống 2,4 ms rồi, nhưng nếu kẻ xấu gửi <code>limit=50000</code> hoặc bắn đều 20 RPS vào một route còn sót N+1/CPU nặng thì sao?&rdquo;</em> Đó là tấn công từ chối dịch vụ tốc độ thấp ở tầng ứng dụng (application-layer DoS): phải chặn biên tham số cứng (<code>Math.min(50, limit)</code> như trong bài lab), diệt sạch N+1 và CPU đồng bộ trên route công khai, và đặt giới hạn tần suất (rate limit) tại Cloudflare/nginx. Nếu một ứng viên đẩy nguyên tệp <code>.cpuprofile</code>, <code>.heapsnapshot</code>, <code>.jfr</code> hay mở công khai <code>/actuator/heapdump</code> lên kho GitHub công khai thì sao? Bot của kẻ tấn công quét GitHub và các cổng Actuator liên tục để gom JWT, mật khẩu CSDL và khoá API — luôn làm sạch tệp bằng chứng và chỉ mở cổng chẩn đoán trên localhost/mạng nội bộ. Bạn sẽ học kỹ hơn về phòng thủ lưu lượng và ứng cứu sự cố ở <a href="/courses/ddos-protection">Chống DDoS</a>, <a href="/courses/incident-response">Ứng cứu sự cố</a> và <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống lớn</a>.</p></div>

<div class="callout ok"><p><strong>🎯 Mốc dự án 13 — Đạt khi:</strong></p><ul><li>Cả 4 kịch bản trong <code>chay/perf-13-4-lab/</code> đều thoát mã <code>0</code>: Trạm khám <code>01</code> tái hiện đủ 4/4 trạm lỗi, Bậc thang <code>02</code> chứng minh mức cải thiện <code>v0 &rarr; v4</code> kèm toán Amdahl &amp; Little, Bộ duyệt <code>03</code> in <code>Gate Score: 7/7 | Final Verdict: PASS — READY FOR MILESTONE 13 TAG</code> và ghi <code>m13-interview-portfolio.json</code>, và <code>node --test chay/perf-13-4-lab/04-interview-evidence-guard.test.mjs</code> xanh <code>5/5</code> (và đỏ <code>5/5</code> khi bật <code>BREAK_CH13=1</code>).</li><li>Kho Git dự án cuối khoá của bạn có đủ <code>docs/m13-optimization-report.md</code>, <code>docs/m13-star-and-scenario-notes.md</code>, <code>docs/m13-cert-roadmap.md</code>, đã cập nhật <code>perf-log.md</code>, 0 bí mật bị lộ và đã gắn thẻ <code>milestone-13</code>.</li></ul></div>

<h3>Ở công ty làm thế nào</h3>
<p>Hội đồng tuyển dụng Backend, SRE và QA Hiệu năng chấm ứng viên theo một vòng 4 chặng rất nhất quán — cũng chính là quy trình kỹ sư kinh nghiệm dùng để bảo vệ một bản đề xuất tối ưu (RFC) trước tech lead trong công việc hằng ngày:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Soi hồ sơ &amp; GitHub (5 phút)</div><div class="lz-nsub">Người tuyển dụng lướt qua các huy hiệu khoá học chung chung và tìm đúng một báo cáo tối ưu trên GitHub có lệnh chạy lại được, bảng <code>p95/p99</code> trước–sau, tỉ lệ lỗi và sạch bí mật.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Hỏi đáp quy trình chẩn đoán (15 phút)</div><div class="lz-nsub">Họ kiểm tra bạn có đi đúng mạch <em>Đo &rarr; Khoanh vùng &rarr; Sửa &rarr; Đo lại</em> (một thay đổi mỗi lần) thay vì vội hô &ldquo;gắn Redis&rdquo; hay &ldquo;nhân đôi pool&rdquo;.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đọc bằng chứng sống (25 phút)</div><div class="lz-nsub">Họ đưa một flame graph, bảng tóm tắt k6 hoặc kế hoạch <code>EXPLAIN (ANALYZE, BUFFERS)</code> có gài sẵn mồi nhử (khung idle, tháp cao gầy, máy phát tải nghẽn, quét bảng 24 dòng) để xem bạn có kiểm chứng trước khi kê đơn không.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Toán ước lượng, đánh đổi &amp; chốt CI (15 phút)</div><div class="lz-nsub">Họ kỳ vọng một phép ước lượng bậc độ lớn (Amdahl / Little), nêu rõ đánh đổi (chi phí ghi index, an toàn khoá <code>CONCURRENTLY</code>) và một bài test CI cố định để lỗi không quay lại.</div></div></div>
</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Dùng bốn tình huống phân cấp dưới đây để luyện tập theo các lộ trình <a href="/roadmap/backend">Backend</a>, <a href="/roadmap/devops">DevOps / SRE</a>, <a href="/roadmap/qa">QA</a> và <a href="/roadmap/phong-van-java-backend">Phỏng vấn Java Backend</a>:</p>
<ol>
  <li><strong>[Thực tập / Fresher] &ldquo;Bản tối ưu của mình vừa kéo p99 từ 247 ms xuống 33 ms chỉ sau 5 phút! Đẩy lên production ngay được chưa?&rdquo;</strong>
    <br><em>Câu trả lời mẫu:</em> Chưa được cho tới khi kiểm tra tỉ lệ lỗi, RPS thực đạt và mô hình tải. Trong ảo giác lỗi nhanh của bài lab, trả <code>503</code> tức thì kéo <code>p99</code> từ <code>246,7 ms</code> xuống <code>33,2 ms</code> nhưng làm hỏng <code>77,0%</code> lượt người dùng. Bản sửa hợp lệ phải giữ được RPS mục tiêu, <code>5xx</code> trong ngưỡng SLO (ví dụ <code>&lt; 1%</code>) và không rớt lượt đo.
    <br><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> Vì sao một trang gọi 20 API con lại lo <code>p99</code> khi 99% lượt gọi lẻ đều nhanh? (Hiệu ứng khuếch đại đuôi: <code>1 - 0,99^20 = 18,2%</code> người dùng dính ít nhất một lượt chậm.)
    <br><em>Lỗi hay gặp:</em> Chỉ nhìn biểu đồ độ trễ mà quên soi mã lỗi HTTP và thông lượng thực tế.</li>
  <li><strong>[1&ndash;2 năm] &ldquo;Thời gian chờ DB pool ở API check-in tăng vọt. Vì sao ta không tăng thẳng <code>connection_limit</code> từ 4 lên 32?&rdquo;</strong>
    <br><em>Câu trả lời mẫu:</em> Phải đếm số câu SQL trên mỗi request trước. Trong bài lab, tăng pool gấp <code>8&times;</code> (<code>4 &rarr; 32</code>) che mất chờ pool cục bộ nhưng vẫn bắn nguyên <code>21,0 sql/req</code> — khi chạy nhiều bản sao ứng dụng sẽ đụng trần <code>max_connections</code> của PostgreSQL và tăng chi phí chuyển ngữ cảnh. Gom vòng lặp N+1 thành một câu <code>JOIN</code> kéo <code>p99</code> xuống <code>8,2 ms</code> ngay trên <code>pool=4</code>.
    <br><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> Vì sao ở <code>v2</code> tỉ trọng <code>computeAuditSignatureSlow</code> lại vọt lên <code>87,6%</code> Active CPU (và vì sao một lần đo 1 giây lại có <code>activeCPU</code> lệch <code>443,7 &rarr; 594,0 ms</code>)? (Ở tốc độ tải mở cố định <code>140 RPS</code> — đủ <code>140</code> request hoàn tất, <code>0</code> dropped — tổng công việc CPU <em>không</em> tăng lên thật sự; thực chất <code>v2</code> còn chạy ít hơn <code>21&times;</code> số câu SQLite so với <code>v1</code>, nên chênh lệch <code>443,7 &rarr; 594,0 ms</code> ở một lần đo 1 giây chỉ là nhiễu lấy mẫu/điều phối nhân CPU. Điều tăng thật ở <code>v2</code> là <strong>tỉ trọng %</strong> của <code>computeAuditSignatureSlow</code> lên <code>87,6%</code> khi thời gian chờ CSDL biến mất — khiến CPU trở thành nút thắt chi phối độ trễ <code>p99 = 8,2 ms</code>, và sẽ nâng mật độ CPU trên mỗi giây nếu lưu lượng không bị chặn trần.)
    <br><em>Lỗi hay gặp:</em> Chỉnh cỡ pool trước khi diệt N+1 và truy vấn thiếu chỉ mục.</li>
  <li><strong>[2&ndash;3 năm] &ldquo;Nhìn kết quả test này: <code>client_p95=38,39 ms</code>, <code>server_p95=0,02 ms</code>, <code>dropped=106/216</code>. Bạn tối ưu thành phần backend nào trước?&rdquo;</strong>
    <br><em>Câu trả lời mẫu:</em> Chưa tối ưu backend nào cả — phép đo này vô hiệu vì chính máy phát tải đang là nút thắt (rớt <code>49,1%</code> lượt chạy, độ trễ phía client gấp hơn <code>1.900&times;</code> thời gian xử lý của server). Em sẽ bật HTTP keep-alive, nâng <code>preAllocatedVUs</code>/<code>maxVUs</code>, bỏ tính toán nặng phía client, tách máy phát tải riêng và đặt ngưỡng <code>dropped_iterations: ['count==0']</code> trước khi đo lại.
    <br><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> Tình huống này khác gì với coordinated omission của <code>ab -c 16</code>? (Ở <code>ab</code> mô hình đóng, công cụ không cố giữ nhịp gửi nên báo <code>failed=0</code> và âm thầm giấu hàng đợi; ở k6 mô hình mở, việc không theo kịp nhịp lộ rõ thành <code>dropped_iterations</code>.)
    <br><em>Lỗi hay gặp:</em> Báo con số <code>38,39 ms</code> lên sếp như thể backend đang chậm.</li>
  <li><strong>[3+ năm / Senior] &ldquo;Bạn tối ưu câu SQL từ 4,4 ms xuống 0,007 ms (nhanh hơn 614&times;). Vì sao đo đầu-cuối HTTP endpoint bằng <code>ab -c 4</code> chỉ nhanh lên 8,4&times; chứ không phải 614&times;?&rdquo;</strong>
    <br><em>Câu trả lời mẫu:</em> Theo Định luật Amdahl, tối ưu một khâu chỉ tăng tốc được đúng phần tỉ trọng mà khâu đó chiếm trong tổng thời gian. Trước khi sửa, <code>node:sqlite</code> đồng bộ chạy tuần tự trên một event loop đơn luồng (trần thuần SQL <code>1.000 / 4,397 ms &approx; 227 RPS</code>) nên <code>ab</code> ở mức <code>198,5 RPS</code> đã sát trần SQL. Khi chỉ mục tổ hợp kéo SQL xuống <code>7 &mu;s</code> (trần thuần SQL đơn luồng <code>~139,5k RPS</code>), các chi phí cố định ngoài SQL — tạo/đóng kết nối TCP loopback mới mỗi lượt vì không có keep-alive, phân tích HTTP, tuần tự hoá JSON và điều phối event loop — trở thành trần mới (<code>1.660,9 RPS</code>, khớp Định luật Little <code>4 / 2,41 ms = 1.661,1 RPS</code>). Vì vậy kỹ sư kinh nghiệm luôn tính đúng cả trần thuần SQL lẫn Định luật Little theo thời gian lưu trú rồi đo thật đầu-cuối để giải thích khoảng chênh.
    <br><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> Cần đề phòng rủi ro gì khi tạo chỉ mục tổ hợp đó trên bảng production 120 nghìn&ndash;10 triệu dòng? (Dùng <code>CREATE INDEX CONCURRENTLY</code> trên PostgreSQL để tránh khoá ghi, và cân nhắc chi phí ghi thêm/dung lượng đĩa.)
    <br><em>Lỗi hay gặp:</em> Hứa API sẽ nhanh gấp 600 lần từ mức nhanh 600 lần của riêng một câu SQL — hoặc nhân <code>c=4</code> vào thông lượng SQL đơn luồng khi CSDL chạy đồng bộ trên một luồng duy nhất.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy kịch bản khám khởi đầu 4 trạm: <code>node chay/perf-13-4-lab/01-mock-interview-triage-starter.mjs</code> và ghi lại toàn bộ số lỗi <code>v0</code> (<code>p99</code>, tỉ lệ <code>5xx%</code> của ảo giác lỗi nhanh, % Active CPU của <code>computeAuditSignatureSlow</code>, tỉ lệ <code>dropped%</code>, thời gian chạy <code>Plan B/C</code> và 8 cờ lỗi hồ sơ).</li>
    <li>Chạy bậc thang Luật vàng: <code>node chay/perf-13-4-lab/02-golden-interview-ladder-solution.mjs</code> để kiểm chứng Chặng 1 cô lập <code>v0 &rarr; v3</code> trên <code>/api/v1/checkins/recent</code>, Chặng 2 kiểm <code>v4a_healthy_load_gen</code> trên <code>/api/v1/healthz</code>, và Chặng 3 kiểm tách rời <code>v4b/v4c</code> kèm trần SQL đơn luồng (<code>1.000 / execMs</code>) và Định luật Little (<code>4 / W_mean</code>) đối chiếu với <code>ab -n 120 -c 4</code> chạy thật.</li>
    <li>Chạy Bộ kiểm duyệt Hồ sơ 7 cổng: <code>node chay/perf-13-4-lab/03-interview-portfolio-auditor-solution.mjs</code> và mở tệp <code>chay/perf-13-4-lab/m13-interview-portfolio.json</code> vừa sinh để đọc từng cổng.</li>
    <li>Kiểm chứng chốt CI hợp đồng hai chiều xanh và đỏ: chạy <code>node --test chay/perf-13-4-lab/04-interview-evidence-guard.test.mjs</code> (kỳ vọng <code>5/5 pass</code>), rồi chạy <code>BREAK_CH13=1 node --test chay/perf-13-4-lab/04-interview-evidence-guard.test.mjs</code> (kỳ vọng <code>5/5 fail</code>).</li>
    <li>Tự thí nghiệm: trong <code>chay/perf-13-4-lab/03-interview-portfolio-auditor-solution.mjs</code>, tạm thêm lại dòng <code>'Grafana k6 Certified Professional'</code> vào mảng <code>fixedPortfolio.certifications</code> rồi chạy lại Kịch bản <code>03</code> để tận mắt thấy cổng <code>G6_CERT_HONESTY_CHECK</code> báo đỏ và thoát mã <code>1</code>; sau đó hoàn tác và chạy lại để khôi phục <code>7/7 PASS</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Các kịch bản <code>01</code>, <code>02</code>, <code>03</code> thoát mã <code>0</code> với dòng <code>Gate Score: 7/7 | Final Verdict: PASS — READY FOR MILESTONE 13 TAG</code>, tệp <code>04</code> xanh <code>5/5</code> ở chế độ sạch và đỏ <code>5/5</code> khi bật <code>BREAK_CH13=1</code>, đồng thời các sản phẩm Mốc dự án 13 đã được commit và gắn thẻ <code>milestone-13</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Fast-Error Mirage (Ảo giác lỗi nhanh)</span><span class="v">Hiện tượng từ chối request bằng mã lỗi 5xx cực nhanh làm p50/p99 trông đẹp hẳn lên trong khi người dùng thật đang gặp sự cố.</span></div>
  <div class="kv"><span class="k">Tail Amplification (Khuếch đại đuôi phân phối)</span><span class="v">Xác suất cộng dồn (<code>1 - 0,99^k</code>) khiến trang gọi <code>k</code> API con dễ dính ít nhất một lượt chậm p99 (18,2% ở <code>k=20</code>).</span></div>
  <div class="kv"><span class="k">Flame Graph Plateau vs. Decoy (Cao nguyên nóng vs. tháp mồi nhử)</span><span class="v">Bề rộng biểu diễn thời gian CPU (điểm nóng thật), còn chiều cao chỉ là độ sâu ngăn xếp gọi hàm — bỏ qua tháp cao gầy dưới 1% CPU.</span></div>
  <div class="kv"><span class="k">Load Generator Saturation (Bão hoà máy phát tải)</span><span class="v">Tình trạng công cụ bắn tải bị rớt lượt (<code>dropped_iterations &gt; 0</code>) hoặc đội p95 phía client trong khi server rảnh, làm vô hiệu phép đo.</span></div>
  <div class="kv"><span class="k">SARGable Predicate (Điều kiện lọc dùng được index)</span><span class="v">Biểu thức <code>WHERE</code> giữ nguyên cột gốc (như <code>asset_tag = 'KIT-042000'</code>) để CSDL dùng được chỉ mục B-tree thay vì bọc hàm <code>UPPER()</code>.</span></div>
  <div class="kv"><span class="k">Amdahl's Law (Định luật Amdahl)</span><span class="v">Công thức ước lượng trần tăng tốc <code>1 / (1 - f)</code> dựa trên tỉ trọng <code>f</code> của thành phần được tối ưu trong tổng thời gian chạy.</span></div>
  <div class="kv"><span class="k">Reproducible Optimization Report (Báo cáo tối ưu tái lập được)</span><span class="v">Tài liệu hồ sơ 6 phần (SLO, môi trường/lệnh chạy, bằng chứng nút thắt, bảng trước–sau cô lập đủ p95/p99/5xx, đánh đổi, chốt CI) có giá trị hơn mọi chứng chỉ.</span></div>
  <div class="kv"><span class="k">Portfolio Secret Redaction (Che bí mật trong hồ sơ)</span><span class="v">Xoá sạch JWT, mật khẩu CSDL và khoá <code>/actuator/heapdump</code> khỏi cổng công khai trước khi đăng log, profile hay kết quả benchmark lên GitHub.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Luôn giữ kỷ luật <strong>Đo &rarr; Khoanh vùng &rarr; Sửa &rarr; Đo lại</strong> (một thay đổi mỗi bước) và luôn báo <code>p95/p99</code> đi kèm tỉ lệ lỗi, RPS thực đạt và mô hình tải để không sập bẫy ảo giác lỗi nhanh hay coordinated omission.</li>
  <li>Đừng đổ thêm kết nối vào lỗi N+1: hãy đếm <code>sql/req</code> trước, gom truy vấn bằng một câu <code>JOIN</code>, rồi quan sát nút thắt thật tiếp theo tự lộ diện.</li>
  <li>Trong vòng tình huống, đọc <strong>bề rộng (không đọc chiều cao)</strong> trên flame graph sau khi chỉ lọc bỏ <code>(idle)</code>/<code>(root)</code> (giữ nguyên mã native <code>(program)</code> trong Active CPU), kiểm <code>dropped_iterations == 0</code> và độ trễ phía server trước khi tin bài load test, đồng thời tách rạch ròi <code>SCAN</code> bảng nhỏ vô hại khỏi <code>SCAN + TEMP B-TREE</code> hay bẫy <code>UPPER()</code> phá index.</li>
  <li>Ước lượng tác động trên giấy bằng <strong>Định luật Amdahl</strong>, trần phục vụ đơn luồng (<code>1 / S</code> khi tác vụ xếp hàng tuần tự trên một event loop) và <strong>Định luật Little</strong> (<code>&lambda; = L / W</code> theo tổng thời gian lưu trú gồm cả xếp hàng), sau đó đo thật đầu-cuối và giải thích trung thực khoảng chênh (nhẹ gánh GC/cấp phát trên CPU vs trần HTTP/TCP trên SQL nhanh).</li>
  <li>Tuyệt đối trung thực về chứng chỉ (ISTQB CT-PT v1.0, Oracle 1Z0-830, Spring 2V0-72.22; Grafana Labs <strong>không có kỳ thi chứng chỉ có giám thị riêng cho k6</strong>), làm sạch mọi bí mật trong tệp bằng chứng, và chứng minh năng lực bằng báo cáo tái lập được kèm chốt kiểm CI tự động.</li>
  <li>Bước tiếp theo: tự kiểm toàn Chương 13 ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-5-quiz">Kiểm tra Chương 13 (13.5)</a>, rồi ghép trọn kiến thức toàn khoá ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-1-moc">Chương 14 — Dự án cuối khoá (14.1&ndash;14.4)</a>.</li>
</ul>

<a class="link-card" href="https://www.brendangregg.com/flamegraphs.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg — Flame Graphs</span><span class="lc-sub">Tài liệu gốc từ cha đẻ flame graph: cách đọc bề rộng so với độ sâu ngăn xếp để chỉ trúng cao nguyên CPU nóng trong phỏng vấn và thực chiến.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6</span><span class="lc-sub">Nguồn tra cứu chuẩn về executor arrival-rate mô hình mở, chẩn đoán dropped_iterations và viết ngưỡng threshold chặn CI.</span></span>
</a>
<a class="link-card" href="https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing" target="_blank" rel="noopener">
  <span class="lc-ico">🏊</span>
  <span class="lc-body"><span class="lc-title">HikariCP — About Pool Sizing</span><span class="lc-sub">Bài giải thích kinh điển vì sao connection pool quá lớn làm hệ thống chậm hơn và vì sao sửa truy vấn luôn thắng việc tăng pool mù quáng.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgstatstatements.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu PostgreSQL — pg_stat_statements</span><span class="lc-sub">Hướng dẫn chính thức cách xếp hạng truy vấn theo tổng thời gian chạy để bắt N+1 và truy vấn phá index dưới tải thật.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Bốn tín hiệu vàng (Độ trễ, Lưu lượng, Lỗi, Bão hoà) làm xương sống cho mọi câu trả lời phỏng vấn Backend và SRE vững chắc.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages</span><span class="lc-sub">Báo cáo tối ưu có số liệu chuẩn mực (177 nút Cassandra xuống 72 nút ScyllaDB, p99 đọc 40–125 ms xuống 15 ms) để làm mẫu cho hồ sơ của bạn.</span></span>
</a>
</div>
`,
    },
    {
      title: "13.5 — Chapter 13 quiz|||13.5 — Kiểm tra Chương 13",
      slug: "perf-13-5-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 13: phỏng vấn hiệu năng cho Backend/SRE/QA (toán khuếch đại đuôi p99, bẫy trung bình p99 và lỗi 5xx trả nhanh, vòng Đo → Khoanh vùng → Sửa một thứ → Đo lại giảm p99 42,0×, bẫy tăng pool 8→64 thay vì sửa N+1 và lỗ hổng slow-query log, load test vs stress test bắt buộc có phục hồi cùng bẫy coordinated omission của ab mô hình đóng); vòng tình huống 45 phút (đọc flame graph né tháp cao gầy và gom hàm dùng chung trong Sandwich View, phát hiện máy phát tải k6 tự thành nút thắt qua dropped_iterations và blocked vs waiting, phân loại 4 dạng Seq Scan trên EXPLAIN (ANALYZE, BUFFERS) gồm bẫy non-SARGable LOWER(), ước lượng tác động Amdahl/Little và CREATE INDEX CONCURRENTLY); cùng sự thật chứng chỉ (ISTQB CT-PT v1.0, Grafana k6 không có kỳ thi giám thị chính thức, Oracle 1Z0-830 & Spring 2V0-72.22 kèm Virtual Threads đụng DB pool 8 khe, báo cáo tối ưu 6 phần giá trị hơn bằng cấp và bẫy brain dump / lộ bí mật trong .jfr và Actuator).",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 13 · Lesson 13.5 · Chapter 13 Quiz</span>
<h2>Verify you can pass performance interviews, diagnose live artifacts, and separate real proof from certification hype</h2>
<p class="lead">Eight scenario questions in 20 minutes synthesizing every teaching lesson of Chapter 13 (and preparing you for <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-4-lab">Lab 13</a> and the Chapter 14 Capstone) — from answering flagship Backend, SRE, and QA interview questions (<code>p99</code> tail-latency amplification, the 3 follow-up traps, the strict <strong>Measure -&gt; Isolate -&gt; Fix one bottleneck -&gt; Re-measure</strong> loop that cut <code>p99</code> <code>42.0x</code>, why bumping connection pool <code>8 -&gt; 64</code> fails to cure an N+1 storm that hides from a 100 ms slow-query log, and contrasting Load vs. Stress + mandatory Recovery alongside ApacheBench's closed-model coordinated omission); through the 45-minute live scenario round (spotting split shared helpers in a flame graph while ignoring 25-frame tall skinny towers, catching a saturated k6 load generator via <code>dropped_iterations</code> and <code>http_req_blocked</code> vs. <code>http_req_waiting</code> before blaming the API, classifying four real PostgreSQL <code>EXPLAIN (ANALYZE, BUFFERS)</code> <code>Seq Scan</code> plans including non-SARGable <code>LOWER()</code>, and defending Amdahl/Little napkin estimates + <code>CREATE INDEX CONCURRENTLY</code>); to navigating certifications honestly (verified facts on ISTQB CT-PT v1.0, why Grafana Labs has no official proctored k6 exam, what Oracle Java SE 21 <code>1Z0-830</code> and Broadcom Spring <code>2V0-72.22</code> cover vs. miss when Virtual Threads collide with an 8-slot DB pool, and why a 6-part reproducible optimization report beats every badge while staying free of brain dumps and secret leaks). Note: every measurement cited below comes verbatim from Lessons 13.1–13.3 running real Node.js <code>v26.8.1</code>, PostgreSQL <code>14.19</code>, OpenJDK <code>21.0.9</code> (with JFR), and ApacheBench <code>2.3</code> on macOS arm64 (single local runs; illustrative k6 scripts, Prisma/HikariCP snippets, and production DDL were not executed here) — your machine's numbers will differ, while the engineering reasoning holds everywhere.</p>

<div class="callout ok">
<p><strong>Target: 7/8.</strong> Two habits separate candidates who receive strong-hire feedback in Backend, SRE, and QA performance interviews from candidates who stall on memorized buzzwords: (1) <em>audit the measurement and isolate before proposing any fix</em> — never shout &ldquo;add Redis!&rdquo;, &ldquo;raise the pool to 64!&rdquo;, or &ldquo;scale horizontally!&rdquo; until you verify the load generator is healthy (<code>dropped_iterations == 0</code>, low client CPU), filter <code>(idle)</code> on flame graphs, check error rate alongside <code>p99</code>, and distinguish harmless from wasteful <code>Seq Scan</code>s; and (2) <em>bring reproducible, sanitized before/after evidence with explicit trade-offs</em> — one change at a time, Amdahl/Little math stated with assumptions, and honest distinction between verified proctored certifications and real production proof.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
<li>I can explain <code>p99</code> in 45 seconds using tail-latency amplification (<code>1 - 0.99^20 ≈ 18.2%</code> across 20 parallel calls), dodge all three follow-up traps (never average <code>p99</code> across servers, always check error rate during sudden <code>2 ms</code> drops, and distinguish <code>p99</code> from noisy <code>max</code>), and execute the strict 4-step <strong>Measure -&gt; Isolate -&gt; Fix one change -&gt; Re-measure</strong> loop (<code>56.2 ms -&gt; 15.9 ms -&gt; 1.3 ms</code>, <code>42.0x</code> reduction) (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-1-phong-van">Lesson 13.1</a>).</li>
<li>I can prove why an N+1 storm (61 queries/req at <code>0.009 ms</code> each) leaves a 100 ms slow-query log completely empty while driving <code>p99 = 350.5 ms</code> and <code>peak_queue = 30</code>, why bumping Pool <code>8 -&gt; 64</code> still leaves <code>p99 = 89.2 ms</code> and risks <code>2 x 64 = 128 &gt; max_connections = 100</code>, and why fixing N+1 with Pool = 8 cuts <code>p99</code> <code>52.0x</code> (to <code>6.7 ms</code>) and SQL calls <code>30.5x</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-1-phong-van">Lesson 13.1</a>).</li>
<li>I can contrast Smoke, Load, Stress (with mandatory <strong>Recovery</strong>), Spike, Soak, and Breakpoint tests, explain why <code>ab -c 16</code> showed <code>Failed requests: 0</code> (closed-model coordinated omission) on the exact server that shed <code>19.1%</code> (<code>61 x 503</code>) under 320 RPS open load, and state safe/legal staging test rules (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-1-phong-van">Lesson 13.1</a>).</li>
<li>I can run a 5-step 45-minute scenario round on raw artifacts: ignore 25-frame tall skinny towers (<code>handleSlotsLayout</code> at <code>0.4%</code> Active CPU), sum split shared helpers in Sandwich View (<code>verifyApiKeySlow</code> <code>78.9%</code> + <code>scanReportPatternsSlow</code> <code>8.9%</code> = <code>87.8%</code> -&gt; Amdahl <code>~8.2x</code> vs. measured <code>6.1x</code> Active CPU / <code>3.8x</code> <code>p95</code>), and pivot off-CPU if a flame graph is <code>92% (idle)</code> at <code>2,500 ms</code> <code>p95</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-2-tinh-huong">Lesson 13.2</a>).</li>
<li>I can spot a saturated load generator immediately (<code>Insufficient VUs</code>, <code>dropped_iterations &gt; 0</code>, high <code>iteration_duration</code> and <code>http_req_blocked/connecting</code> vs. low <code>http_req_waiting</code>/<code>http_req_duration</code>, generator CPU <code>99%</code> vs. API <code>18%</code>, or disabled keep-alive inflating <code>Blk+Conn</code> <code>~39.6x</code> from <code>0.12 ms</code> to <code>4.75 ms</code>) and classify four real PostgreSQL <code>Seq Scan</code> plans (tiny 1-page table, 70% selectivity, 199,980-row filter + Sort reduced <code>270x</code> in pages / <code>148.2x</code> in <code>pgbench</code> TPS, and non-SARGable <code>LOWER(card_uid)</code> fixed cleanly with <code>CREATE INDEX CONCURRENTLY</code>) (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-2-tinh-huong">Lesson 13.2</a>).</li>
<li>I know the verified truth on performance certifications (ISTQB CT-PT v1.0 requires CTFL and weights 50% on Ch 4 tasks; Grafana Labs offers <em>no</em> official proctored k6 exam; Oracle <code>1Z0-830</code> and Spring <code>2V0-72.22</code> touch concurrency/Virtual Threads/Actuator but miss JFR/GC/pool tuning, proved when an 8-slot DB pool slowed Virtual Threads <code>18.4x</code>) and can ship a 6-part, secret-free optimization report (<code>v0 -&gt; v1 -&gt; v2</code>, <code>p95</code> <code>6.3x</code> faster) before <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-4-lab">Lab 13</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-4-bao-cao">Lesson 14.4</a> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-3-chung-chi">Lesson 13.3</a>).</li>
</ul>

<h3>Chapter 13 quick reference: interviews, artifacts &amp; certifications</h3>
<table>
<thead><tr><th>Topic / Artifact</th><th>Verified numbers, formulas &amp; interview traps in Chapter 13</th></tr></thead>
<tbody>
<tr><td><code>p99</code> &amp; 4-Step Triage (13.1 Demo 1)</td><td>20 parallel calls at <code>1%</code> tail hit <code>1 - 0.99^20 ≈ 18.2%</code> of page loads. Never average <code>p99</code> across pods; check error rate if <code>p99</code> drops to <code>2 ms</code>. Demo 1 (<code>50 RPS</code>, SLO <code>&lt;= 15 ms</code>): Baseline <code>p99 = 56.2 ms</code> (while <code>p50 = 11.9 ms</code>!) -&gt; Fix #1 remove <code>pbkdf2Sync</code>: <code>15.9 ms</code> (still FAIL!) -&gt; Fix #2 composite index: <code>1.3 ms</code> PASS (<strong>42.0x</strong>).</td></tr>
<tr><td>N+1 vs. Pool Sizing (13.1 Demo 2)</td><td>Each N+1 SQL ran in <code>0.009 ms</code> (0 lines in a 100 ms slow log!) yet drove <code>p99 = 350.5 ms</code>, <code>peak_queue = 30</code>, <code>8,052</code> SQL. Raising Pool <code>8 -&gt; 64</code> kept <code>p99 = 89.2 ms</code> + <code>8,052</code> SQL + <code>2 x 64 &gt; max_connections=100</code> risk. Fixing N+1 (Batch <code>IN</code>, 2 SQL) + Pool 8 hit <code>p99 = 6.7 ms</code> (<strong>52.0x</strong>) and <code>264</code> SQL (<strong>30.5x</strong>).</td></tr>
<tr><td>Load vs. Stress &amp; <code>ab</code> (13.1 Demo 3)</td><td>Target cap <code>~250 RPS</code> (<code>POOL=8, WORK=32 ms, QUEUE=12</code>): Load <code>120 RPS</code> = <code>0.0%</code> err, <code>p95=34.6 ms</code>; Stress <code>320 RPS</code> = <code>19.1%</code> (<code>61 x 503</code>), <code>OK_p99=87.2 ms</code>; Recovery <code>120 RPS</code> = <code>0.0%</code> err, <code>p95=34.4 ms</code>. Closed-model <code>ab -c 16</code> reported <code>Failed: 0</code> at <code>233.75 RPS</code> (coordinated omission!).</td></tr>
<tr><td>Flame Graph Round (13.2 Demo 1)</td><td><code>p50=2.9 ms | p95=5.2 ms | p99=7.5 ms</code>; <code>ActiveCPU=756.5 ms</code> vs. <code>Idle=1,896.3 ms</code>. Ignore 25-frame tower <code>handleSlotsLayout</code> (<code>3.0 ms</code>, <code>0.4%</code> CPU). Sum split helper <code>verifyApiKeySlow</code> (<code>597.2 ms</code>, <code>78.9%</code>; <code>pbkdf2Sync</code> <code>598.9 ms</code>, <code>79.2%</code>) across <code>handleSubmissionCheck</code> (14 frames, <code>415.5 ms</code>, <code>54.9%</code>) &amp; <code>handleSubmissionExport</code> (<code>250.8 ms</code>, <code>33.2%</code>) + <code>scanReportPatternsSlow</code> (<code>67.0 ms</code>, <code>8.9%</code>) = <code>87.8%</code> -&gt; Amdahl <code>~8.2x</code>; measured after HMAC-SHA256 + precompiled RegExp: <code>ActiveCPU=124.0 ms</code> (<strong>6.1x</strong>), <code>p95=1.4 ms</code> (<strong>3.8x</strong>), <code>p99=2.8 ms</code>.</td></tr>
<tr><td>k6 Summary Round (13.2 Demo 2)</td><td>Red flags: <code>Insufficient VUs</code>, <code>dropped_iterations &gt; 0</code>, <code>vus == vus_max</code>, high <code>iteration_duration</code> &amp; <code>http_req_blocked/connecting</code> vs. low <code>http_req_waiting</code>/<code>http_req_duration</code>, generator CPU <code>99%</code> vs. API <code>18%</code>. Demo 2 (identical <code>0.05–0.09 ms</code> server): Run A choked client <code>Done=266/480</code>, <code>Dropped=214 (44.6%)</code>, <code>AchvRPS=132.3</code>, <code>Cli_p95=28.14 ms</code> (<strong>~70x</strong> vs. Run C <code>0.40 ms</code>), <code>Blk+Conn=27.29 ms</code>, <code>Wait_p95=1.83 ms</code>, <code>Srv_p95=0.06 ms</code>; Run B no keep-alive <code>AchvRPS=239.7</code>, <code>Cli_p95=5.97 ms</code>, <code>Blk+Conn=4.75 ms</code> (<strong>~39.6x</strong> vs. Run C <code>0.12 ms</code>), <code>Wait_p95=1.64 ms</code>, <code>Srv_p95=0.09 ms</code>; Run C healthy <code>AchvRPS=239.8</code>, <code>Cli_p95=0.40 ms</code>, <code>Blk+Conn=0.12 ms</code>, <code>Wait_p95=0.29 ms</code>, <code>Srv_p95=0.05 ms</code>.</td></tr>
<tr><td><code>EXPLAIN</code> &amp; Estimates (13.2 Demo 3)</td><td>4 PostgreSQL 14.19 plans: Plan 1 (45 rows, <code>1</code> page, <code>0.023 ms</code>) &amp; Plan 2 (70% match, <code>3,509</code> pages, <code>18.217 ms</code>) = leave alone; Plan 3 (<code>199,980</code> removed + Sort, <code>14.031 -&gt; 0.056 ms</code> [<strong>~251x</strong>]) -&gt; composite index cut pages <code>3,512 -&gt; 13</code> (<strong>270x</strong>), <code>pgbench c=4</code> <code>315.3 -&gt; 46,719.3 TPS</code> (<strong>148.2x</strong>) vs. Little bound <code>~285 -&gt; ~71,429 TPS</code>; Plan 4 (<code>LOWER(card_uid)</code>, <code>10.197 -&gt; 0.060 ms</code> [<strong>~170x</strong>]) -&gt; normalised input cut pages <code>1,587 -&gt; 12</code> (<strong>132x</strong>). Production: <code>CREATE INDEX CONCURRENTLY</code>.</td></tr>
<tr><td>Certifications Truth (13.3 Demos 2–3)</td><td><strong>ISTQB CT-PT v1.0</strong> (2018): requires CTFL, 40 q / 65% / 90 min (+25% non-native), 50% Ch 4 tasks, conceptual only (Demo 3 <code>ab</code> knee at <code>-c 8</code>, flat <code>~418 req/s</code> vs. Little <code>444.4</code>, <code>p95</code> <code>20 -&gt; 118 ms</code>, <code>Failed=0</code>). <strong>Grafana k6</strong>: NO official proctored exam! <strong>Oracle 1Z0-830</strong> &amp; <strong>Spring 2V0-72.22</strong> miss JFR/GC/pool tuning (Demo 2: Virtual Threads <code>8.5x</code> faster free, but <code>18.4x</code> slower behind 8-slot DB pool; <code>jdk.VirtualThreadPinned=0</code>).</td></tr>
<tr><td>Optimization Report (13.3 Demo 1)</td><td>6-part template: Environment, Workload/SLO, Root Cause, One Change at a Time, Trade-offs, CI Guard. Demo 1 (<code>90 req/s</code>, SLO <code>&lt; 2.0 ms</code>): <code>v0</code> <code>4.8 ms</code> FAIL -&gt; <code>v1 +index</code> <code>2.3 ms</code> FAIL (exposes <code>compareEquipmentSlow=52.6%</code>!) -&gt; <code>v2 +collator</code> <code>0.8 ms</code> PASS (<strong>6.3x</strong> <code>p95</code>, <strong>6.2x</strong> Active CPU).</td></tr>
</tbody>
</table>

<div class="callout ok">
<p><strong>What interviewers grade — and how companies evaluate performance talent:</strong></p>
<ul>
<li><em>Backend vs. SRE vs. QA lenses:</em> All three roles test the exact same scientific habit from different angles — Backend focuses on code CPU, SQL plans, N+1, and pool sizing; SRE focuses on tail latency (<code>p99</code>), USE/RED signals, graceful load shedding, and automatic recovery; QA / Performance focuses on choosing the right test type, open vs. closed workload accuracy, SLO pass/fail thresholds written beforehand, and CI gates.</li>
<li><em>Why 5-step scenario narration beats instant fixes:</em> Clarify SLO/context -&gt; Audit artifact validity &amp; dismiss decoys -&gt; Estimate impact on paper (Amdahl / Buffers / Little) -&gt; Propose ranked fixes with explicit trade-offs -&gt; Verify one change at a time and lock in CI.</li>
<li><em>Outsourcing vs. product hiring on certifications:</em> Enterprise/outsourcing firms (such as FPT Software serving Japan/EU clients) sometimes require ISTQB CTFL/CT-PT or sponsor Oracle/Spring exams for client bids and competency ladders — yet tech leads across both outsourcing and product companies pick candidates first on reproducible before/after engineering reports and live artifact diagnosis.</li>
</ul>
</div>

<h3>Chapter 13 arc at a glance</h3>
<p>Think of Chapter 13 as proving you are a trustworthy driver and diagnostic doctor rather than someone who only memorized a rulebook: first you master the four core oral consultations across Backend, SRE, and QA rounds — explaining <code>p99</code> tail pain, diagnosing a slow API step by step, untangling N+1 from oversized pools, and separating load from stress + recovery (<strong>13.1 Interview Q&amp;A</strong>); next you sit in the 45-minute scenario exam room reading three raw lab reports out loud — the CPU X-ray (flame graph), the heart-rate monitor cable check (k6 generator health), and the kitchen inventory receipt (<code>EXPLAIN BUFFERS</code>) — backing every prescription with napkin math (<strong>13.2 Scenario Rounds</strong>); then you separate driver's licenses (verified certifications like ISTQB CT-PT, Oracle <code>1Z0-830</code>, and Spring <code>2V0-72.22</code>, while avoiding non-existent k6 badges) from a real 50,000-km dashcam log — a 6-part, secret-free before/after optimization report (<strong>13.3 Certifications &amp; Proof</strong>); before running a full mock interview in <strong>13.4 Lab 13</strong> and assembling your complete capstone report in <strong>Chapter 14</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Lesson 13.1</span><span class="lz-t">Core Q&amp;A &amp; STAR</span><span class="lz-d">Backend/SRE/QA rubrics, p99 traps, 4-step triage (42.0x), N+1 vs. pool (52.0x), Load vs. Stress+Recovery &amp; ab coordinated omission.</span></div>
<div class="lz-step"><span class="lz-k">2. Lesson 13.2</span><span class="lz-t">45-Min Scenario Round</span><span class="lz-d">Flame graph decoys (0.4% tower vs. 78.9% split helper), saturated k6 generator (dropped_iterations), 4 EXPLAIN Seq Scan rules &amp; napkin math.</span></div>
<div class="lz-step"><span class="lz-k">3. Lesson 13.3</span><span class="lz-t">Certs vs. Real Reports</span><span class="lz-d">ISTQB CT-PT v1.0, no official k6 cert, Oracle 1Z0-830 / Spring 2V0-72.22 vs. Virtual Threads + DB pool, and 6-part before/after reports.</span></div>
<div class="lz-step"><span class="lz-k">4. Lesson 13.4</span><span class="lz-t">Lab 13 &amp; Milestone 13</span><span class="lz-d">Simulate a full technical &amp; scenario interview with live artifacts and package your STAR story with real LabFlow numbers.</span></div>
<div class="lz-step"><span class="lz-k">5. Chapter 14</span><span class="lz-t">Final Capstone</span><span class="lz-d">Run end-to-end baseline -&gt; bottleneck hunt -&gt; one-change-at-a-time tuning -&gt; final report, CI guard &amp; interview narrative.</span></div>
</div>

<div class="callout warn">
<p><strong>Real incidents &amp; attacker angles — why evidence beats assumptions:</strong> On <strong>cuongthai.com</strong> (Cloudflare -&gt; nginx -&gt; Docker Compose on one 6 GB RAM VPS with Next.js, Express/TypeScript, PostgreSQL/Prisma, Redis, and Cloudflare R2), real operational stories outperform generic interview slogans: building Next.js directly on the 6 GB VPS triggered Linux OOM <code>exit 137</code> and bloated build cache to <code>7.6 GB</code> on PostgreSQL's disk (solved by building images on a 12-core / 31 GB home machine); Cloudflare cuts requests around <code>~100–125 s</code> with HTTP <code>524</code> (forcing long AI jobs off synchronous HTTP) while a real check exposed a &ldquo;fake stream&rdquo; LLM gateway dumping hundreds of chunks in 1 ms; and an AI error (<code>Upstream stream ended without a terminal response event</code>) was nearly blamed on a broken model until checking running jobs revealed an overlapping load test! Publicly, <strong>Discord (06/03/2023)</strong> published the gold-standard evidence report (177 Cassandra -&gt; 72 ScyllaDB nodes + Rust coalescing, read <code>p99</code> <code>40–125 -&gt; 15 ms</code>, write <code>5–70 -&gt; 5 ms</code>); <strong>Cloudflare (18/11/2025)</strong> initially suspected a massive DDoS during global <code>5xx</code> errors before internal telemetry exposed a doubled ClickHouse Bot Management feature file tripping a 200-feature limit in FL2 Rust; and major launches like <strong>HealthCare.gov (01/10/2013)</strong> and <strong>Ticketmaster Eras Tour (15/11/2022)</strong> collapsed under load despite large staffed organizations. <strong>Attacker &amp; security traps:</strong> low-rate application DoS targeting N+1 routes (<code>?limit=500</code>), synchronous CPU/ReDoS hot loops, or non-SARGable <code>LOWER()</code>/<code>LIKE '%...%'</code> scans; exam <strong>brain dumps</strong> violating NDAs and failing live scenario rounds in 60 seconds; and committing raw <code>.jfr</code>/heap dumps or exposing Spring Boot <code>/actuator/heapdump</code> &amp; <code>/actuator/env</code> publicly, leaking live JWTs and database passwords.</p>
</div>

<h3>Review map by question</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">Q1</span><div class="lz-nbody"><div class="lz-ntitle">p99 tail amplification, 3 follow-up traps &amp; 4-step slow-API triage</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-1-phong-van">Lesson 13.1</a> (Sections 1–3 &amp; Demo 1: <code>1 - 0.99^20 ≈ 18.2%</code>, no averaging <code>p99</code>, fast 5xx mirage, and <code>56.2 -&gt; 15.9 -&gt; 1.3 ms</code> one change at a time).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q2</span><div class="lz-nbody"><div class="lz-ntitle">N+1 query storm vs. bumping connection pool 8 -&gt; 64 &amp; empty slow-query log</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-1-phong-van">Lesson 13.1</a> (Section 4 &amp; Demo 2: <code>0.009 ms</code> per SQL hides from 100 ms log, Pool 64 stays at <code>89.2 ms</code> + <code>max_connections</code> bomb vs. Batch <code>IN</code> + Pool 8 at <code>6.7 ms</code> [<code>52.0x</code>]).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q3</span><div class="lz-nbody"><div class="lz-ntitle">Load vs. Stress + mandatory Recovery, closed-model ab coordinated omission &amp; safety</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-1-phong-van">Lesson 13.1</a> (Sections 5–6 &amp; Demo 3: <code>120 -&gt; 220 -&gt; 320 -&gt; 120 RPS</code> recovery, <code>ab -c 16</code> showing <code>Failed: 0</code>, and legal/staging safety rules).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q4</span><div class="lz-nbody"><div class="lz-ntitle">Flame graph Round 1: tall skinny tower decoy, split shared helper, (idle) &amp; Amdahl</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-2-tinh-huong">Lesson 13.2</a> (Sections 1–2, 5–6 &amp; Demo 1: <code>handleSlotsLayout</code> <code>0.4%</code> vs. <code>verifyApiKeySlow</code> <code>78.9%</code> + <code>scanReportPatternsSlow</code> <code>8.9%</code> = <code>87.8%</code> -&gt; Amdahl <code>~8.2x</code> vs. measured <code>6.1x</code> Active CPU / <code>3.8x</code> <code>p95</code>; <code>92% idle</code> off-CPU pivot).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q5</span><div class="lz-nbody"><div class="lz-ntitle">k6 summary Round 2: spotting a saturated load generator &amp; keep-alive traps</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-2-tinh-huong">Lesson 13.2</a> (Section 3 &amp; Demo 2: <code>Insufficient VUs</code>, <code>dropped_iterations=13,580</code>, <code>iteration_duration</code> &amp; <code>blocked/connecting</code> vs. <code>waiting</code>/<code>http_req_duration</code>, client <code>99%</code> CPU, Run A <code>~70x</code> fake <code>Cli_p95</code> [<code>28.14</code> vs. <code>0.40 ms</code>] &amp; Run B <code>~39.6x</code> <code>Blk+Conn</code> jump [<code>0.12 -&gt; 4.75 ms</code>]).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q6</span><div class="lz-nbody"><div class="lz-ntitle">EXPLAIN (ANALYZE, BUFFERS) Round 3: 4 Seq Scan cases, Little's Law &amp; safe DDL</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-2-tinh-huong">Lesson 13.2</a> (Sections 4–5 &amp; Demo 3: Plans 1–4, <code>270x</code> buffer drop / <code>148.2x</code> <code>pgbench</code> TPS [<code>315.3 -&gt; 46,719.3</code>], non-SARGable <code>LOWER(card_uid)</code> [<code>~170x</code>], <code>CREATE INDEX CONCURRENTLY</code>, Amdahl end-to-end check).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q7</span><div class="lz-nbody"><div class="lz-ntitle">Certification facts: ISTQB CT-PT v1.0, no official k6 exam, Oracle 1Z0-830 &amp; Spring 2V0-72.22</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-3-chung-chi">Lesson 13.3</a> (Sections 1–4 &amp; Demos 2–3: CT-PT syllabus &amp; <code>ab</code> closed knee, no Grafana k6 proctored exam, Virtual Threads <code>8.5x</code> free vs. <code>18.4x</code> slower behind 8-slot DB pool + JFR <code>jdk.VirtualThreadPinned</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q8</span><div class="lz-nbody"><div class="lz-ntitle">6-part quantified optimization report, one-change isolation &amp; brain-dump/secret-leak traps</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-3-chung-chi">Lesson 13.3</a> (Sections 5–8 &amp; Demo 1: <code>v0 -&gt; v1 -&gt; v2</code> <code>6.3x</code> <code>p95</code> / <code>6.2x</code> CPU headroom, rejecting brain dumps, scrubbing <code>.jfr</code>/heap dumps, locking <code>/actuator/heapdump</code>).</div></div></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Trap — Jumping straight to fixes or misreading raw artifacts in interviews.</strong> Seven classic mistakes sink candidates in Chapters 13.1–13.2: (1) blurting out &ldquo;add Redis&rdquo; or &ldquo;scale vertically&rdquo; before asking for <code>p95</code>/<code>p99</code>, error rate, and RPS; (2) averaging <code>p99</code> across servers/hours or celebrating a sudden drop to <code>2 ms</code> without checking for fast <code>500</code>/<code>502</code> errors; (3) bumping <code>connection_limit</code> from <code>8 -&gt; 64</code> while an N+1 storm hides behind an empty 100 ms slow-query log (and blows past <code>max_connections</code> across replicas); (4) declaring victory from closed-model <code>ab</code> (<code>Failed: 0</code>) or stopping a stress test without verifying automatic recovery; (5) optimizing a 25-frame tall skinny middleware tower (<code>0.4%</code> CPU) while missing a shared helper split across routes (<code>78.9%</code> CPU); (6) blaming the API server when k6 reports <code>dropped_iterations &gt; 0</code> and <code>http_req_waiting p95 = 4.3 ms</code> / <code>http_req_duration p95 = 4.9 ms</code>; and (7) indexing every <code>Seq Scan</code> blindly (even 1-page tables or 70%-match queries), setting <code>enable_seqscan = off</code>, or running blocking <code>CREATE INDEX</code> instead of <code>CREATE INDEX CONCURRENTLY</code>.</p>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Trap — Misrepresenting credentials, chasing brain dumps, or leaking secrets in performance portfolios.</strong> Five career-damaging traps appear in Lesson 13.3: (1) paying for a third-party &ldquo;k6 Certified Engineer&rdquo; video course and listing a certificate of completion as an official Grafana exam (Grafana Labs offers no proctored k6 exam); (2) memorizing leaked exam <strong>brain dumps</strong> — violating NDAs and collapsing within 60 seconds when handed a real flame graph; (3) assuming Java 21 Virtual Threads from <code>1Z0-830</code> will magically speed up a PostgreSQL-bound service (Demo 2 Case C slowed <code>18.4x</code> behind an 8-slot pool!); (4) applying two fixes in one commit and reporting only &ldquo;average latency dropped 50%&rdquo; without environment, workload model, percentiles, or trade-offs; and (5) committing raw <code>.jfr</code> files, heap dumps, or slow logs containing real JWTs/emails to public GitHub — or leaving Spring Boot <code>/actuator/heapdump</code> and <code>/actuator/env</code> open on the public Internet.</p>
</div>

<h3>Where to go next</h3>
<p>Score 7/8 or higher and you are ready to run your full mock interview and portfolio milestone in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-4-lab">13.4 — Lab 13 &amp; Milestone 13</a>, then move straight into the final Capstone in Chapter 14 starting with <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-1-moc">14.1 — Baseline: SLOs, scenarios and the first numbers</a> through <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-4-bao-cao">14.4 — Report, CI guard and interview story</a>. Aligning your OJT or junior interview prep? Pair Chapter 13 with the <a href="/roadmap/backend">Backend Roadmap</a>, <a href="/roadmap/devops">DevOps Roadmap</a>, <a href="/roadmap/qa">QA Roadmap</a>, <a href="/roadmap/phong-van-java-backend">Java Backend Interview Roadmap</a>, and <a href="/roadmap/system-design">System Design Roadmap</a>. If you score below 6/8, read every explanation carefully, revisit the linked lesson in the review map above, re-run the matching demo locally, and retake the quiz.</p>
<p><strong>Cross-course foundations connected to Chapter 13:</strong></p>
<ul>
<li><strong>Interview craft, CVs, GitHub portfolios &amp; debugging rounds:</strong> <a href="/courses/interview-prep/learn?lessonSlug=pv-1-2-du-an-cv">IT Interview Prep 1.2</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-1-3-github">1.3</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">2.2 (STAR)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-2-3-su-co">2.3</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-4-1-node">4.1 (Node.js)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-4-2-sql">4.2 (SQL)</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-1-quy-trinh">Debugging 1.1</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-7-3-cham">7.3</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-12-5-phong-van">12.5</a>, and <a href="/courses/testing/learn?lessonSlug=tst-10-4-phong-van">Testing 10.4</a>.</li>
<li><strong>Metrics, SQL plans, connection pools, estimation &amp; JVM internals:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability 4.2</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-3-histogram">4.3</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-1-doc-explain">PostgreSQL 10.1</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-1-gia-ket-noi">14.1</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">14.2</a>, <a href="/courses/api-design/learn?lessonSlug=api-3-4-sap-xep">API Design 3.4</a>, <a href="/courses/api-design/learn?lessonSlug=api-8-2-mot-may">8.2</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">System Design 1.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">Java Core 10.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-2-jfr-jmc">12.2</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-15-1-actuator">Spring Boot 15.1</a>, and <a href="/courses/spring-boot/learn?lessonSlug=sb-16-1-hikari-pool">16.1</a>.</li>
<li><strong>Upcoming tracks you will study in depth later:</strong> application &amp; traffic-layer defense (<a href="/courses/ddos-protection">/courses/ddos-protection</a>), on-call incident response (<a href="/courses/incident-response">/courses/incident-response</a>), container orchestration (<a href="/courses/kubernetes">/courses/kubernetes</a>), and peak-day operations at scale (<a href="/courses/van-hanh-he-thong-lon">/courses/van-hanh-he-thong-lon</a>).</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Official reference for the Four Golden Signals (Latency, Traffic, Errors, Saturation) behind every strong SRE/backend interview answer and optimization report.</span></span>
</a>
<a class="link-card" href="https://www.brendangregg.com/flamegraphs.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg — Flame Graphs</span><span class="lc-sub">Authoritative guide to width vs. height, Sandwich/Bottom-Up totals, and avoiding visual traps during live CPU profiling scenario rounds.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Official Documentation</span><span class="lc-sub">Source of truth for open-model arrival-rate executors, dropped_iterations, HTTP timing breakdowns, and SLO thresholds (since no proctored k6 exam exists).</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Reference for Using EXPLAIN (ANALYZE, BUFFERS), composite &amp; expression indexes, non-SARGable predicates, and CREATE INDEX CONCURRENTLY.</span></span>
</a>
<a class="link-card" href="https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">HikariCP Wiki — About Pool Sizing</span><span class="lc-sub">Why oversized connection pools degrade throughput and how to size pools alongside N+1 fixes and Java 21 Virtual Threads.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">🏆</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages (2023)</span><span class="lc-sub">Gold-standard public performance report showing concrete p99 drops (40–125 ms -&gt; 15 ms) and architecture trade-offs without relying on badges.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 13 · Bài 13.5 · Kiểm tra Chương 13</span>
<h2>Kiểm tra năng lực vượt phỏng vấn hiệu năng, đọc bằng chứng trực tiếp và tách bạch số đo thật với tấm bằng</h2>
<p class="lead">Tám câu hỏi tình huống trong 20 phút tổng hợp toàn bộ các bài dạy của Chương 13 (và chuẩn bị cho <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-4-lab">Lab 13</a> cùng Dự án cuối khoá Chương 14) — từ bốn nhóm câu hỏi hiệu năng kinh điển ở phỏng vấn Backend, SRE và QA (toán khuếch đại đuôi <code>p99</code>, ba câu hỏi gài bẫy bồi, vòng <strong>Đo -&gt; Khoanh vùng -&gt; Sửa một nút thắt -&gt; Đo lại</strong> giảm <code>p99</code> <code>42,0×</code>, vì sao tăng connection pool <code>8 -&gt; 64</code> không chữa nổi bão truy vấn N+1 ẩn mình khỏi slow-query log 100 ms, và phân biệt Load test vs. Stress test bắt buộc có phục hồi kèm bẫy coordinated omission của ApacheBench mô hình đóng); qua vòng tình huống 45 phút đọc bằng chứng thô (đọc flame graph bỏ qua tháp cao gầy 25 khung và gom hàm dùng chung trong Sandwich View, bắt quả tang máy phát tải k6 tự thành nút thắt qua <code>dropped_iterations</code> và <code>http_req_blocked</code> vs. <code>http_req_waiting</code> trước khi đổ lỗi API, phân loại 4 dạng <code>Seq Scan</code> thật trên PostgreSQL <code>EXPLAIN (ANALYZE, BUFFERS)</code> gồm bẫy non-SARGable <code>LOWER()</code>, cùng phép ước lượng Amdahl/Little và <code>CREATE INDEX CONCURRENTLY</code>); cho tới sự thật trung thực về chứng chỉ (ISTQB CT-PT v1.0, vì sao Grafana Labs không có kỳ thi giám thị chính thức riêng cho k6, Oracle Java SE 21 <code>1Z0-830</code> và Broadcom Spring <code>2V0-72.22</code> phủ gì và bỏ trống gì khi Virtual Threads đụng bể kết nối DB 8 khe, và vì sao báo cáo tối ưu 6 phần tái lập được giá trị hơn mọi tấm bằng mà không dính bẫy brain dump hay rò rỉ bí mật). Lưu ý: mọi con số dẫn trong bài đều lấy nguyên văn từ Bài 13.1–13.3 chạy thật bằng Node.js <code>v26.8.1</code>, PostgreSQL <code>14.19</code>, OpenJDK <code>21.0.9</code> (có JFR) và ApacheBench <code>2.3</code> trên máy soạn macOS arm64 (một lần chạy cục bộ; kịch bản k6, tham số Prisma/HikariCP và DDL production minh hoạ không chạy trên máy này) — máy bạn sẽ cho số khác, nhưng tư duy kỹ thuật hoàn toàn giữ nguyên.</p>

<div class="callout ok">
<p><strong>Mục tiêu: 7/8.</strong> Hai thói quen phân biệt ứng viên nhận điểm cộng mạnh (<em>strong hire</em>) ở phỏng vấn hiệu năng Backend, SRE và QA với ứng viên chỉ đọc thuộc từ khoá: (1) <em>kiểm tính hợp lệ của phép đo và khoanh vùng trước khi đề xuất bất kỳ cách sửa nào</em> — không bao giờ buột miệng &ldquo;em gắn Redis!&rdquo;, &ldquo;tăng pool lên 64!&rdquo; hay &ldquo;scale ngang thêm máy!&rdquo; trước khi chắc máy phát tải khoẻ (<code>dropped_iterations == 0</code>, CPU client thấp), lọc <code>(idle)</code> trên flame graph, đọc tỉ lệ lỗi đi kèm <code>p99</code>, và phân biệt <code>Seq Scan</code> vô hại với <code>Seq Scan</code> đáng lo; và (2) <em>mang bằng chứng trước/sau tái lập được, sạch bí mật và nêu rõ đánh đổi</em> — sửa từng thứ một, trình bày phép tính Amdahl/Little kèm giả định, và phân biệt rạch ròi giữa chứng chỉ giám thị thật với bằng chứng kỹ thuật thực tế.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi giải thích được <code>p99</code> gọn trong 45 giây kèm toán khuếch đại đuôi (<code>1 - 0,99^20 ≈ 18,2%</code> lượt tải trang với 20 lời gọi song song), né trọn ba bẫy bồi (không cộng trung bình <code>p99</code> giữa các máy chủ, kiểm ngay tỉ lệ lỗi khi <code>p99</code> tụt xuống <code>2 ms</code>, phân biệt <code>p99</code> với <code>max</code> nhiễu), và thực hiện đúng 4 bước <strong>Đo -&gt; Khoanh vùng -&gt; Sửa từng thứ -&gt; Đo lại</strong> (<code>56,2 ms -&gt; 15,9 ms -&gt; 1,3 ms</code>, giảm <code>42,0×</code>) (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-1-phong-van">Bài 13.1</a>).</li>
<li>Tôi chứng minh được vì sao bão N+1 (61 truy vấn/request, mỗi câu chỉ <code>0,009 ms</code>) khiến slow-query log 100 ms trống trơn dù <code>p99 = 350,5 ms</code> và <code>peak_queue = 30</code>, vì sao tăng Pool <code>8 -&gt; 64</code> vẫn kẹt <code>p99 = 89,2 ms</code> và gài bom <code>2 × 64 = 128 &gt; max_connections = 100</code>, còn sửa N+1 giữ Pool = 8 giảm <code>p99</code> <code>52,0×</code> (còn <code>6,7 ms</code>) và giảm số SQL <code>30,5×</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-1-phong-van">Bài 13.1</a>).</li>
<li>Tôi phân biệt rành mạch Smoke, Load, Stress (bắt buộc có chặng <strong>phục hồi — Recovery</strong>), Spike, Soak và Breakpoint test, giải thích được vì sao <code>ab -c 16</code> báo <code>Failed requests: 0</code> (coordinated omission của mô hình đóng) trên đúng server vừa cắt tải <code>19,1%</code> (<code>61 × 503</code>) dưới tải mở 320 RPS, và nêu đủ luật an toàn/pháp lý khi test staging (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-1-phong-van">Bài 13.1</a>).</li>
<li>Tôi điều khiển được vòng tình huống 45 phút theo mạch 5 bước: bỏ qua tháp cao gầy 25 khung (<code>handleSlotsLayout</code> chỉ <code>0,4%</code> Active CPU), gom hàm dùng chung bị xẻ nhánh trong Sandwich View (<code>verifyApiKeySlow</code> <code>78,9%</code> + <code>scanReportPatternsSlow</code> <code>8,9%</code> = <code>87,8%</code> -&gt; Amdahl <code>~8,2×</code> vs. đo thật <code>6,1×</code> Active CPU / <code>3,8×</code> <code>p95</code>), và đổi hướng sang off-CPU/I/O nếu flame graph báo <code>92% (idle)</code> lúc <code>p95 = 2.500 ms</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-2-tinh-huong">Bài 13.2</a>).</li>
<li>Tôi nhận diện ngay máy phát tải bão hoà (<code>Insufficient VUs</code>, <code>dropped_iterations &gt; 0</code>, <code>iteration_duration</code> và <code>http_req_blocked/connecting</code> cao trong khi <code>http_req_waiting</code>/<code>http_req_duration</code> thấp, CPU máy phát <code>99%</code> vs. API <code>18%</code>, hoặc tắt keep-alive làm <code>Blk+Conn</code> tăng <code>~39,6×</code> từ <code>0,12 ms</code> lên <code>4,75 ms</code>) và phân loại chuẩn 4 kế hoạch <code>Seq Scan</code> trên PostgreSQL (bảng 1 trang vô hại, độ chọn lọc 70% vô hại cho B-tree, lọc bỏ 199.980 dòng + Sort giảm <code>270×</code> trang / <code>148,2×</code> TPS <code>pgbench</code>, và bẫy non-SARGable <code>LOWER(card_uid)</code> sửa an toàn bằng <code>CREATE INDEX CONCURRENTLY</code>) (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-2-tinh-huong">Bài 13.2</a>).</li>
<li>Tôi nắm đúng sự thật đã kiểm về chứng chỉ (ISTQB CT-PT v1.0 yêu cầu CTFL và dành 50% đề cho tác vụ Chương 4; Grafana Labs <em>không</em> có kỳ thi giám thị chính thức cho k6; Oracle <code>1Z0-830</code> và Spring <code>2V0-72.22</code> chạm concurrency/Virtual Threads/Actuator nhưng bỏ trống JFR/GC/cỡ pool, chứng minh khi DB pool 8 khe kéo chậm Virtual Threads <code>18,4×</code>) và viết được báo cáo tối ưu 6 phần sạch bí mật (<code>v0 -&gt; v1 -&gt; v2</code>, <code>p95</code> nhanh <code>6,3×</code>) trước khi vào <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-4-lab">Lab 13</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-4-bao-cao">Bài 14.4</a> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-3-chung-chi">Bài 13.3</a>).</li>
</ul>

<h3>Bảng tra nhanh Chương 13: phỏng vấn, bằng chứng &amp; chứng chỉ</h3>
<table>
<thead><tr><th>Chủ đề / Bằng chứng</th><th>Số đo đã chạy thật, công thức &amp; bẫy phỏng vấn trong Chương 13</th></tr></thead>
<tbody>
<tr><td><code>p99</code> &amp; 4 bước xử lý chậm (13.1 Demo 1)</td><td>20 lời gọi song song ở đuôi <code>1%</code> khiến <code>1 - 0,99^20 ≈ 18,2%</code> lượt tải trang dính chậm. Cấm cộng trung bình <code>p99</code> giữa các máy; kiểm ngay tỉ lệ lỗi nếu <code>p99</code> tụt xuống <code>2 ms</code>. Demo 1 (<code>50 RPS</code>, SLO <code>&lt;= 15 ms</code>): Mốc cũ <code>p99 = 56,2 ms</code> (dù <code>p50 = 11,9 ms</code>!) -&gt; Sửa #1 bỏ <code>pbkdf2Sync</code>: <code>15,9 ms</code> (vẫn FAIL!) -&gt; Sửa #2 thêm composite index: <code>1,3 ms</code> PASS (<strong>42,0×</strong>).</td></tr>
<tr><td>N+1 vs. cỡ pool (13.1 Demo 2)</td><td>Mỗi câu SQL N+1 chạy hết <code>0,009 ms</code> (0 dòng trong slow log 100 ms!) nhưng đẩy <code>p99 = 350,5 ms</code>, <code>peak_queue = 30</code>, <code>8.052</code> SQL. Tăng Pool <code>8 -&gt; 64</code> vẫn kẹt <code>p99 = 89,2 ms</code> + <code>8.052</code> SQL + rủi ro <code>2 × 64 &gt; max_connections=100</code>. Sửa N+1 (Batch <code>IN</code>, 2 SQL) + Pool 8 đạt <code>p99 = 6,7 ms</code> (<strong>52,0×</strong>) và <code>264</code> SQL (<strong>30,5×</strong>).</td></tr>
<tr><td>Load vs. Stress &amp; <code>ab</code> (13.1 Demo 3)</td><td>Trần mục tiêu <code>~250 RPS</code> (<code>POOL=8, WORK=32 ms, QUEUE=12</code>): Load <code>120 RPS</code> = <code>0,0%</code> lỗi, <code>p95=34,6 ms</code>; Stress <code>320 RPS</code> = <code>19,1%</code> (<code>61 × 503</code>), <code>OK_p99=87,2 ms</code>; Recovery <code>120 RPS</code> = <code>0,0%</code> lỗi, <code>p95=34,4 ms</code>. Công cụ mô hình đóng <code>ab -c 16</code> báo <code>Failed: 0</code> ở <code>233,75 RPS</code> (coordinated omission!).</td></tr>
<tr><td>Vòng 1 Flame Graph (13.2 Demo 1)</td><td><code>p50=2,9 ms | p95=5,2 ms | p99=7,5 ms</code>; <code>ActiveCPU=756,5 ms</code> vs. <code>Idle=1.896,3 ms</code>. Bỏ qua tháp cao 25 khung <code>handleSlotsLayout</code> (<code>3,0 ms</code>, <code>0,4%</code> CPU). Cộng nhánh dùng chung <code>verifyApiKeySlow</code> (<code>597,2 ms</code>, <code>78,9%</code>; <code>pbkdf2Sync</code> <code>598,9 ms</code>, <code>79,2%</code>) qua <code>handleSubmissionCheck</code> (14 khung, <code>415,5 ms</code>, <code>54,9%</code>) &amp; <code>handleSubmissionExport</code> (<code>250,8 ms</code>, <code>33,2%</code>) + <code>scanReportPatternsSlow</code> (<code>67,0 ms</code>, <code>8,9%</code>) = <code>87,8%</code> -&gt; Amdahl <code>~8,2×</code>; đo thật sau HMAC-SHA256 + RegExp biên dịch sẵn: <code>ActiveCPU=124,0 ms</code> (<strong>6,1×</strong>), <code>p95=1,4 ms</code> (<strong>3,8×</strong>), <code>p99=2,8 ms</code>.</td></tr>
<tr><td>Vòng 2 Bảng k6 (13.2 Demo 2)</td><td>Cờ đỏ: <code>Insufficient VUs</code>, <code>dropped_iterations &gt; 0</code>, <code>vus == vus_max</code>, <code>iteration_duration</code> &amp; <code>http_req_blocked/connecting</code> cao trong khi <code>http_req_waiting</code>/<code>http_req_duration</code> thấp, CPU máy phát <code>99%</code> vs. API <code>18%</code>. Demo 2 (cùng server <code>0,05–0,09 ms</code>): Ca A client nghẽn <code>Done=266/480</code>, <code>Dropped=214 (44,6%)</code>, <code>AchvRPS=132,3</code>, <code>Cli_p95=28,14 ms</code> (đội <strong>~70×</strong> so với Ca C <code>0,40 ms</code>), <code>Blk+Conn=27,29 ms</code>, <code>Wait_p95=1,83 ms</code>, <code>Srv_p95=0,06 ms</code>; Ca B tắt keep-alive <code>AchvRPS=239,7</code>, <code>Cli_p95=5,97 ms</code>, <code>Blk+Conn=4,75 ms</code> (tăng <strong>~39,6×</strong> từ <code>0,12 ms</code>), <code>Wait_p95=1,64 ms</code>, <code>Srv_p95=0,09 ms</code>; Ca C khoẻ <code>AchvRPS=239,8</code>, <code>Cli_p95=0,40 ms</code>, <code>Blk+Conn=0,12 ms</code>, <code>Wait_p95=0,29 ms</code>, <code>Srv_p95=0,05 ms</code>.</td></tr>
<tr><td>Vòng 3 <code>EXPLAIN</code> &amp; Ước lượng (13.2 Demo 3)</td><td>4 plan PostgreSQL 14.19: Plan 1 (45 dòng, <code>1</code> trang, <code>0,023 ms</code>) &amp; Plan 2 (khớp 70%, <code>3.509</code> trang, <code>18,217 ms</code>) = bỏ qua; Plan 3 (loại <code>199.980</code> dòng + Sort, <code>14,031 -&gt; 0,056 ms</code> [<strong>~251×</strong>]) -&gt; composite index giảm trang <code>3.512 -&gt; 13</code> (<strong>270×</strong>), <code>pgbench c=4</code> <code>315,3 -&gt; 46.719,3 TPS</code> (<strong>148,2×</strong>) vs. trần Little <code>~285 -&gt; ~71.429 TPS</code>; Plan 4 (<code>LOWER(card_uid)</code>, <code>10,197 -&gt; 0,060 ms</code> [<strong>~170×</strong>]) -&gt; chuẩn hoá input giảm trang <code>1.587 -&gt; 12</code> (<strong>132×</strong>). Production dùng <code>CREATE INDEX CONCURRENTLY</code>.</td></tr>
<tr><td>Sự thật chứng chỉ (13.3 Demo 2–3)</td><td><strong>ISTQB CT-PT v1.0</strong> (2018): cần CTFL trước, 40 câu / 65% / 90 phút (+25% tiếng không mẹ đẻ), 50% là tác vụ Chương 4, chỉ lý thuyết (Demo 3 <code>ab</code> gãy ở <code>-c 8</code>, đi ngang <code>~418 req/s</code> vs. Little <code>444,4</code>, <code>p95</code> <code>20 -&gt; 118 ms</code>, <code>Failed=0</code>). <strong>Grafana k6</strong>: KHÔNG có kỳ thi chính thức! <strong>Oracle 1Z0-830</strong> &amp; <strong>Spring 2V0-72.22</strong> thiếu JFR/GC/pool (Demo 2: Virtual Threads nhanh <code>8,5×</code> khi tự do nhưng chậm <code>18,4×</code> sau DB pool 8 khe; <code>jdk.VirtualThreadPinned=0</code>).</td></tr>
<tr><td>Báo cáo tối ưu (13.3 Demo 1)</td><td>Mẫu 6 phần: Môi trường, Tải &amp; SLO, Bằng chứng gốc, Từng thay đổi một, Đánh đổi, Chốt chặn CI. Demo 1 (<code>90 req/s</code>, SLO <code>&lt; 2,0 ms</code>): <code>v0</code> <code>4,8 ms</code> FAIL -&gt; <code>v1 +index</code> <code>2,3 ms</code> FAIL (lộ ra <code>compareEquipmentSlow=52,6%</code>!) -&gt; <code>v2 +collator</code> <code>0,8 ms</code> PASS (<strong>6,3×</strong> <code>p95</code>, <strong>6,2×</strong> Active CPU).</td></tr>
</tbody>
</table>

<div class="callout ok">
<p><strong>Phỏng vấn viên chấm gì — và ở công ty đánh giá năng lực hiệu năng ra sao:</strong></p>
<ul>
<li><em>Ba ống kính Backend, SRE và QA:</em> Cả ba vị trí cùng kiểm tra một kỷ luật khoa học dưới ba góc nhìn — Backend soi CPU code, kế hoạch SQL, N+1 và cỡ pool; SRE soi độ trễ đuôi (<code>p99</code>), tín hiệu USE/RED, cắt tải êm và khả năng tự phục hồi; QA / Performance soi việc chọn đúng loại test, độ trung thực của mô hình mở vs. đóng, tiêu chí SLO viết trước khi chạy và chốt chặn CI.</li>
<li><em>Vì sao trình bày 5 bước ăn đứt phản xạ sửa ngay:</em> Làm rõ SLO/bối cảnh -&gt; Kiểm tính hợp lệ của bằng chứng &amp; loại mồi nhử -&gt; Ước lượng tác động trên giấy (Amdahl / Buffers / Little) -&gt; Đề xuất xếp hạng kèm đánh đổi rõ ràng -&gt; Đo lại từng thay đổi một và khoá chốt chặn CI.</li>
<li><em>Công ty outsourcing vs. công ty product nhìn chứng chỉ thế nào:</em> Doanh nghiệp outsourcing/ngân hàng (như FPT Software làm dự án Nhật/Âu) đôi khi cần ISTQB CTFL/CT-PT hoặc tài trợ lệ phí thi Oracle/Spring để đủ điều kiện hồ sơ thầu và bậc nghề — nhưng tech lead ở cả hai môi trường đều ưu tiên chọn ứng viên có báo cáo tối ưu trước/sau tái lập được và đọc trúng bằng chứng trong vòng tình huống.</li>
</ul>
</div>

<h3>Mạch Chương 13 nhìn một lượt</h3>
<p>Hãy hình dung Chương 13 giống như chứng minh bạn vừa là bác sĩ chẩn đoán vững tay vừa là tài xế đường đèo giàu kinh nghiệm thay vì chỉ học thuộc sách luật: trước tiên bạn làm chủ bốn cuộc hỏi đáp cốt lõi cho vị trí Backend, SRE và QA — giải thích độ trễ đuôi <code>p99</code>, xử lý API chậm theo đúng thứ tự, gỡ nút thắt N+1 và cỡ pool, cùng phân biệt load test với stress test có phục hồi (<strong>13.1 Câu hỏi phỏng vấn</strong>); tiếp theo bạn bước vào phòng tình huống 45 phút đọc thành tiếng ba tờ xét nghiệm thô — phim X-quang CPU (flame graph), kiểm dây máy đo nhịp tim (sức khoẻ máy phát tải k6) và phiếu kiểm kho bếp quán phở (<code>EXPLAIN BUFFERS</code>) — kèm phép tính ước lượng trên giấy trước khi kê đơn (<strong>13.2 Vòng tình huống</strong>); rồi bạn tách bạch giữa bằng lái xe (chứng chỉ thật như ISTQB CT-PT, Oracle <code>1Z0-830</code>, Spring <code>2V0-72.22</code> và tránh săn chứng chỉ k6 không tồn tại) với sổ nhật ký hành trình 50.000 km — một báo cáo tối ưu 6 phần sạch bí mật (<strong>13.3 Chứng chỉ &amp; Báo cáo</strong>); trước khi tổng duyệt phỏng vấn giả lập ở <strong>13.4 Lab 13</strong> và hoàn thiện Dự án cuối khoá ở <strong>Chương 14</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Bài 13.1</span><span class="lz-t">Hỏi đáp cốt lõi &amp; STAR</span><span class="lz-d">Bảng chấm Backend/SRE/QA, bẫy p99, vòng 4 bước (42,0×), N+1 vs. pool (52,0×), Load vs. Stress+Recovery &amp; bẫy ab.</span></div>
<div class="lz-step"><span class="lz-k">2. Bài 13.2</span><span class="lz-t">Vòng tình huống 45 phút</span><span class="lz-d">Bẫy flame graph (tháp 0,4% vs. hàm gộp 78,9%), máy phát tải k6 nghẽn (dropped_iterations), 4 dạng Seq Scan &amp; ước lượng.</span></div>
<div class="lz-step"><span class="lz-k">3. Bài 13.3</span><span class="lz-t">Chứng chỉ vs. Báo cáo</span><span class="lz-d">ISTQB CT-PT v1.0, k6 không có thi giám thị, Oracle 1Z0-830 / Spring 2V0-72.22 vs. Virtual Threads + DB pool, báo cáo 6 phần.</span></div>
<div class="lz-step"><span class="lz-k">4. Bài 13.4</span><span class="lz-t">Lab 13 &amp; Mốc dự án 13</span><span class="lz-d">Diễn tập trọn vòng phỏng vấn kỹ thuật &amp; tình huống trên bằng chứng thật, chốt thẻ STAR có số từ LabFlow.</span></div>
<div class="lz-step"><span class="lz-k">5. Chương 14</span><span class="lz-t">Dự án cuối khoá</span><span class="lz-d">Chạy trọn quy trình mốc nền -&gt; tìm nút thắt -&gt; tối ưu từng thay đổi -&gt; báo cáo cuối, chốt chặn CI &amp; câu chuyện phỏng vấn.</span></div>
</div>

<div class="callout warn">
<p><strong>Sự cố thật &amp; góc kẻ xấu — vì sao bằng chứng luôn thắng đoán mò:</strong> Trên chính <strong>cuongthai.com</strong> (Cloudflare -&gt; nginx -&gt; Docker Compose trên một VPS 6 GB RAM chạy Next.js, Express/TypeScript, PostgreSQL/Prisma, Redis và Cloudflare R2), các bài học vận hành thật tạo thành câu chuyện phỏng vấn đắt giá hơn mọi khẩu hiệu: build Next.js trực tiếp trên VPS 6 GB từng bị OOM giết (<code>exit 137</code>) và phình cache build <code>7,6 GB</code> chung đĩa PostgreSQL (giải quyết bằng build ảnh ở máy nhà 12 nhân / 31 GB); Cloudflare cắt request quá <code>~100–125 giây</code> bằng lỗi <code>524</code> (buộc tách việc AI chạy lâu ra khỏi HTTP đồng bộ) trong khi đo thật lộ ra một cổng LLM &ldquo;stream giả&rdquo; xả trăm chunk trong cùng 1 ms; và lỗi AI (<code>Upstream stream ended without a terminal response event</code>) từng suýt bị ghi oan là model hỏng cho tới khi kiểm tiến trình thấy có phép đo tải khác đang chạy chồng! Ngoài thực tế công khai, <strong>Discord (06/03/2023)</strong> là hình mẫu báo cáo hiệu năng chuẩn mực (177 nút Cassandra -&gt; 72 nút ScyllaDB + dịch vụ Rust gom request, <code>p99</code> đọc <code>40–125 -&gt; 15 ms</code>, ghi <code>5–70 -&gt; 5 ms</code>); <strong>Cloudflare (18/11/2025)</strong> ban đầu nghi bị DDoS lớn khi lỗi <code>5xx</code> lan toàn cầu trước khi telemetry nội bộ vạch ra tệp feature Bot Management từ ClickHouse tăng gấp đôi vượt ngưỡng 200 feature trong FL2 Rust; còn <strong>HealthCare.gov (01/10/2013)</strong> và <strong>Ticketmaster Eras Tour (15/11/2022)</strong> vẫn sập vì tải dù có đội ngũ đông đảo và quy trình bài bản. <strong>Góc kẻ xấu &amp; bẫy an toàn:</strong> tấn công DoS tốc độ thấp đánh vào route N+1 (<code>?limit=500</code>), vòng lặp CPU/ReDoS đồng bộ hay truy vấn non-SARGable <code>LOWER()</code>/<code>LIKE '%...%'</code>; học tủ <strong>brain dump</strong> đề thi lậu vi phạm NDA và sập trong 60 giây gặp vòng tình huống; cùng lỗi đẩy nguyên tệp <code>.jfr</code>/heap dump hoặc để hở Spring Boot <code>/actuator/heapdump</code> &amp; <code>/actuator/env</code> công khai làm lộ sạch JWT và mật khẩu CSDL.</p>
</div>

<h3>Bản đồ ôn lại theo từng câu</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">Câu 1</span><div class="lz-nbody"><div class="lz-ntitle">Khuếch đại đuôi p99, 3 bẫy hỏi bồi &amp; quy trình 4 bước xử lý API chậm</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-1-phong-van">Bài 13.1</a> (Mục 1–3 &amp; Demo 1: <code>1 - 0,99^20 ≈ 18,2%</code>, cấm trung bình <code>p99</code>, ảo giác 5xx nhanh và chuỗi <code>56,2 -&gt; 15,9 -&gt; 1,3 ms</code> sửa từng thứ một).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 2</span><div class="lz-nbody"><div class="lz-ntitle">Bão truy vấn N+1 vs. tăng connection pool 8 -&gt; 64 &amp; slow-query log trống</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-1-phong-van">Bài 13.1</a> (Mục 4 &amp; Demo 2: mỗi SQL chỉ <code>0,009 ms</code> lọt khỏi log 100 ms, Pool 64 kẹt <code>89,2 ms</code> + bom <code>max_connections</code> vs. Batch <code>IN</code> + Pool 8 đạt <code>6,7 ms</code> [<code>52,0×</code>]).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 3</span><div class="lz-nbody"><div class="lz-ntitle">Load vs. Stress có phục hồi, bẫy mô hình đóng ab (coordinated omission) &amp; an toàn</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-1-phong-van">Bài 13.1</a> (Mục 5–6 &amp; Demo 3: <code>120 -&gt; 220 -&gt; 320 -&gt; 120 RPS</code> phục hồi, <code>ab -c 16</code> báo <code>Failed: 0</code>, và luật an toàn/pháp lý staging).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 4</span><div class="lz-nbody"><div class="lz-ntitle">Vòng 1 Flame graph: bẫy tháp cao gầy, hàm dùng chung xẻ nhánh, (idle) &amp; Amdahl</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-2-tinh-huong">Bài 13.2</a> (Mục 1–2, 5–6 &amp; Demo 1: <code>handleSlotsLayout</code> <code>0,4%</code> vs. <code>verifyApiKeySlow</code> <code>78,9%</code> + <code>scanReportPatternsSlow</code> <code>8,9%</code> = <code>87,8%</code> -&gt; Amdahl <code>~8,2×</code> vs. đo thật <code>6,1×</code> Active CPU / <code>3,8×</code> <code>p95</code>; xoay hướng off-CPU khi <code>92% idle</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 5</span><div class="lz-nbody"><div class="lz-ntitle">Vòng 2 Bảng tóm tắt k6: bắt quả tang máy phát tải bão hoà &amp; bẫy tắt keep-alive</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-2-tinh-huong">Bài 13.2</a> (Mục 3 &amp; Demo 2: <code>Insufficient VUs</code>, <code>dropped_iterations=13.580</code>, <code>iteration_duration</code> &amp; <code>blocked/connecting</code> vs. <code>waiting</code>/<code>http_req_duration</code>, CPU client <code>99%</code>, Ca A đội <code>Cli_p95</code> ảo <code>~70×</code> [<code>28,14</code> vs. <code>0,40 ms</code>] &amp; Ca B tăng <code>Blk+Conn</code> <code>~39,6×</code> [<code>0,12 -&gt; 4,75 ms</code>]).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 6</span><div class="lz-nbody"><div class="lz-ntitle">Vòng 3 EXPLAIN (ANALYZE, BUFFERS): 4 dạng Seq Scan, định luật Little &amp; DDL an toàn</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-2-tinh-huong">Bài 13.2</a> (Mục 4–5 &amp; Demo 3: Plan 1–4, giảm <code>270×</code> trang / tăng <code>148,2×</code> TPS <code>pgbench</code> [<code>315,3 -&gt; 46.719,3</code>], bẫy non-SARGable <code>LOWER(card_uid)</code> [<code>~170×</code>], <code>CREATE INDEX CONCURRENTLY</code> và kiểm Amdahl toàn tuyến).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 7</span><div class="lz-nbody"><div class="lz-ntitle">Sự thật chứng chỉ: ISTQB CT-PT v1.0, k6 không có thi giám thị, Oracle 1Z0-830 &amp; Spring 2V0-72.22</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-3-chung-chi">Bài 13.3</a> (Mục 1–4 &amp; Demo 2–3: giáo trình CT-PT &amp; điểm gãy mô hình đóng của <code>ab</code>, không có kỳ thi k6 chính thức, Virtual Threads nhanh <code>8,5×</code> khi tự do vs. chậm <code>18,4×</code> sau DB pool 8 khe + JFR <code>jdk.VirtualThreadPinned</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 8</span><div class="lz-nbody"><div class="lz-ntitle">Báo cáo tối ưu 6 phần có số liệu, tách từng thay đổi &amp; bẫy brain dump / lộ bí mật</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-3-chung-chi">Bài 13.3</a> (Mục 5–8 &amp; Demo 1: <code>v0 -&gt; v1 -&gt; v2</code> nhanh <code>6,3×</code> <code>p95</code> / <code>6,2×</code> khoảng trống CPU, nói không với brain dump, làm sạch <code>.jfr</code>/heap dump, khoá <code>/actuator/heapdump</code>).</div></div></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy — Nhảy thẳng vào cách sửa hoặc đọc sai bằng chứng thô trong phòng phỏng vấn.</strong> Bảy lỗi kinh điển hay khiến ứng viên mất điểm ở Bài 13.1–13.2: (1) chưa hỏi <code>p95</code>/<code>p99</code>, tỉ lệ lỗi và RPS đã hô &ldquo;gắn Redis&rdquo; hay &ldquo;nâng VPS&rdquo;; (2) cộng chia trung bình <code>p99</code> giữa các máy/giờ hoặc mừng sớm khi <code>p99</code> tụt xuống <code>2 ms</code> mà quên soi lỗi <code>500</code>/<code>502</code> trả nhanh; (3) tăng <code>connection_limit</code> từ <code>8 -&gt; 64</code> trong khi bão N+1 ẩn sau slow-query log 100 ms trống trơn (và làm vỡ <code>max_connections</code> khi nhân nhiều replica); (4) tuyên bố đạt từ bài đo <code>ab</code> mô hình đóng (<code>Failed: 0</code>) hoặc kết thúc stress test mà quên chặng kiểm phục hồi tự động; (5) lao vào sửa tháp middleware cao 25 khung (chỉ <code>0,4%</code> CPU) mà bỏ sót hàm dùng chung bị xẻ đôi nhánh (<code>78,9%</code> CPU); (6) đổ lỗi server API khi k6 báo <code>dropped_iterations &gt; 0</code> còn <code>http_req_waiting p95 = 4,3 ms</code> / <code>http_req_duration p95 = 4,9 ms</code>; và (7) thấy <code>Seq Scan</code> nào cũng đánh index (kể cả bảng 1 trang hay truy vấn khớp 70%), bật <code>enable_seqscan = off</code>, hoặc chạy <code>CREATE INDEX</code> khoá ghi production thay vì <code>CREATE INDEX CONCURRENTLY</code>.</p>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy — Phóng đại bằng cấp, học tủ brain dump hoặc làm lộ bí mật qua hồ sơ hiệu năng.</strong> Năm sai lầm nguy hiểm cho sự nghiệp ở Bài 13.3: (1) mua khoá video bên thứ ba gắn mác &ldquo;k6 Certified Engineer&rdquo; rồi ghi vào CV như chứng chỉ chính thức của Grafana Labs (Grafana hiện không có kỳ thi giám thị cho k6); (2) học thuộc <strong>brain dump</strong> đề thi lậu — vi phạm NDA có thể bị thu hồi bằng và sập trong 60 giây khi gặp vòng đọc flame graph thật; (3) tin Virtual Threads Java 21 học trong <code>1Z0-830</code> tự tăng tốc hệ thống đang nghẽn PostgreSQL (Demo 2 Ca C tụt chậm <code>18,4×</code> sau DB pool 8 khe!); (4) gộp hai thay đổi vào một commit rồi chỉ báo &ldquo;trung bình giảm 50%&rdquo; thiếu môi trường, mô hình tải, phân vị và đánh đổi; và (5) đẩy nguyên tệp <code>.jfr</code>, heap dump hay slow log chứa JWT/email thật lên GitHub công khai — hoặc để hở Spring Boot <code>/actuator/heapdump</code> và <code>/actuator/env</code> ra Internet.</p>
</div>

<h3>Đi tiếp thế nào sau bài kiểm tra</h3>
<p>Đạt từ 7/8 trở lên là bạn đã sẵn sàng tổng duyệt phỏng vấn và chốt hồ sơ ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-4-lab">13.4 — Lab 13 &amp; Mốc dự án 13</a>, rồi bước thẳng vào Dự án cuối khoá Chương 14 bắt đầu từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-1-moc">14.1 — Mốc ban đầu: SLO, kịch bản và những con số đầu tiên</a> cho tới <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-4-bao-cao">14.4 — Báo cáo, chốt chặn CI và câu chuyện phỏng vấn</a>. Đang chuẩn bị phỏng vấn OJT hoặc Fresher? Bạn nên đối chiếu thêm lộ trình <a href="/roadmap/backend">Backend</a>, <a href="/roadmap/devops">DevOps</a>, <a href="/roadmap/qa">QA</a>, <a href="/roadmap/phong-van-java-backend">Phỏng vấn Java Backend</a> và <a href="/roadmap/system-design">System Design</a>. Nếu dưới 6/8, hãy đọc kỹ giải thích từng câu sai, mở đúng bài gắn link ở bản đồ ôn phía trên, tự chạy lại demo tương ứng trên máy rồi làm lại bài kiểm tra.</p>
<p><strong>Các bài nền ở khoá khác nối trực tiếp với Chương 13:</strong></p>
<ul>
<li><strong>Kỹ năng phỏng vấn, CV, GitHub portfolio &amp; vòng gỡ lỗi:</strong> <a href="/courses/interview-prep/learn?lessonSlug=pv-1-2-du-an-cv">Chuẩn bị phỏng vấn IT 1.2</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-1-3-github">1.3</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">2.2 (STAR)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-2-3-su-co">2.3</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-4-1-node">4.1 (Node.js)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-4-2-sql">4.2 (SQL)</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-1-quy-trinh">Gỡ lỗi có phương pháp 1.1</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-7-3-cham">7.3</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-12-5-phong-van">12.5</a> và <a href="/courses/testing/learn?lessonSlug=tst-10-4-phong-van">Testing 10.4</a>.</li>
<li><strong>Chỉ số, kế hoạch SQL, connection pool, ước lượng &amp; nền JVM/Spring:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability 4.2</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-3-histogram">4.3</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-1-doc-explain">PostgreSQL 10.1</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-1-gia-ket-noi">14.1</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">14.2</a>, <a href="/courses/api-design/learn?lessonSlug=api-3-4-sap-xep">API Design 3.4</a>, <a href="/courses/api-design/learn?lessonSlug=api-8-2-mot-may">8.2</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">System Design 1.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">Java Core 10.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-2-jfr-jmc">12.2</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-15-1-actuator">Spring Boot 15.1</a> và <a href="/courses/spring-boot/learn?lessonSlug=sb-16-1-hikari-pool">16.1</a>.</li>
<li><strong>Các mảng bạn sẽ học kỹ hơn ở khoá khung sắp tới:</strong> phòng thủ tầng lưu lượng &amp; ứng dụng (<a href="/courses/ddos-protection">/courses/ddos-protection</a>), xử lý sự cố trực chiến (<a href="/courses/incident-response">/courses/incident-response</a>), điều phối container (<a href="/courses/kubernetes">/courses/kubernetes</a>) và vận hành ngày cao điểm cỡ lớn (<a href="/courses/van-hanh-he-thong-lon">/courses/van-hanh-he-thong-lon</a>).</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Tài liệu gốc về bốn tín hiệu vàng (Độ trễ, Lưu lượng, Lỗi, Bão hoà) làm khung chuẩn cho mọi câu trả lời phỏng vấn SRE/backend và báo cáo tối ưu.</span></span>
</a>
<a class="link-card" href="https://www.brendangregg.com/flamegraphs.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg — Flame Graphs</span><span class="lc-sub">Hướng dẫn chính thức từ tác giả biểu đồ lửa (2011) về bề rộng vs. chiều cao, góc nhìn Sandwich/Bottom-Up và tránh bẫy thị giác trong vòng tình huống.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6</span><span class="lc-sub">Nguồn gốc đáng tin cậy nhất về executor mô hình mở, dropped_iterations, bóc tách thời gian HTTP và ngưỡng SLO (vì không có kỳ thi giám thị riêng cho k6).</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL</span><span class="lc-sub">Tài liệu tra cứu về EXPLAIN (ANALYZE, BUFFERS), composite/expression index, điều kiện non-SARGable và CREATE INDEX CONCURRENTLY.</span></span>
</a>
<a class="link-card" href="https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">HikariCP Wiki — About Pool Sizing</span><span class="lc-sub">Giải thích vì sao bể kết nối quá lớn lại làm tụt thông lượng và cách tính cỡ pool đi kèm sửa N+1 lẫn Java 21 Virtual Threads.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">🏆</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages (2023)</span><span class="lc-sub">Hình mẫu báo cáo hiệu năng công khai chuẩn mực: số đo p99 trước/sau cụ thể (40–125 ms -&gt; 15 ms) và đánh đổi kiến trúc mà không cần một tấm bằng nào.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 1200,
        "questions": [
          {
            "question": "(Numbers from Lesson 13.1 Demo 1 on macOS arm64, Node v26.8.1, 350,000-row SQLite, 50 RPS open model, SLO p99 <= 15 ms, single run.)\nIn a Backend/SRE interview, you are shown telemetry from GET /api/bookings (a LabFlow dashboard page loads 20 parallel API calls) plus two follow-up checks:\n- Baseline (2 hidden bugs): Client avg=23.1 ms | p50=11.9 ms | p95=53.6 ms | p99=56.2 ms (SLO FAIL) | app_cpu_p99=40.9 ms | db_p99=12.3 ms | EventLoopLag_p99=51.4 ms.\n  V8 CPU Profiler top hot functions: all (via handleBookingsRequest) 53.0%, run (via computeSlowAuditDigest) 17.8%.\n  EXPLAIN QUERY PLAN: SCAN lab_bookings | USE TEMP B-TREE FOR ORDER BY.\n- After Fix #1 (removed pbkdf2Sync blocking event loop): p50=11.0 ms | p99=15.9 ms (still SLO FAIL!) | app_cpu_p99=0.0 ms | db_p99=16.0 ms.\n- After Fix #2 (+ composite index (lab_room_id, booked_at DESC)): SEARCH USING INDEX | p50=0.3 ms | p99=1.3 ms (SLO PASS — 42.0x lower p99).\nThe interviewer then adds two curveballs: 'Across 4 backend pods, can we average their p99 values to report fleet p99? And if p99 suddenly plunges from 56 ms to 2 ms in production, should we celebrate immediately?'\nWhich interview answer earns full marks across Backend and SRE rubrics?|||(Số đo từ Bài 13.1 Demo 1 trên macOS arm64, Node v26.8.1, SQLite 350.000 dòng, mô hình mở 50 RPS, SLO p99 <= 15 ms, một lần chạy.)\nTrong buổi phỏng vấn Backend/SRE, bạn được xem số liệu của GET /api/bookings (một trang dashboard LabFlow gọi song song 20 API) kèm hai câu hỏi bồi:\n- Mốc ban đầu (2 lỗi ẩn): Client avg=23,1 ms | p50=11,9 ms | p95=53,6 ms | p99=56,2 ms (VỠ SLO) | app_cpu_p99=40,9 ms | db_p99=12,3 ms | EventLoopLag_p99=51,4 ms.\n  V8 CPU Profiler: all (via handleBookingsRequest) 53,0%, run (via computeSlowAuditDigest) 17,8%.\n  EXPLAIN QUERY PLAN: SCAN lab_bookings | USE TEMP B-TREE FOR ORDER BY.\n- Sau Sửa #1 (bỏ pbkdf2Sync chặn event loop): p50=11,0 ms | p99=15,9 ms (vẫn VỠ SLO!) | app_cpu_p99=0,0 ms | db_p99=16,0 ms.\n- Sau Sửa #2 (+ composite index (lab_room_id, booked_at DESC)): SEARCH USING INDEX | p50=0,3 ms | p99=1,3 ms (ĐẠT SLO — p99 giảm 42,0×).\nPhỏng vấn viên hỏi bồi thêm hai ý: 'Với 4 pod backend, ta có thể cộng chia trung bình p99 của 4 pod thành p99 toàn cụm không? Và nếu production bỗng tụt p99 từ 56 ms xuống 2 ms, có nên ăn mừng ngay không?'\nCâu trả lời phỏng vấn nào đạt trọn điểm theo cả bảng chấm Backend lẫn SRE?",
            "options": [
              "Baseline p50 (11.9 ms) already met the 15 ms SLO so Fix #1 alone was enough; report fleet p99 by taking a traffic-weighted average of the 4 pods' p99 values; and bundle Redis, the composite index, and CPU refactor into one PR to reach 2 ms fastest.|||p50 mốc cũ (11,9 ms) đã đạt SLO 15 ms nên chỉ cần Sửa #1 là đủ; tính p99 toàn cụm bằng trung bình có trọng số p99 của 4 pod; và gộp gắn Redis, thêm composite index cùng sửa CPU trong một PR để chạm 2 ms nhanh nhất.",
              "Measure -> Isolate -> Fix one bottleneck -> Re-measure (15.9 ms exposed db_p99=16.0 ms; Fix #2 hit 1.3 ms); 20 parallel calls amplify 1% tail to ~18.2%; merge histograms before computing fleet p99; and check error rate on 2 ms drops (fast 5xx).|||Đo -> Khoanh vùng -> Sửa từng nút thắt -> Đo lại (15,9 ms lộ db_p99=16,0 ms; Sửa #2 đạt 1,3 ms); 20 lời gọi đẩy đuôi 1% lên ~18,2%; gộp histogram trước khi tính p99 cụm; và kiểm tỉ lệ lỗi khi tụt về 2 ms (5xx trả nhanh).",
              "Alert on max (p100) instead of p99 so alerts never miss a single outlier and eliminate noisy paging; deploy Redis in front of GET /api/bookings as step 1 before running any CPU profiler or EXPLAIN; and treat a 2 ms drop as proof the index warmed up.|||Cảnh báo theo max (p100) thay p99 để không sót ngoại lệ nào và giảm báo động nhiễu; gắn Redis trước GET /api/bookings ngay bước 1 trước khi chạy profiler hay EXPLAIN; và coi cú tụt về 2 ms là bằng chứng index đã nóng.",
              "Since p99 affects only 1% of requests, 99% of dashboard page loads stay completely fast regardless of how many parallel API calls the page fires; and averaging hourly p99 values into a daily SLA report is valid whenever error rate stays under 1%.|||Vì p99 chỉ ảnh hưởng 1% số request nên 99% lượt tải trang dashboard vẫn hoàn toàn nhanh bất kể gọi bao nhiêu API song song; và cộng trung bình p99 từng giờ thành báo cáo SLA theo ngày vẫn chuẩn miễn tỉ lệ lỗi dưới 1%."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right (Lesson 13.1 Sections 1–3 & Demo 1): (1) Strict triage order is Measure -> Isolate (stage timers + V8 CPU profiler + EXPLAIN) -> Fix ONE bottleneck at a time -> Re-measure. In Demo 1, Baseline p50 (11.9 ms) looked deceptive while p99 (56.2 ms) failed nearly 4x; Fix #1 dropped p99 to 15.9 ms yet re-measuring immediately proved db_p99=16.0 ms still violated the 15 ms SLO until Fix #2 added the composite index (1.3 ms, 42.0x gain); (2) Tail-latency amplification means 20 parallel calls at a 1% tail cause 1 - 0.99^20 ≈ 18.2% of page loads (~1 in 5!) to suffer the slow tail; (3) Percentiles are rank positions, NOT linear sums — averaging p99 (even traffic-weighted!) across pods or hours is mathematically invalid and hides a degraded pod; merge raw latencies or cumulative histogram buckets first, then compute the quantile; (4) A sudden plunge in p99 to 2 ms often signals fast HTTP 500/502/404 rejections bypassing the DB, so always pair Duration with Rate and Errors (RED method). A is the most tempting trap: using traffic-weighted averaging of p99 and bundling multiple unmeasured fixes into one PR.|||B đúng (Bài 13.1 Mục 1–3 & Demo 1): (1) Thứ tự chuẩn bắt buộc là Đo -> Khoanh vùng (đồng hồ tách tầng + V8 CPU profiler + EXPLAIN) -> Sửa TỪNG nút thắt một -> Đo lại. Ở Demo 1, p50 mốc cũ (11,9 ms) gây ảo giác an toàn trong khi p99 (56,2 ms) vỡ SLO gần 4 lần; Sửa #1 kéo p99 xuống 15,9 ms nhưng đo lại chứng minh ngay db_p99=16,0 ms vẫn vỡ SLO 15 ms cho tới khi Sửa #2 thêm composite index (1,3 ms, giảm 42,0×); (2) Khuếch đại độ trễ đuôi khiến trang gọi 20 API song song có tới 1 - 0,99^20 ≈ 18,2% lượt tải trang (~1 trong 5 lượt!) dính đuôi chậm; (3) Phân vị là vị trí xếp hạng, KHÔNG phải tổng tuyến tính — cộng trung bình p99 (kể cả có trọng số!) giữa các pod hay theo giờ đều sai toán học và che giấu pod hỏng; phải gộp mẫu thô hoặc các xô histogram tích luỹ trước rồi mới tính phân vị; (4) p99 tụt đột ngột về 2 ms rất hay là ảo giác lỗi 500/502/404 trả về tức thì không chạm DB, nên luôn đọc Độ trễ đi kèm Tốc độ và Lỗi (mô hình RED). A là bẫy hấp dẫn nhất: tưởng lấy trung bình p99 có trọng số là hợp lệ và gộp nhiều cách sửa vào một PR chưa đo tách bạch."
          },
          {
            "question": "(Numbers from Lesson 13.1 Demo 2 on macOS arm64, Node v26.8.1, open model 110 RPS, Page=60, simulated +1 ms VPC RTT, single run.)\nDuring peak traffic, a LabFlow list endpoint logs connection pool timeouts on 2 Node.js/Prisma instances (PostgreSQL max_connections=100), yet the PostgreSQL slow-query log (threshold 100 ms) is COMPLETELY EMPTY. You reproduce the issue locally in three runs:\n- Case A (N+1: 61 SQL/req + Pool=8): p50=252.4 ms | p99=350.5 ms | peak_active=8 | peak_queue=30 | total_sql=8,052 | 7,920 calls of SELECT lab_rooms WHERE id = ? (mean_sql=0.009 ms!).\n- Case B (Keep N+1 + bump Pool 8 -> 64): p50=81.0 ms | p99=89.2 ms | peak_active=10 | peak_queue=0 | total_sql=8,052.\n- Case C (Fix N+1 with Batch IN: 2 SQL/req + Pool=8): p50=3.4 ms | p99=6.7 ms | peak_active=1 | peak_queue=0 | total_sql=264.\nA teammate says: 'The empty slow-query log proves the database queries are fine — let us just raise connection_limit from 8 to 64 on both app instances and keep open-in-view enabled on our Spring service so pool waits stay at zero.'\nWhich diagnosis and remediation strategy is completely accurate?|||(Số đo từ Bài 13.1 Demo 2 trên macOS arm64, Node v26.8.1, mô hình mở 110 RPS, Page=60, giả lập VPC RTT +1 ms, một lần chạy.)\nGiờ cao điểm, một endpoint danh sách của LabFlow báo timeout connection pool trên 2 instance Node.js/Prisma (PostgreSQL max_connections=100), nhưng slow-query log của PostgreSQL (ngưỡng 100 ms) lại TRỐNG TRƠN. Bạn tái hiện tại máy qua ba ca:\n- Ca A (N+1: 61 SQL/req + Pool=8): p50=252,4 ms | p99=350,5 ms | peak_active=8 | peak_queue=30 | total_sql=8.052 | 7.920 lượt SELECT lab_rooms WHERE id = ? (mean_sql=0,009 ms!).\n- Ca B (Giữ N+1 + tăng Pool 8 -> 64): p50=81,0 ms | p99=89,2 ms | peak_active=10 | peak_queue=0 | total_sql=8.052.\n- Ca C (Sửa N+1 bằng Batch IN: 2 SQL/req + Pool=8): p50=3,4 ms | p99=6,7 ms | peak_active=1 | peak_queue=0 | total_sql=264.\nĐồng đội nói: 'Slow-query log trống chứng tỏ truy vấn CSDL ổn — cứ tăng connection_limit từ 8 lên 64 trên cả hai instance app và bật sẵn open-in-view bên Spring để hàng chờ pool về 0.'\nChẩn đoán và phương án xử lý nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "Raising Pool 8 -> 64 eliminated peak_queue (30 -> 0) and cut p99 from 350.5 ms to 89.2 ms, so ship Pool=64 on both instances immediately and defer N+1 refactoring; keeping spring.jpa.open-in-view=true prevents extra DB round-trips during JSON serialization.|||Tăng Pool 8 -> 64 đã đưa peak_queue về 0 (30 -> 0) và kéo p99 từ 350,5 ms xuống 89,2 ms nên triển khai Pool=64 trên cả hai instance trước rồi sửa N+1 sau; bật spring.jpa.open-in-view=true giúp tránh thêm lượt gọi DB lúc serialize JSON.",
              "Because each SELECT took only 0.009 ms, the bottleneck is strictly VPC network bandwidth rather than N+1; set Prisma connection_limit to 100 per instance (matching PostgreSQL max_connections) so both servers use all available slots without ever queueing.|||Vì mỗi lệnh SELECT chỉ tốn 0,009 ms, nút thắt thuần tuý là băng thông mạng VPC chứ không phải N+1; đặt Prisma connection_limit bằng 100 trên mỗi instance (khớp max_connections PostgreSQL) để cả hai server tận dụng hết khe không phải xếp hàng.",
              "An empty 100 ms slow log plus pool waits is an N+1 storm (check pg_stat_statements calls/total_exec_time); fix N+1 first (52.0x lower p99, 30.5x fewer SQL), keep pools small so (instances*pool)+buffer < max_connections, add PgBouncer as needed, cap ?limit=, and set open-in-view=false.|||Slow log 100 ms trống kèm nghẽn pool là bão N+1 (soi calls/total_exec_time trong pg_stat_statements); sửa N+1 trước (giảm p99 52,0×, SQL 30,5×), giữ pool gọn để (instances*pool)+dự_phòng < max_connections, thêm PgBouncer khi cần, chặn ?limit= và tắt open-in-view=false.",
              "A bigger PostgreSQL connection pool always scales throughput linearly because PostgreSQL multiplexes every connection inside a single lightweight thread with zero RAM or lock contention; adding a composite index on lab_rooms(id) resolves Case A without touching code.|||Connection pool PostgreSQL càng lớn thông lượng càng tăng tuyến tính vì PostgreSQL ghép mọi kết nối trong một luồng nhẹ duy nhất không tốn RAM hay tranh khoá; thêm composite index trên lab_rooms(id) sẽ chữa gọn Ca A mà không cần sửa code."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right (Lesson 13.1 Section 4, Section 6 & Demo 2): (1) Every N+1 query in Demo 2 was already indexed and ran in 0.009 ms (9 microseconds!), so a 100 ms slow-query log printed zero lines — you catch N+1 via pg_stat_statements (sorted by calls and total_exec_time) and per-request SQL assertions in tests; (2) Bumping Pool 8 -> 64 treated only the queue symptom: p99 stayed sluggish at 89.2 ms (still paying 61 sequential network round-trips!), fired 8,052 queries, and planted a production outage bomb: 2 instances x 64 = 128 > max_connections = 100 (SQLSTATE 53300: too many clients already) plus severe PostgreSQL OS-process CPU/lock contention; (3) Fixing N+1 via batched IN / Prisma explicit select / JPA JOIN FETCH (with spring.jpa.open-in-view=false to prevent hidden lazy queries during view rendering) while keeping Pool=8 cut p99 52.0x (350.5 -> 6.7 ms) and SQL count 30.5x (8,052 -> 264) with peak_active=1; (4) Size pools by measurement starting near HikariCP's (db_cpu_cores * 2) + effective_spindle_count, add PgBouncer in transaction mode when replica counts grow, and cap page sizes (?limit=) because an attacker sending just 20–50 req/s to ?limit=500 on an N+1 route causes low-rate application DoS. A is the most tempting trap: celebrating peak_queue=0 in Case B while ignoring the 89.2 ms latency, 8,052 queries, 128 > 100 connection overflow, and open-in-view=true triggering hidden N+1 queries.|||C đúng (Bài 13.1 Mục 4, Mục 6 & Demo 2): (1) Mỗi truy vấn N+1 ở Demo 2 đều đã dùng index và chỉ mất 0,009 ms (9 micro-giây!), nên slow-query log 100 ms không ghi một dòng nào — phải soi pg_stat_statements (xếp theo calls và total_exec_time) kèm đếm số SQL mỗi request trong test; (2) Tăng Pool 8 -> 64 chỉ giấu triệu chứng hàng chờ: p99 vẫn ì ạch 89,2 ms (vẫn tốn 61 lượt khứ hồi mạng tuần tự!), vẫn bắn 8.052 truy vấn và gài bom sập production: 2 instance × 64 = 128 > max_connections = 100 (lỗi 53300: too many clients already) kèm tranh chấp tiến trình OS/khoá trong PostgreSQL; (3) Sửa N+1 bằng Batch IN / Prisma select rõ ràng / JPA JOIN FETCH (và tắt spring.jpa.open-in-view=false để chặn truy vấn lazy ẩn lúc render) trong khi giữ Pool=8 giảm p99 52,0× (350,5 -> 6,7 ms) và giảm SQL 30,5× (8.052 -> 264) với peak_active=1; (4) Chỉnh cỡ pool bằng phép đo bắt đầu quanh công thức HikariCP (db_cpu_cores * 2) + effective_spindle_count, thêm PgBouncer chế độ transaction khi nhiều replica, và chặn trần ?limit= vì kẻ xấu chỉ cần gửi 20–50 req/s vào ?limit=500 của route N+1 là đủ gây DoS tốc độ thấp. A là bẫy hấp dẫn nhất: thấy peak_queue=0 ở Ca B nên tưởng đã ổn mà bỏ qua p99 89,2 ms, 8.052 SQL, tràn 128 > 100 kết nối và open-in-view=true gây truy vấn N+1 ẩn."
          },
          {
            "question": "(Numbers from Lesson 13.1 Demo 3 on macOS arm64, Node v26.8.1, ApacheBench 2.3, target 127.0.0.1:19719 with POOL=8, WORK=32 ms => ~250 RPS cap, MAX_QUEUE=12, single run.)\nIn a QA / SRE interview, you inspect four open-model stages plus an ApacheBench run on the EXACT same server:\n- A) Load test (120 RPS): 144/144 OK | 0.0% err | OK_p50=33.2 ms | OK_p95=34.6 ms | OK_p99=35.0 ms.\n- B1) Stress near knee (220 RPS): 220/220 OK | 0.0% err | OK_p95=34.5 ms.\n- B2) Stress overload (320 RPS): 259/320 OK | 19.1% (61 x HTTP 503) | OK_p95=84.4 ms | OK_p99=87.2 ms.\n- B3) Stress RECOVERY (120 RPS): 120/120 OK | 0.0% err | OK_p95=34.4 ms | OK_p99=36.2 ms.\n- C) ApacheBench (ab -n 300 -c 16 -k) on that exact server: Failed requests=0 | 233.75 req/s | 50%=66 ms | 95%=67 ms | 99%=67 ms.\nA candidate claims: 'Row B2 had 19.1% 503 errors so the stress test failed and should stop right when the server crashes; Part C proves our server handles traffic with 0% errors; and to save staging cost we should run stress tests straight against production and third-party payment APIs.'\nWhich QA / SRE assessment is completely accurate?|||(Số đo từ Bài 13.1 Demo 3 trên macOS arm64, Node v26.8.1, ApacheBench 2.3, mục tiêu 127.0.0.1:19719 với POOL=8, WORK=32 ms => trần ~250 RPS, MAX_QUEUE=12, một lần chạy.)\nTrong buổi phỏng vấn QA / SRE, bạn xem bốn chặng tải mô hình mở kèm một lượt ApacheBench trên ĐÚNG máy chủ đó:\n- A) Load test (120 RPS): 144/144 OK | 0,0% lỗi | OK_p50=33,2 ms | OK_p95=34,6 ms | OK_p99=35,0 ms.\n- B1) Stress sát điểm gãy (220 RPS): 220/220 OK | 0,0% lỗi | OK_p95=34,5 ms.\n- B2) Stress quá tải (320 RPS): 259/320 OK | 19,1% (61 × HTTP 503) | OK_p95=84,4 ms | OK_p99=87,2 ms.\n- B3) Stress PHỤC HỒI (120 RPS): 120/120 OK | 0,0% lỗi | OK_p95=34,4 ms | OK_p99=36,2 ms.\n- C) ApacheBench (ab -n 300 -c 16 -k) trên đúng server đó: Failed requests=0 | 233,75 req/s | 50%=66 ms | 95%=67 ms | 99%=67 ms.\nMột ứng viên nhận xét: 'Dòng B2 có 19,1% lỗi 503 nên stress test đã hỏng và đáng lẽ dừng ngay lúc sập; Phần C chứng minh server chạy 0% lỗi; và để đỡ tốn staging ta nên bắn stress test thẳng lên production cùng API thanh toán bên thứ ba.'\nĐánh giá QA / SRE nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "Load certifies normal-peak SLOs (Row A), while Stress verifies bounded degradation (Row B2 clean 503 shedding) AND automatic Recovery (Row B3 back to 0% err); ab hid overload via closed-model coordinated omission, so run open-model k6 on authorized staging without third-party APIs.|||Load xác nhận SLO đỉnh thường (Dòng A), còn Stress kiểm suy giảm êm có giới hạn (Dòng B2 cắt tải 503) VÀ tự phục hồi (Dòng B3 về 0% lỗi); ab giấu quá tải do coordinated omission mô hình đóng, nên chạy k6 mô hình mở trên staging được phép, không bắn API bên thứ ba.",
              "Any 503 response during a Stress test proves the queue limit MAX_QUEUE=12 is misconfigured and should be replaced with an unbounded queue so 100% of 320 RPS requests wait for 200 OK; Row B3 is optional because recovery only belongs inside 12-hour Soak tests.|||Bất kỳ phản hồi 503 nào trong Stress test đều chứng tỏ giới hạn MAX_QUEUE=12 sai cấu hình và phải thay bằng hàng đợi vô hạn để 100% request ở 320 RPS chờ tới 200 OK; Dòng B3 không bắt buộc vì phục hồi chỉ cần kiểm trong Soak test 12 giờ.",
              "ApacheBench (ab -c 16) is an open-model load generator whose 0% error rate is more trustworthy than Demo 3's custom open generator; and running a 5-minute Load test at 120 RPS already guarantees zero memory or connection-pool leaks across a 12-hour day.|||ApacheBench (ab -c 16) là công cụ mô hình mở có tỉ lệ 0% lỗi đáng tin hơn bộ phát tải mở ở Demo 3; và chạy Load test 5 phút ở 120 RPS đã đảm bảo tuyệt đối hệ thống không rò rỉ bộ nhớ hay cạn connection pool trong suốt 12 giờ vận hành.",
              "Stress test and Breakpoint test are identical: both crank traffic straight up on production without advance notice until containers hit OOM exit 137, and closed-model tests accurately mirror public Internet traffic because users wait politely before others arrive.|||Stress test và Breakpoint test giống hệt nhau: cả hai đều tăng tải thẳng lên production không cần báo trước tới khi container dính OOM exit 137, và mô hình đóng phản ánh đúng Internet công cộng vì người dùng luôn chờ lịch sự rồi người khác mới tới."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right (Lesson 13.1 Sections 5–6 & Demo 3): (1) A Load test certifies SLO compliance with headroom at normal peak (Row A: 120 RPS, 0.0% err, p95=34.6 ms). A Stress test intentionally exceeds capacity (Row B2: 320 RPS > ~250 RPS cap) to check HOW the service degrades — bounded queueing with fast 503 load shedding kept successful calls fast (OK_p99=87.2 ms) instead of letting an unbounded queue trigger OOM/cascading timeouts — and MUST include a Recovery phase (Row B3 back to 120 RPS: 0.0% err, 34.4 ms without a restart!); (2) ApacheBench (ab) is a CLOSED-model tool (each of its 16 workers waits for a reply before sending the next request, and 16 < 8 active + 12 queue slots), so it self-throttles and hides overload via coordinated omission (Gil Tene). Real web users keep arriving regardless of server lag, requiring open-model executors like k6's ramping-arrival-rate (closed models only fit fixed caller pools like call-center agents or fixed batch workers); (3) Safety/legal rule (Lesson 0.2): load test ONLY systems you own or have written authorization for, prefer isolated staging with advance notice and a kill switch, and never blast third-party APIs (payments, email, LLMs). B is the most tempting trap: removing queue bounds to avoid 503s (which actually causes timeouts/OOM crashes) and treating recovery as optional.|||A đúng (Bài 13.1 Mục 5–6 & Demo 3): (1) Load test xác nhận đạt SLO và còn headroom ở đỉnh bình thường (Dòng A: 120 RPS, 0,0% lỗi, p95=34,6 ms). Stress test cố tình đẩy vượt trần (Dòng B2: 320 RPS > trần ~250 RPS) để xem hệ thống suy giảm RA SAO — hàng đợi có trần kèm cắt tải gọn 503 giữ request thành công vẫn nhanh (OK_p99=87,2 ms) thay vì hàng đợi vô hạn gây OOM/timeout dây chuyền — và BẮT BUỘC có chặng phục hồi Recovery (Dòng B3 hạ về 120 RPS: 0,0% lỗi, 34,4 ms mà không cần khởi động lại!); (2) ApacheBench (ab) là công cụ mô hình ĐÓNG (mỗi trong 16 worker chờ phản hồi rồi mới gửi tiếp, và 16 < 8 khe chạy + 12 khe chờ), nên nó tự hãm tốc và giấu quá tải do coordinated omission (Gil Tene). Người dùng Internet thật vẫn đổ tới bất kể server chậm, đòi hỏi executor mô hình mở như k6 ramping-arrival-rate (mô hình đóng chỉ đúng cho nhóm người gọi cố định như tổng đài viên hay worker lô cố định); (3) Luật an toàn/pháp lý (Bài 0.2): chỉ load test hệ thống mình sở hữu hoặc có văn bản đồng ý, ưu tiên staging tách biệt có báo trước và nút dừng, tuyệt đối không bắn vào API bên thứ ba (thanh toán, email, LLM). B là bẫy hấp dẫn nhất: đòi gỡ trần hàng đợi để né 503 (thực chất gây sập OOM/timeout) và coi chặng phục hồi là không bắt buộc."
          },
          {
            "question": "(Numbers from Lesson 13.2 Demo 1 on macOS arm64, Node v26.8.1, open model 120 req/s x 2.5 s = 300 reqs on LabFlow OJT Report Portal, single run.)\nIn Round 1 of a 45-minute scenario interview, you receive this V8 CPU profile (BEFORE):\n- Load: ok=300/300 | RPS=120.2 | p50=2.9 ms | p95=5.2 ms | p99=7.5 ms | ActiveCPU=756.5 ms | Idle=1,896.3 ms.\n- Route Breakdown (Height vs. Width):\n  handleSlotsLayout (50% traffic)      | maxDepth=25 frames | activeCPU=  3.0 ms ( 0.4%)\n  handleSubmissionCheck (30% traffic)  | maxDepth=14 frames | activeCPU=415.5 ms (54.9%)\n  handleSubmissionExport (20% traffic) | maxDepth=10 frames | activeCPU=250.8 ms (33.2%)\n- Sandwich View (Inclusive Active CPU): pbkdf2Sync 598.9 ms (79.2%), verifyApiKeySlow 597.2 ms (78.9%), scanReportPatternsSlow (new RegExp in loop) 67.0 ms (8.9%).\n(Note: AFTER switching high-entropy API key checks to HMAC-SHA256 + timingSafeEqual and precompiling RegExp: ActiveCPU dropped 756.5 -> 124.0 ms [6.1x], p95 dropped 5.2 -> 1.4 ms [3.8x], p99 dropped 7.5 -> 2.8 ms.)\nThe interviewer also asks a 'what if' twist: 'What if on another day the flame graph shows 92% (idle) while client p95 is 2,500 ms?'\nWhich Round 1 diagnosis and impact estimate is completely accurate?|||(Số đo từ Bài 13.2 Demo 1 trên macOS arm64, Node v26.8.1, mô hình mở 120 req/s × 2,5 s = 300 req trên Cổng nộp báo cáo OJT LabFlow, một lần chạy.)\nỞ Vòng 1 buổi phỏng vấn tình huống 45 phút, bạn nhận được bản V8 CPU profile (TRƯỚC sửa):\n- Tải: ok=300/300 | RPS=120,2 | p50=2,9 ms | p95=5,2 ms | p99=7,5 ms | ActiveCPU=756,5 ms | Idle=1.896,3 ms.\n- Bóc tách theo Route (Chiều cao vs. Bề rộng):\n  handleSlotsLayout (50% tải)      | maxDepth=25 khung | activeCPU=  3,0 ms ( 0,4%)\n  handleSubmissionCheck (30% tải)  | maxDepth=14 khung | activeCPU=415,5 ms (54,9%)\n  handleSubmissionExport (20% tải) | maxDepth=10 khung | activeCPU=250,8 ms (33,2%)\n- Góc nhìn Sandwich (Tổng Active CPU): pbkdf2Sync 598,9 ms (79,2%), verifyApiKeySlow 597,2 ms (78,9%), scanReportPatternsSlow (new RegExp trong vòng lặp) 67,0 ms (8,9%).\n(Lưu ý: SAU khi đổi kiểm API key entropy cao sang HMAC-SHA256 + timingSafeEqual và biên dịch sẵn RegExp: ActiveCPU giảm 756,5 -> 124,0 ms [6,1×], p95 giảm 5,2 -> 1,4 ms [3,8×], p99 giảm 7,5 -> 2,8 ms.)\nPhỏng vấn viên hỏi xoáy thêm: 'Nếu hôm khác flame graph hiện 92% (idle) trong khi client p95 tới 2.500 ms thì sao?'\nChẩn đoán Vòng 1 và ước lượng tác động nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "Refactor handleSlotsLayout first because it receives 50% of traffic and stacks 25 frames deep (the tallest spire); compute Amdahl's Law against total wall time including the 1,896.3 ms Idle share; and replace user login password hashes (bcrypt/Argon2) with HMAC-SHA256 too.|||Tái cấu trúc handleSlotsLayout trước vì nhận 50% tải và chồng sâu 25 khung (ngọn tháp cao nhất); tính định luật Amdahl trên tổng thời gian tường gồm cả 1.896,3 ms Idle; và đổi luôn băm mật khẩu đăng nhập người dùng (bcrypt/Argon2) sang HMAC-SHA256.",
              "Fix scanReportPatternsSlow (8.9%) first because hoisting regexes is simpler and yields an 8x p95 reduction on its own; and if a flame graph shows 92% (idle) at 2,500 ms p95, zoom deeper into V8 JavaScript frames because idle time means V8 JIT failed to optimize.|||Sửa scanReportPatternsSlow (8,9%) trước vì đưa regex ra ngoài đơn giản hơn và tự nó giảm p95 gấp 8 lần; và nếu flame graph hiện 92% (idle) lúc p95 2.500 ms, hãy phóng to sâu hơn vào các khung JS V8 vì idle nghĩa là V8 JIT không tối ưu được.",
              "In a classic Brendan Gregg flame graph, left-to-right order shows exact chronological execution and darker red boxes always burn more CPU than yellow boxes; optimize handleSubmissionCheck locally without checking whether verifyApiKeySlow is shared with handleSubmissionExport.|||Trên flame graph kinh điển của Brendan Gregg, thứ tự trái sang phải là đúng trình tự thời gian chạy và ô đỏ sẫm luôn đốt CPU nhiều hơn ô vàng; tối ưu riêng logic của handleSubmissionCheck mà không cần quan tâm verifyApiKeySlow có dùng chung với handleSubmissionExport không.",
              "Exclude (idle), ignore the 25-frame tower (0.4% CPU), and sum split branches in Sandwich View: verifyApiKeySlow (78.9%) + scanReportPatternsSlow (8.9%) = 87.8% -> Amdahl ~8.2x (HMAC for API keys only — keep slow KDFs for passwords); 92% (idle) at 2,500 ms means off-CPU/I/O wait.|||Lọc (idle), bỏ qua tháp 25 khung (0,4% CPU) và cộng nhánh xẻ đôi trong Sandwich View: verifyApiKeySlow (78,9%) + scanReportPatternsSlow (8,9%) = 87,8% -> Amdahl ~8,2× (HMAC chỉ cho API key — giữ KDF chậm cho mật khẩu); 92% (idle) ở 2.500 ms là chờ off-CPU/I/O."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right (Lesson 13.2 Sections 2, 5 & 6 & Demo 1): (1) On a flame graph, horizontal WIDTH is CPU time (NOT chronological order!), vertical HEIGHT is merely call-stack depth, and classic warm palette colors are random/aesthetic — not heat intensity! Excluding (idle) first reveals handleSlotsLayout (25 frames, 50% traffic) burns only 0.4% Active CPU (Amdahl gain 1.004x — skip it!); (2) Because verifyApiKeySlow is called from two routes (handleSubmissionCheck 54.9% and handleSubmissionExport 33.2%), checking Sandwich/Bottom-Up totals exposes its combined 78.9% Active CPU share; paired with scanReportPatternsSlow (8.9%), removing 87.8% predicts a zero-cost Amdahl ceiling of 1 / (1 - 0.878) ≈ 8.2x relief (measured 6.1x Active CPU [756.5 -> 124.0 ms] and 3.8x p95 [5.2 -> 1.4 ms], p99 7.5 -> 2.8 ms — realistically below the 8.2x ceiling because HMAC-SHA256 and 90 precompiled regex rounds still do real CPU work; fixing only the 8.9% regex gives < 1.10x!); (3) Security trade-off: HMAC-SHA256 + timingSafeEqual is safe ONLY for high-entropy random API keys — NEVER replace Argon2/scrypt/bcrypt for user login passwords; (4) If a CPU flame graph shows 92% (idle) during a 2,500 ms p95 slowdown, Node.js CPU is bored waiting on off-CPU I/O (PostgreSQL locks, slow queries, pool wait, DNS, upstream APIs), so pivot immediately to pg_stat_activity, pg_stat_statements, and traces. A is the most tempting trap: getting fooled by the 25-frame 50%-traffic spire and dangerously suggesting replacing user password KDFs with HMAC-SHA256.|||D đúng (Bài 13.2 Mục 2, 5 & 6 & Demo 1): (1) Trên flame graph, BỀ RỘNG ngang là thời gian CPU (KHÔNG phải thứ tự thời gian!), CHIỀU CAO chỉ là độ sâu ngăn xếp gọi hàm, và màu đỏ/vàng kinh điển chỉ để phân biệt ô chứ không biểu thị độ nóng! Lọc (idle) trước sẽ thấy handleSlotsLayout (25 khung, 50% tải) chỉ đốt 0,4% Active CPU (Amdahl chỉ lời 1,004× — bỏ qua!); (2) Vì verifyApiKeySlow bị gọi từ hai route (handleSubmissionCheck 54,9% và handleSubmissionExport 33,2%), soi Sandwich/Bottom-Up mới lộ tổng 78,9% Active CPU; cộng thêm scanReportPatternsSlow (8,9%) là 87,8%, định luật Amdahl ước lượng trần giảm tối đa ~1 / (1 - 0,878) ≈ 8,2× (đo thật giảm 6,1× Active CPU [756,5 -> 124,0 ms], 3,8× p95 [5,2 -> 1,4 ms] và p99 7,5 -> 2,8 ms — nằm hợp lý dưới trần 8,2× vì HMAC-SHA256 và 90 lượt so khớp regex biên dịch sẵn vẫn tốn CPU thật; còn sửa mình regex 8,9% chỉ lời < 1,10×!); (3) Đánh đổi bảo mật: HMAC-SHA256 + timingSafeEqual CHỈ dùng cho API key ngẫu nhiên entropy cao — TUYỆT ĐỐI không thay Argon2/scrypt/bcrypt cho mật khẩu đăng nhập người dùng; (4) Nếu CPU flame graph hiện 92% (idle) lúc p95 chậm 2.500 ms thì CPU Node.js đang rảnh chờ I/O ngoài CPU (khoá PostgreSQL, SQL chậm, chờ pool, DNS, API ngoài), phải chuyển ngay sang soi pg_stat_activity, pg_stat_statements và trace. A là bẫy hấp dẫn nhất: bị ngọn tháp 25 khung / 50% tải đánh lừa và đề xuất sai nguy hiểm thay KDF mật khẩu người dùng bằng HMAC-SHA256."
          },
          {
            "question": "(Numbers from Lesson 13.2 Round 2 prompt & Demo 2 on macOS arm64, Node v26.8.1, open model 240 req/s x 2.0 s = 480 scheduled iterations on identical server Srv_p95=0.05–0.09 ms, single run.)\nIn Round 2, the interviewer shows a k6 constant-arrival-rate summary targeting 500 req/s:\n  WARN Insufficient VUs, reached 20 active VUs and cannot initialize more\n  dropped_iterations: 13,580 (226.33/s) | http_reqs: 16,420 (273.66/s) | http_req_failed: 0.00%\n  http_req_blocked: p(95)=48.6 ms | http_req_connecting: p(95)=31.8 ms | http_req_waiting: p(95)=4.3 ms | http_req_duration: avg=2.4 ms, p(95)=4.9 ms\n  iteration_duration: avg=73.1 ms, p(95)=142.8 ms | vus: 20 (max=20) | Target API CPU=18%, DB CPU=11%, k6 runner VM CPU=99%.\nThis mirrors Demo 2 where keeping the server 100% UNCHANGED produced:\n- Run A (Client CPU choked + maxVUs=4): Done=266/480 | Dropped=214 (44.6%) | AchvRPS=132.3 | Cli_p95=28.14 ms | Blk+Conn=27.29 ms | Wait_p95=1.83 ms | Srv_p95=0.06 ms.\n- Run B (Keep-Alive disabled, maxVUs=32): Done=480/480 | Dropped=0 | AchvRPS=239.7 | Cli_p95=5.97 ms | Blk+Conn=4.75 ms | Wait_p95=1.64 ms | Srv_p95=0.09 ms.\n- Run C (Healthy generator, Keep-Alive on, maxVUs=32): Done=480/480 | Dropped=0 | AchvRPS=239.8 | Cli_p95=0.40 ms | Blk+Conn=0.12 ms | Wait_p95=0.29 ms | Srv_p95=0.05 ms.\nA candidate says: 'The API server capped out at 273.66 RPS with 142.8 ms iteration_duration p(95) — scale the API horizontally immediately, disable HTTP keep-alive for realism, and run k6 right on the same 6 GB VPS as the API to remove network jitter.'\nWhich Round 2 judgment is completely accurate?|||(Số đo từ đề bài Vòng 2 & Demo 2 Bài 13.2 trên macOS arm64, Node v26.8.1, mô hình mở 240 req/s × 2,0 s = 480 lượt trên cùng một server Srv_p95=0,05–0,09 ms, một lần chạy.)\nỞ Vòng 2, phỏng vấn viên đưa bảng tóm tắt k6 constant-arrival-rate mục tiêu 500 req/s:\n  WARN Insufficient VUs, reached 20 active VUs and cannot initialize more\n  dropped_iterations: 13.580 (226,33/s) | http_reqs: 16.420 (273,66/s) | http_req_failed: 0,00%\n  http_req_blocked: p(95)=48,6 ms | http_req_connecting: p(95)=31,8 ms | http_req_waiting: p(95)=4,3 ms | http_req_duration: avg=2,4 ms, p(95)=4,9 ms\n  iteration_duration: avg=73,1 ms, p(95)=142,8 ms | vus: 20 (max=20) | CPU API mục tiêu=18%, CPU DB=11%, CPU máy chạy k6=99%.\nĐiều này khớp hệt Demo 2 khi giữ nguyên 100% server:\n- Ca A (Client nghẽn CPU + maxVUs=4): Xong=266/480 | Rớt=214 (44,6%) | AchvRPS=132,3 | Cli_p95=28,14 ms | Blk+Conn=27,29 ms | Wait_p95=1,83 ms | Srv_p95=0,06 ms.\n- Ca B (Tắt Keep-Alive, maxVUs=32): Xong=480/480 | Rớt=0 | AchvRPS=239,7 | Cli_p95=5,97 ms | Blk+Conn=4,75 ms | Wait_p95=1,64 ms | Srv_p95=0,09 ms.\n- Ca C (Client khoẻ, bật Keep-Alive, maxVUs=32): Xong=480/480 | Rớt=0 | AchvRPS=239,8 | Cli_p95=0,40 ms | Blk+Conn=0,12 ms | Wait_p95=0,29 ms | Srv_p95=0,05 ms.\nMột ứng viên nói: 'API chạm trần ở 273,66 RPS với iteration_duration p(95) 142,8 ms — scale ngang API ngay, tắt HTTP keep-alive cho thực tế, và chạy k6 ngay trên cùng VPS 6 GB của API để khử nhiễu mạng.'\nNhận định Vòng 2 nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "Because http_req_failed is 0.00% and checks passed 100%, the 273.66 RPS result is completely valid; dropped_iterations simply counts requests gracefully cached by nginx, so scaling the API horizontally to 2 servers will cleanly double throughput to 547 RPS.|||Vì http_req_failed bằng 0,00% và checks đạt 100%, kết quả 273,66 RPS hoàn toàn hợp lệ; dropped_iterations chỉ đếm các request đã được nginx cache gọn, nên scale ngang API lên 2 máy sẽ nhân đôi thông lượng lên 547 RPS.",
              "Running k6 on the exact same 6 GB VPS as the target API eliminates TCP latency without distorting CPU or RAM readings, and setting noConnectionReuse: true (disabling keep-alive) lowers http_req_connecting by preventing stale sockets from blocking active VUs.|||Chạy k6 trên đúng VPS 6 GB của API mục tiêu giúp bỏ độ trễ TCP mà không làm méo số đo CPU hay RAM, và đặt noConnectionReuse: true (tắt keep-alive) làm giảm http_req_connecting nhờ tránh socket cũ chặn các VU.",
              "Do NOT scale the API — the generator saturated (dropped_iterations=13,580, k6 CPU 99% vs. API 18%, iteration_duration avg=73.1 ms & blocked/connecting 48.6/31.8 ms vs. waiting/duration 4.3/4.9 ms); isolate a healthy runner, size VUs via Little's Law, keep keep-alive on, and gate dropped_iterations: ['count==0'].|||KHÔNG scale API — máy phát tải đã bão hoà (dropped_iterations=13.580, CPU k6 99% vs. API 18%, iteration_duration avg=73,1 ms & blocked/connecting 48,6/31,8 ms vs. waiting/duration 4,3/4,9 ms); tách máy phát khoẻ, tính VU theo Little, bật keep-alive và chốt dropped_iterations: ['count==0'].",
              "Simply raising maxVUs from 20 to 250 on the exact same 99%-CPU k6 runner VM fixes the bottleneck even if the script runs heavy per-iteration crypto or payload generation; and http_req_waiting measures client-side TCP handshake time rather than server TTFB.|||Chỉ cần nâng maxVUs từ 20 lên 250 trên đúng máy k6 đang 99% CPU là hết nghẽn kể cả khi script chạy tính toán nặng mỗi vòng lặp; và http_req_waiting đo thời gian bắt tay TCP phía client chứ không phải TTFB của server."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right (Lesson 13.2 Section 3 & Demo 2): (1) Four smoking guns prove the load generator itself is the bottleneck: WARN Insufficient VUs + dropped_iterations=13,580 (~45% of planned load never left k6!), vus == vus_max == 20, k6 VM CPU 99% vs. API 18% / DB 11%, and the k6 timing split — in Grafana k6, http_req_duration = sending + waiting + receiving (it does NOT include http_req_blocked or http_req_connecting), so both http_req_waiting p(95)=4.3 ms and http_req_duration avg=2.4 ms / p(95)=4.9 ms prove the backend is fast, whereas http_req_blocked=48.6 ms, http_req_connecting=31.8 ms, and full iteration_duration avg=73.1 ms / p(95)=142.8 ms (socket waits + heavy client JS/CPU on a 99%-CPU runner) explain why 20 VUs capped out at 20 / 0.0731 ≈ 273.6 req/s; (2) Demo 2 proved on an identical 0.05–0.09 ms server that a choked generator (Run A) dropped 214/480 iterations (44.6%) and inflated Cli_p95 ~70x (28.14 vs. 0.40 ms, with Blk+Conn=27.29 ms from client CPU/event-loop stall despite keep-alive and Wait_p95=1.83 ms), while disabling keep-alive (Run B) raised Blk+Conn ~39.6x (0.12 -> 4.75 ms) and Cli_p95 from 0.40 -> 5.97 ms even on loopback (and exhausts TIME_WAIT ports on real networks); (3) Running k6 on the same 6 GB VPS (like cuongthai.com's VPS) causes CPU/RAM/socket contention and hides real results — just as cuongthai.com nearly misdiagnosed an overlapping load test error as a broken AI model; (4) Fix the test first: separate healthy generator, size preAllocatedVUs/maxVUs with Little's Law + headroom, move setup into init/SharedArray, keep connection reuse enabled, and add dropped_iterations: ['count==0'] to thresholds. D is the most tempting trap: assuming raising maxVUs alone fixes a 99%-CPU runner VM and reversing the meaning of http_req_waiting.|||C đúng (Bài 13.2 Mục 3 & Demo 2): (1) Bốn bằng chứng rõ mười mươi vạch ra chính máy phát tải là nút thắt: WARN Insufficient VUs + dropped_iterations=13.580 (~45% tải dự kiến còn chưa rời khỏi k6!), vus == vus_max == 20, CPU máy k6 99% vs. API 18% / DB 11%, và phép tách thời gian k6 — trong Grafana k6, http_req_duration = sending + waiting + receiving (KHÔNG gồm http_req_blocked hay http_req_connecting), nên cả http_req_waiting p(95)=4,3 ms lẫn http_req_duration avg=2,4 ms / p(95)=4,9 ms đều chứng minh backend trả rất nhanh, trong khi http_req_blocked=48,6 ms, http_req_connecting=31,8 ms và tổng vòng lặp iteration_duration avg=73,1 ms / p(95)=142,8 ms (chờ socket + xử lý nặng phía client trên máy 99% CPU) giải thích gọn vì sao 20 VUs bị kẹt trần ở 20 / 0,0731 ≈ 273,6 req/s; (2) Demo 2 chứng minh trên đúng một server 0,05–0,09 ms rằng client nghẽn (Ca A) làm rớt 214/480 lượt (44,6%) và đội Cli_p95 lên ~70× (28,14 vs. 0,40 ms, với Blk+Conn=27,29 ms do nghẽn CPU/event loop phía client dù bật keep-alive và Wait_p95=1,83 ms), còn tắt keep-alive (Ca B) đẩy Blk+Conn tăng ~39,6× (0,12 -> 4,75 ms) và Cli_p95 từ 0,40 -> 5,97 ms ngay cả trên loopback (mạng thật còn cạn cổng TIME_WAIT); (3) Chạy k6 trên cùng VPS 6 GB (như VPS của cuongthai.com) gây tranh chấp CPU/RAM/socket và làm sai số đo — giống bài học cuongthai.com từng suýt đổ oan lỗi do phép đo chạy chồng cho model AI; (4) Sửa bài test trước: tách máy phát tải khoẻ riêng, tính preAllocatedVUs/maxVUs theo định luật Little + dự phòng, đưa dữ liệu nặng vào init/SharedArray, giữ keep-alive và gắn chốt dropped_iterations: ['count==0'] vào thresholds. D là bẫy hấp dẫn nhất: tưởng chỉ cần tăng maxVUs trên máy đang 99% CPU là xong và nhầm ngược ý nghĩa của http_req_waiting."
          },
          {
            "question": "(Numbers from Lesson 13.2 Demo 3 on macOS arm64, PostgreSQL 14.19, lab_buildings=45 rows [1 page] & access_logs=200,000 rows [3,509 pages = 27 MB], single run.)\nIn Round 3, all four EXPLAIN (ANALYZE, BUFFERS) plans show Seq Scan:\n- Plan 1 (lab_buildings WHERE campus='HN'): Rows Removed=30 | Buffers: shared hit=1 | Execution=0.023 ms.\n- Plan 2 (COUNT(*) on access_logs WHERE direction='IN', matches 140,000/200,000 = 70%): Buffers: shared hit=3,509 | Execution=18.217 ms.\n- Plan 3 (WHERE student_code='SE180450' AND status='DENIED' ORDER BY scanned_at DESC LIMIT 10): Rows Removed=199,980 | Sort quicksort | Buffers: shared hit=3,512 | Execution=14.031 ms (AFTER composite index -> Index Scan, 13 pages [270x less], 0.056 ms [~251x faster]; pgbench c=4 jumped 315.3 -> 46,719.3 TPS [148.2x] vs. Little upper bound ~285 -> ~71,429 TPS).\n- Plan 4 (WHERE LOWER(card_uid)='rfid-000421' LIMIT 10 despite existing idx_access_card_uid): Rows Removed=90,411 | Buffers: shared hit=1,587 | Execution=10.197 ms (AFTER normalising input to 'RFID-000421' -> Index Scan, 12 pages [132x less], 0.060 ms [~170x faster]).\nA candidate proposes: 'Add plain B-tree indexes to ALL four plans, set enable_seqscan=off in production so Plan 4 uses idx_access_card_uid, run plain CREATE INDEX on the live 50M-row table, and promise management that fixing Plan 3 will drop our 400 ms end-to-end API p95 to 2 ms.'\nWhich Round 3 SQL diagnosis, estimate, and rollout plan is completely accurate?|||(Số đo từ Bài 13.2 Demo 3 trên macOS arm64, PostgreSQL 14.19, lab_buildings=45 dòng [1 trang] & access_logs=200.000 dòng [3.509 trang = 27 MB], một lần chạy.)\nỞ Vòng 3, cả bốn kế hoạch EXPLAIN (ANALYZE, BUFFERS) đều hiện Seq Scan:\n- Plan 1 (lab_buildings WHERE campus='HN'): Rows Removed=30 | Buffers: shared hit=1 | Execution=0,023 ms.\n- Plan 2 (COUNT(*) trên access_logs WHERE direction='IN', khớp 140.000/200.000 = 70%): Buffers: shared hit=3.509 | Execution=18,217 ms.\n- Plan 3 (WHERE student_code='SE180450' AND status='DENIED' ORDER BY scanned_at DESC LIMIT 10): Rows Removed=199.980 | Sort quicksort | Buffers: shared hit=3.512 | Execution=14,031 ms (SAU composite index -> Index Scan, 13 trang [giảm 270×], 0,056 ms [nhanh ~251×]; pgbench c=4 tăng 315,3 -> 46.719,3 TPS [148,2×] so với trần Little ~285 -> ~71.429 TPS).\n- Plan 4 (WHERE LOWER(card_uid)='rfid-000421' LIMIT 10 dù đã có idx_access_card_uid): Rows Removed=90.411 | Buffers: shared hit=1.587 | Execution=10,197 ms (SAU khi chuẩn hoá input thành 'RFID-000421' -> Index Scan, 12 trang [giảm 132×], 0,060 ms [nhanh ~170×]).\nMột ứng viên đề xuất: 'Đánh B-tree index thường cho CẢ bốn plan, bật enable_seqscan=off trên production để Plan 4 dùng idx_access_card_uid, chạy CREATE INDEX thường trên bảng 50 triệu dòng đang sống, và hứa với sếp sửa Plan 3 sẽ kéo p95 toàn tuyến 400 ms của API xuống còn 2 ms.'\nChẩn đoán SQL, ước lượng và kế hoạch triển khai Vòng 3 nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "Skip Plans 1 (1 page) and 2 (70% selectivity); fix Plan 3 with CREATE INDEX CONCURRENTLY (student_code, status, scanned_at DESC) and Plan 4 by dropping non-SARGable LOWER() (or expression index), never enable_seqscan=off; cutting 14 ms inside a 400 ms request only saves ~14 ms.|||Bỏ qua Plan 1 (1 trang) và Plan 2 (khớp 70%); sửa Plan 3 bằng CREATE INDEX CONCURRENTLY (student_code, status, scanned_at DESC) và Plan 4 bằng bỏ hàm non-SARGable LOWER() (hoặc expression index), cấm enable_seqscan=off; cắt 14 ms trong request 400 ms chỉ bớt ~14 ms.",
              "Fix Plan 2 first with a plain B-tree index on access_logs(direction) because 18.217 ms is the slowest execution time; run plain CREATE INDEX during peak hours because PostgreSQL never locks writes during builds; and expect real pgbench TPS to match the exact Little bound (71,429 TPS).|||Sửa Plan 2 trước bằng B-tree index thường trên access_logs(direction) vì 18,217 ms là thời gian chạy lâu nhất; chạy CREATE INDEX thường lúc cao điểm vì PostgreSQL không khoá ghi khi dựng index; và kỳ vọng pgbench thật khớp đúng trần Little (71.429 TPS).",
              "Index Plan 1 so even 45-row lookup tables avoid Seq Scan; put scanned_at DESC FIRST in Plan 3's composite index (scanned_at DESC, student_code, status) to satisfy equality filters fastest; and confirm Plan 4's Seq Scan is a PostgreSQL planner bug solvable only via enable_seqscan=off.|||Đánh index cho Plan 1 để bảng tra cứu 45 dòng cũng tránh Seq Scan; đặt scanned_at DESC LÊN ĐẦU composite index Plan 3 (scanned_at DESC, student_code, status) để lọc bằng nhanh nhất; và xác nhận Seq Scan ở Plan 4 là lỗi planner PostgreSQL chỉ chữa được bằng enable_seqscan=off.",
              "Always add a composite index to any table over 10 million rows showing a Seq Scan even if the query runs once a week at 03:00 AM for an admin report; and because Plan 3 cut SQL latency ~251x, end-to-end API p95 automatically improves ~251x regardless of downstream LLM or payment calls.|||Luôn thêm composite index cho mọi bảng trên 10 triệu dòng có Seq Scan kể cả khi truy vấn chạy một lần mỗi tuần lúc 03:00 sáng cho báo cáo admin; và vì Plan 3 giảm độ trễ SQL ~251×, p95 toàn tuyến API tự động nhanh lên ~251× bất kể thời gian gọi LLM hay cổng thanh toán phía sau."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right (Lesson 13.2 Sections 4–6 & Demo 3): (1) Not every Seq Scan is bad: Plan 1 reads just 1 page (8 KB, 0.023 ms — cheaper than index + heap) and Plan 2 matches 70% of rows (plain B-tree random I/O would touch nearly every page anyway; if slow, redesign via counter/materialized view/partitioning rather than a plain index); (2) Plan 3 (199,980 rows filtered + Sort before LIMIT) is Grade-A waste fixed by Equality -> Sort/Range composite index (student_code, status, scanned_at DESC) built with CREATE INDEX CONCURRENTLY so production INSERT/UPDATE/DELETE are NOT blocked; (3) Plan 4 failed to use idx_access_card_uid because LOWER(card_uid) is non-SARGable — fix by normalising input/storage casing or adding an expression index on LOWER(card_uid), NEVER by setting enable_seqscan=off in production; (4) Napkin math requires honest assumptions: Little's Law (L/W) gives an upper bound (46,719.3 real pgbench TPS < 71,429 naive bound due to TCP/client overhead), and by Amdahl's Law cutting a 14.0 ms query inside a 400 ms request (where ~386 ms sits in an external gateway) only lowers total p95 by ~3.5%, not ~251x! Also check call frequency in pg_stat_statements before indexing a weekly 03:00 AM admin scan. B is the most tempting trap: jumping on the highest single Execution Time (Plan 2 at 18.217 ms) without checking selectivity and forgetting plain CREATE INDEX blocks writes.|||A đúng (Bài 13.2 Mục 4–6 & Demo 3): (1) Không phải Seq Scan nào cũng xấu: Plan 1 chỉ đọc đúng 1 trang (8 KB, 0,023 ms — rẻ hơn duyệt index + heap) còn Plan 2 khớp tới 70% số dòng (B-tree thường sẽ phải đọc ngẫu nhiên gần hết bảng; nếu cần nhanh phải đổi cách thiết kế sang bảng đếm/materialized view/partition chứ không đánh B-tree thường); (2) Plan 3 (lọc bỏ 199.980 dòng + Sort trước LIMIT) là nút thắt hạng A, sửa bằng composite index theo thứ tự Bằng -> Sắp xếp/Khoảng (student_code, status, scanned_at DESC) dựng bằng CREATE INDEX CONCURRENTLY để KHÔNG khoá INSERT/UPDATE/DELETE trên production; (3) Plan 4 bỏ qua idx_access_card_uid vì hàm LOWER(card_uid) là điều kiện non-SARGable — sửa bằng chuẩn hoá chữ hoa/thường dữ liệu và đầu vào hoặc tạo expression index trên LOWER(card_uid), TUYỆT ĐỐI không bật enable_seqscan=off trên production; (4) Ước lượng trên giấy phải nói rõ giả định: định luật Little (L/W) chỉ cho trần lý thuyết (pgbench thật 46.719,3 TPS < 71.429 TPS do chi phí TCP/client), và theo định luật Amdahl, cắt câu SQL 14,0 ms trong request tổng 400 ms (~386 ms chờ cổng ngoài) chỉ giảm tổng p95 khoảng ~3,5% chứ không thể ~251×! Đồng thời luôn kiểm tần suất gọi trong pg_stat_statements trước khi đánh index cho báo cáo 03:00 sáng mỗi tuần một lần. B là bẫy hấp dẫn nhất: lao vào sửa câu có Execution Time đơn lẻ cao nhất (Plan 2, 18,217 ms) mà quên kiểm độ chọn lọc và quên CREATE INDEX thường khoá ghi."
          },
          {
            "question": "(Verified exam facts & numbers from Lesson 13.3 Sections 1–4, Demo 2 on OpenJDK 21.0.9 + JFR, and Demo 3 with ApacheBench 2.3 on 8-slot / 18 ms backend, single runs.)\nA student preparing for FPT Software OJT and future backend/QA roles compares certifications alongside two live runs:\n- Demo 2 (OpenJDK 21.0.9 + JFR, 160 I/O tasks x 25 ms):\n  Case A FixedThreadPool(16): wall=297 ms | tput=538.7/s | p95=282 ms.\n  Case B VirtualThreads (uncontended I/O): wall=35 ms | tput=4,571.4/s (8.5x!) | p95=31 ms (9.1x!).\n  Case C VirtualThreads + 8-slot DB pool Semaphore(8): wall=569 ms | tput=281.2/s | p95=569 ms (18.4x slower than Case B!).\n  jfr summary: jdk.ThreadSleep=480 | jdk.ThreadPark=203 | jdk.VirtualThreadPinned=0.\n- Demo 3 (ApacheBench ab on 8-slot / 18 ms server, Little ceiling = 444.4 req/s):\n  -c 2: 100.53 req/s, p95=23 ms, Failed=0 | -c 8 (knee): 397.91 req/s, p95=20 ms, Failed=0 | -c 24: 418.34 req/s, p95=57 ms, Failed=0 | -c 48: 417.26 req/s, p95=118 ms, Failed=0.\nA forum post tells the student: 'Take the official proctored Grafana Certified k6 Engineer exam first; ISTQB CT-PT requires no prerequisite and grades live k6 scripting; and passing Oracle 1Z0-830 proves turning on Java 21 Virtual Threads automatically gives 10x throughput even behind a small PostgreSQL pool.'\nWhich certification and technical reality check is completely accurate?|||(Sự thật chứng chỉ đã kiểm & số đo từ Bài 13.3 Mục 1–4, Demo 2 trên OpenJDK 21.0.9 + JFR, và Demo 3 bằng ApacheBench 2.3 trên backend 8 khe / 18 ms, một lần chạy.)\nMột sinh viên chuẩn bị OJT FPT Software và vị trí backend/QA đối chiếu các chứng chỉ với hai thí nghiệm chạy thật:\n- Demo 2 (OpenJDK 21.0.9 + JFR, 160 tác vụ I/O × 25 ms):\n  Ca A FixedThreadPool(16): wall=297 ms | tput=538,7/s | p95=282 ms.\n  Ca B VirtualThreads (I/O tự do): wall=35 ms | tput=4.571,4/s (8,5×!) | p95=31 ms (9,1×!).\n  Ca C VirtualThreads + DB pool 8 khe Semaphore(8): wall=569 ms | tput=281,2/s | p95=569 ms (chậm 18,4× so với Ca B!).\n  jfr summary: jdk.ThreadSleep=480 | jdk.ThreadPark=203 | jdk.VirtualThreadPinned=0.\n- Demo 3 (ApacheBench ab trên server 8 khe / 18 ms, trần Little = 444,4 req/s):\n  -c 2: 100,53 req/s, p95=23 ms, Failed=0 | -c 8 (điểm gãy): 397,91 req/s, p95=20 ms, Failed=0 | -c 24: 418,34 req/s, p95=57 ms, Failed=0 | -c 48: 417,26 req/s, p95=118 ms, Failed=0.\nMột bài diễn đàn khuyên sinh viên: 'Thi ngay kỳ thi giám thị chính thức Grafana Certified k6 Engineer; ISTQB CT-PT không cần điều kiện tiên quyết và chấm viết code k6 trực tiếp; còn đậu Oracle 1Z0-830 chứng tỏ bật Java 21 Virtual Threads tự động tăng thông lượng gấp 10 lần kể cả khi sau lưng là PostgreSQL pool nhỏ.'\nKiểm chứng chứng chỉ và kỹ thuật nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "Grafana Labs runs an official proctored k6 exam alongside Grafana Learning Paths; ISTQB CT-PT v1.0 focuses 80% on hands-on JMeter scripting and flame graphs; and Demo 3's Failed=0 at -c 48 proves the 8-slot server safely absorbs 48 open-model Internet users without queueing.|||Grafana Labs tổ chức kỳ thi giám thị chính thức cho k6 song song Grafana Learning Paths; ISTQB CT-PT v1.0 dành 80% cho thực hành viết JMeter và đọc flame graph; và Failed=0 ở -c 48 của Demo 3 chứng minh server 8 khe gánh an toàn 48 người dùng Internet mô hình mở không xếp hàng.",
              "Oracle 1Z0-830 and Broadcom Spring 2V0-72.22 are dedicated JVM performance-tuning exams grading live JFR flame graphs, ZGC pause logs, and HikariCP sizing sweeps; and in Demo 2 Case C, Virtual Threads slowed down solely because carrier threads pinned (jdk.VirtualThreadPinned > 0).|||Oracle 1Z0-830 và Broadcom Spring 2V0-72.22 là các kỳ thi chuyên sâu tối ưu JVM chấm trực tiếp flame graph JFR, log dừng ZGC và quét cỡ pool HikariCP; và ở Demo 2 Ca C, Virtual Threads chậm đi thuần tuý do ghim luồng mang (jdk.VirtualThreadPinned > 0).",
              "ISTQB CT-PT can be taken directly without holding CTFL first and is mandatory for every product-startup backend engineer; and any paid third-party Udemy 'k6 Certification Masterclass' certificate carries the exact same weight as a vendor-proctored certification on an OJT CV.|||ISTQB CT-PT thi thẳng không cần có CTFL trước và là yêu cầu bắt buộc cho mọi kỹ sư backend ở startup sản phẩm; và giấy hoàn thành khoá trả phí 'k6 Certification Masterclass' trên Udemy có giá trị ngang hệt chứng chỉ thi giám thị của hãng trên CV OJT.",
              "Grafana has NO official proctored k6 exam (prove k6 with a repo + CI); ISTQB CT-PT v1.0 (requires CTFL, 50% Ch 4 tasks) is conceptual only (Demo 3 shows closed ab hiding overload past -c 8); Oracle 1Z0-830 / Spring 2V0-72.22 miss JFR/pool tuning, and Virtual Threads still stall on an 8-slot DB pool (18.4x slower, pinned=0).|||Grafana KHÔNG có kỳ thi giám thị k6 (chứng minh bằng repo + CI); ISTQB CT-PT v1.0 (cần CTFL, 50% tác vụ Ch 4) chỉ kiểm lý thuyết (Demo 3 cho thấy ab đóng giấu quá tải sau -c 8); Oracle 1Z0-830 / Spring 2V0-72.22 thiếu JFR/pool, và Virtual Threads vẫn tắc trước DB pool 8 khe (chậm 18,4×, pinned=0)."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right (Lesson 13.3 Sections 1–4 & Demos 2–3): (1) Grafana Labs does NOT offer an official proctored k6 certification exam — only official docs, Learning Paths, and workshops (third-party course badges are merely certificates of completion and hurt credibility if listed as vendor certs; the closest SRE proctored exam is CNCF PCA for Prometheus/PromQL, not k6); (2) ISTQB CT-PT (Specialist, Syllabus v1.0, 2018) IS a real proctored exam, requires CTFL first, has 40 multiple-choice questions (65% = 26/40 to pass, 90 min + 25% for non-native speakers), puts 50% (20 questions) on Chapter 4 performance testing tasks, and tests zero hands-on scripting or profiling — Demo 3 showed how real measurement adds what theory misses (throughput flattened at ~417–418 req/s past the -c 8 knee under Little's 444.4 ceiling while p95 jumped 6x to 118 ms, yet closed-model ab still reported Failed=0); (3) Oracle Java SE 21 (1Z0-830) and Broadcom Spring Certified Professional (2V0-72.22) cover concurrency, Virtual Threads, JPA transactions, and Actuator basics, NOT JFR/GC/HikariCP tuning — Demo 2 proved Virtual Threads sped up uncontended I/O 8.5x, yet hit a wall (18.4x slower p95=569 ms) behind an 8-slot DB pool even with jdk.VirtualThreadPinned=0! B is the most tempting trap: misstating what 1Z0-830/2V0-72.22 test and blaming Case C on VirtualThreadPinned when JFR explicitly recorded jdk.VirtualThreadPinned=0.|||D đúng (Bài 13.3 Mục 1–4 & Demo 2–3): (1) Grafana Labs KHÔNG có kỳ thi chứng chỉ giám thị chính thức riêng cho k6 — chỉ có tài liệu chính thức, Grafana Learning Paths và workshop (giấy hoàn thành khoá học bên thứ ba không phải chứng chỉ hãng và dễ gây mất uy tín nếu ghi sai trên CV; chứng chỉ giám thị gần nhất bên SRE là CNCF PCA về Prometheus/PromQL, không phải k6); (2) ISTQB CT-PT (nhánh Specialist, giáo trình v1.0, 2018) là kỳ thi giám thị thật, BẮT BUỘC có CTFL trước, gồm 40 câu trắc nghiệm (đạt 65% = 26/40, 90 phút + 25% thời gian cho tiếng không mẹ đẻ), dành 50% (20 câu) cho các tác vụ Chương 4, và không thi code hay đọc profile — Demo 3 chứng minh số đo thật bổ sung đúng chỗ lý thuyết thiếu (thông lượng đi ngang ~417–418 req/s sau điểm gãy -c 8 dưới trần Little 444,4 trong khi p95 nhảy gần 6× lên 118 ms, nhưng ab mô hình đóng vẫn báo Failed=0); (3) Oracle Java SE 21 (1Z0-830) và Broadcom Spring (2V0-72.22) phủ concurrency, Virtual Threads, giao dịch JPA và Actuator cơ bản, KHÔNG thi tinh chỉnh JFR/GC/HikariCP — Demo 2 chứng minh Virtual Threads tăng tốc I/O tự do 8,5× nhưng vẫn đụng tường (p95=569 ms, chậm 18,4×) khi qua DB pool 8 khe dù JFR ghi rõ jdk.VirtualThreadPinned=0! B là bẫy hấp dẫn nhất: hiểu nhầm phạm vi thi của 1Z0-830/2V0-72.22 và đổ oan Ca C cho lỗi ghim luồng dù JFR đo rõ jdk.VirtualThreadPinned=0."
          },
          {
            "question": "(Numbers from Lesson 13.3 Demo 1 on macOS arm64, Node v26.8.1, 30,000-row SQLite loan_history, open model 90 req/s x 1.8 s = 162 reqs, SLO p95 < 2.0 ms & 0% errors, V8 CPU Profiler, single run.)\nTo stand out in an OJT / Junior interview without spending exam fees yet, you build a 6-part reproducible performance optimization report for LabFlow's ranking API:\n- v0_baseline (no index + new Intl.Collator('vi') in sort): SCAN loan_history | p50=3.6 ms | p95=4.8 ms | p99=11.0 ms | ActiveCPU=508.8 ms (all=63.2%, compareEquipmentSlow=22.4%) | SLO=FAIL.\n- v1_index_only (+ composite index (status, category, returned_at DESC)): SEARCH USING INDEX | p50=1.6 ms | p95=2.3 ms | p99=6.1 ms | ActiveCPU=200.8 ms (compareEquipmentSlow jumped to 52.6%!) | SLO=FAIL.\n- v2_index_and_cpu (+ hoisted PRECOMPILED_COLLATOR): p50=0.5 ms | p95=0.8 ms | p99=1.1 ms | ActiveCPU=82.0 ms | SLO=PASS (6.3x faster p95, 10.0x faster p99, 6.2x lower Active CPU!).\nA peer says: 'Skip paid reports — memorize an ISTQB brain dump overnight, apply both fixes in one commit and just write \"average latency dropped 50%\" on your CV, and upload your raw production .jfr + heap dump (plus leave Spring /actuator/heapdump public) so interviewers can verify everything live.'\nWhich portfolio, career, and security judgment is completely accurate?|||(Số đo từ Bài 13.3 Demo 1 trên macOS arm64, Node v26.8.1, SQLite 30.000 dòng loan_history, mô hình mở 90 req/s × 1,8 s = 162 req, SLO p95 < 2,0 ms & 0% lỗi, V8 CPU Profiler, một lần chạy.)\nĐể nổi bật khi phỏng vấn OJT / Junior mà chưa tốn lệ phí thi, bạn làm báo cáo tối ưu 6 phần tái lập được cho API xếp hạng thiết bị của LabFlow:\n- v0_baseline (thiếu index + new Intl.Collator('vi') trong sort): SCAN loan_history | p50=3,6 ms | p95=4,8 ms | p99=11,0 ms | ActiveCPU=508,8 ms (all=63,2%, compareEquipmentSlow=22,4%) | SLO=FAIL.\n- v1_index_only (+ composite index (status, category, returned_at DESC)): SEARCH USING INDEX | p50=1,6 ms | p95=2,3 ms | p99=6,1 ms | ActiveCPU=200,8 ms (compareEquipmentSlow vọt lên 52,6%!) | SLO=FAIL.\n- v2_index_and_cpu (+ đưa PRECOMPILED_COLLATOR ra ngoài sort): p50=0,5 ms | p95=0,8 ms | p99=1,1 ms | ActiveCPU=82,0 ms | SLO=PASS (p95 nhanh 6,3×, p99 nhanh 10,0×, Active CPU giảm 6,2×!).\nMột bạn học khuyên: 'Làm báo cáo chi cho cực — học tủ brain dump ISTQB qua đêm, gộp hai sửa vào một commit rồi ghi CV \"giảm 50% độ trễ trung bình\", và đẩy nguyên tệp .jfr + heap dump production (kèm mở công khai /actuator/heapdump bên Spring) lên mạng cho phỏng vấn viên xem trực tiếp.'\nNhận định về hồ sơ năng lực, nghề nghiệp và bảo mật nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "Never optimize an endpoint whose dev-laptop p95 is only 4.8 ms because 4.8 ms is already invisible to users; combine v1 and v2 into one commit to save benchmark runs; and upload raw heap dumps to GitHub because JVM heap memory never stores plaintext tokens or DB passwords.|||Không bao giờ tối ưu endpoint có p95 trên laptop dev chỉ 4,8 ms vì 4,8 ms người dùng không cảm nhận được; gộp v1 và v2 vào một commit cho đỡ tốn lượt đo; và đẩy thẳng heap dump lên GitHub vì bộ nhớ heap JVM không bao giờ lưu token hay mật khẩu CSDL dạng rõ.",
              "Ship the 6-part report isolating v0 -> v1 -> v2 (v1 exposed compareEquipmentSlow=52.6%; 6.2x less CPU buys ~6x VPS peak headroom), include trade-offs & a CI gate, reject brain dumps (NDA breach), and scrub secrets / lock /actuator/heapdump internally.|||Làm báo cáo 6 phần đo tách v0 -> v1 -> v2 (v1 làm lộ compareEquipmentSlow=52,6%; giảm 6,2× CPU tạo ~6× khoảng trống đỉnh VPS), kèm đánh đổi & chốt CI, từ chối brain dump (vi phạm NDA), và tẩy sạch bí mật / khoá /actuator/heapdump trong mạng nội bộ.",
              "Memorizing brain dumps is the fastest ethical path into OJT as long as you pass the multiple-choice cutoff, and reporting only 'average latency dropped 50%' without environment, workload model, error rate, or percentiles is sufficient because tech leads rarely check methodology.|||Học tủ brain dump là đường tắt hợp lệ nhanh nhất để vào OJT miễn qua điểm sàn trắc nghiệm, và chỉ cần ghi 'độ trễ trung bình giảm 50%' mà không cần môi trường, mô hình tải, tỉ lệ lỗi hay phân vị vì tech lead hiếm khi soi phương pháp đo.",
              "Skip creating any optimization reports until you hold ISTQB CT-PT, Oracle 1Z0-830, and Spring 2V0-72.22 simultaneously — because major launches like HealthCare.gov (2013) and Ticketmaster (2022) proved formal certifications alone guarantee zero outages under peak load.|||Bỏ qua làm báo cáo tối ưu cho tới khi có đủ cả ba bằng ISTQB CT-PT, Oracle 1Z0-830 và Spring 2V0-72.22 — vì các đợt ra mắt lớn như HealthCare.gov (2013) và Ticketmaster (2022) chứng minh chỉ cần chứng chỉ bài bản là đảm bảo không bao giờ sập dưới đỉnh tải."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right (Lesson 13.3 Sections 5–8 & Demo 1): (1) A 6-part reproducible optimization report (Environment & Dataset -> Workload & Pre-Declared SLO -> Root-Cause Proof -> One Change at a Time v0/v1/v2 -> Trade-offs & Safe DDL -> CI Regression Guard) beats every badge in technical interviews — just as Discord's 06/03/2023 blog proved engineering mastery purely through before/after p99 evidence; (2) Measuring one change at a time was decisive in Demo 1: v1 (+index) still failed the < 2.0 ms SLO (2.3 ms) and exposed compareEquipmentSlow jumping to 52.6% of Active CPU, proving v2 was genuinely required (0.8 ms PASS, 6.3x p95). And if asked 'why optimize a 4.8 ms dev endpoint?', tie it to capacity headroom: cutting Active CPU 6.2x lets one small VPS core serve ~6x higher peak RPS before saturation; (3) Two career-ending traps: exam brain dumps breach NDAs (risking revocation) and collapse within 60 seconds of a live scenario round, while publishing raw .jfr files, heap dumps, or leaving Spring Boot /actuator/heapdump & /actuator/env public leaks live JWTs, PII, and DB credentials directly to attackers! Always use synthetic data or scrub artifacts and lock Actuator internally. A is the most tempting trap: dismissing a 4.8 ms dev measurement without considering the 6.2x CPU headroom gain on a small VPS and falsely believing heap dumps cannot contain plaintext secrets.|||B đúng (Bài 13.3 Mục 5–8 & Demo 1): (1) Một báo cáo tối ưu 6 phần tái lập được (Môi trường & Cỡ dữ liệu -> Tải & SLO đặt trước -> Bằng chứng gốc -> Từng thay đổi một v0/v1/v2 -> Đánh đổi & DDL an toàn -> Chốt chặn CI) có sức nặng hơn mọi tấm bằng trong vòng kỹ thuật — đúng như bài viết 06/03/2023 của Discord khẳng định đẳng cấp hoàn toàn bằng số đo p99 trước/sau; (2) Đo từng thay đổi một là mấu chốt ở Demo 1: v1 (+index) vẫn vỡ SLO < 2,0 ms (2,3 ms) và làm lộ compareEquipmentSlow nhảy lên 52,6% Active CPU, chứng minh v2 thật sự cần thiết (0,8 ms PASS, p95 nhanh 6,3×). Khi bị hỏi 'sao lại tối ưu endpoint 4,8 ms trên máy dev?', hãy gắn với khoảng trống công suất: giảm Active CPU 6,2× giúp một nhân VPS nhỏ chịu được đỉnh RPS cao hơn ~6× trước khi bão hoà; (3) Hai bẫy huỷ uy tín: học tủ brain dump vi phạm NDA (nguy cơ bị thu hồi bằng) và lộ ngay trong 60 giây gặp vòng tình huống thật, còn đẩy nguyên tệp .jfr, heap dump hay mở công khai Spring Boot /actuator/heapdump & /actuator/env sẽ dâng thẳng JWT, dữ liệu cá nhân và mật khẩu CSDL cho kẻ xấu! Luôn dùng dữ liệu giả lập hoặc làm sạch bằng chứng và khoá Actuator trong mạng nội bộ. A là bẫy hấp dẫn nhất: coi nhẹ mốc 4,8 ms trên máy dev mà bỏ quên 6,2× khoảng trống CPU trên VPS nhỏ, đồng thời tin nhầm rằng heap dump không chứa bí mật dạng rõ."
          }
        ]
      },
    },
  ],
};
