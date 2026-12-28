/**
 * performance-load-testing — Chapter 2 — Test types and workload models / Chương 2 — Các loại test và mô hình tải
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-performance-load-testing/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-07T04:14. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 2 — Test types and workload models|||Chương 2 — Các loại test và mô hình tải",
  description: "Mỗi câu hỏi cần một kiểu test riêng.",
  lessons: [
    {
      title: "2.1 — Smoke, load, stress, spike, soak and breakpoint tests|||2.1 — Smoke, load, stress, spike, soak và breakpoint test",
      slug: "perf-2-1-loai-test",
      type: "LESSON",
      isFreePreview: true,
      description: "Phân biệt 6 loại test hiệu năng theo câu hỏi cần trả lời, luôn chạy smoke trước mọi thứ, dùng soak test để lộ rò rỉ bộ nhớ và cạn connection pool, và dùng breakpoint test có tự ngắt để tìm trần công suất thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.1 · Test types and workload models</span>
<h2>Smoke, load, stress, spike, soak and breakpoint tests: every test answers a different question</h2>
<p class="lead">In Chapter 1 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">1.1</a>–<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-6-lab">1.6</a>), you learned how to measure honestly without letting averages or coordinated omission fool you. Now comes the next trap beginners fall into on their first internship (<em>On-the-Job Training</em> — industry internship) ticket: calling every performance test a <em>"stress test"</em> and blasting random traffic for two minutes. In real engineering, there are <strong>six distinct test types</strong> — <strong>smoke</strong>, <strong>load</strong> (average-load), <strong>stress</strong>, <strong>spike</strong>, <strong>soak</strong> (endurance), and <strong>breakpoint</strong> — and each one answers a completely different engineering question. By the end of this lesson, you will run live before-and-after mechanism demos of all six on a LabFlow API, see why smoke must always come first, catch a silent memory and connection-pool leak that short tests miss completely, and learn how to find a capacity ceiling safely with automatic abort.</p>

<h3>1. Six test types, six completely different questions</h3>
<p>Go back to our lunchtime <strong>pho shop</strong> analogy — this time during the week leading up to grand opening. You would never check everything with a single drill:</p>
<ul>
<li><strong>Smoke test (kiểm thử khói):</strong> Turn on the stove and cook <em>two test bowls</em> to verify the gas ignites, the broth is salted, and the cash register prints receipts. Takes 2 minutes; if the stove does not light, you cancel the grand rehearsal immediately.</li>
<li><strong>Load test / Average-load test (kiểm thử tải thường ngày):</strong> Invite <em>120 regular lunch customers</em> across an hour — matching your expected Tuesday rush — to verify every bowl lands on the table under 5 minutes with zero chaos.</li>
<li><strong>Stress test (kiểm thử quá tải):</strong> Invite <em>260 customers</em> (above normal peak) to watch <em>how</em> the kitchen bends under pressure — which station jams first — and crucially, once the crowd leaves and drops back to 100 regulars, whether the kitchen <strong>recovers</strong> without restarting.</li>
<li><strong>Spike test (kiểm thử đột biến):</strong> An empty shop suddenly gets hit by <em>four tour buses unloading 300 hungry passengers at 12:00 sharp</em>, then empties again ten minutes later. Does the line spill into the street and clog service for the next hour, or does the shop shed excess gracefully and snap back?</li>
<li><strong>Soak / Endurance test (kiểm thử bền bỉ):</strong> Run normal lunch volume <em>non-stop for 12 hours straight</em>. Nothing looks wrong in the first 10 minutes, yet by hour 6 the trash bin overflows, the broth pot dries out, and dishes stop coming back from the sink — slow resource leaks that a short drill can never expose.</li>
<li><strong>Breakpoint test (kiểm thử tìm điểm gãy):</strong> Keep seating one more table every five minutes without stopping until waiting time breaches 15 minutes or orders start failing, then stop the drill right there so you know the <em>exact</em> maximum seating capacity of this kitchen.</li>
</ul>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Smoke test — "Does this even work?"</div><div class="lz-nsub">Tiny load (1–5 VUs — <em>Virtual Users</em> running independent load scripts — or a few RPS for seconds–1 min). Verifies script syntax, routes, auth, JSON schemas, and rough sanity-check latency before spending time on heavier tests.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Load test — "Do we meet SLO on a normal peak day?"</div><div class="lz-nsub">Steady expected production traffic (15–30 min in steady state on staging, after discarding warm-up). Proves <code>p95</code>/<code>p99</code> and error rate stay green under day-to-day load with safe headroom.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Stress test — "How does it degrade above peak, and does it recover?"</div><div class="lz-nsub">Ramps noticeably above normal peak, holds, then ramps back down. Checks graceful degradation, error handling, and automatic recovery.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Spike test — "Do we survive a sudden 5x–10x surge?"</div><div class="lz-nsub">Near-vertical jump in traffic (flash sale, push notification, 07:00 lab registration) followed by an abrupt drop. Tests queue bounds, load shedding, <em>autoscaling</em> (automatically adding/removing servers or containers under load), and backlog drain speed.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Soak test — "Will it slowly bleed to death over hours?"</div><div class="lz-nsub">Moderate steady load sustained for at least several hours (typically 4–12h overnight). Exposes memory leaks, connection-pool leaks, <em>file descriptor</em> (FD — OS handle consumed by every open socket or file) leaks, disk-full logs, and database bloat.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Breakpoint test — "Where is the exact ceiling?"</div><div class="lz-nsub">Continuous upward ramp until SLO breaks or safety auto-abort fires. Gives the max SLO-passing capacity needed for capacity planning and scaling budgets.</div></div></div>
</div>

<table>
<thead><tr><th>Test Type</th><th>Load Shape</th><th>Typical Duration (Real Staging)</th><th>Key Signals to Watch</th><th>When Teams Run It</th></tr></thead>
<tbody>
<tr><td><strong>Smoke</strong></td><td>Flat, tiny (1–5 VUs / 5–20 RPS)</td><td>15 s – 2 min</td><td>HTTP 2xx, response schema, script errors, rough latency (<code>median</code>/<code>max</code>)</td><td><strong>Before every heavy test</strong> &amp; on every PR/deploy in CI</td></tr>
<tr><td><strong>Load</strong> (Average-Load)</td><td>Warm-up &rarr; flat normal peak &rarr; ramp down</td><td>15 – 30 min (steady state)</td><td><code>p50</code>/<code>p95</code>/<code>p99</code> vs SLO, error rate, CPU/pool headroom (&lt;70%)</td><td>Before releases, after optimizations, scheduled nightly/weekly</td></tr>
<tr><td><strong>Stress</strong></td><td>Ramp above normal peak &rarr; hold &rarr; step down</td><td>15 – 45 min</td><td>Degradation curve, 5xx behavior, <strong>post-peak recovery</strong></td><td>Before major launches or expected high-season traffic</td></tr>
<tr><td><strong>Spike</strong></td><td>Low baseline &rarr; sudden steep surge &rarr; sharp drop</td><td>5 – 15 min</td><td>Queue buildup, fast 503 shedding vs timeouts, <strong>backlog drain speed</strong></td><td>Before flash sales, ticket drops, marketing pushes, registration windows</td></tr>
<tr><td><strong>Soak</strong> (Endurance)</td><td>Moderate steady load (e.g., 50–80% of normal peak)</td><td>At least several hours; typically 4–12h overnight</td><td><strong>Slopes over time:</strong> <code>heapUsed</code> GC floor, open DB conns, FDs, disk free</td><td>Overnight before major releases or architectural/driver upgrades</td></tr>
<tr><td><strong>Breakpoint</strong></td><td>Unbounded stepped/linear ramp upward + auto-abort</td><td>Until abort (often 10 – 40 min)</td><td>Exact RPS where SLO breaks (<code>SLO_BREACH</code>), first bottleneck resource</td><td>Quarterly capacity planning, right-sizing VPS/cloud tiers</td></tr>
</tbody>
</table>
<p><em>Why does a soak test need at least several hours (typically 4–12 hours overnight)?</em> Slow leaks (a few kilobytes of RAM or one leaked connection every few hundred requests) need enough cumulative requests and GC cycles to produce an unmistakable slope above normal variance; running 4–12 hours overnight exposes that trend cleanly without blocking the team&#39;s daytime staging environment.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Calling every load test a "stress test" in tickets, Slack, and interviews.</strong> If a Tech Lead asks you to run a <em>load test</em> to certify Tuesday peak SLOs and you run a <em>breakpoint test</em> that crashes staging, you disrupted the team and answered the wrong question. Conversely, if you run a 2-minute <em>load test</em> and call it "soak-tested," a slow connection leak will still take production down at 03:00 AM three days later. Name the test after the <strong>question</strong> you need answered.</p></div>

<h3>2. Smoke test first — always (Demo 1)</h3>
<p>Before you ever book a 30-minute staging slot or fire hundreds of requests per second, you run a <strong>smoke test</strong>. The term comes from hardware electronics: power the board on briefly and check whether magic smoke rises before running full diagnostics. In performance testing, a smoke test sends a tiny trickle of traffic across every endpoint in your scenario to verify three things: (1) your <em>test script</em> has no typos, broken URLs, or bad auth headers; (2) the <em>target deployment</em> actually mounted every route and loaded its environment variables; and (3) a quick latency sanity check shows nothing is wildly broken (note: establishing a real <strong>no-load baseline</strong> requires several dozen requests after warming up, not just 5 samples).</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-12-7-trien-khai">API Design 12.7 — Deployment checklist &amp; smoke test</a> and <a href="/courses/nodejs/learn?lessonSlug=nodejs-17-6-deploy-hong-quay-lui">Node.js 17.6 — When deploy lies: stale build, smoke test, rollback</a>: those lessons cover <em>functional</em> post-deploy smoke checks to trigger a rollback. Here we focus on <strong>performance smoke tests</strong> as a mandatory pre-flight gate before heavier load/stress/soak runs — and show what happens when you skip that gate.</p></div>

<div class="note-ct"><strong>Real cuongthai.com lesson — why smoke-testing routes is non-negotiable:</strong> On <strong>02/07/2026</strong>, production ran an incomplete stale build that did not mount <code>/api/v1/gifs</code>, returning <code>404</code> — which led directly to adding a post-deploy smoke test that fails the release if any core GET route returns 404. On <strong>18/08/2026</strong>, building the backend image with the wrong Dockerfile (Alpine/musl base with a glibc Prisma engine) passed build, push, and container swap, yet left the API restarting endlessly with <strong>502 for roughly seven minutes</strong>. "Green build" never guarantees "healthy runtime" — a 1-second smoke check catches it before traffic or load tests ever hit.</div>

<p>Let us see why skipping smoke wastes entire afternoons in <code>chay/perf-2-1-loai-test/01-smoke-first.mjs</code>. We launch a separate LabFlow API process (<code>127.0.0.1:19738</code>) in <code>broken</code> mode where <code>/api/bookings</code> returns <code>404</code> (mis-mounted route prefix) and <code>/api/profile</code> returns <code>500</code> (missing <code>JWT_SECRET</code>). First we simulate a developer who <strong>skips smoke</strong> and fires a 200 RPS open-model load test blindly at <code>/api/bookings</code>; then we run a <strong>20-request smoke gate</strong> on both <code>broken</code> and <code>fixed</code> builds:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-2-1-loai-test/01-smoke-first.mjs (smoke gate verifying status + JSON schema before heavy load)</span>
const checks = [
  { path: &#39;/api/health&#39;,   expect: (j) =&gt; j &amp;&amp; j.ok === true },
  { path: &#39;/api/rooms&#39;,    expect: (j) =&gt; j &amp;&amp; Array.isArray(j.items) &amp;&amp; j.items.length &gt; 0 },
  { path: &#39;/api/bookings&#39;, expect: (j) =&gt; j &amp;&amp; Array.isArray(j.bookings) },
  { path: &#39;/api/profile&#39;,  expect: (j) =&gt; j &amp;&amp; typeof j.user === &#39;string&#39; },
];
<span class="tok-comment">// Only 5 requests per endpoint: fails fast in milliseconds if any route returns 404/500 or wrong JSON</span>
for (const c of checks) {
  for (let i = 0; i &lt; 5; i++) {
    const r = await httpGet(c.path);
    if (r.status === 200 &amp;&amp; c.expect(r.json)) okCount++;
  }
}</code></pre>

<p>Run Demo 1 on your machine:</p>
<pre><code class="language-bash">node chay/perf-2-1-loai-test/01-smoke-first.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, separate server process on <code>127.0.0.1:19738</code>, single run — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Server 127.0.0.1:19738 (separate process)
5 reqs/endpoint shows Median/Max (not p95) and includes cold start on req #1; single run — numbers will differ

--- SKIPPING SMOKE: Blind Load Test on BROKEN deploy (/api/bookings, 200 RPS) ---
Total=200 | RPS=201.0 | All_p50=0.67ms | All_p95=1.74ms | All_p99=2.41ms
Reality check  : HTTP 200 = 0, HTTP 404 = 200 (100% fast failures disguised as ultra-low latency!)

--- 1. SMOKE TEST ON BROKEN DEPLOY (BEFORE FIX) (20 reqs total, elapsed 23ms) ---
Endpoint       | Status | SchemaOK |  Median |   Max   | Verdict
---------------+--------+----------+---------+---------+--------
/api/health    |    200 |      5/5 |   0.2ms |   0.2ms | PASS
/api/rooms     |    200 |      5/5 |   4.1ms |   4.2ms | PASS
/api/bookings  |    404 |      0/5 |   0.2ms |   0.3ms | FAIL
/api/profile   |    500 |      0/5 |   0.2ms |   0.2ms | FAIL
Gate decision  : NO-GO (abort heavy tests immediately!)

--- 2. SMOKE TEST ON FIXED DEPLOY (AFTER FIX) (20 reqs total, elapsed 72ms) ---
Endpoint       | Status | SchemaOK |  Median |   Max   | Verdict
---------------+--------+----------+---------+---------+--------
/api/health    |    200 |      5/5 |   0.3ms |   3.4ms | PASS
/api/rooms     |    200 |      5/5 |   4.2ms |   4.2ms | PASS
/api/bookings  |    200 |      5/5 |   5.4ms |   5.4ms | PASS
/api/profile   |    200 |      5/5 |   4.0ms |   4.2ms | PASS
Gate decision  : GO (safe to run Load/Stress/Soak)</div>
<p><em>Column legend:</em> <code>All_p50/p95/p99</code> = latency percentiles across <em>all</em> responses (including 404 errors); <code>SchemaOK</code> = requests returning HTTP 200 <em>and</em> matching the expected JSON shape; <code>Median</code> / <code>Max</code> = middle and slowest of the 5 requests per endpoint.</p>

<p>Notice two critical details in that output:</p>
<ol>
<li><strong>Skipping smoke creates the fast-error mirage (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-4-use-red">Lesson 1.4</a>):</strong> Blasting 200 RPS at the broken <code>/api/bookings</code> route printed a seductive <strong><code>All_p50 = 0.67 ms, All_p99 = 2.41 ms</code></strong> — because 200 out of 200 responses were instant <code>404</code> rejections that never touched business logic or the database!</li>
<li><strong>Smoke catches both failures in <code>23 ms</code> with only 20 requests — and reports <code>Median/Max</code> instead of calling 5 samples <code>p95</code>:</strong> Checking HTTP status <em>plus</em> JSON payload shape (<code>SchemaOK</code>) catches both the <code>404</code> route mismatch and the <code>500</code> missing secret before a single heavy test starts. Once fixed, Smoke takes <code>72 ms</code>, confirms <code>5/5</code> on every route, and flips the gate to <strong><code>GO</code></strong>. Notice that with only <strong>5 samples</strong> per endpoint, the 95th percentile is simply the <code>Max</code>, and request #1 includes <strong>cold-start overhead</strong> — clearly visible on <code>/api/health</code> AFTER fix: <code>Median = 0.3 ms</code> vs. <code>Max = 3.4 ms</code>! Five samples only give a quick sanity check; to capture a real no-load baseline, warm up the server first and collect several dozen samples.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — Launching a multi-hour overnight soak test without a 30-second smoke test first.</strong> Suppose an engineer kicks off an overnight soak run at 18:00 and heads home, unaware that a staging JWT token has just expired so 100% of requests return <code>401 Unauthorized</code> almost instantaneously — by morning, an entire night of staging time is wasted without exercising a single line of business logic. Wire Smoke as Step 1 of every load-test pipeline so a failed smoke check aborts the job automatically.</p></div>

<h3>3. Load vs. Stress vs. Spike: same server, three totally different verdicts (Demo 2)</h3>
<p>Once Smoke says <strong>GO</strong>, three test shapes probe how your system handles day-to-day traffic, overload, and sudden bursts. Beginners frequently blur them together, so look closely at the shape and purpose of each:</p>
<ul>
<li><strong>Load test (Average-Load):</strong> Holds steady at your <em>realistic normal peak</em> (the 100–140 RPS in the demo below is purely illustrative for a ~228 RPS cap; in real work, <strong>never invent target RPS</strong> — derive it from <strong>measured peak production logs/analytics &times; a headroom factor</strong>, and write your SLO pass/fail criteria <em>before</em> running; we will practice both in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-3-kich-ban">Lesson 2.3</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Lesson 2.4</a> when they launch). <strong>Pass criteria:</strong> <code>p95</code>/<code>p99</code> and error rate stay inside SLO across the full steady-state window while CPU/connection pool keep safe headroom (typically &le;70% utilization).</li>
<li><strong>Stress test:</strong> Deliberately pushes load <em>above</em> normal peak — past the saturation knee you studied in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-3-bao-hoa">Lesson 1.3</a> — in controlled steps, <strong>and then steps back down to normal load</strong>. The goal is <em>not</em> to pass SLO at 320 RPS (you already expect degradation above capacity). <strong>Pass criteria:</strong> controlled failure mode (e.g., clean <code>503</code> shedding rather than process crashes or hangs) and <strong>automatic recovery</strong> back to baseline latency and error rate when traffic drops to normal without manual restarts.</li>
<li><strong>Spike test:</strong> Jumps from a quiet baseline straight into a huge surge (e.g., <strong>6&times; instant jump</strong> from 60 to 360 RPS — like students all clicking "Register Lab Room" at 07:00:00 sharp, or a push notification hitting tens of thousands of phones at once) and drops straight back to baseline. Unlike a gentle stress ramp, a spike leaves <em>zero time</em> for slow <em>autoscaling</em> (automatically adding servers/containers under load) to warm up and brutally exposes <strong>unbounded queues</strong>. <strong>Pass criteria:</strong> no process crash/OOM, excess load is shed cleanly rather than piling into cascading timeouts, and latency recovers near baseline within an agreed recovery window (e.g., 1–2 min) once the wave subsides.</li>
</ul>

<div class="callout warn"><p><strong>Mandatory conditions for valid real-world Load/Soak tests (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a>):</strong> (1) <strong>Warm-up &amp; steady state:</strong> discard the first 1–2 minutes (while JIT compilation, connection pools, and caches warm up) and measure only the <strong>15–30 minute steady-state window</strong>; (2) <strong>Staging parity:</strong> staging must mirror production closely in runtime/DB versions, realistic dataset size, and comparable VPS CPU/RAM ratios so query planners and caches do not produce fake rosy numbers (covered in depth in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-5-moi-truong">Lesson 2.5</a> when it launches); (3) <strong>Load generator headroom:</strong> monitor the load generator&#39;s own CPU, RAM, and open sockets so it never becomes the bottleneck distorting latency.</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Load (Normal)</span><span class="lz-t">Hold at 50–70% capacity</span><span class="lz-d">Checks SLO compliance (<code>p95</code>, <code>Err%</code>) and headroom under everyday rush-hour traffic.</span></div>
<div class="lz-step"><span class="lz-k">Stress (Overload)</span><span class="lz-t">Step past 100% capacity</span><span class="lz-d">Reveals failure mode (clean 503 vs crash/timeout) and watches downstream pools and logs under pressure.</span></div>
<div class="lz-step"><span class="lz-k">Spike (Shock)</span><span class="lz-t">Instant 5x–10x jump</span><span class="lz-d">Tests whether a sudden wave fills unbounded queues and poisons traffic long after the surge ends.</span></div>
<div class="lz-step"><span class="lz-k">Recovery (Crucial!)</span><span class="lz-t">Drop straight back to baseline</span><span class="lz-d">Proves the system snaps back to normal <code>p95</code> and <code>0%</code> errors without manual restarts.</span></div>
</div>

<p>Let us run all three on the <strong>exact same LabFlow server</strong> (<code>127.0.0.1:19739</code>, separate process, worker pool <code>POOL_LIMIT = 8</code>, simulated work per request <code>35 ms</code> &rArr; theoretical capacity <code>8 / 0.035 &approx; 228 RPS</code>) using our open-model arrival generator (measuring true <code>Response Time = completion &minus; scheduledAt</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a>; we will study open vs. closed workload modeling deeply in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Lesson 2.2</a> when it launches). <em>Important scope note:</em> <strong>Demo 2 is also a time-compressed simulation</strong> — each stage runs only <code>0.6–1.5 seconds</code> (Load sends 150–210 requests, the spike lasts 1 second, and post-recovery is just 48 requests) so it finishes in seconds on your laptop. The numbers below <strong>only illustrate the mechanics</strong> (queuing, 503 load shedding, backlog drain), <strong>not real server capacity</strong>: a statistically meaningful <code>p99</code> requires at least several hundred to several thousand samples (at 48 samples, <code>p99</code> is just the single slowest request and very noisy), and a real load test requires <strong>15–30 minutes in steady state</strong>. Look closely at Parts <strong>C1</strong> vs <strong>C2</strong> in <code>chay/perf-2-1-loai-test/02-load-stress-spike.mjs</code>, where the recovery stage runs <em>continuously right behind</em> the spike burst:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-2-1-loai-test/02-load-stress-spike.mjs (Bounded queue + fast 503 vs Unbounded queue)</span>
const POOL_LIMIT = 8;
const MAX_QUEUE = boundedQueue ? 12 : 100000; <span class="tok-comment">// AFTER (C1) vs BEFORE (C2)</span>
const WORK_MS = 35;                           <span class="tok-comment">// ~228 RPS theoretical max</span>

if (active &lt; POOL_LIMIT) {
  runJob(res);
} else if (queue.length &lt; MAX_QUEUE) {
  queue.push(res);
} else {
  res.writeHead(503, { &#39;Content-Type&#39;: &#39;application/json&#39; });
  res.end(&#39;{&quot;error&quot;:&quot;overloaded&quot;}&#39;);
}</code></pre>

<p>Run Demo 2 on your machine:</p>
<pre><code class="language-bash">node chay/perf-2-1-loai-test/02-load-stress-spike.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, separate server process on <code>127.0.0.1:19739</code>, time-compressed mechanism demo, open-model generator, single run — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Server 127.0.0.1:19739 (POOL=8, work=35ms, ~228 RPS cap)
Time-compressed mechanism demo (0.6-1.5s stages; real load tests run 15-30 min steady state)
Open-model generator (Response Time = completion - scheduledAt), single run — numbers on your machine will differ

=== A. LOAD TEST (Time-compressed steady-load mechanism: SLO p95&lt;=60ms, Err&lt;=1%) ===
Stage                        | RPS |  OK  |  Err%  |  OK_p50 |  OK_p95  |  OK_p99  | Pool | MaxQ
-----------------------------+-----+------+--------+---------+----------+----------+------+-----
Load: steady 100 RPS (1.5s)  | 100 |  150 |   0.0% |  36.6ms |   38.4ms |   41.8ms |  63% |    0
Load: steady 140 RPS (1.5s)  | 140 |  210 |   0.0% |  36.6ms |   37.8ms |   38.8ms |  75% |    0

=== B. STRESS TEST (Push past ~228 RPS cap, then check RECOVERY at 100 RPS) ===
Stage                        | RPS |  OK  |  Err%  |  OK_p50 |  OK_p95  |  OK_p99  | Pool | MaxQ
-----------------------------+-----+------+--------+---------+----------+----------+------+-----
Stress step 1: 180 RPS       | 180 |  144 |   0.0% |  35.8ms |   38.1ms |   40.1ms |  88% |    0
Stress step 2: 260 RPS       | 260 |  188 |   9.6% |  76.7ms |   98.6ms |  104.3ms | 100% |   12
Stress step 3: 320 RPS       | 320 |  194 |  24.2% |  82.4ms |   94.0ms |   97.0ms | 100% |   12
Stress RECOVERY: 100 RPS     | 100 |  100 |   0.0% |  36.8ms |   40.4ms |   43.2ms |  63% |    0

=== C1. SPIKE TEST — AFTER (Bounded queue MAX_QUEUE=12, fast 503 load shedding) ===
Stage                        | RPS |  OK  |  Err%  |  OK_p50 |  OK_p95  |  OK_p99  | Pool | MaxQ
-----------------------------+-----+------+--------+---------+----------+----------+------+-----
Spike pre-baseline: 60 RPS   |  60 |   36 |   0.0% |  37.0ms |   39.6ms |   39.9ms |  38% |    0
SPIKE BURST (6x!): 360 RPS   | 360 |  239 |  33.6% |  82.5ms |   94.0ms |   95.1ms | 100% |   12
Spike post-recovery: 60 RPS  |  60 |   48 |   0.0% |  37.7ms |   72.1ms |   85.0ms | 100% |   12

=== C2. SPIKE TEST — BEFORE (Unbounded queue — no load shedding) ===
Stage                        | RPS |  OK  |  Err%  |  OK_p50 |  OK_p95  |  OK_p99  | Pool | MaxQ
-----------------------------+-----+------+--------+---------+----------+----------+------+-----
Spike pre-baseline: 60 RPS   |  60 |   36 |   0.0% |  37.2ms |   38.9ms |   39.2ms |  38% |    0
SPIKE BURST (6x!): 360 RPS   | 360 |  360 |   0.0% | 325.7ms |  596.3ms |  623.3ms | 100% |  134
Spike post-recovery: 60 RPS  |  60 |   48 |   0.0% | 345.6ms |  613.2ms |  638.8ms | 100% |  134</div>
<p><em>Column legend:</em> <code>RPS</code> = target arrival rate; <code>OK</code> = successful HTTP 200 count; <code>Err%</code> = percentage of non-200 responses (e.g., <code>503</code> load shedding); <code>OK_p50/OK_p95/OK_p99</code> = latency percentiles of <strong>HTTP 200 successes only</strong> (note: <code>OK_p99</code> on stages with &lt;100 samples is purely rough illustration); <code>Pool</code> = peak percentage of busy workers in <code>POOL_LIMIT</code>; <code>MaxQ</code> = peak queue length during that stage.</p>

<p>Read every section like a performance engineer — this single time-compressed run illustrates three core mechanisms:</p>
<ol>
<li><strong>Part A (Load-test mechanism):</strong> At <code>100</code> and <code>140 RPS</code> (below the ~228 RPS cap), the simulated service cruises smoothly: <code>0.0%</code> errors, <code>OK_p95 = 37.8–38.4 ms</code> (inside the <code>60 ms</code> SLO), <code>MaxQ = 0</code>. This shows what a passing Load stage looks like — remembering that to truly certify a server for Tuesday peak in production, you must hold this load for <strong>15–30 minutes in steady state</strong> on production-like staging.</li>
<li><strong>Part B (Stress + Recovery mechanism):</strong> Pushing past the ~228 RPS ceiling at <code>260</code> and <code>320 RPS</code> saturates the pool (<code>100%</code>, <code>MaxQ = 12</code>), raises <code>OK_p95</code> to <code>94.0–98.6 ms</code>, and sheds <code>9.6% &rarr; 24.2%</code> overflow with clean HTTP <code>503</code>. Most importantly, look at the last row (<code>Stress RECOVERY: 100 RPS</code>): the server returns cleanly to <strong><code>0.0%</code> errors, <code>OK_p95 = 40.4 ms</code>, <code>Pool = 63%</code>, <code>MaxQ = 0</code></strong> — demonstrating clean recovery with no stuck locks or dead workers.</li>
<li><strong>Part C2 (BEFORE — Unbounded queue) vs. Part C1 (AFTER — Bounded queue + fast 503):</strong> Look at how deceptive <code>Err% = 0.0%</code> is in <strong>C2</strong>! Without a queue limit, the 6&times; spike piles up <strong><code>MaxQ = 134</code></strong> queued requests, pushing <code>OK_p95</code> to <strong><code>596.3 ms</code></strong> — and even <em>after</em> traffic drops back to <code>60 RPS</code> (<code>Spike post-recovery</code>), new users arriving behind the spike backlog suffer <strong><code>OK_p50 = 345.6 ms, OK_p95 = 613.2 ms</code></strong>. This backlog drain follows a simple formula: <strong><code>Drain time = backlog &divide; (capacity &minus; baseline load)</code></strong> — in this 1-second demo, <strong><code>134 &divide; (228 &minus; 60) &approx; 0.8 s</code></strong>. A spike does not poison the server forever, <em>but</em> the longer the spike lasts or the closer baseline traffic sits to capacity (shrinking <code>capacity &minus; baseline</code>), the longer the backlog drags on — easily crossing Cloudflare&#39;s ~100–125 s <code>524</code> timeout in production! Now compare <strong>C1 (AFTER)</strong>: capping the queue at <code>12</code> keeps <code>OK_p95 = 94.0 ms</code> for the 239 served requests during the spike, and post-recovery <strong>recovers much faster than C2 with only a mild residual tail</strong> (<code>Err = 0.0%</code> with 48/48 OK, <code>OK_p50 = 37.7 ms</code>, <code>OK_p95 = 72.1 ms</code> vs. baseline <code>39.6 ms</code>, <code>Pool = 100%</code>, <code>MaxQ = 12</code> because the last 12 queued requests from the spike still take a brief moment to drain; qualitatively, depending on arrival timing right at the transition in other runs, the very first recovery request arriving before the queue frees a slot could still hit a residual <code>503</code>). <strong>Mandatory reporting rule:</strong> remember that <code>OK_p95</code> <em>only counts successful HTTP 200 requests</em>, while during the C1 burst the server <strong>rejected <code>33.6%</code> of requests with <code>503</code></strong>! Always report the rejection/shedding rate (<code>Err%</code>) alongside <code>OK_p95</code> — never compare <code>p95</code> in isolation.</li>
</ol>

<p>In <strong>Grafana k6</strong>, a spike test uses the open-model <code>ramping-arrival-rate</code> executor with ultra-short transition stages (e.g., <code>1s</code> to match a near-instant surge; we will master k6 scenarios and executors in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Lesson 4.1</a> when that lesson launches). Here is the exact k6 syntax for reference <em>(not executed in this article — requires k6; the equivalent open-model spike behavior ran live in Demo 2 Parts C1–C2 above)</em>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// k6 spike-test snippet (reference only — not executed here; requires k6 binary)</span>
import http from &#39;k6/http&#39;;

export const options = {
  scenarios: {
    registration_spike: {
      executor: &#39;ramping-arrival-rate&#39;,
      startRate: 60,
      timeUnit: &#39;1s&#39;,
      preAllocatedVUs: 80,
      maxVUs: 400,
      stages: [
        { duration: &#39;1m&#39;, target: 60  }, <span class="tok-comment">// calm baseline</span>
        { duration: &#39;1s&#39;, target: 360 }, <span class="tok-comment">// near-instant 6x surge</span>
        { duration: &#39;1m&#39;, target: 360 }, <span class="tok-comment">// hold spike</span>
        { duration: &#39;1s&#39;, target: 60  }, <span class="tok-comment">// abrupt drop back to baseline</span>
        { duration: &#39;2m&#39;, target: 60  }, <span class="tok-comment">// verify backlog drain &amp; recovery</span>
      ],
    },
  },
};

export default function () {
  http.get(&#39;http://127.0.0.1:19739/api/slots&#39;);
}</code></pre>
<p><em>Note on k6&#39;s built-in metric:</em> k6&#39;s default <code>http_req_duration</code> includes <strong>fast <code>503</code> error responses</strong>, unlike Demo 2 and Demo 4&#39;s <code>OK_p95</code> which counts only successful HTTP 200 requests. To measure success-only latency in k6, filter by tag with <code>http_req_duration{expected_response:true}</code> (covered in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Lesson 3.3</a>–<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-4-metric-tag">3.4</a> when those lessons launch).</p>

<h3>4. Soak test: catching silent memory leaks and pool exhaustion that short tests miss (Demo 3)</h3>
<p>Consider a classic hypothetical backend failure: suppose your API passes Smoke, passes a 15-minute Load test with crisp <code>p95</code>, passes Stress, and deploys cleanly on Friday afternoon — yet after a few days in production, the container abruptly terminates with <code>Exited (137)</code> (<code>137 = 128 + 9</code>, meaning the Linux kernel&#39;s <em>OOM killer — Out-Of-Memory killer</em> sent signal <code>SIGKILL</code> #9 to force-terminate the process immediately without cleanup when it exceeded its RAM limit) or throws <code>TimeoutError: Timed out fetching a new connection from the connection pool</code>. Why did your 15-minute Load test see nothing? Because slow resource leaks only cross the fatal threshold after <strong>thousands or millions of requests over hours</strong>.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-2-bo-nho">Observability 5.2 — RSS, heap, external: which number is the leak?</a> and <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">PostgreSQL 14.2 — Pools: inside the app and in front of the app</a>: you already know why a rising GC sawtooth floor on <code>heapUsed</code> signals a JavaScript memory leak (not raw RSS), and why a database connection pool protects PostgreSQL. Here we use a <strong>soak test</strong> to prove how both leaks stay completely invisible during a short load test — and kill the server only after sustained traffic.</p></div>

<p>A <strong>soak test</strong> (also called an <strong>endurance test</strong>) holds a <em>moderate</em> steady load — typically 50–80% of normal peak, never trying to break CPU — for <strong>at least several hours (typically 4–12 hours overnight)</strong>. <strong>Pass criteria:</strong> both RED metrics (latency and error rate stay within SLO) <em>and</em> <strong>USE resource slopes over time</strong> across the four layers below stay completely flat with zero upward/downward leak drift (we will also dive deep into Node.js heap-snapshot hunting in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-5-bo-nho">Lesson 6.5</a> and pool sizing by measurement in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Lesson 8.4</a> when those lessons launch):</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Heap &amp; Cache</span><span class="lz-v">An unbounded <code>Map</code>/array cache or forgotten event listener grows on every request. The <code>heapUsed</code> floor after GC climbs steadily until Node hits its heap cap or Docker&#39;s OOM killer sends <code>SIGKILL</code> (signal 9 &rArr; <code>exit 137</code>).</span></div>
<div class="lz-layer"><span class="lz-k">2. Connection Pool</span><span class="lz-v">An early <code>return</code> or missing <code>finally { conn.release(); }</code> on a rare error branch leaks 1 connection every few hundred requests. Latency looks normal until the very last free connection vanishes — then 100% of requests time out with <code>503</code>.</span></div>
<div class="lz-layer"><span class="lz-k">3. File Descriptors (FD)</span><span class="lz-v">Every open network socket or file consumes one <em>file descriptor</em> (OS integer handle). Unclosed HTTP streams, file handles, or temp sockets quietly consume <code>ulimit -n</code> (the per-process maximum open FD limit on Linux/macOS) until new requests fail with <code>EMFILE: too many open files</code>.</span></div>
<div class="lz-layer"><span class="lz-k">4. Disk &amp; DB Bloat</span><span class="lz-v">Verbose unrotated logs, temp uploads, or dead tuples slowly fill disk space — just like cuongthai.com&#39;s <strong>18/08/2026</strong> incident where VPS disk dropped to <code>1.8 GB</code> and died with <code>no space left on device</code>.</span></div>
</div>

<p>Let us reproduce <strong>both a memory leak and a connection-pool leak simultaneously</strong> in <code>chay/perf-2-1-loai-test/03-soak-memory-and-pool-leak.mjs</code> (separate LabFlow server on <code>127.0.0.1:19740</code>, steady moderate <code>80 RPS</code> across <strong>6 consecutive windows</strong>). <em>(Note: this is a time-compressed soak simulation designed to finish in ~11 seconds on your laptop; real staging soak tests run for hours.)</em> The buggy server has two ultra-common real-world mistakes: (1) it stores a 64 KB audit entry per request in an <strong>unbounded <code>Map</code></strong>, and (2) on a rare <code>~2.8%</code> business conflict branch (<code>HTTP 409 room_under_maintenance</code>), it returns early and <strong>forgets <code>releaseConn(conn)</code></strong>. We run the server with <code>--expose-gc</code> purely so the diagnostic endpoint can trigger GC between windows and print the clean post-GC heap floor. Then we fix both bugs (cap the cache at 120 entries + guarantee <code>releaseConn(conn)</code> in <code>finally</code>) and re-measure:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-2-1-loai-test/03-soak-memory-and-pool-leak.mjs (BEFORE vs AFTER both soak bugs)</span>
<span class="tok-comment">// Bug 1 fix: cap cache size so Map cannot grow forever</span>
auditCache.set(&#96;req-&#36;{n}&#96;, { ts: Date.now(), payload });
if (fixed &amp;&amp; auditCache.size &gt; CACHE_CAP) {
  const oldestKey = auditCache.keys().next().value;
  auditCache.delete(oldestKey);
}
<span class="tok-comment">// Bug 2 fix: ALWAYS release pool connection in finally — even on 409 early return!</span>
let conn = null;
try {
  conn = await acquireConn();
  if (rareMaintenanceHit) {
    res.writeHead(409, { &#39;Content-Type&#39;: &#39;application/json&#39; });
    return res.end(&#39;{&quot;error&quot;:&quot;room_under_maintenance&quot;}&#39;);
  }
  res.writeHead(200, { &#39;Content-Type&#39;: &#39;application/json&#39; });
  res.end(&#39;{&quot;booked&quot;:true}&#39;);
} finally {
  if (fixed) releaseConn(conn); <span class="tok-comment">// BEFORE omitted release on 409 -&gt; slow pool exhaustion!</span>
}</code></pre>

<p>Run Demo 3 on your machine:</p>
<pre><code class="language-bash">node chay/perf-2-1-loai-test/03-soak-memory-and-pool-leak.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, separate server process on <code>127.0.0.1:19740</code>, steady 80 RPS across 6 windows, single run — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Server 127.0.0.1:19740 (POOL_SIZE=10, steady 80 RPS)
Time-compressed soak demo (6 windows x 0.85s; real soak tests run hours), single run — numbers on your machine will differ

=== 1. BEFORE FIX (Unbounded Map cache + missing pool.release() on 409 error branch) ===
Window  | OK200 | 409 | 503_TO |  OK_p95  | HeapAfterGC | CacheKeys | PoolFree | Leaked
--------+-------+-----+--------+----------+-------------+-----------+----------+-------
Win 1/6 |    67 |   1 |      0 |   12.1ms |     11.5 MB |        68 |     9/10 |      1
Win 2/6 |    66 |   2 |      0 |   12.1ms |     15.8 MB |       136 |     7/10 |      3
Win 3/6 |    66 |   2 |      0 |   11.9ms |     20.1 MB |       204 |     5/10 |      5
Win 4/6 |    66 |   2 |      0 |   11.7ms |     24.4 MB |       272 |     3/10 |      7
Win 5/6 |    66 |   2 |      0 |   12.1ms |     28.6 MB |       340 |     1/10 |      9
Win 6/6 |    19 |   1 |     48 |   13.3ms |     33.0 MB |       408 |     0/10 |     10

=== 2. AFTER FIX (Bounded cache cap=120 + pool.release() guaranteed in finally) ===
Window  | OK200 | 409 | 503_TO |  OK_p95  | HeapAfterGC | CacheKeys | PoolFree | Leaked
--------+-------+-----+--------+----------+-------------+-----------+----------+-------
Win 1/6 |    67 |   1 |      0 |   12.3ms |     11.5 MB |        68 |    10/10 |      0
Win 2/6 |    66 |   2 |      0 |   13.6ms |     14.8 MB |       120 |    10/10 |      0
Win 3/6 |    66 |   2 |      0 |   11.6ms |     14.8 MB |       120 |    10/10 |      0
Win 4/6 |    66 |   2 |      0 |   11.6ms |     14.8 MB |       120 |    10/10 |      0
Win 5/6 |    66 |   2 |      0 |   11.9ms |     14.9 MB |       120 |    10/10 |      0
Win 6/6 |    66 |   2 |      0 |   11.8ms |     14.9 MB |       120 |    10/10 |      0</div>
<p><em>Column legend:</em> <code>OK200</code> = HTTP 200 successes; <code>409</code> = simulated rare business-conflict responses; <code>503_TO</code> = HTTP 503 connection-pool acquire timeouts; <code>OK_p95</code> = 95th-percentile latency of HTTP 200 responses; <code>HeapAfterGC</code> = V8 <code>heapUsed</code> right after forced GC (true heap floor); <code>CacheKeys</code> = current entries in <code>auditCache</code>; <code>PoolFree</code> = remaining free connections out of <code>POOL_SIZE</code>; <code>Leaked</code> = cumulative un-released connections.</p>

<p>Stare at the <strong>BEFORE</strong> table — this is the exact reason senior engineers insist on soak testing before major releases:</p>
<ol>
<li><strong>Window 1/6 (what a short load test sees):</strong> <code>OK200 = 67</code>, <code>503_TO = 0</code>, <code>OK_p95 = 12.1 ms</code>! If you stopped after Window 1 and looked only at HTTP latency and error rate, you would ship this code with 100% confidence!</li>
<li><strong>Windows 2/6 through 5/6 (the silent cliff approaching):</strong> Even through Window 5, <code>OK_p95</code> stays rock-steady at <code>11.7–12.1 ms</code> and <code>503_TO</code> is still <code>0</code> — <em>zero warning from HTTP latency alone</em>! Only when you plot internal resource slopes over time do you see the disaster coming: <code>HeapAfterGC</code> climbs like a straight ramp by <strong><code>+4.3 MB</code> every single window</strong> (<code>11.5 &rarr; 15.8 &rarr; 20.1 &rarr; 24.4 &rarr; 28.6 MB</code>, never dropping after GC!) while <code>PoolFree</code> bleeds out <code>9/10 &rarr; 7/10 &rarr; 5/10 &rarr; 3/10 &rarr; 1/10</code>.</li>
<li><strong>Window 6/6 (sudden cliff):</strong> The 10th leaked connection hits <code>PoolFree = 0/10</code> — and instantaneously, with <em>zero</em> increase in traffic (still a gentle 80 RPS!), <strong><code>503_TO</code> explodes from <code>0</code> to <code>48</code></strong> (only the first 19 requests before the 10th leak succeeded; every request from then on times out forever until you restart the container!).</li>
<li><strong>AFTER FIX (bounded cache + <code>finally</code> release):</strong> Across all 6 windows, <code>HeapAfterGC</code> stabilizes flat at <strong><code>14.8–14.9 MB</code></strong> once <code>CacheKeys</code> hits its cap of <code>120</code>, <code>PoolFree</code> stays <strong><code>10/10</code></strong> (<code>Leaked = 0</code>), and <code>503_TO</code> stays <strong><code>0</code></strong> even though the exact same <code>409</code> error branches still fire every window!</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — Watching only <code>p95</code> and error rate during a soak test while ignoring resource slopes.</strong> Notice in Demo 3 that <code>OK_p95</code> stayed at <code>12 ms</code> all the way to Window 5 even while 90% of the connection pool was already gone and memory had nearly tripled! A soak test only passes if <em>both</em> RED metrics (latency, errors) <strong>and</strong> USE resource baselines (post-GC heap floor, free pool connections, open file descriptors, disk space) stay flat over time.</p></div>

<h3>5. Breakpoint test: finding the real ceiling safely with auto-abort (Demo 4)</h3>
<p>Suppose your manager asks before the next semester registration: <em>"Right now, on this exact 6 GB production-like staging VPS, how many RPS can LabFlow&#39;s <code>/api/reports/summary</code> sustain before violating our <code>p95 &le; 50 ms</code> SLO — and how much capacity ceiling do we gain after cutting query latency?"</em> Neither Smoke, Load, nor Soak answers that question. You need a <strong>breakpoint test</strong>.</p>

<p>A breakpoint test ramps traffic upward continuously (or in steady steps) with <strong>no fixed cap</strong> until the system breaches its SLO and hits its breaking point — then <strong>stops automatically via an abort threshold</strong> (such as k6&#39;s <code>abortOnFail: true</code> option, which terminates the entire test immediately once a threshold fails) so you capture the ceiling without melting down the staging database or crashing shared neighbors. Notice how it differs from both a Stress test and the "knee of the curve":</p>
<ul>
<li><strong>Stress test:</strong> Has a pre-planned peak above normal load, holds there, and ramps <em>back down</em> to check recovery.</li>
<li><strong>Breakpoint test:</strong> Keeps climbing until SLO fails / abort triggers, then <strong>stops immediately</strong> — its deliverable is two practical numbers: <strong>max SLO-passing RPS</strong> and <strong>safe operating capacity</strong> (typically 60–70% of that ceiling to leave headroom, which we will turn into full capacity plans in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Lesson 12.1</a> when it launches). <em>Do not confuse terminology:</em> <strong>max SLO-passing RPS</strong> is <em>not</em> the <strong>knee of the curve (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-3-bao-hoa">Lesson 1.3</a>)</strong> — the knee is where the latency curve first begins bending upward as queuing starts, whereas the highest SLO-passing step can sit past the knee, right near saturation.</li>
</ul>

<p>Let us run a <strong>time-compressed mechanism simulation</strong> of a breakpoint test with pre-declared SLOs and an automatic safety abort in <code>chay/perf-2-1-loai-test/04-breakpoint-with-abort.mjs</code> (separate server on <code>127.0.0.1:19741</code>, <code>POOL = 6, MAX_QUEUE = 16</code>, only <code>0.6 s</code> per step). We declare our rules <em>before</em> running (previewing <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Lesson 2.4</a>): <strong>SLO</strong> is <code>OK_p95 &le; 50 ms</code> and <code>Err &le; 1.0%</code>; <strong>Auto-Abort</strong> stops the test immediately if <code>Err &gt; 10%</code> or <code>OK_p95 &gt; 180 ms</code>. <em>Important simulation caveat:</em> this demo simply switches a <code>setTimeout</code> from <strong><code>28 ms</code> to <code>10 ms</code></strong> (there is no real PostgreSQL or SQL index here) purely to illustrate how a breakpoint test compares before vs. after in seconds — these numbers illustrate the mechanism, not real DB optimization proof. To actually verify a SQL index&#39;s impact in real engineering, you must measure before and after on real PostgreSQL using <code>EXPLAIN (ANALYZE, BUFFERS)</code> or <code>pgbench</code>, then run a breakpoint test with 1–2 minute steps (hundreds to thousands of samples for reliable <code>p99</code>) against real PostgreSQL-backed staging:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-2-1-loai-test/04-breakpoint-with-abort.mjs (SLO check + automatic safety abort)</span>
const SLO_P95_MS = 50, SLO_ERR_PCT = 1.0;
const ABORT_ERR_PCT = 10.0, ABORT_P95_MS = 180;
const steps = [60, 120, 180, 240, 300, 360, 420, 480, 540, 600, 660, 720];

if (errPct &gt; ABORT_ERR_PCT || p95 &gt; ABORT_P95_MS) {
  status = &#39;ABORTED!&#39;;
  break; <span class="tok-comment">// stop immediately so we never thrash the staging host unnecessarily</span>
} else if (p95 &gt; SLO_P95_MS || errPct &gt; SLO_ERR_PCT) {
  status = &#39;SLO_BREACH&#39;;
} else {
  maxPassingRps = rps;
}</code></pre>

<p>Run Demo 4 on your machine:</p>
<pre><code class="language-bash">node chay/perf-2-1-loai-test/04-breakpoint-with-abort.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, separate server process on <code>127.0.0.1:19741</code>, time-compressed 0.6s/step ramp, single run — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Server 127.0.0.1:19741 (POOL=6, MAX_QUEUE=16)
Time-compressed mechanism demo (0.6s/step; simulated setTimeout work, not real PostgreSQL)
Open-model breakpoint ramp, single run — numbers on your machine will differ

=== 1. BEFORE (Simulated setTimeout work = 28ms, theoretical cap ~214 RPS) ===
SLO: OK_p95 &lt;= 50ms &amp; Err &lt;= 1% | Auto-Abort: Err &gt; 10% or OK_p95 &gt; 180ms
StepRPS | GoodRPS |  Err%  |  OK_p50 |  OK_p95  |  OK_p99  | Pool | MaxQ | Status
--------+---------+--------+---------+----------+----------+------+------+-----------
     60 |    58.8 |   0.0% |  30.1ms |   32.2ms |   32.3ms |  33% |    0 | PASS
    120 |   115.9 |   0.0% |  29.2ms |   31.0ms |   31.9ms |  67% |    0 | PASS
    180 |   172.6 |   0.0% |  29.1ms |   30.5ms |   30.9ms | 100% |    0 | PASS
    240 |   204.3 |   1.4% |  69.1ms |  103.3ms |  106.8ms | 100% |   16 | SLO_BREACH
    300 |   205.8 |  20.6% |  96.8ms |  107.4ms |  108.8ms | 100% |   16 | ABORTED!
-&gt; Stopped early at 300 RPS (safety abort triggered; remaining steps skipped).
Summary: Max SLO-passing RPS = 180 | First breach = 240 | Safe target (70% headroom) ~= 126 RPS

=== 2. AFTER (Simulated setTimeout work = 10ms, theoretical cap ~600 RPS) ===
SLO: OK_p95 &lt;= 50ms &amp; Err &lt;= 1% | Auto-Abort: Err &gt; 10% or OK_p95 &gt; 180ms
StepRPS | GoodRPS |  Err%  |  OK_p50 |  OK_p95  |  OK_p99  | Pool | MaxQ | Status
--------+---------+--------+---------+----------+----------+------+------+-----------
     60 |    60.5 |   0.0% |  12.3ms |   13.8ms |   13.8ms |  17% |    0 | PASS
    120 |   119.3 |   0.0% |  11.4ms |   12.6ms |   13.1ms |  33% |    0 | PASS
    180 |   178.3 |   0.0% |  11.5ms |   12.9ms |   16.3ms |  50% |    0 | PASS
    240 |   237.4 |   0.0% |  10.5ms |   11.8ms |   12.8ms |  67% |    0 | PASS
    300 |   295.8 |   0.0% |  10.6ms |   11.8ms |   12.5ms |  67% |    0 | PASS
    360 |   354.3 |   0.0% |  10.5ms |   12.0ms |   12.2ms |  83% |    0 | PASS
    420 |   413.4 |   0.0% |  10.1ms |   11.6ms |   12.1ms | 100% |    0 | PASS
    480 |   472.8 |   0.0% |  10.4ms |   14.1ms |   19.9ms | 100% |    4 | PASS
    540 |   532.0 |   0.0% |  10.1ms |   11.4ms |   11.7ms | 100% |    1 | PASS
    600 |   573.3 |   0.0% |  16.9ms |   28.4ms |   33.0ms | 100% |   11 | PASS
    660 |   562.9 |   9.3% |  34.7ms |   40.1ms |   42.3ms | 100% |   16 | SLO_BREACH
    720 |   580.2 |  15.3% |  35.1ms |   38.5ms |   39.3ms | 100% |   16 | ABORTED!
-&gt; Stopped early at 720 RPS (safety abort triggered; remaining steps skipped).
Summary: Max SLO-passing RPS = 600 | First breach = 660 | Safe target (70% headroom) ~= 420 RPS</div>
<p><em>Column legend:</em> <code>StepRPS</code> = target arrival rate for the step; <code>GoodRPS</code> = actual HTTP 200 throughput achieved (falling noticeably below <code>StepRPS</code> signals saturation); <code>Err%</code> = non-200 rejection rate; <code>OK_p50/OK_p95/OK_p99</code> = HTTP 200 latency percentiles; <code>Pool</code> = peak busy worker %; <code>MaxQ</code> = peak queue length; <code>Status</code> = step verdict (<code>PASS</code> / <code>SLO_BREACH</code> / <code>ABORTED!</code>).</p>

<p>Read this simulated before-and-after table carefully — two quantitative details are easy to misread at a glance:</p>
<ul>
<li><strong>BEFORE (simulated <code>setTimeout 28 ms</code>, theoretical cap <code>6 / 0.028 &approx; 214 RPS</code>):</strong> Passes SLO up to <strong><code>180 RPS</code></strong> (<code>OK_p95 = 30.5 ms</code>, <code>Err = 0.0%</code>), breaches SLO at <code>240 RPS</code> (<code>OK_p95 = 103.3 ms</code>, <code>Err = 1.4%</code>), and automatically <strong>aborts at <code>300 RPS</code></strong> (<code>Err = 20.6%</code>) — skipping steps 360–720 cleanly.</li>
<li><strong>AFTER (simulated <code>setTimeout 10 ms</code>, theoretical cap <code>6 / 0.010 = 600 RPS</code>):</strong> Passes SLO up to <strong><code>600 RPS</code></strong> (<code>OK_p95 = 28.4 ms</code>, <code>Err = 0.0%</code>), breaches at <code>660 RPS</code> (<code>Err = 9.3%</code>), and safely aborts at <code>720 RPS</code> (<code>Err = 15.3%</code>). Notice two crucial subtleties: (1) <strong>the theoretical capacity gain is only <code>28 / 10 &approx; 2.8&times;</code> (<code>214 &rarr; 600 RPS</code>); measuring <code>3.3&times;</code> (<code>180 &rarr; 600 RPS</code>) is an artifact of the coarse <code>60 RPS</code> step size</strong> (BEFORE last passed at <code>180 RPS</code> &approx; 84% of its ceiling because the next step <code>240</code> overshot it, while AFTER landed right on <code>600 RPS</code> near 100% of its ceiling); and (2) right at step <code>600 RPS</code>, <strong><code>GoodRPS = 573.3 &lt; 600</code> with <code>Pool = 100%</code> and <code>MaxQ = 11</code> shows the server is already saturating</strong> — proving why the max SLO-passing step is not the knee of the curve! When you run this exact breakpoint methodology against <strong>real PostgreSQL-backed staging</strong> (paired with <code>EXPLAIN ANALYZE</code> / <code>pgbench</code> before-and-after query proofs), <em>that</em> report gives your Tech Lead trustworthy numbers for a capacity budget.</li>
</ul>

<p>In <strong>Grafana k6</strong>, a breakpoint test combines <code>ramping-arrival-rate</code> with <code>abortOnFail: true</code> inside <code>thresholds</code> (we will learn threshold syntax thoroughly in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Lesson 3.3</a> when it launches). Reference k6 snippet <em>(not executed in this article — requires k6; equivalent auto-abort breakpoint ran as a simulation in Demo 4 above)</em>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// k6 breakpoint-test snippet (reference only — not executed here; requires k6 binary)</span>
import http from &#39;k6/http&#39;;

export const options = {
  scenarios: {
    breakpoint_ramp: {
      executor: &#39;ramping-arrival-rate&#39;,
      startRate: 60,
      timeUnit: &#39;1s&#39;,
      preAllocatedVUs: 100,
      maxVUs: 800,
      stages: [
        { duration: &#39;15m&#39;, target: 1000 }, <span class="tok-comment">// steady upward climb until abort fires</span>
      ],
    },
  },
  thresholds: {
    http_req_failed:   [{ threshold: &#39;rate&lt;0.10&#39;,  abortOnFail: true, delayAbortEval: &#39;30s&#39; }],
    http_req_duration: [{ threshold: &#39;p(95)&lt;180&#39;, abortOnFail: true, delayAbortEval: &#39;30s&#39; }],
  },
};

export default function () {
  http.get(&#39;http://127.0.0.1:19741/api/reports/summary&#39;);
}</code></pre>
<p><em>Watch the metric definition difference:</em> <code>http_req_duration</code> in the k6 snippet above includes fast <code>503</code> rejections, so <code>p(95)&lt;180</code> here does <strong>not</strong> mean the same thing as <code>OK_p95 &lt;= 180</code> in Demo 4 (HTTP 200 only). When fast 503s spike, aggregate <code>http_req_duration</code> can look artificially low — in production k6 scripts, set latency thresholds on <code>http_req_duration{expected_response:true}</code> alongside <code>http_req_failed</code>.</p>

<p>Put all six tests together into one standard pre-launch execution sequence:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Smoke</span><span class="lz-t">Gate check (1 min)</span><span class="lz-d">Verify scripts, routes, auth, JSON schemas, and rough latency. Fail &rArr; stop immediately.</span></div>
<div class="lz-step"><span class="lz-k">2. Load</span><span class="lz-t">Normal peak (15–30 min)</span><span class="lz-d">Discard 1–2 min warm-up; confirm SLO passes in steady state with &ge;30% resource headroom.</span></div>
<div class="lz-step"><span class="lz-k">3. Soak</span><span class="lz-t">Endurance (4–12h overnight)</span><span class="lz-d">Hold moderate load for at least several hours; verify post-GC heap, free DB pool, FDs, and disk stay flat.</span></div>
<div class="lz-step"><span class="lz-k">4. Stress &amp; Spike</span><span class="lz-t">Overload &amp; surge</span><span class="lz-d">Verify graceful shedding (503 vs unbounded queue), backlog drain, and automatic recovery back to baseline.</span></div>
<div class="lz-step"><span class="lz-k">5. Breakpoint</span><span class="lz-t">Ceiling + auto-abort</span><span class="lz-d">Find exact max SLO-passing RPS and safe capacity target for next quarter&#39;s scaling plan.</span></div>
</div>

<h3>6. "What if…?", real-world incidents, and the attacker&#39;s angle</h3>
<p>Test your instincts against three realistic "what if" questions, documented public incidents, and how attackers exploit untested failure modes:</p>
<ul>
<li><strong>What if you only have 1 hour before a new feature release — which two tests do you run?</strong> Always run <strong>Smoke</strong> (2 minutes — catches broken routes, auth, and schemas) followed by an <strong>Average-Load test</strong> (15–20 minutes — proves normal peak SLOs hold without regression). Never skip Smoke, and never burn your only hour on a Breakpoint test that leaves staging dirty right before deploy.</li>
<li><strong>What if during a 6-hour soak test, <code>rss</code> climbs slowly from 180 MB to 310 MB, but post-GC <code>heapUsed</code> stays completely flat at 45 MB?</strong> Remember <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-2-bo-nho">Observability 5.2</a>: V8 does not always hand freed heap pages back to the OS, <em>or</em> the leak may live outside the JS heap in <code>external</code>/<code>arrayBuffers</code> (native C++ buffers such as Sharp image processing or unclosed streams). Check <code>external</code> and <code>arrayBuffers</code> separately before blaming JS objects!</li>
<li><strong>What if you run a Breakpoint test on shared staging without setting <code>abortOnFail</code>?</strong> Once the server passes its ceiling, the ramp keeps hammering harder and harder for another 15 minutes — exhausting PostgreSQL connections, filling disk logs, and locking out every other developer and QA tester on staging. Breakpoint tests always need an announced window (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>) <em>and</em> an automatic abort threshold.</li>
</ul>

<p><strong>Real-world incidents and practical engineering lessons:</strong></p>
<ul>
<li><strong>Ticketmaster — Taylor Swift Eras Tour presale (15/11/2022):</strong> The platform was overwhelmed right when ticket sales opened <em>(stated qualitatively here, with no invented numbers or unverified root-cause attribution)</em> — a reminder to run <strong>spike tests</strong> before major sales openings to check queue bounds and load shedding.</li>
<li><strong>HealthCare.gov launch (01/10/2013):</strong> The site suffered severe failures immediately upon public launch <em>(stated qualitatively)</em> — illustrating the real-world risk of opening major public launches without thorough pre-launch load testing.</li>
<li><strong>Cloudflare outage (18/11/2025, <a href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">official postmortem</a>):</strong> A ClickHouse permissions change caused the Bot Management feature-file query to return duplicate rows, suddenly nearly doubling the file size across the network, exceeding a pre-allocated 200-feature limit in the Rust FL2 core proxy (an unhandled <code>unwrap()</code>), and triggering widespread 5xx errors from 11:20 UTC until full recovery at 17:06 UTC. This illustrates the <strong>limits of load and soak testing</strong>: the failure was a sudden config-generation doubling, not gradual resource accumulation, so neither soak nor breakpoint tests would have caught it. The actual postmortem lessons are to <strong>validate internally generated config files as strictly as untrusted user input, enforce explicit limits with graceful error handling instead of panicking, add global kill-switches, and roll out config changes progressively</strong>.</li>
<li><strong>cuongthai.com (real operational lessons):</strong> Missing route <code>/api/v1/gifs</code> returning 404 (<strong>02/07/2026</strong> &rArr; Smoke test gate), VPS disk dropping to <code>1.8 GB</code> with <code>no space left on device</code> (<strong>18/08/2026</strong> &rArr; slow resource exhaustion like Soak testing watches), and Cloudflare cutting requests past <strong>~100–125 seconds</strong> with HTTP <code>524</code> (exactly what happens in production when an unbounded queue under a Spike lets wait times blow past proxy timeouts!).</li>
</ul>

<p><strong>The attacker&#39;s angle — exploiting the exact tests teams skip:</strong></p>
<ul>
<li><strong>Angle 1 — Low-and-slow resource exhaustion (exploiting skipped Soak tests):</strong> Attackers do not always send loud 10,000 RPS floods that trigger WAF rate limits. If your API leaks a DB connection on a <code>409</code>/<code>400</code> error path or caches arbitrary keys in an unbounded <code>Map</code> (just like Demo 3 BEFORE), an attacker sending a quiet trickle of malformed or unique requests below your rate limit can drain your connection pool or trigger an OOM crash (<code>exit 137</code>) in minutes!</li>
<li><strong>Angle 2 — Synchronized burst against unbounded queues (exploiting skipped Spike tests):</strong> Sending short, sharp bursts against an API with no queue cap (Demo 2 C2) creates a backlog that keeps normal users timing out even <em>after</em> the burst stops — amplifying a cheap attack into prolonged downtime.</li>
</ul>
<p><strong>Defenses:</strong> Bound every cache (LRU + max size + TTL) and every request queue (reject excess quickly with <code>503</code>/<code>429</code>); always release DB connections and handles inside <code>finally</code>; run Smoke, Spike, and Soak tests on your own staging before launch (and study traffic defense thoroughly in <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a> when that course opens). Remember the legal boundary from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>: only load-test <code>127.0.0.1</code> or systems you own / have written permission to test.</p>

<h3>How teams do this at work</h3>
<p>Mature backend, QA, and SRE teams map the six test types straight onto their engineering calendar instead of running ad-hoc scripts:</p>
<ol>
<li><strong>Smoke performance test in CI on every PR / deploy:</strong> A 30–60 second k6 smoke run checks status codes, JSON schemas, and loose latency thresholds right after staging deploy (we will wire this into GitHub Actions in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Lesson 4.5</a> when it launches) to catch broken routes and severe regressions automatically.</li>
<li><strong>Approved test plan &amp; staging notice for Load / Stress / Spike:</strong> Before any heavy run on staging, the engineer writes a 1-page plan approved by the Tech Lead: test type and question, target RPS, pass/fail criteria pulled from SLOs, rollback/abort thresholds, and an advance notice in the team channel so nobody mistakes the test for a real outage.</li>
<li><strong>Overnight Soak before major releases + quarterly Breakpoint for capacity planning:</strong> Soak tests run for at least several hours (typically 4–12 hours overnight) while Prometheus/Grafana tracks post-GC heap floor, DB pool active/free counts, file descriptors, and disk space. Breakpoint tests run quarterly (with <code>abortOnFail</code> enabled) and produce a before/after capacity report for Tech Leads to plan VPS/cloud scaling ahead of peak seasons (see also <a href="/courses/van-hanh-he-thong-lon">Operating Systems at Millions-of-Users Scale</a> when it launches).</li>
</ol>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>[Intern / Fresher] "What is the difference between a load test, a stress test, and a spike test? Give a concrete example for each."</strong><br>
<em>Model answer:</em> A <strong>load test</strong> holds expected normal peak traffic (derived from measured peak production logs/analytics &times; a headroom factor, run for 15–30 minutes in steady state after warm-up) to verify we meet SLOs with headroom. A <strong>stress test</strong> ramps <em>above</em> normal peak to see how the system degrades under overload and verify it <strong>recovers</strong> cleanly when load returns to normal. A <strong>spike test</strong> jumps almost instantly from low baseline to a massive burst (e.g., 60 &rarr; 360 RPS at 07:00 lab registration or a flash sale) and drops straight back, testing queue limits, load shedding, and backlog drain speed.<br>
<em>Follow-up ("why?"):</em> "Why is the recovery phase mandatory in stress and spike tests?" &rarr; Because a system that survives a peak only by leaving deadlocked threads, leaked connections, or a massive backlog queue is still broken for users who arrive after the peak ends.<br>
<em>Common mistake:</em> Saying "load test is small and stress test is big" without mentioning SLO verification, overload degradation mode, suddenness of a spike, or post-peak recovery.</li>

<li><strong>[Fresher &rarr; 1–2 years] "Your API passed a 15-minute load test with 12 ms p95 and 0% errors, yet in production it crashes after a few days with connection pool timeouts or OOMKilled (exit 137). Which test type was missing, and what metrics would you watch?"</strong><br>
<em>Model answer:</em> A <strong>soak (endurance) test</strong> was missing. Short 15-minute tests finish long before slow leaks exhaust a pool or container RAM. I would run a steady moderate load (50–80% of peak) for at least several hours (typically 4–12 hours overnight) and track <strong>resource slopes</strong> alongside latency: post-GC <code>heapUsed</code> floor (and <code>external</code>/<code>arrayBuffers</code>), free vs. active DB pool connections, open file descriptors, and free disk space. Even when <code>p95</code> still looks flat at 12 ms, a steadily climbing heap floor or steadily shrinking free-connection count proves a leak before the sudden cliff hits.<br>
<em>Follow-up ("why?"):</em> "Why did Demo 3&#39;s <code>OK_p95</code> stay at 12 ms while 9 out of 10 pool connections were already leaked?" &rarr; Because as long as at least 1 connection remains free fast enough for 8 ms queries, requests keep succeeding — until the 10th connection leaks and throughput instantly drops to zero.<br>
<em>Common mistake:</em> Suggesting a higher-RPS stress test instead of a longer-duration soak test — raising RPS for 2 minutes rarely catches time-based leaks cleanly and mixes overload noise into the signal.</li>

<li><strong>[1–2 years] "Why should you always run a smoke test first, and how does a performance smoke test differ from a breakpoint test?"</strong><br>
<em>Model answer:</em> A <strong>smoke test</strong> runs first at tiny load (1–5 VUs / a few RPS for seconds–1 min) to verify the test script, auth, routes, and JSON schemas work and run a quick latency sanity check — preventing hours of wasted load testing against <code>404</code>/<code>401</code>/<code>500</code> fast errors (as happened when skipping smoke in Demo 1). A <strong>breakpoint test</strong> is the opposite end of the spectrum: it ramps load upward continuously until SLOs break or a safety <code>abortOnFail</code> threshold fires, finding the max SLO-passing capacity ceiling.<br>
<em>Follow-up ("why?"):</em> "Why must a breakpoint test include an automatic abort threshold?" &rarr; Without <code>abortOnFail</code>, the load generator keeps escalating after the system has already failed, risking database exhaustion or outage for everyone sharing staging.<br>
<em>Common mistake:</em> Thinking a smoke test only checks <code>GET /health</code> — a real smoke test must touch every core endpoint and assert both HTTP status and response payload structure.</li>

<li><strong>[3+ years] "During a spike test on an API with an unbounded in-memory queue, error rate is 0% but post-spike recovery p95 stays above 600 ms. A colleague argues 0% errors is better than returning 503. How do you respond with data?"</strong><br>
<em>Model answer:</em> Zero HTTP 5xx inside the app is an illusion if latency explodes past user patience or upstream proxy timeouts (e.g., Cloudflare&#39;s ~100–125 s <code>524</code> cutoff) and retries multiply the wave. As the Demo 2 simulation showed, an unbounded queue piled up 134 waiting requests so <em>even healthy users arriving after the spike</em> waited <code>613 ms OK_p95</code> (and longer spikes drain even slower per <code>backlog &divide; (capacity &minus; baseline)</code>), whereas bounding the queue and returning fast <code>503</code> load shedding traded off <code>33.6%</code> overflow rejections during the burst to keep served users at <code>94 ms OK_p95</code> and achieve <strong>much faster post-spike recovery with only a mild residual tail</strong> (<code>72 ms OK_p95</code> while the final 12 queued jobs drained). Always report <code>Err%</code> alongside <code>OK_p95</code> so the trade-off is transparent: controlled fast failure protects the majority of users and prevents cascading collapse.<br>
<em>Follow-up ("why?"):</em> "How do you pair fast 503 load shedding with client behavior?" &rarr; Return <code>Retry-After</code> headers and ensure clients use bounded exponential backoff with jitter rather than tight immediate retry loops.<br>
<em>Common mistake:</em> Treating <code>0%</code> server error rate as an absolute win without checking tail response time, proxy timeouts, and post-spike backlog drain — or conversely showing off low <code>OK_p95</code> while hiding the <code>503</code> rejection rate.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>node chay/perf-2-1-loai-test/01-smoke-first.mjs</code>. Compare the blind 200 RPS run (<code>All_p99</code> vs <code>HTTP 404</code> count) against the 20-request Smoke test before and after fixing routes; notice the gap between <code>Median</code> and <code>Max</code> caused by cold start on request #1.</li>
<li>Run <code>node chay/perf-2-1-loai-test/02-load-stress-spike.mjs</code>. Record the three time-compressed mechanisms on the same server: Load (<code>100–140 RPS</code>), Stress + Recovery (<code>180 &rarr; 320 &rarr; 100 RPS</code>), and Spike recovery comparing <code>C2 BEFORE</code> (compute the drain time <code>MaxQ &divide; (228 &minus; 60)</code>) vs <code>C1 AFTER</code> (always log the <code>Err%</code> 503 rejection rate alongside <code>OK_p95</code>).</li>
<li>Run <code>node chay/perf-2-1-loai-test/03-soak-memory-and-pool-leak.mjs</code>. Verify that <code>Win 1/6</code> in <code>BEFORE</code> has <code>503_TO = 0</code> and fast <code>OK_p95</code>, track the <code>HeapAfterGC</code> climb and <code>PoolFree</code> drop across <code>Win 1/6 &rarr; Win 6/6</code>, and confirm <code>AFTER FIX</code> stays completely flat.</li>
<li>Run <code>node chay/perf-2-1-loai-test/04-breakpoint-with-abort.mjs</code>. Note the <code>Max SLO-passing RPS</code>, <code>ABORTED!</code> step, and compare the theoretical ceiling gain (<code>2.8&times;</code>) against the <code>60 RPS</code> step-measured ratio (<code>3.3&times;</code>), as well as <code>GoodRPS &lt; 600</code> at the <code>600 RPS</code> step.</li>
<li>Open your <code>perf-log.md</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Project Milestone 0</a> and add a <strong>6-Test Planning Table</strong> for LabFlow (or your chosen course project): for each of the 6 test types, write the exact question it will answer, where target load comes from, pass/fail criteria, target endpoints, and when you will run it.</li>
</ol>
<p><strong>Done when:</strong> You have real output from all four scripts in <code>chay/perf-2-1-loai-test/</code> on your machine, you can point to the exact window where Demo 3&#39;s pool hits <code>0/10</code> and the exact step where Demo 4 triggers <code>ABORTED!</code>, and your 6-Test Planning Table (with pass/fail criteria) is saved in <code>perf-log.md</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Smoke test</span><span class="v">Minimal-load pre-flight check (seconds–1 min) confirming scripts, routes, auth, schemas, and rough latency before running heavier tests.</span></div>
<div class="kv"><span class="k">Load test (Average-Load)</span><span class="v">Steady test at realistic normal peak traffic (15–30 min in steady state after warm-up) to confirm SLOs pass with safe resource headroom.</span></div>
<div class="kv"><span class="k">Stress test &amp; Recovery</span><span class="v">Test pushing load above normal peak then stepping back down to verify graceful degradation and automatic recovery.</span></div>
<div class="kv"><span class="k">Spike test</span><span class="v">Near-instant massive traffic surge followed by a sharp drop, probing queue limits, load shedding, autoscaling, and backlog drain.</span></div>
<div class="kv"><span class="k">Soak / Endurance test</span><span class="v">Moderate load sustained for at least several hours (typically 4–12h overnight) to expose slow memory leaks, connection-pool leaks, FD leaks, and disk exhaustion.</span></div>
<div class="kv"><span class="k">Breakpoint test</span><span class="v">Continuous upward ramp with safety auto-abort (<code>abortOnFail</code>) to locate the max SLO-passing RPS and capacity limit.</span></div>
<div class="kv"><span class="k">Load shedding (Bounded queue)</span><span class="v">Capping waiting queue length and rejecting excess traffic quickly (e.g., HTTP <code>503</code>) so served users stay fast and post-spike recovery is much faster (leaving only a mild residual tail while the bounded queue drains).</span></div>
<div class="kv"><span class="k">VU &middot; FD (ulimit -n) &middot; Exit 137 (OOM/SIGKILL)</span><span class="v"><code>VU</code> = Virtual User running a load script; <code>FD</code> = OS file descriptor for each open socket/file (capped by <code>ulimit -n</code>); <code>exit 137</code> (<code>128 + SIGKILL 9</code>) = process force-killed by the OOM killer.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Never call every benchmark a "stress test": <strong>smoke</strong>, <strong>load</strong>, <strong>stress</strong>, <strong>spike</strong>, <strong>soak</strong>, and <strong>breakpoint</strong> each answer a different engineering question and require a different load shape, pass/fail criteria, and observation lens.</li>
<li><strong>Smoke always comes first:</strong> Demo 1 caught broken <code>404</code>/<code>500</code> routes in <code>23 ms</code> with 20 requests, avoiding the blind-load mirage where 200 instant <code>404</code>s looked like <code>All_p99 = 2.41 ms</code>; with only 5 samples/endpoint, read <code>Median/Max</code> (a real baseline needs several dozen warmed-up samples).</li>
<li><strong>Same server, different shapes (time-compressed simulation):</strong> Demo 2 illustrated that an unbounded queue under a 6&times; spike piled up <code>MaxQ = 134</code> (draining in <code>134 &divide; (228 &minus; 60) &approx; 0.8 s</code>, pushing post-spike <code>OK_p95</code> to <code>613.2 ms</code>), whereas bounding the queue with fast <code>503</code> load shedding (rejecting <code>33.6%</code> during the burst) recovered much faster with only a mild residual tail (<code>72.1 ms</code>). Always report <code>Err%</code> alongside <code>OK_p95</code>, and run real load tests for 15–30 minutes in steady state (discarding 1–2 min warm-up).</li>
<li><strong>Soak tests catch silent killers that short tests miss:</strong> Run for at least several hours (typically 4–12h overnight); in time-compressed Demo 3, Window 1 looked 100% green (<code>12.1 ms p95, 0 timeouts</code>), yet by Window 6 an unbounded <code>Map</code> tripled heap floor (<code>11.5 &rarr; 33.0 MB</code>) and a missing <code>release()</code> on a <code>409</code> branch drained the pool to <code>0/10</code> (<code>48</code> timeouts) — fixing both flattened heap at <code>14.9 MB</code> and kept <code>PoolFree = 10/10</code>.</li>
<li><strong>Breakpoint tests find capacity ceilings safely:</strong> Demo 4 simulated cutting <code>setTimeout</code> from <code>28 ms &rarr; 10 ms</code> (theoretical ceiling up <code>2.8&times;</code> from <code>214 &rarr; 600 RPS</code>; measured as <code>3.3&times;</code> from <code>180 &rarr; 600 RPS</code> due to 60 RPS step size, and at <code>600 RPS</code> <code>GoodRPS = 573.3 &lt; 600</code> is already saturated). Never call max SLO-passing RPS "the knee," and always verify real SQL index gains with <code>EXPLAIN ANALYZE</code> or <code>pgbench</code> on real PostgreSQL.</li>
<li>Next in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Lesson 2.2 — Open vs. closed workload models</a> (when that lesson launches): how to choose the exact traffic arrival model behind every one of these six test types.</li>
</ul>

<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 — Official Documentation</span><span class="lc-sub">Reference guide for k6 load-testing types (smoke, average-load, stress, spike, soak, breakpoint), executors, and abortOnFail thresholds.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">How to pair latency, traffic, errors, and saturation signals so soak and stress tests expose hidden degradation early.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected — Reliability Pillar</span><span class="lc-sub">Best practices for load shedding, graceful degradation, surge handling, and verifying recovery after stress and spike events.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/en/learn/getting-started/profiling" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js — Official Profiling Guide</span><span class="lc-sub">How to inspect V8 heap behavior and diagnose memory leaks uncovered during soak tests on Node.js services.</span></span>
</a>
<a class="link-card" href="https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">HikariCP — About Pool Sizing</span><span class="lc-sub">Why finite connection pools exist, why leaks and oversized queues degrade throughput, and how to reason about database capacity.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.1 · Các loại test và mô hình tải</span>
<h2>Smoke, load, stress, spike, soak và breakpoint test: mỗi loại trả lời một câu hỏi khác</h2>
<p class="lead">Ở Chương 1 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">1.1</a>–<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-6-lab">1.6</a>), bạn đã học cách đo trung thực để không bị số trung bình hay coordinated omission lừa. Sang Chương 2, có một lỗi kinh điển mà rất nhiều bạn sinh viên mới đi thực tập (<em>On-the-Job Training</em> — kỳ thực tập tại doanh nghiệp) dính ngay ở ticket đầu tiên: gọi chung mọi bài đo tải là <em>"stress test"</em> rồi bắn tải lung tung trong hai phút. Trong kỹ thuật hiệu năng thực chiến, có <strong>sáu loại test riêng biệt</strong> — <strong>smoke</strong> (kiểm thử khói), <strong>load</strong> (kiểm thử tải thường ngày / trung bình), <strong>stress</strong> (kiểm thử quá tải), <strong>spike</strong> (kiểm thử đột biến), <strong>soak</strong> (kiểm thử bền bỉ) và <strong>breakpoint</strong> (kiểm thử tìm điểm gãy) — và mỗi loại trả lời một câu hỏi kỹ thuật hoàn toàn khác nhau. Học xong bài này, bạn sẽ tự tay chạy đo minh hoạ cơ chế trước–sau cho cả sáu kiểu trên API LabFlow, thấy rõ vì sao luôn phải chạy smoke trước mọi thứ, bắt tận tay lỗi rò rỉ bộ nhớ lẫn cạn connection pool mà bài test ngắn bỏ lọt hoàn toàn, và hiểu cách tìm trần công suất an toàn bằng cơ chế tự ngắt.</p>

<h3>1. Sáu loại test, sáu câu hỏi hoàn toàn khác nhau</h3>
<p>Hãy quay lại hình ảnh <strong>quán phở giờ trưa</strong> trong tuần tổng duyệt trước ngày khai trương. Bạn sẽ không bao giờ kiểm tra mọi rủi ro chỉ bằng một buổi thử duy nhất:</p>
<ul>
<li><strong>Smoke test (kiểm thử khói):</strong> Bật bếp nấu thử <em>đúng hai bát</em> để kiểm xem bếp gas có đánh lửa không, nồi nước dùng có quên muối không, máy in hoá đơn có ra giấy không. Chỉ mất 2 phút; nếu bếp không lên lửa thì huỷ ngay buổi tổng duyệt lớn.</li>
<li><strong>Load test / Average-load test (kiểm thử tải trung bình / ngày thường):</strong> Mời đúng <em>120 thực khách</em> vào ăn trong một tiếng — khớp với giờ cao điểm trưa thứ Ba dự kiến — để chắc chắn bát nào cũng lên bàn dưới 5 phút mà bếp vẫn thong thả.</li>
<li><strong>Stress test (kiểm thử quá tải):</strong> Mời <em>260 thực khách</em> (vượt đỉnh bình thường) để quan sát bếp <em>méo mó ra sao khi quá sức</em> — quầy nào nghẽn trước — và quan trọng nhất: khi đoàn khách rút đi, quán quay về 100 khách bình thường thì bếp có <strong>tự hồi phục (recovery)</strong> không hay phải tắt hết mở lại từ đầu.</li>
<li><strong>Spike test (kiểm thử đột biến):</strong> Quán đang vắng bỗng có <em>bốn xe khách đổ ập 300 người vào đúng 12:00</em>, rồi 10 phút sau lại vắng tanh. Hàng người có tràn ra đường làm tắc luôn cả tiếng tiếp theo, hay quán từ chối khéo phần vượt sức rồi lập tức phục vụ mượt lại?</li>
<li><strong>Soak / Endurance test (kiểm thử bền bỉ):</strong> Mở bán ở mức khách <em>vừa phải nhưng liên tục suốt 12 tiếng</em> từ sáng tới khuya. 10 phút đầu mọi thứ hoàn hảo, nhưng tới tiếng thứ 6 thùng rác đầy tràn, nồi nước dùng cạn dần, bát bẩn ùn ứ không ai rửa kịp — những lỗi rò rỉ tài nguyên chậm mà buổi thử ngắn không bao giờ thấy được.</li>
<li><strong>Breakpoint test (kiểm thử tìm điểm gãy):</strong> Cứ 5 phút lại nhận thêm một bàn mới không dừng cho tới khi khách phải chờ quá 15 phút hoặc bếp báo lỗi, rồi <em>dừng ngay lập tức</em> để chốt chính xác trần sức chứa tối đa của quán hiện tại.</li>
</ul>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Smoke test — "Kịch bản và hệ thống có chạy nổi không đã?"</div><div class="lz-nsub">Tải siêu nhỏ (1–5 VU — <em>Virtual User</em>, tức người dùng ảo chạy kịch bản tải độc lập — hoặc vài RPS trong vài giây–1 phút). Kiểm cú pháp kịch bản, route, xác thực, schema JSON và độ trễ ước lượng trước khi đốt thời gian vào bài tải nặng.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Load test — "Ngày cao điểm bình thường có đạt SLO không?"</div><div class="lz-nsub">Giữ đều mức tải dự kiến ngoài thực tế (15–30 phút ở trạng thái ổn định trên staging, sau khi bỏ giai đoạn làm nóng). Chứng minh <code>p95</code>/<code>p99</code> và tỉ lệ lỗi đều xanh, còn khoảng trống tài nguyên an toàn.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Stress test — "Vượt đỉnh thì hỏng kiểu gì, và có tự hồi phục không?"</div><div class="lz-nsub">Đẩy tải vượt hẳn đỉnh thường ngày, giữ một nhịp, rồi hạ về bình thường. Kiểm cách xuống cấp êm (graceful degradation) và khả năng tự đứng dậy.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Spike test — "Sống nổi qua cú tăng đột ngột 5–10 lần không?"</div><div class="lz-nsub">Tải dựng đứng gần như tức thời (flash sale, push notification, 07:00 mở đăng ký phòng lab) rồi tụt đột ngột. Soi giới hạn hàng đợi, cắt tải 503, <em>autoscale</em> (tự động thêm/bớt số máy chủ hoặc container theo tải) và tốc độ xả tồn đọng.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Soak test — "Chạy nhiều giờ liền có rỉ máu tới chết không?"</div><div class="lz-nsub">Tải vừa phải kéo dài tối thiểu vài giờ (thường 4–12 giờ qua đêm). Phơi bày rò rỉ bộ nhớ, cạn connection pool, rò <em>file descriptor</em> (FD — bộ mô tả tệp, mỗi socket mạng hoặc tệp mở chiếm một cái), đầy ổ đĩa log và phình bảng CSDL.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Breakpoint test — "Giới hạn trần thật sự nằm ở đúng bao nhiêu RPS?"</div><div class="lz-nsub">Tăng tải liên tục tới khi vỡ SLO hoặc chạm ngưỡng tự ngắt an toàn. Cho ra trần công suất đạt SLO để tính kế hoạch dung lượng và ngân sách máy chủ.</div></div></div>
</div>

<table>
<thead><tr><th>Loại test</th><th>Hình dạng tải</th><th>Thời lượng thực tế (staging)</th><th>Tín hiệu cốt lõi cần soi</th><th>Khi nào đội ngũ chạy</th></tr></thead>
<tbody>
<tr><td><strong>Smoke</strong> (Khói)</td><td>Phẳng, siêu nhỏ (1–5 VU / 5–20 RPS)</td><td>15 giây – 2 phút</td><td>Mã HTTP 2xx, schema JSON, lỗi kịch bản, độ trễ ước lượng (<code>median</code>/<code>max</code>)</td><td><strong>Trước mọi bài test nặng</strong> &amp; mỗi PR/deploy trong CI</td></tr>
<tr><td><strong>Load</strong> (Tải thường ngày)</td><td>Làm nóng &rarr; giữ đều đỉnh ngày thường &rarr; hạ dần</td><td>15 – 30 phút (ở trạng thái ổn định)</td><td><code>p50</code>/<code>p95</code>/<code>p99</code> so với SLO, tỉ lệ lỗi, khoảng trống CPU/pool (&lt;70%)</td><td>Trước khi phát hành, sau mỗi tối ưu, chạy định kỳ</td></tr>
<tr><td><strong>Stress</strong> (Quá tải)</td><td>Tăng vượt đỉnh thường ngày &rarr; giữ &rarr; hạ về bình thường</td><td>15 – 45 phút</td><td>Đường xuống cấp, cách trả lỗi 5xx, <strong>hồi phục sau đỉnh</strong></td><td>Trước đợt ra mắt lớn hoặc mùa cao điểm dự báo tăng tải</td></tr>
<tr><td><strong>Spike</strong> (Đột biến)</td><td>Nền thấp &rarr; vọt thẳng đứng &rarr; tụt gấp về nền</td><td>5 – 15 phút</td><td>Hàng đợi phình, cắt tải 503 nhanh vs timeout, <strong>tốc độ xả tồn đọng</strong></td><td>Trước flash sale, mở bán vé, chiến dịch push, giờ mở đăng ký</td></tr>
<tr><td><strong>Soak</strong> (Bền bỉ)</td><td>Tải vừa phải đều đặn (50–80% đỉnh thường ngày)</td><td>Tối thiểu vài giờ; thường 4–12 giờ qua đêm</td><td><strong>Độ dốc theo thời gian:</strong> đáy <code>heapUsed</code> sau GC, số kết nối pool trống, FD, đĩa trống</td><td>Chạy qua đêm trước bản phát hành lớn hoặc nâng cấp driver/runtime</td></tr>
<tr><td><strong>Breakpoint</strong> (Điểm gãy)</td><td>Tăng bậc/tuyến tính liên tục + tự ngắt an toàn</td><td>Tới lúc tự ngắt (thường 10–40 phút)</td><td>Đúng mức RPS vỡ SLO (<code>SLO_BREACH</code>), tài nguyên chạm trần đầu tiên</td><td>Hoạch định dung lượng theo quý, chọn gói VPS/cloud vừa túi tiền</td></tr>
</tbody>
</table>
<p><em>Vì sao Soak test cần tối thiểu vài giờ (thường 4–12 giờ qua đêm)?</em> Vết rò rỉ nhỏ giọt (vài KB RAM hay 1 kết nối sau hàng trăm request) cần đủ số request tích luỹ và đủ chu kỳ dọn rác GC mới tạo thành độ dốc tách hẳn khỏi nhiễu dao động bình thường; chạy 4–12 giờ qua đêm vừa đủ lộ xu hướng rõ ràng, vừa không chiếm mất staging ban ngày của cả đội.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gọi mọi bài đo tải là "stress test" trong ticket, Slack và phỏng vấn.</strong> Nếu Tech Lead giao bạn chạy <em>load test</em> để xác nhận hệ thống đạt SLO ngày thứ Ba mà bạn lại chạy <em>breakpoint test</em> đánh sập staging, bạn vừa làm phiền cả đội vừa trả lời sai câu hỏi. Ngược lại, nếu bạn chạy <em>load test</em> 2 phút rồi báo "đã soak test xong", một chỗ rò kết nối nhỏ giọt vẫn sẽ đánh sập production lúc 03:00 sáng ba ngày sau. Hãy gọi tên bài test đúng theo <strong>câu hỏi</strong> bạn cần trả lời.</p></div>

<h3>2. Smoke test trước mọi thứ (Demo 1)</h3>
<p>Trước khi đặt lịch chiếm môi trường staging 30 phút hay bắn hàng trăm request mỗi giây, việc đầu tiên luôn là chạy <strong>smoke test (kiểm thử khói)</strong>. Cái tên này xuất phát từ ngành điện tử phần cứng: đóng điện thử một lát xem mạch có bốc khói không rồi mới đo đạc chuyên sâu. Trong kiểm thử hiệu năng, smoke test chỉ bắn một dòng tải siêu nhỏ qua toàn bộ endpoint trong kịch bản để xác minh ba điều: (1) <em>kịch bản test</em> của bạn không sai chính tả URL, không thiếu header xác thực; (2) <em>bản deploy mục tiêu</em> đã gắn đủ route và nạp đúng biến môi trường; và (3) kiểm nhanh độ trễ không bị bất thường nghiêm trọng (lưu ý: muốn lấy <strong>độ trễ sàn baseline thật</strong> thì cần vài chục mẫu sau khi đã làm nóng, không thể kết luận từ chỉ 5 request).</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-12-7-trien-khai">API Design 12.7 — Checklist triển khai &amp; smoke test</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-17-6-deploy-hong-quay-lui">Node.js 17.6 — Khi deploy nói dối: build cũ, smoke test, quay lui</a>: các bài đó dạy smoke test <em>chức năng</em> sau deploy để quyết định quay lui. Ở đây ta đi sâu vào <strong>smoke performance test</strong> đóng vai trò chốt chặn bắt buộc trước mọi bài tải nặng (Load/Stress/Spike/Soak/Breakpoint) — và đo tận mắt cái giá của việc bỏ qua nó.</p></div>

<div class="note-ct"><strong>Bài học thật của cuongthai.com — vì sao smoke test route là chốt sống còn:</strong> Ngày <strong>02/07/2026</strong>, production từng chạy nhầm bản build cũ (dựng dở) chưa gắn route <code>/api/v1/gifs</code> dẫn tới lỗi <code>404</code> — hệ quả là web thêm ngay cửa kiểm smoke-test sau deploy, route cốt lõi nào trả 404 thì coi deploy hỏng. Ngày <strong>18/08/2026</strong>, dựng ảnh backend bằng nhầm Dockerfile (nền Alpine/musl nhưng engine Prisma bản glibc) khiến build xanh, đẩy xanh, tráo container xanh nhưng backend khởi động lại vô tận, <strong>API chết 502 khoảng bảy phút</strong>. "Build xanh" chưa bao giờ đồng nghĩa "runtime sống" — một lượt smoke test dưới 1 giây bắt được ngay trước khi tải thật hay load test chạm vào.</div>

<p>Hãy xem tận mắt chuyện gì xảy ra khi bỏ qua Smoke trong <code>chay/perf-2-1-loai-test/01-smoke-first.mjs</code>. Ta bật một tiến trình API LabFlow riêng (<code>127.0.0.1:19738</code>) ở chế độ lỗi (<code>broken</code>): route <code>/api/bookings</code> bị gắn lệch prefix nên trả <code>404</code>, còn <code>/api/profile</code> thiếu biến môi trường <code>JWT_SECRET</code> nên trả <code>500</code>. Đầu tiên ta mô phỏng một lập trình viên <strong>bỏ qua Smoke</strong> và lao thẳng vào bắn tải mở 200 RPS lên <code>/api/bookings</code>; sau đó ta chạy <strong>cổng kiểm Smoke 20 request</strong> trên cả bản lỗi lẫn bản đã sửa:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-2-1-loai-test/01-smoke-first.mjs (cổng Smoke kiểm mã trạng thái + schema JSON trước khi chạy tải nặng)</span>
const checks = [
  { path: &#39;/api/health&#39;,   expect: (j) =&gt; j &amp;&amp; j.ok === true },
  { path: &#39;/api/rooms&#39;,    expect: (j) =&gt; j &amp;&amp; Array.isArray(j.items) &amp;&amp; j.items.length &gt; 0 },
  { path: &#39;/api/bookings&#39;, expect: (j) =&gt; j &amp;&amp; Array.isArray(j.bookings) },
  { path: &#39;/api/profile&#39;,  expect: (j) =&gt; j &amp;&amp; typeof j.user === &#39;string&#39; },
];
<span class="tok-comment">// Chỉ 5 request/endpoint: thất bại cực nhanh trong vài chục ms nếu có route 404/500 hoặc sai JSON</span>
for (const c of checks) {
  for (let i = 0; i &lt; 5; i++) {
    const r = await httpGet(c.path);
    if (r.status === 200 &amp;&amp; c.expect(r.json)) okCount++;
  }
}</code></pre>

<p>Chạy Demo 1 trên máy của bạn:</p>
<pre><code class="language-bash">node chay/perf-2-1-loai-test/01-smoke-first.mjs</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, Node v26.8.1, server tiến trình riêng tại <code>127.0.0.1:19738</code>, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Server 127.0.0.1:19738 (separate process)
5 reqs/endpoint shows Median/Max (not p95) and includes cold start on req #1; single run — numbers will differ

--- SKIPPING SMOKE: Blind Load Test on BROKEN deploy (/api/bookings, 200 RPS) ---
Total=200 | RPS=201.0 | All_p50=0.67ms | All_p95=1.74ms | All_p99=2.41ms
Reality check  : HTTP 200 = 0, HTTP 404 = 200 (100% fast failures disguised as ultra-low latency!)

--- 1. SMOKE TEST ON BROKEN DEPLOY (BEFORE FIX) (20 reqs total, elapsed 23ms) ---
Endpoint       | Status | SchemaOK |  Median |   Max   | Verdict
---------------+--------+----------+---------+---------+--------
/api/health    |    200 |      5/5 |   0.2ms |   0.2ms | PASS
/api/rooms     |    200 |      5/5 |   4.1ms |   4.2ms | PASS
/api/bookings  |    404 |      0/5 |   0.2ms |   0.3ms | FAIL
/api/profile   |    500 |      0/5 |   0.2ms |   0.2ms | FAIL
Gate decision  : NO-GO (abort heavy tests immediately!)

--- 2. SMOKE TEST ON FIXED DEPLOY (AFTER FIX) (20 reqs total, elapsed 72ms) ---
Endpoint       | Status | SchemaOK |  Median |   Max   | Verdict
---------------+--------+----------+---------+---------+--------
/api/health    |    200 |      5/5 |   0.3ms |   3.4ms | PASS
/api/rooms     |    200 |      5/5 |   4.2ms |   4.2ms | PASS
/api/bookings  |    200 |      5/5 |   5.4ms |   5.4ms | PASS
/api/profile   |    200 |      5/5 |   4.0ms |   4.2ms | PASS
Gate decision  : GO (safe to run Load/Stress/Soak)</div>
<p><em>Chú giải cột:</em> <code>All_p50/p95/p99</code> = phân vị độ trễ tính gộp <em>mọi</em> phản hồi (kể cả lỗi 404); <code>SchemaOK</code> = số request vừa trả HTTP 200 vừa khớp cấu trúc JSON kỳ vọng; <code>Median</code> / <code>Max</code> = trung vị và giá trị lớn nhất trong 5 request thử của từng endpoint.</p>

<p>Hãy soi hai điểm đắt giá trong bảng kết quả trên:</p>
<ol>
<li><strong>Bỏ qua Smoke dính ngay ảo giác lỗi trả nhanh (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-4-use-red">Bài 1.4</a>):</strong> Bắn mù 200 RPS lên route <code>/api/bookings</code> đang hỏng in ra con số cực kỳ lung linh <strong><code>All_p50 = 0,67 ms, All_p99 = 2,41 ms</code></strong> — bởi vì cả 200/200 phản hồi đều là lỗi <code>404</code> trả về tức thì mà chẳng hề đụng vào nghiệp vụ hay CSDL!</li>
<li><strong>Smoke bắt gọn cả hai lỗi chỉ trong <code>23 ms</code> với 20 request — và chỉ dùng <code>Median/Max</code> chứ không gọi là <code>p95</code>:</strong> Kiểm tra mã HTTP <em>kèm</em> cấu trúc JSON (<code>SchemaOK</code>) chặn ngay cả route lệch <code>404</code> lẫn thiếu biến môi trường <code>500</code> trước khi bài tải nặng kịp chạy. Sau khi sửa, Smoke tốn <code>72 ms</code>, xác nhận <code>5/5</code> ở mọi route và mở đèn xanh <strong><code>GO</code></strong>. Chú ý vì mỗi endpoint chỉ bắn <strong>5 mẫu</strong> nên <code>p95</code> của 5 mẫu thực chất chính là <code>Max</code>, và request đầu tiên còn dính <strong>khởi động nguội (cold start)</strong> — thấy ngay ở <code>/api/health</code> bản AFTER: <code>Median = 0,3 ms</code> nhưng <code>Max = 3,4 ms</code>! Do đó 5 mẫu chỉ để kiểm nhanh chức năng; muốn lấy độ trễ sàn (baseline) thật, bạn phải làm nóng server trước rồi đo tối thiểu vài chục mẫu.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bấm chạy bài soak test nhiều giờ qua đêm mà không chạy smoke test 30 giây trước.</strong> Giả sử bạn bấm chạy bài soak test lúc 18:00 rồi ra về, nhưng token JWT dùng trên staging vừa hết hạn khiến 100% request nhận <code>401 Unauthorized</code> trả về gần như tức thì — sáng hôm sau mở báo cáo mới phát hiện mất trắng cả đêm đo tải mà chẳng kiểm được dòng code nghiệp vụ nào. Hãy luôn gắn Smoke làm Bước 1 của mọi pipeline load test để Smoke lỗi là dừng ngay tự động.</p></div>

<h3>3. Load vs. Stress vs. Spike: cùng một server, ba kết luận hoàn toàn khác (Demo 2)</h3>
<p>Khi cổng Smoke đã báo <strong>GO</strong>, ba hình dạng tải tiếp theo giúp bạn thăm dò ngày thường, lúc quá tải và cú sốc đột biến. Người mới rất hay lẫn lộn ba loại này, nên hãy tách rạch ròi từng mục tiêu:</p>
<ul>
<li><strong>Load test (kiểm thử tải thường ngày / Average-Load):</strong> Giữ ổn định ở mức <em>cao điểm bình thường dự kiến</em> (mức 100–140 RPS trong demo dưới đây chỉ là con số minh hoạ cho server trần ~228 RPS; ngoài thực tế, bạn <strong>không tự nghĩ ra RPS</strong> mà lấy từ <strong>lưu lượng giờ cao điểm đo được trong access log nginx / analytics &times; hệ số dự phòng</strong>, đồng thời chốt tiêu chí SLO <em>trước khi chạy</em> — ta sẽ thực hành kỹ ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-3-kich-ban">Bài 2.3</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Bài 2.4</a> khi các bài ra mắt). <strong>Tiêu chí đạt:</strong> <code>p95</code>/<code>p99</code> và tỉ lệ lỗi giữ xanh trong ngưỡng SLO suốt cửa sổ ổn định, đồng thời CPU/connection pool vẫn còn khoảng trống an toàn (thường dùng &le;70%).</li>
<li><strong>Stress test (kiểm thử quá tải):</strong> Cố tình đẩy tải <em>vượt quá</em> đỉnh thường ngày — đi qua điểm đầu gối bão hoà bạn đã học ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-3-bao-hoa">Bài 1.3</a> — theo từng bậc có kiểm soát, <strong>rồi hạ trở về mức tải bình thường</strong>. Mục tiêu <em>không phải</em> cố đạt SLO ở 320 RPS (vượt công suất tất nhiên sẽ chậm hoặc từ chối). <strong>Tiêu chí đạt:</strong> hệ thống xuống cấp có kiểm soát (vd trả <code>503</code> gọn thay vì sập tiến trình hay treo chết) và <strong>tự hồi phục</strong> về độ trễ/tỉ lệ lỗi nền khi tải rút về bình thường mà không cần khởi động lại tay.</li>
<li><strong>Spike test (kiểm thử đột biến):</strong> Nhảy gần như tức thời từ nền thấp lên đỉnh khổng lồ (vd <strong>vọt 6&times; ngay lập tức</strong> từ 60 lên 360 RPS — y hệt cảnh sinh viên đồng loạt bấm "Đăng ký phòng lab" lúc 07:00:00 hoặc gửi push notification tới hàng chục nghìn máy cùng lúc) rồi tụt gấp về nền cũ. Khác với stress tăng từ từ, spike không chừa thời gian cho <em>autoscale</em> (tự động thêm máy chủ/container theo tải) kịp khởi động và phơi bày cực kỳ phũ phàng lỗi <strong>hàng đợi vô hạn (unbounded queue)</strong>. <strong>Tiêu chí đạt:</strong> tiến trình không crash/OOM, phần tải vượt sức bị cắt có giới hạn thay vì kẹt timeout hàng loạt, và độ trễ hồi phục về gần mức nền trong khung thời gian cam kết (vd 1–2 phút) sau khi sóng rút.</li>
</ul>

<div class="callout warn"><p><strong>Điều kiện bắt buộc để Load/Soak test ngoài đời không bị nhiễu (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a>):</strong> (1) <strong>Làm nóng (warm-up) &amp; trạng thái ổn định (steady state):</strong> luôn bỏ qua 1–2 phút đầu (khi JIT biên dịch, connection pool và cache đang nguội) và chỉ tính số liệu trong cửa sổ ổn định 15–30 phút; (2) <strong>Staging tương đương production:</strong> môi trường test phải cùng phiên bản runtime/DB, kích cỡ dữ liệu đủ lớn và tỉ lệ CPU/RAM VPS tương xứng để planner CSDL và bộ đệm không cho số đẹp giả (sẽ đi sâu ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-5-moi-truong">Bài 2.5</a> khi bài ra mắt); (3) <strong>Kiểm CPU máy phát tải:</strong> luôn theo dõi CPU, RAM và số socket của chính máy bắn tải để máy phát không tự biến thành nút thắt bóp méo độ trễ.</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Load (Ngày thường)</span><span class="lz-t">Giữ ở 50–70% công suất</span><span class="lz-d">Xác nhận đạt SLO (<code>p95</code>, <code>Err%</code>) và còn dư khoảng trống an toàn cho giờ cao điểm hằng ngày.</span></div>
<div class="lz-step"><span class="lz-k">Stress (Quá tải)</span><span class="lz-t">Đẩy vượt 100% công suất</span><span class="lz-d">Xem kiểu hỏng khi quá sức (503 gọn vs sập/timeout) và soi pool, log, CPU dưới áp lực cực đại.</span></div>
<div class="lz-step"><span class="lz-k">Spike (Đột biến)</span><span class="lz-t">Nhảy vọt 5x–10x tức thì</span><span class="lz-d">Kiểm xem đợt sóng ngắn có chất đầy hàng đợi vô hạn và đầu độc trải nghiệm cả sau khi hết sóng không.</span></div>
<div class="lz-step"><span class="lz-k">Recovery (Sống còn!)</span><span class="lz-t">Hạ thẳng về tải nền</span><span class="lz-d">Chứng minh hệ thống tự quay lại <code>p95</code> bình thường và <code>0%</code> lỗi mà không cần restart tay.</span></div>
</div>

<p>Hãy chạy thử cả ba trên <strong>cùng một server LabFlow</strong> (<code>127.0.0.1:19739</code>, tiến trình riêng, worker pool <code>POOL_LIMIT = 8</code>, thời gian xử lý giả lập <code>35 ms</code> &rArr; công suất lý thuyết tối đa <code>8 / 0,035 &approx; 228 RPS</code>) bằng máy tạo tải mô hình mở (đo <code>Response Time = hoàn tất &minus; thời điểm dự định gửi</code> từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a>; ta sẽ học kỹ mô hình mở vs đóng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Bài 2.2</a> khi bài ra mắt). <em>Lưu ý quan trọng:</em> <strong>Demo 2 cũng là mô phỏng nén thời gian</strong> — mỗi bậc chỉ chạy <code>0,6–1,5 giây</code> (Load chỉ 150–210 request, cú spike 1 giây, pha hồi phục chỉ 48 request) để chạy gọn trong vài giây trên máy bạn. Các con số dưới đây <strong>chỉ minh hoạ cơ chế</strong> (xếp hàng, cắt tải 503, xả tồn đọng), <strong>không phải chứng nhận năng lực server thật</strong>: để đo <code>p99</code> có ý nghĩa thống kê cần ít nhất vài trăm tới vài nghìn mẫu (với 48 mẫu, <code>p99</code> thực chất chỉ là 1 request chậm nhất, dao động rất mạnh), và một bài load test thật cần giữ trạng thái ổn định <strong>15–30 phút</strong>. Hãy soi kỹ Phần <strong>C1</strong> so với <strong>C2</strong> trong <code>chay/perf-2-1-loai-test/02-load-stress-spike.mjs</code>, nơi pha hồi phục chạy <em>nối đuôi liên tục</em> ngay sau cú spike:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-2-1-loai-test/02-load-stress-spike.mjs (Hàng đợi có giới hạn + cắt tải 503 vs Hàng đợi vô hạn)</span>
const POOL_LIMIT = 8;
const MAX_QUEUE = boundedQueue ? 12 : 100000; <span class="tok-comment">// AFTER (C1) so với BEFORE (C2)</span>
const WORK_MS = 35;                           <span class="tok-comment">// Trần lý thuyết ~228 RPS</span>

if (active &lt; POOL_LIMIT) {
  runJob(res);
} else if (queue.length &lt; MAX_QUEUE) {
  queue.push(res);
} else {
  res.writeHead(503, { &#39;Content-Type&#39;: &#39;application/json&#39; });
  res.end(&#39;{&quot;error&quot;:&quot;overloaded&quot;}&#39;);
}</code></pre>

<p>Chạy Demo 2 trên máy của bạn:</p>
<pre><code class="language-bash">node chay/perf-2-1-loai-test/02-load-stress-spike.mjs</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, Node v26.8.1, server tiến trình riêng tại <code>127.0.0.1:19739</code>, mô phỏng nén thời gian, máy tạo tải mô hình mở, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Server 127.0.0.1:19739 (POOL=8, work=35ms, ~228 RPS cap)
Time-compressed mechanism demo (0.6-1.5s stages; real load tests run 15-30 min steady state)
Open-model generator (Response Time = completion - scheduledAt), single run — numbers on your machine will differ

=== A. LOAD TEST (Time-compressed steady-load mechanism: SLO p95&lt;=60ms, Err&lt;=1%) ===
Stage                        | RPS |  OK  |  Err%  |  OK_p50 |  OK_p95  |  OK_p99  | Pool | MaxQ
-----------------------------+-----+------+--------+---------+----------+----------+------+-----
Load: steady 100 RPS (1.5s)  | 100 |  150 |   0.0% |  36.6ms |   38.4ms |   41.8ms |  63% |    0
Load: steady 140 RPS (1.5s)  | 140 |  210 |   0.0% |  36.6ms |   37.8ms |   38.8ms |  75% |    0

=== B. STRESS TEST (Push past ~228 RPS cap, then check RECOVERY at 100 RPS) ===
Stage                        | RPS |  OK  |  Err%  |  OK_p50 |  OK_p95  |  OK_p99  | Pool | MaxQ
-----------------------------+-----+------+--------+---------+----------+----------+------+-----
Stress step 1: 180 RPS       | 180 |  144 |   0.0% |  35.8ms |   38.1ms |   40.1ms |  88% |    0
Stress step 2: 260 RPS       | 260 |  188 |   9.6% |  76.7ms |   98.6ms |  104.3ms | 100% |   12
Stress step 3: 320 RPS       | 320 |  194 |  24.2% |  82.4ms |   94.0ms |   97.0ms | 100% |   12
Stress RECOVERY: 100 RPS     | 100 |  100 |   0.0% |  36.8ms |   40.4ms |   43.2ms |  63% |    0

=== C1. SPIKE TEST — AFTER (Bounded queue MAX_QUEUE=12, fast 503 load shedding) ===
Stage                        | RPS |  OK  |  Err%  |  OK_p50 |  OK_p95  |  OK_p99  | Pool | MaxQ
-----------------------------+-----+------+--------+---------+----------+----------+------+-----
Spike pre-baseline: 60 RPS   |  60 |   36 |   0.0% |  37.0ms |   39.6ms |   39.9ms |  38% |    0
SPIKE BURST (6x!): 360 RPS   | 360 |  239 |  33.6% |  82.5ms |   94.0ms |   95.1ms | 100% |   12
Spike post-recovery: 60 RPS  |  60 |   48 |   0.0% |  37.7ms |   72.1ms |   85.0ms | 100% |   12

=== C2. SPIKE TEST — BEFORE (Unbounded queue — no load shedding) ===
Stage                        | RPS |  OK  |  Err%  |  OK_p50 |  OK_p95  |  OK_p99  | Pool | MaxQ
-----------------------------+-----+------+--------+---------+----------+----------+------+-----
Spike pre-baseline: 60 RPS   |  60 |   36 |   0.0% |  37.2ms |   38.9ms |   39.2ms |  38% |    0
SPIKE BURST (6x!): 360 RPS   | 360 |  360 |   0.0% | 325.7ms |  596.3ms |  623.3ms | 100% |  134
Spike post-recovery: 60 RPS  |  60 |   48 |   0.0% | 345.6ms |  613.2ms |  638.8ms | 100% |  134</div>
<p><em>Chú giải cột:</em> <code>RPS</code> = tốc độ bắn mục tiêu; <code>OK</code> = số request HTTP 200 thành công; <code>Err%</code> = tỉ lệ request không phải 200 (vd <code>503</code> bị cắt tải); <code>OK_p50/OK_p95/OK_p99</code> = phân vị độ trễ chỉ tính trên request <strong>HTTP 200 thành công</strong> (riêng <code>OK_p99</code> ở các bậc &lt;100 mẫu chỉ mang tính minh hoạ thô); <code>Pool</code> = tỉ lệ phần trăm worker bận đỉnh trong <code>POOL_LIMIT</code>; <code>MaxQ</code> = độ dài hàng đợi đỉnh trong bậc đó.</p>

<p>Đọc từng khối kết quả như một kỹ sư hiệu năng thực thụ — chỉ một lần chạy nén thời gian này đã minh hoạ ba cơ chế lớn:</p>
<ol>
<li><strong>Phần A (Cơ chế Load test):</strong> Ở <code>100</code> và <code>140 RPS</code> (dưới trần ~228 RPS), mô hình chạy mượt: <code>0,0%</code> lỗi, <code>OK_p95 = 37,8–38,4 ms</code> (dưới ngưỡng SLO <code>60 ms</code>), <code>MaxQ = 0</code>. Đây là dáng vẻ của một bậc Load đạt chuẩn — nhưng nhắc lại, để thật sự kết luận hệ thống "đạt chuẩn cho ngày thứ Ba" ngoài production, bạn phải giữ mức tải này liên tục <strong>15–30 phút ở trạng thái ổn định</strong> trên staging tương đương production.</li>
<li><strong>Phần B (Cơ chế Stress test + Hồi phục):</strong> Đẩy vượt trần ~228 RPS ở <code>260</code> và <code>320 RPS</code> làm pool chạm <code>100%</code> (<code>MaxQ = 12</code>), <code>OK_p95</code> tăng lên <code>94,0–98,6 ms</code> và server chủ động cắt tải dư <code>9,6% &rarr; 24,2%</code> bằng HTTP <code>503</code>. Điểm ăn tiền nằm ở dòng cuối (<code>Stress RECOVERY: 100 RPS</code>): hệ thống quay về <strong><code>0,0%</code> lỗi, <code>OK_p95 = 40,4 ms</code>, <code>Pool = 63%</code>, <code>MaxQ = 0</code></strong> — minh hoạ cơ chế tự hồi phục sạch sẽ không kẹt khoá hay chết worker.</li>
<li><strong>Phần C2 (BEFORE — Hàng đợi vô hạn) vs. Phần C1 (AFTER — Hàng đợi giới hạn + cắt tải 503 nhanh):</strong> Hãy nhìn con số <code>Err% = 0,0%</code> đầy cạm bẫy ở <strong>C2</strong>! Vì không giới hạn hàng đợi, cú đột biến 6&times; dồn ứ tới <strong><code>MaxQ = 134</code></strong> request xếp hàng, đẩy <code>OK_p95</code> vọt lên <strong><code>596,3 ms</code></strong> — và ngay cả khi tải đã tụt về <code>60 RPS</code> (<code>Spike post-recovery</code>), người dùng mới đến vẫn bị kẹt sau đống hàng đợi tồn đọng nên gánh <strong><code>OK_p50 = 345,6 ms, OK_p95 = 613,2 ms</code></strong>. Hiện tượng này tuân theo một công thức xả tồn đọng rất trực quan: <strong><code>Thời gian xả tồn đọng = tồn đọng &divide; (công suất &minus; tải nền)</code></strong> — ở demo 1 giây này là <strong><code>134 &divide; (228 &minus; 60) &approx; 0,8 giây</code></strong>. Nói cách khác, cú spike không "đầu độc" hệ thống mãi mãi, <em>nhưng</em> sóng càng kéo dài hoặc tải nền càng sát trần công suất (mẫu số <code>công suất &minus; tải nền</code> càng nhỏ) thì hàng đợi càng mất hàng chục giây tới hàng phút mới xả hết — trên production đứng sau Cloudflare, độ trễ dễ dàng vượt trần ~100–125 giây và nổ lỗi <code>524</code> hàng loạt! Giờ nhìn sang <strong>C1 (AFTER)</strong>: chốt <code>MAX_QUEUE = 12</code> giúp 239 request được phục vụ trong cú spike giữ <code>OK_p95 = 94,0 ms</code>, và ở pha hồi phục sau đột biến <strong>hồi phục nhanh hơn hẳn so với C2, chỉ còn dư âm nhẹ</strong> (<code>Err = 0,0%</code> với 48/48 OK, <code>OK_p50 = 37,7 ms</code>, <code>OK_p95 = 72,1 ms</code> so với nền <code>39,6 ms</code>, <code>Pool = 100%</code>, <code>MaxQ = 12</code> vì 12 request cuối cú spike trong hàng đợi vẫn cần một nhịp ngắn để xả nốt; về mặt định tính, ở lần chạy khác tuỳ nhịp đến ngay lúc chuyển pha, request đầu tiên đến trước khi hàng đợi kịp trống chỗ vẫn có thể gặp lác đác lỗi <code>503</code> dư âm). <strong>Quy tắc báo cáo bắt buộc:</strong> nhớ rằng <code>OK_p95</code> <em>chỉ tính trên request HTTP 200 thành công</em>, còn trong cú spike C1 đã <strong>từ chối <code>33,6%</code> request bằng <code>503</code></strong>! Khi đánh giá cắt tải, bạn <strong>phải luôn báo tỉ lệ bị cắt (<code>Err%</code>) đi cùng <code>OK_p95</code></strong> — tuyệt đối không so <code>p95</code> riêng lẻ.</li>
</ol>

<p>Trong <strong>Grafana k6</strong>, một bài spike test dùng executor mô hình mở <code>ramping-arrival-rate</code> với các bậc tăng/giảm cực ngắn (vd <code>1s</code> để sát độ dốc gần như tức thời; ta sẽ học kỹ scenario và executor k6 ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Bài 4.1</a> khi bài ra mắt). Dưới đây là cú pháp k6 chuẩn để tham khảo <em>(đoạn này không chạy trong bài — cần cài k6; hành vi spike mô hình mở tương đương đã chạy thật ở Demo 2 Phần C1–C2 phía trên)</em>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Kịch bản k6 spike test (tham khảo cú pháp — không chạy trong bài; cần cài k6)</span>
import http from &#39;k6/http&#39;;

export const options = {
  scenarios: {
    registration_spike: {
      executor: &#39;ramping-arrival-rate&#39;,
      startRate: 60,
      timeUnit: &#39;1s&#39;,
      preAllocatedVUs: 80,
      maxVUs: 400,
      stages: [
        { duration: &#39;1m&#39;, target: 60  }, <span class="tok-comment">// nền bình thường</span>
        { duration: &#39;1s&#39;, target: 360 }, <span class="tok-comment">// vọt gần như tức thời 6x</span>
        { duration: &#39;1m&#39;, target: 360 }, <span class="tok-comment">// giữ đỉnh đột biến</span>
        { duration: &#39;1s&#39;, target: 60  }, <span class="tok-comment">// tụt gấp về nền</span>
        { duration: &#39;2m&#39;, target: 60  }, <span class="tok-comment">// kiểm tra xả tồn đọng và hồi phục</span>
      ],
    },
  },
};

export default function () {
  http.get(&#39;http://127.0.0.1:19739/api/slots&#39;);
}</code></pre>
<p><em>Lưu ý về chỉ số mặc định của k6:</em> <code>http_req_duration</code> trong k6 tính gộp <strong>cả các phản hồi lỗi <code>503</code> trả về rất nhanh</strong>, khác với cột <code>OK_p95</code> trong Demo 2 và Demo 4 vốn chỉ tính request HTTP 200 thành công. Khi muốn tách riêng độ trễ của request thành công trong k6, bạn lọc theo tag <code>http_req_duration{expected_response:true}</code> (sẽ học kỹ ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Bài 3.3</a>–<a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-4-metric-tag">3.4</a> khi các bài ra mắt).</p>

<h3>4. Soak test: bắt rò rỉ bộ nhớ và cạn connection pool mà test ngắn bỏ lọt (Demo 3)</h3>
<p>Hãy hình dung tình huống giả định rất hay gặp ở backend: API của bạn qua Smoke mượt mà, qua bài Load test 15 phút với <code>p95</code> rất đẹp, qua luôn Stress test rồi deploy lên production chiều thứ Sáu — nhưng chạy vài ngày sau container lại bất ngờ dừng hẳn với mã thoát <code>Exited (137)</code> (<code>137 = 128 + 9</code>, tức bị nhân Linux gửi tín hiệu <code>SIGKILL</code> số 9 ép dừng ngay lập tức thông qua <em>OOM killer — Out-Of-Memory killer</em> khi dùng vượt giới hạn RAM) hoặc ném <code>TimeoutError: Timed out fetching a new connection from the connection pool</code>. Vì sao bài Load test 15 phút hoàn toàn không thấy gì? Bởi vì những vết rò rỉ tài nguyên nhỏ giọt chỉ vượt ngưỡng chết sau <strong>hàng nghìn hay hàng triệu request trải dài nhiều giờ</strong>.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-2-bo-nho">Observability 5.2 — RSS, heap, external: con số nào mới là chỗ rò rỉ</a> và <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">PostgreSQL 14.2 — Pool: trong app, và đứng trước app</a>: bạn đã biết đáy răng cưa của <code>heapUsed</code> dâng đều mới là chữ ký rò rỉ JavaScript (không phải RSS thô), và connection pool dùng để bảo vệ PostgreSQL. Ở đây ta dùng <strong>soak test</strong> để chứng minh cả hai kiểu rò rỉ này đều vô hình trong một bài load test ngắn — và chỉ bộc phát khi chạy bền bỉ.</p></div>

<p>Một bài <strong>soak test (kiểm thử bền bỉ</strong>, còn gọi là <strong>endurance test)</strong> giữ mức tải <em>vừa phải</em> — thường 50–80% đỉnh thường ngày, không cố ép CPU chạm trần — trong <strong>tối thiểu vài giờ (thường 4–12 giờ chạy qua đêm)</strong>. <strong>Tiêu chí đạt:</strong> cả chỉ số RED (độ trễ, tỉ lệ lỗi giữ trong SLO) <em>lẫn</em> <strong>độ dốc tài nguyên USE theo thời gian</strong> ở bốn tầng hay cạn ngầm dưới đây đều phải đi ngang phẳng, không có xu hướng leo dốc hay tụt dốc dần (kỹ thuật soi heap snapshot Node.js sẽ học kỹ ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-5-bo-nho">Bài 6.5</a> và chọn cỡ pool bằng phép đo ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Bài 8.4</a> khi các bài ra mắt):</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Heap &amp; Cache</span><span class="lz-v">Một <code>Map</code>/mảng cache không giới hạn kích thước hoặc event listener quên gỡ phình ra sau mỗi request. Đáy <code>heapUsed</code> sau GC leo thẳng băng cho tới khi Node đụng trần heap hoặc OOM killer của Docker gửi <code>SIGKILL</code> (tín hiệu số 9 &rArr; mã thoát <code>exit 137</code>).</span></div>
<div class="lz-layer"><span class="lz-k">2. Connection Pool</span><span class="lz-v">Một lệnh <code>return</code> sớm hoặc quên <code>finally { conn.release(); }</code> trên nhánh lỗi hiếm làm rò mất 1 kết nối sau mỗi vài trăm request. Độ trễ vẫn phẳng cho tới khi kết nối trống cuối cùng biến mất — rồi 100% request mới timeout nổ <code>503</code>.</span></div>
<div class="lz-layer"><span class="lz-k">3. File Descriptor (FD)</span><span class="lz-v">Mỗi socket mạng hay tệp đang mở chiếm một <em>file descriptor</em> (bộ mô tả tệp). Luồng HTTP, file handle hoặc socket tạm quên đóng âm thầm ăn hết giới hạn <code>ulimit -n</code> (số FD tối đa mỗi tiến trình được mở trên Linux/macOS) cho tới khi mọi request mới chết với <code>EMFILE: too many open files</code>.</span></div>
<div class="lz-layer"><span class="lz-k">4. Đĩa &amp; Phình CSDL</span><span class="lz-v">Log ghi quá nhiều không xoay vòng (rotate), tệp tạm hay dead tuple âm thầm ăn cạn ổ đĩa — y hệt sự cố ngày <strong>18/08/2026</strong> của cuongthai.com khi đĩa VPS tụt còn <code>1,8 GB</code> và chết với <code>no space left on device</code>.</span></div>
</div>

<p>Hãy tái hiện <strong>đồng thời cả rò rỉ bộ nhớ lẫn rò rỉ connection pool</strong> trong <code>chay/perf-2-1-loai-test/03-soak-memory-and-pool-leak.mjs</code> (tiến trình server LabFlow riêng tại <code>127.0.0.1:19740</code>, tải đều nhẹ nhàng <code>80 RPS</code> qua <strong>6 cửa sổ liên tiếp</strong>). <em>(Lưu ý: đây là bản mô phỏng nén thời gian để chạy gọn trong ~11 giây trên máy của bạn; soak test thật trên staging chạy kéo dài nhiều giờ.)</em> Bản lỗi chứa đúng hai sai lầm kinh điển ngoài đời thực: (1) lưu bản ghi audit ~64 KB mỗi request vào một <strong><code>Map</code> không giới hạn</strong>, và (2) ở một nhánh xung đột nghiệp vụ hiếm gặp (~2,8% trả <code>HTTP 409 room_under_maintenance</code>), code trả sớm mà <strong>quên gọi <code>releaseConn(conn)</code></strong>. Server được chạy kèm <code>--expose-gc</code> chỉ để endpoint chẩn đoán kích hoạt GC giữa các cửa sổ và in đúng <em>đáy răng cưa heap sau GC</em>. Sau đó ta sửa cả hai lỗi (giới hạn cache tối đa 120 mục + đưa <code>releaseConn(conn)</code> vào khối <code>finally</code>) rồi đo lại y hệt:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-2-1-loai-test/03-soak-memory-and-pool-leak.mjs (TRƯỚC vs SAU khi sửa cả 2 lỗi soak)</span>
<span class="tok-comment">// Sửa lỗi 1: giới hạn số mục cache để Map không phình vô hạn</span>
auditCache.set(&#96;req-&#36;{n}&#96;, { ts: Date.now(), payload });
if (fixed &amp;&amp; auditCache.size &gt; CACHE_CAP) {
  const oldestKey = auditCache.keys().next().value;
  auditCache.delete(oldestKey);
}
<span class="tok-comment">// Sửa lỗi 2: LUÔN trả kết nối pool trong finally — kể cả khi trả sớm ở nhánh 409!</span>
let conn = null;
try {
  conn = await acquireConn();
  if (rareMaintenanceHit) {
    res.writeHead(409, { &#39;Content-Type&#39;: &#39;application/json&#39; });
    return res.end(&#39;{&quot;error&quot;:&quot;room_under_maintenance&quot;}&#39;);
  }
  res.writeHead(200, { &#39;Content-Type&#39;: &#39;application/json&#39; });
  res.end(&#39;{&quot;booked&quot;:true}&#39;);
} finally {
  if (fixed) releaseConn(conn); <span class="tok-comment">// Bản BEFORE quên trả ở nhánh 409 -&gt; cạn sạch pool theo thời gian!</span>
}</code></pre>

<p>Chạy Demo 3 trên máy của bạn:</p>
<pre><code class="language-bash">node chay/perf-2-1-loai-test/03-soak-memory-and-pool-leak.mjs</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, Node v26.8.1, server tiến trình riêng tại <code>127.0.0.1:19740</code>, tải đều 80 RPS qua 6 cửa sổ, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Server 127.0.0.1:19740 (POOL_SIZE=10, steady 80 RPS)
Time-compressed soak demo (6 windows x 0.85s; real soak tests run hours), single run — numbers on your machine will differ

=== 1. BEFORE FIX (Unbounded Map cache + missing pool.release() on 409 error branch) ===
Window  | OK200 | 409 | 503_TO |  OK_p95  | HeapAfterGC | CacheKeys | PoolFree | Leaked
--------+-------+-----+--------+----------+-------------+-----------+----------+-------
Win 1/6 |    67 |   1 |      0 |   12.1ms |     11.5 MB |        68 |     9/10 |      1
Win 2/6 |    66 |   2 |      0 |   12.1ms |     15.8 MB |       136 |     7/10 |      3
Win 3/6 |    66 |   2 |      0 |   11.9ms |     20.1 MB |       204 |     5/10 |      5
Win 4/6 |    66 |   2 |      0 |   11.7ms |     24.4 MB |       272 |     3/10 |      7
Win 5/6 |    66 |   2 |      0 |   12.1ms |     28.6 MB |       340 |     1/10 |      9
Win 6/6 |    19 |   1 |     48 |   13.3ms |     33.0 MB |       408 |     0/10 |     10

=== 2. AFTER FIX (Bounded cache cap=120 + pool.release() guaranteed in finally) ===
Window  | OK200 | 409 | 503_TO |  OK_p95  | HeapAfterGC | CacheKeys | PoolFree | Leaked
--------+-------+-----+--------+----------+-------------+-----------+----------+-------
Win 1/6 |    67 |   1 |      0 |   12.3ms |     11.5 MB |        68 |    10/10 |      0
Win 2/6 |    66 |   2 |      0 |   13.6ms |     14.8 MB |       120 |    10/10 |      0
Win 3/6 |    66 |   2 |      0 |   11.6ms |     14.8 MB |       120 |    10/10 |      0
Win 4/6 |    66 |   2 |      0 |   11.6ms |     14.8 MB |       120 |    10/10 |      0
Win 5/6 |    66 |   2 |      0 |   11.9ms |     14.9 MB |       120 |    10/10 |      0
Win 6/6 |    66 |   2 |      0 |   11.8ms |     14.9 MB |       120 |    10/10 |      0</div>
<p><em>Chú giải cột:</em> <code>OK200</code> = số request HTTP 200; <code>409</code> = số lần rơi vào nhánh xung đột nghiệp vụ hiếm gặp; <code>503_TO</code> = số request bị timeout chờ lấy kết nối từ pool (HTTP 503); <code>OK_p95</code> = phân vị 95 độ trễ của request HTTP 200; <code>HeapAfterGC</code> = dung lượng V8 <code>heapUsed</code> đo ngay sau khi ép dọn rác GC (đáy bộ nhớ thật); <code>CacheKeys</code> = số mục đang giữ trong <code>auditCache</code>; <code>PoolFree</code> = số kết nối còn trống trên tổng <code>POOL_SIZE</code>; <code>Leaked</code> = số kết nối bị rò cộng dồn.</p>

<p>Hãy nhìn thật kỹ bảng <strong>BEFORE FIX</strong> — đây chính là lý do kỹ sư nhiều kinh nghiệm luôn đòi chạy soak test trước bản phát hành lớn:</p>
<ol>
<li><strong>Cửa sổ 1/6 (thứ mà một bài Load test ngắn nhìn thấy):</strong> <code>OK200 = 67</code>, <code>503_TO = 0</code>, <code>OK_p95 = 12,1 ms</code>! Nếu dừng sau Cửa sổ 1 và chỉ soi độ trễ + tỉ lệ lỗi HTTP, bạn sẽ tự tin deploy thẳng lên production!</li>
<li><strong>Cửa sổ 2/6 đến 5/6 (vực thẳm âm thầm tiến lại gần):</strong> Tận tới Cửa sổ 5, <code>OK_p95</code> vẫn phẳng lì ở <code>11,7–12,1 ms</code> và <code>503_TO</code> vẫn bằng <code>0</code> — <em>độ trễ HTTP hoàn toàn không phát một tín hiệu cảnh báo nào</em>! Chỉ khi nhìn sang độ dốc tài nguyên bên trong theo thời gian, bạn mới rùng mình: <code>HeapAfterGC</code> leo đều như đường thẳng <strong><code>+4,3 MB</code> mỗi cửa sổ</strong> (<code>11,5 &rarr; 15,8 &rarr; 20,1 &rarr; 24,4 &rarr; 28,6 MB</code>, không hề tụt sau GC!), còn <code>PoolFree</code> rỉ máu dần <code>9/10 &rarr; 7/10 &rarr; 5/10 &rarr; 3/10 &rarr; 1/10</code>.</li>
<li><strong>Cửa sổ 6/6 (rơi thẳng xuống vực):</strong> Kết nối thứ 10 vừa bị rò đẩy <code>PoolFree = 0/10</code> — lập tức, dù tải <em>không hề tăng thêm một request nào</em> (vẫn nhẹ nhàng 80 RPS!), <strong><code>503_TO</code> nổ tung từ <code>0</code> lên <code>48</code></strong> (chỉ 19 request đầu cửa sổ kịp lọt qua trước khi rò kết nối cuối; mọi request từ đó về sau chết timeout mãi mãi cho tới khi bạn restart container!).</li>
<li><strong>AFTER FIX (cache có trần + trả kết nối trong <code>finally</code>):</strong> Suốt cả 6 cửa sổ, <code>HeapAfterGC</code> đứng phẳng tại <strong><code>14,8–14,9 MB</code></strong> ngay khi <code>CacheKeys</code> chạm trần <code>120</code>, <code>PoolFree</code> giữ nguyên <strong><code>10/10</code></strong> (<code>Leaked = 0</code>), và <code>503_TO</code> bằng <strong><code>0</code></strong> dù nhánh lỗi <code>409</code> vẫn xảy ra y hệt!</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chạy soak test mà chỉ soi <code>p95</code> và tỉ lệ lỗi, bỏ qua độ dốc tài nguyên.</strong> Hãy nhìn lại Demo 3: <code>OK_p95</code> vẫn đẹp ở mức <code>12 ms</code> cho tới tận Cửa sổ 5 dù 90% connection pool đã bốc hơi và bộ nhớ heap đã gần tăng gấp ba! Một bài soak test chỉ được coi là ĐẠT khi <em>cả</em> chỉ số RED (độ trễ, lỗi) <strong>lẫn</strong> đường nền USE (đáy heap sau GC, số kết nối pool trống, file descriptor đang mở, dung lượng đĩa) đều đi ngang phẳng theo thời gian.</p></div>

<h3>5. Breakpoint test: tìm giới hạn trần thật sự một cách an toàn với cơ chế tự ngắt (Demo 4)</h3>
<p>Giả sử trước kỳ mở đăng ký học kỳ mới ở trường, quản lý hỏi bạn: <em>"Ngay lúc này, trên đúng chiếc VPS 6 GB staging giống production, endpoint <code>/api/reports/summary</code> của LabFlow chịu được tối đa bao nhiêu RPS trước khi vỡ SLO <code>p95 &le; 50 ms</code> — và sau khi ta rút ngắn thời gian xử lý truy vấn thì trần công suất nâng lên được bao nhiêu?"</em> Cả Smoke, Load lẫn Soak đều không trả lời được con số trần đó. Bạn cần <strong>breakpoint test (kiểm thử tìm điểm gãy)</strong>.</p>

<p>Breakpoint test tăng tải liên tục (tuyến tính hoặc theo bậc đều) mà <strong>không đặt đỉnh cố định trước</strong> cho tới khi hệ thống vượt ngưỡng SLO và chạm điểm gãy — rồi <strong>tự động ngắt ngay bằng ngưỡng an toàn</strong> (như tuỳ chọn <code>abortOnFail: true</code> trong k6 — tự dừng toàn bộ bài test ngay khi ngưỡng bị vượt) để bạn chốt đúng trần công suất mà không đánh nát CSDL staging hay làm ảnh hưởng đồng đội. Phân biệt rõ với Stress test và với "điểm đầu gối":</p>
<ul>
<li><strong>Stress test:</strong> Có mức đỉnh quá tải định trước, giữ ở đó một nhịp rồi <em>hạ tải xuống</em> để kiểm tra khả năng tự hồi phục.</li>
<li><strong>Breakpoint test:</strong> Cứ leo lên mãi cho tới khi vỡ SLO / chạm ngưỡng tự ngắt rồi <strong>dừng ngay lập tức</strong> — sản phẩm đầu ra là hai con số thực dụng: <strong>RPS tối đa đạt SLO</strong> và <strong>mức tải vận hành an toàn</strong> (thường lấy 60–70% trần để chừa khoảng trống headroom, sẽ đi sâu vào hoạch định dung lượng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Bài 12.1</a> khi bài ra mắt). <em>Lưu ý không nhầm khái niệm:</em> <strong>RPS tối đa đạt SLO</strong> không phải <strong>điểm đầu gối (knee of the curve, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-3-bao-hoa">Bài 1.3</a>)</strong> — điểm đầu gối là nơi đường cong độ trễ bắt đầu bẻ cong đi lên khi hàng đợi mới xuất hiện, còn bậc đạt SLO tối đa có thể nằm sau điểm đầu gối, thậm chí sát vùng bão hoà.</li>
</ul>

<p>Hãy chạy bài <strong>mô phỏng nén thời gian</strong> cho cơ chế breakpoint + tự ngắt an toàn trong <code>chay/perf-2-1-loai-test/04-breakpoint-with-abort.mjs</code> (server tiến trình riêng tại <code>127.0.0.1:19741</code>, <code>POOL = 6, MAX_QUEUE = 16</code>, mỗi bậc chỉ <code>0,6 giây</code>). Ta chốt luật <em>trước</em> khi chạy (mở màn cho <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Bài 2.4</a>): <strong>SLO</strong> là <code>OK_p95 &le; 50 ms</code> và <code>Err &le; 1,0%</code>; <strong>Tự ngắt an toàn (Auto-Abort)</strong> dừng ngay nếu <code>Err &gt; 10%</code> hoặc <code>OK_p95 &gt; 180 ms</code>. <em>Lưu ý rõ phạm vi mô phỏng:</em> demo này chỉ đổi <code>setTimeout</code> từ <strong><code>28 ms</code> xuống <code>10 ms</code></strong> (không chạy PostgreSQL hay SQL index thật) để minh hoạ cách breakpoint test so trước–sau trong vài giây — các con số chỉ minh hoạ cơ chế chứ không phải chứng minh hiệu quả tối ưu CSDL. Ngoài thực tế, muốn khẳng định hiệu quả của một SQL index, bạn phải đo trước và sau trên PostgreSQL thật bằng <code>EXPLAIN (ANALYZE, BUFFERS)</code> hoặc <code>pgbench</code>, rồi chạy breakpoint test với mỗi bậc kéo dài 1–2 phút (đủ vài trăm đến vài nghìn mẫu cho <code>p99</code>) lên staging nối PostgreSQL thật:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-2-1-loai-test/04-breakpoint-with-abort.mjs (kiểm SLO + tự ngắt an toàn khi vượt ngưỡng gãy)</span>
const SLO_P95_MS = 50, SLO_ERR_PCT = 1.0;
const ABORT_ERR_PCT = 10.0, ABORT_P95_MS = 180;
const steps = [60, 120, 180, 240, 300, 360, 420, 480, 540, 600, 660, 720];

if (errPct &gt; ABORT_ERR_PCT || p95 &gt; ABORT_P95_MS) {
  status = &#39;ABORTED!&#39;;
  break; <span class="tok-comment">// dừng ngay lập tức để không hành xác máy staging vô ích</span>
} else if (p95 &gt; SLO_P95_MS || errPct &gt; SLO_ERR_PCT) {
  status = &#39;SLO_BREACH&#39;;
} else {
  maxPassingRps = rps;
}</code></pre>

<p>Chạy Demo 4 trên máy của bạn:</p>
<pre><code class="language-bash">node chay/perf-2-1-loai-test/04-breakpoint-with-abort.mjs</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, Node v26.8.1, server tiến trình riêng tại <code>127.0.0.1:19741</code>, mô phỏng nén thời gian 0,6 giây/bậc, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Server 127.0.0.1:19741 (POOL=6, MAX_QUEUE=16)
Time-compressed mechanism demo (0.6s/step; simulated setTimeout work, not real PostgreSQL)
Open-model breakpoint ramp, single run — numbers on your machine will differ

=== 1. BEFORE (Simulated setTimeout work = 28ms, theoretical cap ~214 RPS) ===
SLO: OK_p95 &lt;= 50ms &amp; Err &lt;= 1% | Auto-Abort: Err &gt; 10% or OK_p95 &gt; 180ms
StepRPS | GoodRPS |  Err%  |  OK_p50 |  OK_p95  |  OK_p99  | Pool | MaxQ | Status
--------+---------+--------+---------+----------+----------+------+------+-----------
     60 |    58.8 |   0.0% |  30.1ms |   32.2ms |   32.3ms |  33% |    0 | PASS
    120 |   115.9 |   0.0% |  29.2ms |   31.0ms |   31.9ms |  67% |    0 | PASS
    180 |   172.6 |   0.0% |  29.1ms |   30.5ms |   30.9ms | 100% |    0 | PASS
    240 |   204.3 |   1.4% |  69.1ms |  103.3ms |  106.8ms | 100% |   16 | SLO_BREACH
    300 |   205.8 |  20.6% |  96.8ms |  107.4ms |  108.8ms | 100% |   16 | ABORTED!
-&gt; Stopped early at 300 RPS (safety abort triggered; remaining steps skipped).
Summary: Max SLO-passing RPS = 180 | First breach = 240 | Safe target (70% headroom) ~= 126 RPS

=== 2. AFTER (Simulated setTimeout work = 10ms, theoretical cap ~600 RPS) ===
SLO: OK_p95 &lt;= 50ms &amp; Err &lt;= 1% | Auto-Abort: Err &gt; 10% or OK_p95 &gt; 180ms
StepRPS | GoodRPS |  Err%  |  OK_p50 |  OK_p95  |  OK_p99  | Pool | MaxQ | Status
--------+---------+--------+---------+----------+----------+------+------+-----------
     60 |    60.5 |   0.0% |  12.3ms |   13.8ms |   13.8ms |  17% |    0 | PASS
    120 |   119.3 |   0.0% |  11.4ms |   12.6ms |   13.1ms |  33% |    0 | PASS
    180 |   178.3 |   0.0% |  11.5ms |   12.9ms |   16.3ms |  50% |    0 | PASS
    240 |   237.4 |   0.0% |  10.5ms |   11.8ms |   12.8ms |  67% |    0 | PASS
    300 |   295.8 |   0.0% |  10.6ms |   11.8ms |   12.5ms |  67% |    0 | PASS
    360 |   354.3 |   0.0% |  10.5ms |   12.0ms |   12.2ms |  83% |    0 | PASS
    420 |   413.4 |   0.0% |  10.1ms |   11.6ms |   12.1ms | 100% |    0 | PASS
    480 |   472.8 |   0.0% |  10.4ms |   14.1ms |   19.9ms | 100% |    4 | PASS
    540 |   532.0 |   0.0% |  10.1ms |   11.4ms |   11.7ms | 100% |    1 | PASS
    600 |   573.3 |   0.0% |  16.9ms |   28.4ms |   33.0ms | 100% |   11 | PASS
    660 |   562.9 |   9.3% |  34.7ms |   40.1ms |   42.3ms | 100% |   16 | SLO_BREACH
    720 |   580.2 |  15.3% |  35.1ms |   38.5ms |   39.3ms | 100% |   16 | ABORTED!
-&gt; Stopped early at 720 RPS (safety abort triggered; remaining steps skipped).
Summary: Max SLO-passing RPS = 600 | First breach = 660 | Safe target (70% headroom) ~= 420 RPS</div>
<p><em>Chú giải cột:</em> <code>StepRPS</code> = tốc độ bắn mục tiêu của bậc; <code>GoodRPS</code> = thông lượng HTTP 200 thực đạt (khi <code>GoodRPS</code> tụt rõ dưới <code>StepRPS</code> nghĩa là server đã chạm ngưỡng bão hoà); <code>Err%</code> = tỉ lệ phản hồi khác 200; <code>OK_p50/OK_p95/OK_p99</code> = phân vị độ trễ của request HTTP 200; <code>Pool</code> = % worker bận đỉnh; <code>MaxQ</code> = độ dài hàng đợi đỉnh; <code>Status</code> = trạng thái bậc (<code>PASS</code> / <code>SLO_BREACH</code> / <code>ABORTED!</code>).</p>

<p>Hãy đọc kỹ bảng kết quả mô phỏng này — có hai chi tiết định lượng rất dễ đọc nhầm nếu chỉ lướt qua:</p>
<ul>
<li><strong>BEFORE (mô phỏng <code>setTimeout 28 ms</code>, trần lý thuyết <code>6 / 0,028 &approx; 214 RPS</code>):</strong> Đạt SLO tới <strong><code>180 RPS</code></strong> (<code>OK_p95 = 30,5 ms</code>, <code>Err = 0,0%</code>), vỡ SLO tại <code>240 RPS</code> (<code>OK_p95 = 103,3 ms</code>, <code>Err = 1,4%</code>) và <strong>tự ngắt tại <code>300 RPS</code></strong> (<code>Err = 20,6%</code>) — bỏ qua sạch các bậc 360–720.</li>
<li><strong>AFTER (mô phỏng <code>setTimeout 10 ms</code>, trần lý thuyết <code>6 / 0,010 = 600 RPS</code>):</strong> Đạt SLO tới <strong><code>600 RPS</code></strong> (<code>OK_p95 = 28,4 ms</code>, <code>Err = 0,0%</code>), vỡ SLO ở <code>660 RPS</code> (<code>Err = 9,3%</code>) và tự ngắt ở <code>720 RPS</code> (<code>Err = 15,3%</code>). Chú ý hai điểm cực quan trọng: (1) <strong>mức tăng trần lý thuyết chỉ là <code>28 / 10 &approx; 2,8&times;</code> (<code>214 &rarr; 600 RPS</code>); tỉ lệ đo được <code>3,3&times;</code> (<code>180 &rarr; 600 RPS</code>) chỉ là hiệu ứng của độ chia bậc <code>60 RPS</code></strong> (bản BEFORE dừng đạt ở <code>180 RPS</code> &approx; 84% trần vì bậc kế tiếp <code>240</code> đã vượt trần, trong khi bản AFTER khớp đúng bậc <code>600</code> sát 100% trần); và (2) ngay tại bậc <code>600 RPS</code>, <strong><code>GoodRPS = 573,3 &lt; 600</code> cùng <code>Pool = 100%</code>, <code>MaxQ = 11</code> cho thấy server thực chất đã bắt đầu bão hoà</strong> — minh hoạ rõ vì sao bậc đạt SLO tối đa không đồng nghĩa với điểm đầu gối! Khi bạn áp đúng quy trình breakpoint này lên <strong>staging thật nối PostgreSQL thật</strong> (kèm <code>EXPLAIN ANALYZE</code> / <code>pgbench</code> đo riêng truy vấn trước–sau), báo cáo đó mới đủ căn cứ để gửi Tech Lead lập ngân sách dung lượng.</li>
</ul>

<p>Trong <strong>Grafana k6</strong>, một bài breakpoint test kết hợp <code>ramping-arrival-rate</code> với <code>abortOnFail: true</code> trong <code>thresholds</code> (ta sẽ học kỹ cú pháp threshold ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Bài 3.3</a> khi bài ra mắt). Kịch bản k6 tham khảo <em>(đoạn này không chạy trong bài — cần cài k6; hành vi breakpoint tự ngắt tương đương đã chạy mô phỏng ở Demo 4 phía trên)</em>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Kịch bản k6 breakpoint test (tham khảo cú pháp — không chạy trong bài; cần cài k6)</span>
import http from &#39;k6/http&#39;;

export const options = {
  scenarios: {
    breakpoint_ramp: {
      executor: &#39;ramping-arrival-rate&#39;,
      startRate: 60,
      timeUnit: &#39;1s&#39;,
      preAllocatedVUs: 100,
      maxVUs: 800,
      stages: [
        { duration: &#39;15m&#39;, target: 1000 }, <span class="tok-comment">// tăng tải đều cho tới khi ngưỡng tự ngắt kích hoạt</span>
      ],
    },
  },
  thresholds: {
    http_req_failed:   [{ threshold: &#39;rate&lt;0.10&#39;,  abortOnFail: true, delayAbortEval: &#39;30s&#39; }],
    http_req_duration: [{ threshold: &#39;p(95)&lt;180&#39;, abortOnFail: true, delayAbortEval: &#39;30s&#39; }],
  },
};

export default function () {
  http.get(&#39;http://127.0.0.1:19741/api/reports/summary&#39;);
}</code></pre>
<p><em>Cẩn thận khác biệt chỉ số:</em> <code>http_req_duration</code> trong đoạn k6 trên tính gộp cả các phản hồi lỗi <code>503</code> trả về nhanh, nên ngưỡng <code>p(95)&lt;180</code> ở đây <strong>không cùng nghĩa</strong> với <code>OK_p95 &lt;= 180</code> của Demo 4 (chỉ tính HTTP 200). Khi tỷ lệ <code>503</code> nhanh tăng cao, <code>http_req_duration</code> chung có thể bị kéo thấp xuống ảo — trong k6 thực chiến hãy đặt ngưỡng trên <code>http_req_duration{expected_response:true}</code> kết hợp với <code>http_req_failed</code>.</p>

<p>Gom cả sáu loại test lại thành một lộ trình chạy chuẩn trước ngày ra mắt:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Smoke</span><span class="lz-t">Cổng kiểm nhanh (1 phút)</span><span class="lz-d">Xác minh kịch bản, route, auth, schema JSON và độ trễ ước lượng. Lỗi &rArr; dừng ngay lập tức.</span></div>
<div class="lz-step"><span class="lz-k">2. Load</span><span class="lz-t">Đỉnh ngày thường (15–30 phút)</span><span class="lz-d">Bỏ 1–2 phút làm nóng; chứng minh SLO đạt ở trạng thái ổn định và còn &ge;30% khoảng trống tài nguyên.</span></div>
<div class="lz-step"><span class="lz-k">3. Soak</span><span class="lz-t">Bền bỉ (4–12 giờ qua đêm)</span><span class="lz-d">Giữ tải vừa phải tối thiểu vài giờ; xác nhận đáy heap sau GC, pool trống, FD và đĩa đều phẳng.</span></div>
<div class="lz-step"><span class="lz-k">4. Stress &amp; Spike</span><span class="lz-t">Quá tải &amp; đột biến</span><span class="lz-d">Kiểm cắt tải êm (503 vs hàng đợi vô hạn) và chứng minh hệ thống xả tồn đọng, tự hồi phục về nền.</span></div>
<div class="lz-step"><span class="lz-k">5. Breakpoint</span><span class="lz-t">Tìm trần + tự ngắt</span><span class="lz-d">Chốt đúng RPS tối đa đạt SLO và ngưỡng vận hành an toàn cho kế hoạch mở rộng quý tới.</span></div>
</div>

<h3>6. Tình huống "Nếu… thì sao?", sự cố thật và góc kẻ xấu</h3>
<p>Kiểm tra phản xạ của bạn qua ba câu hỏi tình huống thực tế, các sự cố công khai có nguồn và cách kẻ xấu đánh trúng đúng loại test mà đội dev bỏ qua:</p>
<ul>
<li><strong>Nếu bạn chỉ còn đúng 1 tiếng trước giờ phát hành tính năng mới — chọn chạy 2 loại test nào?</strong> Luôn chạy <strong>Smoke</strong> (2 phút — bắt route hỏng, lỗi auth, sai schema) rồi tới <strong>Load test (tải thường ngày)</strong> (15–20 phút — đảm bảo SLO giờ cao điểm không bị thoái lui). Đừng bao giờ bỏ Smoke, và đừng đốt giờ cuối vào một bài Breakpoint làm bẩn môi trường staging sát giờ deploy.</li>
<li><strong>Nếu trong bài soak test 6 tiếng, <code>rss</code> tăng từ 180 MB lên 310 MB nhưng đáy <code>heapUsed</code> sau GC đứng phẳng ở 45 MB?</strong> Nhớ lại <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-2-bo-nho">Observability 5.2</a>: V8 không phải lúc nào cũng trả trang nhớ đã giải phóng về cho hệ điều hành, <em>hoặc</em> vết rò đang nằm ngoài heap JS ở vùng <code>external</code>/<code>arrayBuffers</code> (buffer C++ native như xử lý ảnh Sharp hay stream chưa đóng). Phải soi riêng <code>external</code> và <code>arrayBuffers</code> trước khi đổ lỗi cho object JS!</li>
<li><strong>Nếu chạy Breakpoint test trên staging dùng chung mà quên đặt <code>abortOnFail</code>?</strong> Sau khi server đã vỡ trần, kịch bản vẫn tiếp tục tăng tải điên cuồng thêm 15 phút — vắt cạn kết nối PostgreSQL, ghi đầy ổ đĩa log và làm sập luôn công việc của cả đội dev lẫn QA đang dùng chung staging. Breakpoint test luôn đòi hỏi thông báo trước (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>) <em>kèm</em> ngưỡng tự ngắt.</li>
</ul>

<p><strong>Sự cố thật và bài học thực tế:</strong></p>
<ul>
<li><strong>Ticketmaster — đợt bán trước vé Taylor Swift Eras Tour (15/11/2022):</strong> Hệ thống quá tải ngay khi mở bán <em>(chỉ nêu định tính, không có số liệu hay kết luận nguyên nhân cụ thể)</em> — nhắc nhở rằng trước những thời điểm mở bán có thể tăng đột biến, đội kỹ thuật cần chạy trước <strong>spike test</strong> để kiểm tra giới hạn hàng đợi và cắt tải.</li>
<li><strong>HealthCare.gov ra mắt (01/10/2013):</strong> Trang web gặp sự cố nặng ngay khi mở cửa công khai <em>(chỉ nêu định tính)</em> — minh hoạ thực tế rằng những ngày ra mắt lớn luôn tiềm ẩn rủi ro quá tải nếu không kiểm thử tải bài bản trước giờ mở cửa.</li>
<li><strong>Cloudflare (18/11/2025, <a href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">postmortem chính thức</a>):</strong> Một thay đổi quyền truy cập ClickHouse làm truy vấn sinh tệp "feature file" của Bot Management trả dòng trùng, khiến tệp đột ngột phình gần gấp đôi rồi lan khắp mạng, vượt giới hạn cấp phát trước 200 feature trong proxy lõi FL2 viết bằng Rust (lỗi <code>unwrap()</code> chưa xử lý) và gây lỗi 5xx diện rộng từ 11:20 UTC tới 17:06 UTC. Đây là ví dụ cho thấy <strong>giới hạn của load/soak test</strong>: sự cố này không phải rò rỉ tích luỹ theo thời gian nên soak hay breakpoint test không bắt được; bài học đúng theo postmortem của Cloudflare là <strong>kiểm tra tệp cấu hình do chính hệ thống sinh ra chặt chẽ như dữ liệu người dùng nhập, đặt giới hạn và xử lý lỗi rõ ràng thay vì panic, thêm công tắc tắt toàn cục (kill-switch) cho tính năng và phát hành từng bước</strong>.</li>
<li><strong>cuongthai.com (bài học vận hành thật):</strong> Thiếu route <code>/api/v1/gifs</code> trả 404 (<strong>02/07/2026</strong> &rArr; cổng Smoke test), đĩa VPS tụt còn <code>1,8 GB</code> lỗi <code>no space left on device</code> (<strong>18/08/2026</strong> &rArr; cạn tài nguyên theo thời gian đúng thứ Soak test canh), và Cloudflare cắt request sau <strong>~100–125 giây</strong> lỗi <code>524</code> (đúng hậu quả ngoài đời nếu hàng đợi vô hạn trong cú Spike kéo thời gian chờ vượt trần proxy!).</li>
</ul>

<p><strong>Góc kẻ xấu — đánh đúng điểm mù của những loại test mà đội dev bỏ qua:</strong></p>
<ul>
<li><strong>Chiêu 1 — Tấn công vắt cạn tài nguyên tốc độ chậm (đánh vào việc bỏ Soak test):</strong> Kẻ xấu không nhất thiết phải bắn ồn ào 10.000 RPS để dính tường lửa rate-limit. Nếu API của bạn rò kết nối CSDL ở nhánh lỗi <code>409</code>/<code>400</code> hoặc lưu mọi khoá vào một <code>Map</code> không giới hạn (y hệt Demo 3 BEFORE), kẻ xấu chỉ cần gửi đều đặn một dòng request chậm rãi dưới ngưỡng rate-limit nhắm vào đúng nhánh lỗi đó là đủ vắt cạn connection pool hoặc làm container chết OOM (<code>exit 137</code>) trong vài phút!</li>
<li><strong>Chiêu 2 — Đánh sóng xung kích vào hàng đợi vô hạn (đánh vào việc bỏ Spike test):</strong> Bắn từng đợt burst ngắn vào một API không chặn cỡ hàng đợi (Demo 2 C2) sẽ chất đầy hàng đợi tồn đọng, khiến người dùng thật tiếp tục bị chậm và timeout ngay cả <em>sau khi</em> đợt tấn công đã ngừng — khuếch đại một đòn đánh rẻ tiền thành sự cố kéo dài.</li>
</ul>
<p><strong>Cách phòng thủ:</strong> Giới hạn kích thước mọi bộ đệm (LRU + số phần tử tối đa + TTL) và mọi hàng đợi request (từ chối sớm phần dư bằng <code>503</code>/<code>429</code>); luôn giải phóng kết nối CSDL và handle trong khối <code>finally</code>; chạy đủ Smoke, Spike và Soak trên staging của mình trước khi lên sóng (và học sâu về phòng vệ lưu lượng ở <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a> khi khoá mở). Luôn giữ ranh giới pháp lý từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>: chỉ đo tải trên <code>127.0.0.1</code> hoặc hệ thống của chính bạn / có văn bản đồng ý.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Các đội backend, QA và SRE bài bản gắn thẳng sáu loại test vào nhịp phát hành thay vì chạy tự phát theo cảm hứng:</p>
<ol>
<li><strong>Smoke performance test trong CI ở mỗi PR / deploy:</strong> Một bài smoke k6 dài 30–60 giây kiểm mã trạng thái, schema JSON và ngưỡng độ trễ cơ bản ngay sau khi deploy staging (sẽ thực hành gắn vào GitHub Actions ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Bài 4.5</a> khi bài ra mắt) để chặn sớm route hỏng và cú chậm đột biến.</li>
<li><strong>Kế hoạch test có người duyệt &amp; thông báo staging cho Load / Stress / Spike:</strong> Trước mọi đợt bắn tải nặng trên staging, kỹ sư gửi kế hoạch ngắn 1 trang để Tech Lead duyệt: loại test &amp; câu hỏi cần trả lời, mức RPS mục tiêu, tiêu chí đạt/không đạt lấy từ SLO, ngưỡng tự ngắt/quay lui, và nhắn trước trên kênh nhóm để không ai tưởng staging gặp sự cố thật.</li>
<li><strong>Soak qua đêm trước release lớn + Breakpoint theo quý cho capacity planning:</strong> Bài soak chạy tối thiểu vài giờ (thường 4–12 giờ qua đêm) cùng bảng Prometheus/Grafana theo dõi đáy heap sau GC, kết nối pool trống/bận, file descriptor và dung lượng đĩa. Bài breakpoint chạy theo quý (bật sẵn <code>abortOnFail</code>) rồi xuất báo cáo trước–sau gửi Tech Lead để hoạch định nâng cấp VPS/cloud trước mùa cao điểm (xem thêm khoá <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống lớn</a> khi khoá ra mắt).</li>
</ol>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>[Intern / Fresher] "Phân biệt load test, stress test và spike test. Cho một ví dụ thực tế cho từng loại."</strong><br>
<em>Trả lời mẫu:</em> <strong>Load test</strong> giữ đều mức tải cao điểm bình thường (lấy từ log/analytics giờ cao điểm &times; hệ số dự phòng, chạy 15–30 phút ở trạng thái ổn định sau khi làm nóng) để kiểm xem API có đạt SLO và còn khoảng trống tài nguyên không. <strong>Stress test</strong> đẩy tải <em>vượt</em> đỉnh thường ngày để xem hệ thống xuống cấp kiểu gì khi quá tải và kiểm chứng khả năng <strong>tự hồi phục</strong> khi tải hạ về bình thường. <strong>Spike test</strong> tăng vọt gần như tức thời từ nền thấp lên đỉnh rất lớn (vd 60 &rarr; 360 RPS lúc 07:00 mở đăng ký phòng lab hay flash sale) rồi tụt gấp, nhằm kiểm giới hạn hàng đợi, cắt tải và tốc độ xả tồn đọng.<br>
<em>Câu hỏi đào sâu ("vì sao?"):</em> "Vì sao pha hồi phục (recovery) bắt buộc phải có trong stress và spike test?" &rarr; Vì một hệ thống vượt qua đỉnh nhưng để lại luồng bị kẹt khoá, kết nối rò hay hàng đợi ứ đọng khổng lồ thì vẫn hỏng với toàn bộ người dùng đến sau đợt đỉnh.<br>
<em>Lỗi hay gặp:</em> Chỉ trả lời "load test là tải nhỏ còn stress test là tải lớn" mà bỏ quên tiêu chí SLO, kiểu xuống cấp khi quá tải, độ dốc tức thời của spike và pha hồi phục.</li>

<li><strong>[Fresher &rarr; 1–2 năm] "API của bạn qua bài load test 15 phút với p95 = 12 ms và 0% lỗi, nhưng lên production cứ vài ngày lại sập vì timeout connection pool hoặc OOMKilled (exit 137). Đội bạn đã thiếu loại test nào, và cần soi chỉ số gì?"</strong><br>
<em>Trả lời mẫu:</em> Đội đã thiếu <strong>soak test (endurance test)</strong>. Bài load test 15 phút kết thúc rất lâu trước khi vết rò rỉ nhỏ giọt kịp vắt cạn pool hoặc RAM container. Em sẽ chạy một bài soak giữ tải vừa phải (50–80% đỉnh) tối thiểu vài giờ (thường 4–12 giờ qua đêm) và soi <strong>độ dốc tài nguyên</strong> song song với độ trễ: đáy <code>heapUsed</code> sau GC (cùng <code>external</code>/<code>arrayBuffers</code>), số kết nối pool trống/đang dùng, file descriptor đang mở và dung lượng đĩa trống. Ngay cả khi <code>p95</code> vẫn đẹp ở 12 ms, đáy heap leo đều hay số kết nối trống giảm dần đã đủ kết luận có rò rỉ trước khi sập.<br>
<em>Câu hỏi đào sâu ("vì sao?"):</em> "Vì sao ở Demo 3, <code>OK_p95</code> vẫn giữ 12 ms ngay cả khi 9/10 kết nối trong pool đã bị rò?" &rarr; Vì chừng nào vẫn còn 1 kết nối trống quay vòng kịp cho truy vấn 8 ms thì request vẫn thành công — cho tới khi kết nối thứ 10 rò nốt, thông lượng tụt thẳng về 0 ngay lập tức.<br>
<em>Lỗi hay gặp:</em> Đề xuất tăng RPS lên chạy stress test 2 phút thay vì kéo dài thời gian chạy soak test — tăng RPS ngắn không làm lộ sạch lỗi rò rỉ theo thời gian mà còn trộn nhiễu quá tải vào.</li>

<li><strong>[1–2 năm] "Vì sao luôn phải chạy smoke test trước mọi bài tải nặng, và smoke performance test khác breakpoint test ở đâu?"</strong><br>
<em>Trả lời mẫu:</em> <strong>Smoke test</strong> luôn chạy đầu tiên với tải siêu nhỏ (1–5 VU / vài RPS trong vài giây–1 phút) để xác minh kịch bản, xác thực, route và schema JSON đều chạy đúng đồng thời kiểm nhanh độ trễ không bất thường — tránh đốt cả buổi chạy tải nặng vào hàng loạt lỗi <code>404</code>/<code>401</code>/<code>500</code> trả siêu nhanh (như Demo 1). <strong>Breakpoint test</strong> nằm ở cực đối diện: tăng tải liên tục tới khi vỡ SLO hoặc chạm ngưỡng tự ngắt <code>abortOnFail</code> để tìm chính xác trần công suất đạt SLO.<br>
<em>Câu hỏi đào sâu ("vì sao?"):</em> "Vì sao breakpoint test bắt buộc phải có ngưỡng tự ngắt?" &rarr; Nếu không có <code>abortOnFail</code>, máy phát tải vẫn tiếp tục tăng áp sau khi hệ thống đã gãy, dễ làm sập CSDL hoặc khoá môi trường staging của cả nhóm.<br>
<em>Lỗi hay gặp:</em> Nghĩ smoke test chỉ cần gọi <code>GET /health</code> — smoke test tử tế phải đi qua đủ các route lõi và kiểm cả mã trạng thái lẫn cấu trúc dữ liệu trả về.</li>

<li><strong>[3+ năm] "Trong một bài spike test trên API có hàng đợi trong RAM không giới hạn, tỉ lệ lỗi là 0% nhưng p95 ở pha hồi phục vẫn trên 600 ms. Đồng nghiệp bảo 0% lỗi tốt hơn việc trả 503. Bạn phản biện bằng dữ liệu thế nào?"</strong><br>
<em>Trả lời mẫu:</em> Mức 0% lỗi 5xx ở tầng app chỉ là ảo giác nếu độ trễ phình vượt sức chịu đựng người dùng hoặc vượt timeout proxy phía trước (như mốc ~100–125 giây lỗi <code>524</code> của Cloudflare) và kích hoạt bão retry. Như mô phỏng Demo 2 minh hoạ, hàng đợi vô hạn chất ứ 134 request khiến <em>cả người dùng bình thường đến sau cú spike</em> vẫn chờ <code>613 ms OK_p95</code> (tồn đọng càng lâu xả càng chậm theo <code>tồn đọng &divide; (công suất &minus; tải nền)</code>), trong khi giới hạn hàng đợi + cắt tải <code>503</code> nhanh chấp nhận từ chối <code>33,6%</code> phần dư trong lúc đỉnh để giữ người được phục vụ ở <code>94 ms OK_p95</code> và giúp pha hồi phục <strong>nhanh hơn hẳn, chỉ còn dư âm nhẹ</strong> (<code>72 ms OK_p95</code> trong lúc xả nốt 12 request cuối). Phải luôn báo <code>Err%</code> cùng <code>OK_p95</code> để cân nhắc đánh đổi minh bạch: từ chối sớm có kiểm soát bảo vệ đa số người dùng và chặn hiệu ứng tuyết lở.<br>
<em>Câu hỏi đào sâu ("vì sao?"):</em> "Khi trả 503 cắt tải nhanh thì phía client nên phối hợp thế nào?" &rarr; Kèm header <code>Retry-After</code> và để client retry theo kiểu exponential backoff có jitter và giới hạn số lần thử, tránh vòng lặp retry dồn dập.<br>
<em>Lỗi hay gặp:</em> Coi <code>0%</code> lỗi ở backend là chiến thắng tuyệt đối mà không xét độ trễ đuôi, timeout proxy và thời gian xả tồn đọng — hoặc ngược lại chỉ khoe <code>OK_p95</code> đẹp mà giấu tỉ lệ <code>503</code> đã bị cắt.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>node chay/perf-2-1-loai-test/01-smoke-first.mjs</code>. Đối chiếu lượt bắn mù 200 RPS (<code>All_p99</code> so với số lượng <code>HTTP 404</code>) với cổng Smoke 20 request trước và sau khi sửa route; chú ý sự chênh lệch giữa <code>Median</code> và <code>Max</code> do khởi động nguội ở request đầu.</li>
<li>Chạy <code>node chay/perf-2-1-loai-test/02-load-stress-spike.mjs</code>. Ghi lại ba cơ chế trên cùng một server nén thời gian: Load (<code>100–140 RPS</code>), Stress + Recovery (<code>180 &rarr; 320 &rarr; 100 RPS</code>), và so sánh pha hồi phục sau Spike giữa <code>C2 BEFORE</code> (tính thử thời gian xả <code>MaxQ &divide; (228 &minus; 60)</code>) với <code>C1 AFTER</code> (luôn ghi kèm tỉ lệ <code>Err%</code> bị cắt 503 cùng <code>OK_p95</code>).</li>
<li>Chạy <code>node chay/perf-2-1-loai-test/03-soak-memory-and-pool-leak.mjs</code>. Xác nhận <code>Win 1/6</code> ở bản <code>BEFORE</code> có <code>503_TO = 0</code> và <code>OK_p95</code> rất đẹp, theo dõi độ dốc tăng của <code>HeapAfterGC</code> và độ tụt của <code>PoolFree</code> từ <code>Win 1/6 &rarr; Win 6/6</code>, rồi kiểm chứng bản <code>AFTER FIX</code> giữ phẳng hoàn toàn.</li>
<li>Chạy <code>node chay/perf-2-1-loai-test/04-breakpoint-with-abort.mjs</code>. Ghi lại <code>Max SLO-passing RPS</code>, bậc <code>ABORTED!</code>, và đối chiếu mức tăng trần lý thuyết (<code>2,8&times;</code>) với mức đo được theo bước <code>60 RPS</code> (<code>3,3&times;</code>), cùng việc <code>GoodRPS &lt; 600</code> tại bậc <code>600 RPS</code>.</li>
<li>Mở sổ tay <code>perf-log.md</code> từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Mốc dự án 0</a> và thêm <strong>Bảng kế hoạch 6 loại test</strong> cho LabFlow (hoặc đề tài xuyên suốt bạn đã chọn): với từng loại test, ghi rõ câu hỏi cần trả lời, nguồn lấy mức tải mục tiêu, tiêu chí đạt/không đạt, các endpoint mục tiêu và thời điểm sẽ chạy.</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn có đủ output chạy thật từ cả 4 script trong <code>chay/perf-2-1-loai-test/</code> trên máy mình, chỉ ra được đúng cửa sổ Demo 3 chạm <code>PoolFree = 0/10</code> và đúng bậc Demo 4 kích hoạt <code>ABORTED!</code>, đồng thời lưu xong Bảng kế hoạch 6 loại test (kèm tiêu chí đạt/không đạt) vào <code>perf-log.md</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Smoke test (Kiểm thử khói)</span><span class="v">Bài kiểm tải siêu nhỏ chạy đầu tiên (vài giây–1 phút) để xác minh kịch bản, route, xác thực, schema JSON và kiểm nhanh độ trễ không bất thường trước khi chạy tải nặng.</span></div>
<div class="kv"><span class="k">Load test / Average-Load (Kiểm thử tải thường ngày)</span><span class="v">Bài đo giữ đều mức tải cao điểm thực tế (15–30 phút ở trạng thái ổn định sau khi làm nóng) để kiểm chứng SLO đạt chuẩn và còn khoảng trống tài nguyên an toàn.</span></div>
<div class="kv"><span class="k">Stress test &amp; Recovery (Kiểm thử quá tải &amp; hồi phục)</span><span class="v">Đẩy tải vượt đỉnh thường ngày rồi hạ xuống nền để xem kiểu xuống cấp khi quá tải và kiểm chứng khả năng tự hồi phục.</span></div>
<div class="kv"><span class="k">Spike test (Kiểm thử đột biến)</span><span class="v">Cú tăng tải gần như dựng đứng rồi tụt gấp về nền nhằm kiểm giới hạn hàng đợi, cắt tải 503, autoscale và tốc độ xả tồn đọng.</span></div>
<div class="kv"><span class="k">Soak / Endurance test (Kiểm thử bền bỉ)</span><span class="v">Giữ tải vừa phải tối thiểu vài giờ (thường 4–12 giờ qua đêm) để làm lộ rò rỉ bộ nhớ, rò rỉ connection pool, rò file descriptor và đầy đĩa.</span></div>
<div class="kv"><span class="k">Breakpoint test (Kiểm thử tìm điểm gãy)</span><span class="v">Tăng tải liên tục kèm cơ chế tự ngắt an toàn (<code>abortOnFail</code>) để xác định mức RPS tối đa đạt SLO và giới hạn gãy.</span></div>
<div class="kv"><span class="k">Load shedding / Bounded queue (Cắt tải / Hàng đợi có giới hạn)</span><span class="v">Đặt trần độ dài hàng đợi và từ chối nhanh phần vượt sức (vd HTTP <code>503</code>) để người được phục vụ vẫn nhanh và hệ thống hồi phục nhanh hơn hẳn sau cú spike (chỉ còn dư âm nhẹ khi xả nốt hàng đợi).</span></div>
<div class="kv"><span class="k">VU · FD (ulimit -n) · Exit 137 (OOM/SIGKILL)</span><span class="v"><code>VU</code> = người dùng ảo chạy kịch bản tải; <code>FD</code> = bộ mô tả tệp cho mỗi socket/tệp mở (giới hạn bởi <code>ulimit -n</code>); <code>exit 137</code> (<code>128 + SIGKILL 9</code>) = tiến trình bị OOM killer ép dừng vì hết RAM.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Đừng gọi mọi phép đo là "stress test": <strong>smoke</strong>, <strong>load</strong>, <strong>stress</strong>, <strong>spike</strong>, <strong>soak</strong> và <strong>breakpoint</strong> mỗi loại trả lời một câu hỏi khác, có hình dạng tải, tiêu chí đạt/không đạt và bộ chỉ số cần soi riêng.</li>
<li><strong>Smoke luôn chạy trước mọi thứ:</strong> Demo 1 bắt gọn hai route lỗi <code>404</code>/<code>500</code> trong <code>23 ms</code> với 20 request, chặn đứng ảo giác bắn mù 200 RPS nơi 200 lỗi <code>404</code> giả dạng thành <code>All_p99 = 2,41 ms</code>; với 5 mẫu/endpoint chỉ đọc <code>Median/Max</code> (muốn baseline thật cần vài chục mẫu sau khi làm nóng).</li>
<li><strong>Cùng một server, khác hình dạng tải (mô phỏng nén thời gian):</strong> Demo 2 minh hoạ rằng hàng đợi vô hạn dưới cú spike 6&times; chất tồn đọng <code>MaxQ = 134</code> (xả trong <code>134 &divide; (228 &minus; 60) &approx; 0,8 giây</code>, kéo <code>OK_p95</code> sau spike lên <code>613,2 ms</code>), trong khi giới hạn hàng đợi + cắt tải <code>503</code> nhanh (chấp nhận từ chối <code>33,6%</code> lúc đỉnh) giúp hồi phục nhanh hơn hẳn với chỉ dư âm nhẹ (<code>72,1 ms</code>). Luôn báo <code>Err%</code> cùng <code>OK_p95</code>, và ngoài đời phải chạy load test 15–30 phút ở trạng thái ổn định (bỏ 1–2 phút làm nóng).</li>
<li><strong>Soak test lôi ra sát thủ thầm lặng mà test ngắn bỏ lọt:</strong> Chạy tối thiểu vài giờ (thường 4–12 giờ qua đêm); ở mô phỏng nén thời gian Demo 3, Cửa sổ 1 xanh 100% (<code>12,1 ms p95, 0 timeout</code>), nhưng tới Cửa sổ 6 một <code>Map</code> vô hạn làm đáy heap tăng gần gấp ba (<code>11,5 &rarr; 33,0 MB</code>) và quên <code>release()</code> ở nhánh <code>409</code> vắt cạn pool về <code>0/10</code> (<code>48</code> lỗi timeout) — sửa cả hai giúp heap phẳng ở <code>14,9 MB</code> và <code>PoolFree = 10/10</code>.</li>
<li><strong>Breakpoint test tìm giới hạn trần an toàn:</strong> Demo 4 mô phỏng rút <code>setTimeout</code> từ <code>28 ms &rarr; 10 ms</code> (trần lý thuyết tăng <code>2,8&times;</code> từ <code>214 &rarr; 600 RPS</code>; đo được <code>3,3&times;</code> từ <code>180 &rarr; 600 RPS</code> do độ chia bậc 60 RPS, và ở <code>600 RPS</code> thì <code>GoodRPS = 573,3 &lt; 600</code> đã bão hoà). Không gọi RPS tối đa đạt SLO là "điểm đầu gối", và muốn khẳng định hiệu quả SQL index thật phải đo bằng <code>EXPLAIN ANALYZE</code> hoặc <code>pgbench</code> trên PostgreSQL thật.</li>
<li>Tiếp theo ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Bài 2.2 — Mô hình tải mở vs đóng</a> (khi bài ra mắt): cách chọn đúng mô hình đến của lưu lượng nằm phía sau cả sáu loại test này.</li>
</ul>

<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 — Tài liệu chính thức</span><span class="lc-sub">Hướng dẫn chính thức về sáu loại test tải (smoke, average-load, stress, spike, soak, breakpoint), các executor và ngưỡng tự ngắt abortOnFail.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Cách kết hợp tín hiệu độ trễ, lưu lượng, lỗi và bão hoà để các bài soak và stress phơi bày dấu hiệu suy thoái từ sớm.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected — Reliability Pillar</span><span class="lc-sub">Thực hành chuẩn về cắt tải (load shedding), xuống cấp êm, xử lý đợt đột biến và kiểm chứng hồi phục sau stress/spike.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/en/learn/getting-started/profiling" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js — Hướng dẫn Profiling chính thức</span><span class="lc-sub">Tài liệu chính thức về cách theo dõi heap V8 và chẩn đoán rò rỉ bộ nhớ phát hiện qua soak test trên dịch vụ Node.js.</span></span>
</a>
<a class="link-card" href="https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">HikariCP — About Pool Sizing</span><span class="lc-sub">Giải thích vì sao connection pool hữu hạn, vì sao rò kết nối hay hàng đợi phình lớn làm sụt thông lượng và cách tư duy đúng về công suất CSDL.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.2 — Open vs closed workload models|||2.2 — Mô hình tải mở vs đóng",
      slug: "perf-2-2-mo-dong",
      type: "LESSON",
      isFreePreview: true,
      description: "Phân biệt mô hình tải đóng (N người dùng chờ phản hồi), mở (request đến theo nhịp bất kể server chậm, kể cả phân phối Poisson) và bán mở (timeout & retry), chứng minh bằng 4 demo chạy thật cách chọn sai mô hình hoặc thiếu maxVUs giấu mất nút thắt.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.2 · Test types and workload models</span>
<h2>Open vs. closed workload models: pick the wrong model and your bottleneck disappears</h2>
<p class="lead">In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-1-loai-test">Lesson 2.1</a>, you learned to pick the right <em>shape</em> of test (smoke, load, stress, spike, soak, breakpoint). Now comes the equally critical design choice hiding inside every one of those tests: <strong>how new requests are generated</strong>. In a <strong>closed workload model</strong>, a fixed pool of <code>N</code> virtual users waits for each response before sending the next request; in an <strong>open workload model</strong>, new requests arrive on an independent schedule regardless of how slow the server gets. Public Internet traffic is an open model — and if you test an Internet API with a closed model, your load generator clamps throughput via <code>N/(W+Z)</code> and caps the queue at <code>N</code> whenever the server gets tired, completely hiding real overload bottlenecks. By the end of this lesson, you will prove this queue-capping and throughput-clamping effect live on a LabFlow server, see how random Poisson arrivals inflate tail latency compared to a steady metronome, learn the exact cases where a closed model <em>is</em> right alongside real-world partly-open retry storms, and avoid the silent <code>maxVUs</code> starvation trap.</p>

<h3>1. Closed vs. Open models: the private canteen vs. the street outside</h3>
<p>Return to our lunchtime <strong>pho shop</strong> analogy — this time compare two completely different restaurants serving the exact same bowl of pho:</p>
<ul>
<li><strong>Closed workload model (a private office canteen with 10 employees):</strong> Exactly <code>N = 10</code> employees share one lunch badge loop. Each employee orders a bowl, waits for the kitchen to cook it (response time <code>W</code>), goes back to their desk for a fixed break (think time <code>Z</code>), and then comes back for another bowl. Notice what happens if the chef sprains a wrist and takes 2.5&times; longer per bowl: <strong>nobody new enters from outside</strong>. The waiting room can <em>never</em> hold more than 10 people, and the rate of incoming orders automatically drops to match the injured chef&#39;s slower pace: <code>&lambda; = N / (W + Z)</code>.</li>
<li><strong>Open workload model (a pho shop on a busy Hanoi street at 12:00):</strong> Independent hungry strangers step off the sidewalk at <code>&lambda;</code> people per minute — completely unaware of how tired the chef is inside. If the kitchen can only cook 120 bowls per minute while 200 new customers keep walking in every minute, <strong>80 extra people pile into the line every single minute</strong>. The queue grows without bound until people time out and leave or the shop slams the door (<code>503 Service Unavailable</code>).</li>
<li><strong>Partly-open / hybrid workload model (real street customers with patience limits):</strong> In real life, strangers arrive on an open street schedule, stay for a short multi-step journey (order pho &rarr; ask for iced tea &rarr; pay), and carry a <strong>patience clock</strong>: if a bowl takes too long, they either <strong>abandon</strong> the table (leaving the kitchen wasting effort on a bowl nobody will eat) or <strong>shout their order a second time</strong> (a retry storm that doubles the kitchen&#39;s work!).</li>
</ul>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-8-2-mot-may">API Design 8.2 — Measuring your API</a>: that lesson demonstrated a fixed-concurrency closed load test (<code>autocannon -c</code>) checked with Little&#39;s Law.</p></div>
<p>This three-way taxonomy — <strong>closed, open, and partly-open</strong> — comes from the foundational NSDI 2006 paper by Bianca Schroeder, Adam Wierman, and Mor Harchol-Balter, <a href="https://www.usenix.org/conference/nsdi-06/open-versus-closed-cautionary-tale" target="_blank" rel="noopener">"Open versus Closed: A Cautionary Tale"</a>, which proved that an open system and a closed system can exhibit dramatically different response times at the exact same average load. Building on <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Lesson 1.2</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a> (where <em>coordinated omission</em> distorted latency percentiles during periodic pauses), this lesson treats <strong>workload modeling as a core test-design decision</strong>: proving how a closed model hides even a completely steady capacity regression (zero pauses!), why Internet traffic is both open and Poisson-bursty, when a closed model <em>is</em> the faithful choice, and how an under-sized open generator silently collapses back into a closed test.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Closed model</span><span class="lz-v">Fixed population <code>N</code> VUs. Each VU sends request &rarr; waits for response (<code>W</code>) &rarr; sleeps think time (<code>Z</code>) &rarr; repeats. Throughput is coupled to latency: <code>&lambda; = N / (W + Z)</code>. Max in-flight requests is strictly capped at <code>N</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Open model</span><span class="lz-v">Arrival rate <code>&lambda;</code> (RPS) is fixed by an external schedule (constant or random Poisson), completely independent of <code>W</code>. When <code>&lambda;</code> exceeds server capacity, in-flight requests and queues grow unbounded until timeout or load shedding.</span></div>
<div class="lz-layer"><span class="lz-k">Partly-open (Hybrid)</span><span class="lz-v">New users arrive via an open process, run a bounded multi-step session with think time, and exit early on client timeout (abandonment) or amplify load via retries. Closest match to real web and mobile apps.</span></div>
</div>

<table>
<thead><tr><th>Dimension</th><th>Closed Model</th><th>Open Model</th><th>Partly-Open (Hybrid)</th></tr></thead>
<tbody>
<tr><td><strong>Primary input parameter</strong></td><td>Concurrency / VU count <code>N</code> (+ think time <code>Z</code>)</td><td>Arrival rate <code>&lambda;</code> (RPS / iterations per second)</td><td>User arrival rate <code>&lambda;</code> + session steps + timeout/retry policy</td></tr>
<tr><td><strong>What happens when server slows 2&times;?</strong></td><td>Generator <strong>self-throttles</strong>: RPS drops automatically; queue stays &le; <code>N</code></td><td>Arrival rate stays unchanged; <strong>queue explodes</strong>, latency rockets, 5xx/timeouts spike</td><td>Queue grows until client patience expires &rarr; abandonment (wasted work) or <strong>retry storm</strong></td></tr>
<tr><td><strong>Typical tools / executors</strong></td><td><code>ab -c N</code>, <code>wrk</code>, <code>autocannon -c N</code>, k6 <code>constant-vus</code> / <code>ramping-vus</code>, JMeter Thread Group</td><td>k6 <code>constant-arrival-rate</code> / <code>ramping-arrival-rate</code> (<code>*-arrival-rate</code>), Gatling open injection, <code>wrk2 -R</code>, <code>autocannon -R</code></td><td>Open arrival scheduler + per-user session flow + explicit HTTP timeout &amp; retry logic</td></tr>
<tr><td><strong>Real systems it matches</strong></td><td>Fixed pool of background workers, fixed call-center/back-office staff</td><td>Public websites, e-commerce flash sales, REST APIs, webhooks, 07:00 registration</td><td>Browsers &amp; mobile apps under overload (humans refreshing F5 or SDKs auto-retrying)</td></tr>
</tbody>
</table>
<p>Per Grafana k6&#39;s official <a href="https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/" target="_blank" rel="noopener">Open and closed models</a> guide, VU-loop executors like <code>constant-vus</code> and <code>ramping-vus</code> implement a <strong>closed model</strong>, whereas the <code>*-arrival-rate</code> executors (<code>constant-arrival-rate</code>, <code>ramping-arrival-rate</code>) implement an <strong>open model</strong>. Among CLI benchmarks, <code>ab</code> and <code>wrk</code> are strictly closed, while <code>wrk2</code> and <code>autocannon -R</code> support open-rate pacing — note that although API Design 8.2 ran <code>autocannon -c</code> in closed mode, adding <code>-R &lt;rate&gt;</code> switches <code>autocannon</code> to rate-paced open arrivals.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Thinking a closed model is "always wrong", "never approximates open", or "only matters during GC pauses."</strong> None of those is true. First, a closed model is <em>right</em> when the real client really is a bounded pool (like 4 internal sync workers). Second, mathematically a closed model <em>does</em> approximate an open model when the population <code>N</code> is very large and think time <code>Z &#8811; W</code> (for example <code>N = 10,000</code> users, <code>Z = 60 s</code>, <code>W = 0.05 s</code>): then <code>&lambda; = N / (W + Z) &approx; N / Z</code> barely changes when <code>W</code> doubles. The danger is small-<code>N</code> / low-<code>Z</code> closed tests (like <code>ab -c 10</code> or <code>wrk</code>), where <code>W</code> dominates the denominator: even with <strong>zero GC pauses</strong>, throughput gets clamped by <code>N/(W+Z)</code> and the queue stays capped at <code>N</code>, completely hiding an open-model overload — as we prove live in Demo 1.</p></div>

<h3>2. How a closed model hides a 2.5&times; regression — self-throttling in action (Demo 1)</h3>
<p>Suppose LabFlow&#39;s <code>GET /api/rooms/search</code> endpoint runs behind a worker/database pool of <code>POOL = 6</code> slots, with a bounded queue (<code>MAX_QUEUE = 80</code>) and a <code>450 ms</code> queue timeout (<code>504</code>). Today, the healthy endpoint takes <code>20 ms</code> per request, so the server&#39;s theoretical capacity is <code>6 / 0.020 = 300 RPS</code>. Expected peak traffic is <strong><code>200 RPS</code></strong> (67% of capacity — safe headroom).</p>
<p>Now imagine a teammate merges a PR that accidentally introduces a 2.5&times; slowdown (e.g., an unindexed filter or extra serialization step), pushing service time from <code>20 ms &rarr; 50 ms</code>. Server capacity instantly collapses from <code>300 RPS &rarr; 6 / 0.050 = 120 RPS</code> — far below your <code>200 RPS</code> peak! Watch what happens when we test the <strong>exact same server</strong> (<code>127.0.0.1:19745</code>, separate process) with three generators in <code>chay/perf-2-2-mo-dong/01-closed-self-throttling.mjs</code>:</p>
<ol>
<li><strong>Closed Node generator (<code>N = 10</code> VUs, think time <code>Z = 30 ms</code>):</strong> On the healthy <code>20 ms</code> server, each cycle takes <code>~50–53 ms</code> so 10 VUs generate <code>~189–200 RPS</code> — looking almost identical to Open 200 RPS! When the server slows to <code>50 ms</code>, even with zero queueing <code>10 / (0.050 + 0.030) = 125 RPS</code> exceeds the server&#39;s <code>120 RPS</code> capacity: throughput is clamped by <code>N / (W + Z)</code> right near capacity (<code>~115 RPS</code>), while total in-flight requests can never exceed <code>N = 10</code> — capping the server queue at <code>10 &minus; 6 = 4</code> so the test <strong>never reproduces the real 200 RPS overload</strong>!</li>
<li><strong>ApacheBench <code>ab -k -c 10 -t 2</code> (pure Closed, <code>Z = 0</code>):</strong> Even with zero think time, <code>ab</code> holds strictly 10 connections in flight, so the server queue can never exceed <code>10 &minus; 6 = 4</code> requests. Result: <code>0.0%</code> errors!</li>
<li><strong>Open Node generator (fixed <code>200 RPS</code> arrival schedule):</strong> Real Internet users keep arriving at <code>200 RPS</code> even when capacity drops to <code>120 RPS</code>, piling <code>+80 req/s</code> into the queue until it hits <code>MAX_QUEUE = 80</code> and triggers <code>503</code>/<code>504</code> failures! Then we fix the regression (<code>50 ms &rarr; 20 ms</code>) and re-measure with the exact same Open <code>200 RPS</code> run.</li>
</ol>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-2-2-mo-dong/01-closed-self-throttling.mjs (Closed worker loop vs Open arrival schedule)</span>
async function runClosed(vus, thinkMs, durationMs) {
  const deadline = performance.now() + durationMs;
  async function worker(idx) {
    await sleep((idx * (20 + thinkMs)) / vus); <span class="tok-comment">// stagger initial start</span>
    while (performance.now() &lt; deadline) {
      const r = await httpGet(&#39;/api/rooms/search&#39;); <span class="tok-comment">// WAIT for response before sending next!</span>
      if (thinkMs &gt; 0 &amp;&amp; performance.now() &lt; deadline) await sleep(thinkMs);
    }
  }
  await Promise.all(Array.from({ length: vus }, (_, i) =&gt; worker(i)));
}

async function runOpen(targetRps, durationMs) {
  const intervalMs = 1000 / targetRps;
  const count = Math.floor((durationMs / 1000) * targetRps);
  const tStart = performance.now();
  for (let i = 0; i &lt; count; i++) {
    const scheduledAt = tStart + i * intervalMs;
    const wait = scheduledAt - performance.now();
    if (wait &gt; 0) await sleep(wait);
    <span class="tok-comment">// Fire on schedule WITHOUT awaiting prior responses; measure completion - scheduledAt</span>
    inflight.push(httpGet(&#39;/api/rooms/search&#39;).then((r) =&gt; record(r, performance.now() - scheduledAt)));
  }
  await Promise.all(inflight);
}</code></pre>

<p>Run Demo 1 on your machine:</p>
<pre><code class="language-bash">node chay/perf-2-2-mo-dong/01-closed-self-throttling.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, ApacheBench 2.3, separate server process on <code>127.0.0.1:19745</code>, time-compressed 1.5 s–2 s runs to demonstrate mechanics, single run — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Server 127.0.0.1:19745 (separate process)
Server: POOL=6, MAX_QUEUE=80, QUEUE_TIMEOUT=450ms | Single run — numbers on your machine will differ

Scenario                             | Reqs |    RPS |   Err% |  OK_p50 |  OK_p95 |  OK_p99 | MaxQ
-------------------------------------+------+--------+--------+---------+---------+---------+-----
1a. Healthy 20ms — Closed 10VU+30ms  |  288 |  189.0 |   0.0% |   21.0ms |   22.6ms |   22.9ms |    1
1b. Healthy 20ms — Open 200 RPS      |  300 |  198.0 |   0.0% |   20.8ms |   22.0ms |   22.4ms |    0
2a. Slow 50ms BEFORE — Closed 10VU   |  177 |  114.9 |   0.0% |   52.0ms |   62.9ms |   71.7ms |    4
2b. Slow 50ms BEFORE — ab -c 10      |  224 |  110.9 |   0.0% |  103.0ms |  105.0ms |  106.0ms |    4
2c. Slow 50ms BEFORE — Open 200RPS   |  300 |  152.1 |  23.3% |  451.4ms |  498.5ms |  500.9ms |   80
3.  Fixed 20ms AFTER — Open 200RPS   |  300 |  198.0 |   0.0% |   20.8ms |   22.1ms |   22.7ms |    0

Check Little&#39;s Law on Closed 10VU+30ms (server cap: 300 RPS healthy, 120 RPS slow):
  Healthy (W~20ms + Z=30ms = 50ms) -&gt; N/(W+Z) ~200 RPS, measured 189.0 RPS
  Slow    (N=10, Z=30ms; 10/0.080=125 &gt; 120 cap) -&gt; clamped near 120 RPS cap, measured 114.9 RPS (queue &lt;= N-6=4, hides 200 RPS load)</div>
<p><em>Column legend:</em> <code>Reqs</code> = total completed requests; <code>RPS</code> = completed requests divided by total elapsed time (for <code>2c</code>, <code>152.1</code> is lower than the <code>200 RPS</code> arrival rate because <code>elapsed</code> includes the ~0.47 s tail drain after the 1.5 s arrival window closed); <code>Err%</code> = non-200 responses (<code>503</code>/<code>504</code>); <code>OK_p50/p95/p99</code> = latency percentiles of HTTP 200 responses; <code>MaxQ</code> = peak server queue length. Note also why <code>1a</code> measured <code>189.0 RPS</code> instead of <code>200.0</code>: each OS <code>setTimeout</code> adds ~1–2 ms timer jitter plus loopback overhead, making the real loop cycle ~53 ms instead of 50 ms.</p>

<p>Read rows <code>1a</code> through <code>3</code> carefully — this single table explains why so many "passing" staging tests still crash in production:</p>
<ol>
<li><strong>When the server is healthy (<code>1a</code> vs <code>1b</code>), Closed and Open look deceptively similar:</strong> Both report <code>0.0%</code> errors and <code>22.0–22.6 ms OK_p95</code>. A developer who validates their Closed script only on a healthy build walks away thinking it measures 200 RPS faithfully.</li>
<li><strong>When the 2.5&times; regression lands (<code>2a</code> &amp; <code>2b</code> vs <code>2c</code>), Closed completely hides the 200 RPS overload:</strong> Both Closed Node (<code>114.9 RPS</code>, <code>OK_p95 = 62.9 ms</code>, <code>Err = 0.0%</code>, <code>MaxQ = 4</code>) and <code>ab -c 10</code> (<code>110.9 RPS</code>, <code>OK_p95 = 105.0 ms</code>, <code>Err = 0.0%</code>, <code>MaxQ = 4</code>) look calm and error-free! Notice carefully what happened: <code>114.9 RPS</code> is ≈96% of the server&#39;s <code>120 RPS</code> capacity — the closed test <em>did</em> saturate the 6-slot pool (because no-queue <code>10/0.080 = 125 &gt; 120</code>). Yet because throughput is clamped by <code>N / (W + Z) &approx; capacity</code> and total in-flight requests cannot exceed <code>N = 10</code>, the server queue can <strong>never exceed <code>N &minus; 6 = 4</code></strong> — so the test never sees the real <code>200 RPS</code> arrival load! Meanwhile, the <strong>Open 200 RPS</strong> test (<code>2c</code>) exposes what real Internet users will actually suffer: queue slams straight into <code>MaxQ = 80</code>, <code>OK_p95</code> explodes to <strong><code>498.5 ms</code></strong> (7.9&times; worse than Closed reported!), and <strong><code>23.3%</code> of requests fail</strong> with <code>503</code>/<code>504</code>.</li>
<li><strong>Measure &rarr; fix &rarr; re-measure (<code>2c</code> &rarr; <code>3</code>):</strong> Once we fix the regression (<code>50 ms &rarr; 20 ms</code>) and re-run the exact same Open <code>200 RPS</code> test, errors drop from <code>23.3% &rarr; 0.0%</code>, <code>OK_p95</code> plunges from <code>498.5 ms &rarr; 22.1 ms</code> (22.6&times; faster), and <code>MaxQ</code> drops from <code>80 &rarr; 0</code>.</li>
</ol>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Closed feedback</span><span class="lz-t">Server slows (W &uarr;)</span><span class="lz-d">Each VU waits longer for its reply &rArr; sends fewer requests/s (<code>&lambda; = N/(W+Z) &darr;</code>) &rArr; server gets relief &rArr; <strong>bottleneck hidden!</strong></span></div>
<div class="lz-step"><span class="lz-k">Open reality</span><span class="lz-t">Server slows (W &uarr;)</span><span class="lz-d">Strangers on the Internet keep arriving at <code>&lambda;</code> &rArr; arrival &gt; capacity &rArr; queue grows every second &rArr; <strong>timeouts &amp; 5xx exposed!</strong></span></div>
</div>

<h3>3. The Internet is an Open — and Bursty — Model: Constant vs. Poisson arrivals (Demo 2)</h3>
<p>Knowing that the Internet is an Open model is step one. Step two is noticing that <strong>real people do not arrive like a robotic metronome</strong>. Even when your analytics dashboard says "average 170 RPS over the peak hour", users do not coordinate with each other to send one HTTP request every exact <code>5.88 ms</code>. When thousands of independent users click links randomly, the time gap between consecutive requests follows an <strong>exponential distribution</strong> — meaning even though the average gap is <code>5.88 ms</code>, you get <strong>many very short gaps</strong> (<code>0.5 ms</code>, <code>1 ms</code>, <code>2 ms</code> — requests arriving almost back-to-back) balanced by <strong>a few much longer quiet gaps</strong> (<code>15–25 ms</code>). This random arrival stream is called a <strong>Poisson process</strong> (in queueing theory&#39;s Kendall notation — <code>D/D/c</code> vs <code>M/D/c</code> — <code>M</code> = memoryless random Poisson arrivals, <code>D</code> = deterministic fixed interval or service time, and <code>c</code> = number of server slots).</p>
<p>Why does that matter for your server? Because a Poisson stream naturally produces <strong>micro-bursts</strong> (brief 100 ms clusters where 25 requests land back-to-back, followed by quieter gaps). When server utilization is low (say 30%), those micro-bursts pass unnoticed. When utilization climbs to <strong>80–85%</strong> (just before the saturation knee from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-3-bao-hoa">Lesson 1.3</a>), a metronome open test still shows almost zero queuing, while realistic Poisson arrivals pile up a real queue and push tail latency sharply higher!</p>
<p>Let us prove it live in <code>chay/perf-2-2-mo-dong/02-constant-vs-poisson-open.mjs</code> against a LabFlow server (<code>127.0.0.1:19746</code>, <code>POOL = 4</code>, <code>work = 20 ms</code> &rArr; <code>200 RPS</code> capacity) at the <strong>exact same target average of ~170 RPS (85% utilization)</strong>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-2-2-mo-dong/02-constant-vs-poisson-open.mjs (Constant metronome vs Poisson exponential gaps)</span>
function buildConstantSchedule(rps, durationMs) {
  const out = [];
  const step = 1000 / rps; <span class="tok-comment">// exact 5.88 ms gap every time</span>
  for (let t = 0; t &lt; durationMs; t += step) out.push(t);
  return out;
}

function buildPoissonSchedule(rps, durationMs, seed) {
  const rand = mulberry32(seed); <span class="tok-comment">// seeded PRNG for reproducible exponential inter-arrival times</span>
  const out = [];
  let t = 0;
  while (t &lt; durationMs) {
    out.push(t);
    const u = Math.max(1e-9, 1 - rand());
    t += (-Math.log(u) / rps) * 1000; <span class="tok-comment">// exponential inter-arrival: mean = 1000/rps ms</span>
  }
  return out;
}</code></pre>

<p>Run Demo 2 on your machine:</p>
<pre><code class="language-bash">node chay/perf-2-2-mo-dong/02-constant-vs-poisson-open.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, separate server process on <code>127.0.0.1:19746</code>, 2.5 s window, single run — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Server 127.0.0.1:19746 (separate process)
Server: POOL=4, work=20ms (~200 RPS cap) | Target ~170 RPS (85% util), 2.5s window | Single run

Arrival Pattern                  | Reqs |   RPS | Peak/100m |     p50 |     p95 |     p99 | MaxQ
---------------------------------+------+-------+-----------+---------+---------+---------+-----
1. Closed (6 VUs, 15ms think)    |  398 | 158.5 |        18 |   21.1ms |   23.7ms |   26.0ms |    2
2. Open Constant (every 5.88ms)  |  425 | 170.4 |        18 |   20.9ms |   23.0ms |   25.2ms |    1
3. Open Poisson (random web)     |  421 | 168.7 |        25 |   29.4ms |   46.9ms |   53.0ms |    7

Notice: At identical ~170 RPS average (85% utilization), natural Poisson micro-bursts
drive Peak/100ms to 25 (vs 18 metronome) and push MaxQ to 7 (p95 46.9ms vs 23.0ms).</div>
<p><em>Column legend:</em> <code>Peak/100m</code> = maximum requests dispatched inside any sliding <code>100 ms</code> window; <code>p50/p95/p99</code> = response latency percentiles across HTTP 200 replies; <code>MaxQ</code> = peak server queue length. Note that row 1 (Closed) achieved <code>158.5 RPS</code> slightly under <code>170</code> because timer/loopback overhead stretches the nominal <code>20 + 15 = 35 ms</code> loop to ~38 ms.</p>

<p>Look at row <code>2</code> vs row <code>3</code>: the average rate is virtually identical (<code>170.4</code> vs <code>168.7 RPS</code>), and the server code did not change by a single line. Yet because real Internet arrivals cluster naturally (<code>Peak/100ms = 25</code> vs <code>18</code> — briefly hitting <code>250 RPS</code> inside a 100 ms burst on a <code>200 RPS</code> server!), the queue jumped from <code>1 &rarr; 7</code>, and <strong>in this run <code>p95</code> rose roughly ~2&times; (<code>23.0 ms &rarr; 46.9 ms</code>)</strong> while <code>p99</code> moved from <code>25.2 ms &rarr; 53.0 ms</code> (bear in mind that in a 2.5 s window of ~420 requests, <code>p99</code> rests on only ~4 tail samples). The <em>direction</em> — random Poisson arrivals always build longer queues and worse tail latency than metronome arrivals at the same average <code>&lambda;</code> — is an established result of queueing theory; the exact multiplier depends on the machine, sample length, and service-time distribution. That is why constant-interval benchmarks look slightly cleaner than production, and why keeping steady-state utilization below <strong>60–70%</strong> is a common operational rule of thumb (rather than a universal formula — exact headroom depends on each service&#39;s SLO and burstiness) so natural Poisson clusters do not breach SLO.</p>

<h3>4. When Closed IS right — and real-world Partly-Open retry storms (Demo 3)</h3>
<p>Before you banish closed models forever, ask the engineer&#39;s question: <strong>what is the actual system calling my API?</strong></p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/background-jobs/learn?lessonSlug=job-0-1-mo-hinh">Queues &amp; Background Jobs 0.1 — Producer, queue, consumer: model</a>: background consumers pull jobs from a queue using a fixed number of worker slots. Here we connect that architecture directly to workload modeling: a fixed worker pool calling an internal API is a textbook <strong>closed system</strong>, whereas public users arriving from the Internet form an <strong>open or partly-open system</strong>.</p></div>

<ul>
<li><strong>Part A — When Closed IS the faithful model:</strong> Suppose LabFlow runs an internal background sync service with exactly <code>N = 4</code> worker threads calling <code>POST /api/internal/sync</code> (<code>35 ms</code> per batch, <code>15 ms</code> pause between batches). In production, it is <em>physically impossible</em> for more than 4 requests to be in flight simultaneously (max <code>~75–80 RPS</code>). If an engineer blindly applies an <strong>Open 160 RPS</strong> test to this internal endpoint, the test produces fake <code>503</code> errors and wastes money over-provisioning hardware for load that can never happen!</li>
<li><strong>Part B — Real-world Partly-Open (Hybrid) web users:</strong> On public routes (<code>POST /api/bookings</code> on LabFlow, or an overloaded API on <strong>cuongthai.com</strong>), users arrive via an Open process, but they do <strong>not</strong> wait forever. Suppose capacity is <code>120 RPS</code> (<code>POOL = 6, work = 50 ms</code>) and real users arrive at <code>140 RPS</code> (only 17% overload!). If users/SDKs have a <code>180 ms</code> patience timeout and automatically retry once immediately when timed out, every timeout creates a <em>second</em> request — multiplying load into a <strong>retry storm</strong> while the server burns worker slots finishing work for clients that already hung up!</li>
</ul>

<div class="note-ct"><strong>Real cuongthai.com architecture — both models coexist on one VPS:</strong> Public visitors hitting Next.js and Express through Cloudflare follow an <strong>open / partly-open model</strong> with a hard proxy patience ceiling: Cloudflare terminates requests exceeding <strong>~100–125 seconds</strong> with HTTP <code>524</code> (and cuongthai.com protects its AI endpoints with per-minute, per-day, and per-IP question rate limits). Meanwhile, inside <strong>CT Work</strong> (cuongthai.com&#39;s project manager), AI agents pick up tasks via a bounded <strong>lease + heartbeat</strong> loop — a naturally bounded <strong>closed-style worker model</strong>. And remember the real overlapping-load lesson from cuongthai.com: an error (<code>Upstream stream ended without a terminal response event</code>) was nearly blamed on a broken model before realizing a concurrent test was competing for the same upstream! Always model the <em>real</em> caller behavior.</div>

<p>Watch both parts live in <code>chay/perf-2-2-mo-dong/03-closed-valid-and-hybrid-retry.mjs</code> (<code>127.0.0.1:19747</code>, separate process):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-2-2-mo-dong/03-closed-valid-and-hybrid-retry.mjs (Partly-Open user with patience + retry)</span>
for (let attempt = 1; attempt &lt;= maxTries; attempt++) {
  attempts++;
  const r = await httpGet(&#39;/api/bookings&#39;, patienceMs); <span class="tok-comment">// 180ms client timeout -&gt; returns status 408</span>
  if (r.status === 200) { succeeded++; okLat.push(performance.now() - sched); return; }
  if (r.status === 408) { timeouts++; if (!retryOnTimeout) return; }
  else if (r.status === 503) { shed503++; if (!retryOn503) return; } <span class="tok-comment">// stop hammering on 503!</span>
}</code></pre>

<p>Run Demo 3 on your machine:</p>
<pre><code class="language-bash">node chay/perf-2-2-mo-dong/03-closed-valid-and-hybrid-retry.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, separate server process on <code>127.0.0.1:19747</code>, time-compressed 1.5 s–1.8 s runs, single run — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Server 127.0.0.1:19747 (separate process)
Single run (time-compressed 1.5s–2.0s windows) — numbers on your machine will differ

=== PART A: Internal 4-Worker Sync Service (POOL=4, work=35ms, cap ~114 RPS) ===
Model Used                       | Reqs | GoodRPS |   Err% |  OK_p95 | MaxInFl | MaxQ
---------------------------------+------+---------+--------+---------+---------+-----
1. WRONG Open (160 RPS)          |  240 |   110.1 |  25.8% |  129.7ms |       4 |   10
2. RIGHT Closed (4 workers+15ms) |  112 |    74.5 |   0.0% |   38.2ms |       4 |    0

=== PART B: Public Web Partly-Open (POOL=6, work=50ms, cap 120 RPS, users arrive at 140 RPS) ===
Behavior                         | Users | Attmp |  OK200 | GoodRPS | TO408 |  503 |  OK_p95 | MaxQ | Wasted
---------------------------------+-------+-------+--------+---------+-------+------+---------+------+-------
B1. Pure Open (no timeout)       |   252 |   252 |    252 |   116.5 |     0 |    0 |  362.0ms |   39 |      0
B2. BEFORE: Retry storm (180ms)  |   252 |   400 |    104 |    48.2 |   296 |    0 |  172.7ms |  165 |    145
B3. AFTER: MaxQ=8 + fast 503     |   252 |   252 |    221 |   116.4 |     0 |   31 |  118.7ms |    8 |      0</div>
<p><em>Column legend:</em> <code>Users</code> = distinct arriving users; <code>Attmp</code> = total HTTP requests sent (initial + retries); <code>OK200</code> = users who received HTTP 200 before timing out; <code>GoodRPS</code> = useful completed users per second; <code>TO408</code> = client-side timeouts after <code>180 ms</code>; <code>503</code> = fast server load-shedding rejections; <code>Wasted</code> = worker executions the server finished for sockets that had already timed out and disconnected.</p>

<p>Study Part B — it reveals a failure mode that <em>neither</em> a Closed test nor a naive Pure Open test catches:</p>
<ul>
<li><strong><code>B1</code> (Pure Open, infinitely patient clients):</strong> Looks survivable — <code>252/252</code> requests eventually finish at <code>GoodRPS = 116.5</code> with <code>MaxQ = 39</code> and <code>OK_p95 = 362.0 ms</code>.</li>
<li><strong><code>B2</code> (BEFORE — Partly-Open with <code>180 ms</code> patience + 1 immediate retry):</strong> Only 17% overload (<code>140</code> vs <code>120 RPS</code>) triggers a <strong>metastable collapse</strong> (a failure state where the system stays stuck in degraded overload even after the original trigger eases, because ongoing retries keep feeding the backlog)! The same <code>252</code> users fire <strong><code>400</code> attempts</strong>, queue shoots to <code>MaxQ = 165</code>, the server wastes <strong><code>145</code> full worker slots</strong> computing answers for dead sockets, and <strong><code>GoodRPS</code> collapses from <code>116.5 &rarr; 48.2</code></strong> (only <code>104/252</code> users succeed!). <em>Watch out for survivorship bias in the <code>OK_p95</code> column:</em> <code>B2</code>&#39;s <code>OK_p95 = 172.7 ms</code> looks "better" than <code>B1</code>&#39;s <code>362.0 ms</code> only because <code>OK_p95</code> counts solely the <code>104</code> HTTP 200 responses that beat the <code>180 ms</code> timeout, while all <code>296</code> timed-out attempts (<code>TO408</code>) are excluded — so <code>OK_p95</code> looks deceptively clean and must <strong>always</strong> be read alongside <code>GoodRPS</code> and <code>Err</code>/<code>TO408</code>!</li>
<li><strong><code>B3</code> (AFTER — Server bounded queue <code>MAX_QUEUE = 8</code> + fast <code>503 Retry-After</code> + client stops blind retries on <code>503</code>):</strong> Server rejects only the true excess (<code>31/252 = 12.3%</code> fast <code>503</code>s). Note the same reporting rule here: those <code>31</code> HTTP <code>503</code> rejections also sit outside <code>OK_p95</code>, so always report shed count/rate and <code>GoodRPS</code> right next to <code>OK_p95</code>. Result: <code>0</code> timeouts, <strong><code>0</code> wasted worker jobs</strong>, <code>OK_p95</code> drops to <code>118.7 ms</code> across the <code>221</code> served users, and <strong><code>GoodRPS</code> rebounds 2.4&times; from <code>48.2 &rarr; 116.4</code></strong> (serving <code>221/252</code> users cleanly instead of <code>104</code>!).</li>
</ul>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Is the real caller a fixed, small population?</div><div class="lz-nsub">Fixed worker threads, batch consumers, or 20 internal call-center agents who must finish step A before starting step B &rArr; use <strong>Closed model</strong> (<code>N</code> VUs + realistic think time <code>Z</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Do independent users arrive from the Internet?</div><div class="lz-nsub">Public websites, mobile APIs, webhooks, flash sales, 07:00 lab registration &rArr; use <strong>Open model</strong> (target arrival rate <code>&lambda;</code> RPS).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Is utilization near 60–85% where micro-bursts matter?</div><div class="lz-nsub">Prefer <strong>Poisson / randomized arrivals</strong> (or jittered stages) over a rigid metronome so natural clustering exposes real queue tails.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Testing overload, stress, or spike?</div><div class="lz-nsub">Upgrade to <strong>Partly-Open</strong>: configure real client/proxy timeouts and realistic retry behavior so you catch wasted work and retry storms before production does.</div></div></div>
</div>

<h3>5. The hidden trap of Open generators: <code>maxVUs</code> starvation turns Open back into Closed (Demo 4)</h3>
<p>Here is the #1 bug engineers make <em>after</em> they proudly switch from a Closed test to an Open test (such as Grafana k6&#39;s <code>constant-arrival-rate</code> executor, which we will master in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Lesson 4.1</a> when it launches): <strong>forgetting to size the VU pool (<code>maxVUs</code>) using Little&#39;s Law!</strong></p>
<p>Even an Open-model load generator still needs a pool of concurrent workers/sockets (<code>VUs</code>) to hold requests that are currently waiting on the server. By Little&#39;s Law (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Lesson 1.2</a>), at arrival rate <code>&lambda;</code> and worst-case response latency <code>W_worst</code>, the generator needs at least:</p>
<p><code>maxVUs &ge; &lambda; &times; W_worst &times; safety_margin</code> (typically <code>1.5&times;</code> headroom)</p>
<p>What happens if you target <code>180 RPS</code>, your server slows to <code>70 ms</code> (capacity <code>114 RPS</code>, queue timeout <code>350 ms</code> &rArr; worst latency <code>~0.40 s</code> &rArr; needs <code>180 &times; 0.40 = 72 VUs</code>), <strong>but you only configured <code>maxVUs = 6</code></strong>? The generator runs out of free VUs, starts <strong>dropping scheduled iterations</strong> (emitting the k6 warning <code>Insufficient VUs, reached &lt;N&gt; active VUs and cannot initialize more</code> along with the <code>dropped_iterations</code> metric), and <strong>silently degenerates into a 6-VU Closed test</strong> — hiding your server bottleneck all over again!</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-2-2-mo-dong/04-open-maxvus-starvation.mjs (mirrors k6 constant-arrival-rate VU pool)</span>
for (let i = 0; i &lt; count; i++) {
  const sched = t0 + i * step;
  const wait = sched - performance.now();
  if (wait &gt; 0) await sleep(wait);
  scheduled++;

  if (activeVUs &gt;= maxVUs) {
    <span class="tok-comment">// No free VU available -&gt; scheduled arrival is DROPPED (silently turns Open into Closed!)</span>
    dropped++;
    continue;
  }
  activeVUs++;
  if (activeVUs &gt; peakVUs) peakVUs = activeVUs;
  sent++;
  inflight.push(httpGet(&#39;/api/bookings/check&#39;).then((r) =&gt; { activeVUs--; record(r, sched); }));
}</code></pre>

<p>Run Demo 4 on your machine:</p>
<pre><code class="language-bash">node chay/perf-2-2-mo-dong/04-open-maxvus-starvation.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, separate server process on <code>127.0.0.1:19748</code>, 1.5 s window, single run — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Server 127.0.0.1:19748 (separate process)
Target: Open 180 RPS for 1.5s (270 scheduled) | POOL=8, MAX_QUEUE=60, QUEUE_TIMEOUT=350ms | Single run

Run Configuration               | Sched | Sent | Drop | AchRPS | SrvErr |  OK_p95 | PkVU | MaxQ
--------------------------------+-------+------+------+--------+--------+---------+------+-----
A. Slow 70ms + maxVUs=6 (TRAP)  |   270 |  120 |  150 |   77.9 |   0.0% |   73.4ms |    6 |    0
B. Slow 70ms + maxVUs=120       |   270 |  270 |    0 |  141.0 |  22.6% |  419.7ms |   69 |   60
C. Fixed 20ms + maxVUs=120      |   270 |  270 |    0 |  178.1 |   0.0% |   22.7ms |    5 |    0

Little&#39;s Law VU check (180 RPS * 0.40s worst-case latency = 72 VUs -&gt; pick maxVUs=120 with headroom).</div>
<p><em>Column legend:</em> <code>Sched</code> = scheduled open arrivals; <code>Sent</code> = arrivals actually dispatched; <code>Drop</code> = dropped arrivals due to zero free VUs; <code>AchRPS</code> = sent requests divided by total elapsed time including tail drain; <code>SrvErr</code> = non-200 server responses (<code>503</code>/<code>504</code>); <code>PkVU</code> = peak concurrent VUs used; <code>MaxQ</code> = peak server queue length.</p>

<p>Look at how devastating Run <code>A</code> vs Run <code>B</code> is: in Run <code>A</code>, the developer wrote an "Open 180 RPS" test, ignored the <code>150</code> dropped iterations (55.6% of all scheduled traffic!), saw <strong><code>SrvErr = 0.0%, OK_p95 = 73.4 ms, MaxQ = 0</code></strong>, and signed off the release! Giving the generator <code>maxVUs = 120</code> in Run <code>B</code> drops <code>Drop</code> to <code>0</code>, peaks at <code>69</code> active VUs (matching our Little&#39;s Law estimate of <code>72</code>!), and immediately exposes <strong><code>SrvErr = 22.6%</code>, <code>OK_p95 = 419.7 ms</code>, and <code>MaxQ = 60</code></strong>. Finally, after fixing the server (<code>70 ms &rarr; 20 ms</code>) in Run <code>C</code>, the exact same properly sized Open test achieves <code>Drop = 0</code>, <code>SrvErr = 0.0%</code>, <code>OK_p95 = 22.7 ms</code>, and only needs <code>PkVU = 5</code>!</p>

<p>Here is how Closed vs. Open looks side by side in <strong>Grafana k6</strong> (we will study all executors in depth in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Lesson 4.1</a>, and Gatling&#39;s open/closed injection profiles in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-2-gatling">Lesson 5.2</a>, when those lessons launch). <em>(Reference k6 syntax — not run in this lesson because k6 is not installed on the authoring machine; equivalent closed/open and <code>maxVUs</code> starvation mechanics ran live in Demo 1 and Demo 4 above.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// Grafana k6 reference: Closed (constant-vus) vs Open (constant-arrival-rate)</span>
<span class="tok-comment">// (Not run in this lesson — requires k6; equivalent behavior ran live in Demo 1 &amp; Demo 4)</span>
import http from &#39;k6/http&#39;;
import { sleep } from &#39;k6&#39;;

export const options = {
  scenarios: {
    <span class="tok-comment">// CLOSED MODEL: 10 VUs wait for response + think time -&gt; right ONLY for fixed worker pools</span>
    closed_internal_workers: {
      executor: &#39;constant-vus&#39;,
      vus: 10,
      duration: &#39;2m&#39;,
      exec: &#39;workerSync&#39;,
    },
    <span class="tok-comment">// OPEN MODEL: fixed 180 RPS arrival rate -&gt; right for public Internet APIs</span>
    open_public_api: {
      executor: &#39;constant-arrival-rate&#39;,
      rate: 180,
      timeUnit: &#39;1s&#39;,
      duration: &#39;2m&#39;,
      preAllocatedVUs: 30, <span class="tok-comment">// enough for normal latency (180 * 0.05s = 9, plus margin)</span>
      maxVUs: 120,         <span class="tok-comment">// sized for worst-case latency (180 * 0.40s = 72 * 1.5) to avoid drops</span>
      exec: &#39;publicBooking&#39;,
      startTime: &#39;2m10s&#39;,
    },
  },
  thresholds: {
    &#39;dropped_iterations{scenario:open_public_api}&#39;: [&#39;count==0&#39;], <span class="tok-comment">// fail test if generator starves!</span>
    &#39;http_req_failed{scenario:open_public_api}&#39;: [&#39;rate&lt;0.01&#39;],
  },
};

export function workerSync() {
  http.get(&#39;http://127.0.0.1:19747/api/internal/sync&#39;);
  sleep(0.015);
}

export function publicBooking() {
  http.get(&#39;http://127.0.0.1:19748/api/bookings/check&#39;);
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Sizing <code>maxVUs</code> from healthy latency and ignoring <code>dropped_iterations</code>.</strong> If your API normally takes <code>20 ms</code> at <code>180 RPS</code>, healthy concurrency is only <code>3.6 VUs</code>. Setting <code>maxVUs: 10</code> looks generous — until the server degrades to <code>300 ms</code>, suddenly requiring <code>54 VUs</code>! Your open test immediately runs out of VUs, drops most arrivals, and turns into a polite closed test right when you need it most. Always size <code>maxVUs</code> using <em>worst-case timeout latency</em> and assert <code>dropped_iterations == 0</code> in your thresholds.</p></div>

<h3>6. "What if…?", real-world incidents, and the attacker&#39;s angle</h3>
<p>Test your judgment against three common workplace scenarios, verified public incidents, and how attackers exploit workload-modeling blind spots:</p>
<ul>
<li><strong>What if you only have ApacheBench (<code>ab</code>) on a server and no k6 — is <code>ab</code> useless?</strong> Not useless, just narrow. <code>ab</code> (documented at <a href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">httpd.apache.org</a>) is strictly a <strong>closed model</strong> (<code>-c N</code>). It is fine for a quick single-endpoint throughput sanity check or relative A/B comparison on an unsaturated server (always checking server queue &amp; CPU alongside it), but <strong>never</strong> use <code>ab</code> to certify open-model <code>p99</code> SLOs or prove overload resilience for a public web API.</li>
<li><strong>What if a mobile app auto-retries every 2 seconds on timeout without backoff during a 07:00 registration spike?</strong> Exactly like Demo 3 <code>B2</code>, a modest 15–20% traffic excess turns into a 2&times;–3&times; retry storm that burns server workers on disconnected sockets and collapses goodput. Fix both sides: bound server queues + shed excess quickly with <code>503</code> + <code>Retry-After</code>, honor client disconnects (<code>AbortSignal</code> / <code>req.on(&#39;close&#39;)</code>), and cap client retries with exponential backoff + <strong>jitter</strong> (a small random offset added to each retry wait so clients do not fire back in lockstep) + a <strong>retry budget</strong> (a strict ceiling on retry share — e.g., retries capped at &le;10% of normal traffic).</li>
<li><strong>What if your k6 open test logs the warning <code>Insufficient VUs, reached &lt;N&gt; active VUs and cannot initialize more</code> along with <code>dropped_iterations = 420</code> right as load crosses the knee?</strong> Treat that run as <strong>invalid for open-model certification</strong> — the load generator collapsed into a closed model at the exact moment latency rose. Check whether the bottleneck was <code>maxVUs</code> or load-generator CPU/<strong>FDs</strong> (<em>file descriptors</em> — OS handles for open sockets and files; see <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a>), raise <code>maxVUs</code> (or scale the load generator), and re-run until <code>dropped_iterations == 0</code>.</li>
</ul>

<p><strong>Verified real-world incidents &amp; engineering stories:</strong></p>
<ul>
<li><strong>AWS us-east-1 (07/12/2021, <a href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">official AWS summary</a>):</strong> An automated scaling activity of a service on the main network triggered unexpected behavior across a large number of internal clients, congesting network devices between the two networks. It is a stark production lesson in <strong>client-side feedback loops</strong> (like the partly-open retry storm in Demo 3): modeling only passive requests without accounting for how clients react when responses slow down misses systemic amplification.</li>
<li><strong>Discord (06/03/2023, <a href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">official Discord engineering blog</a>):</strong> Migrating from 177 Cassandra nodes to 72 ScyllaDB nodes, Discord eliminated JVM garbage-collection pauses and built Rust "data services" with <strong>request coalescing</strong> — collapsing duplicate concurrent requests hitting the same hot partition — achieving an overall migration improvement that cut old-message read <code>p99</code> from <code>40–125 ms &rarr; 15 ms</code> and writes from <code>5–70 ms &rarr; 5 ms</code>. <em>(Note: those numbers reflect the entire Cassandra-to-ScyllaDB migration together; request coalescing was one piece that reduced load amplification on hot partitions when many concurrent requests targeted the same channel.)</em></li>
<li><strong>HealthCare.gov (01/10/2013) &amp; Ticketmaster Eras Tour presale (15/11/2022):</strong> Public launches that suffered severe overload under sudden real-world demand <em>(stated qualitatively — no unverified figures)</em>, underscoring that public Internet traffic follows an open arrival model that never pauses politely while a backend catches up.</li>
<li><strong>cuongthai.com (real operational constraints):</strong> Cloudflare cuts requests exceeding <strong>~100–125 s</strong> (<code>524</code>), forcing long AI jobs off synchronous HTTP into streaming/background paths; and per-minute, per-day, and per-IP AI question rate limits cap open-model bursts before they exhaust the single 6 GB VPS.</li>
</ul>

<p><strong>The attacker&#39;s angle — exploiting teams that only tested with a closed model:</strong></p>
<ul>
<li><strong>Attack 1 — Unbounded-queue saturation against closed-tested APIs:</strong> If a team only ever ran <code>ab -c 10</code> or <code>constant-vus: 10</code>, their queue never exceeded 10 and nobody bothered configuring <code>MAX_QUEUE</code> or queue timeouts. An attacker sending modest open-rate bursts easily fills the unbounded queue, pushing legitimate users past proxy timeouts (like Cloudflare&#39;s <code>524</code>).</li>
<li><strong>Attack 2 — Induced retry amplification:</strong> By targeting one slow uncached endpoint to push response times just past mobile/SDK timeouts, an attacker tricks <em>legitimate</em> user devices into auto-retrying — turning your own customers into an accidental traffic amplifier (Demo 3 <code>B2</code>).</li>
</ul>
<p><strong>Defenses &amp; legal boundary:</strong> Always test public APIs with Open + Poisson + Partly-Open (timeout/retry) models; enforce strict queue bounds and fast <code>503</code>/<code>429</code> load shedding; cancel server work when clients disconnect; apply retry budgets with exponential backoff + jitter (you will study traffic defense deeply in <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a> when that course opens). Remember the legal rule from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>: only generate load against <code>127.0.0.1</code>, your own infrastructure, or systems with explicit written authorization. (For deeper OS-level benchmarking honesty, see <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-15-8-benchmark">Operating Systems 15.6 — Honest benchmarking</a>.)</p>

<h3>How teams do this at work</h3>
<ol>
<li><strong>Workload model declared in the 1-page test plan (approved by Tech Lead):</strong> Before running on staging (with advance notice on team chat), every scenario explicitly declares its model and why: public customer endpoints use <strong>Open arrival-rate</strong>; fixed internal consumers use <strong>Closed VUs</strong> matching real worker count; overload/spike tests include client timeouts and retry policies (<strong>Partly-Open</strong>).</li>
<li><strong>Deriving <code>&lambda;</code> and think time <code>Z</code> from real production logs (never guessing "180 RPS"):</strong> To pick open arrival rate <code>&lambda;</code>, never average across 24 hours (which hides lunch or registration peaks). Instead, bucket nginx/load-balancer access logs per minute and per second during your busiest window (e.g., 12:00–13:00), read the peak requests/second (say <code>120 RPS</code> peak second), and multiply by a <strong>1.5&times;–2&times;</strong> headroom factor (<code>120 &times; 1.5 = 180 RPS</code>). To pick think time <code>Z</code> for closed or multi-step session models, group access logs by <code>session_id</code> (or worker ID), compute the gap between consecutive requests in the same session (excluding long idle breaks), and use the observed distribution (e.g., median and <strong>p95</strong> of within-session pauses) rather than guessing <code>Z = 0</code>.</li>
<li><strong>SLO pass/fail gates + generator-health gate:</strong> Thresholds from SLOs (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Lesson 2.4</a> when it launches) are paired with a mandatory <code>dropped_iterations == 0</code> gate so a starved open generator never produces a fake green pass.</li>
<li><strong>Before/after performance reports &amp; CI regression tracking:</strong> Every optimization report records the exact workload model, arrival pattern, <code>maxVUs</code>, server config, and before/after <code>p50</code>/<code>p95</code>/<code>p99</code> + <code>GoodRPS</code> + <code>Err%</code> for Tech Lead review. Lightweight smoke performance checks run in CI on PRs, while full open-model load runs track performance regressions on staging every release (and feed peak-day readiness covered in <a href="/courses/van-hanh-he-thong-lon">Operating Systems at Millions-of-Users Scale</a> when it opens).</li>
</ol>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>[Intern / Fresher] "What is the difference between an open workload model and a closed workload model, and which one fits a public e-commerce website?"</strong><br>
<em>Model answer:</em> In a <strong>closed model</strong>, a fixed number of <code>N</code> virtual users wait for each response before sending the next request, so throughput is tied to latency (<code>&lambda; = N / (W + Z)</code>) and automatically drops when the server slows down. In an <strong>open model</strong>, new requests arrive at a fixed rate <code>&lambda;</code> regardless of server response time. A public e-commerce site is an <strong>open model</strong> because independent shoppers keep clicking and checking out without waiting for other shoppers&#39; requests to finish.<br>
<em>Follow-up ("why?"):</em> "What goes wrong if you test a public API with a closed model like <code>ab -c 10</code>?" &rarr; When a regression slows the server down, throughput gets clamped by <code>N/(W+Z)</code> near or below server capacity and the queue stays capped at <code>N &minus; POOL</code>, hiding the queue explosion, tail latency spikes, and timeouts of real open-rate overload.<br>
<em>Common mistake:</em> Saying "open model means more users, closed model means fewer users" — the difference is <em>coupling between arrival rate and response time</em>, not traffic size.</li>

<li><strong>[Fresher &rarr; 1–2 years] "Can you give a concrete case where a closed workload model IS the right choice — and explain what happens if you use an open model there instead?"</strong><br>
<em>Model answer:</em> A <strong>closed model is right</strong> when the real client population is strictly bounded and synchronous — for example, 4 internal background worker threads pulling sync batches one-by-one (Demo 3 Part A) or 25 internal warehouse barcode scanners where each worker waits for confirmation before scanning the next item. If you test that endpoint with an open 160 RPS model, you fabricate artificial queues and 503 errors that can never occur in production, leading to unnecessary hardware spending.<br>
<em>Follow-up ("why?"):</em> "How do you decide the think time <code>Z</code> in that closed model?" &rarr; Measure the real inter-job gap or human operator pause from production logs/metrics rather than guessing <code>Z = 0</code> (which turns 25 humans into 25 bots).<br>
<em>Common mistake:</em> Memorizing "always use open model, closed model is always wrong" without checking who actually calls the endpoint.</li>

<li><strong>[1–2 years] "You configured k6 with <code>constant-arrival-rate</code> at 180 RPS, and the report shows <code>p95 = 73 ms</code> and <code>0%</code> HTTP errors — but the log shows <code>Insufficient VUs, reached &lt;N&gt; active VUs and cannot initialize more</code> along with the <code>dropped_iterations</code> metric at 150. Do you trust the pass?"</strong><br>
<em>Model answer:</em> <strong>No — reject the run immediately.</strong> Running out of <code>maxVUs</code> forced the open executor to drop over half of the scheduled arrivals, silently turning the open test back into a closed test capped at <code>maxVUs</code> (Demo 4 Run A). Because the server only received <code>~78 RPS</code> instead of <code>180 RPS</code>, the real bottleneck never triggered. I would recompute <code>maxVUs</code> using Little&#39;s Law with worst-case timeout latency plus safety margin (<code>180 &times; 0.40 &times; 1.5 &approx; 108–120</code>), check load-generator CPU and FDs (file descriptors), add a <code>dropped_iterations == 0</code> threshold, and re-run.<br>
<em>Follow-up ("why?"):</em> "Why not just set <code>maxVUs = 100000</code> by default?" &rarr; Each VU consumes RAM and open sockets on the load generator; an absurdly huge <code>maxVUs</code> can OOM or saturate the load generator itself, distorting latency from the client side.<br>
<em>Common mistake:</em> Treating <code>Insufficient VUs, reached &lt;N&gt; active VUs and cannot initialize more</code> as a harmless log warning because HTTP error rate is 0%.</li>

<li><strong>[3+ years] "At 85% utilization, why does real production tail latency often look worse than a constant-arrival-rate benchmark — and why can a 17% overload cut useful throughput in half?"</strong><br>
<em>Model answer:</em> Two real-world workload properties explain both effects. First, independent Internet arrivals follow a <strong>Poisson process</strong> rather than a robotic metronome: natural micro-bursts briefly push arrival rate above 100% capacity, forming temporary queues that sharply inflate <code>p95</code>/<code>p99</code> even at 85% average utilization (in Demo 2&#39;s run, <code>p95</code> rose ~2&times; from <code>23.0 ms &rarr; 46.9 ms</code>). Second, real users are <strong>partly-open with finite patience</strong>: once queues cross client timeouts, impatient browsers/SDKs retry immediately, multiplying arrival rate while the server wastes capacity finishing work for already-closed sockets (Demo 3 <code>B2</code>: <code>GoodRPS</code> fell from <code>116.5 &rarr; 48.2</code>). Preventing that collapse requires bounded queues, fast <code>503 Retry-After</code> shedding, server-side cancellation on disconnect, and client retry budgets with backoff + jitter.<br>
<em>Follow-up ("why?"):</em> "How do you validate that fix before launch?" &rarr; Run a partly-open overload/spike test that simulates real client timeouts and retries, verifying both <code>GoodRPS</code> stays near capacity and wasted server executions drop near zero, while reporting the exact <code>503</code> shed rate transparently.<br>
<em>Common mistake:</em> Only looking at average RPS and ignoring inter-arrival randomness (Poisson bursts) and client retry amplification.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>node chay/perf-2-2-mo-dong/01-closed-self-throttling.mjs</code>. Verify that Healthy Closed (<code>1a</code>) and Healthy Open (<code>1b</code>) look nearly identical, whereas on Slow <code>50 ms</code> (<code>BEFORE</code>), Closed (<code>2a</code>) and <code>ab -c 10</code> (<code>2b</code>) are both clamped near the <code>120 RPS</code> capacity with <code>MaxQ &le; 4</code> and <code>0.0%</code> errors — never exposing the <code>200 RPS</code> overload — while Open (<code>2c</code>) exposes <code>Err% &gt; 20%</code> and <code>MaxQ = 80</code>. Check the Little&#39;s Law lines at the bottom.</li>
<li>Run <code>node chay/perf-2-2-mo-dong/02-constant-vs-poisson-open.mjs</code>. Compare <code>Peak/100m</code>, <code>MaxQ</code>, and <code>p95</code>/<code>p99</code> between Constant metronome (row 2) and Poisson random arrivals (row 3) at the exact same ~170 RPS average.</li>
<li>Run <code>node chay/perf-2-2-mo-dong/03-closed-valid-and-hybrid-retry.mjs</code>. Record the false alarm in Part A (<code>WRONG Open</code> vs <code>RIGHT Closed</code>) and compare <code>GoodRPS</code>, <code>TO408</code>, <code>503</code>, and <code>Wasted</code> across <code>B1</code>, <code>B2 (BEFORE)</code>, and <code>B3 (AFTER)</code> in Part B.</li>
<li>Run <code>node chay/perf-2-2-mo-dong/04-open-maxvus-starvation.mjs</code>. Observe how <code>maxVUs = 6</code> drops over half of scheduled arrivals and hides the bottleneck, then verify <code>Drop = 0</code> and <code>PkVU</code> vs Little&#39;s Law when <code>maxVUs = 120</code> (before and after the <code>70 ms &rarr; 20 ms</code> server fix).</li>
<li>Open your <code>perf-log.md</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Project Milestone 0</a> and add a <strong>Workload Model Matrix</strong> for your LabFlow (or chosen capstone) endpoints: list each endpoint, its true workload model (Open / Closed / Partly-Open), why, expected arrival rate <code>&lambda;</code> (or worker count <code>N</code>), and the Little&#39;s Law <code>maxVUs</code> formula you will put into k6.</li>
</ol>
<p><strong>Done when:</strong> You have real terminal outputs from all four scripts in <code>chay/perf-2-2-mo-dong/</code> on your own machine, can explain the exact drop in <code>GoodRPS</code> between Demo 3 <code>B2</code> and <code>B3</code> and the <code>Drop</code> count in Demo 4 Run <code>A</code>, and have saved the Workload Model Matrix into <code>perf-log.md</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Closed workload model</span><span class="v">A fixed population of <code>N</code> VUs where each VU waits for the previous response (plus think time <code>Z</code>) before sending the next request, tying arrival rate to server latency via <code>&lambda; = N / (W + Z)</code>.</span></div>
<div class="kv"><span class="k">Open workload model</span><span class="v">New requests arrive at an external rate <code>&lambda;</code> (RPS) independent of server response time — accurately modeling public Internet traffic.</span></div>
<div class="kv"><span class="k">Self-throttling</span><span class="v">The feedback effect in a closed model where rising server latency automatically slows the load generator&#39;s request rate, hiding saturation and bottlenecks.</span></div>
<div class="kv"><span class="k">Poisson arrival process</span><span class="v">Random independent arrivals with exponentially distributed inter-arrival gaps; creates natural micro-bursts that raise queue depth and tail latency compared to a rigid metronome.</span></div>
<div class="kv"><span class="k">Partly-open (Hybrid) model</span><span class="v">Users arrive via an open process, execute a bounded session, and either abandon (wasting server work) or retry (amplifying load) when client patience timeouts expire.</span></div>
<div class="kv"><span class="k">Retry storm</span><span class="v">A feedback cascade where overloaded timeouts trigger immediate client retries, multiplying arrival rate and collapsing useful throughput (<code>GoodRPS</code>).</span></div>
<div class="kv"><span class="k">VU starvation / <code>dropped_iterations</code></span><span class="v">When an open-model load generator runs out of <code>maxVUs</code> under rising latency and skips scheduled arrivals, silently degenerating back into a closed test.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><strong>Closed vs. Open is about coupling, not load size:</strong> Closed fixes <code>N</code> concurrent users waiting for replies (<code>&lambda; = N / (W + Z)</code>); Open fixes the arrival rate <code>&lambda;</code> regardless of how slow the server becomes.</li>
<li><strong>Choosing Closed for an Internet API hides bottlenecks:</strong> In Demo 1, a 2.5&times; slowdown (<code>20 ms &rarr; 50 ms</code>) looked calm under Closed <code>10 VUs</code> (<code>0.0%</code> errors, <code>62.9 ms OK_p95</code>, <code>114.9 RPS</code>) and <code>ab -c 10</code> (<code>0.0%</code> errors, <code>MaxQ = 4</code>) because throughput was clamped by <code>N/(W+Z)</code> near capacity and the queue could never exceed <code>N &minus; 6 = 4</code> — never seeing the real <code>200 RPS</code> load — while Open <code>200 RPS</code> exposed <code>23.3%</code> errors, <code>498.5 ms OK_p95</code>, and <code>MaxQ = 80</code> (fixing the regression brought Open back to <code>0.0%</code> errors and <code>22.1 ms</code>).</li>
<li><strong>Real Internet traffic is Open <em>and</em> Poisson-bursty:</strong> At the same average rate <code>&lambda;</code>, queueing theory shows random Poisson arrivals build deeper queues and worse tail latency than constant metronome arrivals — in Demo 2&#39;s run at ~170 RPS (85% utilization), <code>Peak/100ms</code> rose from <code>18 &rarr; 25</code>, <code>MaxQ</code> rose from <code>1 &rarr; 7</code>, and <code>p95</code> rose ~2&times; (<code>23.0 &rarr; 46.9 ms</code>).</li>
<li><strong>Closed IS right for bounded worker pools — and Partly-Open exposes retry storms:</strong> In Demo 3, Closed faithfully modeled a 4-worker internal sync consumer (avoiding Open&#39;s false <code>25.8%</code> errors), while Partly-Open exposed a 17% overload collapsing <code>GoodRPS</code> from <code>116.5 &rarr; 48.2</code> under retries (and proved bounded queue <code>MAX_QUEUE = 8</code> + fast <code>503</code> shedding recovered <code>GoodRPS</code> 2.4&times; to <code>116.4</code> with <code>0</code> wasted jobs).</li>
<li><strong>Watch <code>maxVUs</code> and <code>dropped_iterations</code>:</strong> In Demo 4, setting <code>maxVUs = 6</code> dropped <code>150/270</code> scheduled arrivals (55.6%) and silently turned an Open test back into a Closed test with fake <code>0.0%</code> errors; sizing <code>maxVUs = 120</code> via Little&#39;s Law kept <code>Drop = 0</code> and exposed the true <code>22.6%</code> error bottleneck.</li>
<li>Next in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-3-kich-ban">Lesson 2.3 — Realistic scenarios: user journeys, think time, data variety</a> (when it launches): filling your open/partly-open model with realistic endpoint mixes, multi-step flows, and diverse data pulled from production logs.</li>
</ul>

<a class="link-card" href="https://www.usenix.org/conference/nsdi-06/open-versus-closed-cautionary-tale" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Schroeder, Wierman, Harchol-Balter (USENIX NSDI 2006) — Open versus Closed: A Cautionary Tale</span><span class="lc-sub">The foundational paper defining closed, open, and partly-open workload models and proving why picking the wrong model skews response times by orders of magnitude.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 — Open and Closed Models</span><span class="lc-sub">Official k6 concept guide explaining why constant-vus/ramping-vus are closed executors, why *-arrival-rate executors are open, and how to size preAllocatedVUs/maxVUs to avoid dropped_iterations.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">🪶</span>
  <span class="lc-body"><span class="lc-title">Apache HTTP Server — ab (ApacheBench) Manual</span><span class="lc-sub">Official manual for ab, explaining its fixed-concurrency (-c) closed-model behavior and when it is appropriate vs. misleading.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Connecting traffic rate, latency, errors, and saturation so queue growth and retry amplification show up immediately.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected — Reliability Pillar</span><span class="lc-sub">Best practices for load shedding, bounded queues, timeouts, and exponential backoff with jitter to prevent retry storms.</span></span>
</a>
<a class="link-card" href="https://www.brendangregg.com/usemethod.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg — The USE Method</span><span class="lc-sub">Why saturation queues form before 100% utilization under bursty open arrivals, and how to observe them on every resource.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.2 · Các loại test và mô hình tải</span>
<h2>Mô hình tải mở vs đóng: chọn sai mô hình, nút thắt tự động biến mất</h2>
<p class="lead">Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-1-loai-test">Bài 2.1</a>, bạn đã biết chọn đúng <em>hình dạng</em> bài test (smoke, load, stress, spike, soak, breakpoint). Giờ tới quyết định thiết kế quan trọng ngang bằng nằm ngay bên trong từng bài test đó: <strong>request mới được sinh ra theo cơ chế nào</strong>. Ở <strong>mô hình tải đóng (closed workload model)</strong>, một nhóm cố định <code>N</code> người dùng ảo (VU — <em>Virtual User</em>) luôn chờ phản hồi xong rồi mới gửi request tiếp theo; còn ở <strong>mô hình tải mở (open workload model)</strong>, request mới cứ đến theo nhịp độc lập bất kể server đang chậm tới đâu. Lưu lượng Internet ngoài đời là mô hình mở — nếu bạn mang mô hình đóng đi đo một API công khai, máy phát tải sẽ kẹp thông lượng theo <code>N/(W+Z)</code> và chặn hàng đợi tối đa <code>N</code> đúng lúc server mệt, giấu sạch nút thắt quá tải trước mắt bạn. Học xong bài này, bạn sẽ tự tay chạy 4 demo thật trên server LabFlow để tận mắt thấy cơ chế kẹp nhịp &amp; chặn hàng đợi của mô hình đóng, thấy vì sao dòng đến ngẫu nhiên kiểu Poisson đẩy độ trễ đuôi tăng mạnh so với nhịp đều, biết đúng trường hợp nào mô hình đóng <em>mới là đúng</em> kèm bão gửi lại (<em>retry storm</em>) ở mô hình bán mở, và tránh cái bẫy thiếu <code>maxVUs</code> âm thầm biến test mở thành test đóng.</p>

<h3>1. Mô hình đóng vs mô hình mở: căn-tin công ty khép kín vs quán phở mặt phố</h3>
<p>Quay lại liên tưởng <strong>quán phở giờ trưa</strong> quen thuộc — lần này hãy so hai quán nấu đúng cùng một bát phở nhưng khác hẳn cách khách tới ăn:</p>
<ul>
<li><strong>Mô hình đóng (closed workload model — căn-tin nội bộ chỉ có đúng 10 nhân viên):</strong> Cả công ty chỉ có đúng <code>N = 10</code> người quay vòng. Nhân viên số 1 gọi bát phở, chờ bếp nấu và ăn xong (độ trễ <code>W</code>), về bàn làm việc một khoảng nghỉ cố định (thời gian nghĩ <code>Z</code> — <em>think time</em>), rồi mới quay lại gọi lượt tiếp. Điều gì xảy ra nếu đầu bếp trật tay, nấu chậm gấp 2,5 lần? <strong>Không hề có ai lạ từ ngoài đường bước vào.</strong> Phòng chờ <em>không bao giờ</em> có quá 10 người, và tốc độ đơn hàng mới tự động tụt xuống để chiều theo tốc độ chậm chạp của bếp: <code>&lambda; = N / (W + Z)</code>.</li>
<li><strong>Mô hình mở (open workload model — quán phở mặt phố lúc 12:00 trưa):</strong> Khách vãng lai độc lập từ ngoài đường cứ bước vào với nhịp <code>&lambda;</code> người/phút — hoàn toàn không cần biết bên trong bếp đang kẹt tới cỡ nào. Nếu bếp chỉ nấu nổi 120 bát/phút mà ngoài đường cứ có 200 khách mới ập vào mỗi phút, thì <strong>cứ mỗi phút lại có thêm 80 người xếp hàng nối dài ra vỉa hè</strong>. Hàng đợi phình vô hạn cho tới khi khách mất kiên nhẫn bỏ về hoặc quán phải đóng cửa từ chối (<code>503 Service Unavailable</code> — máy chủ tạm quá tải).</li>
<li><strong>Mô hình bán mở / lai (partly-open / hybrid workload model — khách phố thật có giới hạn kiên nhẫn):</strong> Ngoài đời thật, khách bước vào theo nhịp mở của đường phố, trải qua vài bước liên tiếp (gọi phở &rarr; gọi trà đá &rarr; tính tiền), và ai cũng có <strong>đồng hồ kiên nhẫn</strong>: nếu chờ lâu quá ngưỡng, họ hoặc <strong>bỏ đi (abandonment)</strong> (khiến bếp nấu phí công bát phở không ai ăn), hoặc <strong>hối giục gọi lặp đơn (retry storm — bão gửi lại)</strong> làm nhân đôi khối lượng việc cho bếp đang quá tải!</li>
</ul>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-8-2-mot-may">API Design 8.2 — Đo API của bạn</a>: bài đó đã minh hoạ một phép đo tải đồng thời cố định (mô hình đóng với <code>autocannon -c</code>) kèm kiểm chéo định luật Little.</p></div>
<p>Phân loại ba nhóm — <strong>đóng, mở và bán mở</strong> — bắt nguồn từ bài báo kinh điển tại USENIX NSDI 2006 của Bianca Schroeder, Adam Wierman và Mor Harchol-Balter, <a href="https://www.usenix.org/conference/nsdi-06/open-versus-closed-cautionary-tale" target="_blank" rel="noopener">"Open versus Closed: A Cautionary Tale"</a>, công trình đã chứng minh ở cùng mức tải trung bình, hệ thống mở và hệ thống đóng cho thời gian phản hồi chênh nhau hàng bậc độ lớn. Nối tiếp <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Bài 1.2</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a> (nơi <em>coordinated omission</em> làm méo phân vị khi server khựng định kỳ), bài này đi sâu hẳn vào <strong>mô hình hoá tải (workload modeling)</strong> như một quyết định thiết kế bài test: chứng minh mô hình đóng giấu luôn cả lỗi chậm đều (không hề có đợt khựng!), lý giải vì sao Internet vừa mở vừa đến thành chùm kiểu Poisson, phân biệt rõ khi nào mô hình đóng lại là lựa chọn đúng, và lật tẩy bẫy thiếu <code>maxVUs</code>.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Mô hình đóng (Closed)</span><span class="lz-v">Quần thể cố định <code>N</code> VU. Mỗi VU gửi request &rarr; chờ phản hồi (<code>W</code>) &rarr; nghỉ think time (<code>Z</code>) &rarr; lặp lại. Thông lượng bị cột chặt vào độ trễ: <code>&lambda; = N / (W + Z)</code>. Số request đang chạy song song tối đa bị chặn cứng ở <code>N</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Mô hình mở (Open)</span><span class="lz-v">Nhịp đến <code>&lambda;</code> (RPS) do lịch bên ngoài quyết định (đều hoặc ngẫu nhiên Poisson), hoàn toàn độc lập với <code>W</code>. Khi <code>&lambda;</code> vượt công suất server, số request đang chờ và hàng đợi phình vô hạn tới khi chạm timeout hoặc bị cắt tải.</span></div>
<div class="lz-layer"><span class="lz-k">Mô hình bán mở (Partly-Open)</span><span class="lz-v">Người dùng mới đến theo nhịp mở, đi qua một phiên vài bước có thời gian nghĩ, và rời sớm khi hết kiên nhẫn (abandonment) hoặc khuếch đại tải qua hành vi gửi lại (retry). Gần với web và app di động thật nhất.</span></div>
</div>

<table>
<thead><tr><th>Tiêu chí</th><th>Mô hình đóng (Closed)</th><th>Mô hình mở (Open)</th><th>Mô hình bán mở (Partly-Open)</th></tr></thead>
<tbody>
<tr><td><strong>Tham số đầu vào chính</strong></td><td>Số người dùng đồng thời / VU <code>N</code> (+ thời gian nghĩ <code>Z</code>)</td><td>Tốc độ đến <code>&lambda;</code> (RPS / số lượt mỗi giây)</td><td>Tốc độ người dùng đến <code>&lambda;</code> + hành trình phiên + chính sách timeout/retry</td></tr>
<tr><td><strong>Chuyện gì xảy ra khi server chậm gấp đôi?</strong></td><td>Máy phát tải <strong>tự hãm tốc độ</strong>: RPS tự tụt xuống; hàng đợi không quá <code>N</code></td><td>Tốc độ đến giữ nguyên; <strong>hàng đợi bùng nổ</strong>, độ trễ vọt lên, 5xx/timeout tăng mạnh</td><td>Hàng đợi phình tới ngưỡng kiên nhẫn &rarr; khách bỏ đi (lãng phí công xử lý) hoặc <strong>bão retry</strong></td></tr>
<tr><td><strong>Công cụ / executor điển hình</strong></td><td><code>ab -c N</code>, <code>wrk</code>, <code>autocannon -c N</code>, k6 <code>constant-vus</code> / <code>ramping-vus</code>, JMeter Thread Group</td><td>k6 <code>constant-arrival-rate</code> / <code>ramping-arrival-rate</code> (<code>*-arrival-rate</code>), Gatling open injection, <code>wrk2 -R</code>, <code>autocannon -R</code></td><td>Bộ phát nhịp mở + luồng phiên từng người + timeout HTTP &amp; logic retry tường minh</td></tr>
<tr><td><strong>Hệ thống thật khớp với nó</strong></td><td>Pool worker chạy nền cố định, nhóm nhân viên nội bộ / tổng đài số lượng cố định</td><td>Web công khai, flash sale thương mại điện tử, REST API, webhook, 07:00 mở đăng ký</td><td>Trình duyệt và app di động dưới quá tải (người dùng bấm F5 hoặc SDK tự retry)</td></tr>
</tbody>
</table>
<p>Theo trang tài liệu chính thức <a href="https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/" target="_blank" rel="noopener">Open and closed models</a> của Grafana k6, các executor lặp theo VU như <code>constant-vus</code> và <code>ramping-vus</code> là <strong>mô hình đóng</strong>, còn nhóm <code>*-arrival-rate</code> (<code>constant-arrival-rate</code>, <code>ramping-arrival-rate</code>) là <strong>mô hình mở</strong>. Với công cụ dòng lệnh phổ biến ngoài k6/ab: <code>ab</code> và <code>wrk</code> là mô hình đóng, còn <code>wrk2</code> và <code>autocannon -R</code> hỗ trợ bắn theo nhịp mở — lưu ý Bài API Design 8.2 dùng <code>autocannon -c</code> ở chế độ đóng, chứ không phải <code>autocannon</code> chỉ chạy được mô hình đóng.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nghĩ rằng mô hình đóng "lúc nào cũng sai", "không bao giờ xấp xỉ được mô hình mở" hay "chỉ hại khi server có đợt khựng GC".</strong> Cả ba đều nhầm. Thứ nhất, mô hình đóng <em>đúng</em> khi phía gọi thật sự là một nhóm worker hữu hạn (ví dụ 4 worker đồng bộ nội bộ). Thứ hai, về toán học, mô hình đóng <em>xấp xỉ được mô hình mở</em> khi quần thể <code>N</code> rất lớn và thời gian nghĩ <code>Z &#8811; W</code> (ví dụ <code>N = 10.000</code> người, <code>Z = 60 giây</code>, <code>W = 0,05 giây</code>): lúc đó <code>&lambda; = N / (W + Z) &approx; N / Z</code> gần như không đổi theo <code>W</code>. Nguy hiểm nằm ở các bài test đóng có <code>N</code> nhỏ hoặc <code>Z</code> nhỏ/bằng 0 (như <code>ab -c 10</code> hay <code>wrk</code>), nơi <code>W</code> chi phối mẫu số: ngay cả khi server <strong>không hề có đợt khựng GC</strong>, RPS vẫn bị kẹp bởi <code>N/(W+Z)</code> và hàng đợi không vượt quá <code>N</code>, che khuất hoàn toàn quá tải thật — đúng thứ ta sắp đo tận mắt ở Demo 1.</p></div>

<h3>2. Mô hình đóng giấu gọn lỗi chậm 2,5 lần như thế nào — cơ chế tự hãm tải (Demo 1)</h3>
<p>Giả sử endpoint <code>GET /api/rooms/search</code> của LabFlow chạy qua một pool xử lý/CSDL có <code>POOL = 6</code> suất, hàng đợi giới hạn <code>MAX_QUEUE = 80</code> và ngưỡng chờ hàng đợi <code>450 ms</code> (quá hạn trả <code>504</code>). Khi code đang khoẻ, mỗi request tốn <code>20 ms</code> &rArr; công suất lý thuyết của server là <code>6 / 0,020 = 300 RPS</code>. Đỉnh lưu lượng dự kiến ngoài đời là <strong><code>200 RPS</code></strong> (67% công suất — còn dư khoảng trống an toàn).</p>
<p>Giờ tưởng tượng một thành viên trong nhóm gộp PR vô tình làm truy vấn chậm gấp 2,5 lần (ví dụ thêm bộ lọc thiếu index hoặc bước tuần tự hoá nặng), đẩy thời gian xử lý từ <code>20 ms &rarr; 50 ms</code>. Công suất server lập tức tụt từ <code>300 RPS &rarr; 6 / 0,050 = 120 RPS</code> — thấp hơn rất xa đỉnh <code>200 RPS</code>! Hãy xem chuyện gì xảy ra khi ta bắn vào <strong>đúng cùng một server</strong> (<code>127.0.0.1:19745</code>, tiến trình con riêng) bằng ba máy phát tải trong <code>chay/perf-2-2-mo-dong/01-closed-self-throttling.mjs</code>:</p>
<ol>
<li><strong>Máy phát tải Node mô hình đóng (<code>N = 10</code> VU, thời gian nghĩ <code>Z = 30 ms</code>):</strong> Khi server khoẻ <code>20 ms</code>, mỗi chu kỳ tốn <code>~50–53 ms</code> nên 10 VU tạo ra <code>~189–200 RPS</code> — nhìn gần y hệt bài test mở 200 RPS! Khi server chậm xuống <code>50 ms</code>, ngay cả khi không xếp hàng thì <code>10 / (0,050 + 0,030) = 125 RPS</code> đã vượt trần <code>120 RPS</code> của server: RPS bị kẹp bởi <code>N / (W + Z)</code> sát công suất bão hoà (<code>~115 RPS</code>), đồng thời tổng request đang chạy không vượt quá <code>N = 10</code> nên hàng đợi bị chặn cứng ở <code>10 &minus; 6 = 4</code> — bài test <strong>không bao giờ tái hiện nổi tải quá tải 200 RPS thật</strong>!</li>
<li><strong>ApacheBench <code>ab -k -c 10 -t 2</code> (mô hình đóng thuần, <code>Z = 0</code>):</strong> Dù bỏ sạch thời gian nghĩ, <code>ab</code> vẫn khoá cứng tối đa 10 kết nối đồng thời, nên hàng đợi phía server không đời nào vượt quá <code>10 &minus; 6 = 4</code> request. Kết quả: <code>0,0%</code> lỗi!</li>
<li><strong>Máy phát tải Node mô hình mở (nhịp cố định <code>200 RPS</code>):</strong> Người dùng Internet thật vẫn cứ ập vào <code>200 RPS</code> dù công suất chỉ còn <code>120 RPS</code>, dồn thêm <code>+80 req/giây</code> vào hàng đợi cho tới khi chạm trần <code>MAX_QUEUE = 80</code> và nổ lỗi <code>503</code>/<code>504</code>! Sau đó ta sửa lỗi chậm (<code>50 ms &rarr; 20 ms</code>) rồi đo lại bằng đúng phép đo Mở <code>200 RPS</code>.</li>
</ol>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-2-2-mo-dong/01-closed-self-throttling.mjs (Vòng lặp Đóng vs Bộ phát nhịp Mở)</span>
async function runClosed(vus, thinkMs, durationMs) {
  const deadline = performance.now() + durationMs;
  async function worker(idx) {
    await sleep((idx * (20 + thinkMs)) / vus); <span class="tok-comment">// rải nhịp khởi động để tránh dồn tại t=0</span>
    while (performance.now() &lt; deadline) {
      const r = await httpGet(&#39;/api/rooms/search&#39;); <span class="tok-comment">// CHỜ phản hồi xong mới gửi lượt kế!</span>
      if (thinkMs &gt; 0 &amp;&amp; performance.now() &lt; deadline) await sleep(thinkMs);
    }
  }
  await Promise.all(Array.from({ length: vus }, (_, i) =&gt; worker(i)));
}

async function runOpen(targetRps, durationMs) {
  const intervalMs = 1000 / targetRps;
  const count = Math.floor((durationMs / 1000) * targetRps);
  const tStart = performance.now();
  for (let i = 0; i &lt; count; i++) {
    const scheduledAt = tStart + i * intervalMs;
    const wait = scheduledAt - performance.now();
    if (wait &gt; 0) await sleep(wait);
    <span class="tok-comment">// Bắn đúng lịch KHÔNG chờ phản hồi trước; đo thời gian thực = hoàn tất - scheduledAt</span>
    inflight.push(httpGet(&#39;/api/rooms/search&#39;).then((r) =&gt; record(r, performance.now() - scheduledAt)));
  }
  await Promise.all(inflight);
}</code></pre>

<p>Chạy Demo 1 trên máy của bạn:</p>
<pre><code class="language-bash">node chay/perf-2-2-mo-dong/01-closed-self-throttling.mjs</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, ApacheBench 2.3, server tiến trình con riêng <code>127.0.0.1:19745</code>, cửa sổ nén thời gian 1,5–2 giây để minh hoạ cơ chế, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Server 127.0.0.1:19745 (separate process)
Server: POOL=6, MAX_QUEUE=80, QUEUE_TIMEOUT=450ms | Single run — numbers on your machine will differ

Scenario                             | Reqs |    RPS |   Err% |  OK_p50 |  OK_p95 |  OK_p99 | MaxQ
-------------------------------------+------+--------+--------+---------+---------+---------+-----
1a. Healthy 20ms — Closed 10VU+30ms  |  288 |  189.0 |   0.0% |   21.0ms |   22.6ms |   22.9ms |    1
1b. Healthy 20ms — Open 200 RPS      |  300 |  198.0 |   0.0% |   20.8ms |   22.0ms |   22.4ms |    0
2a. Slow 50ms BEFORE — Closed 10VU   |  177 |  114.9 |   0.0% |   52.0ms |   62.9ms |   71.7ms |    4
2b. Slow 50ms BEFORE — ab -c 10      |  224 |  110.9 |   0.0% |  103.0ms |  105.0ms |  106.0ms |    4
2c. Slow 50ms BEFORE — Open 200RPS   |  300 |  152.1 |  23.3% |  451.4ms |  498.5ms |  500.9ms |   80
3.  Fixed 20ms AFTER — Open 200RPS   |  300 |  198.0 |   0.0% |   20.8ms |   22.1ms |   22.7ms |    0

Check Little&#39;s Law on Closed 10VU+30ms (server cap: 300 RPS healthy, 120 RPS slow):
  Healthy (W~20ms + Z=30ms = 50ms) -&gt; N/(W+Z) ~200 RPS, measured 189.0 RPS
  Slow    (N=10, Z=30ms; 10/0.080=125 &gt; 120 cap) -&gt; clamped near 120 RPS cap, measured 114.9 RPS (queue &lt;= N-6=4, hides 200 RPS load)</div>
<p><em>Chú giải cột:</em> <code>Reqs</code> = tổng request hoàn tất; <code>RPS</code> = tổng request hoàn tất chia tổng thời gian chạy (ở dòng <code>2c</code>, con số <code>152,1</code> thấp hơn nhịp bắn <code>200 RPS</code> vì tổng thời gian tính cả ~0,47 giây xả đuôi hàng đợi sau khi hết cửa sổ bắn 1,5 giây); <code>Err%</code> = tỉ lệ phản hồi khác 200 (<code>503</code>/<code>504</code>); <code>OK_p50/p95/p99</code> = phân vị độ trễ của các request HTTP 200; <code>MaxQ</code> = độ dài hàng đợi đỉnh phía server. Chú ý thêm vì sao <code>1a</code> đo được <code>189,0 RPS</code> thay vì tròn <code>200,0</code>: mỗi lệnh <code>setTimeout</code> của hệ điều hành cộng thêm ~1–2 ms sai số hẹn giờ cộng chi phí loopback, khiến chu kỳ thực tế là ~53 ms thay vì 50 ms.</p>

<p>Đọc kỹ từ dòng <code>1a</code> tới dòng <code>3</code> — chỉ một bảng này giải thích vì sao vô số bài test "xanh mướt trên staging" vẫn sập ngay khi ra production:</p>
<ol>
<li><strong>Khi server đang khoẻ (<code>1a</code> vs <code>1b</code>), Đóng và Mở nhìn giống nhau đến đánh lừa:</strong> Cả hai đều báo <code>0,0%</code> lỗi và <code>OK_p95 = 22,0–22,6 ms</code>. Người mới chỉ thử kịch bản Đóng lúc server khoẻ sẽ đinh ninh nó đo chuẩn 200 RPS.</li>
<li><strong>Khi lỗi chậm 2,5&times; xuất hiện (<code>2a</code> &amp; <code>2b</code> vs <code>2c</code>), mô hình đóng che sạch quá tải 200 RPS:</strong> Cả Node đóng (<code>114,9 RPS</code>, <code>OK_p95 = 62,9 ms</code>, <code>Err = 0,0%</code>, <code>MaxQ = 4</code>) lẫn <code>ab -c 10</code> (<code>110,9 RPS</code>, <code>OK_p95 = 105,0 ms</code>, <code>Err = 0,0%</code>, <code>MaxQ = 4</code>) đều bình yên không một lỗi nào! Nhìn kỹ bản chất: <code>114,9 RPS</code> đã đạt ≈96% trần công suất <code>120 RPS</code> — mô hình đóng ở đây thực ra <em>có</em> làm bão hoà pool 6 suất (vì khi chưa xếp hàng <code>10/0,080 = 125 &gt; 120</code>). Nhưng vì RPS bị kẹp bởi <code>N / (W + Z) &approx; công suất</code> và tổng request đang chạy không quá <code>N = 10</code>, nên hàng đợi <strong>không thể vượt quá <code>N &minus; 6 = 4</code></strong> — thành ra không bao giờ thấy được hàng đợi và độ trễ của tải <code>200 RPS</code> thật! Trái lại, bài <strong>Mở 200 RPS</strong> (<code>2c</code>) phơi bày đúng nỗi đau của người dùng thật: hàng đợi chạm trần <code>MaxQ = 80</code>, <code>OK_p95</code> vọt lên <strong><code>498,5 ms</code></strong> (tệ gấp 7,9 lần con số mô hình đóng báo cáo!), và <strong><code>23,3%</code> request chết lỗi</strong> <code>503</code>/<code>504</code>.</li>
<li><strong>Đo trước &rarr; sửa &rarr; đo lại (<code>2c</code> &rarr; <code>3</code>):</strong> Sau khi sửa lỗi chậm (<code>50 ms &rarr; 20 ms</code>) và đo lại bằng đúng Mở <code>200 RPS</code>, tỉ lệ lỗi tụt từ <code>23,3% &rarr; 0,0%</code>, <code>OK_p95</code> rơi từ <code>498,5 ms &rarr; 22,1 ms</code> (nhanh hơn 22,6 lần), và <code>MaxQ</code> về sạch <code>0</code>.</li>
</ol>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Vòng phản hồi Đóng</span><span class="lz-t">Server chậm đi (W &uarr;)</span><span class="lz-d">Mỗi VU chờ phản hồi lâu hơn &rArr; gửi ít request/giây hơn (<code>&lambda; = N/(W+Z) &darr;</code>) &rArr; server được thở &rArr; <strong>nút thắt bị giấu kín!</strong></span></div>
<div class="lz-step"><span class="lz-k">Thực tế Mở</span><span class="lz-t">Server chậm đi (W &uarr;)</span><span class="lz-d">Người lạ ngoài Internet vẫn cứ đến đều ở nhịp <code>&lambda;</code> &rArr; đến &gt; công suất &rArr; hàng đợi phình mỗi giây &rArr; <strong>lộ ngay timeout &amp; 5xx!</strong></span></div>
</div>

<h3>3. Internet là mô hình mở — và đến thành chùm: đều như máy đếm nhịp vs Poisson (Demo 2)</h3>
<p>Biết Internet là mô hình mở mới là bước một. Bước hai là nhận ra <strong>người thật ngoài đời không bấm chuột đều tăm tắp như máy đếm nhịp (metronome)</strong>. Ngay cả khi bảng thống kê nói "trung bình giờ cao điểm 170 RPS", hàng nghìn sinh viên không hề hẹn nhau cứ đúng <code>5,88 ms</code> mới có một người bấm vào LabFlow. Khi hàng nghìn người hành động độc lập ngẫu nhiên, khoảng cách thời gian giữa hai request kế tiếp tuân theo <strong>phân phối mũ (exponential distribution)</strong> — nghĩa là dù trung bình vẫn là <code>5,88 ms</code>, thực tế sẽ có <strong>rất nhiều khoảng cách siêu ngắn</strong> (<code>0,5 ms</code>, <code>1 ms</code>, <code>2 ms</code> — các request ập tới gần như dính liền nhau) xen với <strong>ít khoảng cách rất dài</strong> (<code>15–25 ms</code>). Dòng đến ngẫu nhiên này gọi là <strong>quá trình Poisson (Poisson process)</strong> (trong lý thuyết hàng đợi, ký hiệu Kendall <code>D/D/c</code> vs <code>M/D/c</code> có nghĩa: <code>M</code> = đến ngẫu nhiên không nhớ kiểu Poisson, <code>D</code> = khoảng thời gian đến hoặc phục vụ cố định, <code>c</code> = số quầy phục vụ).</p>
<p>Chuyện này ảnh hưởng gì tới server của bạn? Vì dòng Poisson tự nhiên sinh ra các <strong>vi-chùm (micro-burst)</strong> — những khoảnh khắc ngắn 100 ms có tới 25 request đổ ập cùng lúc, xen kẽ những khoảng thưa hơn. Khi mức dùng tài nguyên còn thấp (vd 30%), các vi-chùm này trôi qua êm ru. Nhưng khi mức dùng tiến tới <strong>80–85%</strong> (ngay sát "đầu gối" bão hoà ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-3-bao-hoa">Bài 1.3</a>), một bài test mở gõ nhịp đều như robot vẫn gần như không có hàng đợi, trong khi dòng Poisson giống Internet thật tạo ra hàng đợi rõ rệt và đẩy độ trễ đuôi tăng mạnh!</p>
<p>Ta kiểm chứng trực tiếp bằng <code>chay/perf-2-2-mo-dong/02-constant-vs-poisson-open.mjs</code> trên server LabFlow (<code>127.0.0.1:19746</code>, <code>POOL = 4</code>, <code>work = 20 ms</code> &rArr; trần <code>200 RPS</code>) ở <strong>đúng cùng mức trung bình ~170 RPS (85% công suất)</strong>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-2-2-mo-dong/02-constant-vs-poisson-open.mjs (Nhịp đều máy đếm nhịp vs Khoảng cách mũ Poisson)</span>
function buildConstantSchedule(rps, durationMs) {
  const out = [];
  const step = 1000 / rps; <span class="tok-comment">// luôn cách nhau chính xác 5,88 ms</span>
  for (let t = 0; t &lt; durationMs; t += step) out.push(t);
  return out;
}

function buildPoissonSchedule(rps, durationMs, seed) {
  const rand = mulberry32(seed); <span class="tok-comment">// bộ sinh giả ngẫu nhiên có seed để tái lập được</span>
  const out = [];
  let t = 0;
  while (t &lt; durationMs) {
    out.push(t);
    const u = Math.max(1e-9, 1 - rand());
    t += (-Math.log(u) / rps) * 1000; <span class="tok-comment">// khoảng cách mũ: trung bình vẫn đúng 1000/rps ms</span>
  }
  return out;
}</code></pre>

<p>Chạy Demo 2 trên máy của bạn:</p>
<pre><code class="language-bash">node chay/perf-2-2-mo-dong/02-constant-vs-poisson-open.mjs</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, server tiến trình con riêng <code>127.0.0.1:19746</code>, cửa sổ 2,5 giây, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Server 127.0.0.1:19746 (separate process)
Server: POOL=4, work=20ms (~200 RPS cap) | Target ~170 RPS (85% util), 2.5s window | Single run

Arrival Pattern                  | Reqs |   RPS | Peak/100m |     p50 |     p95 |     p99 | MaxQ
---------------------------------+------+-------+-----------+---------+---------+---------+-----
1. Closed (6 VUs, 15ms think)    |  398 | 158.5 |        18 |   21.1ms |   23.7ms |   26.0ms |    2
2. Open Constant (every 5.88ms)  |  425 | 170.4 |        18 |   20.9ms |   23.0ms |   25.2ms |    1
3. Open Poisson (random web)     |  421 | 168.7 |        25 |   29.4ms |   46.9ms |   53.0ms |    7

Notice: At identical ~170 RPS average (85% utilization), natural Poisson micro-bursts
drive Peak/100ms to 25 (vs 18 metronome) and push MaxQ to 7 (p95 46.9ms vs 23.0ms).</div>
<p><em>Chú giải cột:</em> <code>Peak/100m</code> = số request lớn nhất bị bắn trong bất kỳ cửa sổ trượt <code>100 ms</code> nào; <code>p50/p95/p99</code> = phân vị độ trễ của phản hồi HTTP 200; <code>MaxQ</code> = độ dài hàng đợi đỉnh phía server. Lưu ý dòng 1 (Đóng) đạt <code>158,5 RPS</code> hơi thấp hơn <code>170</code> do sai số hẹn giờ và chi phí loopback kéo dài chu kỳ danh nghĩa <code>20 + 15 = 35 ms</code> lên ~38 ms.</p>

<p>Nhìn kỹ dòng <code>2</code> và dòng <code>3</code>: tốc độ trung bình gần như bằng nhau (<code>170,4</code> so với <code>168,7 RPS</code>), code server không đổi lấy một dòng. Vậy mà chỉ vì dòng đến kiểu Internet tụ chùm tự nhiên (<code>Peak/100ms = 25</code> so với <code>18</code> — tức có những đoạn 100 ms đạt tới <code>250 RPS</code> đánh vào server trần <code>200 RPS</code>!), hàng đợi nhảy từ <code>1 &rarr; 7</code>, và <strong>ở lần chạy này <code>p95</code> tăng ~2&times; (<code>23,0 ms &rarr; 46,9 ms</code>)</strong> còn <code>p99</code> tăng từ <code>25,2 ms &rarr; 53,0 ms</code> (lưu ý cửa sổ 2,5 giây chỉ có ~420 mẫu nên <code>p99</code> chỉ gồm khoảng 4 mẫu ở đuôi). Về bản chất, <em>xu hướng</em> (ở cùng nhịp trung bình <code>&lambda;</code>, dòng Poisson luôn xếp hàng nhiều hơn và có độ trễ đuôi tệ hơn nhịp đều) là kết quả của lý thuyết hàng đợi, còn con số cụ thể tuỳ máy, độ dài mẫu và phân phối thời gian xử lý. Đó là lý do bài test gõ nhịp đều thường "đẹp hơn" production — và theo <strong>kinh nghiệm vận hành chung</strong> (không phải công thức cố định, biên dự phòng thực tế tuỳ SLO độ trễ và độ đột biến từng hệ thống), nhiều đội giữ mức dùng ổn định quanh dưới <strong>60–70%</strong> để các cụm Poisson tự nhiên không xé rách SLO.</p>

<h3>4. Khi nào mô hình đóng MỚI ĐÚNG — và mô hình bán mở ngoài đời với bão retry (Demo 3)</h3>
<p>Trước khi vứt bỏ hoàn toàn mô hình đóng, hãy hỏi câu hỏi của kỹ sư thực chiến: <strong>ai là phía gọi thật sự vào API này?</strong></p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/background-jobs/learn?lessonSlug=job-0-1-mo-hinh">Queues &amp; Background Jobs 0.1 — Producer, hàng đợi, consumer: mô hình</a>: các consumer chạy nền kéo việc từ hàng đợi qua một số lượng suất worker cố định. Ở đây ta nối trực tiếp kiến trúc đó sang mô hình hoá tải: một nhóm worker cố định gọi vào API nội bộ là một <strong>hệ thống đóng</strong> chuẩn mực, còn người dùng công khai từ Internet lại tạo thành <strong>hệ thống mở hoặc bán mở</strong>.</p></div>

<ul>
<li><strong>Phần A — Khi mô hình đóng MỚI LÀ MÔ HÌNH ĐÚNG:</strong> Giả sử LabFlow có dịch vụ đồng bộ chạy nền nội bộ chỉ chạy đúng <code>N = 4</code> luồng worker gọi <code>POST /api/internal/sync</code> (<code>35 ms</code>/lô, nghỉ <code>15 ms</code> giữa hai lô). Trên production, <em>về mặt vật lý không bao giờ có quá 4 request chạy song song</em> (tối đa <code>~75–80 RPS</code>). Nếu kỹ sư máy móc áp mô hình <strong>Mở 160 RPS</strong> vào endpoint nội bộ này, bài test sẽ báo <code>503</code> giả và khiến cả đội tốn tiền mua máy thừa thãi cho mức tải không bao giờ tồn tại!</li>
<li><strong>Phần B — Người dùng web ngoài đời theo mô hình bán mở (Partly-Open):</strong> Ở các route công khai (<code>POST /api/bookings</code> của LabFlow hay API trên <strong>cuongthai.com</strong>), người dùng đến theo nhịp mở, nhưng họ <strong>không chờ vô tận</strong>. Giả sử công suất server là <code>120 RPS</code> (<code>POOL = 6, work = 50 ms</code>) và lượng người dùng thật đến ở mức <code>140 RPS</code> (chỉ vượt công suất 17%!). Nếu trình duyệt/SDK có ngưỡng chờ <code>180 ms</code> rồi tự động gửi lại 1 lần ngay khi bị timeout, mỗi cú timeout đẻ ra thêm một request nữa — biến quá tải nhẹ thành <strong>bão gửi lại (retry storm)</strong> trong khi server đốt sạch worker để xử lý cho những socket khách đã ngắt kết nối!</li>
</ul>

<div class="note-ct"><strong>Kiến trúc thật của cuongthai.com — cả hai mô hình cùng tồn tại trên một VPS:</strong> Người dùng công khai truy cập Next.js và Express qua Cloudflare tuân theo <strong>mô hình mở / bán mở</strong> kèm đồng hồ kiên nhẫn cứng từ proxy: Cloudflare cắt thẳng mọi request vượt <strong>~100–125 giây</strong> bằng lỗi <code>524</code> (và cuongthai.com đặt giới hạn câu hỏi AI theo phút, theo ngày và theo IP để chặn bão mở). Trong khi đó, bên trong <strong>CT Work</strong> (công cụ quản lý dự án của cuongthai.com), các agent AI nhận việc theo cơ chế <strong>lease + heartbeat</strong> có giới hạn — một <strong>mô hình worker đóng</strong> tự nhiên. Và nhớ lại bài học tải chồng thật trên cuongthai.com: lỗi <code>Upstream stream ended without a terminal response event</code> từng suýt bị đổ oan cho "model hỏng" cho tới khi phát hiện có phép đo khác chạy chồng lên cùng upstream! Luôn mô phỏng đúng hành vi thật của phía gọi.</div>

<p>Xem cả hai phần chạy thật trong <code>chay/perf-2-2-mo-dong/03-closed-valid-and-hybrid-retry.mjs</code> (<code>127.0.0.1:19747</code>, tiến trình con riêng):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-2-2-mo-dong/03-closed-valid-and-hybrid-retry.mjs (Người dùng bán mở có timeout + retry)</span>
for (let attempt = 1; attempt &lt;= maxTries; attempt++) {
  attempts++;
  const r = await httpGet(&#39;/api/bookings&#39;, patienceMs); <span class="tok-comment">// timeout 180ms phía client -&gt; mã 408</span>
  if (r.status === 200) { succeeded++; okLat.push(performance.now() - sched); return; }
  if (r.status === 408) { timeouts++; if (!retryOnTimeout) return; }
  else if (r.status === 503) { shed503++; if (!retryOn503) return; } <span class="tok-comment">// gặp 503 thì dừng dập!</span>
}</code></pre>

<p>Chạy Demo 3 trên máy của bạn:</p>
<pre><code class="language-bash">node chay/perf-2-2-mo-dong/03-closed-valid-and-hybrid-retry.mjs</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, server tiến trình con riêng <code>127.0.0.1:19747</code>, cửa sổ nén thời gian 1,5–1,8 giây, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Server 127.0.0.1:19747 (separate process)
Single run (time-compressed 1.5s–2.0s windows) — numbers on your machine will differ

=== PART A: Internal 4-Worker Sync Service (POOL=4, work=35ms, cap ~114 RPS) ===
Model Used                       | Reqs | GoodRPS |   Err% |  OK_p95 | MaxInFl | MaxQ
---------------------------------+------+---------+--------+---------+---------+-----
1. WRONG Open (160 RPS)          |  240 |   110.1 |  25.8% |  129.7ms |       4 |   10
2. RIGHT Closed (4 workers+15ms) |  112 |    74.5 |   0.0% |   38.2ms |       4 |    0

=== PART B: Public Web Partly-Open (POOL=6, work=50ms, cap 120 RPS, users arrive at 140 RPS) ===
Behavior                         | Users | Attmp |  OK200 | GoodRPS | TO408 |  503 |  OK_p95 | MaxQ | Wasted
---------------------------------+-------+-------+--------+---------+-------+------+---------+------+-------
B1. Pure Open (no timeout)       |   252 |   252 |    252 |   116.5 |     0 |    0 |  362.0ms |   39 |      0
B2. BEFORE: Retry storm (180ms)  |   252 |   400 |    104 |    48.2 |   296 |    0 |  172.7ms |  165 |    145
B3. AFTER: MaxQ=8 + fast 503     |   252 |   252 |    221 |   116.4 |     0 |   31 |  118.7ms |    8 |      0</div>
<p><em>Chú giải cột:</em> <code>Users</code> = số người dùng thật xuất hiện; <code>Attmp</code> = tổng lượt request HTTP gửi đi (lượt đầu + lượt gửi lại); <code>OK200</code> = số người dùng nhận được HTTP 200 kịp trước khi timeout; <code>GoodRPS</code> = thông lượng hữu ích (người dùng thành công/giây); <code>TO408</code> = số lần client tự cắt vì chờ quá <code>180 ms</code>; <code>503</code> = số lần server từ chối nhanh để cắt tải; <code>Wasted</code> = số lượt worker server tốn công chạy xong nhưng socket phía khách đã đóng vì timeout.</p>

<p>Soi kỹ Phần B — nó phơi bày một kiểu sập mà <em>cả</em> mô hình đóng lẫn mô hình mở ngây thơ đều bỏ lọt:</p>
<ul>
<li><strong><code>B1</code> (Mở thuần, khách kiên nhẫn vô hạn):</strong> Nhìn có vẻ trụ được — đủ <code>252/252</code> request về đích với <code>GoodRPS = 116,5</code>, <code>MaxQ = 39</code> và <code>OK_p95 = 362,0 ms</code>.</li>
<li><strong><code>B2</code> (BEFORE — Bán mở với ngưỡng chờ <code>180 ms</code> + 1 lượt gửi lại ngay):</strong> Chỉ quá tải 17% (<code>140</code> so với <code>120 RPS</code>) mà cả hệ thống rơi vào <strong>sụp đổ dây chuyền (metastable collapse</strong> — trạng thái hệ thống bị kẹt mãi trong tình trạng xấu dù nguyên nhân kích hoạt ban đầu đã giảm, vì chính các lượt retry tiếp tục nuôi hàng đợi)! Đúng <code>252</code> người dùng đó đẻ ra tới <strong><code>400</code> lượt bắn</strong>, hàng đợi phình tới <code>MaxQ = 165</code>, server đốt sạch <strong><code>145</code> suất worker vô ích</strong> cho những kết nối đã chết, khiến <strong><code>GoodRPS</code> lao dốc từ <code>116,5 &rarr; 48,2</code></strong> (chỉ còn <code>104/252</code> người dùng thành công!). <em>Cẩn thận thiên lệch sống sót (survivorship bias) ở cột <code>OK_p95</code>:</em> <code>OK_p95</code> của <code>B2</code> (<code>172,7 ms</code>) nhìn "đẹp hơn" <code>B1</code> (<code>362,0 ms</code>) chỉ vì <code>p95</code> chỉ tính trên <code>104</code> request HTTP 200 kịp về đích dưới ngưỡng <code>180 ms</code>, còn <code>296</code> lượt timeout (<code>TO408</code>) bị loại ra ngoài — nên <code>OK_p95</code> nhìn đẹp giả, <strong>bắt buộc phải đọc cùng <code>GoodRPS</code> và <code>Err</code>/<code>TO408</code></strong>!</li>
<li><strong><code>B3</code> (AFTER — Giới hạn hàng đợi <code>MAX_QUEUE = 8</code> + cắt tải nhanh <code>503 Retry-After</code> + client dừng retry mù khi gặp <code>503</code>):</strong> Server chỉ từ chối đúng phần dư thực sự (<code>31/252 = 12,3%</code> lỗi <code>503</code> nhanh). Lưu ý nguyên tắc tương tự ở đây: <code>31</code> request <code>503</code> đó cũng nằm ngoài <code>OK_p95</code>, nên luôn phải đọc song song <code>OK_p95</code> cùng số <code>503</code> và <code>GoodRPS</code>. Kết quả: <code>0</code> timeout, <strong><code>0</code> lượt worker lãng phí</strong>, <code>OK_p95</code> tụt xuống <code>118,7 ms</code> trên <code>221</code> người dùng được phục vụ, và <strong><code>GoodRPS</code> hồi phục gấp 2,4 lần từ <code>48,2 &rarr; 116,4</code></strong> (phục vụ trọn vẹn <code>221/252</code> người dùng thay vì <code>104</code>!).</li>
</ul>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Phía gọi thật có phải một quần thể nhỏ cố định?</div><div class="lz-nsub">Số luồng worker nền cố định, consumer kéo việc tuần tự, hoặc 20 nhân viên kho/tổng đài phải xong bước A mới làm bước B &rArr; dùng <strong>Mô hình đóng</strong> (<code>N</code> VU + think time <code>Z</code> thật).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Người dùng độc lập đến từ Internet?</div><div class="lz-nsub">Web công khai, API di động, webhook, flash sale, 07:00 mở đăng ký phòng lab &rArr; dùng <strong>Mô hình mở</strong> (đặt nhịp đến <code>&lambda;</code> RPS).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Mức dùng gần 60–85% nơi vi-chùm dễ gây xếp hàng?</div><div class="lz-nsub">Ưu tiên <strong>dòng đến Poisson / ngẫu nhiên</strong> (hoặc có nhiễu khoảng cách) thay vì nhịp đều cứng để phơi bày đúng đuôi hàng đợi thật.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đang chạy Stress hoặc Spike (quá tải)?</div><div class="lz-nsub">Nâng lên <strong>Mô hình bán mở</strong>: bật timeout phía client/proxy và hành vi retry thật để bắt sớm công việc lãng phí và bão retry trước khi lên production.</div></div></div>
</div>

<h3>5. Cái bẫy ẩn của máy phát tải mở: thiếu <code>maxVUs</code> âm thầm biến test mở thành test đóng (Demo 4)</h3>
<p>Đây là lỗi số 1 kỹ sư rất hay vướng <em>ngay sau khi</em> đã hiểu và chuyển sang chạy mô hình mở (ví dụ executor <code>constant-arrival-rate</code> của Grafana k6, sẽ học chuyên sâu ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Bài 4.1</a> khi bài ra mắt): <strong>quên dùng định luật Little để chọn cỡ pool VU (<code>maxVUs</code>)!</strong></p>
<p>Dù là máy phát tải mở, nó vẫn cần một pool worker/socket đồng thời (<code>VU</code>) để giữ những request đang gửi đi và chờ server trả lời. Theo định luật Little (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Bài 1.2</a>), ở nhịp đến <code>&lambda;</code> và độ trễ xấu nhất <code>W_xau_nhat</code>, máy phát tải cần tối thiểu:</p>
<p><code>maxVUs &ge; &lambda; &times; W_xau_nhat &times; he_so_an_toan</code> (thường chừa dư <code>1,5&times;</code>)</p>
<p>Điều gì xảy ra nếu bạn bắn <code>180 RPS</code>, server bị chậm xuống <code>70 ms</code> (công suất <code>114 RPS</code>, timeout hàng đợi <code>350 ms</code> &rArr; độ trễ xấu nhất <code>~0,40 giây</code> &rArr; cần <code>180 &times; 0,40 = 72 VU</code>), <strong>nhưng bạn chỉ khai báo <code>maxVUs = 6</code></strong>? Máy phát tải cạn sạch VU rảnh, bắt đầu <strong>bỏ qua các lượt bắn đúng lịch</strong> (k6 sẽ in dòng cảnh báo <code>Insufficient VUs, reached &lt;N&gt; active VUs and cannot initialize more</code> kèm metric <code>dropped_iterations</code>), và <strong>âm thầm thoái hoá ngược về thành bài test đóng 6 VU</strong> — giấu mất nút thắt thêm một lần nữa!</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-2-2-mo-dong/04-open-maxvus-starvation.mjs (mô phỏng pool maxVUs của k6 constant-arrival-rate)</span>
for (let i = 0; i &lt; count; i++) {
  const sched = t0 + i * step;
  const wait = sched - performance.now();
  if (wait &gt; 0) await sleep(wait);
  scheduled++;

  if (activeVUs &gt;= maxVUs) {
    <span class="tok-comment">// Không còn VU rảnh -&gt; lượt đến đúng lịch bị BỎ QUA (âm thầm biến Mở thành Đóng!)</span>
    dropped++;
    continue;
  }
  activeVUs++;
  if (activeVUs &gt; peakVUs) peakVUs = activeVUs;
  sent++;
  inflight.push(httpGet(&#39;/api/bookings/check&#39;).then((r) =&gt; { activeVUs--; record(r, sched); }));
}</code></pre>

<p>Chạy Demo 4 trên máy của bạn:</p>
<pre><code class="language-bash">node chay/perf-2-2-mo-dong/04-open-maxvus-starvation.mjs</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, server tiến trình con riêng <code>127.0.0.1:19748</code>, cửa sổ 1,5 giây, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Server 127.0.0.1:19748 (separate process)
Target: Open 180 RPS for 1.5s (270 scheduled) | POOL=8, MAX_QUEUE=60, QUEUE_TIMEOUT=350ms | Single run

Run Configuration               | Sched | Sent | Drop | AchRPS | SrvErr |  OK_p95 | PkVU | MaxQ
--------------------------------+-------+------+------+--------+--------+---------+------+-----
A. Slow 70ms + maxVUs=6 (TRAP)  |   270 |  120 |  150 |   77.9 |   0.0% |   73.4ms |    6 |    0
B. Slow 70ms + maxVUs=120       |   270 |  270 |    0 |  141.0 |  22.6% |  419.7ms |   69 |   60
C. Fixed 20ms + maxVUs=120      |   270 |  270 |    0 |  178.1 |   0.0% |   22.7ms |    5 |    0

Little&#39;s Law VU check (180 RPS * 0.40s worst-case latency = 72 VUs -&gt; pick maxVUs=120 with headroom).</div>
<p><em>Chú giải cột:</em> <code>Sched</code> = số lượt đến theo lịch mở; <code>Sent</code> = số lượt thực sự bắn đi được; <code>Drop</code> = số lượt bị bỏ rơi vì hết VU rảnh; <code>AchRPS</code> = số request gửi được chia tổng thời gian gồm cả xả đuôi; <code>SrvErr</code> = tỉ lệ lỗi khác 200 từ server (<code>503</code>/<code>504</code>); <code>PkVU</code> = số VU đồng thời đỉnh thực dùng; <code>MaxQ</code> = độ dài hàng đợi đỉnh phía server.</p>

<p>Nhìn sự tương phản rợn người giữa Lượt <code>A</code> và Lượt <code>B</code>: ở Lượt <code>A</code>, dev viết hẳn test "Mở 180 RPS", phớt lờ <code>150</code> lượt bị bỏ rơi (mất tới 55,6% tổng lượng tải!), thấy <strong><code>SrvErr = 0,0%, OK_p95 = 73,4 ms, MaxQ = 0</code></strong> rồi yên tâm ký duyệt phát hành! Chỉ cần cấp đủ <code>maxVUs = 120</code> ở Lượt <code>B</code>, cột <code>Drop</code> về <code>0</code>, số VU đỉnh chạm <code>69</code> (khớp sát phép tính Little <code>72</code>!), và lập tức phơi bày <strong><code>SrvErr = 22,6%</code>, <code>OK_p95 = 419,7 ms</code>, <code>MaxQ = 60</code></strong>. Cuối cùng, sau khi tối ưu server (<code>70 ms &rarr; 20 ms</code>) ở Lượt <code>C</code>, chính bài test Mở đủ VU đó cho kết quả trung thực <code>Drop = 0</code>, <code>SrvErr = 0,0%</code>, <code>OK_p95 = 22,7 ms</code> và chỉ cần <code>PkVU = 5</code>!</p>

<p>Đây là cách viết Đóng vs Mở đặt cạnh nhau trong <strong>Grafana k6</strong> (ta sẽ đào sâu đủ các executor ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Bài 4.1</a> và mô hình bơm tải mở/đóng của Gatling ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-5-2-gatling">Bài 5.2</a> khi các bài này ra mắt). <em>(Đoạn mã k6 tham khảo — không chạy trong bài vì máy soạn chưa cài k6; hành vi đóng/mở và thiếu <code>maxVUs</code> tương đương đã chạy thật ở Demo 1 và Demo 4 phía trên.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// Tham khảo Grafana k6: Đóng (constant-vus) vs Mở (constant-arrival-rate)</span>
<span class="tok-comment">// (Không chạy trong bài — cần cài k6; hành vi tương đương đã chạy thật ở Demo 1 &amp; Demo 4)</span>
import http from &#39;k6/http&#39;;
import { sleep } from &#39;k6&#39;;

export const options = {
  scenarios: {
    <span class="tok-comment">// MÔ HÌNH ĐÓNG: 10 VU chờ phản hồi + think time -&gt; CHỈ đúng cho pool worker cố định</span>
    closed_internal_workers: {
      executor: &#39;constant-vus&#39;,
      vus: 10,
      duration: &#39;2m&#39;,
      exec: &#39;workerSync&#39;,
    },
    <span class="tok-comment">// MÔ HÌNH MỞ: giữ cứng nhịp đến 180 RPS -&gt; đúng cho API công khai trên Internet</span>
    open_public_api: {
      executor: &#39;constant-arrival-rate&#39;,
      rate: 180,
      timeUnit: &#39;1s&#39;,
      duration: &#39;2m&#39;,
      preAllocatedVUs: 30, <span class="tok-comment">// đủ cho độ trễ lúc khoẻ (180 * 0,05s = 9, cộng dư)</span>
      maxVUs: 120,         <span class="tok-comment">// tính theo độ trễ xấu nhất (180 * 0,40s = 72 * 1,5) để tránh rơi lượt</span>
      exec: &#39;publicBooking&#39;,
      startTime: &#39;2m10s&#39;,
    },
  },
  thresholds: {
    &#39;dropped_iterations{scenario:open_public_api}&#39;: [&#39;count==0&#39;], <span class="tok-comment">// báo FAIL ngay nếu thiếu VU!</span>
    &#39;http_req_failed{scenario:open_public_api}&#39;: [&#39;rate&lt;0.01&#39;],
  },
};

export function workerSync() {
  http.get(&#39;http://127.0.0.1:19747/api/internal/sync&#39;);
  sleep(0.015);
}

export function publicBooking() {
  http.get(&#39;http://127.0.0.1:19748/api/bookings/check&#39;);
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tính <code>maxVUs</code> từ độ trễ lúc server khoẻ và bỏ qua cảnh báo <code>dropped_iterations</code>.</strong> Nếu API lúc khoẻ tốn <code>20 ms</code> ở <code>180 RPS</code>, độ đồng thời chỉ là <code>3,6 VU</code>. Đặt <code>maxVUs: 10</code> nhìn có vẻ dư dả — cho tới khi server chậm lên <code>300 ms</code> và đột ngột cần <code>54 VU</code>! Bài test mở lập tức cạn VU, bỏ rơi phần lớn lượt đến và thoái hoá thành bài test đóng hiền lành đúng lúc bạn cần sự thật nhất. Luôn tính <code>maxVUs</code> từ <em>độ trễ xấu nhất (timeout)</em> và chốt ngưỡng <code>dropped_iterations == 0</code>.</p></div>

<h3>6. Tình huống "Nếu… thì sao?", sự cố thật và góc kẻ xấu</h3>
<p>Rèn phản xạ kỹ thuật qua ba câu hỏi tình huống thực tế, các sự cố công khai đã kiểm nguồn và cách kẻ xấu khai thác điểm mù mô hình tải:</p>
<ul>
<li><strong>Nếu trên máy chỉ có sẵn ApacheBench (<code>ab</code>) mà chưa có k6 — vậy <code>ab</code> có vô dụng không?</strong> Không vô dụng, chỉ hẹp phạm vi. <code>ab</code> (xem tài liệu <a href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">httpd.apache.org</a>) thuần <strong>mô hình đóng</strong> (<code>-c N</code>). Nó vẫn hữu ích để kiểm nhanh trần thông lượng của một endpoint hoặc so A/B tương đối khi server chưa bão hoà (luôn soi kèm hàng đợi &amp; CPU phía server), nhưng <strong>tuyệt đối không</strong> dùng <code>ab</code> để chứng nhận SLO <code>p99</code> hay khả năng chịu quá tải cho API công khai.</li>
<li><strong>Nếu app di động cứ sau 2 giây timeout là tự retry không có backoff vào lúc 07:00 mở đăng ký?</strong> Y hệt Demo 3 <code>B2</code>, mức vượt tải nhẹ 15–20% sẽ biến thành bão retry gấp 2–3 lần khiến server đốt worker vào các kết nối đã đứt và làm sụp thông lượng hữu ích. Phải sửa cả hai đầu: phía server chặn cỡ hàng đợi + trả <code>503</code> nhanh kèm <code>Retry-After</code> và huỷ việc khi client đóng kết nối (<code>AbortSignal</code> / <code>req.on(&#39;close&#39;)</code>); phía client đặt <strong>retry budget</strong> (trần tỉ lệ retry cho phép — vd tổng lượt gửi lại không vượt quá 10% lưu lượng bình thường) kèm exponential backoff có <strong>jitter</strong> (độ lệch ngẫu nhiên cộng thêm khi chờ để các client không đồng loạt bắn lại đúng cùng một mili-giây).</li>
<li><strong>Nếu bài test mở k6 in cảnh báo <code>Insufficient VUs, reached &lt;N&gt; active VUs and cannot initialize more</code> kèm metric <code>dropped_iterations = 420</code> đúng lúc tải vừa chạm điểm gãy?</strong> Coi lượt chạy đó là <strong>không hợp lệ cho chứng nhận mô hình mở</strong> — máy phát tải đã bị ép thành mô hình đóng ngay khoảnh khắc độ trễ tăng. Kiểm tra xem nghẽn do <code>maxVUs</code> hay do CPU/<strong>FD</strong> (<em>file descriptor</em> — bộ mô tả tệp mà hệ điều hành cấp cho mỗi socket/tệp đang mở; xem <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a>), tăng <code>maxVUs</code> (hoặc tách/nâng cấp máy phát) rồi chạy lại cho tới khi <code>dropped_iterations == 0</code>.</li>
</ul>

<p><strong>Sự cố công khai và câu chuyện kỹ thuật thật (đã kiểm nguồn):</strong></p>
<ul>
<li><strong>AWS us-east-1 (07/12/2021, <a href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">báo cáo chính thức của AWS</a>):</strong> Một hoạt động tự động tăng dung lượng của một dịch vụ trên mạng chính đã kích hoạt hành vi bất thường ở rất nhiều client trong mạng nội bộ, gây nghẽn thiết bị mạng giữa hai mạng. Đây là bài học sống động về <strong>vòng phản hồi từ phía client</strong> (giống bão retry bán mở ở Demo 3): chỉ mô hình hoá request thụ động mà bỏ qua cách client phản ứng khi mạng/server chậm sẽ bỏ sót hiệu ứng khuếch đại toàn hệ thống.</li>
<li><strong>Discord (06/03/2023, <a href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">blog kỹ thuật chính thức của Discord</a>):</strong> Khi chuyển từ 177 nút Cassandra sang 72 nút ScyllaDB, Discord bỏ được các đợt khựng GC của JVM và viết lớp "data services" bằng Rust có <strong>gom request trùng (request coalescing)</strong> cho các partition nóng — nhờ cả đợt di trú đó, <code>p99</code> đọc tin cũ giảm từ <code>40–125 ms &rarr; 15 ms</code> và ghi giảm từ <code>5–70 ms &rarr; 5 ms</code>. <em>(Lưu ý: số liệu là kết quả tổng hợp của cả đợt di trú từ Cassandra sang ScyllaDB; request coalescing chỉ là một phần, giúp giảm tải khuếch đại lên một partition nóng khi nhiều request đồng thời cùng hỏi một kênh.)</em></li>
<li><strong>HealthCare.gov (01/10/2013) &amp; đợt bán trước vé Eras Tour của Ticketmaster (15/11/2022):</strong> Những lần mở cửa công khai chịu sự cố nặng do quá tải <em>(chỉ nêu định tính, không ghi số chưa kiểm chứng)</em> — nhắc rõ lưu lượng công khai ngoài Internet tuân theo mô hình đến mở, không bao giờ lịch sự dừng lại chờ backend thở.</li>
<li><strong>cuongthai.com (ràng buộc vận hành thật):</strong> Cloudflare cắt thẳng request quá <strong>~100–125 giây</strong> (<code>524</code>), buộc việc AI lâu phải tách khỏi request đồng bộ sang stream hoặc chạy nền; đồng thời giới hạn câu hỏi AI theo phút, theo ngày và theo IP chặn bớt đợt đột biến mở trước khi chúng vắt cạn chiếc VPS 6 GB duy nhất.</li>
</ul>

<p><strong>Góc kẻ xấu — khai thác đội chỉ chạy bài test mô hình đóng:</strong></p>
<ul>
<li><strong>Chiêu 1 — Đánh đầy hàng đợi vô hạn trên API chỉ từng test đóng:</strong> Nếu cả đội chỉ từng đo bằng <code>ab -c 10</code> hay <code>constant-vus: 10</code>, hàng đợi chưa bao giờ vượt quá 10 nên chẳng ai đặt <code>MAX_QUEUE</code> hay timeout hàng đợi. Kẻ xấu chỉ cần bắn các đợt nhịp mở vừa phải là đủ chất ngập hàng đợi, đẩy người dùng thật đâm thẳng vào timeout proxy (như lỗi <code>524</code> của Cloudflare).</li>
<li><strong>Chiêu 2 — Kích hoạt hiệu ứng khuếch đại retry:</strong> Nhắm vào một endpoint chậm không cache để kéo độ trễ vừa vượt ngưỡng timeout của app/SDK, kẻ xấu biến chính thiết bị của <em>người dùng thật</em> thành đội quân tự gửi lại liên tục — khuếch đại tải lên gấp nhiều lần (đúng cơ chế Demo 3 <code>B2</code>).</li>
</ul>
<p><strong>Cách phòng thủ &amp; ranh giới pháp lý:</strong> Luôn test API công khai bằng mô hình Mở + Poisson + Bán mở (có timeout &amp; retry); đặt trần hàng đợi rõ ràng và cắt tải sớm bằng <code>503</code>/<code>429</code>; huỷ xử lý phía server khi client ngắt kết nối; đặt retry budget kèm exponential backoff + jitter (bạn sẽ học sâu phòng vệ lưu lượng ở <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a> khi khoá mở). Luôn giữ luật an toàn pháp lý từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>: chỉ tạo tải lên <code>127.0.0.1</code>, hệ thống của chính bạn hoặc có văn bản đồng ý. (Đọc thêm góc đo hiệu năng trung thực ở tầng hệ điều hành tại <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-15-8-benchmark">Operating Systems 15.6 — Đo hiệu năng trung thực</a>.)</p>

<h3>Ở công ty làm thế nào</h3>
<ol>
<li><strong>Chốt mô hình tải ngay trong kế hoạch test 1 trang (Tech Lead duyệt):</strong> Trước khi chạy trên staging (có báo trước trên kênh nhóm), từng scenario ghi rõ mô hình và lý do: endpoint khách hàng công khai dùng <strong>Mở (arrival-rate)</strong>; consumer nội bộ số lượng cố định dùng <strong>Đóng (VUs)</strong> đúng bằng số worker thật; bài stress/spike mô phỏng thêm timeout và retry phía client (<strong>Bán mở</strong>).</li>
<li><strong>Ước lượng <code>&lambda;</code> và thời gian nghĩ <code>Z</code> từ log thật (không đặt "180 RPS" tuỳ tiện):</strong> Để chọn nhịp đến mở <code>&lambda;</code>, tuyệt đối không lấy trung bình cả 24 giờ (sẽ san phẳng giờ cao điểm). Hãy gom access log nginx/load balancer theo từng phút và từng giây trong khung giờ đông nhất (vd 12:00–13:00), đếm số request/giây ở đỉnh (giả sử log ghi đỉnh <code>120 RPS</code>), rồi nhân thêm hệ số dự phòng <strong>1,5&times;–2&times;</strong> (<code>120 &times; 1,5 = 180 RPS</code>). Để chọn thời gian nghĩ <code>Z</code> cho mô hình đóng hoặc phiên nhiều bước, gom log theo <code>session_id</code> (hoặc mã worker), tính khoảng cách giữa hai request liên tiếp trong cùng phiên (bỏ các khoảng nghỉ quá dài sang phiên mới), rồi lấy phân phối thật (vd trung vị và <strong>p95</strong> khoảng nghỉ trong phiên) thay vì đoán <code>Z = 0</code>.</li>
<li><strong>Cổng đạt/không đạt từ SLO + cổng sức khoẻ máy phát tải:</strong> Ngưỡng SLO (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Bài 2.4</a> khi bài ra mắt) luôn đi kèm ngưỡng bắt buộc <code>dropped_iterations == 0</code> để một máy phát tải mở bị đói VU không bao giờ tạo ra kết quả PASS giả.</li>
<li><strong>Báo cáo hiệu năng trước/sau &amp; chống thoái lui mỗi bản phát hành:</strong> Mọi báo cáo tối ưu gửi Tech Lead đều ghi đủ mô hình tải, phân phối nhịp đến, <code>maxVUs</code>, cấu hình server và bảng trước/sau <code>p50</code>/<code>p95</code>/<code>p99</code> + <code>GoodRPS</code> + <code>Err%</code>. Smoke perf chạy nhẹ trong CI mỗi PR, còn bài tải mở đầy đủ chạy định kỳ trên staging theo từng release (và nối sang năng lực chịu ngày cao điểm ở <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống lớn</a> khi khoá mở).</li>
</ol>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>[Intern / Fresher] "Mô hình tải mở (open) khác mô hình tải đóng (closed) ở đâu, và trang thương mại điện tử công khai thuộc mô hình nào?"</strong><br>
<em>Trả lời mẫu:</em> Ở <strong>mô hình đóng</strong>, một nhóm cố định <code>N</code> người dùng ảo chờ phản hồi xong mới gửi lượt kế tiếp, nên thông lượng bị ràng chặt với độ trễ (<code>&lambda; = N / (W + Z)</code>) và tự tụt xuống khi server chậm. Ở <strong>mô hình mở</strong>, request mới cứ đến theo tốc độ <code>&lambda;</code> cố định bất kể thời gian phản hồi của server. Trang thương mại điện tử công khai thuộc <strong>mô hình mở</strong> vì người mua độc lập trên Internet vẫn liên tục bấm xem hàng và thanh toán mà không chờ đơn của người lạ khác xử lý xong.<br>
<em>Câu hỏi đào sâu ("vì sao?"):</em> "Nếu mang mô hình đóng như <code>ab -c 10</code> đi đo API công khai thì có rủi ro gì?" &rarr; Khi code chậm đi, RPS bị kẹp bởi <code>N/(W+Z)</code> sát hoặc dưới trần công suất và hàng đợi bị chặn ở <code>N &minus; POOL</code>, che giấu sạch hiện tượng phình hàng đợi, độ trễ đuôi tăng vọt và timeout của tải mở thật.<br>
<em>Lỗi hay gặp:</em> Trả lời "mô hình mở là tải lớn, mô hình đóng là tải nhỏ" — bản chất khác biệt là <em>sự phụ thuộc giữa nhịp đến và độ trễ</em>, không phải lớn hay nhỏ.</li>

<li><strong>[Fresher &rarr; 1–2 năm] "Hãy nêu một tình huống thật mà mô hình tải đóng MỚI LÀ lựa chọn đúng — và điều gì xảy ra nếu ta dùng mô hình mở cho nó?"</strong><br>
<em>Trả lời mẫu:</em> <strong>Mô hình đóng đúng</strong> khi quần thể phía gọi thật sự hữu hạn và chạy tuần tự — ví dụ 4 luồng worker nội bộ kéo từng lô đồng bộ một (Demo 3 Phần A), hoặc 25 nhân viên kho quét mã vạch phải chờ màn hình xác nhận xong mới quét kiện kế tiếp. Nếu đem mô hình mở 160 RPS bắn vào endpoint đó, ta sẽ tạo ra hàng đợi và lỗi 503 giả không bao giờ xảy ra trên production, dẫn tới mua dư phần cứng lãng phí.<br>
<em>Câu hỏi đào sâu ("vì sao?"):</em> "Chọn thời gian nghĩ <code>Z</code> trong mô hình đóng đó dựa vào đâu?" &rarr; Rút trực tiếp từ log/metrics thực tế khoảng nghỉ giữa hai tác vụ thay vì đặt <code>Z = 0</code> (biến 25 nhân viên thành 25 bot bắn liên thanh).<br>
<em>Lỗi hay gặp:</em> Học vẹt "lúc nào cũng dùng mô hình mở, mô hình đóng luôn sai" mà không phân tích phía gọi thật là ai.</li>

<li><strong>[1–2 năm] "Bạn cấu hình k6 <code>constant-arrival-rate</code> ở 180 RPS, báo cáo in <code>p95 = 73 ms</code> và <code>0%</code> lỗi HTTP — nhưng log có dòng cảnh báo <code>Insufficient VUs, reached &lt;N&gt; active VUs and cannot initialize more</code> kèm metric <code>dropped_iterations = 150</code>. Bạn có duyệt pass không?"</strong><br>
<em>Trả lời mẫu:</em> <strong>Không — huỷ kết quả ngay.</strong> Cạn <code>maxVUs</code> đã buộc executor mở bỏ rơi hơn nửa số lượt đến đúng lịch, âm thầm biến bài test mở thành bài test đóng bị chặn trần ở <code>maxVUs</code> (Demo 4 Lượt A). Server thực tế chỉ nhận <code>~78 RPS</code> thay vì <code>180 RPS</code> nên nút thắt chưa hề bị kích hoạt. Em sẽ tính lại <code>maxVUs</code> bằng định luật Little theo độ trễ timeout xấu nhất cộng hệ số dự phòng (<code>180 &times; 0,40 &times; 1,5 &approx; 108–120</code>), kiểm CPU và FD (file descriptor) máy phát tải, thêm threshold <code>dropped_iterations == 0</code> rồi chạy lại.<br>
<em>Câu hỏi đào sâu ("vì sao?"):</em> "Sao không đặt đại <code>maxVUs = 100000</code> ngay từ đầu cho khỏi thiếu?" &rarr; Mỗi VU ngốn RAM và socket mở trên máy phát tải; đặt quá khổng lồ dễ làm chính máy phát bị OOM hoặc nghẽn CPU, làm sai lệch độ trễ từ phía client.<br>
<em>Lỗi hay gặp:</em> Coi dòng cảnh báo <code>Insufficient VUs, reached &lt;N&gt; active VUs and cannot initialize more</code> là vô hại vì thấy tỉ lệ lỗi HTTP đang bằng 0%.</li>

<li><strong>[3+ năm] "Ở mức dùng 85%, vì sao độ trễ đuôi trên production thường xấu hơn benchmark <code>constant-arrival-rate</code> đều — và vì sao chỉ vượt tải 17% lại có thể làm sụp quá nửa thông lượng hữu ích?"</strong><br>
<em>Trả lời mẫu:</em> Hai tính chất của lưu lượng thật giải thích cả hai hiện tượng. Thứ nhất, dòng người dùng Internet độc lập tuân theo <strong>quá trình Poisson</strong> thay vì máy đếm nhịp đều: các vi-chùm ngẫu nhiên tạm đẩy tốc độ vượt 100% công suất, sinh hàng đợi và đẩy <code>p95</code>/<code>p99</code> tăng mạnh ngay ở mức dùng trung bình 85% (ở lần chạy Demo 2, <code>p95</code> tăng ~2&times; từ <code>23,0 ms &rarr; 46,9 ms</code>). Thứ hai, người dùng thật theo <strong>mô hình bán mở có giới hạn kiên nhẫn</strong>: khi hàng đợi vượt timeout phía client, trình duyệt/SDK lập tức retry, nhân tải lên trong khi server đốt công sức xử lý cho các kết nối đã đóng (Demo 3 <code>B2</code>: <code>GoodRPS</code> rơi từ <code>116,5 &rarr; 48,2</code>). Phòng chống bằng hàng đợi có trần, cắt tải nhanh <code>503 Retry-After</code>, huỷ xử lý phía server khi client ngắt kết nối, và retry budget có backoff + jitter phía client.<br>
<em>Câu hỏi đào sâu ("vì sao?"):</em> "Làm sao kiểm chứng bản sửa đó trước ngày ra mắt?" &rarr; Chạy bài test quá tải/spike mô hình bán mở có cấu hình timeout và retry thật, kiểm chứng cả <code>GoodRPS</code> bám sát công suất lẫn số lượt xử lý lãng phí (<code>Wasted</code>) về gần 0, đồng thời báo cáo minh bạch tỉ lệ <code>503</code> đã cắt.<br>
<em>Lỗi hay gặp:</em> Chỉ nhìn RPS trung bình mà bỏ qua tính tụ chùm Poisson và vòng xoáy khuếch đại retry của client.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>node chay/perf-2-2-mo-dong/01-closed-self-throttling.mjs</code>. Xác nhận lúc server khoẻ (<code>1a</code> vs <code>1b</code>) Đóng và Mở nhìn gần như nhau, còn lúc server chậm <code>50 ms</code> (<code>BEFORE</code>), cả Đóng (<code>2a</code>) lẫn <code>ab -c 10</code> (<code>2b</code>) đều bị kẹp nhịp sát trần <code>120 RPS</code> với <code>MaxQ &le; 4</code> và <code>0,0%</code> lỗi — không bao giờ lộ tải quá tải <code>200 RPS</code> — trong khi Mở (<code>2c</code>) phơi bày <code>Err% &gt; 20%</code> và <code>MaxQ = 80</code>. Đối chiếu hai dòng kiểm định luật Little ở cuối output.</li>
<li>Chạy <code>node chay/perf-2-2-mo-dong/02-constant-vs-poisson-open.mjs</code>. So sánh <code>Peak/100m</code>, <code>MaxQ</code> và <code>p95</code>/<code>p99</code> giữa nhịp đều máy đếm nhịp (dòng 2) với dòng ngẫu nhiên Poisson (dòng 3) ở đúng cùng mức trung bình ~170 RPS.</li>
<li>Chạy <code>node chay/perf-2-2-mo-dong/03-closed-valid-and-hybrid-retry.mjs</code>. Ghi nhận báo động giả ở Phần A (<code>WRONG Open</code> so với <code>RIGHT Closed</code>) và đối chiếu <code>GoodRPS</code>, <code>TO408</code>, <code>503</code> và <code>Wasted</code> qua ba dòng <code>B1</code>, <code>B2 (BEFORE)</code> và <code>B3 (AFTER)</code> ở Phần B.</li>
<li>Chạy <code>node chay/perf-2-2-mo-dong/04-open-maxvus-starvation.mjs</code>. Quan sát cách <code>maxVUs = 6</code> bỏ rơi hơn nửa lượt bắn và giấu sạch nút thắt, rồi kiểm chứng <code>Drop = 0</code> và cột <code>PkVU</code> khớp định luật Little khi nâng lên <code>maxVUs = 120</code> (trước và sau khi sửa server từ <code>70 ms &rarr; 20 ms</code>).</li>
<li>Mở sổ tay <code>perf-log.md</code> từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Mốc dự án 0</a> và thêm <strong>Ma trận mô hình tải (Workload Model Matrix)</strong> cho LabFlow (hoặc đề tài cuối khoá của bạn): liệt kê từng endpoint, mô hình tải đúng (Mở / Đóng / Bán mở), lý do chọn, nhịp đến <code>&lambda;</code> (hoặc số worker <code>N</code>) và công thức Little tính <code>maxVUs</code> sẽ dùng trong k6.</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn có đủ output chạy thật từ cả 4 script trong <code>chay/perf-2-2-mo-dong/</code> trên máy mình, giải thích được đúng mức tụt <code>GoodRPS</code> giữa <code>B2</code> và <code>B3</code> ở Demo 3 cùng số <code>Drop</code> ở Lượt <code>A</code> Demo 4, và lưu xong Ma trận mô hình tải vào <code>perf-log.md</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Closed workload model (Mô hình tải đóng)</span><span class="v">Quần thể cố định <code>N</code> VU, mỗi VU chờ phản hồi xong (cộng thời gian nghĩ <code>Z</code>) mới gửi lượt kế, ràng nhịp đến vào độ trễ theo <code>&lambda; = N / (W + Z)</code>.</span></div>
<div class="kv"><span class="k">Open workload model (Mô hình tải mở)</span><span class="v">Request mới đến theo nhịp ngoài <code>&lambda;</code> (RPS) độc lập với độ trễ server — phản ánh đúng lưu lượng Internet công khai.</span></div>
<div class="kv"><span class="k">Self-throttling (Tự hãm tải)</span><span class="v">Hiệu ứng phản hồi trong mô hình đóng: server càng chậm thì máy phát tải tự động gửi càng thưa, che giấu bão hoà và nút thắt.</span></div>
<div class="kv"><span class="k">Poisson arrival process (Quá trình đến Poisson)</span><span class="v">Các lượt đến ngẫu nhiên độc lập có khoảng cách tuân theo phân phối mũ; tự sinh ra các vi-chùm làm tăng hàng đợi và độ trễ đuôi so với nhịp đều.</span></div>
<div class="kv"><span class="k">Partly-open / Hybrid model (Mô hình bán mở)</span><span class="v">Người dùng đến theo nhịp mở, chạy phiên hữu hạn rồi bỏ đi (gây lãng phí xử lý) hoặc retry (khuếch đại tải) khi hết ngưỡng kiên nhẫn.</span></div>
<div class="kv"><span class="k">Retry storm (Bão gửi lại)</span><span class="v">Hiệu ứng dây chuyền khi timeout quá tải kích hoạt client gửi lại liên tục, nhân nhịp đến lên nhiều lần và đánh sập thông lượng hữu ích (<code>GoodRPS</code>).</span></div>
<div class="kv"><span class="k">VU starvation / <code>dropped_iterations</code> (Đói VU / Rơi lượt)</span><span class="v">Khi máy phát tải mở cạn <code>maxVUs</code> lúc độ trễ tăng và bỏ qua lượt đến đúng lịch, âm thầm biến bài test mở ngược thành test đóng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><strong>Khác biệt Đóng vs Mở nằm ở sự ràng buộc, không phải độ lớn tải:</strong> Đóng chốt <code>N</code> người dùng chờ phản hồi (<code>&lambda; = N / (W + Z)</code>); Mở chốt nhịp đến <code>&lambda;</code> bất kể server chậm tới đâu.</li>
<li><strong>Chọn mô hình đóng cho API Internet sẽ giấu mất nút thắt:</strong> Ở Demo 1, lỗi chậm 2,5&times; (<code>20 ms &rarr; 50 ms</code>) trông êm ả dưới Đóng <code>10 VU</code> (<code>0,0%</code> lỗi, <code>62,9 ms OK_p95</code>, <code>114,9 RPS</code>) và <code>ab -c 10</code> (<code>0,0%</code> lỗi, <code>MaxQ = 4</code>) vì RPS bị kẹp bởi <code>N/(W+Z)</code> sát công suất và hàng đợi bị chặn ở <code>N &minus; 6 = 4</code> — không bao giờ thấy được tải <code>200 RPS</code> thật — còn Mở <code>200 RPS</code> phơi bày ngay <code>23,3%</code> lỗi, <code>498,5 ms OK_p95</code> và <code>MaxQ = 80</code> (sửa lỗi giúp Mở quay về <code>0,0%</code> lỗi và <code>22,1 ms</code>).</li>
<li><strong>Lưu lượng Internet vừa mở vừa tụ chùm Poisson:</strong> Ở cùng nhịp trung bình <code>&lambda;</code>, lý thuyết hàng đợi cho thấy dòng Poisson ngẫu nhiên luôn tạo hàng đợi sâu hơn và độ trễ đuôi tệ hơn nhịp đều — ở lần chạy Demo 2 tại ~170 RPS (85% công suất), <code>Peak/100ms</code> tăng từ <code>18 &rarr; 25</code>, <code>MaxQ</code> tăng từ <code>1 &rarr; 7</code> và <code>p95</code> tăng ~2&times; (<code>23,0 &rarr; 46,9 ms</code>).</li>
<li><strong>Đóng MỚI ĐÚNG cho pool worker hữu hạn — còn Bán mở phơi bày bão retry:</strong> Ở Demo 3, Đóng mô phỏng chuẩn 4 worker đồng bộ nội bộ (tránh <code>25,8%</code> lỗi giả của Mở), còn Bán mở chỉ ra vượt tải 17% làm <code>GoodRPS</code> sập từ <code>116,5 &rarr; 48,2</code> do bão retry (và chứng minh hàng đợi <code>MAX_QUEUE = 8</code> + cắt tải nhanh <code>503</code> kéo <code>GoodRPS</code> hồi phục 2,4&times; lên <code>116,4</code> với <code>0</code> lượt xử lý lãng phí).</li>
<li><strong>Luôn canh <code>maxVUs</code> và <code>dropped_iterations</code>:</strong> Ở Demo 4, đặt <code>maxVUs = 6</code> làm rơi <code>150/270</code> lượt đến (55,6%) và âm thầm biến test mở thành test đóng với <code>0,0%</code> lỗi giả; nâng <code>maxVUs = 120</code> theo định luật Little giữ <code>Drop = 0</code> và lộ đúng nút thắt <code>22,6%</code> lỗi.</li>
<li>Tiếp theo ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-3-kich-ban">Bài 2.3 — Kịch bản thực tế: hành trình người dùng, thời gian nghĩ, dữ liệu đa dạng</a> (khi bài ra mắt): lấp đầy mô hình mở/bán mở của bạn bằng tỉ lệ endpoint thật, luồng nhiều bước và dữ liệu đa dạng rút từ log production.</li>
</ul>

<a class="link-card" href="https://www.usenix.org/conference/nsdi-06/open-versus-closed-cautionary-tale" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Schroeder, Wierman, Harchol-Balter (USENIX NSDI 2006) — Open versus Closed: A Cautionary Tale</span><span class="lc-sub">Bài báo kinh điển đặt nền móng cho mô hình tải đóng, mở và bán mở, chứng minh vì sao chọn sai mô hình làm lệch thời gian phản hồi hàng bậc độ lớn.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 — Open and Closed Models</span><span class="lc-sub">Tài liệu chính thức của k6 giải thích vì sao constant-vus/ramping-vus là đóng, *-arrival-rate là mở, và cách chọn preAllocatedVUs/maxVUs để tránh dropped_iterations.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">🪶</span>
  <span class="lc-body"><span class="lc-title">Apache HTTP Server — Tài liệu ab (ApacheBench)</span><span class="lc-sub">Tài liệu gốc của công cụ ab, giải thích cơ chế đồng thời cố định (-c) thuộc mô hình đóng cùng phạm vi dùng phù hợp.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Cách nối lưu lượng, độ trễ, lỗi và bão hoà để nhận ra hàng đợi phình và vòng xoáy khuếch đại retry ngay lập tức.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected — Reliability Pillar</span><span class="lc-sub">Thực hành chuẩn về cắt tải, hàng đợi có giới hạn, timeout và exponential backoff có jitter để chặn bão retry.</span></span>
</a>
<a class="link-card" href="https://www.brendangregg.com/usemethod.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg — Phương pháp USE</span><span class="lc-sub">Giải thích vì sao hàng đợi bão hoà hình thành trước mức dùng 100% dưới dòng đến mở tụ chùm, và cách quan sát trên từng tài nguyên.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.3 — Realistic scenarios: user journeys, think time, data variety|||2.3 — Kịch bản thực tế: hành trình người dùng, thời gian nghĩ, dữ liệu đa dạng",
      slug: "perf-2-3-kich-ban",
      type: "LESSON",
      isFreePreview: true,
      description: "Cách dựng kịch bản load test sát thực tế: rút tỉ lệ endpoint và thời gian nghĩ từ log nginx, chạy hành trình đăng nhập → xem → tìm → ghi, dùng dữ liệu phân phối Zipf để tránh ảo giác trúng cache 100%, và vì sao không được chỉ đo trang chủ.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.3 · Test types and workload models</span>
<h2>Realistic scenarios: user journeys, think time, and diverse data — stop benchmarking only the homepage</h2>
<p class="lead">In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-1-loai-test">Lesson 2.1</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Lesson 2.2</a>, you chose the right test shape and an Open arrival model. Yet even a flawless Open test will still lie to you if it sends the <strong>wrong traffic</strong>: hammering only the cached homepage <code>GET /</code>, replaying the exact same room ID <code>id=1</code> for a fake 100% Redis hit rate, or looping with zero think time so 3 robotic bots impersonate 30 real humans. By the end of this lesson, you will prove live on LabFlow how a homepage-only test hides a shared DB-pool meltdown, extract real endpoint ratios, think-time percentiles, and ID skew from Nginx access logs, measure how fixed vs. jittered think time changes multi-step journeys, and test real Redis 8 + 120,000-row SQLite across Constant, Uniform, and Zipfian data distributions.</p>

<h3>1. Don&#39;t only benchmark the homepage: why <code>GET /</code> hides real bottlenecks (Demo 1)</h3>
<p>Return to our lunchtime <strong>pho shop</strong> analogy. Benchmarking only your homepage <code>GET /</code> is like standing at the sidewalk and timing how fast the greeter hands out laminated menus: <em>"180 menus per second, 2 ms per menu, zero errors — this shop is invincible!"</em> Meanwhile, you never checked what happens when actual customers walk inside, check in at the counter with a student card (<code>POST /api/auth/login</code>), ask the waiter which toppings are left (<code>GET /api/rooms/search</code>), and order and pay for custom bowls (<code>POST /api/bookings</code>).</p>
<p>This mistake happens constantly in student projects (team project) and junior internship demos: a developer runs <code>ab</code> against <code>http://127.0.0.1:3000/</code>, puts <em>"handles 3,000 RPS at 2 ms p95!"</em> on a slide, and watches the app freeze on demo day when 30 classmates log in, search, and submit forms at the same time. Why? Because <code>GET /</code> is usually static HTML or cached in CDN/Nginx/RAM, never touching the CPU-heavy authentication layer or the bounded PostgreSQL connection pool.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Homepage <code>GET /</code></span><span class="lz-v">Served straight from Cloudflare edge, Nginx cache, or in-memory HTML buffer (~1–2 ms). Touches <strong>0 DB connections</strong>, <strong>0 password hashes</strong>, and <strong>0 row locks</strong>.</span></div>
<div class="lz-layer"><span class="lz-k">Auth <code>POST /api/auth/login</code></span><span class="lz-v">Runs intentional CPU-heavy hashing (<code>scrypt</code> / <code>bcrypt</code> / Argon2) plus session/token creation and user lookup.</span></div>
<div class="lz-layer"><span class="lz-k">Read &amp; Search <code>GET /api/rooms*</code></span><span class="lz-v">Hits Redis cache or PostgreSQL read pool; unindexed search queries hold DB slots for tens of milliseconds and starve fast reads sharing the same pool.</span></div>
<div class="lz-layer"><span class="lz-k">Write <code>POST /api/bookings</code></span><span class="lz-v">Acquires DB pool slot + transaction + row lock, checks conflict rules, writes WAL, and invalidates cached room availability.</span></div>
</div>

<div class="note-ct"><strong>Real cuongthai.com architecture:</strong> Public visitors arrive through Cloudflare &rarr; Nginx &rarr; Docker Compose on a single 6 GB VPS (Next.js + Express + PostgreSQL via Prisma + Redis). Static pages and cached routes barely touch Express or PostgreSQL, whereas dynamic feeds, authenticated writes, and heavy routes share the same VPS RAM and database pool. Remember the real <strong>02/07/2026</strong> cuongthai.com incident too: production ran a half-built image missing <code>/api/v1/gifs</code> (returning <code>404</code>) — a check that only pings <code>GET /</code> would never notice broken dynamic routes, which is why cuongthai.com added a multi-route smoke check across core endpoints.</div>

<p>Let us prove this live in <code>chay/perf-2-3-kich-ban/01-homepage-only-vs-journey.mjs</code>. We run a separate LabFlow server process (<code>127.0.0.1:19721</code>) with a bounded 4-slot DB pool (<code>POOL = 4</code>, <code>MAX_QUEUE = 40</code>, queue timeout <code>400 ms</code>) serving 5 routes: cached <code>GET /</code>, real async <code>crypto.scrypt</code> <code>POST /api/auth/login</code>, fast <code>GET /api/rooms</code> (<code>5 ms</code>), slow unindexed <code>GET /api/rooms/search</code> (<code>85 ms</code> BEFORE &rarr; <code>8 ms</code> AFTER), and <code>POST /api/bookings</code> (<code>24 ms</code>). Note that this is a time-compressed 2.0 s open-rate simulation using <code>setTimeout</code> for DB work (plus real <code>crypto.scrypt</code>) to demonstrate shared-pool contention mechanics cleanly on your laptop:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-2-3-kich-ban/01-homepage-only-vs-journey.mjs (endpoint mix at Open 180 RPS)</span>
function pickRoute(u, homepageOnly) {
  if (homepageOnly) return { key: &#39;GET /&#39;, method: &#39;GET&#39;, path: &#39;/&#39; };
  <span class="tok-comment">// Realistic mix: 15% /, 10% login, 35% list, 25% search, 15% booking write</span>
  if (u &lt; 0.15) return { key: &#39;GET /&#39;, method: &#39;GET&#39;, path: &#39;/&#39; };
  if (u &lt; 0.25) return { key: &#39;POST /login&#39;, method: &#39;POST&#39;, path: &#39;/api/auth/login&#39; };
  if (u &lt; 0.60) return { key: &#39;GET /rooms&#39;, method: &#39;GET&#39;, path: &#39;/api/rooms&#39; };
  if (u &lt; 0.85) return { key: &#39;GET /search&#39;, method: &#39;GET&#39;, path: &#39;/api/rooms/search?q=lab&#39; };
  return { key: &#39;POST /book&#39;, method: &#39;POST&#39;, path: &#39;/api/bookings&#39; };
}</code></pre>

<p>Run Demo 1 on your machine:</p>
<pre><code class="language-bash">node chay/perf-2-3-kich-ban/01-homepage-only-vs-journey.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, separate server process on <code>127.0.0.1:19721</code>, Open 180 RPS &times; 2.0 s, single run — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Server 127.0.0.1:19721 (separate process)
Open arrival rate: 180 RPS x 2.0s (360 reqs) | DB POOL=4, MAX_QUEUE=40 | Single run — numbers on your machine will differ

Scenario                             | Reqs |    RPS |   Err% |  OK_p50 |  OK_p95 |  OK_p99 | MaxQ
-------------------------------------+------+--------+--------+---------+---------+---------+-----
A. Homepage ONLY (100% GET /)        |  360 |  180.2 |   0.0% |    0.9ms |    2.0ms |    2.3ms |    0
B. Realistic Mix BEFORE (search 85m) |  360 |  158.9 |   8.6% |  170.5ms |  407.1ms |  472.5ms |   40
C. Realistic Mix AFTER (search 8ms)  |  360 |  178.3 |   0.0% |    7.4ms |   25.5ms |   26.4ms |    1

Per-endpoint breakdown (B. BEFORE vs C. AFTER at same 180 RPS realistic mix):
Route        | BEFORE p95 | BEFORE Err | AFTER p95 | AFTER Err
-------------+------------+------------+-----------+----------
GET /        |      1.7ms |       0/60 |     1.7ms |      0/60
POST /login  |    385.2ms |       1/28 |    19.5ms |      0/28
GET /rooms   |    382.6ms |     15/118 |     7.3ms |     0/118
GET /search  |    472.5ms |       8/86 |    10.9ms |      0/86
POST /book   |    395.6ms |       7/68 |    26.4ms |      0/68</div>
<p><em>Column legend:</em> <code>Reqs</code> = total dispatched requests; <code>RPS</code> = completed requests divided by total elapsed time (including tail drain in <code>B</code>); <code>Err%</code> = non-200 replies (<code>503</code>/<code>504</code>); <code>OK_p50/p95/p99</code> = latency percentiles across HTTP 200 replies; <code>MaxQ</code> = peak DB-pool waiting queue.</p>

<p>Read that per-endpoint table closely — it reveals <strong>three crucial lessons</strong>:</p>
<ol>
<li><strong>Homepage-only completely misses a real outage (<code>A</code> vs <code>B</code>):</strong> At the exact same <code>180 RPS</code>, Row <code>A</code> reports <code>0.0%</code> errors, <code>2.0 ms OK_p95</code>, and <code>MaxQ = 0</code>. Switch to the realistic mix (Row <code>B</code>) and the server&#39;s DB pool saturates (average DB work per request is <code>0.10&times;5 + 0.35&times;5 + 0.25&times;85 + 0.15&times;24 = 27.1 ms</code> &rArr; capacity <code>4 / 0.0271 &approx; 148 RPS &lt; 180 RPS</code>): <code>MaxQ</code> slams into <code>40</code>, <code>OK_p95</code> explodes <strong>203&times;</strong> from <code>2.0 ms &rarr; 407.1 ms</code>, and <strong><code>8.6%</code> of requests fail</strong>!</li>
<li><strong>Cross-endpoint collateral damage (shared pool):</strong> Even though <code>GET /rooms</code> itself is a fast <code>5 ms</code> query, under realistic traffic <code>GET /search</code> hogs all 4 DB slots so <strong><code>GET /rooms</code> degrades to <code>382.6 ms p95</code> with <code>15/118</code> errors (12.7%)</strong> — while <code>GET /</code> calmly reports <code>1.7 ms</code> and <code>0/60</code> errors! Testing <code>GET /rooms</code> in isolation would never have seen that collateral failure either.</li>
<li><strong>Measure &rarr; fix &rarr; re-measure (<code>B</code> &rarr; <code>C</code>):</strong> Once we optimize <code>GET /search</code> from <code>85 ms &rarr; 8 ms</code> (e.g., adding an index or caching hot queries) and re-run the exact same 180 RPS mix, errors drop from <code>8.6% &rarr; 0.0%</code>, overall <code>OK_p95</code> plunges <strong>16&times;</strong> from <code>407.1 ms &rarr; 25.5 ms</code>, and collateral damage on <code>GET /rooms</code> vanishes (<code>382.6 ms &rarr; 7.3 ms</code>, <code>0/118</code> errors).</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — Testing one endpoint at a time and assuming "if each endpoint passes solo, the whole system passes."</strong> Endpoints do not live in separate universes: they share the same PostgreSQL connection pool, Node.js event loop, Redis instance, and VPS CPU/RAM. A slow search or report endpoint taking only 15–25% of traffic can starve fast reads and writes on the same pool (as Demo 1 proved on <code>GET /rooms</code>). Always run a <strong>combined traffic mix</strong> alongside targeted endpoint tests, and report <strong>per-endpoint</strong> <code>p95</code>/errors — never just one blended global number.</p></div>

<h3>2. Extracting real endpoint ratios, think time, and key skew from Nginx logs (Demo 2)</h3>
<p>A common question immediately follows: <em>"Okay, I know I shouldn&#39;t test only <code>GET /</code> — but where do those numbers (39.6% detail, 13.6% search, 5.4% booking) come from? Do I just make them up?"</em> <strong>Never guess when production logs already know the answer.</strong></p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-10-2-nginx-access-error">Logs A–Z 10.2 — Reading Nginx access &amp; error logs</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-2-3-awk-sort-uniq">Logs A–Z 2.3 — awk, sort, uniq -c</a>, and <a href="/courses/nginx/learn?lessonSlug=nginx-10-1-log-mac-dinh-bo-sot">Nginx 10.1 — What the default log format misses</a>: those lessons taught combined log fields, <code>$request_time</code>, and basic shell counting. Here we go further: turning raw peak-hour access logs into a <strong>clean, normalized workload profile</strong> (endpoint weights, read/write ratio, within-session think-time percentiles, and hot-key skew).</p></div>

<p>Why can&#39;t you just run <code>sort | uniq -c</code> on raw Nginx URLs and paste the Top 5 into your load test? Because raw access logs contain <strong>four silent traps</strong>:</p>
<ul>
<li><strong>Trap 1 — 24-hour average hides the peak mix:</strong> At 03:00 AM, bots and healthchecks make up most of your log. At 07:00 AM (registration open), login and booking writes surge. Always slice your <strong>busiest 10–60 minute peak window</strong> (and compare normal peak vs. event peak).</li>
<li><strong>Trap 2 — Static assets, healthchecks, and bot scanners pollute the mix:</strong> Requests to <code>/api/health</code>, <code>/favicon.ico</code>, <code>/static/*.js</code>, and 404 bot probes (<code>/.env</code>, <code>/wp-login.php</code>) can easily consume 30–50% of raw log lines while never hitting your backend business logic (and static files are usually served by Cloudflare/CDN in production).</li>
<li><strong>Trap 3 — Unnormalized dynamic IDs make your busiest endpoint vanish:</strong> <code>GET /api/rooms/1</code>, <code>GET /api/rooms/2</code>, …, <code>GET /api/rooms/200</code> look like 200 tiny separate URLs! Unless you normalize numeric IDs/UUIDs to <code>/api/rooms/:id</code> and strip query values (<code>/api/rooms/search?q=...</code> &rarr; <code>/api/rooms/search</code>), your #1 API endpoint disappears from the Top 10!</li>
<li><strong>Trap 4 — Missing think time &amp; data skew:</strong> Counting only endpoint shares misses <em>how long users pause between clicks</em> (think time) and <em>how skewed their IDs are</em> (whether 20% of popular rooms receive ~80% of views).</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Slice peak window</span><span class="lz-d">Grab 15–60 min from your busiest hour (e.g., 07:00–07:10 registration peak), never a 24h average.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Filter noise</span><span class="lz-d">Drop <code>/api/health</code>, static assets served by CDN, and 404 bot scanners (<code>/.env</code>, <code>/wp-login.php</code>).</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Normalize routes</span><span class="lz-d">Collapse IDs &amp; query strings: <code>/api/rooms/142</code> &rarr; <code>/api/rooms/:id</code>; keep HTTP method separate.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Extract think time</span><span class="lz-d">Group by session/user token, compute gaps between consecutive requests (&le;60 s) &rArr; <code>p25/p50/p75/p95</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Measure key skew</span><span class="lz-d">Count hits per unique ID to see if top 20% hot IDs take ~70–85% of traffic (Zipfian skew for Demo 4!).</span></div>
</div>

<p>Let us run this exact pipeline on a realistic 2,553-line peak-hour Nginx log in <code>chay/perf-2-3-kich-ban/02-parse-nginx-log-mix.mjs</code> (pure Node file processing — works offline, no server needed):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-2-3-kich-ban/02-parse-nginx-log-mix.mjs (route normalization, classification &amp; noise filtering)</span>
function normalizeRoute(method, rawUrl) {
  const [pathname] = rawUrl.split(&#39;?&#39;);
  const norm = pathname
    .replace(/^&#92;/api&#92;/rooms&#92;/&#92;d+$/, &#39;/api/rooms/:id&#39;)
    .replace(/^&#92;/api&#92;/bookings&#92;/&#92;d+$/, &#39;/api/bookings/:id&#39;);
  return &#96;&#36;{method} &#36;{norm}&#96;;
}

function classifyRoute(method, routeKey) {
  if (routeKey.includes(&#39;/api/auth/&#39;)) return &#39;AUTH&#39;; <span class="tok-comment">// separate auth from true DB writes!</span>
  if (method !== &#39;GET&#39;) return &#39;WRITE&#39;;
  return &#39;READ&#39;;
}

function isNoise(rawUrl, status, ua) {
  const [p] = rawUrl.split(&#39;?&#39;);
  if (p === &#39;/api/health&#39; || p === &#39;/favicon.ico&#39; || p.startsWith(&#39;/static/&#39;)) return true;
  if (status === 404 &amp;&amp; (p.includes(&#39;.env&#39;) || p.includes(&#39;wp-login&#39;) || p.includes(&#39;phpmyadmin&#39;))) return true;
  if (ua.includes(&#39;kube-probe&#39;)) return true;
  return false;
}</code></pre>

<p>Run Demo 2 on your machine:</p>
<pre><code class="language-bash">node chay/perf-2-3-kich-ban/02-parse-nginx-log-mix.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, deterministic synthetic peak-hour log <code>chay/perf-2-3-kich-ban/sample-nginx-peak.log</code>):</p>
<div class="out">Parsed 2553 lines from sample-nginx-peak.log (10-min peak window)
Filtered noise (healthchecks + static + bot 404s): 900 lines (35.3%)
Real user traffic kept for workload profile:       1653 lines

=== BEFORE (Naive Top 6 raw URLs — NO filtering, NO ID normalization) ===
   300 (11.8%)  GET /api/health
   220 ( 8.6%)  POST /api/auth/login
   220 ( 8.6%)  GET /api/rooms?page=1
   160 ( 6.3%)  GET /static/app.js
   160 ( 6.3%)  GET /static/main.css
   160 ( 6.3%)  GET /favicon.ico
  -&gt; Notice: /api/health, /static/* dominate; /api/rooms/:id split across 200 IDs vanishes!

=== AFTER (Cleaned &amp; Normalized Endpoint Mix for Load Test) ===
Route Template             | Reqs | Share% | Class |   p50 |   p95
---------------------------+------+--------+-------+-------+------
GET /api/rooms/:id         |  655 |  39.6% | READ  |  11ms |  54ms
GET /api/rooms/search      |  224 |  13.6% | READ  |  74ms |  98ms
POST /api/auth/login       |  220 |  13.3% | AUTH  |  47ms |  59ms
GET /api/rooms             |  220 |  13.3% | READ  |  20ms |  26ms
GET /                      |  156 |   9.4% | READ  |   6ms |   9ms
POST /api/bookings         |   89 |   5.4% | WRITE |  49ms |  63ms
GET /api/bookings/me       |   89 |   5.4% | READ  |  16ms |  21ms

Traffic class split: 81.3% READ / 13.3% AUTH / 5.4% WRITE
Within-session think time (1433 transitions): p25=3s | p50=5s | p75=8s | p95=12s
Room ID skew (/api/rooms/:id, 655 hits across 132 unique IDs): Top 20% (40 rooms) = 79.8% of hits (Hot #1: room/1 = 132 hits)</div>

<p>Look at how dramatically the picture flips between <strong>BEFORE</strong> and <strong>AFTER</strong>: in the naive count, <code>GET /api/health</code>, <code>/static/*</code>, and <code>/favicon.ico</code> hog 4 of the Top 6 slots, while <code>GET /api/rooms/:id</code> doesn&#39;t even appear! After filtering 35.3% noise and normalizing route templates, you immediately get your <strong>exact scenario blueprint</strong>: <code>GET /api/rooms/:id</code> is #1 at <strong>39.6%</strong> (notice its bimodal route-level latency across all 655 requests: <code>p50 = 11 ms</code> vs <code>p95 = 54 ms</code> — both percentiles are computed over the entire route, and that <code>54 ms</code> tail comes largely from cache-cold rooms; to confirm, you can slice hot vs. cold room IDs separately!), <code>GET /</code> is only <strong>9.4%</strong>, true database writes (<code>POST /api/bookings</code>) make up <strong>5.4%</strong> while authentication (<code>POST /api/auth/login</code>, <strong>13.3%</strong>) is separated as <strong><code>AUTH</code></strong> (lumping login into <code>WRITE</code> would inflate the write ratio to 18.7% and skew your write-path load test!), reads take <strong>81.3%</strong>, human think time sits at <strong><code>p50 = 5 s</code> (<code>p25–p75 = 3–8 s</code>, <code>p95 = 12 s</code>)</strong>, and the top 20% of rooms attract <strong>79.8%</strong> of detail views! Note: if you also have web analytics (like GA4 / Plausible / Cloudflare Analytics — which you will explore in <a href="/courses/seo-analytics">SEO &amp; Analytics for the Web</a> when it opens), cross-check frontend page funnels against Nginx logs because analytics misses API-only mobile clients while Nginx logs capture every single HTTP request hitting your VPS.</p>

<h3>3. Multi-step user journeys, correlation, and realistic think time (Demo 3)</h3>
<p>Real humans don&#39;t fire isolated random HTTP requests out of nowhere. They follow stateful <strong>user journeys</strong>: <em>Login &rarr; browse room list &rarr; search &rarr; book a room</em>. (If you have studied functional end-to-end flows in <a href="/courses/testing/learn?lessonSlug=tst-7-2-luong">Testing 7.2 — Testing real user flows</a>, a load-test journey models that same multi-step path — except at hundreds of concurrent sessions using protocol-level HTTP calls rather than heavy browsers.) Two ingredients make a multi-step load-test journey realistic:</p>
<ol>
<li><strong>Data correlation (passing real state between steps):</strong> Step 1 (<code>POST /api/auth/login</code>) returns a real session/JWT token. Step 2 (<code>GET /api/rooms</code>) sends that <code>Authorization: Bearer &lt;token&gt;</code> header (without it, the server rejects with fast <code>401 Unauthorized</code> — a classic silent load-test bug!). Step 3 (<code>GET /api/rooms/search</code>) returns an available <code>roomId</code>, and Step 4 (<code>POST /api/bookings?roomId=...</code>) writes a booking using both that user&#39;s token and the correlated <code>roomId</code>.</li>
<li><strong>Realistic jittered think time (<code>Z</code>):</strong> Humans pause 3–10 seconds between clicks to read the screen. Watch what happens if you get think time wrong while holding the exact same target server RPS (~150 RPS):
  <ul>
    <li><strong><code>Z = 0</code> (robotic loop, zero think time):</strong> Just <strong>3 robotic VUs</strong> hammering back-to-back can generate ~175 RPS — which is <strong>10&times; fewer concurrent active sessions</strong> than 30 real humans! You completely miss session-store RAM growth, Redis session lookups, open keep-alive socket pressure, and per-user rate-limiter behavior.</li>
    <li><strong>Fixed lockstep think time (every VU sleeps exactly <code>180 ms</code>, starting together):</strong> All 30 VUs wake up at the exact same millisecond, creating artificial synchronized waves (a fake thundering herd!) that invent huge queues and <code>p99</code> spikes that real humans never produce!</li>
    <li><strong>Staggered + jittered random think time (e.g., <code>0.4Z</code> to <code>1.6Z</code>, same average <code>Z</code>):</strong> Preserves all <strong>30 realistic concurrent sessions</strong> while smoothing out artificial lockstep waves!</li>
  </ul>
</li>
</ol>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">POST /api/auth/login &rarr; extract <code>token</code></div><div class="lz-nsub">Authenticate as distinct test user <code>stu_idx</code> once per session (not on every request!). Pause randomized think time <code>Z</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">GET /api/rooms (Bearer <code>token</code>)</div><div class="lz-nsub">Read room catalog using correlated session token; verify HTTP 200 (never ignore 401!). Pause randomized think time <code>Z</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">GET /api/rooms/search?q=... &rarr; extract <code>roomId</code></div><div class="lz-nsub">Run dynamic search query and extract a real available <code>roomId</code> from JSON response. Pause randomized think time <code>Z</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">POST /api/bookings?roomId=<code>roomId</code> (Bearer <code>token</code>)</div><div class="lz-nsub">Submit authenticated write using correlated <code>roomId</code> &amp; <code>token</code>; verify HTTP 201, then clean up or log out.</div></div></div>
</div>

<p>Let us prove all three think-time behaviors live in <code>chay/perf-2-3-kich-ban/03-journey-think-time.mjs</code> against a separate stateful LabFlow server (<code>127.0.0.1:19723</code>, <code>POOL = 4</code>, enforcing real <code>Bearer</code> token validation on Steps 2–4; time-compressed <code>180 ms</code> average think time over 2.2 s so the demo finishes quickly on your machine):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-2-3-kich-ban/03-journey-think-time.mjs (correlation + jittered think time)</span>
async function pause() {
  if (thinkMode === &#39;none&#39;) return;
  if (thinkMode === &#39;fixed&#39;) {
    await sleep(thinkMs);
  } else {
    <span class="tok-comment">// Jittered random think time [0.4Z, 1.6Z] -&gt; same average Z, no synchronized waves!</span>
    await sleep(thinkMs * (0.4 + rand() * 1.2));
  }
}

<span class="tok-comment">// Inside each VU journey: extract token in Step 1, extract roomId in Step 3, book in Step 4</span>
const r1 = await httpReq(&#39;POST&#39;, &#96;/api/auth/login?user=stu_&#36;{idx}&#96;);
const { token } = JSON.parse(r1.body);
await pause();
await httpReq(&#39;GET&#39;, &#39;/api/rooms&#39;, token);
await pause();
const r3 = await httpReq(&#39;GET&#39;, &#39;/api/rooms/search?q=oscilloscope&#39;, token);
const { roomId } = JSON.parse(r3.body);
await pause();
await httpReq(&#39;POST&#39;, &#96;/api/bookings?roomId=&#36;{roomId}&#96;, token);</code></pre>

<p>Run Demo 3 on your machine:</p>
<pre><code class="language-bash">node chay/perf-2-3-kich-ban/03-journey-think-time.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, separate server process on <code>127.0.0.1:19723</code>, 2.2 s time-compressed window, single run — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Server 127.0.0.1:19723 (separate process)
4-step stateful journey: POST /login -&gt; GET /rooms -&gt; GET /search -&gt; POST /bookings (POOL=4, ~250 RPS cap)
Target ~140-160 RPS across 3 think-time configs (2.2s window) | Single run — numbers on your machine will differ

Think-Time Config                    | Reqs |   RPS | Peak/100 |   p50 |   p95 |   p99 | MaxQ | PkSess
-------------------------------------+------+-------+----------+-------+-------+-------+------+-------
A. Z=0 robotic (3 VUs, no pause)     |  393 | 177.4 |       21 |  16.9ms |  20.6ms |  21.0ms |    0 |      3
B. Fixed Z=180ms lockstep (30 VUs)   |  360 | 154.0 |       30 |  17.5ms |  60.6ms | 138.8ms |   26 |     30
C. Jittered Z=180ms real (30 VUs)    |  355 | 146.1 |       22 |  17.9ms |  24.0ms |  31.4ms |    4 |     30</div>
<p><em>Column legend:</em> <code>Peak/100</code> = peak requests dispatched in any 100 ms sliding window; <code>MaxQ</code> = peak server waiting queue; <code>PkSess</code> = peak simultaneous active sessions held in server memory.</p>

<p>Compare rows <code>A</code>, <code>B</code>, and <code>C</code> at roughly the same ~150–175 RPS server load:</p>
<ul>
<li><strong>Row <code>A</code> (<code>Z = 0</code> robotic loop):</strong> Hits <code>177.4 RPS</code> with <code>MaxQ = 0</code> and <code>p99 = 21.0 ms</code> — but look at the rightmost column: <strong><code>PkSess = 3</code></strong>! Only 3 users ever existed on the server at once. If your production session table, WebSocket count, or per-user cache breaks at 10,000 concurrent sessions, a <code>Z = 0</code> test using 50 VUs will never trigger it!</li>
<li><strong>Row <code>B</code> (Fixed <code>Z = 180 ms</code> lockstep, 30 VUs started together):</strong> Achieves <code>PkSess = 30</code>, yet because every VU sleeps the exact same <code>180 ms</code>, all 30 VUs fire in synchronized bursts (<code>Peak/100 = 30</code>!), inflating <code>MaxQ</code> to <strong><code>26</code></strong> and fabricating a <strong>4.4&times; worse <code>p99</code> (<code>138.8 ms</code> vs <code>31.4 ms</code>)</strong>!</li>
<li><strong>Row <code>C</code> (Staggered + jittered <code>Z = 180 ms</code>, 30 VUs):</strong> Keeps the realistic <strong><code>PkSess = 30</code></strong> concurrent sessions while breaking lockstep (<code>Peak/100 = 22</code>, <code>MaxQ = 4</code>, <code>p95 = 24.0 ms</code>, <code>p99 = 31.4 ms</code>). Note also: in a closed VU loop like Demo 3, keep in mind <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Lesson 2.2</a> — for public Internet APIs in k6, combine an <strong>Open arrival-rate executor</strong> (starting new user journeys at rate <code>&lambda;</code>) with <strong>jittered think time</strong> inside each journey!</li>
</ul>

<div class="callout ok"><p><strong>Sizing concurrent VUs with Little&#39;s Law (plus Think Time vs. Pacing &amp; real distributions):</strong></p>
<ul>
<li><strong>Little&#39;s Law for user sessions (<code>L = &lambda; &times; W</code>):</strong> Recall <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Lesson 1.2 — Throughput, concurrency and Little&#39;s Law</a>. For multi-step journeys, the number of concurrent active sessions (and therefore the VUs your load generator must hold!) equals <code>&lambda;</code> (new sessions starting per second) multiplied by <code>W</code> (the full duration of one session, <strong>including all think times</strong> plus HTTP response times). <em>Worked example:</em> if <code>&lambda; = 80</code> new sessions/s arrive and each 4-step journey has <strong>3 think-time pauses</strong> averaging <code>3 s</code> between steps (no trailing sleep after Step 4) plus <code>~0.2 s</code> of HTTP latency (<code>W &approx; 3 &times; 3 s + 0.2 s = 9.2 s</code>), you need <code>80 &times; 9.2 &approx; 736</code> concurrent VUs! Always calculate <code>&lambda; &times; W</code> first before setting <code>preAllocatedVUs</code> and <code>maxVUs</code> in k6 — otherwise k6 runs out of VUs and drops iterations (as we will see in Section 5).</li>
<li><strong>Think time vs. Pacing:</strong> Do not confuse these two pauses. <strong>Think time (<code>Z</code>)</strong> is the human pause <em>between consecutive steps inside one journey</em> (reading search results before clicking Book). <strong>Pacing</strong> is the target interval <em>between consecutive iterations/loops</em> of a VU (e.g., "start a new journey every 30 s" — if one journey took 14 s, pacing sleeps the remaining 16 s; useful in closed-loop tools like JMeter to cap iteration rate, whereas in an Open arrival-rate k6 scenario the executor itself controls iteration arrival rate so a trailing <code>sleep()</code> after the final request only pins VUs idle).</li>
<li><strong>Uniform jitter is only an approximation:</strong> Using uniform jitter like <code>[0.4Z, 1.6Z]</code> (Demo 3) or <code>[0.5Z, 1.5Z]</code> is a quick, convenient way to break lockstep waves, <em>not</em> the exact shape of real human pauses. Real think time has a right-skewed long tail (well approximated by a <strong>log-normal distribution</strong> — notice Demo 2&#39;s real percentiles: <code>p25 = 3 s</code>, <code>p50 = 5 s</code>, <code>p75 = 8 s</code>, <code>p95 = 12 s</code>, where the upper tail stretches much farther than the lower half). For high-fidelity load tests, sample directly from your empirical log think-time distribution (or a log-normal curve fitted to <code>p50 = 5 s, p95 = 12 s</code>) instead of a flat uniform range.</li>
</ul></div>

<h3>4. Diverse test data: defeating the fake 100% cache hit illusion (Demo 4 with real Redis 8 + SQLite)</h3>
<p>Suppose you fixed your endpoint mix and added jittered think time — yet your script requests <code>GET /api/rooms/1</code> ten thousand times in a row. Congratulations: you just built a <strong>cache lie detector failure</strong>! After request #1 misses Redis and queries the database, the next 9,999 requests hit Redis in sub-millisecond time (<strong>99.99% cache hit rate</strong>), completely hiding a catastrophic missing index in PostgreSQL or SQLite!</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-9-1-cache">API Design 9.1 — HTTP Caching</a> and <a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">Redis 6.1 — Four caching patterns</a>: those lessons explained <code>Cache-Control</code> and cache-aside mechanics.</p></div>
<p>Here we focus on <strong>choosing test-data distributions</strong> (Constant vs. Uniform vs. Zipfian) so your load test neither fakes 100% cache hits nor blindly thrashes the cache — and we will measure full multi-layer CDN/Redis caching deeply in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-4-do-cache">Lesson 9.4</a> when it launches.</p>

<p>Wait — many tutorials say <em>"just pick a uniformly random ID between 1 and 100,000!"</em> That fixes the Constant-ID trap, <strong>but introduces a subtler second trap</strong>: real users do NOT browse uniformly! Remember Demo 2&#39;s real Nginx log skew: the top 20% of hot rooms attracted <strong>79.8%</strong> of traffic — a power-law shape called a <strong>Zipfian distribution</strong> (80/20 hot-cold skew). Compare all three data patterns:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Constant ID (<code>id=1</code>)</span><span class="lz-v"><strong>Fake ~100% cache hit.</strong> Hides missing DB indexes, slow JOINs, and DB connection-pool saturation completely. Never trust for capacity certification.</span></div>
<div class="lz-layer"><span class="lz-k">Uniform Random (<code>1..N</code>)</span><span class="lz-v"><strong>Worst-case cache thrashing.</strong> Every ID is equally likely, evicting hot keys from LRU caches and dropping hit rate far below real traffic. Useful as a <em>cache-failure / cold-start floor</em>, not your everyday baseline.</span></div>
<div class="lz-layer"><span class="lz-k">Zipfian / Skewed (80/20)</span><span class="lz-v"><strong>Matches real production skew.</strong> Reproduces realistic cache hit ratio (~70–85%), exposes <em>bimodal latency</em> (fast <code>p50</code> cache hits vs. slow <code>p95</code>/<code>p99</code> DB misses), and also reveals hot-key contention!</span></div>
</div>

<p>Let us prove all three distributions live against <strong>real Redis 8.2.2</strong> (capped at <code>2 MB</code> with <code>allkeys-lru</code> eviction) sitting in front of a <strong>real 120,000-row SQLite table</strong> (<code>1,000 rooms &times; 120 schedule rows</code>, starting with <strong>NO index</strong> on <code>room_id</code>) in <code>chay/perf-2-3-kich-ban/04-data-variety-redis-cache.mjs</code> (separate server process on <code>127.0.0.1:19724</code>, Redis on <code>127.0.0.1:19725</code>). <em>Prerequisite: Demo 4 requires <code>cong-cu/redis-tam.mjs</code> created in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3 — Building the lab</a> (plus <code>ioredis</code>).</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-2-3-kich-ban/04-data-variety-redis-cache.mjs (real Redis 2MB LRU + SQLite 120k rows)</span>
const cached = await redis.get(cacheKey);
if (cached) {
  cacheHits++;
  res.writeHead(200, { &#39;Content-Type&#39;: &#39;application/json&#39;, &#39;X-Cache&#39;: &#39;HIT&#39; });
  res.end(&#39;{&quot;hit&quot;:true}&#39;);
  return;
}
cacheMisses++;
const rows = queryRoom.all(roomId); <span class="tok-comment">// Full table scan BEFORE index -&gt; B-tree Index Scan AFTER!</span>
await redis.set(cacheKey, JSON.stringify({ roomId, count: rows.length, pad }), &#39;EX&#39;, 300);</code></pre>

<p>Run Demo 4 on your machine:</p>
<pre><code class="language-bash">node chay/perf-2-3-kich-ban/04-data-variety-redis-cache.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2 <code>2MB allkeys-lru</code> + SQLite 120,000 rows, separate server process on <code>127.0.0.1:19724</code>, closed <code>c=4</code> 600 requests after 80-req warm-up per mode, single run — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Redis 8.2.2 (2MB LRU) + SQLite 120,000 rows
Server 127.0.0.1:19724 (separate process) | 600 reqs (c=4, closed) after 80-req warm-up | Single run

Test Data Pattern                    |  Hit%  |     RPS |     p50 |     p95 |     p99 | +Evict | DBSIZE
-------------------------------------+--------+---------+---------+---------+---------+--------+-------
A. Constant id=1 (NO index - TRAP)   | 100.0% | 14126.6 |   0.24ms |   0.43ms |   0.88ms |      0 |      1
B. Uniform 1..1000 (NO index)        |  18.3% |   703.7 |   5.61ms |   9.37ms |  10.63ms |    391 |    176
C. Zipfian realistic BEFORE index    |  76.5% |  3714.2 |   0.67ms |   3.23ms |   4.26ms |     11 |    176
D. Zipfian realistic AFTER index     |  76.7% | 20453.9 |   0.16ms |   0.31ms |   1.00ms |     10 |    176
E. Constant id=1 (re-run AFTER D)    | 100.0% | 28441.7 |   0.13ms |   0.18ms |   0.25ms |      0 |      1

Note: A (Constant id=1) hides the missing index behind 100.0% Redis hits;
      B (Uniform) causes heavy LRU eviction (+Evict) — useful as worst-case floor;
      C (Zipfian) exposes bimodal tail (fast p50 HIT vs slow p95/p99 DB scan);
      D (AFTER CREATE INDEX) collapses p95/p99 while keeping the same realistic Hit%;
      E (Constant id=1 re-run last) checks run-order / warm-process noise against D.</div>
<p><em>Column legend:</em> <code>Hit%</code> = Redis cache hit ratio during the 600-request window; <code>+Evict</code> = delta of Redis <code>evicted_keys</code> from <code>INFO stats</code> during that run; <code>DBSIZE</code> = keys stored in Redis at the end of that run (measured via <code>DBSIZE</code>). <em>Closed-model &amp; run-order notes:</em> Demo 4 uses a <strong>closed model (<code>c = 4</code> workers)</strong> — remember from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Lesson 2.2</a> that closed loops suffer from Coordinated Omission, so <code>p95</code>/<code>p99</code> here are for <strong>relative comparison across the data patterns</strong> (not open-model tail latency under a fixed arrival rate), and the RPS multipliers below apply specifically at <code>c = 4</code>. Notice also why we added control <strong>Row <code>E</code></strong>: Row <code>D</code> (<code>20,453.9 RPS</code>, <code>0.16 ms p50</code>, <code>76.7%</code> hit) looked faster than early Row <code>A</code> (<code>14,126.6 RPS</code>, <code>0.24 ms p50</code>, <code>100.0%</code> hit) even though <code>D</code> sends ~23% of requests to SQLite; re-running <code>Constant id=1</code> right after <code>D</code> in Row <code>E</code> (<code>28,441.7 RPS</code>, <code>0.13 ms p50</code>, <code>0.18 ms p95</code>) proves that the earlier <code>D &gt; A</code> gap came from <strong>run-order noise and gradual process/Redis warming</strong> — once equally warm, 100% cache hit (<code>E</code>) is clearly faster than 76.7% hit (<code>D</code>)!</p>

<p><em>Cold cache vs. warm cache when benchmarking:</em> Every row above ran after flushing Redis and sending 80 warm-up requests from the same distribution, because measured <code>Hit%</code> depends heavily on whether the cache is already warm. Under a Zipfian distribution, warming up with too few requests produces an artificially low <code>Hit%</code> before hot keys finish populating Redis. Just like separating cold-start and warm runs in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a>, always split your benchmark into a <strong>cold-cache run</strong> (immediately after a Redis restart or flush) and a <strong>warm-cache run</strong> (after enough traffic has loaded the hot working set).</p>

<p>Read Rows <code>A</code> through <code>E</code> — this single real Redis + SQLite table is worth memorizing for every backend interview:</p>
<ol>
<li><strong>Row <code>A</code> (Constant <code>id=1</code>, NO DB index — TRAP):</strong> Reports <strong><code>100.0%</code> Redis hits</strong>, <code>14,126.6 RPS</code>, and <code>0.43 ms p95</code> (and <code>28,441.7 RPS</code> / <code>0.18 ms p95</code> when re-run warm in Row <code>E</code>)! The database is missing an index on a 120,000-row table, yet the benchmark sees <em>nothing</em>.</li>
<li><strong>Row <code>B</code> (Uniform <code>1..1000</code>, NO DB index):</strong> The 2 MB Redis LRU cache only fits <strong><code>DBSIZE = 176</code> rooms</strong>, so uniform traffic across 1,000 rooms constantly evicts keys (<strong><code>+Evict = 391</code></strong>), crashing <code>Hit%</code> to <code>18.3%</code> and collapsing throughput <strong>20.1&times;</strong> vs Row <code>A</code> at <code>c = 4</code> down to <code>703.7 RPS</code> (<code>p95 = 9.37 ms</code>). Great for testing your worst-case cache-failure floor, too pessimistic for normal traffic!</li>
<li><strong>Row <code>C</code> (Zipfian realistic BEFORE index):</strong> Matches real skew (<strong><code>Hit% = 76.5%</code></strong>, only <code>+Evict = 11</code>, <code>DBSIZE = 176</code>) and immediately exposes <strong>bimodal latency</strong>: the median <code>p50</code> is fast (<code>0.67 ms</code>, served by Redis!), while <strong><code>p95 = 3.23 ms</code> and <code>p99 = 4.26 ms</code></strong> (4.8&times;–6.4&times; slower than <code>p50</code>!) catch the unindexed 120,000-row full table scan on every cache miss!</li>
<li><strong>Row <code>D</code> (Same Zipfian AFTER <code>CREATE INDEX idx_schedules_room_id</code>):</strong> Cache hit rate stays virtually identical (<code>76.7%</code>), yet <strong><code>p95</code> plunges 10.4&times; (<code>3.23 ms &rarr; 0.31 ms</code>)</strong>, <code>p99</code> drops <strong>4.3&times; (<code>4.26 ms &rarr; 1.00 ms</code>)</strong>, and throughput at <code>c = 4</code> jumps <strong>5.5&times; (<code>3,714.2 &rarr; 20,453.9 RPS</code>)</strong>!</li>
</ol>

<h3>5. Putting it together in Grafana k6 (and the single-account pitfall)</h3>
<p>Here is how the exact blueprint from Demos 1–4 translates into a multi-scenario <strong>Grafana k6</strong> script — combining an Open arrival-rate model (from Lesson 2.2), log-derived endpoint weights, <code>SharedArray</code> diverse test data (we will master <code>SharedArray</code> and auth CSVs in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-5-auth-data">Lesson 3.5</a>, and multi-scenario composition in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-2-nhieu-scenario">Lesson 4.2</a>, when those lessons launch), correlated tokens/IDs, and jittered think time. <em>(Reference k6 syntax — not run in this lesson because k6 is not installed on the authoring machine; equivalent mixed-route, think-time, and Zipfian Redis+DB mechanics ran live in Demos 1–4 above.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// Grafana k6 reference: Realistic weighted scenarios + diverse data + jittered think time</span>
<span class="tok-comment">// (Not run in this lesson — requires k6; equivalent mechanics ran live in Demos 1–4)</span>
import http from &#39;k6/http&#39;;
import { check, group, sleep } from &#39;k6&#39;;
import { SharedArray } from &#39;k6/data&#39;;

const users = new SharedArray(&#39;users&#39;, () =&gt; JSON.parse(open(&#39;./test-users.json&#39;)));
<span class="tok-comment">// Real Zipf inverse-CDF table (s=1.15 across 1..1000, matching Demo 4!) shared across VUs</span>
const zipfCdf = new SharedArray(&#39;zipf_cdf&#39;, () =&gt; {
  let sum = 0;
  const w = [];
  for (let k = 1; k &lt;= 1000; k++) {
    sum += 1 / Math.pow(k, 1.15);
    w.push(sum);
  }
  return w.map((v) =&gt; v / sum);
});

function pickZipfRoomId() {
  const u = Math.random();
  let lo = 0, hi = zipfCdf.length - 1;
  while (lo &lt; hi) {
    const mid = (lo + hi) &gt;&gt; 1;
    if (zipfCdf[mid] &lt; u) lo = mid + 1;
    else hi = mid;
  }
  return lo + 1;
}

function jitterSleep(avgSec) {
  <span class="tok-comment">// Lightweight [0.5Z, 1.5Z] jitter; for higher fidelity, sample empirical/log-normal quantiles (p50=5s, p95=12s)</span>
  sleep(avgSec * (0.5 + Math.random()));
}

export const options = {
  scenarios: {
    browse_and_search: {
      executor: &#39;constant-arrival-rate&#39;,
      rate: 80, timeUnit: &#39;1s&#39;, duration: &#39;5m&#39;,
      <span class="tok-comment">// Little&#39;s Law: 80 journeys/s x (~1.5s + 1.5s think + ~0.1s HTTP = 3.1s) ~ 248 VUs -&gt; size with headroom!</span>
      preAllocatedVUs: 260, maxVUs: 400,
      exec: &#39;browseFlow&#39;,
    },
    booking_write: {
      executor: &#39;constant-arrival-rate&#39;,
      rate: 15, timeUnit: &#39;1s&#39;, duration: &#39;5m&#39;,
      <span class="tok-comment">// ~15 writes / 270 total RPS = 5.6% true writes (matching Demo 2&#39;s 5.4%); 15 x ~2.1s ~ 32 VUs</span>
      preAllocatedVUs: 40, maxVUs: 100,
      exec: &#39;bookFlow&#39;,
    },
  },
  thresholds: {
    &#39;http_req_duration{endpoint:room_detail}&#39;: [&#39;p(95)&lt;150&#39;],
    &#39;http_req_duration{endpoint:booking_write}&#39;: [&#39;p(95)&lt;300&#39;],
    http_req_failed: [&#39;rate&lt;0.01&#39;],
  },
};

export function browseFlow() {
  group(&#39;browse_journey&#39;, () =&gt; {
    http.get(&#39;http://127.0.0.1:19724/api/rooms&#39;, { tags: { endpoint: &#39;room_list&#39; } });
    jitterSleep(1.5); <span class="tok-comment">// think time BETWEEN steps (never a dead trailing sleep after the last request!)</span>
    const res = http.get(&#96;http://127.0.0.1:19724/api/rooms/&#36;{pickZipfRoomId()}&#96;, { tags: { endpoint: &#39;room_detail&#39; } });
    check(res, { &#39;status 200&#39;: (r) =&gt; r.status === 200 });
    jitterSleep(1.5);
    http.get(&#39;http://127.0.0.1:19724/api/rooms/search?q=lab&#39;, { tags: { endpoint: &#39;room_search&#39; } });
  });
}

export function bookFlow() {
  const user = users[Math.floor(Math.random() * users.length)]; <span class="tok-comment">// distinct user per journey!</span>
  const login = http.post(&#39;http://127.0.0.1:19723/api/auth/login&#39;, JSON.stringify(user), {
    headers: { &#39;Content-Type&#39;: &#39;application/json&#39; },
    tags: { endpoint: &#39;auth_login&#39; },
  });
  const token = login.json(&#39;token&#39;);
  jitterSleep(2);
  http.post(&#96;http://127.0.0.1:19723/api/bookings?roomId=&#36;{pickZipfRoomId()}&#96;, null, {
    headers: { Authorization: &#96;Bearer &#36;{token}&#96; },
    tags: { endpoint: &#39;booking_write&#39; },
  });
}</code></pre>

<p>Notice three crucial engineering details in that k6 script: (1) <strong>VU sizing from Little&#39;s Law:</strong> <code>browseFlow</code> runs 3 real steps with two <code>1.5 s</code> pauses <em>between</em> steps (total average duration <code>~3.1 s</code>, with <strong>no trailing <code>sleep()</code></strong> after the final request, because a trailing sleep only holds VUs idle without making the journey more realistic). At <code>80 journeys/s</code>, Little&#39;s Law requires <code>80 &times; 3.1 &approx; 248 VUs</code>, so we configure <code>preAllocatedVUs: 260, maxVUs: 400</code>; if you had guessed <code>maxVUs: 200</code>, k6 would starve for VUs! (2) <strong>Always check <code>dropped_iterations</code> in Open models:</strong> in <code>constant-arrival-rate</code> / <code>ramping-arrival-rate</code>, <strong><code>dropped_iterations &gt; 0</code></strong> (or an <code>Insufficient VUs</code> warning) means k6 could not maintain the target arrival rate — the test did <em>not</em> deliver the planned load, so raise <code>maxVUs</code> (and check generator CPU/RAM) before trusting the metrics. (3) <strong>True write share &amp; real Zipf CDF:</strong> <code>booking_write</code> fires 15 bookings out of 270 total RPS (<code>5.6%</code> true DB writes, matching Demo 2&#39;s <code>5.4%</code> instead of miscounting login as a write), and <code>pickZipfRoomId()</code> samples a genuine Zipf inverse-CDF table stored once in <code>SharedArray</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Running all virtual users with ONE shared test account (<code>admin@test.com</code>) or ONE shared room ID for writes.</strong> Reusing a single user account creates artificial row-lock contention on <code>users.id = 1</code>, overwrites the same session token across VUs (triggering fake <code>401</code>s), or trips per-user rate limits (<code>429</code>) that real distinct users would never hit! Likewise, sending 100% of writes to <code>roomId = 1</code> creates fake lock conflicts unless you are deliberately testing a flash-sale hot-item scenario. Always provision a pool of distinct synthetic test accounts and diverse target IDs.</p></div>

<table>
<thead><tr><th>Realism Dimension</th><th>Naive Test (Misleading)</th><th>Realistic Scenario (Trustworthy)</th></tr></thead>
<tbody>
<tr><td><strong>Endpoint mix</strong></td><td>100% <code>GET /</code> or <code>/api/health</code></td><td>Peak-hour ratios extracted from Nginx/analytics logs after stripping static/bots/healthchecks</td></tr>
<tr><td><strong>Flow &amp; state</strong></td><td>Stateless single URL, no auth header</td><td>Multi-step journey (Login &rarr; List &rarr; Search &rarr; Write) correlating real tokens &amp; IDs</td></tr>
<tr><td><strong>Think time (<code>Z</code>)</strong></td><td><code>Z = 0</code> (too few sessions) or fixed lockstep (fake waves)</td><td>Staggered start + jittered random think time matched to log <code>p25–p75</code></td></tr>
<tr><td><strong>Test data</strong></td><td>Single hardcoded ID (<code>id=1</code>) or single user account</td><td>Zipfian 80/20 hot-cold IDs (baseline) + Uniform random (cache-miss floor) + pool of synthetic accounts</td></tr>
<tr><td><strong>Reporting</strong></td><td>One global blended <code>p95</code></td><td>Per-endpoint <code>p50</code>/<code>p95</code>/<code>p99</code> + <code>Err%</code> + cache hit ratio</td></tr>
</tbody>
</table>

<h3>6. "What if…?", real-world incidents, and the attacker&#39;s angle</h3>
<p>Apply these principles to three real-world workplace dilemmas, verified public incidents, and how attackers weaponize unrealistic test assumptions:</p>
<ul>
<li><strong>What if my product has not launched yet, so I have ZERO production Nginx logs?</strong> Start from your UX/Product funnel assumptions (e.g., 10% login <code>[AUTH]</code>, 70% read/detail, 15% search, 5% booking write <code>[WRITE]</code>; 80/20 room skew; 3–8 s think time), mark every ratio explicitly as <code>[ASSUMED]</code> in your test plan, run a quick internal beta to collect early logs, and replace every assumption with real peak-hour Nginx logs during week 1 after launch.</li>
<li><strong>What if my multi-step write journey (<code>POST /api/bookings</code>) creates 50,000 junk records or triggers real emails/storage uploads?</strong> This is a serious real-world hazard — see the common incident below! Never run load-test writes against production storage/email providers: always wire staging to sandboxed/mock email and isolated object-storage buckets, tag synthetic test users (e.g. <code>loadtest_*</code>), and delete test rows in teardown so staging does not bloat across runs.</li>
<li><strong>What if my Constant-ID test hits 14,100 RPS, Zipfian hits 3,710 RPS, and Uniform hits 700 RPS (at <code>c=4</code>) — which number goes to my Tech Lead?</strong> Report <strong>two numbers side by side</strong>: the <strong>Zipfian mix</strong> (calibrated to your log&#39;s actual key skew, e.g., ~75–80% hit ratio) is your <em>expected production capacity</em>, while the <strong>Uniform random</strong> run is your <em>worst-case cache-failure / cold-start floor</em> (what happens right after a Redis restart or cache-busting attack). Never report the Constant-ID number.</li>
</ul>

<p><strong>Verified real-world incidents &amp; engineering stories:</strong></p>
<ul>
<li>cuongthai.com (02/07/2026 — real operational lessons)<strong>:</strong> On <strong>02/07/2026</strong>, production ran an incomplete build missing <code>/api/v1/gifs</code> (404), proving that checking only <code>GET /</code> misses broken API routes. In a very common mishap, running dev/test locally with real Cloudflare R2 and email credentials dumped <strong>junk files</strong> onto the production R2 bucket (requiring manual cleanup) and sent real emails to fake addresses causing dozens of bounces — which is why teams enforce mandatory storage + email sandboxes for every non-production environment. Never let load-test write journeys touch real external side effects!</li>
<li><strong>Discord (06/03/2023, <a href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">official Discord engineering blog</a>):</strong> Real production workloads are deeply skewed: busy servers create <strong>hot partitions</strong> where huge bursts of reads hit the exact same channel/partition. Discord built Rust data services with request coalescing and migrated from 177 Cassandra nodes to 72 ScyllaDB nodes (cutting old-message read <code>p99</code> from <code>40–125 ms &rarr; 15 ms</code> and writes from <code>5–70 ms &rarr; 5 ms</code> across the migration). That is why realistic data modeling matters in <em>both</em> directions: uniform data misses hot-key contention, while constant single-key data misses cold-tail DB queries!</li>
<li><strong>GitLab.com (31/01/2017, <a href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">official GitLab postmortem</a>):</strong> Before the famous accidental primary-directory deletion during incident recovery, the triggering stress was an unexpected surge of <strong>spam traffic that caused database replication lag</strong> — illustrating why load scenarios must also account for abnormal or abusive traffic hitting the database, not just polite normal browsing.</li>
<li><strong>HealthCare.gov (01/10/2013) &amp; Ticketmaster Eras Tour presale (15/11/2022):</strong> High-profile launches that collapsed under real demand <em>(stated qualitatively — no unverified figures)</em>, where real users didn&#39;t sit passively on a static homepage — they flooded authentication, search, and transactional write journeys simultaneously.</li>
</ul>

<p><strong>The attacker&#39;s angle — exploiting teams that tested unrealistically:</strong></p>
<ul>
<li><strong>Attack 1 — Cache-busting query-string / random-ID flood:</strong> If your team only tested with Constant IDs (Demo 4 Row <code>A</code>), you never saw your DB under 0% cache hit rate. An attacker simply appends random query parameters (<code>/api/rooms/1?cb=948172</code>) or requests random/non-existent IDs (<code>/api/rooms/999999</code>), forcing <strong>0% cache hit ratio</strong> and routing 100% of requests straight into unindexed database table scans (Demo 4 Row <code>B</code>)!</li>
<li><strong>Attack 2 — Surgical targeting of the slowest uncached route:</strong> Attackers never waste bandwidth on your cached homepage <code>GET /</code>. They aim directly at <code>POST /api/auth/login</code> (CPU exhaustion via password hashing) or unindexed <code>GET /api/rooms/search</code> (DB pool exhaustion — Demo 1 Row <code>B</code>!), crashing the entire API with a fraction of homepage RPS.</li>
</ul>
<p><strong>Defenses &amp; legal boundary:</strong> Strip or ignore unknown query parameters in Cloudflare/Nginx cache keys, validate ID bounds and cache short-TTL negative responses (404/empty) to block random-ID DB penetration, index every searchable column, enforce per-IP/per-route rate limits on login/search/write endpoints (see <a href="/courses/web-security">Web Security</a> now, and <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a> when that course opens). Remember the legal rule from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>: only send load to <code>127.0.0.1</code>, your own infrastructure, or systems with written authorization.</p>

<h3>How teams do this at work</h3>
<ol>
<li><strong>Refresh the workload profile from production logs every quarter (and before big campaigns):</strong> Before a major sale or registration event, engineers slice peak-hour Nginx/ALB/Cloudflare logs, run a normalization script like Demo 2, and attach the endpoint mix, think-time percentiles, and key-skew table directly to the 1-page load-test plan for Tech Lead sign-off.</li>
<li><strong>Never copy raw production PII into load-test data files:</strong> Real emails, passwords, and phone numbers stay strictly out of load-test CSV/JSON files (we will study data protection rules in <a href="/courses/privacy-data-law">Privacy &amp; Data Protection Law</a> when it opens). Teams generate synthetic accounts (<code>loadtest_0001..5000</code>) and wire staging to mock email/payment/storage sandboxes.</li>
<li><strong>Gate pass/fail per endpoint, never on one blended average:</strong> Following SLOs (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Lesson 2.4</a> when it launches), every critical route gets its own threshold tag (e.g., <code>room_detail p95 &lt; 150 ms</code>, <code>booking_write p95 &lt; 300 ms</code>, <code>Err &lt; 1%</code>) so fast <code>GET /</code> responses cannot mask a melting write path.</li>
<li><strong>Run both Zipfian baseline and Cache-Miss floor before major launches:</strong> Before peak events (covered operationally in <a href="/courses/van-hanh-he-thong-lon">Operating Systems at Millions-of-Users Scale</a> when it opens), teams report before/after performance tables showing <code>p50</code>/<code>p95</code>/<code>p99</code>, <code>Err%</code>, and Redis <code>Hit%</code> under normal Zipfian skew plus cold-cache survival.</li>
<li><strong>Keep CI lightweight and staging realistic:</strong> PR pipelines run a short 30–60 s multi-step smoke journey (catching broken auth correlation or obvious regressions), while scheduled staging runs execute full multi-scenario load tests with realistic think time and diverse data after notifying the team channel.</li>
</ol>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>[Intern / Fresher] "Your teammate benchmarked the homepage <code>GET /</code> at 3,000 RPS with 2 ms p95, yet the app crashed at 180 RPS on launch day. What went wrong?"</strong><br>
<em>Model answer:</em> <code>GET /</code> is typically static or cached in CDN/Nginx/memory and never touches authentication CPU or the database connection pool. Real users follow multi-step journeys (login, list, search, write bookings) that compete for the same bounded DB pool and locks. In Demo 1, testing <code>GET /</code> at 180 RPS showed <code>2.0 ms p95</code> and <code>0%</code> errors, while a realistic 5-route mix at the exact same 180 RPS saturated the DB pool, triggered <code>8.6%</code> errors, and even dragged a fast <code>5 ms</code> read endpoint (<code>GET /rooms</code>) up to <code>382.6 ms p95</code>.<br>
<em>Follow-up ("why?"):</em> "How would you decide the exact percentage of each endpoint to test?" &rarr; Slice a peak-hour window from Nginx/load-balancer access logs, strip static assets/healthchecks/bot 404s, normalize dynamic IDs (<code>/rooms/142 &rarr; /rooms/:id</code>), and compute real route shares plus read/write ratio.<br>
<em>Common mistake:</em> Answering "we just need to run <code>ab</code> with higher <code>-c</code> on the homepage."</li>

<li><strong>[Fresher &rarr; 1–2 years] "Why is requesting <code>GET /api/rooms/1</code> 10,000 times a bad load test — and why can purely uniform random IDs (<code>1..10000</code>) also mislead you?"</strong><br>
<em>Model answer:</em> Repeating <code>id=1</code> produces a fake ~100% Redis/DB-buffer cache hit rate that completely hides missing indexes and slow queries (Demo 4 Row <code>A</code>: <code>100%</code> hit, <code>0.43 ms p95</code> despite an unindexed 120,000-row table). On the flip side, purely uniform random IDs treat every record as equally popular, causing unrealistic LRU cache thrashing and dropping hit ratio far below real traffic (Demo 4 Row <code>B</code>: <code>18.3%</code> hit, <code>+391</code> evictions, <code>DBSIZE = 176</code>). Real traffic follows a <strong>Zipfian (80/20 hot-cold)</strong> skew — which reproduces realistic cache hit rates (~75–80%) and exposes bimodal latency (fast <code>p50</code> hits vs. slow <code>p95</code>/<code>p99</code> DB misses). Use Zipfian for your expected baseline, and Uniform random specifically as a worst-case cache-failure floor.<br>
<em>Follow-up ("why?"):</em> "What happens if your DB actually has a hot-row lock problem?" &rarr; Zipfian skew exposes hot-row/hot-partition contention too, whereas Uniform random hides it!<br>
<em>Common mistake:</em> Saying "always use uniform random IDs, problem solved."</li>

<li><strong>[1–2 years] "Walk me through extracting a realistic load-test scenario from raw Nginx access logs. What pitfalls do you filter out?"</strong><br>
<em>Model answer:</em> First, pick a <strong>peak-hour window</strong> (15–60 min during busiest traffic), never a 24-hour average. Second, filter out non-user noise: healthchecks (<code>/api/health</code>, <code>kube-probe</code>), CDN-served static assets (<code>/static/*</code>, <code>/favicon.ico</code>), and 404 bot scans (<code>/.env</code>, <code>/wp-login.php</code>). Third, <strong>normalize route templates</strong> by collapsing numeric IDs/UUIDs (<code>/api/rooms/142 &rarr; /api/rooms/:id</code>) and separating HTTP methods so dynamic routes don&#39;t vanish from the top list. Fourth, group by session ID to compute within-session think-time percentiles (<code>p25/p50/p75/p95</code>) and count unique ID frequencies to measure hot/cold Zipfian skew.<br>
<em>Follow-up ("why?"):</em> "What if Nginx logs don&#39;t include a session ID?" &rarr; Check application/APM traces or analytics funnels for session transitions, or pair anonymized user/IP+User-Agent heuristics (careful with shared NAT/campus Wi-Fi IPs!).<br>
<em>Common mistake:</em> Running <code>awk | sort | uniq -c</code> on raw full URLs including query strings and IDs.</li>

<li><strong>[3+ years] "Even if total server RPS stays identical at 150 RPS, how do <code>Z = 0</code> think time, fixed lockstep think time, and reusing one shared test user account each corrupt a load test?"</strong><br>
<em>Model answer:</em> Three distinct distortions: (1) <strong><code>Z = 0</code></strong> achieves 150 RPS with 10&times; fewer VUs (Demo 3 Row <code>A</code>: only <code>3</code> active sessions vs <code>30</code> real users), hiding session-store RAM limits, open keep-alive socket exhaustion, and per-user cache footprints. (2) <strong>Fixed lockstep think time</strong> wakes all VUs simultaneously in artificial synchronized bursts (Demo 3 Row <code>B</code>: <code>MaxQ = 26</code> and fake <code>p99 = 138.8 ms</code> vs jittered <code>31.4 ms</code>). (3) <strong>One shared test account</strong> triggers fake row-lock contention on that single user row, session-token overwrites across VUs, or artificial per-user <code>429</code> rate limits. The fix is staggered starts + randomized jittered think time + a pool of distinct synthetic user accounts with proper token/ID correlation.<br>
<em>Follow-up ("why?"):</em> "How do you prevent write journeys in that test from damaging staging or leaking real emails?" &rarr; Use isolated staging DBs with sandboxed email/storage mocks, tag synthetic records for cleanup, and verify teardown restores staging state.<br>
<em>Common mistake:</em> Thinking think time is only a "sleep to reduce RPS" instead of a key driver of concurrent session state and arrival smoothness.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>node chay/perf-2-3-kich-ban/01-homepage-only-vs-journey.mjs</code>. Compare Row <code>A</code> (Homepage only) vs Row <code>B</code> (Realistic Mix BEFORE) at the exact same <code>180 RPS</code>, and note how fast <code>GET /rooms</code> suffers collateral latency and errors before dropping back to <code>~7 ms</code> in Row <code>C</code> (AFTER).</li>
<li>Run <code>node chay/perf-2-3-kich-ban/02-parse-nginx-log-mix.mjs</code>, then open the generated <code>chay/perf-2-3-kich-ban/sample-nginx-peak.log</code> to inspect 5 raw lines. Verify why <code>GET /api/rooms/:id</code> vanished in BEFORE and rose to #1 (<code>39.6%</code>) in AFTER, along with the <code>p50</code> think time and top-20% room skew.</li>
<li>Run <code>node chay/perf-2-3-kich-ban/03-journey-think-time.mjs</code>. Compare <code>PkSess</code>, <code>Peak/100</code>, <code>MaxQ</code>, and <code>p99</code> across <code>A (Z=0)</code>, <code>B (Fixed lockstep)</code>, and <code>C (Jittered real)</code>.</li>
<li>Make sure you have <code>cong-cu/redis-tam.mjs</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>, then run <code>node chay/perf-2-3-kich-ban/04-data-variety-redis-cache.mjs</code>. Record <code>Hit%</code>, <code>RPS</code>, <code>p50</code>, <code>p95</code>, <code>p99</code>, <code>+Evict</code>, and <code>DBSIZE</code> across all 5 rows (<code>Constant</code>, <code>Uniform</code>, <code>Zipfian BEFORE index</code>, <code>Zipfian AFTER index</code>, and the warm <code>Constant</code> re-run <code>E</code>).</li>
<li>Open your <code>perf-log.md</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Project Milestone 0</a> and add a <strong>Realistic Scenario Blueprint</strong> for your LabFlow (or chosen capstone) project: list 5–6 normalized endpoints with target %, Read/Auth/Write class, one 4-step correlated user journey with jittered think time + Little&#39;s Law VU calculation, and your planned Zipfian vs. Uniform test-data strategy (marking whether ratios come from real logs or <code>[ASSUMED]</code>).</li>
</ol>
<p><strong>Done when:</strong> You have real outputs from all four scripts in <code>chay/perf-2-3-kich-ban/</code> on your own machine, can point to the exact bimodal gap in Demo 4 (on the authoring machine, Row <code>C</code> had <code>p50 = 0.67 ms</code> and <code>p95 = 3.23 ms</code>, while Row <code>D</code> dropped to <code>p50 = 0.16 ms</code> and <code>p95 = 0.31 ms</code> — confirm the same sharp <code>p95</code> collapse on your machine), and have saved your Realistic Scenario Blueprint into <code>perf-log.md</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">User journey</span><span class="v">A realistic multi-step sequence a real user performs (e.g., login &rarr; browse &rarr; search &rarr; write), rather than hammering a single stateless URL.</span></div>
<div class="kv"><span class="k">Traffic mix (Workload profile)</span><span class="v">The proportional breakdown of requests across normalized endpoints (and Read / Auth / Write share) extracted from peak-hour logs or analytics.</span></div>
<div class="kv"><span class="k">Route normalization</span><span class="v">Collapsing dynamic IDs and query values (<code>/api/rooms/142</code> &rarr; <code>/api/rooms/:id</code>) so log counts reflect true endpoint popularity.</span></div>
<div class="kv"><span class="k">Data correlation</span><span class="v">Extracting dynamic values from one step&#39;s response (auth token, <code>roomId</code>, CSRF token) and passing them into subsequent steps of the journey.</span></div>
<div class="kv"><span class="k">Think time (<code>Z</code>) vs. Pacing</span><span class="v">Think time is the human pause between steps inside a journey (ideally sampled from log-normal/real quantiles, or jittered to prevent lockstep); pacing is the target interval between consecutive iterations of a VU.</span></div>
<div class="kv"><span class="k">Zipfian distribution</span><span class="v">A skewed power-law pattern (similar to 80/20) where a small fraction of hot IDs receives most requests while a long tail hits cold records.</span></div>
<div class="kv"><span class="k">Cache busting</span><span class="v">Sending unique query strings or random/invalid IDs to force 0% cache hits and drive 100% of load directly into the backend database.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><strong>Never benchmark only the homepage:</strong> In Demo 1 at 180 RPS, <code>GET /</code> reported <code>2.0 ms OK_p95</code> and <code>0.0%</code> errors while a realistic 5-route mix saturated the shared 4-slot DB pool (<code>8.6%</code> errors, <code>407.1 ms OK_p95</code>, dragging even fast <code>GET /rooms</code> up to <code>382.6 ms</code>) — and fixing <code>GET /search</code> (<code>85 ms &rarr; 8 ms</code>) restored <code>0.0%</code> errors and <code>25.5 ms OK_p95</code>.</li>
<li><strong>Derive your traffic mix from peak-hour logs, never raw guesses:</strong> In Demo 2, filtering 35.3% noise (healthchecks, static assets, bot 404s) and normalizing dynamic IDs uncovered <code>GET /api/rooms/:id</code> as the true #1 endpoint (<code>39.6%</code>) alongside <code>81.3% READ / 13.3% AUTH / 5.4% WRITE</code> (separating login from true DB writes!), <code>p50 = 5 s</code> / <code>p95 = 12 s</code> think time, and <code>79.8%</code> top-20% room skew.</li>
<li><strong>Model stateful journeys with correlation, jitter/empirical think time, and Little&#39;s Law:</strong> Pass real tokens and extracted IDs across steps, size concurrent VUs with <code>L = &lambda; &times; W</code> (including think time) so Open-model k6 tests never hit <code>dropped_iterations &gt; 0</code>, avoid <code>Z = 0</code> (Demo 3: only <code>3</code> active sessions vs <code>30</code> real users), and break fixed lockstep waves (Demo 3: cutting fake <code>p99</code> from <code>138.8 ms &rarr; 31.4 ms</code> and <code>MaxQ</code> from <code>26 &rarr; 4</code>).</li>
<li><strong>Use Zipfian data for baseline and Uniform random for worst-case floor (separating cold vs. warm cache):</strong> In Demo 4 (real Redis 8.2.2 + 120,000-row SQLite, closed <code>c=4</code> relative comparison), Constant <code>id=1</code> hid a missing index behind <code>100.0%</code> cache hits (<code>0.43 ms p95</code>, <code>0.18 ms</code> when re-run warm in Row <code>E</code>), Uniform random thrashed the <code>DBSIZE = 176</code> LRU cache (<code>18.3%</code> hit, <code>+391</code> evictions), Zipfian exposed realistic bimodal latency (<code>76.5%</code> hit, <code>0.67 ms p50</code> vs <code>3.23 ms p95</code>), and adding a real SQLite index collapsed Zipfian <code>p95</code> 10.4&times; to <code>0.31 ms</code>.</li>
<li><strong>Isolate test accounts and external side effects:</strong> Use a pool of synthetic accounts (never one shared user) and sandboxed email/storage mocks so write journeys cannot pollute production buckets or email real/fake addresses.</li>
<li>Next in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Lesson 2.4 — Pass/fail criteria from SLOs</a> (when it launches): turning your realistic scenario measurements into strict pass/fail gates written <em>before</em> you press Run.</li>
</ul>

<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Official Documentation</span><span class="lc-sub">Reference for scenarios, groups, tags, SharedArray test data, and per-endpoint thresholds.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🟥</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Details on maxmemory, allkeys-lru eviction, INFO stats (keyspace_hits, keyspace_misses, evicted_keys), and cache sizing.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Why per-endpoint latency percentiles and saturation matter when mixed workloads share backend resources.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">💬</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages</span><span class="lc-sub">Real-world production case showing how extreme hot-partition skew impacts tail latency and why request coalescing + storage architecture matter.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem of Database Outage of January 31, 2017</span><span class="lc-sub">Official postmortem documenting how unexpected spam traffic caused database replication lag prior to the recovery incident.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected — Reliability Pillar</span><span class="lc-sub">Guidance on testing with realistic production traffic patterns, isolating test environments, and protecting backends from cache-bypass floods.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.3 · Các loại test và mô hình tải</span>
<h2>Kịch bản thực tế: hành trình người dùng, thời gian nghĩ, dữ liệu đa dạng — đừng chỉ đo trang chủ</h2>
<p class="lead">Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-1-loai-test">Bài 2.1</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Bài 2.2</a>, bạn đã biết chọn đúng loại bài test và mô hình tải mở (Open). Nhưng ngay cả một bài test mở chuẩn chỉnh vẫn sẽ <strong>nói dối bạn</strong> nếu nó bắn <strong>sai loại lưu lượng</strong>: chỉ bắn vào trang chủ <code>GET /</code> đã được cache, lặp đi lặp lại đúng một mã phòng <code>id=1</code> để tạo tỉ lệ trúng cache Redis 100% giả, hay bỏ sạch thời gian nghĩ khiến 3 con bot đóng giả 30 người thật. Học xong bài này, bạn sẽ tự tay chạy 4 demo trên LabFlow để chứng minh đo mỗi trang chủ giấu gọn vụ nghẽn connection pool chung ra sao, rút tỉ lệ endpoint · thời gian nghĩ · độ lệch mã phòng từ log Nginx thật, đo tác động của thời gian nghĩ cố định vs ngẫu nhiên trong hành trình 4 bước, và đo trực tiếp trên <strong>Redis 8 thật + SQLite 120.000 dòng</strong> qua ba kiểu dữ liệu (cố định, đều ngẫu nhiên, và phân phối Zipf 80/20).</p>

<h3>1. Đừng chỉ đo trang chủ: vì sao <code>GET /</code> giấu sạch nút thắt thật (Demo 1)</h3>
<p>Quay lại liên tưởng <strong>quán phở giờ trưa</strong>. Chỉ đo trang chủ <code>GET /</code> giống như đứng ngoài vỉa hè bấm giờ xem nhân viên phát tờ thực đơn ép nhựa nhanh tới đâu: <em>"180 tờ mỗi giây, 2 ms một tờ, 0 lỗi — quán này cân cả phố!"</em> Trong khi đó bạn chẳng hề kiểm tra chuyện gì xảy ra khi khách thật bước vào quán, xuất trình thẻ sinh viên ở quầy để xác nhận suất ăn (<code>POST /api/auth/login</code>), hỏi nhân viên còn món nào (<code>GET /api/rooms/search</code>), rồi gọi bát phở tuỳ chọn và thanh toán (<code>POST /api/bookings</code>).</p>
<p>Lỗi này xuất hiện dày đặc ở đồ án nhóm và cả lúc mới đi thực tập: sinh viên chạy <code>ab</code> bắn thẳng <code>http://127.0.0.1:3000/</code>, thấy <em>"3.000 RPS, p95 = 2 ms"</em> liền dán vào slide thuyết trình — tới hôm bảo vệ đồ án, 30 bạn cùng đăng nhập, tìm phòng và gửi đơn đặt cùng lúc thì hệ thống đứng hình! Lý do rất đơn giản: <code>GET /</code> thường là HTML tĩnh hoặc đã nằm gọn trong cache của CDN/Nginx/RAM, không hề đụng tới tầng xác thực (băm mật khẩu tốn CPU) hay connection pool hữu hạn của PostgreSQL.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Trang chủ <code>GET /</code></span><span class="lz-v">Trả thẳng từ biên Cloudflare, cache Nginx hoặc bộ đệm HTML trong RAM (~1–2 ms). Đụng <strong>0 kết nối CSDL</strong>, <strong>0 phép băm mật khẩu</strong>, <strong>0 khoá dòng</strong>.</span></div>
<div class="lz-layer"><span class="lz-k">Đăng nhập <code>POST /api/auth/login</code></span><span class="lz-v">Chạy thuật toán băm cố tình tốn CPU (<code>scrypt</code> / <code>bcrypt</code> / Argon2), kiểm tra tài khoản và tạo phiên/token.</span></div>
<div class="lz-layer"><span class="lz-k">Xem &amp; Tìm <code>GET /api/rooms*</code></span><span class="lz-v">Đi qua Redis hoặc pool đọc PostgreSQL; câu tìm kiếm thiếu index giữ suất kết nối hàng chục mili-giây và bóp nghẹt cả các câu đọc nhanh dùng chung pool.</span></div>
<div class="lz-layer"><span class="lz-k">Ghi <code>POST /api/bookings</code></span><span class="lz-v">Chiếm suất pool CSDL + giao dịch (transaction) + khoá dòng, kiểm trùng lịch, ghi nhật ký giao dịch WAL (Write-Ahead Log) và xoá cache cũ của phòng đó.</span></div>
</div>

<div class="note-ct"><strong>Kiến trúc thật của cuongthai.com:</strong> Khách truy cập đi qua Cloudflare &rarr; Nginx &rarr; Docker Compose trên một VPS 6 GB RAM (Next.js + Express + PostgreSQL qua Prisma + Redis). Trang tĩnh và các tuyến đã cache gần như không chạm tới Express hay PostgreSQL, còn feed động, thao tác ghi có xác thực và route nặng lại chia nhau chính RAM và connection pool của VPS đó. Nhớ lại cả sự cố thật ngày <strong>02/07/2026</strong> của cuongthai.com: bản build dựng dở thiếu route <code>/api/v1/gifs</code> (trả <code>404</code>) — nếu chỉ kiểm mỗi trang chủ <code>GET /</code> thì sẽ không bao giờ phát hiện route động bị vỡ, đó là lý do cuongthai.com đặt smoke-test kiểm nhiều route cốt lõi sau mỗi lần deploy.</div>

<p>Hãy chứng minh tận mắt bằng <code>chay/perf-2-3-kich-ban/01-homepage-only-vs-journey.mjs</code>. Ta bật một tiến trình server LabFlow riêng (<code>127.0.0.1:19721</code>) có pool CSDL 4 suất (<code>POOL = 4</code>, hàng đợi <code>MAX_QUEUE = 40</code>, timeout hàng đợi <code>400 ms</code>) phục vụ 5 route: <code>GET /</code> trả từ RAM, <code>POST /api/auth/login</code> chạy <code>crypto.scrypt</code> bất đồng bộ thật, <code>GET /api/rooms</code> nhanh (<code>5 ms</code>), <code>GET /api/rooms/search</code> chậm do thiếu index (<code>85 ms</code> TRƯỚC &rarr; <code>8 ms</code> SAU), và <code>POST /api/bookings</code> ghi giao dịch (<code>24 ms</code>). Lưu ý đây là mô phỏng nén thời gian 2,0 giây theo mô hình mở (<code>180 RPS</code>) dùng <code>setTimeout</code> cho thời gian CSDL (kèm <code>crypto.scrypt</code> thật) để phơi bày cơ chế tranh chấp pool chung ngay trên máy cá nhân:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-2-3-kich-ban/01-homepage-only-vs-journey.mjs (tỉ lệ endpoint ở mô hình mở 180 RPS)</span>
function pickRoute(u, homepageOnly) {
  if (homepageOnly) return { key: &#39;GET /&#39;, method: &#39;GET&#39;, path: &#39;/&#39; };
  <span class="tok-comment">// Tỉ lệ thực tế: 15% /, 10% đăng nhập, 35% danh sách, 25% tìm kiếm, 15% ghi đặt phòng</span>
  if (u &lt; 0.15) return { key: &#39;GET /&#39;, method: &#39;GET&#39;, path: &#39;/&#39; };
  if (u &lt; 0.25) return { key: &#39;POST /login&#39;, method: &#39;POST&#39;, path: &#39;/api/auth/login&#39; };
  if (u &lt; 0.60) return { key: &#39;GET /rooms&#39;, method: &#39;GET&#39;, path: &#39;/api/rooms&#39; };
  if (u &lt; 0.85) return { key: &#39;GET /search&#39;, method: &#39;GET&#39;, path: &#39;/api/rooms/search?q=lab&#39; };
  return { key: &#39;POST /book&#39;, method: &#39;POST&#39;, path: &#39;/api/bookings&#39; };
}</code></pre>

<p>Chạy Demo 1 trên máy bạn:</p>
<pre><code class="language-bash">node chay/perf-2-3-kich-ban/01-homepage-only-vs-journey.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v26.8.1, server tiến trình con riêng trên <code>127.0.0.1:19721</code>, mô hình mở 180 RPS &times; 2,0 s, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Server 127.0.0.1:19721 (separate process)
Open arrival rate: 180 RPS x 2.0s (360 reqs) | DB POOL=4, MAX_QUEUE=40 | Single run — numbers on your machine will differ

Scenario                             | Reqs |    RPS |   Err% |  OK_p50 |  OK_p95 |  OK_p99 | MaxQ
-------------------------------------+------+--------+--------+---------+---------+---------+-----
A. Homepage ONLY (100% GET /)        |  360 |  180.2 |   0.0% |    0.9ms |    2.0ms |    2.3ms |    0
B. Realistic Mix BEFORE (search 85m) |  360 |  158.9 |   8.6% |  170.5ms |  407.1ms |  472.5ms |   40
C. Realistic Mix AFTER (search 8ms)  |  360 |  178.3 |   0.0% |    7.4ms |   25.5ms |   26.4ms |    1

Per-endpoint breakdown (B. BEFORE vs C. AFTER at same 180 RPS realistic mix):
Route        | BEFORE p95 | BEFORE Err | AFTER p95 | AFTER Err
-------------+------------+------------+-----------+----------
GET /        |      1.7ms |       0/60 |     1.7ms |      0/60
POST /login  |    385.2ms |       1/28 |    19.5ms |      0/28
GET /rooms   |    382.6ms |     15/118 |     7.3ms |     0/118
GET /search  |    472.5ms |       8/86 |    10.9ms |      0/86
POST /book   |    395.6ms |       7/68 |    26.4ms |      0/68</div>
<p><em>Chú giải cột:</em> <code>Reqs</code> = tổng request phát đi; <code>RPS</code> = số request hoàn tất chia tổng thời gian chạy (dòng <code>B</code> thấp hơn 180 do cộng thời gian xả hàng đợi cuối); <code>Err%</code> = tỉ lệ phản hồi khác 200 (<code>503</code>/<code>504</code>); <code>OK_p50/p95/p99</code> = phân vị độ trễ của các lượt 200; <code>MaxQ</code> = độ dài đỉnh của hàng đợi chờ pool CSDL.</p>

<p>Hãy đọc kỹ bảng tách từng endpoint phía dưới — nó cho bạn <strong>ba bài học đắt giá</strong>:</p>
<ol>
<li><strong>Chỉ đo trang chủ bỏ lọt hoàn toàn sự cố (<code>A</code> vs <code>B</code>):</strong> Ở đúng cùng nhịp <code>180 RPS</code>, dòng <code>A</code> đẹp như mơ: <code>0,0%</code> lỗi, <code>2,0 ms OK_p95</code>, <code>MaxQ = 0</code>. Chuyển sang hỗn hợp thực tế (dòng <code>B</code>), thời gian giữ pool trung bình mỗi request là <code>0,10&times;5 + 0,35&times;5 + 0,25&times;85 + 0,15&times;24 = 27,1 ms</code> &rArr; công suất pool chỉ còn <code>4 / 0,0271 &approx; 148 RPS &lt; 180 RPS</code>: hàng đợi đụng trần <code>MaxQ = 40</code>, <code>OK_p95</code> vọt <strong>203 lần</strong> (<code>2,0 &rarr; 407,1 ms</code>) và <strong><code>8,6%</code> request lỗi</strong>!</li>
<li><strong>Hiệu ứng vạ lây liên endpoint (dùng chung pool):</strong> Bản thân <code>GET /rooms</code> là truy vấn rất nhanh (<code>5 ms</code>), nhưng khi chạy chung hỗn hợp, <code>GET /search</code> chiếm kín 4 suất pool nên kéo <strong><code>GET /rooms</code> lên <code>382,6 ms p95</code> kèm <code>15/118</code> lỗi (12,7%)</strong> — trong khi <code>GET /</code> vẫn tỉnh bơ ở <code>1,7 ms</code> và <code>0/60</code> lỗi! Nếu bạn chỉ đo từng endpoint lẻ, bạn cũng không bao giờ thấy vụ vạ lây này.</li>
<li><strong>Đo trước &rarr; sửa &rarr; đo lại (<code>B</code> &rarr; <code>C</code>):</strong> Khi tối ưu <code>GET /search</code> từ <code>85 ms &rarr; 8 ms</code> rồi bắn lại đúng hỗn hợp 180 RPS, lỗi giảm từ <code>8,6% &rarr; 0,0%</code>, <code>OK_p95</code> chung tụt <strong>16 lần</strong> (<code>407,1 &rarr; 25,5 ms</code>) và <code>GET /rooms</code> lập tức khoẻ lại (<code>382,6 &rarr; 7,3 ms</code>, <code>0/118</code> lỗi).</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đo riêng từng endpoint rồi kết luận "mỗi đường đạt chuẩn thì cả hệ thống đạt chuẩn".</strong> Các endpoint không sống ở những hành tinh riêng: chúng dùng chung connection pool PostgreSQL, vòng lặp sự kiện (event loop) Node.js, Redis và CPU/RAM VPS. Một endpoint tìm kiếm hay xuất báo cáo chậm dù chỉ chiếm 15–25% lưu lượng vẫn có thể làm chết đói toàn bộ các endpoint đọc/ghi nhanh dùng chung pool (như <code>GET /rooms</code> ở Demo 1). Luôn chạy <strong>kịch bản trộn hỗn hợp (traffic mix)</strong> và tách bảng <code>p95</code>/lỗi theo <strong>từng endpoint</strong>, đừng gộp thành một con số chung duy nhất.</p></div>

<h3>2. Rút tỉ lệ endpoint, thời gian nghĩ và độ lệch dữ liệu từ log Nginx / analytics (Demo 2)</h3>
<p>Câu hỏi tự nhiên tiếp theo là: <em>"Biết là phải trộn nhiều endpoint rồi, nhưng tỉ lệ 39,6% xem chi tiết · 13,6% tìm kiếm · 5,4% đặt phòng lấy ở đâu ra — chẳng lẽ ngồi đoán?"</em> <strong>Đừng bao giờ đoán khi log production đã ghi sẵn câu trả lời.</strong></p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-10-2-nginx-access-error">Log từ A đến Z 10.2 — Đọc access và error log của nginx</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-2-3-awk-sort-uniq">Log từ A đến Z 2.3 — awk, sort, uniq -c</a> và <a href="/courses/nginx/learn?lessonSlug=nginx-10-1-log-mac-dinh-bo-sot">Nginx 10.1 — Định dạng log mặc định bỏ sót cái gì</a>: các bài đó đã dạy từng trường của access log, <code>$request_time</code> và lệnh đếm cơ bản. Ở đây ta đi sâu hơn: biến log giờ cao điểm thành <strong>hồ sơ tải (workload profile)</strong> hoàn chỉnh cho bài load test — gồm tỉ lệ endpoint đã chuẩn hoá, tỉ lệ đọc/ghi, phân vị thời gian nghĩ trong phiên và độ lệch mã phòng nóng/lạnh.</p></div>

<p>Vì sao không thể cứ gõ <code>sort | uniq -c</code> lên URL thô trong log Nginx rồi dán Top 5 vào kịch bản tải? Vì log thô giấu <strong>bốn cái bẫy im lặng</strong>:</p>
<ul>
<li><strong>Bẫy 1 — Trung bình cả ngày 24 giờ xoá sạch giờ cao điểm:</strong> Lúc 03:00 sáng phần lớn log là bot và healthcheck. Lúc 07:00 sáng (mở đăng ký phòng lab), lượng đăng nhập và ghi đặt phòng tăng vọt. Luôn cắt đúng <strong>cửa sổ 10–60 phút giờ cao điểm nhất</strong>.</li>
<li><strong>Bẫy 2 — Tệp tĩnh, healthcheck và bot quét làm sai lệch tỉ lệ:</strong> Các dòng <code>/api/health</code>, <code>/favicon.ico</code>, <code>/static/*.js</code> và bot quét 404 (<code>/.env</code>, <code>/wp-login.php</code>) dễ chiếm 30–50% số dòng log dù không hề chạy vào logic backend (và tệp tĩnh ngoài đời đã có CDN/Cloudflare chắn).</li>
<li><strong>Bẫy 3 — Không chuẩn hoá đường dẫn động (route normalization) làm endpoint đông nhất "bốc hơi":</strong> <code>GET /api/rooms/1</code>, <code>GET /api/rooms/2</code>, …, <code>GET /api/rooms/200</code> bị tách thành 200 dòng nhỏ xíu! Nếu không gom mã số/UUID về mẫu <code>/api/rooms/:id</code> và bỏ phần tham số truy vấn (<code>?q=...</code>), endpoint đông khách nhất của bạn sẽ biến mất khỏi Top 10!</li>
<li><strong>Bẫy 4 — Quên rút thời gian nghĩ và độ lệch khoá (data skew):</strong> Chỉ đếm tỉ lệ endpoint chưa đủ — bạn cần biết thêm <em>người dùng dừng bao lâu giữa hai cú bấm</em> (thời gian nghĩ — <em>think time</em>) và <em>độ lệch truy cập mã phòng</em> (top 20% phòng nóng hút bao nhiêu phần trăm lượt xem).</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Cắt khung giờ đỉnh</span><span class="lz-d">Lấy 15–60 phút giờ đông nhất (vd 07:00–07:10 mở đăng ký), tuyệt đối không lấy trung bình 24 giờ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Lọc nhiễu</span><span class="lz-d">Loại <code>/api/health</code>, tệp tĩnh đã qua CDN và bot quét 404 (<code>/.env</code>, <code>/wp-login.php</code>).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chuẩn hoá mẫu route</span><span class="lz-d">Gom ID động &amp; query string: <code>/api/rooms/142</code> &rarr; <code>/api/rooms/:id</code>; tách riêng phương thức HTTP.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Rút thời gian nghĩ</span><span class="lz-d">Gom theo mã phiên (<code>sid</code>), tính khoảng cách giữa 2 request liên tiếp (&le;60 s) &rArr; <code>p25/p50/p75/p95</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Đo độ lệch dữ liệu</span><span class="lz-d">Đếm lượt theo từng ID để xem top 20% ID nóng có hút ~70–85% lưu lượng không (cơ sở cho phân phối Zipf ở Demo 4!).</span></div>
</div>

<p>Hãy chạy đúng đường ống 5 bước này trên tệp log giờ cao điểm 2.553 dòng trong <code>chay/perf-2-3-kich-ban/02-parse-nginx-log-mix.mjs</code> (xử lý tệp thuần Node, chạy không cần mạng):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-2-3-kich-ban/02-parse-nginx-log-mix.mjs (chuẩn hoá route, phân loại &amp; lọc nhiễu)</span>
function normalizeRoute(method, rawUrl) {
  const [pathname] = rawUrl.split(&#39;?&#39;);
  const norm = pathname
    .replace(/^&#92;/api&#92;/rooms&#92;/&#92;d+$/, &#39;/api/rooms/:id&#39;)
    .replace(/^&#92;/api&#92;/bookings&#92;/&#92;d+$/, &#39;/api/bookings/:id&#39;);
  return &#96;&#36;{method} &#36;{norm}&#96;;
}

function classifyRoute(method, routeKey) {
  if (routeKey.includes(&#39;/api/auth/&#39;)) return &#39;AUTH&#39;; <span class="tok-comment">// tách đăng nhập khỏi thao tác ghi CSDL thật!</span>
  if (method !== &#39;GET&#39;) return &#39;WRITE&#39;;
  return &#39;READ&#39;;
}

function isNoise(rawUrl, status, ua) {
  const [p] = rawUrl.split(&#39;?&#39;);
  if (p === &#39;/api/health&#39; || p === &#39;/favicon.ico&#39; || p.startsWith(&#39;/static/&#39;)) return true;
  if (status === 404 &amp;&amp; (p.includes(&#39;.env&#39;) || p.includes(&#39;wp-login&#39;) || p.includes(&#39;phpmyadmin&#39;))) return true;
  if (ua.includes(&#39;kube-probe&#39;)) return true;
  return false;
}</code></pre>

<p>Chạy Demo 2 trên máy bạn:</p>
<pre><code class="language-bash">node chay/perf-2-3-kich-ban/02-parse-nginx-log-mix.mjs</code></pre>

<p>Kết quả chạy thật trên máy soạn (macOS arm64, Node v26.8.1, phân tích tệp log mẫu sinh tất định <code>chay/perf-2-3-kich-ban/sample-nginx-peak.log</code>):</p>
<div class="out">Parsed 2553 lines from sample-nginx-peak.log (10-min peak window)
Filtered noise (healthchecks + static + bot 404s): 900 lines (35.3%)
Real user traffic kept for workload profile:       1653 lines

=== BEFORE (Naive Top 6 raw URLs — NO filtering, NO ID normalization) ===
   300 (11.8%)  GET /api/health
   220 ( 8.6%)  POST /api/auth/login
   220 ( 8.6%)  GET /api/rooms?page=1
   160 ( 6.3%)  GET /static/app.js
   160 ( 6.3%)  GET /static/main.css
   160 ( 6.3%)  GET /favicon.ico
  -&gt; Notice: /api/health, /static/* dominate; /api/rooms/:id split across 200 IDs vanishes!

=== AFTER (Cleaned &amp; Normalized Endpoint Mix for Load Test) ===
Route Template             | Reqs | Share% | Class |   p50 |   p95
---------------------------+------+--------+-------+-------+------
GET /api/rooms/:id         |  655 |  39.6% | READ  |  11ms |  54ms
GET /api/rooms/search      |  224 |  13.6% | READ  |  74ms |  98ms
POST /api/auth/login       |  220 |  13.3% | AUTH  |  47ms |  59ms
GET /api/rooms             |  220 |  13.3% | READ  |  20ms |  26ms
GET /                      |  156 |   9.4% | READ  |   6ms |   9ms
POST /api/bookings         |   89 |   5.4% | WRITE |  49ms |  63ms
GET /api/bookings/me       |   89 |   5.4% | READ  |  16ms |  21ms

Traffic class split: 81.3% READ / 13.3% AUTH / 5.4% WRITE
Within-session think time (1433 transitions): p25=3s | p50=5s | p75=8s | p95=12s
Room ID skew (/api/rooms/:id, 655 hits across 132 unique IDs): Top 20% (40 rooms) = 79.8% of hits (Hot #1: room/1 = 132 hits)</div>

<p>Nhìn sự đảo ngược giữa <strong>BEFORE</strong> và <strong>AFTER</strong>: khi đếm ngây thơ, <code>GET /api/health</code>, <code>/static/*</code> và <code>/favicon.ico</code> chiếm tới 4/6 vị trí đầu, còn <code>GET /api/rooms/:id</code> mất tích hoàn toàn! Sau khi lọc bỏ 35,3% nhiễu và chuẩn hoá mẫu route, ta có ngay <strong>bản thiết kế kịch bản dựa trên bằng chứng</strong>: <code>GET /api/rooms/:id</code> mới là số 1 (<strong>39,6%</strong> — nhìn luôn độ trễ hai đỉnh của cả route trên toàn bộ 655 lượt gọi: <code>p50 = 11 ms</code> so với <code>p95 = 54 ms</code>; cả hai phân vị đều tính trên toàn bộ route chứ không phải riêng từng nhóm, còn phần đuôi <code>54 ms</code> chủ yếu đến từ các phòng lạnh trượt cache — muốn kiểm chứng chính xác, bạn có thể tách riêng nhóm phòng nóng và phòng lạnh ra đo!), trang chủ <code>GET /</code> chỉ chiếm <strong>9,4%</strong>, phần ghi CSDL thật (<code>POST /api/bookings</code>) chỉ chiếm <strong>5,4%</strong> còn đăng nhập (<code>POST /api/auth/login</code>, <strong>13,3%</strong>) phải tách riêng thành nhóm <strong><code>AUTH</code></strong> (nếu gộp login vào <code>WRITE</code> sẽ đội tỉ lệ ghi lên 18,7% và làm kịch bản k6 chia sai độ nặng đường ghi!), phần đọc chiếm <strong>81,3%</strong>, thời gian nghĩ trong phiên có trung vị <strong><code>p50 = 5 giây</code> (<code>p25–p75 = 3–8 giây</code>, <code>p95 = 12 giây</code>)</strong>, và top 20% phòng nóng hút tới <strong>79,8%</strong> tổng lượt xem! Lưu ý thêm: nếu có công cụ phân tích trang web (analytics như GA4/Plausible/Cloudflare — sẽ học ở khoá <a href="/courses/seo-analytics">SEO &amp; Analytics for the Web</a> khi khoá mở), hãy đối chiếu phễu trang frontend với access log Nginx vì analytics hay bỏ sót app di động/API, còn log Nginx ghi đủ từng HTTP request vào VPS.</p>

<h3>3. Hành trình người dùng nhiều bước, nối dữ liệu và thời gian nghĩ thực tế (Demo 3)</h3>
<p>Người dùng thật không bắn từng HTTP request rời rạc. Họ đi theo <strong>hành trình người dùng (user journey)</strong> có trạng thái: <em>Đăng nhập &rarr; xem danh sách &rarr; tìm kiếm &rarr; đặt phòng</em>. (Nếu bạn đã học kiểm thử luồng đầu-cuối ở <a href="/courses/testing/learn?lessonSlug=tst-7-2-luong">Testing 7.2 — Test luồng người dùng thật</a>, hành trình trong load test mô phỏng đúng chuỗi bước đó — nhưng ở cấp độ HTTP cho hàng trăm phiên song song thay vì mở trình duyệt nặng.) Hai yếu tố quyết định độ chân thực của hành trình:</p>
<ol>
<li><strong>Nối dữ liệu giữa các bước (data correlation):</strong> Bước 1 (<code>POST /api/auth/login</code>) trả về token phiên/JWT thật. Bước 2 (<code>GET /api/rooms</code>) phải gắn header <code>Authorization: Bearer &lt;token&gt;</code> đó (quên gắn là server trả <code>401 Unauthorized</code> cực nhanh — lỗi kinh điển làm kết quả test xanh giả!). Bước 3 (<code>GET /api/rooms/search</code>) trả về mã phòng trống <code>roomId</code>, và Bước 4 (<code>POST /api/bookings?roomId=...</code>) dùng đúng token và <code>roomId</code> vừa nhận để ghi đặt phòng.</li>
<li><strong>Thời gian nghĩ ngẫu nhiên có dao động (jittered think time <code>Z</code>):</strong> Con người dừng 3–10 giây để đọc màn hình giữa hai cú bấm. Xem chuyện gì xảy ra khi chọn sai thời gian nghĩ dù giữ gần như nguyên tốc độ RPS (~150 RPS):
  <ul>
    <li><strong><code>Z = 0</code> (vòng lặp kiểu robot, không nghỉ):</strong> Chỉ cần <strong>3 VU (người dùng ảo)</strong> chạy dồn dập là tạo ra ~175 RPS — tức số <strong>phiên đăng nhập hoạt động đồng thời ít hơn 10 lần</strong> so với 30 người thật! Bạn bỏ lọt hoàn toàn chuyện phình RAM bảng phiên, tải tra cứu phiên Redis, số lượng socket keep-alive mở cùng lúc và giới hạn tốc độ theo người dùng.</li>
    <li><strong>Thời gian nghĩ cố định đồng bộ (fixed lockstep — mọi VU ngủ đúng <code>180 ms</code>, xuất phát cùng lúc):</strong> Cả 30 VU tỉnh dậy ở đúng cùng một mili-giây, tạo sóng xung kích đồng bộ giả (<em>fake lockstep burst</em>), tự đẻ ra hàng đợi khổng lồ và <code>p99</code> xấu giả mà người thật không bao giờ tạo ra!</li>
    <li><strong>Khởi động lệch pha + thời gian nghĩ có nhiễu ngẫu nhiên (jittered <code>0,4Z</code> tới <code>1,6Z</code>, cùng trung bình <code>Z</code>):</strong> Vừa giữ nguyên <strong>30 phiên hoạt động đồng thời sát thực tế</strong>, vừa phá vỡ sóng đồng bộ giả!</li>
  </ul>
</li>
</ol>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">POST /api/auth/login &rarr; rút <code>token</code></div><div class="lz-nsub">Đăng nhập bằng tài khoản test riêng <code>stu_idx</code> một lần mỗi phiên (không đăng nhập lặp lại ở mọi request!). Nghỉ think time ngẫu nhiên <code>Z</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">GET /api/rooms (kèm Bearer <code>token</code>)</div><div class="lz-nsub">Xem danh sách phòng bằng token vừa rút; kiểm tra HTTP 200 (không bao giờ bỏ qua 401!). Nghỉ think time ngẫu nhiên <code>Z</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">GET /api/rooms/search?q=... &rarr; rút <code>roomId</code></div><div class="lz-nsub">Chạy truy vấn tìm kiếm động và trích mã phòng trống <code>roomId</code> từ JSON trả về. Nghỉ think time ngẫu nhiên <code>Z</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">POST /api/bookings?roomId=<code>roomId</code> (kèm Bearer <code>token</code>)</div><div class="lz-nsub">Gửi thao tác ghi có xác thực với đúng <code>roomId</code> và <code>token</code>; kiểm tra HTTP 201 rồi đăng xuất / dọn phiên.</div></div></div>
</div>

<p>Chạy kiểm chứng cả ba kiểu thời gian nghĩ trong <code>chay/perf-2-3-kich-ban/03-journey-think-time.mjs</code> trên server LabFlow có lưu phiên thật (<code>127.0.0.1:19723</code>, tiến trình con riêng, <code>POOL = 4</code>, bắt buộc xác thực <code>Bearer token</code> từ Bước 2 tới Bước 4; nén thời gian nghĩ trung bình còn <code>180 ms</code> trong cửa sổ 2,2 giây để chạy nhanh trên máy cá nhân):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-2-3-kich-ban/03-journey-think-time.mjs (nối dữ liệu + thời gian nghĩ có jitter)</span>
async function pause() {
  if (thinkMode === &#39;none&#39;) return;
  if (thinkMode === &#39;fixed&#39;) {
    await sleep(thinkMs);
  } else {
    <span class="tok-comment">// Thời gian nghĩ ngẫu nhiên [0.4Z, 1.6Z] -&gt; cùng trung bình Z, phá sóng đồng bộ!</span>
    await sleep(thinkMs * (0.4 + rand() * 1.2));
  }
}

<span class="tok-comment">// Bên trong hành trình mỗi VU: rút token ở Bước 1, rút roomId ở Bước 3, đặt phòng ở Bước 4</span>
const r1 = await httpReq(&#39;POST&#39;, &#96;/api/auth/login?user=stu_&#36;{idx}&#96;);
const { token } = JSON.parse(r1.body);
await pause();
await httpReq(&#39;GET&#39;, &#39;/api/rooms&#39;, token);
await pause();
const r3 = await httpReq(&#39;GET&#39;, &#39;/api/rooms/search?q=oscilloscope&#39;, token);
const { roomId } = JSON.parse(r3.body);
await pause();
await httpReq(&#39;POST&#39;, &#96;/api/bookings?roomId=&#36;{roomId}&#96;, token);</code></pre>

<p>Chạy Demo 3 trên máy bạn:</p>
<pre><code class="language-bash">node chay/perf-2-3-kich-ban/03-journey-think-time.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v26.8.1, server tiến trình con riêng trên <code>127.0.0.1:19723</code>, cửa sổ nén 2,2 s, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Server 127.0.0.1:19723 (separate process)
4-step stateful journey: POST /login -&gt; GET /rooms -&gt; GET /search -&gt; POST /bookings (POOL=4, ~250 RPS cap)
Target ~140-160 RPS across 3 think-time configs (2.2s window) | Single run — numbers on your machine will differ

Think-Time Config                    | Reqs |   RPS | Peak/100 |   p50 |   p95 |   p99 | MaxQ | PkSess
-------------------------------------+------+-------+----------+-------+-------+-------+------+-------
A. Z=0 robotic (3 VUs, no pause)     |  393 | 177.4 |       21 |  16.9ms |  20.6ms |  21.0ms |    0 |      3
B. Fixed Z=180ms lockstep (30 VUs)   |  360 | 154.0 |       30 |  17.5ms |  60.6ms | 138.8ms |   26 |     30
C. Jittered Z=180ms real (30 VUs)    |  355 | 146.1 |       22 |  17.9ms |  24.0ms |  31.4ms |    4 |     30</div>
<p><em>Chú giải cột:</em> <code>Peak/100</code> = số request lớn nhất phát ra trong một cửa sổ trượt 100 ms; <code>MaxQ</code> = độ dài hàng đợi cực đại; <code>PkSess</code> = số phiên đăng nhập tồn tại đồng thời nhiều nhất trong bộ nhớ server.</p>

<p>So ba dòng <code>A</code>, <code>B</code>, <code>C</code> ở cùng vùng tải ~146–177 RPS:</p>
<ul>
<li><strong>Dòng <code>A</code> (<code>Z = 0</code> kiểu robot):</strong> Đạt <code>177,4 RPS</code>, <code>MaxQ = 0</code>, <code>p99 = 21,0 ms</code> — nhưng nhìn cột ngoài cùng bên phải: <strong><code>PkSess = 3</code></strong>! Chỉ có đúng 3 phiên tồn tại cùng lúc. Nếu bảng phiên, số kết nối WebSocket hay bộ nhớ phiên Redis của bạn bắt đầu nghẽn ở 10.000 phiên đồng thời, bài test <code>Z = 0</code> với 50 VU sẽ không bao giờ chạm tới ngưỡng đó!</li>
<li><strong>Dòng <code>B</code> (<code>Z = 180 ms</code> cố định đồng bộ, 30 VU xuất phát cùng lúc):</strong> Có đủ <code>PkSess = 30</code>, nhưng vì 30 VU cùng ngủ đúng <code>180 ms</code> rồi thức dậy cùng lúc, chúng đập thành sóng đồng bộ (<code>Peak/100 = 30</code>!), đẩy <code>MaxQ</code> lên <strong><code>26</code></strong> và bịa ra một <strong><code>p99</code> xấu gấp 4,4 lần (<code>138,8 ms</code> so với <code>31,4 ms</code>)</strong>!</li>
<li><strong>Dòng <code>C</code> (Khởi động lệch pha + <code>Z = 180 ms</code> có jitter ngẫu nhiên, 30 VU):</strong> Vừa giữ nguyên <strong><code>PkSess = 30</code></strong> phiên đồng thời thật, vừa dẹp sạch sóng đồng bộ giả (<code>Peak/100 = 22</code>, <code>MaxQ = 4</code>, <code>p95 = 24,0 ms</code>, <code>p99 = 31,4 ms</code>). Lưu ý kết nối với <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Bài 2.2</a>: với API công khai trên k6, hãy kết hợp <strong>executor mô hình mở (<code>*-arrival-rate</code>)</strong> để khởi tạo hành trình mới theo nhịp <code>&lambda;</code> cùng với <strong>thời gian nghĩ có jitter</strong> giữa các bước bên trong hành trình!</li>
</ul>

<div class="callout ok"><p><strong>Tính số VU bằng định luật Little cho phiên (kèm phân biệt Think time vs Pacing &amp; phân bố thật):</strong></p>
<ul>
<li><strong>Định luật Little cho phiên người dùng (<code>L = &lambda; &times; W</code>):</strong> Nối lại với <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Bài 1.2 — Thông lượng, độ đồng thời và định luật Little</a>. Với hành trình nhiều bước, số phiên/VU đồng thời cần có bằng tốc độ xuất hiện phiên mới <code>&lambda;</code> (phiên/giây) nhân với tổng thời gian trọn một phiên <code>W</code> (<strong>có tính đủ cả thời gian nghĩ</strong> lẫn độ trễ HTTP). <em>Ví dụ cụ thể:</em> nếu mỗi giây có <code>&lambda; = 80</code> phiên mới và mỗi hành trình 4 bước có <strong>3 khoảng nghỉ giữa các bước</strong> trung bình <code>3 s</code> (không đặt <code>sleep()</code> thừa sau Bước 4) cộng thêm <code>~0,2 s</code> thời gian mạng/server (<code>W &approx; 3 &times; 3 s + 0,2 s = 9,2 s</code>), thì số phiên/VU đồng thời cần là <code>80 &times; 9,2 &approx; 736 VU</code>! Luôn tính <code>&lambda; &times; W</code> trước khi điền số VU, <code>preAllocatedVUs</code> và <code>maxVUs</code> trong k6 — nếu đoán non thấp hơn <code>&lambda; &times; W</code>, k6 sẽ thiếu VU và bỏ lỡ lượt chạy (xem Mục 5).</li>
<li><strong>Phân biệt rõ "think time" với "pacing":</strong> Đừng trộn hai khái niệm này. <strong>Think time (thời gian nghĩ <code>Z</code>)</strong> là khoảng dừng tự nhiên của người dùng <em>giữa các bước bên trong một hành trình</em> (đọc danh sách kết quả trước khi bấm đặt phòng). <strong>Pacing (nhịp vòng lặp)</strong> là khoảng cách mục tiêu <em>giữa thời điểm bắt đầu vòng lặp này với vòng lặp kế tiếp</em> của một VU (ví dụ "mỗi 30 giây bắt đầu một hành trình mới" — nếu hành trình tốn 14 giây thì pacing ngủ bù 16 giây còn lại; hay dùng ở công cụ mô hình đóng như JMeter để khống chế nhịp, còn ở executor mô hình mở của k6 thì chính executor đã điều tiết nhịp đến nên đặt <code>sleep()</code> sau request cuối cùng chỉ giữ VU rỗi vô ích).</li>
<li><strong>Jitter đều chỉ là một xấp xỉ:</strong> Dùng khoảng ngẫu nhiên đều như <code>[0,4Z; 1,6Z]</code> (Demo 3) hay <code>[0,5Z; 1,5Z]</code> chỉ là cách xấp xỉ gọn nhẹ để phá sóng đồng bộ, <em>chứ chưa phải phân bố thật của con người</em>. Thời gian nghĩ thật lệch phải có đuôi dài (thường xấp xỉ tốt bằng <strong>phân bố log-normal</strong> — nhìn lại phân vị thật rút ở Demo 2: <code>p25 = 3 s</code>, <code>p50 = 5 s</code>, <code>p75 = 8 s</code>, <code>p95 = 12 s</code>, nửa đuôi trên dài hơn hẳn nửa dưới). Khi dựng bài test sát thực tế cho hệ thống lớn, hãy lấy mẫu trực tiếp từ phân bố kinh nghiệm của log thật (hoặc phân bố log-normal khớp <code>p50 = 5 s, p95 = 12 s</code>) thay vì phân bố đều.</li>
</ul></div>

<h3>4. Dữ liệu ngẫu nhiên đa dạng: phá ảo giác trúng cache 100% (Demo 4 với Redis 8 thật + SQLite)</h3>
<p>Giả sử bạn đã chia đúng tỉ lệ endpoint và thêm thời gian nghĩ có jitter — nhưng kịch bản lại gọi đi gọi lại <code>GET /api/rooms/1</code> đúng 10.000 lần. Chúc mừng: bạn vừa tạo ra một <strong>bài test tự lừa mình</strong>! Sau đúng request đầu tiên trượt cache (miss) để đọc CSDL, 9.999 request sau đó đều trúng Redis dưới 1 mili-giây (<strong>tỉ lệ trúng cache 99,99%</strong>), che khuất hoàn toàn một bảng PostgreSQL/SQLite 120.000 dòng đang thiếu index trầm trọng!</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-9-1-cache">API Design 9.1 — Cache HTTP cho API</a> và <a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">Redis 6.1 — Bốn khuôn làm bộ đệm</a>: hai bài đó đã dạy <code>Cache-Control</code> và cơ chế cache-aside (đọc cache trước, trượt mới đọc CSDL rồi nạp lại).</p></div>
<p>Ở đây ta tập trung vào <strong>chọn phân phối dữ liệu test</strong> (cố định vs đều ngẫu nhiên vs Zipf) để không trúng cache giả mà cũng không phá cache quá đà — còn việc đo bộ đệm nhiều tầng CDN/Redis sẽ học sâu ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-4-do-cache">Bài 9.4</a> khi bài ra mắt.</p>

<p>Khoan đã — nhiều bài viết khuyên <em>"cứ chọn ngẫu nhiên đều từ 1 tới 100.000 là xong!"</em> Cách đó phá được bẫy ID cố định, <strong>nhưng lại mở ra cái bẫy thứ hai tinh vi hơn</strong>: người dùng thật KHÔNG BAO GIỜ xem mọi món đồ đều nhau! Nhớ lại log Nginx thật ở Demo 2: top 20% phòng nóng hút tới <strong>79,8%</strong> lượt xem — đó là quy luật luỹ thừa gọi là <strong>phân phối Zipf (Zipfian distribution — độ lệch nóng/lạnh kiểu 80/20)</strong>. So ba kiểu dữ liệu:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">ID cố định (<code>id=1</code>)</span><span class="lz-v"><strong>Ảo giác trúng cache ~100%.</strong> Giấu sạch lỗi thiếu index CSDL, JOIN chậm và nghẽn pool. Không bao giờ dùng để chứng nhận năng lực hệ thống.</span></div>
<div class="lz-layer"><span class="lz-k">Ngẫu nhiên đều (<code>1..N</code>)</span><span class="lz-v"><strong>Đẩy khoá liên tục (cache thrashing).</strong> Mọi ID có xác suất ngang nhau nên đẩy hết khoá nóng ra khỏi bộ nhớ LRU (<em>Least Recently Used</em> — đẩy khoá lâu nhất không dùng), kéo tỉ lệ trúng cache tụt thấp hơn đời thật. Rất hữu ích làm <em>sàn xấu nhất khi mất cache</em>, không phải mức nền hằng ngày.</span></div>
<div class="lz-layer"><span class="lz-k">Phân phối Zipf (80/20)</span><span class="lz-v"><strong>Khớp độ lệch đời thật.</strong> Tái hiện đúng tỉ lệ trúng cache (~70–85%), phơi bày <em>độ trễ hai đỉnh (bimodal)</em> (<code>p50</code> nhanh nhờ cache HIT vs <code>p95</code>/<code>p99</code> chậm do trượt cache xuống CSDL), đồng thời bắt được cả tranh chấp khoá nóng!</span></div>
</div>

<p>Hãy đo trực tiếp cả ba phân phối trên <strong>Redis 8.2.2 thật</strong> (giới hạn <code>2 MB</code> kèm chính sách đẩy khoá <code>allkeys-lru</code>) đứng trước <strong>bảng SQLite thật 120.000 dòng</strong> (<code>1.000 phòng &times; 120 dòng lịch</code>, ban đầu <strong>KHÔNG có index</strong> trên <code>room_id</code>) trong <code>chay/perf-2-3-kich-ban/04-data-variety-redis-cache.mjs</code> (tiến trình server riêng ở <code>127.0.0.1:19724</code>, Redis ở <code>127.0.0.1:19725</code>). <em>Yêu cầu chuẩn bị: Demo 4 cần tệp <code>cong-cu/redis-tam.mjs</code> đã dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3 — Dựng lab</a> (kèm gói <code>ioredis</code>).</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-2-3-kich-ban/04-data-variety-redis-cache.mjs (Redis thật 2MB LRU + SQLite 120.000 dòng)</span>
const cached = await redis.get(cacheKey);
if (cached) {
  cacheHits++;
  res.writeHead(200, { &#39;Content-Type&#39;: &#39;application/json&#39;, &#39;X-Cache&#39;: &#39;HIT&#39; });
  res.end(&#39;{&quot;hit&quot;:true}&#39;);
  return;
}
cacheMisses++;
const rows = queryRoom.all(roomId); <span class="tok-comment">// Quét toàn bảng TRƯỚC index -&gt; Quét chỉ mục B-tree SAU index!</span>
await redis.set(cacheKey, JSON.stringify({ roomId, count: rows.length, pad }), &#39;EX&#39;, 300);</code></pre>

<p>Chạy Demo 4 trên máy bạn:</p>
<pre><code class="language-bash">node chay/perf-2-3-kich-ban/04-data-variety-redis-cache.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2 <code>2MB allkeys-lru</code> + SQLite 120.000 dòng, server tiến trình riêng <code>127.0.0.1:19724</code>, mô hình đóng <code>c=4</code> gồm 600 request sau 80 request làm nóng mỗi chế độ, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Redis 8.2.2 (2MB LRU) + SQLite 120,000 rows
Server 127.0.0.1:19724 (separate process) | 600 reqs (c=4, closed) after 80-req warm-up | Single run

Test Data Pattern                    |  Hit%  |     RPS |     p50 |     p95 |     p99 | +Evict | DBSIZE
-------------------------------------+--------+---------+---------+---------+---------+--------+-------
A. Constant id=1 (NO index - TRAP)   | 100.0% | 14126.6 |   0.24ms |   0.43ms |   0.88ms |      0 |      1
B. Uniform 1..1000 (NO index)        |  18.3% |   703.7 |   5.61ms |   9.37ms |  10.63ms |    391 |    176
C. Zipfian realistic BEFORE index    |  76.5% |  3714.2 |   0.67ms |   3.23ms |   4.26ms |     11 |    176
D. Zipfian realistic AFTER index     |  76.7% | 20453.9 |   0.16ms |   0.31ms |   1.00ms |     10 |    176
E. Constant id=1 (re-run AFTER D)    | 100.0% | 28441.7 |   0.13ms |   0.18ms |   0.25ms |      0 |      1

Note: A (Constant id=1) hides the missing index behind 100.0% Redis hits;
      B (Uniform) causes heavy LRU eviction (+Evict) — useful as worst-case floor;
      C (Zipfian) exposes bimodal tail (fast p50 HIT vs slow p95/p99 DB scan);
      D (AFTER CREATE INDEX) collapses p95/p99 while keeping the same realistic Hit%;
      E (Constant id=1 re-run last) checks run-order / warm-process noise against D.</div>
<p><em>Chú giải cột:</em> <code>Hit%</code> = tỉ lệ trúng cache Redis trong cửa sổ 600 request; <code>+Evict</code> = số khoá bị Redis đẩy khỏi RAM thêm (<code>evicted_keys</code> từ <code>INFO stats</code>) ngay trong lượt đó; <code>DBSIZE</code> = số khoá đang nằm trong Redis cuối lượt đo (đo trực tiếp bằng lệnh <code>DBSIZE</code>). <em>Lưu ý về mô hình đóng &amp; thứ tự chạy:</em> Demo 4 dùng <strong>mô hình ĐÓNG (<code>c = 4</code> luồng chờ phản hồi rồi mới gửi tiếp)</strong> — nhớ lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Bài 2.2</a> rằng mô hình đóng chịu lệch đuôi (Coordinated Omission), nên các con số <code>p95</code>/<code>p99</code> ở đây chỉ dùng để <strong>so tương đối giữa các kiểu dữ liệu</strong> (không phải độ trễ đuôi của mô hình mở theo nhịp cố định), và tỉ lệ tăng/giảm RPS bên dưới chỉ đúng với <code>c = 4</code>. Ngoài ra, hãy nhìn lý do ta thêm <strong>dòng đối chứng <code>E</code></strong>: dòng <code>D</code> (<code>20.453,9 RPS</code>, <code>0,16 ms p50</code>, <code>76,7%</code> hit) nhìn qua tưởng nhanh hơn dòng <code>A</code> đầu tiên (<code>14.126,6 RPS</code>, <code>0,24 ms p50</code>, <code>100,0%</code> hit) dù <code>D</code> có ~23% lượt xuống SQLite; khi chạy lặp lại đúng <code>Constant id=1</code> ngay sau <code>D</code> ở dòng <code>E</code> (<code>28.441,7 RPS</code>, <code>0,13 ms p50</code>, <code>0,18 ms p95</code>), ta kiểm chứng được ngay rằng độ chênh <code>D &gt; A</code> trước đó đến từ <strong>nhiễu thứ tự chạy và tiến trình/Redis nóng dần</strong> — một khi cùng trạng thái nóng, 100% trúng cache (<code>E</code>) rõ ràng nhanh hơn 76,7% trúng cache (<code>D</code>)!</p>

<p><em>Tách lượt "cache lạnh" và "cache ấm" khi đo thật:</em> Cả 5 dòng trên đều xoá sạch Redis (<code>FLUSHALL</code>) rồi chạy 80 request làm nóng theo đúng phân phối trước khi bấm giờ, vì <code>Hit%</code> đo được phụ thuộc rất mạnh vào việc bộ đệm đã ấm hay chưa. Ở phân phối Zipf, làm nóng quá ít sẽ cho <code>Hit%</code> thấp giả do nhóm phòng nóng chưa kịp nạp hết vào Redis. Tương tự nguyên tắc tách khởi động nguội ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a>, khi đo thực tế hãy tách rõ lượt <strong>cache lạnh</strong> (đo ngay sau khi khởi động lại Redis) với lượt <strong>cache ấm</strong> (đo sau khi tập dữ liệu nóng đã nạp ổn định).</p>

<p>Đọc kỹ 5 dòng <code>A</code> tới <code>E</code> — bảng đo thật trên Redis + SQLite này đáng để ghi nhớ tới tận buổi phỏng vấn backend:</p>
<ol>
<li><strong>Dòng <code>A</code> (Cố định <code>id=1</code>, CHƯA có index — BẪY):</strong> Báo <strong><code>100,0%</code> trúng Redis</strong>, <code>14.126,6 RPS</code> và <code>p95 = 0,43 ms</code> (và đạt <code>28.441,7 RPS</code> / <code>p95 = 0,18 ms</code> khi chạy lặp ở trạng thái nóng dòng <code>E</code>)! Bảng 120.000 dòng đang thiếu index nhưng bài test không hề hay biết.</li>
<li><strong>Dòng <code>B</code> (Ngẫu nhiên đều <code>1..1000</code>, CHƯA có index):</strong> Bộ nhớ Redis 2 MB LRU chỉ chứa được đúng <strong><code>DBSIZE = 176</code> phòng</strong>, nên lưu lượng đều trên 1.000 phòng đẩy khoá ra liên tục (<strong><code>+Evict = 391</code></strong>), kéo <code>Hit%</code> tụt còn <code>18,3%</code> và thông lượng ở <code>c = 4</code> sụp <strong>20,1 lần</strong> so với dòng <code>A</code> xuống còn <code>703,7 RPS</code> (<code>p95 = 9,37 ms</code>). Rất tốt để đo sàn xấu nhất khi mất cache, nhưng quá bi quan nếu coi là tải thường ngày!</li>
<li><strong>Dòng <code>C</code> (Phân phối Zipf thực tế TRƯỚC index):</strong> Khớp đúng tỉ lệ trúng cache đời thật (<strong><code>Hit% = 76,5%</code></strong>, chỉ <code>+Evict = 11</code>, <code>DBSIZE = 176</code>) và lập tức lộ <strong>độ trễ hai đỉnh (bimodal latency)</strong>: trung vị <code>p50</code> vẫn nhanh (<code>0,67 ms</code> nhờ trúng Redis!), trong khi <strong><code>p95 = 3,23 ms</code> và <code>p99 = 4,26 ms</code></strong> (chậm gấp 4,8–6,4 lần <code>p50</code>!) bắt gọn pha quét toàn bảng 120.000 dòng mỗi lần trượt cache!</li>
<li><strong>Dòng <code>D</code> (Đúng Zipf đó SAU khi thêm <code>CREATE INDEX idx_schedules_room_id</code>):</strong> Tỉ lệ trúng cache gần như giữ nguyên (<code>76,7%</code>), nhưng <strong><code>p95</code> tụt 10,4 lần (<code>3,23 &rarr; 0,31 ms</code>)</strong>, <code>p99</code> giảm <strong>4,3 lần (<code>4,26 &rarr; 1,00 ms</code>)</strong> và thông lượng ở <code>c = 4</code> bật tăng <strong>5,5 lần (<code>3.714,2 &rarr; 20.453,9 RPS</code>)</strong>!</li>
</ol>

<h3>5. Ghép toàn bộ thành kịch bản Grafana k6 (và bẫy dùng chung 1 tài khoản)</h3>
<p>Đây là cách toàn bộ bản thiết kế từ Demo 1–4 biến thành một kịch bản <strong>Grafana k6</strong> nhiều scenario — kết hợp mô hình mở (Bài 2.2), tỉ lệ rút từ log, dữ liệu đa dạng trong <code>SharedArray</code> (bạn sẽ học kỹ <code>SharedArray</code> &amp; CSV xác thực ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-5-auth-data">Bài 3.5</a>, và trộn nhiều scenario ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-2-nhieu-scenario">Bài 4.2</a> khi các bài đó ra mắt), nối token/ID giữa các bước, và thời gian nghĩ có jitter. <em>(Đoạn mã k6 tham khảo — không chạy trong bài vì máy soạn không cài k6; hành vi trộn route, thời gian nghĩ và phân phối Zipf trên Redis+CSDL tương đương đã chạy thật ở Demo 1–4 phía trên.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// Kịch bản Grafana k6 tham khảo: Nhiều scenario có trọng số + dữ liệu Zipf + think time có jitter</span>
<span class="tok-comment">// (Không chạy trong bài — cần cài k6; hành vi tương đương đã chạy thật ở Demo 1–4)</span>
import http from &#39;k6/http&#39;;
import { check, group, sleep } from &#39;k6&#39;;
import { SharedArray } from &#39;k6/data&#39;;

const users = new SharedArray(&#39;users&#39;, () =&gt; JSON.parse(open(&#39;./test-users.json&#39;)));
<span class="tok-comment">// Bảng CDF ngược Zipf thật (s=1.15 trên 1..1000, khớp Demo 4!) dùng chung giữa các VU</span>
const zipfCdf = new SharedArray(&#39;zipf_cdf&#39;, () =&gt; {
  let sum = 0;
  const w = [];
  for (let k = 1; k &lt;= 1000; k++) {
    sum += 1 / Math.pow(k, 1.15);
    w.push(sum);
  }
  return w.map((v) =&gt; v / sum);
});

function pickZipfRoomId() {
  const u = Math.random();
  let lo = 0, hi = zipfCdf.length - 1;
  while (lo &lt; hi) {
    const mid = (lo + hi) &gt;&gt; 1;
    if (zipfCdf[mid] &lt; u) lo = mid + 1;
    else hi = mid;
  }
  return lo + 1;
}

function jitterSleep(avgSec) {
  <span class="tok-comment">// Xấp xỉ jitter đều [0.5Z, 1.5Z]; sát đời thật hơn thì lấy mẫu từ phân bố kinh nghiệm / log-normal (p50=5s, p95=12s)</span>
  sleep(avgSec * (0.5 + Math.random()));
}

export const options = {
  scenarios: {
    browse_and_search: {
      executor: &#39;constant-arrival-rate&#39;,
      rate: 80, timeUnit: &#39;1s&#39;, duration: &#39;5m&#39;,
      <span class="tok-comment">// Định luật Little: 80 phiên/s x (~1.5s + 1.5s nghĩ + ~0.1s HTTP = 3.1s) ~ 248 VU -&gt; chừa dư trần!</span>
      preAllocatedVUs: 260, maxVUs: 400,
      exec: &#39;browseFlow&#39;,
    },
    booking_write: {
      executor: &#39;constant-arrival-rate&#39;,
      rate: 15, timeUnit: &#39;1s&#39;, duration: &#39;5m&#39;,
      <span class="tok-comment">// ~15 lượt ghi / 270 tổng RPS = 5.6% ghi thật (khớp 5.4% ở Demo 2); 15 x ~2.1s ~ 32 VU</span>
      preAllocatedVUs: 40, maxVUs: 100,
      exec: &#39;bookFlow&#39;,
    },
  },
  thresholds: {
    &#39;http_req_duration{endpoint:room_detail}&#39;: [&#39;p(95)&lt;150&#39;],
    &#39;http_req_duration{endpoint:booking_write}&#39;: [&#39;p(95)&lt;300&#39;],
    http_req_failed: [&#39;rate&lt;0.01&#39;],
  },
};

export function browseFlow() {
  group(&#39;browse_journey&#39;, () =&gt; {
    http.get(&#39;http://127.0.0.1:19724/api/rooms&#39;, { tags: { endpoint: &#39;room_list&#39; } });
    jitterSleep(1.5); <span class="tok-comment">// thời gian nghĩ GIỮA các bước (không đặt sleep chết sau request cuối cùng!)</span>
    const res = http.get(&#96;http://127.0.0.1:19724/api/rooms/&#36;{pickZipfRoomId()}&#96;, { tags: { endpoint: &#39;room_detail&#39; } });
    check(res, { &#39;status 200&#39;: (r) =&gt; r.status === 200 });
    jitterSleep(1.5);
    http.get(&#39;http://127.0.0.1:19724/api/rooms/search?q=lab&#39;, { tags: { endpoint: &#39;room_search&#39; } });
  });
}

export function bookFlow() {
  const user = users[Math.floor(Math.random() * users.length)]; <span class="tok-comment">// mỗi hành trình một tài khoản riêng!</span>
  const login = http.post(&#39;http://127.0.0.1:19723/api/auth/login&#39;, JSON.stringify(user), {
    headers: { &#39;Content-Type&#39;: &#39;application/json&#39; },
    tags: { endpoint: &#39;auth_login&#39; },
  });
  const token = login.json(&#39;token&#39;);
  jitterSleep(2);
  http.post(&#96;http://127.0.0.1:19723/api/bookings?roomId=&#36;{pickZipfRoomId()}&#96;, null, {
    headers: { Authorization: &#96;Bearer &#36;{token}&#96; },
    tags: { endpoint: &#39;booking_write&#39; },
  });
}</code></pre>

<p>Chú ý ba chi tiết kỹ thuật cốt lõi trong kịch bản k6 trên: (1) <strong>Tính số VU theo định luật Little:</strong> <code>browseFlow</code> chạy 3 bước thật với hai khoảng nghỉ <code>1,5 s</code> <em>giữa</em> các bước (tổng thời gian trung bình <code>~3,1 s</code>, <strong>không đặt <code>sleep()</code> sau request cuối</strong> vì ngủ ở cuối luồng chỉ ghim VU rỗi mà không làm hành trình thật hơn). Ở nhịp <code>80 phiên/s</code>, định luật Little đòi hỏi <code>80 &times; 3,1 &approx; 248 VU</code>, nên ta đặt <code>preAllocatedVUs: 260, maxVUs: 400</code>; nếu đặt non <code>maxVUs: 200</code>, k6 sẽ thiếu VU ngay! (2) <strong>Luôn kiểm <code>dropped_iterations</code> ở mô hình mở:</strong> với <code>constant-arrival-rate</code> / <code>ramping-arrival-rate</code>, nếu báo cáo cuối có <strong><code>dropped_iterations &gt; 0</code></strong> (hoặc cảnh báo <code>Insufficient VUs</code>) thì nghĩa là bài test <strong>không đạt được tải đã định</strong> — kết quả đó không hợp lệ cho tới khi bạn nâng <code>maxVUs</code> (và kiểm CPU/RAM máy phát tải). (3) <strong>Đúng tỉ lệ ghi thật &amp; Zipf thật:</strong> <code>booking_write</code> phát 15 lượt đặt phòng trên tổng 270 RPS (<code>5,6%</code> ghi CSDL thật, khớp mức <code>5,4%</code> ở Demo 2 thay vì gộp login thành ghi), còn <code>pickZipfRoomId()</code> lấy mẫu từ bảng CDF ngược Zipf thật lưu gọn một lần trong <code>SharedArray</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Cho toàn bộ VU đăng nhập chung MỘT tài khoản test (<code>admin@test.com</code>) hoặc ghi đè cùng MỘT mã phòng.</strong> Dùng chung một tài khoản sẽ tạo tranh chấp khoá dòng giả lên đúng dòng <code>users.id = 1</code>, các VU ghi đè phiên của nhau sinh lỗi <code>401</code> giả, hoặc dính bộ giới hạn tốc độ theo user (<code>429 Too Many Requests</code>) mà người dùng thật tách biệt không bao giờ gặp! Tương tự, bắn 100% lệnh ghi vào <code>roomId = 1</code> tạo xung đột khoá giả trừ khi bạn đang cố tình đo kịch bản flash sale tranh đúng 1 món. Luôn cấp sẵn một tập tài khoản test tổng hợp riêng biệt và mã đối tượng đa dạng.</p></div>

<table>
<thead><tr><th>Chiều thực tế</th><th>Bài test ngây thơ (Dễ lừa)</th><th>Kịch bản thực tế (Đáng tin)</th></tr></thead>
<tbody>
<tr><td><strong>Tỉ lệ endpoint</strong></td><td>100% <code>GET /</code> hoặc <code>/api/health</code></td><td>Rút từ log Nginx/analytics giờ cao điểm sau khi lọc tệp tĩnh/bot/healthcheck và chuẩn hoá ID</td></tr>
<tr><td><strong>Luồng &amp; trạng thái</strong></td><td>Một URL không trạng thái, thiếu header xác thực</td><td>Hành trình nhiều bước (Đăng nhập &rarr; xem &rarr; tìm &rarr; ghi), nối đúng token &amp; <code>roomId</code></td></tr>
<tr><td><strong>Thời gian nghĩ (<code>Z</code>)</strong></td><td><code>Z = 0</code> (quá ít phiên) hoặc cố định đồng bộ (sóng giả)</td><td>Khởi động lệch pha + thời gian nghĩ có jitter khớp <code>p25–p75</code> của log thật</td></tr>
<tr><td><strong>Dữ liệu test</strong></td><td>Đóng cứng 1 ID (<code>id=1</code>) hoặc chung 1 tài khoản</td><td>Phân phối Zipf 80/20 (mức nền thật) + Ngẫu nhiên đều (sàn mất cache) + tập tài khoản tổng hợp riêng</td></tr>
<tr><td><strong>Báo cáo</strong></td><td>Gộp chung một con số <code>p95</code> cho cả app</td><td>Tách <code>p50</code>/<code>p95</code>/<code>p99</code> + <code>Err%</code> theo từng endpoint + tỉ lệ trúng cache</td></tr>
</tbody>
</table>

<h3>6. Tình huống "Nếu… thì sao?", sự cố thật và góc kẻ xấu</h3>
<p>Thử phản xạ kỹ sư của bạn qua ba tình huống hay gặp ở công ty, các sự cố công khai đã kiểm nguồn và góc nhìn của kẻ tấn công:</p>
<ul>
<li><strong>Nếu sản phẩm chưa ra mắt, hoàn toàn CHƯA có log Nginx production thì lấy tỉ lệ ở đâu?</strong> Bắt đầu bằng giả định từ phễu thiết kế UX/Product (ví dụ 10% đăng nhập <code>[AUTH]</code>, 70% đọc/chi tiết, 15% tìm kiếm, 5% ghi đặt phòng <code>[WRITE]</code>; độ lệch 80/20; nghĩ 3–8 giây), đánh dấu rõ mọi con số là <code>[GIẢ ĐỊNH / ASSUMED]</code> trong kế hoạch test, chạy thử nội bộ lấy log sớm, rồi thay toàn bộ giả định bằng log Nginx giờ cao điểm thật ngay tuần đầu sau ra mắt.</li>
<li><strong>Nếu hành trình ghi (<code>POST /api/bookings</code>) chạy 30 phút làm phình 50.000 dòng rác trong CSDL staging hoặc bắn email/upload R2 thật thì sao?</strong> Đây là tai nạn rất hay xảy ra ngoài đời — xem ngay sự cố hay gặp bên dưới! Không bao giờ để bài load test đụng dịch vụ email hay kho lưu trữ production: luôn nối staging vào hộp cát (mock email, bucket riêng), gắn tiền tố <code>loadtest_*</code> cho tài khoản test và dọn sạch bản ghi trong bước teardown (dọn dẹp sau bài test).</li>
<li><strong>Nếu đo ID cố định ra 14.100 RPS, Zipf ra 3.710 RPS, còn ngẫu nhiên đều chỉ ra 700 RPS (ở <code>c=4</code>) — báo cáo con số nào cho Tech Lead?</strong> Báo cáo <strong>song song hai con số</strong>: mức <strong>Zipf</strong> (khớp độ lệch thực tế từ log, ví dụ ~75–80% cache hit) là <em>công suất vận hành kỳ vọng</em>, còn mức <strong>ngẫu nhiên đều</strong> là <em>sàn chịu đựng xấu nhất khi mất cache / vừa khởi động lại Redis</em>. Tuyệt đối bỏ qua con số ID cố định.</li>
</ul>

<p><strong>Sự cố &amp; câu chuyện kỹ thuật thật đã kiểm nguồn:</strong></p>
<ul>
<li>cuongthai.com (02/07/2026 — bài học vận hành thật)<strong>:</strong> Ngày <strong>02/07/2026</strong>, production chạy bản dựng dở thiếu route <code>/api/v1/gifs</code> (trả 404), nhắc thẳng rằng chỉ kiểm <code>GET /</code> sẽ bỏ lọt route hỏng. Một lỗi rất hay gặp là chạy test/dev trên máy cá nhân với khoá R2 và cấu hình email thật đã xả <strong>tệp rác</strong> lên bucket production (phải dọn tay) và gửi email thật tới địa chỉ giả gây hàng chục thư trả về — nên phải bật hộp cát lưu trữ + email bắt buộc cho mọi môi trường không phải production. Bài học sống còn cho mọi kịch bản load test có bước ghi!</li>
<li><strong>Discord (06/03/2023, <a href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">blog kỹ thuật chính thức của Discord</a>):</strong> Lưu lượng đời thật lệch rất mạnh: các kênh đông người tạo ra <strong>phân vùng nóng (hot partitions)</strong> bị hàng loạt yêu cầu đọc đánh cùng lúc. Discord viết tầng dịch vụ dữ liệu bằng Rust có gom request trùng (request coalescing) và chuyển từ 177 nút Cassandra sang 72 nút ScyllaDB (giảm <code>p99</code> đọc tin cũ <code>40–125 ms &rarr; 15 ms</code>, ghi <code>5–70 ms &rarr; 5 ms</code> trên tổng thể đợt di trú). Đó là lý do mô phỏng dữ liệu đúng độ lệch quan trọng cả hai chiều: dữ liệu đều bỏ lọt tranh chấp khoá nóng, còn cố định 1 khoá lại bỏ lọt truy vấn đuôi trượt cache!</li>
<li><strong>GitLab.com (31/01/2017, <a href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">postmortem chính thức của GitLab</a>):</strong> Trước thao tác xoá nhầm thư mục dữ liệu máy chính lúc xử lý sự cố, ngòi nổ ban đầu là đợt <strong>tải spam bất ngờ làm bản sao CSDL bị trễ</strong> — nhắc rằng kịch bản đo tải cần tính cả các đợt lưu lượng bất thường hoặc lạm dụng đánh vào CSDL chứ không chỉ mô phỏng người dùng duyệt web hiền hoà.</li>
<li><strong>HealthCare.gov (01/10/2013) &amp; Ticketmaster đợt bán trước Eras Tour (15/11/2022):</strong> Những lần mở cửa lớn sập dưới tải thật <em>(nêu định tính — không dùng số chưa kiểm chứng)</em>, nơi người dùng thật không ngồi yên đọc trang chủ tĩnh mà đồng loạt đăng nhập, tìm kiếm và ghi giao dịch.</li>
</ul>

<p><strong>Góc kẻ xấu — khai thác đội chỉ biết viết kịch bản test ngây thơ:</strong></p>
<ul>
<li><strong>Tấn công 1 — Phá cache bằng tham số ngẫu nhiên (cache busting):</strong> Nếu đội chỉ đo bằng ID cố định (Demo 4 dòng <code>A</code>), họ chưa bao giờ thấy CSDL chịu 0% cache hit. Kẻ xấu chỉ việc gắn tham số rác đổi liên tục (<code>/api/rooms/1?cb=948172</code>) hoặc gọi ID ngẫu nhiên/không tồn tại (<code>/api/rooms/999999</code>) để ép <strong>tỉ lệ trúng cache về 0%</strong>, đẩy 100% lưu lượng xuyên thẳng xuống câu quét toàn bảng thiếu index (Demo 4 dòng <code>B</code>)!</li>
<li><strong>Tấn công 2 — Bắn thẳng vào endpoint nặng nhất không có cache:</strong> Kẻ xấu chẳng dại tốn băng thông bắn vào trang chủ <code>GET /</code> đã cache. Chúng nhắm thẳng <code>POST /api/auth/login</code> (vắt kiệt CPU băm mật khẩu) hoặc <code>GET /api/rooms/search</code> thiếu index (làm cạn pool CSDL — Demo 1 dòng <code>B</code>!), hạ gục cả hệ thống chỉ với một phần nhỏ RPS của trang chủ.</li>
</ul>
<p><strong>Cách phòng thủ &amp; ranh giới pháp lý:</strong> Bỏ qua/lọc các tham số truy vấn lạ trong khoá cache Cloudflare/Nginx, kiểm tra biên ID và cache ngắn hạn kết quả âm (404/rỗng) để chặn đòn xuyên thủng CSDL, đánh index cho mọi cột tìm kiếm, đặt rate limit theo IP và theo route cho đăng nhập/tìm kiếm/ghi (xem thêm <a href="/courses/web-security">Web Security</a> ngay bây giờ, và sẽ học kỹ ở <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a> khi khoá mở). Luôn tuân thủ ranh giới pháp lý ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>: chỉ tạo tải lên <code>127.0.0.1</code>, hệ thống của chính mình hoặc nơi có văn bản đồng ý.</p>

<h3>Ở công ty làm thế nào</h3>
<ol>
<li><strong>Cập nhật hồ sơ tải từ log thật mỗi quý (và trước mọi chiến dịch lớn):</strong> Trước mùa cao điểm hoặc đợt mở đăng ký, kỹ sư cắt log giờ đỉnh của Nginx/ALB/Cloudflare, chạy script chuẩn hoá như Demo 2, rồi đính kèm bảng tỉ lệ endpoint, phân vị thời gian nghĩ và độ lệch khoá thẳng vào kế hoạch load test 1 trang để Tech Lead duyệt.</li>
<li><strong>Tuyệt đối không chép dữ liệu cá nhân thật (PII) vào tệp dữ liệu test:</strong> Email, mật khẩu, số điện thoại người dùng thật không bao giờ được lọt vào CSV/JSON chạy tải (sẽ học kỹ về bảo vệ dữ liệu ở <a href="/courses/privacy-data-law">Privacy &amp; Data Protection Law</a> khi khoá mở). Đội luôn sinh tập tài khoản tổng hợp (<code>loadtest_0001..5000</code>) và nối staging vào hộp cát email/thanh toán/lưu trữ giả lập.</li>
<li><strong>Đặt tiêu chí đạt/không đạt theo TỪNG endpoint, không gộp chung:</strong> Theo chuẩn SLO (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Bài 2.4</a> khi bài ra mắt), mỗi route quan trọng gắn tag ngưỡng riêng (ví dụ <code>room_detail p95 &lt; 150 ms</code>, <code>booking_write p95 &lt; 300 ms</code>, <code>Err &lt; 1%</code>) để <code>GET /</code> nhanh không che khuất đường ghi đang ngắc ngoải.</li>
<li><strong>Báo cáo song song mức Zipf thường ngày và sàn mất cache:</strong> Trước sự kiện lớn (vận hành ngày cao điểm sẽ học ở <a href="/courses/van-hanh-he-thong-lon">Operating Systems at Millions-of-Users Scale</a> khi khoá mở), báo cáo trước/sau gửi Tech Lead luôn đặt <code>p50</code>/<code>p95</code>/<code>p99</code>, <code>Err%</code> và Redis <code>Hit%</code> cạnh nhau ở cả hai kịch bản Zipf và mất cache.</li>
<li><strong>CI gọn nhẹ, staging đầy đủ có báo trước:</strong> Trên mỗi PR trong CI chỉ chạy smoke hành trình ngắn 30–60 giây (bắt lỗi vỡ nối token hoặc thoái lui rõ rệt), còn kịch bản nhiều scenario đầy đủ kèm thời gian nghĩ và dữ liệu đa dạng được chạy theo lịch trên staging sau khi báo trước kênh nhóm.</li>
</ol>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>[Intern / Fresher] "Đồng nghiệp của bạn đo trang chủ <code>GET /</code> đạt 3.000 RPS ở p95 = 2 ms, nhưng ngày ra mắt mới tới 180 RPS web đã sập. Vì sao?"</strong><br>
<em>Câu trả lời mẫu:</em> <code>GET /</code> thường là HTML tĩnh hoặc nằm sẵn trên cache CDN/Nginx/RAM nên không chạm tới CPU xác thực hay connection pool CSDL. Người dùng thật đi theo hành trình nhiều bước (đăng nhập, xem danh sách, tìm kiếm, ghi đặt phòng) tranh nhau đúng connection pool và khoá dòng đó. Ở Demo 1 cùng nhịp 180 RPS, đo mỗi <code>GET /</code> báo <code>2,0 ms p95</code> và <code>0%</code> lỗi, nhưng khi chạy hỗn hợp 5 route thực tế thì pool bão hoà, lỗi nhảy <code>8,6%</code> và kéo luôn cả endpoint đọc nhanh <code>GET /rooms</code> (5 ms) lên <code>382,6 ms p95</code>.<br>
<em>Câu hỏi đào sâu ("vì sao?"):</em> "Làm sao biết nên chia mỗi endpoint bao nhiêu phần trăm?" &rarr; Cắt cửa sổ giờ cao điểm từ access log Nginx/load balancer, lọc bỏ tệp tĩnh/healthcheck/bot 404, chuẩn hoá ID động (<code>/rooms/142 &rarr; /rooms/:id</code>) rồi tính tỉ lệ từng route và tỉ lệ đọc/ghi.<br>
<em>Lỗi hay gặp:</em> Trả lời "chỉ cần tăng <code>-c</code> của <code>ab</code> lên cao hơn khi bắn trang chủ."</li>

<li><strong>[Fresher &rarr; 1–2 năm] "Vì sao gọi lặp <code>GET /api/rooms/1</code> 10.000 lần là bài test tệ — và vì sao chọn ngẫu nhiên đều <code>1..10000</code> cũng có thể đánh lừa bạn?"</strong><br>
<em>Câu trả lời mẫu:</em> Lặp đúng <code>id=1</code> tạo ra tỉ lệ trúng cache Redis/CSDL ~100% giả, giấu sạch lỗi thiếu index và câu truy vấn chậm (Demo 4 dòng <code>A</code>: trúng <code>100%</code>, <code>0,43 ms p95</code> dù bảng 120.000 dòng chưa có index). Ngược lại, ngẫu nhiên đều coi mọi bản ghi nóng như nhau, khiến bộ đệm LRU bị đẩy khoá liên tục và tỉ lệ trúng cache tụt thấp hơn rất nhiều so với đời thật (Demo 4 dòng <code>B</code>: trúng <code>18,3%</code>, <code>+391</code> lần đẩy khoá, <code>DBSIZE = 176</code>). Lưu lượng thật tuân theo <strong>phân phối Zipf (lệch 80/20)</strong> — vừa tái hiện tỉ lệ trúng cache thực tế (~75–80%), vừa lộ độ trễ hai đỉnh (<code>p50</code> nhanh từ cache vs <code>p95</code>/<code>p99</code> chậm từ CSDL). Dùng Zipf cho mức nền chuẩn, còn ngẫu nhiên đều chỉ dùng làm sàn xấu nhất khi mất cache.<br>
<em>Câu hỏi đào sâu ("vì sao?"):</em> "Nếu CSDL có lỗi tranh chấp khoá trên dòng nóng thì kiểu dữ liệu nào bắt được?" &rarr; Chính phân phối Zipf mới bắt được tranh chấp khoá nóng, còn ngẫu nhiên đều lại phân tán đều nên giấu mất lỗi đó!<br>
<em>Lỗi hay gặp:</em> Nghĩ rằng "cứ random đều ID là xong mọi vấn đề dữ liệu test."</li>

<li><strong>[1–2 năm] "Hãy kể từng bước rút kịch bản load test thực tế từ access log Nginx thô. Bạn lọc bỏ những bẫy nào?"</strong><br>
<em>Câu trả lời mẫu:</em> Bước 1: cắt đúng <strong>khung giờ cao điểm</strong> (15–60 phút), không lấy trung bình 24 giờ. Bước 2: lọc nhiễu không phải người dùng thật — healthcheck (<code>/api/health</code>, <code>kube-probe</code>), tệp tĩnh đã qua CDN (<code>/static/*</code>, <code>/favicon.ico</code>) và bot quét 404 (<code>/.env</code>, <code>/wp-login.php</code>). Bước 3: <strong>chuẩn hoá mẫu route</strong> (gom ID số/UUID thành <code>/api/rooms/:id</code>, bỏ query string, tách riêng phương thức HTTP) để route động không biến mất khỏi Top. Bước 4: gom theo mã phiên để tính phân vị thời gian nghĩ (<code>p25/p50/p75/p95</code>) và đếm tần suất từng ID để đo độ lệch Zipf nóng/lạnh.<br>
<em>Câu hỏi đào sâu ("vì sao?"):</em> "Nếu log Nginx không có sẵn mã phiên (session ID) thì ước lượng thời gian nghĩ thế nào?" &rarr; Kết hợp trace APM (giám sát hiệu năng ứng dụng)/log ứng dụng hoặc phễu analytics frontend, hoặc gom ước lượng theo cặp user/IP+User-Agent (lưu ý cẩn thận IP NAT dùng chung như Wi-Fi trường học!).<br>
<em>Lỗi hay gặp:</em> Dùng <code>awk | sort | uniq -c</code> thẳng lên URL nguyên gốc có kèm ID và query string.</li>

<li><strong>[3+ năm] "Dù tổng RPS vào server giữ nguyên 150 RPS, vì sao đặt thời gian nghĩ <code>Z = 0</code>, đặt <code>Z</code> cố định đồng bộ, và dùng chung 1 tài khoản test đều làm sai lệch kết quả load test?"</strong><br>
<em>Câu trả lời mẫu:</em> Ba sai lệch khác nhau: (1) <strong><code>Z = 0</code></strong> tạo 150 RPS chỉ bằng số VU ít hơn 10 lần (Demo 3 dòng <code>A</code>: chỉ <code>3</code> phiên hoạt động so với <code>30</code> người thật), che mất áp lực RAM bảng phiên, giới hạn socket keep-alive và bộ nhớ cache theo user. (2) <strong><code>Z</code> cố định đồng bộ</strong> làm toàn bộ VU tỉnh dậy cùng lúc thành sóng xung kích giả (Demo 3 dòng <code>B</code>: <code>MaxQ = 26</code> và <code>p99</code> vọt giả lên <code>138,8 ms</code> so với <code>31,4 ms</code> khi có jitter). (3) <strong>Chung 1 tài khoản test</strong> tạo tranh chấp khoá dòng giả trên đúng một dòng user, ghi đè token giữa các VU hoặc dính rate limit <code>429</code> giả theo user. Cách làm đúng: khởi động lệch pha + thời gian nghĩ có jitter ngẫu nhiên + tập tài khoản tổng hợp riêng biệt có nối token/ID đầy đủ.<br>
<em>Câu hỏi đào sâu ("vì sao?"):</em> "Làm sao để hành trình ghi trong bài test không phá staging hay bắn email thật ra ngoài?" &rarr; Cô lập staging với mock email/storage hộp cát, gắn tiền tố dữ liệu test và chạy teardown dọn sạch sau mỗi lần đo.<br>
<em>Lỗi hay gặp:</em> Tưởng thời gian nghĩ chỉ là "lệnh <code>sleep</code> cho đỡ tốn RPS" mà quên vai trò của nó với số phiên đồng thời và độ mượt của dòng đến.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>node chay/perf-2-3-kich-ban/01-homepage-only-vs-journey.mjs</code>. So dòng <code>A</code> (chỉ trang chủ) với dòng <code>B</code> (hỗn hợp thực tế TRƯỚC) ở cùng nhịp <code>180 RPS</code>, và quan sát <code>GET /rooms</code> bị vạ lây độ trễ/lỗi ra sao trước khi phục hồi về <code>~7 ms</code> ở dòng <code>C</code> (SAU).</li>
<li>Chạy <code>node chay/perf-2-3-kich-ban/02-parse-nginx-log-mix.mjs</code>, rồi mở xem 5 dòng thô trong tệp <code>chay/perf-2-3-kich-ban/sample-nginx-peak.log</code> vừa sinh. Kiểm chứng vì sao <code>GET /api/rooms/:id</code> biến mất ở BEFORE nhưng vọt lên hạng 1 (<code>39,6%</code>) ở AFTER, cùng thời gian nghĩ <code>p50</code> và độ lệch top 20% phòng nóng.</li>
<li>Chạy <code>node chay/perf-2-3-kich-ban/03-journey-think-time.mjs</code>. So <code>PkSess</code>, <code>Peak/100</code>, <code>MaxQ</code> và <code>p99</code> giữa ba chế độ <code>A (Z=0)</code>, <code>B (cố định đồng bộ)</code> và <code>C (jitter thực tế)</code>.</li>
<li>Đảm bảo bạn đã có tệp <code>cong-cu/redis-tam.mjs</code> từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>, sau đó chạy <code>node chay/perf-2-3-kich-ban/04-data-variety-redis-cache.mjs</code>. Ghi lại <code>Hit%</code>, <code>RPS</code>, <code>p50</code>, <code>p95</code>, <code>p99</code>, <code>+Evict</code> và <code>DBSIZE</code> của cả 5 dòng (<code>Cố định</code>, <code>Ngẫu nhiên đều</code>, <code>Zipf TRƯỚC index</code>, <code>Zipf SAU index</code> và lượt chạy lại <code>Cố định E</code> ở trạng thái nóng).</li>
<li>Mở <code>perf-log.md</code> từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Mốc dự án 0</a> và bổ sung mục <strong>Bản thiết kế Kịch bản Thực tế (Realistic Scenario Blueprint)</strong> cho LabFlow (hoặc đề tài bạn chọn): liệt kê 5–6 route đã chuẩn hoá kèm tỉ lệ %, nhóm <code>READ/AUTH/WRITE</code>, một hành trình 4 bước có nối token/ID + thời gian nghĩ có jitter + phép tính số VU theo định luật Little, và chiến lược dữ liệu Zipf vs Ngẫu nhiên đều (ghi rõ số nào rút từ log thật, số nào là <code>[ASSUMED]</code>).</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn có output chạy thật của cả 4 tệp trong <code>chay/perf-2-3-kich-ban/</code> trên máy mình, chỉ ra được khoảng cách hai đỉnh ở Demo 4 (trên máy soạn, dòng <code>C</code> có <code>p50 = 0,67 ms</code> và <code>p95 = 3,23 ms</code>, còn dòng <code>D</code> tụt xuống <code>p50 = 0,16 ms</code> và <code>p95 = 0,31 ms</code> — xác nhận mức giảm <code>p95</code> mạnh tương tự trên máy bạn), và đã lưu Bản thiết kế Kịch bản Thực tế vào <code>perf-log.md</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">User journey (Hành trình người dùng)</span><span class="v">Chuỗi bước liên tiếp có trạng thái mà người thật thực hiện (đăng nhập &rarr; xem &rarr; tìm &rarr; ghi), thay vì bắn một URL lẻ.</span></div>
<div class="kv"><span class="k">Traffic mix / Workload profile (Hồ sơ hỗn hợp tải)</span><span class="v">Bảng tỉ lệ phân bổ lưu lượng giữa các endpoint đã chuẩn hoá và tỉ lệ Đọc / Xác thực / Ghi (<code>READ/AUTH/WRITE</code>) rút từ log giờ cao điểm hoặc analytics.</span></div>
<div class="kv"><span class="k">Route normalization (Chuẩn hoá đường dẫn)</span><span class="v">Gom các ID động và tham số truy vấn về mẫu chung (<code>/api/rooms/142</code> &rarr; <code>/api/rooms/:id</code>) để đếm đúng độ phổ biến của endpoint.</span></div>
<div class="kv"><span class="k">Data correlation (Nối dữ liệu giữa các bước)</span><span class="v">Trích giá trị động từ phản hồi bước trước (token xác thực, <code>roomId</code>, CSRF token) truyền sang bước sau trong hành trình.</span></div>
<div class="kv"><span class="k">Think time (<code>Z</code>) vs Pacing (Thời gian nghĩ vs Nhịp vòng lặp)</span><span class="v">Think time là khoảng dừng của người dùng giữa các bước trong một hành trình (nên lấy từ phân bố log-normal/thật hoặc thêm jitter để phá sóng đồng bộ); pacing là khoảng cách mục tiêu giữa các vòng lặp kế tiếp của một VU.</span></div>
<div class="kv"><span class="k">Zipfian distribution (Phân phối Zipf)</span><span class="v">Quy luật lệch kiểu 80/20 ngoài đời thật: một nhóm nhỏ dữ liệu nóng hút phần lớn lượt truy cập, phần đuôi dài rải rác qua các bản ghi lạnh.</span></div>
<div class="kv"><span class="k">Cache busting (Đòn phá cache)</span><span class="v">Gắn tham số truy vấn đổi liên tục hoặc gọi ID ngẫu nhiên/không tồn tại để ép tỉ lệ trúng cache về 0%, đẩy toàn bộ tải xuống CSDL.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><strong>Đừng bao giờ chỉ đo trang chủ:</strong> Ở Demo 1 cùng nhịp 180 RPS, <code>GET /</code> báo <code>2,0 ms OK_p95</code> và <code>0,0%</code> lỗi nhưng hỗn hợp 5 route thực tế làm bão hoà pool CSDL 4 suất (<code>8,6%</code> lỗi, <code>407,1 ms OK_p95</code>, vạ lây cả <code>GET /rooms</code> lên <code>382,6 ms</code>) — và sửa <code>GET /search</code> (<code>85 &rarr; 8 ms</code>) đưa lỗi về <code>0,0%</code> và <code>OK_p95</code> xuống <code>25,5 ms</code>.</li>
<li><strong>Rút tỉ lệ từ log giờ cao điểm, đừng ngồi đoán:</strong> Ở Demo 2, lọc 35,3% nhiễu (healthcheck, tệp tĩnh, bot 404) và chuẩn hoá ID động làm lộ <code>GET /api/rooms/:id</code> mới là route số 1 (<code>39,6%</code>), cùng tỉ lệ <code>81,3% READ / 13,3% AUTH / 5,4% WRITE</code> (tách riêng đăng nhập khỏi phần ghi CSDL thật!), thời gian nghĩ <code>p50 = 5 s</code> / <code>p95 = 12 s</code> và top 20% phòng nóng hút <code>79,8%</code> lượt xem.</li>
<li><strong>Chạy hành trình có nối dữ liệu, thời gian nghĩ thực tế và tính VU theo Little:</strong> Truyền đúng token/ID giữa các bước, tính số VU bằng <code>L = &lambda; &times; W</code> (có tính thời gian nghĩ) để bài k6 mô hình mở không bao giờ dính <code>dropped_iterations &gt; 0</code>, tránh <code>Z = 0</code> (Demo 3: chỉ tạo <code>3</code> phiên thay vì <code>30</code> người thật) và phá sóng <code>Z</code> cố định đồng bộ (Demo 3: kéo <code>p99</code> giả từ <code>138,8 &rarr; 31,4 ms</code> và <code>MaxQ</code> từ <code>26 &rarr; 4</code>).</li>
<li><strong>Dùng dữ liệu Zipf làm nền và ngẫu nhiên đều làm sàn mất cache (tách cache lạnh vs cache ấm):</strong> Ở Demo 4 (Redis 8.2.2 thật + SQLite 120.000 dòng, mô hình đóng <code>c=4</code> để so tương đối), cố định <code>id=1</code> giấu lỗi thiếu index sau <code>100,0%</code> hit (<code>0,43 ms p95</code>, còn <code>0,18 ms</code> khi chạy lặp nóng ở dòng <code>E</code>), ngẫu nhiên đều đẩy khoá liên tục khỏi bộ đệm <code>DBSIZE = 176</code> phòng (<code>18,3%</code> hit, <code>+391</code> lần đẩy khoá), Zipf phơi bày độ trễ hai đỉnh (<code>76,5%</code> hit, <code>0,67 ms p50</code> vs <code>3,23 ms p95</code>), và thêm index thật kéo <code>p95</code> Zipf tụt 10,4 lần còn <code>0,31 ms</code>.</li>
<li><strong>Cô lập tài khoản test và tác dụng phụ bên ngoài:</strong> Luôn dùng tập tài khoản tổng hợp riêng biệt (không dùng chung 1 user) và hộp cát cho email/lưu trữ để bước ghi không bao giờ xả rác lên môi trường thật.</li>
<li>Bài tiếp theo ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Bài 2.4 — Tiêu chí đạt/không đạt lấy từ SLO</a> (khi bài ra mắt): biến số đo từ kịch bản thực tế thành ngưỡng chốt chặn viết <em>trước</em> khi bấm chạy.</li>
</ul>

<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 — Tài liệu chính thức</span><span class="lc-sub">Tài liệu chuẩn về scenarios, group(), tag theo endpoint, dữ liệu test SharedArray và ngưỡng threshold.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🟥</span>
  <span class="lc-body"><span class="lc-title">Redis — Tài liệu chính thức</span><span class="lc-sub">Chi tiết về maxmemory, chính sách đẩy khoá allkeys-lru, INFO stats (keyspace_hits, keyspace_misses, evicted_keys) và đo cỡ bộ đệm.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Giải thích vì sao phân vị độ trễ tách theo từng endpoint và chỉ số bão hoà lại thiết yếu khi nhiều luồng dùng chung tài nguyên.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">💬</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages</span><span class="lc-sub">Câu chuyện production thật về độ lệch phân vùng nóng (hot partition), request coalescing và tác động lên độ trễ đuôi p99.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem sự cố CSDL 31/01/2017</span><span class="lc-sub">Báo cáo chính thức cho thấy đợt tải spam bất ngờ gây trễ bản sao CSDL ra sao trước chuỗi sự cố khôi phục.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected — Reliability Pillar</span><span class="lc-sub">Hướng dẫn kiểm thử bằng lưu lượng sát thực tế, cô lập môi trường test và bảo vệ backend trước đòn phá cache.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.4 — Pass/fail criteria from SLOs|||2.4 — Tiêu chí đạt/không đạt lấy từ SLO",
      slug: "perf-2-4-tieu-chi",
      type: "LESSON",
      isFreePreview: true,
      description: "Cách chuyển SLO sản xuất thành tiêu chí đạt/không đạt (p95 < X ms, lỗi < Y% ở Z RPS) viết trước khi chạy load test, chấm tự động theo 4 lớp Hợp lệ – Đúng nghiệp vụ – SLO – Hàng rào cho từng endpoint, xử lý nhiễu giữa nhiều lần chạy, và tránh bẫy gộp toàn cục, lỗi nhanh làm đẹp p95 hay cỡ mẫu quá nhỏ.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.4 · Test types and workload models</span>
<h2>A load test without pre-written pass/fail criteria is just a pretty chart</h2>
<p class="lead">You can pick the right test shape (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-1-loai-test">Lesson 2.1</a>), use an Open arrival model (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Lesson 2.2</a>), and send realistic multi-step traffic with Zipfian data (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-3-kich-ban">Lesson 2.3</a>) — and still waste the entire afternoon if you only decide what "good" looks like <em>after</em> seeing the graphs. By the end of this lesson, you will translate long-term production <strong>SLOs</strong> (Service Level Objectives) into concrete four-part <strong>pass/fail criteria</strong> written <em>before</em> running a test, prove live how a blended global threshold hides a dying booking endpoint, build a 4-layer automated gate (Validity + Correctness + SLO + Guardrail) against a real 200,000-row database, handle run-to-run variance across repeated runs, and catch three classic scoring traps: fast-fail latency poisoning, soft HTTP 200 errors, and statistically meaningless small samples.</p>

<h3>1. Why a test without pre-written criteria is just a pretty chart</h3>
<p>Return to our lunchtime <strong>pho shop</strong> analogy. Suppose you hold a dress rehearsal before grand opening day. Everyone works hard, you collect a stack of timestamps, and afterwards you plot a colourful graph showing that the slowest 5% of diners waited 11 minutes for a bowl. If you never wrote down a pass/fail rule beforehand, human psychology immediately takes over: <em>"Well, 11 minutes isn&#39;t terrible for a busy lunch — let&#39;s call &lt; 15 minutes a pass!"</em> That mental shortcut has a name in psychology and engineering: <strong>hindsight bias</strong>, leading directly to <strong>moving the goalposts</strong> (silently loosening the target after seeing the numbers so you can feel good and ship on schedule).</p>
<p>Now imagine the opposite: <strong>before</strong> opening the door for the rehearsal, the owner and head chef sign a one-line contract on the whiteboard: <em>"At 60 bowls/minute for 15 minutes straight, 95% of bowls must reach the table in under 4 minutes, wrong/dropped orders must stay below 0.5%, and the kitchen ticket queue must never exceed 15 bowls."</em> Suddenly the rehearsal is no longer a debate or a beauty contest — it produces an unambiguous <strong>PASS</strong> or <strong>FAIL</strong>.</p>
<p>In software teams — whether in a team capstone project or an internship — dropping a green screenshot in Slack without a verdict triggers the same immediate question from every Tech Lead: <strong>"Great chart — so is this build safe to deploy to production or not?"</strong> A load test exists to make a <em>release decision</em>, not to decorate a slide deck.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Derive criteria from SLO</span><span class="lz-d">Translate production SLOs and peak traffic into <code>p95 &lt; X ms</code>, <code>err &lt; Y%</code> at <code>Z RPS</code> per endpoint — plus validity and resource guardrails.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Lock &amp; commit BEFORE running</span><span class="lz-d">Write the thresholds into Git (a JSON/k6 config and 1-page test charter) and get Tech Lead / PM sign-off <em>before</em> firing the first request.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Run &amp; let the machine judge</span><span class="lz-d">Execute the scenario and have the runner emit exit code <code>0</code> (PASS) or non-zero (FAIL) automatically — zero subjective eyeballing.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">If FAIL, fix code — not the bar</span><span class="lz-d">Keep the locked criteria untouched, locate the bottleneck, and apply <strong>one</strong> targeted fix at a time.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Re-measure to confirm PASS</span><span class="lz-d">Re-run under the exact same locked criteria and archive both BEFORE and AFTER tables into your performance log.</span></div>
</div>

<div class="note-ct"><strong>Real cuongthai.com lesson:</strong> After two real production incidents — <strong>02/07/2026</strong> (a half-built image missing <code>/api/v1/gifs</code> returned <code>404</code>) and <strong>18/08/2026</strong> (wrong Alpine/musl Dockerfile while Prisma needed glibc caused ~7 minutes of <code>502</code> even though the build was green) — cuongthai.com stopped trusting "looks fine" manual checks. It added an automated post-deploy smoke gate with an explicit binary rule: hit every core GET route, and any <code>404</code> or failure immediately marks the deploy broken. Likewise, when testing the AI gateway, an error (<code>Upstream stream ended without a terminal response event</code>) was nearly blamed on a broken model until checking revealed another benchmark was running concurrently on the same host — proving that <em>clean test conditions</em> must be part of your criteria too.</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Moving the goalposts after seeing the result.</strong> Running a load test first, seeing <code>p95 = 480 ms</code>, and then writing <em>"Target: p95 &lt; 500 ms — PASSED!"</em> into your report destroys the entire purpose of performance testing. Because the human brain rationalizes whatever number appears, post-hoc criteria always pass — right up until launch day when real network latency pushes 480 ms past 1 second. Lock your criteria in Git <em>before</em> the test runs; if a threshold truly needs changing later, require an explicit SLO change review separate from the release PR.</p></div>

<h3>2. From a 30-day production SLO to a 10-minute load test gate</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability &amp; Monitoring 9.3 — SLO, Error Budget, and Burn Rate</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">System Design 1.4 — SLO, Error Budget, and Design for Failure</a> (and <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a> overall): those lessons defined SLI, SLO, SLA, the 30-day error-budget conversion table, multi-window burn-rate alerts, and Tier 0/1/2 service criticality. <em>Quick refresher if you have not taken those courses yet:</em> an <strong>SLI</strong> (Service Level Indicator) is the metric you measure (such as <code>p95</code> latency or error rate), an <strong>SLO</strong> is the target you commit to (such as 99.9% success over 30 days), and <strong>Tier 0</strong> labels mission-critical routes whose outage stops the core business (like booking or checkout, as opposed to Tier 1 supporting read routes). Here we go deeper into what happens next: <strong>converting a long-horizon 30-day production SLO into exact pass/fail thresholds for a 5–15 minute load test.</strong></p></div>

<p>Many beginners assume you can copy a production SLO verbatim into a load test script: <em>"Our production SLO is 99.9% availability and p95 &lt; 400 ms, so let&#39;s just type <code>err &lt; 0.1%</code> and <code>p95 &lt; 400 ms</code>."</em> That shortcut fails for <strong>three concrete engineering reasons</strong>:</p>
<ol>
<li><strong>Compressed time window (peak-only vs. 30-day average):</strong> A 30-day production SLO blends quiet 03:00 AM hours with busy 07:00 AM peaks. A 10-minute load test simulates <em>non-stop peak load</em>. If your API throws <code>1.0%</code> errors during a peak load test while your 30-day SLO is <code>99.9%</code> (<code>0.1%</code> error budget), you are running at a <strong>10&times; burn rate</strong> (consuming your monthly error budget 10 times faster than the steady 30-day allowance — at that pace, a full month&#39;s error budget would vanish in just 3 days!). Conversely, demanding <code>&lt; 0.1%</code> errors on a tiny 200-request smoke test is statistically broken because a single transient blip equals <code>0.5%</code> (we will prove this math in Demo 3).</li>
<li><strong>End-to-end latency budget (what the load generator does NOT include):</strong> A user-facing SLO of <code>p95 &lt; 400 ms</code> includes mobile 4G/Wi-Fi round-trip time, TLS handshake, Cloudflare edge proxy, Nginx reverse proxy, your Express/Spring Boot API, and PostgreSQL/Redis. When your load generator hits the API directly inside staging or over localhost (<code>127.0.0.1</code>), network + CDN latency is nearly zero. If you leave the API threshold at <code>400 ms</code>, real users will hit roughly <code>400 ms</code> internal API time plus an assumed <code>~135 ms</code> of network and edge overhead &rArr; blowing straight past the <code>400 ms</code> SLO. You must reserve a conservative allowance for external hops plus a safety margin to get the <strong>API-internal latency budget</strong>.</li>
<li><strong>Different test types answer different questions (connecting <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-1-loai-test">Lesson 2.1</a>):</strong> You cannot reuse the exact same pass/fail numbers across Smoke, Load, Stress, Spike, Soak, and Breakpoint tests. Load tests enforce full SLO compliance at target peak <code>Z RPS</code>; Stress/Spike tests relax latency slightly above peak but add a strict <strong>recovery-time criterion</strong> (return to normal SLO within <code>T</code> seconds after load drops); Soak tests add <strong>memory growth slope</strong> and <strong>open-connection stability</strong>; Breakpoint tests use the SLO threshold as a <strong>stop condition</strong> to record maximum sustainable <code>Z_max</code>.</li>
</ol>

<p>Below is a <strong>conservative, hand-picked planning budget</strong> (not measured production numbers) showing how you might partition an end-to-end <code>400 ms</code> user target on LabFlow so that your internal API load-test gate stays safely tighter than the browser-facing number:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">User-facing target</span><span class="lz-v"><strong>&lt; 400 ms p95</strong> — feels crisp to students clicking search/booking on LabFlow (browser click to rendered JSON data).</span></div>
<div class="lz-layer"><span class="lz-k">Mobile 4G / Campus Wi-Fi + TLS</span><span class="lz-v"><strong>~110 ms (assumption — measure real RTT from your own machine/network)</strong> — outside your VPS control; varies with student signal strength and ISP routing.</span></div>
<div class="lz-layer"><span class="lz-k">Cloudflare Edge &rarr; Nginx</span><span class="lz-v"><strong>~25 ms (illustrative assumption)</strong> — edge routing, TLS termination, and reverse-proxy forwarding to the Docker container.</span></div>
<div class="lz-layer"><span class="lz-k">Safety margin (chosen by hand)</span><span class="lz-v"><strong>~145 ms (buffer we choose intentionally)</strong> — absorbs GC pauses, concurrent background jobs, staging-vs-prod differences (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-5-moi-truong">Lesson 2.5</a>), and tail-latency overlap.</span></div>
<div class="lz-layer"><span class="lz-k">API + DB load-test budget</span><span class="lz-v"><strong>&lt; 120 ms p95</strong> — the conservative starting threshold you lock into your staging load test for <code>POST /api/bookings</code> (and even tighter, <code>&lt; 40 ms</code>, for cached reads).</span></div>
</div>

<p><strong>Important math check:</strong> End-to-end <code>p95</code> &ne; the sum of per-hop <code>p95</code> values — as you learned in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Lesson 1.1</a>, percentiles are <em>not</em> additive. Treat the breakdown above strictly as a conservative hand-picked planning budget with generous headroom, and always verify real end-to-end latency by measuring end-to-end in staging or production telemetry.</p>

<p>Because of those three realities, every well-formed pass/fail criterion must contain <strong>four mandatory parts</strong> — missing even one makes the rule ambiguous:</p>
<ol>
<li><strong>What metric (SLI):</strong> e.g. <code>OK_p95</code> (latency of successful HTTP 200 responses only!), <code>OK_p99</code>, HTTP error rate, business content check rate.</li>
<li><strong>What threshold:</strong> exact operator and unit — e.g. <code>&lt; 120 ms</code>, <code>&lt; 0.5%</code>, <code>&gt;= 99.9%</code> (never vague words like "fast" or "acceptable").</li>
<li><strong>Under what workload condition:</strong> target arrival rate <code>Z RPS</code>, Open vs. Closed model, scenario mix, duration, and warm-up exclusion — e.g. <em>"at Open 150 RPS realistic mix for 10 min after 2 min warm-up."</em></li>
<li><strong>Over what scope &amp; resource guardrails:</strong> which specific route/tier (never only a blended global average!), what is excluded (e.g. <code>/api/health</code>), and host guardrails (e.g. peak CPU &lt; 75%, event loop lag &le; 40 ms, zero OOM restarts, DB pool saturation &lt; 80%).</li>
</ol>

<p>Here are <strong>illustrative starting examples</strong> across the test types from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-1-loai-test">Lesson 2.1</a> — these multipliers and timers are <em>not</em> universal industry standards; tune every number to match your own project&#39;s SLO, traffic profile, and risk tolerance:</p>

<table>
<thead>
<tr><th>Test type</th><th>Load condition (<code>Z</code>)</th><th>Illustrative starting SLO criteria (tune to your SLO)</th><th>Illustrative Guardrail / Recovery criterion</th></tr>
</thead>
<tbody>
<tr><td><strong>Smoke</strong></td><td>1–5 VUs, 30–60 s</td><td><code>Err = 0%</code>, <code>BizCheck = 100%</code>, e.g. <code>p95 &lt; 1.5&times;</code> baseline</td><td>Zero uncaught exceptions or <code>404</code> on core routes</td></tr>
<tr><td><strong>Load</strong></td><td>Target peak <code>Z RPS</code> (Open), 10–15 min</td><td>Every route meets its locked <code>p95/p99</code> &amp; <code>Err%</code> SLO; e.g. <code>sent_rps &gt;= 95% Z</code></td><td>e.g. CPU &lt; 75%, event loop lag &le; 40 ms, DB pool &lt; 80%, 0 restarts</td></tr>
<tr><td><strong>Stress / Spike</strong></td><td>e.g. <code>1.5&times;–3&times; Z RPS</code> burst, then drop to <code>Z</code></td><td>Tier 0 core stays alive (graceful <code>429/503</code> shedding allowed above <code>Z</code>, zero <code>500</code> crashes)</td><td><strong>Recovery:</strong> returns within normal Load SLO within e.g. <code>&le; 60 s</code> after burst ends</td></tr>
<tr><td><strong>Soak</strong></td><td>e.g. <code>0.7&times;–0.8&times; Z RPS</code>, 2–8 hours</td><td>Same <code>p95/Err%</code> SLO at hour 8 as at minute 15 (e.g. no drift &gt; 15%)</td><td><strong>Stability:</strong> flat heap trend (no monotonic leak), flat DB connections &amp; FDs</td></tr>
<tr><td><strong>Breakpoint</strong></td><td>Ramp <code>0 &rarr; &infin;</code> until stop rule triggers</td><td>SLO threshold acts as the <strong>auto-abort ceiling</strong> (e.g. abort if <code>p95 &gt; 2&times; SLO</code> or <code>Err &gt; 5%</code> for 30 s)</td><td>Output is a number: max sustainable <code>Z_max</code> with e.g. <code>&ge; 30%</code> headroom (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Lesson 12.1</a>)</td></tr>
</tbody>
</table>

<h3>3. Demo 1: Why a blended global threshold says PASS while your booking route is dying</h3>
<p>One of the costliest mistakes in real backend teams is putting a <strong>single blended global threshold</strong> on the whole API — for example, <code>overall_p95 &lt; 80 ms</code> and <code>overall_err &lt; 1.5%</code>. Think about the arithmetic of percentiles from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Lesson 1.1</a>: on a real web app (like LabFlow or an e-commerce store), <strong>reads make up 90–96% of traffic</strong>, while the money-making or mission-critical write route (<code>POST /api/bookings</code> or <code>POST /api/checkout</code>) is only <strong>3–5%</strong> of total HTTP requests.</p>
<p>Do the math before running a single line of code: if <code>POST /api/bookings</code> is only <strong>4%</strong> of requests, then even if <em>every single booking takes 200 ms</em>, 96% of requests are still fast reads under 35 ms — so the <strong>global 95th percentile stays around ~33 ms</strong>! And if 15% of bookings return <code>503</code>, that is only <code>4% &times; 15% = 0.6%</code> of global traffic — comfortably below a <code>1.5%</code> global error bar!</p>
<p>Let us prove this live in <code>chay/perf-2-4-tieu-chi/01-global-vs-per-endpoint-slo.mjs</code>. We lock a concrete criteria object <strong>BEFORE</strong> running anything (Open arrival rate <code>150 RPS &times; 2.0 s = 300 reqs</code> across 4 LabFlow routes, separate server process on <code>127.0.0.1:19731</code>). <em>Scope note:</em> this 2-second mini-demo is kept intentionally short so it finishes in seconds on your laptop to demonstrate the <strong>blended-global blind spot</strong>; a real release gate must run long enough to meet the minimum sample size <em>per route</em> (as we prove in Trap C, Section 5). In <code>RUN 1 (BEFORE)</code>, <code>POST /api/bookings</code> synchronously generates a PDF and sends email inside the HTTP request with tight concurrency; in <code>RUN 2 (AFTER)</code>, we move PDF/email to an async queue and re-run against the <strong>exact same pre-locked criteria</strong>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-2-4-tieu-chi/01-global-vs-per-endpoint-slo.mjs (pre-locked criteria BEFORE running)</span>
const CRITERIA = {
  targetRps: 150,
  minSentRpsRatio: 0.90,
  global: { p95Ms: 80, errPct: 1.5 },
  endpoints: {
    &#39;GET /api/rooms&#39;:        { tier: &#39;Tier 1&#39;, p95Ms: 40,  errPct: 0.5 },
    &#39;GET /api/rooms/:id&#39;:    { tier: &#39;Tier 1&#39;, p95Ms: 40,  errPct: 0.5 },
    &#39;GET /api/rooms/search&#39;: { tier: &#39;Tier 1&#39;, p95Ms: 90,  errPct: 1.0 },
    &#39;POST /api/bookings&#39;:    { tier: &#39;Tier 0&#39;, p95Ms: 120, errPct: 0.5 },
  },
};

function pickRoute(u) {
  <span class="tok-comment">// Realistic read-heavy mix: 56% list, 28% detail, 12% search, 4% booking write (Tier 0)</span>
  if (u &lt; 0.56) return { key: &#39;GET /api/rooms&#39;,        method: &#39;GET&#39;,  path: &#39;/api/rooms&#39; };
  if (u &lt; 0.84) return { key: &#39;GET /api/rooms/:id&#39;,    method: &#39;GET&#39;,  path: &#39;/api/rooms/12&#39; };
  if (u &lt; 0.96) return { key: &#39;GET /api/rooms/search&#39;, method: &#39;GET&#39;,  path: &#39;/api/rooms/search?q=lab&#39; };
  return               { key: &#39;POST /api/bookings&#39;,    method: &#39;POST&#39;, path: &#39;/api/bookings&#39; };
}</code></pre>

<p>Run Demo 1 on your machine (Node 22+, zero external packages):</p>
<pre><code class="language-bash">node chay/perf-2-4-tieu-chi/01-global-vs-per-endpoint-slo.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, separate server process on <code>127.0.0.1:19731</code>, Open 150 RPS &times; 2 s, single run — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Server 127.0.0.1:19731 (separate process)
Pre-locked SLO criteria BEFORE running: Open 150 RPS x 2s (2s mini-demo for mechanism; real gates need &gt;=600+ reqs/route) | Single run — numbers on your machine will differ

=== RUN 1 — BEFORE (POST /api/bookings blocks on sync email/PDF, only 4% of traffic) ===
Generator Sent RPS: 150.0 / 150 target (late=0 =&gt; VALID) | Completed: 138.6 RPS (300 reqs in 2.16s)
GLOBAL ONLY : OK_p95=33.3ms (&lt;80ms: PASS) | Err=0.67% (&lt;1.5%: PASS) =&gt; GLOBAL PASS

Route                 | Tier   | Reqs | OK_p95  | Limit   | Err%   | Limit  | Status
----------------------+--------+------+---------+---------+--------+--------+-------
GET /api/rooms        | Tier 1 |  170 |  11.7ms |   &lt;40ms |   0.0% |  &lt;0.5% | PASS
GET /api/rooms/:id    | Tier 1 |   70 |  14.4ms |   &lt;40ms |   0.0% |  &lt;0.5% | PASS
GET /api/rooms/search | Tier 1 |   47 |  33.3ms |   &lt;90ms |   0.0% |  &lt;1.0% | PASS
POST /api/bookings    | Tier 0 |   13 | 209.7ms |  &lt;120ms |  15.4% |  &lt;0.5% | FAIL
FINAL GATE VERDICT: FAIL (exit 1 — BLOCK release!)

=== RUN 2 — AFTER (moved PDF/email to async queue; EXACT same pre-locked criteria) ===
Generator Sent RPS: 150.1 / 150 target (late=0 =&gt; VALID) | Completed: 149.7 RPS (300 reqs in 2.00s)
GLOBAL ONLY : OK_p95=31.5ms (&lt;80ms: PASS) | Err=0.00% (&lt;1.5%: PASS) =&gt; GLOBAL PASS

Route                 | Tier   | Reqs | OK_p95  | Limit   | Err%   | Limit  | Status
----------------------+--------+------+---------+---------+--------+--------+-------
GET /api/rooms        | Tier 1 |  170 |  11.8ms |   &lt;40ms |   0.0% |  &lt;0.5% | PASS
GET /api/rooms/:id    | Tier 1 |   70 |  14.3ms |   &lt;40ms |   0.0% |  &lt;0.5% | PASS
GET /api/rooms/search | Tier 1 |   47 |  33.7ms |   &lt;90ms |   0.0% |  &lt;1.0% | PASS
POST /api/bookings    | Tier 0 |   13 |  27.7ms |  &lt;120ms |   0.0% |  &lt;0.5% | PASS
FINAL GATE VERDICT: PASS (exit 0 — safe to deploy)</div>

<p>Stare at the two lines of <code>RUN 1 — BEFORE</code> right next to each other:</p>
<ul>
<li><strong>What a blended global gate saw:</strong> <code>OK_p95 = 33.3 ms (&lt; 80 ms: PASS)</code> and <code>Err = 0.67% (&lt; 1.5%: PASS)</code> &rArr; <strong>GLOBAL PASS!</strong> A team using only global thresholds would deploy this release straight to production.</li>
<li><strong>What the per-endpoint SLO gate caught:</strong> LabFlow&#39;s Tier 0 core route <code>POST /api/bookings</code> gave a <strong>clear failure signal</strong> — <code>209.7 ms</code> OK_p95 (well above its <code>120 ms</code> budget) and <code>2/13</code> requests rejected (<code>15.4%</code> vs. the <code>&lt; 0.5%</code> budget). The gate immediately returned <code>FAIL (exit 1 — BLOCK release!)</code>. <em>(Be honest about sample size here: with only <code>13</code> booking requests in a 2-second mini-demo, <code>p95</code> is effectively the single slowest request and <code>15.4%</code> is just <code>2/13</code> — a clear signal of trouble, not a precise statistical estimate. In a real 10-minute staging load test at 150 RPS, that 4% route receives ~3,600 requests, well above the per-route floor from Trap C.)</em></li>
<li><strong>Measure &rarr; fix &rarr; re-measure (<code>RUN 1 &rarr; RUN 2</code>):</strong> After moving PDF generation and confirmation email to an async background worker and re-running against the <em>exact same pre-locked criteria</em>, <code>POST /api/bookings</code> drops sharply in latency (<code>209.7 ms &rarr; 27.7 ms</code>) with <code>0/13</code> errors, while server completion rate recovers from <code>138.6 &rarr; 149.7 RPS</code>. In this mini-demo it passes every rule (<code>PASS, exit 0</code>); on a real staging gate you would confirm that pass over a full-length run with <code>&ge; 600+</code> booking samples and multiple repetitions (Section 6).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Relying on a single blended global <code>p95</code> and error rate.</strong> Low-volume write routes (checkout, booking, login, password reset) typically represent only 2–6% of total HTTP traffic. By the mathematical definition of the 95th percentile, a route taking under 5% of volume can completely break without moving global <code>p95</code> at all! Always define <strong>per-endpoint (or per-Tier) criteria</strong> in addition to global health bars.</p></div>

<h3>4. Demo 2: A 4-layer automated gate (Validity + Correctness + SLO + Guardrail) on a 200,000-row database</h3>
<p>Even per-endpoint SLO numbers are not enough on their own. Suppose your load generator stalled halfway through the test and only dispatched <code>40 RPS</code> instead of <code>220 RPS</code>: your server barely broke a sweat, so <code>p95 = 2 ms</code> and <code>Err = 0%</code> — a completely <strong>invalid test</strong> masquerading as a green pass! Or suppose the API passed <code>p95</code> at <code>14 ms</code>, yet Node.js event loop lag hit <code>171 ms</code> right on the cliff of saturation (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-3-bao-hoa">Lesson 1.3</a>): 5% more traffic tomorrow will tip it over.</p>
<p>That is why production-grade pass/fail criteria are organized into <strong>four stacked gates</strong>, evaluated in strict order:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Validity Gate — Did the load generator actually fire the intended load?</div><div class="lz-nsub">Verify generator dispatch rate <code>sent_rps &gt;= 90–95% of target Z</code>, zero schedule slips / dropped iterations (<code>late_dispatches == 0</code>), and minimum sample count <code>N</code> reached. An invalid run is neither PASS nor FAIL — fix the load generator or environment and re-run.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Correctness Gate — Did HTTP 200 replies carry valid business data?</div><div class="lz-nsub">Verify <code>business_checks &gt;= 99.9%</code> (non-empty JSON, expected schema, no soft error payload disguised inside HTTP 200).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Per-Endpoint SLO Gate — Did every tier hit its latency &amp; error targets?</div><div class="lz-nsub">Verify <code>OK_p95</code>, <code>OK_p99</code> (computed on successful responses only!) and <code>HTTP Err%</code> separately for every critical endpoint.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Resource Guardrail Gate — Is there safe headroom left?</div><div class="lz-nsub">Verify Node.js event loop lag, CPU utilization, DB connection pool usage, heap growth, and zero container OOM restarts.</div></div></div>
</div>

<p><strong>Crucial Open-model distinction — "generator fell behind" vs. "slow server stretched the tail":</strong> Do <em>not</em> confuse <code>sent_rps</code> (how fast the load generator dispatched requests on schedule) with <code>completed_rps</code> (total finished responses divided by total time waiting for the slowest responses to drain). If the <em>load generator</em> stalls and cannot fire <code>Z RPS</code> (causing late dispatches or dropped iterations), the run is <strong>INVALID</strong> — you never tested the system at <code>Z RPS</code>, so fix the generator and re-run. By contrast, if the load generator fires cleanly at <code>220 RPS</code> (<code>sent_rps</code> PASS, <code>late_dispatches = 0</code>) while a slow server stretches the drain tail so <code>completed_rps</code> drops to <code>153 RPS</code>, the run is <strong>100% VALID</strong> — and the server earns a genuine <strong>SLO FAIL</strong>!</p>

<p>Let us run this exact 4-layer gate live in <code>chay/perf-2-4-tieu-chi/02-slo-gate-4-layers-before-after.mjs</code>. The separate LabFlow API server (<code>127.0.0.1:19732</code>) queries a real <strong>200,000-row relational table</strong> in <code>node:sqlite</code> (<code>GET /api/bookings/by-student?code=SE...</code>; using built-in <code>node:sqlite</code> keeps this Chapter 2 criteria demo runnable on any Node 22+ laptop with zero setup, while Chapter 8 dives into PostgreSQL-specific <code>EXPLAIN (ANALYZE, BUFFERS)</code> and <code>pg_stat_statements</code> via <code>cong-cu/pg-tam.mjs</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>). <em>Scope note:</em> this 2-second mini-demo sends 440 requests (so <code>p99</code> rests on only ~4–5 tail points) to illustrate the 4-layer gate mechanics; real staging gates run long enough to gather thousands of samples per route. Watch what happens at Open <code>220 RPS</code> BEFORE and AFTER adding a single B-tree index, with the pre-locked criteria unchanged:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-2-4-tieu-chi/02-slo-gate-4-layers-before-after.mjs (4-layer pre-locked gate)</span>
const CRITERIA = {
  validity:    { minSentRpsRatio: 0.90, maxLateDispatches: 0, minSamples: 350 },
  correctness: { minCheckPct: 99.9 },
  slo:         { okP95Ms: 15.0, okP99Ms: 30.0, errPct: 0.5 },
  guardrail:   { maxEventLoopLagMs: 40.0 },
};
<span class="tok-comment">// Server runs: SELECT id, room_id, slot FROM lab_bookings WHERE student_code = ? (200,000 rows)</span>
<span class="tok-comment">// Fix between runs: CREATE INDEX IF NOT EXISTS idx_bookings_student ON lab_bookings(student_code);</span></code></pre>

<p>Run Demo 2 on your machine:</p>
<pre><code class="language-bash">node chay/perf-2-4-tieu-chi/02-slo-gate-4-layers-before-after.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, separate server process on <code>127.0.0.1:19732</code> + 200,000-row <code>node:sqlite</code>, Open 220 RPS &times; 2 s, single run — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Server 127.0.0.1:19732 + node:sqlite (200,000 rows)
Pre-locked 4-layer gate: Open 220 RPS x 2s (2s mini-demo for mechanism; real p99 needs thousands of reqs) | Single run — numbers on your machine will differ

=== BEFORE (no index on lab_bookings.student_code) ===
Query plan: SCAN lab_bookings | OK_p50=136.84ms | Completed=153.4 RPS | Elapsed=2.87s
Layer         | Metric           | Measured     | Threshold    | Result
--------------+------------------+--------------+--------------+-------
1.Validity    | sent_rps (gen)   |    220.0 RPS |   &gt;= 198 RPS | PASS
1.Validity    | late_dispatches  |        0 req |     &lt;= 0 req | PASS
1.Validity    | sample_count     |      440 req |   &gt;= 350 req | PASS
2.Correctness | business_checks  |       100.0% |     &gt;= 99.9% | PASS
3.SLO         | ok_latency_p95   |   1582.61 ms |    &lt; 15.0 ms | FAIL
3.SLO         | ok_latency_p99   |   1748.70 ms |    &lt; 30.0 ms | FAIL
3.SLO         | http_error_rate  |        0.00% |       &lt; 0.5% | PASS
4.Guardrail   | event_loop_lag   |     171.1 ms |     &lt;= 40 ms | FAIL
VERDICT: FAIL (exit 1 — valid load, system breached SLO/Guardrail — release blocked!)

=== AFTER (added B-tree index; EXACT same pre-locked criteria) ===
Query plan: SEARCH lab_bookings USING INDEX idx_bookings_student (student_code=?) | OK_p50=0.28ms | Completed=220.5 RPS | Elapsed=2.00s
Layer         | Metric           | Measured     | Threshold    | Result
--------------+------------------+--------------+--------------+-------
1.Validity    | sent_rps (gen)   |    220.2 RPS |   &gt;= 198 RPS | PASS
1.Validity    | late_dispatches  |        0 req |     &lt;= 0 req | PASS
1.Validity    | sample_count     |      440 req |   &gt;= 350 req | PASS
2.Correctness | business_checks  |       100.0% |     &gt;= 99.9% | PASS
3.SLO         | ok_latency_p95   |      0.47 ms |    &lt; 15.0 ms | PASS
3.SLO         | ok_latency_p99   |      0.74 ms |    &lt; 30.0 ms | PASS
3.SLO         | http_error_rate  |        0.00% |       &lt; 0.5% | PASS
4.Guardrail   | event_loop_lag   |       2.0 ms |     &lt;= 40 ms | PASS
VERDICT: PASS (exit 0 — release approved)</div>

<p>Notice how cleanly all four layers separated test health from system health in that real run:</p>
<ul>
<li><strong>Valid load, genuine system FAIL despite 0% HTTP errors (<code>BEFORE</code>):</strong> Layer 1 (<code>1.Validity</code>) passed completely (<code>sent_rps = 220.0 RPS</code>, <code>late_dispatches = 0</code>), proving the load generator applied full Open load cleanly — <code>Completed</code> dropped to <code>153.4 RPS</code> (over <code>Elapsed = 2.87 s</code>) solely because the slow server stretched the response tail. Layer 2 (<code>2.Correctness = 100.0%</code>) and <code>http_error_rate = 0.00%</code> also passed because nothing crashed. Yet the unindexed full table scan (<code>SCAN lab_bookings</code> across 200,000 rows) caused Layer 3 (<code>3.SLO</code>) to fail badly (<code>ok_latency_p95 = 1582.61 ms</code> vs. <code>&lt; 15.0 ms</code>, <code>p99 = 1748.70 ms</code> vs. <code>&lt; 30.0 ms</code>) and Layer 4 (<code>4.Guardrail</code>) to flag <code>event_loop_lag = 171.1 ms</code> (&gt; <code>40 ms</code>) — emitting an unambiguous <code>FAIL (exit 1)</code>.</li>
<li><strong>One targeted fix, verified on the same locked 4-layer gate (<code>AFTER</code>):</strong> Adding a single B-tree index switched the query plan to <code>SEARCH lab_bookings USING INDEX idx_bookings_student</code>. Against the <em>exact same pre-locked gate</em>, <code>Completed</code> caught right back up to <code>220.5 RPS</code> (<code>Elapsed = 2.00 s</code>), <code>ok_latency_p95</code> dropped from <code>1582.61 ms &rarr; 0.47 ms</code>, <code>ok_latency_p99</code> fell from <code>1748.70 ms &rarr; 0.74 ms</code>, and event loop lag dropped from <code>171.1 ms &rarr; 2.0 ms</code> — passing all 8 checks across all 4 layers (<code>PASS, exit 0</code>).</li>
</ul>

<h3>5. Demo 3: Three silent traps that produce fake PASS results</h3>
<p>Even engineers who write criteria ahead of time get tricked by three subtle scoring bugs. Let us expose all three in <code>chay/perf-2-4-tieu-chi/03-criteria-traps-fast-err-sample-check.mjs</code> (separate server on <code>127.0.0.1:19734</code>):</p>
<ol>
<li><strong>Trap A — Fast-Fail Latency Poisoning:</strong> When an overloaded backend rejects 35% of traffic with <code>503 POOL_EXHAUSTED</code> in <code>1 ms</code> while the remaining 65% successful requests slow down to an <code>85 ms</code> tail, computing <code>p95</code> across <em>all</em> responses mixes those fast 1 ms errors into the distribution — actually pulling <code>p95_all</code> <em>lower</em> than when the system was healthy! Always measure latency percentiles on <strong>successful responses only</strong> (<code>OK_p95</code>) and pair them with an error-rate threshold.</li>
<li><strong>Trap B — Soft HTTP 200 Errors (Missing Business Checks):</strong> Many Express/Spring/GraphQL APIs catch an internal timeout and return <code>HTTP 200 OK</code> in <code>1–2 ms</code> with a body like <code>{"ok":false,"error":"DB_READ_TIMEOUT","rooms":[]}</code>. Your load tool records <code>0.0% HTTP errors</code> and a blazing <code>2.7 ms p95</code>! Only a <strong>business check criterion</strong> (<code>BizCheck &gt;= 99.9%</code>) catches this silent outage.</li>
<li><strong>Trap C — Small Sample Size (the Statistical Rule of 3):</strong> Suppose your error SLO is <code>&lt; 0.5%</code> and you run only <code>100</code> requests. If you see <code>1</code> random error, your rate jumps to <code>1.0%</code> (false alarm); if you see <code>0</code> errors, the <strong>Rule of 3</strong> (95% confidence upper bound <code>3 / N</code>) tells you the true error rate could still be as high as <code>3 / 100 = 3.0%</code> — six times worse than your SLO! <em>Where does <code>3 / N</code> come from?</em> If the true error rate is <code>p</code>, the probability of seeing 0 errors in <code>N</code> independent requests is <code>(1 &minus; p)^N &approx; e^(&minus;pN)</code>; setting that lucky streak chance to <code>5%</code> (<code>0.05</code>) gives <code>pN &approx; &minus;ln(0.05) &approx; 3</code> &rArr; <code>p &approx; 3 / N</code>. So to verify <code>&lt; 0.5%</code> errors at 95% confidence even when observing 0 errors, you need at least <code>N &gt;= 3 / 0.005 = 600</code> requests on that route. Keep <code>3 / N</code> as the strict formula for error-rate floors; for tail latency percentiles like <code>p99</code>, there is no fixed formula — even <code>1,200</code> samples leave only ~12 tail points, so as a <strong>rule of thumb</strong>, trustworthy <code>p99</code> measurements require several thousand samples or more, repeated across multiple runs.</li>
</ol>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-2-4-tieu-chi/03-criteria-traps-fast-err-sample-check.mjs (strict gate vs. naive gate)</span>
const allMs = out.map((x) =&gt; x.ms);
const okMs  = out.filter((x) =&gt; x.ok).map((x) =&gt; x.ms); <span class="tok-comment">// ONLY successful HTTP 200 responses!</span>
const errPct   = (out.filter((x) =&gt; !x.ok).length / out.length) * 100;
const checkPct = (out.filter((x) =&gt; x.ok &amp;&amp; x.validBody).length / out.length) * 100;
<span class="tok-comment">// Strict gate requires ALL THREE: OK_p95 &lt; 55ms AND HTTP_Err &lt; 1.0% AND BizCheck &gt;= 99.9%</span></code></pre>

<p>Run Demo 3 on your machine:</p>
<pre><code class="language-bash">node chay/perf-2-4-tieu-chi/03-criteria-traps-fast-err-sample-check.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, separate server process on <code>127.0.0.1:19734</code>, single run — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Server 127.0.0.1:19734 (separate process)
Pre-locked SLO criteria: OK_p95 &lt; 55ms | HTTP Err &lt; 1.0% | Business Check &gt;= 99.9% | Single run — numbers on your machine will differ

=== PART 1: TRAP A (FAST-FAIL POISONING) &amp; TRAP B (SOFT HTTP 200) ===
Scenario           | p50_all | p95_all |  p95_OK | HTTP_Err | BizCheck | Naive Gate | Strict Gate
-------------------+---------+---------+---------+----------+----------+------------+------------
1. Healthy baseline |  19.9ms |  43.3ms |  43.3ms |     0.0% |   100.0% |       PASS |        PASS
2. 35% fast 503     |  20.7ms |  23.5ms |  85.8ms |    35.0% |    65.0% |    PASS(!) |        FAIL
3. Soft HTTP 200    |   1.9ms |   2.7ms |   2.7ms |     0.0% |     0.0% |    PASS(!) |        FAIL

=== PART 2: TRAP C — SMALL SAMPLE SIZE (RULE OF 3: 95% CI UPPER BOUND = 3/N WHEN 0 ERRORS) ===
Target Error SLO | Min N (1 err = SLO) | Rule-of-3 Min N (0 errs =&gt; 95% CI &lt; SLO) | Rule-of-Thumb Buffer (2x)
-----------------+---------------------+------------------------------------------+--------------------------
&lt; 1.00%          |             100 req |                                  300 req |               &gt;= 600 req
&lt; 0.50%          |             200 req |                                  600 req |              &gt;= 1200 req
&lt; 0.10%          |            1000 req |                                 3000 req |              &gt;= 6000 req
&lt; 0.05%          |            2000 req |                                 6000 req |             &gt;= 12000 req</div>

<p>Look at Row 2 of Part 1 — that single line has fooled countless real-world benchmarks: when 35% of requests fail fast with <code>503</code> in 1 ms, <strong><code>p95_all</code> drops from <code>43.3 ms</code> to <code>23.5 ms</code></strong> (looking nearly 2&times; faster than healthy!), while the real user latency <code>p95_OK</code> actually doubled to <strong><code>85.8 ms</code></strong>! And Row 3 proves that a broken API returning soft-error <code>HTTP 200</code> passes both latency and HTTP-error checks at <code>2.7 ms / 0.0%</code> — only <code>BizCheck = 0.0%</code> slams the brakes. In Part 2, <code>95% CI</code> stands for <strong>95% confidence interval</strong> (if the true error rate were at or above <code>3 / N</code>, your chance of seeing a lucky 0-error streak in <code>N</code> requests would be under 5%): use it as a quick reference so you never try to prove a <code>&lt; 0.1%</code> error SLO with a 500-request test.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating <code>http_req_duration</code> across all statuses and skipping body checks.</strong> Fast 401/403/500/503 responses poison latency percentiles downward, and soft HTTP 200 error payloads hide 100% outages from status-code counters. Always filter latency thresholds to successful status codes (e.g. <code>expected_response:true</code> in k6), enforce <code>http_req_failed</code> alongside latency, and require a strict <code>checks</code> rate on real response fields.</p></div>

<h3>6. Writing a 1-page Test Charter before running — and previewing it in Grafana k6</h3>
<p>Before running any formal load test on LabFlow or at work, commit a short <strong>1-page Test Charter</strong> (for example in <code>docs/perf/charter-v1.4.md</code>) alongside your criteria config. It should take five minutes to fill out and answer every question ahead of time:</p>

<pre><code class="language-text"># Performance Test Charter — LabFlow Registration Peak (Commit: a1b2c3d)
Owner: &lt;your name&gt; | Reviewer: Tech Lead | Target Env: Staging (2 vCPU / 4 GB RAM, PG 14, Redis 8)
Test Type &amp; Model: Load test, Open arrival rate Z = 150 RPS, 10 min (exclude 2 min warm-up)
Repeatability: 3 clean runs — median latency meets SLO, 3/3 runs pass correctness/error/guardrails
Traffic Mix: 56% GET /api/rooms | 28% GET /api/rooms/:id | 12% GET /api/rooms/search | 4% POST /api/bookings

Pre-locked 4-Layer Pass/Fail Criteria (ALL must pass):
  [1. Validity]    sent_rps &gt;= 142.5 RPS (95% of Z), dropped_iterations == 0, total &gt;= 90,000 reqs (&gt;= 3,600 on bookings)
  [2. Correctness] business checks (valid JSON + non-empty payload) &gt;= 99.9%
  [3. SLOs]        GET /api/rooms &amp; :id : OK_p95 &lt; 40ms,  Err &lt; 0.5%
                   GET /api/rooms/search: OK_p95 &lt; 90ms,  Err &lt; 1.0%
                   POST /api/bookings   : OK_p95 &lt; 120ms, OK_p99 &lt; 250ms, Err &lt; 0.5%
  [4. Guardrail]   VPS CPU &lt; 75%, event loop lag p99 &lt;= 40ms, PG active conns &lt; 80% pool, 0 OOM restarts
Emergency Abort: stop test immediately if 5xx &gt; 10% for 30s or VPS RAM &gt; 90%.</code></pre>

<p>When you move to Grafana k6 in Chapter 3, Layers 1–3 of that locked charter — plus the Emergency Abort rule — translate cleanly into a <code>thresholds</code> block tagged by endpoint (while Layer 4 resource guardrails are checked from host/APM metrics alongside k6). Two details save beginners hours of debugging: (1) <code>expected_response:true</code> is a <strong>built-in k6 tag</strong> automatically attached to expected HTTP statuses (<code>200–399</code> by default) — you do <em>not</em> attach it yourself, you only attach your own <code>endpoint</code> tag; and (2) k6 implements the Charter&#39;s <strong>Emergency Abort</strong> via <code>abortOnFail: true</code> + <code>delayAbortEval</code> inside <code>thresholds</code>. <em>(The snippet below is not executed in this lesson — it requires installing the <code>k6</code> binary; the exact same per-endpoint and 4-layer gate logic ran live in Demos 1–3 above. Full k6 threshold syntax, <code>abortOnFail</code>, and CI exit codes are covered in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Lesson 3.3</a>.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// Preview: mapping the locked LabFlow charter into Grafana k6 thresholds (detailed in Lesson 3.3)</span>
export const options = {
  thresholds: {
    <span class="tok-comment">// Layer 1 &amp; 2: Validity + Business Correctness</span>
    dropped_iterations: [&#39;count == 0&#39;],
    checks: [&#39;rate &gt;= 0.999&#39;],
    <span class="tok-comment">// Layer 3: Per-endpoint SLOs (expected_response:true is a built-in k6 tag for HTTP 2xx–3xx; no manual tagging needed)</span>
    &#39;http_req_duration{endpoint:rooms_list,expected_response:true}&#39;:   [&#39;p(95)&lt;40&#39;],
    &#39;http_req_duration{endpoint:rooms_search,expected_response:true}&#39;: [&#39;p(95)&lt;90&#39;],
    &#39;http_req_duration{endpoint:bookings,expected_response:true}&#39;:     [&#39;p(95)&lt;120&#39;, &#39;p(99)&lt;250&#39;],
    &#39;http_req_failed{endpoint:bookings}&#39;:                              [&#39;rate&lt;0.005&#39;],
    <span class="tok-comment">// Emergency Abort: stop the run early if global error rate exceeds 10% after 30s (details in Lesson 3.3)</span>
    http_req_failed: [{ threshold: &#39;rate&lt;0.10&#39;, abortOnFail: true, delayAbortEval: &#39;30s&#39; }],
  },
};</code></pre>

<h4>Handling run-to-run variance: why a real gate never trusts a single run</h4>
<p>Notice that Demos 1–3 print <code>Single run — numbers on your machine will differ</code>. A single 2-second run is fine for teaching a concept, but on a real staging gate a <strong>single run</strong> can pass or fail by sheer luck (a stray GC cycle, a background OS task, or a noisy neighbor on a shared VPS). Production performance gates tame run-to-run variance with three simple rules:</p>
<ul>
<li><strong>Always exclude warm-up before scoring:</strong> Cold JIT compilation, empty DB/Redis caches, and freshly opened TCP/PostgreSQL pools distort the first 1–2 minutes. Run a dedicated warm-up phase and <em>discard its metrics</em> before starting the scored window.</li>
<li><strong>Repeat at least 3 clean runs (<code>N &ge; 3</code>):</strong> Apply <strong>median-of-3</strong> to latency thresholds (<code>OK_p95</code>, <code>OK_p99</code>) so a one-off environment hiccup does not cause a false alarm — while checking that run-to-run spread stays tight (if three identical runs swing wildly by &gt; 15–20%, fix environment noise first instead of trusting the median).</li>
<li><strong>Require 3-of-3 PASS on hard correctness and crash gates:</strong> Never use a median to hide an intermittent bug. Business checks (<code>&gt;= 99.9%</code>), error-rate limits, and zero OOM/<code>500</code> crashes must pass on <strong>every single one of the 3 runs</strong>; if you cannot eliminate hardware noise completely, alternate <code>main</code> vs. candidate runs back-to-back (<code>A-B-A-B</code>) and compare the relative delta.</li>
</ul>

<p>And what should happen the moment a test prints <code>FAIL</code>? Follow a strict discipline so you never corrupt your measurements:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Freeze bar</span><span class="lz-t">Do NOT edit criteria</span><span class="lz-d">Keep the pre-locked thresholds intact. Never quietly bump 120 ms to 150 ms just to turn CI green.</span></div>
<div class="lz-step"><span class="lz-k">2. Check Layer 1</span><span class="lz-t">Verify run validity</span><span class="lz-d">Was another job running on staging? Did the load generator run out of VUs or ports? Fix test noise first.</span></div>
<div class="lz-step"><span class="lz-k">3. Isolate layer</span><span class="lz-t">Pinpoint failing route/gate</span><span class="lz-d">Read which route or guardrail failed (e.g. <code>POST /api/bookings</code> latency vs. event loop lag vs. DB scan).</span></div>
<div class="lz-step"><span class="lz-k">4. Fix one thing</span><span class="lz-t">Profile &rarr; change 1 variable</span><span class="lz-d">Add one index, queue one sync call, or adjust one pool size so you know exactly what moved the needle.</span></div>
<div class="lz-step"><span class="lz-k">5. Re-run &amp; log</span><span class="lz-t">Re-verify on locked bar</span><span class="lz-d">Re-run the exact same charter and record BEFORE vs. AFTER numbers in <code>perf-log.md</code>.</span></div>
</div>

<h3>7. "What if…?", real-world incidents, and the attacker&#39;s angle</h3>
<p>Three practical <strong>"What if…?"</strong> questions every backend developer faces right away:</p>
<ul>
<li><strong>What if my project is brand new (like LabFlow) and has no production SLO yet?</strong> Derive initial criteria from three grounded sources: (1) human perception &amp; Core Web Vitals budgets (under ~100 ms feels instant, under 300–500 ms feels responsive, above 1 s breaks flow); (2) back-of-the-envelope peak RPS from expected student count (<a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">System Design 1.1</a>); and (3) a <strong>regression baseline</strong> — measure your clean v1 build and lock a rule that no future PR may degrade <code>p95</code> by more than 15–20%.</li>
<li><strong>What if a test fails by a tiny margin (say <code>p95 = 128 ms</code> vs. a <code>120 ms</code> target) right before a deadline?</strong> Never silently edit the threshold inside the release PR. Either fix the bottleneck, or open an explicit <strong>SLO exception / waiver</strong> signed by the Tech Lead and Product Owner acknowledging the tradeoff, with a follow-up optimization ticket scheduled in the next sprint.</li>
<li><strong>What if staging has smaller hardware than production (e.g. 2 vCPU vs. 8 vCPU)?</strong> Keep per-request latency criteria (<code>p95</code>) roughly the same (or slightly tighter if staging skips Cloudflare/internet hops), and scale target <code>Z RPS</code> down proportionally — while remembering scaling is rarely perfectly linear (shared DB locks and network I/O behave differently, which we examine carefully in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-5-moi-truong">Lesson 2.5</a>).</li>
</ul>

<p><strong>Real-world incidents that prove why strict pre-defined gates matter:</strong></p>
<ul>
<li><strong>Cloudflare (18/11/2025, official postmortem):</strong> A ClickHouse permission change caused Bot Management&#39;s generated "feature file" to emit duplicate rows, nearly doubling in size and exceeding a hardcoded 200-feature preallocation limit in the FL2 Rust proxy (triggering an unhandled <code>unwrap()</code> panic and widespread <code>5xx</code> errors from 11:20 UTC until full recovery at 17:06 UTC). <em>Lesson for criteria:</em> never test and gate only against tidy happy-path payloads — include boundary guardrails and error-rate gates against oversized configs or unexpected inputs.</li>
<li><strong>CrowdStrike (19/07/2024, official RCA 06/08/2024; Microsoft estimated 8.5 million affected Windows machines):</strong> A Rapid Response Content update (Channel File 291) lacked runtime array-bounds checking, had a logic bug in the Content Validator, and bypassed staged rollout. <em>Lesson for criteria:</em> automated, non-negotiable pre-release gates and progressive rollouts catch failures that human confidence cannot.</li>
<li><strong>HealthCare.gov (01/10/2013) &amp; Ticketmaster Eras Tour presale (15/11/2022) (qualitative):</strong> Both public launches collapsed under launch-day demand when real-world peak throughput exceeded what had been validated ahead of launch. <em>Lesson:</em> passing functional checks at tiny load says nothing unless you lock and pass an explicit <code>Z RPS</code> peak criterion beforehand.</li>
</ul>

<p><strong>Security &amp; blind-spot angle (why incomplete criteria hurt):</strong> If your Test Charter only gates three headline routes and ignores heavy secondary endpoints (such as unpaginated search or CSV export) or omits DB-pool guardrails, either an abusive user or an accidental client retry storm on those unmeasured routes can exhaust the shared PostgreSQL pool and drag down Tier 0 endpoints on the same VPS. Defend by putting every public endpoint under route-level criteria and resource guardrails — backed by query timeouts and bulkheads (<a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">System Design 1.4</a>, <a href="/courses/web-security">Web Security</a>) — and strictly respect the legal boundary from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>: only load-test systems you own (like <code>127.0.0.1</code>) or have written authorization to test.</p>

<h3>How teams do this at work</h3>
<ul>
<li><strong>Sign-off before execution:</strong> Before a major release or campaign (flash sale, registration opening), the performance owner writes a 1-page Test Charter containing the exact SLO-derived table and shares it in a ticket/PR for Tech Lead and PM approval <em>before</em> running the test.</li>
<li><strong>Criteria live in Git as code:</strong> Pass/fail thresholds are stored right next to the k6/JMeter scripts (e.g. <code>perf/thresholds.json</code>), versioned per release so nobody can change a target without leaving a Git commit trail.</li>
<li><strong>Two-tier CI vs. Staging gates:</strong> On every pull request (<a href="/courses/github-actions">GitHub Actions</a>, detailed in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Lesson 4.5</a>), a short smoke/regression gate runs with strict functional + error-rate criteria (tolerant of noisy shared runners); nightly or pre-release, a full Open-model load test runs on dedicated staging against the full per-endpoint SLO table.</li>
<li><strong>Verdict-first performance reports:</strong> Every report sent to a Tech Lead opens with a bold top line — <code>VERDICT: PASS</code> or <code>VERDICT: FAIL (2/12 criteria breached)</code> — followed by a BEFORE vs. AFTER per-endpoint table, never a raw screenshot of a dashboard.</li>
<li><strong>Regression tracking over releases:</strong> Even when a release passes today&#39;s SLO, teams log <code>p95</code> by commit SHA (see <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">Lesson 12.3</a>) to spot "boiling-frog" slowdowns creeping 5 ms slower every sprint until they finally breach the SLO.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>[Intern / Fresher] "How do you decide whether a load test passed or failed, and why must you write criteria before running?"</strong>
  <br><em>Model answer:</em> Pass/fail criteria must come from business/user SLOs and include four parts: metric (<code>OK_p95</code>, error rate, business checks), exact threshold, target load condition (<code>Z RPS</code>, duration, mix), and route/resource guardrails. Writing and locking them beforehand prevents hindsight bias ("moving the goalposts" to accept whatever slow number appears).
  <br><em>Follow-up "why?":</em> "What if your project is a brand-new startup feature with no SLO yet?" &rarr; Start from human UX latency budgets, back-of-the-envelope peak traffic estimates, and a clean v1 baseline regression bar.
  <br><em>Common mistake:</em> Saying "I run the test, look at the Grafana graph, and if it doesn&#39;t crash then it passes."</li>
<li><strong>[Junior, 1–2 yrs] "Our production SLO is 99.9% availability over 30 days and 400 ms p95 at the browser. What thresholds do you put in a 10-minute staging load test?"</strong>
  <br><em>Model answer:</em> Do NOT copy 400 ms or blindly apply 0.1% to a tiny sample. First, set a conservative API-internal latency budget (e.g. <code>p95 &lt; 120–150 ms</code>) reserving ample headroom for external network/TLS/CDN hops — remembering that end-to-end <code>p95</code> is not a simple sum of per-hop <code>p95</code>s, so verify end-to-end on staging. Second, ensure enough requests at peak <code>Z RPS</code> (at least <code>N &gt;= 3 / target_error_rate</code> by the Rule of 3, and thousands of samples across repeated runs for stable <code>p99</code>), and add generator validity (<code>sent_rps &gt;= 95% Z</code>, zero dropped iterations) plus resource guardrails (CPU/pool/lag).
  <br><em>Follow-up "why?":</em> "Why is <code>0.5%</code> error rate dangerous during a 10-minute peak load test if the 30-day SLO is <code>99.9%</code>?" &rarr; Because <code>0.5% / 0.1% = 5&times;</code> error-budget burn rate during every peak hour!
  <br><em>Common mistake:</em> Typing <code>p95 &lt; 400 ms</code> verbatim into an internal localhost/staging test and forgetting external network/CDN latency.</li>
<li><strong>[Mid / Backend, 2–3 yrs] "Our CI load test reported global <code>p95 = 33 ms (&lt; 80 ms)</code> and <code>0.67%</code> errors (<code>&lt; 1.5%</code>), so the pipeline went green — yet checkout broke in production. What went wrong?"</strong>
  <br><em>Model answer:</em> Three classic gate blind spots: (1) <strong>Blended global SLO</strong> — checkout/booking is only ~3–5% of traffic, so even 100% slowness or high failure on checkout barely moves global <code>p95</code> or global error rate; (2) <strong>Fast-fail latency poisoning</strong> — fast <code>503</code> errors pull <code>p95_all</code> downward if you don&#39;t filter to HTTP 200; and/or (3) <strong>Soft HTTP 200 errors</strong> with missing business checks. Fix: enforce per-endpoint thresholds on <code>expected_response:true</code> plus strict body checks.
  <br><em>Follow-up "why?":</em> "How does a 4% route mathematically avoid affecting global <code>p95</code>?" &rarr; Because 96% of requests sit below it, so the 95th percentile mark always lands inside the fast 96% reads!
  <br><em>Common mistake:</em> Blaming "staging wasn&#39;t like production" without noticing the math flaw in the criteria themselves.</li>
<li><strong>[Senior / SRE, 3+ yrs] "How do you keep automated performance gates in CI strict enough to catch real regressions without causing constant flaky failures on shared runners?"</strong>
  <br><em>Model answer:</em> Separate gates by environment and purpose. On noisy shared CI runners, keep gates deterministic: assert functional checks (100%), error rate (0%), query count per request (catches N+1 deterministically!), and wide latency ceilings to catch catastrophic regressions only. Run tight SLO latency/throughput gates on dedicated staging hardware with warm-up excluded, generator validity checks (<code>sent_rps</code>, zero dropped iterations), sufficient sample sizes, and median-of-3 latency (plus 3-of-3 pass on errors/checks) or A/B trend comparison against <code>main</code>.
  <br><em>Follow-up "why?":</em> "When a staging gate fails on a real SLO breach, who is allowed to override it?" &rarr; Never silently via a threshold edit in the PR; only via a documented, time-boxed SLO waiver approved by engineering &amp; product leads with a tracked remediation ticket.
  <br><em>Common mistake:</em> Turning off CI performance gates altogether the first time a shared runner hiccups, or silently widening thresholds until nothing ever fails.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run Demo 1: <code>node chay/perf-2-4-tieu-chi/01-global-vs-per-endpoint-slo.mjs</code>. Inspect how <code>RUN 1 (BEFORE)</code> reports <code>GLOBAL PASS</code> while <code>POST /api/bookings</code> fails both <code>OK_p95</code> and <code>Err%</code>, and verify that <code>RUN 2 (AFTER)</code> passes every route against the exact same pre-locked criteria.</li>
<li>Run Demo 2: <code>node chay/perf-2-4-tieu-chi/02-slo-gate-4-layers-before-after.mjs</code>. Observe in BEFORE that <code>1.Validity</code> (<code>sent_rps</code>, <code>late_dispatches = 0</code>) and <code>2.Correctness</code> PASS — proving the generator applied valid Open load — while <code>3.SLO</code> and <code>4.Guardrail</code> catch the unindexed 200,000-row table scan despite <code>0.00%</code> HTTP errors; then verify all 8 checks across all 4 layers turn <code>PASS</code> after adding <code>idx_bookings_student</code>.</li>
<li>Run Demo 3: <code>node chay/perf-2-4-tieu-chi/03-criteria-traps-fast-err-sample-check.mjs</code>. Confirm in Part 1 how <code>35% fast 503</code> lowers <code>p95_all</code> below the healthy baseline while <code>p95_OK</code> doubles, and use Part 2&#39;s Rule-of-3 table to calculate the minimum request count for an error SLO of <code>&lt; 0.2%</code>.</li>
<li><strong>Capstone project step (LabFlow — <code>perf-log.md</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Milestone 0</a>):</strong> Write a 1-page Test Charter for your chosen project&#39;s 4 core endpoints (using the 4-part structure, 4-layer gate, and 3-run repeatability rule from Sections 2 and 6), commit it to your notes <em>before</em> running your Chapter 2 Lab, and record the real BEFORE/AFTER numbers from Demo 1 and Demo 2.</li>
</ol>
<p><strong>Done when:</strong> All three scripts execute cleanly on your machine (<code>01</code> prints <code>GLOBAL PASS</code> + <code>FINAL GATE VERDICT: FAIL</code> in BEFORE and <code>PASS</code> in AFTER; <code>02</code> shows <code>1.Validity</code> + <code>2.Correctness</code> PASS while <code>3.SLO</code> + <code>4.Guardrail</code> FAIL in BEFORE, and all 8 checks across all 4 layers PASS in AFTER; <code>03</code> shows both <code>PASS(!)</code> naive-gate traps caught by the strict gate), and your <code>perf-log.md</code> contains a locked 4-part, 4-layer Test Charter written before running Lab 2.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Pass/Fail Criteria</span><span class="v">Pre-written, machine-checkable thresholds (metric + limit + load condition + scope/guardrails) that turn a load test into a binary release decision.</span></div>
<div class="kv"><span class="k">Moving the Goalposts</span><span class="v">The anti-pattern of deciding or loosening performance thresholds after seeing the test numbers, driven by hindsight bias.</span></div>
<div class="kv"><span class="k">End-to-End Latency Budget</span><span class="v">A conservative hand-picked allowance across hops (network, CDN, proxy, API, DB, safety margin) to set tighter internal API thresholds — always verified end-to-end because percentiles do not add linearly.</span></div>
<div class="kv"><span class="k">Blended Global SLO</span><span class="v">A single averaged/global threshold across all endpoints — dangerous because low-volume Tier 0 write routes (2–5% share) can die undetected.</span></div>
<div class="kv"><span class="k">Validity Gate</span><span class="v">Layer 1 of the 4-layer gate: verifies the load generator itself dispatched on schedule (<code>sent_rps</code>, zero dropped/late dispatches, minimum samples) — separate from a slow server stretching response tails.</span></div>
<div class="kv"><span class="k">Fast-Fail Poisoning</span><span class="v">Distortion where rapid 4xx/5xx error responses pull overall <code>p95</code> downward, making a failing system look faster than a healthy one.</span></div>
<div class="kv"><span class="k">Rule of 3 (Sample Size)</span><span class="v">Statistical rule stating that observing 0 errors in <code>N</code> trials only guarantees (at 95% confidence) a true error rate below <code>3 / N</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A load test without pre-written pass/fail criteria is just a pretty chart — lock and commit criteria <strong>before</strong> running to eliminate hindsight bias.</li>
<li>Do not copy a 30-day production SLO verbatim into a 10-minute staging test: account for compressed peak windows (burn rate), set a conservative API-internal latency budget (remembering end-to-end <code>p95</code> &ne; sum of per-hop <code>p95</code>s — verify end-to-end on staging), and adapt starting rules per test type.</li>
<li>Every criterion needs four parts: <strong>metric</strong>, <strong>threshold</strong>, <strong>load condition (<code>Z RPS</code>, duration, mix)</strong>, and <strong>per-endpoint scope + resource guardrails</strong>.</li>
<li>Never rely solely on a blended global <code>p95</code> or error rate: as Demo 1 showed, a Tier 0 route taking 4% of traffic can emit a clear failure signal (<code>209.7 ms</code> OK_p95, <code>2/13</code> errors) while global metrics still print <code>PASS</code>.</li>
<li>Stack your automated gate into <strong>four layers</strong> — <strong>1. Validity (generator <code>sent_rps</code>, not server drain speed) &rarr; 2. Business Correctness &rarr; 3. Per-Endpoint SLO (<code>OK_p95</code> only!) &rarr; 4. Resource Guardrails</strong> — and enforce per-route sample sizes (Rule of 3 <code>3/N</code> for errors, thousands of samples for <code>p99</code>).</li>
<li>Never judge a real release on a single cold run: exclude warm-up, run at least 3 clean repetitions (median-of-3 for latency, 3-of-3 PASS for correctness/errors), and when a test fails, keep the bar frozen, fix one bottleneck, and re-measure (Demo 2: <code>1582.61 ms &rarr; 0.47 ms</code>).</li>
</ul>

<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Alerting on SLOs</span><span class="lc-sub">Official reference on turning SLOs and error budgets into quantitative, actionable thresholds and burn-rate rules.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">The Four Golden Signals (latency, traffic, errors, saturation) that anchor both service SLOs and resource guardrails.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Official Documentation — Thresholds &amp; Checks</span><span class="lc-sub">Authoritative syntax for encoding per-endpoint pass/fail criteria, <code>expected_response:true</code> filters, and CI exit codes in k6.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected Framework — Reliability Pillar</span><span class="lc-sub">Industry guidance on defining measurable workload goals, testing recovery criteria, and guarding critical paths under load.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Postmortem — 18 November 2025 Outage</span><span class="lc-sub">Real-world incident showing why boundary guardrails and error-rate gates must cover unexpected config growth, not just happy paths.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture</span><span class="lc-sub">How engineering teams treat SLO breaches and performance regressions as objective system lessons rather than blame games.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.4 · Các loại test và mô hình tải</span>
<h2>Một phép đo không có tiêu chí đạt/không đạt viết trước chỉ là một biểu đồ đẹp</h2>
<p class="lead">Bạn có thể chọn đúng loại bài test (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-1-loai-test">Bài 2.1</a>), dùng đúng mô hình tải mở (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Bài 2.2</a>), và bắn đúng hành trình người dùng cùng dữ liệu phân phối Zipf (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-3-kich-ban">Bài 2.3</a>) — nhưng vẫn phí nguyên buổi chiều nếu bạn chỉ quyết định thế nào là "ổn" <em>sau khi</em> đã nhìn thấy biểu đồ. Học xong bài này, bạn sẽ biết cách chuyển <strong>SLO</strong> (Service Level Objective — mục tiêu mức dịch vụ) dài hạn trên production thành <strong>tiêu chí đạt/không đạt</strong> (pass/fail criteria) đủ 4 vế viết <em>trước</em> khi chạy, tự tay chứng minh ngưỡng gộp toàn cục che giấu một route đặt phòng đang chết ra sao, dựng cổng chấm tự động 4 lớp (Hợp lệ + Đúng nghiệp vụ + SLO + Hàng rào tài nguyên) trên cơ sở dữ liệu thật 200.000 dòng, xử lý nhiễu giữa nhiều lần chạy, và bắt sống ba cái bẫy chấm điểm kinh điển: lỗi trả nhanh làm đẹp <code>p95</code>, lỗi mềm ẩn trong HTTP 200, và cỡ mẫu quá nhỏ.</p>

<h3>1. Vì sao một phép đo không có tiêu chí viết trước chỉ là một biểu đồ đẹp</h3>
<p>Quay lại hình ảnh <strong>quán phở giờ trưa</strong> quen thuộc của chúng ta. Giả sử trước ngày khai trương, bạn mở buổi tổng duyệt chạy thử. Cả bếp làm hùng hục, bạn bấm giờ ghi chép đầy sổ, rồi cuối buổi vẽ ra một biểu đồ màu sắc rất đẹp cho thấy 5% khách chờ lâu nhất mất 11 phút mới có bát phở. Nếu bạn không viết sẵn luật đạt/không đạt trước khi mở cửa, tâm lý con người sẽ lập tức tự biện hộ: <em>"Ồ, giờ trưa đông mà chờ 11 phút cũng đâu đến nỗi — thôi coi dưới 15 phút là đạt!"</em> Đường tắt tâm lý đó có tên hẳn hoi trong kỹ thuật và tâm lý học: <strong>hindsight bias</strong> (thiên kiến nhìn lại), dẫn thẳng tới lỗi <strong>moving the goalposts</strong> (dời cột gôn — âm thầm nới rộng vạch đích sau khi đã thấy số liệu để tự thấy yên tâm và đẩy bản phát hành đúng hạn).</p>
<p>Bây giờ hãy tưởng tượng điều ngược lại: <strong>trước</strong> khi mở cửa tổng duyệt, chủ quán và bếp trưởng ký rõ một dòng cam kết trên bảng trắng: <em>"Ở nhịp 60 bát/phút liên tục trong 15 phút, 95% bát phở phải ra bàn dưới 4 phút, tỉ lệ làm sai/rơi đơn dưới 0,5%, và hàng phiếu chờ trong bếp không bao giờ vượt quá 15 bát."</em> Ngay lập tức, buổi tổng duyệt không còn là cuộc tranh cãi cảm tính hay cuộc thi vẽ biểu đồ đẹp — nó cho ra đúng một câu trả lời không mập mờ: <strong>ĐẠT (PASS)</strong> hoặc <strong>KHÔNG ĐẠT (FAIL)</strong>.</p>
<p>Khi đi làm thật — dù là làm đồ án nhóm hay kỳ thực tập ở công ty outsourcing — việc gửi một ảnh chụp màn hình biểu đồ đường xanh lá vào nhóm chat mà không có dòng kết luận luôn kéo theo đúng một câu hỏi từ Tech Lead: <strong>"Biểu đồ đẹp đấy — thế bản build này có được phép deploy lên production không?"</strong> Bài load test sinh ra để hỗ trợ <em>quyết định phát hành</em> (release decision), không phải để trang trí slide báo cáo.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Suy tiêu chí từ SLO</span><span class="lz-d">Chuyển SLO production và tải cao điểm thành <code>p95 &lt; X ms</code>, <code>lỗi &lt; Y%</code> ở <code>Z RPS</code> cho từng endpoint — kèm cổng hợp lệ và hàng rào tài nguyên.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Khoá &amp; commit TRƯỚC khi chạy</span><span class="lz-d">Ghi ngưỡng vào Git (tệp cấu hình JSON/k6 và bản kế hoạch 1 trang) và xin Tech Lead / PM duyệt <em>trước</em> khi bắn request đầu tiên.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chạy &amp; để máy tự chấm</span><span class="lz-d">Chạy kịch bản và để bộ chấm tự trả mã thoát <code>0</code> (PASS) hoặc khác 0 (FAIL) — tuyệt đối không "nhìn biểu đồ bằng mắt".</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Nếu FAIL, sửa code — không sửa vạch</span><span class="lz-d">Giữ nguyên bộ tiêu chí đã khoá, đi tìm nút thắt và áp dụng <strong>một</strong> thay đổi có chủ đích mỗi lần.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Đo lại xác nhận PASS</span><span class="lz-d">Chạy lại trên đúng bộ tiêu chí cũ và lưu cả bảng TRƯỚC lẫn SAU vào nhật ký hiệu năng.</span></div>
</div>

<div class="note-ct"><strong>Bài học thật trên cuongthai.com:</strong> Sau hai sự cố production thật — vụ <strong>02/07/2026</strong> (bản dựng dở thiếu route <code>/api/v1/gifs</code> trả <code>404</code>) và vụ <strong>18/08/2026</strong> (nhầm Dockerfile nền Alpine/musl trong khi Prisma cần glibc khiến backend chết <code>502</code> khoảng 7 phút dù build xanh) — cuongthai.com bỏ hẳn thói quen kiểm tra bằng mắt kiểu "chắc ổn". Hệ thống đặt cổng smoke-test tự động sau deploy với tiêu chí nhị phân rạch ròi: gọi toàn bộ các route GET cốt lõi, chỉ cần một route trả <code>404</code> hoặc lỗi là chặn ngay. Tương tự, khi đo cổng AI, lỗi <code>Upstream stream ended without a terminal response event</code> từng suýt bị đổ oan cho "model hỏng" cho tới khi kiểm tra lại mới phát hiện có phép đo khác chạy chồng trên cùng máy — cho thấy <em>điều kiện môi trường sạch</em> cũng phải là một vế trong tiêu chí đo.</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Dời cột gôn sau khi đã thấy kết quả (Moving the Goalposts).</strong> Chạy load test trước, nhìn thấy <code>p95 = 480 ms</code>, rồi mới gõ vào báo cáo <em>"Mục tiêu: p95 &lt; 500 ms — ĐẠT!"</em> sẽ phá huỷ hoàn toàn ý nghĩa của kiểm thử hiệu năng. Vì não người luôn giỏi tự hợp lý hoá bất kỳ con số nào vừa hiện ra, tiêu chí viết sau luôn luôn đạt — cho tới đúng ngày ra mắt khi độ trễ mạng thật cộng thêm đẩy 480 ms vượt quá 1 giây. Hãy khoá tiêu chí trong Git <em>trước</em> khi chạy; nếu sau đó thực sự cần đổi ngưỡng, phải mở một buổi duyệt đổi SLO riêng tách khỏi PR phát hành.</p></div>

<h3>2. Từ SLO dài hạn (30 ngày) sang tiêu chí bài load test (10 phút)</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability &amp; Monitoring 9.3 — SLO, ngân sách lỗi, tốc độ đốt</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">System Design 1.4 — SLO, ngân sách lỗi và thiết kế cho hỏng hóc</a> (và khoá <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a> nói chung): hai bài đó đã dạy định nghĩa SLI, SLO, SLA, bảng quy đổi ngân sách lỗi 30 ngày, cảnh báo tốc độ đốt đa cửa sổ và phân tầng Tier 0/1/2. <em>Nhắc nhanh cho bạn chưa học hai khoá đó:</em> <strong>SLI</strong> (Service Level Indicator) là chỉ số đo được như độ trễ <code>p95</code> hay tỉ lệ lỗi, <strong>SLO</strong> là ngưỡng mục tiêu ta cam kết cho chỉ số đó (vd 99,9% thành công trong 30 ngày), còn <strong>Tier 0</strong> là nhóm route sống còn mà hễ hỏng là dừng nghiệp vụ chính (như đặt phòng hay thanh toán, khác với các route đọc phụ trợ Tier 1). Ở bài này ta đi sâu phần tiếp theo: <strong>biến một SLO sản xuất đo trong 30 ngày thành bộ ngưỡng đạt/không đạt chính xác cho một bài load test chỉ chạy 5–15 phút.</strong></p></div>

<p>Rất nhiều người mới tưởng chỉ cần chép nguyên xi SLO production vào kịch bản load test: <em>"SLO production là 99,9% khả dụng và p95 &lt; 400 ms, vậy cứ gõ <code>lỗi &lt; 0,1%</code> và <code>p95 &lt; 400 ms</code> là xong."</em> Cách chép máy móc đó sai vì <strong>ba lý do kỹ thuật rất cụ thể</strong>:</p>
<ol>
<li><strong>Cửa sổ thời gian nén (giờ cao điểm liên tục vs trung bình 30 ngày):</strong> SLO 30 ngày trên production pha loãng giờ cao điểm 07:00 sáng với hàng trăm giờ rạng sáng 03:00 vắng khách. Trong khi đó, bài load test 10 phút nén <em>liên tục tải đỉnh</em>. Nếu ở tải đỉnh API của bạn dính <code>1,0%</code> lỗi trong khi SLO tháng là <code>99,9%</code> (ngân sách lỗi <code>0,1%</code>), thì cứ mỗi giờ cao điểm bạn đang chạy ở <strong>tốc độ đốt 10&times;</strong> (<em>10&times; burn rate</em> — tiêu ngân sách lỗi nhanh gấp 10 lần mức trung bình cho phép của cả tháng; nếu giữ mãi nhịp đó, toàn bộ quỹ lỗi 30 ngày sẽ cháy sạch chỉ sau 3 ngày!). Ngược lại, nếu đòi <code>&lt; 0,1%</code> lỗi trên một bài smoke chỉ bắn 200 request thì sai về thống kê, vì chỉ một trục trặc nhỏ đã là <code>0,5%</code> (ta sẽ chứng minh toán học ở Demo 3).</li>
<li><strong>Ngân sách độ trễ đầu-cuối (End-to-End Latency Budget — những chặng mà máy phát tải KHÔNG đi qua):</strong> SLO người dùng cảm nhận <code>p95 &lt; 400 ms</code> bao gồm cả mạng 4G/Wi-Fi trường, bắt tay TLS, Cloudflare biên (edge), reverse proxy Nginx, API Express/Spring Boot và PostgreSQL/Redis. Khi máy phát tải bắn thẳng vào API trong mạng nội bộ staging hoặc <code>127.0.0.1</code>, độ trễ mạng ngoài gần như bằng 0. Nếu bạn giữ nguyên ngưỡng <code>400 ms</code> cho API nội bộ, ra đời thật người dùng sẽ chịu khoảng <code>400 ms</code> nội bộ cộng thêm chặng mạng/edge (giả định <code>~135 ms</code> ở ví dụ dưới) &rArr; vượt ngay SLO <code>400 ms</code>. Bạn bắt buộc phải chừa một khoản ước lượng bảo thủ cho các chặng bên ngoài cộng biên an toàn để ra <strong>ngân sách độ trễ nội bộ cho API</strong>.</li>
<li><strong>Mỗi loại test trả lời một câu hỏi khác nhau (nối <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-1-loai-test">Bài 2.1</a>):</strong> Bạn không thể dùng chung một bộ con số đạt/không đạt cho cả 6 loại test. Load test đòi đạt trọn SLO ở tải mục tiêu <code>Z RPS</code>; Stress/Spike test cho phép độ trễ giãn có kiểm soát khi tải vượt trần nhưng bắt buộc thêm <strong>tiêu chí thời gian hồi phục</strong> (recovery time — trở lại SLO trong <code>&le; T giây</code> sau khi tải giảm); Soak test bổ sung tiêu chí <strong>độ dốc tăng bộ nhớ</strong> (heap slope) và độ ổn định số kết nối; còn Breakpoint test dùng chính ngưỡng SLO làm <strong>điều kiện tự dừng</strong> (stop/abort condition) để chốt ra trần chịu tải <code>Z_max</code>.</li>
</ol>

<p>Dưới đây là một <strong>ngân sách ước lượng bảo thủ</strong> (ta chủ động chọn số tay và chừa biên, không phải số đo cố định) minh hoạ cách phân bổ mục tiêu trải nghiệm <code>400 ms</code> phía người dùng trên LabFlow để đặt ngưỡng nội bộ API chặt hơn nhiều so với con số trên trình duyệt:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Mục tiêu phía người dùng</span><span class="lz-v"><strong>&lt; 400 ms p95</strong> — sinh viên bấm tìm kiếm/đặt phòng trên LabFlow cảm thấy phản hồi gọn và mượt.</span></div>
<div class="lz-layer"><span class="lz-k">Mạng 4G / Wi-Fi trường + TLS</span><span class="lz-v"><strong>~110 ms (giả định — hãy đo RTT thật từ máy học viên và mạng của bạn)</strong> — nằm ngoài tầm kiểm soát của VPS; dao động theo sóng và nhà mạng của sinh viên.</span></div>
<div class="lz-layer"><span class="lz-k">Cloudflare Edge &rarr; Nginx</span><span class="lz-v"><strong>~25 ms (giả định minh hoạ)</strong> — định tuyến qua biên Cloudflare, giải mã TLS và chuyển tiếp qua Nginx vào container Docker.</span></div>
<div class="lz-layer"><span class="lz-k">Biên an toàn do ta chọn</span><span class="lz-v"><strong>~145 ms (biên an toàn do ta chọn tay)</strong> — chừa khoảng thở cho đợt dừng GC (thu gom rác), job chạy nền, sai khác staging vs production (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-5-moi-truong">Bài 2.5</a>) và độ chồng chập đuôi độ trễ.</span></div>
<div class="lz-layer"><span class="lz-k">Ngân sách API + CSDL khi đo</span><span class="lz-v"><strong>&lt; 120 ms p95</strong> — ngưỡng khởi điểm bảo thủ bạn khoá vào bài load test staging cho <code>POST /api/bookings</code> (còn route đọc có cache có thể đặt chặt hơn nữa, cỡ <code>&lt; 40 ms</code>).</span></div>
</div>

<p><strong>Lưu ý toán học quan trọng:</strong> <code>p95</code> toàn tuyến &ne; tổng <code>p95</code> từng chặng — như bạn đã học ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Bài 1.1</a>, phân vị <em>không</em> cộng được với nhau. Bảng trên chỉ là ngân sách ước lượng bảo thủ (chọn số tay và chừa biên); luôn kiểm lại bằng đo end-to-end thật trên staging hoặc số liệu quan sát production.</p>

<p>Từ ba thực tế trên, mọi tiêu chí đạt/không đạt đúng chuẩn phải có đủ <strong>bốn vế bắt buộc</strong> — thiếu dù chỉ một vế là tiêu chí trở nên mập mờ:</p>
<ol>
<li><strong>Chỉ số gì (SLI):</strong> ví dụ <code>OK_p95</code> (độ trễ chỉ tính trên các phản hồi HTTP 200 thành công!), <code>OK_p99</code>, tỉ lệ lỗi HTTP, tỉ lệ đạt kiểm chứng nghiệp vụ (business check).</li>
<li><strong>Ngưỡng bao nhiêu:</strong> có toán tử và đơn vị rõ ràng — ví dụ <code>&lt; 120 ms</code>, <code>&lt; 0,5%</code>, <code>&gt;= 99,9%</code> (tuyệt đối không viết mơ hồ kiểu "nhanh" hay "chấp nhận được").</li>
<li><strong>Dưới điều kiện tải nào:</strong> tốc độ đến mục tiêu <code>Z RPS</code>, mô hình Mở hay Đóng, tỉ lệ hỗn hợp endpoint, thời lượng chạy và phần làm nóng (warm-up) bị loại ra — ví dụ <em>"ở mô hình Mở 150 RPS hỗn hợp thực tế trong 10 phút sau 2 phút làm nóng."</em></li>
<li><strong>Phạm vi đo &amp; hàng rào tài nguyên (guardrails):</strong> áp cho route/tầng Tier cụ thể nào (không chỉ một con số gộp toàn cục!), loại trừ gì (vd <code>/api/health</code>), và giới hạn tài nguyên máy chủ (CPU &lt; 75%, event loop lag &le; 40 ms, không container OOM restart, pool CSDL &lt; 80%).</li>
</ol>

<p>Bảng dưới đây đưa ra các <strong>ví dụ khởi điểm</strong> cho từng loại bài test từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-1-loai-test">Bài 2.1</a> — những hệ số và mốc thời gian này <em>không</em> phải quy chuẩn ngành cố định; hãy tự chỉnh lại cho khớp SLO và mức chịu rủi ro của dự án bạn:</p>

<table>
<thead>
<tr><th>Loại test</th><th>Điều kiện tải (<code>Z</code>)</th><th>Ví dụ khởi điểm cho tiêu chí SLO (chỉnh theo dự án)</th><th>Ví dụ tiêu chí hàng rào / hồi phục bổ sung</th></tr>
</thead>
<tbody>
<tr><td><strong>Smoke</strong></td><td>1–5 VU, 30–60 giây</td><td><code>Lỗi = 0%</code>, <code>BizCheck = 100%</code>, vd <code>p95 &lt; 1,5&times;</code> mốc nền</td><td>Không có ngoại lệ chưa bắt hoặc <code>404</code> trên route cốt lõi</td></tr>
<tr><td><strong>Load</strong></td><td>Tải đỉnh mục tiêu <code>Z RPS</code> (Mở), 10–15 phút</td><td>Mọi route đạt ngưỡng <code>p95/p99</code> &amp; <code>Lỗi%</code> đã khoá; vd <code>sent_rps &gt;= 95% Z</code></td><td>vd CPU &lt; 75%, event loop lag &le; 40 ms, pool CSDL &lt; 80%, 0 restart</td></tr>
<tr><td><strong>Stress / Spike</strong></td><td>vd bùng <code>1,5&times;–3&times; Z RPS</code>, rồi hạ về <code>Z</code></td><td>Luồng Tier 0 còn sống (cho phép cắt tải chủ động <code>429/503</code> trên trần <code>Z</code>, không crash <code>500</code>)</td><td><strong>Hồi phục:</strong> quay lại trong SLO bình thường sau vd <code>&le; 60 giây</code> kể từ khi hạ tải</td></tr>
<tr><td><strong>Soak</strong></td><td>vd <code>0,7&times;–0,8&times; Z RPS</code>, 2–8 giờ</td><td><code>p95/Lỗi%</code> ở giờ thứ 8 ổn định so với phút thứ 15 (vd không trôi lệch quá 15%)</td><td><strong>Ổn định:</strong> đường heap phẳng (không rò rỉ tăng đều), số kết nối CSDL &amp; FD không tăng dần</td></tr>
<tr><td><strong>Breakpoint</strong></td><td>Tăng dần <code>0 &rarr; &infin;</code> tới khi chạm luật dừng</td><td>Ngưỡng SLO đóng vai <strong>trần tự ngắt</strong> (vd dừng khi <code>p95 &gt; 2&times; SLO</code> hoặc <code>Lỗi &gt; 5%</code> liên tục 30 giây)</td><td>Đầu ra là con số <code>Z_max</code> bền vững có chừa vd <code>&ge; 30%</code> khoảng trống (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Bài 12.1</a>)</td></tr>
</tbody>
</table>

<h3>3. Demo 1: Vì sao ngưỡng gộp toàn cục báo PASS trong khi route đặt phòng đang chết</h3>
<p>Một trong những lỗi tốn kém nhất ở các đội backend thật là chỉ đặt <strong>một tiêu chí gộp toàn cục</strong> (blended global threshold) cho cả API — ví dụ <code>overall_p95 &lt; 80 ms</code> và <code>overall_err &lt; 1,5%</code>. Hãy nghĩ tới toán học phân vị bạn đã học ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Bài 1.1</a>: trên một ứng dụng web thật (như LabFlow hay sàn thương mại điện tử), <strong>lưu lượng đọc chiếm 90–96%</strong>, còn route ghi sinh tiền hoặc sống còn (<code>POST /api/bookings</code> hay <code>POST /api/checkout</code>) chỉ chiếm khoảng <strong>3–5%</strong> tổng số request HTTP.</p>
<p>Nhẩm toán ngay trước khi chạy một dòng code nào: nếu <code>POST /api/bookings</code> chỉ chiếm <strong>4%</strong> tổng lượng request, thì ngay cả khi <em>100% lượt đặt phòng chậm tới 200 ms</em>, 96% request còn lại vẫn là các lệnh đọc nhanh dưới 35 ms — nên <strong>phân vị thứ 95 toàn cục vẫn nằm gọn quanh ~33 ms</strong>! Và nếu 15% lượt đặt phòng bị lỗi <code>503</code>, con số đó quy ra toàn cục chỉ là <code>4% &times; 15% = 0,6%</code> — vẫn thấp chán so với ngưỡng tổng <code>1,5%</code>!</p>
<p>Ta hãy chứng minh trực tiếp trong <code>chay/perf-2-4-tieu-chi/01-global-vs-per-endpoint-slo.mjs</code>. Ta khoá cứng đối tượng tiêu chí <code>CRITERIA</code> <strong>TRƯỚC</strong> khi chạy (mô hình Mở <code>150 RPS &times; 2,0 s = 300 request</code> trên 4 route của LabFlow, server chạy ở tiến trình con riêng trên <code>127.0.0.1:19731</code>). <em>Lưu ý phạm vi:</em> demo 2 giây này được giữ gọn để chạy trong vài giây trên máy học viên nhằm <strong>minh hoạ cơ chế</strong> ngưỡng gộp che giấu lỗi; cổng phát hành thật bắt buộc phải chạy đủ lâu để đạt ngưỡng cỡ mẫu tối thiểu <em>theo từng route</em> (xem Bẫy C ở Mục 5). Ở <code>RUN 1 (BEFORE)</code>, <code>POST /api/bookings</code> tạo PDF và gửi email đồng bộ ngay trong request HTTP với suất đồng thời hẹp; ở <code>RUN 2 (AFTER)</code>, ta đẩy việc tạo PDF/email sang hàng đợi nền và đo lại trên <strong>đúng bộ tiêu chí đã khoá trước không đổi một số</strong>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-2-4-tieu-chi/01-global-vs-per-endpoint-slo.mjs (khoá tiêu chí TRƯỚC khi chạy)</span>
const CRITERIA = {
  targetRps: 150,
  minSentRpsRatio: 0.90,
  global: { p95Ms: 80, errPct: 1.5 },
  endpoints: {
    &#39;GET /api/rooms&#39;:        { tier: &#39;Tier 1&#39;, p95Ms: 40,  errPct: 0.5 },
    &#39;GET /api/rooms/:id&#39;:    { tier: &#39;Tier 1&#39;, p95Ms: 40,  errPct: 0.5 },
    &#39;GET /api/rooms/search&#39;: { tier: &#39;Tier 1&#39;, p95Ms: 90,  errPct: 1.0 },
    &#39;POST /api/bookings&#39;:    { tier: &#39;Tier 0&#39;, p95Ms: 120, errPct: 0.5 },
  },
};

function pickRoute(u) {
  <span class="tok-comment">// Tỉ lệ thực tế thiên đọc: 56% danh sách, 28% chi tiết, 12% tìm kiếm, 4% đặt phòng (Tier 0)</span>
  if (u &lt; 0.56) return { key: &#39;GET /api/rooms&#39;,        method: &#39;GET&#39;,  path: &#39;/api/rooms&#39; };
  if (u &lt; 0.84) return { key: &#39;GET /api/rooms/:id&#39;,    method: &#39;GET&#39;,  path: &#39;/api/rooms/12&#39; };
  if (u &lt; 0.96) return { key: &#39;GET /api/rooms/search&#39;, method: &#39;GET&#39;,  path: &#39;/api/rooms/search?q=lab&#39; };
  return               { key: &#39;POST /api/bookings&#39;,    method: &#39;POST&#39;, path: &#39;/api/bookings&#39; };
}</code></pre>

<p>Chạy thử Demo 1 trên máy bạn (Node 22+, không cần cài gói npm nào):</p>
<pre><code class="language-bash">node chay/perf-2-4-tieu-chi/01-global-vs-per-endpoint-slo.mjs</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, Node v26.8.1, tiến trình server riêng ở <code>127.0.0.1:19731</code>, mô hình Mở 150 RPS &times; 2 giây, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Server 127.0.0.1:19731 (separate process)
Pre-locked SLO criteria BEFORE running: Open 150 RPS x 2s (2s mini-demo for mechanism; real gates need &gt;=600+ reqs/route) | Single run — numbers on your machine will differ

=== RUN 1 — BEFORE (POST /api/bookings blocks on sync email/PDF, only 4% of traffic) ===
Generator Sent RPS: 150.0 / 150 target (late=0 =&gt; VALID) | Completed: 138.6 RPS (300 reqs in 2.16s)
GLOBAL ONLY : OK_p95=33.3ms (&lt;80ms: PASS) | Err=0.67% (&lt;1.5%: PASS) =&gt; GLOBAL PASS

Route                 | Tier   | Reqs | OK_p95  | Limit   | Err%   | Limit  | Status
----------------------+--------+------+---------+---------+--------+--------+-------
GET /api/rooms        | Tier 1 |  170 |  11.7ms |   &lt;40ms |   0.0% |  &lt;0.5% | PASS
GET /api/rooms/:id    | Tier 1 |   70 |  14.4ms |   &lt;40ms |   0.0% |  &lt;0.5% | PASS
GET /api/rooms/search | Tier 1 |   47 |  33.3ms |   &lt;90ms |   0.0% |  &lt;1.0% | PASS
POST /api/bookings    | Tier 0 |   13 | 209.7ms |  &lt;120ms |  15.4% |  &lt;0.5% | FAIL
FINAL GATE VERDICT: FAIL (exit 1 — BLOCK release!)

=== RUN 2 — AFTER (moved PDF/email to async queue; EXACT same pre-locked criteria) ===
Generator Sent RPS: 150.1 / 150 target (late=0 =&gt; VALID) | Completed: 149.7 RPS (300 reqs in 2.00s)
GLOBAL ONLY : OK_p95=31.5ms (&lt;80ms: PASS) | Err=0.00% (&lt;1.5%: PASS) =&gt; GLOBAL PASS

Route                 | Tier   | Reqs | OK_p95  | Limit   | Err%   | Limit  | Status
----------------------+--------+------+---------+---------+--------+--------+-------
GET /api/rooms        | Tier 1 |  170 |  11.8ms |   &lt;40ms |   0.0% |  &lt;0.5% | PASS
GET /api/rooms/:id    | Tier 1 |   70 |  14.3ms |   &lt;40ms |   0.0% |  &lt;0.5% | PASS
GET /api/rooms/search | Tier 1 |   47 |  33.7ms |   &lt;90ms |   0.0% |  &lt;1.0% | PASS
POST /api/bookings    | Tier 0 |   13 |  27.7ms |  &lt;120ms |   0.0% |  &lt;0.5% | PASS
FINAL GATE VERDICT: PASS (exit 0 — safe to deploy)</div>

<p>Hãy đặt hai dòng của <code>RUN 1 — BEFORE</code> cạnh nhau để thấy sức sát thương của nó:</p>
<ul>
<li><strong>Cổng gộp toàn cục nhìn thấy gì:</strong> <code>OK_p95 = 33,3 ms (&lt; 80 ms: PASS)</code> và <code>Err = 0,67% (&lt; 1,5%: PASS)</code> &rArr; <strong>GLOBAL PASS!</strong> Một đội chỉ đặt tiêu chí tổng sẽ yên tâm bấm nút deploy thẳng bản này lên production.</li>
<li><strong>Cổng SLO theo từng route bắt sống gì:</strong> Route sống còn Tier 0 của LabFlow là <code>POST /api/bookings</code> phát ra <strong>dấu hiệu lỗi rất rõ</strong> — <code>209,7 ms</code> OK_p95 (vượt xa ngưỡng <code>120 ms</code>) và <code>2/13</code> lượt đặt phòng bị từ chối (<code>15,4%</code> so với ngưỡng <code>&lt; 0,5%</code>). Máy chấm lập tức báo <code>FAIL (exit 1 — BLOCK release!)</code>. <em>(Nói thẳng về cỡ mẫu: với chỉ <code>13</code> mẫu ở demo 2 giây, <code>p95</code> thực chất là giá trị lớn nhất và mức <code>15,4%</code> chỉ là <code>2/13</code> — đây là dấu hiệu lỗi rõ ràng để minh hoạ cơ chế, không phải con số thống kê chắc chắn. Ở bài load test thật chạy 10 phút với 150 RPS, route 4% này nhận khoảng 3.600 request, vượt xa sàn cỡ mẫu ở Bẫy C.)</em></li>
<li><strong>Đo trước &rarr; sửa &rarr; đo lại (<code>RUN 1 &rarr; RUN 2</code>):</strong> Sau khi đẩy phần xuất PDF và gửi email xác nhận sang hàng đợi nền rồi đo lại trên <em>đúng bộ tiêu chí đã khoá trước</em>, <code>POST /api/bookings</code> hạ mạnh độ trễ (<code>209,7 ms &rarr; 27,7 ms</code>) với <code>0/13</code> lỗi, và tốc độ hoàn tất của server phục hồi từ <code>138,6 &rarr; 149,7 RPS</code>. Trong demo mini này bản build vượt qua mọi ngưỡng (<code>PASS, exit 0</code>); còn ở cổng staging thật bạn cần xác nhận lại trên lần chạy dài đạt <code>&ge; 600+</code> mẫu riêng cho route ghi và lặp nhiều lần (Mục 6).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chỉ đặt một ngưỡng <code>p95</code> và tỉ lệ lỗi gộp chung cho toàn bộ API (Blended Global SLO).</strong> Những route ghi quan trọng nhất (thanh toán, đặt phòng, đăng nhập, đổi mật khẩu) thường chỉ chiếm 2–6% tổng số request. Theo đúng định nghĩa toán học của phân vị thứ 95, một route chiếm dưới 5% lưu lượng có thể chậm hay chết nặng mà hầu như không làm nhúc nhích <code>p95</code> toàn cục! Luôn đặt <strong>tiêu chí riêng cho từng endpoint (hoặc từng tầng Tier)</strong> bên cạnh ngưỡng tổng.</p></div>

<h3>4. Demo 2: Cổng chấm tự động 4 lớp (Hợp lệ + Đúng nghiệp vụ + SLO + Hàng rào) trên CSDL 200.000 dòng</h3>
<p>Ngay cả tiêu chí riêng từng endpoint vẫn chưa đủ nếu thiếu lớp kiểm chứng bài đo và lớp hàng rào tài nguyên. Thử nghĩ: nếu máy phát tải bị treo giữa chừng và chỉ bắn được <code>40 RPS</code> thay vì <code>220 RPS</code>, server gần như ngồi chơi nên <code>p95 = 2 ms</code> và <code>Err = 0%</code> — một bài đo <strong>không hợp lệ (invalid)</strong> nhưng lại hiện chữ xanh PASS! Hoặc giả sử API vừa khít qua ngưỡng <code>p95 = 14 ms</code>, nhưng độ trễ vòng lặp sự kiện (event loop lag) của Node.js đã nhảy lên <code>171 ms</code> sát mép vực bão hoà (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-3-bao-hoa">Bài 1.3</a>): ngày mai thêm 5% khách là sập.</p>
<p>Vì vậy, một bộ tiêu chí chuẩn công ty được xếp nhất quán thành <strong>bốn tầng cổng chấm</strong>, kiểm theo đúng thứ tự:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Cổng Hợp lệ (Validity Gate) — Máy phát tải có thực sự bắn đúng nhịp không?</div><div class="lz-nsub">Kiểm tốc độ phát của máy phát tải <code>sent_rps &gt;= 90–95% mục tiêu Z</code>, không bị trễ lịch hay rớt lượt (<code>late_dispatches == 0</code> / <code>dropped_iterations == 0</code>), và đủ cỡ mẫu tối thiểu <code>N</code>. Một lượt chạy không hợp lệ không phải PASS cũng không phải FAIL — phải sửa máy phát tải hoặc môi trường đo rồi chạy lại.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cổng Đúng nghiệp vụ (Correctness Gate) — HTTP 200 có trả dữ liệu thật không?</div><div class="lz-nsub">Kiểm <code>business_checks &gt;= 99,9%</code> (JSON đúng cấu trúc, mảng dữ liệu không rỗng bất thường, không có lỗi mềm giấu trong mã 200).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cổng SLO từng endpoint — Mỗi tầng có đạt độ trễ và tỉ lệ lỗi cam kết không?</div><div class="lz-nsub">Kiểm <code>OK_p95</code>, <code>OK_p99</code> (chỉ tính trên phản hồi thành công!) và <code>HTTP Err%</code> tách riêng cho từng route quan trọng.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cổng Hàng rào tài nguyên (Resource Guardrail) — Hệ thống còn khoảng trống an toàn không?</div><div class="lz-nsub">Kiểm event loop lag của Node.js, mức dùng CPU, độ chiếm dụng connection pool CSDL, xu hướng RAM/heap và tuyệt đối 0 lần container OOM restart.</div></div></div>
</div>

<p><strong>Phân biệt cực kỳ quan trọng ở mô hình Mở — "máy phát tải hụt" vs "server chậm làm đuôi dài ra":</strong> Đừng bao giờ nhầm giữa <code>sent_rps</code> (tốc độ máy phát tải <em>gửi request đúng lịch</em>) với <code>completed_rps</code> (số request <em>hoàn tất</em> chia cho tổng thời gian chờ hết đuôi phản hồi chậm). Nếu chính <em>máy phát tải</em> bị nghẽn và không bắn nổi <code>Z RPS</code> (gây trễ lịch hoặc <code>dropped_iterations &gt; 0</code>), lượt chạy mới là <strong>INVALID</strong> — vì ta chưa từng tạo đúng mức tải <code>Z</code> lên hệ thống nên phải sửa máy phát rồi chạy lại. Ngược lại, nếu máy phát tải vẫn bắn đủ <code>220 RPS</code> đúng giờ (<code>sent_rps</code> PASS, <code>late_dispatches = 0</code>), còn server chậm khiến đuôi phản hồi kéo dài làm <code>completed_rps</code> tụt xuống <code>153 RPS</code>, thì lượt chạy đó <strong>hoàn toàn HỢP LỆ (VALID)</strong> — và server bị kết luận <strong>FAIL SLO thật</strong>!</p>

<p>Hãy chạy thật cổng chấm 4 lớp này trong <code>chay/perf-2-4-tieu-chi/02-slo-gate-4-layers-before-after.mjs</code>. Tiến trình server LabFlow riêng (<code>127.0.0.1:19732</code>) truy vấn bảng quan hệ <strong>200.000 dòng thật</strong> trong <code>node:sqlite</code> (<code>GET /api/bookings/by-student?code=SE...</code>; dùng <code>node:sqlite</code> tích hợp sẵn giúp bài demo thiết kế tiêu chí ở Chương 2 chạy mượt trên mọi máy có Node 22+ mà không cần dựng thêm dịch vụ, còn Chương 8 sẽ đi sâu vào <code>EXPLAIN (ANALYZE, BUFFERS)</code> và <code>pg_stat_statements</code> đặc thù của PostgreSQL qua <code>cong-cu/pg-tam.mjs</code> dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>). <em>Lưu ý cỡ mẫu:</em> demo 2 giây này bắn 440 mẫu (nên <code>p99</code> chỉ dựa trên khoảng 4–5 điểm đuôi) để minh hoạ cơ chế 4 lớp cổng; cổng staging thật cần chạy đủ dài để gom hàng nghìn mẫu mỗi route. Quan sát điều gì xảy ra ở mô hình Mở <code>220 RPS</code> TRƯỚC và SAU khi thêm đúng một chỉ mục B-tree, trong khi bộ tiêu chí khoá trước giữ nguyên không đổi:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-2-4-tieu-chi/02-slo-gate-4-layers-before-after.mjs (cổng chấm 4 lớp khoá trước)</span>
const CRITERIA = {
  validity:    { minSentRpsRatio: 0.90, maxLateDispatches: 0, minSamples: 350 },
  correctness: { minCheckPct: 99.9 },
  slo:         { okP95Ms: 15.0, okP99Ms: 30.0, errPct: 0.5 },
  guardrail:   { maxEventLoopLagMs: 40.0 },
};
<span class="tok-comment">// Server chạy: SELECT id, room_id, slot FROM lab_bookings WHERE student_code = ? (200.000 dòng)</span>
<span class="tok-comment">// Sửa giữa hai lượt đo: CREATE INDEX IF NOT EXISTS idx_bookings_student ON lab_bookings(student_code);</span></code></pre>

<p>Chạy thử Demo 2 trên máy bạn:</p>
<pre><code class="language-bash">node chay/perf-2-4-tieu-chi/02-slo-gate-4-layers-before-after.mjs</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, Node v26.8.1, tiến trình server riêng ở <code>127.0.0.1:19732</code> + <code>node:sqlite</code> 200.000 dòng, mô hình Mở 220 RPS &times; 2 giây, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Server 127.0.0.1:19732 + node:sqlite (200,000 rows)
Pre-locked 4-layer gate: Open 220 RPS x 2s (2s mini-demo for mechanism; real p99 needs thousands of reqs) | Single run — numbers on your machine will differ

=== BEFORE (no index on lab_bookings.student_code) ===
Query plan: SCAN lab_bookings | OK_p50=136.84ms | Completed=153.4 RPS | Elapsed=2.87s
Layer         | Metric           | Measured     | Threshold    | Result
--------------+------------------+--------------+--------------+-------
1.Validity    | sent_rps (gen)   |    220.0 RPS |   &gt;= 198 RPS | PASS
1.Validity    | late_dispatches  |        0 req |     &lt;= 0 req | PASS
1.Validity    | sample_count     |      440 req |   &gt;= 350 req | PASS
2.Correctness | business_checks  |       100.0% |     &gt;= 99.9% | PASS
3.SLO         | ok_latency_p95   |   1582.61 ms |    &lt; 15.0 ms | FAIL
3.SLO         | ok_latency_p99   |   1748.70 ms |    &lt; 30.0 ms | FAIL
3.SLO         | http_error_rate  |        0.00% |       &lt; 0.5% | PASS
4.Guardrail   | event_loop_lag   |     171.1 ms |     &lt;= 40 ms | FAIL
VERDICT: FAIL (exit 1 — valid load, system breached SLO/Guardrail — release blocked!)

=== AFTER (added B-tree index; EXACT same pre-locked criteria) ===
Query plan: SEARCH lab_bookings USING INDEX idx_bookings_student (student_code=?) | OK_p50=0.28ms | Completed=220.5 RPS | Elapsed=2.00s
Layer         | Metric           | Measured     | Threshold    | Result
--------------+------------------+--------------+--------------+-------
1.Validity    | sent_rps (gen)   |    220.2 RPS |   &gt;= 198 RPS | PASS
1.Validity    | late_dispatches  |        0 req |     &lt;= 0 req | PASS
1.Validity    | sample_count     |      440 req |   &gt;= 350 req | PASS
2.Correctness | business_checks  |       100.0% |     &gt;= 99.9% | PASS
3.SLO         | ok_latency_p95   |      0.47 ms |    &lt; 15.0 ms | PASS
3.SLO         | ok_latency_p99   |      0.74 ms |    &lt; 30.0 ms | PASS
3.SLO         | http_error_rate  |        0.00% |       &lt; 0.5% | PASS
4.Guardrail   | event_loop_lag   |       2.0 ms |     &lt;= 40 ms | PASS
VERDICT: PASS (exit 0 — release approved)</div>

<p>Hãy xem cả bốn lớp tách bạch rạch ròi sức khoẻ máy phát tải với sức khoẻ hệ thống như thế nào trong lần chạy thật đó:</p>
<ul>
<li><strong>Tải hợp lệ, hệ thống FAIL thật dù 0% lỗi HTTP (<code>BEFORE</code>):</strong> Lớp 1 (<code>1.Validity</code>) PASS trọn vẹn (<code>sent_rps = 220,0 RPS</code>, <code>late_dispatches = 0</code>), chứng tỏ máy phát tải đã bắn đúng nhịp mô hình Mở — tốc độ <code>Completed</code> tụt xuống <code>153,4 RPS</code> (trong <code>Elapsed = 2,87 giây</code>) thuần tuý vì server chậm làm đuôi phản hồi kéo dài. Lớp 2 (<code>2.Correctness = 100,0%</code>) và <code>http_error_rate = 0,00%</code> cũng PASS vì server không crash. Nhưng cú quét toàn bảng (<code>SCAN lab_bookings</code> qua 200.000 dòng) làm Lớp 3 (<code>3.SLO</code>) trượt nặng (<code>ok_latency_p95 = 1582,61 ms</code> so với ngưỡng <code>&lt; 15,0 ms</code>, <code>p99 = 1748,70 ms</code> so với <code>&lt; 30,0 ms</code>) và Lớp 4 (<code>4.Guardrail</code>) bắt sống <code>event_loop_lag = 171,1 ms</code> (&gt; <code>40 ms</code>) — trả ra đúng kết luận <code>FAIL (exit 1)</code>.</li>
<li><strong>Một thay đổi trúng đích, kiểm chứng trên đúng cổng 4 lớp cũ (<code>AFTER</code>):</strong> Thêm đúng một B-tree index đổi kế hoạch truy vấn thành <code>SEARCH lab_bookings USING INDEX idx_bookings_student</code>. Chấm lại trên <em>đúng bộ cổng cũ đã khoá trước</em>: <code>Completed</code> bắt kịp ngay <code>220,5 RPS</code> (<code>Elapsed = 2,00 giây</code>), <code>ok_latency_p95</code> tụt từ <code>1582,61 ms &rarr; 0,47 ms</code>, <code>ok_latency_p99</code> tụt từ <code>1748,70 ms &rarr; 0,74 ms</code>, và event loop lag hạ từ <code>171,1 ms &rarr; 2,0 ms</code> — vượt trọn 8 kiểm tra trên cả 4 lớp (<code>PASS, exit 0</code>).</li>
</ul>

<h3>5. Demo 3: Ba cái bẫy thầm lặng tạo ra kết quả PASS giả</h3>
<p>Ngay cả những kỹ sư đã viết tiêu chí từ trước vẫn hay bị lừa bởi ba lỗi chấm điểm tinh vi. Ta hãy lật tẩy cả ba trong <code>chay/perf-2-4-tieu-chi/03-criteria-traps-fast-err-sample-check.mjs</code> (tiến trình server riêng ở <code>127.0.0.1:19734</code>):</p>
<ol>
<li><strong>Bẫy A — Lỗi trả nhanh làm đẹp <code>p95</code> (Fast-Fail Latency Poisoning):</strong> Khi backend quá tải và cắt ngay 35% request bằng mã <code>503 POOL_EXHAUSTED</code> chỉ trong <code>1 ms</code>, còn 65% request thành công bị chậm đuôi lên <code>85 ms</code>, thì việc tính <code>p95</code> gộp <em>tất cả</em> phản hồi sẽ trộn đống lỗi 1 ms vào phân phối — kéo <code>p95_all</code> tụt <em>thấp hơn cả lúc hệ thống khoẻ</em>! Luôn đo phân vị độ trễ chỉ trên <strong>phản hồi thành công</strong> (<code>OK_p95</code>) và luôn ghép đôi nó với ngưỡng tỉ lệ lỗi.</li>
<li><strong>Bẫy B — Lỗi mềm ẩn trong <code>HTTP 200</code> (Soft HTTP 200 / Thiếu kiểm chứng nghiệp vụ):</strong> Rất nhiều API Express/Spring/GraphQL bắt ngoại lệ timeout bên trong rồi trả <code>HTTP 200 OK</code> trong <code>1–2 ms</code> kèm thân JSON kiểu <code>{"ok":false,"error":"DB_READ_TIMEOUT","rooms":[]}</code>. Công cụ tải ghi nhận <code>0,0% lỗi HTTP</code> và <code>p95 = 2,7 ms</code> đẹp như mơ! Chỉ có <strong>tiêu chí kiểm chứng nghiệp vụ</strong> (<code>BizCheck &gt;= 99,9%</code>) mới chặn được sự cố câm này.</li>
<li><strong>Bẫy C — Cỡ mẫu quá nhỏ (Quy tắc 3/n — Rule of 3):</strong> Giả sử SLO lỗi của bạn là <code>&lt; 0,5%</code> nhưng bạn chỉ chạy <code>100</code> request. Nếu dính đúng <code>1</code> lỗi lẻ, tỉ lệ nhảy lên <code>1,0%</code> (báo động giả); còn nếu thấy <code>0</code> lỗi, <strong>Quy tắc 3/n</strong> (cận trên độ tin cậy 95%: <code>3 / N</code>) cho biết tỉ lệ lỗi thật vẫn có thể cao tới <code>3 / 100 = 3,0%</code> — tệ gấp sáu lần SLO! <em>Vì sao có công thức <code>3 / N</code>?</em> Nếu tỉ lệ lỗi thật là <code>p</code>, xác suất gặp 0 lỗi trong <code>N</code> request độc lập là <code>(1 &minus; p)^N &approx; e^(&minus;pN)</code>; đặt xác suất may mắn đó bằng <code>5%</code> (<code>0,05</code>) sẽ ra <code>pN &approx; &minus;ln(0,05) &approx; 3</code> &rArr; <code>p &approx; 3 / N</code>. Do đó, muốn kiểm chứng <code>&lt; 0,5%</code> lỗi ở độ tin cậy 95% ngay cả khi thấy 0 lỗi, bạn cần tối thiểu <code>N &gt;= 3 / 0,005 = 600</code> request cho riêng route đó. Hãy giữ <code>3 / N</code> làm công thức chặt cho sàn cỡ mẫu tỉ lệ lỗi; còn riêng với phân vị đuôi như <code>p99</code>, không có công thức cứng — ngay ở <code>1.200</code> mẫu, <code>p99</code> vẫn chỉ dựa trên khoảng 12 điểm đuôi, nên theo <strong>kinh nghiệm thực tế</strong>, muốn <code>p99</code> đáng tin cần vài nghìn mẫu trở lên và lặp lại qua nhiều lần chạy.</li>
</ol>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-2-4-tieu-chi/03-criteria-traps-fast-err-sample-check.mjs (cổng chặt vs cổng ngây thơ)</span>
const allMs = out.map((x) =&gt; x.ms);
const okMs  = out.filter((x) =&gt; x.ok).map((x) =&gt; x.ms); <span class="tok-comment">// CHỈ tính phản hồi HTTP 200 thành công!</span>
const errPct   = (out.filter((x) =&gt; !x.ok).length / out.length) * 100;
const checkPct = (out.filter((x) =&gt; x.ok &amp;&amp; x.validBody).length / out.length) * 100;
<span class="tok-comment">// Cổng chặt bắt buộc ĐỒNG THỜI cả ba: OK_p95 &lt; 55ms VÀ HTTP_Err &lt; 1,0% VÀ BizCheck &gt;= 99,9%</span></code></pre>

<p>Chạy thử Demo 3 trên máy bạn:</p>
<pre><code class="language-bash">node chay/perf-2-4-tieu-chi/03-criteria-traps-fast-err-sample-check.mjs</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, Node v26.8.1, tiến trình server riêng ở <code>127.0.0.1:19734</code>, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Server 127.0.0.1:19734 (separate process)
Pre-locked SLO criteria: OK_p95 &lt; 55ms | HTTP Err &lt; 1.0% | Business Check &gt;= 99.9% | Single run — numbers on your machine will differ

=== PART 1: TRAP A (FAST-FAIL POISONING) &amp; TRAP B (SOFT HTTP 200) ===
Scenario           | p50_all | p95_all |  p95_OK | HTTP_Err | BizCheck | Naive Gate | Strict Gate
-------------------+---------+---------+---------+----------+----------+------------+------------
1. Healthy baseline |  19.9ms |  43.3ms |  43.3ms |     0.0% |   100.0% |       PASS |        PASS
2. 35% fast 503     |  20.7ms |  23.5ms |  85.8ms |    35.0% |    65.0% |    PASS(!) |        FAIL
3. Soft HTTP 200    |   1.9ms |   2.7ms |   2.7ms |     0.0% |     0.0% |    PASS(!) |        FAIL

=== PART 2: TRAP C — SMALL SAMPLE SIZE (RULE OF 3: 95% CI UPPER BOUND = 3/N WHEN 0 ERRORS) ===
Target Error SLO | Min N (1 err = SLO) | Rule-of-3 Min N (0 errs =&gt; 95% CI &lt; SLO) | Rule-of-Thumb Buffer (2x)
-----------------+---------------------+------------------------------------------+--------------------------
&lt; 1.00%          |             100 req |                                  300 req |               &gt;= 600 req
&lt; 0.50%          |             200 req |                                  600 req |              &gt;= 1200 req
&lt; 0.10%          |            1000 req |                                 3000 req |              &gt;= 6000 req
&lt; 0.05%          |            2000 req |                                 6000 req |             &gt;= 12000 req</div>

<p>Hãy nhìn kỹ hàng 2 của Phần 1 — đúng một dòng đó từng đánh lừa vô số bài benchmark ngoài đời: khi 35% request bị cắt nhanh <code>503</code> trong 1 ms, <strong><code>p95_all</code> tụt từ <code>43,3 ms</code> xuống chỉ còn <code>23,5 ms</code></strong> (trông nhanh gần gấp đôi lúc khoẻ!), trong khi độ trễ người dùng thật <code>p95_OK</code> thực chất đã tăng gấp đôi lên <strong><code>85,8 ms</code></strong>! Còn hàng 3 chứng minh một API hỏng trả lỗi mềm <code>HTTP 200</code> qua vèo cả cổng độ trễ lẫn cổng lỗi HTTP ở mức <code>2,7 ms / 0,0%</code> — chỉ có <code>BizCheck = 0,0%</code> mới kéo phanh kịp. Trong bảng Phần 2, chữ <code>95% CI</code> là viết tắt của <strong>95% Confidence Interval</strong> (khoảng tin cậy 95% — nghĩa là nếu tỉ lệ lỗi thật bằng hoặc cao hơn <code>3 / N</code>, xác suất bạn "ăn may" gặp chuỗi 0 lỗi trong <code>N</code> request sẽ dưới 5%): hãy dùng bảng này để không bao giờ cố chứng minh SLO lỗi <code>&lt; 0,1%</code> bằng một bài chạy chỉ 500 request.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đo <code>http_req_duration</code> gộp cả lỗi và bỏ qua kiểm chứng thân phản hồi.</strong> Các mã lỗi trả nhanh (401/403/500/503) kéo tụt phân vị độ trễ xuống tạo ảo giác "nhanh hơn", còn lỗi mềm gói trong HTTP 200 qua mặt hoàn toàn bộ đếm mã lỗi. Luôn lọc độ trễ chỉ trên phản hồi thành công (vd <code>expected_response:true</code> trong k6), luôn ghép ngưỡng <code>http_req_failed</code> đi cùng độ trễ, và bắt buộc có ngưỡng <code>checks</code> trên dữ liệu trả về thật.</p></div>

<h3>6. Viết Bản cam kết đo 1 trang (Test Charter) trước khi chạy — và ánh xạ sang Grafana k6</h3>
<p>Trước bất kỳ đợt load test nghiêm túc nào cho LabFlow hay ở công ty, hãy commit một <strong>Bản cam kết đo 1 trang</strong> (Test Charter — ví dụ <code>docs/perf/charter-v1.4.md</code>) đi kèm tệp cấu hình tiêu chí. Chỉ mất 5 phút viết nhưng chốt chặt mọi câu hỏi ngay từ đầu:</p>

<pre><code class="language-text"># Performance Test Charter — LabFlow Registration Peak (Commit: a1b2c3d)
Owner: &lt;your name&gt; | Reviewer: Tech Lead | Target Env: Staging (2 vCPU / 4 GB RAM, PG 14, Redis 8)
Test Type &amp; Model: Load test, Open arrival rate Z = 150 RPS, 10 min (exclude 2 min warm-up)
Repeatability: 3 clean runs — median latency meets SLO, 3/3 runs pass correctness/error/guardrails
Traffic Mix: 56% GET /api/rooms | 28% GET /api/rooms/:id | 12% GET /api/rooms/search | 4% POST /api/bookings

Pre-locked 4-Layer Pass/Fail Criteria (ALL must pass):
  [1. Validity]    sent_rps &gt;= 142.5 RPS (95% of Z), dropped_iterations == 0, total &gt;= 90,000 reqs (&gt;= 3,600 on bookings)
  [2. Correctness] business checks (valid JSON + non-empty payload) &gt;= 99.9%
  [3. SLOs]        GET /api/rooms &amp; :id : OK_p95 &lt; 40ms,  Err &lt; 0.5%
                   GET /api/rooms/search: OK_p95 &lt; 90ms,  Err &lt; 1.0%
                   POST /api/bookings   : OK_p95 &lt; 120ms, OK_p99 &lt; 250ms, Err &lt; 0.5%
  [4. Guardrail]   VPS CPU &lt; 75%, event loop lag p99 &lt;= 40ms, PG active conns &lt; 80% pool, 0 OOM restarts
Emergency Abort: stop test immediately if 5xx &gt; 10% for 30s or VPS RAM &gt; 90%.</code></pre>

<p>Sang Chương 3 với Grafana k6, Lớp 1–3 của bảng tiêu chí đã khoá này — cùng luật <strong>Emergency Abort</strong> — dịch thẳng thành khối <code>thresholds</code> gắn thẻ theo từng endpoint (còn Lớp 4 hàng rào tài nguyên được chấm từ metric máy chủ/APM song song với k6). Có hai chi tiết giúp người mới đỡ tốn hàng giờ đoán mò: (1) <code>expected_response:true</code> là <strong>tag mặc định có sẵn của k6</strong> tự gắn cho các mã HTTP mong đợi (mặc định <code>200–399</code>) — bạn <em>không</em> cần tự gắn nó, chỉ tự gắn tag <code>endpoint</code>; và (2) k6 hiện thực mục <strong>Emergency Abort</strong> ngay trong <code>thresholds</code> bằng <code>abortOnFail: true</code> đi cùng <code>delayAbortEval</code>. <em>(Đoạn mã dưới đây không chạy trong bài — cần cài binary <code>k6</code>; logic chấm theo từng route và cổng 4 lớp tương đương đã chạy thật ở Demo 1–3 phía trên. Cú pháp chi tiết của <code>thresholds</code>, <code>abortOnFail</code> và mã thoát CI sẽ học kỹ ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-3-threshold">Bài 3.3</a>.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// Xem trước: dịch bản Test Charter của LabFlow sang thresholds trong Grafana k6 (chi tiết ở Bài 3.3)</span>
export const options = {
  thresholds: {
    <span class="tok-comment">// Lớp 1 &amp; 2: Hợp lệ + Đúng nghiệp vụ</span>
    dropped_iterations: [&#39;count == 0&#39;],
    checks: [&#39;rate &gt;= 0.999&#39;],
    <span class="tok-comment">// Lớp 3: SLO từng endpoint (expected_response:true là tag mặc định có sẵn của k6 cho HTTP 2xx–3xx; không cần tự gắn)</span>
    &#39;http_req_duration{endpoint:rooms_list,expected_response:true}&#39;:   [&#39;p(95)&lt;40&#39;],
    &#39;http_req_duration{endpoint:rooms_search,expected_response:true}&#39;: [&#39;p(95)&lt;90&#39;],
    &#39;http_req_duration{endpoint:bookings,expected_response:true}&#39;:     [&#39;p(95)&lt;120&#39;, &#39;p(99)&lt;250&#39;],
    &#39;http_req_failed{endpoint:bookings}&#39;:                              [&#39;rate&lt;0.005&#39;],
    <span class="tok-comment">// Emergency Abort: tự dừng sớm nếu tỉ lệ lỗi toàn cục vượt 10% sau 30 giây (chi tiết ở Bài 3.3)</span>
    http_req_failed: [{ threshold: &#39;rate&lt;0.10&#39;, abortOnFail: true, delayAbortEval: &#39;30s&#39; }],
  },
};</code></pre>

<h4>Xử lý nhiễu giữa các lần chạy: vì sao cổng thật không quyết định bằng một lần chạy duy nhất</h4>
<p>Để ý rằng Demo 1–3 đều in <code>Single run — numbers on your machine will differ</code>. Một lần chạy 2 giây là đủ để minh hoạ cơ chế trong bài học, nhưng trên cổng staging thật, một <strong>lần chạy duy nhất</strong> rất dễ PASS hoặc FAIL ăn may (do đúng lúc dính đợt dừng GC, tác vụ nền hệ điều hành, hoặc máy ảo hàng xóm dùng chung CPU). Các đội làm hiệu năng nghiêm túc chế ngự nhiễu giữa các lần chạy bằng ba quy tắc rõ ràng:</p>
<ul>
<li><strong>Luôn bỏ giai đoạn làm nóng (warm-up) trước khi chấm:</strong> Biên dịch JIT nguội, cache CSDL/Redis còn trống và connection pool mới mở làm méo hẳn 1–2 phút đầu. Hãy chạy một pha warm-up riêng và <em>loại bỏ toàn bộ số liệu pha đó</em> trước khi bắt đầu cửa sổ tính điểm.</li>
<li><strong>Chạy lặp tối thiểu 3 lần sạch (<code>N &ge; 3</code>):</strong> Lấy <strong>trung vị 3 lần (median-of-3)</strong> cho ngưỡng độ trễ (<code>OK_p95</code>, <code>OK_p99</code>) để một cú nhiễu môi trường thoáng qua không gây báo động giả — đồng thời kiểm tra độ phân tán giữa 3 lần (nếu cùng một build mà 3 lần chạy nhảy chênh nhau &gt; 15–20%, hãy dọn nhiễu môi trường trước thay vì mù quáng tin trung vị).</li>
<li><strong>Yêu cầu cả 3/3 lần cùng qua cho các cổng cứng:</strong> Tuyệt đối không dùng trung vị để che giấu lỗi chập chờn. Kiểm chứng nghiệp vụ (<code>&gt;= 99,9%</code>), tỉ lệ lỗi HTTP và quy tắc 0 OOM / 0 crash <code>500</code> phải đạt trên <strong>cả 3/3 lần chạy</strong>; nếu không thể triệt tiêu hoàn toàn nhiễu phần cứng, hãy chạy xen kẽ nhánh <code>main</code> và nhánh mới (<code>A-B-A-B</code>) trên cùng máy để so độ chênh tương đối.</li>
</ul>

<p>Và ngay khi bài đo in ra <code>FAIL</code>, hãy đi đúng kỷ luật 5 bước sau để không bao giờ làm hỏng độ tin cậy của phép đo:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Giữ nguyên vạch</span><span class="lz-t">KHÔNG sửa tiêu chí</span><span class="lz-d">Khoá chặt bảng ngưỡng cũ. Không bao giờ lén nới 120 ms lên 150 ms chỉ để CI xanh.</span></div>
<div class="lz-step"><span class="lz-k">2. Kiểm Lớp 1</span><span class="lz-t">Soát tính hợp lệ</span><span class="lz-d">Staging có job khác chạy chồng không? Máy phát tải có thiếu VU hay cổng không? Dọn nhiễu trước.</span></div>
<div class="lz-step"><span class="lz-k">3. Khoanh vùng</span><span class="lz-t">Xác định route/lớp hỏng</span><span class="lz-d">Xem đích danh route hay hàng rào nào trượt (vd độ trễ <code>POST /api/bookings</code> vs event loop lag vs quét bảng).</span></div>
<div class="lz-step"><span class="lz-k">4. Sửa 1 thứ</span><span class="lz-t">Profile &rarr; đổi 1 biến</span><span class="lz-d">Thêm một index, tách một lời gọi đồng bộ, hoặc chỉnh một cỡ pool để biết chính xác thứ gì kéo số xuống.</span></div>
<div class="lz-step"><span class="lz-k">5. Đo lại &amp; ghi sổ</span><span class="lz-t">Kiểm lại trên vạch cũ</span><span class="lz-d">Chạy lại đúng bản Charter ban đầu và ghi bảng TRƯỚC vs SAU vào <code>perf-log.md</code>.</span></div>
</div>

<h3>7. Tình huống "Nếu… thì sao?", sự cố thật và góc kẻ xấu</h3>
<p>Ba câu hỏi <strong>"Nếu… thì sao?"</strong> thực tế mà lập trình viên backend nào cũng sẽ chạm mặt ngay:</p>
<ul>
<li><strong>Nếu dự án mới tinh (như đồ án nhóm LabFlow) chưa có SLO production thì lấy số từ đâu?</strong> Rút tiêu chí ban đầu từ ba nguồn có căn cứ: (1) ngưỡng cảm nhận của người dùng &amp; Core Web Vitals (dưới ~100 ms thấy tức thì, dưới 300–500 ms thấy mượt, trên 1 giây bắt đầu thấy khựng); (2) ước lượng tải đỉnh trên giấy từ số lượng sinh viên dự kiến (<a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">System Design 1.1</a>); và (3) <strong>mốc chống thoái lui</strong> (regression baseline) — đo bản v1 sạch rồi khoá luật không PR nào sau này được làm <code>p95</code> chậm đi quá 15–20%.</li>
<li><strong>Nếu sát hạn release mà bài đo trượt sát nút (vd <code>p95 = 128 ms</code> so với ngưỡng <code>120 ms</code>) thì có nên sửa tiêu chí lên <code>150 ms</code> cho kịp tiến độ không?</strong> Tuyệt đối không tự ý nới ngưỡng bên trong PR phát hành. Hoặc là sửa nút thắt, hoặc là mở một <strong>biên bản ngoại lệ SLO</strong> (SLO waiver) có Tech Lead và Product Owner cùng ký xác nhận chấp nhận đánh đổi, kèm vé tối ưu (tech debt ticket) đưa vào sprint kế tiếp.</li>
<li><strong>Nếu máy staging yếu hơn production (vd staging 2 vCPU, production 8 vCPU) thì đặt <code>Z RPS</code> và <code>p95</code> thế nào?</strong> Giữ ngưỡng độ trễ mỗi request (<code>p95</code>) xấp xỉ như cũ (hoặc chặt hơn một chút vì staging không qua Cloudflare/mạng ngoài), còn tải mục tiêu <code>Z RPS</code> thu tỉ lệ theo cấu hình phần cứng — nhưng luôn nhớ mở rộng hiếm khi tuyến tính hoàn toàn (khoá CSDL dùng chung và I/O đĩa hành xử khác nhau, ta sẽ mổ xẻ kỹ ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-5-moi-truong">Bài 2.5</a>).</li>
</ul>

<p><strong>Những sự cố công khai đã kiểm nguồn chứng minh giá trị của cổng chặn viết trước:</strong></p>
<ul>
<li><strong>Cloudflare (18/11/2025, postmortem chính thức):</strong> Thay đổi quyền truy cập CSDL ClickHouse khiến truy vấn sinh "feature file" cho Bot Management trả dòng trùng, tệp phình gần gấp đôi và vượt giới hạn cấp phát trước 200 feature trong proxy FL2 (viết bằng Rust, gặp lỗi <code>unwrap()</code> không xử lý), gây lỗi <code>5xx</code> diện rộng từ 11:20 UTC tới khi hồi phục toàn bộ lúc 17:06 UTC. <em>Bài học cho tiêu chí:</em> đừng chỉ kiểm thử và đặt ngưỡng trên dữ liệu đẹp — phải có cả hàng rào giới hạn biên và cổng chặn lỗi 5xx khi tệp cấu hình hay đầu vào phình bất thường.</li>
<li><strong>CrowdStrike (19/07/2024, báo cáo RCA 06/08/2024; Microsoft ước tính 8,5 triệu máy Windows bị ảnh hưởng):</strong> Bản cập nhật Rapid Response Content (Channel File 291) thiếu kiểm biên mảng lúc chạy, có lỗi logic trong bộ kiểm duyệt Content Validator và không đi qua phát hành từng bước. <em>Bài học cho tiêu chí:</em> các cổng kiểm tự động nghiêm ngặt trước phát hành và kiểm chứng từng bước bắt được những lỗ hổng mà sự tự tin cảm tính bỏ lọt.</li>
<li><strong>HealthCare.gov (01/10/2013) &amp; đợt bán trước vé Eras Tour của Ticketmaster (15/11/2022) (định tính):</strong> Cả hai sự kiện ra mắt đều quá tải nặng ngay khi mở cổng do lưu lượng thực tế vượt xa mức đã kiểm chứng đạt/không đạt trước ngày G. <em>Bài học:</em> kiểm thử chức năng xanh ở tải nhỏ không bảo đảm gì nếu thiếu một tiêu chí <code>Z RPS</code> thực tế được khoá và vượt qua trước khi mở cửa.</li>
</ul>

<p><strong>Góc bảo mật &amp; điểm mù tiêu chí (vì sao bộ tiêu chí bỏ sót sẽ tự hại mình):</strong> Nếu Test Charter chỉ canh 3 route chính mà bỏ qua các route phụ nặng (như tìm kiếm không phân trang hay xuất CSV) hoặc thiếu hàng rào connection pool, thì chỉ cần một người dùng lạm dụng hoặc một cơn bão retry vô tình từ client dội vào đúng route không được đo đó là đủ làm cạn pool PostgreSQL và kéo sập các route Tier 0 nằm chung VPS. Cách phòng là đưa mọi endpoint công khai vào bảng tiêu chí theo route kèm hàng rào tài nguyên — hỗ trợ thêm bằng timeout truy vấn và vách ngăn tài nguyên (<a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">System Design 1.4</a>, <a href="/courses/web-security">Web Security</a>) — đồng thời giữ chặt ranh giới pháp lý ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>: chỉ chạy load test lên hệ thống của chính mình (như <code>127.0.0.1</code>) hoặc staging được cấp phép bằng văn bản.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Duyệt tiêu chí trước khi bấm chạy:</strong> Trước mỗi đợt phát hành lớn hoặc sự kiện cao điểm (flash sale, mở đăng ký môn), người phụ trách hiệu năng soạn Bản cam kết đo 1 trang (Test Charter) chứa bảng tiêu chí lấy từ SLO và gửi Tech Lead/PM duyệt <em>trước</em> khi chạy test.</li>
<li><strong>Lưu tiêu chí dạng mã trong Git:</strong> Các ngưỡng đạt/không đạt được lưu ngay cạnh kịch bản k6/JMeter (vd <code>perf/thresholds.json</code>) và quản lý phiên bản theo Git để không ai có thể lén nới ngưỡng mà không để lại lịch sử commit.</li>
<li><strong>Tách hai tầng cổng CI và Staging:</strong> Trên mỗi PR (<a href="/courses/github-actions">GitHub Actions</a>, học kỹ ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Bài 4.5</a>), chạy một cổng smoke/chống thoái lui ngắn với tiêu chí chức năng + 0% lỗi (tránh nhiễu từ runner dùng chung); còn hằng đêm hoặc trước release, chạy trọn bài load test mô hình Mở trên staging riêng chấm theo đầy đủ bảng SLO từng endpoint.</li>
<li><strong>Báo cáo hiệu năng mở đầu bằng kết luận ĐẠT/KHÔNG ĐẠT:</strong> Mọi báo cáo gửi Tech Lead đều đặt một dòng in đậm ngay đầu — <code>VERDICT: PASS</code> hoặc <code>VERDICT: FAIL (trượt 2/12 tiêu chí)</code> — tiếp theo là bảng so sánh TRƯỚC/SAU từng route, tuyệt đối không thả ảnh chụp biểu đồ trơ trọi.</li>
<li><strong>Theo dõi thoái lui qua từng bản phát hành:</strong> Kể cả khi bản hôm nay PASS SLO, đội vẫn ghi nhận <code>p95</code> theo từng commit SHA (xem <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">Bài 12.3</a>) để phát hiện sớm kiểu "luộc ếch" chậm thêm 5 ms mỗi sprint trước khi vượt trần SLO.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>[Intern / Fresher] "Khi chạy load test cho một API, bạn dựa vào đâu để kết luận Đạt hay Không đạt? Vì sao phải viết tiêu chí trước khi chạy?"</strong>
  <br><em>Câu trả lời mẫu:</em> Tiêu chí đạt/không đạt lấy từ SLO của người dùng/nghiệp vụ và phải đủ 4 vế: chỉ số đo (<code>OK_p95</code>, tỉ lệ lỗi, kiểm chứng nghiệp vụ), ngưỡng cụ thể, điều kiện tải (<code>Z RPS</code>, thời lượng, tỉ lệ route), và phạm vi từng endpoint kèm hàng rào tài nguyên. Phải viết và khoá trước khi chạy để tránh thiên kiến nhìn lại (dời cột gôn tự chấp nhận bất kỳ con số chậm nào vừa hiện ra).
  <br><em>Câu đào sâu "vì sao?":</em> "Nếu dự án mới tinh chưa có SLO production thì bạn lấy số từ đâu?" &rarr; Từ ngân sách cảm nhận UX, ước lượng tải đỉnh trên giấy theo lượng người dùng, và mốc baseline v1 để chống thoái lui.
  <br><em>Lỗi hay gặp:</em> Trả lời "em chạy test xong nhìn biểu đồ Grafana thấy không crash là đạt."</li>
<li><strong>[Junior, 1–2 năm] "SLO production là 99,9% trong 30 ngày và p95 &lt; 400 ms ở trình duyệt. Bạn đặt ngưỡng gì cho bài load test 10 phút trên staging?"</strong>
  <br><em>Câu trả lời mẫu:</em> Không bê nguyên 400 ms hay 0,1% một cách máy móc. Thứ nhất, đặt ngân sách độ trễ nội bộ API bảo thủ hơn nhiều (vd <code>p95 &lt; 120–150 ms</code>) có chừa biên cho chặng mạng/TLS/CDN bên ngoài — đồng thời nhớ <code>p95</code> toàn tuyến không bằng tổng <code>p95</code> từng chặng nên phải kiểm lại bằng đo end-to-end trên staging. Thứ hai, bảo đảm cỡ mẫu đủ lớn ở tải đỉnh <code>Z RPS</code> (ít nhất <code>N &gt;= 3 / ngưỡng_lỗi</code> theo Quy tắc 3/n, và hàng nghìn mẫu qua nhiều lần chạy để <code>p99</code> đáng tin), đồng thời thêm cổng hợp lệ máy phát tải (<code>sent_rps &gt;= 95% Z</code>, <code>dropped_iterations == 0</code>) và hàng rào tài nguyên (CPU/pool/lag).
  <br><em>Câu đào sâu "vì sao?":</em> "Vì sao tỉ lệ lỗi <code>0,5%</code> trong bài load test cao điểm 10 phút lại nguy hiểm nếu SLO 30 ngày là <code>99,9%</code>?" &rarr; Vì <code>0,5% / 0,1% = 5&times;</code> tốc độ đốt ngân sách lỗi ngay mỗi lần chạm giờ cao điểm!
  <br><em>Lỗi hay gặp:</em> Chép nguyên <code>p95 &lt; 400 ms</code> vào bài test chạy nội bộ trên staging/localhost mà quên mất độ trễ mạng thật ngoài Internet.</li>
<li><strong>[Mid / Backend, 2–3 năm] "Bài load test CI báo tổng thể <code>p95 = 33 ms (&lt; 80 ms)</code> và lỗi <code>0,67% (&lt; 1,5%)</code> nên pipeline báo xanh — nhưng vừa lên production thì chức năng đặt hàng chết sạch. Chuyện gì có thể đã xảy ra?"</strong>
  <br><em>Câu trả lời mẫu:</em> Ba điểm mù kinh điển của bộ tiêu chí: (1) <strong>Ngưỡng gộp toàn cục</strong> — đặt hàng/đặt phòng chỉ chiếm ~3–5% tổng lưu lượng, nên kể cả nó chậm nặng hay lỗi 15–50% thì <code>p95</code> và tỉ lệ lỗi toàn cục vẫn xanh; (2) <strong>Lỗi trả nhanh làm đẹp <code>p95</code></strong> — các phản hồi <code>503</code> trong 1 ms kéo tụt <code>p95_all</code> nếu không lọc riêng HTTP 200; và/hoặc (3) <strong>Lỗi mềm HTTP 200</strong> nhưng thiếu kiểm chứng nội dung JSON. Cách sửa: tách ngưỡng theo từng endpoint lọc trên <code>expected_response:true</code> kèm business check.
  <br><em>Câu đào sâu "vì sao?":</em> "Về mặt toán học, tại sao một route chiếm 4% lưu lượng lại không làm nhúc nhích <code>p95</code> toàn cục?" &rarr; Vì 96% request còn lại nằm dưới nó, nên mốc phân vị thứ 95 luôn rơi lọt vào nhóm 96% lệnh đọc nhanh!
  <br><em>Lỗi hay gặp:</em> Đổ ngay tại "staging khác production" mà không nhận ra lỗ hổng toán học nằm ngay trong bộ tiêu chí.</li>
<li><strong>[Senior / SRE, 3+ năm] "Làm sao thiết kế cổng hiệu năng tự động trong CI đủ chặt để chặn thoái lui thật mà không gây báo động giả (flaky fail) trên runner dùng chung?"</strong>
  <br><em>Câu trả lời mẫu:</em> Tách cổng theo môi trường và mục tiêu. Trên runner CI dùng chung nhiều nhiễu, ưu tiên các tiêu chí tất định: kiểm chứng nghiệp vụ (100%), tỉ lệ lỗi (0%), đếm số truy vấn SQL mỗi request (bắt N+1 tất định 100%!), và trần độ trễ rộng chỉ chặn thoái lui thảm hoạ. Còn các ngưỡng SLO chặt về độ trễ và thông lượng chạy trên máy staging riêng biệt, loại bỏ warm-up, kiểm cổng hợp lệ máy phát tải (<code>sent_rps</code>, <code>dropped_iterations == 0</code>), đủ cỡ mẫu và chạy lặp 3 lần (trung vị độ trễ + 3/3 đạt lỗi/check) hoặc so xen kẽ A/B với nhánh <code>main</code>.
  <br><em>Câu đào sâu "vì sao?":</em> "Khi cổng staging báo FAIL thật sát giờ release, ai được quyền cho qua?" &rarr; Tuyệt đối không cho qua bằng cách lén sửa ngưỡng trong PR; chỉ được phép qua biên bản ngoại lệ SLO có thời hạn do Tech Lead &amp; Product duyệt kèm vé khắc phục.
  <br><em>Lỗi hay gặp:</em> Tắt hẳn cổng hiệu năng trong CI ngay lần đầu runner bị nhiễu, hoặc âm thầm nới rộng ngưỡng cho tới khi chẳng bao giờ có gì fail nữa.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy Demo 1: <code>node chay/perf-2-4-tieu-chi/01-global-vs-per-endpoint-slo.mjs</code>. Quan sát ở <code>RUN 1 (BEFORE)</code> dòng <code>GLOBAL PASS</code> đứng ngay trên dòng <code>POST /api/bookings</code> FAIL cả <code>OK_p95</code> lẫn <code>Err%</code>, rồi kiểm tra <code>RUN 2 (AFTER)</code> vượt qua cả 4 route trên đúng bộ tiêu chí đã khoá trước.</li>
<li>Chạy Demo 2: <code>node chay/perf-2-4-tieu-chi/02-slo-gate-4-layers-before-after.mjs</code>. Quan sát ở BEFORE rằng <code>1.Validity</code> (<code>sent_rps</code>, <code>late_dispatches = 0</code>) và <code>2.Correctness</code> đều PASS — chứng tỏ máy phát tải bắn đúng nhịp — trong khi <code>3.SLO</code> và <code>4.Guardrail</code> bắt sống lỗi quét toàn bảng 200.000 dòng dù <code>http_error_rate</code> là <code>0,00%</code>; rồi xác nhận cả 8 dòng kiểm trên 4 lớp đều chuyển sang <code>PASS</code> sau khi tạo index <code>idx_bookings_student</code>.</li>
<li>Chạy Demo 3: <code>node chay/perf-2-4-tieu-chi/03-criteria-traps-fast-err-sample-check.mjs</code>. Xác nhận ở Phần 1 việc <code>35% fast 503</code> kéo <code>p95_all</code> thấp hơn cả lúc khoẻ trong khi <code>p95_OK</code> tăng gấp đôi, rồi dùng bảng Quy tắc 3/n ở Phần 2 tính cỡ mẫu tối thiểu cần chạy cho SLO lỗi <code>&lt; 0,2%</code>.</li>
<li><strong>Bước dự án xuyên suốt (LabFlow — tệp <code>perf-log.md</code> từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Mốc dự án 0</a>):</strong> Tự viết Bản cam kết đo 1 trang (Test Charter) cho 4 endpoint cốt lõi của đề tài bạn đã chọn (đủ 4 vế, cổng 4 lớp và quy tắc lặp 3 lần theo Mục 2 và Mục 6), lưu khoá <em>trước</em> khi bước sang bài Lab Chương 2, và ghi lại số liệu TRƯỚC/SAU thật từ Demo 1 và Demo 2.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả ba script chạy trọn vẹn không lỗi trên máy bạn (<code>01</code> in <code>GLOBAL PASS</code> kèm <code>FINAL GATE VERDICT: FAIL</code> ở BEFORE và <code>PASS</code> ở AFTER; <code>02</code> cho thấy <code>1.Validity</code> + <code>2.Correctness</code> PASS còn <code>3.SLO</code> + <code>4.Guardrail</code> FAIL ở BEFORE và cả 8 dòng kiểm trên 4 lớp đều PASS ở AFTER; <code>03</code> chỉ ra cả hai bẫy <code>PASS(!)</code> của cổng ngây thơ đều bị cổng chặt bắt sống), và tệp <code>perf-log.md</code> có sẵn bản Test Charter 4 vế, 4 lớp khoá trước khi làm Lab 2.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Pass/Fail Criteria (Tiêu chí đạt/không đạt)</span><span class="v">Bộ ngưỡng viết trước và máy tự chấm được (chỉ số + giới hạn + điều kiện tải + phạm vi/hàng rào) biến bài load test thành quyết định phát hành nhị phân.</span></div>
<div class="kv"><span class="k">Moving the Goalposts (Dời cột gôn)</span><span class="v">Phản mẫu nới lỏng hoặc đặt ra tiêu chí sau khi đã nhìn thấy số đo, sinh ra từ thiên kiến nhìn lại (hindsight bias).</span></div>
<div class="kv"><span class="k">End-to-End Latency Budget (Ngân sách độ trễ đầu-cuối)</span><span class="v">Bảng ước lượng bảo thủ chừa biên cho từng chặng (mạng, CDN, proxy, API, CSDL, biên an toàn) để đặt ngưỡng nội bộ chặt hơn — luôn kiểm lại bằng đo end-to-end vì phân vị không cộng tuyến tính.</span></div>
<div class="kv"><span class="k">Blended Global SLO (Ngưỡng gộp toàn cục)</span><span class="v">Một ngưỡng chung cho toàn bộ API — rất nguy hiểm vì các route ghi Tier 0 chiếm 2–5% lưu lượng có thể hỏng nặng mà không bị phát hiện.</span></div>
<div class="kv"><span class="k">Validity Gate (Cổng hợp lệ bài đo)</span><span class="v">Lớp 1 trong cổng 4 lớp: kiểm chứng chính máy phát tải có bắn đúng lịch (<code>sent_rps</code>, không trễ/rớt lượt, đủ cỡ mẫu) — tách biệt hoàn toàn với chuyện server chậm làm đuôi phản hồi dài ra.</span></div>
<div class="kv"><span class="k">Fast-Fail Poisoning (Lỗi nhanh làm đẹp p95)</span><span class="v">Hiện tượng các mã lỗi 4xx/5xx trả về quá nhanh (1–2 ms) kéo tụt phân vị độ trễ tổng xuống, khiến hệ thống đang hỏng trông nhanh hơn lúc khoẻ.</span></div>
<div class="kv"><span class="k">Rule of 3 (Quy tắc 3/n cỡ mẫu)</span><span class="v">Quy tắc thống kê: thấy 0 lỗi trên <code>N</code> mẫu chỉ đảm bảo (ở độ tin cậy 95%) tỉ lệ lỗi thật nhỏ hơn <code>3 / N</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Một phép đo không có tiêu chí đạt/không đạt viết trước chỉ là một biểu đồ đẹp — hãy khoá và commit tiêu chí vào Git <strong>trước</strong> khi bấm chạy để triệt tiêu thiên kiến nhìn lại.</li>
<li>Không chép máy móc SLO 30 ngày của production vào bài load test 10 phút: cần xét cửa sổ cao điểm bị nén (tốc độ đốt), đặt ngân sách độ trễ nội bộ bảo thủ (nhớ <code>p95</code> toàn tuyến &ne; tổng <code>p95</code> từng chặng — kiểm lại bằng đo end-to-end trên staging), và chỉnh các ví dụ khởi điểm theo từng loại test.</li>
<li>Mọi tiêu chí chuẩn phải đủ bốn vế: <strong>chỉ số (SLI)</strong>, <strong>ngưỡng cụ thể</strong>, <strong>điều kiện tải (<code>Z RPS</code>, thời lượng, tỉ lệ route)</strong>, và <strong>phạm vi từng endpoint + hàng rào tài nguyên</strong>.</li>
<li>Không bao giờ chỉ dựa vào một con số <code>p95</code> hay tỉ lệ lỗi gộp toàn cục: Demo 1 cho thấy route Tier 0 chiếm 4% lưu lượng có thể phát tín hiệu hỏng rất rõ (<code>209,7 ms</code> OK_p95, <code>2/13</code> lỗi) trong khi chỉ số tổng vẫn báo <code>PASS</code>.</li>
<li>Xếp cổng chấm tự động nhất quán thành <strong>4 lớp</strong> — <strong>1. Hợp lệ (<code>sent_rps</code> của máy phát tải, tách khỏi đuôi server chậm) &rarr; 2. Đúng nghiệp vụ &rarr; 3. SLO từng endpoint (chỉ đo <code>OK_p95</code>!) &rarr; 4. Hàng rào tài nguyên</strong> — và bảo đảm cỡ mẫu theo từng route (Quy tắc <code>3/N</code> cho lỗi, hàng nghìn mẫu cho <code>p99</code>).</li>
<li>Đừng quyết định phát hành bằng một lần chạy nguội duy nhất: loại bỏ warm-up, lặp tối thiểu 3 lần (trung vị cho độ trễ, 3/3 đạt cho lỗi/check), và khi gặp FAIL hãy giữ nguyên vạch đích, sửa từng nút thắt một rồi đo lại (Demo 2: <code>1582,61 ms &rarr; 0,47 ms</code>).</li>
</ul>

<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Alerting on SLOs</span><span class="lc-sub">Tài liệu chính thức về cách biến SLO và ngân sách lỗi thành ngưỡng định lượng hành động được và quy tắc tốc độ đốt.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Bốn tín hiệu vàng (độ trễ, lưu lượng, lỗi, bão hoà) làm nền cho cả tiêu chí SLO dịch vụ lẫn hàng rào tài nguyên.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6 — Thresholds &amp; Checks</span><span class="lc-sub">Cú pháp chuẩn để mã hoá tiêu chí theo từng endpoint, bộ lọc <code>expected_response:true</code> và mã thoát CI trong k6.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected Framework — Trụ cột Reliability</span><span class="lc-sub">Hướng dẫn chuẩn ngành về đặt mục tiêu định lượng cho tải, kiểm chứng tiêu chí hồi phục và bảo vệ đường nóng dưới tải.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Postmortem — Sự cố 18/11/2025</span><span class="lc-sub">Sự cố thật cho thấy vì sao hàng rào giới hạn biên và cổng chặn 5xx phải phủ cả kịch bản cấu hình phình bất thường, không chỉ luồng đẹp.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Văn hoá Postmortem</span><span class="lc-sub">Cách các đội kỹ thuật coi việc trượt SLO hay thoái lui hiệu năng là bài học hệ thống khách quan thay vì đổ lỗi cá nhân.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.5 — Test environments: staging parity and its limits|||2.5 — Môi trường test: staging giống production tới đâu",
      slug: "perf-2-5-moi-truong",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu staging cần giống production ở lớp nào, vì sao không thể nhân tuyến tính quy mô, cách dữ liệu nhỏ làm query planner đổi kế hoạch, tác động của đường mạng RTT/keep-alive, và khi nào cần đo production có kiểm soát.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.5 · Test types and workload models</span>
<h2>A green staging run does not guarantee production survives — because the two environments rarely match where it matters</h2>
<p class="lead">You can pick the right test type (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-1-loai-test">Lesson 2.1</a>), fire Open arrival traffic (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Lesson 2.2</a>), model realistic journeys (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-3-kich-ban">Lesson 2.3</a>), and lock strict 4-layer pass/fail criteria (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Lesson 2.4</a>) — and still get blindsided on launch day if your staging environment silently lies about production. By the end of this lesson, you will know exactly which layers of <strong>staging parity</strong> must match production 1:1 and which layers can scale down, prove live why a small config drift explodes <code>p95</code> ~673&times; and why 4&times; app workers do <em>not</em> deliver 4&times; throughput, isolate how database scale and <strong>data skew</strong> trigger both query plan flips and massive execution-cost jumps, measure how network <strong>RTT</strong> and disabled <strong>keep-alive</strong> multiply active connections through Little&#39;s Law, and apply safe, controlled techniques when you finally must measure on production.</p>

<h3>1. Same versions, same config, different scale: what staging parity really means</h3>
<p>Think back to our lunchtime <strong>pho shop</strong> analogy. Imagine you are opening a 120-seat flagship branch with two floors, a central soup kettle, and 50 delivery drivers arriving at noon. Before grand opening, you run a dress rehearsal in a tiny rental kitchen (staging) with one small pot holding 5 bowls, a single waiter walking two steps to one table, no staircase, and zero delivery apps ringing. Every bowl comes out in 30 seconds — so you declare victory. On opening day, waiters collide on the stairs, the single dishwashing sink backs up, and delivery tickets pile up outside the door. Nothing in your recipe changed; the <em>environment</em> did.</p>
<p>In backend engineering, the gap between a test environment and the real live site is called <strong>staging parity</strong> (how closely staging mirrors production). New engineers often fall into one of two extremes: either treating a tiny laptop/staging box as a faithful predictor of production, or throwing their hands up and saying <em>"we cannot afford a 100% clone of production, so load testing staging is pointless."</em> Both extremes are wrong. You rarely need an identical hardware bill — you need <strong>structural parity</strong> where bottlenecks live, plus clear math for the layers you intentionally scale down.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-1-staging-preview">Deploy to VPS 14.1 — Dev, staging and production: one image, many configs, and feature flags</a> and <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-9-2-moi-truong">Debugging Methodically 9.2 — "It works on my machine": comparing versions, env vars, lockfiles, OS and data</a>: those lessons taught how to build one artifact across environments and diff environment variables to hunt functional bugs. <em>Quick refresher:</em> building one immutable Docker image (same commit SHA) and injecting only environment config prevents missing files or mismatched packages. Here we go deeper into <strong>performance parity</strong>: which runtime, database, data-shape, and network differences silently invert load-test verdicts even when functional tests are 100% green.</p></div>

<p>To keep your budget sane while keeping your numbers honest, split staging parity into <strong>five concrete layers</strong> from top to bottom:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Versions &amp; Artifact (MUST match 100%)</span><span class="lz-v">Exact same Docker image SHA, Node.js/JVM minor version, OS base (Debian glibc vs. Alpine musl), PostgreSQL major version, Redis version, and reverse-proxy version. Never test <code>:latest</code> on staging while running a pinned release on production.</span></div>
<div class="lz-layer"><span class="lz-k">2. Runtime &amp; Proxy Config (MUST match 100%)</span><span class="lz-v"><code>NODE_ENV=production</code>, log level (<code>info</code>, not <code>debug</code>), gzip/brotli level, TLS/HTTP2, Nginx timeouts and upstream <code>keepalive</code>, DB pool ratios, cache TTLs, and rate-limit behavior. Even one stray debug flag or heavy compression level can push CPU straight into saturation (as Demo 1 proves below).</span></div>
<div class="lz-layer"><span class="lz-k">3. Topology &amp; Hops (MUST match shape)</span><span class="lz-v">Keep the same request path shape: reverse proxy &rarr; API &rarr; DB + Redis + sandboxed third-party stubs (with realistic latency, per <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>). Skipping Nginx or hitting the API port directly hides proxy buffer, header, and keep-alive bugs.</span></div>
<div class="lz-layer"><span class="lz-k">4. Data Volume &amp; Skew (MUST match order of magnitude)</span><span class="lz-v">Same schema, same indexes, same order of magnitude of rows, and the <em>same statistical skew</em> (hot rooms, 90% confirmed rows, Zipfian popularity) with fresh <code>ANALYZE</code> statistics — generated synthetically or anonymized (zero raw customer PII).</span></div>
<div class="lz-layer"><span class="lz-k">5. Compute Scale (MAY scale down — never extrapolate linearly)</span><span class="lz-v">You may run 1/2 or 1/4 the app replicas or smaller vCPU/RAM containers (for example 2 vCPU instead of 8 vCPU) — <strong>provided</strong> you scale the DB/pool ratios consistently and know that shared bottlenecks (single-writer DB, hot row locks, disk IOPS) do <em>not</em> scale linearly.</span></div>
</div>

<p>The table below turns those five layers into an engineering checklist of what silently breaks parity in real Node.js and Spring Boot teams:</p>

<table>
<thead>
<tr><th>Dimension</th><th>What teams accidentally leave different on staging</th><th>How it lies to your load test</th><th>Parity rule to enforce</th></tr>
</thead>
<tbody>
<tr><td><strong>Runtime &amp; OS</strong></td><td>Laptop macOS arm64 or Alpine container vs. Ubuntu x86_64 glibc VPS</td><td>Different native binaries (Prisma/bcrypt/sharp), different TCP stack defaults, different JIT/GC timing</td><td>Build &amp; promote the exact same Linux container image SHA</td></tr>
<tr><td><strong>App &amp; proxy config</strong></td><td>Staging skips gzip, TLS, or WAF; or production accidentally keeps <code>LOG_LEVEL=debug</code> / pretty JSON</td><td>Staging can look tens to hundreds of times faster than production (as in Demo 1, ~673&times;) — or miss CPU saturation from compression &amp; logging</td><td>Store non-secret config in Git; diff staging vs. prod env keys before every test</td></tr>
<tr><td><strong>DB tuning &amp; pool</strong></td><td>Staging uses default <code>shared_buffers=128MB</code> or oversized <code>connection_limit=50</code> on a tiny box</td><td>Masking connection-pool contention or hiding disk reads when a tiny DB fits 100% in RAM</td><td>Keep pool-per-worker ratio realistic; inspect <code>shared hit</code> vs. <code>shared read</code></td></tr>
<tr><td><strong>Hardware scale</strong></td><td>Staging has 1 app container (2 vCPU) while prod has 4 containers (8 vCPU total) behind 1 DB</td><td>Linear extrapolation (<code>4 &times; staging_RPS</code>) vastly overestimates prod when the single DB or lock is the ceiling</td><td>Measure per-tier saturation (USE method, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-4-use-red">Lesson 1.4</a>); never blindly multiply RPS</td></tr>
<tr><td><strong>Background noise</strong></td><td>Staging sits completely idle during tests; production runs cron jobs, backups, log shipping, and neighbor VMs</td><td>Staging shows clean flat <code>p99</code>; production spikes whenever <code>pg_dump</code> or a cron job fires</td><td>Run representative background jobs during soak/load tests and keep 30–40% headroom (a practical rule of thumb — see <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Lesson 12.1</a>)</td></tr>
</tbody>
</table>

<div class="note-ct"><strong>Real cuongthai.com lesson:</strong> Two real incidents from cuongthai.com illustrate why environment parity matters even on a single-VPS setup. First, on <strong>18/08/2026</strong>, the backend image was accidentally built with the wrong Dockerfile (an <strong>Alpine/musl</strong> base while the Prisma engine binary expected <strong>glibc</strong>): the build succeeded, the registry push succeeded, the container swap succeeded — and then the backend crash-looped, leaving the API returning <code>502</code> for roughly <strong>7 minutes</strong>. Second, cuongthai.com builds Docker images on a separate machine and pulls them onto a <strong>6 GB RAM VPS</strong> because building directly on the VPS previously triggered Linux OOM kills (<code>exit 137</code>) during parallel Next.js builds and grew Docker build cache to <code>7.6 GB</code> on the same disk as PostgreSQL. If you only judge performance on a powerful dev machine without matching the 6 GB VPS limits, memory pressure and disk contention remain completely invisible until production breaks.</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming "staging is 1/4 of production hardware, so multiply staging RPS by 4".</strong> Linear scaling only holds for <em>embarrassingly parallel</em> stateless work with zero shared bottlenecks. The moment requests touch a single PostgreSQL primary, a hot inventory/booking row lock, a single Redis thread, a shared connection pool, or a fixed network interface, doubling or quadrupling app containers hits a flat wall (Amdahl&#39;s Law). Always identify <em>which</em> tier saturated on staging before making any capacity claim — and verify headroom carefully (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Lesson 12.1</a>).</p></div>

<h3>2. Demo 1: Same code — how config drift flips PASS to FAIL, and why 4&times; workers &ne; 4&times; RPS</h3>
<p>Do not take "config drift matters" or "scaling is non-linear" on faith — let us measure both on your machine right now. In <code>chay/perf-2-5-moi-truong/01-cau-hinh-vs-quy-mo.mjs</code>, we spawn two separate server processes on <code>127.0.0.1:19741</code> and <code>127.0.0.1:19742</code> so the load generator runs in its own event loop (though note both processes still share your local machine&#39;s CPU — we cover why that matters in Section 4):</p>
<ul>
<li><strong>Part A (Config Drift, <code>127.0.0.1:19741</code>):</strong> The exact same LabFlow route (<code>GET /api/rooms/search</code>, returning 300 rooms with slot availability, ~118 KB raw JSON) is hit with an Open arrival rate of <strong>340 RPS &times; 1.5 s = 510 requests</strong> against a pre-locked SLO of <code>OK_p95 &lt; 10.0 ms</code>. The route reads a single config table (<code>nodeEnv</code>, <code>logLevel</code>, <code>gzipLevel</code>) across three runs: (1) a stripped-down staging config with no gzip and minimal <code>info</code> logs, (2) a drifted production config that bundles <code>nodeEnv: &#39;development&#39;</code> (pretty-printed JSON), <code>logLevel: &#39;debug&#39;</code> (emitting verbose JSON log lines to <code>stderr</code> on every request), and synchronous <code>gzip level 9</code>, and (3) a synced production parity config (compact JSON, <code>info</code> logs, fast <code>gzip level 1</code>).</li>
<li><strong>Part B (Non-Linear Scaling, <code>127.0.0.1:19742</code>):</strong> Each booking request does <strong>6 ms</strong> of parallel app work (scales with worker count) followed by <strong>3 ms</strong> on a <em>single shared database writer/lock</em> (does not scale with app workers). We measure maximum throughput (Closed model <code>c = 16</code>) at <code>1&times;</code>, <code>2&times;</code>, and <code>4&times;</code> app workers and compare real RPS against the naive linear guess (<code>N &times; base_RPS</code>).</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-2-5-moi-truong/01-cau-hinh-vs-quy-mo.mjs (core excerpt — Part A config modes &amp; Part B shared DB)</span>
const MODES = {
  &#39;staging-lean&#39;: { nodeEnv: &#39;production&#39;,  logLevel: &#39;info&#39;,  gzipLevel: 0 },
  &#39;prod-drifted&#39;: { nodeEnv: &#39;development&#39;, logLevel: &#39;debug&#39;, gzipLevel: 9 },
  &#39;prod-parity&#39;:  { nodeEnv: &#39;production&#39;,  logLevel: &#39;info&#39;,  gzipLevel: 1 },
};
const cfg = MODES[mode];
const body = cfg.nodeEnv === &#39;development&#39; ? JSON.stringify(payloadObj, null, 2) : JSON.stringify(payloadObj);
if (cfg.logLevel === &#39;debug&#39;) {
  const debugLine = JSON.stringify({ ts: Date.now(), level: &#39;debug&#39;, path: url.pathname, headers: req.headers, fullSnapshot: body.slice(0, 4096) });
  process.stderr.write(debugLine + &#39;&#92;n&#39;);
}
res.end(cfg.gzipLevel &gt; 0 ? zlib.gzipSync(body, { level: cfg.gzipLevel }) : body);
<span class="tok-comment">// Part B: parallel app pool (1, 2, or 4 workers x 6ms) -&gt; single shared DB writer slot (3ms)</span>
runAppSlot(() =&gt; runDbSlot(() =&gt; res.end(&#39;{&quot;ok&quot;:true}&#39;)));</code></pre>

<p>Run Demo 1 on your machine (all demos in this lesson require <strong>Node &gt;= 22.13</strong> — check with <code>node -v</code>; zero external packages; Demo 1 &amp; 3 also work on older Node 22):</p>
<pre><code class="language-bash">node chay/perf-2-5-moi-truong/01-cau-hinh-vs-quy-mo.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, separate server processes on <code>127.0.0.1:19741–19742</code>, single run — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Single run (numbers on your machine will differ)

=== PART A: CONFIG DRIFT (same code, Open 340 RPS x 1.5s = 510 reqs, SLO: OK_p95 &lt; 10.0ms) ===
1. Staging (no gzip, info log)      | sent=340.8 | done=340.7 RPS | p50=0.47ms | p95=0.71ms | p99=1.15ms | wire=117901B | err=0.0% | PASS
2. Prod drift (gzip-9, debug, dev)  | sent=340.7 | done=300.7 RPS | p50=67.63ms | p95=477.55ms | p99=790.16ms | wire=4416B | err=0.0% | FAIL
3. Prod parity (gzip-1, info, prod) | sent=340.7 | done=340.6 RPS | p50=0.57ms | p95=0.72ms | p99=1.40ms | wire=7265B | err=0.0% | PASS

=== PART B: NON-LINEAR SCALING (Closed c=16 x 1.5s, 6ms parallel app + 3ms shared DB writer) ===
App workers=1x + 1 shared DB | actual=153.8 RPS (1.00x) | naive 1x guess=153.8 RPS | p50=103.7ms | p95=106.6ms | p99=107.7ms
App workers=2x + 1 shared DB | actual=282.4 RPS (1.84x) | naive 2x guess=307.6 RPS | p50=56.1ms | p95=60.4ms | p99=63.0ms
App workers=4x + 1 shared DB | actual=284.8 RPS (1.85x) | naive 4x guess=615.1 RPS | p50=55.7ms | p95=59.2ms | p99=61.0ms</div>

<p>Read every single column of those two tables — there is zero theory hand-waving here:</p>
<ul>
<li><strong>Part A — Same Git commit, ~673&times; worse <code>p95</code> from bundled config drift:</strong> Run 1 (<code>staging-lean</code>) returns <code>p95 = 0.71 ms</code> — a gleaming green <code>PASS</code>. Run 2 executes the <em>exact same route</em> with three bundled config drifts (<code>nodeEnv: &#39;development&#39;</code> pretty JSON + <code>logLevel: &#39;debug&#39;</code> writing log lines to <code>stderr</code> + synchronous <code>gzip level 9</code>): total per-request event-loop work crosses ~3 ms, so 340 RPS crosses saturation (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-3-bao-hoa">Lesson 1.3</a>), completion drops to <code>300.7 RPS</code>, and <code>p95</code> rockets <strong>~673&times;</strong> to <strong><code>477.55 ms</code></strong> (<code>p99 = 790.16 ms</code>) &rArr; <strong><code>FAIL</code></strong>! Because Run 2 changes all three settings together, it demonstrates their <em>combined</em> blast radius and does <strong>not</strong> separate how much each setting contributed individually (synchronous <code>gzip level 9</code> over the inflated pretty-printed JSON is typically the largest CPU driver; to isolate each factor, change one flag at a time per <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-9-bat-dau-hoc-xong">Lesson 0.9</a>). Once parity is restored in Run 3 (<code>gzip level 1</code>, compact JSON, <code>info</code> logs), wire payload still shrinks by <strong>93.8%</strong> (<code>117,901 B &rarr; 7,265 B</code>), yet <code>p95</code> collapses <strong>~663&times;</strong> back down to <strong><code>0.72 ms</code></strong> &rArr; <strong><code>PASS</code></strong>! (Note: in production, prefer offloading gzip/brotli to Nginx or Cloudflare rather than running synchronous compression on Node&#39;s event loop — see <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Lesson 10.4</a>.)</li>
<li><strong>Part B — Why <code>4&times;</code> hardware gave <code>1.85&times;</code> throughput, not <code>4.00&times;</code>:</strong> At <code>1&times;</code> app worker, the single 6 ms app slot is the bottleneck (theoretical ceiling <code>1000 / 6 &approx; 166.7 RPS</code>, measured <code>153.8 RPS</code> due to JS timer granularity and loopback overhead). Doubling from <code>1&times;</code> to <code>2&times;</code> app workers lifts app capacity to ~333 RPS — right up against the single shared <strong>3 ms DB slot</strong>, whose theoretical ceiling is <strong><code>1000 / 3 &approx; 333 RPS</code></strong>. We measure <strong><code>282.4 RPS (1.84&times;)</code></strong> rather than a full <code>2.00&times;</code> because <code>setTimeout(..., 3)</code> wakes slightly past 3 ms due to OS/JS timer resolution and queueing. Going from <code>2&times;</code> to <code>4&times;</code> adds 2 more app workers, yet throughput stays flat at <strong><code>284.8 RPS (1.85&times;)</code></strong> (far below the naive linear guess <code>153.8 &times; 4 = 615.1 RPS</code>) because all 4 workers simply queue behind that same 3 ms DB slot.</li>
</ul>

<div class="callout warn"><p><strong>Measurement note for Demos 1, 2, and 3:</strong> To keep all three classroom scripts runnable in a few seconds on any laptop, each scenario runs only <strong>1.5–2.0 seconds (160–510 requests)</strong> in a <strong>single run</strong> with a brief warm-up (15–30 requests). On 160–240 samples, <code>p99</code> is governed by just 2–3 slowest requests (statistically unstable), and the earliest run can still carry residual cold-JIT/cache noise. Read these demo numbers strictly for <strong>order-of-magnitude shifts</strong> (~673&times; in Demo 1, ~91&times; / ~21&times; in Demo 2, ~30&times; TCP connections in Demo 3) — never to compare fine-grained <code>p99</code> differences. For real benchmarks, always run a proper warm-up until latency settles, collect enough samples, repeat <strong>at least 3 runs</strong>, and report the <strong>median</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a>).</p></div>

<h3>3. Demo 2: Why small staging data makes the query planner pick a different plan</h3>
<p>Even if your Docker image, Node flags, and Nginx config match production to the last byte, there is a second silent killer: <strong>database size and data skew</strong>. Imagine looking up a student&#39;s name in a single 30-student classroom roster — scanning the page top-to-bottom takes two seconds, faster than flipping through an alphabetical index. Now try scanning the entire university directory of 200,000 students line by line: you will still be reading at midnight. A relational database&#39;s <strong>query planner</strong> (cost-based optimizer) makes that exact decision automatically on every query using table statistics.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-1-doc-explain">PostgreSQL 10.1 — Reading a plan: EXPLAIN vs EXPLAIN ANALYZE</a> and <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-3-thong-ke-uoc-luong">PostgreSQL 10.3 — Statistics: how the planner estimates, and when it is wrong</a>: those lessons explained how to read plan costs and how <code>ANALYZE</code> collects table statistics. Here we go one crucial level deeper under load: <strong>what happens when your table ALREADY HAS INDEXES, and you run the exact same SQL query, yet small uniform staging data hides a catastrophic query-plan failure in production?</strong></p></div>

<p>In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>, we already proved that an <em>unindexed</em> table collapses when rows jump from 500 to 200,000. Now look at the three subtler ways a small staging database distorts performance even when indexes exist:</p>
<ol>
<li><strong>Plan flips across scale thresholds:</strong> In <strong>PostgreSQL</strong>, on a tiny 400-row staging table fitting in a handful of 8 KB pages, the planner often prefers a <code>Seq Scan</code> or <code>Nested Loop</code> because reading the whole table sequentially beats random B-tree lookups; at 250,000 rows, costs cross over and PostgreSQL switches to <code>Index Scan</code>, <code>Bitmap Heap Scan</code>, or <code>Hash Join</code>. (Note: the <code>node:sqlite</code> Demo 2 below still picks an index even at 400 rows, so it does <em>not</em> show PostgreSQL&#39;s <code>Seq Scan &harr; Index Scan</code> transition — instead it illustrates the underlying cost-based mechanism by showing an index-to-index plan flip and how execution cost explodes with row count and skew.) Worse, if staging never triggers a sort spill (<code>work_mem</code> exceeded &rarr; temp disk sort) or a bad join choice from missing column stats, you never see that code path until production.</li>
<li><strong>Data skew (uniform staging vs. Zipfian production):</strong> Developers seed staging with uniform loops (<code>i % 50</code> rooms, 25% of rows in each of 4 statuses). Real production data is wildly skewed: on LabFlow, one flagship IoT lab room (<code>room_id = 1</code>) might hold <strong>45%</strong> of all bookings, and <strong>90%</strong> of rows have <code>status = &#39;confirmed&#39;</code> while only <strong>1%</strong> are <code>&#39;cancelled&#39;</code>. When a query filters <code>WHERE room_id = ? AND status = ? ORDER BY created_at DESC LIMIT 20</code> with only two <em>single-column</em> indexes (<code>idx_bookings_room</code> and <code>idx_bookings_status</code>), the planner can flip indexes for rare combinations like <code>(room=1, cancelled)</code> — while for the hottest pair <code>(room=1, confirmed)</code>, even though the plan stays on <code>idx_bookings_room</code>, its actual cost explodes because it must scan and sort over 100,000 rows!</li>
<li><strong>RAM-cached working set vs. disk I/O:</strong> A 10 MB staging database sits 100% inside RAM (<code>shared hit</code> only, zero disk reads). A 40 GB production database exceeds <code>shared_buffers</code> and OS page cache, introducing physical SSD reads (<code>shared read</code>) that inflate tail latency <code>p99</code> under concurrent load (we will measure <code>BUFFERS</code> deeply in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-1-neu-da-hoc-pg">Lesson 8.1</a>).</li>
</ol>

<p>Let us isolate <strong>table size</strong>, <strong>data skew</strong>, and <strong>plan flips</strong> cleanly in <code>chay/perf-2-5-moi-truong/02-planner-staging-vs-prod.mjs</code>. To keep this Chapter 2 demo runnable out-of-the-box with zero external setup, the separate HTTP server (<code>127.0.0.1:19743</code>) uses built-in <code>node:sqlite</code> (requires <strong>Node &gt;= 22.13</strong> without flags — check with <code>node -v</code>; on Node <code>22.5–22.12</code> pass <code>--experimental-sqlite</code>) with real <code>ANALYZE</code> statistics (<code>sqlite_stat1</code>) and real <code>EXPLAIN QUERY PLAN</code>. Notice that <strong>Phases 1, 2, and 3</strong> run the <em>exact same SQL, exact same schema, and exact same two single-column indexes</em> — Phase 2 holds distribution uniform at 250,000 rows so we can separate row count from skew before Phase 3 introduces skew, and Phase 4 fixes the collapse with one composite index <code>(room_id, status, created_at DESC)</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-2-5-moi-truong/02-planner-staging-vs-prod.mjs (EXACT same SQL &amp; 2 single indexes in Phases 1, 2, 3)</span>
const QUERY_SQL = &#96;
  SELECT b.id, b.student_code, b.created_at, r.campus
  FROM bookings b
  JOIN rooms r ON r.id = b.room_id
  WHERE b.room_id = ? AND b.status = ?
  ORDER BY b.created_at DESC
  LIMIT 20
&#96;;
<span class="tok-comment">// Phase 1 (Staging Small): 400 uniform rows (~8 rows/room, 25% per status) + ANALYZE</span>
<span class="tok-comment">// Phase 2 (Large Uniform): 250,000 uniform rows (~5,000 rows/room, 25% per status) + ANALYZE  &lt;- isolates scale</span>
<span class="tok-comment">// Phase 3 (Prod Skewed):   250,000 skewed rows (room_id=1 is 45% = 112,500 rows; 90% confirmed, 1% cancelled)</span>
<span class="tok-comment">// Phase 4 (Prod Fixed):    CREATE INDEX idx_bookings_room_status_created ON bookings(room_id, status, created_at DESC);</span></code></pre>

<p>Run Demo 2 on your machine (Node &gt;= 22.13; older Node 22.5–22.12: add <code>--experimental-sqlite</code>):</p>
<pre><code class="language-bash">node chay/perf-2-5-moi-truong/02-planner-staging-vs-prod.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, separate server on <code>127.0.0.1:19743</code>, Open 80 RPS &times; 2.0 s = 160 requests per phase, single run — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Engine: node:sqlite (separate server 127.0.0.1:19743)
Pre-locked SLO: Open 80 RPS x 2.0s = 160 reqs | OK_p95 &lt; 15.0ms | Err &lt; 0.5% | Single run

=== PHASE 1 — STAGING SMALL (400 rows, uniform, 2 single-col indexes) ===
sqlite_stat1: idx_bookings_room=[400 8] | idx_bookings_status=[400 100] | rooms=[50]
  Plan (room=1,  confirmed): SEARCH r USING INTEGER PRIMARY KEY (rowid=?) -&gt; SEARCH b USING INDEX idx_bookings_room (room_id=?) -&gt; USE TEMP B-TREE FOR ORDER BY
  Plan (room=1,  cancelled): SEARCH r USING INTEGER PRIMARY KEY (rowid=?) -&gt; SEARCH b USING INDEX idx_bookings_room (room_id=?) -&gt; USE TEMP B-TREE FOR ORDER BY
  Plan (room=42, confirmed): SEARCH r USING INTEGER PRIMARY KEY (rowid=?) -&gt; SEARCH b USING INDEX idx_bookings_room (room_id=?) -&gt; USE TEMP B-TREE FOR ORDER BY
  Load 80 RPS: sent=80.4 | done=80.4 RPS | p50=0.51ms | p95=0.67ms | p99=0.97ms | err=0.0% =&gt; PASS

=== PHASE 2 — LARGE UNIFORM (250,000 rows, uniform ~5,000/room, SAME 2 indexes) ===
sqlite_stat1: idx_bookings_room=[250000 5000] | idx_bookings_status=[250000 62500] | rooms=[50]
  Plan (room=1,  confirmed): SEARCH r USING INTEGER PRIMARY KEY (rowid=?) -&gt; SEARCH b USING INDEX idx_bookings_room (room_id=?) -&gt; USE TEMP B-TREE FOR ORDER BY
  Plan (room=1,  cancelled): SEARCH r USING INTEGER PRIMARY KEY (rowid=?) -&gt; SEARCH b USING INDEX idx_bookings_room (room_id=?) -&gt; USE TEMP B-TREE FOR ORDER BY
  Plan (room=42, confirmed): SEARCH r USING INTEGER PRIMARY KEY (rowid=?) -&gt; SEARCH b USING INDEX idx_bookings_room (room_id=?) -&gt; USE TEMP B-TREE FOR ORDER BY
  Load 80 RPS: sent=80.4 | done=80.3 RPS | p50=2.33ms | p95=2.84ms | p99=3.05ms | err=0.0% =&gt; PASS

=== PHASE 3 — PROD SKEWED (250,000 rows, room=1 is 45% &amp; 90% confirmed, SAME 2 indexes) ===
sqlite_stat1: idx_bookings_room=[250000 5000] | idx_bookings_status=[250000 83334] | rooms=[50]
  Plan (room=1,  confirmed): SEARCH r USING INTEGER PRIMARY KEY (rowid=?) -&gt; SEARCH b USING INDEX idx_bookings_room (room_id=?) -&gt; USE TEMP B-TREE FOR ORDER BY
  Plan (room=1,  cancelled): SEARCH r USING INTEGER PRIMARY KEY (rowid=?) -&gt; SEARCH b USING INDEX idx_bookings_status (status=?) -&gt; USE TEMP B-TREE FOR ORDER BY
  Plan (room=42, confirmed): SEARCH r USING INTEGER PRIMARY KEY (rowid=?) -&gt; SEARCH b USING INDEX idx_bookings_room (room_id=?) -&gt; USE TEMP B-TREE FOR ORDER BY
  Load 80 RPS: sent=80.5 | done=80.4 RPS | p50=26.93ms | p95=60.89ms | p99=62.80ms | err=0.0% =&gt; FAIL

=== PHASE 4 — PROD FIXED (250,000 skewed rows + composite index (room_id, status, created_at DESC)) ===
sqlite_stat1: idx_bookings_room=[250000 5000] | idx_bookings_room_status_created=[250000 5000 1667 1] | idx_bookings_status=[250000 83334] | rooms=[50]
  Plan (room=1,  confirmed): SEARCH r USING INTEGER PRIMARY KEY (rowid=?) -&gt; SEARCH b USING INDEX idx_bookings_room_status_created (room_id=? AND status=?)
  Plan (room=1,  cancelled): SEARCH r USING INTEGER PRIMARY KEY (rowid=?) -&gt; SEARCH b USING INDEX idx_bookings_room_status_created (room_id=? AND status=?)
  Plan (room=42, confirmed): SEARCH r USING INTEGER PRIMARY KEY (rowid=?) -&gt; SEARCH b USING INDEX idx_bookings_room_status_created (room_id=? AND status=?)
  Load 80 RPS: sent=80.5 | done=80.5 RPS | p50=0.48ms | p95=0.64ms | p99=0.67ms | err=0.0% =&gt; PASS</div>

<p>Look closely at how separating Phase 2 from Phase 3 clarifies what really happened:</p>
<ol>
<li><strong>Isolating table size vs. data skew (Phase 1 &rarr; Phase 2 &rarr; Phase 3):</strong> Jumping 625&times; in row count from Phase 1 (400 uniform rows) to Phase 2 (250,000 uniform rows, ~5,000 rows/room) keeps all three plans identical (<code>idx_bookings_room</code>) and only moves <code>p95</code> from <code>0.67 ms &rarr; 2.84 ms</code> — <strong>still a comfortable <code>PASS</code>!</strong> In other words, even a 250,000-row staging database completely hides the production failure if it is uniformly seeded. Once Phase 3 introduces skew at the exact same 250,000 rows, <code>p95</code> jumps <strong>21&times;</strong> over Phase 2 (and <strong>91&times;</strong> over Phase 1) to <strong><code>60.89 ms</code></strong> &rArr; <strong><code>FAIL</code></strong>.</li>
<li><strong>Same plan, exploding real cost — vs. the actual plan flip:</strong> Read the Phase 3 plans carefully! For the hot query <code>(room=1, confirmed)</code> that drives the <code>FAIL</code>, <strong>the plan did NOT change</strong> — it uses the exact same <code>idx_bookings_room</code> + <code>USE TEMP B-TREE FOR ORDER BY</code> across Phases 1, 2, and 3, so it is <em>not</em> a plan flip. Its real execution cost exploded because skew packed <strong>112,500 rows</strong> into <code>room=1</code> (versus 8 in Phase 1 and 5,000 in Phase 2), forcing SQLite to read and sort over a hundred thousand rows just to return <code>LIMIT 20</code>. Meanwhile, <strong><code>(room=1, cancelled)</code> is the genuine plan-flip example</strong>: once <code>cancelled</code> is rare (1% = 2,500 rows) and <code>room=1</code> is huge (112,500 rows), the planner switches from <code>idx_bookings_room</code> to <strong><code>idx_bookings_status</code></strong> (and that rare pair is <em>not</em> what caused the <code>FAIL</code>).</li>
<li><strong>Measure &rarr; Fix &rarr; Re-measure (Phase 3 &rarr; Phase 4):</strong> Adding one composite index covering both filter columns and the sort order — <code>(room_id, status, created_at DESC)</code> — eliminates <code>USE TEMP B-TREE FOR ORDER BY</code> completely; the engine jumps straight to the newest 20 rows and stops. Under the exact same 250,000 skewed rows and <code>80 RPS</code> load, <code>p95</code> plummets <strong>95&times;</strong> from <code>60.89 ms &rarr; 0.64 ms</code> (<code>p99 = 0.67 ms</code>) &rArr; <strong><code>PASS</code></strong>!</li>
</ol>

<p>On a real PostgreSQL staging cluster (using <code>cong-cu/pg-tam.mjs</code> that you set up in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>, or your own Postgres instance), you verify the exact same planner behavior and buffer hits with <code>EXPLAIN (ANALYZE, BUFFERS)</code> and <code>pg_stats</code> <em>(the PostgreSQL snippet below is not executed in this lesson — it requires a running PostgreSQL cluster; the equivalent cost-based plan flip and before/after latency impact were executed live in Demo 2 above)</em>:</p>

<pre><code class="language-sql"><span class="tok-comment">-- Run on your PostgreSQL staging DB (see cong-cu/pg-tam.mjs in Lesson 0.3)</span>
<span class="tok-comment">-- 1. Inspect real column skew in pg_stats (most_common_vals &amp; most_common_freqs)</span>
SELECT attname, n_distinct, most_common_vals, most_common_freqs
FROM pg_stats
WHERE tablename = &#39;bookings&#39; AND attname IN (&#39;room_id&#39;, &#39;status&#39;);

<span class="tok-comment">-- 2. Compare plan &amp; disk/RAM buffers BEFORE vs AFTER the composite index</span>
EXPLAIN (ANALYZE, BUFFERS)
SELECT b.id, b.student_code, b.created_at, r.campus
FROM bookings b
JOIN rooms r ON r.id = b.room_id
WHERE b.room_id = 1 AND b.status = &#39;confirmed&#39;
ORDER BY b.created_at DESC
LIMIT 20;

<span class="tok-comment">-- 3. Create composite index (on live production, use CREATE INDEX CONCURRENTLY)</span>
CREATE INDEX idx_bookings_room_status_created
  ON bookings (room_id, status, created_at DESC);
ANALYZE bookings;</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Seeding staging with uniform random data or forgetting <code>ANALYZE</code> after bulk loads.</strong> Two deadly staging sins: (1) seeding 250,000 rows with flat <code>i % 50</code> distributions hides hot-key and skew bottlenecks that hit production on day one (as Phase 2 vs. Phase 3 just proved); (2) bulk-loading a table right before a load test without running <code>ANALYZE</code> leaves PostgreSQL without column-level value/skew statistics (<code>pg_stats</code>) even though it sees the physical file size — causing misestimated row counts and poor plans until background <code>autoanalyze</code> later updates statistics and unexpectedly alters plans between runs. Always seed with production-like skew (never raw unmasked PII!) and explicitly run <code>ANALYZE</code> before starting the clock.</p></div>

<h3>4. Demo 3: The network between the load generator and the target</h3>
<p>Imagine testing a food-delivery restaurant by standing right next to the kitchen counter (zero travel time) and concluding: <em>"Orders arrive in 5 seconds — we can handle 500 customers an hour easily!"</em> Real customers live 5 km away behind three traffic lights (network <strong>RTT — Round-Trip Time</strong>). Every courier spends minutes on the road, so the restaurant needs far more delivery boxes and riders simultaneously on the road than your kitchen-counter test ever revealed. Worse, if every side dish is sent in a separate motorcycle trip instead of reusing one delivery bag (disabling <strong>HTTP keep-alive</strong>), the driveway clogs with idling bikes even while the chefs are relaxed.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-4-5-keepalive-pool">Networking for Developers 4.5 — Keep-alive, connection pools and timeouts in your code</a> and <a href="/courses/nginx/learn?lessonSlug=nginx-9-1-khoi-upstream">Nginx 9.1 — The upstream block and four ways to pick servers</a>: those lessons explained TCP handshake mechanics, HTTP keep-alive reuse, and Nginx upstream pools. Here we focus on <strong>how the network path between your load generator and target distorts load-test numbers — especially latency, active socket concurrency, and generator limits.</strong></p></div>

<p>Where you place the load generator determines what you actually measure — and what you silently miss:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Position 1</span><span class="lz-t">Same LAN / VPC (~0.3–2 ms RTT)</span><span class="lz-d">Cleanest measure of pure API + DB capacity with zero egress cost and no WAF interference. <strong>Blind spot:</strong> hides real WAN RTT, TLS edge overhead, and high concurrent socket counts caused by slower remote clients.</span></div>
<div class="lz-step"><span class="lz-k">Position 2</span><span class="lz-t">Through Staging Reverse Proxy (Nginx + TLS)</span><span class="lz-d">Catches proxy misconfigurations — missing upstream <code>keepalive</code>, tiny buffers, timeout mismatches, or stripped cache headers (like cuongthai.com&#39;s Nginx/Next.js header bug).</span></div>
<div class="lz-step"><span class="lz-k">Position 3</span><span class="lz-t">External / Multi-Region WAN (~30–120 ms RTT)</span><span class="lz-d">Measures the real end-to-end user path (DNS, TLS, CDN, ISP hops). <strong>Trade-off:</strong> noisier due to public Internet jitter, costs cloud egress, and may trigger Cloudflare/WAF DDoS rules if not authorized (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>).</span></div>
</div>

<p>There is one subtle consequence of network RTT that catches even mid-level backend engineers off guard — and it comes straight from <strong>Little&#39;s Law</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Lesson 1.2</a>): <code>L = &lambda; &times; W</code>. Even when your server CPU work stays fixed at 5 ms, pushing traffic over a <strong>30 ms RTT</strong> network (like a user in Vietnam hitting a VPS in Singapore) keeps every request open roughly <strong>6&times; longer</strong> end-to-end — which multiplies the number of simultaneous in-flight connections <code>L</code>! And if HTTP <code>keep-alive</code> is accidentally off (either on the client or between Nginx and Express), every single request burns an extra TCP handshake RTT and leaves a fresh socket stuck in <code>TIME_WAIT</code> until your load generator or proxy runs out of ephemeral ports.</p>

<p>Let us prove this live in <code>chay/perf-2-5-moi-truong/03-mang-rtt-va-keepalive.mjs</code>. We spin up a local LabFlow API server (<code>127.0.0.1:19744</code>, fixed <code>5 ms</code> work) plus a local <code>node:net</code> TCP delay proxy (<code>127.0.0.1:19745</code>) that injects <code>15 ms</code> of delay in each direction (<strong>~30 ms RTT</strong>). Then we fire the exact same Open load (<code>120 RPS &times; 2.0 s = 240 requests</code>) across four cases:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-2-5-moi-truong/03-mang-rtt-va-keepalive.mjs (local TCP delay proxy simulating 30ms WAN RTT)</span>
const ONE_WAY_DELAY_MS = 15; <span class="tok-comment">// 15ms client-&gt;server + 15ms server-&gt;client = ~30ms RTT</span>
<span class="tok-comment">// Case A: Direct 127.0.0.1:19744 (RTT ~0ms,  Keep-Alive ON)</span>
<span class="tok-comment">// Case B: Via proxy     :19745   (RTT ~30ms, Keep-Alive ON)</span>
<span class="tok-comment">// Case C: Via proxy     :19745   (RTT ~30ms, Keep-Alive OFF -&gt; new TCP socket per request)</span>
<span class="tok-comment">// Case D: Fix — turn Keep-Alive back ON over the exact same ~30ms RTT proxy</span></code></pre>

<p>Run Demo 3 on your machine:</p>
<pre><code class="language-bash">node chay/perf-2-5-moi-truong/03-mang-rtt-va-keepalive.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, API on <code>127.0.0.1:19744</code>, delay proxy on <code>127.0.0.1:19745</code>, Open 120 RPS &times; 2.0 s = 240 requests per case, single run — numbers on your machine will differ):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | API=127.0.0.1:19744 (~5ms work), Proxy=127.0.0.1:19745 (+15ms/way =&gt; ~30ms RTT)
Open load: 120 RPS x 2.0s = 240 reqs per case | Single run (numbers on your machine will differ)

A. Direct 127.0.0.1 (RTT ~0ms,  Keep-Alive ON)  | p50=6.8ms | p95=7.8ms | p99=9.1ms | peak_in_flight=2 (Little~0.8) | new_tcp=2 | err=0.0% | done=120.1 RPS
B. Via WAN proxy    (RTT ~30ms, Keep-Alive ON)  | p50=37.3ms | p95=39.3ms | p99=53.5ms | peak_in_flight=7 (Little~4.5) | new_tcp=7 | err=0.0% | done=118.2 RPS
C. Via WAN proxy    (RTT ~30ms, Keep-Alive OFF) | p50=54.9ms | p95=63.8ms | p99=72.2ms | peak_in_flight=9 (Little~6.8) | new_tcp=241 | err=0.0% | done=117.5 RPS
D. Fix: WAN proxy   (RTT ~30ms, Keep-Alive ON)  | p50=37.0ms | p95=39.6ms | p99=55.3ms | peak_in_flight=8 (Little~4.6) | new_tcp=8 | err=0.0% | done=118.2 RPS</div>

<p>Unpack all three lessons hidden inside those four lines:</p>
<ol>
<li><strong>Case A &rarr; Case B (RTT inflates concurrency, not just latency):</strong> The server still spent the exact same <code>5 ms</code> processing each request, yet adding <code>~30 ms</code> of WAN RTT pushed <code>p50</code> from <code>6.8 ms &rarr; 37.3 ms</code> (<code>+30.5 ms</code>) and jumped <code>peak_in_flight</code> <strong>3.5&times;</strong> (from <code>2 &rarr; 7</code>, matching Little&#39;s Law: <code>120 &times; 0.037 &approx; 4.5</code> average in-flight). Scale that up to 2,000 RPS on mobile 4G (<code>150 ms</code> RTT) with slow-reading clients: suddenly your Nginx/Tomcat/Node tier must hold hundreds of active sockets simultaneously — something a <code>127.0.0.1</code> test never exposes!</li>
<li><strong>Case B &rarr; Case C (Disabling Keep-Alive multiplies TCP overhead):</strong> With <code>Keep-Alive OFF</code>, every single request opens a brand-new TCP connection across the delayed link (<code>new_tcp</code> leaps from <strong><code>7 &rarr; 241</code></strong> — 240 load requests plus 1 final <code>/admin/stats</code> call). That extra handshake adds another hop to latency (<code>p95</code> jumps from <code>39.3 ms &rarr; 63.8 ms</code>, <code>p99</code> to <code>72.2 ms</code>), raises in-flight concurrency further (<code>peak_in_flight = 9</code>), and floods the OS kernel with short-lived sockets entering <code>TIME_WAIT</code>. On real HTTPS, disabling keep-alive is even harsher because every request also pays a full TLS handshake!</li>
<li><strong>Case C &rarr; Case D (Before &rarr; After fix):</strong> Turning <code>Keep-Alive ON</code> again over the exact same 30 ms network immediately cuts new TCP connections <strong>30&times;</strong> (<code>241 &rarr; 8</code>) and drops <code>p95</code> from <code>63.8 ms &rarr; 39.6 ms</code>.</li>
</ol>

<p>Watch out for <strong>the load generator&#39;s own ceiling and four hidden network bottlenecks</strong> between generator and target. Note that in our classroom Demos 1–3 on <code>127.0.0.1</code>, even though the server runs in a separate OS process, the load generator and target <strong>still share the same physical machine and CPU</strong> — acceptable for tiny educational scripts, forbidden for real capacity testing. In production-grade tests, run the generator on a dedicated machine and <strong>monitor generator CPU (keep it below ~70% during measurement)</strong>: once a load generator saturates, it falls behind its arrival schedule and introduces <strong>coordinated-omission-style distortion</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a>), making your report lie about the target server (see <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-6-phan-tan">Lesson 4.6</a> for distributed load generation and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Lesson 10.4</a> for proxy tuning):</p>
<table>
<thead>
<tr><th>Network / Generator bottleneck</th><th>Quick math check (back-of-the-envelope)</th><th>Symptom in your report</th></tr>
</thead>
<tbody>
<tr><td><strong>Load generator CPU saturation</strong></td><td>Keep generator CPU <code>&lt; ~70%</code> and separate from the target host; above that, timers and sockets stall on the client side (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-6-phan-tan">Lesson 4.6</a>).</td><td>Sent RPS lags behind target rate and latency shows coordinated-omission distortion even when target CPU is low.</td></tr>
<tr><td><strong>NIC / Link bandwidth</strong></td><td>Suppose an endpoint returns <code>120 KB</code> uncompressed JSON at <code>1,000 RPS</code>: <code>120 KB &times; 1,000 = 120 MB/s &approx; 960 Mbps</code> &rArr; saturates a <code>1 Gbps</code> VPS NIC before the API CPU hits 40%!</td><td>RPS hits a flat ceiling while server CPU and DB look weirdly relaxed.</td></tr>
<tr><td><strong>Ephemeral port exhaustion</strong></td><td>Without keep-alive, Linux has ~28,000–32,000 ephemeral ports and <code>TIME_WAIT</code> lasts ~60 s &rArr; above ~450–500 new connections/sec to one IP:port, the load generator runs out of ports.</td><td>Sudden spike of <code>EADDRNOTAVAIL</code> / connect errors from the load generator.</td></tr>
<tr><td><strong>NAT Gateway / conntrack table</strong></td><td>Load generator behind a cloud NAT gateway or small router opens tens of thousands of tracked flows.</td><td>Packet drops and mysterious 1–3 s TCP retransmit spikes (<code>p99</code> jumps in 1 s steps).</td></tr>
<tr><td><strong>Bypassing Cloudflare / Nginx</strong></td><td>Hitting <code>http://app:3000</code> directly instead of going through Nginx + TLS.</td><td>Misses TLS CPU cost, upstream keepalive bugs, proxy timeouts (e.g., Cloudflare&#39;s 125 s default <code>524</code> origin timeout), and header rewrites.</td></tr>
</tbody>
</table>

<h3>5. The limits of staging — and when to measure production under strict controls</h3>
<p>Even with disciplined parity, staging has <strong>four hard limits</strong> you can never clone 100%:</p>
<ol>
<li><strong>Cost:</strong> Small teams and startups cannot pay 24/7 for a second full-size production cluster just to run load tests once a week. <em>Practical fix:</em> spin up an <strong>ephemeral performance environment</strong> via Infrastructure as Code (you will study Terraform/Ansible in <a href="/courses/infrastructure-as-code">Infrastructure as Code</a>) for 2 hours, seed skewed synthetic data, run the benchmark, archive results, and destroy it — paying only for 2 hours of compute.</li>
<li><strong>Chaotic real-world traffic:</strong> Real users arrive from flaky 3G/4G connections, old phones, aggressive bots, and viral social-media spikes that no hand-crafted script predicts perfectly.</li>
<li><strong>Third-party ecosystems:</strong> Global CDN edge caches, real DNS resolvers, and external payment/email providers behave differently at scale than local stubs.</li>
<li><strong>Aged database state:</strong> Months of production writes create table/index bloat (MVCC dead tuples), uneven cache warmth, and unpredictable background autovacuum cycles.</li>
</ol>

<p>So <strong>when should you measure on production</strong>? Never as a replacement for staging, and never blindly. Only when staging has already passed all gates <em>and</em> you need to validate behavior that staging cannot reproduce (real global traffic mix, real aged DB working set, real CDN/edge path, or pre-peak capacity verification for major launches). Always keep the legal and safety boundaries from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a> firmly active.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-3-feature-flag">Debugging Methodically 10.3 — Feature flags, kill switches, canary and rollback</a>: that lesson introduced feature flags, percentage rollouts, and instant rollbacks for functional safety. Here we use those mechanisms specifically as <strong>controlled production performance measurement techniques</strong>, ranked from lowest to highest risk.</p></div>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Passive Observability &amp; RUM (Zero extra load — ALWAYS start here)</div><div class="lz-nsub">Read real production <code>p50/p95/p99</code>, error rate, and saturation from Prometheus/Nginx logs plus browser <strong>RUM</strong> (Real User Monitoring — see <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-2-lab-field">Lesson 11.2</a>) and low-overhead continuous profiling (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-4-continuous">Lesson 12.4</a>). Zero risk to users.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Canary Performance Comparison (1% &rarr; 5% &rarr; 25% of real traffic)</div><div class="lz-nsub">Route a tiny slice of live traffic to one container running the new build while the remaining containers stay on the baseline build. Compare <code>p95/p99</code>, CPU, memory, and error rate side-by-side during the <em>exact same clock window</em>; auto-rollback if the canary breaches SLO. <strong>Sample-size caveat:</strong> at 1% traffic, many services receive far too few requests for a stable <code>p99</code> — a 1% canary mainly catches crashes, 5xx spikes, and gross regressions; to compare <code>p95/p99</code> reliably, accumulate enough samples (several thousand requests per arm) or step traffic up to 5%–25%.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Shadow Traffic / Traffic Mirroring (Read-only replay of real requests)</div><div class="lz-nsub">Configure your reverse proxy (e.g. Nginx <code>ngx_http_mirror_module</code>) to asynchronously duplicate a fraction of live <strong>read-only (<code>GET</code>/<code>HEAD</code>)</strong> requests to a parallel candidate cluster. Real users receive responses only from production; the shadow response is discarded after logging latency and status. <strong>Never</strong> mirror <code>POST/PUT/DELETE</code> onto a shared DB or live payment/email gateways!</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Controlled Synthetic Load / Game Day on Production (Highest risk — last resort)</div><div class="lz-nsub">Inject small, stepped synthetic traffic during off-peak hours (for example 02:00 AM) with written approval, on-call engineers watching live dashboards, isolated synthetic accounts tagged <code>is_synthetic=true</code> (filtered out of billing/analytics), sandboxed third-party hooks, and an automated out-of-band kill switch.</div></div></div>
</div>

<p>Below is a minimal, safe <strong>read-only Nginx traffic-mirroring</strong> snippet showing how teams send real <code>GET</code> traffic to a shadow candidate without touching write routes <em>(this Nginx config is not executed in this lesson because the authoring machine does not have Nginx installed; test it in your Docker Compose lab from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>)</em>:</p>

<pre><code class="language-nginx"><span class="tok-comment"># Safe read-only shadow mirroring in Nginx (never mirror POST/PUT/DELETE without full DB/vendor isolation)</span>
location /api/rooms {
    <span class="tok-comment"># Real users always talk to production_upstream</span>
    proxy_pass http://production_upstream;

    <span class="tok-comment"># Fire-and-forget async copy to the internal shadow location</span>
    mirror /_shadow_rooms;
    mirror_request_body off;
}

location = /_shadow_rooms {
    internal;
    <span class="tok-comment"># Hard safety guard: drop anything that is not GET or HEAD</span>
    if ($request_method !~ ^(GET|HEAD)$) {
        return 204;
    }
    proxy_pass http://shadow_candidate_upstream$request_uri;
    proxy_connect_timeout 500ms;
    proxy_read_timeout 2s;
}</code></pre>

<p><strong>Six non-negotiable gates before ANY controlled test on production:</strong> (1) Staging already passed the exact same test; (2) Advance notice + on-call engineer actively watching dashboards; (3) Off-peak window (except passive RUM / low-slice canary); (4) Strictly isolated test data/accounts marked synthetic and excluded from revenue/analytics; (5) Zero calls to live third-party billing, SMS, email, or production R2/S3 buckets (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>); (6) Pre-tested automatic + manual kill switch with a cleanup plan ready immediately after the run.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Mirroring <code>POST</code>/<code>PUT</code>/<code>DELETE</code> traffic blindly or forgetting to isolate shadow side effects.</strong> Turning on Nginx <code>mirror</code> on <code>location /</code> duplicates <em>every</em> checkout, booking, password reset, and webhook call! If the shadow backend points to the same database or uses production email/payment keys, every real customer gets double-booked, double-charged, and double-emailed. Restrict shadowing strictly to idempotent <code>GET</code>/<code>HEAD</code> routes, or run the shadow cluster against a completely isolated DB copy with all external vendors hard-stubbed.</p></div>

<h3>6. "What if…?" scenarios, real-world incidents, and the attacker&#39;s angle</h3>

<h4>Three everyday "What if…?" situations</h4>
<ol>
<li><strong>What if your team capstone or solo project only has budget for ONE VPS — no permanent staging server?</strong> Do not test blindly against production. You have two clean options: (a) rent an <strong>ephemeral VPS</strong> for 2–3 hours (costs pennies on hourly cloud/VPS billing), deploy the exact Docker Compose stack and skewed synthetic dataset, run your load tests, download the reports, and delete the VPS; or (b) run the target stack in Docker on a separate machine with strict <code>cpus</code> and <code>mem_limit</code> matching your production VPS (see <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>), and document every remaining difference (such as local SSD speed vs. cloud disk and LAN RTT) explicitly in your Run Manifest.</li>
<li><strong>What if production data contains customer PII (emails, phone numbers, national IDs, password hashes), so you cannot copy it to staging?</strong> <em>Never</em> copy raw production PII onto staging or developer laptops. Instead, extract only <strong>aggregate statistical distributions</strong> (row counts, Zipfian hot-key percentages, status ratios from <code>pg_stats</code>) and feed them into a deterministic synthetic data generator (like Demo 2), or run an automated <strong>anonymization/masking pipeline</strong> that replaces every personal column before data ever leaves the production security boundary.</li>
<li><strong>What if staging reports <code>p95 = 25 ms</code> while production shows <code>p95 = 180 ms</code> — what do you check first?</strong> Follow a strict 5-step triage flow instead of guessing:</li>
</ol>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Check 1</span><span class="lz-t">Image SHA &amp; Config Diff</span><span class="lz-d">Confirm both run the exact same Docker digest, <code>NODE_ENV</code>, log level, gzip level, and DB pool size (Demo 1).</span></div>
<div class="lz-step"><span class="lz-k">Check 2</span><span class="lz-t">Query Plan &amp; Buffers</span><span class="lz-d">Run <code>EXPLAIN (ANALYZE, BUFFERS)</code> on the exact slow SQL with production hot parameters; check for plan flips and <code>shared read</code> disk I/O (Demo 2).</span></div>
<div class="lz-step"><span class="lz-k">Check 3</span><span class="lz-t">Network &amp; Proxy Split</span><span class="lz-d">Compare Nginx <code>$request_time</code> vs. <code>$upstream_response_time</code>, TLS/Cloudflare hop, and upstream <code>keepalive</code> (Demo 3).</span></div>
<div class="lz-step"><span class="lz-k">Check 4</span><span class="lz-t">Cache Warmth &amp; Hit Ratio</span><span class="lz-d">Compare Redis and Cloudflare <code>cf-cache-status</code> hit ratio — staging often suffers artificial 99% cache hits from repetitive test IDs (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-3-kich-ban">Lesson 2.3</a>).</span></div>
<div class="lz-step"><span class="lz-k">Check 5</span><span class="lz-t">Host Contention &amp; Noise</span><span class="lz-d">Check container CPU throttling, RAM/swap, concurrent cron jobs/backups, and noisy VPS neighbors (Chapter 10).</span></div>
</div>

<h4>Real-world incidents (verified primary sources)</h4>
<ul>
<li><strong>GitLab.com (31/01/2017 — <a href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">GitLab Postmortem</a>):</strong> During a database replication lag incident triggered by spam load, an engineer accidentally deleted the data directory on the <em>primary</em> production database instead of the replica. Worse, standard <code>pg_dump</code> backups had been failing silently due to a <strong>PostgreSQL version mismatch</strong> (and failure alert emails were blocked), forcing the team to restore from an LVM snapshot originally taken for <strong>staging</strong> — losing roughly six hours of production data. <em>Lesson for test environments:</em> never let versions drift between environments/backups, and enforce hard visual + credential isolation between staging and production terminals.</li>
<li><strong>AWS us-east-1 (07/12/2021 — <a href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">AWS Postmortem</a>):</strong> An automated capacity-scaling operation on a main network service triggered unexpected behavior across a huge number of internal clients, saturating networking devices between internal and main networks. <em>Lesson&#39;s engineering inference:</em> while the postmortem focuses on the production failure itself rather than staging design, it illustrates that faults triggered only when massive numbers of clients hit intermediate network devices simultaneously require testing at comparable client and network scale.</li>
<li>Two operational lessons: Running dev/test locally with real Cloudflare R2 and email credentials leaked <strong>test files</strong> into the production bucket and sent dozens of bounced emails to fake addresses; separately, an Alpine/musl vs. glibc base-image mismatch caused ~7 minutes of <code>502</code> despite a green build. <em>Lesson:</em> enforce automatic storage/email sandboxes outside production and verify the exact production container image before shipping.</li>
</ul>

<h4>The attacker&#39;s angle: why hackers love your staging environment</h4>
<p>Attackers routinely hunt for <code>staging.yourapp.com</code>, <code>test.yourapp.com</code>, and <code>perf.yourapp.com</code> through public certificate transparency logs and DNS wordlists. Why? Because teams routinely weaken staging to make load testing "easier": turning off rate limits and WAF, leaving default passwords, exposing Grafana/Prometheus/PostgreSQL ports publicly, and — worst of all — <strong>cloning unmasked production customer databases straight into staging</strong> (or copying production API keys into staging <code>.env</code>). Compromising an unguarded staging server then hands the attacker real customer data or live production keys with a fraction of the effort!</p>
<p><strong>How to defend staging:</strong> (1) Place staging strictly behind VPN, Cloudflare Access, or a strict IP allow-list (review <a href="/courses/web-security">Web Security</a> and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-3-cong-mo-ra-internet">Deploy to VPS 12.3 — Open ports</a>); (2) Never load raw customer PII into staging — synthesize or anonymize first; (3) Use completely separate credentials and hard-enforced sandboxes for payment, email, LLM, and R2/S3 storage; (4) Never leave a magic <code>X-Bypass-Auth</code> or <code>X-Skip-RateLimit</code> header open to the public Internet (you will study traffic defense deeply in <a href="/courses/ddos-protection">DDoS Protection</a>).</p>

<h3>How real engineering teams do this</h3>
<ul>
<li><strong>Build once, promote by digest (Immutable Artifacts):</strong> CI builds one container image per commit SHA, scans and smoke-tests it, deploys that exact digest to staging for load testing, and promotes the <em>same</em> digest to production — never rebuilding a fresh image for production.</li>
<li><strong>Environment Parity Checklist in every Load Test Plan:</strong> Before a Tech Lead signs off a performance test plan, the author fills out a compact parity table: image SHA, config diff (staging vs. prod), row counts &amp; skew summary, hardware ratio (e.g. 1:2), load generator location/RTT, and known gaps that staging cannot cover.</li>
<li><strong>Ephemeral performance environments:</strong> Instead of paying for a full-size staging cluster 24/7, teams provision an on-demand performance environment via IaC (Terraform/Helm) for 2 hours ahead of major releases, load synthetic skewed datasets, run k6 suites, export Grafana snapshots, and tear everything down automatically.</li>
<li><strong>Canary gates before 100% rollout:</strong> Production rollouts shift 1–5% of live traffic to the new release to catch errors and gross regressions first, then step up (or wait for several thousand requests per arm) so automated checks can compare <code>p95/p99</code> and 5xx errors with statistical confidence against the baseline fleet — catching real-network, real-data, and aged-DB regressions that staging missed.</li>
<li><strong>Strict data governance on staging:</strong> Compliance and security teams forbid raw PII dumps on staging; data teams maintain automated refresh scripts that clone schema + anonymized/synthetic distributions on a weekly schedule, followed immediately by <code>ANALYZE</code>.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>Intern / Fresher:</strong> <em>"Your API runs in 20 ms on staging, yet hits 800 ms on production with the exact same code. What environment differences do you suspect first?"</em>
  <ul>
  <li><strong>Model answer:</strong> Check five layers in order: (1) config drift (<code>NODE_ENV</code>, <code>debug</code> logging, gzip level, DB connection pool limits), (2) database size &amp; data skew causing a different query plan or disk reads instead of RAM cache hits, (3) network RTT + reverse proxy/TLS/CDN overhead (and whether keep-alive is enabled), (4) cache hit ratio differences (staging hitting warm identical test IDs), and (5) host limits / background noise (CPU throttling, OOM/swap, backups, cron jobs).</li>
  <li><strong>Likely follow-up ("Why?"):</strong> <em>"How do you tell within 2 minutes whether the extra 780 ms is in the network/proxy or inside your API + DB?"</em> &rarr; Compare Nginx <code>$request_time</code> (total including client network) against <code>$upstream_response_time</code> (API + DB only), or compare client-measured latency against server-side handler histograms.</li>
  <li><strong>Common mistake:</strong> Answering vaguely <em>"maybe production has more users"</em> without separating config drift, database plan/working-set effects, and network hops.</li>
  </ul>
</li>
<li><strong>Junior:</strong> <em>"We already added indexes on <code>room_id</code> and <code>status</code>, and staging with 500 rows passed at 2 ms. Why did production with 300,000 rows suddenly jump to 80 ms on the exact same SQL?"</em>
  <ul>
  <li><strong>Model answer:</strong> Relational databases use a cost-based query planner driven by table size and column value skew. On 500 uniform rows (or even 250,000 uniform rows), scanning a small slice of rows and sorting in a temp B-tree is fast. On 300,000 skewed rows (e.g. a hot room + 90% <code>confirmed</code>), even when the plan for the hot pair stays on the exact same single-column index, its actual execution cost explodes because it must scan and sort over 100,000 rows just for <code>LIMIT 20</code> (while rarer parameter pairs may flip to a different index). The fix is inspecting <code>EXPLAIN (ANALYZE, BUFFERS)</code> on skewed production-like data and creating a composite index matching both filters and the <code>ORDER BY</code> column.</li>
  <li><strong>Likely follow-up ("Why?"):</strong> <em>"Why didn&#39;t adding more indexes on single columns solve it, and what can go wrong if you forget <code>ANALYZE</code> after seeding staging?"</em> &rarr; Single-column indexes still force large intersections or temporary sorts for <code>ORDER BY ... LIMIT</code>; forgetting <code>ANALYZE</code> leaves stale planner stats so the optimizer misestimates row counts and picks poor join/scan strategies.</li>
  <li><strong>Common mistake:</strong> Claiming <em>"SQLite/PostgreSQL stops using indexes when a table gets big"</em> — in reality the planner flips based on estimated selectivity/cost, and single-column indexes lose selectivity on skewed hot values.</li>
  </ul>
</li>
<li><strong>Mid (1–2 years):</strong> <em>"Our staging cluster is exactly 1/4 the size of production (2 vCPU vs. 8 vCPU). We benchmarked 150 RPS on staging. Can we tell management production will safely handle 600 RPS?"</em>
  <ul>
  <li><strong>Model answer:</strong> No — you cannot linearly multiply by 4. Scaling app compute 4&times; only multiplies throughput if zero shared resources bottleneck underneath. As soon as a single PostgreSQL primary, hot row lock, shared connection pool, or single-threaded Redis hits saturation (Amdahl&#39;s Law), adding more app workers produces flat throughput and higher queue latency. You must report which component saturated on staging, measure or bound the shared tier separately, and preserve 30–40% capacity headroom (a standard operational rule of thumb — see <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Lesson 12.1</a>) rather than extrapolating blindly.</li>
  <li><strong>Likely follow-up ("Why?"):</strong> <em>"If you cannot afford a 100% production clone 24/7, how do you still validate 600 RPS responsibly?"</em> &rarr; Spin up an ephemeral full-scale environment for 2 hours via IaC (destroying it right after), combine with component isolation tests, and confirm final behavior via a monitored canary rollout on production.</li>
  <li><strong>Common mistake:</strong> Saying <em>"Yes, just multiply by 4 and subtract 10% for safety"</em> without checking whether the database or shared lock is already near saturation.</li>
  </ul>
</li>
<li><strong>Senior / SRE (3+ years):</strong> <em>"When is it justified to run performance validation directly on production, and what guardrails must exist before you start?"</em>
  <ul>
  <li><strong>Model answer:</strong> Only after staging passes and when staging cannot reproduce the real bottleneck (global CDN/ISP latency, aged DB bloat, massive client fan-out, or pre-peak readiness for major events — also covered operationally in <a href="/courses/van-hanh-he-thong-lon">Operating Systems at Millions-of-Users Scale</a>). Climb the risk ladder: start with passive observability/RUM, then 1–5% canary comparison, then read-only shadow mirroring (<code>GET/HEAD</code> only with isolated DB/stubs), and use off-peak synthetic load only as a last resort with explicit approval, on-call monitoring, synthetic-tagged accounts, sandboxed external APIs, and an automated out-of-band kill switch.</li>
  <li><strong>Likely follow-up ("Why?"):</strong> <em>"What happens if a junior engineer mirrors <code>POST /api/orders</code> to a shadow service during peak traffic?"</em> &rarr; Double writes, double charges, corrupt inventory, or duplicate third-party emails/webhooks unless the shadow environment has a completely isolated database and hard-stubbed external integrations.</li>
  <li><strong>Common mistake:</strong> Jumping straight to <em>"run k6 at production at 2 AM"</em> without mentioning passive RUM, canary comparison, read-only shadowing, or automated abort guardrails.</li>
  </ul>
</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li><strong>Reproduce Config Drift &amp; Non-Linear Scaling:</strong> Run <code>node chay/perf-2-5-moi-truong/01-cau-hinh-vs-quy-mo.mjs</code>. Record the before/after <code>p95</code> gap between <code>prod-drifted</code> and <code>prod-parity</code>, and inspect Part B to verify why <code>App workers=4x</code> stays near the same RPS as <code>2x</code>. Try editing <code>runDbSlot</code> delay in your local copy from <code>3</code> ms to <code>1</code> ms (making the shared DB 3&times; faster) and observe how <code>4x</code> workers now scales much further.</li>
<li><strong>Isolate Scale, Skew &amp; Plan Flips:</strong> Run <code>node chay/perf-2-5-moi-truong/02-planner-staging-vs-prod.mjs</code> (Node &gt;= 22.13, or pass <code>--experimental-sqlite</code> on Node 22.5–22.12). Compare the three <code>Plan</code> lines and <code>p95</code> across Phase 1 (400 uniform), Phase 2 (250,000 uniform), Phase 3 (250,000 skewed), and Phase 4 (composite index <code>idx_bookings_room_status_created</code>). Confirm that <code>(room=1, confirmed)</code> kept the <em>same</em> plan in Phases 1–3 while its cost exploded under skew, whereas <code>(room=1, cancelled)</code> flipped from <code>idx_bookings_room</code> to <code>idx_bookings_status</code>, and note the <code>p95</code> drop in Phase 4.</li>
<li><strong>Measure RTT + Keep-Alive Concurrency:</strong> Run <code>node chay/perf-2-5-moi-truong/03-mang-rtt-va-keepalive.mjs</code>. Change <code>ONE_WAY_DELAY_MS</code> temporarily from <code>15</code> to <code>40</code> (simulating ~80 ms RTT) and re-run — verify that <code>peak_in_flight</code> grows in line with Little&#39;s Law even though server work stays fixed at <code>5 ms</code>, and that <code>Keep-Alive OFF</code> still spawns <code>new_tcp &gt;= 240</code> connections. (Revert <code>ONE_WAY_DELAY_MS</code> back to <code>15</code> when finished.)</li>
<li><strong>Add an Environment Parity Table to LabFlow&#39;s <code>perf-log.md</code>:</strong> Open your <code>perf-log.md</code> from Milestone 0 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lesson 0.4</a>) and append a 5-row <em>Staging Parity Audit</em> for LabFlow (Image SHA, Config diff, Data row count &amp; skew, Network/proxy path, Compute ratio + non-linear caveat) so you are ready for the Chapter 2 Lab (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-6-lab">Lesson 2.6</a>).</li>
</ol>
<p><strong>Done when:</strong> All three scripts exit cleanly with code <code>0</code> on your machine, you have observed (1) <code>prod-drifted</code> failing while <code>prod-parity</code> passes, (2) Phase 2 (250,000 uniform) still passing while Phase 3 (250,000 skewed) fails and flips plan on <code>(room=1, cancelled)</code> before Phase 4 drops <code>USE TEMP B-TREE FOR ORDER BY</code>, (3) <code>new_tcp</code> dropping by an order of magnitude when Keep-Alive is turned back on, and your LabFlow <code>perf-log.md</code> contains a complete 5-row Environment Parity table.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Staging Parity</span><span class="v">How closely a staging environment matches production across versions, config, topology, data shape, and resource ratios.</span></div>
<div class="kv"><span class="k">Config Drift</span><span class="v">Unintended divergence in runtime flags, logging, compression, pool sizes, or proxy settings between environments running the same code.</span></div>
<div class="kv"><span class="k">Query Planner / Plan Flip</span><span class="v">The database optimizer switching execution strategies (e.g. changing indexes or join types) when table size or column statistics change.</span></div>
<div class="kv"><span class="k">Data Skew</span><span class="v">Uneven distribution of values in real production tables (hot keys, dominant statuses) that uniform staging seeds fail to mimic.</span></div>
<div class="kv"><span class="k">Working Set</span><span class="v">The actively queried portion of data and indexes; when it exceeds RAM/<code>shared_buffers</code>, physical disk reads drive up tail latency.</span></div>
<div class="kv"><span class="k">RTT (Round-Trip Time)</span><span class="v">Time for a packet to travel from client to server and back; higher RTT increases both user latency and simultaneous in-flight sockets.</span></div>
<div class="kv"><span class="k">Canary &amp; Shadow Traffic</span><span class="v">Controlled production measurement methods: routing a small live slice to a new build (canary) or mirroring read-only traffic asynchronously (shadow).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><strong>Match structure, not necessarily raw hardware spend:</strong> Lock versions, Docker image SHA, runtime/proxy config, and request topology 1:1 between staging and production; even a small config drift can multiply <code>p95</code> hundreds of times.</li>
<li><strong>Never linearly extrapolate staging RPS:</strong> Multiplying a 1/4-size staging result by 4 fails whenever a shared bottleneck (primary DB writer, hot row lock, connection pool, or NIC) caps throughput below the linear line.</li>
<li><strong>Seed staging with realistic scale and skew — then run <code>ANALYZE</code>:</strong> Small or uniform staging tables hide query-plan flips, temporary sorts, and disk reads; always synthesize skewed data (never copy raw customer PII).</li>
<li><strong>Account for the network path between load generator and target:</strong> Higher WAN RTT multiplies active in-flight connections via Little&#39;s Law even when server CPU is unchanged, and disabled keep-alive explodes TCP handshake latency and <code>TIME_WAIT</code> sockets.</li>
<li><strong>Climb the production measurement ladder carefully:</strong> Start with passive observability and RUM, move to 1–5% canary comparisons or strictly read-only shadow mirroring, and treat off-peak synthetic production load as a gated last resort with kill switches.</li>
<li><strong>Protect staging like production:</strong> Keep staging behind VPN/access controls, strip all customer PII, and hard-isolate external payment, email, and storage credentials.</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation (EXPLAIN, Planner &amp; Statistics)</span><span class="lc-sub">Read the official chapters on Using EXPLAIN, Planner Cost Constants, and ANALYZE to see how table size and column skew drive plan choices.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected Framework — Reliability Pillar</span><span class="lc-sub">Official engineering guidance on testing reliability, load-testing environments, scaling limits, and safe production validation.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Testing for Reliability &amp; Release Engineering</span><span class="lc-sub">How Google structures test environments, canary rollouts, and production-grade reliability verification.</span></span>
</a>
<a class="link-card" href="https://principlesofchaos.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Principles of Chaos Engineering</span><span class="lc-sub">Core principles for running controlled experiments on live systems while minimizing blast radius and protecting real users.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Database Incident Postmortem (31/01/2017)</span><span class="lc-sub">Primary-source postmortem showing the real cost of version mismatches across backups and unclear boundaries between staging and production.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">AWS us-east-1 Event Summary (07/12/2021)</span><span class="lc-sub">Official summary illustrating how unexpected behavior across a large fleet of internal clients can saturate intermediate network devices at scale.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.5 · Các loại test và mô hình tải</span>
<h2>Staging xanh rì không bảo đảm production sống sót — vì hai môi trường hiếm khi giống nhau ở chỗ quyết định</h2>
<p class="lead">Bạn có thể chọn đúng loại bài test (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-1-loai-test">Bài 2.1</a>), bắn tải theo mô hình Mở (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Bài 2.2</a>), mô phỏng hành trình người dùng sát thực tế (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-3-kich-ban">Bài 2.3</a>), và khoá chặt cổng chấm 4 lớp trước khi chạy (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Bài 2.4</a>) — nhưng ngày ra mắt vẫn sập nếu môi trường staging âm thầm nói dối về production. Học xong bài này, bạn sẽ nắm rõ lớp nào của <strong>staging parity</strong> (mức tương đương giữa môi trường thử nghiệm staging và môi trường chạy thật production) bắt buộc phải giống 1:1 và lớp nào được thu nhỏ, tự tay chứng minh lệch cấu hình đẩy <code>p95</code> tăng ~673&times; và tăng 4&times; app worker <em>không</em> cho 4&times; thông lượng, tách bạch ảnh hưởng của cỡ bảng và <strong>độ lệch dữ liệu (data skew)</strong> lên cả lật kế hoạch truy vấn lẫn chi phí thực thi thực tế, đo tác động của độ trễ mạng <strong>RTT</strong> (thời gian khứ hồi) và tắt <strong>keep-alive</strong> (giữ kết nối tái sử dụng) lên số kết nối mở đồng thời qua định luật Little, và biết khi nào được phép đo trên production có kiểm soát.</p>

<h3>1. Cùng phiên bản, cùng cấu hình, khác quy mô: staging giống production tới đâu là đủ?</h3>
<p>Quay lại hình ảnh <strong>quán phở giờ trưa</strong> quen thuộc. Hãy tưởng tượng bạn sắp khai trương chi nhánh lớn 120 chỗ ngồi, có hai tầng lầu, một nồi nước lèo chung ở bếp, và 50 đơn giao hàng nổ cùng lúc lúc 12 giờ trưa. Trước ngày mở bán, bạn tổ chức tổng duyệt (staging) trong một căn bếp trọ nhỏ: nồi nước lèo chỉ 5 tô, một nhân viên đi đúng 2 bước tới 1 cái bàn, không có cầu thang, không có ứng dụng giao hàng nào kêu. Mỗi tô ra trong 30 giây — cả nhóm vỗ tay yên tâm. Tới ngày khai trương thật, phục vụ va nhau trên cầu thang, bồn rửa bát duy nhất ùn ứ, tài xế xếp hàng tràn ra vỉa hè. Công thức nấu phở không đổi một hạt muối; thứ khác đi chính là <em>môi trường</em>.</p>
<p>Trong kỹ thuật phần mềm, mức độ tương đồng giữa môi trường thử nghiệm và hệ thống chạy thật gọi là <strong>staging parity</strong> (độ tương đương của staging so với production). Người mới hay rơi vào một trong hai thái cực: hoặc tin rằng đo mượt trên laptop/staging nhỏ nghĩa là production chắc chắn chịu nổi, hoặc buông xuôi <em>"công ty không đủ tiền mua thêm một cụm máy y hệt production, nên load test trên staging cũng vô ích"</em>. Cả hai đều sai. Bạn hiếm khi cần nhân đôi hoá đơn phần cứng — thứ bạn cần là <strong>tương đương về cấu trúc</strong> ở những nơi nút thắt hay ẩn náu, kèm hiểu biết toán học rõ ràng cho những lớp bạn cố tình thu nhỏ.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-1-staging-preview">Deploy lên VPS 14.1 — Dev, staging và production: một ảnh, nhiều cấu hình, và cờ tính năng</a> và <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-9-2-moi-truong">Debug có phương pháp 9.2 — "Máy em chạy mà": so phiên bản, biến môi trường, lockfile, hệ điều hành và dữ liệu</a>: hai bài đó đã dạy dựng một ảnh Docker duy nhất cho mọi môi trường và so biến môi trường để tìm lỗi chức năng. <em>Nhắc nhanh nếu bạn chưa học hai bài đó:</em> dùng chung một bản dựng đóng gói cố định (cùng mã commit SHA) và chỉ đổi tệp cấu hình giúp tránh thiếu tệp hay lệch thư viện. Ở bài này ta đi sâu vào <strong>tương đương hiệu năng (performance parity)</strong>: những khác biệt về cấu hình chạy, dữ liệu, quy mô phần cứng và đường mạng có thể lật ngược kết quả load test ngay cả khi kiểm thử chức năng xanh 100%.</p></div>

<p>Để vừa tiết kiệm chi phí vừa giữ con số trung thực, hãy chia mức tương đương staging–production thành <strong>năm tầng rõ ràng</strong> từ trên xuống dưới:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Phiên bản &amp; Ảnh dựng (BẮT BUỘC giống 100%)</span><span class="lz-v">Cùng chính xác một ảnh Docker (cùng mã băm SHA), cùng phiên bản phụ Node.js/JVM, cùng nền hệ điều hành (Debian glibc vs Alpine musl), cùng phiên bản chính PostgreSQL, Redis và reverse proxy. Tuyệt đối không chạy thẻ <code>:latest</code> trên staging trong khi production ghim phiên bản cứng.</span></div>
<div class="lz-layer"><span class="lz-k">2. Cấu hình ứng dụng &amp; proxy (BẮT BUỘC giống 100%)</span><span class="lz-v"><code>NODE_ENV=production</code>, mức log (<code>info</code>, không để <code>debug</code>), mức nén gzip/brotli, TLS/HTTP2, timeout của Nginx và <code>keepalive</code> lên upstream (máy chủ phía sau), tỉ lệ cỡ connection pool, TTL bộ đệm (cache) và luật giới hạn tần suất (rate-limit). Chỉ một cờ debug hay mức nén nặng bị quên cũng đủ đẩy CPU chạm ngưỡng bão hoà (như Demo 1 chứng minh ngay bên dưới).</span></div>
<div class="lz-layer"><span class="lz-k">3. Kiến trúc đường đi (BẮT BUỘC giống hình dạng)</span><span class="lz-v">Giữ nguyên các chặng request đi qua: reverse proxy &rarr; API &rarr; CSDL + Redis + hộp cát bên thứ ba có độ trễ sát thật (như <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>). Bỏ qua Nginx để bắn thẳng vào cổng API sẽ che mất lỗi buffer, header và keep-alive của proxy.</span></div>
<div class="lz-layer"><span class="lz-k">4. Quy mô &amp; độ lệch dữ liệu (BẮT BUỘC cùng bậc độ lớn)</span><span class="lz-v">Cùng lược đồ (schema), cùng bộ chỉ mục (index), cùng bậc độ lớn số dòng và <em>cùng độ lệch phân bố thống kê</em> (phòng hot, 90% trạng thái <code>confirmed</code>, phân bố Zipfian) kèm thống kê <code>ANALYZE</code> mới nhất — sinh bằng dữ liệu tổng hợp hoặc đã ẩn danh (tuyệt đối không chép PII thật của khách).</span></div>
<div class="lz-layer"><span class="lz-k">5. Quy mô phần cứng (ĐƯỢC thu nhỏ — cấm ngoại suy tuyến tính)</span><span class="lz-v">Bạn được phép chạy bằng 1/2 hoặc 1/4 số container app hoặc máy nhỏ hơn (ví dụ 2 vCPU thay vì 8 vCPU) — <strong>với điều kiện</strong> thu nhỏ tỉ lệ pool/tài nguyên đồng bộ và nhớ rằng mọi nút thắt dùng chung (1 máy chủ ghi CSDL, khoá dòng nóng, IOPS đĩa) <em>không</em> tăng tuyến tính theo số máy app.</span></div>
</div>

<p>Bảng dưới đây chuyển 5 tầng đó thành danh sách kiểm tra những chỗ hay bị lệch ngầm nhất trong các dự án Node.js và Spring Boot đi làm:</p>

<table>
<thead>
<tr><th>Chiều so sánh</th><th>Thứ các đội hay vô tình để lệch trên staging</th><th>Nó đánh lừa bài load test thế nào</th><th>Quy tắc parity cần giữ chặt</th></tr>
</thead>
<tbody>
<tr><td><strong>Runtime &amp; HĐH</strong></td><td>Laptop macOS arm64 hoặc ảnh Alpine trong khi VPS production là Ubuntu x86_64 glibc</td><td>Thư viện nhị phân khác (Prisma/bcrypt/sharp), mặc định ngăn xếp TCP khác, thời điểm JIT/GC khác</td><td>Dựng một lần và đẩy đúng cùng mã SHA ảnh container Linux</td></tr>
<tr><td><strong>Cấu hình app &amp; proxy</strong></td><td>Staging bỏ qua nén gzip, TLS, WAF; hoặc production quên tắt <code>LOG_LEVEL=debug</code> / JSON thụt lề</td><td>Staging có thể nhanh hơn production hàng chục tới hàng trăm lần (như Demo 1, ~673&times;) — hoặc bỏ lọt tình trạng nghẽn CPU do nén và ghi log</td><td>Lưu cấu hình không bí mật trong Git; so sánh diff khóa cấu hình trước mỗi lần đo</td></tr>
<tr><td><strong>Cấu hình CSDL &amp; pool</strong></td><td>Staging để mặc định <code>shared_buffers=128MB</code> hoặc mở quá tay <code>connection_limit=50</code> trên máy nhỏ</td><td>Che mất tranh chấp connection pool hoặc ẩn toàn bộ lần đọc đĩa vì DB bé nằm gọn trong RAM</td><td>Giữ tỉ lệ pool trên mỗi worker sát thật; kiểm tra <code>shared hit</code> so với <code>shared read</code></td></tr>
<tr><td><strong>Quy mô phần cứng</strong></td><td>Staging có 1 container app (2 vCPU) còn production có 4 container (8 vCPU) chung 1 CSDL</td><td>Nhân tuyến tính (<code>4 &times; RPS_staging</code>) thổi phồng sức chịu của production khi 1 CSDL chung chạm trần</td><td>Đo bão hoà từng tầng theo phương pháp USE (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-4-use-red">Bài 1.4</a>); không nhân RPS mù quáng</td></tr>
<tr><td><strong>Nhiễu nền</strong></td><td>Staging nằm yên tuyệt đối khi đo; production chạy cron job, sao lưu, đẩy log và hàng xóm chung VPS</td><td>Staging cho đường <code>p99</code> phẳng lặng; production giật cục mỗi khi <code>pg_dump</code> hay cron chạy</td><td>Chạy kèm việc nền đại diện trong soak/load test và chừa khoảng trống 30–40% (quy ước thực hành phổ biến — xem <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Bài 12.1</a>)</td></tr>
</tbody>
</table>

<div class="note-ct"><strong>Bài học thật từ cuongthai.com:</strong> Hai sự cố thật trên cuongthai.com cho thấy lệch môi trường nguy hiểm ra sao ngay cả với một hệ thống chạy trên 1 VPS. Thứ nhất, ngày <strong>18/08/2026</strong>, ảnh backend bị dựng nhầm Dockerfile (nền <strong>Alpine/musl</strong> trong khi engine Prisma cần <strong>glibc</strong>): build xanh, đẩy lên registry xanh, tráo container xanh — rồi backend tự khởi động lại liên tục, khiến <strong>API chết 502 khoảng 7 phút</strong>. Thứ hai, cuongthai.com phải build ảnh Docker trên một máy build riêng rồi kéo về <strong>VPS 6 GB RAM</strong> vì build trực tiếp trên VPS từng bị hệ điều hành giết do hết RAM (<code>exit 137</code>) khi build Next.js song song và cache build phình tới <code>7,6 GB</code> trên cùng ổ đĩa chứa PostgreSQL. Nếu bạn chỉ đo trên máy mạnh mà không ghim giới hạn khớp VPS 6 GB, áp lực RAM và tranh chấp đĩa sẽ hoàn toàn vô hình cho tới khi production sập.</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nghĩ rằng "staging bằng 1/4 phần cứng production, nên cứ lấy RPS đo được nhân 4".</strong> Tăng trưởng tuyến tính chỉ đúng với công việc không trạng thái, hoàn toàn độc lập nhau. Ngay khi request chạm vào một máy chủ PostgreSQL chính duy nhất, một khoá dòng nóng (như tồn kho hoặc đặt phòng), một luồng Redis đơn, một connection pool dùng chung hay một card mạng cố định, tăng gấp đôi hay gấp bốn số container app sẽ đụng bức tường phẳng (định luật Amdahl — <em>Amdahl&#39;s Law</em>). Luôn xác định <em>tầng nào</em> bão hoà trên staging trước khi phát biểu về dung lượng — và học cách tính khoảng trống an toàn ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Bài 12.1</a>.</p></div>

<h3>2. Demo 1: Cùng mã nguồn — lệch cấu hình lật PASS thành FAIL, và vì sao 4&times; worker &ne; 4&times; RPS</h3>
<p>Đừng tin suông rằng "lệch cấu hình rất nguy hiểm" hay "không thể nhân tuyến tính" — hãy đo thật ngay trên máy bạn. Trong <code>chay/perf-2-5-moi-truong/01-cau-hinh-vs-quy-mo.mjs</code>, ta bật hai tiến trình server tách riêng ở <code>127.0.0.1:19741</code> và <code>127.0.0.1:19742</code> để máy phát tải chạy trên event loop riêng (dù hai tiến trình vẫn dùng chung CPU của máy cá nhân — ta sẽ bàn rõ giới hạn này ở Mục 4):</p>
<ul>
<li><strong>Phần A (Lệch cấu hình — Config Drift, <code>127.0.0.1:19741</code>):</strong> Đúng cùng một route LabFlow (<code>GET /api/rooms/search</code>, trả về 300 phòng lab kèm lịch trống, ~118 KB JSON thô) chịu tải Mở <strong>340 RPS &times; 1,5 giây = 510 request</strong> với SLO khoá sẵn trước khi chạy là <code>OK_p95 &lt; 10,0 ms</code>. Route đọc chung một bảng cấu hình (<code>nodeEnv</code>, <code>logLevel</code>, <code>gzipLevel</code>) qua ba lượt: (1) staging tối giản không bật nén và log <code>info</code> gọn, (2) production bị lệch cấu hình gộp chung <code>nodeEnv: &#39;development&#39;</code> (JSON thụt lề), <code>logLevel: &#39;debug&#39;</code> (ghi thật từng dòng log JSON chi tiết ra <code>stderr</code> trên mỗi request), và nén đồng bộ <code>gzip level 9</code>, và (3) cấu hình đồng bộ chuẩn production (JSON gọn, log <code>info</code>, <code>gzip level 1</code> nhanh).</li>
<li><strong>Phần B (Quy mô không tuyến tính — Non-Linear Scaling, <code>127.0.0.1:19742</code>):</strong> Mỗi request đặt phòng tốn <strong>6 ms</strong> xử lý song song ở tầng app (tăng được theo số worker) nối tiếp với <strong>3 ms</strong> trên <em>một khe ghi/khoá CSDL dùng chung duy nhất</em> (không tăng theo số worker app). Ta đo trần thông lượng thực tế (mô hình Đóng <code>c = 16</code>) ở mức <code>1&times;</code>, <code>2&times;</code>, và <code>4&times;</code> app worker rồi so sánh với phép nhân tuyến tính ngây thơ (<code>N &times; RPS_gốc</code>).</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-2-5-moi-truong/01-cau-hinh-vs-quy-mo.mjs (trích cốt lõi — Phần A cấu hình &amp; Phần B CSDL chung)</span>
const MODES = {
  &#39;staging-lean&#39;: { nodeEnv: &#39;production&#39;,  logLevel: &#39;info&#39;,  gzipLevel: 0 },
  &#39;prod-drifted&#39;: { nodeEnv: &#39;development&#39;, logLevel: &#39;debug&#39;, gzipLevel: 9 },
  &#39;prod-parity&#39;:  { nodeEnv: &#39;production&#39;,  logLevel: &#39;info&#39;,  gzipLevel: 1 },
};
const cfg = MODES[mode];
const body = cfg.nodeEnv === &#39;development&#39; ? JSON.stringify(payloadObj, null, 2) : JSON.stringify(payloadObj);
if (cfg.logLevel === &#39;debug&#39;) {
  const debugLine = JSON.stringify({ ts: Date.now(), level: &#39;debug&#39;, path: url.pathname, headers: req.headers, fullSnapshot: body.slice(0, 4096) });
  process.stderr.write(debugLine + &#39;&#92;n&#39;);
}
res.end(cfg.gzipLevel &gt; 0 ? zlib.gzipSync(body, { level: cfg.gzipLevel }) : body);
<span class="tok-comment">// Phần B: cụm app song song (1, 2 hoặc 4 worker x 6ms) -&gt; 1 khe ghi CSDL dùng chung (3ms)</span>
runAppSlot(() =&gt; runDbSlot(() =&gt; res.end(&#39;{&quot;ok&quot;:true}&#39;)));</code></pre>

<p>Chạy Demo 1 ngay trên máy bạn (toàn bộ bài dùng <strong>Node &gt;= 22.13</strong> — kiểm bằng <code>node -v</code>, không cần cài thêm gói ngoài; riêng Demo 1 &amp; 3 cũng chạy được trên các bản Node 22 cũ hơn):</p>
<pre><code class="language-bash">node chay/perf-2-5-moi-truong/01-cau-hinh-vs-quy-mo.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v26.8.1, tiến trình server riêng ở <code>127.0.0.1:19741–19742</code>, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Single run (numbers on your machine will differ)

=== PART A: CONFIG DRIFT (same code, Open 340 RPS x 1.5s = 510 reqs, SLO: OK_p95 &lt; 10.0ms) ===
1. Staging (no gzip, info log)      | sent=340.8 | done=340.7 RPS | p50=0.47ms | p95=0.71ms | p99=1.15ms | wire=117901B | err=0.0% | PASS
2. Prod drift (gzip-9, debug, dev)  | sent=340.7 | done=300.7 RPS | p50=67.63ms | p95=477.55ms | p99=790.16ms | wire=4416B | err=0.0% | FAIL
3. Prod parity (gzip-1, info, prod) | sent=340.7 | done=340.6 RPS | p50=0.57ms | p95=0.72ms | p99=1.40ms | wire=7265B | err=0.0% | PASS

=== PART B: NON-LINEAR SCALING (Closed c=16 x 1.5s, 6ms parallel app + 3ms shared DB writer) ===
App workers=1x + 1 shared DB | actual=153.8 RPS (1.00x) | naive 1x guess=153.8 RPS | p50=103.7ms | p95=106.6ms | p99=107.7ms
App workers=2x + 1 shared DB | actual=282.4 RPS (1.84x) | naive 2x guess=307.6 RPS | p50=56.1ms | p95=60.4ms | p99=63.0ms
App workers=4x + 1 shared DB | actual=284.8 RPS (1.85x) | naive 4x guess=615.1 RPS | p50=55.7ms | p95=59.2ms | p99=61.0ms</div>

<p>Đọc kỹ từng cột trong hai bảng trên — mọi thứ đều hiện ra bằng con số thật:</p>
<ul>
<li><strong>Phần A — Cùng một commit Git, gộp lệch cấu hình làm <code>p95</code> tệ hơn ~673&times;:</strong> Lượt 1 (<code>staging-lean</code>) trả <code>p95 = 0,71 ms</code> — một kết quả <code>PASS</code> đẹp như mơ. Lượt 2 chạy <em>đúng y hệt route đó</em> nhưng gộp cả ba lệch cấu hình (<code>nodeEnv: &#39;development&#39;</code> JSON thụt lề + <code>logLevel: &#39;debug&#39;</code> ghi log chi tiết ra <code>stderr</code> + nén đồng bộ <code>gzip level 9</code>): tổng thời gian chiếm event loop mỗi request vượt quá ~3 ms, nên tải 340 RPS đụng ngưỡng bão hoà (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-3-bao-hoa">Bài 1.3</a>), tốc độ hoàn tất tụt xuống <code>300,7 RPS</code>, và <code>p95</code> vọt <strong>~673&times;</strong> lên <strong><code>477,55 ms</code></strong> (<code>p99 = 790,16 ms</code>) &rArr; <strong><code>FAIL</code></strong>! Lưu ý quan trọng: vì Lượt 2 bật đồng thời cả ba lệch cấu hình để mô phỏng một bản cấu hình bị trôi tổng hợp, nên <em>một lần đo gộp này không tách riêng được lệch nào đóng góp bao nhiêu</em> (thông thường <code>gzip level 9</code> đồng bộ trên chuỗi JSON đã phình to do thụt lề là yếu tố đốt CPU mạnh nhất; muốn tách đóng góp từng cờ, phải đổi từng cấu hình một theo luật "một thay đổi, một phép đo" ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-9-bat-dau-hoc-xong">Bài 0.9</a>). Khi sửa đồng bộ cấu hình ở Lượt 3 (<code>gzip level 1</code>, JSON gọn, log <code>info</code>), dữ liệu truyền qua mạng vẫn giảm tới <strong>93,8%</strong> (<code>117.901 B &rarr; 7.265 B</code>), nhưng <code>p95</code> hạ <strong>~663&times;</strong> về lại <strong><code>0,72 ms</code></strong> &rArr; <strong><code>PASS</code></strong>! (Lưu ý thực chiến: ở production, hãy đẩy việc nén gzip/brotli ra tầng Nginx hoặc Cloudflare thay vì nén đồng bộ trên event loop Node.js — xem <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Bài 10.4</a>.)</li>
<li><strong>Phần B — Vì sao tăng <code>4&times;</code> phần cứng app chỉ cho <code>1,85&times;</code> thông lượng chứ không phải <code>4,00&times;</code>:</strong> Ở <code>1&times;</code> app worker, khe app 6 ms đang là nút thắt (trần lý thuyết <code>1000 / 6 &approx; 166,7 RPS</code>, đo thật <code>153,8 RPS</code> do độ phân giải timer và chi phí loopback). Nhân đôi từ <code>1&times;</code> lên <code>2&times;</code> app worker giúp tầng app đạt ~333 RPS — chạm đúng trần của <strong>khe ghi CSDL dùng chung 3 ms</strong>. Tính nhẩm: <strong><code>1000 / 3 &approx; 333 RPS</code></strong> là trần lý thuyết của khe CSDL 3 ms, còn đo thật đạt <strong><code>282,4 RPS (1,84&times;)</code></strong> (chứ không đạt tròn <code>2,00&times;</code>) do độ phân giải timer của <code>setTimeout(..., 3)</code> và chi phí xếp hàng. Khi tăng tiếp từ <code>2&times;</code> lên <code>4&times;</code> (thêm 2 worker nữa), thông lượng vẫn đứng yên quanh <strong><code>284,8 RPS (1,85&times;)</code></strong> — thấp hơn rất xa phép nhân tuyến tính ngây thơ <code>153,8 &times; 4 = 615,1 RPS</code> — vì cả 4 worker đều phải xếp hàng sau cùng một khe CSDL 3 ms đó.</li>
</ul>

<div class="callout warn"><p><strong>Lưu ý về phương pháp đo cho cả Demo 1, 2 và 3:</strong> Để người học chạy trọn cả 3 script trên laptop chỉ trong vài giây, mỗi kịch bản chỉ chạy <strong>1,5–2,0 giây (160–510 request)</strong>, chạy <strong>một lần</strong> với bước khởi động (warm-up) rất ngắn (15–30 request). Trên cỡ mẫu 160–240 request, <code>p99</code> chỉ do 2–3 request chậm nhất quyết định nên dao động rất mạnh, và lượt đầu tiên vẫn có thể dính dư âm JIT nguội. Vì vậy, <strong>chỉ dùng các demo này để nhìn rõ cỡ độ lớn</strong> (~673&times; ở Demo 1, ~91&times; / ~21&times; ở Demo 2, ~30&times; số kết nối TCP ở Demo 3), tuyệt đối <em>không</em> so <code>p99</code> chi li từng mili-giây. Khi đo thật trên staging, luôn chạy warm-up đủ lâu để độ trễ ổn định, thu đủ số mẫu, lặp <strong>&gt;= 3 lần</strong> rồi lấy <strong>trung vị</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a>).</p></div>

<h3>3. Demo 2: Vì sao dữ liệu staging nhỏ làm query planner chọn kế hoạch hoàn toàn khác</h3>
<p>Ngay cả khi ảnh Docker, cờ Node.js và cấu hình Nginx giống production từng byte, vẫn còn một kẻ đánh lừa thầm lặng thứ hai: <strong>cỡ bảng và độ lệch dữ liệu (data skew)</strong>. Hãy tưởng tượng bạn tìm tên một sinh viên trong danh sách 1 lớp 30 người: liếc mắt từ đầu tới cuối trang mất 2 giây, nhanh hơn cả mở mục lục tra theo chữ cái. Nhưng nếu tìm trong danh bạ cả trường 200.000 sinh viên mà vẫn đọc lướt từng dòng thì tới nửa đêm chưa xong! Bộ lập kế hoạch truy vấn (<strong>query planner</strong> — trình tối ưu dựa trên chi phí) của CSDL quan hệ ra quyết định y hệt như vậy dựa vào thống kê kích thước bảng và độ phân bố giá trị.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-1-doc-explain">PostgreSQL 10.1 — Đọc một plan: EXPLAIN vs EXPLAIN ANALYZE</a> và <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-3-thong-ke-uoc-luong">PostgreSQL 10.3 — Thống kê: bộ lập kế hoạch ước lượng ra sao, và khi nào sai</a>: hai bài đó đã giải thích cách đọc chi phí plan và cách <code>ANALYZE</code> thu thập thống kê bảng. Ở đây ta đi sâu hơn một nấc nguy hiểm hơn nhiều dưới tải: <strong>chuyện gì xảy ra khi bảng ĐÃ CÓ INDEX đầy đủ, CÙNG một câu SQL, nhưng dữ liệu staging nhỏ và đều lại che giấu một thảm hoạ kế hoạch truy vấn trên production?</strong></p></div>

<p>Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>, ta đã chứng minh bảng <em>không có index</em> sụp đổ ra sao khi tăng từ 500 lên 200.000 dòng. Giờ hãy xem <strong>ba cách tinh vi hơn</strong> mà cơ sở dữ liệu staging nhỏ làm méo mó hiệu năng ngay cả khi bạn đã đánh chỉ mục:</p>
<ol>
<li><strong>Lật kế hoạch theo ngưỡng quy mô (Plan flip):</strong> Trên <strong>PostgreSQL</strong>, với bảng staging 400 dòng nằm gọn trong vài trang đĩa 8 KB, planner thường thích <code>Seq Scan</code> (quét tuần tự cả bảng) hoặc <code>Nested Loop</code> (vòng lặp lồng nhau) vì đọc liền một mạch rẻ hơn nhảy qua lại trên cây B-tree; lên 250.000 dòng, chi phí đảo chiều và PostgreSQL chuyển sang <code>Index Scan</code>, <code>Bitmap Heap Scan</code> hoặc <code>Hash Join</code>. (Lưu ý: Demo 2 bằng <code>node:sqlite</code> bên dưới vẫn chọn index ở 400 dòng nên <em>không</em> minh hoạ pha chuyển <code>Seq Scan &harr; Index Scan</code> của PostgreSQL — nó minh hoạ trực tiếp cơ chế tối ưu theo chi phí khi đổi qua lại giữa hai index và khi chi phí thực thi bùng nổ theo cỡ bảng và độ lệch.) Tệ hơn, nếu staging chưa bao giờ tràn bộ nhớ sắp xếp (<code>work_mem</code> bị vượt &rarr; phải ghi tệp tạm ra đĩa) hay dính kế hoạch join tệ do thiếu thống kê cột, bạn sẽ không bao giờ thấy nhánh thực thi đó cho tới khi lên production.</li>
<li><strong>Độ lệch dữ liệu (Data skew — staging đều tăm tắp vs production lệch mạnh):</strong> Lập trình viên hay gieo dữ liệu staging bằng vòng lặp chia đều (<code>i % 50</code> phòng, 4 trạng thái mỗi loại 25%). Dữ liệu production thật lệch rất mạnh: trên LabFlow, một phòng lab IoT trung tâm (<code>room_id = 1</code>) có thể chiếm tới <strong>45%</strong> tổng lượt đặt, và <strong>90%</strong> bản ghi có <code>status = &#39;confirmed&#39;</code> trong khi chỉ <strong>1%</strong> là <code>&#39;cancelled&#39;</code>. Khi một câu SQL lọc <code>WHERE room_id = ? AND status = ? ORDER BY created_at DESC LIMIT 20</code> chỉ có hai index <em>đơn cột</em> (<code>idx_bookings_room</code> và <code>idx_bookings_status</code>), planner có thể lật index ở các cặp giá trị hiếm như <code>(room=1, cancelled)</code> — còn với cặp phổ biến nhất <code>(room=1, confirmed)</code>, dù kế hoạch vẫn giữ nguyên <code>idx_bookings_room</code>, chi phí thực tế vẫn bùng nổ vì phải đọc và sắp xếp hơn 100.000 dòng!</li>
<li><strong>Tập dữ liệu làm việc (Working set) nằm gọn trong RAM vs phải đọc đĩa:</strong> CSDL staging 10 MB nằm 100% trong RAM (chỉ có <code>shared hit</code>, không có lần đọc đĩa nào). CSDL production 40 GB vượt quá <code>shared_buffers</code> và page cache của hệ điều hành, làm xuất hiện các lần đọc đĩa vật lý (<code>shared read</code>) kéo đuôi độ trễ <code>p99</code> tăng vọt dưới tải đồng thời (ta sẽ mổ xẻ sâu <code>BUFFERS</code> ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-1-neu-da-hoc-pg">Bài 8.1</a>).</li>
</ol>

<p>Hãy tách bạch rạch ròi tác động của <strong>cỡ bảng</strong>, <strong>độ lệch dữ liệu</strong> và <strong>lật kế hoạch</strong> trong <code>chay/perf-2-5-moi-truong/02-planner-staging-vs-prod.mjs</code>. Để chạy ngay mà không cần dựng cụm CSDL ngoài, server HTTP riêng (<code>127.0.0.1:19743</code>) dùng <code>node:sqlite</code> tích hợp sẵn (cần <strong>Node &gt;= 22.13</strong> — kiểm bằng <code>node -v</code>; với Node <code>22.5–22.12</code> cần thêm cờ <code>--experimental-sqlite</code>) với thống kê <code>ANALYZE</code> thật (<code>sqlite_stat1</code>) và kế hoạch <code>EXPLAIN QUERY PLAN</code> thật. Hãy chú ý: <strong>Pha 1, Pha 2 và Pha 3</strong> chạy <em>cùng một câu SQL, cùng schema, và cùng đúng 2 index đơn cột</em> — Pha 2 tăng lên 250.000 dòng nhưng giữ phân bố ĐỀU để tách riêng ảnh hưởng của cỡ bảng, Pha 3 mới đưa độ lệch (skew) vào trên đúng 250.000 dòng, và Pha 4 sửa bằng một chỉ mục tổ hợp (<em>composite index</em>) <code>(room_id, status, created_at DESC)</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-2-5-moi-truong/02-planner-staging-vs-prod.mjs (CÙNG câu SQL &amp; 2 index đơn ở Pha 1, 2 và 3)</span>
const QUERY_SQL = &#96;
  SELECT b.id, b.student_code, b.created_at, r.campus
  FROM bookings b
  JOIN rooms r ON r.id = b.room_id
  WHERE b.room_id = ? AND b.status = ?
  ORDER BY b.created_at DESC
  LIMIT 20
&#96;;
<span class="tok-comment">// Pha 1 (Staging nhỏ): 400 dòng phân bố đều (~8 dòng/phòng, 25% mỗi status) + ANALYZE</span>
<span class="tok-comment">// Pha 2 (Lớn nhưng đều): 250.000 dòng đều (~5.000 dòng/phòng, 25% mỗi status) + ANALYZE  &lt;- tách riêng cỡ bảng</span>
<span class="tok-comment">// Pha 3 (Prod lệch):   250.000 dòng lệch (room_id=1 chiếm 45% = 112.500 dòng; 90% confirmed, 1% cancelled)</span>
<span class="tok-comment">// Pha 4 (Prod đã sửa): CREATE INDEX idx_bookings_room_status_created ON bookings(room_id, status, created_at DESC);</span></code></pre>

<p>Chạy Demo 2 ngay trên máy bạn (Node &gt;= 22.13; bản 22.5–22.12 thêm cờ <code>--experimental-sqlite</code>):</p>
<pre><code class="language-bash">node chay/perf-2-5-moi-truong/02-planner-staging-vs-prod.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v26.8.1, server riêng ở <code>127.0.0.1:19743</code>, tải Mở 80 RPS &times; 2,0 giây = 160 request mỗi pha, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Engine: node:sqlite (separate server 127.0.0.1:19743)
Pre-locked SLO: Open 80 RPS x 2.0s = 160 reqs | OK_p95 &lt; 15.0ms | Err &lt; 0.5% | Single run

=== PHASE 1 — STAGING SMALL (400 rows, uniform, 2 single-col indexes) ===
sqlite_stat1: idx_bookings_room=[400 8] | idx_bookings_status=[400 100] | rooms=[50]
  Plan (room=1,  confirmed): SEARCH r USING INTEGER PRIMARY KEY (rowid=?) -&gt; SEARCH b USING INDEX idx_bookings_room (room_id=?) -&gt; USE TEMP B-TREE FOR ORDER BY
  Plan (room=1,  cancelled): SEARCH r USING INTEGER PRIMARY KEY (rowid=?) -&gt; SEARCH b USING INDEX idx_bookings_room (room_id=?) -&gt; USE TEMP B-TREE FOR ORDER BY
  Plan (room=42, confirmed): SEARCH r USING INTEGER PRIMARY KEY (rowid=?) -&gt; SEARCH b USING INDEX idx_bookings_room (room_id=?) -&gt; USE TEMP B-TREE FOR ORDER BY
  Load 80 RPS: sent=80.4 | done=80.4 RPS | p50=0.51ms | p95=0.67ms | p99=0.97ms | err=0.0% =&gt; PASS

=== PHASE 2 — LARGE UNIFORM (250,000 rows, uniform ~5,000/room, SAME 2 indexes) ===
sqlite_stat1: idx_bookings_room=[250000 5000] | idx_bookings_status=[250000 62500] | rooms=[50]
  Plan (room=1,  confirmed): SEARCH r USING INTEGER PRIMARY KEY (rowid=?) -&gt; SEARCH b USING INDEX idx_bookings_room (room_id=?) -&gt; USE TEMP B-TREE FOR ORDER BY
  Plan (room=1,  cancelled): SEARCH r USING INTEGER PRIMARY KEY (rowid=?) -&gt; SEARCH b USING INDEX idx_bookings_room (room_id=?) -&gt; USE TEMP B-TREE FOR ORDER BY
  Plan (room=42, confirmed): SEARCH r USING INTEGER PRIMARY KEY (rowid=?) -&gt; SEARCH b USING INDEX idx_bookings_room (room_id=?) -&gt; USE TEMP B-TREE FOR ORDER BY
  Load 80 RPS: sent=80.4 | done=80.3 RPS | p50=2.33ms | p95=2.84ms | p99=3.05ms | err=0.0% =&gt; PASS

=== PHASE 3 — PROD SKEWED (250,000 rows, room=1 is 45% &amp; 90% confirmed, SAME 2 indexes) ===
sqlite_stat1: idx_bookings_room=[250000 5000] | idx_bookings_status=[250000 83334] | rooms=[50]
  Plan (room=1,  confirmed): SEARCH r USING INTEGER PRIMARY KEY (rowid=?) -&gt; SEARCH b USING INDEX idx_bookings_room (room_id=?) -&gt; USE TEMP B-TREE FOR ORDER BY
  Plan (room=1,  cancelled): SEARCH r USING INTEGER PRIMARY KEY (rowid=?) -&gt; SEARCH b USING INDEX idx_bookings_status (status=?) -&gt; USE TEMP B-TREE FOR ORDER BY
  Plan (room=42, confirmed): SEARCH r USING INTEGER PRIMARY KEY (rowid=?) -&gt; SEARCH b USING INDEX idx_bookings_room (room_id=?) -&gt; USE TEMP B-TREE FOR ORDER BY
  Load 80 RPS: sent=80.5 | done=80.4 RPS | p50=26.93ms | p95=60.89ms | p99=62.80ms | err=0.0% =&gt; FAIL

=== PHASE 4 — PROD FIXED (250,000 skewed rows + composite index (room_id, status, created_at DESC)) ===
sqlite_stat1: idx_bookings_room=[250000 5000] | idx_bookings_room_status_created=[250000 5000 1667 1] | idx_bookings_status=[250000 83334] | rooms=[50]
  Plan (room=1,  confirmed): SEARCH r USING INTEGER PRIMARY KEY (rowid=?) -&gt; SEARCH b USING INDEX idx_bookings_room_status_created (room_id=? AND status=?)
  Plan (room=1,  cancelled): SEARCH r USING INTEGER PRIMARY KEY (rowid=?) -&gt; SEARCH b USING INDEX idx_bookings_room_status_created (room_id=? AND status=?)
  Plan (room=42, confirmed): SEARCH r USING INTEGER PRIMARY KEY (rowid=?) -&gt; SEARCH b USING INDEX idx_bookings_room_status_created (room_id=? AND status=?)
  Load 80 RPS: sent=80.5 | done=80.5 RPS | p50=0.48ms | p95=0.64ms | p99=0.67ms | err=0.0% =&gt; PASS</div>

<p>Nhìn kỹ cách tách Pha 2 khỏi Pha 3 làm rõ hoàn toàn bản chất sự cố:</p>
<ol>
<li><strong>Tách riêng cỡ bảng và độ lệch (Pha 1 &rarr; Pha 2 &rarr; Pha 3):</strong> Tăng gấp 625&times; số dòng từ Pha 1 (400 dòng đều) lên Pha 2 (250.000 dòng đều, ~5.000 dòng/phòng) giữ nguyên cả ba kế hoạch (<code>idx_bookings_room</code>) và chỉ đẩy <code>p95</code> từ <code>0,67 ms &rarr; 2,84 ms</code> — <strong>vẫn <code>PASS</code> thoải mái!</strong> Nghĩa là ngay cả bảng staging 250.000 dòng vẫn che sạch thảm hoạ nếu bạn gieo dữ liệu đều. Chỉ tới Pha 3 khi đưa độ lệch vào đúng 250.000 dòng đó, <code>p95</code> mới vọt gấp <strong>21&times;</strong> so với Pha 2 (và <strong>91&times;</strong> so với Pha 1) lên <strong><code>60,89 ms</code></strong> &rArr; <strong><code>FAIL</code></strong>.</li>
<li><strong>Plan không đổi nhưng chi phí thực tế bùng nổ — tách bạch với ví dụ lật plan:</strong> So kỹ ba dòng <code>Plan</code> ở Pha 3! Với cặp nóng <code>(room=1, confirmed)</code> vốn là thủ phạm gây <code>FAIL</code>, <strong>kế hoạch thực thi KHÔNG hề đổi</strong> — nó dùng y nguyên <code>idx_bookings_room</code> + <code>USE TEMP B-TREE FOR ORDER BY</code> ở cả Pha 1, Pha 2 lẫn Pha 3, nên đây <em>không phải</em> là plan flip. Nó chậm vì chi phí thực tế đổi theo cỡ bảng và độ lệch: <code>idx_bookings_room</code> giờ trả ra <strong>112.500 dòng</strong> (thay vì 8 dòng ở Pha 1 hay 5.000 dòng ở Pha 2) rồi phải sắp xếp tạm toàn bộ chỉ để lấy <code>LIMIT 20</code>. Trong khi đó, <strong><code>(room=1, cancelled)</code> mới là ví dụ thật của lật kế hoạch (plan flip)</strong>: khi <code>cancelled</code> hiếm (1% = 2.500 dòng) còn <code>room=1</code> quá lớn (112.500 dòng), planner mới đổi từ <code>idx_bookings_room</code> sang <strong><code>idx_bookings_status</code></strong> (và cặp này không gây <code>FAIL</code>).</li>
<li><strong>Đo trước &rarr; Sửa &rarr; Đo lại (Pha 3 &rarr; Pha 4):</strong> Thêm đúng một chỉ mục tổ hợp khớp cả hai điều kiện lọc lẫn thứ tự sắp xếp — <code>(room_id, status, created_at DESC)</code> — làm biến mất hoàn toàn bước <code>USE TEMP B-TREE FOR ORDER BY</code>; CSDL nhảy thẳng vào 20 dòng mới nhất rồi dừng ngay. Trên chính bộ 250.000 dòng lệch và đúng tải <code>80 RPS</code>, <code>p95</code> tụt <strong>95&times;</strong> từ <code>60,89 ms &rarr; 0,64 ms</code> (<code>p99 = 0,67 ms</code>) &rArr; <strong><code>PASS</code></strong>!</li>
</ol>

<p>Trên cụm PostgreSQL staging thật (dùng <code>cong-cu/pg-tam.mjs</code> bạn đã dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>, hoặc PostgreSQL trên máy bạn), bạn kiểm tra đúng cơ chế lật kế hoạch và độ trúng bộ đệm bằng <code>EXPLAIN (ANALYZE, BUFFERS)</code> cùng bảng thống kê <code>pg_stats</code> <em>(đoạn SQL PostgreSQL dưới đây không chạy trực tiếp trong bài — cần một cụm PostgreSQL đang bật; hành vi lật kế hoạch theo chi phí và tác động độ trễ trước/sau tương đương đã chạy thật ở Demo 2 phía trên)</em>:</p>

<pre><code class="language-sql"><span class="tok-comment">-- Chạy trên cụm PostgreSQL staging của bạn (cần cong-cu/pg-tam.mjs dựng ở Bài 0.3)</span>
<span class="tok-comment">-- 1. Xem độ lệch phân bố thật trong pg_stats (giá trị phổ biến nhất &amp; tần suất)</span>
SELECT attname, n_distinct, most_common_vals, most_common_freqs
FROM pg_stats
WHERE tablename = &#39;bookings&#39; AND attname IN (&#39;room_id&#39;, &#39;status&#39;);

<span class="tok-comment">-- 2. So sánh kế hoạch và số trang đọc RAM/đĩa (BUFFERS) TRƯỚC vs SAU khi thêm index tổ hợp</span>
EXPLAIN (ANALYZE, BUFFERS)
SELECT b.id, b.student_code, b.created_at, r.campus
FROM bookings b
JOIN rooms r ON r.id = b.room_id
WHERE b.room_id = 1 AND b.status = &#39;confirmed&#39;
ORDER BY b.created_at DESC
LIMIT 20;

<span class="tok-comment">-- 3. Tạo chỉ mục tổ hợp (trên production đang chạy phải dùng CREATE INDEX CONCURRENTLY để không khoá ghi)</span>
CREATE INDEX idx_bookings_room_status_created
  ON bookings (room_id, status, created_at DESC);
ANALYZE bookings;</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gieo dữ liệu staging phân bố đều hoặc quên chạy <code>ANALYZE</code> sau khi nạp dữ liệu lớn.</strong> Hai lỗi kinh điển khiến staging nói dối: (1) gieo 250.000 dòng bằng công thức chia đều <code>i % 50</code> sẽ che sạch các nút thắt khoá nóng và độ lệch dữ liệu gặp phải ngày đầu trên production (như Pha 2 so với Pha 3 vừa chứng minh); (2) nạp hàng loạt vào bảng rồi bắn tải ngay mà quên chạy <code>ANALYZE</code> khiến PostgreSQL — dù vẫn biết kích thước tệp vật lý của bảng — lại thiếu thống kê cột/độ lệch (<code>pg_stats</code>) nên ước lượng số dòng khớp sai và chọn kế hoạch kém tối ưu cho tới khi <code>autoanalyze</code> chạy nền cập nhật lại thống kê rồi tự đổi kế hoạch giữa các lần đo. Luôn gieo dữ liệu tổng hợp theo độ lệch giống thật (không chép PII thô!) và chủ động chạy <code>ANALYZE</code> trước khi bấm giờ.</p></div>

<h3>4. Demo 3: Mạng giữa máy phát tải và mục tiêu — vì sao đo qua <code>127.0.0.1</code> khác xa Internet</h3>
<p>Hãy tưởng tượng bạn thử năng lực giao hàng của một tiệm cơm bằng cách đứng sát quầy bếp nhận hộp (0 giây đi đường) rồi kết luận: <em>"5 giây một đơn — thừa sức phục vụ 500 khách mỗi giờ!"</em> Thực tế khách ở cách 5 km qua ba ngã tư đèn đỏ (<strong>RTT — Round-Trip Time</strong>, thời gian khứ hồi gói tin qua mạng). Tài xế mất nhiều phút ngoài đường nên tại cùng một thời điểm, tiệm cần nhiều hộp giữ nhiệt và nhiều xe đang chạy ngoài phố hơn hẳn con số bạn thấy ở quầy bếp. Tệ hơn, nếu mỗi món phụ lại đi một chuyến xe riêng thay vì gom chung một túi (tắt <strong>HTTP keep-alive</strong>), cổng tiệm kẹt cứng xe ra vào ngay cả khi bếp vẫn rảnh tay!</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-4-5-keepalive-pool">Networking for Developers 4.5 — Keep-alive, pool kết nối và timeout trong code của bạn</a> và <a href="/courses/nginx/learn?lessonSlug=nginx-9-1-khoi-upstream">Nginx 9.1 — Khối upstream và bốn cách chọn máy</a>: hai bài đó đã giải thích bắt tay TCP, cơ chế tái sử dụng kết nối keep-alive và pool upstream của Nginx. Ở đây ta đi sâu vào <strong>tác động của đường mạng giữa máy phát tải và mục tiêu lên con số load test — đặc biệt là độ trễ, số kết nối mở đồng thời và giới hạn của chính máy phát tải.</strong></p></div>

<p>Vị trí bạn đặt máy phát tải quyết định chính xác những gì bạn ĐO ĐƯỢC và những gì bạn BỎ SÓT:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Vị trí 1</span><span class="lz-t">Cùng mạng LAN / cùng VPC (~0,3–2 ms RTT)</span><span class="lz-d">Đo sạch nhất năng lực thuần của API + CSDL, không tốn phí băng thông ra ngoài và không đụng WAF. <strong>Điểm mù:</strong> bỏ qua RTT đường dài, chi phí TLS biên và lượng kết nối mở đồng thời tăng mạnh do khách mạng chậm.</span></div>
<div class="lz-step"><span class="lz-k">Vị trí 2</span><span class="lz-t">Đi qua Reverse Proxy Staging (Nginx + TLS)</span><span class="lz-d">Bắt được lỗi cấu hình proxy — quên bật <code>keepalive</code> lên upstream, buffer nhỏ, timeout lệch tầng hoặc nuốt header cache (như lỗi Nginx nuốt <code>Cache-Control</code> của Next.js trên cuongthai.com).</span></div>
<div class="lz-step"><span class="lz-k">Vị trí 3</span><span class="lz-t">Từ mạng ngoài / đa vùng WAN (~30–120 ms RTT)</span><span class="lz-d">Đo sát nhất đường đi người dùng thật (DNS, TLS, CDN, nhà mạng). <strong>Đánh đổi:</strong> số đo nhiễu hơn do mạng Internet, tốn phí băng thông cloud và dễ kích hoạt chống DDoS của Cloudflare/WAF nếu chưa xin phép (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>).</span></div>
</div>

<p>Có một hệ quả cực kỳ tinh vi của độ trễ mạng RTT mà ngay cả lập trình viên đi làm 1–2 năm cũng hay bỏ sót — và nó đến thẳng từ <strong>định luật Little</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Bài 1.2</a>): <code>L = &lambda; &times; W</code>. Ngay cả khi CPU server vẫn chỉ làm đúng 5 ms, việc request đi qua mạng có <strong>RTT 30 ms</strong> (như sinh viên ở Việt Nam gọi VPS đặt tại Singapore) khiến mỗi request giữ mở kết nối lâu gấp <strong>~6&times;</strong> — kéo theo số kết nối đang mở đồng thời <code>L</code> tăng tương ứng! Và nếu HTTP <code>keep-alive</code> vô tình bị tắt (ở client hoặc giữa Nginx với Express), mỗi request lại phải trả thêm một vòng bắt tay TCP mới và thải ra hàng trăm socket nằm chờ ở trạng thái <code>TIME_WAIT</code> cho tới khi máy phát tải hoặc proxy cạn sạch cổng tạm (<em>ephemeral ports</em>).</p>

<p>Hãy đo thật điều này trong <code>chay/perf-2-5-moi-truong/03-mang-rtt-va-keepalive.mjs</code>. Ta bật một server API LabFlow cục bộ (<code>127.0.0.1:19744</code>, xử lý cố định <code>5 ms</code>) cùng một TCP delay proxy viết bằng <code>node:net</code> (<code>127.0.0.1:19745</code>) chèn đúng <code>15 ms</code> trễ mỗi chiều (tạo thành <strong>~30 ms RTT</strong>). Sau đó ta bắn cùng một tải Mở (<code>120 RPS &times; 2,0 giây = 240 request</code>) qua bốn kịch bản:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-2-5-moi-truong/03-mang-rtt-va-keepalive.mjs (TCP delay proxy cục bộ mô phỏng RTT WAN ~30ms)</span>
const ONE_WAY_DELAY_MS = 15; <span class="tok-comment">// 15ms đi + 15ms về = ~30ms RTT</span>
<span class="tok-comment">// Kịch bản A: Bắn thẳng 127.0.0.1:19744 (RTT ~0ms,  Keep-Alive BẬT)</span>
<span class="tok-comment">// Kịch bản B: Đi qua proxy       :19745 (RTT ~30ms, Keep-Alive BẬT)</span>
<span class="tok-comment">// Kịch bản C: Đi qua proxy       :19745 (RTT ~30ms, Keep-Alive TẮT -&gt; mỗi request 1 socket TCP mới)</span>
<span class="tok-comment">// Kịch bản D: Sửa — bật lại Keep-Alive trên đúng đường proxy RTT ~30ms</span></code></pre>

<p>Chạy Demo 3 ngay trên máy bạn:</p>
<pre><code class="language-bash">node chay/perf-2-5-moi-truong/03-mang-rtt-va-keepalive.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v26.8.1, API ở <code>127.0.0.1:19744</code>, delay proxy ở <code>127.0.0.1:19745</code>, tải Mở 120 RPS &times; 2,0 giây = 240 request mỗi kịch bản, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | API=127.0.0.1:19744 (~5ms work), Proxy=127.0.0.1:19745 (+15ms/way =&gt; ~30ms RTT)
Open load: 120 RPS x 2.0s = 240 reqs per case | Single run (numbers on your machine will differ)

A. Direct 127.0.0.1 (RTT ~0ms,  Keep-Alive ON)  | p50=6.8ms | p95=7.8ms | p99=9.1ms | peak_in_flight=2 (Little~0.8) | new_tcp=2 | err=0.0% | done=120.1 RPS
B. Via WAN proxy    (RTT ~30ms, Keep-Alive ON)  | p50=37.3ms | p95=39.3ms | p99=53.5ms | peak_in_flight=7 (Little~4.5) | new_tcp=7 | err=0.0% | done=118.2 RPS
C. Via WAN proxy    (RTT ~30ms, Keep-Alive OFF) | p50=54.9ms | p95=63.8ms | p99=72.2ms | peak_in_flight=9 (Little~6.8) | new_tcp=241 | err=0.0% | done=117.5 RPS
D. Fix: WAN proxy   (RTT ~30ms, Keep-Alive ON)  | p50=37.0ms | p95=39.6ms | p99=55.3ms | peak_in_flight=8 (Little~4.6) | new_tcp=8 | err=0.0% | done=118.2 RPS</div>

<p>Mổ xẻ trọn ba bài học nằm gọn trong bốn dòng output đó:</p>
<ol>
<li><strong>Kịch bản A &rarr; B (RTT không chỉ tăng độ trễ, mà còn nhân số kết nối đồng thời):</strong> Server vẫn chỉ làm đúng <code>5 ms</code> xử lý nghiệp vụ, nhưng thêm <code>~30 ms</code> RTT làm <code>p50</code> nhảy từ <code>6,8 ms &rarr; 37,3 ms</code> (<code>+30,5 ms</code>) và đẩy <code>peak_in_flight</code> tăng <strong>3,5&times;</strong> (từ <code>2 &rarr; 7</code>, khớp sát định luật Little: <code>120 &times; 0,037 &approx; 4,5</code> request đồng thời trung bình). Nhân lên quy mô 2.000 RPS trên mạng 4G (<code>150 ms</code> RTT) với khách đọc chậm: tầng Nginx/Tomcat/Node của bạn đột nhiên phải giữ hàng trăm socket mở cùng lúc — thứ mà bài đo trên <code>127.0.0.1</code> không bao giờ làm lộ!</li>
<li><strong>Kịch bản B &rarr; C (Tắt Keep-Alive thổi phồng chi phí TCP):</strong> Khi <code>Keep-Alive OFF</code>, mỗi request đều mở một kết nối TCP hoàn toàn mới qua đường mạng trễ (<code>new_tcp</code> vọt từ <strong><code>7 &rarr; 241</code></strong> — gồm 240 request tải cộng 1 lệnh đọc <code>/admin/stats</code> cuối lượt). Vòng bắt tay dư đó kéo <code>p95</code> tăng từ <code>39,3 ms &rarr; 63,8 ms</code> (<code>p99</code> lên <code>72,2 ms</code>), đẩy số kết nối đồng thời tăng tiếp (<code>peak_in_flight = 9</code>), và xả hàng trăm socket ngắn hạn vào trạng thái <code>TIME_WAIT</code>. Trên HTTPS thật, tắt keep-alive còn nặng nề hơn nhiều vì mỗi request phải trả thêm trọn một vòng bắt tay mã hoá TLS!</li>
<li><strong>Kịch bản C &rarr; D (Đo trước &rarr; Sửa &rarr; Đo lại):</strong> Bật lại <code>Keep-Alive ON</code> trên đúng đường mạng 30 ms giúp số kết nối TCP mới giảm ngay <strong>30&times;</strong> (<code>241 &rarr; 8</code>) và kéo <code>p95</code> từ <code>63,8 ms &rarr; 39,6 ms</code>.</li>
</ol>

<p>Hãy luôn cảnh giác với <strong>giới hạn của chính máy phát tải và bốn nút thắt mạng ẩn</strong> nằm giữa máy phát tải và hệ thống mục tiêu. Lưu ý rằng ở cả Demo 1–3 chạy trên <code>127.0.0.1</code> trong bài này, dù server chạy ở tiến trình hệ điều hành riêng, máy phát tải và mục tiêu <strong>vẫn dùng chung một máy vật lý (chung CPU)</strong> — chấp nhận được cho demo nhỏ trên laptop, nhưng cấm dùng để đo dung lượng thật. Khi đo nghiêm túc, phải đặt máy phát tải ở máy riêng và <strong>luôn kiểm CPU máy phát tải dưới ~70% trong lúc đo</strong>: nếu máy phát tải tự bão hoà, nó bắn chậm nhịp so với lịch và làm sai lệch số đo kiểu <strong>coordinated omission</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a>), khiến báo cáo đổ lỗi oan cho server mục tiêu (ta sẽ học kỹ cách chạy phân tán máy phát tải ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-6-phan-tan">Bài 4.6</a> và tinh chỉnh proxy ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-4-mang-nginx">Bài 10.4</a>):</p>
<table>
<thead>
<tr><th>Nút thắt mạng / máy phát</th><th>Phép ước lượng nhẩm (back-of-the-envelope)</th><th>Triệu chứng trong kết quả đo</th></tr>
</thead>
<tbody>
<tr><td><strong>Bão hoà CPU máy phát tải</strong></td><td>Giữ CPU máy phát tải <code>&lt; ~70%</code> và tách máy riêng khỏi mục tiêu; vượt ngưỡng này, bộ định giờ và socket phía client bị nghẽn (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-6-phan-tan">Bài 4.6</a>).</td><td>RPS bắn ra hụt dưới mục tiêu và độ trễ méo theo kiểu coordinated omission dù CPU server mục tiêu vẫn rảnh.</td></tr>
<tr><td><strong>Băng thông card mạng (NIC)</strong></td><td>Giả sử một endpoint trả <code>120 KB</code> JSON chưa nén ở <code>1.000 RPS</code>: <code>120 KB &times; 1.000 = 120 MB/s &approx; 960 Mbps</code> &rArr; bão hoà card mạng <code>1 Gbps</code> của VPS trước khi CPU API chạm 40%!</td><td>RPS đứng phẳng lỳ ở một mức trần trong khi CPU và CSDL của server vẫn rất rảnh.</td></tr>
<tr><td><strong>Cạn cổng tạm (Ephemeral ports)</strong></td><td>Khi tắt keep-alive, Linux có khoảng 28.000–32.000 cổng tạm và <code>TIME_WAIT</code> giữ khoảng 60 giây &rArr; vượt ~450–500 kết nối mới/giây tới cùng một IP:cổng là máy phát tải hết cổng.</td><td>Máy phát tải báo lỗi kết nối <code>EADDRNOTAVAIL</code> tăng đột biến.</td></tr>
<tr><td><strong>NAT Gateway / bảng conntrack</strong></td><td>Máy phát tải đi qua NAT Gateway hoặc router nhỏ mở hàng chục nghìn luồng theo dõi kết nối.</td><td>Rớt gói tin và độ trễ <code>p99</code> giật theo từng bậc 1–3 giây do truyền lại gói TCP.</td></tr>
<tr><td><strong>Đi tắt qua mặt Cloudflare / Nginx</strong></td><td>Bắn thẳng <code>http://app:3000</code> thay vì đi qua Nginx + TLS.</td><td>Bỏ lọt chi phí CPU của TLS, lỗi quên keepalive upstream, timeout lệch tầng (ví dụ ngưỡng mặc định 125 giây gây lỗi <code>524</code> của Cloudflare) và lỗi proxy ghi đè header.</td></tr>
</tbody>
</table>

<h3>5. Giới hạn của staging — và khi nào đo trên production có kiểm soát</h3>
<p>Dù bạn làm parity kỷ luật tới đâu, staging vẫn có <strong>bốn giới hạn cứng</strong> không bao giờ chép giống 100% được:</p>
<ol>
<li><strong>Chi phí hạ tầng:</strong> Đội nhỏ hay startup không thể trả tiền nuôi 24/7 một cụm máy phụ to bằng 100% production chỉ để load test mỗi tuần một lần. <em>Giải pháp thực tế:</em> dựng <strong>môi trường hiệu năng tạm thời (ephemeral performance environment)</strong> bằng mã hạ tầng IaC (sẽ học kỹ ở <a href="/courses/infrastructure-as-code">Infrastructure as Code</a>) trong 2 tiếng, gieo dữ liệu tổng hợp có độ lệch, chạy bài đo, lưu kết quả rồi huỷ — chỉ trả đúng 2 tiếng tiền máy.</li>
<li><strong>Lưu lượng đời thật hỗn loạn:</strong> Người dùng thật vào từ sóng 3G/4G chập chờn, điện thoại cũ, bot quét dữ liệu hung hãn, và những cơn bùng nổ bất ngờ từ bài đăng lan truyền mà không kịch bản viết tay nào dự đoán hết được.</li>
<li><strong>Hệ sinh thái bên thứ ba:</strong> Bộ đệm biên CDN toàn cầu, DNS của các nhà mạng thật, và cổng thanh toán/email bên ngoài phản ứng khác hẳn stub nội bộ khi có tải thật.</li>
<li><strong>Trạng thái CSDL lâu năm:</strong> Sau nhiều tháng ghi xoá thật, bảng và index production bị phình (MVCC dead tuple), bộ đệm nóng/nguội phức tạp và các chu kỳ autovacuum chạy xen kẽ.</li>
</ol>

<p>Vậy <strong>khi nào được phép đo trên production</strong>? Tuyệt đối không dùng để thay thế staging, và không bao giờ bắn mù. Chỉ làm khi staging đã vượt qua toàn bộ cổng kiểm <em>và</em> bạn cần kiểm chứng thứ staging không tái hiện nổi (mạng người dùng toàn cầu thật, trạng thái CSDL lâu năm, đường CDN/edge thật, hoặc diễn tập sức chịu tải trước sự kiện lớn). Mọi ranh giới pháp lý và an toàn từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a> vẫn luôn có hiệu lực tuyệt đối.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-3-feature-flag">Debug có phương pháp 10.3 — Feature flag, công tắc ngắt, canary và rollback</a>: bài đó đã giới thiệu cờ tính năng, đẩy theo tỉ lệ phần trăm và quay lui tức thì để bảo vệ tính đúng đắn chức năng. Ở đây ta áp dụng chính các cơ chế đó làm <strong>bậc thang kỹ thuật đo hiệu năng trên production có kiểm soát</strong>, xếp từ rủi ro thấp nhất tới cao nhất.</p></div>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Quan sát thụ động &amp; RUM (0 tải thêm — LUÔN bắt đầu ở đây)</div><div class="lz-nsub">Đọc trực tiếp <code>p50/p95/p99</code>, tỉ lệ lỗi và độ bão hoà từ Prometheus/log Nginx kèm <strong>RUM</strong> (Real User Monitoring — đo từ trình duyệt người dùng thật, xem <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-2-lab-field">Bài 11.2</a>) và profiling liên tục chi phí thấp (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-4-continuous">Bài 12.4</a>). Không gây bất kỳ rủi ro nào cho khách.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">So sánh hiệu năng Canary (1% &rarr; 5% &rarr; 25% lưu lượng thật)</div><div class="lz-nsub">Chuyển một lát cắt nhỏ lưu lượng thật vào một container chạy bản dựng mới trong khi các container còn lại giữ bản cũ (baseline). So song song <code>p95/p99</code>, CPU, RAM và lỗi trên <em>đúng cùng khung giờ</em>; tự động rút về bản cũ nếu Canary vượt SLO. <strong>Lưu ý cỡ mẫu:</strong> ở 1% lưu lượng, nhiều dịch vụ có quá ít mẫu nên <code>p99</code> rất nhiễu — canary 1% chủ yếu để phát hiện lỗi sập/5xx và thoái lui lớn; muốn so <code>p95/p99</code> chắc chắn cần tích đủ mẫu (vài nghìn request mỗi nhánh) hoặc tăng dần tỉ lệ lên 5%–25%.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Shadow Traffic / Traffic Mirroring (Nhân bản ngầm lưu lượng CHỈ ĐỌC)</div><div class="lz-nsub">Cấu hình reverse proxy (như module <code>ngx_http_mirror_module</code> của Nginx) nhân bản bất đồng bộ một phần request <strong>chỉ đọc (<code>GET</code>/<code>HEAD</code>)</strong> từ production sang cụm thử nghiệm chạy song song. Người dùng thật chỉ nhận phản hồi từ production; phản hồi cụm shadow bị bỏ đi sau khi ghi lại độ trễ và mã trạng thái. <strong>Tuyệt đối không</strong> nhân bản <code>POST/PUT/DELETE</code> lên CSDL chung hoặc cổng thanh toán/email thật!</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Tải tổng hợp có kiểm soát / Game Day trên Production (Rủi ro cao nhất — phương án cuối)</div><div class="lz-nsub">Bơm tải giả từng nấc nhỏ vào giờ thấp điểm (ví dụ 02:00 sáng) khi đã có duyệt bằng văn bản, kỹ sư trực sự cố (on-call) nhìn trực tiếp dashboard, tài khoản test gắn nhãn cách ly <code>is_synthetic=true</code> (lọc khỏi doanh thu/analytics), đã bọc hộp cát bên thứ ba, và có nút dừng tự động ngoài băng.</div></div></div>
</div>

<p>Dưới đây là đoạn cấu hình <strong>Nginx nhân bản lưu lượng chỉ-đọc (read-only shadow mirroring)</strong> gọn và an toàn, chặn cứng mọi phương thức ghi <em>(cấu hình Nginx này không chạy trực tiếp trong bài vì máy soạn không cài Nginx; bạn có thể thử trong lab Docker Compose đã dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>)</em>:</p>

<pre><code class="language-nginx"><span class="tok-comment"># Nhân bản lưu lượng ngầm CHỈ ĐỌC an toàn trong Nginx (cấm nhân bản POST/PUT/DELETE khi chưa cô lập DB/bên thứ ba)</span>
location /api/rooms {
    <span class="tok-comment"># Người dùng thật luôn nhận phản hồi từ production_upstream</span>
    proxy_pass http://production_upstream;

    <span class="tok-comment"># Bắn bản sao bất đồng bộ sang location nội bộ shadow</span>
    mirror /_shadow_rooms;
    mirror_request_body off;
}

location = /_shadow_rooms {
    internal;
    <span class="tok-comment"># Chốt an toàn cứng: bỏ qua mọi phương thức không phải GET hoặc HEAD</span>
    if ($request_method !~ ^(GET|HEAD)$) {
        return 204;
    }
    proxy_pass http://shadow_candidate_upstream$request_uri;
    proxy_connect_timeout 500ms;
    proxy_read_timeout 2s;
}</code></pre>

<p><strong>Sáu chốt kiểm bắt buộc trước MỌI phép thử có kiểm soát trên production:</strong> (1) Staging đã vượt qua đúng bài test đó; (2) Thông báo trước và có người trực theo dõi dashboard trực tiếp; (3) Chọn giờ thấp điểm (trừ RUM thụ động và canary lát nhỏ); (4) Dữ liệu/tài khoản test gắn nhãn cách ly, loại khỏi doanh thu và thống kê; (5) Tuyệt đối không chạm cổng thanh toán, SMS, email hay bucket R2/S3 thật (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>); (6) Nút dừng tự động + thủ công đã kiểm thử trước cùng kịch bản dọn dữ liệu test ngay sau khi xong.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bật <code>mirror</code> cho cả <code>POST</code>/<code>PUT</code>/<code>DELETE</code> hoặc quên cô lập tác dụng phụ của cụm shadow.</strong> Đặt lệnh Nginx <code>mirror</code> ngay ở <code>location /</code> sẽ nhân bản <em>mọi</em> đơn hàng, lượt đặt phòng, yêu cầu đặt lại mật khẩu và webhook! Nếu cụm shadow trỏ chung CSDL hoặc dùng chung khoá email/thanh toán production, mỗi khách thật sẽ bị đặt phòng hai lần, trừ tiền hai lần và nhận hai email. Luôn khoá cứng shadow ở các route <code>GET</code>/<code>HEAD</code> không đổi trạng thái, hoặc chạy cụm shadow trên một bản sao CSDL cô lập 100% với mọi dịch vụ ngoài đã chặn bằng stub.</p></div>

<h3>6. Tình huống "Nếu… thì sao?", sự cố thật và góc kẻ xấu</h3>

<h4>Ba tình huống "Nếu… thì sao?" hay gặp hằng ngày</h4>
<ol>
<li><strong>Nếu đồ án nhóm hoặc dự án cá nhân chỉ đủ tiền thuê MỘT VPS duy nhất — không có server staging cố định?</strong> Đừng đo mù thẳng lên production. Bạn có hai cách làm sạch: (a) thuê một <strong>VPS tạm thời theo giờ</strong> trong 2–3 tiếng (chỉ tốn vài chục nghìn đồng), triển khai đúng tệp Docker Compose và bộ dữ liệu lệch tổng hợp, chạy load test, xuất báo cáo rồi xoá VPS; hoặc (b) chạy hệ thống mục tiêu trong Docker trên một máy riêng nhưng khoá chặt <code>cpus</code> và <code>mem_limit</code> đúng bằng thông số VPS thật (xem <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>), và ghi minh bạch các sai khác còn lại (như tốc độ SSD cục bộ và RTT LAN) vào Biên bản lần đo.</li>
<li><strong>Nếu dữ liệu production chứa thông tin cá nhân (PII: email, SĐT, CCCD, mật khẩu băm) nên không được phép chép sang staging?</strong> <em>Tuyệt đối không</em> chép bản dump PII thật về staging hay máy cá nhân. Thay vào đó, chỉ trích xuất <strong>phân bố thống kê tổng hợp</strong> (số dòng, tỉ lệ phòng hot kiểu Zipfian, tỉ lệ từng <code>status</code> từ <code>pg_stats</code>) đưa vào script sinh dữ liệu tổng hợp (như Demo 2), hoặc chạy đường ống <strong>ẩn danh hoá/che dữ liệu (anonymization/masking)</strong> tự động thay sạch mọi cột cá nhân trước khi dữ liệu rời ranh giới production.</li>
<li><strong>Nếu staging báo <code>p95 = 25 ms</code> còn production thật chạy <code>p95 = 180 ms</code> — bạn kiểm tra gì theo thứ tự?</strong> Đi theo quy trình khoanh vùng 5 bước thay vì đoán mò:</li>
</ol>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">So SHA ảnh &amp; Diff cấu hình</span><span class="lz-d">Chắc chắn cả hai chạy đúng cùng mã băm ảnh Docker, <code>NODE_ENV</code>, mức log, mức nén gzip và cỡ DB pool (Demo 1).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">So Plan SQL &amp; Buffers</span><span class="lz-d">Chạy <code>EXPLAIN (ANALYZE, BUFFERS)</code> cho câu SQL chậm với đúng tham số nóng trên production; soi lật kế hoạch và <code>shared read</code> từ đĩa (Demo 2).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Tách mạng &amp; Proxy</span><span class="lz-d">So <code>$request_time</code> với <code>$upstream_response_time</code> trên Nginx, kiểm chặng TLS/Cloudflare và <code>keepalive</code> upstream (Demo 3).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">So tỉ lệ trúng Cache</span><span class="lz-d">Kiểm tỉ lệ trúng Redis và header <code>cf-cache-status</code> của Cloudflare — staging hay trúng cache giả 99% vì lặp lại ít ID test (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-3-kich-ban">Bài 2.3</a>).</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">So nhiễu máy chủ &amp; tài nguyên</span><span class="lz-d">Kiểm tra bóp CPU container (throttling), RAM/swap, cron job/sao lưu chạy chồng và hàng xóm dùng chung VPS (Chương 10).</span></div>
</div>

<h4>Sự cố thật (nguồn chính thống đã kiểm)</h4>
<ul>
<li><strong>GitLab.com (31/01/2017 — <a href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">Postmortem của GitLab</a>):</strong> Khi xử lý sự cố trễ nhân bản CSDL do tải spam, kỹ sư xoá nhầm thư mục dữ liệu trên máy chủ <em>chính</em> production vì tưởng nhầm là máy phụ. Đáng sợ hơn, các bản sao lưu <code>pg_dump</code> định kỳ trước đó đều hỏng im lặng chỉ vì <strong>lệch phiên bản PostgreSQL</strong> (còn email báo lỗi lại bị chặn), buộc đội vận hành phải phục hồi từ một bản chụp LVM vốn tạo cho môi trường <strong>staging</strong> — mất khoảng sáu giờ dữ liệu thật. <em>Bài học cho môi trường test:</em> không để lệch phiên bản giữa các môi trường và bản sao lưu, đồng thời tách biệt rạch ròi quyền truy cập lẫn nhãn cảnh báo giữa terminal staging và production.</li>
<li><strong>AWS us-east-1 (07/12/2021 — <a href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">Postmortem của AWS</a>):</strong> Một thao tác tự động tăng dung lượng dịch vụ trên mạng chính đã kích hoạt hành vi bất thường đồng loạt ở rất nhiều client trong mạng nội bộ, làm nghẽn thiết bị mạng nối giữa hai mạng. <em>Suy luận rút ra của bài cho việc đo tải:</em> dù báo cáo sự cố của AWS chỉ mô tả sự cố production chứ không nói về thiết kế staging, nó cho thấy những lỗi chỉ bộc lộ ở quy mô client lớn cần được kiểm thử ở quy mô client và đường mạng tương đương.</li>
<li>Hai bài học vận hành: Chạy dev/test cục bộ nhưng dùng khoá Cloudflare R2 và email thật làm lọt <strong>tệp rác</strong> lên bucket production và bắn hàng chục thư trả về tới địa chỉ giả; một lần khác, lệch nền ảnh Docker (Alpine/musl vs glibc) khiến API chết <code>502</code> ~7 phút dù build xanh. <em>Bài học:</em> tự động bật hộp cát lưu trữ/email ngoài production và kiểm chạy thật đúng ảnh container trước khi đẩy.</li>
</ul>

<h4>Góc kẻ xấu: vì sao hacker cực thích săn môi trường staging của bạn</h4>
<p>Kẻ tấn công thường xuyên dò tìm <code>staging.tenmien.com</code>, <code>test.tenmien.com</code> hay <code>perf.tenmien.com</code> qua nhật ký minh bạch chứng chỉ SSL (Certificate Transparency) và danh sách tên miền con phổ biến. Vì sao? Bởi nhiều đội tự nới lỏng bảo mật trên staging để "load test cho tiện": tắt rate-limit và WAF, để mật khẩu yếu, mở công khai cổng Grafana/Prometheus/PostgreSQL ra Internet, và tệ nhất là <strong>chép nguyên cơ sở dữ liệu khách hàng thật chưa ẩn danh từ production sang staging</strong> (hoặc copy nhầm khoá API thật vào <code>.env</code> staging). Đánh thẳng vào staging dễ hơn đánh production gấp nhiều lần nhưng vẫn gom trọn dữ liệu thật hoặc chìa khoá production!</p>
<p><strong>Cách phòng thủ:</strong> (1) Đặt toàn bộ staging sau VPN, Cloudflare Access hoặc danh sách IP được phép (xem <a href="/courses/web-security">Web Security</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-3-cong-mo-ra-internet">Deploy lên VPS 12.3 — Cổng mở ra Internet</a>); (2) Tuyệt đối không nạp PII thật vào staging — hãy dùng dữ liệu tổng hợp hoặc đã ẩn danh; (3) Tách biệt hoàn toàn mọi khoá bí mật và bật hộp cát cứng cho thanh toán, email, LLM và R2/S3; (4) Không bao giờ để mở header vượt rào kiểu <code>X-Bypass-Auth</code> hay <code>X-Skip-RateLimit</code> ra mạng công cộng (sẽ học sâu về phòng thủ lưu lượng ở <a href="/courses/ddos-protection">DDoS Protection</a>).</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Dựng một lần, thăng cấp bằng mã băm (Build once, promote by digest):</strong> CI chỉ build một ảnh container duy nhất cho mỗi commit SHA, chạy smoke test, đẩy đúng mã băm đó lên staging để load test, rồi đưa <em>chính mã băm đó</em> lên production — không bao giờ build lại ảnh mới cho production.</li>
<li><strong>Bảng kiểm tương đương môi trường (Environment Parity Checklist) trong mọi kế hoạch load test:</strong> Trước khi Tech Lead duyệt kế hoạch đo, kỹ sư điền một bảng ngắn: mã SHA ảnh, bảng diff cấu hình staging vs prod, số dòng &amp; độ lệch dữ liệu, tỉ lệ phần cứng (vd 1:2), vị trí máy phát tải/RTT, và những điểm mù staging không phủ được.</li>
<li><strong>Môi trường hiệu năng tạm thời (Ephemeral performance environments):</strong> Thay vì trả tiền nuôi cụm staging cỡ lớn suốt 30 ngày, đội hạ tầng dùng IaC (Terraform/Helm) bật cụm đo theo yêu cầu trong 2 tiếng trước đợt phát hành lớn, nạp dữ liệu tổng hợp lệch, chạy bộ kịch bản k6, xuất báo cáo Grafana rồi tự động xoá sạch.</li>
<li><strong>Cổng Canary trước khi mở 100%:</strong> Khi phát hành lên production, hệ thống đẩy 1–5% lưu lượng thật sang bản mới để bắt sớm lỗi sập và thoái lui lớn, rồi nâng tỉ lệ (hoặc chờ gom đủ vài nghìn request mỗi nhánh) để tự so <code>p95/p99</code> cùng lỗi 5xx chắc chắn với cụm bản cũ — bắt sớm các thoái lui do mạng thật, dữ liệu lệch và CSDL lâu năm mà staging bỏ sót.</li>
<li><strong>Kỷ luật quản trị dữ liệu staging:</strong> Bộ phận bảo mật cấm tuyệt đối việc chép PII thật sang staging; đội dữ liệu duy trì script làm mới định kỳ chép lược đồ + dữ liệu ẩn danh/tổng hợp đúng phân bố, kèm bước chạy <code>ANALYZE</code> ngay sau khi nạp.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>Intern / Fresher:</strong> <em>"Cùng một mã nguồn nhưng API chạy 20 ms trên staging, lên production lại chậm 800 ms. Bạn nghi ngờ những khác biệt môi trường nào đầu tiên?"</em>
  <ul>
  <li><strong>Câu trả lời mẫu ngắn:</strong> Em kiểm theo 5 lớp: (1) lệch cấu hình (<code>NODE_ENV</code>, mức log <code>debug</code>, mức nén gzip, cỡ connection pool), (2) cỡ bảng và độ lệch dữ liệu làm CSDL chọn kế hoạch thực thi khác hoặc phải đọc đĩa thay vì trúng RAM, (3) đường mạng RTT + tầng reverse proxy/TLS/CDN và việc có bật keep-alive hay không, (4) tỉ lệ trúng cache khác nhau (staging hay lặp lại ít ID nên trúng cache ảo), và (5) giới hạn phần cứng/nhiễu nền (bóp CPU container, swap, cron job, sao lưu).</li>
  <li><strong>Câu hỏi đào sâu ("Vì sao?"):</strong> <em>"Làm sao trong 2 phút bạn tách được phần 780 ms chậm thêm là do mạng/proxy hay do bên trong API + CSDL?"</em> &rarr; So sánh <code>$request_time</code> (tổng từ lúc nhận request tới khi gửi xong cho client) với <code>$upstream_response_time</code> (chỉ riêng thời gian API + CSDL) trong log Nginx, hoặc đối chiếu độ trễ phía client với histogram phía server.</li>
  <li><strong>Lỗi trả lời hay gặp:</strong> Chỉ trả lời chung chung <em>"chắc do production đông người dùng hơn"</em> mà không tách bạch cấu hình, kế hoạch truy vấn CSDL và đường mạng.</li>
  </ul>
</li>
<li><strong>Junior:</strong> <em>"Đội mình đã đánh index cho cả cột <code>room_id</code> lẫn <code>status</code> rồi, staging 500 dòng chạy 2 ms rất mượt. Tại sao lên production 300.000 dòng cùng câu SQL đó lại nhảy lên 80 ms?"</em>
  <ul>
  <li><strong>Câu trả lời mẫu ngắn:</strong> CSDL dùng bộ tối ưu theo chi phí dựa vào cỡ bảng và độ lệch giá trị. Ở staging 500 dòng phân bố đều (hay thậm chí 250.000 dòng chia đều), đọc vài dòng tới vài nghìn dòng rồi sắp xếp bằng cây tạm B-tree vẫn rất nhanh. Lên production 300.000 dòng bị lệch (một phòng hot + 90% trạng thái <code>confirmed</code>), ngay cả khi kế hoạch của cặp nóng vẫn giữ nguyên cùng một index đơn cột, chi phí thực thi thực tế vẫn bùng nổ vì phải đọc và sắp xếp hơn 100.000 dòng chỉ để lấy <code>LIMIT 20</code> (trong khi các cặp giá trị hiếm hơn có thể lật sang index khác). Cách sửa là chạy <code>EXPLAIN (ANALYZE, BUFFERS)</code> trên bộ dữ liệu lệch giống thật rồi tạo chỉ mục tổ hợp phủ cả hai cột lọc và cột <code>ORDER BY</code>.</li>
  <li><strong>Câu hỏi đào sâu ("Vì sao?"):</strong> <em>"Vì sao thêm nhiều index đơn cột không giải quyết được, và quên chạy <code>ANALYZE</code> sau khi gieo dữ liệu staging gây ra chuyện gì?"</em> &rarr; Index đơn cột không khử được bước sắp xếp tạm <code>ORDER BY ... LIMIT</code> trên tập lớn; quên <code>ANALYZE</code> khiến thống kê cũ làm planner ước lượng sai số dòng và chọn kế hoạch quét/join sai lầm.</li>
  <li><strong>Lỗi trả lời hay gặp:</strong> Nói <em>"bảng lớn quá thì CSDL không thèm dùng index nữa"</em> — thật ra planner chọn theo ước lượng chi phí/độ chọn lọc, và index đơn cột bị mất hiệu lực khi gặp giá trị phổ biến (skew).</li>
  </ul>
</li>
<li><strong>Mid (1–2 năm):</strong> <em>"Cụm staging của mình có phần cứng đúng bằng 1/4 production (2 vCPU so với 8 vCPU). Bạn đo được 150 RPS trên staging. Có báo cáo được với sếp là production chịu ngon 600 RPS không?"</em>
  <ul>
  <li><strong>Câu trả lời mẫu ngắn:</strong> Không được nhân tuyến tính với 4. Tăng phần cứng app lên 4&times; chỉ nhân thông lượng khi không có tài nguyên dùng chung nào tắc phía sau. Ngay khi máy chủ PostgreSQL chính, khoá dòng nóng, connection pool chung hay Redis đơn luồng chạm ngưỡng bão hoà (định luật Amdahl), thêm container app sẽ không tăng thêm RPS mà còn đẩy dài hàng đợi. Cần chỉ rõ tầng nào bão hoà trên staging, đo hoặc khoá trần tầng dùng chung riêng, và luôn giữ khoảng trống an toàn 30–40% (quy ước thực hành phổ biến — xem <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Bài 12.1</a>) thay vì nhân mò.</li>
  <li><strong>Câu hỏi đào sâu ("Vì sao?"):</strong> <em>"Nếu không đủ tiền nuôi cụm staging to bằng 100% production suốt tháng, bạn kiểm chứng mốc 600 RPS thế nào cho có trách nhiệm?"</em> &rarr; Dựng môi trường hiệu năng tạm thời bằng IaC trong 2 tiếng để đo trọn quy mô rồi xoá ngay, kết hợp kiểm tra riêng từng thành phần và chốt lần cuối bằng phát hành Canary có theo dõi trên production.</li>
  <li><strong>Lỗi trả lời hay gặp:</strong> Trả lời <em>"Được, nhân 4 rồi trừ 10% hao hụt"</em> mà không kiểm xem CSDL hay khoá chung có đang là nút thắt hay không.</li>
  </ul>
</li>
<li><strong>Senior / SRE (3+ năm):</strong> <em>"Khi nào bạn đề xuất kiểm chứng hiệu năng trực tiếp trên production thay vì chỉ tin staging, và bạn đặt những hàng rào an toàn nào?"</em>
  <ul>
  <li><strong>Câu trả lời mẫu ngắn:</strong> Chỉ làm sau khi staging đã qua hết cổng kiểm và cần xác minh những yếu tố staging không tái tạo được (mạng toàn cầu/CDN thật, bảng CSDL phình lâu năm, tương tác số lượng lớn client, hoặc diễn tập sức chịu tải trước sự kiện lớn — sẽ học sâu ở góc độ vận hành trong <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống lớn</a>). Đi đúng bậc thang rủi ro: bắt đầu từ quan sát thụ động + RUM, lên so sánh Canary 1–5%, rồi nhân bản shadow traffic chỉ-đọc (<code>GET/HEAD</code> cô lập DB/stub), và chỉ dùng tải tổng hợp giờ thấp điểm làm phương án cuối kèm phê duyệt, người trực, tài khoản gắn nhãn synthetic, hộp cát bên thứ ba và nút dừng tự động ngoài băng.</li>
  <li><strong>Câu hỏi đào sâu ("Vì sao?"):</strong> <em>"Điều gì xảy ra nếu một bạn junior cấu hình mirror luôn route <code>POST /api/orders</code> sang cụm shadow giữa giờ cao điểm?"</em> &rarr; Ghi trùng đơn hàng, trừ tiền hai lần, sai tồn kho hoặc gửi trùng email/webhook nếu cụm shadow không cô lập 100% CSDL và không chặn sạch lời gọi bên thứ ba bằng stub.</li>
  <li><strong>Lỗi trả lời hay gặp:</strong> Nhảy thẳng vào <em>"2 giờ sáng lấy k6 bắn thẳng lên production"</em> mà bỏ qua RUM thụ động, Canary, shadow chỉ-đọc và nút dừng khẩn cấp tự động.</li>
  </ul>
</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li><strong>Tái hiện Lệch cấu hình &amp; Quy mô không tuyến tính:</strong> Chạy <code>node chay/perf-2-5-moi-truong/01-cau-hinh-vs-quy-mo.mjs</code>. Ghi lại chênh lệch <code>p95</code> trước/sau giữa <code>prod-drifted</code> và <code>prod-parity</code>, đồng thời đối chiếu Phần B để thấy vì sao <code>App workers=4x</code> đứng gần như bằng <code>2x</code>. Thử tạm sửa độ trễ trong <code>runDbSlot</code> từ <code>3</code> ms xuống <code>1</code> ms (giả lập CSDL chung nhanh gấp 3) rồi chạy lại để thấy mức <code>4x</code> worker lúc này tăng trưởng được xa hơn hẳn.</li>
<li><strong>Tách riêng Cỡ bảng, Độ lệch &amp; Lật kế hoạch:</strong> Chạy <code>node chay/perf-2-5-moi-truong/02-planner-staging-vs-prod.mjs</code> (Node &gt;= 22.13, hoặc thêm cờ <code>--experimental-sqlite</code> nếu dùng Node 22.5–22.12). So ba dòng <code>Plan</code> và <code>p95</code> qua cả 4 pha: Pha 1 (400 dòng đều), Pha 2 (250.000 dòng đều), Pha 3 (250.000 dòng lệch) và Pha 4 (thêm index tổ hợp <code>idx_bookings_room_status_created</code>). Xác nhận cặp <code>(room=1, confirmed)</code> giữ <em>nguyên</em> plan ở Pha 1–3 nhưng chi phí bùng nổ do độ lệch, còn <code>(room=1, cancelled)</code> mới lật từ <code>idx_bookings_room</code> sang <code>idx_bookings_status</code>, rồi ghi lại mức giảm <code>p95</code> ở Pha 4.</li>
<li><strong>Đo RTT mạng + Keep-Alive ảnh hưởng số kết nối đồng thời:</strong> Chạy <code>node chay/perf-2-5-moi-truong/03-mang-rtt-va-keepalive.mjs</code>. Thử tạm đổi hằng số <code>ONE_WAY_DELAY_MS</code> từ <code>15</code> thành <code>40</code> (mô phỏng ~80 ms RTT) và chạy lại — kiểm chứng <code>peak_in_flight</code> tăng khớp định luật Little dù thời gian xử lý của server vẫn cố định <code>5 ms</code>, còn <code>Keep-Alive OFF</code> vẫn mở <code>new_tcp &gt;= 240</code> kết nối mới. (Đổi <code>ONE_WAY_DELAY_MS</code> về lại <code>15</code> sau khi thử xong.)</li>
<li><strong>Bổ sung Bảng kiểm Parity vào <code>perf-log.md</code> của LabFlow:</strong> Mở tệp <code>perf-log.md</code> từ Mốc dự án 0 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Bài 0.4</a>) và ghi thêm một bảng <em>Kiểm toán Staging Parity</em> 5 dòng cho LabFlow (Mã SHA ảnh, Diff cấu hình, Cỡ &amp; độ lệch dữ liệu, Đường mạng/proxy, Tỉ lệ phần cứng + lưu ý không tuyến tính) để sẵn sàng làm Lab Chương 2 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-6-lab">Bài 2.6</a>).</li>
</ol>
<p><strong>Đạt khi:</strong> Cả ba script chạy trọn vẹn thoát mã <code>0</code> trên máy bạn, bạn tự chứng kiến được (1) <code>prod-drifted</code> báo <code>FAIL</code> còn <code>prod-parity</code> báo <code>PASS</code>, (2) Pha 2 (250.000 dòng đều) vẫn <code>PASS</code> còn Pha 3 (250.000 dòng lệch) báo <code>FAIL</code> và lật plan ở <code>(room=1, cancelled)</code> trước khi Pha 4 xoá bước <code>USE TEMP B-TREE FOR ORDER BY</code>, (3) <code>new_tcp</code> giảm cả bậc độ lớn khi bật lại Keep-Alive, và tệp <code>perf-log.md</code> của LabFlow có đủ bảng Parity 5 dòng.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Staging Parity (Độ tương đương staging–production)</span><span class="v">Mức độ giống nhau giữa môi trường thử nghiệm và chạy thật về phiên bản, cấu hình, kiến trúc đường đi, hình dạng dữ liệu và tỉ lệ tài nguyên.</span></div>
<div class="kv"><span class="k">Config Drift (Lệch cấu hình)</span><span class="v">Sự sai khác ngoài ý muốn ở cờ chạy, mức log, mức nén, cỡ pool hay cấu hình proxy giữa các môi trường chạy cùng một mã nguồn.</span></div>
<div class="kv"><span class="k">Query Planner / Plan Flip (Bộ lập kế hoạch / Lật kế hoạch)</span><span class="v">Trình tối ưu CSDL tự đổi chiến lược thực thi (đổi index hoặc kiểu join) khi cỡ bảng hay thống kê phân bố cột thay đổi.</span></div>
<div class="kv"><span class="k">Data Skew (Độ lệch dữ liệu)</span><span class="v">Sự phân bố không đồng đều trong dữ liệu thật (khoá nóng, trạng thái chiếm đa số) mà các bộ dữ liệu staging chia đều không mô phỏng được.</span></div>
<div class="kv"><span class="k">Working Set (Tập dữ liệu làm việc)</span><span class="v">Phần dữ liệu và index được truy vấn thường xuyên; khi vượt quá RAM/<code>shared_buffers</code>, các lần đọc đĩa vật lý sẽ đẩy độ trễ đuôi tăng vọt.</span></div>
<div class="kv"><span class="k">RTT — Round-Trip Time (Thời gian khứ hồi mạng)</span><span class="v">Thời gian một gói tin đi từ máy khách tới máy chủ rồi quay về; RTT càng cao thì cả độ trễ người dùng lẫn số kết nối mở đồng thời đều tăng.</span></div>
<div class="kv"><span class="k">Canary &amp; Shadow Traffic (Phát hành thử &amp; Nhân bản ngầm)</span><span class="v">Hai kỹ thuật đo production có kiểm soát: chuyển lát nhỏ lưu lượng thật sang bản mới (canary) hoặc nhân bản bất đồng bộ lưu lượng chỉ-đọc (shadow).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><strong>Giống về cấu trúc quan trọng hơn giống hoá đơn phần cứng:</strong> Giữ giống 1:1 phiên bản, mã SHA ảnh Docker, cấu hình chạy/proxy và hình dạng đường đi giữa staging và production; chỉ một cụm lệch cấu hình nhỏ có thể nhân <code>p95</code> lên hàng trăm lần.</li>
<li><strong>Không bao giờ nhân tuyến tính RPS của staging:</strong> Lấy kết quả staging 1/4 phần cứng nhân 4 sẽ sai nặng ngay khi một nút thắt dùng chung (CSDL ghi chính, khoá dòng nóng, connection pool hay card mạng) chặn trần phía dưới.</li>
<li><strong>Gieo dữ liệu staging đúng bậc độ lớn và độ lệch — rồi chạy <code>ANALYZE</code>:</strong> Bảng nhỏ hoặc chia đều che giấu hiện tượng lật kế hoạch truy vấn, bước sắp xếp tạm và đọc đĩa; luôn dùng dữ liệu tổng hợp có độ lệch (tuyệt đối không chép PII khách thật).</li>
<li><strong>Tính đúng đường mạng giữa máy phát tải và mục tiêu:</strong> RTT đường dài nhân mạnh số kết nối đang mở đồng thời theo định luật Little dù CPU server không đổi, còn tắt keep-alive sẽ thổi bùng độ trễ bắt tay TCP và socket <code>TIME_WAIT</code>.</li>
<li><strong>Leo từng bậc cẩn trọng khi đo trên production:</strong> Bắt đầu từ quan sát thụ động và RUM, tới so sánh Canary 1–5% hoặc nhân bản shadow chỉ-đọc, và chỉ dùng tải tổng hợp giờ thấp điểm làm phương án cuối kèm nút dừng tự động.</li>
<li><strong>Bảo vệ staging chặt như production:</strong> Đặt staging sau VPN/danh sách IP, loại bỏ hoàn toàn PII khách hàng, và cô lập tuyệt đối khoá thanh toán, email và kho lưu trữ thật.</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL (EXPLAIN, Planner &amp; Thống kê)</span><span class="lc-sub">Đọc các chương chính thức về Using EXPLAIN, Planner Cost Constants và ANALYZE để hiểu cỡ bảng và độ lệch cột lái kế hoạch truy vấn ra sao.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected Framework — Trụ cột Độ tin cậy (Reliability Pillar)</span><span class="lc-sub">Hướng dẫn kỹ thuật chính thức về kiểm thử độ tin cậy, môi trường load test, giới hạn mở rộng và xác minh an toàn trên production.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Sách Google SRE — Testing for Reliability &amp; Release Engineering</span><span class="lc-sub">Cách Google thiết kế môi trường kiểm thử, phát hành canary và xác minh độ tin cậy ở quy mô lớn.</span></span>
</a>
<a class="link-card" href="https://principlesofchaos.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Principles of Chaos Engineering (Nguyên lý thử nghiệm hỗn loạn)</span><span class="lc-sub">Các nguyên lý cốt lõi để chạy thử nghiệm có kiểm soát trên hệ thống đang sống trong khi khoanh nhỏ bán kính ảnh hưởng tới người dùng.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Báo cáo sự cố CSDL GitLab.com (31/01/2017)</span><span class="lc-sub">Tài liệu postmortem gốc cho thấy cái giá thật của việc lệch phiên bản giữa các bản sao lưu và lẫn lộn ranh giới staging–production.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Báo cáo sự cố AWS us-east-1 (07/12/2021)</span><span class="lc-sub">Tóm tắt chính thức minh hoạ cách hành vi bất thường đồng loạt ở quy mô client nội bộ lớn có thể làm nghẽn thiết bị mạng trung gian.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.6 — 🧪 Lab 2: Test design, workload & parity audit + 🛠 Project Milestone 2|||2.6 — 🧪 Lab chương 2 + 🛠 Mốc dự án 2",
      slug: "perf-2-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài lab tổng hợp Chương 2 và Mốc dự án 2: vạch trần 5 lỗi thiết kế test trên LabFlow v2.0, rút hồ sơ tải từ log Nginx, khoá Test Charter 4 lớp, chạy Smoke → Load mở (đối chiếu staging nhỏ vs prod lớn lệch 160k dòng + WAN RTT + bẫy maxVUs) → Soak → Breakpoint, sửa từng bước theo Luật vàng và kiểm chéo với Redis 8, ab và Keep-Alive.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lab 2.6 &amp; Project Milestone 2 · Designing Honest Load Tests End to End</span>
<h2>Audit a flawed staging test plan, build a realistic open-model suite, and ship Milestone 2</h2>
<p class="lead">This lab pulls all five lessons of Chapter 2 into one production-style engineering ticket: expose five test-design flaws hiding behind a &ldquo;green&rdquo; staging sign-off, extract a real workload profile from peak Nginx logs, lock a 4-layer SLO Test Charter before running, execute a Smoke &rarr; Open-Model Load (with staging parity, skewed data, WAN RTT, and the <code>maxVUs</code> trap) &rarr; Soak &rarr; Breakpoint suite, isolate fixes one change at a time, cross-check with real Redis 8 and <code>ab</code>, and finish Project Milestone 2.</p>

<div class="callout ok"><p><strong>🧭 Full Chapter 2 synthesis:</strong> This lab connects every Chapter 2 skill — <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-1-loai-test">2.1 Six test types</a> (Smoke before everything, Load, Soak for slow leaks, Breakpoint with <code>abortOnFail</code>), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">2.2 Open vs. closed models</a> (self-throttling closed loops vs. fixed-rate open arrivals and the <code>maxVUs</code> starvation trap), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-3-kich-ban">2.3 Realistic scenarios</a> (extracting route mix, think time, and Zipf skew from peak Nginx logs instead of hammering <code>GET /</code> and one cached ID), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">2.4 SLO pass/fail criteria</a> (locking a 4-layer Test Charter before running, per-endpoint Tier-0 thresholds, and catching Soft HTTP 200 failures), and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-5-moi-truong">2.5 Environment parity</a> (config drift, small uniform staging vs. large skewed production data, and WAN RTT + Keep-Alive).</p></div>
<div class="callout ok"><p>↪ Already covered in foundation courses (quick refresher if needed): <a href="/courses/api-design/learn?lessonSlug=api-12-7-trien-khai">API Design 12.7</a> (deployment smoke checks), <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-10-2-nginx-access-error">Logs A–Z 10.2</a> (reading Nginx access logs), <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3</a> &amp; <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">System Design 1.4</a> (SLOs and error budgets), <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-1-staging-preview">Deploy VPS 14.1</a> (staging config discipline), <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-3-thong-ke-uoc-luong">PostgreSQL 10.3</a> (planner statistics), <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-4-5-keepalive-pool">Networking 4.5</a> (TCP keep-alive pools), <a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">Redis 6.1</a> (cache patterns), and <a href="/courses/background-jobs/learn?lessonSlug=job-0-1-mo-hinh">Queues &amp; Background Jobs 0.1</a> (fixed worker pools). Here we combine all of them to design, validate, and gate a complete load-testing campaign.</p></div>

<h3>1. Context and real-world assignment</h3>
<p>Picture a classic week before launch on your <strong></strong>team capstone or an internship backend team. After completing Milestone 1 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-6-lab">Lab 1.6</a>), a teammate finishes <strong>LabFlow v2.0</strong> for semester lab-room registration and runs a quick &ldquo;Staging Ready&rdquo; test on the small staging instance. Their script sends <code>c=4</code> closed-model workers against <code>GET /</code> and <code>GET /api/rooms/1</code> over <code>127.0.0.1</code>, sees <code>Global_p95 = 0.48 ms</code>, <code>0.00%</code> HTTP errors, and <code>14,115 RPS</code>, then posts in team chat: <em>&ldquo;Global p95 is under 100 ms with zero errors — staging passed, ready for registration week!&rdquo;</em></p>
<p>The Tech Lead blocks the release and assigns you ticket <strong>PERF-206</strong>: <em>&ldquo;A fast test of the wrong traffic on a tiny staging box proves nothing. Audit this test plan against every Chapter 2 rule: prove which five design flaws are hiding real bugs, extract the actual peak route mix and Zipf room skew from Nginx logs, lock a 4-layer Test Charter upfront, run Smoke &rarr; Open-Model Load (exposing small-staging bias, <code>maxVUs</code> starvation, config drift, and skewed 160k-row query plans over WAN RTT) &rarr; Soak &rarr; Breakpoint, fix one bottleneck at a time under the Golden Rule, and cross-check data variety and Keep-Alive with real Redis 8 and <code>ab</code>.&rdquo;</em></p>
<p>Think of this lab as <strong>running a real dress rehearsal for a pho shop before its grand lunch rush</strong>. Your teammate only timed four friends standing at the front door asking for the paper menu (<code>GET /</code>) and ordering the exact same pre-cooked bowl (<code>room/1</code>, 100% cache hit) while the back kitchen had only 400 rows of ingredients, nobody tried the actual checkout counter (<code>POST /api/bookings</code> — which is silently rejecting orders with HTTP 200!), nobody stayed long enough to notice a leaking broth pot (Soak), and nobody walked in from the street through city traffic (WAN RTT).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Stage 1 · Profile</span><span class="lz-t">Mine peak Nginx logs (Lesson 2.3)</span><span class="lz-d">Filter <code>/api/health</code>, static files, and bot <code>404</code> noise; normalize <code>/api/rooms/:id</code>; extract READ/AUTH/WRITE ratios, think time, and Zipf room skew.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2 · Charter &amp; Smoke</span><span class="lz-t">Lock 4-layer gate &amp; run Smoke first (2.1 &amp; 2.4)</span><span class="lz-d">Freeze per-endpoint SLOs and <code>BizCheck</code> rules before any run; catch Soft HTTP 200 booking failures and missing <code>404</code> routes in milliseconds (<code>NO-GO</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Stage 3 · Open Load &amp; Parity</span><span class="lz-t">Expose 400r staging, <code>maxVUs</code> &amp; Golden Rule (2.2 &amp; 2.5)</span><span class="lz-d">Run the same open 100 RPS mixed workload across small staging, starved <code>maxVUs=4</code> (<code>INVALID</code>), drifted 160k prod over ~24 ms WAN RTT (<code>FAIL</code>), <code>FIX 1</code> parity (still <code>FAIL</code>), and <code>FIX 2</code> composite index (<code>PASS</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Stage 4 · Soak &amp; Breakpoint</span><span class="lz-t">Catch slow leaks &amp; safe capacity ceiling (2.1)</span><span class="lz-d">Run a compressed 5-window Soak test to expose a <code>409</code> pool leak + unbounded audit array, then run a stepped Breakpoint ramp with <code>abortOnFail</code> to calculate the safe 70% operating RPS.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 5 · Cross-Check &amp; M2</span><span class="lz-t">Redis 8, <code>ab</code>, WAN Keep-Alive &amp; Milestone 2</span><span class="lz-d">Verify Constant vs. Uniform vs. Zipf eviction on real Redis 8, compare closed <code>ab</code> vs. open load, measure WAN Keep-Alive ON vs. OFF, and export the Milestone 2 JSON report.</span></div>
</div>

<h3>2. Required tasks</h3>
<p>Complete these <strong>five required tasks</strong> on your own. Hints are in section 4 and pass criteria in section 6:</p>
<ol>
  <li><strong>Expose all five Chapter 2 test-design flaws in the starter:</strong> Run <code>chay/perf-2-6-lab/01-naive-staging-plan-starter.mjs</code> and explain how each of the five flaws creates a false &ldquo;ALL GREEN&rdquo; sign-off: (a) skipping Smoke &amp; Soak (<code>POST /api/bookings</code> called 0 times while returning Soft HTTP 200 errors), (b) closed-model <code>c=4</code> self-throttling, (c) unrealistic route mix + 1-key 100% cache hit, (d) blended Global <code>p95</code> with no 4-layer gate or <code>BizCheck</code>, and (e) tiny uniform 400-row staging with 0 ms RTT and hidden config drift.</li>
  <li><strong>Build the log-to-profile extractor and lock the 4-layer Test Charter:</strong> Parse a peak Nginx access log (<code>sample-labflow-v2-peak.log</code>), strip noise (<code>/api/health</code>, static assets, bot <code>404</code>s), normalize <code>/api/rooms/:id</code>, compute READ/AUTH/WRITE mix, think time, and Zipf top-20% skew. Lock a 4-layer gate <em>before running</em>, explicitly stating the <strong>measurement vantage point &amp; RTT budget</strong> (where latency is measured — client-side over the ~24 ms WAN proxy vs. server-side — and whether network RTT sits inside or outside the SLO budget; in this lab, the <code>50 / 45 / 70 ms</code> targets are client-side budgets <em>including</em> ~24 ms WAN RTT): L1 Validity (<code>dropped=0</code>, <code>sent &gt;= 90 RPS</code>), L2 Correctness (<code>BizCheck = 100%</code>), L3 Per-Endpoint SLO (<code>rooms/:id &lt;= 50 ms</code>, <code>search &lt;= 45 ms</code>, <code>bookings &lt;= 70 ms</code>, <code>Err &lt;= 1%</code>), and L4 Guardrail (<code>ELD_p99 &lt;= 25 ms</code>, where <strong>ELD = Event Loop Delay</strong> measures how long Node.js&rsquo;s single-threaded event loop is stalled by synchronous work via the built-in <code>perf_hooks.monitorEventLoopDelay({ resolution: 10 })</code>; <code>25 ms</code> is a threshold chosen specifically for this lab, not a universal standard). Gate everything behind a Smoke check that stops on <code>NO-GO</code>.</li>
  <li><strong>Prove Staging Parity, the <code>maxVUs</code> trap, and the Golden Rule under Open-Model Load:</strong> Run the exact same 100 RPS mixed open-model workload through a ~24 ms WAN TCP delay proxy across five controlled scenarios, applying fixes one at a time under the <strong>Golden Rule</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-9-bat-dau-hoc-xong">Lesson 0.9</a>: one change per run, re-measure on the same workload, record in <code>perf-log.md</code>): (A) 400-row direct staging (false green), (B) 160k skewed prod with <code>maxVUs=4</code> (must report <code>INVALID</code>), (C) 160k skewed prod with config drift (<code>gzip-9</code> + debug log, no composite index &rarr; <code>FAIL</code>), (D) <code>FIX 1</code> config parity only (still <code>FAIL</code> on search &amp; ELD), and (E) <code>FIX 2</code> adding composite index <code>(room_id, status, created_at DESC)</code> (<code>PASS</code> across all 4 layers).</li>
  <li><strong>Run Soak (leak detection) and Breakpoint (safe capacity with <code>abortOnFail</code>):</strong> Show in a compressed 5-window Soak run how a pool leak on the rare HTTP <code>409</code> branch plus an unbounded audit array looks fine in early windows before exploding with HTTP <code>503</code> in Window 5, and verify the bounded ring-buffer + <code>finally</code> release fix. Then run an open-model stepped Breakpoint ramp with <code>abortOnFail</code> to find the max SLO-passing RPS and compute the 70% safe operating target.</li>
  <li><strong>Cross-check independently and ship Project Milestone 2:</strong> Run real Redis 8 (<code>cong-cu/redis-tam.mjs</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>) comparing Constant vs. Uniform vs. Zipf eviction, compare closed <code>ab -c 6</code> vs. open 150 RPS on a slow server, and measure Keep-Alive ON vs. OFF through a ~24 ms WAN proxy (with Little&rsquo;s Law check). Export the Milestone 2 JSON report and apply this complete workflow to your own course project under Git tag <code>milestone-2</code>.</li>
</ol>

<div class="callout danger"><p><strong>Legal &amp; safety reminder (mandatory):</strong> Every demo in this lab targets <code>127.0.0.1</code> only (ports <code>19710–19716</code>), uses hard exit timers, and shuts down every server, proxy, and temporary Redis process in <code>finally</code>. Never run open-model load, soak, breakpoint, or <code>ab</code> against external websites, school portals, or unapproved production hosts without written permission (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Lesson 0.2</a>).</p></div>

<h3>3. Starter code (runs for real — Node.js built-ins only)</h3>
<p>The starter script <code>chay/perf-2-6-lab/01-naive-staging-plan-starter.mjs</code> runs directly on Node 22+ (needs Node &ge; 22.13 for <code>node:sqlite</code> without flags, or <code>--experimental-sqlite</code> on 22.5–22.12). It spawns a separate LabFlow v2.0 small-staging server on <code>127.0.0.1:19710</code> (400 uniform rows, broken Soft HTTP 200 on <code>POST /api/bookings</code>, hidden <code>gzip-9</code> drift on <code>/api/rooms/search</code>), then runs your teammate&rsquo;s naive closed-model test:</p>

<pre><code class="language-javascript">// chay/perf-2-6-lab/01-naive-staging-plan-starter.mjs (core excerpt — full file in chay/perf-2-6-lab/)
// Server subprocess (--server on 127.0.0.1:19710):
//   - Only 400 uniform SQLite rows; room 1 pre-cached in memory
//   - GET /api/rooms/search hides sync gzip level 9 drift
//   - POST /api/bookings silently returns HTTP 200 { ok: false, error: 'BOOKING_LOCK_TIMEOUT' }!

// Parent naive runner:
// FLAW 1: No Smoke check on checkout/search routes; no Soak or Breakpoint
// FLAW 2: Closed model c=4 (wait-then-send) on 127.0.0.1 (0 ms RTT)
// FLAW 3: Only 50% GET / and 50% GET /api/rooms/1 (100% cache hit!)
await Promise.all([0, 1, 2, 3].map(async (w) =&gt; {
  for (let i = 0; i &lt; 150; i++) {
    const pathStr = (i + w) % 2 === 0 ? '/' : '/api/rooms/1';
    const r = await reqOnce(agent, pathStr);
    lats.push(r.ms);
    if (r.status &gt;= 400) httpErr++; // FLAW 4: no BizCheck, no per-endpoint gate!
  }
}));</code></pre>

<p>Run the starter on your machine to witness the false green report:</p>
<pre><code class="language-bash">node chay/perf-2-6-lab/01-naive-staging-plan-starter.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, one run — your machine will differ):</p>
<div class="out">=== Lab 2.6 Starter — Naive Staging Load Test on LabFlow v2.0 (127.0.0.1:19710, 1 run) ===
Env: darwin arm64 | Node v26.8.1
Plan: CLOSED c=4 | Routes: 50% GET / + 50% GET /api/rooms/1 | Network: 127.0.0.1 (0ms RTT)
Naive Result  : Reqs=600 | RPS=14115.0 | Global_p50=0.18ms | Global_p95=0.48ms | Global_p99=1.21ms | HTTP_Err=0.00%
Naive Gate    : Global_p95 &lt; 100ms &amp; HTTP_Err &lt; 1.0% =&gt; PASS
Naive Verdict : "ALL GREEN — SHIP LABFLOW v2.0 FOR REGISTRATION WEEK!"
--- Hidden Chapter 2 Flaws on /_audit that the Naive Plan NEVER Tested ---
  [Flaw 1 - 2.1 No Smoke/Soak] POST /api/bookings called=0 times (bug: SOFT_HTTP_200 { ok:false, error:"BOOKING_LOCK_TIMEOUT" }); soak leak=unbounded audit array + pool leak on 409 branch
  [Flaw 2 - 2.2 Closed Model ] Wait-then-send c=4 self-throttles; never tests open arrival rate or maxVUs
  [Flaw 3 - 2.3 Unreal Mix   ] GET /api/rooms/search called=0 times | room/1 cacheHit=100.0% (1-key trap)
  [Flaw 4 - 2.4 Global Gate  ] Blended Global_p95 only; no per-endpoint Tier-0 SLO, no BizCheck, no 4-layer gate
  [Flaw 5 - 2.5 No Parity    ] Staging DB has only 400 rows (uniform), 0ms RTT, and hidden drift: NODE_ENV=development, log=debug, gzip=9</div>

<p><strong>Read the crime scene line by line:</strong> That single run boasted <code>14,115 RPS</code> and <code>Global_p95 = 0.48 ms</code> — yet <code>POST /api/bookings</code> (the core revenue/registration action!) was called <strong>0 times</strong> and was returning <code>{ ok: false }</code> with HTTP 200; <code>GET /api/rooms/search</code> was called <strong>0 times</strong>; <code>room/1</code> hit memory cache <strong>100.0%</strong> of the time; the database had only <strong>400 rows</strong>; and loopback <code>127.0.0.1</code> hid every millisecond of WAN RTT and TCP handshake overhead.</p>

<h3>4. Hints in three steps (open one at a time)</h3>
<p>Try your own design first. Open step 1 if you do not know where to start, step 2 for the structure, and step 3 for a code frame.</p>

<details><summary><strong>Hint 1 of 3 — how to think</strong></summary>
<p>Never start by tuning code — start by fixing the <strong>test plan</strong>. Extract the real endpoint ratios and room-ID skew from peak Nginx logs (stripping <code>/api/health</code>, static files, and bot <code>404</code>s). Write a 4-layer Test Charter before touching the server, then put a 7-route <strong>Smoke test</strong> (checking both HTTP status and JSON <code>ok === true</code>) right at the gate so broken routes fail in milliseconds.</p>
</details>

<details><summary><strong>Hint 2 of 3 — APIs and lessons to reread</strong></summary>
<p>Put both a 400-row uniform database and a 160,000-row skewed database (45% of rows in <code>room_id = 1</code>, 90% <code>confirmed</code>) inside your API subprocess on <code>:19711</code>, and sit a Node <code>net.createServer</code> WAN delay proxy (+12 ms each way &asymp; 24 ms RTT) in front on <code>:19712</code>. In your open-model runner, enforce a <code>maxVUs</code> cap that counts <code>dropped</code> arrivals, measure <code>performance.now() - intended</code>, and evaluate all 4 gate layers (L1 Validity, L2 BizCheck, L3 Per-Endpoint SLO, L4 <code>ELD_p99</code>) on every run.</p>
<p>Useful pieces: <code>performance.now()</code>, <code>setTimeout</code>, <code>monitorEventLoopDelay</code>, an <code>http.Agent</code> with keep-alive. Reread <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-1-loai-test">Lesson 2.1</a> for smoke, soak and breakpoint, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Lesson 2.2</a> for the open model, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-3-kich-ban">Lesson 2.3</a> for the log, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Lesson 2.4</a> for the four layers and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-5-moi-truong">Lesson 2.5</a> for parity.</p>
</details>

<details><summary><strong>Hint 3 of 3 — code frame with TODOs</strong></summary>
<p>Save this frame as <code>scripts/suite-m2.mjs</code>. It stops at the first <code>TODO</code>. You also need the API under test and the delay proxy from step 2.</p>
<pre><code class="language-javascript"><span class="tok-comment">// scripts/suite-m2.mjs — frame</span>
import { readFileSync } from 'node:fs';

<span class="tok-comment">// Lock these numbers before the first run. Do not change them after you see a result.</span>
const CHARTER = {
  targetRps: 100,
  roomP95: null, searchP95: null, bookP95: null, <span class="tok-comment">// TODO 0: milliseconds, measured where?</span>
  maxErrPct: null, minBizPct: null, eldP99: null, <span class="tok-comment">// TODO 0</span>
};

<span class="tok-comment">// TODO 1: from the log to { mix, thinkTime, roomSkew }. What is noise? How do you group /api/rooms/17?</span>
function readProfile(logText) {
  throw new Error('TODO 1: readProfile');
}

<span class="tok-comment">// TODO 2: call every route once. Return GO or NO-GO. A 200 with ok:false is a failure</span>
async function smoke(baseUrl) {
  throw new Error('TODO 2: smoke');
}

async function runOpenMixed(baseUrl, profile, { targetRps, seconds, maxVUs }) {
  const intervalMs = 1000 / targetRps;
  const t0 = performance.now();
  for (let i = 0; i &lt; targetRps * seconds; i++) {
    const intended = t0 + i * intervalMs; <span class="tok-comment">// the moment at which this request SHOULD leave</span>
    <span class="tok-comment">// TODO 3a: wait until that moment, not until the last answer</span>
    <span class="tok-comment">// TODO 3b: all VUs are busy: what do you count?</span>
    <span class="tok-comment">// TODO 3c: from which moment do you measure the latency?</span>
    <span class="tok-comment">// TODO 3d: keep times per route, and count wrong bodies</span>
    throw new Error('TODO 3: runOpenMixed at ' + intended);
  }
}

<span class="tok-comment">// TODO 4: INVALID, PASS or FAIL. Which layer do you check first, and why?</span>
function judge(run) {
  throw new Error('TODO 4: judge');
}

<span class="tok-comment">// TODO 5: soak in five windows. Print the free pool slots and the size of the audit list after each one</span>
<span class="tok-comment">// TODO 6: breakpoint in steps. Use one limit for the SLO and a higher one that stops the run</span>

const profile = readProfile(readFileSync('sample-labflow-v2-peak.log', 'utf8'));
if ((await smoke(process.env.BASE_URL)) !== 'GO') process.exit(1);
console.log(judge(await runOpenMixed(process.env.BASE_URL, profile, { targetRps: CHARTER.targetRps, seconds: 1.5, maxVUs: 60 })));</code></pre>
</details>

<div class="pitfall co-tieu-de"><p><strong>Trap — Trusting a &ldquo;green&rdquo; small-staging run or a Blended Global <code>p95</code> without <code>BizCheck</code>.</strong> In Stage 3 below, the exact same 100 RPS mixed workload passes easily on 400-row direct staging (<code>Srch95 = 3.1 ms</code>, <code>Book95 = 13.1 ms</code>) yet collapses on 160,000 skewed rows over 24 ms WAN RTT (<code>Srch95 = 61.4 ms</code>, <code>Book95 = 83.5 ms</code> — both breaking SLO). Worse, notice in Row C that <code>Global95</code> is only <code>58.3 ms</code> while Tier-0 <code>POST /api/bookings</code> is already at <code>83.5 ms</code>, and in Stage 2 <code>POST /api/bookings</code> returned HTTP <code>200</code> with <code>{ ok: false }</code>! Without production-like data skew, per-endpoint thresholds, and response-body checks, broken launches sail right past your gate (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Lesson 2.4</a> &amp; <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-5-moi-truong">2.5</a>).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Starving <code>maxVUs</code> in an open test or reading only <code>p95</code> during a Soak test.</strong> When an open-model generator runs out of VUs (<code>maxVUs=4</code> in Row B below), it drops <code>15/150</code> scheduled arrivals and silently turns back into a closed model — hiding latency pressure behind an <code>INVALID</code> run (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Lesson 2.2</a>). Similarly, during a Soak test (Stage 4A below), Windows 1 through 4 show <strong>zero HTTP <code>503</code> errors</strong> while <code>PoolFree</code> drains <code>7 &rarr; 5 &rarr; 3 &rarr; 1/8</code> (<code>Leaked</code> climbs <code>1 &rarr; 7</code>) and <code>AuditKeys</code> grows unboundedly <code>32 &rarr; 128</code>; stopping early or ignoring resource leak counters misses the cliff in Window 5 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-1-loai-test">Lesson 2.1</a>). Note that the 2-second V8 <code>Heap</code> readout in this compressed demo is illustrative only — real Soak memory-leak detection requires watching post-GC <code>heapUsed</code> over hours.</p></div>

<h3>5. Grading rubric (Total: 10 points)</h3>
<p>Grade your own solution honestly against these five criteria before marking Lab 2.6 complete:</p>
<table>
  <thead>
    <tr><th>Criterion</th><th>Full-credit bar</th><th>Points</th></tr>
  </thead>
  <tbody>
    <tr><td>1. Starter audit &amp; Log profile (2.3)</td><td>Identifies all 5 flaws in <code>01-naive-staging-plan-starter.mjs</code>; filters noise from peak Nginx log (showing <code>/api/health</code> was raw #1), normalizes <code>/api/rooms/:id</code>, and extracts READ/AUTH/WRITE split, think time, and Zipf skew.</td><td>2.0</td></tr>
    <tr><td>2. Test Charter &amp; Smoke Gate (2.1 &amp; 2.4)</td><td>Locks 4-layer criteria <em>before</em> running; Smoke gate catches both Soft HTTP 200 (<code>POST /api/bookings</code>) and 404 (<code>/api/bookings/me</code>) in milliseconds (<code>NO-GO</code>) and passes 7/7 (<code>GO</code>) after route fixes.</td><td>2.0</td></tr>
    <tr><td>3. Open load, Parity &amp; Golden Rule (2.2 &amp; 2.5)</td><td>Demonstrates false-green 400-row staging, L1 <code>INVALID</code> under <code>maxVUs=4</code>, L3+L4 <code>FAIL</code> on 160k skewed + drift + WAN RTT, partial progress on <code>FIX 1</code> (still <code>FAIL</code>), and 4/4 <code>PASS</code> after <code>FIX 2</code> composite index (eliminating <code>USE TEMP B-TREE</code>).</td><td>2.0</td></tr>
    <tr><td>4. Soak leak &amp; Breakpoint abort (2.1)</td><td>Catches both the <code>409</code> pool leak (<code>PoolFree</code>/<code>Leaked</code>) and unbounded audit-array growth (<code>AuditKeys</code>) across 5 Soak windows (explaining why 2-second V8 <code>Heap</code> is illustrative only and verifying the fix), then finds max SLO-passing RPS via Breakpoint ramp with a separate safety-cutoff <code>abortOnFail</code> (SLO breach &ne; abort) and computes the 70% safe target.</td><td>2.0</td></tr>
    <tr><td>5. Cross-check &amp; Milestone 2 repo</td><td>Runs real Redis 8 (Constant vs. Uniform vs. Zipf), closed <code>ab</code> vs. open 150 RPS, and WAN Keep-Alive ON vs. OFF; exports Milestone 2 JSON report and commits project artifacts under Git tag <code>milestone-2</code>.</td><td>2.0</td></tr>
  </tbody>
</table>

<h3>✅ Self-check: requirements, pass criteria and common mistakes</h3>
<p>LabFlow is your own project, so this lesson gives you requirements, reference numbers and hints, not a finished solution. Your proof is a run on your machine that meets the criteria below.</p>

<h4>Part 1 — The whole Chapter 2 workflow in one script</h4>
<table>
  <thead><tr><th>Stage</th><th>Requirement</th><th>Pass when</th></tr></thead>
  <tbody>
    <tr><td>1. Profile</td><td>Read the peak log, remove noise, group URLs.</td><td><code>/api/health</code> is gone, <code>GET /api/rooms/:id</code> is about 40% of the traffic, and the top 20% of the rooms get about 84% of the views.</td></tr>
    <tr><td>2. Smoke</td><td>Check all seven routes before any load.</td><td>The broken build gives <code>NO-GO</code>. The repaired build gives <code>7/7</code> and <code>GO</code>.</td></tr>
    <tr><td>3. Load</td><td>Run the same 100 RPS plan in five scenarios.</td><td>A <code>PASS</code> (false green), B <code>INVALID</code>, C <code>FAIL</code>, D <code>FAIL</code>, E <code>PASS</code>.</td></tr>
    <tr><td>4A. Soak</td><td>Five windows, before and after the leak fix.</td><td>Before: free slots fall to 0 and <code>503</code> appears. After: <code>PoolFree=8/8</code> and <code>Leaked=0</code> in every window.</td></tr>
    <tr><td>4B. Breakpoint</td><td>Raise the load step by step and stop safely.</td><td>The report names the last step that meets the SLO, the step that stopped the run, and 70% of the first number.</td></tr>
  </tbody>
</table>

<p>Write <code>scripts/suite-m2.mjs</code> and run it against your own API or a small mock:</p>
<pre><code class="language-bash">node scripts/suite-m2.mjs</code></pre>

<p><strong>Reference result</strong> (from an earlier real run, Node.js, macOS arm64; use it to compare, your numbers may differ where the note says so):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Ports: API :19711, WAN Proxy :19712 (~24ms RTT), Soak :19713

--- [Stage 1] Workload Profile Extracted from Peak Nginx Log (Lesson 2.3) ---
  Log lines=2295 | Noise filtered=740 (32.2%) | Kept=1555
  BEFORE (raw top #1): GET /api/health (380 hits — healthcheck noise!)
  AFTER  (normalized): GET /api/rooms/:id=39.9% | POST /api/auth/login=12.9% | GET /api/rooms=12.9% | GET /api/rooms/search=12.9% | GET /=8.6% | POST /api/bookings=6.5% | GET /api/bookings/me=6.5%
  Mix split          : READ=80.6% | AUTH=12.9% | WRITE=6.5%
  Think time &amp; Skew  : Think p50=7s p95=12s | Top 20% rooms=83.9% views (room/1=47.6%)

--- [Stage 2] Pre-Locked Test Charter &amp; Smoke Gate (Lessons 2.1 &amp; 2.4) ---
  Charter (locked BEFORE runs @100 RPS Open, WAN ~24ms RTT):
    L1 Validity: dropped=0, sent&gt;=90 RPS | L2 Correctness: BizCheck=100% | L3 SLO: rooms/:id&lt;=50ms, search&lt;=45ms, bookings&lt;=70ms, Err&lt;=1% | L4 Guard: ELD&lt;=25ms
  Smoke BEFORE (broken)      : 5/7 passed in 33.7ms =&gt; NO-GO | Fails: POST /api/bookings(HTTP 200, ok=false), GET /api/bookings/me(HTTP 404, ok=false)
  Smoke AFTER  (routes ok)   : 7/7 passed in 53.9ms =&gt; GO

--- [Stage 3] Open-Model Mixed Load (100 RPS x 1.5s) — Parity, maxVUs Trap &amp; Golden Rule ---
Scenario                       | Sent/Drp | Global95 | Room95 | Srch95 | Book95 | Biz%  | ELD99 | Gate Verdict
A. Staging 400r Direct (TRAP)  | 150/0    |   10.6ms |  2.6ms |  3.1ms | 13.1ms |  100% |  12.3 | PASS (false green)
B. Prod 160k+WAN maxVUs=4 TRAP | 135/15   |   55.4ms |   28ms | 55.8ms | 67.1ms |  100% | 31.41 | INVALID (L1 dropped)
C. Prod BEFORE (drift+no idx)  | 150/0    |   58.3ms | 40.7ms | 61.4ms | 83.5ms |  100% |  31.1 | FAIL (L3 SLO+L4 ELD)
D. FIX 1 (prod config parity)  | 150/0    |   48.9ms | 35.4ms | 54.1ms |   55ms |  100% | 28.46 | FAIL (L3 SLO+L4 ELD)
E. FIX 2 (+composite index)    | 150/0    |     37ms | 27.3ms | 28.1ms | 49.9ms |  100% |  12.7 | PASS (4/4 layers)
  SQLite Plan BEFORE (C/D) : SEARCH bookings USING INDEX idx_room (room_id=?) -&gt; USE TEMP B-TREE FOR ORDER BY
  SQLite Plan AFTER  (E)   : SEARCH bookings USING COVERING INDEX idx_bookings_room_status_created (room_id=? AND status=?)

--- [Stage 4A] Compressed Soak Test (5 windows x 0.45s @70 RPS, POOL=8, :19713) ---
  BEFORE (unbounded audit + 409 pool leak):
    Win 1/5 | OK200=31 | 409=1 | 503= 0 | PoolFree=7/8 | Leaked=1 | AuditKeys= 32 | Heap=9.4MB
    Win 2/5 | OK200=30 | 409=2 | 503= 0 | PoolFree=5/8 | Leaked=3 | AuditKeys= 64 | Heap=11.5MB
    Win 3/5 | OK200=30 | 409=2 | 503= 0 | PoolFree=3/8 | Leaked=5 | AuditKeys= 96 | Heap=13.5MB
    Win 4/5 | OK200=30 | 409=2 | 503= 0 | PoolFree=1/8 | Leaked=7 | AuditKeys=128 | Heap=15.5MB
    Win 5/5 | OK200=15 | 409=1 | 503=16 | PoolFree=0/8 | Leaked=8 | AuditKeys=144 | Heap=16.5MB
    Soak Verdict: FAIL (Heap 9.4 -&gt; 16.5 MB, Leaked=8)
  AFTER  (ring buffer 60 + finally release):
    Win 1/5 | OK200=31 | 409=1 | 503= 0 | PoolFree=8/8 | Leaked=0 | AuditKeys= 32 | Heap=9.5MB
    Win 2/5 | OK200=30 | 409=2 | 503= 0 | PoolFree=8/8 | Leaked=0 | AuditKeys= 60 | Heap=11.3MB
    Win 3/5 | OK200=30 | 409=2 | 503= 0 | PoolFree=8/8 | Leaked=0 | AuditKeys= 60 | Heap=11.3MB
    Win 4/5 | OK200=30 | 409=2 | 503= 0 | PoolFree=8/8 | Leaked=0 | AuditKeys= 60 | Heap=11.3MB
    Win 5/5 | OK200=31 | 409=1 | 503= 0 | PoolFree=8/8 | Leaked=0 | AuditKeys= 60 | Heap=11.3MB
    Soak Verdict: PASS (Heap 9.5 -&gt; 11.3 MB, Leaked=0)

--- [Stage 4B] Breakpoint Test with abortOnFail (Open ramp, POOL=8, 25ms work, ~320 RPS cap) ---
  Step 100 RPS | Reqs= 60 | OK_p95= 27.9ms | Err= 0.0% =&gt; PASS
  Step 180 RPS | Reqs=108 | OK_p95= 28.2ms | Err= 0.0% =&gt; PASS
  Step 260 RPS | Reqs=156 | OK_p95= 27.3ms | Err= 0.0% =&gt; PASS
  Step 340 RPS | Reqs=204 | OK_p95= 62.6ms | Err= 2.5% =&gt; SLO_BREACH
  Step 420 RPS | Reqs=252 | OK_p95= 66.2ms | Err=19.4% =&gt; ABORTED!
  Breakpoint Summary: Max SLO-passing RPS=260 | Aborted at=420 RPS | Safe 70% operating target=182 RPS

--- [Stage 5] Milestone 2 Test Design &amp; Parity Report JSON ---
{
  "milestone": "milestone-2",
  "ticket": "PERF-206",
  "workload_profile": {
    "noise_filtered_pct": 32.2,
    "split": {
      "readPct": 80.6,
      "authPct": 12.9,
      "writePct": 6.5
    },
    "top20_rooms_pct": 83.9
  },
  "smoke_gate": {
    "before": "NO-GO",
    "after": "GO"
  },
  "load_gate_4_layers": {
    "staging_small_trap": {
      "search_p95_ms": 3.1,
      "verdict": "PASS"
    },
    "prod_maxvus4_trap": {
      "dropped": 15,
      "verdict": "INVALID"
    },
    "prod_before": {
      "search_p95_ms": 61.4,
      "book_p95_ms": 83.5,
      "eld_p99_ms": 31.1,
      "verdict": "FAIL"
    },
    "prod_fix1_parity": {
      "search_p95_ms": 54.1,
      "book_p95_ms": 55,
      "eld_p99_ms": 28.46,
      "verdict": "FAIL"
    },
    "prod_fix2_index": {
      "search_p95_ms": 28.1,
      "book_p95_ms": 49.9,
      "eld_p99_ms": 12.7,
      "verdict": "PASS"
    }
  },
  "soak_gate": {
    "before": "FAIL",
    "after": "PASS",
    "leaked_after": 0
  },
  "breakpoint_capacity": {
    "max_slo_passing_rps": 260,
    "aborted_at_rps": 420,
    "safe_70pct_rps": 182
  },
  "overall_verdict": "PASS"
}</div>

<h4>Reading the Chapter 2 evidence like a senior engineer</h4>
<p>In Stage 3, <code>FIX 1</code> and <code>FIX 2</code> are separated strictly under the <strong>Golden Rule</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-9-bat-dau-hoc-xong">Lesson 0.9</a>: <em>one change at a time, re-measure on the exact same workload, and log each number in <code>perf-log.md</code></em>). Separating config parity from adding the composite index proves exactly which bottleneck each change moved and which bottleneck remained (scanning ~72,000 rows + <code>USE TEMP B-TREE</code>). Remember also that every latency budget in this Charter is measured <strong>client-side through the ~24 ms WAN proxy (RTT included inside the SLO budget)</strong> — never compare it blindly to a server-side SLO that excludes network RTT.</p>
<table>
  <thead>
    <tr><th>Scenario (100 RPS Open, client-side + ~24 ms WAN RTT)</th><th>Sent / Dropped</th><th>Srch95 (SLO &le;45 ms)</th><th>Book95* (SLO &le;70 ms)</th><th>ELD99 (Guard &le;25 ms)</th><th>Gate Verdict</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>A. Staging 400r Direct</strong> (TRAP — 0 ms RTT)</td><td>150 / 0</td><td>3.1 ms</td><td>13.1 ms*</td><td>12.3 ms</td><td><strong>PASS (false green)</strong></td></tr>
    <tr><td><strong>B. Prod 160k+WAN <code>maxVUs=4</code></strong></td><td>135 / <strong>15</strong></td><td>55.8 ms</td><td>67.1 ms*</td><td>31.41 ms</td><td><strong>INVALID (L1)</strong></td></tr>
    <tr><td><strong>C. Prod BEFORE</strong> (drift + no idx)</td><td>150 / 0</td><td><strong>61.4 ms</strong></td><td><strong>83.5 ms*</strong></td><td><strong>31.10 ms</strong></td><td><strong>FAIL (L3 + L4)</strong></td></tr>
    <tr><td><strong>D. FIX 1</strong> (prod config parity)</td><td>150 / 0</td><td><strong>54.1 ms</strong></td><td>55.0 ms*</td><td><strong>28.46 ms</strong></td><td><strong>FAIL (L3 + L4)</strong></td></tr>
    <tr><td><strong>E. FIX 2</strong> (+ composite index)</td><td>150 / 0</td><td><strong>28.1 ms</strong></td><td><strong>49.9 ms*</strong></td><td><strong>12.70 ms</strong></td><td><strong>PASS (4/4 layers, mechanism demo)</strong></td></tr>
  </tbody>
</table>
<p><em>*Compressed-window sample-size warning:</em> Each Stage 3 run lasts only <code>1.5 s</code> (<code>150</code> total requests). At the peak log&rsquo;s <code>6.5%</code> write share (<code>~10</code> writes; ~18 with the 12% write weight of the reference run), <code>Book95</code> has far too few samples — nowhere near the Rule-of-3 floor (<code>3 / 0.01 = 300</code> requests for a <code>&lt; 1%</code> error budget) — so treat <code>Book95</code> (<code>83.5 &rarr; 55.0 &rarr; 49.9 ms</code>) strictly as a <strong>mechanism illustration</strong>, never as statistical proof that Tier 0 &ldquo;passed&rdquo; from a 1.5-second window.</p>

<p><strong>Four honest engineering takeaways you must be able to defend:</strong></p>
<ol>
  <li><strong>Every Chapter 2 layer caught a distinct failure:</strong> Stage 1 stripped <code>32.2%</code> noise (including raw #1 <code>/api/health</code> with 380 hits) and exposed that <code>GET /</code> is only <code>8.6%</code> of traffic while <code>GET /api/rooms/:id</code> is <code>39.9%</code> with <code>83.9%</code> of views on the top 20% rooms. Stage 2&rsquo;s Smoke gate stopped a broken build in <code>33.7 ms</code> by catching both Soft HTTP 200 on <code>POST /api/bookings</code> and <code>404</code> on <code>/api/bookings/me</code>.</li>
  <li><strong>Why <code>FIX 1</code> was necessary but not sufficient (Golden Rule):</strong> Removing config drift (<code>gzip-9</code> + debug logging) lowered the compressed-window <code>Book95</code> sample from <code>83.5 ms &rarr; 55.0 ms</code> (illustrating the drift fix — not yet a statistically valid Tier-0 sign-off given the tiny write sample), yet <code>GET /api/rooms/search</code> stayed at <code>54.1 ms</code> (&gt; 45 ms) and <code>ELD99</code> stayed at <code>28.46 ms</code> (&gt; 25 ms) because SQLite was still scanning ~72,000 rows for hot <code>room_id=1</code> and building a temp B-tree sort synchronously on Node&rsquo;s main thread. Adding <code>idx_bookings_room_status_created</code> in <code>FIX 2</code> turned the plan into a <code>COVERING INDEX</code>, slashing <code>Srch95</code> to <code>28.1 ms</code> (barely ~4 ms above the ~24 ms WAN RTT floor included in the client-side budget!) and dropping <code>ELD99</code> back to Node&rsquo;s idle resolution baseline (<code>12.7 ms</code>).</li>
  <li><strong>Why Soak and Breakpoint cannot replace each other (plus the real math behind 320 &rarr; 260 &rarr; 182 RPS):</strong> Stage 4A&rsquo;s concrete leak evidence is the deterministic resource counters: zero <code>503</code> errors for four windows while <code>PoolFree</code> drains <code>7 &rarr; 5 &rarr; 3 &rarr; 1/8</code> (<code>Leaked: 1 &rarr; 8</code>) and <code>AuditKeys</code> climbs unboundedly <code>32 &rarr; 144</code> before collapsing in Window 5 (<code>16</code> HTTP 503s); after the fix, <code>PoolFree</code> stays <code>8/8</code>, <code>Leaked = 0</code>, and <code>AuditKeys</code> caps at <code>60</code>. <em>Do not treat the 2-second V8 <code>Heap</code> rise (<code>9.4 &rarr; 16.5 MB</code>) by itself as leak proof</em> — notice even the fixed AFTER branch rose <code>9.5 &rarr; 11.3 MB</code> during warm-up before leveling off! Over 2 seconds V8 mixes cold allocations and GC timing, so <code>Heap</code> here is illustrative only; a real Soak test watches post-GC <code>heapUsed</code> (after major GC cycles or explicit <code>gc()</code>) over hours for a steady upward slope rather than reading the first few points. Next, Stage 4B explains the Breakpoint math via Little&rsquo;s Law <code>L = &lambda; &times; W</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Lesson 1.2</a>): with <code>POOL = 8</code> slots and <code>W = 25 ms = 0.025 s</code> of work, the 100%-utilization theoretical ceiling is <code>&lambda;_max = 8 / 0.025 = 320 RPS</code>; queueing explodes before 100% utilization (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-3-bao-hoa">Lesson 1.3</a>), so the highest SLO-passing step stops below 320 at <code>260 RPS</code>. Notice also that <strong>SLO breach &ne; abort</strong>: <code>340 RPS</code> crosses the SLO (<code>2.5%</code> errors &rarr; <code>SLO_BREACH</code>) while still letting you see the knee, and only the separate safety-cutoff threshold (<code>Err &ge; 5%</code> or <code>p95 &gt; 120 ms</code>) fires <code>ABORTED!</code> at <code>420 RPS</code> (<code>19.4%</code> error). Finally, multiplying <code>260 &times; 0.70 = 182 RPS</code> applies a <strong>conventional 70% operating safety margin</strong> (a rule of thumb leaving 30% headroom for spikes, GC, or node loss — not a universal constant; teams pick 60–75% depending on risk in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Lesson 12.1</a>).</li>
  <li><strong>Honest measurement scope (time-compressed lab vs. staging):</strong> To finish in ~18 seconds on a laptop, Stage 3 uses <code>1.5 s</code> windows (<code>150</code> requests, one run), Stage 4A compresses Soak into <code>5 &times; 0.45 s</code> windows, and Stage 4B uses <code>0.6 s</code> steps on in-memory SQLite. Treat these runs as mechanism proofs. On real staging, keep Load steady-state windows at <strong>15–30 minutes</strong> (repeating &ge; 3 times, reporting the median of per-run <code>p95</code>s with range rather than averaging <code>p95</code>s, and checking Rule-of-3 sample counts per route from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Lesson 2.4</a>), run Soak tests for <strong>at least several hours (typically 4–12 hours overnight)</strong> watching post-GC heap slopes, and validate SQL plans on real PostgreSQL with <code>EXPLAIN (ANALYZE, BUFFERS)</code> (Chapter 8).</li>
</ol>

<h4>Part 2 — Independent cross-check: real Redis 8 data variety, ApacheBench (<code>ab</code>), and WAN Keep-Alive (<code>03-redis-zipf-and-network-parity.mjs</code>)</h4>
<p><em>Prerequisite:</em> Part A needs <code>cong-cu/redis-tam.mjs</code> created in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a> plus local <code>redis-server</code> and <code>ioredis</code>; Part B needs <code>/usr/sbin/ab</code>. All ports stay on <code>127.0.0.1</code> (<code>19714–19716</code>).</p>

<pre><code class="language-bash">node chay/perf-2-6-lab/03-redis-zipf-and-network-parity.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, ApacheBench 2.3, one run — your machine will differ):</p>
<div class="out">=== Lab 2.6 Cross-Check — Real Redis 8 Data Variety + ApacheBench (ab) + WAN Keep-Alive ===
Env: darwin arm64 | Node v26.8.1

--- [Part A] Real Redis 8 (maxmemory=2mb, allkeys-lru, 127.0.0.1:19714) — 500 reads per pattern ---
  1. Constant room:1 (TRAP)    | Hit= 99.8% | p50= 0.06ms | p95= 0.16ms | +Evict=  0 | DBSIZE=1
  2. Uniform room:1..800       | Hit= 14.8% | p50= 2.78ms | p95= 2.93ms | +Evict=320 | DBSIZE=106
  3. Zipf 80/20 (realistic)    | Hit= 76.8% | p50= 0.12ms | p95= 2.92ms | +Evict=  9 | DBSIZE=107

--- [Part B] Closed ApacheBench (ab -c 6) vs Open 150 RPS on Slow 50ms Server (POOL=5, ~100 RPS cap) ---
  Closed ab (-c 6, 1s)  | RPS= 89.34 | Err=0 failed | p50=52ms | p95=103ms | MaxQ=1 (self-throttled!)
  Open 150 RPS (1.5s)   | GoodRPS= 96.8 | Err=24.9% (56/225) | OK_p50=246.2ms | OK_p95=254.9ms | MaxQ=20

--- [Part C] Network Parity: Direct vs WAN Proxy (~24ms RTT) &amp; Keep-Alive ON vs OFF (Open 80 RPS x 1.5s) ---
  1. Direct 127.0.0.1 (KA ON)      | p50=  6.6ms | p95=  6.8ms | PeakInFl= 1 (Little~0.5) | NewTCP=-
  2. WAN ~24ms RTT (KA ON)         | p50= 31.7ms | p95= 34.2ms | PeakInFl= 4 (Little~2.5) | NewTCP=4
  3. WAN ~24ms RTT (KA OFF - TRAP) | p50= 44.3ms | p95= 45.8ms | PeakInFl= 4 (Little~3.5) | NewTCP=120
  4. Fix: WAN ~24ms RTT (KA ON)    | p50= 31.7ms | p95= 33.8ms | PeakInFl= 4 (Little~2.5) | NewTCP=4</div>

<p>All three cross-checks reinforce Chapter 2 directly: (1) On real Redis 8 (<code>2 MB allkeys-lru</code>), hammering <code>room:1</code> produces <code>99.8%</code> hits and <code>DBSIZE=1</code> (hiding the database), Uniform <code>1..800</code> triggers an eviction storm (<code>+320</code> evictions, <code>14.8%</code> hit), while realistic Zipf 80/20 reveals the true bimodal latency (<code>p50 = 0.12 ms</code> on cache hits vs. <code>p95 = 2.92 ms</code> on misses, with only <code>9</code> evictions). (2) On a slow 50 ms server capped at ~100 RPS, at <strong>150 scheduled open RPS</strong> (above the server&rsquo;s ceiling) the server rejects <code>24.9%</code> (<code>56/225</code>) and queues to <code>MaxQ = 20</code>; by contrast, closed <code>ab -c 6</code> waits for each reply before sending the next so it only self-pushes <code>89.34 RPS</code> (below the ~100 RPS cap) and reports <strong>0 errors</strong> with <code>MaxQ = 1</code> — note these are <em>two different offered load levels</em> (~89 vs. 150 RPS), so do not compare their <code>p95</code> values directly. (3) Adding ~24 ms WAN RTT lifts <code>p95</code> from <code>6.8 &rarr; 34.2 ms</code> and quadruples <code>PeakInFl</code> (<code>1 &rarr; 4</code>, tracking Little&rsquo;s Law <code>L = &lambda; &times; W</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Lesson 1.2</a>); disabling Keep-Alive forces <strong>120 new TCP handshakes</strong> (a <strong>30&times;</strong> jump over <code>4</code>) and adds another ~12 ms to <code>p95</code>.</p>

<h4>Part 3 — The same plan as a k6 script (a first look at Chapters 3 and 4)</h4>
<p><em>(k6 was not run while writing this lesson. Check your script with <code>k6 inspect k6/m2-suite.js</code>, then start with 30 seconds before you try 15 minutes.)</em></p>
<ul>
  <li>Use the seven routes and weights from your own log.</li>
  <li>One iteration sends one request, so 100 iterations per second are 100 RPS.</li>
  <li>A slow server must not lower the arrival rate.</li>
  <li>Breaking the SLO makes the run red. Only a much worse result stops the run early.</li>
</ul>
<details><summary><strong>Hint — k6 frame with TODOs</strong></summary>
<pre><code class="language-javascript"><span class="tok-comment">// k6/m2-suite.js — frame</span>
import http from 'k6/http';
import { check } from 'k6';
import { SharedArray } from 'k6/data';

const BASE = __ENV.TARGET_URL || 'http://127.0.0.1:19712';

<span class="tok-comment">// TODO 1: room ids with the skew from your log. A few rooms get most of the views</span>
const roomIds = new SharedArray('rooms', () =&gt; []);

export const options = {
  scenarios: {
    peak_mix: {
      executor: null, <span class="tok-comment">// TODO 2: which executor keeps 100 new requests per second, even when the server is slow?</span>
      exec: 'weightedMixFlow',
      <span class="tok-comment">// TODO 3: rate, duration, preAllocatedVUs and maxVUs. Estimate the VUs with L = rate x latency</span>
    },
  },
  thresholds: {
    <span class="tok-comment">// TODO 4: layer 1 (nothing dropped) and layer 2 (every body correct)</span>
    <span class="tok-comment">// TODO 5: layer 3, one p95 for each important route, using the endpoint tag</span>
    <span class="tok-comment">// TODO 6: a second, higher limit with abortOnFail and delayAbortEval</span>
  },
};

export function weightedMixFlow() {
  <span class="tok-comment">// TODO 7: choose one of the seven routes by weight, and tag the request</span>
  <span class="tok-comment">// TODO 8: check the status AND ok === true in the body</span>
  throw new Error('TODO');
}</code></pre>
</details>

<h4>Common mistakes</h4>
<ul>
  <li>Starting the clock when the request leaves. In an open model the clock starts at the planned time, or the waiting time disappears.</li>
  <li>Reading a run with dropped requests as PASS. It is <code>INVALID</code>: the plan was not carried out.</li>
  <li>Fixing the configuration and the index in one run. Then you cannot say which change helped.</li>
  <li>Trusting the p95 of a route that was called ten times. Collect at least 300 requests before you sign off.</li>
  <li>Using the same limit for the SLO and for the emergency stop. The run ends before you see where the system breaks.</li>
</ul>

<h3>🚀 Stretch challenges</h3>
<ul>
  <li><strong>Stretch 1 — Prove Poisson micro-bursts on top of Stage 3:</strong> In your <code>scripts/suite-m2.mjs</code>, replace the constant inter-arrival spacing <code>i * intervalMs</code> in <code>runOpenMixed</code> with exponential Poisson gaps (<code>-Math.log(1 - rng()) * intervalMs</code>) at the same average 100 RPS. Compare <code>Srch95</code> and <code>Book95</code> against steady spacing — notice how random clustering pushes tail latency up even when average RPS is identical (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Lesson 2.2</a>).</li>
  <li><strong>Stretch 2 — Run the skewed 160k query plan on real PostgreSQL 14:</strong> Using <code>cong-cu/pg-tam.mjs</code> from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>, load 160,000 skewed rows into PostgreSQL 14, run <code>ANALYZE bookings;</code>, inspect <code>pg_stats</code> for <code>most_common_vals</code> on <code>room_id</code>, and compare <code>EXPLAIN (ANALYZE, BUFFERS)</code> before and after creating <code>idx_bookings_room_status_created</code>.</li>
  <li><strong>Stretch 3 — Add Rule-of-3 sample-size gating to Layer 1:</strong> In <code>runOpenMixed</code>, add a check that Tier-0 <code>POST /api/bookings</code> receives at least <code>300</code> requests (<code>3 / 0.01</code> for 95% confidence on a <code>&lt; 1%</code> error budget from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Lesson 2.4</a>). Observe how a 1.5-second window flags <code>INSUFFICIENT_SAMPLES</code> for Tier 0, proving why real staging sign-offs need longer steady-state runs.</li>
</ul>

<h3>🛠 Project Milestone 2: Workload Profile, 4-Layer Test Charter &amp; Staging Parity</h3>
<p>Now apply the entire Chapter 2 workflow to the <strong>course-long project topic</strong> you chose in Milestone 0 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lab 0.4</a>) and audited in Milestone 1 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-6-lab">Lab 1.6</a>). Milestone 1 proved your ruler does not lie; <strong>Milestone 2</strong> locks <em>what</em> you test, <em>which</em> model and test types you run, <em>what</em> counts as PASS/FAIL before you press Enter, and <em>how close</em> your staging environment is to production — giving you a rock-solid blueprint before you write production k6 scripts in Chapters 3–4.</p>

<h4>What Milestone 2 means for each suggested topic</h4>
<table>
  <thead>
    <tr><th>Chosen topic</th><th>Your Chapter 2 deliverables for Milestone 2</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>LabFlow (Default)</strong></td><td>Peak registration route mix + Zipf room skew from access log · 4-layer Test Charter with Tier-0 SLO on <code>POST /api/bookings</code> · Smoke + Open Load + Soak + Breakpoint plan · Staging parity checklist (data scale + WAN RTT + config parity).</td></tr>
    <tr><td><strong>Mini E-commerce Flash Sale</strong></td><td>Browse/search/cart/checkout mix with hot SKU skew (top 20% products) · Tier-0 <code>POST /api/orders</code> SLO + Soft-200 stock-error <code>BizCheck</code> · Spike + Breakpoint with <code>abortOnFail</code> · Staging DB seeded with realistic SKU/order skew.</td></tr>
    <tr><td><strong>Event Ticketing / Clinic Booking</strong></td><td>Multi-step journey (login &rarr; seat/slot map &rarr; hold &rarr; confirm) with jittered think time · Open-model arrival rate for ticket-drop wave · Soak check for leaked seat-hold locks/pools · Parity check on keep-alive &amp; TLS/proxy timeouts.</td></tr>
    <tr><td><strong>Online Quiz / Exam System</strong></td><td>Separate open-model arrival waves for exam start (read burst) and submission deadline (write spike) · Per-endpoint SLOs so fast question-reads cannot mask slow grading submits · Soak test across a full 90-minute exam window.</td></tr>
    <tr><td><strong>Community Blog &amp; API (like cuongthai.com)</strong></td><td>Nginx log extraction stripping bots, <code>/static</code>, and healthchecks · Zipf article slug distribution · Staging parity mirroring Cloudflare + Nginx + VPS 6 GB RAM constraints + sandboxed R2/email to prevent prod pollution.</td></tr>
    <tr><td><strong>Self-chosen topic (team project / personal API)</strong></td><td>Extract or estimate READ/AUTH/WRITE mix for 4–6 core routes · Write 1-page Test Charter with 4 layers &amp; <code>BizCheck</code> · Define Smoke, Load, Soak, and Breakpoint plans · Document known staging-vs-prod gaps honestly.</td></tr>
  </tbody>
</table>

<h4>Deliverables to commit in Git for Project Milestone 2</h4>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>docs/m2-test-charter-and-parity.md</code> — 1-Page Test Charter &amp; Staging Parity Checklist</div><div class="lz-nsub">Contains the extracted workload profile (route mix, think time, Zipf skew), measurement vantage point (where latency is measured and whether WAN RTT sits inside or outside the SLO budget), locked 4-layer pass/fail criteria per endpoint, chosen test types (Smoke/Load/Soak/Breakpoint), open vs. closed model justification, and explicit staging-vs-prod parity gaps.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>scripts/suite-m2.mjs</code> (plus preview <code>k6/m2-suite.js</code>) — Automated Smoke + Open Load + Soak + Breakpoint runner</div><div class="lz-nsub">Runs Smoke first (<code>NO-GO</code> stops immediately), evaluates all 4 gate layers with <code>dropped == 0</code> and <code>BizCheck == 100%</code>, checks Soak leak slopes, and stops Breakpoint safely on <code>abortOnFail</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>manifests/m2-test-plan-report.json</code> &amp; <code>perf-log.md</code></div><div class="lz-nsub">Stores the machine-readable before/after gate report pinned to a Git commit SHA and appends each Golden-Rule optimization entry to <code>perf-log.md</code> under Git tag <code>milestone-2</code>.</div></div></div>
</div>

<div class="note-ct"><p><strong>Real incidents, &ldquo;What if…?&rdquo;, and attacker perspective for Milestone 2:</strong> (1) <strong>Real lessons from <code>cuongthai.com</code>:</strong> on <strong>02/07/2026</strong>, a stale build missing <code>/api/v1/gifs</code> returned <code>404</code> (the exact reason Smoke tests must gate every route); on <strong>18/08/2026</strong>, a Dockerfile mismatch (Alpine/musl vs. Prisma glibc) passed build and deploy yet caused ~7 minutes of <code>502</code> outages (config/image parity matters!); and in a very common mishap, running dev/test with live R2 and email credentials dumped junk files into the production bucket and triggered bounced emails (staging sandboxing is mandatory before any load test). Also note Cloudflare cuts requests exceeding ~100–125 s with HTTP <code>524</code>. (2) <strong>Public postmortems (separating overload events from config/backup incidents):</strong> For <em>public overload events</em> (qualitative accounts), <strong>HealthCare.gov (01/10/2013)</strong> suffered severe launch-day failures and <strong>Ticketmaster (15/11/2022)</strong> was overloaded during the Eras Tour presale; in addition, the <a href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">AWS us-east-1 postmortem (07/12/2021)</a> reported that an automated scaling activity triggered abnormal behavior across many clients and congested network devices. Two other well-known incidents were <em>not</em> load-testing failures, but teach environment-parity and config-validation lessons directly from their postmortems: the <a href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">GitLab.com postmortem (31/01/2017)</a> showed a version mismatch silently breaking <code>pg_dump</code> (highlighting staging-vs-production version/backup parity; recovery from a staging LVM snapshot lost ~6 hours of data), while the <a href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">Cloudflare postmortem (18/11/2025)</a> documented an auto-generated Bot Management feature file doubling past a hardcoded 200-feature limit in FL2 (<code>unwrap()</code>), leading to the lesson to validate internally generated config files as strictly as user input and keep global feature kill-switches. (3) <strong>Attacker angle &amp; defenses:</strong> attackers deliberately violate your rosy test assumptions — they send randomized cache-busting query strings to force Uniform-style eviction storms (like Part A row 2 on Redis 8), open unpooled connections without Keep-Alive, hammer uncached search/write routes outside your homepage, or probe exposed staging environments that copied production PII without WAF/rate limits (you will study traffic defense in depth in <a href="/courses/ddos-protection">DDoS Protection</a> once published). <strong>Defend by:</strong> testing both Zipf and worst-case cache-miss floors, isolating staging behind auth/VPN with synthetic PII-free data and sandboxed external integrations, enforcing per-endpoint rate limits + bounded queues, and gating every release with Smoke + 4-layer SLO checks.</p></div>

<div class="callout ok"><p><strong>🎯 Project Milestone 2 — Done when:</strong></p><ul><li><code>docs/m2-test-charter-and-parity.md</code> documents your log-derived (or justified) route mix, Zipf skew, locked 4-layer SLO criteria per endpoint, test-type schedule, and honest staging-vs-prod parity gaps.</li><li><code>scripts/suite-m2.mjs</code> proves Smoke blocks broken routes (<code>NO-GO</code>), exposes small-staging / <code>maxVUs</code> traps, passes all 4 layers only after fixing bottlenecks one change at a time, catches Soak leaks, and computes a safe 70% Breakpoint RPS.</li><li><code>manifests/m2-test-plan-report.json</code> and <code>perf-log.md</code> are committed and tagged <code>milestone-2</code> in your project repository.</li></ul></div>

<h3>How companies do this</h3>
<p>Mature backend and SRE teams never let an engineer &ldquo;just run a quick load test&rdquo; before a major release. They standardize Chapter 2 into a five-step release gate:</p>
<ol>
  <li><strong>Tech-Lead-approved 1-page Test Charter:</strong> Before spinning up load generators, the owner writes down the target RPS (derived from peak access logs &times; growth/peak factor), route mix, Zipf data skew, workload model (open for web/API, closed only for fixed internal worker pools), <strong>measurement vantage point</strong> (client over WAN vs. server-side, stating explicitly whether network RTT is inside or outside the SLO budget), and 4-layer pass/fail criteria.</li>
  <li><strong>Scheduled staging window + sandboxed dependencies:</strong> Staging runs the exact same container image and production flags (<code>NODE_ENV=production</code>, info logs, prod compression), uses anonymized production-scale skewed data, mocks/sandboxes payment/email/R2 integrations, and notifies the team channel with an explicit abort owner.</li>
  <li><strong>Mandatory Smoke &rarr; Load &rarr; Soak &rarr; Breakpoint cadence:</strong> Smoke runs on every PR in CI; Load runs against staging before every release (steady state 15–30 minutes, repeated &ge; 3 times, taking the <strong>median of the per-run <code>p95</code> values</strong> — never a <code>p95</code> of <code>p95</code>s — and requiring 3/3 runs to pass the error gate). Never add or arithmetic-average <code>p95</code> values across runs or endpoints (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Lesson 1.1</a>): merge the underlying histograms/samples for a combined distribution, or report the <strong>median of per-run <code>p95</code>s with its min–max range</strong>. Overnight Soak (4–12 hours) runs weekly or before major migrations; Breakpoint with a separate safety-cutoff <code>abortOnFail</code> runs quarterly for capacity planning.</li>
  <li><strong>Automated 4-layer CI/staging verdict:</strong> Pipelines fail automatically if <code>dropped_iterations &gt; 0</code> (<code>INVALID</code>), if any business check fails (Soft 200), if any Tier-0 endpoint breaches its own <code>OK_p95</code>/error SLO, or if Guardrails (event-loop lag, pool saturation, memory slope) cross warning thresholds.</li>
  <li><strong>Before/after performance report + controlled production validation:</strong> Every optimization PR attaches a before/after table pinned to commit SHAs. For gaps staging can never replicate, teams climb the safe production ladder: passive RUM &rarr; Canary comparison &rarr; read-only (<code>GET</code>/<code>HEAD</code>) shadow mirroring &rarr; off-peak synthetic checks.</li>
</ol>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] &ldquo;Your teammate ran <code>ab -c 6</code> on <code>GET /</code> in staging and got <code>p95 = 0.5 ms</code>. Why would you still block Monday&rsquo;s launch?&rdquo;</strong><br/>
    <em>Sample answer:</em> Five separate reasons from Chapter 2: (1) no Smoke test ran on write/checkout routes (a Soft HTTP 200 or 404 bug could be live), (2) <code>ab</code> is a closed wait-then-send model that self-throttles when the server slows down, (3) hammering <code>GET /</code> or one cached ID misses heavy search/write routes and Zipf cache misses, (4) a global blended <code>p95</code> hides failing Tier-0 endpoints, and (5) small uniform staging over loopback hides query-plan blowups, config drift, and WAN RTT.<br/>
    <em>Follow-up &ldquo;Why?&rdquo;:</em> &ldquo;If you only had 30 minutes before launch, which single test would you run first?&rdquo; — A multi-route <strong>Smoke test</strong> with JSON body assertions (<code>BizCheck</code>) on every critical journey step, because if checkout is returning 404 or Soft 200, running a heavy load test is pointless.<br/>
    <em>Common mistake:</em> Saying &ldquo;just increase <code>ab -c</code> to 500&rdquo; instead of fixing the workload model, route mix, and assertions.</li>
  <li><strong>[1–2 years] &ldquo;We switched our load test from closed VUs to open arrival rate, set <code>maxVUs = 4</code>, and suddenly errors dropped to 0%. Did the backend get faster?&rdquo;</strong><br/>
    <em>Sample answer:</em> No — the load generator starved and turned the open test back into a closed test. When all 4 VUs are busy waiting on slow responses, new scheduled arrivals get dropped (<code>dropped_iterations &gt; 0</code>; in our lab, <code>15/150</code> arrivals dropped). That is a Layer-1 <strong>Validity</strong> failure (<code>INVALID</code>), not a <code>PASS</code>. Fix <code>maxVUs</code> using Little&rsquo;s Law (<code>&lambda; &times; W_peak</code> plus buffer) and gate CI on <code>dropped_iterations == 0</code>.<br/>
    <em>Follow-up &ldquo;Why?&rdquo;:</em> &ldquo;When IS a closed workload model actually the right choice?&rdquo; — When the real caller is a fixed-size synchronous worker pool (for example, 4 queue consumers pulling one job at a time), where concurrency genuinely cannot exceed the worker count.<br/>
    <em>Common mistake:</em> Reporting the lower latency from a VU-starved run as a valid test result without checking <code>dropped_iterations</code>.</li>
  <li><strong>[1–2 years] &ldquo;Our staging load test passed with <code>search p95 = 3 ms</code>, yet production search hit <code>60+ ms</code> on day one with the exact same code and indexes. How could that happen?&rdquo;</strong><br/>
    <em>Sample answer:</em> Staging lacked data and environment parity. Two common causes we measured in this lab: (1) <strong>data volume &amp; skew</strong> — 400 uniform rows scan fast and sort cheaply, whereas 160,000 skewed rows (45% in one hot room) force scanning tens of thousands of rows plus a temporary B-tree sort until a composite index <code>(room_id, status, created_at DESC)</code> is added; and (2) <strong>config &amp; network drift</strong> — debug logging, heavy synchronous <code>gzip-9</code>, or ~24 ms WAN RTT plus disabled Keep-Alive never show up on loopback staging.<br/>
    <em>Follow-up &ldquo;Why?&rdquo;:</em> &ldquo;If staging has 1/4 the CPU of production, can we just multiply staging&rsquo;s passing RPS by 4?&rdquo; — Never. Shared bottlenecks (a single DB writer lock, connection pool ceiling, or hot row) stop throughput from scaling linearly.<br/>
    <em>Common mistake:</em> Blaming &ldquo;cloud network randomness&rdquo; without checking row counts, data skew (<code>pg_stats</code>), query plans, and production config flags.</li>
  <li><strong>[3+ years] &ldquo;Design a complete performance sign-off plan for a new semester registration API launching next week.&rdquo;</strong><br/>
    <em>Sample answer:</em> Start by mining peak Nginx access logs (filtering healthchecks/static/bots) to get the true READ/AUTH/WRITE mix, think times, and Zipf skew. Lock a 1-page Test Charter with a 4-layer gate (Validity <code>dropped=0</code> &amp; Rule-of-3 sample floor, Correctness <code>BizCheck=100%</code>, per-endpoint Tier-0 SLOs separating <code>2xx</code> from <code>5xx</code>, and resource Guardrails). Run Smoke first (<code>GO/NO-GO</code>), then Open-Model Load on a prod-parity staging box (same image/flags, skewed production-scale data, sandboxed R2/email, realistic WAN RTT) for 15–30 minutes &times; 3 runs, an overnight Soak (4–12 hours) to catch slow memory/pool leaks, and a Breakpoint ramp with <code>abortOnFail</code> to confirm &ge;30% headroom above expected peak. On launch day, validate remaining staging gaps via passive RUM and a small Canary before 100% cutover.<br/>
    <em>Follow-up &ldquo;Why?&rdquo;:</em> &ldquo;Why not shadow-mirror live registration traffic to the new version instead of running staging tests?&rdquo; — Shadow mirroring is strictly safe for read-only (<code>GET</code>/<code>HEAD</code>) routes; mirroring <code>POST /api/bookings</code> would duplicate bookings, corrupt inventory, or trigger real external side effects.<br/>
    <em>Common mistake:</em> Skipping the written Test Charter or forgetting to separate <code>POST</code> write routes from read-only mirroring.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run the starter <code>node chay/perf-2-6-lab/01-naive-staging-plan-starter.mjs</code>. Note how <code>Global_p95 = 0.48 ms</code> hides <code>POST /api/bookings called=0</code>, <code>GET /api/rooms/search called=0</code>, <code>cacheHit=100.0%</code>, and the 400-row staging database.</li>
<li>Run your own suite <code>node scripts/suite-m2.mjs</code> and compare it with the reference result in section 6. Check all five stages: raw <code>/api/health</code> noise removal in Stage 1, Smoke catching Soft HTTP 200 in Stage 2, the 5-row progression <code>A (false green) &rarr; B (INVALID) &rarr; C (FAIL) &rarr; D (FIX 1 still FAIL) &rarr; E (FIX 2 PASS)</code> in Stage 3, the Window-5 pool exhaustion in Stage 4A, and the <code>abortOnFail</code> safe target in Stage 4B.</li>
<li>Run the independent cross-check <code>node chay/perf-2-6-lab/03-redis-zipf-and-network-parity.mjs</code> (requires <code>cong-cu/redis-tam.mjs</code> from Lesson 0.3, local Redis, and <code>ab</code>). Compare Redis <code>+Evict</code> across Constant/Uniform/Zipf, closed <code>ab</code> vs. open 150 RPS, and <code>NewTCP</code> with Keep-Alive ON vs. OFF over ~24 ms WAN RTT.</li>
<li>Experiment: in your <code>scripts/suite-m2.mjs</code>, tighten the locked Charter threshold for <code>searchP95</code> from <code>45</code> to <code>15</code> ms (below the ~24 ms WAN RTT!) and re-run to confirm Row E flips from <code>PASS</code> to <code>FAIL</code> — proving why every Test Charter must state where latency is measured and whether WAN RTT sits inside or outside the SLO budget (then restore <code>45</code>).</li>
<li>Create <code>docs/m2-test-charter-and-parity.md</code> and <code>manifests/m2-test-plan-report.json</code> in your course project repository, append your Chapter 2 measurements to <code>perf-log.md</code>, and tag the commit <code>milestone-2</code>.</li>
</ol>
<pre><code class="language-bash">node chay/perf-2-6-lab/01-naive-staging-plan-starter.mjs
node scripts/suite-m2.mjs
node chay/perf-2-6-lab/03-redis-zipf-and-network-parity.mjs</code></pre>
<p><strong>Done when:</strong> All three scripts exit with code <code>0</code> on your machine; your <code>scripts/suite-m2.mjs</code> prints <code>Smoke BEFORE =&gt; NO-GO</code>, <code>B =&gt; INVALID</code>, <code>C/D =&gt; FAIL</code>, <code>E =&gt; PASS (4/4 layers)</code>, <code>Soak AFTER =&gt; PASS</code>, and <code>overall_verdict: "PASS"</code>; and your project repo has <code>docs/m2-test-charter-and-parity.md</code> tagged <code>milestone-2</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Workload profile</span><span class="v">The real traffic shape extracted from peak access logs: normalized route ratios, READ/AUTH/WRITE split, think-time percentiles, and Zipf ID skew.</span></div>
  <div class="kv"><span class="k">Test Charter (4-layer gate)</span><span class="v">A pass/fail contract locked before running that fixes the measurement vantage point (RTT inside/outside budget) and 4 layers: L1 Validity (<code>dropped=0</code>), L2 Correctness (<code>BizCheck</code>), L3 Per-Endpoint SLO, and L4 Resource Guardrails.</span></div>
  <div class="kv"><span class="k">ELD (Event Loop Delay, <code>ELD_p99</code>)</span><span class="v">Delay before Node.js&rsquo;s event loop runs scheduled callbacks when synchronous CPU/DB work stalls the main thread, measured via <code>perf_hooks.monitorEventLoopDelay()</code>; the <code>25 ms</code> guardrail here is chosen for this lab, not a universal standard.</span></div>
  <div class="kv"><span class="k">Soft HTTP 200</span><span class="v">A silent failure where an API returns HTTP status <code>200 OK</code> while its JSON body reports an error (<code>ok: false</code>), invisible without body assertions.</span></div>
  <div class="kv"><span class="k">VU starvation (<code>dropped_iterations</code>)</span><span class="v">When an open-model load generator hits <code>maxVUs</code> and drops scheduled arrivals, silently turning the run into a closed model and marking it <code>INVALID</code>.</span></div>
  <div class="kv"><span class="k">Staging parity</span><span class="v">Matching production runtime versions, configuration flags, skewed data volume, and network RTT/Keep-Alive behavior closely enough so bottlenecks actually surface.</span></div>
  <div class="kv"><span class="k">Soak test</span><span class="v">Sustained moderate load over hours to expose slow, cumulative failures such as memory leaks, connection-pool leaks, or disk exhaustion.</span></div>
  <div class="kv"><span class="k">Breakpoint test (<code>abortOnFail</code>)</span><span class="v">Stepped open-model ramp with an automatic safety cutoff to find the maximum SLO-passing RPS and derive a ~70% safe operating target.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A naive staging sign-off (<code>c=4</code> closed loop on <code>GET /</code> and <code>/api/rooms/1</code> over 400 rows and loopback) printed <code>Global_p95 = 0.48 ms</code> and <code>14,115 RPS</code> while hiding five real Chapter 2 failures — including a completely broken <code>POST /api/bookings</code> returning Soft HTTP 200.</li>
  <li>Always build scenarios from peak Nginx logs (stripping healthchecks, static files, and bot 404s — <code>32.2%</code> noise in Stage 1), normalize dynamic IDs, and keep realistic Zipf skew (verified on real Redis 8 where Constant <code>room:1</code> faked <code>99.8%</code> hit, Uniform caused <code>+320</code> evictions, and Zipf showed bimodal <code>0.12 / 2.92 ms</code> latency).</li>
  <li>Lock a 4-layer Test Charter <em>before</em> running and put a fast Smoke check (with <code>BizCheck</code>) in front of every load campaign so broken builds stop in milliseconds (<code>NO-GO</code>).</li>
  <li>Use open-model arrival rates for public web APIs with sufficient <code>maxVUs</code> (starving <code>maxVUs=4</code> dropped <code>15/150</code> arrivals and invalidated the run; at <code>150 RPS</code> scheduled above the ~100 RPS ceiling, the server rejected <code>24.9%</code>, whereas closed <code>ab -c 6</code> waited for replies so it only pushed <code>~89 RPS</code> with <code>0</code> errors — two different load levels whose <code>p95</code> cannot be compared directly).</li>
  <li>Staging parity requires matching config flags, skewed data volume, and WAN RTT + Keep-Alive (with the Charter stating whether RTT sits inside the SLO budget): fixing config drift alone (<code>FIX 1</code>) left <code>Srch95 = 54.1 ms</code> and <code>ELD99 = 28.46 ms</code> failing until adding a composite covering index (<code>FIX 2</code>) cleared all 4 layers in the compressed mechanism demo (<code>28.1 ms</code>, <code>12.7 ms</code>; real Tier-0 sign-off needs &ge;300 samples under Rule-of-3); disabling Keep-Alive over 24 ms RTT jumped new TCP handshakes <code>30&times;</code> (<code>4 &rarr; 120</code>).</li>
  <li>Pair Load with Soak (catching a <code>409</code> pool leak via <code>PoolFree</code>/<code>Leaked</code> and unbounded <code>AuditKeys</code> before Window-5 503 collapse; real Soak tracks post-GC heap slopes over hours, not 2-second warm-up points) and Breakpoint with a separate safety-cutoff <code>abortOnFail</code> (SLO breach at <code>340 RPS</code> &ne; abort at <code>420 RPS</code>; Little&rsquo;s Law gives <code>8 / 0.025 = 320 RPS</code> cap, max SLO-passing <code>260 RPS</code> &rarr; <code>182 RPS</code> at a conventional <code>70%</code> safety margin), then lock Milestone 2 in Git before starting k6 in Chapter 3.</li>
</ul>

<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Official Documentation</span><span class="lc-sub">Reference for scenarios, arrival-rate executors, SharedArray, tagged thresholds, abortOnFail, and dropped_iterations.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 — Open and Closed Models</span><span class="lc-sub">Official guide explaining why arrival-rate executors model public web traffic and how VU starvation distorts open tests.</span></span>
</a>
<a class="link-card" href="https://www.usenix.org/conference/nsdi-06/open-versus-closed-cautionary-tale" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Schroeder et al. (USENIX NSDI 2006) — Open versus Closed: A Cautionary Tale</span><span class="lc-sub">Foundational systems paper proving how closed workload generators mask tail latency and saturation compared to open models.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Alerting on SLOs</span><span class="lc-sub">Reference for translating long-term user SLOs and error budgets into actionable pass/fail gates.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Apache HTTP Server — ab (ApacheBench)</span><span class="lc-sub">Official documentation for the closed-model tool cross-checked in Part B of 03-redis-zipf-and-network-parity.mjs.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🟥</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Reference for maxmemory, allkeys-lru eviction, DBSIZE, and INFO stats measured in Part A of the cross-check script.</span></span>
</a>
<div class="note-ct"><p><strong>Next up:</strong> Lock in everything from Chapter 2 with the 8-question scenario check in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-7-quiz">Quiz 2.7</a>, then bring your Test Charter straight into production-grade k6 scripts starting in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-1-gioi-thieu">Lesson 3.1</a>.</p></div>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Lab 2.6 &amp; Mốc dự án 2 · Thiết kế bài load test trung thực từ đầu tới cuối</span>
<h2>Kiểm định kế hoạch test staging hời hợt, dựng bộ kịch bản tải mở thực tế và chốt Mốc dự án 2</h2>
<p class="lead">Bài lab này gom trọn năm bài học Chương 2 thành một phiếu việc giống hệt đi làm: vạch trần năm lỗi thiết kế test giấu sau báo cáo staging &ldquo;xanh mướt&rdquo;, rút hồ sơ tải (workload profile) từ log Nginx giờ cao điểm, khoá Bản cam kết đo 4 lớp (Test Charter) trước khi chạy, vận hành trọn chuỗi Smoke &rarr; Load mô hình mở (lộ bẫy staging nhỏ, bẫy đói <code>maxVUs</code>, lệch cấu hình, dữ liệu lớn lệch 160.000 dòng qua mạng WAN RTT) &rarr; Soak &rarr; Breakpoint, sửa từng nút thắt theo Luật vàng, kiểm chéo với Redis 8 thật và <code>ab</code>, rồi hoàn thành Mốc dự án 2.</p>

<div class="callout ok"><p><strong>🧭 Tổng hợp trọn Chương 2:</strong> Bài lab này nối đủ năm bài học Chương 2 — <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-1-loai-test">2.1 Sáu loại test</a> (Smoke chặn cửa trước mọi thứ, Load, Soak bắt rò rỉ chậm, Breakpoint có tự ngắt <code>abortOnFail</code>), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">2.2 Mô hình tải mở vs đóng</a> (mô hình đóng tự hãm tải vs mô hình mở theo nhịp và bẫy thiếu <code>maxVUs</code>), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-3-kich-ban">2.3 Kịch bản thực tế</a> (rút tỉ lệ endpoint, thời gian nghĩ và độ lệch Zipf từ log Nginx giờ cao điểm thay vì chỉ bắn <code>GET /</code> và 1 khoá trúng cache), <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">2.4 Tiêu chí đạt/không đạt từ SLO</a> (khoá Test Charter 4 lớp trước khi chạy, ngưỡng riêng từng endpoint Tier 0 và bắt lỗi mềm Soft HTTP 200), và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-5-moi-truong">2.5 Môi trường test &amp; staging parity</a> (lệch cấu hình, staging nhỏ đều vs production lớn lệch và mạng WAN RTT + Keep-Alive).</p></div>
<div class="callout ok"><p>↪ Đã học ở các khoá nền (ôn nhanh nếu cần): <a href="/courses/api-design/learn?lessonSlug=api-12-7-trien-khai">API Design 12.7</a> (smoke test triển khai), <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-10-2-nginx-access-error">Đọc Log A–Z 10.2</a> (đọc access log Nginx), <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3</a> &amp; <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">System Design 1.4</a> (SLO và ngân sách lỗi), <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-1-staging-preview">Deploy VPS 14.1</a> (kỷ luật cấu hình staging), <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-3-thong-ke-uoc-luong">PostgreSQL 10.3</a> (thống kê lập kế hoạch truy vấn), <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-4-5-keepalive-pool">Mạng cho lập trình viên 4.5</a> (keep-alive và pool kết nối TCP), <a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">Redis 6.1</a> (bốn khuôn bộ đệm), và <a href="/courses/background-jobs/learn?lessonSlug=job-0-1-mo-hinh">Hàng đợi &amp; Tác vụ nền 0.1</a> (nhóm worker cố định). Ở bài lab này ta ghép trọn bộ để thiết kế, kiểm chứng và đóng cổng kiểm duyệt một chiến dịch load test hoàn chỉnh.</p></div>

<h3>1. Bối cảnh và đề bài như việc thật</h3>
<p>Hãy đặt mình vào tuần sát ngày ra mắt của đồ án nhóm<strong></strong> hoặc kỳ thực tập ở đội backend. Sau khi hoàn thành Mốc dự án 1 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-6-lab">Lab 1.6</a>), một bạn trong nhóm vừa code xong bản <strong>LabFlow v2.0</strong> cho tuần mở đăng ký phòng lab đầu kỳ và chạy vội một bài test &ldquo;Staging Ready&rdquo; trên máy staging nhỏ. Script của bạn ấy chạy <code>c=4</code> worker mô hình đóng bắn vào <code>GET /</code> và <code>GET /api/rooms/1</code> qua <code>127.0.0.1</code>, thấy <code>Global_p95 = 0,48 ms</code>, <code>0,00%</code> lỗi HTTP và <code>14.115 RPS</code>, liền nhắn vào nhóm: <em>&ldquo;Global p95 dưới 100 ms, 0 lỗi — staging đạt rồi, mở đăng ký thôi!&rdquo;</em></p>
<p>Tech Lead chặn lệnh phát hành ngay lập tức và giao cho bạn phiếu việc <strong>PERF-206</strong>: <em>&ldquo;Chạy nhanh trên sai lưu lượng và sai môi trường không chứng minh được gì. Hãy kiểm định lại kế hoạch test này theo đúng toàn bộ Chương 2: chỉ mặt gọi tên năm lỗi thiết kế đang che lỗi thật, rút tỉ lệ route và độ lệch phòng Zipf từ log Nginx giờ cao điểm, khoá Bản cam kết đo 4 lớp (Test Charter) trước khi chạy, thực thi chuỗi Smoke &rarr; Load mô hình mở (vạch trần bẫy staging 400 dòng, bẫy đói <code>maxVUs</code>, lệch cấu hình và bảng 160.000 dòng lệch qua WAN RTT) &rarr; Soak &rarr; Breakpoint, sửa từng nút thắt một theo Luật vàng, rồi kiểm chéo độ đa dạng dữ liệu và Keep-Alive bằng Redis 8 thật và <code>ab</code>.&rdquo;</em></p>
<p>Hãy liên tưởng bài lab này như <strong>buổi tổng duyệt quán phở trước ngày khai trương giờ trưa</strong>. Đồng đội bạn chỉ bấm giờ bốn người quen đứng ngay cửa hỏi xin tờ thực đơn (<code>GET /</code>) và gọi đi gọi lại đúng một tô đã chan sẵn (<code>room/1</code>, trúng cache 100%) trong khi kho bếp chỉ có 400 dòng nguyên liệu, chưa ai từng bước tới quầy thu ngân đặt món thật (<code>POST /api/bookings</code> — đang âm thầm từ chối đơn nhưng vẫn trả mã HTTP 200!), chưa ai ngồi đủ lâu để phát hiện nồi nước dùng bị rò (Soak), và cũng chưa ai đi từ ngoài phố xuyên đèn đỏ tới quán (độ trễ mạng WAN RTT — Round-Trip Time, thời gian khứ hồi gói tin).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chặng 1 · Hồ sơ tải</span><span class="lz-t">Rút tỉ lệ từ log Nginx giờ cao điểm (Bài 2.3)</span><span class="lz-d">Lọc bỏ nhiễu <code>/api/health</code>, tệp tĩnh và bot <code>404</code>; chuẩn hoá <code>/api/rooms/:id</code>; tính tỉ lệ READ/AUTH/WRITE, thời gian nghĩ (think time) và độ lệch phòng Zipf.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 2 · Charter &amp; Smoke</span><span class="lz-t">Khoá cổng 4 lớp &amp; chạy Smoke trước mọi thứ (2.1 &amp; 2.4)</span><span class="lz-d">Chốt ngưỡng SLO từng endpoint và luật kiểm nghiệp vụ <code>BizCheck</code> trước khi bấm chạy; bắt gọn lỗi mềm Soft HTTP 200 và thiếu route <code>404</code> trong vài chục mili-giây (<code>NO-GO</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 3 · Load mở &amp; Parity</span><span class="lz-t">Vạch trần staging 400 dòng, bẫy <code>maxVUs</code> &amp; Luật vàng (2.2 &amp; 2.5)</span><span class="lz-d">Chạy cùng hỗn hợp 100 RPS tải mở trên staging nhỏ, <code>maxVUs=4</code> bị đói (<code>INVALID</code>), bản prod lệch cấu hình + 160k dòng qua WAN ~24 ms (<code>FAIL</code>), <code>FIX 1</code> đồng bộ cấu hình (vẫn <code>FAIL</code>), và <code>FIX 2</code> thêm chỉ mục tổ hợp (<code>PASS</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 4 · Soak &amp; Breakpoint</span><span class="lz-t">Bắt rò rỉ âm thầm &amp; tìm trần an toàn (2.1)</span><span class="lz-d">Chạy Soak nén 5 cửa sổ để lôi ra rò kết nối pool trên nhánh <code>409</code> + mảng audit phình vô hạn, rồi chạy Breakpoint tăng bậc có <code>abortOnFail</code> để tính mức RPS vận hành an toàn 70%.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 5 · Kiểm chéo &amp; Mốc 2</span><span class="lz-t">Redis 8, <code>ab</code>, WAN Keep-Alive &amp; Mốc dự án 2</span><span class="lz-d">Đối chiếu Cố định vs Đều vs Zipf trên Redis 8 thật, so <code>ab</code> đóng vs tải mở, đo Keep-Alive BẬT vs TẮT qua WAN, và xuất tệp JSON báo cáo Mốc dự án 2.</span></div>
</div>

<h3>2. Yêu cầu bắt buộc</h3>
<p>Hãy tự tay hoàn thành <strong>năm yêu cầu bắt buộc</strong> sau. Gợi ý nằm ở mục 4, tiêu chí đạt nằm ở mục 6:</p>
<ol>
  <li><strong>Vạch trần đủ 5 lỗi thiết kế Chương 2 ở mã khởi đầu:</strong> Chạy <code>chay/perf-2-6-lab/01-naive-staging-plan-starter.mjs</code> và giải thích vì sao năm lỗ hổng tạo ra kết luận &ldquo;ALL GREEN&rdquo; giả tạo: (a) bỏ qua Smoke &amp; Soak (<code>POST /api/bookings</code> được gọi 0 lần trong khi đang trả lỗi mềm Soft HTTP 200), (b) mô hình đóng <code>c=4</code> tự hãm tải, (c) hỗn hợp endpoint phi thực tế + bẫy 1 khoá trúng cache 100%, (d) chỉ chấm <code>Global_p95</code> gộp không có cổng 4 lớp hay <code>BizCheck</code>, và (e) staging nhỏ đều 400 dòng, 0 ms RTT và giấu lệch cấu hình (config drift).</li>
  <li><strong>Xây bộ rút hồ sơ tải từ log Nginx và khoá Bản cam kết đo 4 lớp (Test Charter):</strong> Phân tích tệp log giờ cao điểm (<code>sample-labflow-v2-peak.log</code>), lọc nhiễu (<code>/api/health</code>, tệp tĩnh, bot <code>404</code>), chuẩn hoá <code>/api/rooms/:id</code>, rút tỉ lệ READ/AUTH/WRITE, thời gian nghĩ và độ lệch Zipf top 20%. Khoá cổng 4 lớp <em>trước khi chạy</em>, đồng thời ghi rõ <strong>điểm đo &amp; ngân sách RTT</strong> (đo tại điểm nào — phía client qua WAN proxy ~24 ms RTT hay phía server — và RTT tính <em>trong</em> hay <em>ngoài</em> ngân sách SLO; trong bài lab này các ngưỡng <code>50 / 45 / 70 ms</code> là độ trễ client-side đã gồm ~24 ms WAN RTT): Lớp 1 Hợp lệ — Validity (<code>dropped=0</code>, <code>sent &gt;= 90 RPS</code>), Lớp 2 Đúng nghiệp vụ — Correctness (<code>BizCheck = 100%</code>), Lớp 3 SLO từng endpoint (<code>rooms/:id &lt;= 50 ms</code>, <code>search &lt;= 45 ms</code>, <code>bookings &lt;= 70 ms</code>, <code>Err &lt;= 1%</code>), và Lớp 4 Hàng rào tài nguyên — Guardrail (<code>ELD_p99 &lt;= 25 ms</code>, trong đó <strong>ELD = Event Loop Delay</strong> — độ trễ vòng lặp sự kiện Node.js, đo bằng API tích hợp <code>perf_hooks.monitorEventLoopDelay({ resolution: 10 })</code> để phát hiện code đồng bộ chặn luồng chính; mốc <code>25 ms</code> là ngưỡng chọn riêng cho bài lab này, không phải chuẩn chung cho mọi hệ thống). Đặt Smoke test chặn cửa: lỗi là dừng <code>NO-GO</code> ngay.</li>
  <li><strong>Chứng minh Staging Parity (tương đương môi trường), bẫy <code>maxVUs</code> và Luật vàng dưới tải mở:</strong> Chạy đúng cùng hỗn hợp 100 RPS mô hình mở qua TCP WAN delay proxy ~24 ms RTT trên năm kịch bản đối chứng, tách từng bước sửa theo <strong>Luật vàng</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-9-bat-dau-hoc-xong">Bài 0.9</a>: một thay đổi mỗi lần, đo lại trên cùng kịch bản, ghi kết quả vào <code>perf-log.md</code>): (A) staging nhỏ 400 dòng chạy thẳng <code>127.0.0.1</code> (xanh giả), (B) prod lớn lệch 160k dòng với <code>maxVUs=4</code> (bắt buộc báo <code>INVALID</code>), (C) prod lớn lệch BEFORE (lệch cấu hình <code>gzip-9</code> + debug log, thiếu chỉ mục tổ hợp &rarr; <code>FAIL</code>), (D) <code>FIX 1</code> chỉ đồng bộ cấu hình prod (vẫn <code>FAIL</code> ở <code>search</code> và <code>ELD</code>), và (E) <code>FIX 2</code> thêm chỉ mục tổ hợp <code>(room_id, status, created_at DESC)</code> (<code>PASS</code> trọn 4/4 lớp).</li>
  <li><strong>Chạy Soak test (bắt rò rỉ) và Breakpoint test (tìm trần an toàn có <code>abortOnFail</code>):</strong> Chứng minh trong bài Soak nén 5 cửa sổ cách một lỗi quên trả kết nối pool ở nhánh <code>409</code> hiếm gặp cộng mảng audit không giới hạn nhìn êm ở các cửa sổ đầu rồi sập <code>503</code> ở Cửa sổ 5, và xác nhận bản sửa (ring buffer 60 mục + trả pool trong <code>finally</code>) phẳng lì. Sau đó chạy Breakpoint tải mở tăng bậc có tự ngắt <code>abortOnFail</code> để tìm mức RPS đạt SLO tối đa và tính tải vận hành an toàn 70%.</li>
  <li><strong>Kiểm chéo độc lập và chốt Mốc dự án 2:</strong> Chạy Redis 8 thật (<code>cong-cu/redis-tam.mjs</code> dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>) so đẩy khoá (eviction) giữa Cố định vs Đều vs Zipf, so <code>ab -c 6</code> mô hình đóng vs tải mở 150 RPS trên server chậm, và đo Keep-Alive BẬT vs TẮT qua WAN proxy ~24 ms RTT (đối chiếu Định luật Little). Xuất JSON báo cáo Mốc 2 và áp toàn bộ quy trình này vào kho dự án của bạn dưới thẻ Git <code>milestone-2</code>.</li>
</ol>

<div class="callout danger"><p><strong>Nhắc an toàn &amp; pháp lý (bắt buộc):</strong> Mọi kịch bản trong bài lab này chỉ bắn vào <code>127.0.0.1</code> (các cổng <code>19710–19716</code>), có hẹn giờ tự thoát và tắt sạch mọi server, proxy và tiến trình Redis tạm trong <code>finally</code>. Tuyệt đối không chạy tải mở, soak, breakpoint hay <code>ab</code> vào website bên ngoài, cổng trường hay máy chủ production khi chưa có văn bản đồng ý (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-2-an-toan">Bài 0.2</a>).</p></div>

<h3>3. Mã khởi đầu (chạy thật — chỉ dùng mô-đun có sẵn của Node.js)</h3>
<p>Tệp khởi đầu <code>chay/perf-2-6-lab/01-naive-staging-plan-starter.mjs</code> chạy trực tiếp trên Node 22+ (dùng <code>node:sqlite</code> có sẵn — cần Node &ge; 22.13 để chạy thẳng, hoặc thêm <code>--experimental-sqlite</code> trên Node 22.5–22.12). Script tự bật server staging nhỏ của LabFlow v2.0 ở tiến trình con riêng trên <code>127.0.0.1:19710</code> (chỉ có 400 dòng đều, <code>POST /api/bookings</code> đang lỗi mềm Soft HTTP 200, <code>/api/rooms/search</code> giấu lệch cấu hình <code>gzip-9</code>), rồi chạy bài test mô hình đóng hời hợt của đồng đội:</p>

<pre><code class="language-javascript">// chay/perf-2-6-lab/01-naive-staging-plan-starter.mjs (trích đoạn chính — bản đầy đủ ở chay/perf-2-6-lab/)
// Tiến trình con server (--server trên 127.0.0.1:19710):
//   - Chỉ có 400 dòng SQLite đều; phòng 1 được nạp sẵn vào cache RAM
//   - GET /api/rooms/search giấu lỗi lệch cấu hình nén đồng bộ gzip level 9
//   - POST /api/bookings âm thầm trả HTTP 200 { ok: false, error: 'BOOKING_LOCK_TIMEOUT' }!

// Máy phát tải hời hợt ở tiến trình cha:
// LỖI 1: Không chạy Smoke kiểm route đặt phòng/tìm kiếm; không có Soak hay Breakpoint
// LỖI 2: Mô hình đóng c=4 (chờ xong mới gửi tiếp) ngay trên 127.0.0.1 (0 ms RTT)
// LỖI 3: Chỉ bắn 50% GET / và 50% GET /api/rooms/1 (trúng cache 100%!)
await Promise.all([0, 1, 2, 3].map(async (w) =&gt; {
  for (let i = 0; i &lt; 150; i++) {
    const pathStr = (i + w) % 2 === 0 ? '/' : '/api/rooms/1';
    const r = await reqOnce(agent, pathStr);
    lats.push(r.ms);
    if (r.status &gt;= 400) httpErr++; // LỖI 4: không có BizCheck, không có cổng từng endpoint!
  }
}));</code></pre>

<p>Chạy tệp khởi đầu trên máy bạn để tận mắt thấy bản báo cáo &ldquo;xanh giả&rdquo;:</p>
<pre><code class="language-bash">node chay/perf-2-6-lab/01-naive-staging-plan-starter.mjs</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">=== Lab 2.6 Starter — Naive Staging Load Test on LabFlow v2.0 (127.0.0.1:19710, 1 run) ===
Env: darwin arm64 | Node v26.8.1
Plan: CLOSED c=4 | Routes: 50% GET / + 50% GET /api/rooms/1 | Network: 127.0.0.1 (0ms RTT)
Naive Result  : Reqs=600 | RPS=14115.0 | Global_p50=0.18ms | Global_p95=0.48ms | Global_p99=1.21ms | HTTP_Err=0.00%
Naive Gate    : Global_p95 &lt; 100ms &amp; HTTP_Err &lt; 1.0% =&gt; PASS
Naive Verdict : "ALL GREEN — SHIP LABFLOW v2.0 FOR REGISTRATION WEEK!"
--- Hidden Chapter 2 Flaws on /_audit that the Naive Plan NEVER Tested ---
  [Flaw 1 - 2.1 No Smoke/Soak] POST /api/bookings called=0 times (bug: SOFT_HTTP_200 { ok:false, error:"BOOKING_LOCK_TIMEOUT" }); soak leak=unbounded audit array + pool leak on 409 branch
  [Flaw 2 - 2.2 Closed Model ] Wait-then-send c=4 self-throttles; never tests open arrival rate or maxVUs
  [Flaw 3 - 2.3 Unreal Mix   ] GET /api/rooms/search called=0 times | room/1 cacheHit=100.0% (1-key trap)
  [Flaw 4 - 2.4 Global Gate  ] Blended Global_p95 only; no per-endpoint Tier-0 SLO, no BizCheck, no 4-layer gate
  [Flaw 5 - 2.5 No Parity    ] Staging DB has only 400 rows (uniform), 0ms RTT, and hidden drift: NODE_ENV=development, log=debug, gzip=9</div>

<p><strong>Đọc kỹ hiện trường ngay trong khối output trên:</strong> Bài đo khoe <code>14.115 RPS</code> và <code>Global_p95 = 0,48 ms</code> — vậy mà <code>POST /api/bookings</code> (thao tác đặt phòng sống còn của cả tuần mở đăng ký!) bị gọi đúng <strong>0 lần</strong> và đang trả <code>{ ok: false }</code> kèm mã HTTP 200; <code>GET /api/rooms/search</code> bị gọi <strong>0 lần</strong>; <code>room/1</code> trúng bộ đệm RAM <strong>100,0%</strong>; cơ sở dữ liệu staging chỉ có vỏn vẹn <strong>400 dòng</strong>; và việc đo trực tiếp qua loopback <code>127.0.0.1</code> đã giấu sạch từng mili-giây độ trễ mạng WAN RTT và chi phí bắt tay TCP.</p>

<h3>4. Gợi ý theo ba nấc (mở từng nấc một)</h3>
<p>Hãy tự thiết kế trước. Chưa biết bắt đầu từ đâu thì mở nấc 1, cần cấu trúc thì mở nấc 2, cần khung mã thì mở nấc 3.</p>

<details><summary><strong>Gợi ý nấc 1/3 — hướng nghĩ</strong></summary>
<p>Đừng vội nhảy vào sửa code — hãy sửa <strong>kế hoạch đo</strong> trước. Rút tỉ lệ endpoint thật và độ lệch mã phòng từ log Nginx giờ cao điểm (lọc bỏ <code>/api/health</code>, tệp tĩnh, bot <code>404</code>). Viết Bản cam kết đo 4 lớp (Test Charter) trước khi chạm tới server, rồi đặt một bài <strong>Smoke test</strong> quét đủ 7 route (kiểm cả mã HTTP lẫn nội dung JSON <code>ok === true</code>) ngay ngoài cửa để bản dựng hỏng bị chặn trong vài chục mili-giây.</p>
</details>

<details><summary><strong>Gợi ý nấc 2/3 — API cần dùng và bài cần ôn</strong></summary>
<p>Đặt song song cả hai cơ sở dữ liệu trong tiến trình API ở <code>:19711</code>: một bảng staging nhỏ 400 dòng đều và một bảng prod lệch 160.000 dòng (45% số dòng dồn vào <code>room_id = 1</code>, 90% là <code>confirmed</code>), rồi dựng một TCP WAN delay proxy bằng <code>net.createServer</code> (+12 ms mỗi chiều &asymp; 24 ms RTT) đứng trước ở <code>:19712</code>. Ở máy phát tải mô hình mở, thêm trần <code>maxVUs</code> đếm lượt bị rơi (<code>dropped</code>), đo độ trễ thật <code>performance.now() - intended</code>, và chấm trọn 4 lớp cổng (L1 Hợp lệ, L2 BizCheck, L3 SLO từng route, L4 <code>ELD_p99</code>) sau mỗi lần chạy.</p>
<p>Các mảnh cần dùng: <code>performance.now()</code>, <code>setTimeout</code>, <code>monitorEventLoopDelay</code>, <code>http.Agent</code> có keep-alive. Ôn <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-1-loai-test">Bài 2.1</a> về smoke, soak và breakpoint, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Bài 2.2</a> về mô hình mở, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-3-kich-ban">Bài 2.3</a> về cách đọc log, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Bài 2.4</a> về bốn lớp và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-5-moi-truong">Bài 2.5</a> về staging giống production.</p>
</details>

<details><summary><strong>Gợi ý nấc 3/3 — khung mã có TODO</strong></summary>
<p>Lưu khung này thành <code>scripts/suite-m2.mjs</code>. Nó dừng ở <code>TODO</code> đầu tiên. Bạn cũng cần API để đo và proxy tạo độ trễ ở nấc 2.</p>
<pre><code class="language-javascript"><span class="tok-comment">// scripts/suite-m2.mjs — khung</span>
import { readFileSync } from 'node:fs';

<span class="tok-comment">// Chốt các con số này trước lần chạy đầu tiên. Thấy kết quả rồi thì không đổi nữa.</span>
const CHARTER = {
  targetRps: 100,
  roomP95: null, searchP95: null, bookP95: null, <span class="tok-comment">// TODO 0: mili-giây, đo ở đâu?</span>
  maxErrPct: null, minBizPct: null, eldP99: null, <span class="tok-comment">// TODO 0</span>
};

<span class="tok-comment">// TODO 1: từ log ra { mix, thinkTime, roomSkew }. Dòng nào là nhiễu? Gộp /api/rooms/17 thế nào?</span>
function readProfile(logText) {
  throw new Error('TODO 1: readProfile');
}

<span class="tok-comment">// TODO 2: gọi mỗi route một lần. Trả GO hoặc NO-GO. Trả 200 mà ok:false cũng là hỏng</span>
async function smoke(baseUrl) {
  throw new Error('TODO 2: smoke');
}

async function runOpenMixed(baseUrl, profile, { targetRps, seconds, maxVUs }) {
  const intervalMs = 1000 / targetRps;
  const t0 = performance.now();
  for (let i = 0; i &lt; targetRps * seconds; i++) {
    const intended = t0 + i * intervalMs; <span class="tok-comment">// thời điểm yêu cầu này PHẢI được gửi</span>
    <span class="tok-comment">// TODO 3a: chờ tới thời điểm đó, không chờ câu trả lời trước</span>
    <span class="tok-comment">// TODO 3b: mọi VU đang bận: bạn đếm vào đâu?</span>
    <span class="tok-comment">// TODO 3c: độ trễ tính từ thời điểm nào?</span>
    <span class="tok-comment">// TODO 3d: giữ số đo theo từng route, và đếm phản hồi có thân sai</span>
    throw new Error('TODO 3: runOpenMixed at ' + intended);
  }
}

<span class="tok-comment">// TODO 4: INVALID, PASS hoặc FAIL. Xét lớp nào trước, vì sao?</span>
function judge(run) {
  throw new Error('TODO 4: judge');
}

<span class="tok-comment">// TODO 5: soak năm cửa sổ. Sau mỗi cửa sổ, in số chỗ trống của pool và độ dài danh sách audit</span>
<span class="tok-comment">// TODO 6: breakpoint theo bậc. Một giới hạn cho SLO và một giới hạn cao hơn để dừng</span>

const profile = readProfile(readFileSync('sample-labflow-v2-peak.log', 'utf8'));
if ((await smoke(process.env.BASE_URL)) !== 'GO') process.exit(1);
console.log(judge(await runOpenMixed(process.env.BASE_URL, profile, { targetRps: CHARTER.targetRps, seconds: 1.5, maxVUs: 60 })));</code></pre>
</details>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tin kết quả &ldquo;xanh&rdquo; trên staging nhỏ hoặc dùng <code>Global_p95</code> gộp không có <code>BizCheck</code>.</strong> Ở Chặng 3 bên dưới, đúng cùng hỗn hợp 100 RPS vượt dễ dàng trên staging nhỏ 400 dòng (<code>Srch95 = 3,1 ms</code>, <code>Book95 = 13,1 ms</code>) nhưng vỡ trận trên bảng 160.000 dòng lệch qua WAN 24 ms RTT (<code>Srch95 = 61,4 ms</code>, <code>Book95 = 83,5 ms</code> — cả hai đều vỡ SLO). Nguy hiểm hơn, ở dòng C, <code>Global95</code> toàn cục chỉ báo <code>58,3 ms</code> trong khi route Tier 0 <code>POST /api/bookings</code> đã vọt lên <code>83,5 ms</code>, còn ở Chặng 2 chính <code>POST /api/bookings</code> trả mã HTTP <code>200</code> nhưng thân JSON ghi <code>{ ok: false }</code>! Thiếu dữ liệu lệch cỡ production, thiếu ngưỡng riêng từng endpoint và thiếu kiểm thân phản hồi, bản phát hành hỏng sẽ lọt thẳng qua cổng kiểm duyệt (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Bài 2.4</a> &amp; <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-5-moi-truong">Bài 2.5</a>).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đặt thiếu <code>maxVUs</code> trong bài test mở hoặc chạy Soak mà chỉ nhìn mỗi <code>p95</code>.</strong> Khi máy phát tải mô hình mở cạn VU (<code>maxVUs=4</code> ở dòng B bên dưới), nó bỏ rơi <code>15/150</code> lượt đến theo lịch và âm thầm biến ngược thành mô hình đóng — che bớt áp lực độ trễ đằng sau một lượt chạy <code>INVALID</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Bài 2.2</a>). Tương tự, trong bài Soak test (Chặng 4A bên dưới), suốt 4 cửa sổ đầu có đúng <strong>0 lỗi HTTP <code>503</code></strong> trong khi <code>PoolFree</code> cạn dần <code>7 &rarr; 5 &rarr; 3 &rarr; 1/8</code> (<code>Leaked</code> tăng <code>1 &rarr; 7</code>) và <code>AuditKeys</code> phình không chặn <code>32 &rarr; 128</code>; dừng sớm hoặc bỏ qua các bộ đếm tài nguyên là bỏ lọt cú sập ở Cửa sổ 5 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-1-loai-test">Bài 2.1</a>). Lưu ý số đo <code>Heap</code> V8 trong ~2 giây ở lab nén chỉ là minh hoạ — trên Soak thật phải theo dõi <code>heapUsed</code> sau GC qua hàng giờ.</p></div>

<h3>5. Rubric chấm điểm (Tổng 10 điểm)</h3>
<p>Tự chấm bài của bạn thật trung thực theo năm tiêu chí dưới đây trước khi đánh dấu hoàn thành Lab 2.6:</p>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Đạt trọn điểm khi</th><th>Điểm</th></tr>
  </thead>
  <tbody>
    <tr><td>1. Kiểm định Starter &amp; Hồ sơ log (2.3)</td><td>Chỉ rõ đủ 5 lỗi trong <code>01-naive-staging-plan-starter.mjs</code>; lọc nhiễu log Nginx cao điểm (chứng minh <code>/api/health</code> từng đứng hạng #1), chuẩn hoá <code>/api/rooms/:id</code>, rút tỉ lệ READ/AUTH/WRITE, think time và độ lệch Zipf.</td><td>2,0</td></tr>
    <tr><td>2. Test Charter &amp; Cổng Smoke (2.1 &amp; 2.4)</td><td>Khoá tiêu chí 4 lớp <em>trước khi</em> chạy; Smoke test bắt gọn cả lỗi mềm Soft HTTP 200 (<code>POST /api/bookings</code>) lẫn 404 (<code>/api/bookings/me</code>) trong vài chục ms (<code>NO-GO</code>) và đạt 7/7 (<code>GO</code>) sau khi vá route.</td><td>2,0</td></tr>
    <tr><td>3. Load mở, Parity &amp; Luật vàng (2.2 &amp; 2.5)</td><td>Chứng minh staging 400 dòng xanh giả, L1 <code>INVALID</code> khi <code>maxVUs=4</code>, L3+L4 <code>FAIL</code> trên 160k lệch + drift + WAN RTT, cải thiện một phần với <code>FIX 1</code> (vẫn <code>FAIL</code>), và <code>PASS</code> 4/4 lớp sau <code>FIX 2</code> chỉ mục tổ hợp (bỏ <code>USE TEMP B-TREE</code>).</td><td>2,0</td></tr>
    <tr><td>4. Rò rỉ Soak &amp; Tự ngắt Breakpoint (2.1)</td><td>Bắt được rò pool nhánh <code>409</code> (<code>PoolFree</code>/<code>Leaked</code>) lẫn mảng audit phình vô hạn (<code>AuditKeys</code>) qua 5 cửa sổ Soak (giải thích rõ vì sao <code>Heap</code> V8 trong ~2 giây chỉ là minh hoạ và xác nhận bản sửa), rồi tìm mức RPS đạt SLO tối đa bằng Breakpoint có ngưỡng tự ngắt <code>abortOnFail</code> tách riêng khỏi SLO (vi phạm SLO &ne; tự ngắt) và tính tải an toàn 70%.</td><td>2,0</td></tr>
    <tr><td>5. Kiểm chéo &amp; Kho Git Mốc 2</td><td>Chạy Redis 8 thật (Cố định vs Đều vs Zipf), so <code>ab</code> đóng vs mở 150 RPS, đo WAN Keep-Alive BẬT vs TẮT; xuất JSON Mốc 2 và commit đầy đủ tài liệu dự án gắn thẻ <code>milestone-2</code>.</td><td>2,0</td></tr>
  </tbody>
</table>

<h3>✅ Tự kiểm: yêu cầu, tiêu chí đạt và lỗi hay gặp</h3>
<p>LabFlow là dự án của chính bạn, nên bài này chỉ đưa yêu cầu, con số tham khảo và gợi ý, không đưa lời giải hoàn chỉnh. Bằng chứng bạn làm được là một lần chạy trên máy bạn đạt đủ các tiêu chí bên dưới.</p>

<h4>Phần 1 — Trọn quy trình Chương 2 trong một script</h4>
<table>
  <thead><tr><th>Chặng</th><th>Yêu cầu</th><th>Đạt khi</th></tr></thead>
  <tbody>
    <tr><td>1. Hồ sơ tải</td><td>Đọc log giờ cao điểm, bỏ nhiễu, gộp URL.</td><td><code>/api/health</code> biến mất, <code>GET /api/rooms/:id</code> chiếm khoảng 40% lưu lượng, và 20% phòng đứng đầu nhận khoảng 84% lượt xem.</td></tr>
    <tr><td>2. Smoke</td><td>Kiểm đủ bảy route trước khi bắn tải.</td><td>Bản hỏng ra <code>NO-GO</code>. Bản đã sửa ra <code>7/7</code> và <code>GO</code>.</td></tr>
    <tr><td>3. Load</td><td>Chạy cùng một kế hoạch 100 RPS qua năm kịch bản.</td><td>A <code>PASS</code> (xanh giả), B <code>INVALID</code>, C <code>FAIL</code>, D <code>FAIL</code>, E <code>PASS</code>.</td></tr>
    <tr><td>4A. Soak</td><td>Năm cửa sổ, trước và sau khi sửa rò rỉ.</td><td>Trước: chỗ trống của pool tụt về 0 và xuất hiện <code>503</code>. Sau: mọi cửa sổ đều <code>PoolFree=8/8</code> và <code>Leaked=0</code>.</td></tr>
    <tr><td>4B. Breakpoint</td><td>Tăng tải theo từng bậc và dừng an toàn.</td><td>Báo cáo nêu bậc cuối còn đạt SLO, bậc làm lượt chạy phải dừng, và 70% của con số đầu.</td></tr>
  </tbody>
</table>

<p>Bạn viết <code>scripts/suite-m2.mjs</code> rồi chạy vào API của mình hoặc một API giả nhỏ:</p>
<pre><code class="language-bash">node scripts/suite-m2.mjs</code></pre>

<p><strong>Kết quả tham khảo</strong> (lấy từ một lần chạy thật trước đó, Node.js, macOS arm64; dùng để so, số của bạn có thể khác ở chỗ có ghi chú):</p>
<div class="out">Env: darwin arm64 | Node v26.8.1 | Ports: API :19711, WAN Proxy :19712 (~24ms RTT), Soak :19713

--- [Stage 1] Workload Profile Extracted from Peak Nginx Log (Lesson 2.3) ---
  Log lines=2295 | Noise filtered=740 (32.2%) | Kept=1555
  BEFORE (raw top #1): GET /api/health (380 hits — healthcheck noise!)
  AFTER  (normalized): GET /api/rooms/:id=39.9% | POST /api/auth/login=12.9% | GET /api/rooms=12.9% | GET /api/rooms/search=12.9% | GET /=8.6% | POST /api/bookings=6.5% | GET /api/bookings/me=6.5%
  Mix split          : READ=80.6% | AUTH=12.9% | WRITE=6.5%
  Think time &amp; Skew  : Think p50=7s p95=12s | Top 20% rooms=83.9% views (room/1=47.6%)

--- [Stage 2] Pre-Locked Test Charter &amp; Smoke Gate (Lessons 2.1 &amp; 2.4) ---
  Charter (locked BEFORE runs @100 RPS Open, WAN ~24ms RTT):
    L1 Validity: dropped=0, sent&gt;=90 RPS | L2 Correctness: BizCheck=100% | L3 SLO: rooms/:id&lt;=50ms, search&lt;=45ms, bookings&lt;=70ms, Err&lt;=1% | L4 Guard: ELD&lt;=25ms
  Smoke BEFORE (broken)      : 5/7 passed in 33.7ms =&gt; NO-GO | Fails: POST /api/bookings(HTTP 200, ok=false), GET /api/bookings/me(HTTP 404, ok=false)
  Smoke AFTER  (routes ok)   : 7/7 passed in 53.9ms =&gt; GO

--- [Stage 3] Open-Model Mixed Load (100 RPS x 1.5s) — Parity, maxVUs Trap &amp; Golden Rule ---
Scenario                       | Sent/Drp | Global95 | Room95 | Srch95 | Book95 | Biz%  | ELD99 | Gate Verdict
A. Staging 400r Direct (TRAP)  | 150/0    |   10.6ms |  2.6ms |  3.1ms | 13.1ms |  100% |  12.3 | PASS (false green)
B. Prod 160k+WAN maxVUs=4 TRAP | 135/15   |   55.4ms |   28ms | 55.8ms | 67.1ms |  100% | 31.41 | INVALID (L1 dropped)
C. Prod BEFORE (drift+no idx)  | 150/0    |   58.3ms | 40.7ms | 61.4ms | 83.5ms |  100% |  31.1 | FAIL (L3 SLO+L4 ELD)
D. FIX 1 (prod config parity)  | 150/0    |   48.9ms | 35.4ms | 54.1ms |   55ms |  100% | 28.46 | FAIL (L3 SLO+L4 ELD)
E. FIX 2 (+composite index)    | 150/0    |     37ms | 27.3ms | 28.1ms | 49.9ms |  100% |  12.7 | PASS (4/4 layers)
  SQLite Plan BEFORE (C/D) : SEARCH bookings USING INDEX idx_room (room_id=?) -&gt; USE TEMP B-TREE FOR ORDER BY
  SQLite Plan AFTER  (E)   : SEARCH bookings USING COVERING INDEX idx_bookings_room_status_created (room_id=? AND status=?)

--- [Stage 4A] Compressed Soak Test (5 windows x 0.45s @70 RPS, POOL=8, :19713) ---
  BEFORE (unbounded audit + 409 pool leak):
    Win 1/5 | OK200=31 | 409=1 | 503= 0 | PoolFree=7/8 | Leaked=1 | AuditKeys= 32 | Heap=9.4MB
    Win 2/5 | OK200=30 | 409=2 | 503= 0 | PoolFree=5/8 | Leaked=3 | AuditKeys= 64 | Heap=11.5MB
    Win 3/5 | OK200=30 | 409=2 | 503= 0 | PoolFree=3/8 | Leaked=5 | AuditKeys= 96 | Heap=13.5MB
    Win 4/5 | OK200=30 | 409=2 | 503= 0 | PoolFree=1/8 | Leaked=7 | AuditKeys=128 | Heap=15.5MB
    Win 5/5 | OK200=15 | 409=1 | 503=16 | PoolFree=0/8 | Leaked=8 | AuditKeys=144 | Heap=16.5MB
    Soak Verdict: FAIL (Heap 9.4 -&gt; 16.5 MB, Leaked=8)
  AFTER  (ring buffer 60 + finally release):
    Win 1/5 | OK200=31 | 409=1 | 503= 0 | PoolFree=8/8 | Leaked=0 | AuditKeys= 32 | Heap=9.5MB
    Win 2/5 | OK200=30 | 409=2 | 503= 0 | PoolFree=8/8 | Leaked=0 | AuditKeys= 60 | Heap=11.3MB
    Win 3/5 | OK200=30 | 409=2 | 503= 0 | PoolFree=8/8 | Leaked=0 | AuditKeys= 60 | Heap=11.3MB
    Win 4/5 | OK200=30 | 409=2 | 503= 0 | PoolFree=8/8 | Leaked=0 | AuditKeys= 60 | Heap=11.3MB
    Win 5/5 | OK200=31 | 409=1 | 503= 0 | PoolFree=8/8 | Leaked=0 | AuditKeys= 60 | Heap=11.3MB
    Soak Verdict: PASS (Heap 9.5 -&gt; 11.3 MB, Leaked=0)

--- [Stage 4B] Breakpoint Test with abortOnFail (Open ramp, POOL=8, 25ms work, ~320 RPS cap) ---
  Step 100 RPS | Reqs= 60 | OK_p95= 27.9ms | Err= 0.0% =&gt; PASS
  Step 180 RPS | Reqs=108 | OK_p95= 28.2ms | Err= 0.0% =&gt; PASS
  Step 260 RPS | Reqs=156 | OK_p95= 27.3ms | Err= 0.0% =&gt; PASS
  Step 340 RPS | Reqs=204 | OK_p95= 62.6ms | Err= 2.5% =&gt; SLO_BREACH
  Step 420 RPS | Reqs=252 | OK_p95= 66.2ms | Err=19.4% =&gt; ABORTED!
  Breakpoint Summary: Max SLO-passing RPS=260 | Aborted at=420 RPS | Safe 70% operating target=182 RPS

--- [Stage 5] Milestone 2 Test Design &amp; Parity Report JSON ---
{
  "milestone": "milestone-2",
  "ticket": "PERF-206",
  "workload_profile": {
    "noise_filtered_pct": 32.2,
    "split": {
      "readPct": 80.6,
      "authPct": 12.9,
      "writePct": 6.5
    },
    "top20_rooms_pct": 83.9
  },
  "smoke_gate": {
    "before": "NO-GO",
    "after": "GO"
  },
  "load_gate_4_layers": {
    "staging_small_trap": {
      "search_p95_ms": 3.1,
      "verdict": "PASS"
    },
    "prod_maxvus4_trap": {
      "dropped": 15,
      "verdict": "INVALID"
    },
    "prod_before": {
      "search_p95_ms": 61.4,
      "book_p95_ms": 83.5,
      "eld_p99_ms": 31.1,
      "verdict": "FAIL"
    },
    "prod_fix1_parity": {
      "search_p95_ms": 54.1,
      "book_p95_ms": 55,
      "eld_p99_ms": 28.46,
      "verdict": "FAIL"
    },
    "prod_fix2_index": {
      "search_p95_ms": 28.1,
      "book_p95_ms": 49.9,
      "eld_p99_ms": 12.7,
      "verdict": "PASS"
    }
  },
  "soak_gate": {
    "before": "FAIL",
    "after": "PASS",
    "leaked_after": 0
  },
  "breakpoint_capacity": {
    "max_slo_passing_rps": 260,
    "aborted_at_rps": 420,
    "safe_70pct_rps": 182
  },
  "overall_verdict": "PASS"
}</div>

<h4>Đọc bảng chứng cứ Chương 2 như kỹ sư có kinh nghiệm</h4>
<p>Ở Chặng 3, hai bước sửa <code>FIX 1</code> và <code>FIX 2</code> được tách rời theo <strong>Luật vàng</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-9-bat-dau-hoc-xong">Bài 0.9</a>: <em>một thay đổi mỗi lần, đo lại trên đúng cùng kịch bản, ghi số đo vào <code>perf-log.md</code></em>). Không gộp sửa cấu hình với thêm index vào một lượt đo giúp bạn thấy rõ bước nào gỡ nút thắt nào và nút thắt nào vẫn còn (quét ~72.000 dòng + <code>USE TEMP B-TREE</code>). Đồng thời cần nhớ mọi ngưỡng độ trễ trong Test Charter này đo <strong>tại phía client qua WAN proxy ~24 ms RTT (tính RTT nằm TRONG ngân sách SLO)</strong> — không được so trực tiếp với SLO phía server không bao gồm RTT mạng.</p>
<table>
  <thead>
    <tr><th>Kịch bản (100 RPS Tải mở, đo phía client + ~24 ms WAN RTT)</th><th>Gửi / Rơi</th><th>Srch95 (SLO &le;45 ms)</th><th>Book95* (SLO &le;70 ms)</th><th>ELD99 (Guard &le;25 ms)</th><th>Kết luận cổng</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>A. Staging 400 dòng Direct</strong> (BẪY — 0 ms RTT)</td><td>150 / 0</td><td>3,1 ms</td><td>13,1 ms*</td><td>12,3 ms</td><td><strong>PASS (xanh giả)</strong></td></tr>
    <tr><td><strong>B. Prod 160k+WAN <code>maxVUs=4</code></strong></td><td>135 / <strong>15</strong></td><td>55,8 ms</td><td>67,1 ms*</td><td>31,41 ms</td><td><strong>INVALID (L1)</strong></td></tr>
    <tr><td><strong>C. Prod BEFORE</strong> (drift + thiếu idx)</td><td>150 / 0</td><td><strong>61,4 ms</strong></td><td><strong>83,5 ms*</strong></td><td><strong>31,10 ms</strong></td><td><strong>FAIL (L3 + L4)</strong></td></tr>
    <tr><td><strong>D. FIX 1</strong> (đồng bộ cấu hình prod)</td><td>150 / 0</td><td><strong>54,1 ms</strong></td><td>55,0 ms*</td><td><strong>28,46 ms</strong></td><td><strong>FAIL (L3 + L4)</strong></td></tr>
    <tr><td><strong>E. FIX 2</strong> (+ chỉ mục tổ hợp)</td><td>150 / 0</td><td><strong>28,1 ms</strong></td><td><strong>49,9 ms*</strong></td><td><strong>12,70 ms</strong></td><td><strong>PASS (4/4 lớp, minh hoạ cơ chế)</strong></td></tr>
  </tbody>
</table>
<p><em>*Cảnh báo cỡ mẫu cửa sổ nén:</em> Mỗi lượt Chặng 3 chỉ chạy <code>1,5 giây</code> (<code>150</code> request tổng). Với tỉ lệ ghi nhỏ (<code>6,5%</code> trong log gốc &asymp; <code>10</code> mẫu; ~18 mẫu với trọng số ghi 12% của lần chạy tham khảo), <code>Book95</code> còn quá ít mẫu — chưa đạt sàn Quy tắc <code>3/N = 300</code> request cho ngưỡng lỗi <code>&lt; 1%</code> — nên chuỗi <code>Book95</code> (<code>83,5 &rarr; 55,0 &rarr; 49,9 ms</code>) <strong>chỉ minh hoạ cơ chế</strong>; tuyệt đối không dùng cửa sổ nén 1,5 giây để kết luận chính thức Tier 0 đã &ldquo;đạt&rdquo; SLO.</p>

<p><strong>Bốn điểm trung thực kỹ thuật bạn PHẢI giải thích trôi chảy khi bảo vệ báo cáo:</strong></p>
<ol>
  <li><strong>Mỗi lớp của Chương 2 bắt gọn một loại lỗi riêng:</strong> Chặng 1 lọc bỏ <code>32,2%</code> dòng nhiễu (gồm <code>/api/health</code> đứng hạng #1 thô với 380 lượt) và chỉ ra <code>GET /</code> chỉ chiếm <code>8,6%</code> lưu lượng trong khi <code>GET /api/rooms/:id</code> chiếm <code>39,9%</code> với <code>83,9%</code> lượt xem tập trung vào top 20% phòng nóng. Cổng Smoke ở Chặng 2 chặn bản build hỏng chỉ trong <code>33,7 ms</code> nhờ bắt cả Soft HTTP 200 ở <code>POST /api/bookings</code> lẫn <code>404</code> ở <code>/api/bookings/me</code>.</li>
  <li><strong>Vì sao <code>FIX 1</code> là cần thiết nhưng CHƯA đủ (Luật vàng):</strong> Gỡ lệch cấu hình (<code>gzip-9</code> + ghi log debug) kéo mẫu <code>Book95</code> trong cửa sổ nén từ <code>83,5 ms &rarr; 55,0 ms</code> (minh hoạ tác động của việc đồng bộ cấu hình — chưa đủ cỡ mẫu để ký duyệt đạt Tier 0), nhưng <code>GET /api/rooms/search</code> vẫn kẹt ở <code>54,1 ms</code> (&gt; 45 ms) và <code>ELD99</code> vẫn ở <code>28,46 ms</code> (&gt; 25 ms) vì SQLite vẫn phải quét ~72.000 dòng cho phòng nóng <code>room_id=1</code> và dựng cây sắp xếp tạm B-tree đồng bộ trên luồng chính Node. Thêm chỉ mục <code>idx_bookings_room_status_created</code> ở <code>FIX 2</code> biến kế hoạch thành <code>COVERING INDEX</code>, kéo <code>Srch95</code> xuống <code>28,1 ms</code> (chỉ cao hơn sàn WAN RTT ~24 ms đã tính trong ngân sách client-side đúng ~4 ms!) và đưa <code>ELD99</code> về nền rảnh của Node (<code>12,7 ms</code>).</li>
  <li><strong>Vì sao Soak và Breakpoint không thể thay thế nhau (và bài toán đằng sau 320 &rarr; 260 &rarr; 182 RPS):</strong> Ở Chặng 4A, bằng chứng rò rỉ chắc chắn là các bộ đếm tài nguyên: suốt 4 cửa sổ đầu có đúng 0 lỗi <code>503</code> trong khi <code>PoolFree</code> cạn dần <code>7 &rarr; 5 &rarr; 3 &rarr; 1/8</code> (<code>Leaked: 1 &rarr; 8</code>) và <code>AuditKeys</code> phình vô hạn <code>32 &rarr; 144</code> rồi sập ở Cửa sổ 5 (<code>16</code> lỗi 503); sau khi sửa, <code>PoolFree</code> giữ nguyên <code>8/8</code>, <code>Leaked = 0</code> và <code>AuditKeys</code> chốt trần ở <code>60</code>. <em>Đừng lấy riêng dốc <code>Heap</code> V8 trong ~2 giây (<code>9,4 &rarr; 16,5 MB</code>) làm bằng chứng rò bộ nhớ</em> — để ý ngay cả nhánh AFTER đã sửa cũng tăng <code>9,5 &rarr; 11,3 MB</code> lúc khởi động trước khi đi ngang! Trong 2 giây đầu của V8, cấp phát khởi động nguội và thời điểm chạy GC trộn lẫn nhau nên số <code>Heap</code> ở lab chỉ là minh hoạ; Soak thật phải theo dõi <code>heapUsed</code> sau các chu kỳ GC lớn (hoặc sau <code>gc()</code>) qua hàng giờ để tìm dốc tăng đều chứ không đọc vài điểm đầu. Kế đó, Chặng 4B lý giải con số Breakpoint bằng Định luật Little <code>L = &lambda; &times; W</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Bài 1.2</a>): với bể <code>POOL = 8</code> slot và mỗi việc tốn <code>W = 25 ms = 0,025 s</code>, trần lý thuyết ở 100% tải là <code>&lambda;_max = 8 / 0,025 = 320 RPS</code>; vì hàng đợi phình vọt trước khi chạm 100% bão hoà (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-3-bao-hoa">Bài 1.3</a>), bậc cuối còn đạt SLO dừng dưới 320 ở <code>260 RPS</code>. Lưu ý thêm <strong>vi phạm SLO &ne; tự ngắt (SLO breach &ne; abort)</strong>: bậc <code>340 RPS</code> vượt SLO (<code>2,5%</code> lỗi &rarr; <code>SLO_BREACH</code>) vẫn tiếp tục để thấy rõ vùng gãy, chỉ khi vượt ngưỡng ngắt khẩn cấp tách riêng (<code>Err &ge; 5%</code> hoặc <code>p95 &gt; 120 ms</code>) ở <code>420 RPS</code> (<code>19,4%</code> lỗi) thì <code>abortOnFail</code> mới ngắt để bảo vệ staging. Cuối cùng, phép nhân <code>260 &times; 0,70 = 182 RPS</code> dùng <strong>biên an toàn quy ước 70%</strong> (chừa 30% khoảng trống cho đột biến tải, GC hoặc mất 1 máy — đây là quy tắc kinh nghiệm, không phải hằng số toán học; thực tế các đội chọn 60–75% tuỳ rủi ro ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Bài 12.1</a>).</li>
  <li><strong>Trung thực về phạm vi nén thời gian (lab vs staging thật):</strong> Để chạy trọn trong ~18 giây trên laptop, Chặng 3 dùng cửa sổ <code>1,5 giây</code> (<code>150</code> request, một lần chạy), Chặng 4A nén Soak thành <code>5 &times; 0,45 giây</code>, và Chặng 4B dùng bậc <code>0,6 giây</code> trên SQLite trong RAM. Hãy coi đây là bản chứng minh cơ chế. Trên staging thật, giữ cửa sổ ổn định của Load test từ <strong>15–30 phút</strong> (lặp &ge; 3 lần, lấy trung vị của các <code>p95</code> kèm khoảng chứ không cộng/lấy trung bình cộng các <code>p95</code>, và đạt cỡ mẫu Quy tắc <code>3/N</code> cho từng route ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Bài 2.4</a>), chạy Soak <strong>tối thiểu vài giờ (thường 4–12 giờ qua đêm)</strong> theo dõi dốc heap sau GC, và kiểm kế hoạch SQL trên PostgreSQL thật bằng <code>EXPLAIN (ANALYZE, BUFFERS)</code> (Chương 8).</li>
</ol>

<h4>Phần 2 — Kiểm chéo độc lập: Redis 8 thật (độ đa dạng dữ liệu), ApacheBench (<code>ab</code>) và WAN Keep-Alive (<code>03-redis-zipf-and-network-parity.mjs</code>)</h4>
<p><em>Điều kiện trước khi chạy:</em> Phần A cần tệp <code>cong-cu/redis-tam.mjs</code> đã dựng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a> cùng <code>redis-server</code> và <code>ioredis</code> cục bộ; Phần B cần <code>/usr/sbin/ab</code>. Mọi cổng đều nằm trên <code>127.0.0.1</code> (<code>19714–19716</code>).</p>

<pre><code class="language-bash">node chay/perf-2-6-lab/03-redis-zipf-and-network-parity.mjs</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, ApacheBench 2.3, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">=== Lab 2.6 Cross-Check — Real Redis 8 Data Variety + ApacheBench (ab) + WAN Keep-Alive ===
Env: darwin arm64 | Node v26.8.1

--- [Part A] Real Redis 8 (maxmemory=2mb, allkeys-lru, 127.0.0.1:19714) — 500 reads per pattern ---
  1. Constant room:1 (TRAP)    | Hit= 99.8% | p50= 0.06ms | p95= 0.16ms | +Evict=  0 | DBSIZE=1
  2. Uniform room:1..800       | Hit= 14.8% | p50= 2.78ms | p95= 2.93ms | +Evict=320 | DBSIZE=106
  3. Zipf 80/20 (realistic)    | Hit= 76.8% | p50= 0.12ms | p95= 2.92ms | +Evict=  9 | DBSIZE=107

--- [Part B] Closed ApacheBench (ab -c 6) vs Open 150 RPS on Slow 50ms Server (POOL=5, ~100 RPS cap) ---
  Closed ab (-c 6, 1s)  | RPS= 89.34 | Err=0 failed | p50=52ms | p95=103ms | MaxQ=1 (self-throttled!)
  Open 150 RPS (1.5s)   | GoodRPS= 96.8 | Err=24.9% (56/225) | OK_p50=246.2ms | OK_p95=254.9ms | MaxQ=20

--- [Part C] Network Parity: Direct vs WAN Proxy (~24ms RTT) &amp; Keep-Alive ON vs OFF (Open 80 RPS x 1.5s) ---
  1. Direct 127.0.0.1 (KA ON)      | p50=  6.6ms | p95=  6.8ms | PeakInFl= 1 (Little~0.5) | NewTCP=-
  2. WAN ~24ms RTT (KA ON)         | p50= 31.7ms | p95= 34.2ms | PeakInFl= 4 (Little~2.5) | NewTCP=4
  3. WAN ~24ms RTT (KA OFF - TRAP) | p50= 44.3ms | p95= 45.8ms | PeakInFl= 4 (Little~3.5) | NewTCP=120
  4. Fix: WAN ~24ms RTT (KA ON)    | p50= 31.7ms | p95= 33.8ms | PeakInFl= 4 (Little~2.5) | NewTCP=4</div>

<p>Cả ba phép kiểm chéo đều củng cố trực diện kiến thức Chương 2: (1) Trên Redis 8 thật (<code>2 MB allkeys-lru</code>), bắn mãi <code>room:1</code> cho tỉ lệ trúng <code>99,8%</code> với <code>DBSIZE=1</code> (giấu sạch CSDL), ngẫu nhiên đều <code>1..800</code> gây bão đẩy khoá (<code>+320</code> lượt đẩy, hit còn <code>14,8%</code>), còn phân phối Zipf 80/20 thực tế phơi bày đúng phân phối hai đỉnh (<code>p50 = 0,12 ms</code> ở nhánh trúng cache vs <code>p95 = 2,92 ms</code> ở nhánh trượt cache, chỉ <code>9</code> lượt đẩy). (2) Trên server chậm 50 ms có trần ~100 RPS, ở <strong>150 RPS đến theo lịch</strong> (vượt trần server), server từ chối <code>24,9%</code> (<code>56/225</code>) và đẩy hàng đợi lên <code>MaxQ = 20</code>; ngược lại, <code>ab -c 6</code> chờ phản hồi rồi mới gửi tiếp nên chỉ tự đẩy được <code>89,34 RPS</code> (dưới trần ~100 RPS) và báo <strong>0 lỗi</strong> với <code>MaxQ = 1</code> — lưu ý đây là <em>hai mức tải đầu vào khác nhau</em> (~89 vs 150 RPS), không được so trực tiếp con số <code>p95</code> giữa hai lượt này. (3) Chèn WAN RTT ~24 ms đẩy <code>p95</code> từ <code>6,8 &rarr; 34,2 ms</code> và tăng gấp 4 lần <code>PeakInFl</code> (<code>1 &rarr; 4</code>, bám sát Định luật Little <code>L = &lambda; &times; W</code> ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-2-thong-luong">Bài 1.2</a>); tắt Keep-Alive ép mở <strong>120 kết nối TCP mới</strong> (tăng gấp <strong>30 lần</strong> so với <code>4</code>) và đội thêm ~12 ms vào <code>p95</code>.</p>

<h4>Phần 3 — Cùng kế hoạch đó viết bằng k6 (làm quen trước Chương 3 và 4)</h4>
<p><em>(k6 không chạy khi soạn bài. Kiểm kịch bản của bạn bằng <code>k6 inspect k6/m2-suite.js</code>, rồi chạy thử 30 giây trước khi chạy 15 phút.)</em></p>
<ul>
  <li>Dùng bảy route và trọng số lấy từ log của chính bạn.</li>
  <li>Mỗi vòng lặp gửi một yêu cầu, nên 100 vòng mỗi giây là 100 RPS.</li>
  <li>Server chậm không được làm giảm nhịp gửi.</li>
  <li>Vỡ SLO thì lượt chạy đỏ. Chỉ khi tệ hơn nhiều mới dừng sớm.</li>
</ul>
<details><summary><strong>Gợi ý — khung k6 có TODO</strong></summary>
<pre><code class="language-javascript"><span class="tok-comment">// k6/m2-suite.js — khung</span>
import http from 'k6/http';
import { check } from 'k6';
import { SharedArray } from 'k6/data';

const BASE = __ENV.TARGET_URL || 'http://127.0.0.1:19712';

<span class="tok-comment">// TODO 1: mã phòng có độ lệch như trong log. Vài phòng nhận phần lớn lượt xem</span>
const roomIds = new SharedArray('rooms', () =&gt; []);

export const options = {
  scenarios: {
    peak_mix: {
      executor: null, <span class="tok-comment">// TODO 2: executor nào giữ 100 yêu cầu mới mỗi giây, kể cả khi server chậm?</span>
      exec: 'weightedMixFlow',
      <span class="tok-comment">// TODO 3: rate, duration, preAllocatedVUs và maxVUs. Ước lượng số VU bằng L = nhịp x độ trễ</span>
    },
  },
  thresholds: {
    <span class="tok-comment">// TODO 4: lớp 1 (không rơi lượt nào) và lớp 2 (mọi thân phản hồi đúng)</span>
    <span class="tok-comment">// TODO 5: lớp 3, mỗi route quan trọng một p95, dùng nhãn endpoint</span>
    <span class="tok-comment">// TODO 6: một giới hạn thứ hai, cao hơn, có abortOnFail và delayAbortEval</span>
  },
};

export function weightedMixFlow() {
  <span class="tok-comment">// TODO 7: chọn một trong bảy route theo trọng số, và gắn nhãn cho yêu cầu</span>
  <span class="tok-comment">// TODO 8: kiểm cả mã trạng thái LẪN ok === true trong thân</span>
  throw new Error('TODO');
}</code></pre>
</details>

<h4>Lỗi hay gặp</h4>
<ul>
  <li>Bấm giờ lúc yêu cầu rời máy. Với mô hình mở, đồng hồ chạy từ thời điểm đã lên lịch, nếu không phần chờ sẽ biến mất.</li>
  <li>Coi lượt chạy có yêu cầu bị rơi là PASS. Nó là <code>INVALID</code>, vì kế hoạch chưa được thực hiện đủ.</li>
  <li>Sửa cấu hình và thêm chỉ mục trong cùng một lượt đo. Khi đó bạn không biết thay đổi nào có tác dụng.</li>
  <li>Tin p95 của một route mới được gọi mười lần. Cần ít nhất 300 yêu cầu trước khi ký duyệt.</li>
  <li>Dùng chung một giới hạn cho SLO và cho dừng khẩn cấp. Lượt chạy tắt trước khi bạn thấy hệ thống gãy ở đâu.</li>
</ul>

<h3>🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Thử thách 1 — Kiểm chứng vi-chùm Poisson ngay trên Chặng 3:</strong> Trong tệp <code>scripts/suite-m2.mjs</code> của bạn, thay khoảng gửi đều <code>i * intervalMs</code> ở hàm <code>runOpenMixed</code> bằng khoảng đến ngẫu nhiên theo phân phối mũ Poisson (<code>-Math.log(1 - rng()) * intervalMs</code>) ở cùng trung bình 100 RPS. So sánh <code>Srch95</code> và <code>Book95</code> với nhịp đều — để ý cách các chùm request ngẫu nhiên đẩy độ trễ đuôi tăng lên ngay cả khi RPS trung bình giữ nguyên (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Bài 2.2</a>).</li>
  <li><strong>Thử thách 2 — Chạy kế hoạch truy vấn 160.000 dòng lệch trên PostgreSQL 14 thật:</strong> Dùng <code>cong-cu/pg-tam.mjs</code> từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>, nạp 160.000 dòng lệch vào PostgreSQL 14, chạy <code>ANALYZE bookings;</code>, soi cột <code>most_common_vals</code> của <code>room_id</code> trong <code>pg_stats</code>, rồi đối chiếu <code>EXPLAIN (ANALYZE, BUFFERS)</code> trước và sau khi tạo <code>idx_bookings_room_status_created</code>.</li>
  <li><strong>Thử thách 3 — Thêm chốt cỡ mẫu Quy tắc <code>3/N</code> vào Lớp 1:</strong> Trong <code>runOpenMixed</code>, thêm kiểm tra yêu cầu Tier 0 <code>POST /api/bookings</code> phải nhận tối thiểu <code>300</code> request (<code>3 / 0,01</code> cho độ tin cậy 95% với ngưỡng lỗi <code>&lt; 1%</code> ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Bài 2.4</a>). Quan sát cách cửa sổ ngắn 1,5 giây lập tức gắn cờ <code>INSUFFICIENT_SAMPLES</code> cho Tier 0 — chứng minh vì sao kiểm duyệt staging thật cần cửa sổ ổn định dài hơn.</li>
</ul>

<h3>🛠 Mốc dự án 2: Hồ sơ tải, Test Charter 4 lớp &amp; Tương đương môi trường Staging</h3>
<p>Giờ hãy áp trọn quy trình Chương 2 vào <strong>đề tài dự án xuyên suốt khoá</strong> bạn đã chọn ở Mốc dự án 0 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lab 0.4</a>) và kiểm định đo lường ở Mốc dự án 1 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-6-lab">Lab 1.6</a>). Mốc 1 bảo đảm cái thước của bạn không nói dối; <strong>Mốc dự án 2</strong> chốt rõ <em>bạn đo cái gì</em>, <em>dùng mô hình và loại test nào</em>, <em>tiêu chí nào là PASS/FAIL trước khi bấm chạy</em>, và <em>staging giống production tới đâu</em> — tạo bản thiết kế vững chắc trước khi viết kịch bản k6 thực chiến ở Chương 3–4.</p>

<h4>Mốc dự án 2 nghĩa là gì với từng đề tài</h4>
<table>
  <thead>
    <tr><th>Đề tài đã chọn</th><th>Đầu ra Chương 2 cần hoàn thiện cho Mốc 2</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>LabFlow (Mặc định)</strong></td><td>Tỉ lệ route giờ mở đăng ký + độ lệch phòng Zipf từ access log · Test Charter 4 lớp có SLO Tier 0 cho <code>POST /api/bookings</code> · Kế hoạch Smoke + Load mở + Soak + Breakpoint · Bảng kiểm staging parity (cỡ dữ liệu + WAN RTT + cấu hình).</td></tr>
    <tr><td><strong>Sàn TMĐT Flash Sale mini</strong></td><td>Hỗn hợp xem/tìm/giỏ/đặt đơn với độ lệch SKU nóng (top 20% sản phẩm) · SLO Tier 0 <code>POST /api/orders</code> + <code>BizCheck</code> bắt lỗi hết hàng Soft-200 · Spike + Breakpoint có <code>abortOnFail</code> · Nạp dữ liệu staging lệch theo SKU/đơn hàng thật.</td></tr>
    <tr><td><strong>Đặt vé sự kiện / Phòng khám</strong></td><td>Hành trình nhiều bước (đăng nhập &rarr; xem sơ đồ ghế/slot &rarr; giữ chỗ &rarr; xác nhận) có think time jitter · Tải mở cho sóng mở bán vé · Soak test bắt rò khoá giữ chỗ/pool · Kiểm parity keep-alive và timeout proxy.</td></tr>
    <tr><td><strong>Thi trắc nghiệm online</strong></td><td>Tách hai sóng tải mở riêng: mở đề (đọc đột biến) và sát giờ nộp bài (ghi đột biến) · SLO từng endpoint để lượt đọc đề nhanh không che lượt nộp bài chậm · Soak test xuyên suốt ca thi 90 phút.</td></tr>
    <tr><td><strong>Blog cộng đồng &amp; API (giống cuongthai.com)</strong></td><td>Lọc log Nginx bỏ bot, <code>/static</code>, healthcheck · Phân phối slug bài viết theo Zipf · Staging parity bám sát giới hạn Cloudflare + Nginx + VPS 6 GB RAM + hộp cát R2/email để không xả rác production.</td></tr>
    <tr><td><strong>Đề tài tự chọn (đồ án nhóm / API cá nhân)</strong></td><td>Rút hoặc ước lượng tỉ lệ READ/AUTH/WRITE cho 4–6 route cốt lõi · Viết Test Charter 1 trang đủ 4 lớp &amp; <code>BizCheck</code> · Chốt kế hoạch Smoke, Load, Soak, Breakpoint · Ghi trung thực những chỗ staging chưa giống production.</td></tr>
  </tbody>
</table>

<h4>Đầu ra cần commit vào kho Git cho Mốc dự án 2</h4>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>docs/m2-test-charter-and-parity.md</code> — Test Charter 1 trang &amp; Bảng kiểm Staging Parity</div><div class="lz-nsub">Ghi đầy đủ hồ sơ tải đã rút (tỉ lệ route, thời gian nghĩ, độ lệch Zipf), điểm đo độ trễ (đo tại điểm nào; RTT tính trong hay ngoài ngân sách SLO), tiêu chí đạt/không đạt 4 lớp khoá trước cho từng endpoint, lịch chạy Smoke/Load/Soak/Breakpoint, lý do chọn mô hình mở/đóng, và các khoảng cách staging–production đã biết.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>scripts/suite-m2.mjs</code> (kèm bản xem trước <code>k6/m2-suite.js</code>) — Bộ chạy tự động Smoke + Load mở + Soak + Breakpoint</div><div class="lz-nsub">Chạy Smoke trước (<code>NO-GO</code> dừng ngay), chấm đủ 4 lớp cổng với <code>dropped == 0</code> và <code>BizCheck == 100%</code>, kiểm độ dốc rò rỉ Soak, và ngắt Breakpoint an toàn bằng <code>abortOnFail</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>manifests/m2-test-plan-report.json</code> &amp; <code>perf-log.md</code></div><div class="lz-nsub">Lưu báo cáo JSON trước–sau gắn cố định mã commit SHA và nối từng dòng tối ưu theo Luật vàng vào <code>perf-log.md</code> dưới thẻ Git <code>milestone-2</code>.</div></div></div>
</div>

<div class="note-ct"><p><strong>Sự cố thật, &ldquo;Nếu… thì sao?&rdquo; và góc kẻ xấu cho Mốc dự án 2:</strong> (1) <strong>Bài học thật trên chính <code>cuongthai.com</code>:</strong> ngày <strong>02/07/2026</strong>, bản dựng cũ thiếu route <code>/api/v1/gifs</code> trả <code>404</code> (lý do sống còn phải có Smoke test chặn mọi route); ngày <strong>18/08/2026</strong>, nhầm Dockerfile (nền Alpine/musl nhưng engine Prisma bản glibc) khiến build/deploy xanh mà API chết <code>502</code> khoảng 7 phút (tương đương ảnh &amp; cấu hình là bắt buộc!); và một lỗi rất hay gặp là chạy dev/test bằng khoá R2 và email thật xả tệp rác lên bucket production cùng hàng chục email trả về (hộp cát staging là bắt buộc trước mọi bài đo tải). Ngoài ra Cloudflare cắt request quá ~100–125 giây bằng lỗi <code>524</code>. (2) <strong>Postmortem công khai (phân biệt rõ sự cố tải vs sự cố cấu hình/sao lưu):</strong> Về <em>quá tải công khai</em> (chỉ nêu mức định tính), <strong>HealthCare.gov (01/10/2013)</strong> gặp sự cố nặng ngay khi mở và <strong>Ticketmaster (15/11/2022)</strong> bị quá tải trong đợt bán trước vé Eras Tour; ngoài ra <a href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">postmortem AWS us-east-1 (07/12/2021)</a> ghi nhận thao tác tự động tăng dung lượng đã kích hoạt hành vi bất thường của nhiều client làm nghẽn thiết bị mạng. Riêng hai sự cố nổi tiếng khác <em>không phải</em> do thiếu load test mà rút ra bài học trực tiếp về đồng bộ môi trường và kiểm soát cấu hình: <a href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">postmortem GitLab.com (31/01/2017)</a> cho thấy lệch phiên bản làm <code>pg_dump</code> hỏng im lặng (bài học về tương đương phiên bản/sao lưu giữa staging và production, buộc khôi phục từ bản chụp LVM làm cho staging và mất khoảng 6 giờ dữ liệu); còn <a href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">postmortem Cloudflare (18/11/2025)</a> kể sự cố tệp feature Bot Management sinh trùng dòng vượt trần 200 feature trong FL2 (<code>unwrap()</code>), rút ra bài học kiểm tệp cấu hình sinh tự động chặt như dữ liệu người dùng nhập và duy trì công tắc tắt toàn cục. (3) <strong>Góc kẻ xấu &amp; cách phòng:</strong> kẻ tấn công cố tình phá vỡ mọi giả định màu hồng trong bài test của bạn — gửi tham số ngẫu nhiên phá cache để gây bão đẩy khoá kiểu phân phối đều (giống dòng 2 Phần A trên Redis 8), mở kết nối không dùng Keep-Alive, đánh thẳng vào các route tìm kiếm/ghi nặng ngoài trang chủ, hoặc dò quét máy chủ staging hở cổng có chép dữ liệu cá nhân (PII) thật mà tắt WAF/rate-limit (bạn sẽ học kỹ cách phòng thủ lưu lượng ở khoá <a href="/courses/ddos-protection">Chống DDoS</a> khi khoá mở). <strong>Cách phòng:</strong> đo song song cả phân phối Zipf lẫn sàn trượt cache xấu nhất, cô lập staging sau xác thực/VPN với dữ liệu tổng hợp không PII và hộp cát bên thứ ba, đặt rate limit từng endpoint + hàng đợi có chặn, và khoá mọi đợt phát hành sau cổng Smoke + 4 lớp SLO.</p></div>

<div class="callout ok"><p><strong>🎯 Mốc dự án 2 — Đạt khi:</strong></p><ul><li><code>docs/m2-test-charter-and-parity.md</code> ghi rõ hỗn hợp route rút từ log (hoặc có cơ sở), độ lệch Zipf, tiêu chí 4 lớp khoá trước cho từng endpoint, lịch chạy các loại test và những khoảng cách staging–production đã biết.</li><li><code>scripts/suite-m2.mjs</code> chứng minh Smoke chặn route hỏng (<code>NO-GO</code>), bắt được bẫy staging nhỏ / <code>maxVUs</code>, chỉ <code>PASS</code> đủ 4 lớp sau khi sửa từng nút thắt một, bắt được rò rỉ Soak, và tính ra mức Breakpoint 70% an toàn.</li><li><code>manifests/m2-test-plan-report.json</code> và <code>perf-log.md</code> đã được commit và gắn thẻ <code>milestone-2</code> trong kho dự án của bạn.</li></ul></div>

<h3>Ở công ty làm thế nào</h3>
<p>Đội backend và SRE chuyên nghiệp không bao giờ để một lập trình viên &ldquo;chạy nhanh một bài load test cho có&rdquo; trước ngày ra mắt. Họ chuẩn hoá trọn Chương 2 thành cổng duyệt phát hành 5 bước:</p>
<ol>
  <li><strong>Test Charter 1 trang có Tech Lead duyệt:</strong> Trước khi bật máy phát tải, người phụ trách viết rõ RPS đích (rút từ đỉnh access log &times; hệ số cao điểm/tăng trưởng), tỉ lệ route, độ lệch dữ liệu Zipf, mô hình tải (mở cho web/API, chỉ đóng cho nhóm worker nội bộ cố định), <strong>điểm đo &amp; ngân sách RTT</strong> (đo tại điểm nào — client qua WAN hay phía server; RTT tính trong hay ngoài ngân sách SLO), và bảng tiêu chí đạt/không đạt 4 lớp.</li>
  <li><strong>Khung giờ staging báo trước + hộp cát dịch vụ ngoài:</strong> Staging chạy đúng ảnh container và cờ cấu hình production (<code>NODE_ENV=production</code>, log mức info, mức nén chuẩn), nạp dữ liệu tổng hợp/ẩn danh có độ lệch cỡ production, đóng hộp cát cho thanh toán/email/R2, và báo lên kênh nhóm kèm người giữ nút dừng khẩn cấp.</li>
  <li><strong>Nhịp chạy bắt buộc Smoke &rarr; Load &rarr; Soak &rarr; Breakpoint:</strong> Smoke chạy trên mọi Pull Request trong CI; Load chạy trên staging trước mỗi bản phát hành (giữ trạng thái ổn định 15–30 phút, lặp &ge; 3 lần lấy <strong>trung vị của các <code>p95</code></strong> qua từng lượt — không phải <code>p95</code> của <code>p95</code> — và yêu cầu 3/3 lượt đạt ngưỡng lỗi). Không cộng hay lấy trung bình cộng <code>p95</code> giữa các lượt chạy hoặc giữa các endpoint (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Bài 1.1</a>): muốn gộp phân phối phải gộp histogram/mẫu thô, còn khi báo nhiều lượt độc lập thì lấy <strong>trung vị của các <code>p95</code> cho từng lượt rồi báo kèm khoảng (min–max)</strong>. Soak chạy qua đêm (4–12 giờ) hằng tuần hoặc trước đợt nâng cấp lớn; Breakpoint có ngưỡng tự ngắt <code>abortOnFail</code> tách riêng khỏi SLO chạy theo quý để lập kế hoạch dung lượng.</li>
  <li><strong>Cổng chấm 4 lớp tự động trên CI/staging:</strong> Pipeline tự động chặn phát hành nếu <code>dropped_iterations &gt; 0</code> (<code>INVALID</code>), có bất kỳ lỗi nghiệp vụ nào (Soft HTTP 200), bất kỳ endpoint Tier 0 nào vượt SLO <code>OK_p95</code>/lỗi, hoặc Hàng rào tài nguyên (độ trễ vòng lặp sự kiện, bão hoà pool, độ dốc RAM) vượt ngưỡng cảnh báo.</li>
  <li><strong>Báo cáo trước/sau gắn SHA + kiểm chứng production có kiểm soát:</strong> Mọi PR tối ưu đính kèm bảng trước–sau theo đúng mã commit SHA. Với phần staging không sao chép nổi, đội leo từng bậc an toàn trên production: RUM thụ động &rarr; so sánh Canary &rarr; nhân bản lưu lượng chỉ-đọc (<code>GET</code>/<code>HEAD</code>) &rarr; kiểm thử tổng hợp giờ thấp điểm.</li>
</ol>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] &ldquo;Đồng đội bạn chạy <code>ab -c 6</code> vào <code>GET /</code> trên staging ra <code>p95 = 0,5 ms</code>. Vì sao bạn vẫn chặn lệnh phát hành thứ Hai?&rdquo;</strong><br/>
    <em>Trả lời mẫu:</em> Vì vi phạm đủ năm nguyên tắc Chương 2: (1) chưa chạy Smoke test trên các route ghi/đặt phòng (có thể đang hỏng Soft HTTP 200 hoặc 404), (2) <code>ab</code> là mô hình đóng chờ-rồi-gửi nên tự hãm tải khi server chậm, (3) chỉ bắn <code>GET /</code> hoặc một ID nóng bỏ sót toàn bộ route tìm kiếm/ghi và trượt cache Zipf, (4) <code>p95</code> gộp toàn cục che mất route Tier 0 đang vỡ SLO, và (5) staging nhỏ đều trên loopback giấu mất kế hoạch truy vấn trên bảng lớn lệch, lệch cấu hình và WAN RTT.<br/>
    <em>Hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> &ldquo;Nếu chỉ còn 30 phút trước giờ mở cổng, bạn chọn chạy bài test nào đầu tiên?&rdquo; — Một bài <strong>Smoke test</strong> đa route có kiểm thân JSON (<code>BizCheck</code>) trên mọi bước hành trình cốt lõi, vì nếu route đặt phòng đang trả 404 hoặc Soft 200 thì chạy load test nặng cũng vô nghĩa.<br/>
    <em>Lỗi hay gặp:</em> Trả lời &ldquo;tăng <code>ab -c</code> lên 500 cho đủ nặng&rdquo; thay vì sửa mô hình tải, hỗn hợp route và kiểm tra nghiệp vụ.</li>
  <li><strong>[1–2 năm] &ldquo;Chuyển từ VU đóng sang arrival-rate mở, đặt <code>maxVUs = 4</code>, tự nhiên thấy lỗi tụt về 0%. Có phải backend vừa nhanh lên không?&rdquo;</strong><br/>
    <em>Trả lời mẫu:</em> Không — máy phát tải bị đói VU và âm thầm biến bài test mở ngược thành bài test đóng. Khi cả 4 VU đều kẹt chờ phản hồi chậm, các lượt đến theo lịch mới bị bỏ rơi (<code>dropped_iterations &gt; 0</code>; trong bài lab, <code>15/150</code> lượt bị rơi). Đó là lỗi Lớp 1 <strong>Hợp lệ (Validity — <code>INVALID</code>)</strong>, tuyệt đối không phải <code>PASS</code>. Phải tính lại <code>maxVUs</code> theo Định luật Little (<code>&lambda; &times; W_peak</code> cộng biên dự phòng) và chặn CI khi <code>dropped_iterations &gt; 0</code>.<br/>
    <em>Hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> &ldquo;Vậy khi nào mô hình đóng MỚI thật sự đúng?&rdquo; — Khi hệ thống gọi thật sự là một nhóm worker đồng bộ cố định (ví dụ 4 consumer kéo từng việc một từ hàng đợi), nơi độ đồng thời ngoài đời không bao giờ vượt quá số worker.<br/>
    <em>Lỗi hay gặp:</em> Lấy độ trễ thấp hơn của lượt chạy bị đói VU để báo cáo mà quên kiểm <code>dropped_iterations</code>.</li>
  <li><strong>[1–2 năm] &ldquo;Trên staging chạy <code>search p95 = 3 ms</code> xanh mướt, nhưng lên production nhảy vọt <code>60+ ms</code> ngay ngày đầu dù cùng mã nguồn và cùng index. Giải thích thế nào?&rdquo;</strong><br/>
    <em>Trả lời mẫu:</em> Staging thiếu tương đương dữ liệu và môi trường (staging parity). Hai nguyên nhân chính đã đo thật trong bài lab: (1) <strong>quy mô &amp; độ lệch dữ liệu</strong> — 400 dòng đều quét và sắp xếp rất nhanh, còn 160.000 dòng lệch (45% dồn vào 1 phòng nóng) buộc quét hàng chục nghìn dòng cộng sắp xếp tạm B-tree cho tới khi có chỉ mục tổ hợp <code>(room_id, status, created_at DESC)</code>; và (2) <strong>lệch cấu hình &amp; mạng</strong> — log debug, nén đồng bộ <code>gzip-9</code> hoặc WAN RTT ~24 ms kèm tắt Keep-Alive hoàn toàn vô hình trên loopback staging.<br/>
    <em>Hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> &ldquo;Nếu staging có CPU bằng 1/4 production, có được lấy RPS đạt chuẩn trên staging nhân 4 lên không?&rdquo; — Không bao giờ. Nút thắt dùng chung (khoá ghi CSDL, trần connection pool, dòng nóng) chặn thông lượng tăng tuyến tính.<br/>
    <em>Lỗi hay gặp:</em> Đổ cho &ldquo;mạng cloud chập chờn&rdquo; mà không kiểm cỡ bảng, độ lệch phân phối (<code>pg_stats</code>), kế hoạch truy vấn và cờ cấu hình production.</li>
  <li><strong>[3+ năm] &ldquo;Hãy thiết kế trọn bộ quy trình kiểm duyệt hiệu năng cho một API đăng ký phòng lab sắp mở tuần sau.&rdquo;</strong><br/>
    <em>Trả lời mẫu:</em> Bắt đầu bằng việc lọc log Nginx giờ cao điểm (bỏ healthcheck/static/bot) để rút đúng tỉ lệ READ/AUTH/WRITE, thời gian nghĩ và độ lệch Zipf. Khoá Test Charter 1 trang gồm cổng 4 lớp (Hợp lệ <code>dropped=0</code> &amp; sàn cỡ mẫu Quy tắc <code>3/N</code>, Đúng nghiệp vụ <code>BizCheck=100%</code>, SLO riêng từng endpoint Tier 0 tách <code>2xx</code> khỏi <code>5xx</code>, và Hàng rào tài nguyên). Chạy Smoke trước (<code>GO/NO-GO</code>), kế đến Load mô hình mở trên staging tương đương production (cùng ảnh/cờ, dữ liệu lệch cỡ thật, hộp cát R2/email, có WAN RTT) giữ 15–30 phút &times; 3 lần, chạy Soak qua đêm (4–12 giờ) để bắt rò RAM/pool, và chạy Breakpoint có <code>abortOnFail</code> để chắc chắn còn &ge;30% khoảng trống trên đỉnh dự kiến. Ngày mở cổng, kiểm chứng phần còn lại bằng RUM thụ động và Canary nhỏ trước khi chuyển 100% lưu lượng.<br/>
    <em>Hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> &ldquo;Sao không dùng shadow mirroring nhân bản toàn bộ lưu lượng đăng ký thật sang bản mới thay vì test staging?&rdquo; — Nhân bản lưu lượng chỉ an toàn cho route chỉ-đọc (<code>GET</code>/<code>HEAD</code>); nhân bản <code>POST /api/bookings</code> sẽ tạo đơn đặt phòng trùng, làm hỏng tồn kho hoặc kích hoạt email/thanh toán thật.<br/>
    <em>Lỗi hay gặp:</em> Bỏ qua bước khoá Test Charter trước khi chạy hoặc quên chặn phương thức ghi khi nói về shadow traffic.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy mã khởi đầu <code>node chay/perf-2-6-lab/01-naive-staging-plan-starter.mjs</code>. Ghi lại cách <code>Global_p95 = 0,48 ms</code> che giấu <code>POST /api/bookings called=0</code>, <code>GET /api/rooms/search called=0</code>, <code>cacheHit=100,0%</code> và bảng staging 400 dòng.</li>
<li>Chạy bộ kiểm của chính bạn <code>node scripts/suite-m2.mjs</code> rồi so với kết quả tham khảo ở mục 6. Xem đủ năm chặng: lọc nhiễu <code>/api/health</code> ở Chặng 1, Smoke bắt Soft HTTP 200 ở Chặng 2, tiến trình 5 dòng <code>A (xanh giả) &rarr; B (INVALID) &rarr; C (FAIL) &rarr; D (FIX 1 vẫn FAIL) &rarr; E (FIX 2 PASS)</code> ở Chặng 3, cạn pool ở Cửa sổ 5 Chặng 4A, và tải an toàn 70% sau <code>abortOnFail</code> ở Chặng 4B.</li>
<li>Chạy script kiểm chéo độc lập <code>node chay/perf-2-6-lab/03-redis-zipf-and-network-parity.mjs</code> (cần <code>cong-cu/redis-tam.mjs</code> từ Bài 0.3, Redis cục bộ và <code>ab</code>). So <code>+Evict</code> trên Redis 8 giữa Cố định/Đều/Zipf, so <code>ab</code> đóng vs mở 150 RPS, và so <code>NewTCP</code> khi BẬT vs TẮT Keep-Alive qua WAN RTT ~24 ms.</li>
<li>Thử nghiệm: trong tệp <code>scripts/suite-m2.mjs</code> của bạn, siết ngưỡng <code>searchP95</code> trong Test Charter từ <code>45</code> xuống <code>15</code> ms (nhỏ hơn chính sàn WAN RTT ~24 ms!) rồi chạy lại để thấy dòng E lật từ <code>PASS</code> sang <code>FAIL</code> — chứng minh vì sao Test Charter phải ghi rõ điểm đo và RTT nằm trong hay ngoài ngân sách SLO (sau đó trả về <code>45</code>).</li>
<li>Tạo <code>docs/m2-test-charter-and-parity.md</code> và <code>manifests/m2-test-plan-report.json</code> trong kho dự án xuyên suốt của bạn, nối các dòng số đo Chương 2 vào <code>perf-log.md</code>, và gắn thẻ commit <code>milestone-2</code>.</li>
</ol>
<pre><code class="language-bash">node chay/perf-2-6-lab/01-naive-staging-plan-starter.mjs
node scripts/suite-m2.mjs
node chay/perf-2-6-lab/03-redis-zipf-and-network-parity.mjs</code></pre>
<p><strong>Đạt khi:</strong> Cả ba script thoát mã <code>0</code> trên máy bạn; tệp <code>scripts/suite-m2.mjs</code> của bạn in <code>Smoke BEFORE =&gt; NO-GO</code>, <code>B =&gt; INVALID</code>, <code>C/D =&gt; FAIL</code>, <code>E =&gt; PASS (4/4 layers)</code>, <code>Soak AFTER =&gt; PASS</code> và <code>overall_verdict: "PASS"</code>; và kho dự án của bạn đã có <code>docs/m2-test-charter-and-parity.md</code> gắn thẻ <code>milestone-2</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Workload profile (Hồ sơ tải)</span><span class="v">Hình dáng lưu lượng thật rút từ access log giờ cao điểm: tỉ lệ route chuẩn hoá, phân nhóm READ/AUTH/WRITE, phân vị thời gian nghĩ và độ lệch ID Zipf.</span></div>
  <div class="kv"><span class="k">Test Charter (Bản cam kết đo 4 lớp)</span><span class="v">Hợp đồng đạt/không đạt khoá trước khi chạy, ghi rõ điểm đo (RTT trong hay ngoài ngân sách SLO) và 4 lớp: L1 Hợp lệ (<code>dropped=0</code>), L2 Đúng nghiệp vụ (<code>BizCheck</code>), L3 SLO từng endpoint và L4 Hàng rào tài nguyên.</span></div>
  <div class="kv"><span class="k">ELD — Event Loop Delay (Độ trễ vòng lặp sự kiện, <code>ELD_p99</code>)</span><span class="v">Khoảng trễ của vòng lặp sự kiện Node.js khi tác vụ CPU/CSDL đồng bộ chặn luồng chính, đo bằng <code>perf_hooks.monitorEventLoopDelay()</code>; ngưỡng <code>25 ms</code> trong bài là mức chọn riêng cho lab, không phải chuẩn cố định.</span></div>
  <div class="kv"><span class="k">Soft HTTP 200 (Lỗi mềm HTTP 200)</span><span class="v">Lỗi âm thầm khi API trả mã <code>200 OK</code> nhưng thân JSON báo thất bại (<code>ok: false</code>), hoàn toàn vô hình nếu không kiểm nội dung phản hồi.</span></div>
  <div class="kv"><span class="k">VU starvation (Đói VU / <code>dropped_iterations</code>)</span><span class="v">Hiện tượng máy phát tải mở chạm trần <code>maxVUs</code> và bỏ rơi lượt gửi theo lịch, âm thầm biến bài test thành mô hình đóng và làm kết quả thành <code>INVALID</code>.</span></div>
  <div class="kv"><span class="k">Staging parity (Tương đương môi trường staging)</span><span class="v">Mức độ đồng nhất về phiên bản runtime, cờ cấu hình, quy mô/độ lệch dữ liệu và mạng WAN RTT/Keep-Alive giữa staging và production để nút thắt lộ ra được.</span></div>
  <div class="kv"><span class="k">Soak test (Kiểm thử ngâm tải bền bỉ)</span><span class="v">Giữ mức tải vừa phải kéo dài nhiều giờ để lôi ra các lỗi tích luỹ chậm như rò rỉ bộ nhớ, rò kết nối pool hoặc cạn đĩa.</span></div>
  <div class="kv"><span class="k">Breakpoint test (Kiểm thử điểm gãy có <code>abortOnFail</code>)</span><span class="v">Tăng nhịp tải mở từng bậc kèm cơ chế tự ngắt an toàn để tìm mức RPS đạt SLO tối đa và tính mục tiêu vận hành an toàn ~70%.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Một báo cáo staging hời hợt (<code>c=4</code> mô hình đóng trên <code>GET /</code> và <code>/api/rooms/1</code> qua 400 dòng và loopback) in ra <code>Global_p95 = 0,48 ms</code> và <code>14.115 RPS</code> trong khi che giấu đủ năm lỗi Chương 2 — kể cả lỗi <code>POST /api/bookings</code> đang trả Soft HTTP 200.</li>
  <li>Luôn dựng kịch bản từ log Nginx giờ cao điểm (lọc nhiễu healthcheck, tệp tĩnh và bot 404 — <code>32,2%</code> nhiễu ở Chặng 1), chuẩn hoá ID động và giữ độ lệch Zipf thực tế (kiểm chứng trên Redis 8 thật: cố định <code>room:1</code> giả <code>99,8%</code> hit, ngẫu nhiên đều nổ <code>+320</code> lượt đẩy, còn Zipf cho đúng độ trễ hai đỉnh <code>0,12 / 2,92 ms</code>).</li>
  <li>Khoá Bản cam kết đo 4 lớp (Test Charter) <em>trước khi</em> chạy và đặt Smoke test (kèm <code>BizCheck</code>) ngay ngoài cửa để bản build hỏng dừng tức thì trong vài chục mili-giây (<code>NO-GO</code>).</li>
  <li>Dùng mô hình tải mở theo nhịp cho web/API công khai kèm đủ <code>maxVUs</code> (thiếu <code>maxVUs=4</code> làm rơi <code>15/150</code> lượt và khiến lượt chạy <code>INVALID</code>; ở <code>150 RPS</code> đến theo lịch vượt trần ~100 RPS, server từ chối <code>24,9%</code>, còn <code>ab -c 6</code> chờ phản hồi nên chỉ tự đẩy <code>~89 RPS</code> và báo <code>0</code> lỗi — hai mức tải khác nhau nên không so trực tiếp <code>p95</code>).</li>
  <li>Staging parity đòi hỏi đồng bộ cả cấu hình, dữ liệu lớn lệch lẫn WAN RTT + Keep-Alive (kèm ghi rõ trong Test Charter xem RTT tính trong hay ngoài ngân sách SLO): chỉ sửa lệch cấu hình (<code>FIX 1</code>) vẫn còn <code>Srch95 = 54,1 ms</code> và <code>ELD99 = 28,46 ms</code> vỡ ngưỡng cho tới khi thêm chỉ mục tổ hợp (<code>FIX 2</code>) mới qua đủ 4/4 lớp ở bản minh hoạ cơ chế (<code>28,1 ms</code>, <code>12,7 ms</code>; ký duyệt Tier 0 thật cần &ge;300 mẫu theo Quy tắc <code>3/N</code>); tắt Keep-Alive qua 24 ms RTT làm số kết nối TCP mới vọt gấp <code>30&times;</code> (<code>4 &rarr; 120</code>).</li>
  <li>Ghép Load với Soak (bắt rò pool nhánh <code>409</code> qua <code>PoolFree</code>/<code>Leaked</code> &amp; mảng <code>AuditKeys</code> phình vô hạn trước cú sập 503 ở Cửa sổ 5; Soak thật phải theo dõi độ dốc heap sau GC qua hàng giờ chứ không đọc vài giây đầu) và Breakpoint có ngưỡng tự ngắt <code>abortOnFail</code> tách riêng khỏi SLO (vi phạm SLO ở <code>340 RPS</code> &ne; tự ngắt ở <code>420 RPS</code>; Định luật Little cho trần <code>8 / 0,025 = 320 RPS</code>, bậc đạt SLO tối đa <code>260 RPS</code> &rarr; <code>182 RPS</code> theo biên an toàn quy ước <code>70%</code>), rồi gắn thẻ <code>milestone-2</code> trước khi sang Chương 3 viết kịch bản k6.</li>
</ul>

<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6</span><span class="lc-sub">Tham chiếu cho scenarios, executor arrival-rate, SharedArray, ngưỡng gắn tag, abortOnFail và dropped_iterations.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 — Mô hình tải Mở và Đóng</span><span class="lc-sub">Hướng dẫn chính thức giải thích vì sao executor arrival-rate mô phỏng web công khai và cách đói VU làm méo test mở.</span></span>
</a>
<a class="link-card" href="https://www.usenix.org/conference/nsdi-06/open-versus-closed-cautionary-tale" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Schroeder et al. (USENIX NSDI 2006) — Open versus Closed: A Cautionary Tale</span><span class="lc-sub">Bài báo nền tảng chứng minh bộ phát tải mô hình đóng che giấu độ trễ đuôi và bão hoà so với mô hình mở.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Alerting on SLOs</span><span class="lc-sub">Tài liệu tham chiếu chuyển đổi SLO dài hạn và ngân sách lỗi thành ngưỡng kiểm duyệt đạt/không đạt rõ ràng.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Apache HTTP Server — ab (ApacheBench)</span><span class="lc-sub">Tài liệu chính thức của công cụ mô hình đóng được kiểm chéo ở Phần B của 03-redis-zipf-and-network-parity.mjs.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🟥</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Tham chiếu cấu hình maxmemory, đẩy khoá allkeys-lru, DBSIZE và INFO stats đã đo ở Phần A kịch bản kiểm chéo.</span></span>
</a>
<div class="note-ct"><p><strong>Tiếp theo:</strong> Khắc sâu trọn Chương 2 qua 8 câu tình huống ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-7-quiz">Kiểm tra Chương 2 (Bài 2.7)</a>, rồi mang ngay Test Charter của bạn vào viết kịch bản Grafana k6 thực chiến từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-1-gioi-thieu">Bài 3.1</a>.</p></div>
</div>
`,
    },
    {
      title: "2.7 — Chapter 2 quiz|||2.7 — Kiểm tra Chương 2",
      slug: "perf-2-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 2: 6 loại test (smoke, load, stress, spike, soak, breakpoint), mô hình tải mở/đóng và bẫy maxVUs, rút kịch bản từ log và dữ liệu Zipf, cổng tiêu chí 4 lớp từ SLO, tương đương staging và tổng hợp Mốc dự án 2.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.7 · Chapter 2 Quiz</span>
<h2>Verify you can design honest test suites before writing k6 scripts</h2>
<p class="lead">Eight scenario questions in 12 minutes covering every lesson of Chapter 2 — from choosing among the six test types and open vs. closed workload models to extracting realistic mixes from Nginx logs, locking 4-layer SLO gates, catching staging parity traps, and certifying Milestone 2. Read every table and metric closely: the goal is spotting false-green test designs before they reach production.</p>

<div class="callout ok">
<p><strong>Target: 7/8.</strong> The two engineering instincts that separate disciplined load testing from noisy charts: (1) <em>separate test validity from system health</em> — if Smoke fails, <code>maxVUs</code> starves (<code>dropped_iterations &gt; 0</code>), or samples fall below the Rule of 3 (<code>3 / SLO</code>), the run is <code>NO-GO</code> or <code>INVALID</code>, not a clean PASS/FAIL; and (2) <em>kill every false-green shortcut</em> — closed self-throttling, <code>100% GET /</code> or constant <code>id=1</code> cache hits, blended global SLOs, and tiny uniform staging databases.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
<li>I can match each engineering question to the right test type — always gating with Smoke first, reading resource slopes in Soak, and separating <code>SLO_BREACH</code> from <code>abortOnFail</code> in Breakpoint (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-1-loai-test">Lesson 2.1</a>).</li>
<li>I can choose Open vs. Closed workload models (Open for public APIs, Closed for fixed synchronous worker pools) and size <code>maxVUs</code> so <code>dropped_iterations</code> stays <code>0</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Lesson 2.2</a>).</li>
<li>I can clean peak Nginx logs into a realistic traffic mix, add staggered jittered think time to multi-step journeys, and test Zipf 80/20 plus Uniform data instead of constant <code>id=1</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-3-kich-ban">Lesson 2.3</a>).</li>
<li>I can pre-lock a 4-layer Test Charter with per-endpoint <code>OK_p95</code> and <code>BizCheck</code> gates, and compute minimum sample sizes with the Rule of 3 (<code>3 / SLO</code>; <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Lesson 2.4</a>).</li>
<li>I can spot staging parity gaps (config drift, non-linear scaling, skewed query plans, WAN RTT/Keep-Alive) and apply safe production checks like read-only shadow traffic (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-5-moi-truong">Lesson 2.5</a>).</li>
<li>I can separate <code>INVALID</code>, <code>FAIL</code>, and <code>PASS</code> verdicts on LabFlow v2.0, isolate fixes one at a time under the Golden Rule, and derive a 70% safe capacity target from Breakpoint (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-6-lab">Lab 2</a>).</li>
</ul>

<h3>Symbol &amp; shorthand quick reference</h3>
<table>
<thead><tr><th>Symbol</th><th>Meaning in Chapter 2 metrics &amp; quiz questions</th></tr></thead>
<tbody>
<tr><td><code>VU</code> / <code>maxVUs</code></td><td>Virtual User concurrency slots in an Open arrival-rate runner; if <code>maxVUs</code> is too low, scheduled sends drop and the Open test silently degrades into a Closed loop.</td></tr>
<tr><td><code>Drop</code> / <code>dropped_iterations</code></td><td>Scheduled Open-model requests that could not start on time (usually due to <code>maxVUs</code> or runner saturation); any <code>Drop &gt; 0</code> invalidates the run at Layer 1.</td></tr>
<tr><td><code>Z</code></td><td>User think time between consecutive steps in a multi-step journey (must be staggered and randomized with jitter rather than <code>0</code> or synchronized lockstep).</td></tr>
<tr><td><code>MaxQ</code></td><td>Peak number of requests waiting in the server queue during a test (clamped low by closed self-throttling or spiked artificially by lockstep waves).</td></tr>
<tr><td><code>BizCheck</code></td><td>Business correctness assertion rate on response bodies (e.g., checking <code>ok === true</code> and a valid booking ID) to catch Soft HTTP <code>200</code> failures.</td></tr>
<tr><td><code>OK_p95</code></td><td>95th percentile latency computed strictly on successful <code>2xx</code> responses (like k6 <code>expected_response:true</code>), preventing fast <code>503</code> errors from hiding slowness.</td></tr>
<tr><td><code>ELD</code> / <code>ELD99</code></td><td>Node.js <code>monitorEventLoopDelay()</code> 99th percentile (Layer 4 Guardrail); spikes when synchronous CPU work (e.g., <code>gzip-9</code> or heavy sync SQLite scans) stalls the event loop.</td></tr>
<tr><td><code>PoolFree</code> / <code>Leaked</code></td><td>Remaining idle slots and permanently unreleased connections in a DB pool during a Soak test (e.g., a missing <code>release()</code> on a rare <code>409</code> branch).</td></tr>
<tr><td><code>RTT</code> / <code>NewTCP</code></td><td>Network round-trip time and count of newly opened TCP connections during a run (spikes dramatically when HTTP Keep-Alive is disabled across a WAN path).</td></tr>
<tr><td><code>SLO_BREACH</code> vs <code>ABORTED!</code></td><td>In a Breakpoint test, <code>SLO_BREACH</code> marks the first step exceeding your SLO (defining capacity just below it), whereas <code>ABORTED!</code> (<code>abortOnFail</code>) is the higher safety cutoff protecting the target.</td></tr>
</tbody>
</table>

<div class="callout ok">
<p><strong>What interviewers ask — and what engineering teams do in production:</strong></p>
<ul>
<li><em>"When should you use a Closed workload model vs. an Open workload model?"</em> — Use Open (<code>arrival-rate</code>) for public web/mobile APIs where independent users arrive on their own clock regardless of server slowness; use Closed (<code>VUs</code>) when the real system truly has a fixed finite pool of synchronous callers (like 4 internal background workers or a bounded batch processor).</li>
<li><em>"How do you pick the traffic mix and test data for a realistic load test?"</em> — Extract peak-window Nginx/access logs, filter out healthchecks, static assets, and bot <code>404</code>s, and normalize dynamic IDs (<code>/rooms/:id</code>) to get true route weights and read/auth/write ratios. Because access logs only record per-request timestamps (not think time directly), roughly estimate think time by grouping requests by IP/session and taking gaps between consecutive requests (if the log carries a session ID), or otherwise pull real think time from analytics/RUM. Then feed Zipfian 80/20 keys for realistic caching plus a Uniform run as the worst-case miss floor.</li>
<li><em>"Why did your global <code>p95</code> pass while customers complained that checkout was broken?"</em> — Blended Global SLOs drown low-volume Tier 0 writes (like 4% <code>POST /bookings</code>) inside high-volume fast reads, fast <code>503</code> errors pull combined <code>p95_all</code> down, and Soft HTTP <code>200</code> responses fool status-only gates. Always lock per-endpoint Tier 0 SLOs on <code>OK_p95</code> + <code>BizCheck</code> + Rule-of-3 sample counts before running.</li>
<li><em>"Staging passed at <code>0.7 ms</code> — why did production melt down at the same RPS?"</em> — Check the four parity gaps: config drift (<code>NODE_ENV</code>, debug logging, gzip level), non-linear scaling behind shared DB/locks, query planner flips or massive sorts on skewed production-scale tables, and WAN RTT / Keep-Alive overhead absent on <code>127.0.0.1</code>.</li>
</ul>
<p><strong>In real companies:</strong> Teams lock a one-page Test Charter in the PR/ticket before running (4-layer gate, per-endpoint Tier 0 limits, <code>dropped_iterations == 0</code>, Rule-of-3 sample floor, emergency abort), gate every run with a fast Smoke check, run short Smoke/Load checks on CI and full Load/Soak/Breakpoint campaigns on production-parity staging with anonymized skewed data, and progress carefully to RUM, Canary, or strictly read-only shadow traffic when staging hits its physical limits.</p>
</div>

<h3>Chapter 2 arc at a glance</h3>
<p>Think of opening a pho restaurant for a holiday rush: before inviting 300 guests, you first taste one bowl from every pot (<strong>Smoke</strong>), decide whether customers walk in off the street on their own schedule or wait in a 10-person company cafeteria line (<strong>Open vs. Closed</strong>), match real lunch orders instead of handing out menus at the door (<strong>Realistic Scenarios &amp; Zipf data</strong>), sign the service targets on paper before opening (<strong>4-Layer SLO Charter</strong>), and rehearse in a kitchen with the real stove, stockpot size, and delivery distance rather than a dorm hotplate (<strong>Staging Parity</strong>).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Lesson 2.1</span><span class="lz-t">6 test types</span><span class="lz-d">Gate everything with Smoke, match Load/Stress/Spike/Soak/Breakpoint to the question, and watch resource slopes + abortOnFail.</span></div>
<div class="lz-step"><span class="lz-k">2. Lesson 2.2</span><span class="lz-t">Open vs Closed</span><span class="lz-d">Avoid closed self-throttling on web traffic, size maxVUs so dropped_iterations stays 0, and model Poisson bursts &amp; retries.</span></div>
<div class="lz-step"><span class="lz-k">3. Lesson 2.3</span><span class="lz-t">Real scenarios</span><span class="lz-d">Clean peak Nginx logs, chain stateful journeys with jittered think time, and break 100% cache illusions with Zipf + Uniform data.</span></div>
<div class="lz-step"><span class="lz-k">4. Lesson 2.4</span><span class="lz-t">4-layer SLO gate</span><span class="lz-d">Pre-lock Validity, BizCheck, per-endpoint OK_p95/Err SLOs, and Guardrails — backed by Rule-of-3 sample sizes.</span></div>
<div class="lz-step"><span class="lz-k">5. Lessons 2.5–2.6</span><span class="lz-t">Parity &amp; Lab 2</span><span class="lz-d">Expose config drift, skewed query plans, and WAN RTT/Keep-Alive gaps, then certify LabFlow v2.0 one change at a time.</span></div>
</div>

<div class="callout warn">
<p><strong>Real incidents — why an untested defense is a "false green":</strong> On <strong>31/01/2017 (GitLab.com)</strong>, spam load lagged database replication, an engineer accidentally deleted the primary data directory instead of the replica, and every backup mechanism turned out to be unusable (<code>pg_dump</code> had been failing silently due to a PostgreSQL version mismatch, and failure notification emails were blocked) — forcing recovery from an LVM snapshot taken for staging with about six hours of data loss. GitLab's lesson is the exact same "false green" warning behind Smoke checks and Breakpoint <code>abortOnFail</code>: <em>a defense you have never exercised under realistic conditions is as good as nonexistent</em>. On the launch-overload side, both <strong>HealthCare.gov (01/10/2013)</strong> and the <strong>Ticketmaster Taylor Swift Eras Tour presale (15/11/2022)</strong> suffered severe overload right at opening — reminders never to assume untested systems or safety nets will hold when real traffic arrives.</p>
</div>

<h3>Review map by question</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">Q1</span><div class="lz-nbody"><div class="lz-ntitle">Smoke gate, Soak resource slopes &amp; Breakpoint abortOnFail</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-1-loai-test">Lesson 2.1</a> (Demo 1 blind <code>404</code> trap, Demo 3 <code>HeapAfterGC</code>/<code>PoolFree</code> slope, Demo 4 <code>180</code> vs <code>240</code> vs <code>300 RPS</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q2</span><div class="lz-nbody"><div class="lz-ntitle">Closed self-throttling vs Open traffic &amp; when Closed is right</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Lesson 2.2</a> (Demo 1 <code>114.9</code>/<code>110.9 RPS</code> Closed vs <code>200 RPS</code> Open, Demo 3 Part A fixed 4-worker pool).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q3</span><div class="lz-nbody"><div class="lz-ntitle">maxVUs starvation (dropped_iterations) &amp; retry storms</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Lesson 2.2</a> (Demo 4 <code>maxVUs = 6</code> dropping <code>150/270</code> vs <code>maxVUs = 120</code>; Demo 3 Part B retry storm + fast <code>503</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q4</span><div class="lz-nbody"><div class="lz-ntitle">Cleaning peak Nginx logs &amp; jittered journey think time</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-3-kich-ban">Lesson 2.3</a> (Demo 2 filtering <code>35.3%</code> noise &amp; normalizing <code>:id</code>; Demo 3 <code>Z=0</code> vs fixed lockstep vs jittered <code>Z=180 ms</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q5</span><div class="lz-nbody"><div class="lz-ntitle">Constant vs Uniform vs Zipfian 80/20 data mixes on Redis</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-3-kich-ban">Lesson 2.3</a> (Demo 4 Redis 8 + 120k-row SQLite: <code>100%</code> HIT trap, Uniform eviction floor, Zipf bimodal tail before/after index).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q6</span><div class="lz-nbody"><div class="lz-ntitle">4-layer SLO charter, fast-fail 503, Soft 200 &amp; Rule of 3</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Lesson 2.4</a> (Demo 1 Blended Global vs Tier 0 <code>POST /api/bookings</code>, Demo 3 fast <code>503</code> / Soft <code>200</code> / <code>3 / SLO</code> sample floor).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q7</span><div class="lz-nbody"><div class="lz-ntitle">Staging parity, skewed query plans, WAN RTT &amp; shadow traffic</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-5-moi-truong">Lesson 2.5</a> (Demo 1 non-linear <code>4x</code> workers, Demo 2 <code>400</code> vs <code>250k</code> skewed rows, Demo 3 WAN <code>30 ms</code> RTT + Keep-Alive, Section 5 read-only Nginx mirror).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q8</span><div class="lz-nbody"><div class="lz-ntitle">Milestone 2 synthesis: INVALID vs FAIL, Golden Rule &amp; capacity</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-6-lab">Lab 2</a> (Stage 3 Runs B–E on LabFlow v2.0 and Stage 4B Breakpoint <code>260</code> / <code>340</code> / <code>420 RPS</code> → <code>182 RPS</code> safe target).</div></div></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Trap — Mixing up <code>INVALID</code>, <code>FAIL</code>, <code>SLO_BREACH</code>, and <code>ABORTED!</code>.</strong> A run with <code>dropped_iterations &gt; 0</code> (like <code>maxVUs = 4</code> dropping 15/150 sends) or too few samples (<code>&lt; 3 / SLO</code>) is <code>INVALID</code> — your measurement instrument broke before proving anything about the server. Only when Layer 1 Validity passes can Layer 3/4 return a trustworthy <code>FAIL</code>. Similarly, in a Breakpoint ramp, the capacity ceiling is the highest <code>PASS</code> step right below <code>SLO_BREACH</code> (e.g., <code>260 RPS</code> → <code>182 RPS</code> at 70%), NEVER the higher step where <code>abortOnFail</code> emergency-stopped the run (<code>420 RPS</code>).</p>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Trap — Falling for stacked "false green" shortcuts.</strong> Almost every Chapter 2 disaster begins with a clean green report: skipping Smoke turns <code>200</code> fast <code>404</code>s into <code>2.41 ms p99</code>; Closed models self-throttle into <code>0%</code> errors; <code>100% GET /</code> or Constant <code>id=1</code> hides missing indexes; Blended Global SLOs drown a dying Tier 0 write route; and a <code>400</code>-row direct staging database hides skewed table sorts and WAN RTT. Question every green dashboard until all five dimensions — test type, workload model, scenario/data mix, 4-layer gate, and environment parity — hold up.</p>
</div>

<h3>Where to go next</h3>
<p>Score 7/8 or higher and you have mastered how to design trustworthy performance tests — move straight into Chapter 3 to write real production-grade scripts in Grafana k6: <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-1-gioi-thieu">3.1 — k6 in context: from load-impact to Grafana k6</a>. If you score below 6/8, study every explanation on your missed questions, jump back to the exact lesson in the map above, and retake the quiz until these design instincts feel automatic.</p>
<p><strong>Cross-course foundations to deepen Chapter 2 topics:</strong></p>
<ul>
<li><strong>Release checks, SLOs &amp; runtime memory:</strong> <a href="/courses/api-design/learn?lessonSlug=api-12-7-trien-khai">API Design 12.7</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-2-bo-nho">Observability 5.2</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3</a>, and <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">System Design 1.4</a>.</li>
<li><strong>Worker queues, Nginx logs &amp; Redis caching:</strong> <a href="/courses/background-jobs/learn?lessonSlug=job-0-1-mo-hinh">Queues &amp; Background Jobs 0.1</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-10-2-nginx-access-error">Logs A–Z 10.2</a>, and <a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">Redis 6.1</a>.</li>
<li><strong>Staging parity, DB pools/plans, networking &amp; safe rollouts:</strong> <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-1-staging-preview">Deploy VPS 14.1</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">PostgreSQL 14.2</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-3-thong-ke-uoc-luong">PostgreSQL 10.3</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-4-5-keepalive-pool">Networking 4.5</a>, and <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-3-feature-flag">Debugging 10.3</a>.</li>
</ul>

<a class="link-card" href="https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 — Open and Closed Models</span><span class="lc-sub">Official reference distinguishing VU-based closed executors from arrival-rate open executors and explaining maxVUs / dropped_iterations.</span></span>
</a>
<a class="link-card" href="https://www.usenix.org/conference/nsdi-06/open-versus-closed-cautionary-tale" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">USENIX NSDI 2006 — Open Versus Closed: A Cautionary Tale</span><span class="lc-sub">Foundational paper by Schroeder, Wierman, and Harchol-Balter on why workload model choice drastically changes tail latency under load.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Alerting on SLOs</span><span class="lc-sub">Official engineering guide connecting service-level objectives, error budgets, and concrete pass/fail thresholds.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected Framework — Reliability Pillar</span><span class="lc-sub">Practical guidance on workload testing, retry backoff with jitter, load shedding, and production-parity testing.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab.com — Postmortem of Database Outage of January 31, 2017</span><span class="lc-sub">Real-world incident report illustrating the cost of unverified backups (silent pg_dump version mismatch, blocked alerts) and accidentally operating on the primary server.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.7 · Kiểm tra Chương 2</span>
<h2>Kiểm tra năng lực thiết kế bộ test trung thực trước khi viết kịch bản k6</h2>
<p class="lead">Tám câu hỏi tình huống trong 12 phút phủ trọn mọi bài của Chương 2 — từ chọn đúng 6 loại bài test và mô hình tải mở/đóng cho tới rút tỉ lệ truy cập từ log Nginx, khoá cổng tiêu chí 4 lớp từ SLO, bóc trần bẫy lệch môi trường staging và nghiệm thu Mốc dự án 2. Hãy đọc thật kỹ từng con số trong bảng: mục tiêu là bắt thóp mọi thiết kế bài đo "xanh giả" trước khi code lên production.</p>

<div class="callout ok">
<p><strong>Mục tiêu: đạt từ 7/8 trở lên.</strong> Hai phản xạ kỹ thuật phân biệt bài load test bài bản với những biểu đồ vô nghĩa: (1) <em>tách bạch tính hợp lệ của phép đo với sức khoẻ hệ thống</em> — nếu Smoke rớt, thiếu <code>maxVUs</code> (<code>dropped_iterations &gt; 0</code>) hay cỡ mẫu nhỏ hơn Quy tắc 3 (<code>3 / SLO</code>) thì lần đo là <code>NO-GO</code> hoặc <code>INVALID</code> (không hợp lệ), không phải PASS/FAIL đáng tin; và (2) <em>diệt sạch mọi đường tắt xanh giả</em> — tự hãm tải của mô hình đóng, bắn <code>100% GET /</code> hay cố định <code>id=1</code>, SLO gộp toàn cục (blended global) và bảng staging nhỏ đều.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi chọn đúng loại test cho từng câu hỏi kỹ thuật — luôn chặn đầu bằng Smoke, đọc độ dốc tài nguyên trong Soak và tách <code>SLO_BREACH</code> khỏi ngưỡng tự ngắt <code>abortOnFail</code> trong Breakpoint (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-1-loai-test">Bài 2.1</a>).</li>
<li>Tôi phân biệt khi nào dùng mô hình Mở (API công khai) hay Đóng (nhóm worker đồng bộ cố định), và tính <code>maxVUs</code> để <code>dropped_iterations</code> bằng <code>0</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Bài 2.2</a>).</li>
<li>Tôi lọc log Nginx giờ cao điểm để lấy tỉ lệ tải thật, thêm khởi động lệch pha + jitter think time cho hành trình nhiều bước, và dùng dữ liệu Zipf 80/20 + Ngẫu nhiên đều thay vì cố định <code>id=1</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-3-kich-ban">Bài 2.3</a>).</li>
<li>Tôi khoá trước Bản cam kết đo (Test Charter) 4 lớp với ngưỡng riêng từng endpoint theo <code>OK_p95</code> + <code>BizCheck</code>, và tính cỡ mẫu tối thiểu bằng Quy tắc 3 (<code>3 / SLO</code>; <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Bài 2.4</a>).</li>
<li>Tôi phát hiện được các điểm lệch tương đương staging (cấu hình, mở rộng phi tuyến, dữ liệu lệch đổi kế hoạch truy vấn, WAN RTT/Keep-Alive) và áp dụng đúng kiểm thử production an toàn như shadow traffic chỉ-đọc (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-5-moi-truong">Bài 2.5</a>).</li>
<li>Tôi đọc tách bạch phán quyết <code>INVALID</code>, <code>FAIL</code> và <code>PASS</code> trên LabFlow v2.0, tách từng bản sửa theo Luật vàng và suy ra mục tiêu công suất an toàn 70% từ bài Breakpoint (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-6-lab">Lab 2</a>).</li>
</ul>

<h3>Bảng ký hiệu dùng trong bài</h3>
<table>
<thead><tr><th>Ký hiệu</th><th>Ý nghĩa trong số liệu Chương 2 và câu hỏi kiểm tra</th></tr></thead>
<tbody>
<tr><td><code>VU</code> / <code>maxVUs</code></td><td>Người dùng ảo (Virtual User) và trần số suất VU trong máy phát tải mở; đặt <code>maxVUs</code> quá nhỏ sẽ làm rơi lượt gửi và biến test mở ngược thành test đóng.</td></tr>
<tr><td><code>Drop</code> / <code>dropped_iterations</code></td><td>Số lượt gửi theo lịch mở bị bỏ vì không kịp khởi chạy (thường do thiếu <code>maxVUs</code> hoặc máy phát bão hoà); hễ <code>Drop &gt; 0</code> là rớt Lớp 1 (<code>INVALID</code>).</td></tr>
<tr><td><code>Z</code></td><td>Thời gian nghĩ (think time) giữa các bước trong hành trình người dùng (phải khởi động lệch pha + thêm jitter ngẫu nhiên, tránh <code>Z = 0</code> lẫn đồng bộ đều tăm tắp).</td></tr>
<tr><td><code>MaxQ</code></td><td>Độ dài hàng đợi lớn nhất phía server trong lượt đo (bị kẹp thấp giả tạo khi mô hình đóng tự hãm tải, hoặc bị vọt cao giả khi các VU bắn đồng bộ).</td></tr>
<tr><td><code>BizCheck</code></td><td>Tỉ lệ kiểm tra đúng nghiệp vụ trên nội dung phản hồi (vd kiểm <code>ok === true</code> và có mã đặt phòng) để bắt lỗi mềm Soft HTTP <code>200</code>.</td></tr>
<tr><td><code>OK_p95</code></td><td>Phân vị thứ 95 chỉ tính trên request thành công <code>2xx</code> (tương đương <code>expected_response:true</code> trong k6), tránh lỗi <code>503</code> trả nhanh làm đẹp giả độ trễ.</td></tr>
<tr><td><code>ELD</code> / <code>ELD99</code></td><td>Phân vị 99 của độ trễ vòng lặp sự kiện Node.js từ <code>monitorEventLoopDelay()</code> (Lớp 4 Hàng rào); vọt lên khi việc CPU đồng bộ (như <code>gzip-9</code> hay quét bảng nặng) chặn event loop.</td></tr>
<tr><td><code>PoolFree</code> / <code>Leaked</code></td><td>Số kết nối rảnh còn lại và số kết nối bị rò rỉ không trả về pool trong Soak test (vd quên <code>release()</code> trên nhánh lỗi <code>409</code> hiếm).</td></tr>
<tr><td><code>RTT</code> / <code>NewTCP</code></td><td>Độ trễ khứ hồi mạng (Round-Trip Time) và số kết nối TCP mới mở trong lượt đo (tăng vọt hàng chục lần nếu tắt HTTP Keep-Alive qua mạng WAN).</td></tr>
<tr><td><code>SLO_BREACH</code> vs <code>ABORTED!</code></td><td>Trong Breakpoint test, <code>SLO_BREACH</code> là bậc đầu tiên vỡ SLO (trần công suất nằm ở bậc <code>PASS</code> ngay dưới nó), còn <code>ABORTED!</code> (<code>abortOnFail</code>) là ngưỡng tự ngắt khẩn cấp cao hơn để cứu server.</td></tr>
</tbody>
</table>

<div class="callout ok">
<p><strong>Phỏng vấn viên sẽ hỏi — và ở công ty thật làm thế nào:</strong></p>
<ul>
<li><em>"Khi nào dùng mô hình tải đóng (closed) và khi nào bắt buộc dùng mô hình tải mở (open)?"</em> — Dùng mở (<code>arrival-rate</code>) cho API web/mobile công khai vì người dùng độc lập vẫn tới theo đồng hồ riêng bất kể server chậm; chỉ dùng đóng (<code>VUs</code>) khi hệ thống thật sự có đúng một nhóm caller đồng bộ cố định (như 4 worker nền hoặc tiến trình chạy lô).</li>
<li><em>"Làm sao chọn tỉ lệ endpoint và dữ liệu test cho giống production?"</em> — Rút access log Nginx giờ cao điểm, lọc sạch healthcheck, tệp tĩnh và bot <code>404</code>, rồi chuẩn hoá ID động (<code>/rooms/:id</code>) để lấy đúng trọng số route và tỉ lệ đọc/đăng nhập/ghi. Vì access log chỉ ghi thời điểm từng request chứ không có think time trực tiếp, bạn chỉ có thể ước lượng thô think time bằng cách gom log theo IP/session rồi lấy khoảng cách giữa các request liên tiếp (nếu log có session ID), nếu không thì lấy từ analytics/RUM. Sau đó dùng phân phối Zipf 80/20 cho tải thực tế kèm thêm lượt Ngẫu nhiên đều (Uniform) làm sàn tệ nhất khi trượt cache.</li>
<li><em>"Vì sao <code>p95</code> toàn cục vẫn PASS mà khách kêu không đặt phòng được?"</em> — SLO gộp toàn cục (Blended Global) dìm các route ghi Tier 0 ít lưu lượng (như 4% <code>POST /bookings</code>) dưới hàng trăm route đọc nhanh, lỗi <code>503</code> nhanh kéo tụt <code>p95_all</code>, còn lỗi mềm Soft HTTP <code>200</code> qua mặt cổng chỉ xem mã trạng thái. Phải khoá trước ngưỡng riêng cho từng route Tier 0 theo <code>OK_p95</code> + <code>BizCheck</code> + cỡ mẫu Quy tắc 3.</li>
<li><em>"Staging đo <code>0,7 ms</code>, sao lên production cùng RPS lại sập?"</em> — Rà 4 điểm lệch tương đương: lệch cấu hình (<code>NODE_ENV</code>, debug log, mức nén gzip), giới hạn mở rộng phi tuyến ở tài nguyên dùng chung, lật kế hoạch truy vấn hoặc sắp xếp bảng lớn trên dữ liệu lệch, và độ trễ mạng WAN RTT / Keep-Alive không xuất hiện khi đo qua <code>127.0.0.1</code>.</li>
</ul>
<p><strong>Ở công ty thật làm thế nào:</strong> Đội kỹ thuật khoá Bản cam kết đo (Test Charter) một trang ngay trong ticket/PR trước khi chạy (cổng 4 lớp, ngưỡng riêng Tier 0, <code>dropped_iterations == 0</code>, sàn cỡ mẫu Quy tắc 3, ngưỡng dừng khẩn cấp), chặn đầu bằng Smoke test nhanh, chạy Smoke/Load ngắn trong CI và chiến dịch Load/Soak/Breakpoint đầy đủ trên staging tương đương production có dữ liệu lệch đã ẩn danh, rồi mới tiến thận trọng sang RUM, Canary hoặc shadow traffic chỉ-đọc khi chạm giới hạn của staging.</p>
</div>

<h3>Ôn nhanh mạch Chương 2</h3>
<p>Hãy hình dung buổi tổng duyệt quán phở trước dịp lễ lớn: trước khi mở cửa đón 300 khách, bạn phải nếm thử từng nồi nước dùng (<strong>Smoke</strong>), xác định rõ khách tự bước từ mặt phố vào theo đồng hồ riêng hay là 10 nhân viên căn-tin nội bộ xếp vòng tròn (<strong>Mô hình Mở vs Đóng</strong>), thử đúng thực đơn khách hay gọi thay vì đứng ngoài cửa bấm giờ phát tờ rơi (<strong>Kịch bản thực tế &amp; dữ liệu Zipf</strong>), ký cam kết thời gian phục vụ lên giấy trước khi mở cửa (<strong>Cổng SLO 4 lớp</strong>), và tổng duyệt trên đúng bếp lớn, nồi lớn, đường giao thật thay vì bếp mini phòng trọ (<strong>Tương đương môi trường Staging</strong>).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Bài 2.1</span><span class="lz-t">6 loại test</span><span class="lz-d">Chặn đầu bằng Smoke, chọn đúng Load/Stress/Spike/Soak/Breakpoint theo câu hỏi, soi độ dốc tài nguyên và abortOnFail.</span></div>
<div class="lz-step"><span class="lz-k">2. Bài 2.2</span><span class="lz-t">Mở vs Đóng</span><span class="lz-d">Tránh tự hãm tải của mô hình đóng trên API Internet, cấp đủ maxVUs để dropped_iterations = 0, tính vi-chùm Poisson &amp; bão retry.</span></div>
<div class="lz-step"><span class="lz-k">3. Bài 2.3</span><span class="lz-t">Kịch bản thật</span><span class="lz-d">Lọc log Nginx giờ cao điểm, nối hành trình có jitter think time và phá ảo giác 100% cache hit bằng dữ liệu Zipf + Uniform.</span></div>
<div class="lz-step"><span class="lz-k">4. Bài 2.4</span><span class="lz-t">Cổng SLO 4 lớp</span><span class="lz-d">Khoá trước Hợp lệ, BizCheck, SLO riêng từng endpoint theo OK_p95/lỗi và Hàng rào — đi kèm cỡ mẫu Quy tắc 3.</span></div>
<div class="lz-step"><span class="lz-k">5. Bài 2.5–2.6</span><span class="lz-t">Parity &amp; Lab 2</span><span class="lz-d">Bóc lệch cấu hình, dữ liệu lệch đổi kế hoạch truy vấn và mạng WAN RTT/Keep-Alive, rồi nghiệm thu LabFlow v2.0 từng bước một.</span></div>
</div>

<div class="callout warn">
<p><strong>Sự cố thật — một tuyến phòng thủ chưa từng kiểm thử thì coi như không có:</strong> Ngày <strong>31/01/2017 (GitLab.com)</strong>, tải spam làm bản sao CSDL trễ, kỹ sư xoá nhầm thư mục dữ liệu trên máy CHÍNH vì tưởng là máy phụ, còn các cơ chế sao lưu đều không dùng được (<code>pg_dump</code> hỏng im lặng do lệch phiên bản và email báo lỗi bị chặn) — buộc phải phục hồi từ một bản chụp LVM làm cho staging và mất khoảng sáu giờ dữ liệu. Bài học từ GitLab chính là cùng bài học "xanh giả" với Smoke test và <code>abortOnFail</code> trong Breakpoint: <em>một tuyến phòng thủ chưa từng được kiểm thử trong thực tế thì coi như không có</em>. Ở phía quá tải ngày ra mắt, cả <strong>HealthCare.gov (01/10/2013)</strong> lẫn <strong>đợt bán trước vé tour Taylor Swift Eras Tour của Ticketmaster (15/11/2022)</strong> đều gặp sự cố quá tải nặng ngay khi mở — lời nhắc đừng bao giờ tin giả định chưa kiểm chứng về tải thật hay lớp bảo vệ sẽ tự đứng vững khi sự cố ập tới.</p>
</div>

<h3>Bản đồ ôn lại theo từng câu hỏi</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">Câu 1</span><div class="lz-nbody"><div class="lz-ntitle">Cổng Smoke, độ dốc tài nguyên Soak và Breakpoint abortOnFail</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-1-loai-test">Bài 2.1</a> (Demo 1 bẫy <code>404</code> trả nhanh, Demo 3 độ dốc <code>HeapAfterGC</code>/<code>PoolFree</code>, Demo 4 phân biệt <code>180</code> / <code>240</code> / <code>300 RPS</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 2</span><div class="lz-nbody"><div class="lz-ntitle">Tự hãm tải của mô hình đóng vs tải mở và khi nào đóng mới đúng</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Bài 2.2</a> (Demo 1 đóng <code>114,9</code>/<code>110,9 RPS</code> vs mở <code>200 RPS</code>, Demo 3 Phần A nhóm 4 worker cố định).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 3</span><div class="lz-nbody"><div class="lz-ntitle">Đói maxVUs (dropped_iterations) và bão retry bán mở</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Bài 2.2</a> (Demo 4 <code>maxVUs = 6</code> rơi <code>150/270</code> lượt vs <code>maxVUs = 120</code>; Demo 3 Phần B bão retry và bỏ tải <code>503</code> nhanh).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 4</span><div class="lz-nbody"><div class="lz-ntitle">Làm sạch log Nginx giờ cao điểm và jitter thời gian nghĩ</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-3-kich-ban">Bài 2.3</a> (Demo 2 lọc <code>35,3%</code> nhiễu và chuẩn hoá <code>:id</code>; Demo 3 <code>Z=0</code> vs cố định đồng bộ vs jitter <code>Z=180 ms</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 5</span><div class="lz-nbody"><div class="lz-ntitle">Phân phối dữ liệu Cố định vs Ngẫu nhiên đều vs Zipf 80/20 trên Redis</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-3-kich-ban">Bài 2.3</a> (Demo 4 Redis 8 + SQLite 120.000 dòng: bẫy <code>100%</code> HIT, sàn đẩy khoá Uniform, đuôi hai đỉnh Zipf trước/sau index).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 6</span><div class="lz-nbody"><div class="lz-ntitle">Cổng SLO 4 lớp, bẫy 503 nhanh, Soft HTTP 200 và Quy tắc 3</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Bài 2.4</a> (Demo 1 Blended Global vs Tier 0 <code>POST /api/bookings</code>, Demo 3 lỗi <code>503</code> nhanh / Soft <code>200</code> / sàn mẫu <code>3 / SLO</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 7</span><div class="lz-nbody"><div class="lz-ntitle">Tương đương staging, lật kế hoạch truy vấn, WAN RTT và shadow traffic</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-5-moi-truong">Bài 2.5</a> (Demo 1 phi tuyến <code>4×</code> worker, Demo 2 <code>400</code> vs <code>250k</code> dòng lệch, Demo 3 WAN <code>30 ms</code> RTT + Keep-Alive, Mục 5 Nginx mirror chỉ-đọc).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 8</span><div class="lz-nbody"><div class="lz-ntitle">Tổng hợp Mốc 2: INVALID vs FAIL, Luật vàng và trần công suất</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-6-lab">Lab 2</a> (Chặng 3 dòng B–E trên LabFlow v2.0 và Chặng 4B Breakpoint <code>260</code> / <code>340</code> / <code>420 RPS</code> → mục tiêu an toàn <code>182 RPS</code>).</div></div></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy — Nhầm lẫn giữa <code>INVALID</code>, <code>FAIL</code>, <code>SLO_BREACH</code> và <code>ABORTED!</code>.</strong> Một lần đo có <code>dropped_iterations &gt; 0</code> (như <code>maxVUs = 4</code> làm rơi 15/150 lượt) hoặc thiếu cỡ mẫu (<code>&lt; 3 / SLO</code>) là <code>INVALID</code> (không hợp lệ) — bản thân dụng cụ đo đã gãy trước khi kịp kết luận gì về server. Chỉ khi Lớp 1 Hợp lệ đạt thì Lớp 3/4 mới trả ra phán quyết <code>FAIL</code> đáng tin. Tương tự, trong bài Breakpoint, trần công suất đạt SLO là bậc <code>PASS</code> cao nhất ngay dưới <code>SLO_BREACH</code> (vd <code>260 RPS</code> → mục tiêu 70% là <code>182 RPS</code>), TUYỆT ĐỐI không phải bậc cao hơn nơi <code>abortOnFail</code> cắt khẩn cấp (<code>420 RPS</code>).</p>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy — Sập chuỗi đường tắt "xanh giả" chồng lên nhau.</strong> Hầu như mọi sự cố Chương 2 đều bắt đầu từ một báo cáo toàn màu xanh: bỏ qua Smoke biến <code>200</code> lỗi <code>404</code> thành <code>2,41 ms p99</code>; mô hình đóng tự hãm tải về <code>0%</code> lỗi; bắn <code>100% GET /</code> hay cố định <code>id=1</code> che khuất bảng thiếu index; SLO gộp toàn cục dìm chết route ghi Tier 0; còn bảng staging <code>400</code> dòng đo qua <code>127.0.0.1</code> giấu nhẹm cú sắp xếp bảng lệch và độ trễ WAN RTT. Đừng tin bảng số liệu xanh cho tới khi đủ năm mảnh ghép — loại test, mô hình tải, kịch bản/dữ liệu, cổng 4 lớp và tương đương môi trường — đều vững.</p>
</div>

<h3>Bước tiếp theo sau bài kiểm tra</h3>
<p>Đạt từ 7/8 trở lên là bạn đã làm chủ trọn vẹn tư duy thiết kế bài đo tải của Chương 2 — hãy bước thẳng vào Chương 3 để tự tay viết kịch bản thực chiến với Grafana k6: <a href="/courses/performance-load-testing/learn?lessonSlug=perf-3-1-gioi-thieu">3.1 — k6 trong bối cảnh: từ Load Impact tới Grafana k6</a>. Nếu dưới 6/8, hãy đọc thật kỹ phần giải thích ở từng câu sai, mở đúng bài trong bản đồ phía trên để ôn lại rồi làm lại bài kiểm tra cho tới khi các phản xạ thiết kế trở nên tự nhiên.</p>
<p><strong>Đọc nối tiếp ở các khoá khác để đào sâu nền tảng Chương 2:</strong></p>
<ul>
<li><strong>Chốt phát hành, SLO &amp; bộ nhớ runtime:</strong> <a href="/courses/api-design/learn?lessonSlug=api-12-7-trien-khai">API Design 12.7</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-5-2-bo-nho">Observability 5.2</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">System Design 1.4</a>.</li>
<li><strong>Hàng đợi worker, log Nginx &amp; bộ đệm Redis:</strong> <a href="/courses/background-jobs/learn?lessonSlug=job-0-1-mo-hinh">Queues &amp; Background Jobs 0.1</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-10-2-nginx-access-error">Log từ A–Z 10.2</a> và <a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">Redis 6.1</a>.</li>
<li><strong>Tương đương staging, pool/kế hoạch CSDL, mạng &amp; phát hành an toàn:</strong> <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-1-staging-preview">Deploy VPS 14.1</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">PostgreSQL 14.2</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-3-thong-ke-uoc-luong">PostgreSQL 10.3</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-4-5-keepalive-pool">Networking 4.5</a> và <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-3-feature-flag">Debug có phương pháp 10.3</a>.</li>
</ul>

<a class="link-card" href="https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 — Mô hình tải Mở và Đóng (Open and Closed Models)</span><span class="lc-sub">Tài liệu chính thức phân biệt executor đóng theo VU với executor mở theo arrival-rate và giải thích maxVUs cùng dropped_iterations.</span></span>
</a>
<a class="link-card" href="https://www.usenix.org/conference/nsdi-06/open-versus-closed-cautionary-tale" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">USENIX NSDI 2006 — Open Versus Closed: A Cautionary Tale</span><span class="lc-sub">Bài báo kinh điển của Schroeder, Wierman và Harchol-Balter chứng minh chọn sai mô hình tải làm sai lệch nghiêm trọng độ trễ đuôi.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Alerting on SLOs</span><span class="lc-sub">Tài liệu kỹ thuật chính thức kết nối SLO, ngân sách lỗi và cách biến mục tiêu dịch vụ thành tiêu chí đạt/không đạt rõ ràng.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected Framework — Trụ cột Độ tin cậy (Reliability Pillar)</span><span class="lc-sub">Hướng dẫn thực chiến về kiểm thử tải, retry có backoff + jitter, bỏ tải bảo vệ hệ thống và tương đương môi trường kiểm thử.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab.com — Báo cáo sự cố CSDL ngày 31/01/2017</span><span class="lc-sub">Postmortem thật minh hoạ cái giá của sao lưu chưa kiểm chứng (pg_dump lỗi im lặng do lệch phiên bản, email báo lỗi bị chặn) và thao tác nhầm trên máy chính.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "Before a LabFlow release, a team runs three tests:\n- Smoke (skipped): 200 RPS on /api/bookings prints All_p99 = 2.41 ms, but all 200 replies are HTTP 404.\n- Soak (80 RPS, POOL_SIZE = 10): Windows 1-5 keep OK_p95 = 11.7-12.1 ms with 0 timeouts while HeapAfterGC climbs 11.5 -> 28.6 MB and PoolFree drops 9/10 -> 1/10 (Leaked = 9 on a rare 409 branch); Window 6 hits PoolFree = 0/10 and 48 HTTP 503 timeouts.\n- Breakpoint (SLO: OK_p95 <= 50 ms & Err <= 1%; abortOnFail: Err > 10%): 180 RPS PASS -> 240 RPS SLO_BREACH (103.3 ms, Err 1.4%) -> 300 RPS ABORTED! (Err 20.6%).\nWhich interpretation is right across all three tests?|||Trước kỳ phát hành LabFlow, đội chạy ba bài test:\n- Smoke (bỏ qua): bắn 200 RPS vào /api/bookings thấy All_p99 = 2,41 ms, nhưng cả 200 phản hồi đều là HTTP 404.\n- Soak (80 RPS, POOL_SIZE = 10): Cửa sổ 1-5 giữ OK_p95 = 11,7-12,1 ms và 0 timeout trong khi HeapAfterGC leo 11,5 -> 28,6 MB còn PoolFree tụt 9/10 -> 1/10 (Leaked = 9 ở nhánh lỗi 409 hiếm); Cửa sổ 6 cạn PoolFree = 0/10 và nổ 48 lỗi 503 timeout.\n- Breakpoint (SLO: OK_p95 <= 50 ms & Err <= 1%; abortOnFail: Err > 10%): 180 RPS PASS -> 240 RPS SLO_BREACH (103,3 ms, Err 1,4%) -> 300 RPS ABORTED! (Err 20,6%).\nCách đọc nào ĐÚNG cho cả ba bài test?",
            "options": [
              "Smoke tests are optional whenever All_p99 stays under 5 ms; the soak run passed through Window 5 so the PoolFree trend can be safely ignored; and the breakpoint SLO capacity ceiling is 300 RPS where abortOnFail triggered.|||Smoke test không cần thiết khi All_p99 dưới 5 ms; bài soak đạt suốt Cửa sổ 5 nên có thể bỏ qua độ dốc PoolFree; và trần công suất đạt SLO của bài breakpoint là 300 RPS nơi abortOnFail kích hoạt.",
              "Run Smoke first to block fast 404/500 illusions; judge Soak by resource slopes (HeapAfterGC, PoolFree) before 503 explodes; and read Breakpoint max SLO capacity as 180 RPS (~126 RPS safe 70% target), not 240 or 300 RPS.|||Chạy Smoke trước để chặn ảo giác 404/500 nhanh; đánh giá Soak bằng độ dốc tài nguyên (HeapAfterGC, PoolFree) trước khi nổ 503; và chốt trần đạt SLO Breakpoint là 180 RPS (~126 RPS mục tiêu 70%), không phải 240 hay 300 RPS.",
              "Replace the multi-hour Soak test with a 1-minute Spike test at 360 RPS so the rare 409 pool leak surfaces faster under burst traffic, and report 240 RPS as the safe operating target because throughput stayed above 200 RPS.|||Thay bài Soak nhiều giờ bằng bài Spike 1 phút ở 360 RPS để lỗi rò pool nhánh 409 lộ ra nhanh hơn dưới tải giật cục, và báo cáo 240 RPS là mục tiêu vận hành an toàn vì thông lượng vẫn vượt 200 RPS.",
              "Disable abortOnFail on Breakpoint ramps so the server keeps scaling past 300 RPS until host CPU reaches 100%, and treat linear HeapAfterGC growth during Soak as normal V8 memory behavior while OK_p95 stays near 12 ms.|||Tắt abortOnFail trên bài Breakpoint để server chạy tiếp quá 300 RPS tới khi CPU máy chạm 100%, và coi việc HeapAfterGC tăng tuyến tính trong Soak là hành vi V8 bình thường khi OK_p95 vẫn quanh 12 ms."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right (Lesson 2.1 Demos 1, 3, and 4): (1) A fast Smoke test catches broken 404/500 routes in milliseconds before heavy runs waste time or produce a fake 2.41 ms All_p99; (2) Soak tests exist specifically to expose slow resource leaks (unbounded Map caches raising HeapAfterGC, missing pool.release() draining PoolFree) whose latency looks flat right up until the last free slot runs out; and (3) Breakpoint ramps separate the max SLO-passing rate (180 RPS -> ~126 RPS at 70% operating headroom) from the first SLO_BREACH (240 RPS) and the higher abortOnFail safety cutoff (300 RPS). A is the most tempting trap: confusing the emergency abort point (300 RPS) with safe capacity and ignoring resource slopes while p95 still looks green.|||B đúng (Bài 2.1 Demo 1, 3 và 4): (1) Smoke test chặn đầu bắt gọn route 404/500 hỏng trong vài chục mili-giây trước khi bài tải lớn tốn thời gian hoặc tạo ảo giác All_p99 = 2,41 ms; (2) Soak test sinh ra để lôi ra các vết rò rỉ tài nguyên tích luỹ chậm (cache Map không giới hạn đẩy HeapAfterGC tăng đều, quên pool.release() làm cạn PoolFree) mà p95 trông vẫn phẳng lì cho tới đúng lúc cạn suất cuối cùng; và (3) Breakpoint test tách rạch ròi trần đạt SLO (180 RPS -> ~126 RPS ở mức vận hành an toàn 70%) khỏi bậc đầu tiên vỡ SLO_BREACH (240 RPS) và ngưỡng tự ngắt an toàn abortOnFail cao hơn (300 RPS). A là bẫy hấp dẫn nhất: nhầm điểm tự ngắt khẩn cấp (300 RPS) thành trần công suất và bỏ qua độ dốc tài nguyên chỉ vì p95 vẫn còn đẹp."
          },
          {
            "question": "A regression slows a public LabFlow endpoint 2.5x (20 -> 50 ms; POOL = 6, dropping server capacity from ~300 to ~120 RPS). You test the slowed build targeting 200 RPS:\n- Closed (10 VUs, Z = 30 ms): 114.9 RPS, Err = 0.0%, OK_p95 = 62.9 ms, MaxQ = 4\n- Closed (ab -k -c 10): 110.9 RPS, Err = 0.0%, OK_p95 = 105.0 ms, MaxQ = 4\n- Open (200 RPS): Err = 23.3%, OK_p95 = 498.5 ms, MaxQ = 80\nSeparately, you must test an internal API called exclusively by 4 synchronous background queue workers (15 ms pause between jobs). Which conclusion is correct?|||Một lỗi thoái lui làm một endpoint công khai của LabFlow chậm đi 2,5 lần (20 -> 50 ms; POOL = 6, kéo công suất server tụt từ ~300 xuống ~120 RPS). Bạn đo bản chậm này với mục tiêu 200 RPS:\n- Đóng (10 VU, Z = 30 ms): 114,9 RPS, Err = 0,0%, OK_p95 = 62,9 ms, MaxQ = 4\n- Đóng (ab -k -c 10): 110,9 RPS, Err = 0,0%, OK_p95 = 105,0 ms, MaxQ = 4\n- Mở (200 RPS): Err = 23,3%, OK_p95 = 498,5 ms, MaxQ = 80\nỞ một bài toán khác, bạn cần đo một API nội bộ chỉ được gọi bởi đúng 4 worker hàng đợi nền đồng bộ (nghỉ 15 ms giữa các việc). Kết luận nào ĐÚNG?",
            "options": [
              "Closed 10 VUs and ab -c 10 both prove the public endpoint survives 200 RPS with 0% errors; the Open test artificially flooded the server, and internal worker pools should always be tested with an Open arrival rate.|||Cả Đóng 10 VU lẫn ab -c 10 đều chứng minh endpoint công khai chịu được 200 RPS với 0% lỗi; bài Mở đã tự bơm quá tải giả tạo, còn nhóm worker nội bộ thì luôn phải đo bằng lịch tải Mở.",
              "Closed tools only distort latency when a server suffers periodic GC pauses; on a steady 50 ms slowdown, ab -k -c 10 accurately reproduces 200 RPS public web traffic once HTTP keep-alive is turned on.|||Công cụ tải đóng chỉ làm sai độ trễ khi server có cú khựng GC định kỳ; với lỗi chậm đều 50 ms, ab -k -c 10 mô phỏng chính xác lưu lượng web công khai 200 RPS một khi đã bật HTTP keep-alive.",
              "You must use an Open arrival-rate model for every API in production — including the 4 synchronous internal queue workers — because Closed models never correspond to any real system architecture or workload.|||Bạn bắt buộc phải dùng mô hình tải mở cho mọi API trong thực tế — kể cả nhóm 4 worker hàng đợi nền đồng bộ — vì mô hình đóng không bao giờ khớp với bất kỳ kiến trúc hệ thống hay tải thật nào.",
              "Closed tests self-throttled near ~120 RPS (MaxQ <= 10 - 6 = 4), hiding the 200 RPS overload exposed by Open (23.3% errors, MaxQ = 80); use Open for public web traffic, and Closed for the fixed 4-worker pool.|||Các bài Đóng tự hãm tải quanh ~120 RPS (MaxQ <= 10 - 6 = 4), giấu sạch quá tải 200 RPS mà bài Mở lôi ra (23,3% lỗi, MaxQ = 80); dùng Mở cho web công khai, còn Đóng cho nhóm 4 worker cố định."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right (Lesson 2.2 Demos 1 and 3A): in a Closed model, each VU waits for the previous reply before sending again, so total RPS is clamped by N / (W + Z) and at most N - POOL = 10 - 6 = 4 requests can ever queue — silently hiding a 2.5x steady slowdown even with zero GC freezes! Public internet users arrive independently (Open model), so they pile up into an 80-request queue with 23.3% errors. Conversely, a fixed pool of 4 synchronous background workers truly cannot send a 5th concurrent request until one finishes, so a Closed model is accurate there (using Open at 160 RPS in Demo 3A invented 25.8% fake errors). C is the most tempting trap: swinging from \"Open is better for web\" to the dogma \"Closed is always wrong.\"|||D đúng (Bài 2.2 Demo 1 và 3A): trong mô hình đóng, mỗi VU chờ phản hồi trước xong mới gửi tiếp nên tổng RPS bị kẹp bởi N / (W + Z) và tối đa chỉ có N - POOL = 10 - 6 = 4 request xếp hàng — âm thầm che giấu trọn vẹn lỗi chậm đều 2,5 lần ngay cả khi không hề có cú khựng GC nào! Người dùng Internet công khai đến độc lập (mô hình mở) nên sẽ dồn thành hàng đợi 80 request và 23,3% lỗi. Ngược lại, nhóm cố định 4 worker nền đồng bộ ngoài đời thật sự không thể gửi request thứ 5 khi 4 worker đang bận, nên mô hình đóng mới đúng cho trường hợp đó (bắn Mở 160 RPS ở Demo 3A tự bịa ra 25,8% lỗi giả). C là bẫy hấp dẫn nhất: cực đoan hoá từ \"Mở đúng cho web\" thành giáo điều \"Đóng luôn luôn sai\"."
          },
          {
            "question": "You observe two failure scenarios on a slow API:\n- Test 1 — Open 180 RPS for 1.5 s (270 scheduled sends; 70 ms API, POOL = 8, MAX_QUEUE = 60):\n  Run A (maxVUs = 6): sent 120, Drop = 150, Err = 0.0%, OK_p95 = 73.4 ms, MaxQ = 0\n  Run B (maxVUs = 120): sent 270, Drop = 0, Err = 22.6%, OK_p95 = 419.7 ms, MaxQ = 60\n- Test 2 — Partly-open 140 RPS with 180 ms client timeout + immediate retries:\n  252 arriving users generate 400 attempts (296 timeouts, 104 HTTP 200, 145 wasted server jobs).\nWhat broke Run A, and how do you defend against both traps?|||Bạn ghi nhận hai tình huống lỗi trên một API đang chậm:\n- Bài 1 — Mở 180 RPS trong 1,5 s (270 lượt theo lịch; API 70 ms, POOL = 8, MAX_QUEUE = 60):\n  Lần A (maxVUs = 6): gửi 120, Drop = 150, Err = 0,0%, OK_p95 = 73,4 ms, MaxQ = 0\n  Lần B (maxVUs = 120): gửi 270, Drop = 0, Err = 22,6%, OK_p95 = 419,7 ms, MaxQ = 60\n- Bài 2 — Bán mở 140 RPS với client timeout 180 ms + retry ngay lập tức:\n  252 người dùng tạo ra 400 lượt gọi (296 timeout, 104 HTTP 200, 145 lượt xử lý server vô ích).\nĐiều gì làm hỏng Lần A, và cách phòng đúng cho cả hai bẫy là gì?",
            "options": [
              "maxVUs = 6 starved the runner into a Closed 6-VU loop (Drop = 150); size maxVUs via Little (180 x 0.40 s = 72 -> 120), require Drop == 0, and stop retry storms with fast 503 shedding, jittered backoff, and retry budgets.|||maxVUs = 6 làm đói máy phát thành vòng Đóng 6 VU (Drop = 150); tính maxVUs theo Little (180 x 0,40 s = 72 -> 120), ép Drop == 0, và chặn bão retry bằng bỏ tải 503 nhanh, backoff kèm jitter và retry budget.",
              "Drop = 150 means the target server's Linux kernel dropped 150 SYN packets at the listen backlog, so maxVUs = 6 was plenty; to cure the retry storm, cut the client timeout to 50 ms and raise automatic retries per user.|||Drop = 150 nghĩa là nhân Linux của server mục tiêu đã đánh rơi 150 gói SYN ở hàng đợi lắng nghe nên maxVUs = 6 là đủ; để chữa bão retry, hãy siết client timeout xuống 50 ms và tăng số lần tự retry mỗi user.",
              "Run A's OK_p95 = 73.4 ms is valid because Grafana k6 intentionally paces down constant-arrival-rate when a backend slows; and in Test 2, the 104 HTTP 200 replies prove remaining users saw healthy server behavior.|||OK_p95 = 73,4 ms của Lần A vẫn hợp lệ vì Grafana k6 cố ý giảm tốc constant-arrival-rate khi backend chậm đi; còn ở Bài 2, 104 phản hồi HTTP 200 chứng minh nhóm người dùng còn lại vẫn nhận hành vi server khoẻ mạnh.",
              "Replace Poisson arrivals with a fixed metronome interval so micro-bursts cannot form, leave maxVUs = 6 to keep runner RAM low, and remove MAX_QUEUE on the server so zero clients ever receive an HTTP 503 response.|||Thay phân phối Poisson bằng nhịp đều như máy đếm nhịp để không tạo vi-chùm, giữ maxVUs = 6 cho nhẹ RAM máy phát tải, và gỡ bỏ MAX_QUEUE trên server để không client nào gặp phản hồi HTTP 503."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right (Lesson 2.2 Demos 4 and 3B): an Open executor needs enough concurrent VUs to hold all in-flight requests at worst-case latency (Little's Law: 180 RPS x 0.40 s = 72 VUs -> pick maxVUs = 120 with headroom). Capping maxVUs = 6 starves the schedule (Drop = 150, k6 warning \"Insufficient VUs...\"), turning the test back into a Closed 6-VU loop that hides the 22.6% error rate. For the partly-open retry storm, immediate retries amplify 252 users into 400 attempts and waste 145 completed jobs on clients that already timed out (and even a low OK_p95 on the 104 survivors suffers from survivorship bias because slower requests timed out at 180 ms). Defend with bounded queues + fast 503 (Demo 3B3 doubled HTTP 200 from 104 to 221 and cut wasted jobs to 0), exponential backoff with jitter, and retry budgets. B is the most tempting trap: misreading runner-side dropped_iterations as server packet drops and making a retry storm worse with shorter timeouts.|||A đúng (Bài 2.2 Demo 4 và 3B): executor tải mở cần đủ số VU để giữ mọi request đang bay ở độ trễ xấu nhất (Định luật Little: 180 RPS x 0,40 s = 72 VU -> chọn maxVUs = 120 có dư biên). Khống chế maxVUs = 6 làm đói lịch phát (Drop = 150, cảnh báo k6 \"Insufficient VUs...\"), âm thầm biến bài đo ngược thành vòng Đóng 6 VU giấu mất 22,6% lỗi. Với bão retry bán mở, retry ngay lập tức nhân 252 user thành 400 lượt gọi và đốt 145 lượt xử lý vô ích cho client đã timeout (còn độ trễ của 104 lượt sống sót cũng bị thiên lệch sống sót — survivorship bias — vì request chậm hơn đã chết ở mốc 180 ms). Cách phòng đúng là hàng đợi có trần trả 503 nhanh (Demo 3B3 tăng HTTP 200 gấp đôi từ 104 lên 221 và kéo lượt vô ích về 0), exponential backoff kèm jitter và retry budget. B là bẫy hấp dẫn nhất: đọc nhầm dropped_iterations phía máy phát tải thành gói tin rơi ở server và làm bão retry nặng thêm bằng cách siết timeout ngắn hơn."
          },
          {
            "question": "You design a realistic LabFlow scenario from two experiments:\n- Nginx peak log (2,553 lines): Raw top routes are GET /api/health (11.8%) and static files (480 lines), while /api/rooms/:id disappears across 132 unique IDs. After filtering 35.3% noise and normalizing :id, GET /api/rooms/:id is #1 (39.6%) and GET / is 9.4% (81.3% READ / 13.3% AUTH / 5.4% WRITE).\n- 4-step stateful journey (login -> rooms -> search -> bookings, POOL = 4):\n  (A) Z = 0 (3 VUs): p99 = 21.0 ms, MaxQ = 0, active sessions = 3\n  (B) Fixed Z = 180 ms (30 VUs started together): p99 = 138.8 ms, MaxQ = 26, active sessions = 30\n  (C) Staggered start + jittered Z = 180 ms (30 VUs): p99 = 31.4 ms, MaxQ = 4, active sessions = 30\nWhat is the right takeaway for scenario design?|||Bạn thiết kế kịch bản LabFlow sát thực tế từ hai thí nghiệm:\n- Log Nginx giờ cao điểm (2.553 dòng): Top thô bị chiếm bởi GET /api/health (11,8%) và tệp tĩnh (480 dòng), còn /api/rooms/:id mất tích trên 132 ID khác nhau. Sau khi lọc 35,3% nhiễu và chuẩn hoá :id, GET /api/rooms/:id lên #1 (39,6%) còn GET / chỉ 9,4% (81,3% READ / 13,3% AUTH / 5,4% WRITE).\n- Hành trình có trạng thái 4 bước (login -> rooms -> search -> bookings, POOL = 4):\n  (A) Z = 0 (3 VU): p99 = 21,0 ms, MaxQ = 0, phiên hoạt động = 3\n  (B) Z = 180 ms cố định (30 VU chạy cùng lúc): p99 = 138,8 ms, MaxQ = 26, phiên hoạt động = 30\n  (C) Khởi động lệch pha + Z = 180 ms có jitter (30 VU): p99 = 31,4 ms, MaxQ = 4, phiên hoạt động = 30\nBài học thiết kế kịch bản nào ĐÚNG?",
            "options": [
              "Keep /api/health and /static/* inside the API load mix because Nginx logged them during the peak window, and run Z = 0 with 3 VUs since it reaches high RPS with minimal runner memory.|||Giữ nguyên /api/health và /static/* trong hỗn hợp tải API vì Nginx có ghi lại chúng ở giờ cao điểm, và chạy Z = 0 với 3 VU vì nó đạt RPS cao mà tốn ít RAM máy phát nhất.",
              "Fixed Z = 180 ms without jitter (p99 = 138.8 ms, MaxQ = 26) is the gold standard for human traffic because real users naturally click together in synchronized waves aligned on exact 180 ms boundaries.|||Z = 180 ms cố định không jitter (p99 = 138,8 ms, MaxQ = 26) là chuẩn vàng cho lưu lượng người thật vì người dùng tự nhiên bấm chuột đồng loạt theo từng sóng đồng bộ đúng chu kỳ 180 ms.",
              "Filter log noise and normalize :id routes to get real weights and read/auth/write splits; use staggered starts plus jittered think time to avoid under-testing sessions (Z = 0) and fake lockstep spikes (fixed Z).|||Lọc nhiễu log và chuẩn hoá route :id để lấy đúng tỉ lệ đọc/đăng nhập/ghi; khởi động lệch pha kèm think time có jitter để tránh đo thiếu phiên hoạt động (Z = 0) lẫn cú dồn sóng giả (Z cố định).",
              "Benchmarking 100% GET / with jittered think time is equivalent to the 4-step journey because homepage requests exercise the same database pool, authentication cost, and search index as booking writes.|||Đo 100% GET / kèm think time có jitter tương đương với hành trình 4 bước vì request trang chủ cũng đi qua cùng connection pool CSDL, chi phí xác thực và chỉ mục tìm kiếm như nhánh ghi đặt phòng."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right (Lesson 2.3 Demos 1, 2, and 3): raw Nginx logs are polluted by healthchecks, static files, and bot 404s (35.3% here), and unnormalized URLs split /api/rooms/:id into hundreds of tiny rows so the real #1 route disappears. In stateful journeys, Z = 0 hits high RPS (~177 RPS) with only 3 active sessions (10x too few sessions to stress session stores/Redis memory), whereas starting 30 VUs together with a fixed Z = 180 ms makes all 30 fire in lockstep waves (fake MaxQ = 26, p99 = 138.8 ms). Staggered starts + randomized jittered think time keeps all 30 realistic sessions alive without artificial thundering herds (MaxQ = 4, p99 = 31.4 ms). B is the most tempting trap: mistaking an artificial lockstep wave (138.8 ms) for a \"conservative\" human workload.|||C đúng (Bài 2.3 Demo 1, 2 và 3): log Nginx thô luôn bị nhiễu bởi healthcheck, tệp tĩnh và bot 404 (35,3% ở đây), còn URL chưa chuẩn hoá xé lẻ /api/rooms/:id thành hàng trăm dòng nhỏ khiến route số 1 biến mất. Trong hành trình có trạng thái, Z = 0 đạt RPS cao (~177 RPS) nhưng chỉ mở đúng 3 phiên hoạt động (ít hơn 10 lần nên không ép bộ nhớ phiên/Redis), ngược lại cho 30 VU khởi chạy cùng lúc với Z = 180 ms cố định khiến cả 30 VU nổ súng đồng loạt theo sóng (tạo MaxQ = 26 và p99 = 138,8 ms giả). Khởi động lệch pha + think time ngẫu nhiên có jitter giữ đủ 30 phiên thực tế mà không tạo sóng dồn giả (MaxQ = 4, p99 = 31,4 ms). B là bẫy hấp dẫn nhất: nhầm sóng đồng bộ giả (138,8 ms) thành kịch bản người dùng \"an toàn/khắt khe\"."
          },
          {
            "question": "You benchmark GET /api/rooms/:id backed by Redis 8 (2 MB allkeys-lru) and a 120,000-row table missing an index on the queried column:\n- (A) Constant id = 1: Hit = 100.0%, DBSIZE = 1, p50 = 0.24 ms, p95 = 0.43 ms, Evictions = 0\n- (B) Uniform 1..1000: Hit = 18.3%, DBSIZE = 176, p50 = 5.61 ms, p95 = 9.37 ms, Evictions = 391\n- (C) Zipf 80/20 BEFORE index: Hit = 76.5%, p50 = 0.67 ms, p95 = 3.23 ms, Evictions = 11\n- (D) Zipf 80/20 AFTER CREATE INDEX: Hit = 76.7%, p50 = 0.16 ms, p95 = 0.31 ms, Evictions = 10\nHow should you interpret and report these runs?|||Bạn đo GET /api/rooms/:id chạy sau Redis 8 (2 MB allkeys-lru) và bảng 120.000 dòng đang thiếu index ở cột truy vấn:\n- (A) Cố định id = 1: Hit = 100,0%, DBSIZE = 1, p50 = 0,24 ms, p95 = 0,43 ms, Đẩy khoá = 0\n- (B) Ngẫu nhiên đều 1..1000: Hit = 18,3%, DBSIZE = 176, p50 = 5,61 ms, p95 = 9,37 ms, Đẩy khoá = 391\n- (C) Zipf 80/20 TRƯỚC index: Hit = 76,5%, p50 = 0,67 ms, p95 = 3,23 ms, Đẩy khoá = 11\n- (D) Zipf 80/20 SAU CREATE INDEX: Hit = 76,7%, p50 = 0,16 ms, p95 = 0,31 ms, Đẩy khoá = 10\nBạn nên đọc và báo cáo các lượt đo này thế nào?",
            "options": [
              "Report Constant id = 1 (0.43 ms p95) as the official baseline because Redis is meant to cache hot rooms, and drop Uniform entirely because an 18.3% hit rate can never occur even under bot scans or cold caches.|||Báo cáo Cố định id = 1 (0,43 ms p95) làm mốc chính thức vì Redis vốn sinh ra để cache phòng nóng, và bỏ hẳn Ngẫu nhiên đều vì tỉ lệ trúng 18,3% không bao giờ xảy ra kể cả khi bot quét hay cache lạnh.",
              "Constant id = 1 masked the missing index via fake 100% hits; Zipfian matches realistic skew and exposes the bimodal tail (CREATE INDEX cut p95 10.4x to 0.31 ms), while Uniform gives the worst-case eviction floor.|||Cố định id = 1 che lỗi thiếu index bằng ảo giác 100% hit; Zipf khớp độ lệch thực tế và lộ đuôi hai đỉnh (CREATE INDEX cắt p95 10,4× về 0,31 ms), còn Ngẫu nhiên đều cho biết sàn đẩy khoá tệ nhất.",
              "Uniform 1..1000 is the only valid test distribution for every web API; and because Zipfian kept Hit% nearly unchanged (76.5% -> 76.7%) in Run D, creating the database index produced no measurable benefit.|||Ngẫu nhiên đều 1..1000 là phân phối đo hợp lệ duy nhất cho mọi web API; và vì Hit% của Zipf gần như không đổi (76,5% -> 76,7%) ở Lần D nên việc tạo index CSDL không mang lại lợi ích đo được.",
              "Store one shared user token and id = 1 inside SharedArray to minimize runner RAM, then divide 0.43 ms by 0.765 to extrapolate the Zipfian p95 without ever forcing a single database cache miss in staging.|||Đặt một token dùng chung và id = 1 vào SharedArray cho nhẹ RAM máy phát, rồi lấy 0,43 ms chia 0,765 để ngoại suy p95 của Zipf mà không bao giờ cần gây trượt cache xuống CSDL trên staging."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right (Lesson 2.3 Demo 4): hitting Constant id = 1 populates exactly 1 Redis key (DBSIZE = 1, 100% HIT), completely masking the unindexed 120,000-row table scan. Realistic web traffic follows a skewed Zipfian distribution (~20% hot rooms drawing ~80% of views), which creates a bimodal latency profile: p50 lands in the fast Redis HIT group (0.67 ms), while p95 lands in the ~23.5% cache-miss DB scan group (3.23 ms) — and adding the index collapses p95 by 10.4x to 0.31 ms at the exact same 76.7% hit rate! Uniform random (18.3% HIT, 391 evictions) is also valuable to report alongside Zipf as the worst-case cold-cache / cache-busting floor. C is the most tempting trap: thinking Uniform is always realistic or judging an index by Redis Hit% instead of tail latency p95/p99.|||B đúng (Bài 2.3 Demo 4): bắn lặp id = 1 chỉ nạp đúng 1 khoá vào Redis (DBSIZE = 1, 100% HIT), che kín hoàn toàn cú quét toàn bảng 120.000 dòng thiếu index. Lưu lượng web thật theo phân phối lệch Zipf (~20% phòng nóng hút ~80% lượt xem), tạo ra độ trễ hai đỉnh: p50 nằm ở nhóm trúng Redis nhanh (0,67 ms), còn p95 rơi vào nhóm ~23,5% trượt cache phải quét CSDL (3,23 ms) — và tạo index kéo p95 tụt 10,4 lần xuống 0,31 ms ngay tại cùng mức 76,7% hit! Phân phối Ngẫu nhiên đều (18,3% HIT, 391 lần đẩy khoá) cũng rất đáng báo cáo song song với Zipf như sàn chịu đựng tệ nhất khi cache lạnh hoặc bị phá cache. C là bẫy dễ dính nhất: tưởng Ngẫu nhiên đều luôn là tải thật hoặc đánh giá index bằng Hit% của Redis thay vì độ trễ đuôi p95/p99."
          },
          {
            "question": "A team watches only two global numbers (p95_all < 80 ms, HTTP_Err < 1.5%) and faces four issues:\n- (1) Blended global (150 RPS Open): Global OK_p95 = 33.3 ms, Err = 0.67% (PASS), hiding Tier 0 POST /api/bookings (4% traffic) at OK_p95 = 209.7 ms, Err = 15.4%.\n- (2) Fast 503s (35% errors in 1 ms): p95_all drops 43.3 -> 23.5 ms while OK_p95 doubles to 85.8 ms.\n- (3) Soft HTTP 200: a broken route returns HTTP 200 {\"ok\":false} in 2.7 ms -> HTTP_Err = 0.0%, BizCheck = 0.0%.\n- (4) Sample size: proving Err < 0.50% at 95% confidence when 0 errors occur.\nWhich gate design fixes ALL four problems?|||Một đội chỉ canh hai con số toàn cục (p95_all < 80 ms, HTTP_Err < 1,5%) và gặp bốn vấn đề:\n- (1) SLO gộp toàn cục (150 RPS Mở): Global OK_p95 = 33,3 ms, Err = 0,67% (PASS), che khuất route Tier 0 POST /api/bookings (4% tải) bị OK_p95 = 209,7 ms, Err = 15,4%.\n- (2) Lỗi 503 trả nhanh (35% lỗi trong 1 ms): p95_all tụt 43,3 -> 23,5 ms trong khi OK_p95 tăng gấp đôi lên 85,8 ms.\n- (3) Soft HTTP 200: một route hỏng trả HTTP 200 {\"ok\":false} trong 2,7 ms -> HTTP_Err = 0,0%, BizCheck = 0,0%.\n- (4) Cỡ mẫu: cần chứng minh Err < 0,50% ở độ tin cậy 95% khi thấy 0 lỗi.\nThiết kế cổng chấm nào xử lý trọn vẹn CẢ BỐN vấn đề?",
            "options": [
              "Pre-lock a 4-layer gate (Validity, BizCheck for Soft 200, per-endpoint Tier 0/1 OK_p95 SLOs, Guardrails) and collect >= 3 / 0.005 = 600 requests per checked route (>= 1,200 with a 2x buffer).|||Khoá trước cổng 4 lớp (Hợp lệ, BizCheck bắt Soft 200, SLO riêng Tier 0/1 theo OK_p95, Hàng rào) và gom >= 3 / 0,005 = 600 request cho mỗi route cần chốt (>= 1.200 khi có đệm 2×).",
              "Tighten the single global p95_all limit from 80 ms to 40 ms and run 200 requests total (1 / 0.005), because 0 errors across 200 samples mathematically guarantees the true error rate stays under 0.50% at 95% confidence.|||Siết một ngưỡng p95_all toàn cục duy nhất từ 80 ms xuống 40 ms và chạy tổng 200 request (1 / 0,005), vì 0 lỗi trong 200 mẫu đảm bảo về toán học tỉ lệ lỗi thật luôn dưới 0,50% ở độ tin cậy 95%.",
              "Measure p95_all including 5xx so failures stay visible, skip JSON body assertions to save load-runner CPU, and raise the Tier 0 POST /api/bookings threshold from 120 ms to 250 ms after seeing 209.7 ms.|||Đo p95_all gộp cả 5xx để không bỏ sót lỗi, bỏ kiểm nội dung JSON cho nhẹ CPU máy phát tải, và nới ngưỡng Tier 0 POST /api/bookings từ 120 ms lên 250 ms sau khi thấy kết quả 209,7 ms.",
              "Add the p95 latencies of CDN + Nginx + Express + PostgreSQL linearly to set one global p95_all budget, and certify POST /api/bookings from 13 requests as long as HTTP_Err stays strictly at 0.0%.|||Cộng tuyến tính p95 của CDN + Nginx + Express + PostgreSQL để ra một ngân sách p95_all toàn cục duy nhất, và ký duyệt POST /api/bookings từ 13 request miễn HTTP_Err giữ đúng 0,0%."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right (Lesson 2.4 Demos 1, 2, and 3): locking a 4-layer Test Charter BEFORE running stops moving the goalposts (C) and covers every blind spot: Layer 1 Validity ensures the runner kept schedule; Layer 2 Business Correctness (BizCheck) catches Soft HTTP 200 bodies; Layer 3 Per-Endpoint SLOs split Tier 0/1 routes (so 4% POST /api/bookings cannot drown in fast reads) and evaluate latency on successful responses only (OK_p95 / k6 expected_response:true) so 35% fast 503s cannot drag p95 down; Layer 4 Guardrails protect headroom. And by the Rule of 3 ((1 - p)^N ~ e^(-pN) = 0.05 => p ~ 3 / N), proving Err < 0.50% at 95% confidence with 0 errors requires N >= 3 / 0.005 = 600 samples per route (>= 1,200 with a 2x buffer). B is the most tempting trap: using 1 / SLO = 200 samples — if true error rate were 1.0%, 200 samples still has a ~13.4% chance of showing 0 errors!|||A đúng (Bài 2.4 Demo 1, 2 và 3): khoá Bản cam kết đo 4 lớp TRƯỚC khi chạy chặn đứng thói quen dời cột gôn (C) và bịt kín mọi điểm mù: Lớp 1 Hợp lệ đảm bảo máy phát giữ đúng nhịp; Lớp 2 Đúng nghiệp vụ (BizCheck) bắt lỗi mềm Soft HTTP 200; Lớp 3 SLO theo từng endpoint tách riêng Tier 0/1 (để 4% POST /api/bookings không bị chìm giữa các route đọc nhanh) và chỉ tính độ trễ trên phản hồi thành công (OK_p95 / k6 expected_response:true) để 35% lỗi 503 nhanh không kéo tụt p95; Lớp 4 Hàng rào giữ khoảng trống an toàn. Và theo Quy tắc 3 ((1 - p)^N ~ e^(-pN) = 0,05 => p ~ 3 / N), để chứng minh Err < 0,50% ở độ tin cậy 95% khi có 0 lỗi cần N >= 3 / 0,005 = 600 mẫu cho chính route đó (>= 1.200 khi có đệm 2×). B là bẫy dễ dính nhất: lấy 1 / SLO = 200 mẫu — ở mức lỗi thật 1,0%, 200 mẫu vẫn còn tới ~13,4% xác suất cho ra 0 lỗi giả!"
          },
          {
            "question": "A release passes on small staging (400 uniform rows, direct 127.0.0.1, 1 app worker -> 153.8 RPS, p95 = 0.67 ms). A teammate makes three claims:\n- Claim 1: \"Production runs 4x app workers, so throughput scales linearly to ~615 RPS.\"\n- Claim 2: \"400 rows used idx_bookings_room in 0.67 ms, so 250,000 skewed rows (room=1 has 45% of rows) will behave the same.\"\n- Claim 3: \"Direct 127.0.0.1 matches a 30 ms WAN path, and we should mirror both GET and POST /api/bookings to staging via Nginx mirror.\"\nWhich critique catches ALL errors?|||Một bản phát hành PASS trên staging nhỏ (400 dòng đều, đo trực tiếp 127.0.0.1, 1 app worker -> 153,8 RPS, p95 = 0,67 ms). Một đồng đội đưa ra ba nhận định:\n- Nhận định 1: \"Production chạy 4× app worker nên thông lượng sẽ nhân tuyến tính lên ~615 RPS.\"\n- Nhận định 2: \"400 dòng dùng idx_bookings_room hết 0,67 ms nên 250.000 dòng lệch (room=1 chiếm 45% dòng) cũng chạy tương tự.\"\n- Nhận định 3: \"Đo thẳng 127.0.0.1 tương đương mạng WAN 30 ms, và ta nên dùng Nginx mirror nhân bản cả GET lẫn POST /api/bookings sang staging.\"\nPhản biện nào bắt ĐÚNG mọi sai lầm?",
            "options": [
              "Only Claim 1 fails (because Node.js GC always caps scaling at 2x); Claims 2 and 3 remain valid since idx_bookings_room ignores data skew and Nginx mirror automatically strips writes out of mirrored POST requests.|||Chỉ Nhận định 1 sai (vì GC Node.js luôn kẹp mở rộng ở 2×); Nhận định 2 và 3 vẫn hợp lệ do idx_bookings_room không bị ảnh hưởng bởi độ lệch dữ liệu và Nginx mirror tự lược bỏ phần ghi của request POST.",
              "Fix Claim 2 purely by seeding 250,000 uniform rows without skew or ANALYZE, and fix Claim 3 by disabling HTTP Keep-Alive over the 30 ms WAN path so every request opens a clean TCP handshake without pooling.|||Chỉ cần sửa Nhận định 2 bằng cách gieo 250.000 dòng chia đều không cần độ lệch hay ANALYZE, và sửa Nhận định 3 bằng cách tắt HTTP Keep-Alive trên WAN 30 ms để mỗi request bắt tay TCP mới sạch sẽ.",
              "All three claims hold true as long as staging runs the exact same Docker image tag as production, because container image parity automatically removes config drift, query planner flips, and WAN RTT effects.|||Cả ba nhận định đều đúng miễn staging chạy đúng cùng một tag ảnh Docker với production, vì tương đương ảnh container tự động triệt tiêu lệch cấu hình, lật kế hoạch truy vấn và chi phí WAN RTT.",
              "Shared bottlenecks cap 4x workers well below linear scaling; skewed 250k rows blow up sorts and flip query plans; 30 ms WAN raises in-flight sockets (and Keep-Alive OFF spikes NewTCP); mirror only read-only GET/HEAD.|||Nút thắt chung kẹp 4× worker thấp hơn nhiều mức tuyến tính; 250k dòng lệch làm nổ sắp xếp và lật kế hoạch truy vấn; WAN 30 ms tăng kết nối đang bay (tắt Keep-Alive đẩy vọt NewTCP); chỉ mirror GET/HEAD chỉ-đọc."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right (Lesson 2.5 Demos 1, 2, 3, and Section 5): (1) Scaling app workers behind a shared 3 ms DB slot plateaued at 284.8 RPS (1.85x) instead of 4x (615.1 RPS) — never extrapolate RPS linearly across hardware; (2) 250k UNIFORM rows still passed at 2.84 ms, whereas 250k SKEWED rows exploded (room=1, confirmed) to 60.89 ms via USE TEMP B-TREE and flipped (room=1, cancelled) onto idx_bookings_status until composite index (room_id, status, created_at DESC) cut p95 95x to 0.64 ms; (3) adding 30 ms WAN RTT raised peak in-flight sockets from 2 to 7 (matching Little's Law), and turning Keep-Alive OFF exploded NewTCP ~34x from 7 to 241 (p95 39.3 -> 63.8 ms); (4) Nginx mirror in production MUST block non-GET/HEAD methods so you never duplicate bookings, charges, or emails. C is the most tempting trap: believing \"same Docker image tag\" equals performance parity (config drift like gzip-9/debug log in Demo 1A alone spiked p95 ~673x on the exact same code!).|||D đúng (Bài 2.5 Demo 1, 2, 3 và Mục 5): (1) Tăng app worker đứng trước một khe CSDL dùng chung 3 ms bị chạm trần ở 284,8 RPS (1,85×) thay vì 4× (615,1 RPS) — cấm nhân tuyến tính RPS theo phần cứng; (2) 250k dòng ĐỀU vẫn PASS ở 2,84 ms, nhưng 250k dòng LỆCH làm (room=1, confirmed) nổ lên 60,89 ms do USE TEMP B-TREE và lật (room=1, cancelled) sang idx_bookings_status tới khi thêm composite index (room_id, status, created_at DESC) kéo p95 tụt 95× xuống 0,64 ms; (3) thêm 30 ms WAN RTT đẩy số kết nối đang bay từ 2 lên 7 (khớp Định luật Little), còn tắt Keep-Alive làm NewTCP vọt ~34 lần từ 7 lên 241 (p95 39,3 -> 63,8 ms); (4) Nginx mirror trên production BẮT BUỘC chặn mọi phương thức khác GET/HEAD để không nhân bản đặt phòng, trừ tiền hay gửi email kép. C là bẫy hấp dẫn nhất: tin rằng \"cùng một tag ảnh Docker\" là đã tương đương hiệu năng (lệch cấu hình gzip-9/debug log ở Demo 1A từng đẩy p95 vọt ~673× trên đúng cùng một mã nguồn!)."
          },
          {
            "question": "In Lab 2 (LabFlow v2.0, 100 RPS Open over ~24 ms WAN), your pre-locked charter requires: L1 Drop = 0, L2 BizCheck = 100%, L3 search <= 45 ms / bookings <= 70 ms / Err <= 1%, L4 ELD99 <= 25 ms.\n- Run B (maxVUs = 4): Drop = 15/150, search = 55.8 ms, ELD99 = 31.41 ms\n- Run C (BEFORE — drift + no composite index): Drop = 0, search = 61.4 ms, bookings = 83.5 ms, ELD99 = 31.1 ms\n- Run D (FIX 1 — config parity): Drop = 0, search = 54.1 ms, bookings = 55.0 ms, ELD99 = 28.46 ms\n- Run E (FIX 2 — + composite index): Drop = 0, search = 28.1 ms, bookings = 49.9 ms, ELD99 = 12.7 ms\n- Breakpoint ramp: PASS at 100 / 180 / 260 RPS -> SLO_BREACH at 340 RPS (Err 2.5%) -> ABORTED! at 420 RPS (Err 19.4%).\nWhich release report is accurate?|||Ở Lab 2 (LabFlow v2.0, 100 RPS Mở qua WAN ~24 ms), Bản cam kết khoá trước đòi hỏi: L1 Drop = 0, L2 BizCheck = 100%, L3 search <= 45 ms / bookings <= 70 ms / Err <= 1%, L4 ELD99 <= 25 ms.\n- Lần B (maxVUs = 4): Drop = 15/150, search = 55,8 ms, ELD99 = 31,41 ms\n- Lần C (TRƯỚC SỬA — lệch cấu hình + thiếu composite index): Drop = 0, search = 61,4 ms, bookings = 83,5 ms, ELD99 = 31,1 ms\n- Lần D (FIX 1 — đồng bộ cấu hình): Drop = 0, search = 54,1 ms, bookings = 55,0 ms, ELD99 = 28,46 ms\n- Lần E (FIX 2 — + composite index): Drop = 0, search = 28,1 ms, bookings = 49,9 ms, ELD99 = 12,7 ms\n- Breakpoint tăng bậc: PASS ở 100 / 180 / 260 RPS -> SLO_BREACH ở 340 RPS (Err 2,5%) -> ABORTED! ở 420 RPS (Err 19,4%).\nBáo cáo phát hành nào CHÍNH XÁC?",
            "options": [
              "Run B (maxVUs = 4) already proves an SLO failure so Run C was unnecessary; ship right after FIX 1 because bookings fell below 70 ms; and set the safe production target to 340 RPS because abortOnFail had not fired yet.|||Lần B (maxVUs = 4) đã chứng minh vỡ SLO nên Lần C là thừa; có thể phát hành ngay sau FIX 1 vì bookings đã tụt dưới 70 ms; và đặt mục tiêu production an toàn là 340 RPS vì abortOnFail chưa kích hoạt.",
              "Bundle FIX 1 and FIX 2 into one unmeasured commit to save time, replace per-route gates with a single global p95 threshold in CI, and report 420 RPS as the safe daily operating target since it reached abort.|||Gộp FIX 1 và FIX 2 vào chung một commit không đo tách cho nhanh, thay các cổng theo route bằng một ngưỡng p95 toàn cục duy nhất trong CI, và báo cáo 420 RPS là mục tiêu vận hành hằng ngày an toàn.",
              "Run B is INVALID at L1 (Drop = 15 — fix maxVUs first); Golden Rule shows FIX 1 still FAILS until FIX 2 clears the temp sort (all 4 layers PASS); and Breakpoint gives Max SLO = 260 RPS -> 70% safe target 182 RPS.|||Lần B là INVALID ở L1 (Drop = 15 — sửa maxVUs trước); Luật vàng cho thấy FIX 1 vẫn FAIL tới khi FIX 2 gỡ sắp xếp tạm (đạt 4/4 lớp); và Breakpoint cho trần SLO = 260 RPS -> mục tiêu an toàn 70% là 182 RPS.",
              "Because small staging already passed, parity testing was optional; ELD99 = 28.46 ms in FIX 1 is harmless once bookings < 70 ms; and 260 RPS can be used as the daily operating target with zero headroom.|||Vì staging nhỏ đã PASS nên kiểm tương đương là tuỳ chọn; ELD99 = 28,46 ms ở FIX 1 vô hại khi bookings < 70 ms; và có thể dùng thẳng 260 RPS làm tải hằng ngày không cần dư biên."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right (Lesson 2.6 Lab 2): every Chapter 2 discipline works together here. First, Run B (maxVUs = 4, Drop = 15/150) fails Layer 1 Validity -> INVALID, so you must fix the runner before making any claim about LabFlow. Second, applying the Golden Rule (one change per run) proves FIX 1 (removing gzip-9/debug drift) helps bookings (83.5 -> 55.0 ms) yet still fails Layer 3 (search = 54.1 > 45 ms) and Layer 4 (ELD99 = 28.46 > 25 ms) because SQLite is still executing USE TEMP B-TREE FOR ORDER BY; FIX 2 adds the composite covering index (room_id, status, created_at DESC) so all 4 layers pass (search = 28.1 ms, ELD99 = 12.7 ms), while honestly noting that real Tier 0 sign-off requires full Rule-of-3 booking sample counts (>= 300-600). Third, Breakpoint separates Max SLO-passing (260 RPS -> 70% safe operating target = 182 RPS) from first SLO_BREACH (340 RPS) and emergency abortOnFail (420 RPS). A is the most tempting trap: treating an INVALID run as a server verdict, shipping after partial improvement (FIX 1), and setting capacity right on the SLO_BREACH step.|||C đúng (Bài 2.6 Lab 2): mọi nguyên tắc của Chương 2 khớp chặt với nhau tại đây. Thứ nhất, Lần B (maxVUs = 4, Drop = 15/150) rớt Lớp 1 Hợp lệ -> INVALID, nên bắt buộc sửa máy phát tải trước khi kết luận bất cứ điều gì về LabFlow. Thứ hai, áp dụng Luật vàng (mỗi lần một thay đổi) chứng minh FIX 1 (bỏ lệch gzip-9/debug log) kéo giảm bookings (83,5 -> 55,0 ms) nhưng vẫn rớt Lớp 3 (search = 54,1 > 45 ms) và Lớp 4 (ELD99 = 28,46 > 25 ms) vì SQLite vẫn phải chạy USE TEMP B-TREE FOR ORDER BY; FIX 2 thêm composite covering index (room_id, status, created_at DESC) mới vượt trọn 4/4 lớp (search = 28,1 ms, ELD99 = 12,7 ms), đồng thời ghi rõ trung thực rằng chốt Tier 0 ngoài đời thật vẫn cần đủ cỡ mẫu Quy tắc 3 cho route đặt phòng (>= 300-600 mẫu). Thứ ba, Breakpoint tách rõ trần đạt SLO (260 RPS -> mục tiêu vận hành an toàn 70% = 182 RPS) khỏi bậc vỡ SLO_BREACH (340 RPS) và ngưỡng tự ngắt khẩn cấp abortOnFail (420 RPS). A là bẫy hấp dẫn nhất: dùng kết quả INVALID để phán lỗi server, phát hành vội sau khi mới sửa một nửa (FIX 1), và đặt công suất ngay trên bậc đã vỡ SLO."
          }
        ]
      },
    },
  ],
};
