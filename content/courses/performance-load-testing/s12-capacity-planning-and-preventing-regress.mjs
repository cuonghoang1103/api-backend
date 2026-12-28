/**
 * performance-load-testing — Chapter 12 — Capacity planning and preventing regressions / Chương 12 — Capacity planning và chống thoái lui hiệu năng
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-performance-load-testing/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-28T04:53. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 12 — Capacity planning and preventing regressions|||Chương 12 — Capacity planning và chống thoái lui hiệu năng",
  description: "Trả lời \"chịu được mùa cao điểm không?\" bằng số, và giữ nó đúng qua mỗi lần deploy.",
  lessons: [
    {
      title: "12.1 — From measurements to capacity: headroom, peak factors, growth|||12.1 — Từ số đo tới dung lượng: khoảng trống, hệ số cao điểm, tăng trưởng",
      slug: "perf-12-1-uoc-luong",
      type: "LESSON",
      isFreePreview: true,
      description: "Chuyển số đo breakpoint test (RPS tối đa ở p95 đạt SLO) thành kế hoạch dung lượng thật: chừa khoảng trống 60–70% (gồm N+1 failover), tính hệ số cao điểm mùa thi và mở đăng ký môn kèm dịch chuyển tỉ lệ endpoint, và dự phóng tăng trưởng kép ra mốc thời điểm cần nâng cấp trước khi chạm trần.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 &middot; Lesson 12.1 &middot; Capacity planning and preventing regressions</span>
<h2>From measurements to capacity: turning breakpoint RPS into headroom, peak factors, and growth runway</h2>
<p class="lead">Across Chapters 1 through 11 you learned how to measure tail latency honestly, run open-model load tests, profile Node.js and JVM code, tune PostgreSQL pools, add caching, and inspect Linux containers. Now comes the executive question every backend engineer and SRE faces right before a big launch or semester opening: <strong>&ldquo;Can our current servers survive exam week and 07:00 course registration next month &mdash; and in which month will we run out of capacity?&rdquo;</strong> In this lesson, you will extract <strong>SLO-compliant capacity (<code>RPS_SLO</code>)</strong> from a live breakpoint test instead of trusting raw crash throughput (<code>RPS_MAX</code>), prove live why steady utilization must stay at <strong>60&ndash;70%</strong> to survive <strong>N+1 failover</strong> and background tasks, measure how <strong>peak-day endpoint mix shifts</strong> cut capacity by more than half on the exact same server, and build a <strong>compound-growth capacity runway calculator</strong> that prints the exact trigger month to start upgrading before you hit the cliff.</p>

<h3>1. From paper estimates to measured capacity: RPS_SLO vs RPS_MAX vs RPS_SAFE (Demo 1)</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">System Design 1.1 &mdash; Back-of-the-envelope estimation with real hardware numbers</a>: you already know how to convert business DAU into average/peak QPS, benchmark raw hardware speeds (RAM, JSON, gzip, disk fsync), and project 5-year storage with index/WAL/backup bloat. We do <strong>not</strong> repeat those paper formulas here &mdash; this lesson takes the next step: replacing pre-build paper assumptions with <strong>measured breakpoint capacity</strong> of your actual running API + database stack, then applying headroom, endpoint-mix peak factors, and growth lead-time triggers.</p></div>

<p><strong>Everyday analogy &mdash; bridge load limit vs breaking load:</strong> When a bridge sign reads <em>&ldquo;Maximum permitted load: 20 tons,&rdquo;</em> engineers do not mean the bridge snaps into the river at 20.1 tons. Its physical <strong>breaking load</strong> might be 40 tons; its <strong>rated safe limit</strong> under strict deflection rules is 20 tons; and daily operations aim to keep steady traffic around <strong>12&ndash;14 tons (60&ndash;70%)</strong> so a sudden convoy of trucks plus high wind never stresses the cables. Software systems have the exact same three ceilings:</p>

<ul>
  <li><strong><code>RPS_MAX</code> (Raw saturation / breaking ceiling):</strong> the highest RPS a server ever prints right before timeouts and 5xx errors explode. At <code>RPS_MAX</code>, queues are already overflowing and <code>p95</code>/<code>p99</code> have blown past your SLO (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-3-bao-hoa">Lesson 1.3</a>). <strong>Never</strong> plan capacity from <code>RPS_MAX</code>.</li>
  <li><strong><code>RPS_SLO</code> (Measured SLO-compliant ceiling):</strong> the highest sustained RPS from an <strong>open-model breakpoint test</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-1-loai-test">Lesson 2.1</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Lesson 2.2</a>) where <strong>every SLO criterion still passes</strong> (for example, <code>p95 &le; 80 ms</code> AND <code>error rate &lt; 1%</code> under your realistic endpoint mix).</li>
  <li><strong><code>RPS_SAFE</code> (Safe operating capacity = <code>RPS_SLO &times; 0.60&ndash;0.70</code>):</strong> your actual planning number after reserving <strong>30&ndash;40% headroom</strong> for bursts, rolling deploys, failover, and maintenance jobs.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 &middot; Breakpoint</span><span class="lz-t">Ramp open-model load</span><span class="lz-d">Step up arrival rate on realistic read/write mix until <code>p95</code> or <code>Err%</code> crosses SLO.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 &middot; Extract RPS_SLO</span><span class="lz-t">Pick last green step</span><span class="lz-d">Record the highest sustained RPS that passes <em>all</em> SLO gates &mdash; ignore higher raw <code>RPS_MAX</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 &middot; Subtract headroom</span><span class="lz-t">Multiply by 60&ndash;70%</span><span class="lz-d">Convert <code>RPS_SLO</code> into <code>RPS_SAFE</code> (and check N&minus;1 failover survival).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 &middot; Forecast runway</span><span class="lz-t">Compare vs peak growth</span><span class="lz-d">Apply peak factors and monthly compound growth to find the exact month to trigger upgrades.</span></div>
</div>

<p><strong>Demo 1 &mdash; Extracting <code>RPS_SLO</code>, <code>RPS_MAX</code>, and <code>RPS_SAFE</code> from a live breakpoint test (real measurement):</strong> In <code>chay/perf-12-1-uoc-luong/01-breakpoint-slo-vs-max.mjs</code>, we spin up a real Node.js HTTP server on <code>127.0.0.1:19741</code> backed by a real embedded SQLite database (<code>node:sqlite</code> in WAL mode with <code>synchronous = FULL</code>, 40 LabFlow rooms, 10,000 bookings, and a B-tree index) behind a bounded 4-slot database pool. An open-model load generator ramps traffic from <code>40</code> to <code>270 RPS</code> using a mixed LabFlow workload (<strong>75%</strong> indexed <code>GET /api/rooms/search</code> + <strong>25%</strong> transactional <code>POST /api/bookings</code>) against a strict SLO gate (<code>p95 &le; 80 ms</code> and <code>Err% &lt; 1.0%</code>).</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-12-1-uoc-luong/01-breakpoint-slo-vs-max.mjs (core breakpoint extraction)</span>
const steps = [40, 80, 120, 150, 180, 210, 240, 270];
const rows = [];
for (const rps of steps) {
  const r = await runOpenStep(rps, 1100, pool, agent);
  rows.push(r);
}

const passing = rows.filter((r) =&gt; r.sloPass);
const rpsSloRow = passing[passing.length - 1];
const rpsMaxRow = rows.reduce((best, r) =&gt; (r.achievedRps &gt; best.achievedRps ? r : best), rows[0]);
const rpsSlo = rpsSloRow ? rpsSloRow.achievedRps : 0;
const rpsMax = rpsMaxRow.achievedRps;
const rpsSafe = rpsSlo * TARGET_UTIL; <span class="tok-comment">// 65% target utilization -&gt; 35% headroom</span></code></pre>

<p>Run Demo 1 on your own machine (requires Node 22.13+ with built-in <code>node:sqlite</code>, zero npm installs):</p>
<pre><code class="language-bash">node chay/perf-12-1-uoc-luong/01-breakpoint-slo-vs-max.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, single run &mdash; numbers on your machine will differ):</p>
<div class="out">=== DEMO 1: OPEN-MODEL BREAKPOINT TEST (Node HTTP + Real SQLite DB) ===
Host: darwin arm64 | Node v26.8.1 | API on 127.0.0.1:19741
Workload: 75% GET /api/rooms/search + 25% POST /api/bookings | Pool: 4 DB slots
SLO Gate: p95 &lt;= 80 ms AND Err% &lt; 1.0% | Target Util: 65%

TargetRPS | GoodRPS | PoolUtil |    p50   |    p95   |    p99   |  Err% | SLO Gate
----------+---------+----------+----------+----------+----------+-------+---------
       40 |    40.3 |    19.0% |   17.7ms |   34.4ms |   34.9ms |  0.0% | PASS
       80 |    79.9 |    36.6% |   17.5ms |   31.0ms |   32.6ms |  0.0% | PASS
      120 |   119.2 |    53.9% |   17.1ms |   30.6ms |   33.7ms |  0.0% | PASS
      150 |   147.4 |    65.5% |   16.5ms |   30.1ms |   33.8ms |  0.0% | PASS
      180 |   176.5 |    80.1% |   17.3ms |   32.3ms |   35.7ms |  0.0% | PASS
      210 |   205.6 |    93.3% |   18.7ms |   34.0ms |   37.9ms |  0.0% | PASS
      240 |   222.6 |    98.9% |   43.9ms |   86.6ms |   98.6ms |  0.0% | FAIL
      270 |   223.6 |    98.9% |  120.6ms |  223.1ms |  231.4ms |  0.0% | FAIL

--- CAPACITY CEILINGS EXTRACTED FROM BREAKPOINT TEST ---
RPS_MAX  (raw peak throughput, SLO violated) : 223.6 RPS (at target 270, p95=223.1ms)
RPS_SLO  (max sustained RPS meeting SLO)     : 205.6 RPS (at target 210, p95=34.0ms)
RPS_SAFE (65% operating target, 35% headroom): 133.7 RPS
Danger gap: Planning on RPS_MAX instead of RPS_SAFE overestimates safe capacity by 1.67x!</div>

<p>Read the last three rows carefully &mdash; this is the exact mistake that sinks real launches:</p>
<ul>
  <li>Between <code>210</code> and <code>270</code> target RPS, <strong><code>Err%</code> is still <code>0.0%</code></strong> and <code>GoodRPS</code> even inches up from <code>205.6</code> to <code>223.6 RPS</code>! If you only watched HTTP 5xx errors or raw throughput, you would report <strong>&ldquo;our API handles 223 RPS with zero errors!&rdquo;</strong></li>
  <li>Yet look at <code>p95</code>: at <code>240 RPS</code>, <code>PoolUtil</code> hits <code>98.9%</code> and <code>p95</code> jumps from <code>34.0 ms</code> to <code>86.6 ms</code> (<strong>SLO breached</strong>). Push just <code>+30 RPS</code> further to <code>270 RPS</code> and <code>p95</code> explodes to <strong><code>223.1 ms</code></strong> (<strong>6.5&times;</strong> slower for barely <code>+1.0 RPS</code> of extra throughput!).</li>
  <li>Once you extract the honest SLO ceiling (<code>RPS_SLO = 205.6 RPS</code>) and apply a <code>65%</code> operating target, your real safe operating capacity is <strong><code>RPS_SAFE = 133.7 RPS</code></strong>. Planning on <code>RPS_MAX</code> would have overestimated safe capacity by <strong><code>1.67&times;</code></strong>.</li>
</ul>

<p>On your own staging environment with <strong>Grafana k6</strong> installed (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Lesson 0.3</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Lesson 4.1</a>), you run this exact breakpoint test using <code>ramping-arrival-rate</code> paired with <code>abortOnFail: true</code> and <code>delayAbortEval: &#39;30s&#39;</code> (which skips early-abort evaluation during the first 30 seconds of the test to avoid cold-start or small-sample noise; after the 30s mark, k6 aborts immediately as soon as the cumulative threshold is breached) <em>(this snippet is not executed in the article because k6 is not installed in the authoring environment; the equivalent open-model stepped breakpoint test ran in Demo 1 above)</em>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// labflow-breakpoint-capacity.js — Grafana k6 open-model breakpoint test (not executed here; requires k6)</span>
import http from &#39;k6/http&#39;;

export const options = {
  scenarios: {
    breakpoint: {
      executor: &#39;ramping-arrival-rate&#39;,
      startRate: 40,
      timeUnit: &#39;1s&#39;,
      preAllocatedVUs: 50,
      maxVUs: 400,
      stages: [
        { target: 40, duration: &#39;2m&#39; },
        { target: 120, duration: &#39;2m&#39; },
        { target: 180, duration: &#39;2m&#39; },
        { target: 240, duration: &#39;2m&#39; },
        { target: 320, duration: &#39;2m&#39; },
      ],
    },
  },
  thresholds: {
    http_req_duration: [{ threshold: &#39;p(95)&lt;80&#39;, abortOnFail: true, delayAbortEval: &#39;30s&#39; }],
    http_req_failed: [{ threshold: &#39;rate&lt;0.01&#39;, abortOnFail: true, delayAbortEval: &#39;30s&#39; }],
  },
};

export default function () {
  if (Math.random() &lt; 0.25) {
    http.post(&#39;https://staging.labflow.internal/api/bookings&#39;, JSON.stringify({ roomId: 7 }), {
      headers: { &#39;Content-Type&#39;: &#39;application/json&#39; },
    });
  } else {
    http.get(&#39;https://staging.labflow.internal/api/rooms/search?building=B1&#39;);
  }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; deriving capacity from <code>RPS_MAX</code> or from a single fast health endpoint.</strong> Two classic mistakes happen in real teams: (1) quoting peak throughput from a stress test where <code>p95</code> already hit 2 seconds just because HTTP status was still <code>200</code>; (2) measuring <code>GET /health</code> or a cached homepage (which easily hits 5,000 RPS) and telling stakeholders &ldquo;our backend handles 5,000 RPS.&rdquo; Always extract <code>RPS_SLO</code> from a realistic mixed workload where every SLO metric (<code>p95</code>, <code>p99</code>, error rate) stays green, and note that short 1-second demo steps are for local verification &mdash; on real staging, hold each step for <strong>2&ndash;5 minutes</strong> so connection pools, caches, and GC stabilize.</p></div>

<h3>2. Why target 60&ndash;70% utilization: where the 30&ndash;40% headroom actually goes (Demo 2)</h3>

<p>When a manager looks at your Grafana dashboard showing <code>55%</code> peak CPU and asks, <em>&ldquo;We are wasting 45% of our VPS/cloud bill! Why not cut servers in half and run at 90%?&rdquo;</em>, you need hard engineering proof, not a hand-wavy slogan. The <strong>30&ndash;40% headroom (khoảng trống dự phòng)</strong> is not wasted idle iron &mdash; it is an active insurance budget divided into three concrete layers:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">90&ndash;100% &middot; Cliff</span><span class="lz-v"><strong>Saturation danger zone:</strong> queues grow exponentially, GC pauses stack up, timeouts cascade, and retries multiply load into a death spiral.</span></div>
  <div class="lz-layer"><span class="lz-k">80&ndash;90% &middot; Failover</span><span class="lz-v"><strong>N+1 outage &amp; rolling-deploy buffer:</strong> when 1 of <code>N</code> nodes crashes or restarts during a deploy, surviving nodes must absorb <code>N / (N &minus; 1)</code> load without crossing the cliff.</span></div>
  <div class="lz-layer"><span class="lz-k">65&ndash;80% &middot; Cushion</span><span class="lz-v"><strong>Micro-burst &amp; background work buffer:</strong> absorbs random Poisson traffic clusters, PostgreSQL <code>autovacuum</code>/checkpoints, cron jobs, backup compression, and shared-VPS noisy neighbors.</span></div>
  <div class="lz-layer"><span class="lz-k">0&ndash;65% &middot; Planned Peak</span><span class="lz-v"><strong>Safe steady operating ceiling (<code>RPS_SAFE</code>):</strong> normal daily peak traffic lives here so <code>p95</code> stays flat and predictable every single day.</span></div>
</div>

<p>Look closely at the <strong>N+1 redundancy math</strong> &mdash; it immediately reveals why &ldquo;60&ndash;70%&rdquo; is not a blind constant for every cluster size:</p>

<table>
  <thead>
    <tr>
      <th>Cluster topology (<code>N</code> nodes)</th>
      <th>Load multiplier if 1 node drops <code>N / (N &minus; 1)</code></th>
      <th>Max safe normal util (to stay &le; 90% on N&minus;1)</th>
      <th>Practical reality</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong><code>N = 1</code> single VPS</strong> (e.g., <code>cuongthai.com</code>)</td>
      <td>No failover (100% downtime if host dies)</td>
      <td><strong>55&ndash;65%</strong> CPU/RAM</td>
      <td>Headroom protects against co-located PostgreSQL/Redis/nginx spikes, log rotation, backups, and noisy neighbors.</td>
    </tr>
    <tr>
      <td><strong><code>N = 2</code> replicas</strong></td>
      <td><strong><code>2.00&times;</code></strong> (load doubles!)</td>
      <td><strong>&le; 45%</strong> per node!</td>
      <td>Running 2 nodes at 70% means losing 1 node pushes the survivor to <strong>140% &rarr; instant collapse</strong>.</td>
    </tr>
    <tr>
      <td><strong><code>N = 3</code> replicas</strong></td>
      <td><strong><code>1.50&times;</code></strong> (+50% per survivor)</td>
      <td><strong>&le; 60%</strong> per node</td>
      <td>60% &times; 1.50 = 90%: survives rolling deploy or crash without 503 storms.</td>
    </tr>
    <tr>
      <td><strong><code>N = 4</code> replicas</strong></td>
      <td><strong><code>1.33&times;</code></strong> (+33% per survivor)</td>
      <td><strong>&le; 67%</strong> per node</td>
      <td>Sweet spot where the classic <strong>60&ndash;70%</strong> rule aligns neatly with N+1 survival.</td>
    </tr>
    <tr>
      <td><strong><code>N &ge; 6</code> replicas</strong></td>
      <td><strong><code>&le; 1.20&times;</code></strong> (+20% or less)</td>
      <td><strong>65&ndash;75%</strong> per node</td>
      <td>Small failover tax; now the queuing knee and burst factor dominate your ceiling.</td>
    </tr>
  </tbody>
</table>

<p><strong>Demo 2 &mdash; Proving 60% headroom vs 85% greedy utilization on a live 3-node HTTP cluster (real before/after measurement):</strong> In <code>chay/perf-12-1-uoc-luong/02-headroom-failover-and-bg-load.mjs</code>, we start three real HTTP replica servers on <code>127.0.0.1:19742,19743,19744</code> (each with a <code>120 RPS</code> ceiling &rarr; <code>360 RPS</code> cluster ceiling, <code>SLO p95 &le; 100 ms</code>). We test two policies during a <strong>Node 3 outage</strong> (rolling deploy or OOM restart):</p>
<ul>
  <li><strong>Policy A (Greedy 85% target &mdash; <code>306 RPS</code> across 3 nodes):</strong> looks totally healthy with all 3 nodes up, then Node 3 drops.</li>
  <li><strong>Policy B (Disciplined 60% headroom &mdash; <code>216 RPS</code> across 3 nodes):</strong> handles the exact same Node 3 outage.</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-12-1-uoc-luong/02-headroom-failover-and-bg-load.mjs (policy comparison)</span>
<span class="tok-comment">// Policy A: 306 RPS across 3 nodes (102 RPS/node ~ 85%) -&gt; lose 1 node -&gt; 153 RPS/node (127.5% overload!)</span>
const aHealthy  = await runScenario(&#39;A1. Greedy 85% (306 RPS, 3/3 up)&#39;, 306, nodes, 1400, agent);
const aFailover = await runScenario(&#39;A2. Greedy 85% (Node 3 down, 2/3)&#39;, 306, nodes.slice(0, 2), 1400, agent);

<span class="tok-comment">// Policy B: 216 RPS across 3 nodes (72 RPS/node ~ 60%) -&gt; lose 1 node -&gt; 108 RPS/node (90% -&gt; survives!)</span>
const bHealthy  = await runScenario(&#39;B1. Headroom 60% (216 RPS, 3/3 up)&#39;, 216, nodes, 1400, agent);
const bFailover = await runScenario(&#39;B2. Headroom 60% (Node 3 down, 2/3)&#39;, 216, nodes.slice(0, 2), 1400, agent);</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, single run &mdash; your machine will differ):</p>
<div class="out">=== DEMO 2: WHY 60-70% UTILIZATION MATTERS (LIVE 3-NODE CLUSTER FAILOVER) ===
Host: darwin arm64 | Node v26.8.1 | 3 nodes on 127.0.0.1:19742,19743,19744
Per-node ceiling: 120 RPS (3 workers, ~25ms mean) | Cluster (3 nodes): 360 RPS | SLO p95 &lt;= 100ms

Scenario                             | Nodes | NodeUtil | GoodRPS |    p50  |     p95  |  Err%  |  503 | Verdict
-------------------------------------+-------+----------+---------+---------+----------+--------+------+---------
A1. Greedy 85% (306 RPS, 3/3 up)     |     3 |    83.0% |   302.3 |  25.7ms |   34.8ms |   0.0% |    0 | PASS
A2. Greedy 85% (Node 3 down, 2/3)    |     2 |    98.7% |   236.9 | 138.0ms |  158.5ms |  14.3% |   61 | COLLAPSE
B1. Headroom 60% (216 RPS, 3/3 up)   |     3 |    57.2% |   214.0 |  23.9ms |   33.3ms |   0.0% |    0 | PASS
B2. Headroom 60% (Node 3 down, 2/3)  |     2 |    85.5% |   212.9 |  24.9ms |   35.6ms |   0.0% |    0 | PASS

--- BEFORE vs AFTER HEADROOM POLICY DURING N-1 FAILOVER ---
Policy A (85% target) on 1-node loss: p95 34.8ms -&gt; 158.5ms | Err% 0.0% -&gt; 14.3% (61 x HTTP 503)
Policy B (60% target) on 1-node loss: p95 33.3ms -&gt; 35.6ms | Err% 0.0% -&gt; 0.0% (0 x HTTP 503)
Math check: With N=3 nodes, losing 1 multiplies per-node load by N/(N-1) = 1.50x.
            85% x 1.50 = 127.5% (OVERLOAD) vs 60% x 1.50 = 90.0% (SURVIVES).</div>

<p>Compare A2 and B2 side by side: under Policy A, every dashboard was bright green until one routine deploy restarted Node 3 &mdash; instantaneously jumping <code>p95</code> by <strong>4.5&times;</strong> (<code>34.8 ms &rarr; 158.5 ms</code>) and dropping <strong><code>14.3%</code></strong> of live user requests with <code>61 &times; HTTP 503</code>. Under Policy B (60% target utilization), the surviving two nodes climbed cleanly from <code>57.2%</code> to <code>85.5%</code> with <strong><code>0.0%</code> errors</strong> and <code>p95 = 35.6 ms</code> &mdash; users never even noticed Node 3 went down!</p>

<div class="note-ct"><p><strong>Real lesson from <code>cuongthai.com</code> (6 GB RAM single VPS):</strong> Running without RAM or disk headroom fails even without a traffic spike. On <code>cuongthai.com</code>, Next.js + Express + PostgreSQL + Redis share one 6 GB VPS. When Docker images were built directly on that VPS, background build spikes had zero headroom: parallel builds triggered the Linux OOM killer (<code>exit 137</code>), and on <code>18/08/2026</code> a Next.js build died with <code>no space left on device</code> when free disk plunged to <code>1.8 GB</code> (after Docker build cache had quietly swollen to <code>7.6 GB</code> on the same disk as PostgreSQL). Moving Docker builds off the VPS onto a 12-core / 31 GB home machine &mdash; plus moving media to Cloudflare R2 and adding a weekly disk-cleanup cron &mdash; restored permanent RAM and disk headroom for live traffic.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; blindly applying &ldquo;70% CPU&rdquo; to a 2-node active-active cluster.</strong> Many teams memorize &ldquo;keep utilization below 70%&rdquo; without checking <code>N / (N &minus; 1)</code>. On a 2-node cluster, running at <code>70%</code> means the moment one node reboots for a security patch or crashes from an OOM, the sole survivor instantly receives <code>70% &times; 2 = 140%</code> load &mdash; causing a cascading total outage. For <code>N = 2</code>, your normal peak ceiling must stay at <strong>&le; 45%</strong> per node (or add a 3rd node so N&minus;1 drops from <code>2.0&times;</code> to <code>1.5&times;</code>).</p></div>

<h3>3. Peak factors and endpoint mix shift: exam week vs 07:00 registration (Demo 3)</h3>

<p><strong>Everyday analogy &mdash; university parking gate on a normal Tuesday vs exam week vs 07:00 course registration:</strong> On a normal weekday, students trickle onto campus over eight hours. During <strong>exam week (mùa thi)</strong>, traffic rises <code>2&ndash;3&times;</code>, mostly students checking schedules and downloading review PDFs (heavy <strong>reads</strong> that a cache or CDN absorbs effortlessly). On <strong>course/lab registration morning at 07:00 (mở đăng ký môn / phòng lab)</strong>, two things happen simultaneously: total requests spike <code>3&ndash;5&times;</code> <em>and</em> the workload flips from 90% cacheable reads to <strong>55&ndash;60% transactional database writes</strong> fighting over the same hot seats. Treating both peaks as the same single multiplier is a recipe for an outage.</p>

<p>Always decompose demand into <strong>three layers of peak factors</strong> and track the <strong>endpoint mix</strong> separately for each:</p>

<table>
  <thead>
    <tr>
      <th>Traffic regime</th>
      <th>Typical peak factor</th>
      <th>Dominant endpoint mix</th>
      <th>Primary bottleneck</th>
      <th>What saves it</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>24h Average &rarr; Daily Peak</strong></td>
      <td><code>2&times;&ndash;4&times;</code> average</td>
      <td>Read-heavy (e.g., 85&ndash;90% GET, 10&ndash;15% POST)</td>
      <td>App CPU / cache hit ratio</td>
      <td>CDN, Redis cache, indexed reads</td>
    </tr>
    <tr>
      <td><strong>Daily Peak &rarr; Exam Week (Seasonal)</strong></td>
      <td><code>2&times;&ndash;3&times;</code> daily peak</td>
      <td>Very read-heavy (timetables, rooms, PDFs) + steady writes</td>
      <td>Read DB / bandwidth / SSR CPU</td>
      <td>Higher cache TTL, Cloudflare cache rules, read replicas</td>
    </tr>
    <tr>
      <td><strong>Daily Peak &rarr; 07:00 Registration Burst</strong></td>
      <td><code>3&times;&ndash;5&times;</code>+ daily peak (in 1&ndash;5 min window)</td>
      <td><strong>Write-heavy shift (50&ndash;60% POST/PUT)</strong> on hot rows</td>
      <td><strong>Primary DB write locks, WAL fsync, pool exhaustion</strong></td>
      <td>DB write optimization, queue/waiting room, load shedding (cache does <em>not</em> help writes!)</td>
    </tr>
    <tr>
      <td><strong>Background / Cron / IoT</strong></td>
      <td><code>1.0&times;</code> (flat 24/7, do <em>not</em> multiply!)</td>
      <td>Periodic writes/jobs</td>
      <td>DB IOPS &amp; connection slots</td>
      <td>Pause non-critical cron jobs during 07:00 registration windows!</td>
    </tr>
  </tbody>
</table>

<p><strong>Demo 3 &mdash; Measuring how a peak-day endpoint mix shift slashes capacity on the exact same server (real measurement):</strong> In <code>chay/perf-12-1-uoc-luong/03-peak-factor-and-mix-shift.mjs</code>, we run the <strong>exact same</strong> Node.js HTTP server + SQLite DB (<code>127.0.0.1:19746</code>, <code>SLO p95 &le; 80 ms</code>, bounded 3-slot read/cache worker gate for <code>GET /api/catalog</code>, and 3-slot transactional write gate for <code>POST /api/register</code> updating 3 hot morning lab slots) under two workload mixes:</p>
<ul>
  <li><strong>Mix A (Normal weekday):</strong> 90% cached <code>GET /api/catalog</code> + 10% transactional <code>POST /api/register</code>.</li>
  <li><strong>Mix B (Registration 07:00 rush):</strong> 40% cached <code>GET /api/catalog</code> + 60% transactional <code>POST /api/register</code> contending on the same 3 hot slots.</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-12-1-uoc-luong/03-peak-factor-and-mix-shift.mjs (same server, two mixes)</span>
const mixes = [
  { name: &#39;Mix A: Normal weekday (90% GET cache / 10% POST DB)&#39;, writePct: 10, steps: [180, 320, 450, 560, 660] },
  { name: &#39;Mix B: Registration 07:00 (40% GET / 60% POST hot-row)&#39;, writePct: 60, steps: [80, 120, 160, 200] },
];</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, single run &mdash; your machine will differ):</p>
<div class="out">=== DEMO 3: SAME HARDWARE, DIFFERENT ENDPOINT MIX (NORMAL vs REGISTRATION 07:00) ===
Host: darwin arm64 | Node v26.8.1 | API on 127.0.0.1:19746
SLO Gate: p95 &lt;= 80 ms AND Err% &lt; 1.0% | Same server (3-slot read cache + 3-slot DB write gate)

--- Mix A: Normal weekday (90% GET cache / 10% POST DB) ---
TargetRPS | GoodRPS |    p50   |    p95   |  Err% | SLO Gate
----------+---------+----------+----------+-------+---------
      180 |   179.5 |    6.9ms |   27.5ms |  0.0% | PASS
      320 |   319.0 |    7.0ms |   26.7ms |  0.0% | PASS
      450 |   447.7 |    6.9ms |   26.9ms |  0.0% | PASS
      560 |   526.5 |   28.5ms |   59.1ms |  0.0% | PASS
      660 |   519.4 |  124.1ms |  255.1ms |  0.0% | FAIL

--- Mix B: Registration 07:00 (40% GET / 60% POST hot-row) ---
TargetRPS | GoodRPS |    p50   |    p95   |  Err% | SLO Gate
----------+---------+----------+----------+-------+---------
       80 |    80.4 |   26.4ms |   28.2ms |  0.0% | PASS
      120 |   119.4 |   27.1ms |   31.8ms |  0.0% | PASS
      160 |   159.4 |   27.2ms |   36.9ms |  0.0% | PASS
      200 |   185.9 |   48.0ms |   98.0ms |  0.0% | FAIL

--- CAPACITY VERDICT ---
Normal weekday RPS_SLO     : 526.5 RPS (p95=59.1ms)
Registration 07:00 RPS_SLO : 159.4 RPS (p95=36.9ms)
Mix-shift capacity drop    : 3.30x LOWER capacity on the exact same server!
Takeaway: Always run breakpoint tests with the PEAK-DAY endpoint mix, not the normal-day mix.</div>

<p>Let that result sink in: <strong>not a single CPU core, byte of RAM, or line of code changed between Mix A and Mix B</strong>. Both mixes ran all the way to their real SLO breakpoint (<code>FAIL</code>): on Mix A the read/cache path held until <code>526.5 RPS</code> before breaking at <code>660 RPS</code> (<code>p95 = 255.1 ms</code>), while simply shifting the write share from <code>10%</code> to <code>60%</code> dropped the server&rsquo;s SLO-compliant ceiling down to <strong><code>159.4 RPS</code></strong> &mdash; a <strong><code>3.30&times;</code> collapse</strong>! If you told your university or team &ldquo;our server passed 526 RPS on staging, and registration day is only 300 RPS so we have plenty of room,&rdquo; the site would crash minutes into 07:00.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; multiplying normal-day capacity without measuring peak-day mix shift and 1-minute micro-peaks.</strong> Two hidden multipliers stack on event days: (1) an hourly traffic chart smooths out 1-minute micro-peaks (a 60-second rush at 07:00:00 can easily be 3&times; higher than the 07:00&ndash;08:00 hourly average), and (2) peak days skew toward uncacheable write/auth/checkout endpoints. Always pull <strong>1-minute peak RPS by endpoint group</strong> from nginx/Prometheus logs (or model the write-heavy mix explicitly) and run a dedicated breakpoint test for each peak profile.</p></div>

<h3>4. Compound growth, capacity runway, and lead-time triggers (Demo 4)</h3>

<p><strong>Everyday analogy &mdash; refueling before a long highway stretch with no gas stations:</strong> If your tank has <code>120 km</code> of fuel left, but the next highway gas station is <code>80 km</code> ahead, waiting until your gauge hits <code>0 km</code> guarantees you get stranded. In infrastructure, the distance to the next gas station is your <strong>upgrade lead time (thời gian chuẩn bị nâng cấp)</strong>:</p>
<ul>
  <li>Resizing a single VPS or adding stateless Docker/cloud replicas: <strong>hours to 2 days</strong>.</li>
  <li>Adding a PostgreSQL read replica, PgBouncer, or zero-downtime schema/index migration: <strong>1&ndash;3 weeks</strong>.</li>
  <li>Re-architecting a write bottleneck (queueing writes, partitioning, sharding, or provisioning on-prem hardware): <strong>1&ndash;3 months</strong>.</li>
</ul>

<p>Tie every piece of this lesson together into four transparent equations (all assumptions explicit so you can audit or recompute them by hand):</p>
<ol>
  <li><strong>Safe tier capacity:</strong> for a multi-node cluster (<code>N &ge; 2</code>), <code>RPS_SAFE = min(N &times; RPS_SLO_node &times; &eta; &times; target_util, (N &minus; 1) &times; RPS_SLO_node &times; &eta; &times; 0.90)</code>, where <code>&eta;</code> (typically <code>0.85&ndash;0.90</code>) is horizontal scaling efficiency accounting for load-balancer/shared-state overhead. <strong>Special case for a single host (<code>N = 1</code>, such as <code>cuongthai.com</code>):</strong> do <em>not</em> substitute <code>N = 1</code> into the <code>(N &minus; 1)</code> term (which would yield <code>0 RPS</code>); because a single host has no N&minus;1 failover node, use <code>RPS_SAFE = N &times; RPS_SLO_node &times; target_util</code> directly (for example, <code>1 &times; 220 &times; 0.60 = 132 RPS</code>; Demo 4 guards against this in code via <code>Math.max(1, CFG.appNodes - 1)</code>). Likewise, for a single primary database write path, <code>DB_SAFE = DB_WRITE_RPS_SLO &times; target_util</code> (adding app servers does <em>not</em> raise primary DB write capacity!).</li>
  <li><strong>Compound peak demand at month <code>m</code>:</strong> <code>Demand(m) = Current_Normal_Peak &times; Peak_Factor &times; (1 + g)^m</code> (compound monthly growth <code>g</code>, never linear addition!).</li>
  <li><strong>Continuous capacity runway (months until safe ceiling hits):</strong> <code>Runway = ln(RPS_SAFE / Demand_0) / ln(1 + g)</code>. Compute this <strong>separately for every tier</strong> (App CPU, DB primary writes, Redis RAM, disk IOPS) &mdash; your system runway is the <strong>minimum</strong> across all tiers!</li>
  <li><strong>Action Trigger Month:</strong> <code>Trigger_Month = max(0, Runway &minus; Lead_Time_Months)</code>. That is the date you put on the engineering roadmap!</li>
</ol>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Measure per-tier <code>RPS_SLO</code></div><div class="lz-nsub">Run open-model breakpoint tests on both normal and peak-day mixes (separate App vs DB write ceiling).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Apply headroom &amp; N&minus;1 cap</div><div class="lz-nsub">Reserve 30&ndash;40% headroom (60&ndash;70% target util) and verify surviving nodes stay under 90% if 1 node drops.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Project compound peak demand</div><div class="lz-nsub">Multiply current peak by seasonal/event peak factors and <code>(1 + g)^m</code> to find exact safe-breach month per tier.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Subtract lead time &rarr; Trigger</div><div class="lz-nsub">Start optimizing or scaling at <code>Runway &minus; Lead_Time</code>, then re-measure after every major release.</div></div></div>
</div>

<p><strong>Demo 4 &mdash; LabFlow 12-month Capacity Runway &amp; Upgrade Trigger Planner (before vs after DB optimization):</strong> In <code>chay/perf-12-1-uoc-luong/04-capacity-runway-planner.mjs</code>, we model LabFlow with 3 Node.js app nodes (<code>220 RPS</code> SLO each, <code>&eta; = 0.90</code>) and 1 PostgreSQL primary (<code>220 write-RPS</code> SLO), starting at <code>55 RPS</code> normal daily peak, <code>2.2&times;</code> exam week, <code>3.0&times;</code> 07:00 registration rush (<code>55%</code> writes), <code>+12%/month</code> compound growth, <code>65%</code> target utilization, and a <code>2-month</code> upgrade lead time. Then we compare <strong>Plan A (current baseline)</strong> vs <strong>Plan B (after tuning queries/locks/pool to boost DB write <code>RPS_SLO</code> by +60%)</strong>:</p>

<pre><code class="language-bash">node chay/perf-12-1-uoc-luong/04-capacity-runway-planner.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 &mdash; deterministic calculation you can override via environment variables):</p>
<div class="out">=== DEMO 4: CAPACITY RUNWAY &amp; UPGRADE TRIGGER PLANNER (LabFlow) ===
Assumptions: M0 NormalPeak=55 RPS | Exam=2.2x | Reg07:00=3x (55% writes) | Growth=+12%/mo | Lead=2 mo

=== PLAN A — BEFORE OPTIMIZATION (Current measured baseline) ===
App tier (3 nodes, N-1=2): SLO=594 RPS | Safe=356 RPS
DB Primary (write path) : SLO=220 write-RPS | Safe (65%)=143.0 write-RPS

Mo | NormPeak | ExamPeak | RegPeak | RegWrite | AppUtil(Reg) | DBWriteUtil(Reg) | Status
---+----------+----------+---------+----------+--------------+------------------+-------------------
M0 |       55 |      121 |     165 |     90.8 |        27.8% |            41.3% | OK (Headroom)
M2 |       69 |      152 |     207 |    113.8 |        34.8% |            51.7% | OK (Headroom)
M4 |       87 |      190 |     260 |    142.8 |        43.7% |            64.9% | OK (Headroom)
M5 |       97 |      213 |     291 |    159.9 |        49.0% |            72.7% | WARN (DB &gt;65%)
M6 |      109 |      239 |     326 |    179.1 |        54.8% |            81.4% | WARN (DB &gt;65%)
M8 |      136 |      300 |     409 |    224.7 |        68.8% |           102.1% | BREACH SLO (&gt;100%)
M10 |      171 |      376 |     512 |    281.9 |        86.3% |           128.1% | BREACH SLO (&gt;100%)
M12 |      214 |      471 |     643 |    353.6 |       108.2% |           160.7% | BREACH SLO (&gt;100%)

Per-tier safe runway : DB Primary = 4.0 mo | App Tier (N-1) = 6.8 mo
Limiting bottleneck  : PostgreSQL Primary Write Path (System Safe Runway = 4.0 mo)
Action Trigger Date  : Start upgrade/optimization by Month 2.0 (Lead time = 2 mo)

=== PLAN B — AFTER DB OPTIMIZATION (+60% DB write RPS_SLO via query/lock/pool tuning) ===
App tier (3 nodes, N-1=2): SLO=594 RPS | Safe=356 RPS
DB Primary (write path) : SLO=352 write-RPS | Safe (65%)=228.8 write-RPS

Mo | NormPeak | ExamPeak | RegPeak | RegWrite | AppUtil(Reg) | DBWriteUtil(Reg) | Status
---+----------+----------+---------+----------+--------------+------------------+-------------------
M0 |       55 |      121 |     165 |     90.8 |        27.8% |            25.8% | OK (Headroom)
M2 |       69 |      152 |     207 |    113.8 |        34.8% |            32.3% | OK (Headroom)
M4 |       87 |      190 |     260 |    142.8 |        43.7% |            40.6% | OK (Headroom)
M6 |      109 |      239 |     326 |    179.1 |        54.8% |            50.9% | OK (Headroom)
M7 |      122 |      267 |     365 |    200.6 |        61.4% |            57.0% | WARN (App N-1 cap)
M8 |      136 |      300 |     409 |    224.7 |        68.8% |            63.8% | WARN (App N-1 cap)
M10 |      171 |      376 |     512 |    281.9 |        86.3% |            80.1% | WARN (DB &gt;65%)
M12 |      214 |      471 |     643 |    353.6 |       108.2% |           100.4% | BREACH SLO (&gt;100%)

Per-tier safe runway : DB Primary = 8.2 mo | App Tier (N-1) = 6.8 mo
Limiting bottleneck  : App Tier (N-1 Failover Ceiling) (System Safe Runway = 6.8 mo)
Action Trigger Date  : Start upgrade/optimization by Month 4.8 (Lead time = 2 mo)

--- EXECUTIVE SUMMARY (BEFORE vs AFTER) ---
Before optimization: Safe runway = 4.0 mo (limited by PostgreSQL Primary Write Path) | Trigger = Month 2.0
After  optimization: Safe runway = 6.8 mo (limited by App Tier (N-1 Failover Ceiling)) | Trigger = Month 4.8
Runway gained      : +2.8 mo system-wide (+4.1 mo on DB tier -&gt; bottleneck shifts to App tier!)</div>

<p>Notice the subtle, high-leverage insight hidden in Plan B: optimizing the database write path by <code>+60%</code> pushed DB safe runway from <code>4.0</code> to <code>8.2 months</code> (<code>+4.1 months</code>), which caused the <strong>limiting bottleneck to shift</strong> to the App tier&rsquo;s N&minus;1 failover cap at <strong>Month 6.8</strong>! That single table gives your tech lead two concrete actions: optimize DB writes by Month 2, and simply add a 4th stateless Node.js replica around Month 5 (a 1-hour job instead of a stressful emergency DB migration). In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-2-chi-phi">Lesson 12.2</a>, you will attach real VND/USD cost-per-request numbers to compare optimizing code vs buying bigger machines.</p>

<h3>5. What if&hellip;?, real-world outages, and the attacker&rsquo;s angle</h3>

<h4>What if&hellip;? (Three edge cases that catch engineers off guard)</h4>
<ul>
  <li><strong>What if you double your Node.js app replicas without re-measuring PostgreSQL?</strong> Adding app servers lifts stateless CPU capacity, but it does <em>nothing</em> for single-primary write saturation &mdash; worse, doubling replicas also doubles total open database connections (<code>replicas &times; pool_size</code>), potentially slamming straight into PostgreSQL&rsquo;s <code>max_connections</code> wall (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Lesson 8.4</a>). Always plan capacity per tier, never as one lumped number.</li>
  <li><strong>What if staging has only 1/4 the CPU and 1/10 the data of production?</strong> Never extrapolate linearly (<code>staging_RPS_SLO &times; 4</code>). As shown in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-5-moi-truong">Lesson 2.5</a>, B-tree depth, lock contention, and network fan-out do not scale linearly. Apply a conservative scaling discount (<code>0.70&ndash;0.85</code>), load realistic row counts onto staging so the query planner chooses the same plans, and continuously cross-check predictions against real production telemetry.</li>
  <li><strong>What if traffic grows faster than expected (say +25%/month after a viral post)?</strong> Because growth is exponential, jumping from <code>+12%/mo</code> to <code>+25%/mo</code> cuts your runway nearly in half! That is why capacity plans always include <strong>three scenarios</strong> (Conservative / Base / Viral) &mdash; try passing <code>GROWTH_MONTHLY=0.22</code> to Demo 4 in the Practice section below to see how fast the trigger date shrinks!</li>
</ul>

<h4>Real-world outages &amp; engineering milestones (verified sources)</h4>
<ul>
  <li><strong>HealthCare.gov (01/10/2013) &amp; Ticketmaster Eras Tour presale (15/11/2022):</strong> Both launches collapsed under massive simultaneous peak bursts where real concurrent demand vastly outstripped measured capacity and headroom across downstream dependencies &mdash; proving that passing quiet-day functional tests says nothing about event-day survival.</li>
  <li><strong>AWS us-east-1 (07/12/2021 &mdash; official post-event summary):</strong> An automated capacity-scaling activity for a service on the main network triggered unexpected client behavior across internal systems, congesting network devices between networks. <em>Lesson:</em> scaling capacity itself is a risky state change &mdash; never wait until 95% utilization to scale, and stage scaling well ahead of peak events.</li>
  <li><strong>Discord (2022&ndash;2023 &mdash; official engineering blog):</strong> Facing growing message traffic, Discord&rsquo;s 177-node Cassandra cluster suffered heavy tail latency (<code>p99</code> reads <code>40&ndash;125 ms</code>, writes <code>5&ndash;70 ms</code>). Instead of endlessly buying more Cassandra nodes, they measured bottlenecks and migrated to <strong>72 ScyllaDB nodes</strong> fronted by Rust data services with request coalescing &mdash; cutting <code>p99</code> reads to <code>15 ms</code> and writes to <code>5 ms</code>. <em>Lesson:</em> the best capacity plans pair hardware headroom with targeted architectural efficiency.</li>
  <li><strong>Cloudflare <code>524</code> timeout ceiling on <code>cuongthai.com</code>:</strong> Cloudflare cuts origin HTTP requests that take longer than roughly <code>100&ndash;125 seconds</code> (returning HTTP <code>524</code>). Once an overloaded server&rsquo;s queue wait grows past that ceiling, users see timeouts even before the VPS crashes &mdash; and their automatic retries double incoming load.</li>
</ul>

<h4>Attacker&rsquo;s angle &mdash; Headroom exhaustion &amp; asymmetric endpoint attacks</h4>
<p>An attacker does <strong>not</strong> need a giant botnet to wreck your capacity plan. Remember Demo 3: your server had <code>526.5 RPS</code> capacity on normal traffic, but only <code>159.4 RPS</code> on write-heavy traffic. A small automated script targeting <strong>100%</strong> of its requests exclusively at your heaviest uncached endpoint (login bcrypt/scrypt, complex SQL search, report export, or <code>POST /api/register</code>) forces an instant <strong>worst-case mix shift</strong> &mdash; consuming 100% of your 30&ndash;40% headroom within seconds and starving legitimate users (application-layer DoS &mdash; covered in depth in <a href="/courses/ddos-protection">DDoS Protection</a>).</p>
<p><strong>Practical defenses you can deploy today:</strong></p>
<ol>
  <li>Measure a <strong>worst-case single-endpoint <code>RPS_SLO</code></strong> for every expensive write/auth/search route, not just the blended average mix.</li>
  <li>Enforce <strong>per-endpoint rate limits</strong> (tight caps on expensive POST/search/AI routes, looser caps on cached GET routes &mdash; just as <code>cuongthai.com</code> enforces per-minute, per-day, and per-IP question caps on AI endpoints).</li>
  <li>Add <strong>bounded queues + fast load shedding</strong> (<code>HTTP 503</code> with <code>Retry-After</code>) before queue wait crosses your SLO knee so a burst on one endpoint cannot drag down the whole server.</li>
</ol>

<h3>How teams do this at work</h3>
<p>In real engineering teams (e-commerce before 11.11/Tet, fintech before salary day, or university portals before FPTU registration week), capacity planning is a recurring quarterly ritual &mdash; not a midnight panic the night before launch:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Quarterly Breakpoint Baseline</div><div class="lz-nsub">Run open-model k6/Gatling breakpoint tests on staging with realistic DB row counts; log <code>RPS_SLO</code> per service and tier.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Business Peak Intake</div><div class="lz-nsub">Collect upcoming campaigns, exam dates, registration windows, and growth targets from PM/Marketing/Ops &mdash; convert into layered peak factors + mix shifts.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Capacity Review &amp; Runway Doc</div><div class="lz-nsub">Publish a 1-page capacity table (Conservative / Base / Viral) showing safe ceilings, N&minus;1 survival, limiting tier, and Action Trigger Dates.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Pre-Event Readiness (T&minus;2 to T&minus;4 weeks)</div><div class="lz-nsub">Pre-scale or optimize ahead of lead time, pause non-critical cron/backups during event windows, and rehearse load shedding. (Event-day ops will be covered in depth in <a href="/courses/van-hanh-he-thong-lon">Operating Systems at Millions-of-Users Scale</a>, and autoscaling in <a href="/courses/kubernetes">Kubernetes</a>.)</div></div></div>
</div>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] &ldquo;Your breakpoint test hit 500 RPS before returning 500 errors. Can we safely promise 500 RPS for registration day?&rdquo;</strong>
    <ul>
      <li><em>Model answer:</em> No. <code>500 RPS</code> is raw <code>RPS_MAX</code> &mdash; latency (<code>p95</code>/<code>p99</code>) almost certainly broke SLO much earlier (say at <code>350 RPS</code>). We plan from <code>RPS_SLO</code>, then apply 60&ndash;70% target utilization (leaving 30&ndash;40% headroom for bursts and failover), so safe operating capacity is closer to <code>210&ndash;245 RPS</code> &mdash; and only if tested with the registration-day write mix.</li>
      <li><em>Follow-up &ldquo;Why?&rdquo;:</em> Why can&rsquo;t we just judge by 0% HTTP errors? (Because queues grow steeply near saturation, turning <code>p95</code> from 30 ms to 2+ seconds &mdash; causing user abandonment and client retries long before 5xx errors appear.)</li>
      <li><em>Common mistake:</em> Saying &ldquo;take 90% of 500 = 450 RPS&rdquo; without checking <code>p95</code> SLO or endpoint mix.</li>
    </ul>
  </li>
  <li><strong>[Fresher / 1&ndash;2 years] &ldquo;Why do SREs target 60&ndash;70% utilization instead of running servers at 90% to save money?&rdquo;</strong>
    <ul>
      <li><em>Model answer:</em> Three concrete reasons: (1) queuing latency explodes non-linearly past the knee (75&ndash;85%); (2) N+1 failover &mdash; losing 1 of 3 nodes multiplies remaining load by <code>1.5&times;</code> (so 60% becomes 90% and survives, whereas 85% becomes 127.5% and collapses); (3) absorbing micro-bursts and co-located background work (GC, backups, autovacuum).</li>
      <li><em>Follow-up &ldquo;Why?&rdquo;:</em> Is 70% safe on a 2-node cluster? (No! Losing 1 of 2 nodes doubles load to <code>140%</code>; a 2-node active-active cluster needs <code>&le; 45%</code> normal peak utilization per node to survive failover cleanly.)</li>
      <li><em>Common mistake:</em> Treating &ldquo;60&ndash;70%&rdquo; as a universal magic number without mentioning N+1 math or queue physics.</li>
    </ul>
  </li>
  <li><strong>[1&ndash;2 years] &ldquo;Your API handles 300 RPS on normal weekdays. Exam registration will be 3&times; traffic, so we need 900 RPS of capacity. What is wrong with that math?&rdquo;</strong>
    <ul>
      <li><em>Model answer:</em> Two huge flaws: first, <strong>endpoint mix shift</strong> &mdash; registration day flips from cacheable reads to write-heavy hot-row database transactions, which can drop per-node <code>RPS_SLO</code> by <code>2&ndash;3&times;</code> on the exact same hardware; second, <strong>time-window averaging</strong> &mdash; a 1-minute micro-peak at 07:00 can be several times higher than the hourly average, and database writes do not scale linearly by simply adding app servers.</li>
      <li><em>Follow-up &ldquo;Why?&rdquo;:</em> How would you fix the estimate? (Measure a separate breakpoint test using the registration write mix, pull 1-minute peak ratios per endpoint, and budget App CPU and DB primary writes separately.)</li>
      <li><em>Common mistake:</em> Only saying &ldquo;add Redis cache&rdquo; (cache helps read-heavy exam schedules, NOT unique transactional registration writes!).</li>
    </ul>
  </li>
  <li><strong>[3+ years / Senior] &ldquo;Traffic grows +15%/month, and your staging environment is 1/4 the size of production. How do you decide WHEN to upgrade or re-architect?&rdquo;</strong>
    <ul>
      <li><em>Model answer:</em> Measure per-tier <code>RPS_SLO</code> on staging with production-like data volume (so SQL plans match), apply a conservative non-linear scaling discount (<code>0.70&ndash;0.85</code>) and cross-validate against production telemetry (CPU/pool utilization vs live RPS). Compute compound runway <code>ln(RPS_SAFE / Demand_0) / ln(1 + g)</code> per tier across Base and Viral growth scenarios, identify the first tier to hit its safe ceiling, and subtract upgrade <strong>lead time</strong> to set a hard Action Trigger Date &mdash; comparing the runway gained from code/DB optimization against hardware scaling cost.</li>
      <li><em>Follow-up &ldquo;Why?&rdquo;:</em> What happens after you optimize the first bottleneck? (The limiting bottleneck shifts to the next tier &mdash; e.g., from DB writes to App N&minus;1 ceiling &mdash; so you immediately recalculate runway across all tiers.)</li>
      <li><em>Common mistake:</em> Using linear growth (<code>12 &times; 15%</code> instead of <code>1.15^12</code>) or forgetting upgrade lead time until utilization is already 90%.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run Demo 1 (<code>node chay/perf-12-1-uoc-luong/01-breakpoint-slo-vs-max.mjs</code>) and Demo 2 (<code>node chay/perf-12-1-uoc-luong/02-headroom-failover-and-bg-load.mjs</code>) on your machine. Record your measured <code>RPS_MAX</code>, <code>RPS_SLO</code>, <code>RPS_SAFE</code>, and the before/after <code>p95</code> &amp; <code>503</code> counts during 1-node loss.</li>
    <li>Run Demo 3 (<code>node chay/perf-12-1-uoc-luong/03-peak-factor-and-mix-shift.mjs</code>) and note the exact <code>Mix-shift capacity drop</code> ratio on your CPU/SSD between Mix A (10% writes) and Mix B (60% writes).</li>
    <li>Run Demo 4 (<code>node chay/perf-12-1-uoc-luong/04-capacity-runway-planner.mjs</code>) twice: once with defaults (<code>GROWTH_MONTHLY=0.12</code>), and once simulating a viral semester (<code>GROWTH_MONTHLY=0.22 TARGET_UTIL=0.65 LEAD_MONTHS=2 node chay/perf-12-1-uoc-luong/04-capacity-runway-planner.mjs</code>). Compare how many months earlier the <code>Action Trigger Date</code> moves!</li>
    <li>Open your running project log <code>perf-log.md</code> (started in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lesson 0.4</a>) and append a short <strong>Chapter 12 Capacity Sheet</strong> for your LabFlow / capstone API: list <code>RPS_SLO</code> (normal mix vs peak write mix), chosen <code>TARGET_UTIL</code>, N&minus;1 check, and upgrade trigger date. You will build on this sheet in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-6-lab">Lab 12.6</a> and your final report in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-4-bao-cao">Lesson 14.4</a>.</li>
  </ol>
  <p><strong>Done when:</strong> All four scripts exit cleanly with code <code>0</code> on your machine, you can explain why <code>RPS_SAFE</code> is lower than <code>RPS_MAX</code>, you observed the <code>Action Trigger Date</code> shift under <code>GROWTH_MONTHLY=0.22</code>, and your <code>perf-log.md</code> contains a per-tier capacity entry with explicit assumptions.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Capacity planning</span><span class="v">The process of turning measured system limits, headroom, peak factors, and growth forecasts into concrete hardware or optimization action dates.</span></div>
  <div class="kv"><span class="k">RPS_SLO</span><span class="v">Maximum sustained requests per second from an open-model breakpoint test where every SLO metric (<code>p95</code>, error rate) still passes.</span></div>
  <div class="kv"><span class="k">RPS_MAX</span><span class="v">Raw peak throughput right before crash/timeout &mdash; latency has already violated SLO; never use this as your planning ceiling.</span></div>
  <div class="kv"><span class="k">Headroom</span><span class="v">Reserved unused capacity (typically 30&ndash;40%, targeting 60&ndash;70% utilization) that absorbs micro-bursts, background jobs, and N+1 node failover.</span></div>
  <div class="kv"><span class="k">N+1 redundancy</span><span class="v">Running at least one extra node so losing 1 of <code>N</code> nodes multiplies surviving per-node load by <code>N / (N &minus; 1)</code> without collapsing.</span></div>
  <div class="kv"><span class="k">Peak factor</span><span class="v">Multiplier from average or normal peak load to diurnal, seasonal (exam week), or event-burst (07:00 registration) traffic.</span></div>
  <div class="kv"><span class="k">Endpoint mix shift</span><span class="v">Change in the proportion of cheap cached reads vs heavy database writes on peak days, which drastically alters effective <code>RPS_SLO</code>.</span></div>
  <div class="kv"><span class="k">Capacity runway &amp; Lead time</span><span class="v">Months until compound growth exhausts <code>RPS_SAFE</code>; subtracting upgrade lead time yields the Action Trigger Date.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Plan from <code>RPS_SLO</code>, never <code>RPS_MAX</code>:</strong> extract capacity from the last green step of an open-model breakpoint test where <code>p95</code> and error SLOs both pass (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Lesson 2.4</a>).</li>
  <li><strong>Reserve 30&ndash;40% headroom (60&ndash;70% target utilization):</strong> headroom pays for the non-linear queuing knee, co-located background work, and surviving N&minus;1 node loss without 503 storms (for <code>N = 2</code>, cap normal peak at <code>&le; 45%</code>!).</li>
  <li><strong>Always test the peak-day endpoint mix:</strong> shifting from 90% cached reads to 60% hot-row DB writes cut capacity by <code>3.30&times;</code> on the exact same hardware in Demo 3.</li>
  <li><strong>Separate human peaks from flat background load:</strong> multiply user traffic by layered peak factors (daily, exam week, 1-minute registration burst), keep 24/7 cron/IoT unmultiplied, and pause non-critical jobs during events.</li>
  <li><strong>Project compound growth per tier and subtract lead time:</strong> system runway equals the shortest tier runway (often Primary DB writes before App CPU); trigger upgrades at <code>Runway &minus; Lead_Time</code>.</li>
  <li><strong>Pair sizing with optimization:</strong> as Demo 4 proved, lifting DB write <code>RPS_SLO</code> by +60% buys months of runway for free and shifts the bottleneck to stateless app nodes &mdash; next, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-2-chi-phi">Lesson 12.2</a> puts exact cost-per-request math on that trade-off.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book &mdash; Monitoring Distributed Systems</span><span class="lc-sub">The Four Golden Signals (latency, traffic, errors, saturation) that anchor every capacity planning model.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Documentation</span><span class="lc-sub">Official reference for open-model ramping-arrival-rate executors and abortOnFail SLO thresholds for breakpoint tests.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected &mdash; Reliability Pillar</span><span class="lc-sub">Production guidance on workload capacity planning, N+1 fault isolation, and anticipating peak demand.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">AWS Post-Event Summary (07/12/2021 &mdash; us-east-1)</span><span class="lc-sub">Official root-cause report showing why capacity-scaling operations themselves require headroom and careful staging.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering &mdash; How Discord Stores Trillions of Messages</span><span class="lc-sub">Real capacity case study: measuring p99 limits on 177 Cassandra nodes and cutting footprint to 72 ScyllaDB nodes + Rust services.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 12 &middot; Bài 12.1 &middot; Capacity planning và chống thoái lui hiệu năng</span>
<h2>Từ số đo tới dung lượng: đổi RPS điểm gãy thành khoảng trống, hệ số cao điểm và đường băng tăng trưởng</h2>
<p class="lead">Suốt từ Chương 1 tới Chương 11, bạn đã học cách đo độ trễ đuôi trung thực, chạy load test mô hình mở, profile mã Node.js và JVM, chỉnh cỡ pool PostgreSQL, đặt cache và soi container Linux. Giờ đến câu hỏi quan trọng nhất mà mọi kỹ sư backend và SRE đều phải trả lời trước mùa cao điểm hoặc ngày mở cổng: <strong>&ldquo;Hệ thống hiện tại có chịu nổi tuần thi và 07:00 sáng mở đăng ký môn tháng tới không &mdash; và chính xác tháng nào ta sẽ chạm trần dung lượng?&rdquo;</strong> Trong bài này, bạn sẽ rút ra <strong>năng lực đạt SLO (<code>RPS_SLO</code>)</strong> từ một bài breakpoint test (kiểm thử tìm điểm gãy) chạy thật thay vì tin vào thông lượng cực đại lúc sắp sập (<code>RPS_MAX</code>), chứng minh tận mắt vì sao mức dùng ổn định phải giữ ở <strong>60&ndash;70%</strong> để sống sót qua <strong>N+1 failover (chuyển dự phòng khi mất 1 máy)</strong> và tác vụ nền, đo xem <strong>dịch chuyển tỉ lệ endpoint ngày cao điểm</strong> làm tụt công suất hơn một nửa trên cùng một máy chủ ra sao, và dựng <strong>bộ tính đường băng dung lượng theo tăng trưởng kép</strong> để chỉ ra đúng tháng phải bấm nút nâng cấp trước khi đụng vách.</p>

<h3>1. Từ ước lượng trên giấy tới dung lượng đo thật: RPS_SLO vs RPS_MAX vs RPS_SAFE (Demo 1)</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">System Design 1.1 &mdash; Ước lượng nhanh bằng số đo thật</a>: bạn đã nắm cách quy đổi DAU kinh doanh sang QPS trung bình/cao điểm trên giấy, tự đo tốc độ phần cứng thô (RAM, JSON, gzip, ghi đĩa fsync) và dự phóng dung lượng đĩa 5 năm có tính hệ số phình index/WAL/backup. Bài này <strong>KHÔNG</strong> lặp lại các phép tính trên giấy đó &mdash; mà đi bước tiếp theo: thay giả định ước lượng ban đầu bằng <strong>số đo điểm gãy thật</strong> của cả chồng API + cơ sở dữ liệu đang chạy, rồi trừ biên khoảng trống, nhân hệ số cao điểm theo từng nhóm endpoint và tính mốc thời điểm cần nâng cấp.</p></div>

<p><strong>Liên tưởng đời thường &mdash; biển báo tải trọng cầu và tải gãy thật:</strong> Khi đầu cầu cắm biển <em>&ldquo;Tải trọng tối đa cho phép: 20 tấn,&rdquo;</em> điều đó không có nghĩa xe 20,1 tấn đi qua là cầu sập xuống sông. <strong>Tải gãy vật lý (breaking load)</strong> của cầu có thể là 40 tấn; <strong>tải an toàn theo tiêu chuẩn độ võng</strong> là 20 tấn; còn vận hành hằng ngày kỹ sư chỉ muốn tải đều nằm quanh <strong>12&ndash;14 tấn (60&ndash;70%)</strong> để khi gặp đoàn xe dồn cục cộng gió lớn, dây cáp vẫn không quá tải. Trong phần mềm, bài toán <strong>capacity planning (hoạch định dung lượng)</strong> có đúng ba mốc trần tương ứng:</p>

<ul>
  <li><strong><code>RPS_MAX</code> (Trần thông lượng thô / điểm sắp sập):</strong> mức RPS lớn nhất mà máy chủ từng in ra ngay trước khi timeout và lỗi 5xx nổ tung. Ở mức <code>RPS_MAX</code>, hàng đợi đã tràn và <code>p95</code>/<code>p99</code> đã vỡ SLO từ lâu (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-3-bao-hoa">Bài 1.3</a>). <strong>Tuyệt đối không</strong> lấy <code>RPS_MAX</code> để lập kế hoạch dung lượng.</li>
  <li><strong><code>RPS_SLO</code> (Trần năng lực đạt SLO đo thật):</strong> mức RPS bền vững cao nhất rút ra từ một bài <strong>breakpoint test mô hình mở</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-1-loai-test">Bài 2.1</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-2-mo-dong">Bài 2.2</a>) mà tại đó <strong>MỌI tiêu chí SLO vẫn xanh</strong> (ví dụ <code>p95 &le; 80 ms</code> VÀ <code>tỉ lệ lỗi &lt; 1%</code> dưới tỉ lệ endpoint thực tế).</li>
  <li><strong><code>RPS_SAFE</code> (Dung lượng vận hành an toàn = <code>RPS_SLO &times; 0,60&ndash;0,70</code>):</strong> con số thật bạn cam kết với sếp và đội sản phẩm sau khi đã trừ đi <strong>30&ndash;40% headroom (khoảng trống dự phòng)</strong> cho sóng đột biến, deploy cuốn chiếu, hỏng 1 node và tác vụ nền.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 &middot; Breakpoint</span><span class="lz-t">Tăng tải mô hình mở</span><span class="lz-d">Tăng nhịp gửi theo từng bậc trên tỉ lệ đọc/ghi thật cho tới khi <code>p95</code> hoặc <code>Err%</code> vỡ SLO.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 &middot; Rút RPS_SLO</span><span class="lz-t">Chọn bậc xanh cuối</span><span class="lz-d">Ghi nhận mức RPS bền vững cao nhất còn đạt <em>đủ</em> SLO &mdash; bỏ qua <code>RPS_MAX</code> cao hơn nhưng đã vỡ độ trễ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 &middot; Trừ khoảng trống</span><span class="lz-t">Nhân mức 60&ndash;70%</span><span class="lz-d">Đổi <code>RPS_SLO</code> sang <code>RPS_SAFE</code> (và kiểm tra sống sót khi mất 1 node N&minus;1).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 &middot; Tính đường băng</span><span class="lz-t">So với tăng trưởng đỉnh</span><span class="lz-d">Nhân hệ số cao điểm + tăng trưởng kép theo tháng để ra đúng tháng phải kích hoạt nâng cấp.</span></div>
</div>

<p><strong>Demo 1 &mdash; Rút <code>RPS_SLO</code>, <code>RPS_MAX</code> và <code>RPS_SAFE</code> từ breakpoint test chạy thật:</strong> Tệp <code>chay/perf-12-1-uoc-luong/01-breakpoint-slo-vs-max.mjs</code> dựng một máy chủ HTTP Node.js thật trên <code>127.0.0.1:19741</code> nối với cơ sở dữ liệu SQLite thật (<code>node:sqlite</code> bật chế độ WAL và <code>synchronous = FULL</code>, 40 phòng LabFlow, 10.000 lượt đặt phòng, có chỉ mục B-tree) phía sau một pool 4 khe DB có giới hạn. Máy phát tải mô hình mở tăng dần mục tiêu từ <code>40</code> tới <code>270 RPS</code> với lưu lượng hỗn hợp giống LabFlow thật (<strong>75%</strong> truy vấn tìm phòng <code>GET /api/rooms/search</code> + <strong>25%</strong> ghi đặt phòng <code>POST /api/bookings</code>) đối chiếu cổng SLO (<code>p95 &le; 80 ms</code> và <code>Err% &lt; 1,0%</code>).</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-12-1-uoc-luong/01-breakpoint-slo-vs-max.mjs (phần lõi rút ba mốc trần dung lượng)</span>
const steps = [40, 80, 120, 150, 180, 210, 240, 270];
const rows = [];
for (const rps of steps) {
  const r = await runOpenStep(rps, 1100, pool, agent);
  rows.push(r);
}

const passing = rows.filter((r) =&gt; r.sloPass);
const rpsSloRow = passing[passing.length - 1];
const rpsMaxRow = rows.reduce((best, r) =&gt; (r.achievedRps &gt; best.achievedRps ? r : best), rows[0]);
const rpsSlo = rpsSloRow ? rpsSloRow.achievedRps : 0;
const rpsMax = rpsMaxRow.achievedRps;
const rpsSafe = rpsSlo * TARGET_UTIL; <span class="tok-comment">// mục tiêu 65% mức dùng -&gt; chừa 35% khoảng trống</span></code></pre>

<p>Chạy thử Demo 1 ngay trên máy bạn (cần Node 22.13+ có sẵn <code>node:sqlite</code>, không cần cài gói npm nào):</p>
<pre><code class="language-bash">node chay/perf-12-1-uoc-luong/01-breakpoint-slo-vs-max.mjs</code></pre>

<p>Kết quả chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy &mdash; máy bạn sẽ ra con số khác):</p>
<div class="out">=== DEMO 1: OPEN-MODEL BREAKPOINT TEST (Node HTTP + Real SQLite DB) ===
Host: darwin arm64 | Node v26.8.1 | API on 127.0.0.1:19741
Workload: 75% GET /api/rooms/search + 25% POST /api/bookings | Pool: 4 DB slots
SLO Gate: p95 &lt;= 80 ms AND Err% &lt; 1.0% | Target Util: 65%

TargetRPS | GoodRPS | PoolUtil |    p50   |    p95   |    p99   |  Err% | SLO Gate
----------+---------+----------+----------+----------+----------+-------+---------
       40 |    40.3 |    19.0% |   17.7ms |   34.4ms |   34.9ms |  0.0% | PASS
       80 |    79.9 |    36.6% |   17.5ms |   31.0ms |   32.6ms |  0.0% | PASS
      120 |   119.2 |    53.9% |   17.1ms |   30.6ms |   33.7ms |  0.0% | PASS
      150 |   147.4 |    65.5% |   16.5ms |   30.1ms |   33.8ms |  0.0% | PASS
      180 |   176.5 |    80.1% |   17.3ms |   32.3ms |   35.7ms |  0.0% | PASS
      210 |   205.6 |    93.3% |   18.7ms |   34.0ms |   37.9ms |  0.0% | PASS
      240 |   222.6 |    98.9% |   43.9ms |   86.6ms |   98.6ms |  0.0% | FAIL
      270 |   223.6 |    98.9% |  120.6ms |  223.1ms |  231.4ms |  0.0% | FAIL

--- CAPACITY CEILINGS EXTRACTED FROM BREAKPOINT TEST ---
RPS_MAX  (raw peak throughput, SLO violated) : 223.6 RPS (at target 270, p95=223.1ms)
RPS_SLO  (max sustained RPS meeting SLO)     : 205.6 RPS (at target 210, p95=34.0ms)
RPS_SAFE (65% operating target, 35% headroom): 133.7 RPS
Danger gap: Planning on RPS_MAX instead of RPS_SAFE overestimates safe capacity by 1.67x!</div>

<p>Hãy đọc kỹ ba dòng cuối cùng của bảng trên &mdash; đó chính là sai lầm làm sập hàng loạt buổi ra mắt sản phẩm:</p>
<ul>
  <li>Từ bậc <code>210</code> lên <code>270</code> target RPS, <strong><code>Err%</code> vẫn bằng <code>0,0%</code></strong> và <code>GoodRPS</code> thậm chí còn nhích thêm từ <code>205,6</code> lên <code>223,6 RPS</code>! Nếu chỉ nhìn lỗi 5xx hoặc số request thành công mỗi giây, bạn sẽ tự tin báo cáo: <strong>&ldquo;API của em gánh được 223 RPS không một lỗi!&rdquo;</strong></li>
  <li>Nhưng nhìn sang cột <code>p95</code>: ngay ở bậc <code>240 RPS</code>, <code>PoolUtil</code> chạm <code>98,9%</code> và <code>p95</code> nhảy vọt từ <code>34,0 ms</code> lên <code>86,6 ms</code> (<strong>vỡ SLO</strong>). Đẩy thêm đúng <code>+30 RPS</code> lên <code>270 RPS</code>, thông lượng chỉ tăng thêm vỏn vẹn <code>+1,0 RPS</code> nhưng <code>p95</code> nổ tung lên <strong><code>223,1 ms</code></strong> (chậm gấp <strong>6,5 lần</strong>!).</li>
  <li>Khi rút đúng trần đạt SLO (<code>RPS_SLO = 205,6 RPS</code>) và nhân mục tiêu <code>65%</code> mức dùng, dung lượng vận hành an toàn thật sự chỉ là <strong><code>RPS_SAFE = 133,7 RPS</code></strong>. Ai lấy <code>RPS_MAX</code> để lập kế hoạch đã tự thổi phồng năng lực an toàn lên tới <strong><code>1,67 lần</code></strong>.</li>
</ul>

<p>Trên môi trường staging có cài sẵn <strong>Grafana k6</strong> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-3-cai-lab">Bài 0.3</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor">Bài 4.1</a>), bạn chạy đúng bài breakpoint test này bằng executor <code>ramping-arrival-rate</code> kết hợp <code>abortOnFail: true</code> và <code>delayAbortEval: &#39;30s&#39;</code> (bỏ qua kiểm tra cắt sớm trong 30 giây đầu kể từ lúc bài đo bắt đầu để tránh nhiễu khởi động nguội/ít mẫu; sau mốc 30s, k6 sẽ tự dừng ngay khi ngưỡng tích luỹ bị vi phạm) <em>(đoạn này không chạy trong bài vì máy soạn không cài k6; hành vi breakpoint test mô hình mở tương đương đã chạy thật ở Demo 1 phía trên)</em>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// labflow-breakpoint-capacity.js — kịch bản Grafana k6 mô hình mở tìm RPS_SLO (không chạy trên máy soạn; cần cài k6)</span>
import http from &#39;k6/http&#39;;

export const options = {
  scenarios: {
    breakpoint: {
      executor: &#39;ramping-arrival-rate&#39;,
      startRate: 40,
      timeUnit: &#39;1s&#39;,
      preAllocatedVUs: 50,
      maxVUs: 400,
      stages: [
        { target: 40, duration: &#39;2m&#39; },
        { target: 120, duration: &#39;2m&#39; },
        { target: 180, duration: &#39;2m&#39; },
        { target: 240, duration: &#39;2m&#39; },
        { target: 320, duration: &#39;2m&#39; },
      ],
    },
  },
  thresholds: {
    http_req_duration: [{ threshold: &#39;p(95)&lt;80&#39;, abortOnFail: true, delayAbortEval: &#39;30s&#39; }],
    http_req_failed: [{ threshold: &#39;rate&lt;0.01&#39;, abortOnFail: true, delayAbortEval: &#39;30s&#39; }],
  },
};

export default function () {
  if (Math.random() &lt; 0.25) {
    http.post(&#39;https://staging.labflow.internal/api/bookings&#39;, JSON.stringify({ roomId: 7 }), {
      headers: { &#39;Content-Type&#39;: &#39;application/json&#39; },
    });
  } else {
    http.get(&#39;https://staging.labflow.internal/api/rooms/search?building=B1&#39;);
  }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — lấy <code>RPS_MAX</code> hoặc lấy kết quả đo một endpoint rỗng <code>GET /health</code> làm dung lượng cả hệ thống.</strong> Hai lỗi kinh điển hay gặp ở đồ án SWP391 lẫn dự án đi làm: (1) lấy con số RPS cao nhất trong bài stress test khi <code>p95</code> đã lên tới 2 giây chỉ vì thấy HTTP vẫn trả <code>200</code>; (2) bắn <code>ab</code> vào <code>GET /health</code> hoặc trang chủ đã cache (dễ đạt 5.000 RPS) rồi báo cáo &ldquo;backend chịu được 5.000 RPS.&rdquo; Luôn rút <code>RPS_SLO</code> từ hỗn hợp endpoint thật khi mọi chỉ số SLO đều xanh, và nhớ: các bậc 1 giây ở Demo 1 dùng để chạy nhanh trên laptop &mdash; khi đo thật trên staging, mỗi bậc cần giữ ổn định <strong>2&ndash;5 phút</strong> để pool kết nối, cache và GC kịp ổn định.</p></div>

<h3>2. Vì sao mục tiêu mức dùng là 60&ndash;70%: 30&ndash;40% khoảng trống đi về đâu? (Demo 2)</h3>

<p>Khi sếp nhìn biểu đồ Grafana thấy giờ cao điểm CPU mới chạy <code>55%</code> rồi hỏi: <em>&ldquo;Đang dư 45% tiền thuê VPS/cloud kìa, cắt bớt một nửa máy cho chạy lên 90% đi!&rdquo;</em>, bạn cần bằng chứng định lượng chứ không thể trả lời cảm tính. <strong>30&ndash;40% headroom (khoảng trống dự phòng)</strong> hoàn toàn không phải phần cứng để không &mdash; đó là ngân sách bảo hiểm chia thành đúng ba lớp có việc làm cụ thể:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">90&ndash;100% &middot; Vách sập</span><span class="lz-v"><strong>Vùng bão hoà nguy hiểm:</strong> hàng đợi phình theo hàm mũ, dừng GC chồng chất, timeout bùng phát, và lượt thử lại (retry) của người dùng nhân đôi tải thành vòng xoáy sập.</span></div>
  <div class="lz-layer"><span class="lz-k">80&ndash;90% &middot; Dự phòng N&minus;1</span><span class="lz-v"><strong>Biên chuyển dự phòng (failover) &amp; deploy cuốn chiếu:</strong> khi 1 trong <code>N</code> máy chết hoặc khởi động lại lúc deploy, các máy còn lại phải gánh <code>N / (N &minus; 1)</code> lần tải mà không lao qua vách sập.</span></div>
  <div class="lz-layer"><span class="lz-k">65&ndash;80% &middot; Đệm xung &amp; nền</span><span class="lz-v"><strong>Biên hấp thụ sóng ngắn &amp; tác vụ nền:</strong> đỡ các cụm request ngẫu nhiên (Poisson), <code>autovacuum</code>/checkpoint của PostgreSQL, cron nén sao lưu và &ldquo;hàng xóm ồn ào&rdquo; trên VPS dùng chung.</span></div>
  <div class="lz-layer"><span class="lz-k">0&ndash;65% &middot; Đỉnh quy hoạch</span><span class="lz-v"><strong>Vùng vận hành an toàn (<code>RPS_SAFE</code>):</strong> đỉnh truy cập ngày thường nằm gọn trong vùng này để <code>p95</code> phẳng và dự đoán được mỗi ngày.</span></div>
</div>

<p>Nhìn kỹ công thức <strong>dự phòng N+1 (N+1 redundancy)</strong> dưới đây &mdash; nó cho thấy ngay vì sao &ldquo;60&ndash;70%&rdquo; không phải con số chép thuộc lòng cho mọi cỡ cụm:</p>

<table>
  <thead>
    <tr>
      <th>Quy mô cụm (<code>N</code> máy)</th>
      <th>Hệ số tăng tải khi mất 1 máy <code>N / (N &minus; 1)</code></th>
      <th>Mức dùng đỉnh tối đa (để còn &le; 90% khi N&minus;1)</th>
      <th>Thực tế vận hành</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong><code>N = 1</code> một VPS đơn</strong> (như <code>cuongthai.com</code>)</td>
      <td>Không có failover (sập máy = ngừng dịch vụ)</td>
      <td><strong>55&ndash;65%</strong> CPU/RAM</td>
      <td>Khoảng trống dùng để đỡ xung cục bộ của PostgreSQL/Redis/nginx, xoay log, backup và hàng xóm cùng máy chủ vật lý.</td>
    </tr>
    <tr>
      <td><strong><code>N = 2</code> máy song song</strong></td>
      <td><strong><code>2,00&times;</code></strong> (tải nhân đôi!)</td>
      <td><strong>&le; 45%</strong> mỗi máy!</td>
      <td>Chạy 2 máy ở 70% nghĩa là 1 máy tắt là máy còn lại vọt lên <strong>140% &rarr; sập dây chuyền ngay</strong>.</td>
    </tr>
    <tr>
      <td><strong><code>N = 3</code> máy song song</strong></td>
      <td><strong><code>1,50&times;</code></strong> (+50% mỗi máy còn lại)</td>
      <td><strong>&le; 60%</strong> mỗi máy</td>
      <td>60% &times; 1,50 = 90%: sống sót qua deploy cuốn chiếu hoặc hỏng 1 máy mà không nổ bão 503.</td>
    </tr>
    <tr>
      <td><strong><code>N = 4</code> máy song song</strong></td>
      <td><strong><code>1,33&times;</code></strong> (+33% mỗi máy còn lại)</td>
      <td><strong>&le; 67%</strong> mỗi máy</td>
      <td>Điểm đẹp nơi quy tắc kinh điển <strong>60&ndash;70%</strong> khớp chặt với sống sót N+1.</td>
    </tr>
    <tr>
      <td><strong><code>N &ge; 6</code> máy song song</strong></td>
      <td><strong><code>&le; 1,20&times;</code></strong> (+20% hoặc thấp hơn)</td>
      <td><strong>65&ndash;75%</strong> mỗi máy</td>
      <td>Thuế failover nhỏ; lúc này điểm gãy hàng đợi và sóng đột biến mới là giới hạn chính.</td>
    </tr>
  </tbody>
</table>

<p><strong>Demo 2 &mdash; Chứng minh trước/sau: mức dùng 60% so với 85% trên cụm 3 máy HTTP thật khi rụng 1 máy:</strong> Tệp <code>chay/perf-12-1-uoc-luong/02-headroom-failover-and-bg-load.mjs</code> bật thật 3 máy chủ HTTP replica trên <code>127.0.0.1:19742,19743,19744</code> (mỗi máy trần <code>120 RPS</code> &rarr; cả cụm <code>360 RPS</code>, <code>SLO p95 &le; 100 ms</code>). Ta so hai chính sách vận hành đúng lúc <strong>Node 3 tắt để deploy cuốn chiếu hoặc chết OOM</strong>:</p>
<ul>
  <li><strong>Chính sách A (Tham lam 85% &mdash; chạy <code>306 RPS</code> trên 3 máy):</strong> lúc đủ 3 máy trông xanh mướt, rồi Node 3 rụng.</li>
  <li><strong>Chính sách B (Kỷ luật chừa khoảng trống 60% &mdash; chạy <code>216 RPS</code> trên 3 máy):</strong> hứng đúng cú rụng Node 3 y hệt.</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-12-1-uoc-luong/02-headroom-failover-and-bg-load.mjs (so sánh 2 chính sách vận hành)</span>
<span class="tok-comment">// Chính sách A: 306 RPS trên 3 máy (102 RPS/máy ~ 85%) -&gt; mất 1 máy -&gt; 153 RPS/máy (127.5% quá tải!)</span>
const aHealthy  = await runScenario(&#39;A1. Greedy 85% (306 RPS, 3/3 up)&#39;, 306, nodes, 1400, agent);
const aFailover = await runScenario(&#39;A2. Greedy 85% (Node 3 down, 2/3)&#39;, 306, nodes.slice(0, 2), 1400, agent);

<span class="tok-comment">// Chính sách B: 216 RPS trên 3 máy (72 RPS/máy ~ 60%) -&gt; mất 1 máy -&gt; 108 RPS/máy (90% -&gt; sống sót!)</span>
const bHealthy  = await runScenario(&#39;B1. Headroom 60% (216 RPS, 3/3 up)&#39;, 216, nodes, 1400, agent);
const bFailover = await runScenario(&#39;B2. Headroom 60% (Node 3 down, 2/3)&#39;, 216, nodes.slice(0, 2), 1400, agent);</code></pre>

<p>Kết quả chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy &mdash; máy bạn sẽ khác):</p>
<div class="out">=== DEMO 2: WHY 60-70% UTILIZATION MATTERS (LIVE 3-NODE CLUSTER FAILOVER) ===
Host: darwin arm64 | Node v26.8.1 | 3 nodes on 127.0.0.1:19742,19743,19744
Per-node ceiling: 120 RPS (3 workers, ~25ms mean) | Cluster (3 nodes): 360 RPS | SLO p95 &lt;= 100ms

Scenario                             | Nodes | NodeUtil | GoodRPS |    p50  |     p95  |  Err%  |  503 | Verdict
-------------------------------------+-------+----------+---------+---------+----------+--------+------+---------
A1. Greedy 85% (306 RPS, 3/3 up)     |     3 |    83.0% |   302.3 |  25.7ms |   34.8ms |   0.0% |    0 | PASS
A2. Greedy 85% (Node 3 down, 2/3)    |     2 |    98.7% |   236.9 | 138.0ms |  158.5ms |  14.3% |   61 | COLLAPSE
B1. Headroom 60% (216 RPS, 3/3 up)   |     3 |    57.2% |   214.0 |  23.9ms |   33.3ms |   0.0% |    0 | PASS
B2. Headroom 60% (Node 3 down, 2/3)  |     2 |    85.5% |   212.9 |  24.9ms |   35.6ms |   0.0% |    0 | PASS

--- BEFORE vs AFTER HEADROOM POLICY DURING N-1 FAILOVER ---
Policy A (85% target) on 1-node loss: p95 34.8ms -&gt; 158.5ms | Err% 0.0% -&gt; 14.3% (61 x HTTP 503)
Policy B (60% target) on 1-node loss: p95 33.3ms -&gt; 35.6ms | Err% 0.0% -&gt; 0.0% (0 x HTTP 503)
Math check: With N=3 nodes, losing 1 multiplies per-node load by N/(N-1) = 1.50x.
            85% x 1.50 = 127.5% (OVERLOAD) vs 60% x 1.50 = 90.0% (SURVIVES).</div>

<p>Đặt A2 và B2 cạnh nhau: ở Chính sách A, mọi biểu đồ đều xanh đẹp cho tới đúng phút deploy khởi động lại Node 3 &mdash; lập tức <code>p95</code> nhảy gấp <strong>4,5 lần</strong> (<code>34,8 ms &rarr; 158,5 ms</code>) và rụng <strong><code>14,3%</code></strong> lượt người dùng với <code>61 lỗi HTTP 503</code>. Còn ở Chính sách B (mục tiêu 60%), hai máy còn lại điềm tĩnh nhích từ <code>57,2%</code> lên <code>85,5%</code>, <strong><code>0,0%</code> lỗi</strong>, <code>p95 = 35,6 ms</code> &mdash; người dùng thậm chí không hay biết Node 3 vừa tắt!</p>

<div class="note-ct"><p><strong>Bài học thật từ <code>cuongthai.com</code> (một VPS đơn 6 GB RAM):</strong> Thiếu khoảng trống RAM và đĩa vẫn sập ngay cả khi lưu lượng không tăng. Trên <code>cuongthai.com</code>, Next.js + Express + PostgreSQL + Redis chạy chung một VPS 6 GB. Khi trước kia build ảnh Docker trực tiếp trên VPS, xung bộ nhớ lúc build song song không còn chút khoảng trống nào nên hệ điều hành giết tiến trình bằng OOM killer (<code>exit 137</code>); và ngày <code>18/08/2026</code> một lần deploy chết giữa chừng với lỗi <code>no space left on device</code> khi ổ đĩa tụt chỉ còn <code>1,8 GB</code> (sau khi cache build Docker âm thầm phình <code>7,6 GB</code> trên đúng đĩa chứa PostgreSQL). Giải pháp kiến trúc là chuyển toàn bộ bước build ảnh về máy nhà (12 nhân / 31 GB RAM), đưa ảnh/video lên Cloudflare R2 và gắn cron dọn đĩa hằng tuần &mdash; trả lại khoảng trống RAM/đĩa cố định cho tải thật.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — áp cứng quy tắc &ldquo;CPU 70%&rdquo; cho cụm chỉ có 2 máy chạy song song.</strong> Rất nhiều kỹ sư học thuộc câu &ldquo;giữ tải dưới 70%&rdquo; mà quên kiểm tra tỉ số <code>N / (N &minus; 1)</code>. Với cụm <code>N = 2</code> máy, chạy <code>70%</code> nghĩa là chỉ cần 1 máy khởi động lại để vá bảo mật hoặc chết OOM, máy duy nhất còn lại lập tức gánh <code>70% &times; 2 = 140%</code> &rarr; sập dây chuyền cả hai máy. Với <code>N = 2</code>, mức dùng đỉnh ngày thường tối đa chỉ được phép ở <strong>&le; 45%</strong> mỗi máy (hoặc nâng lên 3 máy để hệ số N&minus;1 giảm từ <code>2,0&times;</code> xuống <code>1,5&times;</code>).</p></div>

<h3>3. Hệ số cao điểm và dịch chuyển tỉ lệ endpoint: mùa thi vs 07:00 mở đăng ký môn (Demo 3)</h3>

<p><strong>Liên tưởng đời thường &mdash; cổng gửi xe trường FPTU ngày thường so với tuần thi và 07:00 mở đăng ký môn:</strong> Ngày thường, sinh viên rải đều 8 tiếng. Đến <strong>mùa thi (exam week)</strong>, lượng truy cập tăng <code>2&ndash;3&times;</code> nhưng đa số là xem lịch thi, xem phòng thi, tải tài liệu (tải <strong>ĐỌC</strong> &mdash; cache và CDN đỡ gần hết). Nhưng đúng <strong>07:00 sáng mở cổng đăng ký môn / đặt phòng lab</strong>, hai cú đấm giáng xuống cùng lúc: tổng số request vọt lên <code>3&ndash;5&times;</code> <em>VÀ</em> tỉ lệ lưu lượng lật ngược từ 90% đọc có cache sang <strong>55&ndash;60% giao dịch GHI cơ sở dữ liệu</strong> cùng tranh nhau vài khung giờ nóng. Nhân tất cả bằng một <strong>peak factor (hệ số cao điểm)</strong> duy nhất là con đường ngắn nhất dẫn tới sập hệ thống.</p>

<p>Hãy luôn tách nhu cầu thành <strong>các tầng hệ số cao điểm</strong> và ghi rõ <strong>endpoint mix (tỉ lệ nhóm endpoint)</strong> của từng tầng:</p>

<table>
  <thead>
    <tr>
      <th>Chế độ lưu lượng</th>
      <th>Hệ số cao điểm thường gặp</th>
      <th>Tỉ lệ endpoint chủ đạo</th>
      <th>Nút thắt chính</th>
      <th>Thứ cứu được nó</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Trung bình 24h &rarr; Đỉnh trong ngày</strong></td>
      <td><code>2&times;&ndash;4&times;</code> trung bình</td>
      <td>Thiên đọc (vd 85&ndash;90% GET, 10&ndash;15% POST)</td>
      <td>CPU app / tỉ lệ trúng cache</td>
      <td>CDN, Redis cache, chỉ mục đọc</td>
    </tr>
    <tr>
      <td><strong>Đỉnh ngày &rarr; Mùa thi (Seasonal)</strong></td>
      <td><code>2&times;&ndash;3&times;</code> đỉnh ngày</td>
      <td>Cực thiên đọc (lịch thi, phòng, PDF) + ghi đều</td>
      <td>DB đọc / băng thông / CPU SSR</td>
      <td>Tăng TTL cache, Cloudflare Cache Rules, read replica</td>
    </tr>
    <tr>
      <td><strong>Đỉnh ngày &rarr; Cú sốc 07:00 đăng ký</strong></td>
      <td><code>3&times;&ndash;5&times;</code>+ đỉnh ngày (trong cửa sổ 1&ndash;5 phút)</td>
      <td><strong>Dịch chuyển thiên GHI (50&ndash;60% POST/PUT)</strong> lên dòng nóng</td>
      <td><strong>Khoá dòng DB chính, WAL fsync, cạn pool</strong></td>
      <td>Tối ưu đường ghi DB, hàng đợi/phòng chờ, cắt bớt tải (cache <em>không</em> cứu được lệnh ghi!)</td>
    </tr>
    <tr>
      <td><strong>Tác vụ nền / Cron / IoT</strong></td>
      <td><code>1,0&times;</code> (chạy đều 24/7, <em>không</em> nhân hệ số!)</td>
      <td>Ghi định kỳ / job báo cáo</td>
      <td>IOPS đĩa &amp; khe kết nối DB</td>
      <td>Tạm dừng cron không gấp trong khung giờ 07:00 mở đăng ký!</td>
    </tr>
  </tbody>
</table>

<p><strong>Demo 3 &mdash; Đo tận mắt cú dịch chuyển tỉ lệ endpoint làm tụt dung lượng trên CÙNG MỘT MÁY CHỦ:</strong> Tệp <code>chay/perf-12-1-uoc-luong/03-peak-factor-and-mix-shift.mjs</code> chạy đúng <strong>một máy chủ Node.js HTTP + SQLite DB</strong> duy nhất (<code>127.0.0.1:19746</code>, <code>SLO p95 &le; 80 ms</code>, cổng đọc/cache 3 khe có giới hạn cho <code>GET /api/catalog</code> và cổng ghi giao dịch 3 khe cho <code>POST /api/register</code> trừ chỗ trên 3 khung giờ lab nóng) qua hai tỉ lệ lưu lượng:</p>
<ul>
  <li><strong>Mix A (Ngày thường):</strong> 90% <code>GET /api/catalog</code> trúng cache + 10% <code>POST /api/register</code> ghi giao dịch DB.</li>
  <li><strong>Mix B (07:00 mở đăng ký):</strong> 40% <code>GET /api/catalog</code> + 60% <code>POST /api/register</code> cùng tranh chấp 3 slot nóng.</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-12-1-uoc-luong/03-peak-factor-and-mix-shift.mjs (cùng một máy, hai tỉ lệ endpoint)</span>
const mixes = [
  { name: &#39;Mix A: Normal weekday (90% GET cache / 10% POST DB)&#39;, writePct: 10, steps: [180, 320, 450, 560, 660] },
  { name: &#39;Mix B: Registration 07:00 (40% GET / 60% POST hot-row)&#39;, writePct: 60, steps: [80, 120, 160, 200] },
];</code></pre>

<p>Kết quả chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy &mdash; máy bạn sẽ khác):</p>
<div class="out">=== DEMO 3: SAME HARDWARE, DIFFERENT ENDPOINT MIX (NORMAL vs REGISTRATION 07:00) ===
Host: darwin arm64 | Node v26.8.1 | API on 127.0.0.1:19746
SLO Gate: p95 &lt;= 80 ms AND Err% &lt; 1.0% | Same server (3-slot read cache + 3-slot DB write gate)

--- Mix A: Normal weekday (90% GET cache / 10% POST DB) ---
TargetRPS | GoodRPS |    p50   |    p95   |  Err% | SLO Gate
----------+---------+----------+----------+-------+---------
      180 |   179.5 |    6.9ms |   27.5ms |  0.0% | PASS
      320 |   319.0 |    7.0ms |   26.7ms |  0.0% | PASS
      450 |   447.7 |    6.9ms |   26.9ms |  0.0% | PASS
      560 |   526.5 |   28.5ms |   59.1ms |  0.0% | PASS
      660 |   519.4 |  124.1ms |  255.1ms |  0.0% | FAIL

--- Mix B: Registration 07:00 (40% GET / 60% POST hot-row) ---
TargetRPS | GoodRPS |    p50   |    p95   |  Err% | SLO Gate
----------+---------+----------+----------+-------+---------
       80 |    80.4 |   26.4ms |   28.2ms |  0.0% | PASS
      120 |   119.4 |   27.1ms |   31.8ms |  0.0% | PASS
      160 |   159.4 |   27.2ms |   36.9ms |  0.0% | PASS
      200 |   185.9 |   48.0ms |   98.0ms |  0.0% | FAIL

--- CAPACITY VERDICT ---
Normal weekday RPS_SLO     : 526.5 RPS (p95=59.1ms)
Registration 07:00 RPS_SLO : 159.4 RPS (p95=36.9ms)
Mix-shift capacity drop    : 3.30x LOWER capacity on the exact same server!
Takeaway: Always run breakpoint tests with the PEAK-DAY endpoint mix, not the normal-day mix.</div>

<p>Hãy ghi nhớ con số này: <strong>không hề đổi một nhân CPU, một byte RAM hay một dòng code nào giữa Mix A và Mix B</strong>. Cả hai tỉ lệ đều được đẩy tới đúng điểm gãy SLO thật (<code>FAIL</code>): ở Mix A, đường đọc/cache trụ được tới <code>526,5 RPS</code> trước khi gãy ở <code>660 RPS</code> (<code>p95 = 255,1 ms</code>); thế nhưng chỉ cần tỉ lệ ghi tăng từ <code>10%</code> lên <code>60%</code>, năng lực đạt SLO của đúng máy chủ đó tụt thẳng xuống còn <strong><code>159,4 RPS</code></strong> &mdash; <strong>giảm <code>3,30 lần</code></strong>! Nếu trước buổi mở đăng ký bạn báo cáo &ldquo;staging chạy qua 526 RPS nhẹ tênh, ngày đăng ký có 300 RPS lo gì,&rdquo; hệ thống sẽ gãy ngay phút đầu tiên lúc 07:00.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — lấy dung lượng ngày thường nhân hệ số mà bỏ qua dịch chuyển tỉ lệ endpoint và đỉnh vi mô 1 phút (micro-peak).</strong> Hai hệ số ẩn luôn cộng dồn vào ngày sự kiện: (1) biểu đồ lưu lượng theo từng giờ đã làm phẳng đỉnh 1 phút (cơn sóng 60 giây lúc 07:00:00 rất dễ cao gấp 3&times; mức trung bình cả tiếng 07:00&ndash;08:00), và (2) ngày cao điểm nghiêng mạnh về các endpoint ghi/đăng nhập/thanh toán không cache được. Luôn trích <strong>đỉnh 1 phút theo từng nhóm endpoint</strong> từ log nginx/Prometheus và chạy riêng một bài breakpoint test cho kịch bản tỉ lệ ngày cao điểm.</p></div>

<h3>4. Tăng trưởng kép, đường băng dung lượng và mốc kích hoạt theo thời gian chuẩn bị (Demo 4)</h3>

<p><strong>Liên tưởng đời thường &mdash; đổ xăng trước khi vào đoạn cao tốc dài không có trạm:</strong> Bình xăng xe còn chạy được <code>120 km</code>, nhưng trạm xăng tiếp theo cách tận <code>80 km</code> &mdash; đợi đồng hồ về <code>0 km</code> mới tính là chắc chắn dắt bộ giữa cao tốc. Trong hạ tầng, quãng đường tới trạm chính là <strong>lead time (thời gian chuẩn bị nâng cấp)</strong>:</p>
<ul>
  <li>Nâng cấu hình một VPS hoặc thêm replica Node.js không trạng thái: <strong>vài giờ tới 2 ngày</strong>.</li>
  <li>Dựng bản sao đọc PostgreSQL (read replica), cài PgBouncer hoặc migration chỉ mục không downtime: <strong>1&ndash;3 tuần</strong>.</li>
  <li>Tối ưu kiến trúc cho nút thắt ghi (gom hàng đợi, chia phân vùng/sharding, hoặc mua máy chủ vật lý): <strong>1&ndash;3 tháng</strong>.</li>
</ul>

<p>Ghép toàn bộ kiến thức từ đầu bài vào bốn công thức minh bạch (mọi giả định đều viết rõ để bạn tự kiểm lại bằng máy tính bỏ túi):</p>
<ol>
  <li><strong>Dung lượng an toàn theo từng tầng:</strong> áp dụng cho cụm nhiều máy (<code>N &ge; 2</code>), <code>RPS_SAFE = min(N &times; RPS_SLO_node &times; &eta; &times; target_util, (N &minus; 1) &times; RPS_SLO_node &times; &eta; &times; 0,90)</code>, với <code>&eta;</code> (thường <code>0,85&ndash;0,90</code>) là hiệu suất mở rộng ngang (trừ hao tải cân bằng và trạng thái dùng chung). <strong>Trường hợp riêng với máy chủ đơn (<code>N = 1</code>, như <code>cuongthai.com</code>):</strong> <em>không</em> thay <code>N = 1</code> vào vế <code>(N &minus; 1)</code> (sẽ ra <code>0 RPS</code>); vì không có máy dự phòng N&minus;1 failover, ta dùng trực tiếp <code>RPS_SAFE = N &times; RPS_SLO_node &times; target_util</code> (ví dụ <code>1 &times; 220 &times; 0,60 = 132 RPS</code>; trong mã Demo 4 đã chặn sẵn bằng <code>Math.max(1, CFG.appNodes - 1)</code>). Tương tự, với đường ghi của một DB chính duy nhất, <code>DB_SAFE = DB_WRITE_RPS_SLO &times; target_util</code> (thêm máy app <em>không</em> làm tăng trần ghi DB chính!).</li>
  <li><strong>Nhu cầu đỉnh ở tháng thứ <code>m</code> (tăng trưởng kép &mdash; compound growth):</strong> <code>Demand(m) = Đỉnh_hiện_tại &times; Peak_Factor &times; (1 + g)^m</code> (tăng trưởng kép mỗi tháng <code>g</code>, không cộng tuyến tính!).</li>
  <li><strong>Đường băng dung lượng (capacity runway &mdash; số tháng tới lúc chạm trần an toàn):</strong> <code>Runway = ln(RPS_SAFE / Demand_0) / ln(1 + g)</code>. Tính <strong>riêng cho từng tầng</strong> (CPU app, đường ghi DB chính, RAM Redis, IOPS đĩa) &mdash; đường băng của cả hệ thống là <strong>giá trị nhỏ nhất</strong> trong tất cả các tầng!</li>
  <li><strong>Mốc kích hoạt hành động (Action Trigger Month):</strong> <code>Trigger_Month = max(0, Runway &minus; Lead_Time_Months)</code>. Đây chính là ngày bạn ghi lên kế hoạch quý của đội kỹ thuật!</li>
</ol>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đo <code>RPS_SLO</code> từng tầng</div><div class="lz-nsub">Chạy breakpoint test mô hình mở trên cả tỉ lệ ngày thường và ngày cao điểm (tách riêng trần App và trần ghi DB).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Áp khoảng trống &amp; trần N&minus;1</div><div class="lz-nsub">Chừa 30&ndash;40% khoảng trống (mức dùng 60&ndash;70%) và kiểm chứng các máy còn lại giữ dưới 90% khi rụng 1 máy.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Dự phóng đỉnh tăng trưởng kép</div><div class="lz-nsub">Nhân đỉnh hiện tại với hệ số mùa vụ/sự kiện và <code>(1 + g)^m</code> để tìm tháng chạm trần an toàn của từng tầng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Trừ lead time &rarr; Mốc kích hoạt</div><div class="lz-nsub">Bắt đầu tối ưu hoặc nâng cấp ở <code>Runway &minus; Lead_Time</code>, rồi đo lại sau mỗi bản phát hành lớn.</div></div></div>
</div>

<p><strong>Demo 4 &mdash; Bộ tính đường băng dung lượng 12 tháng &amp; mốc kích hoạt nâng cấp cho LabFlow (so sánh trước và sau tối ưu DB):</strong> Tệp <code>chay/perf-12-1-uoc-luong/04-capacity-runway-planner.mjs</code> mô hình hoá LabFlow với 3 máy Node.js app (<code>220 RPS</code> SLO mỗi máy, <code>&eta; = 0,90</code>) và 1 máy PostgreSQL chính (<code>220 write-RPS</code> SLO), khởi điểm đỉnh ngày thường <code>55 RPS</code>, mùa thi <code>2,2&times;</code>, sáng 07:00 mở đăng ký <code>3,0&times;</code> (<code>55%</code> là lệnh ghi), tăng trưởng kép <code>+12%/tháng</code>, mục tiêu dùng <code>65%</code> và thời gian chuẩn bị nâng cấp <code>2 tháng</code>. Sau đó so <strong>Phương án A (mốc đo hiện tại)</strong> với <strong>Phương án B (sau khi tối ưu truy vấn/khoá/pool tăng <code>RPS_SLO</code> đường ghi DB thêm +60%)</strong>:</p>

<pre><code class="language-bash">node chay/perf-12-1-uoc-luong/04-capacity-runway-planner.mjs</code></pre>

<p>Kết quả chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1 &mdash; phép tính xác định, bạn có thể đổi giả định bằng biến môi trường):</p>
<div class="out">=== DEMO 4: CAPACITY RUNWAY &amp; UPGRADE TRIGGER PLANNER (LabFlow) ===
Assumptions: M0 NormalPeak=55 RPS | Exam=2.2x | Reg07:00=3x (55% writes) | Growth=+12%/mo | Lead=2 mo

=== PLAN A — BEFORE OPTIMIZATION (Current measured baseline) ===
App tier (3 nodes, N-1=2): SLO=594 RPS | Safe=356 RPS
DB Primary (write path) : SLO=220 write-RPS | Safe (65%)=143.0 write-RPS

Mo | NormPeak | ExamPeak | RegPeak | RegWrite | AppUtil(Reg) | DBWriteUtil(Reg) | Status
---+----------+----------+---------+----------+--------------+------------------+-------------------
M0 |       55 |      121 |     165 |     90.8 |        27.8% |            41.3% | OK (Headroom)
M2 |       69 |      152 |     207 |    113.8 |        34.8% |            51.7% | OK (Headroom)
M4 |       87 |      190 |     260 |    142.8 |        43.7% |            64.9% | OK (Headroom)
M5 |       97 |      213 |     291 |    159.9 |        49.0% |            72.7% | WARN (DB &gt;65%)
M6 |      109 |      239 |     326 |    179.1 |        54.8% |            81.4% | WARN (DB &gt;65%)
M8 |      136 |      300 |     409 |    224.7 |        68.8% |           102.1% | BREACH SLO (&gt;100%)
M10 |      171 |      376 |     512 |    281.9 |        86.3% |           128.1% | BREACH SLO (&gt;100%)
M12 |      214 |      471 |     643 |    353.6 |       108.2% |           160.7% | BREACH SLO (&gt;100%)

Per-tier safe runway : DB Primary = 4.0 mo | App Tier (N-1) = 6.8 mo
Limiting bottleneck  : PostgreSQL Primary Write Path (System Safe Runway = 4.0 mo)
Action Trigger Date  : Start upgrade/optimization by Month 2.0 (Lead time = 2 mo)

=== PLAN B — AFTER DB OPTIMIZATION (+60% DB write RPS_SLO via query/lock/pool tuning) ===
App tier (3 nodes, N-1=2): SLO=594 RPS | Safe=356 RPS
DB Primary (write path) : SLO=352 write-RPS | Safe (65%)=228.8 write-RPS

Mo | NormPeak | ExamPeak | RegPeak | RegWrite | AppUtil(Reg) | DBWriteUtil(Reg) | Status
---+----------+----------+---------+----------+--------------+------------------+-------------------
M0 |       55 |      121 |     165 |     90.8 |        27.8% |            25.8% | OK (Headroom)
M2 |       69 |      152 |     207 |    113.8 |        34.8% |            32.3% | OK (Headroom)
M4 |       87 |      190 |     260 |    142.8 |        43.7% |            40.6% | OK (Headroom)
M6 |      109 |      239 |     326 |    179.1 |        54.8% |            50.9% | OK (Headroom)
M7 |      122 |      267 |     365 |    200.6 |        61.4% |            57.0% | WARN (App N-1 cap)
M8 |      136 |      300 |     409 |    224.7 |        68.8% |            63.8% | WARN (App N-1 cap)
M10 |      171 |      376 |     512 |    281.9 |        86.3% |            80.1% | WARN (DB &gt;65%)
M12 |      214 |      471 |     643 |    353.6 |       108.2% |           100.4% | BREACH SLO (&gt;100%)

Per-tier safe runway : DB Primary = 8.2 mo | App Tier (N-1) = 6.8 mo
Limiting bottleneck  : App Tier (N-1 Failover Ceiling) (System Safe Runway = 6.8 mo)
Action Trigger Date  : Start upgrade/optimization by Month 4.8 (Lead time = 2 mo)

--- EXECUTIVE SUMMARY (BEFORE vs AFTER) ---
Before optimization: Safe runway = 4.0 mo (limited by PostgreSQL Primary Write Path) | Trigger = Month 2.0
After  optimization: Safe runway = 6.8 mo (limited by App Tier (N-1 Failover Ceiling)) | Trigger = Month 4.8
Runway gained      : +2.8 mo system-wide (+4.1 mo on DB tier -&gt; bottleneck shifts to App tier!)</div>

<p>Hãy để ý phát hiện cực giá trị ẩn trong Phương án B: khi tối ưu đường ghi DB tăng <code>+60%</code>, đường băng tầng DB nhảy từ <code>4,0</code> lên <code>8,2 tháng</code> (<code>+4,1 tháng</code>), khiến <strong>nút thắt giới hạn dịch chuyển</strong> sang trần dự phòng N&minus;1 của tầng App ở <strong>Tháng 6,8</strong>! Chỉ một bảng đó đã cho tech lead hai hành động rõ ràng: tối ưu đường ghi DB ngay từ Tháng 2, rồi tới Tháng 5 chỉ việc thêm replica Node.js thứ 4 (tốn 1 giờ thao tác thay vì phải làm ca chuyển dữ liệu DB khẩn cấp). Sang <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-2-chi-phi">Bài 12.2</a>, bạn sẽ gắn chi phí thật (VND/USD trên mỗi nghìn request) để so kè giữa tối ưu code và mua máy lớn hơn.</p>

<h3>5. Nếu&hellip; thì sao?, sự cố thật và góc kẻ xấu</h3>

<h4>Nếu&hellip; thì sao? (Ba tình huống hay làm kỹ sư sập bẫy)</h4>
<ul>
  <li><strong>Nếu bạn nhân đôi số máy chủ ứng dụng Node.js mà quên đo lại PostgreSQL?</strong> Thêm máy app chỉ nâng trần CPU không trạng thái, <em>không</em> tăng được một nhịp ghi nào cho DB chính &mdash; tệ hơn, nhân đôi số máy còn nhân đôi tổng số kết nối mở tới DB (<code>số_máy &times; cỡ_pool</code>), dễ đâm thẳng vào tường <code>max_connections</code> của PostgreSQL (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Bài 8.4</a>). Luôn hoạch định dung lượng theo từng tầng, không gộp chung một số.</li>
  <li><strong>Nếu staging chỉ có 1/4 số nhân CPU và 1/10 lượng dữ liệu của production?</strong> Đừng bao giờ ngoại suy tuyến tính (<code>RPS_SLO_staging &times; 4</code>). Như đã phân tích ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-5-moi-truong">Bài 2.5</a>, độ sâu cây B-tree, tranh chấp khoá dòng và mạng nội bộ không mở rộng tuyến tính. Hãy nhân thêm hệ số chiết khấu an toàn (<code>0,70&ndash;0,85</code>), đổ đủ số dòng gần giống thật lên staging để query planner chọn đúng kế hoạch, và liên tục đối chiếu ngược với số liệu giám sát thật trên production.</li>
  <li><strong>Nếu tăng trưởng nhảy vọt (ví dụ +25%/tháng sau một bài viết viral)?</strong> Vì tăng trưởng là hàm mũ, nhảy từ <code>+12%/tháng</code> lên <code>+25%/tháng</code> sẽ cắt gần một nửa đường băng! Do đó mọi tài liệu dung lượng đều phải có <strong>ba kịch bản</strong> (Thận trọng / Cơ sở / Tăng vọt) &mdash; lát nữa ở mục Thực hành bạn sẽ tự chạy Demo 4 với <code>GROWTH_MONTHLY=0.22</code> để thấy mốc kích hoạt co lại ngay trước mắt.</li>
</ul>

<h4>Sự cố thật và cột mốc kỹ thuật (đã kiểm nguồn chính thống)</h4>
<ul>
  <li><strong>HealthCare.gov (01/10/2013) và đợt mở bán trước vé Ticketmaster Eras Tour (15/11/2022):</strong> Cả hai đều quá tải nặng ngay lúc mở cổng vì sóng truy cập đồng loạt vượt xa năng lực đo kiểm và khoảng trống của các tầng phụ thuộc phía sau &mdash; nhắc lại bài học: chạy mượt ngày vắng không đảm bảo sống sót phút cao điểm.</li>
  <li><strong>AWS us-east-1 (07/12/2021 &mdash; báo cáo sự cố chính thức của AWS):</strong> Một hoạt động tự động tăng dung lượng của một dịch vụ trên mạng chính đã kích hoạt hành vi bất thường của rất nhiều client trong mạng nội bộ, làm nghẽn thiết bị mạng giữa hai mạng. <em>Bài học:</em> bản thân thao tác mở rộng dung lượng cũng mang rủi ro &mdash; đừng đợi tải chạm 95% mới mở rộng, hãy mở rộng trước sự kiện với đầy đủ khoảng trống.</li>
  <li><strong>Discord (2022&ndash;2023 &mdash; blog kỹ thuật chính thức của Discord):</strong> Khi tin nhắn tăng mạnh, cụm 177 nút Cassandra của Discord gặp độ trễ đuôi nặng (<code>p99</code> đọc <code>40&ndash;125 ms</code>, ghi <code>5&ndash;70 ms</code>). Thay vì mua thêm máy mãi, họ đo đúng nút thắt rồi chuyển sang <strong>72 nút ScyllaDB</strong> kèm tầng dịch vụ dữ liệu viết bằng Rust có gom request trùng (request coalescing) &mdash; hạ <code>p99</code> đọc xuống <code>15 ms</code> và ghi xuống <code>5 ms</code>. <em>Bài học:</em> hoạch định dung lượng giỏi luôn đi đôi giữa mua khoảng trống phần cứng và tối ưu kiến trúc.</li>
  <li><strong>Trần timeout <code>524</code> của Cloudflare trên <code>cuongthai.com</code>:</strong> Cloudflare cắt mọi HTTP request chờ quá khoảng <code>100&ndash;125 giây</code> (trả lỗi <code>524</code>). Khi hàng đợi trên máy quá tải kéo dài vượt trần đó, người dùng đã ăn lỗi hàng loạt ngay cả trước khi VPS chết hẳn &mdash; và việc họ bấm F5 tải lại sẽ nhân đôi tải đầu vào.</li>
</ul>

<h4>Góc kẻ xấu &mdash; Đánh cạn khoảng trống (Headroom Exhaustion) bằng dịch chuyển tỉ lệ endpoint</h4>
<p>Kẻ tấn công <strong>không</strong> cần botnet khổng lồ để phá vỡ kế hoạch dung lượng của bạn. Nhớ lại Demo 3: máy chủ của bạn chịu được <code>526,5 RPS</code> với lưu lượng ngày thường, nhưng chỉ còn <code>159,4 RPS</code> khi thiên về lệnh ghi. Một kịch bản nhỏ bắn <strong>100%</strong> lưu lượng chọc thẳng vào đúng endpoint nặng nhất không cache được (đăng nhập băm mật khẩu, tìm kiếm phức tạp, xuất PDF hoặc <code>POST /api/register</code>) sẽ ép hệ thống rơi vào <strong>trạng thái dịch chuyển tỉ lệ xấu nhất</strong> &mdash; ăn sạch 30&ndash;40% khoảng trống chỉ trong vài giây và làm người dùng thật bị từ chối phục vụ (tấn công tầng ứng dụng &mdash; sẽ học kỹ ở khoá <a href="/courses/ddos-protection">DDoS Protection</a>).</p>
<p><strong>Cách phòng thủ cụ thể bạn làm được ngay:</strong></p>
<ol>
  <li>Đo riêng <strong><code>RPS_SLO</code> xấu nhất theo từng endpoint đắt tiền</strong> (ghi/đăng nhập/tìm kiếm), không chỉ đo mỗi tỉ lệ trung bình.</li>
  <li>Đặt <strong>rate limit (giới hạn tốc độ) theo từng nhóm endpoint</strong> (siết chặt route POST/tìm kiếm/AI đắt tiền, nới rộng route GET có cache &mdash; đúng cách <code>cuongthai.com</code> đặt trần câu/phút, câu/ngày và theo IP cho tính năng AI).</li>
  <li>Dựng <strong>hàng đợi có giới hạn + cắt bớt tải sớm (load shedding)</strong> trả nhanh <code>HTTP 503</code> kèm <code>Retry-After</code> trước khi hàng đợi vượt điểm gãy SLO để một endpoint bị đánh không kéo sập toàn bộ máy chủ.</li>
</ol>

<h3>Ở công ty làm thế nào</h3>
<p>Ở các công ty công nghệ (thương mại điện tử trước ngày 11/11 hay dịp Tết, ngân hàng trước ngày trả lương, hoặc cổng trường đại học trước tuần đăng ký môn FPTU), hoạch định dung lượng là quy trình định kỳ hằng quý &mdash; không phải cuộc chữa cháy lúc nửa đêm trước ngày mở cổng:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đo mốc breakpoint hằng quý</div><div class="lz-nsub">Chạy k6/Gatling mô hình mở trên staging với cỡ bảng giống thật; lưu bảng <code>RPS_SLO</code> cho từng dịch vụ và tầng DB.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nhận dự báo kinh doanh</div><div class="lz-nsub">Họp với PM/Marketing/Phòng Đào tạo chốt lịch sự kiện, mùa thi, chiến dịch khuyến mãi &mdash; đổi ra hệ số cao điểm và tỉ lệ endpoint.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Duyệt tài liệu đường băng</div><div class="lz-nsub">Trình bày bảng dung lượng 1 trang (3 kịch bản Thận trọng / Cơ sở / Tăng vọt) nêu rõ trần an toàn, sống sót N&minus;1, tầng chạm trần đầu tiên và Mốc kích hoạt nâng cấp.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Tổng duyệt trước sự kiện (T&minus;2 đến T&minus;4 tuần)</div><div class="lz-nsub">Nâng máy hoặc tối ưu trước thời hạn lead time, tắt cron/backup không gấp trong khung giờ sự kiện và diễn tập cắt tải. (Kịch bản vận hành ngày cao điểm sẽ học kỹ ở <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống lớn</a>, còn tự co giãn sẽ học kỹ ở <a href="/courses/kubernetes">Kubernetes</a>.)</div></div></div>
</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] &ldquo;Bài breakpoint test cho thấy server đạt 500 RPS trước khi báo lỗi 500. Ta có thể cam kết hệ thống chịu được 500 RPS ngày mở đăng ký không?&rdquo;</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Không. <code>500 RPS</code> là thông lượng thô <code>RPS_MAX</code> &mdash; độ trễ (<code>p95</code>/<code>p99</code>) gần như chắc chắn đã vỡ SLO từ mức thấp hơn nhiều (ví dụ <code>350 RPS</code>). Ta phải lập kế hoạch từ <code>RPS_SLO</code>, rồi nhân mục tiêu mức dùng 60&ndash;70% (chừa 30&ndash;40% khoảng trống cho sóng ngắn và failover), nên dung lượng an toàn chỉ quanh <code>210&ndash;245 RPS</code> &mdash; và chỉ đúng nếu đo bằng đúng tỉ lệ ghi ngày đăng ký.</li>
      <li><em>Hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> Vì sao thấy 0% lỗi HTTP vẫn chưa tin được? (Vì sát điểm bão hoà hàng đợi phình vọt, đẩy <code>p95</code> từ vài chục ms lên nhiều giây &mdash; người dùng bỏ trang và bấm F5 nhân đôi tải từ lâu trước khi server kịp trả lỗi 5xx.)</li>
      <li><em>Lỗi hay gặp:</em> Trả lời &ldquo;lấy 90% của 500 là 450 RPS&rdquo; mà không kiểm tra <code>p95</code> SLO và tỉ lệ endpoint.</li>
    </ul>
  </li>
  <li><strong>[Fresher / 1&ndash;2 năm] &ldquo;Tại sao các đội SRE hay đặt mục tiêu mức dùng 60&ndash;70% thay vì chạy 90% cho đỡ tốn tiền VPS/cloud?&rdquo;</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Có ba lý do định lượng: (1) đường cong hàng đợi dựng đứng phi tuyến qua điểm gãy (75&ndash;85%); (2) dự phòng N+1 &mdash; mất 1 trong 3 máy nhân tải các máy còn lại lên <code>1,5&times;</code> (60% lên 90% vẫn trụ được, còn 85% vọt lên 127,5% là sập); (3) đệm cho sóng ngắn ngẫu nhiên và tác vụ nền chạy chung máy (GC, backup, autovacuum).</li>
      <li><em>Hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> Cụm chỉ có 2 máy thì giữ 70% có an toàn không? (Không! Mất 1 trong 2 máy tải nhân đôi lên <code>140%</code> &rarr; sập dây chuyền; cụm 2 máy phải giữ đỉnh ngày thường <code>&le; 45%</code> mỗi máy nếu muốn sống sót qua failover.)</li>
      <li><em>Lỗi hay gặp:</em> Chỉ đọc thuộc lòng &ldquo;60&ndash;70% là chuẩn ngành&rdquo; mà không giải thích được công thức N+1 hay điểm gãy hàng đợi.</li>
    </ul>
  </li>
  <li><strong>[1&ndash;2 năm] &ldquo;Ngày thường API của bạn chịu 300 RPS. Ngày mở đăng ký tải gấp 3 lần nên ta cần năng lực 900 RPS. Phép tính đó hổng ở đâu?&rdquo;</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Hổng ở hai chỗ lớn: thứ nhất là <strong>dịch chuyển tỉ lệ endpoint</strong> &mdash; ngày đăng ký đổi từ đọc có cache sang giao dịch ghi DB tranh chấp dòng nóng, dễ làm <code>RPS_SLO</code> mỗi máy tụt <code>2&ndash;3&times;</code> trên cùng phần cứng; thứ hai là <strong>làm phẳng theo khung giờ</strong> &mdash; đỉnh 1 phút lúc 07:00 có thể gấp nhiều lần trung bình cả giờ, và trần ghi DB chính không tăng theo khi chỉ thêm máy app.</li>
      <li><em>Hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> Bạn sửa bản ước lượng đó thế nào? (Chạy riêng bài breakpoint test với đúng tỉ lệ ghi ngày đăng ký, lấy đỉnh 1 phút theo từng nhóm endpoint và tách bảng dung lượng tầng App riêng với tầng ghi DB chính.)</li>
      <li><em>Lỗi hay gặp:</em> Chỉ đáp &ldquo;thêm Redis cache là xong&rdquo; (cache cứu được lịch thi thiên đọc, KHÔNG cứu được giao dịch ghi đăng ký chỗ mới!).</li>
    </ul>
  </li>
  <li><strong>[3+ năm / Senior] &ldquo;Lưu lượng đang tăng +15%/tháng, còn staging chỉ mạnh bằng 1/4 production. Bạn quyết định THỜI ĐIỂM nâng cấp hay đổi kiến trúc như thế nào?&rdquo;</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Đo <code>RPS_SLO</code> theo từng tầng trên staging đã đổ dữ liệu cỡ giống thật (để SQL plan khớp), áp hệ số chiết khấu phi tuyến (<code>0,70&ndash;0,85</code>) rồi đối chiếu chéo bằng chỉ số production thật (mức dùng CPU/pool theo RPS đang chạy). Tính đường băng tăng trưởng kép <code>ln(RPS_SAFE / Demand_0) / ln(1 + g)</code> cho từng tầng ở cả kịch bản Cơ sở và Tăng vọt, xác định tầng chạm trần đầu tiên, rồi trừ <strong>lead time</strong> nâng cấp ra Mốc kích hoạt hành động &mdash; đồng thời so sánh số tháng đường băng mua được từ tối ưu code/DB so với chi phí mua thêm máy.</li>
      <li><em>Hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> Sau khi tối ưu xong nút thắt đầu tiên thì bước kế tiếp là gì? (Nút thắt sẽ dịch chuyển sang tầng tiếp theo &mdash; ví dụ từ đường ghi DB sang trần N&minus;1 của tầng App &mdash; nên phải đo và tính lại đường băng toàn hệ thống ngay.)</li>
      <li><em>Lỗi hay gặp:</em> Tính tăng trưởng tuyến tính (<code>12 &times; 15%</code> thay vì <code>1,15^12</code>) hoặc quên trừ lead time tới khi tải đạt 90% mới cuống cuồng nâng cấp.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy Demo 1 (<code>node chay/perf-12-1-uoc-luong/01-breakpoint-slo-vs-max.mjs</code>) và Demo 2 (<code>node chay/perf-12-1-uoc-luong/02-headroom-failover-and-bg-load.mjs</code>) ngay trên máy bạn. Ghi lại ba con số đo được <code>RPS_MAX</code>, <code>RPS_SLO</code>, <code>RPS_SAFE</code> và mức nhảy <code>p95</code> / số lỗi <code>503</code> trước&ndash;sau khi mất 1 máy.</li>
    <li>Chạy Demo 3 (<code>node chay/perf-12-1-uoc-luong/03-peak-factor-and-mix-shift.mjs</code>) và ghi lại tỉ lệ tụt công suất (<code>Mix-shift capacity drop</code>) giữa Mix A (10% ghi) và Mix B (60% ghi) trên chính CPU/SSD máy bạn.</li>
    <li>Chạy Demo 4 (<code>node chay/perf-12-1-uoc-luong/04-capacity-runway-planner.mjs</code>) hai lần: lần 1 mặc định (<code>GROWTH_MONTHLY=0.12</code>), lần 2 mô phỏng học kỳ tăng trưởng nóng (<code>GROWTH_MONTHLY=0.22 TARGET_UTIL=0.65 LEAD_MONTHS=2 node chay/perf-12-1-uoc-luong/04-capacity-runway-planner.mjs</code>). So sánh xem <code>Action Trigger Date</code> bị kéo sớm lại bao nhiêu tháng!</li>
    <li>Mở tệp nhật ký dự án xuyên suốt <code>perf-log.md</code> (đã tạo ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Bài 0.4</a>) và ghi thêm mục <strong>Bảng dung lượng Chương 12</strong> cho API LabFlow / đề tài của bạn: ghi rõ <code>RPS_SLO</code> (ngày thường vs ngày đăng ký), <code>TARGET_UTIL</code> chọn dùng, kiểm tra N&minus;1 và tháng kích hoạt nâng cấp. Bạn sẽ dùng tiếp bảng này ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-6-lab">Lab 12.6</a> và báo cáo cuối khoá ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-4-bao-cao">Bài 14.4</a>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả bốn script đều kết thúc với mã thoát <code>0</code> trên máy bạn, bạn giải thích được vì sao <code>RPS_SAFE</code> nhỏ hơn <code>RPS_MAX</code>, thấy tận mắt <code>Action Trigger Date</code> rút ngắn khi đặt <code>GROWTH_MONTHLY=0.22</code>, và tệp <code>perf-log.md</code> có bảng dung lượng tách theo từng tầng kèm giả định rõ ràng.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Capacity planning (Hoạch định dung lượng)</span><span class="v">Quy trình chuyển số đo giới hạn hệ thống, khoảng trống, hệ số cao điểm và tăng trưởng thành mốc thời điểm nâng cấp hoặc tối ưu cụ thể.</span></div>
  <div class="kv"><span class="k">RPS_SLO (Trần năng lực đạt SLO)</span><span class="v">Số request/giây bền vững tối đa từ bài breakpoint test mô hình mở mà mọi chỉ số SLO (<code>p95</code>, tỉ lệ lỗi) vẫn đạt.</span></div>
  <div class="kv"><span class="k">RPS_MAX (Thông lượng cực đại thô)</span><span class="v">Mức RPS cao nhất ngay trước khi sập/timeout &mdash; lúc này độ trễ đã vỡ SLO; tuyệt đối không dùng để quy hoạch dung lượng.</span></div>
  <div class="kv"><span class="k">Headroom (Khoảng trống dự phòng)</span><span class="v">Phần tài nguyên chủ động chừa lại (thường 30&ndash;40%, giữ mức dùng ở 60&ndash;70%) để hấp thụ sóng ngắn, việc nền và failover N+1.</span></div>
  <div class="kv"><span class="k">N+1 redundancy (Dự phòng N+1)</span><span class="v">Chạy dư ít nhất 1 máy để khi 1 trong <code>N</code> máy ngừng hoạt động, tải trên mỗi máy còn lại nhân lên <code>N / (N &minus; 1)</code> mà không sập.</span></div>
  <div class="kv"><span class="k">Peak factor (Hệ số cao điểm)</span><span class="v">Hệ số nhân từ tải trung bình hoặc đỉnh ngày thường lên đỉnh trong ngày, mùa vụ (mùa thi) hay cú sốc sự kiện (07:00 mở đăng ký).</span></div>
  <div class="kv"><span class="k">Endpoint mix shift (Dịch chuyển tỉ lệ endpoint)</span><span class="v">Sự thay đổi tỉ lệ giữa đọc có cache và ghi DB nặng vào ngày cao điểm, có thể làm <code>RPS_SLO</code> tụt nhiều lần trên cùng phần cứng.</span></div>
  <div class="kv"><span class="k">Capacity runway &amp; Lead time (Đường băng &amp; Thời gian chuẩn bị)</span><span class="v">Số tháng trước khi tăng trưởng kép ăn hết <code>RPS_SAFE</code>; trừ đi thời gian chuẩn bị nâng cấp sẽ ra ngày phải bắt đầu hành động.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Hoạch định từ <code>RPS_SLO</code>, không bao giờ từ <code>RPS_MAX</code>:</strong> lấy bậc xanh cuối cùng của bài breakpoint test mô hình mở khi cả <code>p95</code> và tỉ lệ lỗi đều đạt SLO (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Bài 2.4</a>).</li>
  <li><strong>Giữ mục tiêu mức dùng 60&ndash;70% (chừa 30&ndash;40% khoảng trống):</strong> khoảng trống trả tiền cho điểm gãy hàng đợi phi tuyến, tác vụ nền chạy chung máy và sống sót qua mất 1 máy N&minus;1 mà không nổ lỗi 503 (riêng cụm <code>N = 2</code> phải giữ đỉnh dưới <code>45%</code>!).</li>
  <li><strong>Luôn đo breakpoint test theo tỉ lệ endpoint ngày cao điểm:</strong> đổi từ 90% đọc cache sang 60% ghi dòng nóng DB đã làm tụt công suất <code>3,30&times;</code> trên cùng một máy chủ ở Demo 3.</li>
  <li><strong>Tách tải người dùng khỏi tải nền 24/7:</strong> nhân lưu lượng con người theo từng tầng hệ số cao điểm (trong ngày, mùa thi, đỉnh 1 phút mở đăng ký), giữ nguyên cron/IoT ở hệ số <code>1,0&times;</code> và tạm tắt việc nền không gấp vào giờ vàng.</li>
  <li><strong>Tính tăng trưởng kép cho từng tầng và trừ lead time:</strong> đường băng hệ thống bằng đường băng của tầng hẹp nhất (thường là đường ghi DB chính trước CPU app); kích hoạt nâng cấp ở mốc <code>Runway &minus; Lead_Time</code>.</li>
  <li><strong>Kết hợp mua máy với tối ưu code/DB:</strong> như Demo 4 chứng minh, tối ưu đường ghi DB tăng +60% mua thêm nhiều tháng đường băng miễn phí và đẩy nút thắt sang tầng app dễ mở rộng &mdash; bước tiếp theo, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-2-chi-phi">Bài 12.2</a> sẽ gắn con số chi phí trên từng nghìn request cho lựa chọn này.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book &mdash; Monitoring Distributed Systems</span><span class="lc-sub">Bốn tín hiệu vàng (độ trễ, lưu lượng, lỗi, bão hoà) làm nền cho mọi mô hình hoạch định dung lượng.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6</span><span class="lc-sub">Hướng dẫn executor ramping-arrival-rate mô hình mở và ngưỡng abortOnFail cho bài breakpoint test.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected &mdash; Reliability Pillar</span><span class="lc-sub">Chuẩn thực hành hoạch định dung lượng, cô lập lỗi N+1 và chuẩn bị cho nhu cầu đỉnh.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Báo cáo sự cố AWS us-east-1 (07/12/2021)</span><span class="lc-sub">Báo cáo nguyên nhân gốc chính thức cho thấy bản thân thao tác tăng dung lượng cũng cần khoảng trống và triển khai cẩn trọng.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering &mdash; How Discord Stores Trillions of Messages</span><span class="lc-sub">Câu chuyện thực tế đo giới hạn p99 trên 177 nút Cassandra và tối ưu còn 72 nút ScyllaDB kèm dịch vụ Rust.</span></span>
</a>
</div>
`,
    },
    {
      title: "12.2 — Cost per request and scaling choices|||12.2 — Chi phí mỗi request và các lựa chọn mở rộng",
      slug: "perf-12-2-chi-phi",
      type: "LESSON",
      isFreePreview: true,
      description: "Tính chi phí thực tế trên 1.000 request từ số đo tải bền vững đạt SLO, đo thực nghiệm scale dọc vs scale ngang với node:cluster, so sánh tối ưu code hay mua máy bằng bảng hoàn vốn ROI, và đặt ngưỡng autoscale chống cold start, flapping và tấn công đốt ví.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.2 · Capacity planning &amp; cost engineering</span>
<h2>Cost per request and scaling choices: measuring when to optimise code, upgrade one box, or autoscale</h2>
<p class="lead">In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Lesson 12.1</a> you turned a breakpoint test into sustainable RPS (requests per second) at 60&ndash;70% target utilization (leaving 30&ndash;40% headroom). This lesson attaches real dollars to those measurements: how to compute true cost per 1,000 requests from measured traffic curves, when vertical scaling beats horizontal scaling (and when extra workers only burn money on a shared database), how to prove whether optimising code beats buying machines using a break-even table, and how to configure autoscaling thresholds without cold-start drops, flapping, or runaway bills.</p>

<h3>1. From measured sustainable RPS to real cost per 1,000 requests (Demo 1)</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">System Design &mdash; 1.3 Cost models: VPS, cloud and managed services</a>: the five layers of a monthly cloud bill (compute, storage, network egress including S3 vs Cloudflare R2 and NAT Gateway, LLM token multipliers, and engineering ops hours) plus Total Cost of Ownership (TCO) across 1k&ndash;1M MAU. Here we go deeper from the load-testing side: computing <strong>cost per 1,000 requests directly from measured SLO-compliant throughput</strong>, and using real measurements to choose between code fixes, vertical upgrades, horizontal replicas, and autoscaling.</p></div>

<p>Think about a busy ph&#7903; shop trying to figure out how much rent goes into each bowl. If the shop pays $1,200/month and can cook 60 bowls/hour at lunch rush, a naive owner multiplies 60 bowls &times; 12 hours &times; 30 days = 21,600 bowls and thinks rent is only $0.055 per bowl. In real life, the shop cannot run at 100% kitchen capacity without making diners wait 40 minutes, and at 3 PM only 10 diners walk in per hour. Because rent is paid 24/7 for a kitchen sized for the 12:00 lunch spike, the real rent per bowl served is easily four to six times higher than the lunch-rush math.</p>

<p>Backend servers follow the exact same arithmetic. Suppose you benchmark an API, see 350 RPS at p95 &le; 50 ms, and divide a $24/month VPS by 350 RPS &times; 2,592,000 seconds/month. You get an impressively tiny number &mdash; and it is completely fictional. Real unit cost per 1,000 requests has to pass through two reality filters:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Measure SLO ceiling</span><span class="lz-d">Run an open-model load test to find the highest RPS where p95 latency and error rate still pass your SLO (not raw crash RPS).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Target 65% utilization</span><span class="lz-d">Cap planned peak at 60&ndash;70% target utilization of the SLO ceiling (leaving 30&ndash;40% headroom, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Lesson 12.1</a>) so normal jitter does not push you past the knee of the curve.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Divide by Peak/Avg</span><span class="lz-d">Web traffic rises at noon/evening and sleeps at 3 AM. If Peak/Average is 4&times;, a fixed server sized for peak only averages 25% of that peak across the month.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Compute $/1,000 req</span><span class="lz-d">Divide total monthly infrastructure cost by actual monthly requests served (in thousands or millions). Now you can compare VPS vs cloud autoscale fairly.</span></div>
</div>

<p>Let us measure this live on a real LabFlow search API (<code>/api/labs/search</code>) using an <strong>open workload model</strong>: the script isolates the HTTP server in a separate <code>node:worker_threads</code> worker so synchronous CPU work (<code>pbkdf2Sync</code>) never shares the event loop or CPU with the load generator (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Lesson 1.5</a>), and measures every request&#39;s latency from its scheduled arrival timestamp <code>due</code> so queueing is never hidden by coordinated omission. Save and run <code>chay/perf-12-2-chi-phi/01-cost-per-1k-req.mjs</code> (Node 22+, no external packages, port <code>19731</code> on <code>127.0.0.1</code>). All server prices in the script are explicit reference assumptions that you can override via <code>VPS_MONTHLY_USD</code>, <code>CLOUD_HOURLY_USD</code>, and <code>PEAK_TO_AVG</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-12-2-chi-phi/01-cost-per-1k-req.mjs</span>
<span class="tok-comment">// Measure sustainable SLO-compliant RPS (p95 &lt;= 50 ms, error &lt; 1%) with an OPEN workload model,</span>
<span class="tok-comment">// isolating the HTTP server in a separate worker thread (node:worker_threads) and timing latency</span>
<span class="tok-comment">// from the scheduled due timestamp to prevent coordinated omission, then compute real $/1,000 req.</span>
<span class="tok-comment">// Runs on Node 22+, zero external packages. Port: 19731 (127.0.0.1).</span>
import http from 'node:http';
import crypto from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';

const PORT = 19731;
const SLO_P95_MS = 50;
const SLO_ERR_RATE = 0.01;
const VPS_MONTHLY_USD = Number(process.env.VPS_MONTHLY_USD ?? 24);
const CLOUD_HOURLY_USD = Number(process.env.CLOUD_HOURLY_USD ?? 0.09);
const PEAK_TO_AVG = Number(process.env.PEAK_TO_AVG ?? 4);
const TARGET_UTIL = 0.65; <span class="tok-comment">// 65% target utilization -&gt; leave 35% headroom</span>
const AUTOSCALE_AVG_NODES = 1.4; <span class="tok-comment">// &gt; 4/4 = 1.0 due to minReplicas + 35% headroom + scale-down stabilization</span>
const SEC_PER_MONTH = 30 * 24 * 3600;

if (!isMainThread) {
  <span class="tok-comment">// Server worker thread isolated from the load generator (separate event loop &amp; CPU)</span>
  const LABS = Array.from({ length: 400 }, (_, i) =&gt; ({
    id: i + 1,
    code: &#96;LAB-&#36;{String(i + 1).padStart(3, '0')}&#96;,
    building: ['Alpha', 'Beta', 'Gamma', 'Delta'][i % 4],
    seats: 20 + (i % 5) * 10,
    available: i % 3 !== 0,
  }));

  function workPerRequest(building) {
    const matched = LABS.filter((r) =&gt; r.building === building &amp;&amp; r.available);
    const digest = crypto.pbkdf2Sync(building, 'labflow-salt', 21000, 16, 'sha256').toString('hex');
    return JSON.stringify({ count: matched.length, etag: digest.slice(0, 12), top: matched.slice(0, 5) });
  }

  const server = http.createServer((req, res) =&gt; {
    const url = new URL(req.url, &#96;http://127.0.0.1:&#36;{PORT}&#96;);
    const b = url.searchParams.get('b') || 'Alpha';
    const body = workPerRequest(b);
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(body);
  });

  server.listen(PORT, '127.0.0.1', () =&gt; parentPort.postMessage('ready'));
  parentPort.on('message', (msg) =&gt; {
    if (msg === 'stop') server.close(() =&gt; process.exit(0));
  });
} else {
  const failsafe = setTimeout(() =&gt; {
    console.error('TIMEOUT: failsafe 18s');
    process.exit(1);
  }, 18000);
  failsafe.unref();

  const agent = new http.Agent({ keepAlive: true, maxSockets: 512 });

  <span class="tok-comment">// Measure latency from the scheduled arrival time scheduledAt (due), not when sendOne is invoked</span>
  function sendOne(building, scheduledAt, timeoutMs = 2000) {
    return new Promise((resolve) =&gt; {
      const req = http.get(
        { host: '127.0.0.1', port: PORT, path: &#96;/api/labs/search?b=&#36;{building}&#96;, agent, timeout: timeoutMs },
        (res) =&gt; {
          res.resume();
          res.on('end', () =&gt; resolve({ ok: res.statusCode === 200, ms: performance.now() - scheduledAt }));
        },
      );
      req.on('timeout', () =&gt; { req.destroy(); resolve({ ok: false, ms: performance.now() - scheduledAt, err: 'TIMEOUT' }); });
      req.on('error', (e) =&gt; resolve({ ok: false, ms: performance.now() - scheduledAt, err: e.code || e.message }));
    });
  }

  function pct(sorted, p) {
    if (!sorted.length) return 0;
    const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
    return sorted[idx];
  }

  <span class="tok-comment">// Open workload model: fire requests at a fixed arrival rate from a separate thread</span>
  async function runOpenStep(targetRps, durationSec = 1.4) {
    const total = Math.round(targetRps * durationSec);
    const intervalMs = 1000 / targetRps;
    const buildings = ['Alpha', 'Beta', 'Gamma', 'Delta'];
    const promises = [];
    const tStart = performance.now();

    for (let i = 0; i &lt; total; i++) {
      const due = tStart + i * intervalMs;
      const wait = due - performance.now();
      if (wait &gt; 1) await new Promise((r) =&gt; setTimeout(r, wait));
      promises.push(sendOne(buildings[i % 4], due));
    }

    const results = await Promise.all(promises);
    const elapsedSec = (performance.now() - tStart) / 1000;
    const okLat = results.filter((r) =&gt; r.ok).map((r) =&gt; r.ms).sort((a, b) =&gt; a - b);
    const errors = results.length - okLat.length;
    return {
      targetRps,
      achievedRps: okLat.length / elapsedSec,
      p50: pct(okLat, 50),
      p95: pct(okLat, 95),
      p99: pct(okLat, 99),
      errRate: errors / results.length,
      firstErr: results.find((r) =&gt; !r.ok)?.err,
      pass: okLat.length &gt; 0 &amp;&amp; pct(okLat, 95) &lt;= SLO_P95_MS &amp;&amp; errors / results.length &lt; SLO_ERR_RATE,
    };
  }

  const worker = new Worker(new URL(import.meta.url));
  try {
    await new Promise((resolve, reject) =&gt; {
      worker.once('message', (m) =&gt; { if (m === 'ready') resolve(); });
      worker.once('error', reject);
    });
    const warm = await runOpenStep(40, 0.4);
    if (warm.errRate === 1) throw new Error(&#96;Cannot connect to 127.0.0.1:&#36;{PORT} (&#36;{warm.firstErr})&#96;);

    console.log('=== DEMO 1: TU SO DO RPS BEN VUNG DEN CHI PHI MOI 1.000 REQUEST ===');
    console.log(&#96;SLO: p95 &lt;= &#36;{SLO_P95_MS} ms, ty le loi &lt; &#36;{(SLO_ERR_RATE * 100).toFixed(1)}% | Mo hinh tai: MO (server tach luong, do tu moc due)&#96;);
    console.log(&#96;Don gia tham chieu: VPS co dinh &#36;&#36;{VPS_MONTHLY_USD}/thang | Cloud autoscale &#36;&#36;{CLOUD_HOURLY_USD}/gio/node | Ty le dinh/TB: &#36;{PEAK_TO_AVG}x&#96;);
    console.log('');
    console.log('Target RPS | Achieved RPS |  p50 (ms) |  p95 (ms) |  p99 (ms) | Loi (%) | Dat SLO?');
    console.log('-----------+--------------+-----------+-----------+-----------+---------+---------');

    const steps = [150, 250, 350, 420, 480, 560];
    let maxPassingRps = 0;
    for (const rps of steps) {
      const r = await runOpenStep(rps, 1.4);
      if (r.pass) maxPassingRps = r.targetRps;
      console.log(
        &#96;&#36;{String(r.targetRps).padStart(10)} | &#36;{r.achievedRps.toFixed(1).padStart(12)} | &#36;{r.p50.toFixed(2).padStart(9)} | &#36;{r.p95.toFixed(2).padStart(9)} | &#36;{r.p99.toFixed(2).padStart(9)} | &#36;{(r.errRate * 100).toFixed(2).padStart(7)} | &#36;{r.pass ? 'DAT' : 'KHONG DAT'}&#96;,
      );
    }

    const safePeakRps = maxPassingRps * TARGET_UTIL;
    const avgRealRps = safePeakRps / PEAK_TO_AVG;
    const reqPerMonthMax = maxPassingRps * SEC_PER_MONTH;
    const reqPerMonthSafePeak = safePeakRps * SEC_PER_MONTH;
    const reqPerMonthRealAvg = avgRealRps * SEC_PER_MONTH;

    const costPer1k = (monthlyUsd, reqs) =&gt; monthlyUsd / (reqs / 1000);
    const costPer1M = (monthlyUsd, reqs) =&gt; monthlyUsd / (reqs / 1_000_000);

    const vpsAtMax = costPer1k(VPS_MONTHLY_USD, reqPerMonthMax);
    const vpsAtSafeFlat = costPer1k(VPS_MONTHLY_USD, reqPerMonthSafePeak);
    const vpsAtRealShape = costPer1k(VPS_MONTHLY_USD, reqPerMonthRealAvg);
    const fixedClusterMonthly = 4 * (CLOUD_HOURLY_USD * 720);
    const autoClusterMonthly = AUTOSCALE_AVG_NODES * (CLOUD_HOURLY_USD * 720);
    const clusterRealReqs = 4 * reqPerMonthRealAvg;

    console.log('');
    console.log(&#96;=&gt; RPS dat SLO cao nhat do duoc: &#36;{maxPassingRps} RPS&#96;);
    console.log(&#96;=&gt; RPS dinh an toan (muc dung &#36;{(TARGET_UTIL * 100).toFixed(0)}%, chua &#36;{((1 - TARGET_UTIL) * 100).toFixed(0)}% headroom): &#36;{safePeakRps.toFixed(1)} RPS&#96;);
    console.log(&#96;=&gt; RPS trung binh thuc te ca thang (dinh/TB = &#36;{PEAK_TO_AVG}x): &#36;{avgRealRps.toFixed(1)} RPS (~&#36;{(reqPerMonthRealAvg / 1e6).toFixed(1)} trieu req/thang)&#96;);
    console.log('');
    console.log('Kich ban tinh gia (1 may / cum 4 may)             | $/thang |  $/1.000 req | $/1 trieu req');
    console.log('--------------------------------------------------+---------+--------------+--------------');
    console.log(&#96;&#36;{&#96;1. VPS &#36;&#36;{VPS_MONTHLY_USD}/thang @ 100% tran SLO (ao giac)&#96;.padEnd(49)} | &#36;&#36;{VPS_MONTHLY_USD.toFixed(2).padStart(6)} | &#36;&#36;{vpsAtMax.toFixed(6).padStart(11)} | &#36;&#36;{costPer1M(VPS_MONTHLY_USD, reqPerMonthMax).toFixed(4).padStart(12)}&#96;);
    console.log(&#96;&#36;{&#96;2. VPS &#36;&#36;{VPS_MONTHLY_USD}/thang @ 65% muc dung (tai phang 24/7)&#96;.padEnd(49)} | &#36;&#36;{VPS_MONTHLY_USD.toFixed(2).padStart(6)} | &#36;&#36;{vpsAtSafeFlat.toFixed(6).padStart(11)} | &#36;&#36;{costPer1M(VPS_MONTHLY_USD, reqPerMonthSafePeak).toFixed(4).padStart(12)}&#96;);
    console.log(&#96;&#36;{&#96;3. VPS &#36;&#36;{VPS_MONTHLY_USD}/thang @ tai that (dinh/TB=&#36;{PEAK_TO_AVG}x)&#96;.padEnd(49)} | &#36;&#36;{VPS_MONTHLY_USD.toFixed(2).padStart(6)} | &#36;&#36;{vpsAtRealShape.toFixed(6).padStart(11)} | &#36;&#36;{costPer1M(VPS_MONTHLY_USD, reqPerMonthRealAvg).toFixed(4).padStart(12)}&#96;);
    console.log(&#96;&#36;{&#96;4. Cloud 4 node CO DINH 24/7 (dinh/TB=&#36;{PEAK_TO_AVG}x)&#96;.padEnd(49)} | &#36;&#36;{fixedClusterMonthly.toFixed(2).padStart(6)} | &#36;&#36;{costPer1k(fixedClusterMonthly, clusterRealReqs).toFixed(6).padStart(11)} | &#36;&#36;{costPer1M(fixedClusterMonthly, clusterRealReqs).toFixed(4).padStart(12)}&#96;);
    console.log(&#96;&#36;{&#96;5. Cloud AUTOSCALE TB &#36;{AUTOSCALE_AVG_NODES} node (dinh/TB=&#36;{PEAK_TO_AVG}x)&#96;.padEnd(49)} | &#36;&#36;{autoClusterMonthly.toFixed(2).padStart(6)} | &#36;&#36;{costPer1k(autoClusterMonthly, clusterRealReqs).toFixed(6).padStart(11)} | &#36;&#36;{costPer1M(autoClusterMonthly, clusterRealReqs).toFixed(4).padStart(12)}&#96;);
    console.log(&#96;=&gt; Don gia thuc te (#3) dat hon ao giac tran SLO (#1) dung &#36;{(vpsAtRealShape / vpsAtMax).toFixed(2)}x vi chua 35% headroom + gio vang.&#96;);
  } finally {
    agent.destroy();
    worker.postMessage('stop');
    await new Promise((resolve) =&gt; {
      worker.once('exit', resolve);
      setTimeout(() =&gt; { worker.terminate().finally(resolve); }, 1500).unref();
    });
    clearTimeout(failsafe);
  }
}</code></pre>

<p>Real run output (measured on authoring machine: macOS arm64, Node 26.8.1, single run &mdash; your numbers will vary with CPU speed):</p>
<div class="out">=== DEMO 1: TU SO DO RPS BEN VUNG DEN CHI PHI MOI 1.000 REQUEST ===
SLO: p95 &lt;= 50 ms, ty le loi &lt; 1.0% | Mo hinh tai: MO (server tach luong, do tu moc due)
Don gia tham chieu: VPS co dinh $24/thang | Cloud autoscale $0.09/gio/node | Ty le dinh/TB: 4x

Target RPS | Achieved RPS |  p50 (ms) |  p95 (ms) |  p99 (ms) | Loi (%) | Dat SLO?
-----------+--------------+-----------+-----------+-----------+---------+---------
       150 |        150.3 |      3.71 |      6.39 |      9.24 |    0.00 | DAT
       250 |        250.0 |      3.07 |     14.10 |     30.86 |    0.00 | DAT
       350 |        350.0 |      3.17 |     19.89 |     32.24 |    0.00 | DAT
       420 |        367.4 |     45.10 |    445.37 |    845.64 |    0.00 | KHONG DAT
       480 |        382.0 |    185.51 |    608.21 |    829.17 |    0.00 | KHONG DAT
       560 |        391.5 |    265.25 |    698.99 |    820.04 |    0.00 | KHONG DAT

=&gt; RPS dat SLO cao nhat do duoc: 350 RPS
=&gt; RPS dinh an toan (muc dung 65%, chua 35% headroom): 227.5 RPS
=&gt; RPS trung binh thuc te ca thang (dinh/TB = 4x): 56.9 RPS (~147.4 trieu req/thang)

Kich ban tinh gia (1 may / cum 4 may)             | $/thang |  $/1.000 req | $/1 trieu req
--------------------------------------------------+---------+--------------+--------------
1. VPS $24/thang @ 100% tran SLO (ao giac)        | $ 24.00 | $   0.000026 | $      0.0265
2. VPS $24/thang @ 65% muc dung (tai phang 24/7)  | $ 24.00 | $   0.000041 | $      0.0407
3. VPS $24/thang @ tai that (dinh/TB=4x)          | $ 24.00 | $   0.000163 | $      0.1628
4. Cloud 4 node CO DINH 24/7 (dinh/TB=4x)         | $259.20 | $   0.000440 | $      0.4396
5. Cloud AUTOSCALE TB 1.4 node (dinh/TB=4x)       | $ 90.72 | $   0.000154 | $      0.1538
=&gt; Don gia thuc te (#3) dat hon ao giac tran SLO (#1) dung 6.15x vi chua 35% headroom + gio vang.</div>

<p>Read two sharp lessons straight out of that output:</p>
<ul>
  <li><strong>The knee of the curve is brutal:</strong> At 350 RPS, p95 sits comfortably at <code>19.89 ms</code>. Adding just 70 more RPS (to 420 RPS) jumps p95 by <strong>22.4&times;</strong> to <code>445.37 ms</code> (p99 <code>845.64 ms</code>) and pushes p95 to <code>698.99 ms</code> at 560 RPS even though error rate is still 0%. If you only checked "no 5xx errors", you would misprice your machine completely.</li>
  <li><strong>Unit cost jumps 6.15&times; between spreadsheet fantasy and real traffic:</strong> On a $24/month VPS, the naive ceiling says <code>$0.000026 / 1,000 req</code> (<code>$0.0265 / 1M req</code>). Once you cap planned peak at <strong>65% target utilization (leaving 35% headroom)</strong> (<code>227.5 RPS</code> safe peak) and account for a realistic <code>4&times;</code> Peak/Average ratio (<code>56.9 RPS</code> monthly average), real unit cost is <code>$0.000163 / 1,000 req</code> (<code>$0.1628 / 1M req</code>). Now compare rows 4 and 5: on hourly cloud nodes where a fixed 4-node cluster costs <code>$259.20/month</code> (<code>$0.000440 / 1k req</code>), autoscaling down to an average of <code>1.4</code> nodes (higher than the theoretical <code>4 / 4 = 1.0</code> floor because production autoscalers must still hold <code>minReplicas</code> overnight, keep 35% headroom on active pods, and wait through a scale-down stabilization window after peaks) drops unit cost 2.86&times; to <code>$0.000154 / 1k req</code> &mdash; nearly matching the cheap fixed VPS while keeping multi-node resilience!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; quoting cost per 1,000 requests from a 10-second benchmark at 100% CPU.</strong> Benchmark maximum RPS assumes your users arrive at full flood 24 hours a day, 30 days a month, with zero headroom for traffic spikes or GC pauses. Real web applications often have Peak/Average ratios of 3&times;&ndash;6&times; on ordinary days and 10&times;+ during registration or flash sales. Always calculate unit cost from <em>actual monthly request volume</em> divided into <em>monthly cost of peak-sized capacity</em>, and watch whether your traffic curve is flat (VPS or reserved instances win) or spiky (autoscaling starts winning).</p></div>

<h3>2. Vertical scaling (bigger VPS) vs horizontal scaling (more nodes) &mdash; measured with <code>node:cluster</code> (Demo 2)</h3>

<p>Once a single machine approaches its 65&ndash;70% target utilization mark (leaving 30&ndash;35% headroom), you face the classic architectural fork: <strong>vertical scaling (scale up)</strong> &mdash; move to a bigger VPS with more vCPUs and RAM &mdash; or <strong>horizontal scaling (scale out)</strong> &mdash; put multiple smaller app instances behind a load balancer (covered operationally in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-2-hai-may-can-bang-tai">Deploy VPS &mdash; 14.2 Two servers behind a load balancer</a> and <a href="/courses/api-design/learn?lessonSlug=api-8-3-mo-rong">API Design &mdash; 8.4 Designing stateless APIs for horizontal scaling</a>).</p>

<p>Return to the ph&#7903; shop analogy. <strong>Vertical scaling</strong> is buying a bigger, faster stove for the same kitchen: zero coordination overhead, zero changes to your recipe, ready in 10 minutes &mdash; until you hit the biggest stove sold (or one power outage shuts down the entire shop). <strong>Horizontal scaling</strong> is setting up four separate stoves side by side: four chefs can boil noodles four times faster &mdash; <em>unless</em> all four chefs have to queue up at a single tiny broth pot. That single broth pot is your shared database (or single-row write lock).</p>

<table>
  <thead>
    <tr><th>Dimension</th><th>Vertical scaling (Scale up)</th><th>Horizontal scaling (Scale out)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Code changes</strong></td><td>Almost none (same single host, same in-memory state works).</td><td>App must be stateless (sessions in Redis, uploads in R2/S3, no local disk state).</td></tr>
    <tr><td><strong>Single point of failure</strong></td><td>Yes &mdash; hardware crash or reboot takes the whole app down.</td><td>Survives losing one instance if health checks + load balancer drain traffic cleanly.</td></tr>
    <tr><td><strong>Database connection pressure</strong></td><td>Low &mdash; one app process, one connection pool.</td><td>Multiplies fast: <code>N instances &times; pool_size</code> can exceed PostgreSQL <code>max_connections</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Lesson 8.4</a>).</td></tr>
    <tr><td><strong>Ceiling &amp; elasticity</strong></td><td>Hard hardware ceiling; resizing a VPS usually requires a reboot window.</td><td>Scales far higher and supports dynamic autoscaling up/down by the minute.</td></tr>
    <tr><td><strong>Best fit</strong></td><td>First move for solo apps, small teams, and PostgreSQL primary up to tens of vCPUs.</td><td>Stateless web/API tiers, high availability (HA), and spiky traffic with autoscaling.</td></tr>
  </tbody>
</table>

<div class="note-ct"><strong>Real decision on cuongthai.com:</strong> the entire site runs on <strong>one 6 GB RAM VPS</strong> (Cloudflare DNS/proxy &rarr; nginx &rarr; Docker Compose with Next.js, Express + TypeScript, PostgreSQL via Prisma, and Redis), offloading images and video to Cloudflare R2. Rather than prematurely scaling out to multiple app servers behind an external load balancer &mdash; which would add multi-node deploy complexity, cross-host DB networking, and extra monthly compute &mdash; the site stays on one well-guarded host (protected by a weekly automated disk-cleanup job via GitHub Actions and a post-deploy smoke test) and only offloads short bursty tasks such as Docker image builds off the VPS rather than paying 24/7 for extra vertical RAM (as analyzed in <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">System Design &mdash; 1.3</a>).</div>

<p>There is a mathematical law governing horizontal scaling that every performance engineer must see with real numbers: <strong>Amdahl&#39;s Law</strong>. If even a fraction of a request must wait on a single serialized resource (a hot row lock in PostgreSQL, a single-threaded Redis script, or an exhausted connection pool), adding more app servers stops increasing throughput &mdash; and silently multiplies your cost per request!</p>

<p>Let us prove this on real OS processes with <code>node:cluster</code>. Note how <code>node:cluster</code> bridges both scaling concepts: it runs 1&ndash;4 independent worker processes on one multi-core machine &mdash; which in production is how single-threaded Node.js exploits a <strong>vertically scaled</strong> multi-vCPU VPS (see Section 5), and in this local lab faithfully simulates 1&ndash;4 separate <strong>horizontally scaled</strong> app nodes all competing for the same shared database on port <code>19733</code>. Script <code>chay/perf-12-2-chi-phi/02-vertical-vs-horizontal.mjs</code> spawns <code>1</code>, <code>2</code>, and <code>4</code> real Node.js worker processes on port <code>19732</code> and benchmarks two LabFlow endpoints under closed concurrency <code>c = 16</code>:</p>
<ul>
  <li><strong>Part A &mdash; Stateless CPU-bound (<code>/api/schedule/score</code>):</strong> Independent CPU work (~1.8 ms/req), no shared lock.</li>
  <li><strong>Part B &mdash; Shared database lock (<code>/api/bookings/confirm</code>):</strong> Calls a single shared DB simulator on port <code>19733</code> that serializes hot-row writes at ~4 ms each.</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-12-2-chi-phi/02-vertical-vs-horizontal.mjs</span>
<span class="tok-comment">// Measure REAL horizontal scaling efficiency (1 -&gt; 2 -&gt; 4 Node.js workers via node:cluster)</span>
<span class="tok-comment">// across TWO workloads:</span>
<span class="tok-comment">//   A) /api/schedule/score  : stateless CPU-bound (near-linear horizontal scaling)</span>
<span class="tok-comment">//   B) /api/bookings/confirm: serialized shared DB write lock on port 19733 (Amdahl ceiling)</span>
<span class="tok-comment">// Runs on Node 22+, zero external packages. Ports: 19732, 19733 (127.0.0.1).</span>
import cluster from 'node:cluster';
import http from 'node:http';
import crypto from 'node:crypto';
import { performance } from 'node:perf_hooks';

const APP_PORT = 19732;
const DB_PORT = 19733;
const NODE_USD_MONTH = 24;

if (!cluster.isPrimary) {
  const dbAgent = new http.Agent({ keepAlive: true, maxSockets: 64 });
  const callSharedDb = () =&gt;
    new Promise((resolve, reject) =&gt; {
      const req = http.get({ host: '127.0.0.1', port: DB_PORT, path: '/lock-write', agent: dbAgent }, (res) =&gt; {
        res.resume();
        res.on('end', () =&gt; resolve(res.statusCode));
      });
      req.on('error', reject);
    });

  const server = http.createServer(async (req, res) =&gt; {
    if (req.url === '/api/schedule/score') {
      const score = crypto.pbkdf2Sync('labflow-score', 'salt', 15000, 16, 'sha256').toString('hex');
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ ok: true, worker: process.pid, score: score.slice(0, 8) }));
      return;
    }
    if (req.url === '/api/bookings/confirm') {
      crypto.createHash('sha256').update('precheck').digest('hex');
      try {
        await callSharedDb();
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ ok: true, worker: process.pid }));
      } catch {
        res.writeHead(502);
        res.end('db error');
      }
      return;
    }
    res.writeHead(404);
    res.end();
  });

  server.listen(APP_PORT, '127.0.0.1', () =&gt; process.send?.('ready'));
  process.on('message', (msg) =&gt; {
    if (msg === 'stop') {
      dbAgent.destroy();
      server.close(() =&gt; process.exit(0));
    }
  });
} else {
  const failsafe = setTimeout(() =&gt; {
    console.error('TIMEOUT: failsafe 18s');
    for (const w of Object.values(cluster.workers)) w?.kill('SIGKILL');
    process.exit(1);
  }, 18000);
  failsafe.unref();

  <span class="tok-comment">// Simulate a single shared PostgreSQL hot-row lock (~4 ms serialized write)</span>
  const dbQueue = [];
  let dbBusy = false;
  function drainDb() {
    if (dbBusy || dbQueue.length === 0) return;
    dbBusy = true;
    const res = dbQueue.shift();
    setTimeout(() =&gt; {
      res.writeHead(200);
      res.end('committed');
      dbBusy = false;
      drainDb();
    }, 4);
  }
  const dbServer = http.createServer((req, res) =&gt; {
    dbQueue.push(res);
    drainDb();
  });

  function pct(sorted, p) {
    if (!sorted.length) return 0;
    return sorted[Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1)];
  }

  async function spawnWorkers(count) {
    const ready = [];
    for (let i = 0; i &lt; count; i++) {
      const w = cluster.fork();
      ready.push(new Promise((resolve) =&gt; w.once('message', (m) =&gt; { if (m === 'ready') resolve(w); })));
    }
    return Promise.all(ready);
  }

  async function stopWorkers(workers) {
    await Promise.all(
      workers.map((w) =&gt; new Promise((resolve) =&gt; {
        if (w.isDead()) return resolve();
        w.once('exit', resolve);
        w.send('stop');
        setTimeout(() =&gt; { if (!w.isDead()) w.kill('SIGKILL'); resolve(); }, 1500).unref();
      })),
    );
  }

  async function benchClosed(path, concurrency = 16, totalReqs = 320) {
    const agent = new http.Agent({ keepAlive: true, maxSockets: concurrency });
    const lats = [];
    let errors = 0;
    let firstErr = null;
    let next = 0;
    const t0 = performance.now();

    async function oneLoop() {
      while (true) {
        const idx = next++;
        if (idx &gt;= totalReqs) break;
        const s = performance.now();
        const ok = await new Promise((resolve) =&gt; {
          const req = http.get({ host: '127.0.0.1', port: APP_PORT, path, agent }, (res) =&gt; {
            res.resume();
            res.on('end', () =&gt; resolve(res.statusCode === 200));
          });
          req.on('error', (e) =&gt; { firstErr = firstErr || e.code || e.message; resolve(false); });
        });
        if (ok) lats.push(performance.now() - s);
        else errors++;
      }
    }

    await Promise.all(Array.from({ length: concurrency }, () =&gt; oneLoop()));
    const sec = (performance.now() - t0) / 1000;
    agent.destroy();
    if (lats.length === 0) throw new Error(&#96;0 successful requests at &#36;{path} (&#36;{firstErr})&#96;);
    lats.sort((a, b) =&gt; a - b);
    return { rps: lats.length / sec, p50: pct(lats, 50), p95: pct(lats, 95), errors };
  }

  try {
    await new Promise((resolve) =&gt; dbServer.listen(DB_PORT, '127.0.0.1', resolve));

    console.log('=== DEMO 2: MO RONG NGANG THAT (node:cluster 1 -&gt; 2 -&gt; 4 WORKER) ===');
    console.log(&#96;Mo hinh tai: DONG (c=16) | Don gia gia dinh: &#36;&#36;{NODE_USD_MONTH}/thang/worker | CSDL chung: khoa ghi 4 ms/lenh&#96;);
    console.log('');

    const resultsA = [];
    const resultsB = [];
    for (const n of [1, 2, 4]) {
      const workers = await spawnWorkers(n);
      await benchClosed('/api/schedule/score', 8, 80);
      const rA = await benchClosed('/api/schedule/score', 16, 320);
      const rB = await benchClosed('/api/bookings/confirm', 16, 200);
      resultsA.push({ n, ...rA });
      resultsB.push({ n, ...rB });
      await stopWorkers(workers);
    }

    const baseA = resultsA[0].rps;
    const baseB = resultsB[0].rps;
    const SEC_MO = 30 * 24 * 3600;

    console.log('PHAN A — KHONG TRANG THAI, NANG CPU (/api/schedule/score):');
    console.log('Workers |    RPS | Tang toc | Hieu suat | p95 (ms) | Chi phi $/thang | $/1 trieu req (tran)');
    console.log('--------+--------+----------+-----------+----------+-----------------+---------------------');
    for (const r of resultsA) {
      const speedup = r.rps / baseA;
      const eff = (speedup / r.n) * 100;
      const monthly = r.n * NODE_USD_MONTH;
      const per1M = monthly / ((r.rps * SEC_MO) / 1e6);
      console.log(&#96;&#36;{String(r.n).padStart(7)} | &#36;{r.rps.toFixed(1).padStart(6)} | &#36;{(speedup.toFixed(2) + 'x').padStart(8)} | &#36;{(eff.toFixed(0) + '%').padStart(9)} | &#36;{r.p95.toFixed(2).padStart(8)} | &#36;&#36;{monthly.toFixed(2).padStart(14)} | &#36;&#36;{per1M.toFixed(5).padStart(19)}&#96;);
    }

    console.log('');
    console.log('PHAN B — CO NUT THAT CHUNG O CSDL (/api/bookings/confirm -&gt; khoa ghi 4 ms):');
    console.log('Workers |    RPS | Tang toc | Hieu suat | p95 (ms) | Chi phi $/thang | $/1 trieu req (tran)');
    console.log('--------+--------+----------+-----------+----------+-----------------+---------------------');
    for (const r of resultsB) {
      const speedup = r.rps / baseB;
      const eff = (speedup / r.n) * 100;
      const monthly = r.n * NODE_USD_MONTH;
      const per1M = monthly / ((r.rps * SEC_MO) / 1e6);
      console.log(&#96;&#36;{String(r.n).padStart(7)} | &#36;{r.rps.toFixed(1).padStart(6)} | &#36;{(speedup.toFixed(2) + 'x').padStart(8)} | &#36;{(eff.toFixed(0) + '%').padStart(9)} | &#36;{r.p95.toFixed(2).padStart(8)} | &#36;&#36;{monthly.toFixed(2).padStart(14)} | &#36;&#36;{per1M.toFixed(5).padStart(19)}&#96;);
    }

    const wasteFactor = (resultsB[2].n * NODE_USD_MONTH / resultsB[2].rps) / (resultsB[0].n * NODE_USD_MONTH / resultsB[0].rps);
    console.log('');
    console.log(&#96;=&gt; Khi CSDL la nut that chung, tang 1 -&gt; 4 worker chi tang RPS &#36;{(resultsB[2].rps / baseB).toFixed(2)}x nhung DON GIA moi request DAT LEN &#36;{wasteFactor.toFixed(2)}x!&#96;);
  } finally {
    await new Promise((resolve) =&gt; dbServer.close(resolve));
    clearTimeout(failsafe);
  }
}</code></pre>

<p>Real run output (measured on authoring machine: macOS arm64, Node 26.8.1, single run &mdash; your numbers will vary):</p>
<div class="out">=== DEMO 2: MO RONG NGANG THAT (node:cluster 1 -&gt; 2 -&gt; 4 WORKER) ===
Mo hinh tai: DONG (c=16) | Don gia gia dinh: $24/thang/worker | CSDL chung: khoa ghi 4 ms/lenh

PHAN A — KHONG TRANG THAI, NANG CPU (/api/schedule/score):
Workers |    RPS | Tang toc | Hieu suat | p95 (ms) | Chi phi $/thang | $/1 trieu req (tran)
--------+--------+----------+-----------+----------+-----------------+---------------------
      1 |  553.3 |    1.00x |      100% |    53.76 | $         24.00 | $            0.01673
      2 | 1093.7 |    1.98x |       99% |    28.69 | $         48.00 | $            0.01693
      4 | 2160.8 |    3.91x |       98% |    11.07 | $         96.00 | $            0.01714

PHAN B — CO NUT THAT CHUNG O CSDL (/api/bookings/confirm -&gt; khoa ghi 4 ms):
Workers |    RPS | Tang toc | Hieu suat | p95 (ms) | Chi phi $/thang | $/1 trieu req (tran)
--------+--------+----------+-----------+----------+-----------------+---------------------
      1 |  229.3 |    1.00x |      100% |    73.81 | $         24.00 | $            0.04037
      2 |  231.5 |    1.01x |       50% |    71.99 | $         48.00 | $            0.07998
      4 |  231.3 |    1.01x |       25% |    71.97 | $         96.00 | $            0.16011

=&gt; Khi CSDL la nut that chung, tang 1 -&gt; 4 worker chi tang RPS 1.01x nhung DON GIA moi request DAT LEN 3.97x!</div>

<p>Look at the contrast between Part A and Part B:</p>
<ul>
  <li><strong>Part A (stateless CPU-bound):</strong> Scaling from 1 &rarr; 2 &rarr; 4 workers multiplies RPS cleanly (<code>553.3 &rarr; 1,093.7 &rarr; 2,160.8 RPS</code>, <strong>3.91&times; speedup, 98% scaling efficiency</strong>), drops p95 from <code>53.76 ms</code> to <code>11.07 ms</code>, and keeps unit cost practically flat (<code>$0.0167 &rarr; $0.0171 / 1M req</code>). Here horizontal scaling buys real capacity dollar-for-dollar.</li>
  <li><strong>Part B (shared database write lock):</strong> Scaling from 1 &rarr; 4 workers moves RPS from <code>229.3</code> to <code>231.3</code> (a useless <strong>1.01&times;</strong>), leaves p95 stuck around <code>72 ms</code>, and inflates cost per request by <strong>3.97&times;</strong> (<code>$0.0404 &rarr; $0.1601 / 1M req</code>). Four servers are simply standing in line behind the exact same 4 ms lock!</li>
</ul>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Stage 1 &middot; Fix bottlenecks first</span><span class="lz-v">Profile CPU, fix N+1 queries, add indexes, tune pool size, add Redis/CDN cache before touching infrastructure.</span></div>
<div class="lz-layer"><span class="lz-k">Stage 2 &middot; Vertical scale (1 larger VPS)</span><span class="lz-v">Fastest win with zero architectural complexity. Also the primary way to scale a single-primary PostgreSQL server up to dozens of vCPUs.</span></div>
<div class="lz-layer"><span class="lz-k">Stage 3 &middot; Separate DB + Horizontal stateless app</span><span class="lz-v">Move PostgreSQL/Redis off the app box, put 2+ stateless app instances behind a load balancer, add PgBouncer if <code>instances &times; pool</code> approaches <code>max_connections</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Stage 4 &middot; Autoscaling + Read replicas / Queues</span><span class="lz-v">Autoscale stateless web/worker tiers for spiky traffic; offload reads to replicas and bursty writes to queues so the shared DB does not become the Amdahl wall.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; scaling app pods horizontally without checking PostgreSQL <code>max_connections</code>.</strong> Imagine each Express/Prisma pod opens a connection pool of <code>20</code> connections (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Lesson 8.4</a>) against a PostgreSQL instance with <code>max_connections = 100</code>. At 3 pods (60 connections) everything looks fine. During a traffic spike, autoscaling jumps to 8 pods &rarr; <code>8 &times; 20 = 160</code> connections &rarr; PostgreSQL rejects new connections with <code>FATAL: sorry, too many clients already</code>, turning a scaling action into a total outage! Always multiply <code>maxReplicas &times; poolSize</code> against DB capacity, or place PgBouncer in transaction pooling mode in front of PostgreSQL.</p></div>

<h3>3. Optimise code vs buy more hardware &mdash; measured with an engineering ROI table (Demo 3)</h3>

<p>Junior engineers tend to swing to one of two extremes: either "throw money at AWS immediately" without ever opening a profiler, or spend three weeks micro-optimising a route that gets 5 requests per minute. Senior engineers treat <strong>code optimisation vs buying hardware</strong> as an investment decision with a concrete <strong>payback period (break-even months)</strong>:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Measure baseline</span><span class="lz-d">Find current RPS per node and profile where CPU/DB time goes. Never guess how much a fix will save.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Measure fixed code</span><span class="lz-d">Prototype the fix (index, O(1) lookup, caching, removing redundant JSON clone) and measure new RPS per node.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Compute monthly savings</span><span class="lz-d">At your target peak RPS, subtract the monthly server bill after the fix from the bill before the fix.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Check payback time</span><span class="lz-d"><code>Payback (months) = Engineering cost / Monthly server savings</code>. Under 2&ndash;3 months &rarr; fix code; over 12+ months at low scale &rarr; buy the bigger box and ship features!</span></div>
</div>

<p>Let us run a real before-and-after benchmark on LabFlow&#39;s <code>/api/labs/availability</code> endpoint in <code>chay/perf-12-2-chi-phi/03-optimize-vs-buy.mjs</code> (Node 22+, port <code>19734</code>). The "before" handler contains three classic habits seen in real student and junior Express apps: (1) deep-cloning the full 800-lab array with <code>JSON.parse(JSON.stringify(LABS))</code> on every request, (2) compiling <code>new RegExp()</code> per request, and (3) joining 2,400 equipment items with a nested <code>O(N &times; M)</code> filter loop. We compare <strong>1 slow worker</strong> vs <strong>4 slow workers (buying 4&times; hardware)</strong> vs <strong>1 optimised worker</strong> (using pre-indexed <code>Map</code> lookups and pre-serialized JSON <code>Buffer</code>s), and then print the engineering break-even table assuming 8 engineer-hours &times; $35/hour = $280:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-12-2-chi-phi/03-optimize-vs-buy.mjs</span>
<span class="tok-comment">// Real comparison: "Buy 4 workers with old code" vs "Optimise code on 1 worker"</span>
<span class="tok-comment">// on LabFlow /api/labs/availability, plus engineering ROI / break-even table.</span>
<span class="tok-comment">// Runs on Node 22+, zero external packages. Port: 19734 (127.0.0.1).</span>
import cluster from 'node:cluster';
import http from 'node:http';
import { performance } from 'node:perf_hooks';

const PORT = 19734;
const MODE = process.env.MODE || 'slow';

const LABS = Array.from({ length: 800 }, (_, i) =&gt; ({
  id: i + 1,
  code: &#96;LAB-&#36;{String(i + 1).padStart(4, '0')}&#96;,
  building: ['Alpha', 'Beta', 'Gamma', 'Delta'][i % 4],
  seats: 20 + (i % 6) * 8,
  active: i % 5 !== 0,
}));
const EQUIPMENT = Array.from({ length: 2400 }, (_, i) =&gt; ({
  id: i + 1,
  labId: (i % 800) + 1,
  name: ['Oscilloscope', 'LogicAnalyzer', 'GPU-Node', 'SensorKit'][i % 4],
  ready: i % 4 !== 0,
}));

<span class="tok-comment">// Pre-built O(1) index and pre-serialized JSON Buffers for the optimised handler</span>
const EQUIP_BY_LAB = new Map();
for (const eq of EQUIPMENT) {
  if (!eq.ready) continue;
  const list = EQUIP_BY_LAB.get(eq.labId) || [];
  list.push(eq.name);
  EQUIP_BY_LAB.set(eq.labId, list);
}
const LABS_BY_BUILDING = new Map();
for (const lab of LABS) {
  if (!lab.active) continue;
  const enriched = { id: lab.id, code: lab.code, seats: lab.seats, equipment: EQUIP_BY_LAB.get(lab.id) || [] };
  const list = LABS_BY_BUILDING.get(lab.building) || [];
  list.push(enriched);
  LABS_BY_BUILDING.set(lab.building, list);
}
const PRE_SERIALIZED = new Map();
for (const [b, list] of LABS_BY_BUILDING.entries()) {
  const bySeats = [...list].sort((a, c) =&gt; c.seats - a.seats).slice(0, 20);
  PRE_SERIALIZED.set(b, Buffer.from(JSON.stringify({ building: b, total: list.length, top: bySeats })));
}

function handleSlow(building) {
  const labsCopy = JSON.parse(JSON.stringify(LABS));
  const re = new RegExp(&#96;^&#36;{building}&#36;&#96;, 'i');
  const filtered = labsCopy.filter((l) =&gt; l.active &amp;&amp; re.test(l.building));
  const enriched = filtered.map((l) =&gt; ({
    id: l.id,
    code: l.code,
    seats: l.seats,
    equipment: EQUIPMENT.filter((e) =&gt; e.labId === l.id &amp;&amp; e.ready).map((e) =&gt; e.name),
  }));
  enriched.sort((a, b) =&gt; b.seats - a.seats);
  return JSON.stringify({ building, total: enriched.length, top: enriched.slice(0, 20) });
}

function handleFast(building) {
  return PRE_SERIALIZED.get(building) || Buffer.from('{"building":"","total":0,"top":[]}');
}

if (!cluster.isPrimary) {
  const server = http.createServer((req, res) =&gt; {
    const b = req.url.endsWith('Beta') ? 'Beta' : req.url.endsWith('Gamma') ? 'Gamma' : req.url.endsWith('Delta') ? 'Delta' : 'Alpha';
    const payload = MODE === 'fast' ? handleFast(b) : handleSlow(b);
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(payload);
  });
  server.listen(PORT, '127.0.0.1', () =&gt; process.send?.('ready'));
  process.on('message', (msg) =&gt; { if (msg === 'stop') server.close(() =&gt; process.exit(0)); });
} else {
  const failsafe = setTimeout(() =&gt; {
    console.error('TIMEOUT: failsafe 18s');
    for (const w of Object.values(cluster.workers)) w?.kill('SIGKILL');
    process.exit(1);
  }, 18000);
  failsafe.unref();

  async function spawnWorkers(count, mode) {
    const list = [];
    for (let i = 0; i &lt; count; i++) {
      const w = cluster.fork({ MODE: mode });
      list.push(new Promise((resolve) =&gt; w.once('message', (m) =&gt; { if (m === 'ready') resolve(w); })));
    }
    return Promise.all(list);
  }

  async function stopWorkers(workers) {
    await Promise.all(
      workers.map((w) =&gt; new Promise((resolve) =&gt; {
        if (w.isDead()) return resolve();
        w.once('exit', resolve);
        w.send('stop');
        setTimeout(() =&gt; { if (!w.isDead()) w.kill('SIGKILL'); resolve(); }, 1500).unref();
      })),
    );
  }

  function pct(sorted, p) {
    return sorted[Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1)];
  }

  async function bench(durationMs = 1500, concurrency = 12) {
    const agent = new http.Agent({ keepAlive: true, maxSockets: concurrency });
    const buildings = ['Alpha', 'Beta', 'Gamma', 'Delta'];
    const lats = [];
    let firstErr = null;
    const t0 = performance.now();
    const endAt = t0 + durationMs;
    let seq = 0;

    async function loop() {
      while (performance.now() &lt; endAt) {
        const b = buildings[seq++ % 4];
        const s = performance.now();
        const ok = await new Promise((resolve) =&gt; {
          const req = http.get({ host: '127.0.0.1', port: PORT, path: &#96;/api/labs/availability?b=&#36;{b}&#96;, agent }, (res) =&gt; {
            res.resume();
            res.on('end', () =&gt; resolve(res.statusCode === 200));
          });
          req.on('error', (e) =&gt; { firstErr = firstErr || e.code || e.message; resolve(false); });
        });
        if (ok) lats.push(performance.now() - s);
      }
    }

    await Promise.all(Array.from({ length: concurrency }, () =&gt; loop()));
    const sec = (performance.now() - t0) / 1000;
    agent.destroy();
    if (lats.length === 0) throw new Error(&#96;0 successful requests (&#36;{firstErr})&#96;);
    lats.sort((a, b) =&gt; a - b);
    return { rps: lats.length / sec, p50: pct(lats, 50), p95: pct(lats, 95), total: lats.length };
  }

  try {
    console.log('=== DEMO 3: TOI UU CODE vs MUA THEM MAY (DO THAT + TINH HOAN VON ROI) ===');
    console.log('Mo hinh tai: DONG (c=12, 1.5s/pha) | Don gia tham chieu: $24/thang/worker | Cong ky su: 8 gio x $35/gio = $280');
    console.log('');

    const runs = [
      { label: '1. Mac dinh (1 worker, code O(N*M) + clone)', workers: 1, mode: 'slow' },
      { label: '2. Mua them may (4 worker, GIU code cu)', workers: 4, mode: 'slow' },
      { label: '3. Toi uu code (1 worker, Map O(1) + buffer)', workers: 1, mode: 'fast' },
    ];

    const results = [];
    for (const cfg of runs) {
      const ws = await spawnWorkers(cfg.workers, cfg.mode);
      await bench(300, 4);
      const r = await bench(1500, 12);
      results.push({ ...cfg, ...r });
      await stopWorkers(ws);
    }

    const NODE_USD = 24;
    const ENG_COST = 8 * 35;
    const SEC_MO = 30 * 24 * 3600;

    console.log('Phuong an                                    |      RPS | p50 (ms) | p95 (ms) | $/thang | $/1 trieu req');
    console.log('---------------------------------------------+----------+----------+----------+---------+--------------');
    for (const r of results) {
      const monthly = r.workers * NODE_USD;
      const per1M = monthly / ((r.rps * SEC_MO) / 1e6);
      console.log(&#96;&#36;{r.label.padEnd(44)} | &#36;{r.rps.toFixed(1).padStart(8)} | &#36;{r.p50.toFixed(2).padStart(8)} | &#36;{r.p95.toFixed(2).padStart(8)} | &#36;&#36;{monthly.toFixed(0).padStart(6)} | &#36;&#36;{per1M.toFixed(5).padStart(12)}&#96;);
    }

    const slowRpsPerNode = results[0].rps;
    const fastRpsPerNode = results[2].rps;
    const speedup = fastRpsPerNode / slowRpsPerNode;

    console.log('');
    console.log(&#96;=&gt; 1 worker SAU TOI UU nhanh gap &#36;{speedup.toFixed(1)}x so voi 1 worker code cu, va gap &#36;{(fastRpsPerNode / results[1].rps).toFixed(1)}x so voi 4 worker code cu!&#96;);
    console.log('');
    console.log('BANG HOAN VON (BREAK-EVEN): KHI NAO NEN SUA CODE, KHI NAO NEN MUA MAY? (Chi phi sua = $280)');
    console.log('Muc tai dinh can chiu | So node code cu | $/thang cu | So node code moi | $/thang moi | Tiet kiem/thang | Hoan von');
    console.log('----------------------+-----------------+------------+------------------+-------------+-----------------+---------');
    for (const targetPeak of [100, 500, 1500, 4000, 12000]) {
      const needOld = Math.max(1, Math.ceil(targetPeak / (slowRpsPerNode * 0.65)));
      const needNew = Math.max(1, Math.ceil(targetPeak / (fastRpsPerNode * 0.65)));
      const oldUsd = needOld * NODE_USD;
      const newUsd = needNew * NODE_USD;
      const save = oldUsd - newUsd;
      const payback = save &lt;= 0 ? 'Khong can' : &#96;&#36;{(ENG_COST / save).toFixed(1)} thang&#96;;
      console.log(&#96;&#36;{(targetPeak + ' RPS').padStart(21)} | &#36;{String(needOld).padStart(15)} | &#36;&#36;{oldUsd.toFixed(0).padStart(9)} | &#36;{String(needNew).padStart(16)} | &#36;&#36;{newUsd.toFixed(0).padStart(10)} | &#36;&#36;{save.toFixed(0).padStart(14)} | &#36;{payback.padStart(9)}&#96;);
    }
  } finally {
    clearTimeout(failsafe);
  }
}</code></pre>

<p>Real run output (measured on authoring machine: macOS arm64, Node 26.8.1, single run &mdash; your numbers will vary):</p>
<div class="out">=== DEMO 3: TOI UU CODE vs MUA THEM MAY (DO THAT + TINH HOAN VON ROI) ===
Mo hinh tai: DONG (c=12, 1.5s/pha) | Don gia tham chieu: $24/thang/worker | Cong ky su: 8 gio x $35/gio = $280

Phuong an                                    |      RPS | p50 (ms) | p95 (ms) | $/thang | $/1 trieu req
---------------------------------------------+----------+----------+----------+---------+--------------
1. Mac dinh (1 worker, code O(N*M) + clone)  |    790.9 |     9.89 |    27.73 | $    24 | $     0.01171
2. Mua them may (4 worker, GIU code cu)      |   4326.1 |     2.59 |     4.29 | $    96 | $     0.00856
3. Toi uu code (1 worker, Map O(1) + buffer) |  42267.4 |     0.24 |     0.47 | $    24 | $     0.00022

=&gt; 1 worker SAU TOI UU nhanh gap 53.4x so voi 1 worker code cu, va gap 9.8x so voi 4 worker code cu!

BANG HOAN VON (BREAK-EVEN): KHI NAO NEN SUA CODE, KHI NAO NEN MUA MAY? (Chi phi sua = $280)
Muc tai dinh can chiu | So node code cu | $/thang cu | So node code moi | $/thang moi | Tiet kiem/thang | Hoan von
----------------------+-----------------+------------+------------------+-------------+-----------------+---------
              100 RPS |               1 | $       24 |                1 | $        24 | $             0 | Khong can
              500 RPS |               1 | $       24 |                1 | $        24 | $             0 | Khong can
             1500 RPS |               3 | $       72 |                1 | $        24 | $            48 | 5.8 thang
             4000 RPS |               8 | $      192 |                1 | $        24 | $           168 | 1.7 thang
            12000 RPS |              24 | $      576 |                1 | $        24 | $           552 | 0.5 thang</div>

<div class="callout warn"><p><strong>Important caveat on <code>PRE_SERIALIZED</code>:</strong> pre-building JSON <code>Buffer</code>s once at server startup in <code>handleFast</code> illustrates the ceiling of a read cache with a short TTL or write-triggered invalidation (or rarely changing catalog data). On a real dynamic endpoint such as <code>/api/labs/availability</code> where students book and release rooms continuously, pre-caching once without a TTL or cache invalidation on writes would serve stale, incorrect availability &mdash; the real production optimisation for dynamic data is removing <code>JSON.parse(JSON.stringify)</code> and the <code>O(N &times; M)</code> loop, and relying on SQL indexes or per-request <code>Map</code> joins (adding Redis caching with TTL/invalidation only where brief staleness is acceptable).</p></div>

<p>Read the break-even table carefully &mdash; it teaches maturity that immediately stands out in interviews:</p>
<ul>
  <li><strong>At 100&ndash;500 RPS peak:</strong> Even the slow code fits comfortably inside a single $24 VPS (safe peak <code>790.9 &times; 0.65 = 514 RPS</code>). Spending 8 hours ($280) to optimise it saves <strong>$0/month</strong>. Do not optimise early; ship features instead!</li>
  <li><strong>At 1,500 RPS peak:</strong> The slow code needs 3 nodes ($72/month) while the optimised code needs 1 node ($24/month), saving $48/month &rarr; breaks even in <code>5.8 months</code>. Worth doing during a planned sprint, or buy hardware first if a launch is tomorrow and refactor next week.</li>
  <li><strong>At 4,000&ndash;12,000 RPS peak:</strong> Buying hardware would cost $192&ndash;$576/month every single month forever, whereas the 8-hour code fix pays back in <strong>1.7 months down to 0.5 months (two weeks)</strong> and drops p95 from <code>27.73 ms</code> to <code>0.47 ms</code>!</li>
</ul>

<p><strong>Real-world proof at scale &mdash; Discord (March 2023):</strong> On their engineering blog (<a href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">How Discord Stores Trillions of Messages</a>), Discord documented moving their message storage from <strong>177 Cassandra nodes</strong> in early 2022 to <strong>72 ScyllaDB nodes</strong> (May 2022) and introducing Rust data services with request coalescing (merging duplicate concurrent reads). They did not keep throwing more nodes at a garbage-collection-bound cluster: the architecture and code change shrank the fleet by more than half while slashing historical read p99 from <code>40&ndash;125 ms</code> down to <code>15 ms</code> and write p99 from <code>5&ndash;70 ms</code> down to <code>5 ms</code>.</p>

<h3>4. Autoscaling and thresholds: cold start, flapping, pre-scaling and hard caps (Demo 4)</h3>

<p>When your traffic has sharp daily valleys and peaks (like LabFlow registration at 07:00 or an e-commerce flash sale), keeping 10 servers running at 3 AM wastes money, while running 2 servers all day crashes at 07:00. <strong>Autoscaling</strong> (for example Kubernetes <strong>HPA &mdash; Horizontal Pod Autoscaler</strong>, which you will study in depth in <a href="/courses/kubernetes">Kubernetes</a> and <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-3-hpa">6.3 Horizontal Pod Autoscaler</a>, and operationally in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">Operating Systems at Scale &mdash; 2.3 Autoscaling that actually works</a>) adjusts replica counts automatically using live metrics.</p>

<p>Return to the ph&#7903; shop analogy: autoscaling is like calling in part-time staff whenever tables reach 65% full (not waiting until 95% full, because they need 20 minutes to commute to the shop = <em>cold start</em>), not sending them home the instant one table clears (= <em>stabilization window</em>), and always capping the maximum headcount you will call in (= <code>maxReplicas</code>) so a prank crowd forming a fake line cannot blow your payroll budget. Autoscaling looks magical on slides until you meet its four real-world physics constraints:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Signal</span><span class="lz-t">CPU vs RPS / Queue</span><span class="lz-d">CPU works for CPU-bound Node/Java APIs, but I/O-bound services waiting on DB or LLM stay at 15% CPU even while queues explode &mdash; use RPS, in-flight requests, or queue depth instead.</span></div>
<div class="lz-step"><span class="lz-k">2. Threshold</span><span class="lz-t">Target 60&ndash;70%, not 90%</span><span class="lz-d">A new replica needs <code>scrape interval + container pull/boot + JIT warmup</code> seconds to serve traffic. Setting target CPU at 65% gives existing pods breathing room to absorb traffic while new pods boot.</span></div>
<div class="lz-step"><span class="lz-k">3. Stabilization</span><span class="lz-t">Prevent flapping</span><span class="lz-d">Scale up fast, scale down slowly (e.g., <code>stabilizationWindowSeconds: 300</code>). Scaling down immediately on a brief dip causes thrashing (up-down-up-down) and drops warm caches.</span></div>
<div class="lz-step"><span class="lz-k">4. Guardrails</span><span class="lz-t">Pre-scale + maxReplicas</span><span class="lz-d">Reactive HPA cannot beat a 10-second 10&times; spike if cold start takes 35s &mdash; schedule pre-scaling before known events, and ALWAYS set <code>maxReplicas</code> to cap both DB connections and cloud bills.</span></div>
</div>

<p>The core Kubernetes HPA formula is simple: <code>desiredReplicas = ceil(currentReplicas &times; (currentMetricValue / desiredMetricValue))</code>. Let us simulate that exact feedback loop second-by-second in <code>chay/perf-12-2-chi-phi/04-autoscale-simulator.mjs</code> (Node 22+, pure deterministic calculation, no external packages) across two scenarios: (A) LabFlow opening registration with oscillating peak waves (<code>25 &rarr; 215 RPS</code>), and (B) a <code>900 RPS</code> bot flood testing whether missing a <code>maxReplicas</code> cap causes a runaway cloud bill:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-12-2-chi-phi/04-autoscale-simulator.mjs</span>
<span class="tok-comment">// Discrete-time Kubernetes HPA simulator (1s ticks, 15s sync period):</span>
<span class="tok-comment">//   Part A: LabFlow registration spike (25 -&gt; 215 RPS with 135&lt;-&gt;215 waves)</span>
<span class="tok-comment">//   Part B: 900 RPS bot spam ("Denial of Wallet") with vs without maxReplicas cap</span>
<span class="tok-comment">// Runs on Node 22+, zero external packages.</span>

const POD_CAPACITY_RPS = 45;
const POD_COST_PER_MIN = 0.002; <span class="tok-comment">// Reference: $0.12/hr/pod</span>

function registrationTraffic(sec) {
  if (sec &lt; 30) return 25;
  if (sec &lt; 45) return Math.round(25 + ((sec - 30) / 15) * 185);
  if (sec &lt; 210) return (sec - 45) % 30 &lt; 15 ? 215 : 135;
  if (sec &lt; 235) return Math.round(175 - ((sec - 210) / 25) * 145);
  return 30;
}

function botAttackTraffic(sec) {
  if (sec &lt; 30) return 25;
  if (sec &lt; 270) return 900;
  return 25;
}

function simulateHpa({
  name, trafficFn, durationSec = 300, minReplicas = 2, maxReplicas = 10,
  targetCpuPct = 65, coldStartSec = 35, stabilizationDownSec = 60,
  preScaleAtSec = null, preScaleMin = null,
}) {
  let readyReplicas = minReplicas;
  const startingQueue = [];
  const desiredHistory = [];
  let totalReqs = 0, droppedReqs = 0, sloBadSec = 0;
  let scaleUpCount = 0, scaleDownCount = 0, podSeconds = 0, peakPods = minReplicas;

  for (let sec = 0; sec &lt; durationSec; sec++) {
    while (startingQueue.length &amp;&amp; startingQueue[0] &lt;= sec) {
      startingQueue.shift();
      readyReplicas++;
    }
    const rps = trafficFn(sec);
    const activeMin = preScaleAtSec !== null &amp;&amp; sec &gt;= preScaleAtSec &amp;&amp; sec &lt; 215 ? preScaleMin : minReplicas;
    const totalPodsBilled = readyReplicas + startingQueue.length;
    podSeconds += totalPodsBilled;
    if (totalPodsBilled &gt; peakPods) peakPods = totalPodsBilled;

    const capacity = readyReplicas * POD_CAPACITY_RPS;
    totalReqs += rps;
    if (rps &gt; capacity) {
      droppedReqs += rps - capacity;
      sloBadSec++;
    } else if (rps / capacity &gt; 0.85) {
      sloBadSec++;
    }

    const currentCpuPct = Math.min(100, (rps / Math.max(1, capacity)) * 100);
    let rawDesired = Math.ceil(readyReplicas * (currentCpuPct / targetCpuPct));
    rawDesired = Math.max(activeMin, Math.min(maxReplicas, rawDesired));
    desiredHistory.push(rawDesired);
    if (desiredHistory.length &gt; Math.max(1, stabilizationDownSec)) desiredHistory.shift();

    const stabilizedDesired =
      rawDesired &lt; totalPodsBilled &amp;&amp; stabilizationDownSec &gt; 0
        ? Math.max(...desiredHistory)
        : rawDesired;
    const targetTotal = Math.max(activeMin, Math.min(maxReplicas, stabilizedDesired));

    if (sec % 15 === 0 &amp;&amp; targetTotal !== totalPodsBilled) {
      if (targetTotal &gt; totalPodsBilled) {
        for (let k = 0; k &lt; targetTotal - totalPodsBilled; k++) startingQueue.push(sec + coldStartSec);
        scaleUpCount++;
      } else {
        let rem = totalPodsBilled - targetTotal;
        while (rem &gt; 0 &amp;&amp; startingQueue.length &gt; 0) { startingQueue.pop(); rem--; }
        readyReplicas = Math.max(activeMin, readyReplicas - rem);
        scaleDownCount++;
      }
    }
  }

  return {
    name, peakPods, flips: &#96;&#36;{scaleUpCount}/&#36;{scaleDownCount}&#96;, sloBadSec,
    dropPct: (droppedReqs / totalReqs) * 100,
    podMinutes: podSeconds / 60,
    costUsd: (podSeconds / 60) * POD_COST_PER_MIN,
  };
}

console.log('=== DEMO 4: MO PHONG AUTOSCALE (NGUONG, COLD START, FLAPPING &amp; DENIAL OF WALLET) ===');
console.log(&#96;1 pod chiu toi da &#36;{POD_CAPACITY_RPS} RPS | Chu ky HPA: 15s | Don gia tham chieu: &#36;&#36;{(POD_COST_PER_MIN * 60).toFixed(2)}/gio/pod | Cua so: 300s&#96;);
console.log('');
console.log('PHAN A — DOT MO DANG KY LABFLOW (25 -&gt; 215 RPS, dao dong song 135&lt;-&gt;215 RPS):');
console.log('Chinh sach HPA                                 | Peak | Len/Xuong | Giay hong SLO | Rot (%) | Pod-phut');
console.log('-----------------------------------------------+------+-----------+---------------+---------+---------');

const policiesA = [
  simulateHpa({ name: '1. Ngay tho (CPU 85%, cold 45s, stabDown 0s)', trafficFn: registrationTraffic, targetCpuPct: 85, coldStartSec: 45, stabilizationDownSec: 0, maxReplicas: 10 }),
  simulateHpa({ name: '2. Tinh chinh (CPU 65%, cold 20s, stabDown 90s)', trafficFn: registrationTraffic, targetCpuPct: 65, coldStartSec: 20, stabilizationDownSec: 90, maxReplicas: 10 }),
  simulateHpa({ name: '3. Pre-scale truoc gio G (min=7 @ t=10s) + HPA', trafficFn: registrationTraffic, targetCpuPct: 65, coldStartSec: 20, stabilizationDownSec: 90, maxReplicas: 10, preScaleAtSec: 10, preScaleMin: 7 }),
];
for (const p of policiesA) {
  console.log(&#96;&#36;{p.name.padEnd(46)} | &#36;{String(p.peakPods).padStart(4)} | &#36;{p.flips.padStart(9)} | &#36;{String(p.sloBadSec).padStart(13)} | &#36;{p.dropPct.toFixed(2).padStart(7)} | &#36;{p.podMinutes.toFixed(1).padStart(8)}&#96;);
}

console.log('');
console.log('PHAN B — DOT BOT SPAM 900 RPS (TAN CONG "DENIAL OF WALLET" 4 PHUT):');
console.log('Chinh sach tran maxReplicas                    | Peak | Pod-phut | Chi phi 5p | Uoc tinh neu keo 24h');
console.log('-----------------------------------------------+------+----------+------------+---------------------');

const policiesB = [
  simulateHpa({ name: '4. QUEN dat tran (maxReplicas = 100)', trafficFn: botAttackTraffic, targetCpuPct: 65, coldStartSec: 20, stabilizationDownSec: 90, maxReplicas: 100 }),
  simulateHpa({ name: '5. Co tran cung (maxReplicas = 8) + edge limit', trafficFn: botAttackTraffic, targetCpuPct: 65, coldStartSec: 20, stabilizationDownSec: 90, maxReplicas: 8 }),
];
for (const p of policiesB) {
  const est24h = p.costUsd * (24 * 60 / 5);
  console.log(&#96;&#36;{p.name.padEnd(46)} | &#36;{String(p.peakPods).padStart(4)} | &#36;{p.podMinutes.toFixed(1).padStart(8)} | &#36;&#36;{p.costUsd.toFixed(4).padStart(9)} | &#36;&#36;{est24h.toFixed(2).padStart(19)}&#96;);
}
console.log(&#96;=&gt; Dat tran maxReplicas=8 cat giam &#36;{(policiesB[0].podMinutes / policiesB[1].podMinutes).toFixed(1)}x luong pod bi bot ep mo khi chua kip bat WAF.&#96;);</code></pre>

<p>Real run output (measured on authoring machine: macOS arm64, Node 26.8.1, deterministic simulation from the stated assumptions):</p>
<div class="out">=== DEMO 4: MO PHONG AUTOSCALE (NGUONG, COLD START, FLAPPING &amp; DENIAL OF WALLET) ===
1 pod chiu toi da 45 RPS | Chu ky HPA: 15s | Don gia tham chieu: $0.12/gio/pod | Cua so: 300s

PHAN A — DOT MO DANG KY LABFLOW (25 -&gt; 215 RPS, dao dong song 135&lt;-&gt;215 RPS):
Chinh sach HPA                                 | Peak | Len/Xuong | Giay hong SLO | Rot (%) | Pod-phut
-----------------------------------------------+------+-----------+---------------+---------+---------
1. Ngay tho (CPU 85%, cold 45s, stabDown 0s)   |    5 |       5/4 |           149 |   21.18 |     16.5
2. Tinh chinh (CPU 65%, cold 20s, stabDown 90s) |    8 |       3/0 |            45 |    8.63 |     32.9
3. Pre-scale truoc gio G (min=7 @ t=10s) + HPA |    8 |       2/0 |             0 |    0.00 |     37.9

PHAN B — DOT BOT SPAM 900 RPS (TAN CONG "DENIAL OF WALLET" 4 PHUT):
Chinh sach tran maxReplicas                    | Peak | Pod-phut | Chi phi 5p | Uoc tinh neu keo 24h
-----------------------------------------------+------+----------+------------+---------------------
4. QUEN dat tran (maxReplicas = 100)           |   31 |     95.5 | $   0.1910 | $              55.02
5. Co tran cung (maxReplicas = 8) + edge limit |    8 |     34.4 | $   0.0688 | $              19.81
=&gt; Dat tran maxReplicas=8 cat giam 2.8x luong pod bi bot ep mo khi chua kip bat WAF.</div>

<p>Look at how clearly every autoscaling parameter shows up in the numbers:</p>
<ul>
  <li><strong>Naive policy (#1):</strong> High target CPU (85%) + 45s cold start + 0s scale-down stabilization flaps up <code>5</code> times and down <code>4</code> times during the wave, violates SLO for <code>149/300</code> seconds, and drops <code>21.18%</code> of student registration requests.</li>
  <li><strong>Tuned reactive HPA (#2):</strong> Lowering target CPU to 65%, trimming image boot to 20s, and adding a 90s scale-down stabilization window kills flapping completely (<code>3/0</code>) and cuts dropped requests to <code>8.63%</code> &mdash; yet <em>still</em> loses 45 seconds during the initial 15-second flash ramp because physics prevents a 20s pod from booting before a 15s spike lands!</li>
  <li><strong>Pre-scaling + HPA (#3):</strong> Raising <code>minReplicas</code> ahead of the announced 07:00 registration window achieves <strong>0 seconds of SLO violation and 0.00% dropped requests</strong> for only 5 extra pod-minutes (<code>37.9 vs 32.9</code>).</li>
</ul>

<p>Here is how those exact guardrails translate into a real Kubernetes <code>HorizontalPodAutoscaler</code> (<code>autoscaling/v2</code>) manifest <em>(illustrative YAML &mdash; not executed on the authoring machine because Kubernetes is not installed here; the control-loop behavior was verified in Demo 4 above, and you will deploy real HPA clusters in <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-3-hpa">Kubernetes &mdash; 6.3 Horizontal Pod Autoscaler</a>)</em>:</p>

<pre><code class="language-yaml"><span class="tok-comment"># k8s/labflow-api-hpa.yaml (illustrative — requires a Kubernetes cluster with metrics-server)</span>
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: labflow-api-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: labflow-api
  minReplicas: 2
  maxReplicas: 8                  <span class="tok-comment"># Hard cost &amp; DB-connection circuit breaker (8 pods * 10 pool = 80 &lt; max_connections)</span>
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 65  <span class="tok-comment"># Leave 35% headroom to absorb load during pod cold start</span>
  behavior:
    scaleUp:
      stabilizationWindowSeconds: 0
      policies:
        - type: Percent
          value: 100              <span class="tok-comment"># Scale up aggressively (up to 2x per 30s)</span>
          periodSeconds: 30
    scaleDown:
      stabilizationWindowSeconds: 300  <span class="tok-comment"># Hold pods 5 min after traffic dips to prevent flapping</span>
      policies:
        - type: Pods
          value: 1
          periodSeconds: 60</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; assuming autoscaling alone protects you from flash sales or DDoS.</strong> Two silent disasters happen every month: (1) a 10&times; spike arrives in 5 seconds (FPTU course registration or a viral TikTok link) while pods take 40 seconds to pull, boot, and warm up &mdash; existing pods OOM-crash before new pods become Ready; (2) bots hammer an expensive endpoint and an uncapped autoscaler dutifully spins up 30+ pods to serve the attacker, turning an outage into a five-figure invoice. Always pair autoscaling with scheduled pre-scaling for known events, hard <code>maxReplicas</code> limits, and edge rate limiting / WAF at Cloudflare (you will study this defense deeply in <a href="/courses/ddos-protection/learn?lessonSlug=ddos-11-1-autoscale">DDoS Protection &mdash; 11.1 Autoscaling against DDoS: rescue or invoice?</a>).</p></div>

<h3>5. &ldquo;What if&hellip;?&rdquo; scenarios, real incidents, and the attacker&#39;s angle</h3>

<ul>
  <li><strong>What if your API is I/O-bound (waiting on PostgreSQL or an LLM gateway) and you autoscale on CPU 65%?</strong> Your pods sit at 18% CPU while 400 requests pile up waiting on database locks or upstream sockets, so the HPA never adds a single replica &mdash; or worse, if you autoscale on in-flight requests without fixing the DB lock, new pods pile more connections onto PostgreSQL and make latency worse (just like Demo 2 Part B). Match the scaling signal to the real bottleneck: CPU for CPU-bound work, RPS/queue depth for stateless I/O, and caching/read-replicas/queues when the database is the bottleneck.</li>
  <li><strong>What if you upgrade from a $24 VPS to a $48 VPS (2&times; vCPUs) running a single-threaded Node.js Express process?</strong> One Node.js event loop uses at most <strong>one CPU core</strong> for JavaScript execution. Doubling vCPUs on a VPS gives you zero extra JS throughput unless you run multiple workers (via <code>node:cluster</code>, PM2 cluster mode, or multiple Docker containers behind nginx) or your extra cores go to PostgreSQL/Redis sharing the same box!</li>
  <li><strong>What if your team migrates to Kubernetes too early "to get autoscaling"?</strong> Remember <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-3-paas-vps-kubernetes">Deploy VPS &mdash; 14.3 Choosing VPS, PaaS, serverless or Kubernetes</a> and <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-2-chi-phi">Kubernetes &mdash; 10.2 Real cost of running Kubernetes</a> (in progress): control-plane fees, load balancers, NAT gateways, and ops time have a high fixed floor. For a small steady workload, one well-tuned VPS + Cloudflare R2/CDN beats a managed K8s cluster on cost per 1,000 requests by a wide margin.</li>
</ul>

<p><strong>Real incident &mdash; AWS us-east-1 (December 7, 2021):</strong> In its official summary (<a href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">Summary of the AWS Service Event in the Northern Virginia Region</a>), AWS reported that an <strong>automated activity to scale capacity</strong> of one of the services hosted in the main AWS network triggered an unexpected behavior from a large number of clients inside the internal network, surging connection activity and overwhelming network devices connecting the internal and main networks. The lesson for every scaling plan: scaling one tier up is never isolated &mdash; always verify what happens to downstream connection pools, load balancers, caches, and internal networks when replica count suddenly jumps.</p>

<p><strong>The attacker&#39;s angle &mdash; Economic Denial of Sustainability (EDoS / &ldquo;Denial of Wallet&rdquo;):</strong> Traditional DDoS tries to knock a server offline; on cloud platforms with autoscaling or pay-per-request serverless functions, an attacker can instead send bursts of cache-busting queries (e.g., random query strings <code>?q=abc123</code> bypassing CDN cache, or slow search/PDF-export routes) that stay below simple crash thresholds yet force autoscaling to open dozens of instances. Demo 4 Part B showed <code>maxReplicas = 100</code> spinning up <code>31</code> pods (<code>2.8&times;</code> the pod-minutes of a capped cluster) in just four minutes of 900 RPS spam. <strong>How to defend:</strong> (1) put Cloudflare WAF and per-IP rate limiting at the edge before traffic reaches your origin; (2) strip unknown query parameters in CDN cache rules so attackers cannot bypass cache (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Lesson 9.3</a>); (3) set strict <code>maxReplicas</code> caps everywhere &mdash; just like cuongthai.com&#39;s two-tier daily budget caps on its AI gateway (soft cap stops background jobs, hard cap stops everything); and (4) configure cloud billing anomaly alerts by the hour, not end-of-month.</p>

<h3>How companies do this in production</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Unit-cost dashboards alongside RED metrics</div><div class="lz-nsub">FinOps and SRE teams track <code>$/1M requests</code> (or <code>$/1,000 orders</code>) per microservice every week next to p95 latency, catching silent regressions when a bad deploy doubles CPU per request and forces HPA to run twice as many pods (you will study this in depth in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-4-chi-phi">Operating Systems at Scale &mdash; 2.4 Cost per user</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">One-page ROI proposal before big refactors</div><div class="lz-nsub">Before spending two sprints rewriting a service, engineers attach benchmark numbers: current fleet bill, measured RPS gain from prototype, engineering weeks needed, and payback period in months.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Scheduled pre-scaling runbooks for peak events</div><div class="lz-nsub">Before major campaigns (flash sales, university enrolment, holiday sales), teams raise <code>minReplicas</code> 30&ndash;60 minutes early, verify DB <code>max_connections</code> against <code>maxReplicas &times; poolSize</code>, and confirm CDN cache hit ratios.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Hard caps + load shedding over infinite scaling</div><div class="lz-nsub">Every autoscaler has a reviewed <code>maxReplicas</code> ceiling and billing alarm. Above that ceiling, the system sheds non-critical traffic cleanly (HTTP 429/503 or queue deferral) rather than melting PostgreSQL or burning the quarterly budget.</div></div></div>
</div>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] When your Express + PostgreSQL VPS starts getting slow, should you upgrade to a bigger VPS (scale up) or add a second VPS (scale out)?</strong>
    <br><em>Model answer:</em> First measure where the bottleneck actually is (CPU, memory, disk, or slow SQL). If the issue is a missing index or N+1 query, fix code first. If hardware is genuinely saturated, vertical scaling is usually the fastest, cheapest first step for a small app because it needs zero stateless refactoring &mdash; just remember Node.js needs multiple workers (e.g., <code>node:cluster</code>) to use extra CPU cores. Move to horizontal scaling once you need high availability (no single point of failure), hit vertical hardware limits, or have spiky traffic that benefits from autoscaling.
    <br><em>Follow-up &ldquo;why&rdquo;:</em> What breaks first in a student Express app if you naively put two instances behind nginx? (In-memory sessions/rate limits, local uploaded files, cron jobs running twice, and doubled DB connections.)
    <br><em>Common mistake:</em> Saying "always scale horizontally because it&#39;s more modern" without mentioning state, shared DB locks, or ops complexity.</li>
  <li><strong>[1&ndash;2 years] We doubled our Kubernetes pods from 4 to 8 during peak load, yet API RPS barely moved and p95 stayed bad. Why, and what did that do to our cost?</strong>
    <br><em>Model answer:</em> That is a textbook shared downstream bottleneck (Amdahl&#39;s Law): the bottleneck is not app CPU, it is a shared resource such as PostgreSQL row locks, slow unindexed queries, a saturated DB CPU, an external API rate limit, or an exhausted connection pool. Doubling pods doubled compute cost per request while delivering near-zero extra throughput &mdash; and risked exhausting PostgreSQL <code>max_connections</code>. I would check DB active waits (<code>pg_stat_activity</code>, <code>pg_locks</code>), pool wait times, and app CPU utilization before scaling pods again.
    <br><em>Follow-up &ldquo;why&rdquo;:</em> How do you calculate a safe <code>maxReplicas</code> given PostgreSQL <code>max_connections</code>? (<code>maxReplicas &times; pool_per_pod + reserve &lt; max_connections</code>, or add PgBouncer in transaction pooling mode.)
    <br><em>Common mistake:</em> Suggesting "increase HPA target CPU" or "add even more pods" without checking downstream bottlenecks.</li>
  <li><strong>[1&ndash;2 years] A senior dev wants two weeks to optimise a service that runs on three $40/month cloud instances. How do you decide whether to optimise code or just buy machines?</strong>
    <br><em>Model answer:</em> Measure first, then run break-even ROI math. Even if optimising eliminated 2 of the 3 instances, it saves $80/month &mdash; whereas two weeks of senior engineering time costs thousands of dollars, so payback takes years. Unless latency violates user SLOs or traffic is projected to grow 10&times; soon (turning $80/month into $800+/month), buying machines wins today. Conversely, if a 1-day index or O(1) fix cuts a $600/month fleet in half, payback is under a month and optimising wins easily.
    <br><em>Follow-up &ldquo;why&rdquo;:</em> Besides monthly server cost, when is code optimisation still mandatory even if payback on hardware looks slow? (When single-request p99 latency breaks UX/SLO &mdash; adding more horizontal replicas cannot make a single slow 2-second sequential query finish faster.)
    <br><em>Common mistake:</em> Answering purely emotionally ("good engineers always optimise code") instead of balancing engineering cost, server bill, and SLOs.</li>
  <li><strong>[3+ years] Our Kubernetes HPA scales at 80% CPU, yet every morning at 09:00 flash traffic causes 5xx spikes for 60 seconds, and afterward pods keep scaling up and down every few minutes. How do you fix both?</strong>
    <br><em>Model answer:</em> Two distinct HPA issues: (1) 80% CPU leaves too little headroom during the 30&ndash;60s detection + pod startup + JIT warmup window, so incoming burst requests saturate existing pods before new pods turn Ready. Fix by lowering target utilization to ~60&ndash;65%, cutting container cold-start time, and adding scheduled pre-scaling before the predictable 09:00 wave. (2) Rapid up/down oscillation is flapping caused by an aggressive or missing scale-down stabilization window; add <code>behavior.scaleDown.stabilizationWindowSeconds</code> (e.g., 300s) and limit scale-down step rate. Finally, enforce a reviewed <code>maxReplicas</code> cap and edge rate limiting to guard against Denial of Wallet.
    <br><em>Follow-up &ldquo;why&rdquo;:</em> What if the service is I/O-bound and CPU never hits 65% even when p95 is 2 seconds? (Switch HPA to custom metrics such as RPS per pod, active in-flight requests, or queue lag &mdash; after confirming the downstream DB can handle more replicas.)
    <br><em>Common mistake:</em> Lowering <code>stabilizationWindowSeconds</code> to zero thinking "faster scale-down saves money", which actually triggers continuous flapping and cold-cache latency spikes.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run <code>node chay/perf-12-2-chi-phi/01-cost-per-1k-req.mjs</code> as-is, then run it again with a steeper traffic curve and higher VPS price: <code>VPS_MONTHLY_USD=48 PEAK_TO_AVG=6 node chay/perf-12-2-chi-phi/01-cost-per-1k-req.mjs</code>. Record how much <code>$/1.000 req</code> changes between row #1 (100% SLO ceiling illusion) and row #3 (real traffic shape).</li>
  <li>Run <code>node chay/perf-12-2-chi-phi/02-vertical-vs-horizontal.mjs</code> and compare the <code>Hieu suat</code> (scaling efficiency) and <code>$/1 trieu req</code> columns between Part A (<code>/api/schedule/score</code>) and Part B (<code>/api/bookings/confirm</code>). Explain in two sentences why 4 workers cost almost 4&times; more per request in Part B.</li>
  <li>Run <code>node chay/perf-12-2-chi-phi/03-optimize-vs-buy.mjs</code> and locate the exact peak RPS tier in the break-even table where engineering payback drops below 2 months.</li>
  <li>Open <code>chay/perf-12-2-chi-phi/04-autoscale-simulator.mjs</code>, temporarily change Policy #2&#39;s <code>coldStartSec</code> from <code>20</code> to <code>5</code> (simulating a slim, fast-booting image) and Policy #4&#39;s <code>maxReplicas</code> from <code>100</code> to <code>12</code>, re-run, and note how fast cold-start cuts <code>Rot (%)</code> and how the cap limits the 24-hour attack bill. Revert your edits afterward.</li>
</ol>
<p><strong>Done when:</strong> All four scripts exit with code <code>0</code> and <code>0%</code> unexpected socket errors, you can quote your machine&#39;s measured multiplier between ceiling cost and real <code>PEAK_TO_AVG=6</code> cost from Demo 1, and you have written a 4-line scaling recommendation for your own capstone API (from <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Lesson 12.1</a>) ready for <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-6-lab">Lab 12</a>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Cost per 1,000 requests</span><span class="v">Monthly infrastructure spend divided by actual monthly requests served (in thousands), accounting for headroom and off-peak idle hours.</span></div>
  <div class="kv"><span class="k">Vertical scaling (Scale up)</span><span class="v">Moving a service to a bigger server with more CPU/RAM &mdash; simple and fast, but bounded by hardware limits and single-node risk.</span></div>
  <div class="kv"><span class="k">Horizontal scaling (Scale out)</span><span class="v">Running multiple stateless instances behind a load balancer for higher aggregate throughput and fault tolerance.</span></div>
  <div class="kv"><span class="k">Amdahl&#39;s Law (shared bottleneck)</span><span class="v">Speedup from adding parallel workers is capped by the serialized portion of work (such as a single database lock).</span></div>
  <div class="kv"><span class="k">Payback period (Break-even)</span><span class="v">Engineering cost of an optimisation divided by monthly infrastructure savings &mdash; guides when to fix code vs buy hardware.</span></div>
  <div class="kv"><span class="k">HPA (Horizontal Pod Autoscaler)</span><span class="v">Kubernetes controller that adjusts pod replica counts automatically based on observed CPU, memory, or custom traffic metrics.</span></div>
  <div class="kv"><span class="k">Flapping (Thrashing)</span><span class="v">Rapidly scaling replicas up and down on noisy traffic dips; prevented with a scale-down <code>stabilizationWindowSeconds</code>.</span></div>
  <div class="kv"><span class="k">Denial of Wallet (EDoS)</span><span class="v">Attack pattern that abuses uncapped autoscaling or pay-per-use endpoints to inflate a victim&#39;s cloud bill rather than crashing the site.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Always compute <strong>cost per 1,000 requests</strong> from open-model SLO-compliant RPS at <strong>65% target utilization</strong> (leaving 35% headroom) and your real <strong>Peak/Average traffic ratio</strong> &mdash; Demo 1 proved real unit cost is <code>6.15&times;</code> higher than the 100% benchmark illusion.</li>
  <li><strong>Vertical scaling</strong> is the cleanest first move for small apps and single-primary databases; <strong>horizontal scaling</strong> shines on stateless CPU-bound tiers (Demo 2 Part A: <code>3.91&times;</code> speedup at 98% efficiency) but wastes nearly <code>4&times;</code> the money if a shared DB lock is the real bottleneck (Part B: <code>1.01&times;</code> speedup, <code>3.97&times;</code> unit cost).</li>
  <li>Decide between <strong>optimising code and buying hardware</strong> with a measured before/after benchmark and break-even payback months: at high peak load a single O(1) fix beats 4&times; hardware by nearly <code>10&times;</code> and pays back in weeks (Demo 3), while at tiny MVP load buying a $24 box beats premature optimisation.</li>
  <li>Tune <strong>autoscaling</strong> around physics: choose the right signal (CPU vs RPS/queue), keep target utilization around <code>60&ndash;70%</code> to cover cold-start lag, add a scale-down stabilization window to stop flapping, and use scheduled <strong>pre-scaling</strong> before known flash spikes (Demo 4).</li>
  <li>Never deploy an uncapped autoscaler: set a hard <code>maxReplicas</code> ceiling aligned with PostgreSQL <code>max_connections</code> and pair it with edge rate limiting / WAF to defeat Denial of Wallet attacks.</li>
  <li>Next in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">Lesson 12.3</a>, you will lock in these efficiency gains with automated performance regression tests in CI so a single bad commit never doubles your cost per request again.</li>
</ul>

<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering &mdash; How Discord Stores Trillions of Messages (2023)</span><span class="lc-sub">Real production case study of shrinking 177 Cassandra nodes to 72 ScyllaDB nodes plus Rust request coalescing while slashing p99 latency.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">AWS Post-Event Summary &mdash; us-east-1 Incident (Dec 7, 2021)</span><span class="lc-sub">Official incident report illustrating how an automated capacity-scaling activity triggered unexpected downstream network congestion.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected &mdash; Reliability Pillar</span><span class="lc-sub">Official guidance on adapting to changes in demand, scaling horizontally vs vertically, and protecting shared dependencies.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book &mdash; Monitoring Distributed Systems</span><span class="lc-sub">How saturation, latency, traffic, and errors form the signals that drive safe capacity planning and autoscaling decisions.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation (node:cluster &amp; node:http)</span><span class="lc-sub">Reference for running multi-worker HTTP processes across multiple CPU cores on a single vertically scaled host.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.2 · Hoạch định dung lượng &amp; kỹ thuật chi phí</span>
<h2>Chi phí mỗi request và các lựa chọn mở rộng: đo để biết khi nào sửa code, nâng máy hay bật autoscale</h2>
<p class="lead">Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Bài 12.1</a>, bạn đã đổi kết quả breakpoint test (kiểm thử tìm điểm gãy) thành RPS (số request mỗi giây) bền vững ở mức dùng mục tiêu 60&ndash;70% (chừa 30&ndash;40% headroom &mdash; khoảng trống an toàn). Bài này gắn thẳng thẻ giá bằng tiền thật vào các con số đo đó: cách tính chi phí thực tế trên mỗi 1.000 request từ đường cong tải đo được, khi nào mở rộng dọc (scale up) thắng mở rộng ngang (scale out) và khi nào thêm máy chỉ đốt tiền vào cơ sở dữ liệu dùng chung, cách chứng minh tối ưu code hay mua máy bằng bảng hoàn vốn, cùng cách đặt ngưỡng tự động co giãn (autoscale) để không rớt request lúc khởi động nguội, không giật cục lên xuống và không nổ hoá đơn.</p>

<h3>1. Từ RPS bền vững đo được tới chi phí thực tế trên 1.000 request (Demo 1)</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">System Design &mdash; 1.3 Mô hình chi phí: VPS, cloud và dịch vụ managed</a>: năm tầng của một hoá đơn thật (tiền máy, lưu trữ, băng thông ra &mdash; egress giữa S3 với Cloudflare R2 và NAT Gateway, vòng lặp token LLM và giờ công vận hành) cùng Tổng chi phí sở hữu (TCO) theo quy mô 1k&ndash;1M MAU. Bài này đi sâu từ góc đo tải thực hành: tính <strong>chi phí trên mỗi 1.000 request trực tiếp từ thông lượng đạt SLO đo thật</strong>, rồi dùng số đo để quyết định giữa sửa code, nâng VPS, nhân bản máy hay bật autoscale.</p></div>

<p>Hãy nghĩ về một quán phở giờ trưa đang muốn biết tiền thuê mặt bằng nằm trong mỗi bát phở là bao nhiêu. Quán trả 1.200 USD/tháng và giờ cao điểm trưa bếp nấu tối đa được 60 bát/giờ. Nếu ông chủ tính ngây thơ lấy 60 bát &times; 12 giờ &times; 30 ngày = 21.600 bát/tháng thì tưởng tiền mặt bằng chỉ là 0,055 USD/bát. Ngoài đời thật, bếp không thể chạy 100% công suất suốt ngày mà khách không phải chờ 40 phút, và tới 3 giờ chiều cả tiếng chỉ có 10 khách ghé ăn. Vì bạn vẫn phải trả tiền thuê mặt bằng 24/7 cho một căn bếp cỡ phục vụ giờ trưa 12:00, tiền mặt bằng thực tế chia lên từng bát phở bán ra dễ dàng đắt gấp 4 đến 6 lần phép nhân giờ cao điểm.</p>

<p>Máy chủ backend tuân theo đúng phép toán đó. Giả sử bạn đo một API thấy đạt 350 RPS ở p95 &le; 50 ms, rồi lấy tiền thuê VPS 24 USD/tháng chia cho 350 RPS &times; 2.592.000 giây/tháng. Bạn nhận ra một con số rẻ đến khó tin &mdash; và nó hoàn toàn là ảo giác. Muốn có đơn giá thật trên 1.000 request, con số đo phải đi qua hai bộ lọc thực tế:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đo trần đạt SLO</span><span class="lz-d">Chạy tải theo mô hình mở để tìm RPS cao nhất mà độ trễ p95 và tỉ lệ lỗi vẫn đạt SLO (mục tiêu mức dịch vụ), không lấy RPS trước lúc sập.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Mức dùng mục tiêu 65%</span><span class="lz-d">Chốt tải đỉnh an toàn ở mức dùng mục tiêu 60&ndash;70% trần SLO (chừa 30&ndash;40% headroom, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Bài 12.1</a>) để dao động nhỏ không đẩy máy qua "đầu gối" đường cong độ trễ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chia hệ số Đỉnh/Trung bình</span><span class="lz-d">Web đông lúc trưa/tối và vắng lúc 3 giờ sáng. Nếu tỉ lệ Đỉnh/Trung bình (Peak/Average) là 4&times;, máy cố định cỡ giờ đỉnh thực chất chỉ chạy trung bình 25% tải đỉnh cả tháng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Tính USD / 1.000 req</span><span class="lz-d">Lấy tổng chi phí hạ tầng cả tháng chia cho số nghìn (hoặc triệu) request phục vụ thật. Lúc này mới so công bằng được giữa VPS cố định và cloud autoscale.</span></div>
</div>

<p>Ta đo thật trên một API tìm kiếm phòng lab của LabFlow (<code>/api/labs/search</code>) bằng <strong>mô hình tải mở (open workload model)</strong>: script tách máy chủ HTTP sang một luồng riêng (<code>node:worker_threads</code>) để tác vụ CPU đồng bộ (<code>pbkdf2Sync</code>) không dùng chung event loop hay CPU với bộ phát tải (đúng nguyên tắc cô lập bộ phát tải ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-5-coordinated-omission">Bài 1.5</a>), đồng thời tính độ trễ mỗi request từ thời điểm đến theo lịch <code>due</code> để không bỏ sót độ trễ hàng đợi do coordinated omission (bỏ sót đồng bộ). Lưu và chạy <code>chay/perf-12-2-chi-phi/01-cost-per-1k-req.mjs</code> (Node 22+, không gói ngoài, cổng <code>19731</code> trên <code>127.0.0.1</code>). Mọi đơn giá máy chủ trong mã đều là đơn giá giả định tham chiếu &mdash; bạn thay bằng giá thật của mình qua biến môi trường <code>VPS_MONTHLY_USD</code>, <code>CLOUD_HOURLY_USD</code> và <code>PEAK_TO_AVG</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-12-2-chi-phi/01-cost-per-1k-req.mjs</span>
<span class="tok-comment">// Do RPS ben vung dat SLO (p95 &lt;= 50 ms, loi &lt; 1%) bang mo hinh tai MO (open workload),</span>
<span class="tok-comment">// tach HTTP server sang luong rieng (node:worker_threads) va do do tre tinh tu moc hen due</span>
<span class="tok-comment">// de khong bi coordinated omission, roi tinh chi phi THUC TE tren 1.000 request tu so do that.</span>
<span class="tok-comment">// Chay tren Node 22+, khong can goi npm ngoai. Cong: 19731 (127.0.0.1).</span>
import http from 'node:http';
import crypto from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';

const PORT = 19731;
const SLO_P95_MS = 50;
const SLO_ERR_RATE = 0.01;
const VPS_MONTHLY_USD = Number(process.env.VPS_MONTHLY_USD ?? 24);
const CLOUD_HOURLY_USD = Number(process.env.CLOUD_HOURLY_USD ?? 0.09);
const PEAK_TO_AVG = Number(process.env.PEAK_TO_AVG ?? 4);
const TARGET_UTIL = 0.65; <span class="tok-comment">// Muc dung muc tieu 65% -&gt; chua 35% headroom</span>
const AUTOSCALE_AVG_NODES = 1.4; <span class="tok-comment">// &gt; 4/4 = 1.0 vi minReplicas + 35% headroom + cua so on dinh</span>
const SEC_PER_MONTH = 30 * 24 * 3600;

if (!isMainThread) {
  <span class="tok-comment">// Luong server tach biet khoi bo phat tai (event loop &amp; CPU doc lap)</span>
  const LABS = Array.from({ length: 400 }, (_, i) =&gt; ({
    id: i + 1,
    code: &#96;LAB-&#36;{String(i + 1).padStart(3, '0')}&#96;,
    building: ['Alpha', 'Beta', 'Gamma', 'Delta'][i % 4],
    seats: 20 + (i % 5) * 10,
    available: i % 3 !== 0,
  }));

  function workPerRequest(building) {
    const matched = LABS.filter((r) =&gt; r.building === building &amp;&amp; r.available);
    const digest = crypto.pbkdf2Sync(building, 'labflow-salt', 21000, 16, 'sha256').toString('hex');
    return JSON.stringify({ count: matched.length, etag: digest.slice(0, 12), top: matched.slice(0, 5) });
  }

  const server = http.createServer((req, res) =&gt; {
    const url = new URL(req.url, &#96;http://127.0.0.1:&#36;{PORT}&#96;);
    const b = url.searchParams.get('b') || 'Alpha';
    const body = workPerRequest(b);
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(body);
  });

  server.listen(PORT, '127.0.0.1', () =&gt; parentPort.postMessage('ready'));
  parentPort.on('message', (msg) =&gt; {
    if (msg === 'stop') server.close(() =&gt; process.exit(0));
  });
} else {
  const failsafe = setTimeout(() =&gt; {
    console.error('TIMEOUT: failsafe 18s');
    process.exit(1);
  }, 18000);
  failsafe.unref();

  const agent = new http.Agent({ keepAlive: true, maxSockets: 512 });

  <span class="tok-comment">// Do do tre tu thoi diem den theo lich scheduledAt (due), khong bam tre luc ham moi duoc goi</span>
  function sendOne(building, scheduledAt, timeoutMs = 2000) {
    return new Promise((resolve) =&gt; {
      const req = http.get(
        { host: '127.0.0.1', port: PORT, path: &#96;/api/labs/search?b=&#36;{building}&#96;, agent, timeout: timeoutMs },
        (res) =&gt; {
          res.resume();
          res.on('end', () =&gt; resolve({ ok: res.statusCode === 200, ms: performance.now() - scheduledAt }));
        },
      );
      req.on('timeout', () =&gt; { req.destroy(); resolve({ ok: false, ms: performance.now() - scheduledAt, err: 'TIMEOUT' }); });
      req.on('error', (e) =&gt; resolve({ ok: false, ms: performance.now() - scheduledAt, err: e.code || e.message }));
    });
  }

  function pct(sorted, p) {
    if (!sorted.length) return 0;
    const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
    return sorted[idx];
  }

  <span class="tok-comment">// Mo hinh tai MO: gui request theo nhip co dinh (targetRps) tu luong rieng voi server</span>
  async function runOpenStep(targetRps, durationSec = 1.4) {
    const total = Math.round(targetRps * durationSec);
    const intervalMs = 1000 / targetRps;
    const buildings = ['Alpha', 'Beta', 'Gamma', 'Delta'];
    const promises = [];
    const tStart = performance.now();

    for (let i = 0; i &lt; total; i++) {
      const due = tStart + i * intervalMs;
      const wait = due - performance.now();
      if (wait &gt; 1) await new Promise((r) =&gt; setTimeout(r, wait));
      promises.push(sendOne(buildings[i % 4], due));
    }

    const results = await Promise.all(promises);
    const elapsedSec = (performance.now() - tStart) / 1000;
    const okLat = results.filter((r) =&gt; r.ok).map((r) =&gt; r.ms).sort((a, b) =&gt; a - b);
    const errors = results.length - okLat.length;
    return {
      targetRps,
      achievedRps: okLat.length / elapsedSec,
      p50: pct(okLat, 50),
      p95: pct(okLat, 95),
      p99: pct(okLat, 99),
      errRate: errors / results.length,
      firstErr: results.find((r) =&gt; !r.ok)?.err,
      pass: okLat.length &gt; 0 &amp;&amp; pct(okLat, 95) &lt;= SLO_P95_MS &amp;&amp; errors / results.length &lt; SLO_ERR_RATE,
    };
  }

  const worker = new Worker(new URL(import.meta.url));
  try {
    await new Promise((resolve, reject) =&gt; {
      worker.once('message', (m) =&gt; { if (m === 'ready') resolve(); });
      worker.once('error', reject);
    });
    const warm = await runOpenStep(40, 0.4);
    if (warm.errRate === 1) throw new Error(&#96;Khong ket noi duoc 127.0.0.1:&#36;{PORT} (&#36;{warm.firstErr})&#96;);

    console.log('=== DEMO 1: TU SO DO RPS BEN VUNG DEN CHI PHI MOI 1.000 REQUEST ===');
    console.log(&#96;SLO: p95 &lt;= &#36;{SLO_P95_MS} ms, ty le loi &lt; &#36;{(SLO_ERR_RATE * 100).toFixed(1)}% | Mo hinh tai: MO (server tach luong, do tu moc due)&#96;);
    console.log(&#96;Don gia tham chieu: VPS co dinh &#36;&#36;{VPS_MONTHLY_USD}/thang | Cloud autoscale &#36;&#36;{CLOUD_HOURLY_USD}/gio/node | Ty le dinh/TB: &#36;{PEAK_TO_AVG}x&#96;);
    console.log('');
    console.log('Target RPS | Achieved RPS |  p50 (ms) |  p95 (ms) |  p99 (ms) | Loi (%) | Dat SLO?');
    console.log('-----------+--------------+-----------+-----------+-----------+---------+---------');

    const steps = [150, 250, 350, 420, 480, 560];
    let maxPassingRps = 0;
    for (const rps of steps) {
      const r = await runOpenStep(rps, 1.4);
      if (r.pass) maxPassingRps = r.targetRps;
      console.log(
        &#96;&#36;{String(r.targetRps).padStart(10)} | &#36;{r.achievedRps.toFixed(1).padStart(12)} | &#36;{r.p50.toFixed(2).padStart(9)} | &#36;{r.p95.toFixed(2).padStart(9)} | &#36;{r.p99.toFixed(2).padStart(9)} | &#36;{(r.errRate * 100).toFixed(2).padStart(7)} | &#36;{r.pass ? 'DAT' : 'KHONG DAT'}&#96;,
      );
    }

    const safePeakRps = maxPassingRps * TARGET_UTIL;
    const avgRealRps = safePeakRps / PEAK_TO_AVG;
    const reqPerMonthMax = maxPassingRps * SEC_PER_MONTH;
    const reqPerMonthSafePeak = safePeakRps * SEC_PER_MONTH;
    const reqPerMonthRealAvg = avgRealRps * SEC_PER_MONTH;

    const costPer1k = (monthlyUsd, reqs) =&gt; monthlyUsd / (reqs / 1000);
    const costPer1M = (monthlyUsd, reqs) =&gt; monthlyUsd / (reqs / 1_000_000);

    const vpsAtMax = costPer1k(VPS_MONTHLY_USD, reqPerMonthMax);
    const vpsAtSafeFlat = costPer1k(VPS_MONTHLY_USD, reqPerMonthSafePeak);
    const vpsAtRealShape = costPer1k(VPS_MONTHLY_USD, reqPerMonthRealAvg);
    const fixedClusterMonthly = 4 * (CLOUD_HOURLY_USD * 720);
    const autoClusterMonthly = AUTOSCALE_AVG_NODES * (CLOUD_HOURLY_USD * 720);
    const clusterRealReqs = 4 * reqPerMonthRealAvg;

    console.log('');
    console.log(&#96;=&gt; RPS dat SLO cao nhat do duoc: &#36;{maxPassingRps} RPS&#96;);
    console.log(&#96;=&gt; RPS dinh an toan (muc dung &#36;{(TARGET_UTIL * 100).toFixed(0)}%, chua &#36;{((1 - TARGET_UTIL) * 100).toFixed(0)}% headroom): &#36;{safePeakRps.toFixed(1)} RPS&#96;);
    console.log(&#96;=&gt; RPS trung binh thuc te ca thang (dinh/TB = &#36;{PEAK_TO_AVG}x): &#36;{avgRealRps.toFixed(1)} RPS (~&#36;{(reqPerMonthRealAvg / 1e6).toFixed(1)} trieu req/thang)&#96;);
    console.log('');
    console.log('Kich ban tinh gia (1 may / cum 4 may)             | $/thang |  $/1.000 req | $/1 trieu req');
    console.log('--------------------------------------------------+---------+--------------+--------------');
    console.log(&#96;&#36;{&#96;1. VPS &#36;&#36;{VPS_MONTHLY_USD}/thang @ 100% tran SLO (ao giac)&#96;.padEnd(49)} | &#36;&#36;{VPS_MONTHLY_USD.toFixed(2).padStart(6)} | &#36;&#36;{vpsAtMax.toFixed(6).padStart(11)} | &#36;&#36;{costPer1M(VPS_MONTHLY_USD, reqPerMonthMax).toFixed(4).padStart(12)}&#96;);
    console.log(&#96;&#36;{&#96;2. VPS &#36;&#36;{VPS_MONTHLY_USD}/thang @ 65% muc dung (tai phang 24/7)&#96;.padEnd(49)} | &#36;&#36;{VPS_MONTHLY_USD.toFixed(2).padStart(6)} | &#36;&#36;{vpsAtSafeFlat.toFixed(6).padStart(11)} | &#36;&#36;{costPer1M(VPS_MONTHLY_USD, reqPerMonthSafePeak).toFixed(4).padStart(12)}&#96;);
    console.log(&#96;&#36;{&#96;3. VPS &#36;&#36;{VPS_MONTHLY_USD}/thang @ tai that (dinh/TB=&#36;{PEAK_TO_AVG}x)&#96;.padEnd(49)} | &#36;&#36;{VPS_MONTHLY_USD.toFixed(2).padStart(6)} | &#36;&#36;{vpsAtRealShape.toFixed(6).padStart(11)} | &#36;&#36;{costPer1M(VPS_MONTHLY_USD, reqPerMonthRealAvg).toFixed(4).padStart(12)}&#96;);
    console.log(&#96;&#36;{&#96;4. Cloud 4 node CO DINH 24/7 (dinh/TB=&#36;{PEAK_TO_AVG}x)&#96;.padEnd(49)} | &#36;&#36;{fixedClusterMonthly.toFixed(2).padStart(6)} | &#36;&#36;{costPer1k(fixedClusterMonthly, clusterRealReqs).toFixed(6).padStart(11)} | &#36;&#36;{costPer1M(fixedClusterMonthly, clusterRealReqs).toFixed(4).padStart(12)}&#96;);
    console.log(&#96;&#36;{&#96;5. Cloud AUTOSCALE TB &#36;{AUTOSCALE_AVG_NODES} node (dinh/TB=&#36;{PEAK_TO_AVG}x)&#96;.padEnd(49)} | &#36;&#36;{autoClusterMonthly.toFixed(2).padStart(6)} | &#36;&#36;{costPer1k(autoClusterMonthly, clusterRealReqs).toFixed(6).padStart(11)} | &#36;&#36;{costPer1M(autoClusterMonthly, clusterRealReqs).toFixed(4).padStart(12)}&#96;);
    console.log(&#96;=&gt; Don gia thuc te (#3) dat hon ao giac tran SLO (#1) dung &#36;{(vpsAtRealShape / vpsAtMax).toFixed(2)}x vi chua 35% headroom + gio vang.&#96;);
  } finally {
    agent.destroy();
    worker.postMessage('stop');
    await new Promise((resolve) =&gt; {
      worker.once('exit', resolve);
      setTimeout(() =&gt; { worker.terminate().finally(resolve); }, 1500).unref();
    });
    clearTimeout(failsafe);
  }
}</code></pre>

<p>Kết quả chạy thật (đo trên máy soạn macOS arm64, Node 26.8.1, một lần chạy &mdash; máy bạn sẽ khác tuỳ CPU):</p>
<div class="out">=== DEMO 1: TU SO DO RPS BEN VUNG DEN CHI PHI MOI 1.000 REQUEST ===
SLO: p95 &lt;= 50 ms, ty le loi &lt; 1.0% | Mo hinh tai: MO (server tach luong, do tu moc due)
Don gia tham chieu: VPS co dinh $24/thang | Cloud autoscale $0.09/gio/node | Ty le dinh/TB: 4x

Target RPS | Achieved RPS |  p50 (ms) |  p95 (ms) |  p99 (ms) | Loi (%) | Dat SLO?
-----------+--------------+-----------+-----------+-----------+---------+---------
       150 |        150.3 |      3.71 |      6.39 |      9.24 |    0.00 | DAT
       250 |        250.0 |      3.07 |     14.10 |     30.86 |    0.00 | DAT
       350 |        350.0 |      3.17 |     19.89 |     32.24 |    0.00 | DAT
       420 |        367.4 |     45.10 |    445.37 |    845.64 |    0.00 | KHONG DAT
       480 |        382.0 |    185.51 |    608.21 |    829.17 |    0.00 | KHONG DAT
       560 |        391.5 |    265.25 |    698.99 |    820.04 |    0.00 | KHONG DAT

=&gt; RPS dat SLO cao nhat do duoc: 350 RPS
=&gt; RPS dinh an toan (muc dung 65%, chua 35% headroom): 227.5 RPS
=&gt; RPS trung binh thuc te ca thang (dinh/TB = 4x): 56.9 RPS (~147.4 trieu req/thang)

Kich ban tinh gia (1 may / cum 4 may)             | $/thang |  $/1.000 req | $/1 trieu req
--------------------------------------------------+---------+--------------+--------------
1. VPS $24/thang @ 100% tran SLO (ao giac)        | $ 24.00 | $   0.000026 | $      0.0265
2. VPS $24/thang @ 65% muc dung (tai phang 24/7)  | $ 24.00 | $   0.000041 | $      0.0407
3. VPS $24/thang @ tai that (dinh/TB=4x)          | $ 24.00 | $   0.000163 | $      0.1628
4. Cloud 4 node CO DINH 24/7 (dinh/TB=4x)         | $259.20 | $   0.000440 | $      0.4396
5. Cloud AUTOSCALE TB 1.4 node (dinh/TB=4x)       | $ 90.72 | $   0.000154 | $      0.1538
=&gt; Don gia thuc te (#3) dat hon ao giac tran SLO (#1) dung 6.15x vi chua 35% headroom + gio vang.</div>

<p>Đọc kỹ hai bài học rút thẳng từ bảng đo vừa rồi:</p>
<ul>
  <li><strong>Điểm gãy ("đầu gối") của đường cong cực kỳ gắt:</strong> Ở 350 RPS, p95 vẫn nằm gọn trong SLO ở mức <code>19,89 ms</code>. Nhích thêm đúng 70 RPS lên 420 RPS, p95 nhảy vọt <strong>22,4 lần</strong> lên <code>445,37 ms</code> (p99 tới <code>845,64 ms</code>) và tiếp tục leo lên <code>698,99 ms</code> ở 560 RPS dù tỉ lệ lỗi vẫn 0%. Nếu bạn chỉ nhìn "không có lỗi 5xx", bạn sẽ ước lượng sai hoàn toàn sức chịu đựng của máy.</li>
  <li><strong>Đơn giá thực tế đắt hơn 6,15&times; so với phép tính trên giấy:</strong> Trên VPS 24 USD/tháng, con số ảo giác ở trần 100% SLO là <code>0,000026 USD / 1.000 req</code> (<code>0,0265 USD / 1 triệu req</code>). Khi chốt tải đỉnh ở <strong>mức dùng mục tiêu 65% (chừa 35% headroom)</strong> (tải đỉnh an toàn <code>227,5 RPS</code>) và chia cho hệ số Đỉnh/Trung bình <code>4&times;</code> (trung bình tháng <code>56,9 RPS</code>), đơn giá thật là <code>0,000163 USD / 1.000 req</code> (<code>0,1628 USD / 1 triệu req</code>). Giờ so dòng 4 và dòng 5: với cụm 4 máy cloud thuê theo giờ, giữ cố định 4 máy 24/7 tốn <code>259,20 USD/tháng</code> (<code>0,000440 USD / 1k req</code>), còn bật autoscale co giãn xuống trung bình <code>1,4</code> máy (cao hơn mức lý thuyết <code>4 / 4 = 1,0</code> máy vì ngoài thực tế vẫn luôn phải giữ <code>minReplicas</code> ban đêm, chừa 35% headroom trên các pod đang chạy và giữ pod qua cửa sổ ổn định sau mỗi giờ cao điểm) kéo đơn giá giảm 2,86&times; xuống còn <code>0,000154 USD / 1k req</code> &mdash; ngang ngửa VPS giá rẻ mà lại có khả năng chịu hỏng nhiều nút!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; báo cáo chi phí trên 1.000 request từ bài benchmark 10 giây ép 100% CPU.</strong> Lấy RPS cực đại nhân với 2,592 triệu giây/tháng là giả định người dùng đổ vào kín mít 24/24 suốt 30 ngày mà không cần bất kỳ khoảng trống an toàn nào. Ngoài đời, web bình thường có tỉ lệ Đỉnh/Trung bình 3&times;&ndash;6&times;, còn ngày mở đăng ký môn FPTU hay flash sale có thể vượt 10&times;. Luôn tính đơn giá bằng cách lấy <em>hoá đơn tháng của hạ tầng cỡ giờ đỉnh</em> chia cho <em>tổng request thật phục vụ trong tháng</em>, rồi nhìn độ phẳng của đường cong tải: tải phẳng đều thì VPS hoặc gói cam kết dài hạn thắng; tải nhấp nhô đỉnh sâu thì autoscale bắt đầu thắng.</p></div>

<h3>2. Scale dọc (VPS lớn hơn) vs scale ngang (nhiều máy) &mdash; đo thật bằng <code>node:cluster</code> (Demo 2)</h3>

<p>Khi một chiếc máy bắt đầu tiệm cận ngưỡng mức dùng mục tiêu 65&ndash;70% (chừa 30&ndash;35% headroom), bạn đứng trước ngã rẽ kinh điển: <strong>scale dọc (vertical scaling / scale up)</strong> &mdash; nâng cấp lên một VPS to hơn có nhiều vCPU và RAM hơn &mdash; hay <strong>scale ngang (horizontal scaling / scale out)</strong> &mdash; chạy nhiều bản sao (instance) nhỏ hơn sau một bộ cân bằng tải (bạn đã học phần thao tác vận hành ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-2-hai-may-can-bang-tai">Deploy lên VPS &mdash; 14.2 Hai máy sau bộ cân bằng tải</a> và cách viết API không trạng thái ở <a href="/courses/api-design/learn?lessonSlug=api-8-3-mo-rong">API Design &mdash; 8.4 Thiết kế API để mở rộng ngang</a>).</p>

<p>Quay lại quán phở. <strong>Scale dọc</strong> là thay bếp gas nhỏ bằng một bếp công nghiệp công suất lớn ngay trong căn bếp cũ: không phải sửa công thức, không tốn công điều phối, 10 phút là chạy &mdash; cho tới khi đụng chiếc bếp to nhất thị trường (hoặc đứt cầu chì một phát là cả quán tắt bếp). <strong>Scale ngang</strong> là đặt 4 bếp cạnh nhau: 4 đầu bếp trụng bánh phở nhanh gấp 4 lần &mdash; <em>trừ phi</em> cả 4 người đều phải xếp hàng múc từ MỘT nồi nước dùng bé xíu. Cái nồi nước dùng duy nhất đó chính là cơ sở dữ liệu dùng chung (hoặc khoá dòng ghi nóng) của bạn.</p>

<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Scale dọc (VPS / máy lớn hơn)</th><th>Scale ngang (Nhiều máy / nhiều pod)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Sửa mã nguồn</strong></td><td>Hầu như không cần (chạy 1 máy, biến nhớ trong RAM vẫn hoạt động).</td><td>App bắt buộc phải không trạng thái (stateless: session ở Redis, ảnh/tệp ở R2/S3, không giữ trạng thái trên đĩa cục bộ).</td></tr>
    <tr><td><strong>Điểm hỏng đơn (SPOF)</strong></td><td>Có &mdash; hỏng phần cứng hoặc khởi động lại là web sập toàn bộ.</td><td>Sống sót khi 1 máy chết nếu health check và bộ cân bằng tải rút lưu lượng sạch.</td></tr>
    <tr><td><strong>Áp lực kết nối CSDL</strong></td><td>Thấp &mdash; một app, một connection pool (hồ kết nối).</td><td>Nhân rất nhanh: <code>N máy &times; cỡ pool</code> dễ vượt trần <code>max_connections</code> của PostgreSQL (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Bài 8.4</a>).</td></tr>
    <tr><td><strong>Trần mở rộng &amp; độ co giãn</strong></td><td>Có trần phần cứng; đổi gói VPS thường phải tắt/bật máy.</td><td>Mở rộng rất cao và bật/tắt tự động theo từng phút được.</td></tr>
    <tr><td><strong>Hợp nhất khi nào</strong></td><td>Bước đầu tốt nhất cho đồ án, sản phẩm nhỏ, và máy chính PostgreSQL (tới hàng chục vCPU).</td><td>Tầng web/API không trạng thái, cần độ sẵn sàng cao (HA) và tải có đỉnh nhọn cần autoscale.</td></tr>
  </tbody>
</table>

<div class="note-ct"><strong>Quyết định thực tế trên cuongthai.com:</strong> cả hệ thống chạy gọn trên <strong>một VPS 6 GB RAM</strong> (Cloudflare DNS/proxy &rarr; nginx &rarr; Docker Compose gồm Next.js, Express + TypeScript, PostgreSQL qua Prisma và Redis), đẩy ảnh/video ra Cloudflare R2. Thay vì vội scale ngang sang nhiều máy app sau bộ cân bằng tải &mdash; vừa gánh thêm độ phức tạp deploy nhiều nút, kết nối CSDL qua mạng lẫn tiền thuê máy &mdash; trang giữ nguyên 1 máy chủ được bảo vệ kỹ (có job dọn đĩa tự động hằng tuần qua GitHub Actions và smoke-test sau mỗi lần deploy), đồng thời chỉ tách các tác vụ ngắn nặng tài nguyên như build ảnh Docker ra khỏi VPS thay vì nâng RAM chạy 24/7 (đã phân tích ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">System Design &mdash; 1.3</a>).</div>

<p>Có một định luật chi phối mọi kế hoạch scale ngang mà kỹ sư hiệu năng phải nhìn thấy bằng số thật: <strong>Định luật Amdahl (Amdahl&#39;s Law)</strong>. Chỉ cần một phần trong đường đi request phải xếp hàng ở một tài nguyên tuần tự dùng chung (khoá dòng nóng PostgreSQL, một lệnh Redis nặng đơn luồng, hay connection pool cạn), việc mua thêm máy chủ app gần như không tăng thêm RPS nào &mdash; mà âm thầm nhân đơn giá mỗi request lên gấp bội!</p>

<p>Ta kiểm chứng trực tiếp bằng nhiều tiến trình thật của hệ điều hành với <code>node:cluster</code>. Lưu ý vai trò kép của <code>node:cluster</code>: nó chạy 1&ndash;4 tiến trình worker độc lập trên cùng một máy đa nhân &mdash; ngoài production đây vừa là cách Node.js khai thác nhiều vCPU của một máy <strong>scale dọc</strong> (xem mục 5), vừa mô phỏng sát 1&ndash;4 node app <strong>scale ngang</strong> tách biệt cùng tranh chấp một CSDL dùng chung ở cổng <code>19733</code>. Tệp <code>chay/perf-12-2-chi-phi/02-vertical-vs-horizontal.mjs</code> bật lần lượt <code>1</code>, <code>2</code> và <code>4</code> worker Node.js thật trên cổng <code>19732</code>, chạy tải mô hình đóng (<code>c = 16</code>) trên hai endpoint của LabFlow:</p>
<ul>
  <li><strong>Phần A &mdash; Không trạng thái, nặng CPU (<code>/api/schedule/score</code>):</strong> Tính toán độc lập (~1,8 ms/req), không đụng khoá dùng chung.</li>
  <li><strong>Phần B &mdash; Có nút thắt chung ở CSDL (<code>/api/bookings/confirm</code>):</strong> Gọi sang một máy chủ mô phỏng CSDL dùng chung ở cổng <code>19733</code>, chỉ cho phép ghi tuần tự một dòng nóng mỗi ~4 ms.</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-12-2-chi-phi/02-vertical-vs-horizontal.mjs</span>
<span class="tok-comment">// Do THUC TE hieu suat mo rong ngang (1 -&gt; 2 -&gt; 4 worker Node.js that bang node:cluster)</span>
<span class="tok-comment">// tren HAI loai tai:</span>
<span class="tok-comment">//   A) /api/schedule/score  : khong trang thai, nang CPU (mo rong ngang gan tuyen tinh)</span>
<span class="tok-comment">//   B) /api/bookings/confirm: phu thuoc 1 "CSDL chung" co khoa ghi don (cong 19733)</span>
<span class="tok-comment">// Chay tren Node 22+, khong can goi npm ngoai. Cong: 19732 (cluster app), 19733 (shared DB sim).</span>
import cluster from 'node:cluster';
import http from 'node:http';
import crypto from 'node:crypto';
import { performance } from 'node:perf_hooks';

const APP_PORT = 19732;
const DB_PORT = 19733;
const NODE_USD_MONTH = 24;

if (!cluster.isPrimary) {
  const dbAgent = new http.Agent({ keepAlive: true, maxSockets: 64 });
  const callSharedDb = () =&gt;
    new Promise((resolve, reject) =&gt; {
      const req = http.get({ host: '127.0.0.1', port: DB_PORT, path: '/lock-write', agent: dbAgent }, (res) =&gt; {
        res.resume();
        res.on('end', () =&gt; resolve(res.statusCode));
      });
      req.on('error', reject);
    });

  const server = http.createServer(async (req, res) =&gt; {
    if (req.url === '/api/schedule/score') {
      const score = crypto.pbkdf2Sync('labflow-score', 'salt', 15000, 16, 'sha256').toString('hex');
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ ok: true, worker: process.pid, score: score.slice(0, 8) }));
      return;
    }
    if (req.url === '/api/bookings/confirm') {
      crypto.createHash('sha256').update('precheck').digest('hex');
      try {
        await callSharedDb();
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ ok: true, worker: process.pid }));
      } catch {
        res.writeHead(502);
        res.end('db error');
      }
      return;
    }
    res.writeHead(404);
    res.end();
  });

  server.listen(APP_PORT, '127.0.0.1', () =&gt; process.send?.('ready'));
  process.on('message', (msg) =&gt; {
    if (msg === 'stop') {
      dbAgent.destroy();
      server.close(() =&gt; process.exit(0));
    }
  });
} else {
  const failsafe = setTimeout(() =&gt; {
    console.error('TIMEOUT: failsafe 18s');
    for (const w of Object.values(cluster.workers)) w?.kill('SIGKILL');
    process.exit(1);
  }, 18000);
  failsafe.unref();

  <span class="tok-comment">// Gia lap 1 CSDL PostgreSQL dung chung co 1 khoa dong nong (ghi tuan tu ~4 ms/lenh)</span>
  const dbQueue = [];
  let dbBusy = false;
  function drainDb() {
    if (dbBusy || dbQueue.length === 0) return;
    dbBusy = true;
    const res = dbQueue.shift();
    setTimeout(() =&gt; {
      res.writeHead(200);
      res.end('committed');
      dbBusy = false;
      drainDb();
    }, 4);
  }
  const dbServer = http.createServer((req, res) =&gt; {
    dbQueue.push(res);
    drainDb();
  });

  function pct(sorted, p) {
    if (!sorted.length) return 0;
    return sorted[Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1)];
  }

  async function spawnWorkers(count) {
    const ready = [];
    for (let i = 0; i &lt; count; i++) {
      const w = cluster.fork();
      ready.push(new Promise((resolve) =&gt; w.once('message', (m) =&gt; { if (m === 'ready') resolve(w); })));
    }
    return Promise.all(ready);
  }

  async function stopWorkers(workers) {
    await Promise.all(
      workers.map((w) =&gt; new Promise((resolve) =&gt; {
        if (w.isDead()) return resolve();
        w.once('exit', resolve);
        w.send('stop');
        setTimeout(() =&gt; { if (!w.isDead()) w.kill('SIGKILL'); resolve(); }, 1500).unref();
      })),
    );
  }

  async function benchClosed(path, concurrency = 16, totalReqs = 320) {
    const agent = new http.Agent({ keepAlive: true, maxSockets: concurrency });
    const lats = [];
    let errors = 0;
    let firstErr = null;
    let next = 0;
    const t0 = performance.now();

    async function oneLoop() {
      while (true) {
        const idx = next++;
        if (idx &gt;= totalReqs) break;
        const s = performance.now();
        const ok = await new Promise((resolve) =&gt; {
          const req = http.get({ host: '127.0.0.1', port: APP_PORT, path, agent }, (res) =&gt; {
            res.resume();
            res.on('end', () =&gt; resolve(res.statusCode === 200));
          });
          req.on('error', (e) =&gt; { firstErr = firstErr || e.code || e.message; resolve(false); });
        });
        if (ok) lats.push(performance.now() - s);
        else errors++;
      }
    }

    await Promise.all(Array.from({ length: concurrency }, () =&gt; oneLoop()));
    const sec = (performance.now() - t0) / 1000;
    agent.destroy();
    if (lats.length === 0) throw new Error(&#96;0 request thanh cong tai &#36;{path} (&#36;{firstErr})&#96;);
    lats.sort((a, b) =&gt; a - b);
    return { rps: lats.length / sec, p50: pct(lats, 50), p95: pct(lats, 95), errors };
  }

  try {
    await new Promise((resolve) =&gt; dbServer.listen(DB_PORT, '127.0.0.1', resolve));

    console.log('=== DEMO 2: MO RONG NGANG THAT (node:cluster 1 -&gt; 2 -&gt; 4 WORKER) ===');
    console.log(&#96;Mo hinh tai: DONG (c=16) | Don gia gia dinh: &#36;&#36;{NODE_USD_MONTH}/thang/worker | CSDL chung: khoa ghi 4 ms/lenh&#96;);
    console.log('');

    const resultsA = [];
    const resultsB = [];
    for (const n of [1, 2, 4]) {
      const workers = await spawnWorkers(n);
      await benchClosed('/api/schedule/score', 8, 80);
      const rA = await benchClosed('/api/schedule/score', 16, 320);
      const rB = await benchClosed('/api/bookings/confirm', 16, 200);
      resultsA.push({ n, ...rA });
      resultsB.push({ n, ...rB });
      await stopWorkers(workers);
    }

    const baseA = resultsA[0].rps;
    const baseB = resultsB[0].rps;
    const SEC_MO = 30 * 24 * 3600;

    console.log('PHAN A — KHONG TRANG THAI, NANG CPU (/api/schedule/score):');
    console.log('Workers |    RPS | Tang toc | Hieu suat | p95 (ms) | Chi phi $/thang | $/1 trieu req (tran)');
    console.log('--------+--------+----------+-----------+----------+-----------------+---------------------');
    for (const r of resultsA) {
      const speedup = r.rps / baseA;
      const eff = (speedup / r.n) * 100;
      const monthly = r.n * NODE_USD_MONTH;
      const per1M = monthly / ((r.rps * SEC_MO) / 1e6);
      console.log(&#96;&#36;{String(r.n).padStart(7)} | &#36;{r.rps.toFixed(1).padStart(6)} | &#36;{(speedup.toFixed(2) + 'x').padStart(8)} | &#36;{(eff.toFixed(0) + '%').padStart(9)} | &#36;{r.p95.toFixed(2).padStart(8)} | &#36;&#36;{monthly.toFixed(2).padStart(14)} | &#36;&#36;{per1M.toFixed(5).padStart(19)}&#96;);
    }

    console.log('');
    console.log('PHAN B — CO NUT THAT CHUNG O CSDL (/api/bookings/confirm -&gt; khoa ghi 4 ms):');
    console.log('Workers |    RPS | Tang toc | Hieu suat | p95 (ms) | Chi phi $/thang | $/1 trieu req (tran)');
    console.log('--------+--------+----------+-----------+----------+-----------------+---------------------');
    for (const r of resultsB) {
      const speedup = r.rps / baseB;
      const eff = (speedup / r.n) * 100;
      const monthly = r.n * NODE_USD_MONTH;
      const per1M = monthly / ((r.rps * SEC_MO) / 1e6);
      console.log(&#96;&#36;{String(r.n).padStart(7)} | &#36;{r.rps.toFixed(1).padStart(6)} | &#36;{(speedup.toFixed(2) + 'x').padStart(8)} | &#36;{(eff.toFixed(0) + '%').padStart(9)} | &#36;{r.p95.toFixed(2).padStart(8)} | &#36;&#36;{monthly.toFixed(2).padStart(14)} | &#36;&#36;{per1M.toFixed(5).padStart(19)}&#96;);
    }

    const wasteFactor = (resultsB[2].n * NODE_USD_MONTH / resultsB[2].rps) / (resultsB[0].n * NODE_USD_MONTH / resultsB[0].rps);
    console.log('');
    console.log(&#96;=&gt; Khi CSDL la nut that chung, tang 1 -&gt; 4 worker chi tang RPS &#36;{(resultsB[2].rps / baseB).toFixed(2)}x nhung DON GIA moi request DAT LEN &#36;{wasteFactor.toFixed(2)}x!&#96;);
  } finally {
    await new Promise((resolve) =&gt; dbServer.close(resolve));
    clearTimeout(failsafe);
  }
}</code></pre>

<p>Kết quả chạy thật (đo trên máy soạn macOS arm64, Node 26.8.1, một lần chạy &mdash; máy bạn sẽ khác):</p>
<div class="out">=== DEMO 2: MO RONG NGANG THAT (node:cluster 1 -&gt; 2 -&gt; 4 WORKER) ===
Mo hinh tai: DONG (c=16) | Don gia gia dinh: $24/thang/worker | CSDL chung: khoa ghi 4 ms/lenh

PHAN A — KHONG TRANG THAI, NANG CPU (/api/schedule/score):
Workers |    RPS | Tang toc | Hieu suat | p95 (ms) | Chi phi $/thang | $/1 trieu req (tran)
--------+--------+----------+-----------+----------+-----------------+---------------------
      1 |  553.3 |    1.00x |      100% |    53.76 | $         24.00 | $            0.01673
      2 | 1093.7 |    1.98x |       99% |    28.69 | $         48.00 | $            0.01693
      4 | 2160.8 |    3.91x |       98% |    11.07 | $         96.00 | $            0.01714

PHAN B — CO NUT THAT CHUNG O CSDL (/api/bookings/confirm -&gt; khoa ghi 4 ms):
Workers |    RPS | Tang toc | Hieu suat | p95 (ms) | Chi phi $/thang | $/1 trieu req (tran)
--------+--------+----------+-----------+----------+-----------------+---------------------
      1 |  229.3 |    1.00x |      100% |    73.81 | $         24.00 | $            0.04037
      2 |  231.5 |    1.01x |       50% |    71.99 | $         48.00 | $            0.07998
      4 |  231.3 |    1.01x |       25% |    71.97 | $         96.00 | $            0.16011

=&gt; Khi CSDL la nut that chung, tang 1 -&gt; 4 worker chi tang RPS 1.01x nhung DON GIA moi request DAT LEN 3.97x!</div>

<p>Nhìn hai bảng đối lập ngay trước mắt:</p>
<ul>
  <li><strong>Phần A (không trạng thái, nặng CPU):</strong> Tăng từ 1 &rarr; 2 &rarr; 4 worker đẩy RPS lên rất đẹp (<code>553,3 &rarr; 1.093,7 &rarr; 2.160,8 RPS</code>, <strong>tăng tốc 3,91&times;, hiệu suất mở rộng 98%</strong>), kéo p95 từ <code>53,76 ms</code> tụt xuống <code>11,07 ms</code>, và giữ đơn giá gần như đi ngang (<code>0,0167 &rarr; 0,0171 USD / 1 triệu req</code>). Mở rộng ngang ở đây mua được đúng sức mạnh tương xứng đồng tiền.</li>
  <li><strong>Phần B (khoá ghi CSDL dùng chung):</strong> Tăng từ 1 &rarr; 4 worker chỉ nhích RPS từ <code>229,3</code> lên <code>231,3</code> (<strong>1,01&times;</strong> &mdash; gần như bằng không), p95 vẫn kẹt quanh <code>72 ms</code>, còn đơn giá mỗi request bị đội lên <strong>3,97&times;</strong> (<code>0,0404 &rarr; 0,1601 USD / 1 triệu req</code>). Bốn máy app đang đứng xếp hàng chờ cùng một khoá ghi 4 ms!</li>
</ul>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Bậc 1 &middot; Sửa nút thắt trước</span><span class="lz-v">Đo profile CPU, xoá truy vấn N+1, thêm chỉ mục (index), chỉnh cỡ pool, đặt cache Redis/CDN trước khi đụng ví mua máy.</span></div>
<div class="lz-layer"><span class="lz-k">Bậc 2 &middot; Scale dọc (1 VPS to hơn)</span><span class="lz-v">Nhanh nhất, không phải sửa kiến trúc. Cũng là cách chính để mở rộng máy chủ PostgreSQL chính lên tới hàng chục vCPU.</span></div>
<div class="lz-layer"><span class="lz-k">Bậc 3 &middot; Tách CSDL + Scale ngang app</span><span class="lz-v">Tách PostgreSQL/Redis ra máy riêng, đặt 2+ instance app không trạng thái sau bộ cân bằng tải, gắn PgBouncer khi <code>số máy &times; pool</code> chạm gần <code>max_connections</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Bậc 4 &middot; Autoscale + Bản sao đọc / Hàng đợi</span><span class="lz-v">Bật autoscale cho tầng web/worker theo đỉnh tải; đẩy truy vấn đọc sang bản sao đọc (read replica) và dồn việc ghi đột biến qua hàng đợi để CSDL không biến thành bức tường Amdahl.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; scale ngang app pod mà quên tính <code>max_connections</code> của PostgreSQL.</strong> Giả sử mỗi pod Express/Prisma mở pool <code>20</code> kết nối (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Bài 8.4</a>) vào máy PostgreSQL đặt <code>max_connections = 100</code>. Lúc chạy 3 pod (60 kết nối), mọi thứ êm đềm. Tới giờ mở đăng ký, autoscale bung lên 8 pod &rarr; <code>8 &times; 20 = 160</code> kết nối &rarr; PostgreSQL từ chối thẳng mặt với lỗi <code>FATAL: sorry, too many clients already</code>, biến thao tác cứu tải thành cú sập toàn hệ thống! Luôn kiểm phép nhân <code>maxReplicas &times; poolSize</code> trước khi bật scale ngang, hoặc đặt PgBouncer chế độ transaction pooling chắn trước PostgreSQL.</p></div>

<h3>3. Tối ưu code vs mua thêm máy &mdash; đo thật và tính bảng hoàn vốn ROI (Demo 3)</h3>

<p>Người mới đi làm hay rơi vào một trong hai thái cực: hoặc "cứ mua thêm máy AWS cho nhanh" mà chưa từng mở profiler, hoặc ngồi ba tuần tối ưu từng mili-giây cho một API mỗi phút chỉ có 5 lượt gọi. Kỹ sư giàu kinh nghiệm coi bài toán <strong>tối ưu code hay mua máy</strong> là một phép tính đầu tư có <strong>thời gian hoàn vốn (payback period / break-even)</strong> rõ ràng:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đo mốc ban đầu</span><span class="lz-d">Tìm RPS hiện tại trên một máy và dùng profiler xem CPU/CSDL tốn vào dòng nào. Tuyệt đối không đoán mò.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đo bản mẫu sau sửa</span><span class="lz-d">Thử sửa nhanh (thêm index, tra cứu Map O(1), bỏ deep clone thừa, cache) rồi đo lại RPS mới trên đúng một máy.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Tính tiền máy tiết kiệm/tháng</span><span class="lz-d">Ở đúng mức RPS đỉnh hệ thống cần chịu, lấy tiền máy hằng tháng của code cũ trừ tiền máy của code mới.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">So thời gian hoàn vốn</span><span class="lz-d"><code>Số tháng hoàn vốn = Chi phí giờ công sửa / Tiền máy tiết kiệm mỗi tháng</code>. Dưới 2&ndash;3 tháng &rarr; sửa code thắng lớn; trên 12 tháng ở tải nhỏ &rarr; mua máy to hơn rồi làm tính năng!</span></div>
</div>

<p>Ta đo thật trước&ndash;sau trên API <code>/api/labs/availability</code> của LabFlow trong <code>chay/perf-12-2-chi-phi/03-optimize-vs-buy.mjs</code> (Node 22+, cổng <code>19734</code>). Bản code cũ chứa ba thói quen rất hay gặp ở đồ án sinh viên và dự án Express vội ra mắt: (1) sao chép sâu toàn bộ mảng 800 phòng bằng <code>JSON.parse(JSON.stringify(LABS))</code> ở mỗi request, (2) biên dịch mới <code>new RegExp()</code> mỗi lượt, và (3) ghép 2.400 thiết bị bằng vòng lặp lồng <code>O(N &times; M)</code>. Ta đặt cạnh nhau <strong>1 worker code cũ</strong> vs <strong>4 worker code cũ (mua gấp 4 lần máy)</strong> vs <strong>1 worker sau tối ưu</strong> (dùng chỉ mục <code>Map</code> O(1) và <code>Buffer</code> JSON dựng sẵn), rồi in bảng hoàn vốn với giả định tốn 8 giờ công kỹ sư &times; 35 USD/giờ = 280 USD:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-12-2-chi-phi/03-optimize-vs-buy.mjs</span>
<span class="tok-comment">// So sanh DO THAT: "Mua them may (4 worker) giu code cu" vs "Toi uu code (1 worker)"</span>
<span class="tok-comment">// tren endpoint LabFlow /api/labs/availability, roi tinh thoi gian hoan von (ROI) gio cong ky su.</span>
<span class="tok-comment">// Chay tren Node 22+, khong can goi npm ngoai. Cong: 19734 (127.0.0.1).</span>
import cluster from 'node:cluster';
import http from 'node:http';
import { performance } from 'node:perf_hooks';

const PORT = 19734;
const MODE = process.env.MODE || 'slow';

const LABS = Array.from({ length: 800 }, (_, i) =&gt; ({
  id: i + 1,
  code: &#96;LAB-&#36;{String(i + 1).padStart(4, '0')}&#96;,
  building: ['Alpha', 'Beta', 'Gamma', 'Delta'][i % 4],
  seats: 20 + (i % 6) * 8,
  active: i % 5 !== 0,
}));
const EQUIPMENT = Array.from({ length: 2400 }, (_, i) =&gt; ({
  id: i + 1,
  labId: (i % 800) + 1,
  name: ['Oscilloscope', 'LogicAnalyzer', 'GPU-Node', 'SensorKit'][i % 4],
  ready: i % 4 !== 0,
}));

<span class="tok-comment">// Chi muc tinh toan truoc cho ban TOI UU (O(1) thay vi quet O(N*M) moi request)</span>
const EQUIP_BY_LAB = new Map();
for (const eq of EQUIPMENT) {
  if (!eq.ready) continue;
  const list = EQUIP_BY_LAB.get(eq.labId) || [];
  list.push(eq.name);
  EQUIP_BY_LAB.set(eq.labId, list);
}
const LABS_BY_BUILDING = new Map();
for (const lab of LABS) {
  if (!lab.active) continue;
  const enriched = { id: lab.id, code: lab.code, seats: lab.seats, equipment: EQUIP_BY_LAB.get(lab.id) || [] };
  const list = LABS_BY_BUILDING.get(lab.building) || [];
  list.push(enriched);
  LABS_BY_BUILDING.set(lab.building, list);
}
const PRE_SERIALIZED = new Map();
for (const [b, list] of LABS_BY_BUILDING.entries()) {
  const bySeats = [...list].sort((a, c) =&gt; c.seats - a.seats).slice(0, 20);
  PRE_SERIALIZED.set(b, Buffer.from(JSON.stringify({ building: b, total: list.length, top: bySeats })));
}

function handleSlow(building) {
  const labsCopy = JSON.parse(JSON.stringify(LABS));
  const re = new RegExp(&#96;^&#36;{building}&#36;&#96;, 'i');
  const filtered = labsCopy.filter((l) =&gt; l.active &amp;&amp; re.test(l.building));
  const enriched = filtered.map((l) =&gt; ({
    id: l.id,
    code: l.code,
    seats: l.seats,
    equipment: EQUIPMENT.filter((e) =&gt; e.labId === l.id &amp;&amp; e.ready).map((e) =&gt; e.name),
  }));
  enriched.sort((a, b) =&gt; b.seats - a.seats);
  return JSON.stringify({ building, total: enriched.length, top: enriched.slice(0, 20) });
}

function handleFast(building) {
  return PRE_SERIALIZED.get(building) || Buffer.from('{"building":"","total":0,"top":[]}');
}

if (!cluster.isPrimary) {
  const server = http.createServer((req, res) =&gt; {
    const b = req.url.endsWith('Beta') ? 'Beta' : req.url.endsWith('Gamma') ? 'Gamma' : req.url.endsWith('Delta') ? 'Delta' : 'Alpha';
    const payload = MODE === 'fast' ? handleFast(b) : handleSlow(b);
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(payload);
  });
  server.listen(PORT, '127.0.0.1', () =&gt; process.send?.('ready'));
  process.on('message', (msg) =&gt; { if (msg === 'stop') server.close(() =&gt; process.exit(0)); });
} else {
  const failsafe = setTimeout(() =&gt; {
    console.error('TIMEOUT: failsafe 18s');
    for (const w of Object.values(cluster.workers)) w?.kill('SIGKILL');
    process.exit(1);
  }, 18000);
  failsafe.unref();

  async function spawnWorkers(count, mode) {
    const list = [];
    for (let i = 0; i &lt; count; i++) {
      const w = cluster.fork({ MODE: mode });
      list.push(new Promise((resolve) =&gt; w.once('message', (m) =&gt; { if (m === 'ready') resolve(w); })));
    }
    return Promise.all(list);
  }

  async function stopWorkers(workers) {
    await Promise.all(
      workers.map((w) =&gt; new Promise((resolve) =&gt; {
        if (w.isDead()) return resolve();
        w.once('exit', resolve);
        w.send('stop');
        setTimeout(() =&gt; { if (!w.isDead()) w.kill('SIGKILL'); resolve(); }, 1500).unref();
      })),
    );
  }

  function pct(sorted, p) {
    return sorted[Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1)];
  }

  async function bench(durationMs = 1500, concurrency = 12) {
    const agent = new http.Agent({ keepAlive: true, maxSockets: concurrency });
    const buildings = ['Alpha', 'Beta', 'Gamma', 'Delta'];
    const lats = [];
    let firstErr = null;
    const t0 = performance.now();
    const endAt = t0 + durationMs;
    let seq = 0;

    async function loop() {
      while (performance.now() &lt; endAt) {
        const b = buildings[seq++ % 4];
        const s = performance.now();
        const ok = await new Promise((resolve) =&gt; {
          const req = http.get({ host: '127.0.0.1', port: PORT, path: &#96;/api/labs/availability?b=&#36;{b}&#96;, agent }, (res) =&gt; {
            res.resume();
            res.on('end', () =&gt; resolve(res.statusCode === 200));
          });
          req.on('error', (e) =&gt; { firstErr = firstErr || e.code || e.message; resolve(false); });
        });
        if (ok) lats.push(performance.now() - s);
      }
    }

    await Promise.all(Array.from({ length: concurrency }, () =&gt; loop()));
    const sec = (performance.now() - t0) / 1000;
    agent.destroy();
    if (lats.length === 0) throw new Error(&#96;0 request thanh cong (&#36;{firstErr})&#96;);
    lats.sort((a, b) =&gt; a - b);
    return { rps: lats.length / sec, p50: pct(lats, 50), p95: pct(lats, 95), total: lats.length };
  }

  try {
    console.log('=== DEMO 3: TOI UU CODE vs MUA THEM MAY (DO THAT + TINH HOAN VON ROI) ===');
    console.log('Mo hinh tai: DONG (c=12, 1.5s/pha) | Don gia tham chieu: $24/thang/worker | Cong ky su: 8 gio x $35/gio = $280');
    console.log('');

    const runs = [
      { label: '1. Mac dinh (1 worker, code O(N*M) + clone)', workers: 1, mode: 'slow' },
      { label: '2. Mua them may (4 worker, GIU code cu)', workers: 4, mode: 'slow' },
      { label: '3. Toi uu code (1 worker, Map O(1) + buffer)', workers: 1, mode: 'fast' },
    ];

    const results = [];
    for (const cfg of runs) {
      const ws = await spawnWorkers(cfg.workers, cfg.mode);
      await bench(300, 4);
      const r = await bench(1500, 12);
      results.push({ ...cfg, ...r });
      await stopWorkers(ws);
    }

    const NODE_USD = 24;
    const ENG_COST = 8 * 35;
    const SEC_MO = 30 * 24 * 3600;

    console.log('Phuong an                                    |      RPS | p50 (ms) | p95 (ms) | $/thang | $/1 trieu req');
    console.log('---------------------------------------------+----------+----------+----------+---------+--------------');
    for (const r of results) {
      const monthly = r.workers * NODE_USD;
      const per1M = monthly / ((r.rps * SEC_MO) / 1e6);
      console.log(&#96;&#36;{r.label.padEnd(44)} | &#36;{r.rps.toFixed(1).padStart(8)} | &#36;{r.p50.toFixed(2).padStart(8)} | &#36;{r.p95.toFixed(2).padStart(8)} | &#36;&#36;{monthly.toFixed(0).padStart(6)} | &#36;&#36;{per1M.toFixed(5).padStart(12)}&#96;);
    }

    const slowRpsPerNode = results[0].rps;
    const fastRpsPerNode = results[2].rps;
    const speedup = fastRpsPerNode / slowRpsPerNode;

    console.log('');
    console.log(&#96;=&gt; 1 worker SAU TOI UU nhanh gap &#36;{speedup.toFixed(1)}x so voi 1 worker code cu, va gap &#36;{(fastRpsPerNode / results[1].rps).toFixed(1)}x so voi 4 worker code cu!&#96;);
    console.log('');
    console.log('BANG HOAN VON (BREAK-EVEN): KHI NAO NEN SUA CODE, KHI NAO NEN MUA MAY? (Chi phi sua = $280)');
    console.log('Muc tai dinh can chiu | So node code cu | $/thang cu | So node code moi | $/thang moi | Tiet kiem/thang | Hoan von');
    console.log('----------------------+-----------------+------------+------------------+-------------+-----------------+---------');
    for (const targetPeak of [100, 500, 1500, 4000, 12000]) {
      const needOld = Math.max(1, Math.ceil(targetPeak / (slowRpsPerNode * 0.65)));
      const needNew = Math.max(1, Math.ceil(targetPeak / (fastRpsPerNode * 0.65)));
      const oldUsd = needOld * NODE_USD;
      const newUsd = needNew * NODE_USD;
      const save = oldUsd - newUsd;
      const payback = save &lt;= 0 ? 'Khong can' : &#96;&#36;{(ENG_COST / save).toFixed(1)} thang&#96;;
      console.log(&#96;&#36;{(targetPeak + ' RPS').padStart(21)} | &#36;{String(needOld).padStart(15)} | &#36;&#36;{oldUsd.toFixed(0).padStart(9)} | &#36;{String(needNew).padStart(16)} | &#36;&#36;{newUsd.toFixed(0).padStart(10)} | &#36;&#36;{save.toFixed(0).padStart(14)} | &#36;{payback.padStart(9)}&#96;);
    }
  } finally {
    clearTimeout(failsafe);
  }
}</code></pre>

<p>Kết quả chạy thật (đo trên máy soạn macOS arm64, Node 26.8.1, một lần chạy &mdash; máy bạn sẽ khác):</p>
<div class="out">=== DEMO 3: TOI UU CODE vs MUA THEM MAY (DO THAT + TINH HOAN VON ROI) ===
Mo hinh tai: DONG (c=12, 1.5s/pha) | Don gia tham chieu: $24/thang/worker | Cong ky su: 8 gio x $35/gio = $280

Phuong an                                    |      RPS | p50 (ms) | p95 (ms) | $/thang | $/1 trieu req
---------------------------------------------+----------+----------+----------+---------+--------------
1. Mac dinh (1 worker, code O(N*M) + clone)  |    790.9 |     9.89 |    27.73 | $    24 | $     0.01171
2. Mua them may (4 worker, GIU code cu)      |   4326.1 |     2.59 |     4.29 | $    96 | $     0.00856
3. Toi uu code (1 worker, Map O(1) + buffer) |  42267.4 |     0.24 |     0.47 | $    24 | $     0.00022

=&gt; 1 worker SAU TOI UU nhanh gap 53.4x so voi 1 worker code cu, va gap 9.8x so voi 4 worker code cu!

BANG HOAN VON (BREAK-EVEN): KHI NAO NEN SUA CODE, KHI NAO NEN MUA MAY? (Chi phi sua = $280)
Muc tai dinh can chiu | So node code cu | $/thang cu | So node code moi | $/thang moi | Tiet kiem/thang | Hoan von
----------------------+-----------------+------------+------------------+-------------+-----------------+---------
              100 RPS |               1 | $       24 |                1 | $        24 | $             0 | Khong can
              500 RPS |               1 | $       24 |                1 | $        24 | $             0 | Khong can
             1500 RPS |               3 | $       72 |                1 | $        24 | $            48 | 5.8 thang
             4000 RPS |               8 | $      192 |                1 | $        24 | $           168 | 1.7 thang
            12000 RPS |              24 | $      576 |                1 | $        24 | $           552 | 0.5 thang</div>

<div class="callout warn"><p><strong>Lưu ý quan trọng về <code>PRE_SERIALIZED</code>:</strong> việc dựng sẵn <code>Buffer</code> JSON lúc khởi động server trong <code>handleFast</code> chỉ minh hoạ trần tốc độ của lớp cache có thời gian sống ngắn (TTL) hoặc cơ chế xoá cache ngay khi ghi (invalidation), hay áp dụng cho dữ liệu danh mục ít thay đổi. Với một endpoint động thật như <code>/api/labs/availability</code> nơi sinh viên đặt/trả phòng liên tục, dựng sẵn một lần mà không có TTL hay invalidation khi ghi sẽ trả dữ liệu cũ sai sự thật &mdash; bước tối ưu thật cho dữ liệu động là bỏ <code>JSON.parse(JSON.stringify)</code> + vòng lặp <code>O(N &times; M)</code> và dùng chỉ mục SQL hoặc tra cứu <code>Map</code> theo từng request (chỉ thêm cache Redis có TTL/invalidation ở chỗ chấp nhận trễ vài giây).</p></div>

<p>Đọc kỹ bảng hoàn vốn đó &mdash; đây chính là tư duy thực tế giúp bạn ghi điểm ngay trong buổi phỏng vấn:</p>
<ul>
  <li><strong>Ở tải đỉnh 100&ndash;500 RPS:</strong> Ngay cả bản code chậm cũng nằm gọn trên 1 chiếc VPS 24 USD (đỉnh an toàn <code>790,9 &times; 0,65 = 514 RPS</code>). Bỏ 8 giờ công (280 USD) đi tối ưu chỉ tiết kiệm <strong>0 USD/tháng</strong>. Đừng tối ưu sớm; dành thời gian làm tính năng!</li>
  <li><strong>Ở tải đỉnh 1.500 RPS:</strong> Code cũ cần 3 máy (72 USD/tháng), code mới chỉ cần 1 máy (24 USD/tháng), tiết kiệm 48 USD/tháng &rarr; hoàn vốn sau <code>5,8 tháng</code>. Hợp lý để xếp vào sprint tới; nếu ngày mai phải ra mắt gấp thì tạm mua thêm máy cho kịp giờ rồi sửa code vào tuần sau.</li>
  <li><strong>Ở tải đỉnh 4.000&ndash;12.000 RPS:</strong> Mua máy sẽ tốn 192&ndash;576 USD/tháng đều đặn tháng nào cũng mất, trong khi bỏ 1 ngày sửa code hoàn vốn chỉ sau <strong>1,7 tháng xuống còn 0,5 tháng (hai tuần)</strong> và kéo p95 từ <code>27,73 ms</code> xuống tận <code>0,47 ms</code>!</li>
</ul>

<p><strong>Bằng chứng ngoài đời ở quy mô triệu người dùng &mdash; Discord (03/2023):</strong> Trên blog kỹ thuật chính thức (<a href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">How Discord Stores Trillions of Messages</a>), Discord công bố quá trình chuyển hệ thống lưu tin nhắn từ <strong>177 nút Cassandra</strong> đầu năm 2022 sang <strong>72 nút ScyllaDB</strong> (tháng 5/2022) kết hợp viết lớp dịch vụ dữ liệu bằng Rust có cơ chế gom request trùng (request coalescing). Thay vì tiếp tục mua thêm máy cho cụm cũ bị nghẽn thu gom rác (GC), họ sửa kiến trúc và mã nguồn: thu gọn hơn một nửa số máy (giảm mạnh chi phí hạ tầng) mà vẫn kéo p99 đọc tin cũ từ <code>40&ndash;125 ms</code> xuống <code>15 ms</code> và p99 ghi từ <code>5&ndash;70 ms</code> xuống <code>5 ms</code>.</p>

<h3>4. Autoscale và ngưỡng: khởi động nguội, giật cục (flapping), tăng máy trước giờ G và trần cứng (Demo 4)</h3>

<p>Khi lưu lượng trong ngày lên xuống rất gắt (như LabFlow mở đăng ký lúc 07:00 hoặc đợt flash sale trên Shopee), nuôi 10 máy lúc 3 giờ sáng thì lãng phí, còn giữ 2 máy cả ngày thì sập lúc 07:00. <strong>Autoscale (tự động co giãn)</strong> &mdash; ví dụ <strong>HPA (Horizontal Pod Autoscaler &mdash; bộ tự động co giãn số pod theo chiều ngang)</strong> trên Kubernetes, phần mà bạn sẽ học kỹ ở khoá <a href="/courses/kubernetes">Kubernetes</a> và bài <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-3-hpa">6.3 Horizontal Pod Autoscaler</a>, cũng như góc vận hành ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">Vận hành hệ thống lớn &mdash; 2.3 Tự co giãn chạy được</a> &mdash; tự thêm hoặc bớt bản sao dựa trên chỉ số trực tiếp.</p>

<p>Quay lại quán phở: autoscale giống như việc bạn gọi thêm nhân viên thời vụ mỗi khi bàn kín 65% (chứ không đợi kín 95% mới gọi, vì họ cần 20 phút chạy xe tới quán = <em>cold start</em>), không đuổi họ về ngay sau khi có 1 bàn đứng dậy (= <em>stabilization window</em>, cửa sổ ổn định), và luôn giới hạn gọi tối đa bao nhiêu người (= <code>maxReplicas</code>) để lỡ có nhóm phá đám đứng xếp hàng giả cũng không làm quán vỡ quỹ lương. Bốn ràng buộc vật lý bắt buộc của autoscale:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Tín hiệu</span><span class="lz-t">CPU vs RPS / Hàng đợi</span><span class="lz-d">CPU hợp với API nặng tính toán, nhưng API chờ CSDL hoặc cổng LLM chỉ ăn 15% CPU kể cả khi hàng đợi nổ tung &mdash; lúc đó phải dùng RPS, số request đang chờ hoặc độ dài hàng đợi.</span></div>
<div class="lz-step"><span class="lz-k">2. Ngưỡng</span><span class="lz-t">Đặt 60&ndash;70%, đừng đặt 90%</span><span class="lz-d">Pod mới cần <code>chu kỳ thu chỉ số + kéo ảnh/khởi động + làm nóng JIT</code> giây mới nhận tải. Ngưỡng 65% chừa 35% sức chịu cho pod cũ gánh đỡ trong lúc pod mới đang lên.</span></div>
<div class="lz-step"><span class="lz-k">3. Ổn định</span><span class="lz-t">Chặn giật cục (flapping)</span><span class="lz-d">Tăng nhanh, giảm chậm (vd <code>stabilizationWindowSeconds: 300</code>). Giảm pod ngay khi tải vừa chùng vài giây gây nhảy lên&ndash;xuống liên tục (flapping / thrashing) và xoá sạch cache ấm.</span></div>
<div class="lz-step"><span class="lz-k">4. Chốt chặn</span><span class="lz-t">Pre-scale + trần maxReplicas</span><span class="lz-d">HPA phản ứng thụ động không thắng nổi cú sốc 10&times; trong 10 giây nếu cold start mất 35 giây &mdash; hãy hẹn giờ nâng sẵn máy trước giờ G, và LUÔN đặt <code>maxReplicas</code> để khoá cả kết nối CSDL lẫn hoá đơn.</span></div>
</div>

<p>Công thức lõi của Kubernetes HPA rất gọn: <code>desiredReplicas = ceil(currentReplicas &times; (currentMetricValue / desiredMetricValue))</code>. Ta mô phỏng vòng điều khiển đó theo từng giây trong <code>chay/perf-12-2-chi-phi/04-autoscale-simulator.mjs</code> (Node 22+, tính toán tất định, không gói ngoài) trên hai tình huống: (A) đợt mở đăng ký LabFlow có sóng cao điểm dao động (<code>25 &rarr; 215 RPS</code>), và (B) đợt bot spam <code>900 RPS</code> để nhìn tận mắt hậu quả của việc quên đặt trần <code>maxReplicas</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-12-2-chi-phi/04-autoscale-simulator.mjs</span>
<span class="tok-comment">// Mo phong vong lap Autoscale (kieu Kubernetes HPA, chu ky 15s) theo tung giay:</span>
<span class="tok-comment">//   Phan A: Dot mo dang ky LabFlow (25 -&gt; 215 RPS, dao dong 135&lt;-&gt;215 RPS)</span>
<span class="tok-comment">//   Phan B: Dot bot spam 900 RPS ("Denial of Wallet") co vs khong co tran maxReplicas</span>
<span class="tok-comment">// Chay tren Node 22+, khong can goi npm ngoai.</span>

const POD_CAPACITY_RPS = 45;
const POD_COST_PER_MIN = 0.002; <span class="tok-comment">// Don gia tham chieu: $0.12/gio/pod</span>

function registrationTraffic(sec) {
  if (sec &lt; 30) return 25;
  if (sec &lt; 45) return Math.round(25 + ((sec - 30) / 15) * 185);
  if (sec &lt; 210) return (sec - 45) % 30 &lt; 15 ? 215 : 135;
  if (sec &lt; 235) return Math.round(175 - ((sec - 210) / 25) * 145);
  return 30;
}

function botAttackTraffic(sec) {
  if (sec &lt; 30) return 25;
  if (sec &lt; 270) return 900;
  return 25;
}

function simulateHpa({
  name, trafficFn, durationSec = 300, minReplicas = 2, maxReplicas = 10,
  targetCpuPct = 65, coldStartSec = 35, stabilizationDownSec = 60,
  preScaleAtSec = null, preScaleMin = null,
}) {
  let readyReplicas = minReplicas;
  const startingQueue = [];
  const desiredHistory = [];
  let totalReqs = 0, droppedReqs = 0, sloBadSec = 0;
  let scaleUpCount = 0, scaleDownCount = 0, podSeconds = 0, peakPods = minReplicas;

  for (let sec = 0; sec &lt; durationSec; sec++) {
    while (startingQueue.length &amp;&amp; startingQueue[0] &lt;= sec) {
      startingQueue.shift();
      readyReplicas++;
    }
    const rps = trafficFn(sec);
    const activeMin = preScaleAtSec !== null &amp;&amp; sec &gt;= preScaleAtSec &amp;&amp; sec &lt; 215 ? preScaleMin : minReplicas;
    const totalPodsBilled = readyReplicas + startingQueue.length;
    podSeconds += totalPodsBilled;
    if (totalPodsBilled &gt; peakPods) peakPods = totalPodsBilled;

    const capacity = readyReplicas * POD_CAPACITY_RPS;
    totalReqs += rps;
    if (rps &gt; capacity) {
      droppedReqs += rps - capacity;
      sloBadSec++;
    } else if (rps / capacity &gt; 0.85) {
      sloBadSec++;
    }

    const currentCpuPct = Math.min(100, (rps / Math.max(1, capacity)) * 100);
    let rawDesired = Math.ceil(readyReplicas * (currentCpuPct / targetCpuPct));
    rawDesired = Math.max(activeMin, Math.min(maxReplicas, rawDesired));
    desiredHistory.push(rawDesired);
    if (desiredHistory.length &gt; Math.max(1, stabilizationDownSec)) desiredHistory.shift();

    const stabilizedDesired =
      rawDesired &lt; totalPodsBilled &amp;&amp; stabilizationDownSec &gt; 0
        ? Math.max(...desiredHistory)
        : rawDesired;
    const targetTotal = Math.max(activeMin, Math.min(maxReplicas, stabilizedDesired));

    if (sec % 15 === 0 &amp;&amp; targetTotal !== totalPodsBilled) {
      if (targetTotal &gt; totalPodsBilled) {
        for (let k = 0; k &lt; targetTotal - totalPodsBilled; k++) startingQueue.push(sec + coldStartSec);
        scaleUpCount++;
      } else {
        let rem = totalPodsBilled - targetTotal;
        while (rem &gt; 0 &amp;&amp; startingQueue.length &gt; 0) { startingQueue.pop(); rem--; }
        readyReplicas = Math.max(activeMin, readyReplicas - rem);
        scaleDownCount++;
      }
    }
  }

  return {
    name, peakPods, flips: &#96;&#36;{scaleUpCount}/&#36;{scaleDownCount}&#96;, sloBadSec,
    dropPct: (droppedReqs / totalReqs) * 100,
    podMinutes: podSeconds / 60,
    costUsd: (podSeconds / 60) * POD_COST_PER_MIN,
  };
}

console.log('=== DEMO 4: MO PHONG AUTOSCALE (NGUONG, COLD START, FLAPPING &amp; DENIAL OF WALLET) ===');
console.log(&#96;1 pod chiu toi da &#36;{POD_CAPACITY_RPS} RPS | Chu ky HPA: 15s | Don gia tham chieu: &#36;&#36;{(POD_COST_PER_MIN * 60).toFixed(2)}/gio/pod | Cua so: 300s&#96;);
console.log('');
console.log('PHAN A — DOT MO DANG KY LABFLOW (25 -&gt; 215 RPS, dao dong song 135&lt;-&gt;215 RPS):');
console.log('Chinh sach HPA                                 | Peak | Len/Xuong | Giay hong SLO | Rot (%) | Pod-phut');
console.log('-----------------------------------------------+------+-----------+---------------+---------+---------');

const policiesA = [
  simulateHpa({ name: '1. Ngay tho (CPU 85%, cold 45s, stabDown 0s)', trafficFn: registrationTraffic, targetCpuPct: 85, coldStartSec: 45, stabilizationDownSec: 0, maxReplicas: 10 }),
  simulateHpa({ name: '2. Tinh chinh (CPU 65%, cold 20s, stabDown 90s)', trafficFn: registrationTraffic, targetCpuPct: 65, coldStartSec: 20, stabilizationDownSec: 90, maxReplicas: 10 }),
  simulateHpa({ name: '3. Pre-scale truoc gio G (min=7 @ t=10s) + HPA', trafficFn: registrationTraffic, targetCpuPct: 65, coldStartSec: 20, stabilizationDownSec: 90, maxReplicas: 10, preScaleAtSec: 10, preScaleMin: 7 }),
];
for (const p of policiesA) {
  console.log(&#96;&#36;{p.name.padEnd(46)} | &#36;{String(p.peakPods).padStart(4)} | &#36;{p.flips.padStart(9)} | &#36;{String(p.sloBadSec).padStart(13)} | &#36;{p.dropPct.toFixed(2).padStart(7)} | &#36;{p.podMinutes.toFixed(1).padStart(8)}&#96;);
}

console.log('');
console.log('PHAN B — DOT BOT SPAM 900 RPS (TAN CONG "DENIAL OF WALLET" 4 PHUT):');
console.log('Chinh sach tran maxReplicas                    | Peak | Pod-phut | Chi phi 5p | Uoc tinh neu keo 24h');
console.log('-----------------------------------------------+------+----------+------------+---------------------');

const policiesB = [
  simulateHpa({ name: '4. QUEN dat tran (maxReplicas = 100)', trafficFn: botAttackTraffic, targetCpuPct: 65, coldStartSec: 20, stabilizationDownSec: 90, maxReplicas: 100 }),
  simulateHpa({ name: '5. Co tran cung (maxReplicas = 8) + edge limit', trafficFn: botAttackTraffic, targetCpuPct: 65, coldStartSec: 20, stabilizationDownSec: 90, maxReplicas: 8 }),
];
for (const p of policiesB) {
  const est24h = p.costUsd * (24 * 60 / 5);
  console.log(&#96;&#36;{p.name.padEnd(46)} | &#36;{String(p.peakPods).padStart(4)} | &#36;{p.podMinutes.toFixed(1).padStart(8)} | &#36;&#36;{p.costUsd.toFixed(4).padStart(9)} | &#36;&#36;{est24h.toFixed(2).padStart(19)}&#96;);
}
console.log(&#96;=&gt; Dat tran maxReplicas=8 cat giam &#36;{(policiesB[0].podMinutes / policiesB[1].podMinutes).toFixed(1)}x luong pod bi bot ep mo khi chua kip bat WAF.&#96;);</code></pre>

<p>Kết quả chạy thật (đo trên máy soạn macOS arm64, Node 26.8.1, mô phỏng tất định từ đúng các giả định đã nêu):</p>
<div class="out">=== DEMO 4: MO PHONG AUTOSCALE (NGUONG, COLD START, FLAPPING &amp; DENIAL OF WALLET) ===
1 pod chiu toi da 45 RPS | Chu ky HPA: 15s | Don gia tham chieu: $0.12/gio/pod | Cua so: 300s

PHAN A — DOT MO DANG KY LABFLOW (25 -&gt; 215 RPS, dao dong song 135&lt;-&gt;215 RPS):
Chinh sach HPA                                 | Peak | Len/Xuong | Giay hong SLO | Rot (%) | Pod-phut
-----------------------------------------------+------+-----------+---------------+---------+---------
1. Ngay tho (CPU 85%, cold 45s, stabDown 0s)   |    5 |       5/4 |           149 |   21.18 |     16.5
2. Tinh chinh (CPU 65%, cold 20s, stabDown 90s) |    8 |       3/0 |            45 |    8.63 |     32.9
3. Pre-scale truoc gio G (min=7 @ t=10s) + HPA |    8 |       2/0 |             0 |    0.00 |     37.9

PHAN B — DOT BOT SPAM 900 RPS (TAN CONG "DENIAL OF WALLET" 4 PHUT):
Chinh sach tran maxReplicas                    | Peak | Pod-phut | Chi phi 5p | Uoc tinh neu keo 24h
-----------------------------------------------+------+----------+------------+---------------------
4. QUEN dat tran (maxReplicas = 100)           |   31 |     95.5 | $   0.1910 | $              55.02
5. Co tran cung (maxReplicas = 8) + edge limit |    8 |     34.4 | $   0.0688 | $              19.81
=&gt; Dat tran maxReplicas=8 cat giam 2.8x luong pod bi bot ep mo khi chua kip bat WAF.</div>

<p>Nhìn từng tham số autoscale hiện hình rõ mồn một trên bảng số:</p>
<ul>
  <li><strong>Chính sách ngây thơ (#1):</strong> Đặt ngưỡng CPU quá sát (85%), cold start 45 giây và không có cửa sổ ổn định (0s) khiến cụm giật cục lên <code>5</code> lần / xuống <code>4</code> lần, hỏng SLO tới <code>149/300</code> giây và làm rớt <code>21,18%</code> lượt đăng ký của sinh viên.</li>
  <li><strong>Chính sách tinh chỉnh (#2):</strong> Hạ ngưỡng CPU về 65%, rút gọn ảnh container xuống cold start 20 giây và thêm cửa sổ ổn định giảm 90 giây đã triệt tiêu hoàn toàn flapping (<code>3/0</code>) và kéo tỉ lệ rớt xuống <code>8,63%</code> &mdash; nhưng <em>vẫn</em> hỏng 45 giây ngay cú bật tải 15 giây đầu tiên vì vật lý không cho phép một pod cần 20 giây khởi động kịp đỡ cú sốc 15 giây!</li>
  <li><strong>Pre-scale trước giờ G + HPA (#3):</strong> Nâng <code>minReplicas</code> trước giờ mở cổng 07:00 đã biết trước giúp đạt <strong>0 giây hỏng SLO và 0,00% rớt request</strong>, chỉ tốn thêm 5 pod-phút (<code>37,9 vs 32,9</code>).</li>
</ul>

<p>Dưới đây là tệp cấu hình <code>HorizontalPodAutoscaler</code> (<code>autoscaling/v2</code>) chuẩn của Kubernetes thể hiện đúng các chốt chặn đó <em>(đoạn này không chạy trong bài &mdash; cần cụm Kubernetes có metrics-server; hành vi vòng điều khiển tương đương đã chạy ở Demo 4 phía trên, và bạn sẽ triển khai thật trên cụm ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-3-hpa">Kubernetes &mdash; 6.3 Horizontal Pod Autoscaler</a>)</em>:</p>

<pre><code class="language-yaml"><span class="tok-comment"># k8s/labflow-api-hpa.yaml (minh hoa — can cum Kubernetes co metrics-server)</span>
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: labflow-api-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: labflow-api
  minReplicas: 2
  maxReplicas: 8                  <span class="tok-comment"># Tran cung chi phi &amp; ket noi CSDL (8 pod * 10 pool = 80 &lt; max_connections)</span>
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 65  <span class="tok-comment"># Chua 35% khoang trong de do tai trong luc pod moi dang khoi dong</span>
  behavior:
    scaleUp:
      stabilizationWindowSeconds: 0
      policies:
        - type: Percent
          value: 100              <span class="tok-comment"># Tang nhanh (toi da gap doi moi 30 giay)</span>
          periodSeconds: 30
    scaleDown:
      stabilizationWindowSeconds: 300  <span class="tok-comment"># Giu pod 5 phut sau khi tai giam de chong flapping</span>
      policies:
        - type: Pods
          value: 1
          periodSeconds: 60</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; tin rằng bật autoscale là tự động miễn nhiễm với flash sale hay DDoS.</strong> Hai thảm hoạ xảy ra hằng tháng: (1) cú sốc tải 10&times; ập vào trong 5 giây (mở đăng ký môn FPTU hoặc một link TikTok lên xu hướng) trong khi pod mất 40 giây mới kéo ảnh, khởi động và làm nóng &mdash; pod cũ chết OOM trước khi pod mới kịp Ready; (2) bot đánh vào API tốn CPU và bộ autoscale quên đặt trần lại ngoan ngoãn mở 30+ pod phục vụ kẻ tấn công, biến sự cố thành hoá đơn hàng chục nghìn USD. Luôn ghép autoscale với pre-scaling hẹn giờ trước sự kiện biết trước, đặt trần cứng <code>maxReplicas</code>, và chặn bằng rate limit / WAF ở tầng biên Cloudflare (sẽ học kỹ ở <a href="/courses/ddos-protection/learn?lessonSlug=ddos-11-1-autoscale">Chống DDoS &mdash; 11.1 Autoscale chống DDoS: cứu hay thành hoá đơn?</a>).</p></div>

<h3>5. Tình huống &ldquo;Nếu&hellip; thì sao?&rdquo;, sự cố thật và góc kẻ xấu</h3>

<ul>
  <li><strong>Nếu API của bạn bị nghẽn I/O (chờ PostgreSQL hoặc cổng LLM) mà bạn lại đặt autoscale theo CPU 65% thì sao?</strong> Các pod chỉ ăn 18% CPU trong khi 400 request đang xếp hàng chờ khoá CSDL hoặc socket upstream, nên HPA không mở thêm một pod nào &mdash; hoặc tệ hơn, nếu bạn đổi sang autoscale theo số request đang xử lý mà chưa giải quyết khoá CSDL, pod mới mở ra chỉ đổ thêm kết nối vào PostgreSQL và làm độ trễ còn tệ hơn (y hệt Demo 2 Phần B). Hãy chọn tín hiệu khớp đúng nút thắt: CPU cho việc nặng tính toán, RPS/độ dài hàng đợi cho I/O không trạng thái, còn nếu nút thắt nằm ở CSDL thì phải cache, thêm bản sao đọc hoặc đưa qua hàng đợi.</li>
  <li><strong>Nếu bạn nâng cấp từ VPS 24 USD lên VPS 48 USD (gấp đôi số vCPU) nhưng vẫn chạy đúng 1 tiến trình Express Node.js đơn luồng thì sao?</strong> Một vòng lặp sự kiện (event loop) Node.js chỉ dùng tối đa <strong>một nhân CPU</strong> để chạy JavaScript. Tăng gấp đôi vCPU cho VPS sẽ cho bạn đúng 0% thông lượng JS tăng thêm, trừ khi bạn chạy nhiều worker (bằng <code>node:cluster</code>, PM2 cluster mode, hoặc nhiều container Docker sau nginx) hoặc nhân CPU dư ra dùng để nuôi PostgreSQL/Redis nằm chung trên máy đó!</li>
  <li><strong>Nếu nhóm bạn vội chuyển sang Kubernetes quá sớm chỉ "để có autoscale" thì sao?</strong> Nhớ <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-3-paas-vps-kubernetes">Deploy lên VPS &mdash; 14.3 Chọn nền tảng: VPS, PaaS, serverless hay Kubernetes</a> và <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-2-chi-phi">Kubernetes &mdash; 10.2 Chi phí thật của việc chạy Kubernetes</a> (đang soạn): tiền control plane, bộ cân bằng tải, NAT Gateway và giờ công vận hành tạo ra một mặt sàn cố định rất cao. Với sản phẩm nhỏ tải ổn định, một VPS tối ưu tốt + Cloudflare R2/CDN rẻ hơn cụm Kubernetes trên mỗi 1.000 request rất nhiều lần.</li>
</ul>

<p><strong>Sự cố thật &mdash; AWS us-east-1 (07/12/2021):</strong> Trong bản tổng kết sự cố chính thức (<a href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">Summary of the AWS Service Event in the Northern Virginia Region</a>), AWS ghi nhận một <strong>hoạt động tự động tăng dung lượng (automated scaling)</strong> của một dịch vụ trên mạng chính đã kích hoạt hành vi bất thường của rất nhiều client trong mạng nội bộ, làm lưu lượng kết nối vọt lên và gây nghẽn các thiết bị mạng nối giữa hai mạng. Bài học cho mọi kế hoạch mở rộng: tăng quy mô một tầng không bao giờ tách rời khỏi phần còn lại &mdash; luôn kiểm xem hồ kết nối CSDL, bộ cân bằng tải, cache và mạng nội bộ phía sau chịu được gì khi số bản sao đột ngột nhảy vọt.</p>

<p><strong>Góc kẻ xấu &mdash; Tấn công đốt ví (EDoS &mdash; Economic Denial of Sustainability / &ldquo;Denial of Wallet&rdquo;):</strong> DDoS cổ điển nhằm làm sập máy chủ; còn trên hạ tầng cloud có autoscale hoặc serverless tính tiền theo lượt gọi, kẻ xấu lại chọn gửi từng đợt truy vấn phá cache (ví dụ chèn chuỗi ngẫu nhiên <code>?q=abc123</code> để xuyên qua CDN, hoặc gọi liên tục API tìm kiếm/xuất PDF nặng) ở mức vừa đủ không làm sập ngay nhưng ép autoscale bật hàng chục máy. Demo 4 Phần B vừa chứng minh <code>maxReplicas = 100</code> bị ép bung tới <code>31</code> pod (tốn gấp <code>2,8&times;</code> lượng pod-phút so với cụm có trần) chỉ trong 4 phút spam 900 RPS. <strong>Cách phòng cụ thể:</strong> (1) đặt Cloudflare WAF và giới hạn tốc độ theo IP (rate limit) ở tầng biên trước khi request chạm vào máy gốc; (2) lọc bỏ query string lạ trong Cache Rules của CDN để kẻ xấu không phá cache được (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-9-3-cdn">Bài 9.3</a>); (3) luôn đặt trần cứng <code>maxReplicas</code> ở mọi autoscale &mdash; cùng tư duy với chốt tiền theo ngày hai mức (mức mềm cắt việc nền, mức cứng cắt tất cả) mà cuongthai.com đang áp dụng cho cổng AI; và (4) bật cảnh báo bất thường hoá đơn theo giờ, không chờ cuối tháng mới mở sao kê.</p>

<h3>Ở công ty làm thế nào</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đặt bảng đơn giá cạnh chỉ số RED</div><div class="lz-nsub">Đội FinOps (quản trị chi phí cloud) và SRE theo dõi <code>USD / 1 triệu request</code> (hoặc <code>USD / 1.000 đơn hàng</code>) cho từng dịch vụ mỗi tuần ngay cạnh p95. Nếu một lần deploy lỗi làm CPU mỗi request tăng gấp đôi, HPA sẽ tự âm thầm bật gấp đôi số pod &mdash; nhìn đơn giá sẽ bắt ra ngay (chi tiết hơn sẽ học ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-4-chi-phi">Vận hành hệ thống lớn &mdash; 2.4 Chi phí trên mỗi người dùng</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Đề xuất hoàn vốn một trang trước khi refactor lớn</div><div class="lz-nsub">Trước khi xin 2 sprint viết lại một module để tối ưu, kỹ sư gửi tech lead bảng số: tiền máy hiện tại, RPS đo thử sau tối ưu, số tuần công cần bỏ và số tháng hoàn vốn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Quy trình pre-scaling hẹn giờ trước ngày cao điểm</div><div class="lz-nsub">Trước đợt flash sale hay mở đăng ký môn, đội vận hành nâng <code>minReplicas</code> sớm 30&ndash;60 phút, rà lại <code>maxReplicas &times; poolSize &lt; max_connections</code> của PostgreSQL và kiểm tỉ lệ trúng cache CDN.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Trần cứng + chủ động xả tải thay vì scale vô hạn</div><div class="lz-nsub">Mọi bộ autoscale đều có trần <code>maxReplicas</code> đã duyệt và chuông báo tiền. Vượt trần đó, hệ thống chủ động xả tải các việc không thiết yếu (trả HTTP 429/503 hoặc đẩy vào hàng đợi) thay vì làm sập PostgreSQL hay đốt sạch ngân sách quý.</div></div></div>
</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] Khi VPS chạy Express + PostgreSQL bắt đầu chậm, bạn chọn nâng VPS to hơn (scale dọc) hay mua thêm VPS thứ hai (scale ngang)?</strong>
    <br><em>Câu trả lời mẫu:</em> Trước hết tôi đo xem nút thắt thật nằm ở đâu (CPU, RAM, đĩa hay truy vấn SQL chậm). Nếu do thiếu index hoặc N+1 thì sửa code trước. Nếu phần cứng thật sự bão hoà, với web nhỏ thì scale dọc thường là bước đầu nhanh và rẻ nhất vì không phải sửa app thành stateless &mdash; chỉ cần nhớ chạy nhiều worker Node.js (như <code>node:cluster</code>) để tận dụng hết số nhân CPU mới. Chuyển sang scale ngang khi cần độ sẵn sàng cao (không chết cả web khi 1 máy sập), chạm trần phần cứng hoặc tải có đỉnh nhọn cần autoscale.
    <br><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> Điều gì hỏng đầu tiên nếu bạn đặt hai bản sao Express sinh viên sau nginx mà chưa sửa code? (Session/rate limit lưu trong RAM bị lệch giữa hai máy, tệp tải lên lưu trên đĩa cục bộ bị mất khi request sang máy kia, cron job chạy đúp hai lần, và số kết nối PostgreSQL tăng gấp đôi.)
    <br><em>Lỗi hay gặp:</em> Đáp "luôn scale ngang vì hiện đại hơn" mà bỏ qua trạng thái, khoá CSDL dùng chung và công vận hành.</li>
  <li><strong>[1&ndash;2 năm] Đội em tăng gấp đôi số pod Kubernetes từ 4 lên 8 lúc cao điểm mà RPS gần như đứng yên, p95 vẫn xấu. Vì sao, và điều đó ảnh hưởng gì tới chi phí?</strong>
    <br><em>Câu trả lời mẫu:</em> Đó là dấu hiệu điển hình của nút thắt dùng chung ở tầng sau (Định luật Amdahl): nút thắt không nằm ở CPU app mà ở tài nguyên chung như khoá dòng PostgreSQL, câu SQL thiếu index, CPU máy CSDL chạm trần, giới hạn tốc độ API ngoài hoặc connection pool cạn. Tăng gấp đôi pod làm đơn giá mỗi request tăng gần gấp đôi trong khi không thêm được thông lượng &mdash; lại còn có nguy cơ vượt <code>max_connections</code> của PostgreSQL. Tôi sẽ kiểm ngay <code>pg_stat_activity</code>, <code>pg_locks</code>, thời gian chờ pool và CPU của từng pod trước khi đụng tới số replica.
    <br><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> Tính <code>maxReplicas</code> an toàn theo <code>max_connections</code> PostgreSQL thế nào? (<code>maxReplicas &times; pool_mỗi_pod + phần_dự_phòng &lt; max_connections</code>, hoặc chắn PgBouncer chế độ transaction pooling phía trước.)
    <br><em>Lỗi hay gặp:</em> Đề xuất "tăng thêm lên 16 pod" hoặc "hạ ngưỡng CPU của HPA" mà không kiểm tầng CSDL phía sau.</li>
  <li><strong>[1&ndash;2 năm] Một anh senior muốn dành 2 tuần để tối ưu một service đang chạy trên 3 máy cloud giá 40 USD/tháng/máy. Bạn quyết định sửa code hay mua máy thế nào?</strong>
    <br><em>Câu trả lời mẫu:</em> Đo trước rồi tính bảng hoàn vốn (break-even). Giả sử tối ưu xong bỏ được 2 trên 3 máy thì tiết kiệm 80 USD/tháng, trong khi 2 tuần lương kỹ sư senior tốn hàng nghìn USD &mdash; mất vài năm mới hoàn vốn. Trừ phi độ trễ đang vi phạm SLO hoặc tải sắp tăng gấp 10 lần (biến 80 USD thành 800+ USD/tháng), mua máy lúc này kinh tế hơn nhiều. Ngược lại, nếu chỉ tốn 1 ngày thêm index hoặc sửa vòng lặp O(N&sup2;) mà cắt nửa hoá đơn 600 USD/tháng thì hoàn vốn trong chưa đầy 1 tháng &mdash; sửa code thắng áp đảo.
    <br><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> Ngoài tiền máy hằng tháng, khi nào bắt buộc vẫn phải sửa code dù thời gian hoàn vốn phần cứng có vẻ lâu? (Khi độ trễ p99 của từng request đơn lẻ vi phạm SLO &mdash; mua thêm máy ngang không làm một câu truy vấn tuần tự chậm 2 giây chạy nhanh hơn được.)
    <br><em>Lỗi hay gặp:</em> Trả lời theo cảm tính ("lập trình viên giỏi lúc nào cũng phải tối ưu code") thay vì đặt giờ công, hoá đơn máy và SLO lên cùng một bàn cân.</li>
  <li><strong>[3+ năm] Kubernetes HPA của công ty đặt ngưỡng CPU 80%, nhưng sáng nào 09:00 tải bật lên cũng dính lỗi 5xx suốt 60 giây, sau đó pod cứ nhảy lên nhảy xuống liên tục. Bạn xử lý cả hai lỗi thế nào?</strong>
    <br><em>Câu trả lời mẫu:</em> Có hai lỗi tách biệt: (1) Ngưỡng 80% chừa quá ít khoảng trống cho độ trễ phát hiện + kéo ảnh + khởi động + làm nóng JIT (30&ndash;60s), nên đợt tải đầu làm bão hoà pod cũ trước khi pod mới kịp Ready. Sửa bằng cách hạ ngưỡng về ~60&ndash;65%, giảm thời gian cold start của container và thêm pre-scaling hẹn giờ trước mốc 09:00 đã biết trước. (2) Pod nhảy lên&ndash;xuống liên tục là flapping do thiếu hoặc đặt quá ngắn cửa sổ ổn định giảm; cấu hình <code>behavior.scaleDown.stabilizationWindowSeconds</code> (vd 300s) và giới hạn nhịp giảm pod. Cuối cùng, rà kỹ trần <code>maxReplicas</code> và bật rate limit tầng biên để chống Denial of Wallet.
    <br><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> Nếu dịch vụ đó nghẽn I/O nên CPU chẳng bao giờ tới 65% dù p95 đã lên 2 giây thì đổi thế nào? (Đổi tín hiệu HPA sang custom metrics như RPS mỗi pod, số request đang xử lý hoặc độ dài hàng đợi &mdash; sau khi chắc chắn CSDL phía sau gánh được thêm pod.)
    <br><em>Lỗi hay gặp:</em> Kéo <code>stabilizationWindowSeconds</code> về 0 vì tưởng "tắt pod càng sớm càng đỡ tốn tiền", thực tế lại làm cụm giật cục liên tục và mất cache ấm.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy <code>node chay/perf-12-2-chi-phi/01-cost-per-1k-req.mjs</code> với giá trị mặc định, sau đó chạy lại với VPS đắt hơn và đường cong tải gắt hơn: <code>VPS_MONTHLY_USD=48 PEAK_TO_AVG=6 node chay/perf-12-2-chi-phi/01-cost-per-1k-req.mjs</code>. Ghi lại mức chênh lệch của <code>$/1.000 req</code> giữa dòng #1 (ảo giác 100% trần SLO) và dòng #3 (tải thật).</li>
  <li>Chạy <code>node chay/perf-12-2-chi-phi/02-vertical-vs-horizontal.mjs</code> rồi đối chiếu hai cột <code>Hieu suat</code> và <code>$/1 trieu req</code> giữa Phần A (<code>/api/schedule/score</code>) và Phần B (<code>/api/bookings/confirm</code>). Tự viết 2 câu giải thích vì sao 4 worker lại đắt gần gấp 4 lần mỗi request ở Phần B.</li>
  <li>Chạy <code>node chay/perf-12-2-chi-phi/03-optimize-vs-buy.mjs</code> và xác định chính xác mốc tải đỉnh (RPS) trong bảng hoàn vốn mà thời gian hoàn vốn giờ công tụt xuống dưới 2 tháng.</li>
  <li>Mở <code>chay/perf-12-2-chi-phi/04-autoscale-simulator.mjs</code>, thử tạm đổi <code>coldStartSec</code> của Chính sách #2 từ <code>20</code> xuống <code>5</code> (giả lập ảnh gọn khởi động siêu nhanh) và <code>maxReplicas</code> của Chính sách #4 từ <code>100</code> xuống <code>12</code>, chạy lại và ghi nhận <code>Rot (%)</code> giảm bao nhiêu cùng mức trần hoá đơn 24h khi bị bot tấn công. Sửa xong trả tệp về như cũ.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả 4 script thoát với mã <code>0</code> và <code>0%</code> lỗi kết nối ngoài ý muốn, bạn nêu được đúng hệ số nhân giữa giá trần và giá thực tế khi <code>PEAK_TO_AVG=6</code> đo trên chính máy mình ở Demo 1, và viết xong bản đề xuất mở rộng 4 dòng cho API dự án xuyên suốt của bạn (từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Bài 12.1</a>) sẵn sàng nộp ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-6-lab">Lab chương 12</a>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Cost per 1,000 requests (Chi phí mỗi 1.000 request)</span><span class="v">Tổng tiền hạ tầng hằng tháng chia cho số nghìn request phục vụ thật, đã trừ khoảng trống an toàn và giờ vắng khách.</span></div>
  <div class="kv"><span class="k">Vertical scaling / Scale up (Mở rộng dọc)</span><span class="v">Nâng cấp lên một máy chủ lớn hơn (nhiều CPU/RAM hơn) &mdash; nhanh, ít sửa code nhưng có trần phần cứng và rủi ro điểm hỏng đơn.</span></div>
  <div class="kv"><span class="k">Horizontal scaling / Scale out (Mở rộng ngang)</span><span class="v">Chạy nhiều bản sao không trạng thái sau bộ cân bằng tải để tăng tổng thông lượng và chịu hỏng nút.</span></div>
  <div class="kv"><span class="k">Amdahl&#39;s Law (Định luật Amdahl)</span><span class="v">Mức tăng tốc khi thêm máy song song luôn bị chặn trần bởi phần việc phải chạy tuần tự (như khoá ghi dùng chung ở CSDL).</span></div>
  <div class="kv"><span class="k">Payback period / Break-even (Thời gian hoàn vốn)</span><span class="v">Chi phí giờ công tối ưu chia cho tiền máy tiết kiệm hằng tháng &mdash; thước đo quyết định sửa code hay mua máy.</span></div>
  <div class="kv"><span class="k">HPA &mdash; Horizontal Pod Autoscaler (Bộ tự co giãn pod ngang)</span><span class="v">Thành phần Kubernetes tự động tăng giảm số pod dựa trên chỉ số CPU, RAM hoặc chỉ số tải tuỳ chỉnh.</span></div>
  <div class="kv"><span class="k">Flapping / Thrashing (Giật cục lên xuống)</span><span class="v">Hiện tượng autoscale liên tục mở rồi tắt máy theo dao động ngắn của tải; khắc phục bằng <code>stabilizationWindowSeconds</code>.</span></div>
  <div class="kv"><span class="k">Denial of Wallet / EDoS (Tấn công đốt ví)</span><span class="v">Chiêu tấn công lợi dụng autoscale không có trần hoặc API tính tiền theo lượt để làm nổ hoá đơn cloud của nạn nhân.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Luôn tính <strong>chi phí trên 1.000 request</strong> từ RPS đạt SLO đo bằng mô hình mở, ở <strong>mức dùng mục tiêu 65%</strong> (chừa 35% headroom) và chia cho hệ số <strong>Đỉnh/Trung bình</strong> thật &mdash; Demo 1 chứng minh đơn giá thật đắt gấp <code>6,15&times;</code> con số ảo giác ở trần 100% benchmark.</li>
  <li><strong>Scale dọc</strong> là bước đi gọn nhất cho web nhỏ và máy chính PostgreSQL; <strong>scale ngang</strong> phát huy sức mạnh trên tầng không trạng thái nặng CPU (Demo 2 Phần A: tăng tốc <code>3,91&times;</code>, hiệu suất 98%) nhưng đốt gần gấp <code>4&times;</code> tiền nếu nút thắt là khoá CSDL dùng chung (Phần B: tăng tốc <code>1,01&times;</code>, đơn giá tăng <code>3,97&times;</code>).</li>
  <li>Quyết định <strong>tối ưu code hay mua máy</strong> bằng số đo trước&ndash;sau và số tháng hoàn vốn: ở tải cao, một bản sửa tra cứu O(1) đánh bại 4 máy code cũ gần <code>10&times;</code> và hoàn vốn trong vài tuần (Demo 3), còn ở tải MVP nhỏ thì giữ máy 24 USD rẻ hơn bỏ công tối ưu sớm.</li>
  <li>Cấu hình <strong>autoscale</strong> theo đúng vật lý: chọn đúng tín hiệu (CPU vs RPS/hàng đợi), đặt ngưỡng khoảng <code>60&ndash;70%</code> để bù thời gian cold start, cài cửa sổ ổn định giảm để triệt tiêu flapping, và dùng <strong>pre-scaling</strong> hẹn giờ trước các cú sốc đã biết trước (Demo 4).</li>
  <li>Không bao giờ bật autoscale thiếu trần: đặt <code>maxReplicas</code> cứng khớp với <code>max_connections</code> của PostgreSQL và ghép với rate limit / WAF ở tầng biên Cloudflare để chặn tấn công đốt ví (Denial of Wallet).</li>
  <li>Tiếp theo ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">Bài 12.3</a>, bạn sẽ khoá chặt các thành quả tối ưu chi phí này bằng kiểm thử chống thoái lui hiệu năng trong CI để không một commit lỗi nào âm thầm nhân đôi tiền máy.</li>
</ul>

<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering &mdash; How Discord Stores Trillions of Messages (2023)</span><span class="lc-sub">Nghiên cứu tình huống thật về việc thu gọn từ 177 nút Cassandra xuống 72 nút ScyllaDB cộng dịch vụ Rust gom request trùng, giảm mạnh cả số máy lẫn p99.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">AWS Post-Event Summary &mdash; Sự cố us-east-1 ngày 07/12/2021</span><span class="lc-sub">Báo cáo sự cố chính thức của AWS cho thấy một hoạt động tự động tăng dung lượng có thể kéo theo nghẽn mạng tầng sau nếu không tính đủ tương tác toàn hệ thống.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected &mdash; Reliability Pillar</span><span class="lc-sub">Tài liệu chính thức về thiết kế thích ứng với biến động nhu cầu, mở rộng dọc/ngang và bảo vệ tài nguyên dùng chung.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book &mdash; Monitoring Distributed Systems</span><span class="lc-sub">Cách bốn tín hiệu vàng (độ trễ, lưu lượng, lỗi, bão hoà) làm nền cho quyết định hoạch định dung lượng và đặt ngưỡng autoscale.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API (node:cluster &amp; node:http)</span><span class="lc-sub">Tra cứu cách chạy nhiều worker HTTP trên cùng một máy chủ đa nhân khi bạn nâng cấp VPS theo chiều dọc.</span></span>
</a>
</div>
`,
    },
    {
      title: "12.3 — Performance regression testing and benchmarks in CI|||12.3 — Kiểm thử thoái lui hiệu năng và benchmark trong CI",
      slug: "perf-12-3-thoai-lui",
      type: "LESSON",
      isFreePreview: true,
      description: "Viết microbenchmark đúng chuẩn (tinybench, JMH), tránh bẫy JIT/DCE, so sánh cặp xen kẽ với nhánh main, đặt ngưỡng thống kê chống thoái lui tích luỹ và lưu lịch sử hiệu năng theo từng commit trong CI.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 &middot; Lesson 12.3 &middot; Capacity planning and preventing regressions</span>
<h2>Fast code today is useless if a harmless Pull Request quietly slows it down next Tuesday</h2>
<p class="lead">In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Lessons 12.1</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-2-chi-phi">12.2</a> you translated measured throughput into peak capacity and cost per request. Yet every engineering team learns a frustrating truth: capacity plans decay the moment normal feature work resumes. A teammate replaces a <code>Set</code> lookup with <code>Array.includes()</code> during a refactor, or accidentally adds a deep JSON clone inside a hot loop, and your API loses half its headroom before peak season even arrives. In this lesson you will build <strong>automated performance regression testing in CI</strong>: writing trustworthy microbenchmarks with <strong>tinybench</strong> and <strong>OpenJDK JMH</strong> without falling into JIT and dead-code traps, comparing Pull Requests against <strong><code>main</code></strong> using <strong>paired interleaved A/B runs</strong> on noisy shared runners, setting <strong>statistically sound regression thresholds</strong> that catch both sudden drops and &ldquo;death by a thousand cuts,&rdquo; and recording <strong>commit-indexed benchmark history</strong> so you can pinpoint the exact offending commit in minutes.</p>

<h3>1. Microbenchmarks (tinybench, JMH) and the traps that make them lie (Demo 1)</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">Java Core 12.1 &mdash; Measuring correctly: why naive benchmarks lie, JMH, latency percentiles and Little&#39;s Law</a>: that lesson introduces why naive <code>System.nanoTime()</code> loops mislead on the JVM and explains core JMH annotations. Here we do <strong>not</strong> repeat Java-only fundamentals &mdash; we compare <strong>Node.js (V8 + tinybench)</strong> and <strong>OpenJDK 21 (HotSpot C2 + JMH)</strong> side by side, prove three classic microbenchmark traps with real measurements on both runtimes, and design microbenchmarks specifically to run as CI regression guards.</p></div>

<p><strong>Everyday analogy &mdash; timing a barista with a broken stopwatch:</strong> Imagine judging whether a new espresso machine is faster by timing only the <em>very first cup</em> while the boiler is still cold (missing warm-up), counting a barista who pretends to pull a shot without ever pouring coffee into a cup (dead-code elimination), and measuring a 15-second drink with a wall clock that only has a minute hand (coarse timer). Every number you write down looks scientific, yet every conclusion is wrong. A <strong>microbenchmark</strong> isolates a single function or algorithm in memory (no network, no PostgreSQL) and executes it thousands of times per second. Because modern runtimes like V8 (Node.js) and HotSpot (Java) aggressively optimize hot code at runtime via a <strong>JIT (Just-In-Time) compiler</strong>, a naive timing loop measures the compiler&#39;s tricks instead of your code.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Trap 1 &middot; Cold start (unwarmed JIT)</span><span class="lz-v">The first few calls run in an interpreter (V8 Ignition / HotSpot Tier 0&ndash;1) and trigger inline-cache misses. Measuring before the optimizing compiler (TurboFan / C2) finishes makes fast code look 3&times;&ndash;12&times; slower.</span></div>
<div class="lz-layer"><span class="lz-k">Trap 2 &middot; Dead Code Elimination (DCE) &amp; Constant Folding</span><span class="lz-v">If your benchmark computes a value and throws it away, the JIT realizes nothing observes the result and deletes the entire loop. If inputs never change, the compiler precomputes the answer once. Always consume results into a <strong>sink / Blackhole</strong> and vary inputs.</span></div>
<div class="lz-layer"><span class="lz-k">Trap 3 &middot; Coarse clock &amp; single-sample timing</span><span class="lz-v"><code>Date.now()</code> has 1 ms resolution &mdash; a 20 &micro;s function measures as <code>0 ms</code>. One single measurement can also catch a random OS interrupt or garbage collection pause. Use nanosecond clocks (<code>process.hrtime.bigint()</code> / <code>System.nanoTime()</code>), batch iterations, and collect dozens of samples.</span></div>
<div class="lz-layer"><span class="lz-k">Trap 4 &middot; Optimizing the wrong layer (Amdahl&#39;s Law)</span><span class="lz-v">Shaving 500 ns off a string formatter while a PostgreSQL query on the same endpoint takes 45,000,000 ns (45 ms) improves real user latency by 0.001%. Profile first (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-2-cpu-prof">Lesson 6.2</a>) to pick which hot functions deserve a CI microbenchmark.</span></div>
</div>

<p>In real projects, never hand-roll naive <code>for</code> loops when mature benchmark harnesses exist. For Node.js / TypeScript (such as LabFlow&#39;s Express backend), <strong><code>tinybench</code></strong> handles warm-up, adaptive iteration counts, high-resolution timers, and summary statistics (mean, median, p99, and <strong>RME% &mdash; Relative Margin of Error</strong>). Here, <strong>RME%</strong> is the relative margin of error of the 95% confidence interval around the mean: values under roughly <strong>2%&ndash;5%</strong> indicate a stable measurement, whereas higher percentages warn that the host is noisy and you should collect more samples or quiet background tasks. For Java / Spring Boot, <strong>OpenJDK JMH (Java Microbenchmark Harness)</strong> forks fresh JVMs (<code>@Fork</code>) to avoid <em>profile pollution</em> across benchmarks, runs dedicated warm-up iterations (<code>@Warmup</code>), and provides <code>Blackhole.consume()</code> to defeat HotSpot C2 dead-code elimination. Profile pollution happens because the JIT compiler optimizes a later benchmark using branch frequencies and type history accumulated from earlier functions in the same JVM (for example, turning a fast inline cache polymorphic), so JMH isolates each benchmark in a fresh JVM process via <code>@Fork</code>.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Illustrative tinybench script for Node.js / TypeScript (LabFlow room availability filter)</span>
<span class="tok-comment">// (Not executed directly in this lesson &mdash; requires installing the &#39;tinybench&#39; npm package;</span>
<span class="tok-comment">//  equivalent warm-up, batching, sink, and RME% behavior runs live in Demo 1 below.)</span>
import { Bench } from &#39;tinybench&#39;;
import { filterSlowIncludes, filterFastSet } from &#39;./room-filter.js&#39;;

const bench = new Bench({ warmupTime: 300, time: 1000 });
let sink = 0;

bench
  .add(&#39;filterSlowIncludes O(N*M)&#39;, () =&gt; {
    sink ^= filterSlowIncludes(rooms, bookedIds).length;
  })
  .add(&#39;filterFastSet O(N+M)&#39;, () =&gt; {
    sink ^= filterFastSet(rooms, bookedIds).length;
  });

await bench.run();
console.table(bench.table());
if (sink === -1) console.log(sink); <span class="tok-comment">// keeps sink observable</span></code></pre>

<pre><code class="language-java"><span class="tok-comment">// Illustrative OpenJDK JMH benchmark for a Spring Boot helper</span>
<span class="tok-comment">// (Not executed directly in this lesson &mdash; requires Maven/Gradle JMH dependencies;</span>
<span class="tok-comment">//  real OpenJDK 21 HotSpot C2 warm-up and DCE proof runs live in Demo 1 Part B below.)</span>
@BenchmarkMode(Mode.AverageTime)
@OutputTimeUnit(TimeUnit.MICROSECONDS)
@Warmup(iterations = 5, time = 1)
@Measurement(iterations = 10, time = 1)
@Fork(2)
@State(Scope.Benchmark)
public class RoomFilterBenchmark {
    private List&lt;String&gt; rooms;
    private Set&lt;String&gt; bookedSet;

    @Setup(Level.Trial)
    public void setup() {
        rooms = TestData.generateRooms(1500);
        bookedSet = new HashSet&lt;&gt;(TestData.generateBooked(400));
    }

    @Benchmark
    public void filterWithSet(Blackhole bh) {
        bh.consume(RoomFilter.findAvailable(rooms, bookedSet));
    }
}</code></pre>

<p><strong>Demo 1 &mdash; Seeing all microbenchmark traps with your own eyes on Node.js v26 and OpenJDK 21 (real measurement):</strong> In <code>chay/perf-12-3-thoai-lui/01-microbenchmark-pitfalls.mjs</code> (plus <code>chay/perf-12-3-thoai-lui/JmhPitfallDemo.java</code> compiled and executed live with OpenJDK 21), we measure LabFlow&#39;s room availability filter (1,500 rooms, 400 booked) across two runtimes: Part A proves V8 cold penalty, <code>Date.now()</code> zero-ms blindness, constant-input/unconsumed-call distortion, and runs a <code>tinybench</code>-style harness comparing <code>Array.includes()</code> (<code>O(N &times; M)</code>) against <code>Set.has()</code> (<code>O(N + M)</code>). Part B runs real HotSpot C2 JIT on OpenJDK 21 to watch C2 warm up and then <em>completely delete</em> a 2,000,000-iteration loop that lacks a volatile sink.</p>

<p><em>Measured on the authoring machine (macOS arm64, Node v26.8.1, OpenJDK 21.0.9), single run &mdash; your machine will differ.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-12-3-thoai-lui/01-microbenchmark-pitfalls.mjs (core tinybench-style harness excerpt)</span>
export function runTinybenchStyle(name, fn, { warmupMs = 150, samples = 35, batchSize = 30 } = {}) {
  let sink = 0;
  const wEnd = process.hrtime.bigint() + BigInt(warmupMs) * 1_000_000n;
  while (process.hrtime.bigint() &lt; wEnd) sink ^= fn().length;

  const perCallUs = [];
  for (let s = 0; s &lt; samples; s++) {
    const t0 = process.hrtime.bigint();
    for (let b = 0; b &lt; batchSize; b++) sink ^= fn().length;
    perCallUs.push(Number(process.hrtime.bigint() - t0) / batchSize / 1000);
  }
  <span class="tok-comment">// Compute median, p95, p99, ops/s, and 95% CI Relative Margin of Error (RME%)</span>
  return summarize(name, perCallUs, sink);
}</code></pre>

<div class="out">Env: darwin arm64 | Node v26.8.1 | Dataset: 1500 rooms, 400 booked
=== PART A: Node.js (V8) Microbenchmark Pitfalls ===
[Pitfall 1 - Cold vs Warm JIT] filterFastSet (sink=0):
  cold call #1 = 255.2us | cold calls 1..4 = [255.2, 110.0, 51.2, 448.5]us
  warmed median (after 1000 runs) = 20.5us | cold_penalty = 12.42x
[Pitfall 2 - Coarse Clock Date.now()] 20 single calls (sink=0):
  Date.now() reported 0ms on 20/20 calls (cannot measure sub-ms functions!)
  process.hrtime.bigint() measured true median = 19.6us
[Pitfall 3 - Unconsumed Constant Call vs Sink + Varied Input] (300000 iters, sink=-1795016275):
  unconsumed constant input = 4.000ms
  varied input + XOR sink   = 6.532ms (ratio=1.63x)
[Proper Harness (tinybench-style)] warm-up 150ms, 35 samples x 30 calls/batch:
  filterSlowIncludes O(N*M) | median=436.8us | p95=445.0us | p99=446.8us | ops/s=2289 | RME=+-0.70% | sink=880
  filterFastSet      O(N+M) | median=24.0us | p95=28.0us | p99=29.8us | ops/s=41640 | RME=+-2.25% | sink=880
  measured_speedup: 18.19x faster with Set (median 436.8us -&gt; 24.0us)

=== PART B: OpenJDK 21 (HotSpot C2) Real Pitfall Verification ===
JVM: OpenJDK 64-Bit Server VM 21.0.9
[JVM Warm-up] 5 consecutive runs of liveLoop(2000000 iters):
  run=1 | elapsed=3.503ms | ns_per_op=1.75 | blackhole_tail=6365
  run=2 | elapsed=3.755ms | ns_per_op=1.88 | blackhole_tail=6365
  run=3 | elapsed=1.128ms | ns_per_op=0.56 | blackhole_tail=6365
  run=4 | elapsed=1.129ms | ns_per_op=0.56 | blackhole_tail=6365
  run=5 | elapsed=1.155ms | ns_per_op=0.58 | blackhole_tail=6365
  warmup_speedup: 3.03x (run1=3.503ms -&gt; run5=1.155ms)
[JVM Dead Code Elimination] After C2 warm-up (2000000 iters):
  deadLoop (no sink/blackhole): elapsed=0.0005ms (0.0003 ns/op) -&gt; JIT eliminated loop!
  liveLoop (volatile blackhole): elapsed=1.1327ms (0.5663 ns/op) -&gt; real work measured
  fake_speedup_from_DCE: 2265.3x</div>

<p>Read every single line of that output. On Node.js, the very first cold call took <strong>255.2 &micro;s</strong> &mdash; <strong>12.42&times; slower</strong> than the warmed median of <strong>20.5 &micro;s</strong>. <code>Date.now()</code> reported <code>0 ms</code> on <strong>20 out of 20</strong> calls. Once properly warmed and batched, <code>Set</code> beat <code>Array.includes()</code> by <strong>18.19&times;</strong> (<code>436.8 &micro;s &rarr; 24.0 &micro;s</code>) with tight <code>RME &plusmn;0.70%&ndash;2.25%</code> (well inside the &lt; 2%&ndash;5% stability threshold, confirming the 95% confidence interval stays tightly clustered around the mean). Even more dramatic is OpenJDK 21 in Part B: once HotSpot C2 compiled <code>deadLoop()</code>, it saw that <code>acc</code> was never read and deleted all 2,000,000 iterations down to <strong>0.0005 ms</strong> (<strong>2,265.3&times; fake speedup!</strong>). Without a <code>Blackhole</code> / <code>volatile</code> sink, a CI microbenchmark can literally celebrate deleting its own test.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; chasing 200-nanosecond microbenchmark wins while a 45-millisecond database query sits right next door.</strong> Microbenchmarks are addictive because green &ldquo;+40% faster!&rdquo; numbers feel great in Pull Request comments. Yet by Amdahl&#39;s Law, speeding up a helper that accounts for 0.1% of an endpoint&#39;s wall time cannot move user p95 by even one millisecond. Reserve CI microbenchmarks for <em>proven CPU hot paths</em> (parsers, serializers, token verifiers, matching/scheduling engines, data-table transforms) identified by real profiling (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-2-cpu-prof">Lesson 6.2</a> / <a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-1-jfr">Lesson 7.1</a>), and never trade readability for nanosecond micro-optimizations.</p></div>

<h3>2. Comparing against the main branch: defeating noisy CI runners with paired interleaved A/B runs (Demo 2)</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-7-3-phuong-sai">GitHub Actions 7.3 &mdash; Same workflow, 100 seconds and 160 seconds</a>: shared cloud runners experience wide run-to-run variance because neighboring VMs compete for the same physical CPU cores. Here we solve the harder question: <strong>how do you accurately compare a PR branch against <code>main</code> inside a noisy CI runner?</strong></p></div>

<p>Earlier in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Lesson 4.5</a> we saw how noisy neighbors break fixed k6 latency thresholds on PRs. Now we isolate the exact code delta between <code>main</code> and your Pull Request on the very same runner.</p>

<p><strong>Everyday analogy &mdash; racing on the same track at the same minute:</strong> Suppose runner A sprints 100 meters yesterday in calm morning air (11.5 seconds) and you write that number in a notebook. Today, runner B runs the exact same speed into a heavy headwind (13.8 seconds). Comparing today&#39;s clock against yesterday&#39;s notebook declares runner B &ldquo;20% slower&rdquo; &mdash; a total illusion. That is an <strong>unpaired comparison</strong> (comparing today&#39;s PR on a noisy CI VM against a saved <code>main</code> number from yesterday). Instead, put runner A and runner B on the <strong>same track, alternating heats A-B-B-A</strong> within the same minute. Even if a gust of wind slows both runners down by 20%, the <em>ratio between them inside each pair</em> stays rock-solid. In performance engineering, this is a <strong>paired interleaved A/B benchmark</strong>.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Check out main &amp; PR together</span><span class="lz-d">Inside the <em>same</em> CI job, check out the PR commit in workspace A and <code>origin/main</code> (or merge-base) via <code>git worktree</code> in workspace B.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Build identically</span><span class="lz-d">Install dependencies and build both directories with the exact same Node/JDK binary and flags so compiler versions match.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Warm up both sides</span><span class="lz-d">Execute warm-up requests/iterations against both <code>main</code> and <code>PR</code> before recording a single measurement.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Interleave A-B-B-A blocks</span><span class="lz-d">Run short alternating blocks (<code>main &rarr; PR</code>, then <code>PR &rarr; main</code>) for 15&ndash;30 pairs so CPU spikes and thermal throttling hit both equally.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Compute per-pair ratio</span><span class="lz-d">Calculate <code>(PR_i - main_i) / main_i</code> on each pair, take the median paired delta, and check consistency across pairs.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Comparison strategy</th>
      <th>How it runs in CI</th>
      <th>Sensitivity to noisy CI runner</th>
      <th>Runner time cost</th>
      <th>Best use case</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Stored baseline (Unpaired)</strong></td>
      <td>Run PR today; compare against JSON saved when <code>main</code> ran yesterday</td>
      <td><strong>Very high</strong> (VM hardware changes &amp; noisy neighbors cause frequent false fails)</td>
      <td>1&times;</td>
      <td>Long-term trend graphs on dedicated/self-hosted runners</td>
    </tr>
    <tr>
      <td><strong>Sequential same-runner</strong></td>
      <td>Run all of <code>main</code> first, then run all of <code>PR</code> on the same VM</td>
      <td>Medium (a 30-second noisy neighbor or thermal throttle during half #2 still skews it)</td>
      <td>2&times;</td>
      <td>Quick local checks when alternating processes is hard</td>
    </tr>
    <tr>
      <td><strong>Paired interleaved (A-B-B-A)</strong></td>
      <td>Alternate short blocks of <code>main</code> and <code>PR</code> on the same VM</td>
      <td><strong>Very low</strong> (background noise cancels out inside each pair)</td>
      <td>2&times;</td>
      <td><strong>PR regression gates on shared GitHub-hosted runners</strong></td>
    </tr>
  </tbody>
</table>

<p><strong>Demo 2 &mdash; Proving unpaired false failure vs paired interleaved accuracy on a live HTTP server under real CPU contention (real measurement):</strong> In <code>chay/perf-12-3-thoai-lui/02-paired-ab-vs-main.mjs</code>, we launch a real local <code>node:http</code> LabFlow server on <code>127.0.0.1:19741</code> (closed model, sequential keep-alive client) exposing three routes over 800 lab rooms: <code>/api/rooms/main</code> (baseline), <code>/api/rooms/pr-clean</code> (clean variable rename, zero real slowdown), and <code>/api/rooms/pr-regressed</code> (accidentally adds <code>JSON.parse(JSON.stringify(room))</code> inside the loop). First we save yesterday&#39;s quiet <code>main</code> baseline. Then we launch <strong>12 competing CPU <code>worker_threads</code></strong> (real OS-level noisy neighbors) and compare Unpaired vs Paired Interleaved A-B-B-A with a <code>+15%</code> regression gate.</p>

<p><em>Measured on the authoring machine (macOS arm64, Node v26.8.1), single run &mdash; your machine will differ.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-12-3-thoai-lui/02-paired-ab-vs-main.mjs (interleaved A-B-B-A pairing excerpt)</span>
async function measurePairedAB(agent, pathA, pathB, pairs = 20, reqPerBlock = 6) {
  const pairDeltasPct = [];
  for (let p = 0; p &lt; pairs; p++) {
    const order = p % 2 === 0 ? [&#39;A&#39;, &#39;B&#39;] : [&#39;B&#39;, &#39;A&#39;];
    let blockA = 0, blockB = 0;
    for (const side of order) {
      const buf = [];
      for (let k = 0; k &lt; reqPerBlock; k++) buf.push(await httpGetOnce(agent, side === &#39;A&#39; ? pathA : pathB));
      if (side === &#39;A&#39;) blockA = summarize(buf).p50;
      else blockB = summarize(buf).p50;
    }
    pairDeltasPct.push(((blockB - blockA) / blockA) * 100);
  }
  const medianDeltaPct = pct([...pairDeltasPct].sort((a, b) =&gt; a - b), 50);
  const posPairs = pairDeltasPct.filter((d) =&gt; d &gt; REGRESSION_LIMIT_PCT).length;
  return { medianDeltaPct, posPairs, verdict: medianDeltaPct &gt; REGRESSION_LIMIT_PCT &amp;&amp; posPairs &gt;= 14 ? &#39;FAIL&#39; : &#39;PASS&#39; };
}</code></pre>

<div class="out">Env: darwin arm64 | Node v26.8.1 | Server: http://127.0.0.1:19741 | Closed model (1 sequential VU, keep-alive)
Regression gate: delta &gt; +15% | Simulated noisy neighbor: 12 CPU worker_threads

[Baseline saved yesterday - Quiet runner] /api/rooms/main: p50=0.153ms | p95=0.216ms | p99=0.284ms

=== EXPERIMENT 1: Unpaired comparison (PR on noisy runner vs yesterday saved main) ===
  /api/rooms/pr-clean (noisy): p50=0.182ms (+19.1%) | p95=0.515ms (+138.2%) -&gt; FAIL (FALSE FAIL!)

=== EXPERIMENT 2: Paired interleaved A-B-B-A on the SAME noisy runner (20 pairs x 6 req) ===
  Case A (main vs pr-clean)     | main_p50=0.208ms | pr_p50=0.223ms | paired_median_delta=-4.4% | pairs_over_+15%=8/20 -&gt; PASS
  Case B (main vs pr-regressed) | main_p50=0.335ms | pr_p50=0.917ms | paired_median_delta=+210.9% | pairs_over_+15%=20/20 -&gt; FAIL (REGRESSION)</div>

<p>Look at the contrast. Under 12 competing CPU workers, the unpaired check compared <code>pr-clean</code> (<code>p50 = 0.182 ms</code>, <code>p95 = 0.515 ms</code>) against yesterday&#39;s quiet <code>main</code> (<code>p50 = 0.153 ms</code>, <code>p95 = 0.216 ms</code>) and triggered a <strong>false failure (+19.1% p50, +138.2% p95)</strong> on completely harmless code! Under the <strong>exact same 12 noisy workers</strong>, paired interleaved A-B-B-A measured <code>pr-clean</code> at <strong>-4.4% paired median delta &rarr; PASS</strong>, while catching <code>pr-regressed</code> cleanly at <strong>+210.9% paired median delta (20/20 pairs over +15%) &rarr; FAIL</strong>.</p>

<p><strong>How to read Case A without getting tripped up:</strong> At first glance, <code>main_p50=0.208ms</code> vs <code>pr_p50=0.223ms</code> looks as if the PR is <code>+7.2%</code> slower, yet right beside it sit <code>paired_median_delta=-4.4%</code> and <code>pairs_over_+15%=8/20 &rarr; PASS</code>. There is no contradiction: <code>main_p50</code> and <code>pr_p50</code> are <em>pooled</em> medians computed across all 120 requests (20 pairs &times; 6 requests), so a few heavy contention bursts hitting one side can tilt those two aggregate numbers. By contrast, <code>paired_median_delta</code> computes <code>(PR_i - main_i) / main_i</code> <em>inside each of the 20 pairs first</em> and takes the median of those 20 paired deltas, cancelling out bursts shared across a pair. Similarly, <code>8/20</code> pairs (40%) still pass because heavy CPU noise pushes short blocks past <code>+15%</code> in either direction by chance; the gate blocks a PR <strong>only</strong> when <em>both</em> <code>paired_median_delta &gt; +15%</code> <em>and</em> the slowdown repeats consistently in at least <strong>14/20 pairs (&ge; 70%)</strong> &mdash; as seen in Case B (<code>20/20</code>).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; switching branches with <code>git checkout</code> mid-job while leaving stale build artifacts or different <code>node_modules</code> behind.</strong> If you benchmark the PR first, run <code>git checkout main</code>, and forget to run <code>npm ci</code> / <code>npm run build</code> (or reuse a compiled <code>dist/</code> folder), you end up comparing the PR against <em>itself</em> &mdash; guaranteeing a fake 0% delta! Always check out <code>main</code> into a clean, separate directory using <code>git worktree add ../bench-main origin/main</code> and build both directories independently before alternating measurements.</p></div>

<h3>3. Acceptable regression thresholds: dual statistical gates and stopping &ldquo;death by a thousand cuts&rdquo; (Demo 3)</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-8-2-flake">GitHub Actions 8.2 &mdash; Flake or real failure, decided with arithmetic</a>: flaky CI jobs quickly teach developers to ignore red checks and click &ldquo;Re-run.&rdquo; Here we build the <strong>exact math</strong> that separates real performance regressions from random CI noise.</p></div>

<p>Building on <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Lesson 1.1 (percentiles vs mean)</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-4-lighthouse-ci">Lesson 11.4 (multi-run medians)</a>, we combine practical effect size with outlier-resistant rank statistics.</p>

<p><strong>Everyday analogy &mdash; two guards at the clinic door, plus a yearly weight chart:</strong> A nurse does not hospitalize you because your temperature ticked up by 0.1 &deg;C (statistically detectable with a digital thermometer, but practically meaningless), nor because a broken reading briefly flashed 42 &deg;C once out of 30 checks (an outlier spike). She acts only when <strong>both</strong> conditions hold: the temperature is <em>practically high enough to matter</em> <strong>and</strong> <em>consistently elevated across repeated readings</em>. At the same time, if you gain just 400 grams every month, no single month looks alarming &mdash; until you compare against last January&#39;s baseline and realize you gained nearly 5 kg. In CI performance testing, those are the two pillars of a trustworthy threshold: a <strong>Dual Gate (Effect Size + Statistical Significance)</strong> and a <strong>Two-Anchor Guard (Previous Commit + Release Anchor)</strong>.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Condition 1</span><span class="lz-t">Practical Effect Size</span><span class="lz-d"><code>median_delta &gt; +10%</code> (or <code>+15%</code> on noisy runners). Ignores tiny +1%&ndash;3% fluctuations that are not worth blocking developers over.</span></div>
<div class="lz-step"><span class="lz-k">Condition 2</span><span class="lz-t">Statistical Significance</span><span class="lz-d"><strong>Bootstrap 95% CI lower bound &gt; +5%</strong> AND non-parametric <strong>Mann-Whitney U <code>p &lt; 0.01</code></strong>. Proves the shift is consistent across samples, not 1&ndash;2 random GC pauses.</span></div>
<div class="lz-step"><span class="lz-k">Anchor 1</span><span class="lz-t">Sliding baseline (PR vs main)</span><span class="lz-d">Blocks sudden regressions introduced by a single Pull Request immediately before merge.</span></div>
<div class="lz-step"><span class="lz-k">Anchor 2</span><span class="lz-t">Fixed Release Anchor (vs v1.0)</span><span class="lz-d">Stops <strong>death by a thousand cuts</strong>: ten harmless +5% PRs compound to <code>(1.05)^10 - 1 = +62.9%</code> unless an anchor budget (e.g. <code>&le; +20%</code>) halts the drift.</span></div>
</div>

<p><strong>Plain-language intuition for the three statistical metrics used below:</strong></p>
<ul>
  <li><strong>CV% (Coefficient of Variation):</strong> The standard deviation divided by the mean (<code>sd / mean &times; 100%</code>), measuring how much background jitter a benchmark exhibits relative to its average speed &mdash; lower means steadier runs.</li>
  <li><strong>Bootstrap 95% CI:</strong> Resampling with replacement 1,000 times from your own measured data to estimate the 95% confidence interval of the median percentage delta, without assuming a bell-shaped normal distribution.</li>
  <li><strong>Mann-Whitney U test:</strong> A rank-based (non-parametric) test comparing the ordering of <code>main</code> and <code>PR</code> samples rather than raw durations, so 1&ndash;2 sudden GC pauses cannot skew the result.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Layer being measured</th>
      <th>Typical noise (CV%) on shared CI</th>
      <th>Recommended PR regression gate</th>
      <th>Recommended release-anchor cap</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Pure CPU microbenchmark (tinybench / JMH)</strong></td>
      <td>2% &ndash; 6% (paired)</td>
      <td><code>median &gt; +10%</code> + <code>p &lt; 0.01</code></td>
      <td><code>+20%</code> vs release tag</td>
    </tr>
    <tr>
      <td><strong>Local HTTP / API benchmark (paired A/B)</strong></td>
      <td>5% &ndash; 12%</td>
      <td><code>median &gt; +15%</code> + consistent pairs</td>
      <td><code>+25%</code> vs release tag</td>
    </tr>
    <tr>
      <td><strong>Nightly full load test on staging (k6)</strong></td>
      <td>5% &ndash; 10% (dedicated staging)</td>
      <td><code>p95 &gt; +15%</code> or breaches SLO (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Lesson 2.4</a>)</td>
      <td>Hard SLO ceiling (e.g. <code>p95 &lt; 250 ms</code>)</td>
    </tr>
    <tr>
      <td><strong>Deterministic metrics (bundle KB, SQL query count)</strong></td>
      <td><strong>0%</strong></td>
      <td>Strict cap (<code>+0</code> extra SQL queries; exact KB cap)</td>
      <td>Ratchet budget (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-4-lighthouse-ci">Lesson 11.4</a>)</td>
    </tr>
  </tbody>
</table>

<p><strong>Demo 3 &mdash; Naive mean threshold vs Dual Statistical Gate, and catching &ldquo;death by a thousand cuts&rdquo; (real measurement):</strong> In <code>chay/perf-12-3-thoai-lui/03-regression-threshold-stats.mjs</code>, Part A collects 30 real warmed microsecond samples per scenario and compares a naive rule (<code>mean &gt; +10%</code>) against our Dual Gate (<code>median_delta &gt; +10%</code> AND <code>Bootstrap 95% CI_low &gt; +5%</code> AND <code>Mann-Whitney U p &lt; 0.01</code>) across: Case 1 (tiny +2% drift), Case 2 (identical code with 2 sudden 8&times; GC-like pauses injected), and Case 3 (real +35% work regression). Part B simulates 10 consecutive Pull Requests where each PR adds just +5% extra work, testing a step-only gate (<code>&le; +15%</code> vs previous PR) against a fixed release-anchor gate (<code>&le; +20%</code> vs <code>release-v1.0</code>).</p>

<p><em>Measured on the authoring machine (macOS arm64, Node v26.8.1), single run &mdash; your machine will differ.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-12-3-thoai-lui/03-regression-threshold-stats.mjs (Dual Gate evaluation excerpt)</span>
const ci = bootstrapMedianDeltaCI(base.samples, c.res.samples); <span class="tok-comment">// 1,000 seeded resamples</span>
const pVal = mannWhitneyPValue(base.samples, c.res.samples);    <span class="tok-comment">// rank-sum, outlier-resistant</span>
const naiveVerdict = meanDelta &gt; PR_DELTA_LIMIT_PCT ? &#39;FAIL&#39; : &#39;PASS&#39;;
const dualFail = medDelta &gt; PR_DELTA_LIMIT_PCT
  &amp;&amp; ci.low &gt; PR_CI_LOW_LIMIT_PCT
  &amp;&amp; pVal &lt; PR_PVALUE_ALPHA;
const dualVerdict = dualFail ? &#39;FAIL (BLOCK PR)&#39; : &#39;PASS&#39;;</code></pre>

<div class="out">Env: darwin arm64 | Node v26.8.1
Dual Gate: median_delta &gt; +10% AND Bootstrap_95%_CI_low &gt; +5% AND Mann-Whitney p &lt; 0.01

=== PART A: Naive Mean Rule vs Dual Statistical Gate (30 samples each) ===
  Baseline | mean=347.9us | median=344.3us | CV=3.4% | sink=0
  Case 1: Tiny drift (+2% work)
    mean=350.6us (+0.8%) | median=348.2us (+1.1%) | CI95=[-1.6%, +2.6%] | p=2.28e-1
    Naive(mean&gt;+10%): PASS  |  DualGate(median+CI+p): PASS
  Case 2: Same code + 2 GC spikes (8x)
    mean=507.4us (+45.8%) | median=343.6us (-0.2%) | CI95=[-3.4%, +2.1%] | p=5.89e-1
    Naive(mean&gt;+10%): FAIL  |  DualGate(median+CI+p): PASS
  Case 3: Real regression (+35% work)
    mean=434.0us (+24.7%) | median=429.6us (+24.8%) | CI95=[+21.2%, +27.8%] | p=3.04e-11
    Naive(mean&gt;+10%): FAIL  |  DualGate(median+CI+p): FAIL (BLOCK PR)

=== PART B: Death by a Thousand Cuts (10 consecutive PRs, each +5% work) ===
Gates: step_vs_prev &lt;= +15% | cumulative_vs_release_anchor &lt;= +20%
  release-v1.0 (anchor) | median=258.5us | vs_prev=+0.0% | vs_anchor=+0.0%
  PR #01 | median=284.7us | vs_prev=+10.1% (PASS) | vs_anchor=+10.1% (PASS)
  PR #02 | median=297.7us | vs_prev=+4.6% (PASS) | vs_anchor=+15.2% (PASS)
  PR #03 | median=314.4us | vs_prev=+5.6% (PASS) | vs_anchor=+21.6% (BLOCK!)
  PR #04 | median=331.5us | vs_prev=+5.4% (PASS) | vs_anchor=+28.2% (BLOCK!)
  PR #05 | median=351.7us | vs_prev=+6.1% (PASS) | vs_anchor=+36.1% (BLOCK!)
  PR #06 | median=387.0us | vs_prev=+10.0% (PASS) | vs_anchor=+49.7% (BLOCK!)
  PR #07 | median=385.2us | vs_prev=-0.5% (PASS) | vs_anchor=+49.0% (BLOCK!)
  PR #08 | median=405.4us | vs_prev=+5.2% (PASS) | vs_anchor=+56.9% (BLOCK!)
  PR #09 | median=427.8us | vs_prev=+5.5% (PASS) | vs_anchor=+65.5% (BLOCK!)
  PR #10 | median=418.4us | vs_prev=-2.2% (PASS) | vs_anchor=+61.9% (BLOCK!)
Summary: step-only gate let 10/10 PRs slip through; release-anchor gate caught cumulative drift at PR #3!</div>

<p>Every detail of that measurement tells a story. In Case 2, just 2 GC-like spikes out of 30 samples inflated the mean by <strong>+45.8%</strong> and caused the naive rule to block an innocent PR, while the median stayed at <strong>-0.2%</strong> (<code>CI95 = [-3.4%, +2.1%]</code>, <code>p = 0.589</code>) so the Dual Gate passed cleanly. In Case 3, the real regression produced <code>+24.8%</code> median delta, <code>CI95 = [+21.2%, +27.8%]</code>, and <code>p = 3.04e-11</code> &mdash; blocked with total confidence. And in Part B, the step-only gate let <strong>10 out of 10</strong> slow PRs slide past until the service was <strong>+65.5% slower</strong> at PR #09, whereas the fixed release-anchor gate halted the drift right at <strong>PR #03 (+21.6%)</strong>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; blocking PRs on <code>p &lt; 0.05</code> alone without checking practical effect size.</strong> Statistical significance answers &ldquo;is the difference probably non-zero?&rdquo; &mdash; not &ldquo;does it matter to users?&rdquo; If you collect 10,000 samples, even a harmless +0.5% change from reordering two <code>if</code> statements can produce <code>p = 0.0001</code>. Always pair statistical significance (<code>p &lt; 0.01</code> and <code>CI95_low &gt; floor</code>) with a meaningful practical threshold (<code>median_delta &gt; +10%</code> or <code>+15%</code>).</p></div>

<h3>4. Recording benchmark results by commit: JSONL history, trend reports, and automated bisect (Demo 4)</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-5-4-artifact">GitHub Actions 5.4 &mdash; Artifacts</a>, <a href="/courses/testing/learn?lessonSlug=tst-9-2-bao-cao">Testing 9.2 &mdash; Reports, annotations and artifacts</a>, and <a href="/courses/git/learn?lessonSlug=git-2-4-bisect">Git 2.4 &mdash; git bisect: binary-searching the commit that broke things</a>: those lessons teach uploading CI artifacts and running <code>git bisect</code> manually for functional bugs. Here we design a <strong>commit-indexed performance history schema</strong> so slowdowns become searchable across months of commits.</p></div>

<p><strong>Everyday analogy &mdash; a medical chart instead of loose sticky notes:</strong> If a doctor throws away every blood-pressure reading the moment you leave the clinic, she can never tell whether your pressure jumped last Tuesday after a new medication or climbed slowly over six months. CI job logs expire after 30&ndash;90 days. Recording one structured JSON line per commit (JSONL) into a persistent store &mdash; such as a dedicated <code>gh-pages</code> benchmark branch (used by tools like <code>github-action-benchmark</code>), an object bucket, or a time-series database (Prometheus/ClickHouse) &mdash; turns ephemeral test logs into a permanent engineering ledger.</p>

<p>Every commit record must store <strong>three groups of metadata</strong> so future engineers can trust the numbers:</p>
<ul>
  <li><strong>Code identity:</strong> immutable Git commit SHA (<code>commit</code>), parent SHA (<code>parent</code>), branch, commit message, and benchmark suite name.</li>
  <li><strong>Environment fingerprint:</strong> runtime version (<code>node</code> / JDK), OS and CPU architecture (<code>arch</code>), CPU model &mdash; so you immediately notice if a step-change happened because GitHub upgraded the runner image rather than your code.</li>
  <li><strong>Distributional metrics &amp; verdicts:</strong> <code>median_us</code>, <code>p95_us</code>, <code>ops_per_sec</code>, <code>delta_vs_prev_pct</code>, <code>delta_vs_anchor_pct</code>, and <code>status</code>.</li>
</ul>

<pre><code class="language-yaml"><span class="tok-comment"># Illustrative GitHub Actions workflow: .github/workflows/perf-regression-bench.yml</span>
<span class="tok-comment"># (Not executed on the authoring machine &mdash; requires GitHub Actions runner;</span>
<span class="tok-comment">#  paired A/B, statistical gate, JSONL history, bisect, and Markdown summary run live in Demos 2&ndash;4.)</span>
name: Performance Regression Benchmarks
on:
  pull_request:
    branches: [main]
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  bench:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    env:
      COMMIT_SHA: &#36;{{ github.event.pull_request.head.sha || github.sha }}
    steps:
      - name: Checkout target commit (full history for worktree)
        uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - uses: actions/setup-node@v4
        with:
          node-version: 22

      - name: Install dependencies &amp; build target commit (both PR and push)
        run: npm ci &amp;&amp; npm run build

      - name: Prepare main worktree for paired A/B comparison (PR only)
        if: github.event_name == &#39;pull_request&#39;
        run: |
          git worktree add ../bench-main origin/main
          (cd ../bench-main &amp;&amp; npm ci &amp;&amp; npm run build)

      - name: Run paired A/B benchmark against main (PR only)
        if: github.event_name == &#39;pull_request&#39;
        run: |
          node scripts/run-bench.mjs --commit &quot;&#36;{COMMIT_SHA}&quot; --main-dir ../bench-main --out bench-result.json
          node scripts/format-summary.mjs bench-result.json &gt;&gt; &quot;&#36;{GITHUB_STEP_SUMMARY}&quot;

      - name: Record main baseline &amp; append commit JSONL (push to main)
        if: github.event_name == &#39;push&#39;
        run: |
          node scripts/run-bench.mjs --commit &quot;&#36;{COMMIT_SHA}&quot; --mode record --out bench-result.json
          node scripts/format-summary.mjs bench-result.json &gt;&gt; &quot;&#36;{GITHUB_STEP_SUMMARY}&quot;

      - name: Upload benchmark artifacts (always)
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: perf-bench-&#36;{{ env.COMMIT_SHA }}
          path: |
            bench-result.json
            bench-history.jsonl
          retention-days: 90</code></pre>

<div class="note-ct"><strong>Real lesson from <code>cuongthai.com</code>:</strong> On <strong>23/09/2026</strong>, a deployment script pushed whatever <code>HEAD</code> pointed to at push time instead of the exact commit SHA that had actually been deployed, leaking 26 undeployed commits onto GitHub; the fix was pinning the exact commit SHA at step 1. Apply the exact same discipline to performance CI: pin <code>COMMIT_SHA</code> once at the top of the job from <code>&#36;{{ github.event.pull_request.head.sha || github.sha }}</code> (rather than <code>git rev-parse HEAD</code>, which on <code>pull_request</code> returns GitHub&#39;s ephemeral merge commit instead of the PR&#39;s real head commit) and stamp that immutable SHA into every benchmark JSONL row. Likewise, remember the <code>cuongthai.com</code> incident where an LLM error (<code>Upstream stream ended without a terminal response event</code>) was nearly blamed on the model until checking revealed another benchmark was running concurrently &mdash; always log the environment and serialize benchmark jobs with a concurrency lock.</div>

<p><strong>Demo 4 &mdash; Recording 8 commits into <code>bench-history.jsonl</code> and pinpointing the culprit in 2 binary-search steps (real measurement):</strong> In <code>chay/perf-12-3-thoai-lui/04-commit-history-tracker.mjs</code>, we benchmark 8 sequential LabFlow commits (<code>c1a0001</code> through <code>c8h0008</code>) live: commits 1&ndash;4 are clean refactors, commit <code>c5e0005</code> accidentally drops the <code>Set</code> index for <code>booked.includes()</code>, commits 6&ndash;7 inherit the bug, and commit <code>c8h0008</code> restores the <code>Set</code>. The script writes every commit&#39;s real measurement to <code>bench-history.jsonl</code>, reads it back, runs automated binary search (<code>git bisect</code> logic) between <code>c1a0001</code> (GOOD) and <code>c7g0007</code> (BAD), and exports a ready-to-post <code>bench-report.md</code>.</p>

<p><em>Measured on the authoring machine (macOS arm64, Node v26.8.1), single run &mdash; your machine will differ.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-12-3-thoai-lui/04-commit-history-tracker.mjs (automated bisect over JSONL history)</span>
let lo = 0; <span class="tok-comment">// c1a0001 (known GOOD)</span>
let hi = 6; <span class="tok-comment">// c7g0007 (known BAD)</span>
let step = 0;
while (lo + 1 &lt; hi) {
  step++;
  const mid = Math.floor((lo + hi) / 2);
  const rec = loaded[mid];
  const isBad = rec.delta_vs_anchor_pct &gt; REGRESSION_THRESHOLD_PCT;
  console.log(&#96;  bisect step &#36;{step}: check &#36;{rec.commit} (median=&#36;{rec.median_us}us, vs_anchor=&#36;{rec.delta_vs_anchor_pct &gt;= 0 ? &#39;+&#39; : &#39;&#39;}&#36;{rec.delta_vs_anchor_pct}%) -&gt; &#36;{isBad ? &#39;BAD&#39; : &#39;GOOD&#39;}&#96;);
  if (isBad) hi = mid; else lo = mid;
}</code></pre>

<div class="out">Env: darwin arm64 | Node v26.8.1 | History: bench-history.jsonl (2890 bytes, 8 commits)

=== Commit-Indexed Benchmark History (suite: labflow.searchAvailableRooms) ===
  c1a0001 | median=    19us | p95=  23.8us | ops/s=52528 | vs_prev=  +0.0% | vs_anchor=  +0.0% | OK        | release: v1.0 baseline room search
  c2b0002 | median=  16.5us | p95=  22.5us | ops/s=60583 | vs_prev= -13.3% | vs_anchor= -13.3% | OK        | refactor: rename filter helpers
  c3c0003 | median=  17.3us | p95=  22.7us | ops/s=57859 | vs_prev=  +4.7% | vs_anchor=  -9.2% | OK        | feat: guard non-empty room id
  c4d0004 | median=  18.5us | p95=    25us | ops/s=54018 | vs_prev=  +7.1% | vs_anchor=  -2.8% | OK        | chore: add room status metadata comment
  c5e0005 | median= 328.5us | p95= 335.9us | ops/s= 3044 | vs_prev=+1674.3% | vs_anchor=+1625.4% | REGRESSED | refactor: simplify booked check (dropped Set!)
  c6f0006 | median= 327.4us | p95= 335.1us | ops/s= 3054 | vs_prev=  -0.3% | vs_anchor=+1619.8% | REGRESSED | feat: add building filter flag
  c7g0007 | median= 333.8us | p95= 341.1us | ops/s= 2996 | vs_prev=  +2.0% | vs_anchor=+1653.4% | REGRESSED | fix: trim trailing spaces on label
  c8h0008 | median=  17.1us | p95=  20.3us | ops/s=58323 | vs_prev= -94.9% | vs_anchor=  -9.9% | OK        | perf: restore Set index for booked rooms

=== Automated Binary Search (git bisect) between c1a0001 (GOOD) and c7g0007 (BAD) ===
  bisect step 1: check c4d0004 (median=18.5us, vs_anchor=-2.8%) -&gt; GOOD
  bisect step 2: check c5e0005 (median=328.5us, vs_anchor=+1625.4%) -&gt; BAD
  FIRST BAD COMMIT FOUND in 2 steps: c5e0005 (&quot;refactor: simplify booked check (dropped Set!)&quot;) -&gt; median jumped to 328.5us (+1625.4% vs anchor)

Exported Markdown report: bench-report.md (964 bytes)
Sample JSONL record (line 5 - culprit):
{&quot;commit&quot;:&quot;c5e0005&quot;,&quot;parent&quot;:&quot;c4d0004&quot;,&quot;timestamp&quot;:&quot;2026-12-20T13:00:00.000Z&quot;,&quot;branch&quot;:&quot;main&quot;,&quot;node&quot;:&quot;v26.8.1&quot;,&quot;arch&quot;:&quot;darwin-arm64&quot;,&quot;cpu&quot;:&quot;Apple M1 Max&quot;,&quot;suite&quot;:&quot;labflow.searchAvailableRooms&quot;,&quot;message&quot;:&quot;refactor: simplify booked check (dropped Set!)&quot;,&quot;median_us&quot;:328.5,&quot;p95_us&quot;:335.9,&quot;ops_per_sec&quot;:3044,&quot;delta_vs_prev_pct&quot;:1674.3,&quot;delta_vs_anchor_pct&quot;:1625.4,&quot;status&quot;:&quot;REGRESSED&quot;}</div>

<p>Notice how every numeric field (<code>median_us: 328.5</code>, <code>p95_us: 335.9</code>, <code>ops_per_sec: 3044</code>) is stored as a native JSON number alongside the commit SHA and hardware fingerprint, so downstream dashboards and SQL/Python queries can chart and aggregate directly without fragile string parsing. With just <strong>2 binary-search checks</strong> (and even across 1,000 commits, only <code>ceil(log2(1000)) = 10</code> steps), you pinpoint <code>c5e0005</code> instead of guessing through weeks of Pull Requests.</p>

<h3>5. &ldquo;What if&hellip;?&rdquo; scenarios, real-world incidents, and the attacker&#39;s angle</h3>

<h4>Three &ldquo;What if&hellip;?&rdquo; scenarios you will hit in practice</h4>
<ul>
  <li><strong>What if upgrading Node.js (22 &rarr; 24) or a GitHub runner CPU refresh shifts every benchmark by +12% overnight?</strong> Because every JSONL row records <code>node</code>, <code>arch</code>, and <code>cpu</code>, you spot the environment boundary immediately. Never compare raw timings across different hardware or major runtimes: run a fresh paired verification, cut a new release anchor annotated with <code>env_change</code>, and keep the historical trend cleanly segmented.</li>
  <li><strong>What if a mandatory security fix (such as adding input validation or cryptographic signature verification) legitimately slows a hot function by +25%?</strong> Do <em>not</em> disable the CI job or secretly loosen the threshold for everyone. Document the security trade-off in the PR description, get explicit approval from the performance owner via <code>CODEOWNERS</code>, and record a deliberate baseline reset commit so future regressions are still caught relative to the new secure baseline.</li>
  <li><strong>What if every microbenchmark is green, yet production p95 still climbs +40%?</strong> Microbenchmarks isolate CPU logic in memory &mdash; they cannot see an accidental N+1 PostgreSQL query (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-3-n-cong-1">Lesson 8.3</a>), a shrinking connection pool (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Lesson 8.4</a>), or container CPU throttling (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-2-container">Lesson 10.2</a>). That is why regression protection is layered: <strong>Microbenchmarks on hot CPU code (Lesson 12.3) + PR/Nightly k6 load tests (Lesson 4.5) + Continuous profiling in production</strong> (covered next in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-4-continuous">Lesson 12.4</a>).</li>
</ul>

<h4>Real-world incidents: when missing regression &amp; size guards reach production</h4>
<ul>
  <li><strong>Cloudflare (18/11/2025):</strong> After a ClickHouse permissions change at 11:05 UTC, a query generating Bot Management &ldquo;feature files&rdquo; returned duplicate rows, nearly doubling the file size. Once propagated globally, it exceeded a preallocated 200-feature limit in Cloudflare&#39;s Rust FL2 core proxy (triggering an unhandled <code>unwrap()</code>) and caused 5xx errors from 11:20 until 17:06 UTC. <em>Lesson:</em> Regression gates must check not only execution speed, but also <strong>data-structure growth, generated artifact sizes, and hard bounds</strong> before changes propagate.</li>
  <li><strong>CrowdStrike (19/07/2024):</strong> A Rapid Response Content update (Channel File 291) crashed an estimated <strong>8.5 million</strong> Windows machines (Microsoft estimate) due to an out-of-bounds read, a logic bug in the Content Validator, and skipping staged rollouts. <em>Lesson:</em> Anything executed on the hot path &mdash; code <em>or</em> configuration/data rules &mdash; needs automated regression validation and gradual rollout.</li>
  <li><strong><code>cuongthai.com</code> (18/08/2026):</strong> Building the backend image with the wrong Dockerfile (Alpine/musl base with a glibc Prisma engine) passed CI build, push, and container swap, yet crashed production with 502 errors for roughly seven minutes. <em>Lesson:</em> &ldquo;Green build&rdquo; is not &ldquo;healthy runtime&rdquo; &mdash; your CI gate must execute the actual built artifact before release.</li>
</ul>

<h4>The attacker&#39;s / abuse angle in CI benchmarking</h4>
<ul>
  <li><strong>Silent threshold tampering inside a Pull Request:</strong> A rushed contributor (or compromised account) edits <code>REGRESSION_LIMIT_PCT</code> from <code>15</code> to <code>200</code> or appends <code>|| true</code> to make a failing PR turn green. <em>Defense:</em> Protect benchmark scripts, threshold configs, and <code>.github/workflows/</code> with <code>.github/CODEOWNERS</code> requiring tech-lead review, and enforce Required Status Checks (<a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1</a>).</li>
  <li><strong>Fork PR runner abuse &amp; benchmark history poisoning:</strong> On public repositories, running unapproved benchmarks from external forks lets an attacker burn CI CPU minutes (e.g., crypto-mining or infinite loops) or, if the PR job has write permissions, overwrite your <code>gh-pages</code> history branch. <em>Defense:</em> Require maintainer approval for first-time external contributors, always set <code>timeout-minutes</code>, keep PR jobs at <code>permissions: contents: read</code>, and allow <em>only</em> trusted <code>push</code> runs on <code>main</code> to append to the persistent benchmark history.</li>
</ul>

<h3>How companies do this in practice</h3>

<p>Mature backend teams (including enterprise outsourcing teams like FPT Software and product teams operating high-traffic services) do not rely on developers remembering to run benchmarks on their laptops. Instead, they weave regression testing into four lightweight stages:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">PR Gate &mdash; Fast Paired Microbenchmarks &amp; Deterministic Counts</div><div class="lz-nsub">Runs in 1&ndash;3 minutes on every PR touching hot modules. Uses paired interleaved A/B against <code>main</code> (<code>tinybench</code> / JMH) plus zero-noise counters (SQL query count per endpoint, bundle KB).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Merge to main &mdash; Commit-Indexed Ledger &amp; Release Anchor Check</div><div class="lz-nsub">Every merged commit appends a JSONL/metric row tagged with its immutable Git SHA and environment fingerprint, checking cumulative drift against the current release anchor.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nightly Staging &mdash; Full Load Test &amp; Query Regression Check</div><div class="lz-nsub">Scheduled k6 runs on isolated staging (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Lesson 4.5</a>) validate full-stack p95/p99 against SLOs and catch database/cache regressions microbenchmarks cannot see.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Production Safety Net &amp; Culture</div><div class="lz-nsub">Continuous profiling (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-4-continuous">Lesson 12.4</a>) compares live flame graphs before/after deploys; performance regressions are tracked with owners and postmortems (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-5-van-hoa">Lesson 12.5</a>).</div></div></div>
</div>

<p>When you ship a feature or performance fix during your OJT internship or SWP391 capstone (LabFlow), attach a concise before/after table from your paired benchmark and commit history directly in the Pull Request description. Tech leads immediately trust numbers that include sample count, median, p95, confidence interval, and hardware context.</p>

<h3>What interviewers will ask</h3>

<ol>
  <li><strong>[Intern / Fresher] &ldquo;I timed two JavaScript functions using <code>Date.now()</code> in a 10-iteration loop and Function B was faster. Is that a valid benchmark?&rdquo;</strong><br>
  <em>Model answer:</em> No, for three reasons: (1) <code>Date.now()</code> only has 1 ms resolution, so fast functions show <code>0 ms</code>; (2) 10 iterations run on an unwarmed V8 JIT (cold start penalty can be 10&times;+); and (3) without consuming the return value into a sink and varying inputs, the JIT can optimize away dead code. Use <code>tinybench</code> (or <code>process.hrtime.bigint()</code> with warm-up, batching, sink, and median/p95 across many samples).<br>
  <em>Follow-up &ldquo;Why?&rdquo;:</em> &ldquo;Why does Java&#39;s JMH require a <code>Blackhole</code>?&rdquo; &rarr; Because HotSpot C2 proves that unused computed values have no observable side effect and deletes the loop entirely (as measured at 2,265&times; fake speedup in Demo 1).<br>
  <em>Common mistake:</em> Saying &ldquo;just loop 1,000,000 times and divide by 1,000,000&rdquo; without mentioning warm-up, DCE, or percentiles.</li>

  <li><strong>[Junior &middot; 1 year] &ldquo;We put a performance benchmark in GitHub Actions, and now it fails randomly on 20% of clean Pull Requests. How do you fix it without turning it off?&rdquo;</strong><br>
  <em>Model answer:</em> First, check if the job compares today&#39;s PR against a saved baseline from yesterday on shared runners &mdash; noisy neighbors cause huge variance. Switch to <strong>paired interleaved A/B runs (A-B-B-A)</strong> comparing <code>main</code> and the PR on the <em>same</em> runner, use <strong>median</strong> instead of mean to ignore GC spikes, and enforce a <strong>dual gate</strong> (practical delta &gt; +10%&ndash;15% AND statistical significance via Bootstrap CI / Mann-Whitney U). For strict latency gates, move the job to a dedicated self-hosted runner.<br>
  <em>Follow-up &ldquo;Why?&rdquo;:</em> &ldquo;Why alternate A-B-B-A instead of running all of <code>main</code> first and then all of the PR?&rdquo; &rarr; Because a 20-second neighbor spike or CPU thermal throttle occurring during the second half biases only one branch, whereas short alternating blocks cancel noise inside each pair.<br>
  <em>Common mistake:</em> Suggesting &ldquo;just raise the threshold to +100%&rdquo; or &ldquo;add <code>retry: 3</code> until it turns green,&rdquo; which hides real regressions.</li>

  <li><strong>[Mid &middot; 2 years] &ldquo;Every PR in our repo passed the +15% regression check, yet our API is 60% slower than six months ago. How did that happen and how do you prevent it?&rdquo;</strong><br>
  <em>Model answer:</em> That is <strong>death by a thousand cuts</strong>: ten PRs that each add +5% latency slip under a +15% per-PR threshold, yet compound to <code>(1.05)^10 - 1 = +62.9%</code>. Prevent it by recording commit-indexed benchmark history and adding a <strong>second fixed release-anchor gate</strong> (e.g., cumulative drift &le; +20% relative to <code>release-v1.0</code>) plus deterministic budgets (SQL query count, bundle bytes).<br>
  <em>Follow-up &ldquo;Why?&rdquo;:</em> &ldquo;How do you find which of the last 200 commits caused a sudden jump if CI didn&#39;t block it?&rdquo; &rarr; Query the commit-indexed JSONL/time-series store or run automated <code>git bisect</code> with the benchmark script, isolating the exact commit in <code>ceil(log2(200)) = 8</code> steps.<br>
  <em>Common mistake:</em> Blaming &ldquo;technical debt&rdquo; vaguely without proposing a concrete fixed-anchor budget and commit-indexed tracking.</li>

  <li><strong>[Senior / SRE &middot; 3+ years] &ldquo;How do you decide which benchmarks belong in PR CI, which belong in nightly staging, and which should not be microbenchmarked at all?&rdquo;</strong><br>
  <em>Model answer:</em> Put <strong>0%-noise deterministic checks</strong> (bundle size, SQL query count) and <strong>fast paired CPU microbenchmarks</strong> (under 2&ndash;3 minutes, strictly on hot paths verified by profiling) on every PR. Put <strong>full-stack load tests</strong> (k6 against real PostgreSQL/Redis with realistic data volume) on nightly isolated staging so they catch I/O, locking, and query-plan regressions without slowing PR velocity. Never microbenchmark cold admin scripts or I/O-bound glue code where DB latency dominates 99% of wall time.<br>
  <em>Follow-up &ldquo;Why?&rdquo;:</em> &ldquo;How do you stop developers from gaming the CI gate when a deadline is tight?&rdquo; &rarr; Enforce <code>CODEOWNERS</code> on benchmark scripts and thresholds, require explicit documented baseline resets for intentional trade-offs (like security checks), and pair CI gates with production continuous profiling.<br>
  <em>Common mistake:</em> Running a 20-minute full load test on every PR commit, which clogs CI queues and causes teams to bypass checks altogether.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Reproduce JIT warm-up &amp; DCE locally:</strong> Run <code>node chay/perf-12-3-thoai-lui/01-microbenchmark-pitfalls.mjs</code>. Record the Node.js <code>cold_penalty</code>, the <code>Set</code> vs <code>Array.includes()</code> speedup, and (if JDK 21 is installed) the OpenJDK <code>fake_speedup_from_DCE</code>. Then temporarily increase <code>BOOKED_COUNT</code> in <code>01-microbenchmark-pitfalls.mjs</code> from <code>400</code> to <code>1200</code> and re-run &mdash; observe how <code>filterSlowIncludes</code> degrades roughly 3&times; while <code>filterFastSet</code> barely moves.</li>
  <li><strong>Test paired A/B noise rejection:</strong> Run <code>node chay/perf-12-3-thoai-lui/02-paired-ab-vs-main.mjs</code>. Verify that Experiment 1 (unpaired) triggers a false failure on <code>/api/rooms/pr-clean</code> while Experiment 2 (paired A-B-B-A) passes <code>pr-clean</code> and catches <code>pr-regressed</code>. Try editing <code>NOISE_WORKERS</code> or <code>REGRESSION_LIMIT_PCT</code> to see how narrow you can safely push the gate on your machine.</li>
  <li><strong>Experiment with statistical gates &amp; release anchors:</strong> Run <code>node chay/perf-12-3-thoai-lui/03-regression-threshold-stats.mjs</code>. Change <code>ANCHOR_LIMIT_PCT</code> from <code>20</code> to <code>35</code> and check which PR gets blocked in Part B; then inspect why Case 2 fails under <code>mean</code> but passes under <code>DualGate</code>.</li>
  <li><strong>Inspect commit history &amp; append to your LabFlow log:</strong> Run <code>node chay/perf-12-3-thoai-lui/04-commit-history-tracker.mjs</code>, open the generated <code>chay/perf-12-3-thoai-lui/bench-history.jsonl</code> and <code>chay/perf-12-3-thoai-lui/bench-report.md</code>, and copy your paired baseline &amp; regression gate settings into your project&#39;s <code>perf-log.md</code> (started in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Lesson 0.4</a>) to prepare for <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-6-lab">Lab 12.6</a> and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-4-bao-cao">Lesson 14.4</a>.</li>
</ol>
<p><strong>Done when:</strong> All four scripts exit cleanly with code <code>0</code> on your machine, <code>bench-history.jsonl</code> contains 8 valid JSON lines with <code>c5e0005</code> marked <code>REGRESSED</code> and isolated by bisect in 2 steps, and your <code>perf-log.md</code> records your chosen PR Dual Gate + Release Anchor thresholds.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Microbenchmark</span><span class="v">An isolated, high-frequency timing test of a single function or algorithm in memory without network or database I/O.</span></div>
  <div class="kv"><span class="k">JIT Warm-up</span><span class="v">Executing a function enough times before measuring so the runtime compiler (V8 TurboFan / HotSpot C2) finishes optimizing it.</span></div>
  <div class="kv"><span class="k">Dead Code Elimination (DCE)</span><span class="v">A compiler optimization that deletes computations whose results are never observed, producing fake benchmark speedups unless a sink/Blackhole is used.</span></div>
  <div class="kv"><span class="k">Paired Interleaved A/B</span><span class="v">Running short alternating blocks of <code>main</code> and <code>PR</code> code (A-B-B-A) on the same runner so shared-hardware noise cancels out inside each pair.</span></div>
  <div class="kv"><span class="k">Dual Gate (Effect Size + Significance)</span><span class="v">A regression rule requiring both a practically meaningful median slowdown and statistical confidence (Bootstrap CI + Mann-Whitney U) before blocking a PR.</span></div>
  <div class="kv"><span class="k">Death by a Thousand Cuts</span><span class="v">Cumulative performance degradation from many small PRs that each pass per-PR thresholds individually; stopped by a fixed Release Anchor gate.</span></div>
  <div class="kv"><span class="k">Commit-Indexed History</span><span class="v">A persistent ledger (JSONL or time-series DB) tying every benchmark run to an immutable Git commit SHA and hardware/runtime fingerprint.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Naive timing loops lie because of cold JIT starts, coarse clocks (<code>Date.now()</code>), and Dead Code Elimination (up to 2,265&times; fake speedup on OpenJDK 21); always use mature harnesses like <code>tinybench</code> (Node.js) or OpenJDK JMH with warm-up, batching, varied inputs, and a sink/<code>Blackhole</code>.</li>
  <li>Only microbenchmark proven CPU hot paths (Amdahl&#39;s Law); do not waste hours shaving nanoseconds off a helper next to a 45 ms database query.</li>
  <li>Never compare today&#39;s PR on a noisy shared CI runner against yesterday&#39;s saved number &mdash; use <strong>paired interleaved A-B-B-A runs</strong> against a clean <code>git worktree</code> of <code>main</code> on the exact same runner.</li>
  <li>Reject naive <code>mean</code> thresholds (which false-fail on 1&ndash;2 GC spikes) and pure <code>p &lt; 0.05</code> checks; enforce a <strong>Dual Gate</strong> combining median effect size, Bootstrap 95% CI, and non-parametric Mann-Whitney U.</li>
  <li>Pair your sliding <code>PR vs main</code> check with a <strong>fixed Release Anchor gate</strong> to catch &ldquo;death by a thousand cuts&rdquo; before 10 small +5% PRs silently cost you 60% of your headroom.</li>
  <li>Store every commit&#39;s benchmark result with its immutable Git SHA and environment fingerprint in persistent history (JSONL/DB) so you can trend drift and bisect regressions in <code>O(log N)</code> steps.</li>
</ul>

<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation (perf_hooks &amp; process.hrtime)</span><span class="lc-sub">Reference for high-resolution nanosecond timers (<code>process.hrtime.bigint()</code>, <code>performance.now()</code>) used in reliable Node.js benchmarks.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/en/learn/getting-started/profiling" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Node.js Official Guide &mdash; Profiling Node.js Applications</span><span class="lc-sub">Use profiling first to find genuine CPU hot paths before deciding which functions deserve a microbenchmark in CI.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Official Documentation</span><span class="lc-sub">Pair CPU microbenchmarks with full-stack HTTP thresholds and CI regression pipelines in k6.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook &mdash; Alerting on SLOs</span><span class="lc-sub">Principles for designing actionable thresholds with low false-positive rates so teams trust their automated gates.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected Framework &mdash; Reliability Pillar</span><span class="lc-sub">Best practices for automated verification, safe rollouts, and protecting headroom across continuous deployments.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Postmortem &mdash; 18 November 2025 Outage</span><span class="lc-sub">Real incident showing why CI regression checks must guard data/config size limits as strictly as latency.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 &middot; Bài 12.3 &middot; Capacity planning và chống thoái lui hiệu năng</span>
<h2>Code chạy nhanh hôm nay sẽ vô nghĩa nếu một Pull Request vô hại âm thầm làm nó chậm đi vào thứ Ba tuần sau</h2>
<p class="lead">Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Bài 12.1</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-2-chi-phi">Bài 12.2</a>, bạn đã quy đổi thông lượng đo thật thành dung lượng chịu tải mùa cao điểm và chi phí mỗi request. Nhưng mọi đội kỹ thuật đều sớm nếm trải một sự thật phũ phàng: bản kế hoạch dung lượng bắt đầu xuống cấp ngay khoảnh khắc cả nhóm quay lại làm tính năng hằng ngày. Một đồng đội thay tra cứu <code>Set</code> bằng <code>Array.includes()</code> lúc dọn code, hoặc vô tình thêm lệnh sao chép sâu bằng JSON trong vòng lặp nóng, thế là API của bạn mất một nửa khoảng trống chịu tải trước cả ngày mở đăng ký phòng lab. Trong bài này, bạn sẽ dựng hệ thống <strong>kiểm thử thoái lui hiệu năng (performance regression testing) tự động trong CI</strong>: viết <strong>microbenchmark</strong> (đo vi mô từng hàm) đúng chuẩn bằng <strong>tinybench</strong> và <strong>OpenJDK JMH</strong> mà không sập bẫy JIT/mã chết, so sánh nhánh Pull Request (PR) với nhánh <strong><code>main</code></strong> bằng kỹ thuật <strong>chạy cặp xen kẽ A/B (paired interleaved)</strong> ngay trên máy runner dùng chung đầy nhiễu, đặt <strong>ngưỡng thay đổi chấp nhận được bằng thống kê</strong> chặn cả cú tụt đột ngột lẫn &ldquo;cái chết từ nghìn vết cắt&rdquo;, và <strong>ghi kết quả theo từng commit</strong> để khoanh đúng thủ phạm trong vài phút.</p>

<h3>1. Microbenchmark (tinybench, JMH) và những cạm bẫy khiến phép đo nói dối (Demo 1)</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">Java Core 12.1 &mdash; Đo cho đúng: vì sao benchmark ngây thơ nói dối, JMH, phân vị độ trễ và định luật Little</a>: bài đó đã giải thích vì sao vòng lặp đo bằng <code>System.nanoTime()</code> ngây thơ trên JVM hay sai lệch và giới thiệu các chú thích cốt lõi của JMH. Ở đây ta <strong>không</strong> giảng lại phần riêng của Java &mdash; mà đặt song song <strong>Node.js (V8 + tinybench)</strong> và <strong>OpenJDK 21 (HotSpot C2 + JMH)</strong>, tự tay đo thật ba cạm bẫy kinh điển trên cả hai môi trường chạy, và thiết kế microbenchmark để gắn làm chốt chặn thoái lui trong CI.</p></div>

<p><strong>Liên tưởng đời thường &mdash; bấm giờ pha cà phê bằng chiếc đồng hồ hỏng:</strong> Tưởng tượng bạn muốn kiểm tra xem máy pha espresso mới có nhanh hơn máy cũ không, nhưng bạn lại chỉ bấm giờ đúng <em>ly đầu tiên</em> lúc nồi hơi chưa kịp nóng (bỏ qua giai đoạn làm nóng &mdash; <em>warm-up</em>), rồi tính luôn một nhân viên chỉ làm động tác gạt tay mà chẳng hề rót giọt cà phê nào ra cốc (loại bỏ mã chết &mdash; <em>dead code elimination</em>), và tệ hơn là dùng đồng hồ treo tường chỉ có kim phút để đo một ly cà phê pha hết 15 giây (đồng hồ độ phân giải thô). Con số ghi ra trông rất khoa học, nhưng kết luận sai hoàn toàn. Một <strong>microbenchmark</strong> (phép đo vi mô) tách riêng một hàm hoặc thuật toán chạy thuần trong bộ nhớ (không gọi mạng, không gọi PostgreSQL) hàng nghìn lần mỗi giây. Vì các bộ máy hiện đại như V8 (Node.js) và HotSpot (Java) đều có <strong>trình biên dịch JIT (Just-In-Time &mdash; biên dịch lúc chạy)</strong> tối ưu rất mạnh những đoạn code chạy nhiều, một vòng lặp đo ngây thơ thường chỉ đang đo mẹo của trình biên dịch chứ không đo code của bạn.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Bẫy 1 &middot; Khởi động nguội (Cold start JIT)</span><span class="lz-v">Vài lượt gọi đầu chạy ở tầng thông dịch (V8 Ignition / HotSpot tầng thấp) và liên tục trượt bộ nhớ đệm kiểu (inline cache). Đo trước khi trình biên dịch tối ưu (TurboFan / C2) hoàn tất khiến hàm nhanh trông chậm hơn 3&ndash;12 lần.</span></div>
<div class="lz-layer"><span class="lz-k">Bẫy 2 &middot; Loại bỏ mã chết (DCE) &amp; Gấp hằng số (Constant Folding)</span><span class="lz-v">Nếu phép đo tính ra giá trị rồi vứt đi không dùng ở đâu, JIT nhận ra không ai quan sát kết quả nên <strong>xoá sạch cả vòng lặp</strong>. Nếu đầu vào luôn là hằng số cố định, trình biên dịch tính sẵn kết quả một lần. Luôn tiêu thụ kết quả vào biến hứng (<strong>sink / Blackhole</strong>) và thay đổi đầu vào.</span></div>
<div class="lz-layer"><span class="lz-k">Bẫy 3 &middot; Đồng hồ thô &amp; đo một mẫu duy nhất</span><span class="lz-v"><code>Date.now()</code> chỉ có độ phân giải 1 mili-giây &mdash; một hàm tốn 20 micro-giây sẽ bị báo là <code>0 ms</code>. Đo đúng một lần cũng dễ trúng lúc hệ điều hành chuyển ngữ cảnh hoặc bộ thu gom rác (GC) dừng chạy. Hãy dùng đồng hồ nano-giây (<code>process.hrtime.bigint()</code> / <code>System.nanoTime()</code>), gom nhiều lượt thành một lô (batch) và thu hàng chục mẫu.</span></div>
<div class="lz-layer"><span class="lz-k">Bẫy 4 &middot; Tối ưu nhầm tầng (Định luật Amdahl)</span><span class="lz-v">Rút bớt 500 nano-giây cho hàm định dạng chuỗi trong khi truy vấn PostgreSQL ngay kế bên tốn 45.000.000 nano-giây (45 ms) chỉ cải thiện độ trễ người dùng 0,001%. Luôn profile trước (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-2-cpu-prof">Bài 6.2</a>) để chọn đúng hàm nóng CPU đáng viết microbenchmark trong CI.</span></div>
</div>

<p>Trong dự án thật, đừng tự viết vòng lặp <code>for</code> ngây thơ khi đã có bộ khung đo chuẩn mực. Với Node.js / TypeScript (như backend Express của LabFlow), thư viện <strong><code>tinybench</code></strong> tự lo giai đoạn làm nóng (warm-up), tự điều chỉnh số lượt lặp, dùng đồng hồ độ phân giải cao và xuất thống kê đầy đủ (trung bình, trung vị, p99, biên độ sai số tương đối <strong>RME% &mdash; Relative Margin of Error</strong>). Trong đó, <strong>RME%</strong> là biên độ sai số tương đối của khoảng tin cậy 95% quanh giá trị trung bình: dưới khoảng <strong>2%&ndash;5%</strong> cho thấy phép đo ổn định, đáng tin; cao hơn mức đó báo hiệu máy đang nhiễu, cần tăng số mẫu đo hoặc tắt bớt tác vụ nền. Với Java / Spring Boot, <strong>OpenJDK JMH (Java Microbenchmark Harness &mdash; bộ khung đo vi mô chuẩn của Java)</strong> tự tách tiến trình JVM mới (<code>@Fork</code>) để tránh nhiễu hồ sơ JIT (<em>profile pollution</em>) giữa các bài đo, chạy riêng các vòng làm nóng (<code>@Warmup</code>), và cung cấp <code>Blackhole.consume()</code> để khoá tay cơ chế xoá mã chết của HotSpot C2. Nhiễu hồ sơ JIT xảy ra vì trình biên dịch tối ưu hàm chạy sau dựa trên lịch sử nhánh rẽ và kiểu dữ liệu tích luỹ từ hàm chạy trước trong cùng một JVM (như làm lệch <em>inline cache</em>), nên JMH phải tách mỗi bài đo sang một tiến trình mới sạch sẽ qua <code>@Fork</code>.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Ví dụ minh hoạ tinybench cho Node.js / TypeScript (hàm lọc phòng trống của LabFlow)</span>
<span class="tok-comment">// (Đoạn này không chạy trực tiếp trong bài &mdash; cần cài gói npm &#39;tinybench&#39;;</span>
<span class="tok-comment">//  hành vi tương đương về warm-up, gom batch, sink và RME% đã chạy thật ở Demo 1 phía dưới.)</span>
import { Bench } from &#39;tinybench&#39;;
import { filterSlowIncludes, filterFastSet } from &#39;./room-filter.js&#39;;

const bench = new Bench({ warmupTime: 300, time: 1000 });
let sink = 0;

bench
  .add(&#39;filterSlowIncludes O(N*M)&#39;, () =&gt; {
    sink ^= filterSlowIncludes(rooms, bookedIds).length;
  })
  .add(&#39;filterFastSet O(N+M)&#39;, () =&gt; {
    sink ^= filterFastSet(rooms, bookedIds).length;
  });

await bench.run();
console.table(bench.table());
if (sink === -1) console.log(sink); <span class="tok-comment">// giữ sink để V8 không được xoá phép tính</span></code></pre>

<pre><code class="language-java"><span class="tok-comment">// Ví dụ minh hoạ OpenJDK JMH cho một hàm tiện ích trong Spring Boot</span>
<span class="tok-comment">// (Đoạn này không chạy trực tiếp trong bài &mdash; cần thư viện JMH qua Maven/Gradle;</span>
<span class="tok-comment">//  chứng minh thật warm-up và DCE trên OpenJDK 21 HotSpot C2 đã chạy ở Demo 1 Phần B phía dưới.)</span>
@BenchmarkMode(Mode.AverageTime)
@OutputTimeUnit(TimeUnit.MICROSECONDS)
@Warmup(iterations = 5, time = 1)
@Measurement(iterations = 10, time = 1)
@Fork(2)
@State(Scope.Benchmark)
public class RoomFilterBenchmark {
    private List&lt;String&gt; rooms;
    private Set&lt;String&gt; bookedSet;

    @Setup(Level.Trial)
    public void setup() {
        rooms = TestData.generateRooms(1500);
        bookedSet = new HashSet&lt;&gt;(TestData.generateBooked(400));
    }

    @Benchmark
    public void filterWithSet(Blackhole bh) {
        bh.consume(RoomFilter.findAvailable(rooms, bookedSet));
    }
}</code></pre>

<p><strong>Demo 1 &mdash; Tận mắt thấy mọi cạm bẫy microbenchmark trên Node.js v26 và OpenJDK 21 (đo thật):</strong> Trong <code>chay/perf-12-3-thoai-lui/01-microbenchmark-pitfalls.mjs</code> (kèm <code>chay/perf-12-3-thoai-lui/JmhPitfallDemo.java</code> biên dịch và chạy thật bằng OpenJDK 21), ta đo hàm lọc phòng trống của LabFlow (1.500 phòng, 400 phòng đã đặt) trên hai nền tảng: Phần A chứng minh phạt khởi động nguội của V8, bệnh mù <code>0 ms</code> của <code>Date.now()</code>, sai lệch khi gọi hằng số không tiêu thụ kết quả, và chạy bộ khung kiểu <code>tinybench</code> so <code>Array.includes()</code> (<code>O(N &times; M)</code>) với <code>Set.has()</code> (<code>O(N + M)</code>). Phần B chạy HotSpot C2 thật trên OpenJDK 21 để nhìn C2 làm nóng xong rồi <em>xoá sạch</em> vòng lặp 2.000.000 lượt chỉ vì thiếu biến hứng <code>volatile</code>.</p>

<p><em>Đo trên máy soạn (macOS arm64, Node v26.8.1, OpenJDK 21.0.9), một lần chạy &mdash; máy bạn sẽ khác.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-12-3-thoai-lui/01-microbenchmark-pitfalls.mjs (trích bộ khung đo kiểu tinybench)</span>
export function runTinybenchStyle(name, fn, { warmupMs = 150, samples = 35, batchSize = 30 } = {}) {
  let sink = 0;
  const wEnd = process.hrtime.bigint() + BigInt(warmupMs) * 1_000_000n;
  while (process.hrtime.bigint() &lt; wEnd) sink ^= fn().length;

  const perCallUs = [];
  for (let s = 0; s &lt; samples; s++) {
    const t0 = process.hrtime.bigint();
    for (let b = 0; b &lt; batchSize; b++) sink ^= fn().length;
    perCallUs.push(Number(process.hrtime.bigint() - t0) / batchSize / 1000);
  }
  <span class="tok-comment">// Tính trung vị (median), p95, p99, ops/s và biên độ sai số tương đối 95% (RME%)</span>
  return summarize(name, perCallUs, sink);
}</code></pre>

<div class="out">Env: darwin arm64 | Node v26.8.1 | Dataset: 1500 rooms, 400 booked
=== PART A: Node.js (V8) Microbenchmark Pitfalls ===
[Pitfall 1 - Cold vs Warm JIT] filterFastSet (sink=0):
  cold call #1 = 255.2us | cold calls 1..4 = [255.2, 110.0, 51.2, 448.5]us
  warmed median (after 1000 runs) = 20.5us | cold_penalty = 12.42x
[Pitfall 2 - Coarse Clock Date.now()] 20 single calls (sink=0):
  Date.now() reported 0ms on 20/20 calls (cannot measure sub-ms functions!)
  process.hrtime.bigint() measured true median = 19.6us
[Pitfall 3 - Unconsumed Constant Call vs Sink + Varied Input] (300000 iters, sink=-1795016275):
  unconsumed constant input = 4.000ms
  varied input + XOR sink   = 6.532ms (ratio=1.63x)
[Proper Harness (tinybench-style)] warm-up 150ms, 35 samples x 30 calls/batch:
  filterSlowIncludes O(N*M) | median=436.8us | p95=445.0us | p99=446.8us | ops/s=2289 | RME=+-0.70% | sink=880
  filterFastSet      O(N+M) | median=24.0us | p95=28.0us | p99=29.8us | ops/s=41640 | RME=+-2.25% | sink=880
  measured_speedup: 18.19x faster with Set (median 436.8us -&gt; 24.0us)

=== PART B: OpenJDK 21 (HotSpot C2) Real Pitfall Verification ===
JVM: OpenJDK 64-Bit Server VM 21.0.9
[JVM Warm-up] 5 consecutive runs of liveLoop(2000000 iters):
  run=1 | elapsed=3.503ms | ns_per_op=1.75 | blackhole_tail=6365
  run=2 | elapsed=3.755ms | ns_per_op=1.88 | blackhole_tail=6365
  run=3 | elapsed=1.128ms | ns_per_op=0.56 | blackhole_tail=6365
  run=4 | elapsed=1.129ms | ns_per_op=0.56 | blackhole_tail=6365
  run=5 | elapsed=1.155ms | ns_per_op=0.58 | blackhole_tail=6365
  warmup_speedup: 3.03x (run1=3.503ms -&gt; run5=1.155ms)
[JVM Dead Code Elimination] After C2 warm-up (2000000 iters):
  deadLoop (no sink/blackhole): elapsed=0.0005ms (0.0003 ns/op) -&gt; JIT eliminated loop!
  liveLoop (volatile blackhole): elapsed=1.1327ms (0.5663 ns/op) -&gt; real work measured
  fake_speedup_from_DCE: 2265.3x</div>

<p>Hãy đọc kỹ từng dòng kết quả thật đó. Trên Node.js, lần gọi nguội đầu tiên tốn tới <strong>255,2 &micro;s</strong> &mdash; chậm hơn <strong>12,42 lần</strong> so với trung vị sau khi làm nóng là <strong>20,5 &micro;s</strong>. Đồng hồ <code>Date.now()</code> báo <code>0 ms</code> trên cả <strong>20/20</strong> lượt gọi. Khi làm nóng và gom lô tử tế, <code>Set</code> nhanh gấp <strong>18,19 lần</strong> so với <code>Array.includes()</code> (<code>436,8 &micro;s &rarr; 24,0 &micro;s</code>) với sai số chặt <code>RME &plusmn;0,70%&ndash;2,25%</code> (nằm gọn trong ngưỡng ổn định dưới 2%&ndash;5%, tức khoảng tin cậy 95% bám rất sát giá trị trung bình đo được). Ấn tượng hơn nữa là OpenJDK 21 ở Phần B: sau khi HotSpot C2 biên dịch xong <code>deadLoop()</code>, nó thấy biến <code>acc</code> chẳng ai đọc nên xoá sạch toàn bộ 2.000.000 vòng lặp xuống còn <strong>0,0005 ms</strong> (tạo cảm giác nhanh hơn giả tạo tới <strong>2.265,3 lần!</strong>). Thiếu <code>Blackhole</code> hay biến hứng <code>volatile</code>, một bài microbenchmark trong CI có thể ăn mừng chỉ vì trình biên dịch đã xoá mất chính bài test.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; mải mê tối ưu 200 nano-giây trong microbenchmark trong khi một truy vấn cơ sở dữ liệu tốn 45 mili-giây đang nằm ngay cạnh.</strong> Microbenchmark rất dễ gây nghiện vì con số &ldquo;+40% nhanh hơn!&rdquo; dán vào Pull Request nhìn rất đẹp. Nhưng theo định luật Amdahl, tăng tốc một hàm phụ chỉ chiếm 0,1% tổng thời gian xử lý của API không thể giảm p95 người dùng dù chỉ một mili-giây. Chỉ viết microbenchmark trong CI cho những <em>đường nóng CPU đã được kiểm chứng</em> (bộ phân tích cú pháp, tuần tự hoá JSON, kiểm tra chữ ký/token, thuật toán xếp lịch/lọc danh sách lớn) phát hiện từ profiler (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-2-cpu-prof">Bài 6.2</a> / <a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-1-jfr">Bài 7.1</a>), và đừng bao giờ đánh đổi độ dễ đọc của code lấy vài chục nano-giây.</p></div>

<h3>2. So với mốc của nhánh main: vì sao so lệch thời điểm trên CI hay báo động giả, và kỹ thuật chạy cặp xen kẽ A/B (Demo 2)</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-7-3-phuong-sai">GitHub Actions 7.3 &mdash; Cùng một workflow, 100 giây và 160 giây</a>: máy runner dùng chung trên đám mây có độ dao động rất lớn giữa các lần chạy vì máy ảo hàng xóm chia sẻ chung nhân CPU vật lý. Ở đây ta giải bài toán khó hơn: <strong>làm sao so sánh công bằng nhánh PR với nhánh <code>main</code> ngay bên trong một máy runner CI đang nhiễu?</strong></p></div>

<p>Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Bài 4.5</a> ta đã thấy hàng xóm ồn ào phá vỡ ngưỡng k6 cố định trên PR thế nào. Giờ ta cô lập đúng mức chênh lệch hiệu năng giữa nhánh <code>main</code> và nhánh PR ngay trên cùng một máy chạy.</p>

<p><strong>Liên tưởng đời thường &mdash; chạy thi trên cùng mặt sân trong cùng một phút:</strong> Giả sử vận động viên A chạy 100 mét hôm qua lúc trời lặng gió hết 11,5 giây và bạn ghi số đó vào sổ. Hôm nay vận động viên B chạy đúng tốc độ đó nhưng ngược gió bão hết 13,8 giây. Lấy đồng hồ hôm nay so với cuốn sổ hôm qua rồi kết luận B &ldquo;chậm hơn 20%&rdquo; là một ảo giác. Đó là <strong>so sánh lệch cặp (unpaired comparison)</strong> &mdash; đem PR chạy trên máy ảo CI đang nhiễu hôm nay đi so với mốc <code>main</code> lưu từ hôm qua. Thay vào đó, hãy đặt cả A và B lên <strong>cùng mặt sân, chạy xen kẽ từng lượt ngắn A-B-B-A</strong> trong cùng một phút. Dù cơn gió có làm cả hai chậm đi 20%, <em>tỉ lệ chênh lệch giữa hai người trong từng cặp</em> vẫn giữ nguyên cực chuẩn. Trong kỹ thuật hiệu năng, đây là kỹ thuật <strong>chạy cặp xen kẽ A/B (paired interleaved A/B benchmark)</strong>.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Lấy cả main và PR cùng lúc</span><span class="lz-d">Trong <em>cùng một</em> job CI, giữ nhánh PR ở thư mục hiện tại và mở thêm nhánh <code>origin/main</code> (hoặc <code>merge-base</code>) ra thư mục thứ hai bằng <code>git worktree</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Build y hệt nhau</span><span class="lz-d">Cài thư viện và biên dịch cả hai thư mục bằng đúng một bản Node/JDK và cờ biên dịch để không lệch môi trường.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Làm nóng cả hai bên</span><span class="lz-d">Chạy vài chục request hoặc vòng lặp làm nóng cho cả <code>main</code> lẫn <code>PR</code> trước khi bắt đầu ghi số.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chạy xen kẽ khối A-B-B-A</span><span class="lz-d">Chạy luân phiên các khối ngắn (<code>main &rarr; PR</code>, rồi đảo lại <code>PR &rarr; main</code>) suốt 15&ndash;30 cặp để nhiễu CPU và giảm xung nhiệt tác động đều lên cả hai.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Tính tỉ lệ trên từng cặp</span><span class="lz-d">Tính <code>(PR_i - main_i) / main_i</code> cho mỗi cặp, lấy trung vị các độ lệch cặp và kiểm tra độ đồng nhất qua số cặp vượt ngưỡng.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Chiến lược so sánh với <code>main</code></th>
      <th>Cách chạy trong CI</th>
      <th>Mức nhạy với nhiễu runner CI</th>
      <th>Thời gian chạy runner</th>
      <th>Phù hợp nhất cho</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Mốc lưu sẵn (Unpaired)</strong></td>
      <td>Chạy PR hôm nay; so với tệp JSON đã lưu khi <code>main</code> chạy hôm qua</td>
      <td><strong>Rất cao</strong> (đổi phần cứng máy ảo &amp; hàng xóm ồn ào gây báo động giả liên tục)</td>
      <td>1&times;</td>
      <td>Vẽ biểu đồ xu hướng dài hạn trên máy riêng (dedicated/self-hosted runner)</td>
    </tr>
    <tr>
      <td><strong>Tuần tự cùng máy (Sequential)</strong></td>
      <td>Chạy xong toàn bộ <code>main</code> trước, rồi mới chạy toàn bộ <code>PR</code> trên cùng VM</td>
      <td>Trung bình (nếu nửa sau gặp đợt hàng xóm đốt CPU 30 giây thì số vẫn méo)</td>
      <td>2&times;</td>
      <td>Đo nhanh trên máy cá nhân khi khó luân phiên tiến trình</td>
    </tr>
    <tr>
      <td><strong>Cặp xen kẽ (Paired Interleaved A-B-B-A)</strong></td>
      <td>Chạy luân phiên từng khối ngắn <code>main</code> và <code>PR</code> trên cùng máy ảo</td>
      <td><strong>Rất thấp</strong> (nhiễu nền tự triệt tiêu ngay bên trong từng cặp)</td>
      <td>2&times;</td>
      <td><strong>Cổng chặn PR trên máy runner dùng chung (GitHub-hosted)</strong></td>
    </tr>
  </tbody>
</table>

<p><strong>Demo 2 &mdash; Chứng minh báo động giả của so sánh lệch cặp vs độ chính xác của chạy cặp xen kẽ trên server HTTP thật dưới tranh chấp CPU thật (đo thật):</strong> Trong <code>chay/perf-12-3-thoai-lui/02-paired-ab-vs-main.mjs</code>, ta dựng một máy chủ <code>node:http</code> LabFlow thật ở <code>127.0.0.1:19741</code> (mô hình tải đóng, 1 client tuần tự có keep-alive) phục vụ 3 route trên 800 phòng lab: <code>/api/rooms/main</code> (mốc gốc), <code>/api/rooms/pr-clean</code> (PR đổi tên biến sạch sẽ, không hề chậm đi), và <code>/api/rooms/pr-regressed</code> (PR vô tình thêm <code>JSON.parse(JSON.stringify(room))</code> ngay trong vòng lặp). Đầu tiên ta lưu mốc <code>main</code> lúc máy yên tĩnh (giả lập hôm qua). Sau đó ta bật <strong>12 luồng <code>worker_threads</code> đốt CPU thật</strong> (hàng xóm ồn ào cấp hệ điều hành) rồi so trực diện Thí nghiệm 1 (Unpaired) với Thí nghiệm 2 (Paired Interleaved A-B-B-A) ở ngưỡng chặn <code>+15%</code>.</p>

<p><em>Đo trên máy soạn (macOS arm64, Node v26.8.1), một lần chạy &mdash; máy bạn sẽ khác.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-12-3-thoai-lui/02-paired-ab-vs-main.mjs (trích thuật toán chạy cặp xen kẽ A-B-B-A)</span>
async function measurePairedAB(agent, pathA, pathB, pairs = 20, reqPerBlock = 6) {
  const pairDeltasPct = [];
  for (let p = 0; p &lt; pairs; p++) {
    const order = p % 2 === 0 ? [&#39;A&#39;, &#39;B&#39;] : [&#39;B&#39;, &#39;A&#39;];
    let blockA = 0, blockB = 0;
    for (const side of order) {
      const buf = [];
      for (let k = 0; k &lt; reqPerBlock; k++) buf.push(await httpGetOnce(agent, side === &#39;A&#39; ? pathA : pathB));
      if (side === &#39;A&#39;) blockA = summarize(buf).p50;
      else blockB = summarize(buf).p50;
    }
    pairDeltasPct.push(((blockB - blockA) / blockA) * 100);
  }
  const medianDeltaPct = pct([...pairDeltasPct].sort((a, b) =&gt; a - b), 50);
  const posPairs = pairDeltasPct.filter((d) =&gt; d &gt; REGRESSION_LIMIT_PCT).length;
  return { medianDeltaPct, posPairs, verdict: medianDeltaPct &gt; REGRESSION_LIMIT_PCT &amp;&amp; posPairs &gt;= 14 ? &#39;FAIL&#39; : &#39;PASS&#39; };
}</code></pre>

<div class="out">Env: darwin arm64 | Node v26.8.1 | Server: http://127.0.0.1:19741 | Closed model (1 sequential VU, keep-alive)
Regression gate: delta &gt; +15% | Simulated noisy neighbor: 12 CPU worker_threads

[Baseline saved yesterday - Quiet runner] /api/rooms/main: p50=0.153ms | p95=0.216ms | p99=0.284ms

=== EXPERIMENT 1: Unpaired comparison (PR on noisy runner vs yesterday saved main) ===
  /api/rooms/pr-clean (noisy): p50=0.182ms (+19.1%) | p95=0.515ms (+138.2%) -&gt; FAIL (FALSE FAIL!)

=== EXPERIMENT 2: Paired interleaved A-B-B-A on the SAME noisy runner (20 pairs x 6 req) ===
  Case A (main vs pr-clean)     | main_p50=0.208ms | pr_p50=0.223ms | paired_median_delta=-4.4% | pairs_over_+15%=8/20 -&gt; PASS
  Case B (main vs pr-regressed) | main_p50=0.335ms | pr_p50=0.917ms | paired_median_delta=+210.9% | pairs_over_+15%=20/20 -&gt; FAIL (REGRESSION)</div>

<p>Nhìn sự tương phản đến rợn người đó. Khi 12 worker CPU đang tranh giành máy, phép so lệch cặp đem <code>pr-clean</code> (<code>p50 = 0,182 ms</code>, <code>p95 = 0,515 ms</code>) so với mốc <code>main</code> yên tĩnh hôm qua (<code>p50 = 0,153 ms</code>, <code>p95 = 0,216 ms</code>) và lập tức <strong>báo động giả (+19,1% p50, +138,2% p95 &rarr; FAIL)</strong> trên một PR hoàn toàn sạch! Nhưng dưới <strong>đúng 12 worker nhiễu đó</strong>, chạy cặp xen kẽ A-B-B-A đo <code>pr-clean</code> ra <strong>trung vị độ lệch cặp -4,4% &rarr; PASS</strong>, đồng thời tóm gọn <code>pr-regressed</code> với <strong>+210,9% (20/20 cặp vượt +15%) &rarr; FAIL</strong>.</p>

<p><strong>Cách đọc dòng Case A để không bị bối rối:</strong> Nhìn thoáng qua, <code>main_p50=0.208ms</code> so với <code>pr_p50=0.223ms</code> có vẻ như PR chậm hơn <code>+7,2%</code>, nhưng ngay cạnh đó lại là <code>paired_median_delta=-4.4%</code> và <code>pairs_over_+15%=8/20 &rarr; PASS</code>. Hai số này không hề mâu thuẫn: <code>main_p50</code> và <code>pr_p50</code> là trung vị <em>gộp chung</em> toàn bộ 120 request (20 cặp &times; 6 request) nên vẫn bị kéo lệch khi vài đợt nhiễu lớn rơi không đều giữa hai bên; còn <code>paired_median_delta</code> tính riêng độ lệch <code>(PR_i - main_i) / main_i</code> trong từng cặp trước rồi mới lấy trung vị của 20 độ lệch cặp đó, nhờ vậy triệt tiêu nhiễu rơi chung lên một cặp. Tương tự, <code>8/20</code> cặp (40%) vượt <code>+15%</code> vẫn qua vì dưới 12 worker đốt CPU, dao động ngẫu nhiên dễ đẩy vài khối ngắn vượt ngưỡng ở cả hai chiều; cổng chặn chỉ báo <code>FAIL</code> khi PR <strong>vừa</strong> có <code>paired_median_delta &gt; +15%</code> <strong>vừa</strong> chậm nhất quán ở ít nhất <strong>14/20 cặp (&ge; 70%)</strong> &mdash; như ở Case B (<code>20/20</code>).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; dùng <code>git checkout</code> chuyển nhánh qua lại giữa chừng mà quên build lại hoặc để sót thư mục <code>dist/</code>, <code>node_modules/</code> cũ.</strong> Nếu bạn chạy benchmark trên PR trước, rồi gõ <code>git checkout main</code> mà quên chạy lại <code>npm ci</code> / <code>npm run build</code> (hoặc giữ nguyên mã biên dịch cũ trong <code>dist/</code>), bạn thực chất đang so nhánh PR với <em>chính nó</em> &mdash; bảo đảm ra độ lệch 0% giả tạo! Luôn mở <code>main</code> ra một thư mục độc lập sạch sẽ bằng <code>git worktree add ../bench-main origin/main</code> và build riêng từng thư mục trước khi đo xen kẽ.</p></div>

<h3>3. Ngưỡng thay đổi chấp nhận được: cổng hai điều kiện thống kê và chống &ldquo;cái chết từ nghìn vết cắt&rdquo; (Demo 3)</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-8-2-flake">GitHub Actions 8.2 &mdash; Flake hay hỏng thật, quyết bằng số học</a>: một job CI báo đỏ chập chờn sẽ nhanh chóng dạy lập trình viên thói quen phớt lờ và bấm &ldquo;Re-run&rdquo; cho tới khi xanh. Ở đây ta xây <strong>công thức toán học cụ thể</strong> để phân biệt thoái lui thật với nhiễu ngẫu nhiên trong CI.</p></div>

<p>Nối tiếp <a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Bài 1.1 (phân vị vs trung bình)</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-4-lighthouse-ci">Bài 11.4 (trung vị nhiều lần chạy)</a>, ta kết hợp độ lớn chênh lệch thực tế với kiểm định thứ hạng kháng ngoại lai.</p>

<p><strong>Liên tưởng đời thường &mdash; hai chốt kiểm ở phòng khám cộng thêm sổ theo dõi cân nặng cả năm:</strong> Bác sĩ không nhập viện bạn chỉ vì nhiệt kế nhích lên 0,1 &deg;C (đo được thật nhưng không đáng kể về mặt lâm sàng), cũng không kết luận bạn sốt cao chỉ vì 1 lần đo bị lỗi cảm biến nhảy lên 42 &deg;C trong khi 29 lần khác đều 36,7 &deg;C (ngoại lai &mdash; <em>outlier</em>). Bác sĩ chỉ báo động khi <strong>cả hai</strong> điều kiện cùng xảy ra: nhiệt độ tăng <em>đủ lớn để đáng lo</em> <strong>và</strong> <em>lặp lại nhất quán qua nhiều lần đo</em>. Mặt khác, nếu mỗi tháng bạn chỉ tăng 400 gram, chẳng tháng nào trông nguy hiểm &mdash; cho đến khi bạn đối chiếu với mốc tháng Giêng năm ngoái và giật mình thấy tăng gần 5 kg. Trong kiểm thử thoái lui CI, đó chính là hai trụ cột của ngưỡng chuẩn: <strong>Cổng hai điều kiện (Dual Gate: Độ lớn thực tế + Ý nghĩa thống kê)</strong> và <strong>Chốt hai neo (Two-Anchor Guard: Commit trước + Mốc bản phát hành)</strong>.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Điều kiện 1</span><span class="lz-t">Độ lớn thực tế (Effect Size)</span><span class="lz-d"><code>median_delta &gt; +10%</code> (hoặc <code>+15%</code> trên runner chia sẻ). Bỏ qua các dao động lặt vặt +1%&ndash;3% không đáng để chặn cả đội.</span></div>
<div class="lz-step"><span class="lz-k">Điều kiện 2</span><span class="lz-t">Ý nghĩa thống kê (Statistical Significance)</span><span class="lz-d">Cận dưới <strong>khoảng tin cậy Bootstrap 95% &gt; +5%</strong> VÀ kiểm định thứ hạng phi tham số <strong>Mann-Whitney U cho <code>p &lt; 0,01</code></strong>. Chứng minh sự chậm xuất hiện đều đặn, không phải 1&ndash;2 cú dừng GC.</span></div>
<div class="lz-step"><span class="lz-k">Neo 1</span><span class="lz-t">Mốc trượt (PR so với main)</span><span class="lz-d">Chặn ngay lập tức các cú tụt hiệu năng đột ngột do một Pull Request riêng lẻ gây ra trước khi merge.</span></div>
<div class="lz-step"><span class="lz-k">Neo 2</span><span class="lz-t">Mốc neo phát hành (so với v1.0)</span><span class="lz-d">Chặn <strong>cái chết từ nghìn vết cắt (death by a thousand cuts)</strong>: 10 PR mỗi cái chỉ chậm +5% sẽ cộng dồn thành <code>(1,05)^10 - 1 = +62,9%</code> nếu không có trần neo cố định (vd <code>&le; +20%</code>).</span></div>
</div>

<p><strong>Giải thích trực giác ba chỉ số thống kê dùng trong cổng chặn dưới đây:</strong></p>
<ul>
  <li><strong>CV% (Hệ số biến thiên &mdash; Coefficient of Variation):</strong> Bằng độ lệch chuẩn chia cho giá trị trung bình (<code>sd / mean &times; 100%</code>), đo mức độ dao động nền của phép đo so với tốc độ trung bình &mdash; <code>CV%</code> càng thấp thì máy đo càng ổn định.</li>
  <li><strong>Bootstrap 95% CI (Khoảng tin cậy Bootstrap 95%):</strong> Kỹ thuật bốc mẫu lặp lại 1.000 lần (có hoàn lại) từ chính tập mẫu vừa đo để ước lượng khoảng tin cậy 95% của độ lệch trung vị, không cần giả định dữ liệu theo phân phối chuẩn.</li>
  <li><strong>Kiểm định Mann-Whitney U:</strong> Kiểm định dựa trên <em>thứ hạng</em> (xếp thứ tự từ nhỏ đến lớn) giữa các mẫu <code>main</code> và <code>PR</code> thay vì giá trị thô, nên 1&ndash;2 cú dừng GC đột biến không thể kéo lệch kết quả.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Tầng đang đo</th>
      <th>Độ nhiễu thường gặp (CV%) trên CI chung</th>
      <th>Ngưỡng chặn PR khuyến nghị</th>
      <th>Trần neo bản phát hành (Release Anchor)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Microbenchmark CPU thuần (tinybench / JMH)</strong></td>
      <td>2% &ndash; 6% (chạy cặp)</td>
      <td><code>median &gt; +10%</code> + <code>p &lt; 0,01</code></td>
      <td><code>+20%</code> so với thẻ phát hành</td>
    </tr>
    <tr>
      <td><strong>Benchmark API / HTTP cục bộ (chạy cặp A/B)</strong></td>
      <td>5% &ndash; 12%</td>
      <td><code>median &gt; +15%</code> + tỉ lệ cặp đồng nhất</td>
      <td><code>+25%</code> so với thẻ phát hành</td>
    </tr>
    <tr>
      <td><strong>Load test ban đêm trên staging (k6)</strong></td>
      <td>5% &ndash; 10% (staging cô lập)</td>
      <td><code>p95 &gt; +15%</code> hoặc vỡ SLO (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-4-tieu-chi">Bài 2.4</a>)</td>
      <td>Trần SLO cứng (vd <code>p95 &lt; 250 ms</code>)</td>
    </tr>
    <tr>
      <td><strong>Chỉ số tất định (KB bundle, số câu SQL/request)</strong></td>
      <td><strong>0%</strong></td>
      <td>Khoá cứng (<code>+0</code> câu SQL thừa; đúng trần KB)</td>
      <td>Ngân sách bánh cóc (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-4-lighthouse-ci">Bài 11.4</a>)</td>
    </tr>
  </tbody>
</table>

<p><strong>Demo 3 &mdash; So luật trung bình ngây thơ với Cổng hai điều kiện thống kê, và bắt gọn &ldquo;cái chết từ nghìn vết cắt&rdquo; (đo thật):</strong> Trong <code>chay/perf-12-3-thoai-lui/03-regression-threshold-stats.mjs</code>, Phần A thu 30 mẫu micro-giây thật sau warm-up cho từng tình huống rồi đặt luật ngây thơ (<code>mean &gt; +10%</code>) cạnh Cổng hai điều kiện (<code>median_delta &gt; +10%</code> VÀ <code>Bootstrap 95% CI_low &gt; +5%</code> VÀ <code>Mann-Whitney U p &lt; 0,01</code>) qua 3 ca: Ca 1 (trôi nhẹ +2% việc), Ca 2 (code y hệt nhưng chèn 2 cú dừng giống GC nặng 8&times;), Ca 3 (thoái lui thật +35% việc). Phần B chạy chuỗi 10 PR liên tiếp, mỗi PR tăng thêm đúng +5% khối lượng tính toán, so cổng chỉ nhìn PR trước (<code>&le; +15%</code>) với cổng có neo cố định <code>release-v1.0</code> (<code>&le; +20%</code>).</p>

<p><em>Đo trên máy soạn (macOS arm64, Node v26.8.1), một lần chạy &mdash; máy bạn sẽ khác.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-12-3-thoai-lui/03-regression-threshold-stats.mjs (trích phán quyết Cổng hai điều kiện)</span>
const ci = bootstrapMedianDeltaCI(base.samples, c.res.samples); <span class="tok-comment">// 1.000 lượt lấy mẫu lại cố định seed</span>
const pVal = mannWhitneyPValue(base.samples, c.res.samples);    <span class="tok-comment">// kiểm định thứ hạng, kháng ngoại lai</span>
const naiveVerdict = meanDelta &gt; PR_DELTA_LIMIT_PCT ? &#39;FAIL&#39; : &#39;PASS&#39;;
const dualFail = medDelta &gt; PR_DELTA_LIMIT_PCT
  &amp;&amp; ci.low &gt; PR_CI_LOW_LIMIT_PCT
  &amp;&amp; pVal &lt; PR_PVALUE_ALPHA;
const dualVerdict = dualFail ? &#39;FAIL (BLOCK PR)&#39; : &#39;PASS&#39;;</code></pre>

<div class="out">Env: darwin arm64 | Node v26.8.1
Dual Gate: median_delta &gt; +10% AND Bootstrap_95%_CI_low &gt; +5% AND Mann-Whitney p &lt; 0.01

=== PART A: Naive Mean Rule vs Dual Statistical Gate (30 samples each) ===
  Baseline | mean=347.9us | median=344.3us | CV=3.4% | sink=0
  Case 1: Tiny drift (+2% work)
    mean=350.6us (+0.8%) | median=348.2us (+1.1%) | CI95=[-1.6%, +2.6%] | p=2.28e-1
    Naive(mean&gt;+10%): PASS  |  DualGate(median+CI+p): PASS
  Case 2: Same code + 2 GC spikes (8x)
    mean=507.4us (+45.8%) | median=343.6us (-0.2%) | CI95=[-3.4%, +2.1%] | p=5.89e-1
    Naive(mean&gt;+10%): FAIL  |  DualGate(median+CI+p): PASS
  Case 3: Real regression (+35% work)
    mean=434.0us (+24.7%) | median=429.6us (+24.8%) | CI95=[+21.2%, +27.8%] | p=3.04e-11
    Naive(mean&gt;+10%): FAIL  |  DualGate(median+CI+p): FAIL (BLOCK PR)

=== PART B: Death by a Thousand Cuts (10 consecutive PRs, each +5% work) ===
Gates: step_vs_prev &lt;= +15% | cumulative_vs_release_anchor &lt;= +20%
  release-v1.0 (anchor) | median=258.5us | vs_prev=+0.0% | vs_anchor=+0.0%
  PR #01 | median=284.7us | vs_prev=+10.1% (PASS) | vs_anchor=+10.1% (PASS)
  PR #02 | median=297.7us | vs_prev=+4.6% (PASS) | vs_anchor=+15.2% (PASS)
  PR #03 | median=314.4us | vs_prev=+5.6% (PASS) | vs_anchor=+21.6% (BLOCK!)
  PR #04 | median=331.5us | vs_prev=+5.4% (PASS) | vs_anchor=+28.2% (BLOCK!)
  PR #05 | median=351.7us | vs_prev=+6.1% (PASS) | vs_anchor=+36.1% (BLOCK!)
  PR #06 | median=387.0us | vs_prev=+10.0% (PASS) | vs_anchor=+49.7% (BLOCK!)
  PR #07 | median=385.2us | vs_prev=-0.5% (PASS) | vs_anchor=+49.0% (BLOCK!)
  PR #08 | median=405.4us | vs_prev=+5.2% (PASS) | vs_anchor=+56.9% (BLOCK!)
  PR #09 | median=427.8us | vs_prev=+5.5% (PASS) | vs_anchor=+65.5% (BLOCK!)
  PR #10 | median=418.4us | vs_prev=-2.2% (PASS) | vs_anchor=+61.9% (BLOCK!)
Summary: step-only gate let 10/10 PRs slip through; release-anchor gate caught cumulative drift at PR #3!</div>

<p>Từng con số đều nói lên sự thật rõ ràng. Ở Ca 2, chỉ 2 cú dừng giống GC trên tổng 30 mẫu đã kéo số trung bình (<code>mean</code>) vọt lên <strong>+45,8%</strong> làm luật ngây thơ chặn oan một PR hoàn toàn sạch, trong khi trung vị vẫn là <strong>-0,2%</strong> (<code>CI95 = [-3,4%, +2,1%]</code>, <code>p = 0,589</code>) nên Cổng hai điều kiện cho qua êm ái. Ở Ca 3, thoái lui thật đẩy trung vị lên <code>+24,8%</code>, <code>CI95 = [+21,2%, +27,8%]</code> và <code>p = 3,04e-11</code> &mdash; bị chặn chắc chắn. Sang Phần B, cổng chỉ so từng bước đã thả lọt cả <strong>10/10 PR</strong> khiến dịch vụ chậm cộng dồn tới <strong>+65,5%</strong> ở PR #09, còn cổng neo phát hành cố định lập tức tuýt còi ngay tại <strong>PR #03 (+21,6%)</strong>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; chặn PR chỉ dựa vào <code>p &lt; 0,05</code> mà quên kiểm tra độ lớn thực tế (effect size).</strong> Ý nghĩa thống kê chỉ trả lời câu hỏi &ldquo;chênh lệch này có khả năng khác 0 không?&rdquo; chứ không trả lời &ldquo;nó có ảnh hưởng gì đến người dùng không?&rdquo;. Nếu bạn thu 10.000 mẫu, ngay cả việc đảo thứ tự hai câu lệnh <code>if</code> làm chậm +0,5% cũng dễ dàng cho ra <code>p = 0,0001</code> và chặn oan PR. Luôn bắt buộc ghép ý nghĩa thống kê (<code>p &lt; 0,01</code> và <code>CI95_low &gt; sàn</code>) với ngưỡng thực tế đủ lớn (<code>median_delta &gt; +10%</code> hoặc <code>+15%</code>).</p></div>

<h3>4. Ghi kết quả theo commit: kho lịch sử JSONL, báo cáo xu hướng và git bisect tự động (Demo 4)</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-5-4-artifact">GitHub Actions 5.4 &mdash; Artifact</a>, <a href="/courses/testing/learn?lessonSlug=tst-9-2-bao-cao">Testing 9.2 &mdash; Báo cáo, annotation và artifact</a>, và <a href="/courses/git/learn?lessonSlug=git-2-4-bisect">Git 2.4 &mdash; git bisect: tìm nhị phân ra commit đã làm hỏng</a>: các bài đó đã dạy tải artifact từ CI và dùng <code>git bisect</code> bằng tay cho lỗi chức năng. Ở đây ta thiết kế <strong>lược đồ lưu lịch sử hiệu năng gắn chặt theo commit</strong> để mọi cú trôi tốc độ trong nhiều tháng đều tra cứu ngược được ngay lập tức.</p></div>

<p><strong>Liên tưởng đời thường &mdash; sổ khám sức khoẻ thay vì tờ giấy nhớ dùng xong vứt:</strong> Nếu phòng khám xé bỏ mọi tờ đo huyết áp ngay khi bạn bước ra cửa, bác sĩ sẽ không bao giờ biết huyết áp bạn tăng vọt từ thứ Ba sau khi đổi thuốc hay đã nhích dần suốt sáu tháng. Nhật ký chạy (log) của GitHub Actions tự xoá sau 30&ndash;90 ngày. Ghi lại mỗi commit một dòng JSON có cấu trúc (định dạng <strong>JSONL &mdash; JSON Lines</strong>) vào kho lưu bền vững &mdash; như nhánh dữ liệu <code>gh-pages</code> (cách công cụ như <code>github-action-benchmark</code> dùng), kho đối tượng (object storage), hoặc cơ sở dữ liệu chuỗi thời gian (Prometheus/ClickHouse) &mdash; biến các log thoáng qua thành cuốn sổ cái hiệu năng lâu dài.</p>

<p>Mỗi dòng lịch sử theo commit bắt buộc ghi đủ <strong>ba nhóm siêu dữ liệu (metadata)</strong> để kỹ sư vài tháng sau đọc lại vẫn tin được:</p>
<ul>
  <li><strong>Danh tính mã nguồn:</strong> mã băm commit Git bất biến (<code>commit</code>), commit cha (<code>parent</code>), nhánh (<code>branch</code>), lời nhắn commit và tên bài đo (<code>suite</code>).</li>
  <li><strong>Dấu vân tay môi trường:</strong> phiên bản runtime (<code>node</code> / JDK), hệ điều hành và kiến trúc CPU (<code>arch</code>), đời chip (<code>cpu</code>) &mdash; để nhận ra ngay nếu một bậc thang trên đồ thị xảy ra do GitHub nâng cấp máy runner chứ không phải do code của nhóm.</li>
  <li><strong>Chỉ số phân phối &amp; phán quyết:</strong> <code>median_us</code>, <code>p95_us</code>, <code>ops_per_sec</code>, <code>delta_vs_prev_pct</code>, <code>delta_vs_anchor_pct</code> và <code>status</code>.</li>
</ul>

<pre><code class="language-yaml"><span class="tok-comment"># Workflow GitHub Actions minh hoạ: .github/workflows/perf-regression-bench.yml</span>
<span class="tok-comment"># (Đoạn này không chạy trên máy soạn &mdash; cần máy chạy GitHub Actions;</span>
<span class="tok-comment">#  toàn bộ logic chạy cặp A/B, cổng thống kê, lưu JSONL, bisect và xuất Markdown đã chạy thật ở Demo 2&ndash;4.)</span>
name: Performance Regression Benchmarks
on:
  pull_request:
    branches: [main]
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  bench:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    env:
      COMMIT_SHA: &#36;{{ github.event.pull_request.head.sha || github.sha }}
    steps:
      - name: Checkout commit mục tiêu (đủ lịch sử để mở worktree)
        uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - uses: actions/setup-node@v4
        with:
          node-version: 22

      - name: Cài thư viện và build commit mục tiêu (chạy cho cả PR và push)
        run: npm ci &amp;&amp; npm run build

      - name: Dựng worktree nhánh main cho so sánh cặp A/B (chỉ chạy trên PR)
        if: github.event_name == &#39;pull_request&#39;
        run: |
          git worktree add ../bench-main origin/main
          (cd ../bench-main &amp;&amp; npm ci &amp;&amp; npm run build)

      - name: Chạy benchmark cặp A/B so với main (chỉ chạy trên PR)
        if: github.event_name == &#39;pull_request&#39;
        run: |
          node scripts/run-bench.mjs --commit &quot;&#36;{COMMIT_SHA}&quot; --main-dir ../bench-main --out bench-result.json
          node scripts/format-summary.mjs bench-result.json &gt;&gt; &quot;&#36;{GITHUB_STEP_SUMMARY}&quot;

      - name: Ghi mốc nhánh main và nối dòng lịch sử JSONL (khi push lên main)
        if: github.event_name == &#39;push&#39;
        run: |
          node scripts/run-bench.mjs --commit &quot;&#36;{COMMIT_SHA}&quot; --mode record --out bench-result.json
          node scripts/format-summary.mjs bench-result.json &gt;&gt; &quot;&#36;{GITHUB_STEP_SUMMARY}&quot;

      - name: Lưu artifact kết quả benchmark (kể cả khi fail)
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: perf-bench-&#36;{{ env.COMMIT_SHA }}
          path: |
            bench-result.json
            bench-history.jsonl
          retention-days: 90</code></pre>

<div class="note-ct"><strong>Bài học thật từ chính <code>cuongthai.com</code>:</strong> Ngày <strong>23/09/2026</strong>, script deploy đã đẩy <code>HEAD</code> <em>tại thời điểm đẩy</em> thay vì đúng mã commit đã deploy, làm 26 commit chưa deploy lọt lên GitHub; cách sửa là chốt cứng mã commit SHA ngay bước đầu. Hãy áp dụng đúng kỷ luật đó cho CI hiệu năng: chốt <code>COMMIT_SHA</code> một lần duy nhất ở đầu job từ <code>&#36;{{ github.event.pull_request.head.sha || github.sha }}</code> (thay vì <code>git rev-parse HEAD</code>, vì trên sự kiện <code>pull_request</code> lệnh đó trả về mã merge commit tạm của GitHub chứ không phải mã commit gốc của PR) và đóng dấu mã SHA bất biến đó vào từng dòng JSONL. Tương tự, nhớ lại lần <code>cuongthai.com</code> gặp lỗi <code>Upstream stream ended without a terminal response event</code> suýt đổ oan cho model AI, hoá ra nguyên nhân là có phép đo khác đang chạy chồng &mdash; luôn ghi lại dấu vân tay môi trường và không cho hai job benchmark chạy đè lên nhau.</div>

<p><strong>Demo 4 &mdash; Ghi 8 commit vào <code>bench-history.jsonl</code> và khoanh đúng thủ phạm chỉ trong 2 bước tìm nhị phân (đo thật):</strong> Trong <code>chay/perf-12-3-thoai-lui/04-commit-history-tracker.mjs</code>, ta đo thật 8 commit liên tiếp của dự án LabFlow (<code>c1a0001</code> tới <code>c8h0008</code>): các commit 1&ndash;4 là chỉnh sửa sạch, commit <code>c5e0005</code> vô tình bỏ <code>Set</code> quay về <code>booked.includes()</code>, các commit 6&ndash;7 kế thừa lỗi này, và commit <code>c8h0008</code> khôi phục lại <code>Set</code>. Chương trình ghi từng dòng JSON thật vào <code>bench-history.jsonl</code>, đọc ngược tệp lên, tự chạy tìm nhị phân (logic <code>git bisect</code>) giữa <code>c1a0001</code> (GOOD) và <code>c7g0007</code> (BAD), rồi xuất bảng Markdown <code>bench-report.md</code> sẵn sàng dán vào PR.</p>

<p><em>Đo trên máy soạn (macOS arm64, Node v26.8.1), một lần chạy &mdash; máy bạn sẽ khác.</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-12-3-thoai-lui/04-commit-history-tracker.mjs (tìm nhị phân tự động trên lịch sử JSONL)</span>
let lo = 0; <span class="tok-comment">// c1a0001 (đã biết GOOD)</span>
let hi = 6; <span class="tok-comment">// c7g0007 (đã biết BAD)</span>
let step = 0;
while (lo + 1 &lt; hi) {
  step++;
  const mid = Math.floor((lo + hi) / 2);
  const rec = loaded[mid];
  const isBad = rec.delta_vs_anchor_pct &gt; REGRESSION_THRESHOLD_PCT;
  console.log(&#96;  bisect step &#36;{step}: check &#36;{rec.commit} (median=&#36;{rec.median_us}us, vs_anchor=&#36;{rec.delta_vs_anchor_pct &gt;= 0 ? &#39;+&#39; : &#39;&#39;}&#36;{rec.delta_vs_anchor_pct}%) -&gt; &#36;{isBad ? &#39;BAD&#39; : &#39;GOOD&#39;}&#96;);
  if (isBad) hi = mid; else lo = mid;
}</code></pre>

<div class="out">Env: darwin arm64 | Node v26.8.1 | History: bench-history.jsonl (2890 bytes, 8 commits)

=== Commit-Indexed Benchmark History (suite: labflow.searchAvailableRooms) ===
  c1a0001 | median=    19us | p95=  23.8us | ops/s=52528 | vs_prev=  +0.0% | vs_anchor=  +0.0% | OK        | release: v1.0 baseline room search
  c2b0002 | median=  16.5us | p95=  22.5us | ops/s=60583 | vs_prev= -13.3% | vs_anchor= -13.3% | OK        | refactor: rename filter helpers
  c3c0003 | median=  17.3us | p95=  22.7us | ops/s=57859 | vs_prev=  +4.7% | vs_anchor=  -9.2% | OK        | feat: guard non-empty room id
  c4d0004 | median=  18.5us | p95=    25us | ops/s=54018 | vs_prev=  +7.1% | vs_anchor=  -2.8% | OK        | chore: add room status metadata comment
  c5e0005 | median= 328.5us | p95= 335.9us | ops/s= 3044 | vs_prev=+1674.3% | vs_anchor=+1625.4% | REGRESSED | refactor: simplify booked check (dropped Set!)
  c6f0006 | median= 327.4us | p95= 335.1us | ops/s= 3054 | vs_prev=  -0.3% | vs_anchor=+1619.8% | REGRESSED | feat: add building filter flag
  c7g0007 | median= 333.8us | p95= 341.1us | ops/s= 2996 | vs_prev=  +2.0% | vs_anchor=+1653.4% | REGRESSED | fix: trim trailing spaces on label
  c8h0008 | median=  17.1us | p95=  20.3us | ops/s=58323 | vs_prev= -94.9% | vs_anchor=  -9.9% | OK        | perf: restore Set index for booked rooms

=== Automated Binary Search (git bisect) between c1a0001 (GOOD) and c7g0007 (BAD) ===
  bisect step 1: check c4d0004 (median=18.5us, vs_anchor=-2.8%) -&gt; GOOD
  bisect step 2: check c5e0005 (median=328.5us, vs_anchor=+1625.4%) -&gt; BAD
  FIRST BAD COMMIT FOUND in 2 steps: c5e0005 (&quot;refactor: simplify booked check (dropped Set!)&quot;) -&gt; median jumped to 328.5us (+1625.4% vs anchor)

Exported Markdown report: bench-report.md (964 bytes)
Sample JSONL record (line 5 - culprit):
{&quot;commit&quot;:&quot;c5e0005&quot;,&quot;parent&quot;:&quot;c4d0004&quot;,&quot;timestamp&quot;:&quot;2026-12-20T13:00:00.000Z&quot;,&quot;branch&quot;:&quot;main&quot;,&quot;node&quot;:&quot;v26.8.1&quot;,&quot;arch&quot;:&quot;darwin-arm64&quot;,&quot;cpu&quot;:&quot;Apple M1 Max&quot;,&quot;suite&quot;:&quot;labflow.searchAvailableRooms&quot;,&quot;message&quot;:&quot;refactor: simplify booked check (dropped Set!)&quot;,&quot;median_us&quot;:328.5,&quot;p95_us&quot;:335.9,&quot;ops_per_sec&quot;:3044,&quot;delta_vs_prev_pct&quot;:1674.3,&quot;delta_vs_anchor_pct&quot;:1625.4,&quot;status&quot;:&quot;REGRESSED&quot;}</div>

<p>Chú ý cách mọi trường số liệu (<code>median_us: 328.5</code>, <code>p95_us: 335.9</code>, <code>ops_per_sec: 3044</code>) đều lưu đúng kiểu số JSON đi kèm mã SHA commit và dấu vân tay phần cứng, nhờ đó bảng điều khiển hoặc truy vấn SQL/Python vẽ biểu đồ xu hướng thẳng mà không cần ép kiểu. Chỉ với <strong>2 bước tìm nhị phân</strong> (ngay cả khi có 1.000 commit cũng chỉ mất tối đa <code>ceil(log2(1000)) = 10</code> bước), bạn khoanh trúng phóc thủ phạm <code>c5e0005</code> thay vì mò mẫm qua hàng chục PR.</p>

<h3>5. Tình huống &ldquo;Nếu&hellip; thì sao?&rdquo;, sự cố thật và góc kẻ xấu</h3>

<h4>Ba tình huống &ldquo;Nếu&hellip; thì sao?&rdquo; chắc chắn bạn sẽ gặp</h4>
<ul>
  <li><strong>Nếu nâng cấp Node.js (22 &rarr; 24) hoặc GitHub Actions đổi phần cứng runner làm mọi bài benchmark dịch chuyển +12% chỉ sau một đêm?</strong> Vì mỗi dòng JSONL đã lưu sẵn <code>node</code>, <code>arch</code> và <code>cpu</code>, bạn nhìn thấy ranh giới đổi môi trường ngay lập tức. Tuyệt đối không so thô số liệu vắt ngang hai đời phần cứng/runtime: hãy chạy một lượt xác minh cặp mới, cắt một mốc neo phát hành mới có ghi chú <code>env_change</code> và tách đoạn biểu đồ lịch sử cho sạch.</li>
  <li><strong>Nếu một bản vá bảo mật bắt buộc (như kiểm tra dữ liệu đầu vào hoặc xác minh chữ ký mã hoá) làm hàm nóng chậm đi +25% một cách hoàn toàn hợp lệ?</strong> Đừng tắt job benchmark và cũng đừng lén nới lỏng ngưỡng cho toàn bộ kho mã nguồn. Hãy ghi rõ đánh đổi bảo mật trong mô tả PR, xin phê duyệt tường minh từ người giữ cổng hiệu năng qua <code>CODEOWNERS</code>, và tạo một commit chốt lại mốc neo mới có ghi rõ lý do để các PR sau vẫn bị kiểm chặt trên nền bảo mật mới đó.</li>
  <li><strong>Nếu mọi microbenchmark đều xanh 100% nhưng độ trễ p95 trên production vẫn tăng +40%?</strong> Microbenchmark chỉ đo logic CPU cô lập trong RAM &mdash; nó không thấy được lỗi truy vấn N+1 của PostgreSQL (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-3-n-cong-1">Bài 8.3</a>), lỗi connection pool quá nhỏ (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-4-pool">Bài 8.4</a>), hay container bị bóp CPU (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-2-container">Bài 10.2</a>). Đó là lý do lá chắn chống thoái lui phải có nhiều tầng: <strong>Microbenchmark đường nóng CPU trong PR (Bài 12.3) + Load test k6 trên PR/staging đêm (Bài 4.5) + Profiling liên tục trên production</strong> (xem tiếp ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-4-continuous">Bài 12.4</a>).</li>
</ul>

<h4>Sự cố thật: khi thiếu cổng chặn thoái lui &amp; kích thước trước lúc phát hành</h4>
<ul>
  <li><strong>Cloudflare (18/11/2025):</strong> Sau một thay đổi quyền truy cập cơ sở dữ liệu ClickHouse lúc 11:05 UTC, truy vấn sinh tệp &ldquo;feature file&rdquo; cho hệ thống Bot Management trả về các dòng trùng lặp khiến kích thước tệp phình gần gấp đôi. Khi lan khắp mạng toàn cầu, nó vượt giới hạn cấp phát trước 200 feature trong proxy lõi FL2 (viết bằng Rust, dính lỗi <code>unwrap()</code> không xử lý) và gây lỗi 5xx từ 11:20 đến 17:06 UTC. <em>Bài học:</em> Cổng chặn thoái lui trong CI không chỉ đo tốc độ chạy hàm, mà còn phải kiểm soát <strong>độ phình cấu trúc dữ liệu, kích thước tệp sinh ra và giới hạn trần cứng</strong> trước khi phát tán.</li>
  <li><strong>CrowdStrike (19/07/2024):</strong> Một bản cập nhật nội dung Rapid Response Content (Channel File 291) làm sập ước tính <strong>8,5 triệu</strong> máy Windows (theo ước tính của Microsoft) do thiếu kiểm tra biên mảng lúc chạy, lỗi logic trong Content Validator và bỏ qua phát hành từng bước. <em>Bài học:</em> Mọi thứ chạy trên đường nóng &mdash; dù là mã nguồn hay tệp cấu hình/luật &mdash; đều cần cổng kiểm thoái lui tự động và triển khai từng bước.</li>
  <li><strong><code>cuongthai.com</code> (18/08/2026):</strong> Dựng ảnh backend bằng nhầm Dockerfile (nền Alpine/musl nhưng engine Prisma bản glibc) vẫn cho build xanh, đẩy xanh, tráo container xanh rồi làm API chết 502 khoảng bảy phút. <em>Bài học:</em> &ldquo;Build xanh&rdquo; không đồng nghĩa &ldquo;chạy khoẻ&rdquo; &mdash; cổng CI phải chạy kiểm chứng trên đúng sản phẩm đã build trước khi phát hành.</li>
</ul>

<h4>Góc kẻ xấu / lạm dụng trong CI benchmark</h4>
<ul>
  <li><strong>Âm thầm nới ngưỡng ngay trong Pull Request:</strong> Một người đang vội chạy deadline (hoặc tài khoản bị chiếm) sửa <code>REGRESSION_LIMIT_PCT</code> từ <code>15</code> thành <code>200</code> hoặc chèn <code>|| true</code> để PR đỏ hoá xanh. <em>Cách phòng:</em> Khoá thư mục script benchmark, tệp ngưỡng và <code>.github/workflows/</code> bằng tệp <code>.github/CODEOWNERS</code> yêu cầu tech lead duyệt, đồng thời bật Required Status Checks (<a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1</a>).</li>
  <li><strong>Lợi dụng Fork PR để đốt CPU runner &amp; đầu độc nhánh lịch sử benchmark:</strong> Trên repo công khai, nếu tự động chạy benchmark cho mọi Fork PR bên ngoài mà không duyệt, kẻ xấu có thể chèn vòng lặp đào coin/đốt tài nguyên CI; tệ hơn, nếu job PR có quyền ghi, họ sửa luôn lịch sử trên nhánh <code>gh-pages</code>. <em>Cách phòng:</em> Bắt buộc người duy trì duyệt trước khi chạy CI cho người đóng góp bên ngoài, luôn đặt <code>timeout-minutes</code>, giữ job PR ở quyền tối thiểu <code>permissions: contents: read</code>, và chỉ cho phép job <code>push</code> trên nhánh <code>main</code> đã merge được quyền ghi thêm dòng vào kho lịch sử benchmark.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>

<p>Các đội backend chuyên nghiệp (kể cả dự án outsourcing lớn như ở FPT Software lẫn đội sản phẩm chịu tải cao) không bao giờ trông chờ lập trình viên tự nhớ chạy benchmark trên laptop. Họ đan kiểm thử thoái lui thành bốn tầng gọn nhẹ:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Cổng PR &mdash; Microbenchmark cặp nhanh &amp; bộ đếm 0% nhiễu</div><div class="lz-nsub">Chạy trong 1&ndash;3 phút trên mỗi PR chạm vào module nóng. Dùng chạy cặp xen kẽ A/B với <code>main</code> (<code>tinybench</code> / JMH) kèm các chỉ số tất định (số câu truy vấn SQL mỗi endpoint, KB bundle).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Merge vào main &mdash; Sổ cái theo commit &amp; kiểm tra neo phát hành</div><div class="lz-nsub">Mỗi commit vừa merge tự động nối một dòng JSONL/metric gắn mã SHA bất biến và dấu vân tay môi trường, kiểm soát độ trôi tích luỹ so với mốc bản phát hành hiện tại.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Staging ban đêm &mdash; Load test đầy đủ &amp; bắt thoái lui truy vấn</div><div class="lz-nsub">Chạy k6 theo lịch trên staging cô lập (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-4-5-ci">Bài 4.5</a>) đối chiếu p95/p99 toàn đường đi với SLO để tóm lỗi cơ sở dữ liệu/cache mà microbenchmark không thấy.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Lưới an toàn Production &amp; Văn hoá hiệu năng</div><div class="lz-nsub">Profiling liên tục (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-4-continuous">Bài 12.4</a>) so flame graph trước/sau deploy trên máy thật; sự cố chậm được theo dõi có người phụ trách và postmortem rõ ràng (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-5-van-hoa">Bài 12.5</a>).</div></div></div>
</div>

<p>Khi đi thực tập OJT hoặc làm đồ án SWP391 (LabFlow), mỗi lần nộp PR tối ưu hay sửa module quan trọng, bạn hãy dán gọn bảng trước/sau từ benchmark cặp và lịch sử commit ngay vào mô tả Pull Request. Tech lead đánh giá cực cao những con số có đủ số mẫu, trung vị, p95, khoảng tin cậy và cấu hình máy chạy thay vì câu &ldquo;em thấy nhanh hơn nhiều rồi ạ&rdquo;.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>[Intern / Fresher] &ldquo;Tôi đo hai hàm JavaScript bằng <code>Date.now()</code> trong vòng lặp 10 lần và thấy hàm B nhanh hơn. Phép đo đó có đáng tin không?&rdquo;</strong><br>
  <em>Câu trả lời mẫu:</em> Không đáng tin vì ba lý do: (1) <code>Date.now()</code> chỉ có độ phân giải 1 ms nên hàm chạy vài chục micro-giây sẽ hiện <code>0 ms</code>; (2) 10 lượt đầu chạy trên V8 JIT còn nguội (chậm gấp nhiều lần lúc đã nóng); và (3) nếu không tiêu thụ giá trị trả về vào biến hứng (sink) và đổi dữ liệu đầu vào, JIT có thể xoá mã chết hoặc gấp hằng số. Cách đúng là dùng <code>tinybench</code> (hoặc <code>process.hrtime.bigint()</code> có warm-up, gom batch, biến hứng sink và lấy trung vị/p95 trên nhiều mẫu).<br>
  <em>Câu hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> &ldquo;Vì sao JMH bên Java lại cần <code>Blackhole</code>?&rdquo; &rarr; Vì HotSpot C2 chứng minh được kết quả không được đọc ở đâu là mã chết nên xoá sạch cả vòng lặp (như Demo 1 đo thật ra tốc độ ảo tới 2.265 lần).<br>
  <em>Lỗi trả lời hay gặp:</em> Chỉ nói &ldquo;lặp 1.000.000 lần rồi chia cho 1.000.000 là xong&rdquo; mà bỏ quên warm-up, DCE và phân vị.</li>

  <li><strong>[Junior &middot; 1 năm] &ldquo;Nhóm em gắn benchmark vào GitHub Actions nhưng cứ 20% PR sạch lại báo đỏ ngẫu nhiên. Bạn sửa thế nào mà không tắt bỏ job?&rdquo;</strong><br>
  <em>Câu trả lời mẫu:</em> Trước hết kiểm tra xem job có đang lấy PR hôm nay so với số <code>main</code> lưu từ hôm qua trên runner dùng chung không &mdash; hàng xóm CPU gây nhiễu cực mạnh. Chuyển sang <strong>chạy cặp xen kẽ A-B-B-A</strong> giữa <code>main</code> (qua <code>git worktree</code>) và PR ngay trên <em>cùng một runner</em>, dùng <strong>trung vị (median)</strong> thay cho trung bình để miễn nhiễm với cú dừng GC, và áp dụng <strong>cổng hai điều kiện</strong> (độ lệch trung vị &gt; +10%&ndash;15% VÀ có ý nghĩa thống kê qua Bootstrap CI / Mann-Whitney U). Nếu cần ngưỡng thật chặt, chuyển job sang self-hosted runner cô lập.<br>
  <em>Câu hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> &ldquo;Sao phải chạy xen kẽ A-B-B-A mà không chạy hết <code>main</code> rồi mới chạy hết PR?&rdquo; &rarr; Vì một đợt hàng xóm đốt CPU kéo dài 20 giây hoặc CPU giảm xung nhiệt ở nửa sau sẽ làm méo riêng một nhánh, còn xen kẽ khối ngắn giúp nhiễu tự triệt tiêu ngay trong từng cặp.<br>
  <em>Lỗi trả lời hay gặp:</em> Đề xuất &ldquo;tăng ngưỡng lên +100%&rdquo; hoặc &ldquo;bật <code>retry: 3</code> chạy lại tới khi xanh&rdquo; &mdash; cách đó giấu luôn thoái lui thật.</li>

  <li><strong>[Mid &middot; 2 năm] &ldquo;Mọi PR suốt 6 tháng qua đều vượt qua cổng +15%, vậy mà hôm nay API chậm hơn 60% so với đầu năm. Chuyện gì đã xảy ra và bạn ngăn thế nào?&rdquo;</strong><br>
  <em>Câu trả lời mẫu:</em> Đó là hiện tượng <strong>cái chết từ nghìn vết cắt (death by a thousand cuts)</strong>: 10 PR mỗi cái chỉ chậm thêm +5% đều lọt qua ngưỡng PR +15%, nhưng cộng dồn theo lãi kép thành <code>(1,05)^10 - 1 = +62,9%</code>. Cách ngăn là ghi kho lịch sử benchmark theo từng commit và đặt thêm <strong>chốt neo bản phát hành cố định (Release Anchor)</strong> (vd độ trôi tích luỹ &le; +20% so với <code>release-v1.0</code>) kết hợp các chỉ số 0% nhiễu (số câu SQL, KB bundle).<br>
  <em>Câu hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> &ldquo;Nếu đã lỡ trôi suốt 200 commit mà chưa có cổng chặn, làm sao tìm ra đúng commit làm chậm?&rdquo; &rarr; Tra cứu kho lịch sử JSONL/time-series theo commit hoặc chạy <code>git bisect</code> tự động kèm script benchmark để khoanh đúng thủ phạm trong <code>ceil(log2(200)) = 8</code> bước.<br>
  <em>Lỗi trả lời hay gặp:</em> Đổ chung chung cho &ldquo;nợ kỹ thuật&rdquo; mà không đưa ra cơ chế neo cố định và lịch sử theo commit cụ thể.</li>

  <li><strong>[Senior / SRE &middot; 3+ năm] &ldquo;Bạn phân loại thế nào: bài đo nào đặt ở PR CI, bài nào để staging ban đêm, và đoạn code nào không nên viết microbenchmark?&rdquo;</strong><br>
  <em>Câu trả lời mẫu:</em> Trên mỗi PR chỉ đặt <strong>chỉ số tất định 0% nhiễu</strong> (kích thước bundle, số câu truy vấn SQL) và <strong>microbenchmark cặp nhanh</strong> (dưới 2&ndash;3 phút, chỉ cho đường nóng CPU đã kiểm chứng bằng profiler). Đẩy <strong>load test toàn hệ thống</strong> (k6 đánh vào PostgreSQL/Redis thật với dữ liệu đủ lớn) sang staging cô lập chạy ban đêm để tóm lỗi I/O, khoá dòng và kế hoạch truy vấn mà không làm tắc luồng merge PR. Không viết microbenchmark cho script quản trị hiếm chạy hoặc hàm gọi I/O nơi độ trễ DB chiếm 99% thời gian.<br>
  <em>Câu hỏi đào sâu &ldquo;Vì sao?&rdquo;:</em> &ldquo;Làm sao ngăn thành viên lách cổng CI hiệu năng khi cận deadline?&rdquo; &rarr; Khoá tệp benchmark và ngưỡng bằng <code>CODEOWNERS</code>, yêu cầu reset mốc neo có ghi rõ lý do cho đánh đổi hợp lệ (như bảo mật), và đặt lớp profiling liên tục trên production làm lưới chắn cuối.<br>
  <em>Lỗi trả lời hay gặp:</em> Đòi chạy load test toàn diện 20 phút trên từng commit của PR khiến hàng đợi CI tắc nghẽn và cả đội đồng loạt đòi tắt kiểm thử hiệu năng.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Tái hiện bẫy JIT warm-up và DCE ngay trên máy bạn:</strong> Chạy <code>node chay/perf-12-3-thoai-lui/01-microbenchmark-pitfalls.mjs</code>. Ghi lại chỉ số <code>cold_penalty</code> của Node.js, tốc độ vượt trội của <code>Set</code> so với <code>Array.includes()</code>, và (nếu máy có JDK 21) chỉ số <code>fake_speedup_from_DCE</code> trên OpenJDK. Tiếp theo, thử sửa hằng <code>BOOKED_COUNT</code> trong <code>01-microbenchmark-pitfalls.mjs</code> từ <code>400</code> lên <code>1200</code> rồi chạy lại &mdash; quan sát <code>filterSlowIncludes</code> chậm thêm gần 3 lần trong khi <code>filterFastSet</code> hầu như không đổi.</li>
  <li><strong>Kiểm chứng chống nhiễu bằng chạy cặp A/B:</strong> Chạy <code>node chay/perf-12-3-thoai-lui/02-paired-ab-vs-main.mjs</code>. Xác nhận Thí nghiệm 1 (unpaired) báo động giả trên <code>/api/rooms/pr-clean</code> trong khi Thí nghiệm 2 (paired A-B-B-A) cho <code>pr-clean</code> qua và bắt gọn <code>pr-regressed</code>. Thử chỉnh <code>NOISE_WORKERS</code> hoặc <code>REGRESSION_LIMIT_PCT</code> để xem máy bạn chịu được ngưỡng hẹp tới đâu mà không báo giả.</li>
  <li><strong>Thử nghiệm cổng thống kê &amp; chốt neo phát hành:</strong> Chạy <code>node chay/perf-12-3-thoai-lui/03-regression-threshold-stats.mjs</code>. Đổi <code>ANCHOR_LIMIT_PCT</code> từ <code>20</code> thành <code>35</code> xem PR nào bị chặn ở Phần B; đối chiếu lại vì sao Ca 2 (2 cú dừng GC) fail ở luật <code>mean</code> nhưng vẫn pass ở <code>DualGate</code>.</li>
  <li><strong>Kiểm tra lịch sử theo commit &amp; ghi vào sổ LabFlow:</strong> Chạy <code>node chay/perf-12-3-thoai-lui/04-commit-history-tracker.mjs</code>, mở hai tệp vừa sinh ra là <code>chay/perf-12-3-thoai-lui/bench-history.jsonl</code> và <code>chay/perf-12-3-thoai-lui/bench-report.md</code>, rồi ghi bộ ngưỡng Cổng hai điều kiện + Neo phát hành bạn chọn vào tệp <code>perf-log.md</code> của dự án (đã lập từ <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Bài 0.4</a>) để chuẩn bị cho <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-6-lab">Lab 12.6</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-4-bao-cao">Bài 14.4</a>.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả bốn script chạy thoát sạch mã <code>0</code> trên máy bạn, tệp <code>bench-history.jsonl</code> có đủ 8 dòng JSON hợp lệ với <code>c5e0005</code> mang trạng thái <code>REGRESSED</code> và bị bisect khoanh ra sau 2 bước, và tệp <code>perf-log.md</code> của bạn đã ghi đủ cặp ngưỡng PR Dual Gate + Release Anchor.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Microbenchmark (Đo vi mô)</span><span class="v">Phép đo tốc độ tách riêng một hàm hoặc thuật toán thuần trong bộ nhớ, không có I/O mạng hay cơ sở dữ liệu.</span></div>
  <div class="kv"><span class="k">JIT Warm-up (Làm nóng trình biên dịch lúc chạy)</span><span class="v">Chạy thử hàm đủ nhiều lần trước khi bấm giờ để trình biên dịch tối ưu (V8 TurboFan / HotSpot C2) hoàn tất tối ưu hoá.</span></div>
  <div class="kv"><span class="k">Dead Code Elimination &mdash; DCE (Loại bỏ mã chết)</span><span class="v">Kỹ thuật tối ưu của trình biên dịch xoá bỏ phép tính có kết quả không ai dùng, gây tốc độ ảo nếu thiếu biến hứng sink/Blackhole.</span></div>
  <div class="kv"><span class="k">Paired Interleaved A/B (Chạy cặp xen kẽ A/B)</span><span class="v">Chạy luân phiên từng khối ngắn code <code>main</code> và <code>PR</code> (A-B-B-A) trên cùng một máy runner để triệt tiêu nhiễu phần cứng bên trong mỗi cặp.</span></div>
  <div class="kv"><span class="k">Dual Gate (Cổng hai điều kiện)</span><span class="v">Quy tắc chặn thoái lui yêu cầu đồng thời độ lệch trung vị đủ lớn về thực tế (effect size) và có ý nghĩa thống kê (Bootstrap CI + Mann-Whitney U).</span></div>
  <div class="kv"><span class="k">Death by a Thousand Cuts (Cái chết từ nghìn vết cắt)</span><span class="v">Hiện tượng hệ thống chậm dần do nhiều PR nhỏ mỗi cái chỉ trôi vài phần trăm lọt qua ngưỡng PR; chặn bằng mốc neo bản phát hành cố định (Release Anchor).</span></div>
  <div class="kv"><span class="k">Commit-Indexed History (Lịch sử gắn theo commit)</span><span class="v">Kho dữ liệu bền vững (JSONL hoặc CSDL chuỗi thời gian) gắn từng kết quả đo với mã Git SHA bất biến và dấu vân tay phần cứng/runtime.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Vòng lặp đo thời gian ngây thơ luôn nói dối vì khởi động nguội JIT, đồng hồ thô <code>Date.now()</code> và loại bỏ mã chết DCE (tạo tốc độ ảo tới 2.265 lần trên OpenJDK 21); hãy dùng bộ khung chuẩn như <code>tinybench</code> (Node.js) hoặc OpenJDK JMH kèm warm-up, gom batch, đổi đầu vào và biến hứng sink/<code>Blackhole</code>.</li>
  <li>Chỉ viết microbenchmark cho các đường nóng CPU đã kiểm chứng bằng profiler (định luật Amdahl); đừng tốn công tối ưu vài trăm nano-giây bên cạnh truy vấn DB tốn 45 ms.</li>
  <li>Tuyệt đối không so PR chạy trên máy runner CI đang nhiễu hôm nay với mốc <code>main</code> lưu từ hôm qua &mdash; hãy dựng <code>git worktree</code> cho <code>main</code> và <strong>chạy cặp xen kẽ A-B-B-A</strong> ngay trên cùng runner.</li>
  <li>Loại bỏ ngưỡng <code>mean</code> ngây thơ (dễ báo động giả vì 1&ndash;2 cú dừng GC) và lối kiểm chỉ nhìn <code>p &lt; 0,05</code>; dùng <strong>Cổng hai điều kiện</strong> kết hợp độ lệch trung vị, Bootstrap 95% CI và Mann-Whitney U.</li>
  <li>Ghép cổng trượt <code>PR vs main</code> với <strong>mốc neo phát hành cố định (Release Anchor)</strong> để chặn &ldquo;cái chết từ nghìn vết cắt&rdquo; trước khi 10 PR nhỏ +5% âm thầm đốt mất 60% khoảng trống chịu tải.</li>
  <li>Lưu kết quả đo gắn chặt mã Git SHA bất biến và dấu vân tay môi trường vào kho lịch sử lâu dài (JSONL/CSDL) để theo dõi xu hướng và khoanh thủ phạm bằng <code>git bisect</code> trong <code>O(log N)</code> bước.</li>
</ul>

<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức Node.js (perf_hooks &amp; process.hrtime)</span><span class="lc-sub">Tra cứu đồng hồ độ phân giải nano-giây (<code>process.hrtime.bigint()</code>, <code>performance.now()</code>) làm nền cho mọi phép đo chuẩn xác trên Node.js.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/en/learn/getting-started/profiling" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Hướng dẫn chính thức Node.js &mdash; Profiling ứng dụng Node.js</span><span class="lc-sub">Profile trước để tìm đúng hàm nóng CPU thật sự trước khi quyết định đưa hàm nào vào bộ microbenchmark CI.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6</span><span class="lc-sub">Kết hợp microbenchmark CPU với ngưỡng HTTP toàn đường đi và kiểm thử thoái lui bằng k6 trong pipeline CI.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook &mdash; Cảnh báo theo SLO</span><span class="lc-sub">Nguyên tắc thiết kế ngưỡng hành động ít báo động giả để đội ngũ luôn tin tưởng cổng chặn tự động.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected Framework &mdash; Trụ cột Độ tin cậy</span><span class="lc-sub">Thực hành chuẩn về kiểm thử tự động, phát hành an toàn và bảo vệ khoảng trống chịu tải qua các đợt deploy liên tục.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Báo cáo sự cố Cloudflare &mdash; Ngày 18/11/2025</span><span class="lc-sub">Sự cố thực tế cho thấy cổng kiểm thoái lui trong CI phải canh cả giới hạn kích thước dữ liệu/cấu hình sinh ra chứ không chỉ độ trễ.</span></span>
</a>
</div>
`,
    },
    {
      title: "12.4 — Continuous profiling in production: Pyroscope and friends|||12.4 — Profiling liên tục trên production: Pyroscope và các công cụ tương tự",
      slug: "perf-12-4-continuous",
      type: "LESSON",
      isFreePreview: true,
      description: "Chạy profiling lấy mẫu chi phí thấp 24/7 trên production, bắt nhanh lỗi thoái lui CPU bằng flame graph vi sai trước/sau deploy, nối Grafana Pyroscope theo nguyên tắc fail-open và kiểm soát quyền riêng tư cùng lực lượng nhãn trong dữ liệu profile.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 &middot; Lesson 12.4 &middot; Capacity planning and preventing regressions</span>
<h2>Continuous profiling in production: catching 3 AM CPU regressions in minutes with Grafana Pyroscope and friends</h2>
<p class="lead">In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-2-cpu-prof">Lesson 6.2</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-3-flamegraph">Lesson 6.3</a>, and <a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-2-async-profiler">Lesson 7.2</a> you learned how to attach a profiler on demand during a load test, and in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">Lesson 12.3</a> you guarded critical functions in CI. Yet production always invents surprises that never appear on staging: a sudden 03:00 AM CPU spike that vanishes before you finish SSHing in, or a harmless-looking release that quietly doubles your VPS CPU bill over a weekend. <strong>Continuous profiling</strong> solves that blind spot by running a low-overhead sampling profiler 24/7 across your live services. In this lesson you will measure why <strong>statistical sampling (100 Hz)</strong> costs almost nothing while per-call instrumentation wrecks latency (Demo 1), catch and fix a realistic deploy regression by comparing <strong>differential flame graphs before vs after deploy</strong> (Demo 2), wire up a <strong>Grafana Pyroscope</strong> stack &mdash; verifying fail-open safety when the collector dies (Demo 3) &mdash; and audit <strong>privacy, secret leakage, and label cardinality</strong> in profiling data (Demo 4).</p>

<h3>1. Why ad-hoc profiling misses production fires &mdash; and how always-on low-overhead sampling works (Demo 1)</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-0-2-ba-tru-cot">Observability 0.2 &mdash; The three pillars, and the fourth one everyone forgets</a> and <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-15-1-perf">Operating Systems 15.2 &mdash; perf and flame graphs</a>: how metrics, logs, and traces work together and how OS-level stack sampling builds a flame graph. We do <strong>not</strong> repeat those foundations here &mdash; this lesson focuses on <strong>running sampling continuously on live production services</strong>, comparing releases via differential flame graphs, wiring Grafana Pyroscope &amp; Alloy safely, and locking down privacy.</p></div>

<p><strong>Everyday analogy &mdash; a car dashcam vs calling a photographer after a crash:</strong> Traditional ad-hoc profiling (<code>node --cpu-prof</code> or running <code>jcmd JFR.start</code> manually) is like driving without a dashcam: when a hit-and-run happens at 03:02 AM and lasts 90 seconds, by the time your pager wakes you up, you open your laptop, SSH into the VPS, and attach a profiler at 03:15 AM, the road is empty. You can only stare at a CPU spike on Grafana and guess which function burned the cores. <strong>Continuous profiling</strong> is a lightweight dashcam that records continuously in rolling 10-second windows with negligible battery drain. When an incident happens at 03:02 AM, you do not need to reproduce it &mdash; you simply rewind the timeline to <code>03:02&ndash;03:05</code> and inspect the exact flame graph from the crime scene.</p>

<p>This idea moved from theory to production reality after Google published the landmark paper <strong>&ldquo;Google-Wide Profiling: A Continuous Profiling Infrastructure for Data Centers&rdquo; (2010)</strong> by Gang Ren, Eric Tune, Tipp Moseley, Yixin Shi, Silvius Rus, and Robert Hundt. Their core engineering proof changed modern observability: you do <strong>not</strong> need to trace every single function call (<strong>instrumentation</strong>, which slows hot loops dramatically). Instead, if you interrupt execution via <strong>statistical sampling</strong> at a modest frequency (commonly <strong>19&ndash;100 Hz</strong>, i.e., 19 to 100 call-stack snapshots per second), the Law of Large Numbers guarantees that any function burning 30% of your CPU over a 10-second or 5-minute window will show up in roughly 30% of the captured stack samples &mdash; while keeping production CPU overhead in the low single digits (often around 1&ndash;2% in mature agents).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Metrics</span><span class="lz-v"><strong>&ldquo;Something is wrong&rdquo;:</strong> Prometheus/Grafana shows CPU jumped from 35% to 78% and <code>p95</code> climbed from 40 ms to 180 ms after deploy <code>v1.4.1</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Logs</span><span class="lz-v"><strong>&ldquo;What discrete events happened&rdquo;:</strong> Structured JSON logs show normal HTTP <code>200 OK</code> responses &mdash; no exceptions thrown, just slower durations.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Traces</span><span class="lz-v"><strong>&ldquo;Which service &amp; span was slow&rdquo;:</strong> OpenTelemetry trace narrows the delay down to a single 110 ms span inside <code>labflow-api</code> (not PostgreSQL, not Redis).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Continuous Profiles</span><span class="lz-v"><strong>&ldquo;Which exact function &amp; line burned CPU/RAM&rdquo;:</strong> Pyroscope links that exact time window straight to <code>normalizeTagSlowV141</code> burning +109 ms of active CPU &mdash; no guesswork, no restart.</span></div>
</div>

<p><strong>Why sampling frequency matters:</strong> Beginners often ask, <em>&ldquo;Why not sample at 10,000 Hz or wrap every helper with <code>performance.now()</code> so we get 100% precision?&rdquo;</em> Because of the <strong>observer effect</strong>: every stack walk interrupts the runtime, allocates memory, and adds serialization bytes over the network. Let us measure all four regimes live on the same Node.js HTTP server.</p>

<p><strong>Demo 1 &mdash; Measuring sampling overhead vs per-call instrumentation (real measurement):</strong> In <code>chay/perf-12-4-continuous/01-sampling-overhead-vs-instrumentation.mjs</code>, we spin up a LabFlow room-scoring endpoint (<code>GET /api/rooms/availability</code> on <code>127.0.0.1:19747</code>) under an <strong>Open-model</strong> load generator (<code>80 req/s &times; 2s = 160 reqs/phase</code> after a 1.2-second JIT warm-up) and compare 4 modes using V8&#39;s real built-in <code>node:inspector/promises</code> CPU profiler:</p>
<ol>
  <li><strong>Baseline (profiler OFF):</strong> pure application speed.</li>
  <li><strong>BEFORE (per-call instrumentation):</strong> wrapping every hot-loop call to <code>scoreRoomCandidate</code> with <code>performance.now()</code> and storing timing records.</li>
  <li><strong>TOO FAST (100 &micro;s / 10 kHz sampling):</strong> V8 profiler interrupting 10,000 times per second.</li>
  <li><strong>AFTER (10,000 &micro;s / 100 Hz continuous sampling):</strong> production-grade low-frequency statistical sampling.</li>
</ol>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-12-4-continuous/01-sampling-overhead-vs-instrumentation.mjs (core excerpt)</span>
async function runPhase(label, phaseMode, sampleIntervalUs, agent) {
  mode = phaseMode;
  let session = null;
  if (sampleIntervalUs &gt; 0) {
    session = new inspector.Session();
    session.connect();
    await session.post(&#39;Profiler.enable&#39;);
    await session.post(&#39;Profiler.setSamplingInterval&#39;, { interval: sampleIntervalUs });
    await session.post(&#39;Profiler.start&#39;);
  }
  const cpuBefore = process.cpuUsage();
  const stats = await runOpenLoad(agent, TARGET_RPS, DURATION_MS);
  const cpuDelta = process.cpuUsage(cpuBefore);
  <span class="tok-comment">// Stop profiler, measure raw JSON size &amp; extract top self-time hotspot</span>
  ...
}</code></pre>

<p>Run Demo 1 locally (Node 22+, zero npm installs):</p>
<pre><code class="language-bash">node chay/perf-12-4-continuous/01-sampling-overhead-vs-instrumentation.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, single run &mdash; numbers on your machine will differ):</p>
<div class="out">=== DEMO 1: SAMPLING OVERHEAD VS PER-CALL INSTRUMENTATION ===
Host: darwin arm64 | Node v26.8.1 | API 127.0.0.1:19747
Load: OPEN MODEL (80 req/s x 2s = 160 reqs/phase)

Mode                                   | p50(ms) | p95(ms) | p99(ms) | CPU(ms) | CPU vs Base | Samples | Size(KB)
---------------------------------------+---------+---------+---------+---------+-------------+---------+---------
1. Baseline (profiler OFF)             |    1.97 |    2.24 |    2.87 |   342.6 |       +0.0% |       0 |      0.0
2. BEFORE (per-call instrumentation)   |    5.02 |    5.41 |    6.54 |   850.8 |     +148.3% |       0 |      0.0
3. TOO FAST (sampling 100us / 10kHz)   |    1.99 |    2.25 |    2.88 |   536.1 |      +56.5% |   14493 |    153.0
4. AFTER (continuous 10000us / 100Hz)  |    1.86 |    2.46 |    4.83 |   312.3 |       -8.9% |     171 |      7.3

--- KEY OBSERVATIONS ---
Per-call instrumentation p95 impact  : 2.41x slower (2.24ms -&gt; 5.41ms)
10 kHz sampling raw payload          : 153.0 KB (14493 samples) | Top hotspot: scoreRoomCandidate (68.7%)
100 Hz continuous sampling payload   : 7.3 KB (171 samples) | Top hotspot: scoreRoomCandidate (45.0%)
Payload reduction (10 kHz -&gt; 100 Hz) : 20.9x smaller while finding the SAME hot function</div>

<p>Read every column carefully &mdash; four lessons jump straight off the screen:</p>
<ul>
  <li><strong>Per-call instrumentation is fatal on hot paths:</strong> measuring every call to <code>scoreRoomCandidate</code> blew <code>p95</code> up by <strong><code>2.41&times;</code></strong> (<code>2.24 ms &rarr; 5.41 ms</code>) and burned <strong><code>+148.3%</code></strong> extra CPU (<code>342.6 ms &rarr; 850.8 ms</code>). That is why you never leave manual per-function timers inside tight production loops.</li>
  <li><strong>Over-sampling (10 kHz) still hurts CPU and bandwidth:</strong> interrupting V8 every <code>100 &micro;s</code> burned <strong><code>+56.5%</code></strong> extra CPU and bloated a 2-second profile to <strong><code>153.0 KB</code></strong> (14,493 samples). Multiply that by 10 containers running 24/7 and your profiling server drowns in gigabytes.</li>
  <li><strong>Continuous 100 Hz sampling hits the sweet spot:</strong> raw payload shrank <strong><code>20.9&times;</code></strong> (<code>153.0 KB &rarr; 7.3 KB</code>), <code>p50</code>/<code>p95</code> stayed near baseline (<code>1.86 ms</code> / <code>2.46 ms</code>), and it still nailed the <strong>exact same top CPU hotspot (<code>scoreRoomCandidate</code>)</strong>! (Note: the <code>-8.9%</code> CPU difference vs Phase 1 is normal short-window run-to-run variance and V8 JIT tier-up settling, <em>not</em> proof that profiling speeds up code &mdash; over steady multi-minute windows, 100 Hz adds roughly 1&ndash;3% CPU.)</li>
  <li><strong>One caveat on short tails:</strong> notice <code>p99</code> bumped slightly (<code>2.87 ms &rarr; 4.83 ms</code>) in a single 2-second run when stopping/serializing the profile on the main thread; in production agents like <code>@pyroscope/nodejs</code> or eBPF collectors, serialization and upload happen off the request hot path and over longer 10&ndash;15 second windows.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Turning sampling frequency up to &ldquo;see more detail&rdquo; on production.</strong> Beginners sometimes set sampling to <code>1,000 Hz</code> or <code>10,000 Hz</code> thinking higher frequency gives better flame graphs. In reality, continuous profiling aggregates across <em>minutes and hours</em>, not 1 second. At <code>100 Hz</code> (or <code>19&ndash;99 Hz</code> for eBPF), a 5-minute production window already collects <strong>30,000 samples per core</strong> &mdash; more than enough statistical precision to spot any 2% hotspot without paying a +56% CPU tax or blowing up disk storage.</p></div>

<h3>2. Comparing flame graphs before and after deploy: differential flame graphs (Demo 2)</h3>

<p>Collecting profiles 24/7 is only half the superpower. The real magic happens when you attach a <strong><code>version</code></strong> (or <strong><code>git_sha</code></strong>) label to every profile window and compare <strong>Baseline (Left &mdash; before deploy)</strong> against <strong>Comparison (Right &mdash; after deploy)</strong> in a <strong>differential flame graph</strong> (invented by Brendan Gregg as an extension of flame graphs and built directly into Grafana Pyroscope&#39;s <em>Diff View</em>).</p>

<p><strong>Everyday analogy &mdash; overlaying two heatmaps of the pho kitchen after a menu tweak:</strong> Suppose on Monday (<code>v1.4.0</code>) the kitchen serves 80 bowls/minute comfortably. On Tuesday morning (<code>v1.4.1</code>) you add a &ldquo;clean garnish label&rdquo; step to the recipe. Nothing crashes, every bowl still reaches the table (HTTP 200), yet kitchen effort suddenly doubles. If you lay Tuesday&#39;s heatmap over Monday&#39;s heatmap and color every task that got <strong>slower in red</strong> and every task that got <strong>faster in blue</strong>, you do not have to inspect 40 kitchen stations &mdash; your eyes snap directly to the single bright-red block.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Tag deploy</span><span class="lz-t">Attach <code>version</code> &amp; <code>git_sha</code></span><span class="lz-d">Every profile chunk pushed by CI/CD carries immutable release metadata (e.g., <code>version=v1.4.1</code>).</span></div>
  <div class="lz-step"><span class="lz-k">2. Detect shift</span><span class="lz-t">Metrics alert or post-deploy check</span><span class="lz-d">Prometheus shows CPU or <code>p95</code> drifted upward right after the 10:15 deploy annotation.</span></div>
  <div class="lz-step"><span class="lz-k">3. Open Diff View</span><span class="lz-t">Left = <code>v1.4.0</code>, Right = <code>v1.4.1</code></span><span class="lz-d">Pyroscope subtracts baseline sample share from new release: <strong>Red = CPU regression</strong>, <strong>Blue = CPU saved</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">4. Hotfix &amp; verify</span><span class="lz-t">Deploy <code>v1.4.2</code> &amp; confirm Blue</span><span class="lz-d">Fix only the red function, redeploy, and compare <code>v1.4.1 &rarr; v1.4.2</code> to prove the red block turned blue.</span></div>
</div>

<p><strong>Demo 2 &mdash; Catching a silent deploy regression and verifying the hotfix (real measurement):</strong> On LabFlow&#39;s <code>GET /api/labs/feed</code> endpoint (<code>chay/perf-12-4-continuous/02-continuous-diff-flamegraph-deploy.mjs</code>, port <code>127.0.0.1:19748</code>, Open-model <code>80 req/s &times; 2s = 160 reqs/release</code>), we simulate three real deploys in sequence while capturing V8 CPU profiles for each release:</p>
<ul>
  <li><strong><code>v1.4.0</code> (<code>sha:a104bc</code> &mdash; Baseline):</strong> returns formatted lab cards quickly.</li>
  <li><strong><code>v1.4.1</code> (<code>sha:d982ef</code> &mdash; Regression deployed):</strong> an innocent-looking PR adds a tag-normalizer feature that calls <code>JSON.parse(JSON.stringify(items))</code> to avoid mutating cached objects and compiles <code>new RegExp(...)</code> inside a nested loop. Every unit test passes and HTTP status stays <code>200 OK</code>!</li>
  <li><strong><code>v1.4.2</code> (<code>sha:f431aa</code> &mdash; Hotfix deployed):</strong> removes the deep clone, hoists pre-compiled regexes outside the loop, and adds a small bounded <code>Map</code> memo cache for normalized tags.</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-12-4-continuous/02-continuous-diff-flamegraph-deploy.mjs (core regression vs fix)</span>
<span class="tok-comment">// v1.4.1 (REGRESSION): deep clone + dynamic new RegExp inside hot loop</span>
function normalizeTagSlowV141(rawTag) {
  let out = rawTag.trim().toLowerCase();
  for (let k = 0; k &lt; 5; k++) {
    out = out.replace(new RegExp(&#39;&#92;&#92;s+&#39;, &#39;g&#39;), &#39;-&#39;);
    out = out.replace(new RegExp(&#39;[^a-z0-9-]+&#39;, &#39;g&#39;), &#39;-&#39;);
    out = out.replace(new RegExp(&#39;-+&#39;, &#39;g&#39;), &#39;-&#39;);
  }
  return out;
}

<span class="tok-comment">// v1.4.2 (HOTFIX): zero deep clone + pre-compiled RegExp + bounded cache</span>
const MAX_TAG_CACHE = 1000;
const TAG_CACHE = new Map();
function normalizeTagFastV142(rawTag) {
  let cached = TAG_CACHE.get(rawTag);
  if (cached !== undefined) return cached;
  cached = rawTag.trim().toLowerCase().replace(WS_RE, &#39;-&#39;).replace(NON_SLUG_RE, &#39;-&#39;);
  if (TAG_CACHE.size &gt;= MAX_TAG_CACHE) {
    TAG_CACHE.delete(TAG_CACHE.keys().next().value);
  }
  TAG_CACHE.set(rawTag, cached);
  return cached;
}</code></pre>

<p>Run Demo 2 locally:</p>
<pre><code class="language-bash">node chay/perf-12-4-continuous/02-continuous-diff-flamegraph-deploy.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, single run &mdash; numbers on your machine will differ):</p>
<div class="out">=== DEMO 2: CONTINUOUS FLAME GRAPH DIFF ACROSS DEPLOYS ===
Host: darwin arm64 | Node v26.8.1 | API 127.0.0.1:19748
Load: OPEN MODEL (80 req/s x 2s = 160 reqs/release)

Release | Commit     | p50(ms) | p95(ms) | p99(ms) | ActiveCPU(ms) | Status
--------+------------+---------+---------+---------+---------------+------------------------
v1.4.0  | sha:a104bc |    0.52 |    0.85 |    1.76 |          92.2 | Baseline before deploy
v1.4.1  | sha:d982ef |    1.63 |    3.30 |    5.16 |         225.6 | Regression deployed!
v1.4.2  | sha:f431aa |    0.49 |    0.73 |    1.93 |          86.1 | Hotfix deployed

--- DIFFERENTIAL FLAME TABLE: v1.4.0 (Baseline) -&gt; v1.4.1 (Regression) ---
Baseline (Left): v1.4.0 (sha:a104bc) activeCPU=92.2ms | Compare (Right): v1.4.1 (sha:d982ef) activeCPU=225.6ms
Function                      | Left(ms) | Right(ms) | Delta(ms)  | Color Signal
------------------------------+----------+-----------+------------+------------------------
normalizeTagSlowV141          |      0.0 |     109.0 |     +109.0 | [RED  REGRESSION]
(anonymous)                   |      0.0 |      19.7 |      +19.7 | [RED  REGRESSION]
post                          |     21.2 |      14.3 |       -6.9 | [NEUTRAL]
parse                         |      0.0 |       6.0 |       +6.0 | [NEUTRAL]
ClientRequest                 |      0.0 |       5.6 |       +5.6 | [NEUTRAL]
parserOnIncoming              |      5.5 |       0.0 |       -5.5 | [NEUTRAL]

--- DIFFERENTIAL FLAME TABLE: v1.4.1 (Regression) -&gt; v1.4.2 (Hotfix) ---
Baseline (Left): v1.4.1 (sha:d982ef) activeCPU=225.6ms | Compare (Right): v1.4.2 (sha:f431aa) activeCPU=86.1ms
Function                      | Left(ms) | Right(ms) | Delta(ms)  | Color Signal
------------------------------+----------+-----------+------------+------------------------
normalizeTagSlowV141          |    109.0 |       0.0 |     -109.0 | [BLUE IMPROVED]
(anonymous)                   |     19.7 |       3.0 |      -16.7 | [BLUE IMPROVED]
addRequest                    |      0.0 |      10.5 |      +10.5 | [NEUTRAL]
parse                         |      6.0 |       0.0 |       -6.0 | [NEUTRAL]
writeLatin1String             |      5.5 |       0.0 |       -5.5 | [NEUTRAL]
sendOne                       |      5.2 |       0.0 |       -5.2 | [NEUTRAL]

Result: Deploy v1.4.1 degraded p95 by 3.88x (0.85ms -&gt; 3.30ms); Hotfix v1.4.2 restored p95 to 0.73ms (ActiveCPU 225.6ms -&gt; 86.1ms).</div>

<p>Look at how surgical that diff is:</p>
<ul>
  <li><strong>Before/After regression (<code>v1.4.0 &rarr; v1.4.1</code>):</strong> <code>ActiveCPU</code> more than doubled (<code>92.2 ms &rarr; 225.6 ms</code>) and <code>p95</code> jumped <strong><code>3.88&times;</code></strong> (<code>0.85 ms &rarr; 3.30 ms</code>). The top red entries immediately finger <code>normalizeTagSlowV141</code> (<code>+109.0 ms</code>), its closure <code>(anonymous)</code> (<code>+19.7 ms</code>), and <code>parse</code> (<code>+6.0 ms</code> from the unnecessary <code>JSON.parse(JSON.stringify(...))</code> deep clone).</li>
  <li><strong>Before/After hotfix (<code>v1.4.1 &rarr; v1.4.2</code>):</strong> those exact culprit rows turn negative/<strong>BLUE</strong> (<code>normalizeTagSlowV141 -109.0 ms</code>, <code>(anonymous) -16.7 ms</code>, <code>parse -6.0 ms</code>), <code>ActiveCPU</code> falls from <code>225.6 ms</code> to <code>86.1 ms</code>, and <code>p95</code> drops from <code>3.30 ms</code> right back to <code>0.73 ms</code> &mdash; while keeping <code>TAG_CACHE</code> strictly bounded at <code>MAX_TAG_CACHE = 1000</code> entries so the hotfix cannot introduce an unbounded-Map memory leak (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-5-bo-nho">Lesson 6.5</a>).</li>
</ul>

<div class="note-ct"><p><strong>Connection to <code>cuongthai.com</code>:</strong> After the 02/07/2026 missing-route incident, <code>cuongthai.com</code> added a post-deploy smoke test that catches HTTP 404 routes immediately. Smoke tests are great for <em>broken</em> deploys, but a regression like <code>v1.4.1</code> still returns HTTP <code>200 OK</code> with valid JSON &mdash; every smoke test stays green! Continuous profiling + differential flame graphs are the exact missing layer that catches <em>silent</em> CPU/GC regressions right after you swap Docker containers on your VPS.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Comparing two time windows with wildly different traffic volume or endpoint mix.</strong> If Left is Tuesday 03:00 AM (5 RPS, mostly cron jobs) and Right is Tuesday 12:00 PM (120 RPS, mostly student bookings), an <em>absolute</em> diff turns the whole graph solid red even if zero code changed! Always compare either (a) the same traffic window across canary vs baseline instances at the <em>exact same timestamp</em>, or (b) the same hour-of-day across two comparable weekdays, and inspect <strong>both</strong> percentage-normalized diff (did function share shift?) and absolute CPU-per-request diff.</p></div>

<h3>3. Wiring up Grafana Pyroscope (and friends): push, pull, eBPF, and fail-open safety (Demo 3)</h3>

<p><strong>Grafana Pyroscope</strong> is the leading open-source continuous profiling database and UI in the Grafana ecosystem (living right alongside Prometheus for metrics, Loki for logs, and Tempo for traces). Under the hood, Pyroscope stores compressed profile trees indexed by Prometheus-style labels (<code>service_name</code>, <code>env</code>, <code>version</code>) and lets you query any time range or diff two releases right inside Grafana&#39;s <em>Explore Profiles</em> view.</p>

<p>There are <strong>three ways</strong> to feed profiles into Grafana Pyroscope &mdash; picking the right one saves hours of setup:</p>

<table>
  <thead>
    <tr>
      <th>Collection Mode</th>
      <th>How it works</th>
      <th>Best for</th>
      <th>Trade-off</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Push SDK / Agent</strong><br>(<code>@pyroscope/nodejs</code>, <code>pyroscope.jar</code>)</td>
      <td>In-process SDK samples CPU/wall/heap every ~10&ndash;15s, compresses, and HTTP POSTs directly to Pyroscope (or Grafana Alloy).</td>
      <td><strong>Node.js (Express/Next.js)</strong> and <strong>Java/Spring Boot</strong> on a VPS or Docker Compose &mdash; richest JS/JVM function names, async/wall time, allocation &amp; lock profiles.</td>
      <td>Requires adding an SDK or <code>-javaagent</code> flag; must configure short timeout &amp; fail-open.</td>
    </tr>
    <tr>
      <td><strong>2. Pull (Scrape via Grafana Alloy)</strong><br>(<code>pyroscope.scrape</code>)</td>
      <td>App exposes internal <code>/debug/pprof/*</code> endpoints on a private port; Grafana Alloy scrapes them periodically (like Prometheus scrapes <code>/metrics</code>).</td>
      <td>Go services (built-in <code>net/http/pprof</code>) or teams that prefer pull-based service discovery.</td>
      <td><strong>Security risk</strong> if <code>/debug/pprof</code> accidentally leaks to the public internet!</td>
    </tr>
    <tr>
      <td><strong>3. Host eBPF (Grafana Alloy)</strong><br>(<code>pyroscope.ebpf</code>)</td>
      <td>Alloy runs on the Linux host and uses eBPF (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-3-perf-ebpf">Lesson 10.3</a>) to sample every container&#39;s CPU with <strong>zero code edits</strong>.</td>
      <td>Whole-host visibility across C/C++/Rust/Go/nginx/PostgreSQL + multi-service Docker/Kubernetes clusters (covered in depth in <a href="/courses/kubernetes">/courses/kubernetes</a>).</td>
      <td>Needs Linux root/privileged/<code>CAP_PERFMON</code>; CPU-only (no JS/Java heap allocation or JVM lock profiles without runtime agent).</td>
    </tr>
  </tbody>
</table>

<p><strong>Demo 3 &mdash; Mini Pyroscope push collector &amp; fail-open fault injection (real measurement):</strong> Since Docker and the Pyroscope binary are not installed in this authoring sandbox, <code>chay/perf-12-4-continuous/03-mini-pyroscope-push-collector.mjs</code> builds the <strong>real push-mode pipeline</strong> on <code>127.0.0.1</code>: a Mini Pyroscope Ingest Collector (<code>127.0.0.1:19749</code>) accepting gzipped folded stacks on <code>POST /ingest?name=labflow-api.cpu{env=prod,version=v1.4.2}</code>, paired with a LabFlow API server (<code>127.0.0.1:19746</code>) flushing rolling V8 CPU profile windows. Then in <strong>Phase B</strong>, we deliberately <strong>kill the collector mid-traffic</strong> to verify the #1 production rule of observability agents: <strong>fail-open</strong> (if Pyroscope crashes or restarts, the agent drops the chunk cleanly with a short timeout and your API never drops a single user request).</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-12-4-continuous/03-mini-pyroscope-push-collector.mjs (fail-open push excerpt)</span>
function pushToCollector(appLabel, fromSec, untilSec, foldedText) {
  return new Promise((resolve) =&gt; {
    const gz = zlib.gzipSync(Buffer.from(foldedText || &#39;idle 1&#39;, &#39;utf8&#39;));
    const pathUrl = &#96;/ingest?name=&#36;{encodeURIComponent(appLabel)}&amp;from=&#36;{fromSec}&amp;until=&#36;{untilSec}&amp;format=folded&#96;;
    const req = http.request(
      { host: &#39;127.0.0.1&#39;, port: COLLECTOR_PORT, path: pathUrl, method: &#39;POST&#39;, timeout: 300,
        headers: { &#39;Content-Type&#39;: &#39;text/plain&#39;, &#39;Content-Encoding&#39;: &#39;gzip&#39;, &#39;Content-Length&#39;: gz.length } },
      (res) =&gt; { res.resume(); res.on(&#39;end&#39;, () =&gt; resolve({ ok: res.statusCode === 200, dropped: false })); }
    );
    req.on(&#39;timeout&#39;, () =&gt; { req.destroy(); resolve({ ok: false, dropped: true, reason: &#39;timeout&#39; }); });
    req.on(&#39;error&#39;, (err) =&gt; resolve({ ok: false, dropped: true, reason: err.code || &#39;error&#39; }));
    req.write(gz);
    req.end();
  });
}</code></pre>

<p>Run Demo 3 locally:</p>
<pre><code class="language-bash">node chay/perf-12-4-continuous/03-mini-pyroscope-push-collector.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, single run &mdash; numbers on your machine will differ):</p>
<div class="out">=== DEMO 3: MINI PYROSCOPE PUSH COLLECTOR &amp; FAIL-OPEN SAFETY ===
Host: darwin arm64 | Node v26.8.1
App: 127.0.0.1:19746 -&gt; Collector: 127.0.0.1:19749 | Label: labflow-api.cpu{env=prod,version=v1.4.2}

--- PHASE A: COLLECTOR UP (3 rolling windows ingested) ---
Window | UniqueStacks | Raw(B) | Gzip(B) | CompressRatio
-------+--------------+--------+---------+--------------
#1     |            6 |    551 |     263 |         2.10x
#2     |            3 |    204 |     169 |         1.21x
#3     |            5 |    354 |     207 |         1.71x

--- PHASE A vs PHASE B (COLLECTOR KILLED MID-TRAFFIC) ---
Collector State | Reqs | API Err% | p50(ms) | p95(ms) | p99(ms) | Profile Push Result
----------------+------+----------+---------+---------+---------+---------------------------
UP (healthy)    |  180 |     0.0% |    2.62 |    3.04 |    4.25 | 3/3 ingested
DOWN (killed)   |  120 |     0.0% |    2.66 |    3.31 |    3.34 | 2/2 dropped safely (ECONNREFUSED)

Storage estimate (at ~213 B/window gzip, 10s standard push interval = 8,640 windows/day): ~1.76 MB/day per instance (raw avg 370 B -&gt; gzip avg 213 B).</div>

<p>Look at two practical facts from Demo 3: (1) folded stack trees compress tightly because call-stack prefixes repeat constantly &mdash; even for a real production app with dozens of routes, daily compressed profile storage per instance is typically tens of megabytes, far smaller than verbose JSON logs; (2) when the collector was killed mid-traffic, API errors stayed at <strong><code>0.0%</code></strong> and <code>p50</code>/<code>p95</code> barely moved (<code>2.62 ms &rarr; 2.66 ms</code>, <code>3.04 ms &rarr; 3.31 ms</code>) because pushes are asynchronous, timeout-bounded, and fail-open.</p>

<p><strong>Real-world wiring for Node.js, Spring Boot, and Docker Compose:</strong> Below are the exact production configs you paste into your own project when connecting real Grafana Pyroscope <em>(these three snippets are not executed in this lesson &mdash; they require Docker and the <code>@pyroscope/nodejs</code> / <code>pyroscope.jar</code> packages; the equivalent rolling-window gzip push behavior ran live in Demo 3 above)</em>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 1) Node.js / Express (src/profiling.mjs — import FIRST at the very top of index.mjs!)</span>
<span class="tok-comment">// Requires: npm install @pyroscope/nodejs (not executed here)</span>
import Pyroscope from &#39;@pyroscope/nodejs&#39;;

if (process.env.PYROSCOPE_ENABLED === &#39;true&#39;) {
  Pyroscope.init({
    serverAddress: process.env.PYROSCOPE_SERVER_ADDRESS || &#39;http://pyroscope:4040&#39;,
    appName: &#39;labflow-api&#39;,
    tags: {
      env: process.env.NODE_ENV || &#39;production&#39;,
      version: process.env.GIT_SHA || &#39;unknown&#39;, <span class="tok-comment">// Key label for before/after deploy Diff View!</span>
    },
    wall: { collectCpuTime: true },
    <span class="tok-comment">// Heap profiling is enabled with Pyroscope.start() (defaults: 512 KB interval / 64 frames)</span>
    heapSamplingIntervalBytes: 524288,
    heapStackDepth: 64,
  });
  Pyroscope.start();
}</code></pre>

<pre><code class="language-bash"><span class="tok-comment"># 2) Java / Spring Boot (uses async-profiler under the hood — zero code changes!)</span>
<span class="tok-comment"># Download pyroscope.jar from grafana/pyroscope-java releases (not executed here)</span>
PYROSCOPE_APPLICATION_NAME=labflow-spring &#92;
PYROSCOPE_SERVER_ADDRESS=http://pyroscope:4040 &#92;
PYROSCOPE_PROFILER_EVENT=cpu &#92;
PYROSCOPE_PROFILER_ALLOC=512k &#92;
PYROSCOPE_PROFILER_LOCK=10ms &#92;
PYROSCOPE_LABELS=&quot;env=prod,version=v1.4.2&quot; &#92;
java -javaagent:/opt/pyroscope.jar -jar /app/labflow.jar</code></pre>

<pre><code class="language-yaml"><span class="tok-comment"># 3) docker-compose.profiling.yml — Grafana Pyroscope + Grafana Alloy (eBPF) on a private network</span>
<span class="tok-comment"># Not executed here (requires Docker); bind Pyroscope ONLY to 127.0.0.1, NEVER public 0.0.0.0!</span>
services:
  pyroscope:
    image: grafana/pyroscope:latest
    command: [&quot;server&quot;]
    ports:
      - &quot;127.0.0.1:4040:4040&quot;
    deploy:
      resources:
        limits:
          memory: 512M   <span class="tok-comment"># Crucial on a 6 GB VPS like cuongthai.com so profiling never causes OOM!</span>
    networks:
      - internal-obs

  alloy:
    image: grafana/alloy:latest
    pid: &quot;host&quot;          <span class="tok-comment"># Needed for host-wide eBPF stack walking across containers</span>
    privileged: true     <span class="tok-comment"># Or grant fine-grained CAP_PERFMON + CAP_BPF + CAP_SYS_PTRACE</span>
    volumes:
      - ./alloy/config.alloy:/etc/alloy/config.alloy:ro
      - /var/run/docker.sock:/var/run/docker.sock:ro
    command: [&quot;run&quot;, &quot;/etc/alloy/config.alloy&quot;]
    networks:
      - internal-obs

networks:
  internal-obs:
    driver: bridge</code></pre>

<p><strong>Pyroscope and friends &mdash; choosing the right continuous profiling tool:</strong> Pyroscope is not the only game in town. Know how the ecosystem compares so you can read any company&#39;s architecture diagram on Day 1 of OJT:</p>

<table>
  <thead>
    <tr>
      <th>Tool</th>
      <th>Model / License</th>
      <th>Strengths</th>
      <th>When to pick it</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Grafana Pyroscope</strong></td>
      <td>Open-source (AGPLv3) + Grafana Cloud</td>
      <td>Native Grafana Explore Profiles, Diff View, Node/Java/Go/Python SDKs + Alloy eBPF, correlates with Tempo traces &amp; Prometheus.</td>
      <td>Teams already running Grafana + Prometheus + Loki (like LabFlow / <code>cuongthai.com</code>).</td>
    </tr>
    <tr>
      <td><strong>Parca</strong> (Polar Signals)</td>
      <td>Open-source (Apache-2.0) + Parca Cloud</td>
      <td>eBPF-first design, Kubernetes-native DaemonSet agent (<code>parca-agent</code>), pprof storage, clean diff UI.</td>
      <td>Kubernetes teams wanting pure zero-code eBPF across Go/Rust/C++/JVM/Node with Apache-2.0 licensing.</td>
    </tr>
    <tr>
      <td><strong>Google Cloud Profiler / Datadog Continuous Profiler</strong></td>
      <td>Managed SaaS / Cloud</td>
      <td>Zero infrastructure to maintain; Datadog links profiles directly to APM traces, endpoints, and deploy markers.</td>
      <td>Production teams on GCP or already paying for Datadog who do not want to operate storage servers.</td>
    </tr>
    <tr>
      <td><strong>OpenTelemetry Profiling</strong></td>
      <td>Open standard (emerging 4th OTel signal)</td>
      <td>Vendor-neutral wire format + <code>opentelemetry-ebpf-profiler</code> unifying metrics, logs, traces, and profiles under one collector.</td>
      <td>Watch and adopt as OTel Profiling stabilizes across SDKs so you avoid vendor lock-in.</td>
    </tr>
  </tbody>
</table>

<h3>4. Privacy, secrets, and cardinality in profiling data (Demo 4)</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-4-luc-luong-nhan">Observability 4.4 &mdash; Label cardinality: how to crash your own monitoring</a> and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-3-pii">Observability 7.3 &mdash; Personal data in error reports</a>: why unbounded labels explode TSDB memory and how PII slips into telemetry payloads. We apply those exact rules now to the <strong>four privacy &amp; security risks specific to continuous profiling</strong> (legal compliance with personal data protection laws will be covered in depth in <a href="/courses/privacy-data-law">/courses/privacy-data-law</a>).</p></div>

<p><strong>Everyday analogy &mdash; a supermarket receipt vs an X-ray of your wallet:</strong> A normal CPU or allocation <em>sampling profile</em> is like a cashier&#39;s summary showing which aisles took the longest (function names, file paths, line numbers, byte counts). It does <strong>not</strong> print what is inside the customer&#39;s wallet (request bodies, passwords, credit cards). However, engineers still accidentally leak personal data and secrets through <strong>four concrete holes</strong>:</p>

<ol>
  <li><strong>Confusing a Sampling Allocation Profile with a Full Heap Snapshot:</strong> A continuous sampling heap profiler (like V8 <code>HeapProfiler.startSampling</code> or Pyroscope&#39;s heap mode) records <em>only</em> call stacks and allocation byte sizes. A full <strong>Heap Snapshot</strong> (<code>v8.getHeapSnapshot()</code>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-5-bo-nho">Lesson 6.5</a>) dumps <strong>every live string and object in RAM</strong> &mdash; including plaintext JWTs, user emails, session cookies, database passwords, and API keys! Never automate full heap dumps into a shared profiling server.</li>
  <li><strong>Putting PII or raw URLs into Profile Labels/Tags:</strong> Tagging profiles with <code>user_email</code>, <code>user_id</code>, <code>request_id</code>, or raw URLs like <code>/api/users/48219/bookings?token=abc</code> causes a <strong>double disaster</strong>: it leaks PII straight into Pyroscope&#39;s unencrypted label index <em>and</em> creates thousands of unique label series (<strong>high cardinality</strong>), which can OOM-kill your Pyroscope server.</li>
  <li><strong>Dynamic code generation (<code>eval</code> / <code>new Function</code>) or query text leaking into frame names / custom span labels:</strong> While normal compiled code only emits static function names, dynamically generated functions or sloppy manual <code>Pyroscope.wrapWithLabels()</code> calls that pass raw user input can embed user data into profile metadata.</li>
  <li><strong>Leaving pull endpoints (<code>/debug/pprof</code>) or Pyroscope UI exposed to the internet:</strong> Even without user PII, stack traces reveal internal architecture, file paths, dependency versions, and proprietary algorithms &mdash; and an unauthenticated <code>/debug/pprof/profile</code> endpoint lets any attacker trigger continuous CPU profiling on demand.</li>
</ol>

<p><strong>Demo 4 &mdash; Proving secret leakage &amp; cardinality explosion live (real measurement):</strong> In <code>chay/perf-12-4-continuous/04-profile-privacy-and-cardinality-audit.mjs</code>, we allocate 400 realistic in-memory user sessions containing three synthetic markers (<code>FAKE_JWT_…</code>, <code>FAKE_EMAIL_…</code>, <code>FAKE_API_KEY_…</code>), capture both a real <strong>V8 Sampling Heap Profile</strong> and a real <strong>V8 Full Heap Snapshot</strong>, and scan both artifacts for the secrets. Then in Part B, we compare raw profile tags vs an <strong>Allowlist + Route Normalizer</strong> across 1,500 requests.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-12-4-continuous/04-profile-privacy-and-cardinality-audit.mjs (core allowlist scrubber)</span>
const ALLOWED_LABELS = new Set([&#39;env&#39;, &#39;service&#39;, &#39;version&#39;, &#39;route_group&#39;]);

function normalizeRoute(rawUrl) {
  const pathOnly = rawUrl.split(&#39;?&#39;)[0];
  return pathOnly
    .replace(/&#92;/&#92;d+(&#92;/|$)/g, &#39;/:id&#36;1&#39;)
    .replace(/&#92;/room-&#92;d+(&#92;/|$)/g, &#39;/room-:id&#36;1&#39;);
}

function buildSafeLabelKey(req) {
  const candidate = {
    env: req.env, service: req.service, version: req.version,
    route_group: normalizeRoute(req.rawRoute),
    user: req.userEmail,      <span class="tok-comment">// stripped by allowlist</span>
    requestId: req.requestId, <span class="tok-comment">// stripped by allowlist</span>
  };
  return Object.entries(candidate)
    .filter(([k]) =&gt; ALLOWED_LABELS.has(k))
    .map(([k, v]) =&gt; &#96;&#36;{k}=&#36;{v}&#96;)
    .join(&#39;,&#39;);
}</code></pre>

<p>Run Demo 4 locally (pure Node.js, no network ports needed):</p>
<pre><code class="language-bash">node chay/perf-12-4-continuous/04-profile-privacy-and-cardinality-audit.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, single run &mdash; numbers on your machine will differ):</p>
<div class="out">=== DEMO 4: PROFILE PRIVACY, SECRET LEAKAGE &amp; LABEL CARDINALITY AUDIT ===
Host: darwin arm64 | Node v26.8.1

--- PART A: V8 SAMPLING HEAP PROFILE VS FULL HEAP SNAPSHOT (3 fake secrets in RAM) ---
Artifact Type                 | Artifact Size | Secrets Found in Text | Safe for Continuous Prod?
------------------------------+---------------+-----------------------+--------------------------
V8 Sampling Heap Profile      |        1.9 KB |                   0/3 | YES (stack frames + sizes only)
V8 Full Heap Snapshot         |       5.15 MB |                   3/3 | NO! Plaintext RAM dump!
Leaked markers in full snapshot: FAKE_JWT_eyJhbGciOiJIUzI1NiJ9_DO_NOT_LEAK, FAKE_EMAIL_cuong.student@fptu.example, FAKE_API_KEY_sk_test_9988776655

--- PART B: PROFILE LABEL CARDINALITY &amp; PII SCRUBBING (1,500 requests) ---
Label Policy                  | Unique Series | Labels w/ Email/Token | Cardinality Status
------------------------------+---------------+-----------------------+--------------------------
BEFORE (raw email/URL/reqId)  |          1500 |                  1500 | EXPLOSION + PII LEAK
AFTER  (allowlist + norm)     |             3 |                     0 | BOUNDED &amp; CLEAN
Safe series emitted:
  - env=prod,service=labflow-api,version=v1.4.2,route_group=/api/labs/room-:id/schedule
  - env=prod,service=labflow-api,version=v1.4.2,route_group=/api/reports/export
  - env=prod,service=labflow-api,version=v1.4.2,route_group=/api/users/:id/bookings</div>

<p>Look at Part A and Part B side by side: the <strong>V8 Sampling Heap Profile</strong> was <strong><code>1.9 KB</code></strong> with <strong><code>0/3</code> secrets leaked</strong>, while the <strong>Full Heap Snapshot</strong> ballooned to <strong><code>5.15 MB</code></strong> and dumped <strong><code>3/3</code> secrets in plaintext</strong>! And in Part B, switching from raw labels to a strict allowlist + route template collapsed <code>1,500</code> unique series down to <strong><code>3</code></strong> bounded series with <strong><code>0</code></strong> PII leaks.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; Shipping full heap snapshots or raw <code>req.originalUrl</code> to a shared profiling / Slack channel.</strong> During an urgent OOM investigation, developers often take a <code>.heapsnapshot</code> on production and upload it to a shared Google Drive, Jira ticket, or Slack channel so teammates can inspect it. As Demo 4 just proved, that file contains plaintext JWTs, user emails, and API keys from RAM. Treat full heap snapshots with the exact same secrecy as a production database dump: encrypt locally, inspect on a secured machine, delete immediately after diagnosis, and rely on <em>sampling allocation profiles</em> for continuous monitoring.</p></div>

<h3>5. &ldquo;What if&hellip;?&rdquo; scenarios, real incidents, and the attacker&#39;s angle</h3>

<ul>
  <li><strong>What if I turn on Pyroscope on my single 6 GB VPS (like <code>cuongthai.com</code>) and forget to set a RAM/disk retention cap?</strong> Pyroscope stores time-series profile blocks on disk and caches index blocks in RAM. Without <code>memory: 512M</code> and a short retention window (e.g., 7&ndash;14 days), a cardinality spike or months of accumulated profiles can push your VPS back into OOM <code>exit 137</code> or exhaust the same disk that PostgreSQL uses (just like the <code>18/08/2026</code> incident when <code>cuongthai.com</code> dropped to <code>1.8 GB</code> free disk). On a single small VPS, either run Pyroscope with strict container limits + 7-day retention, or push profiles off-box to Grafana Cloud&#39;s free tier / a separate monitoring VPS.</li>
  <li><strong>What if a deploy regression happens inside PostgreSQL or a native C++ addon, not in JavaScript?</strong> A JS-only profiler (<code>@pyroscope/nodejs</code>) shows high wall time waiting on I/O or an opaque native frame. That is when you pair Pyroscope with <strong>eBPF</strong> (Grafana Alloy <code>pyroscope.ebpf</code>) for native/kernel frames and <code>pg_stat_statements</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-2-tim-cham">Lesson 8.2</a>) for SQL time.</li>
  <li><strong>What if a traffic spike happens only for 45 seconds every night at 00:00?</strong> Because Pyroscope flushes every 10&ndash;15 seconds, those 45 seconds are permanently captured as 3&ndash;4 clean profile chunks. Next morning you zoom straight to <code>00:00&ndash;00:01</code>, discover a synchronous cron report or cache-stampede loop, and fix it without ever waking up at midnight.</li>
</ul>

<p><strong>Real-world incident connections:</strong></p>
<ul>
  <li><strong>Deploy-time CPU regressions (e.g., Cloudflare 02/07/2019 WAF regex outage &mdash; covered in depth in <a href="/courses/incident-response">/courses/incident-response</a>):</strong> A single bad regular expression pushed in a routine update can pin CPU at 100% across an entire fleet. Continuous CPU profiling + differential flame graphs turn &ldquo;why did CPU jump right after the 13:42 push?&rdquo; into a single bright-red regex stack frame within seconds.</li>
  <li><strong>Bounded-collector &amp; fail-open lesson (Cloudflare 18/11/2025 outage &mdash; official postmortem linked below):</strong> On 18/11/2025, an internal ClickHouse permission change caused a generated Bot Management feature file to double in size and cross a hardcoded 200-feature preallocation limit in the FL2 Rust proxy, triggering global 5xx errors. The universal architectural lesson applies directly to observability pipelines: <strong>treat telemetry/profile ingestion as untrusted input</strong> &mdash; enforce strict size/label limits on the collector, and guarantee that any failure in Pyroscope/Alloy fails open so your core user traffic keeps flowing.</li>
</ul>

<p><strong>The attacker&#39;s angle &mdash; abusing exposed profiling endpoints:</strong></p>
<p>Suppose a developer enables pull-mode profiling (<code>/debug/pprof/profile</code>, <code>/debug/pprof/heap</code>) or deploys Grafana Pyroscope on port <code>4040</code> without authentication and binds it to <code>0.0.0.0</code> on a public VPS (forgetting nginx/firewall isolation). An attacker scanning your IP gains two devastating weapons:</p>
<ol>
  <li><strong>Reconnaissance &amp; secret harvesting:</strong> hitting <code>/debug/pprof/cmdline</code>, <code>/debug/pprof/goroutine?debug=2</code>, or <code>/debug/pprof/heap</code> leaks environment flags, internal file paths, dependency stack traces, and potentially live memory contents or user identifiers if misconfigured.</li>
  <li><strong>Profiling-amplified Denial of Service (DoS):</strong> firing dozens of concurrent requests to <code>GET /debug/pprof/profile?seconds=60</code> or triggering heavy heap snapshots forces the server to burn huge CPU and pause the garbage collector repeatedly &mdash; letting a single laptop stall your API (defending traffic floods will be covered in depth in <a href="/courses/ddos-protection">/courses/ddos-protection</a>).</li>
</ol>
<p><strong>How to defend (4 mandatory rules):</strong> (1) Bind Pyroscope (<code>4040</code>) and any pull-mode <code>/debug/pprof</code> listener strictly to <code>127.0.0.1</code> or a private Docker/VPC network &mdash; never expose them through Cloudflare or public nginx; (2) enforce RBAC and SSO/auth on Grafana Explore Profiles so only authorized engineers can query stack traces; (3) enforce a strict <strong>label allowlist</strong> (<code>env</code>, <code>service</code>, <code>version</code>, normalized <code>route_group</code>) and drop PII/query strings before tagging; (4) disable full heap-dump HTTP endpoints in production completely.</p>

<h3>How companies do this in production</h3>

<p>Mature engineering teams do not treat continuous profiling as a toy you turn on only during an outage &mdash; they wire it into the standard release and on-call lifecycle (which connects directly to the performance culture in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-5-van-hoa">Lesson 12.5</a>):</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Zero-friction onboarding via base image / sidecar</div><div class="lz-nsub">Platform teams bake <code>pyroscope.jar</code>, <code>@pyroscope/nodejs</code>, or a cluster-wide Grafana Alloy eBPF DaemonSet into the standard service template with <code>env</code>, <code>service</code>, and <code>version</code> labels auto-injected from CI/CD.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Canary &amp; post-deploy Diff Flame Graph check</div><div class="lz-nsub">During a canary rollout (5% traffic on <code>v1.4.1</code> vs 95% on <code>v1.4.0</code>), engineers open Pyroscope Diff View side by side. If a new red plateau adds &gt;10% CPU per request, they halt rollout before 100% of users feel it.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Trace-to-Profile span linking</div><div class="lz-nsub">Teams correlate OpenTelemetry <code>span_id</code> with Pyroscope profiles so clicking one slow span in Grafana Tempo jumps directly to the exact flame graph of that slow request.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Monthly CPU/RAM &ldquo;top-10 cost&rdquo; cleanup</div><div class="lz-nsub">Once a month, SREs pull the top-10 widest CPU plateaus across the entire fleet, convert the biggest waste (e.g., redundant JSON serialization, logging, or regex loops) into engineering tickets, and cut cloud compute bills measurably.</div></div></div>
</div>

<h3>What interviewers will ask</h3>

<ol>
  <li><strong>[Intern / Fresher] What is the difference between ad-hoc profiling (<code>node --cpu-prof</code>) and continuous profiling (Grafana Pyroscope), and why is continuous profiling safe on production?</strong>
    <ul>
      <li><em>Sample answer:</em> Ad-hoc profiling is turned on manually when you already suspect a problem, so it misses brief or unpredictable production spikes (like a 3 AM spike). Continuous profiling stays on 24/7 using low-frequency statistical sampling (e.g., 19&ndash;100 Hz) rather than per-call instrumentation, keeping CPU overhead in the low single digits while storing compressed rolling windows you can rewind anytime.</li>
      <li><em>Likely &ldquo;why?&rdquo; follow-up:</em> Why doesn&#39;t 100 Hz miss important bottlenecks? &rarr; Because over a 10-second or 5-minute production window, any function consuming a meaningful share of CPU (say 20%) statistically appears in roughly 20% of thousands of samples; you only need higher precision for microsecond-level isolated lab tests.</li>
      <li><em>Common mistake:</em> Saying &ldquo;continuous profiling records every single function call in production&rdquo; (that is instrumentation, which Demo 1 showed slows <code>p95</code> by 2.41&times; and burns +148% CPU!).</li>
    </ul>
  </li>
  <li><strong>[1&ndash;2 years] After a release, production CPU jumped 40% while error rates stayed 0%. How do you find the exact culprit in under 5 minutes?</strong>
    <ul>
      <li><em>Sample answer:</em> First check Grafana deploy annotations to confirm the jump aligns with the new release SHA. Open Grafana Pyroscope <em>Diff View</em> comparing the baseline release (Left, e.g., <code>v1.4.0</code>) vs the new release (Right, <code>v1.4.1</code>) over comparable traffic windows. Hunt for the widest bright-red plateau (new self-time or GC pressure), verify whether it is app code vs serialization/GC, deploy a targeted fix, and re-diff to confirm the red bar turns blue.</li>
      <li><em>Likely &ldquo;why?&rdquo; follow-up:</em> What trap should you avoid when picking the Left and Right time ranges? &rarr; Comparing low-traffic night hours against peak-hour traffic in absolute mode, which paints unrelated functions red; prefer canary vs baseline at the same timestamp or normalize by traffic/RPS.</li>
      <li><em>Common mistake:</em> Jumping straight into guessing code changes or restarting containers without comparing before/after profiles.</li>
    </ul>
  </li>
  <li><strong>[2&ndash;3 years] When would you choose an in-process SDK (<code>@pyroscope/nodejs</code> / <code>pyroscope.jar</code>) versus host-level eBPF (Grafana Alloy <code>pyroscope.ebpf</code>)?</strong>
    <ul>
      <li><em>Sample answer:</em> eBPF requires zero application code changes and captures native C/C++/Rust/Go + kernel frames across every container on a Linux host, making it ideal for fleet-wide CPU visibility. However, eBPF needs privileged Linux capabilities and mainly gives CPU stacks; when I need rich JavaScript/JVM symbols, wall-clock I/O wait, heap allocation profiles, or JVM lock contention, I use the runtime agent/SDK (<code>@pyroscope/nodejs</code> or <code>pyroscope.jar</code> powered by <code>async-profiler</code>). Many production stacks run both.</li>
      <li><em>Likely &ldquo;why?&rdquo; follow-up:</em> What happens if the Pyroscope server crashes while your Node.js SDK is pushing? &rarr; The agent must be configured fail-open with short HTTP timeouts and bounded buffers so chunks are dropped harmlessly without blocking the event loop or causing API 5xx errors (proven in Demo 3).</li>
      <li><em>Common mistake:</em> Claiming eBPF gives you full Node.js heap allocation and Java lock-contention profiles with zero caveats.</li>
    </ul>
  </li>
  <li><strong>[3+ years / Senior] Your security team blocks continuous profiling in production out of fear of leaking user PII or tokens. How do you address their concerns technically?</strong>
    <ul>
      <li><em>Sample answer:</em> First distinguish <strong>sampling CPU/allocation profiles</strong> (which contain only function names, file paths, and sample/byte counts &mdash; zero heap string values) from <strong>full heap snapshots</strong> (which dump raw RAM including JWTs and emails, and must be banned from automated collection). Second, enforce a strict static allowlist on profile labels (<code>env</code>, <code>service</code>, <code>version</code>, normalized <code>route_group</code>) so user IDs, emails, and query tokens never enter label indexes (preventing both PII leaks and cardinality OOMs). Third, keep Pyroscope and any <code>/debug/pprof</code> ports strictly on private networks behind RBAC/SSO with short retention (e.g., 14&ndash;30 days).</li>
      <li><em>Likely &ldquo;why?&rdquo; follow-up:</em> Could an attacker abuse an accidentally public <code>/debug/pprof</code> endpoint even if it has no PII? &rarr; Yes: it discloses internal symbol/architecture layout and allows CPU/GC DoS amplification by requesting repeated long profiles.</li>
      <li><em>Common mistake:</em> Saying &ldquo;profiles never contain any sensitive information at all&rdquo; without addressing profile labels, dynamic frames, full heap dumps, and network access control.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Measure observer overhead (Demo 1):</strong> Run <code>node chay/perf-12-4-continuous/01-sampling-overhead-vs-instrumentation.mjs</code> on your own machine. Record the <code>p95</code> and <code>CPU(ms)</code> gap between Phase 2 (<code>per-call instrumentation</code>), Phase 3 (<code>10 kHz</code>), and Phase 4 (<code>100 Hz</code>). Then temporarily edit <code>sampleIntervalUs</code> in Phase 4 from <code>10000</code> (100 Hz) to <code>50000</code> (20 Hz) and check whether <code>scoreRoomCandidate</code> still shows up as the top hotspot.</li>
    <li><strong>Reproduce and fix a deploy regression (Demo 2):</strong> Run <code>node chay/perf-12-4-continuous/02-continuous-diff-flamegraph-deploy.mjs</code>. Notice how <code>normalizeTagSlowV141</code> and <code>(anonymous)</code> light up <code>[RED REGRESSION]</code> in <code>v1.4.0 &rarr; v1.4.1</code> and flip to <code>[BLUE IMPROVED]</code> in <code>v1.4.1 &rarr; v1.4.2</code>. Try adding a 4th release <code>v1.4.3</code> that uses <code>structuredClone(items)</code> without regexes and measure how much of the regression came from cloning vs regex compilation.</li>
    <li><strong>Verify fail-open safety (Demo 3):</strong> Run <code>node chay/perf-12-4-continuous/03-mini-pyroscope-push-collector.mjs</code> and confirm Phase B (collector killed) still returns <code>0.0%</code> API errors while safely dropping chunks with <code>ECONNREFUSED</code>.</li>
    <li><strong>Audit privacy &amp; label cardinality (Demo 4):</strong> Run <code>node chay/perf-12-4-continuous/04-profile-privacy-and-cardinality-audit.mjs</code>. Add a 4th synthetic route <code>/api/payments/tx-987654/receipt?cardLast4=4242</code> into <code>sampleRequests</code>, update <code>normalizeRoute()</code> so it collapses to <code>/api/payments/tx-:id/receipt</code>, and re-run to confirm <code>Labels w/ Email/Token = 0</code> and total unique series equals <code>4</code>.</li>
  </ol>
  <p><strong>Done when:</strong> All four scripts exit with code <code>0</code>, you can explain in one sentence why <code>100 Hz</code> beats both per-call instrumentation and <code>10 kHz</code>, you have measured the <code>v1.4.0 &rarr; v1.4.1 &rarr; v1.4.2</code> diff table, and Demo 4 prints <code>0/3</code> secrets leaked for the Sampling Heap Profile alongside <code>4</code> clean normalized label series after your edit. You will integrate this workflow into your capstone milestone in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-6-lab">Lesson 12.6</a>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Continuous profiling</span><span class="v">Running a low-overhead sampling profiler 24/7 on production services to record rolling CPU/memory profiles you can inspect or diff anytime.</span></div>
  <div class="kv"><span class="k">Statistical sampling</span><span class="v">Periodically capturing call-stack snapshots (e.g., 19&ndash;100 Hz) so hot functions appear proportionally without instrumenting every call.</span></div>
  <div class="kv"><span class="k">Instrumentation</span><span class="v">Injecting timing/tracing code around every function invocation; exact, but adds heavy CPU/latency overhead on hot loops.</span></div>
  <div class="kv"><span class="k">Differential flame graph</span><span class="v">A flame graph comparing two releases or time windows where red highlights CPU/memory regressions and blue highlights improvements.</span></div>
  <div class="kv"><span class="k">Grafana Pyroscope</span><span class="v">Open-source continuous profiling backend and UI supporting push SDKs, pull scraping, and Grafana Alloy eBPF collection.</span></div>
  <div class="kv"><span class="k">Fail-open</span><span class="v">Agent design principle ensuring that if the profiling collector crashes or times out, profile chunks are dropped silently without impacting user traffic.</span></div>
  <div class="kv"><span class="k">Sampling allocation profile</span><span class="v">Low-overhead memory profile recording which call stacks allocate bytes (no raw RAM values), unlike a full heap snapshot that dumps secrets in plaintext.</span></div>
  <div class="kv"><span class="k">Label cardinality</span><span class="v">The total number of unique label-value combinations; putting user IDs, emails, or raw URLs in profile tags explodes series count and leaks PII.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Always-on dashcam for production:</strong> Continuous profiling completes the 4th pillar of observability alongside metrics, logs, and traces, letting you inspect 03:00 AM spikes retroactively without reproducing them.</li>
  <li><strong>Low-rate statistical sampling wins:</strong> Demo 1 proved per-call instrumentation slowed <code>p95</code> by <code>2.41&times;</code> (<code>+148.3%</code> CPU) and <code>10 kHz</code> burned <code>+56.5%</code> CPU, whereas <code>100 Hz</code> kept payload <code>20.9&times;</code> smaller and overhead low while finding the exact same hot function.</li>
  <li><strong>Diff View turns deploy regressions into a 2-minute fix:</strong> Tagging every profile with <code>version</code>/<code>git_sha</code> lets you overlay before/after releases so silent HTTP-200 CPU regressions (<code>v1.4.1</code>, <code>3.88&times;</code> slower <code>p95</code>) light up red and verified hotfixes (<code>v1.4.2</code>) turn blue.</li>
  <li><strong>Wire Pyroscope fail-open and bounded:</strong> Choose push SDKs (<code>@pyroscope/nodejs</code>, <code>pyroscope.jar</code>) for rich JS/JVM CPU + heap + lock data, or Grafana Alloy eBPF for zero-code host CPU; always enforce container memory caps, short timeouts, and private network binding (<code>127.0.0.1</code>).</li>
  <li><strong>Protect privacy and prevent cardinality crashes:</strong> Never automate full heap snapshots (Demo 4 showed <code>3/3</code> plaintext secrets leaked vs <code>0/3</code> in a sampling heap profile), allowlist only bounded labels, normalize routes, and lock down <code>/debug/pprof</code>.</li>
  <li><strong>Next up:</strong> In <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-5-van-hoa">Lesson 12.5</a>, we turn these tools into a lasting team performance culture with SLO owners, budgets, and slowness postmortems.</li>
</ul>

<a class="link-card" href="https://www.brendangregg.com/flamegraphs.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg &mdash; Flame Graphs &amp; Differential Flame Graphs</span><span class="lc-sub">The authoritative reference on flame graphs, red/blue differential flame graphs, and stack-folding workflows.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/en/learn/getting-started/profiling" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official Guide &mdash; Profiling Node.js applications</span><span class="lc-sub">Official V8 CPU profiling documentation underpinning Node.js continuous profiling agents.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/328" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">OpenJDK JEP 328 &mdash; Flight Recorder (JFR)</span><span class="lc-sub">Design goals for low-overhead continuous production profiling built directly into the JVM.</span></span>
</a>
<a class="link-card" href="https://github.com/async-profiler/async-profiler" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">async-profiler &mdash; Low-overhead JVM Sampling Profiler</span><span class="lc-sub">The sampling engine powering Grafana Pyroscope&#39;s Java agent (<code>pyroscope.jar</code>) for CPU, allocation, and lock profiles.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book &mdash; Monitoring Distributed Systems</span><span class="lc-sub">How high-level golden signals trigger deep-dive investigation with profiling and tracing.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Postmortem &mdash; 18 November 2025 Outage</span><span class="lc-sub">Real-world proof of why internal generated/telemetry data needs strict bounds and fail-open safeguards.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 12 &middot; Bài 12.4 &middot; Capacity planning và chống thoái lui hiệu năng</span>
<h2>Profiling liên tục trên production: bắt gọn lỗi đốt CPU lúc 3 giờ sáng trong vài phút bằng Grafana Pyroscope và các công cụ tương tự</h2>
<p class="lead">Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-2-cpu-prof">Bài 6.2</a>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-3-flamegraph">Bài 6.3</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-7-2-async-profiler">Bài 7.2</a>, bạn đã biết gắn profiler theo yêu cầu khi chạy load test, còn <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">Bài 12.3</a> giúp dựng chốt chặn thoái lui hiệu năng trong CI. Nhưng production luôn có những pha bất ngờ không bao giờ lặp lại trên staging: cú vọt CPU lúc 03:00 sáng biến mất trước khi bạn kịp SSH vào máy, hay một bản deploy tưởng vô hại âm thầm nhân đôi CPU suốt cả cuối tuần. <strong>Continuous profiling (profiling liên tục)</strong> lấp đúng điểm mù đó bằng cách chạy một bộ lấy mẫu chi phí thấp 24/7 ngay trên dịch vụ đang phục vụ khách. Trong bài này, bạn sẽ đo thật vì sao <strong>lấy mẫu thống kê (100 Hz)</strong> gần như không tốn sức trong khi gắn đo từng hàm làm nổ độ trễ (Demo 1), bắt và sửa một lỗi thoái lui sau deploy bằng cách <strong>so flame graph trước/sau deploy</strong> (Demo 2), nối <strong>Grafana Pyroscope</strong> vào hệ thống và kiểm chứng tính an toàn <strong>fail-open</strong> khi máy thu sập (Demo 3), rồi kiểm toán <strong>quyền riêng tư, rò rỉ bí mật và lực lượng nhãn</strong> trong dữ liệu profile (Demo 4).</p>

<h3>1. Vì sao profiling theo yêu cầu bỏ sót sự cố production &mdash; và cơ chế lấy mẫu chi phí thấp chạy mọi lúc (Demo 1)</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-0-2-ba-tru-cot">Observability 0.2 &mdash; Ba trụ cột, và cái thứ tư ai cũng quên</a> và <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-15-1-perf">Hệ điều hành 15.2 &mdash; perf và flame graph</a>: cách chỉ số, log, trace phối hợp với nhau và cách lấy mẫu ngăn xếp ở tầng hệ điều hành dựng ra flame graph. Bài này <strong>không</strong> giảng lại phần nền đó &mdash; chúng ta đi sâu vào <strong>vận hành profiling lấy mẫu chạy 24/7 trên production</strong>, so sánh bản phát hành bằng flame graph vi sai, nối Grafana Pyroscope &amp; Alloy an toàn và bảo vệ quyền riêng tư.</p></div>

<p><strong>Liên tưởng đời thường &mdash; camera hành trình (dashcam) vs gọi thợ chụp ảnh sau tai nạn:</strong> Profiling theo yêu cầu (<code>ad-hoc profiling</code> &mdash; tự tay chạy <code>node --cpu-prof</code> hay <code>jcmd JFR.start</code> khi thấy chậm) giống như lái xe không gắn camera hành trình: 03:02 sáng xảy ra va chạm kéo dài 90 giây, tới 03:15 bạn mới tỉnh dậy, bật laptop, SSH vào VPS và gắn profiler thì đường đã vắng tanh. Bạn chỉ còn nhìn thấy một đỉnh nhọn CPU trên Grafana rồi đoán mò. <strong>Continuous profiling (profiling liên tục)</strong> chính là chiếc camera hành trình độ phân giải vừa đủ, ghi cuốn chiếu từng đoạn 10 giây liên tục mà gần như không hao pin. 03:02 sáng có biến? Bạn không cần tái hiện lỗi &mdash; chỉ cần tua lại đúng đoạn <code>03:02&ndash;03:05</code> là thấy nguyên hiện trường hàm nào đốt CPU.</p>

<p>Ý tưởng này bước ra thực tế quy mô lớn sau bài báo nền tảng của Google: <strong>&ldquo;Google-Wide Profiling: A Continuous Profiling Infrastructure for Data Centers&rdquo; (2010)</strong> của nhóm tác giả Gang Ren, Eric Tune, Tipp Moseley, Yixin Shi, Silvius Rus và Robert Hundt. Họ chứng minh một nguyên lý kỹ thuật cốt lõi: bạn <strong>không cần</strong> đo từng lời gọi hàm một (<strong>instrumentation &mdash; gắn mã đo trực tiếp vào từng hàm</strong>, vốn làm vòng lặp nóng chậm đi gấp nhiều lần). Thay vào đó, chỉ cần dùng <strong>statistical sampling (lấy mẫu thống kê)</strong> &mdash; định kỳ ngắt thực thi ở tần suất vừa phải (thường <strong>19&ndash;100 Hz</strong>, tức chụp 19 tới 100 ảnh ngăn xếp lời gọi mỗi giây). Theo quy luật số lớn, hàm nào chiếm 30% thời gian CPU trong cửa sổ 10 giây hay 5 phút thì tự nhiên sẽ xuất hiện trong khoảng 30% số mẫu thu được, trong khi chi phí CPU trên production chỉ ở mức một chữ số rất nhỏ (thường quanh 1&ndash;2% ở các agent trưởng thành).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Chỉ số (Metrics)</span><span class="lz-v"><strong>&ldquo;Có chuyện rồi&rdquo;:</strong> Prometheus/Grafana báo CPU nhảy từ 35% lên 78% và <code>p95</code> leo từ 40 ms lên 180 ms ngay sau bản deploy <code>v1.4.1</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Nhật ký (Logs)</span><span class="lz-v"><strong>&ldquo;Sự kiện rời rạc gì xảy ra&rdquo;:</strong> Log JSON có cấu trúc toàn trả HTTP <code>200 OK</code> &mdash; không hề có exception, chỉ thấy thời gian xử lý tăng lên.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Vết gọi (Traces)</span><span class="lz-v"><strong>&ldquo;Dịch vụ và đoạn nào chậm&rdquo;:</strong> Trace OpenTelemetry khoanh vùng được độ trễ nằm gọn trong 1 span 110 ms ở <code>labflow-api</code> (không phải PostgreSQL hay Redis).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Profile liên tục</span><span class="lz-v"><strong>&ldquo;Đúng hàm nào, dòng nào đốt CPU/RAM&rdquo;:</strong> Pyroscope nối thẳng khung giờ đó tới hàm <code>normalizeTagSlowV141</code> đốt thêm +109 ms CPU &mdash; không đoán mò, không cần khởi động lại app.</span></div>
</div>

<p><strong>Vì sao tần suất lấy mẫu rất quan trọng?</strong> Người mới hay hỏi: <em>&ldquo;Sao không lấy mẫu ở 10.000 Hz hoặc bọc <code>performance.now()</code> quanh từng hàm cho chính xác 100%?&rdquo;</em> Câu trả lời nằm ở <strong>observer effect (hiệu ứng người quan sát)</strong>: mỗi lần đọc ngăn xếp đều ngắt runtime, cấp phát bộ nhớ tạm và đẩy thêm dữ liệu qua mạng. Hãy tự tay đo cả 4 chế độ trên cùng một máy chủ Node.js.</p>

<p><strong>Demo 1 &mdash; Đo chi phí lấy mẫu vs gắn đo từng lời gọi hàm (đo thật):</strong> Tệp <code>chay/perf-12-4-continuous/01-sampling-overhead-vs-instrumentation.mjs</code> dựng endpoint chấm điểm phòng lab LabFlow (<code>GET /api/rooms/availability</code> trên <code>127.0.0.1:19747</code>), bắn tải <strong>mô hình mở (Open model)</strong> <code>80 req/s &times; 2s = 160 req/chặng</code> (sau 1,2 giây làm ấm JIT) và so 4 chế độ bằng bộ CPU Profiler thật tích hợp sẵn trong V8 (<code>node:inspector/promises</code>):</p>
<ol>
  <li><strong>Baseline (tắt profiler):</strong> tốc độ gốc của ứng dụng.</li>
  <li><strong>TRƯỚC (gắn đo từng lời gọi &mdash; per-call instrumentation):</strong> bọc <code>performance.now()</code> và ghi đối tượng thời gian cho mỗi lượt gọi <code>scoreRoomCandidate</code> trong vòng lặp nóng.</li>
  <li><strong>QUÁ DÀY (lấy mẫu 100 &micro;s / 10 kHz):</strong> ngắt V8 10.000 lần mỗi giây.</li>
  <li><strong>SAU (lấy mẫu liên tục 10.000 &micro;s / 100 Hz):</strong> lấy mẫu thống kê tần suất thấp chuẩn production.</li>
</ol>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-12-4-continuous/01-sampling-overhead-vs-instrumentation.mjs (phần lõi)</span>
async function runPhase(label, phaseMode, sampleIntervalUs, agent) {
  mode = phaseMode;
  let session = null;
  if (sampleIntervalUs &gt; 0) {
    session = new inspector.Session();
    session.connect();
    await session.post(&#39;Profiler.enable&#39;);
    await session.post(&#39;Profiler.setSamplingInterval&#39;, { interval: sampleIntervalUs });
    await session.post(&#39;Profiler.start&#39;);
  }
  const cpuBefore = process.cpuUsage();
  const stats = await runOpenLoad(agent, TARGET_RPS, DURATION_MS);
  const cpuDelta = process.cpuUsage(cpuBefore);
  <span class="tok-comment">// Dừng profiler, đo kích thước JSON thô và rút hàm nóng nhất theo self-time</span>
  ...
}</code></pre>

<p>Chạy Demo 1 ngay trên máy bạn (cần Node 22+, không cài thêm gói npm nào):</p>
<pre><code class="language-bash">node chay/perf-12-4-continuous/01-sampling-overhead-vs-instrumentation.mjs</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1), một lần chạy &mdash; máy bạn sẽ khác:</p>
<div class="out">=== DEMO 1: SAMPLING OVERHEAD VS PER-CALL INSTRUMENTATION ===
Host: darwin arm64 | Node v26.8.1 | API 127.0.0.1:19747
Load: OPEN MODEL (80 req/s x 2s = 160 reqs/phase)

Mode                                   | p50(ms) | p95(ms) | p99(ms) | CPU(ms) | CPU vs Base | Samples | Size(KB)
---------------------------------------+---------+---------+---------+---------+-------------+---------+---------
1. Baseline (profiler OFF)             |    1.97 |    2.24 |    2.87 |   342.6 |       +0.0% |       0 |      0.0
2. BEFORE (per-call instrumentation)   |    5.02 |    5.41 |    6.54 |   850.8 |     +148.3% |       0 |      0.0
3. TOO FAST (sampling 100us / 10kHz)   |    1.99 |    2.25 |    2.88 |   536.1 |      +56.5% |   14493 |    153.0
4. AFTER (continuous 10000us / 100Hz)  |    1.86 |    2.46 |    4.83 |   312.3 |       -8.9% |     171 |      7.3

--- KEY OBSERVATIONS ---
Per-call instrumentation p95 impact  : 2.41x slower (2.24ms -&gt; 5.41ms)
10 kHz sampling raw payload          : 153.0 KB (14493 samples) | Top hotspot: scoreRoomCandidate (68.7%)
100 Hz continuous sampling payload   : 7.3 KB (171 samples) | Top hotspot: scoreRoomCandidate (45.0%)
Payload reduction (10 kHz -&gt; 100 Hz) : 20.9x smaller while finding the SAME hot function</div>

<p>Đọc kỹ từng cột &mdash; bốn bài học lộ rõ ngay trước mắt:</p>
<ul>
  <li><strong>Gắn mã đo vào từng lời gọi hàm (instrumentation) giết chết đường nóng:</strong> đo từng lượt gọi <code>scoreRoomCandidate</code> làm <code>p95</code> chậm đi <strong><code>2,41&times;</code></strong> (<code>2,24 ms &rarr; 5,41 ms</code>) và đốt thêm <strong><code>+148,3%</code></strong> CPU (<code>342,6 ms &rarr; 850,8 ms</code>). Đó là lý do không ai để timer thủ công nằm trong vòng lặp nóng trên production.</li>
  <li><strong>Lấy mẫu quá dày (10 kHz) vẫn ngốn CPU và băng thông:</strong> ngắt V8 mỗi <code>100 &micro;s</code> đốt thêm <strong><code>+56,5%</code></strong> CPU và phình file profile 2 giây lên <strong><code>153,0 KB</code></strong> (14.493 mẫu). Nhân với 10 container chạy 24/7, máy chủ lưu profile sẽ ngập hàng chục GB.</li>
  <li><strong>Lấy mẫu liên tục 100 Hz chạm điểm cân bằng vàng:</strong> kích thước giảm <strong><code>20,9&times;</code></strong> (<code>153,0 KB &rarr; 7,3 KB</code>), <code>p50</code>/<code>p95</code> giữ sát mốc gốc (<code>1,86 ms</code> / <code>2,46 ms</code>), mà vẫn bắt trúng <strong>ĐÚNG hàm nóng nhất là <code>scoreRoomCandidate</code></strong>! (Lưu ý: con số <code>-8,9%</code> CPU so với chặng 1 là dao động ngắn hạn giữa các lần chạy và việc V8 JIT tối ưu thêm trong cửa sổ 2 giây, <em>không phải</em> bật profiler làm code chạy nhanh hơn &mdash; đo ổn định nhiều phút, 100 Hz thường cộng thêm khoảng 1&ndash;3% CPU.)</li>
  <li><strong>Điểm cần lưu ý ở đuôi <code>p99</code>:</strong> trong bản demo ngắn 2 giây này, <code>p99</code> nhích nhẹ (<code>2,87 ms &rarr; 4,83 ms</code>) khi dừng và chuyển đổi JSON trên luồng chính; các agent production như <code>@pyroscope/nodejs</code> hay bộ thu eBPF tách việc nén/gửi ra khỏi đường nóng và gom theo cửa sổ dài 10&ndash;15 giây.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Đẩy tần suất lấy mẫu lên thật cao trên production để &ldquo;nhìn cho rõ hơn&rdquo;.</strong> Người mới hay chỉnh lên <code>1.000 Hz</code> hay <code>10.000 Hz</code> vì nghĩ càng dày càng chính xác. Thực tế, profiling liên tục gom mẫu qua <em>hàng phút và hàng giờ</em>, không phải 1 giây. Ở mức <code>100 Hz</code> (hoặc <code>19&ndash;99 Hz</code> với eBPF), chỉ 5 phút chạy production đã có tới <strong>30.000 mẫu mỗi nhân CPU</strong> &mdash; dư sức làm nổi bật bất kỳ hàm nóng 2% nào mà không phải trả thuế +56% CPU hay phình đầy đĩa VPS.</p></div>

<h3>2. So flame graph trước và sau deploy: flame graph vi sai (Demo 2)</h3>

<p>Thu profile 24/7 mới là một nửa sức mạnh. Nửa còn lại cực kỳ lợi hại khi bạn gắn nhãn <strong><code>version</code></strong> (hoặc <strong><code>git_sha</code></strong>) vào mọi mẩu profile rồi so <strong>Mốc gốc (Bên trái &mdash; trước deploy)</strong> với <strong>Bản mới (Bên phải &mdash; sau deploy)</strong> bằng <strong>differential flame graph (flame graph vi sai)</strong> &mdash; do Brendan Gregg đề xuất và được tích hợp sẵn thành chế độ <em>Diff View</em> ngay trong Grafana Pyroscope.</p>

<p><strong>Liên tưởng đời thường &mdash; chồng hai bản đồ nhiệt bếp phở sau khi đổi thực đơn:</strong> Giả sử thứ Hai (<code>v1.4.0</code>) bếp ra 80 bát/phút nhẹ nhàng. Sáng thứ Ba (<code>v1.4.1</code>), bạn thêm một bước &ldquo;gọt lại nhãn gia vị&rdquo; nghe rất vô hại. Không bát nào bị đổ (HTTP 200 hết), nhưng đầu bếp bỗng mệt gấp đôi. Nếu chồng bản đồ nhiệt thứ Ba lên thứ Hai rồi tô <strong>màu đỏ</strong> cho công đoạn chậm hơn và <strong>màu xanh lam</strong> cho công đoạn nhanh hơn, bạn không cần soi cả 40 khu vực trong bếp &mdash; mắt bạn đập thẳng vào duy nhất một khối đỏ chót.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Gắn nhãn deploy</span><span class="lz-t">Đính <code>version</code> &amp; <code>git_sha</code></span><span class="lz-d">Mọi cửa sổ profile đẩy lên từ CI/CD đều mang mã bản phát hành bất biến (vd <code>version=v1.4.1</code>).</span></div>
  <div class="lz-step"><span class="lz-k">2. Phát hiện lệch</span><span class="lz-t">Cảnh báo hoặc kiểm sau deploy</span><span class="lz-d">Prometheus thấy CPU hoặc <code>p95</code> nhích lên ngay sau mốc đường kẻ deploy lúc 10:15.</span></div>
  <div class="lz-step"><span class="lz-k">3. Mở Diff View</span><span class="lz-t">Trái = <code>v1.4.0</code>, Phải = <code>v1.4.1</code></span><span class="lz-d">Pyroscope trừ phần trăm mẫu cũ khỏi bản mới: <strong>Đỏ = thoái lui CPU</strong>, <strong>Xanh lam = tiết kiệm CPU</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">4. Vá nóng &amp; kiểm</span><span class="lz-t">Deploy <code>v1.4.2</code> &amp; xác nhận Xanh</span><span class="lz-d">Sửa đúng hàm đỏ, deploy lại, rồi so <code>v1.4.1 &rarr; v1.4.2</code> để chứng minh khối đỏ đã hoá xanh.</span></div>
</div>

<p><strong>Demo 2 &mdash; Bắt lỗi thoái lui âm thầm sau deploy và kiểm chứng bản vá nóng (đo thật):</strong> Trên endpoint <code>GET /api/labs/feed</code> của LabFlow (<code>chay/perf-12-4-continuous/02-continuous-diff-flamegraph-deploy.mjs</code>, cổng <code>127.0.0.1:19748</code>, tải mô hình mở <code>80 req/s &times; 2s = 160 req/bản</code>), ta mô phỏng 3 bản deploy nối tiếp nhau và thu CPU profile V8 thật cho từng bản:</p>
<ul>
  <li><strong><code>v1.4.0</code> (<code>sha:a104bc</code> &mdash; Mốc trước deploy):</strong> định dạng danh sách phòng lab rất nhanh.</li>
  <li><strong><code>v1.4.1</code> (<code>sha:d982ef</code> &mdash; Bản mang lỗi thoái lui):</strong> một PR nhìn rất sạch thêm chức năng chuẩn hoá thẻ (tag) bằng cách sao chép sâu <code>JSON.parse(JSON.stringify(items))</code> cho &ldquo;an toàn&rdquo; rồi tạo <code>new RegExp(...)</code> mới liên tục trong vòng lặp. Mọi unit test vẫn xanh, HTTP vẫn trả <code>200 OK</code>!</li>
  <li><strong><code>v1.4.2</code> (<code>sha:f431aa</code> &mdash; Bản vá nóng):</strong> bỏ sao chép sâu, biên dịch sẵn RegExp ngoài vòng lặp và thêm bộ đệm <code>Map</code> nhỏ cho các tag đã chuẩn hoá.</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-12-4-continuous/02-continuous-diff-flamegraph-deploy.mjs (lỗi thoái lui vs bản vá)</span>
<span class="tok-comment">// v1.4.1 (THOÁI LUI): JSON deep clone + tạo new RegExp động trong vòng lặp nóng</span>
function normalizeTagSlowV141(rawTag) {
  let out = rawTag.trim().toLowerCase();
  for (let k = 0; k &lt; 5; k++) {
    out = out.replace(new RegExp(&#39;&#92;&#92;s+&#39;, &#39;g&#39;), &#39;-&#39;);
    out = out.replace(new RegExp(&#39;[^a-z0-9-]+&#39;, &#39;g&#39;), &#39;-&#39;);
    out = out.replace(new RegExp(&#39;-+&#39;, &#39;g&#39;), &#39;-&#39;);
  }
  return out;
}

<span class="tok-comment">// v1.4.2 (VÁ NÓNG): bỏ deep clone + biên dịch sẵn RegExp + bộ đệm có giới hạn</span>
const MAX_TAG_CACHE = 1000;
const TAG_CACHE = new Map();
function normalizeTagFastV142(rawTag) {
  let cached = TAG_CACHE.get(rawTag);
  if (cached !== undefined) return cached;
  cached = rawTag.trim().toLowerCase().replace(WS_RE, &#39;-&#39;).replace(NON_SLUG_RE, &#39;-&#39;);
  if (TAG_CACHE.size &gt;= MAX_TAG_CACHE) {
    TAG_CACHE.delete(TAG_CACHE.keys().next().value);
  }
  TAG_CACHE.set(rawTag, cached);
  return cached;
}</code></pre>

<p>Chạy Demo 2 trên máy bạn:</p>
<pre><code class="language-bash">node chay/perf-12-4-continuous/02-continuous-diff-flamegraph-deploy.mjs</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1), một lần chạy &mdash; máy bạn sẽ khác:</p>
<div class="out">=== DEMO 2: CONTINUOUS FLAME GRAPH DIFF ACROSS DEPLOYS ===
Host: darwin arm64 | Node v26.8.1 | API 127.0.0.1:19748
Load: OPEN MODEL (80 req/s x 2s = 160 reqs/release)

Release | Commit     | p50(ms) | p95(ms) | p99(ms) | ActiveCPU(ms) | Status
--------+------------+---------+---------+---------+---------------+------------------------
v1.4.0  | sha:a104bc |    0.52 |    0.85 |    1.76 |          92.2 | Baseline before deploy
v1.4.1  | sha:d982ef |    1.63 |    3.30 |    5.16 |         225.6 | Regression deployed!
v1.4.2  | sha:f431aa |    0.49 |    0.73 |    1.93 |          86.1 | Hotfix deployed

--- DIFFERENTIAL FLAME TABLE: v1.4.0 (Baseline) -&gt; v1.4.1 (Regression) ---
Baseline (Left): v1.4.0 (sha:a104bc) activeCPU=92.2ms | Compare (Right): v1.4.1 (sha:d982ef) activeCPU=225.6ms
Function                      | Left(ms) | Right(ms) | Delta(ms)  | Color Signal
------------------------------+----------+-----------+------------+------------------------
normalizeTagSlowV141          |      0.0 |     109.0 |     +109.0 | [RED  REGRESSION]
(anonymous)                   |      0.0 |      19.7 |      +19.7 | [RED  REGRESSION]
post                          |     21.2 |      14.3 |       -6.9 | [NEUTRAL]
parse                         |      0.0 |       6.0 |       +6.0 | [NEUTRAL]
ClientRequest                 |      0.0 |       5.6 |       +5.6 | [NEUTRAL]
parserOnIncoming              |      5.5 |       0.0 |       -5.5 | [NEUTRAL]

--- DIFFERENTIAL FLAME TABLE: v1.4.1 (Regression) -&gt; v1.4.2 (Hotfix) ---
Baseline (Left): v1.4.1 (sha:d982ef) activeCPU=225.6ms | Compare (Right): v1.4.2 (sha:f431aa) activeCPU=86.1ms
Function                      | Left(ms) | Right(ms) | Delta(ms)  | Color Signal
------------------------------+----------+-----------+------------+------------------------
normalizeTagSlowV141          |    109.0 |       0.0 |     -109.0 | [BLUE IMPROVED]
(anonymous)                   |     19.7 |       3.0 |      -16.7 | [BLUE IMPROVED]
addRequest                    |      0.0 |      10.5 |      +10.5 | [NEUTRAL]
parse                         |      6.0 |       0.0 |       -6.0 | [NEUTRAL]
writeLatin1String             |      5.5 |       0.0 |       -5.5 | [NEUTRAL]
sendOne                       |      5.2 |       0.0 |       -5.2 | [NEUTRAL]

Result: Deploy v1.4.1 degraded p95 by 3.88x (0.85ms -&gt; 3.30ms); Hotfix v1.4.2 restored p95 to 0.73ms (ActiveCPU 225.6ms -&gt; 86.1ms).</div>

<p>Nhìn độ sắc bén của bảng so vi sai:</p>
<ul>
  <li><strong>Trước/Sau khi dính lỗi (<code>v1.4.0 &rarr; v1.4.1</code>):</strong> <code>ActiveCPU</code> nhảy hơn gấp đôi (<code>92,2 ms &rarr; 225,6 ms</code>) và <code>p95</code> chậm đi <strong><code>3,88&times;</code></strong> (<code>0,85 ms &rarr; 3,30 ms</code>). Các dòng đỏ đầu bảng chỉ thẳng mặt thủ phạm: <code>normalizeTagSlowV141</code> (<code>+109,0 ms</code>), hàm ẩn danh bao ngoài <code>(anonymous)</code> (<code>+19,7 ms</code>) và <code>parse</code> (<code>+6,0 ms</code> từ lệnh sao chép sâu <code>JSON.parse(JSON.stringify(...))</code> thừa thãi).</li>
  <li><strong>Trước/Sau bản vá nóng (<code>v1.4.1 &rarr; v1.4.2</code>):</strong> đúng những dòng thủ phạm đó chuyển âm / <strong>XANH LAM</strong> (<code>normalizeTagSlowV141 -109,0 ms</code>, <code>(anonymous) -16,7 ms</code>, <code>parse -6,0 ms</code>), <code>ActiveCPU</code> hạ từ <code>225,6 ms</code> xuống <code>86,1 ms</code>, còn <code>p95</code> quay lại mốc <code>0,73 ms</code> &mdash; đồng thời <code>TAG_CACHE</code> được chặn trần chặt ở <code>MAX_TAG_CACHE = 1000</code> mục để bản vá không tự tạo ra lỗi rò bộ nhớ Map không giới hạn (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-5-bo-nho">Bài 6.5</a>).</li>
</ul>

<div class="note-ct"><p><strong>Liên hệ thực tế với <code>cuongthai.com</code>:</strong> Sau sự cố 02/07/2026 bị sót route <code>/api/v1/gifs</code>, <code>cuongthai.com</code> đã có cửa kiểm smoke-test sau deploy để chặn lỗi 404. Smoke-test bắt lỗi <em>chết hẳn</em> rất tốt, nhưng kiểu lỗi như <code>v1.4.1</code> vẫn trả HTTP <code>200 OK</code> kèm JSON hợp lệ &mdash; mọi smoke-test đều xanh! Profiling liên tục kết hợp so flame graph vi sai chính là mảnh ghép còn thiếu để bắt những lỗi đốt CPU/GC <em>âm thầm</em> ngay sau khi VPS tráo container Docker mới.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; So hai khung giờ có lưu lượng hoặc tỉ lệ endpoint khác hẳn nhau.</strong> Nếu Bên trái là 03:00 sáng thứ Ba (5 RPS, chủ yếu job chạy nền) còn Bên phải là 12:00 trưa thứ Ba (120 RPS, sinh viên đặt phòng ào ạt), chế độ so <em>tuyệt đối</em> sẽ nhuộm đỏ rực cả biểu đồ dù code không hề đổi! Luôn so (a) cùng một khung giờ giữa nhánh canary (bản mới) và bản cũ đang chạy song song, hoặc (b) cùng giờ của hai ngày thường tương đương, và đọc <strong>cả hai</strong> góc nhìn: tỉ trọng phần trăm lẫn CPU tuyệt đối trên mỗi request.</p></div>

<h3>3. Grafana Pyroscope ở mức nối vào (và các công cụ tương tự): push, pull, eBPF và an toàn fail-open (Demo 3)</h3>

<p><strong>Grafana Pyroscope</strong> là cơ sở dữ liệu và giao diện profiling liên tục mã nguồn mở phổ biến nhất trong hệ sinh thái Grafana (đứng cạnh Prometheus cho chỉ số, Loki cho log, Tempo cho trace). Bên trong, Pyroscope lưu cây profile đã nén theo các nhãn giống Prometheus (<code>service_name</code>, <code>env</code>, <code>version</code>) và cho phép bạn truy vấn bất kỳ khung giờ nào hay so 2 bản deploy ngay trong màn hình <em>Explore Profiles</em> của Grafana.</p>

<p>Có <strong>ba cách</strong> đưa dữ liệu profile vào Grafana Pyroscope &mdash; chọn đúng kiểu ngay từ đầu sẽ đỡ tốn hàng giờ cấu hình:</p>

<table>
  <thead>
    <tr>
      <th>Kiểu thu thập</th>
      <th>Cách hoạt động</th>
      <th>Hợp nhất cho</th>
      <th>Đánh đổi</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Đẩy từ SDK / Agent (Push)</strong><br>(<code>@pyroscope/nodejs</code>, <code>pyroscope.jar</code>)</td>
      <td>SDK chạy trong tiến trình app, lấy mẫu CPU/wall/heap mỗi ~10&ndash;15 giây, nén rồi HTTP POST thẳng tới Pyroscope (hoặc Grafana Alloy).</td>
      <td><strong>Node.js (Express/Next.js)</strong> và <strong>Java/Spring Boot</strong> trên VPS hoặc Docker Compose &mdash; đầy đủ tên hàm JS/JVM, thời gian wall, cấp phát heap và tranh chấp khoá (lock).</td>
      <td>Phải gắn SDK hoặc cờ <code>-javaagent</code>; bắt buộc đặt timeout ngắn và cơ chế fail-open.</td>
    </tr>
    <tr>
      <td><strong>2. Kéo về (Pull qua Grafana Alloy)</strong><br>(<code>pyroscope.scrape</code>)</td>
      <td>App mở route nội bộ <code>/debug/pprof/*</code> trên cổng riêng; Grafana Alloy định kỳ gọi vào kéo profile (giống Prometheus kéo <code>/metrics</code>).</td>
      <td>Dịch vụ Go (có sẵn <code>net/http/pprof</code>) hoặc đội đã quen cơ chế kéo qua service discovery.</td>
      <td><strong>Rủi ro bảo mật lớn</strong> nếu lỡ để lộ cổng <code>/debug/pprof</code> ra ngoài Internet!</td>
    </tr>
    <tr>
      <td><strong>3. eBPF tầng máy chủ (Grafana Alloy)</strong><br>(<code>pyroscope.ebpf</code>)</td>
      <td>Alloy chạy ở tầng máy chủ Linux, dùng eBPF (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-10-3-perf-ebpf">Bài 10.3</a>) lấy mẫu CPU mọi container mà <strong>không sửa một dòng code app nào</strong>.</td>
      <td>Nhìn toàn máy gồm C/C++/Rust/Go/nginx/PostgreSQL + cụm Docker/Kubernetes nhiều dịch vụ (sẽ học kỹ hơn ở <a href="/courses/kubernetes">/courses/kubernetes</a>).</td>
      <td>Cần quyền root/privileged/<code>CAP_PERFMON</code> trên Linux; chủ yếu đo CPU (không có cấp phát heap JS/Java hay lock JVM nếu không gắn agent runtime).</td>
    </tr>
  </tbody>
</table>

<p><strong>Demo 3 &mdash; Bộ thu mini kiểu Pyroscope &amp; thử nghiệm cố tình giết máy thu (fail-open, đo thật):</strong> Do máy soạn không cài Docker hay binary Pyroscope, tệp <code>chay/perf-12-4-continuous/03-mini-pyroscope-push-collector.mjs</code> dựng <strong>đường ống push thật</strong> trên <code>127.0.0.1</code>: một máy thu mini kiểu Pyroscope (<code>127.0.0.1:19749</code>) nhận ngăn xếp gấp nén gzip qua <code>POST /ingest?name=labflow-api.cpu{env=prod,version=v1.4.2}</code>, nối với máy chủ API LabFlow (<code>127.0.0.1:19746</code>) liên tục đẩy các cửa sổ CPU profile V8. Sang <strong>Chặng B</strong>, ta cố tình <strong>tắt máy thu ngay giữa lúc API đang nhận tải</strong> để kiểm chứng luật sống còn số 1 của mọi agent giám sát: <strong>fail-open (hỏng theo hướng mở)</strong> &mdash; nếu Pyroscope sập hay khởi động lại, agent tự bỏ qua mẩu profile lỗi với timeout ngắn, tuyệt đối không làm API trả 5xx hay chậm thêm.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-12-4-continuous/03-mini-pyroscope-push-collector.mjs (đẩy dữ liệu kiểu fail-open)</span>
function pushToCollector(appLabel, fromSec, untilSec, foldedText) {
  return new Promise((resolve) =&gt; {
    const gz = zlib.gzipSync(Buffer.from(foldedText || &#39;idle 1&#39;, &#39;utf8&#39;));
    const pathUrl = &#96;/ingest?name=&#36;{encodeURIComponent(appLabel)}&amp;from=&#36;{fromSec}&amp;until=&#36;{untilSec}&amp;format=folded&#96;;
    const req = http.request(
      { host: &#39;127.0.0.1&#39;, port: COLLECTOR_PORT, path: pathUrl, method: &#39;POST&#39;, timeout: 300,
        headers: { &#39;Content-Type&#39;: &#39;text/plain&#39;, &#39;Content-Encoding&#39;: &#39;gzip&#39;, &#39;Content-Length&#39;: gz.length } },
      (res) =&gt; { res.resume(); res.on(&#39;end&#39;, () =&gt; resolve({ ok: res.statusCode === 200, dropped: false })); }
    );
    req.on(&#39;timeout&#39;, () =&gt; { req.destroy(); resolve({ ok: false, dropped: true, reason: &#39;timeout&#39; }); });
    req.on(&#39;error&#39;, (err) =&gt; resolve({ ok: false, dropped: true, reason: err.code || &#39;error&#39; }));
    req.write(gz);
    req.end();
  });
}</code></pre>

<p>Chạy Demo 3 trên máy bạn:</p>
<pre><code class="language-bash">node chay/perf-12-4-continuous/03-mini-pyroscope-push-collector.mjs</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1), một lần chạy &mdash; máy bạn sẽ khác:</p>
<div class="out">=== DEMO 3: MINI PYROSCOPE PUSH COLLECTOR &amp; FAIL-OPEN SAFETY ===
Host: darwin arm64 | Node v26.8.1
App: 127.0.0.1:19746 -&gt; Collector: 127.0.0.1:19749 | Label: labflow-api.cpu{env=prod,version=v1.4.2}

--- PHASE A: COLLECTOR UP (3 rolling windows ingested) ---
Window | UniqueStacks | Raw(B) | Gzip(B) | CompressRatio
-------+--------------+--------+---------+--------------
#1     |            6 |    551 |     263 |         2.10x
#2     |            3 |    204 |     169 |         1.21x
#3     |            5 |    354 |     207 |         1.71x

--- PHASE A vs PHASE B (COLLECTOR KILLED MID-TRAFFIC) ---
Collector State | Reqs | API Err% | p50(ms) | p95(ms) | p99(ms) | Profile Push Result
----------------+------+----------+---------+---------+---------+---------------------------
UP (healthy)    |  180 |     0.0% |    2.62 |    3.04 |    4.25 | 3/3 ingested
DOWN (killed)   |  120 |     0.0% |    2.66 |    3.31 |    3.34 | 2/2 dropped safely (ECONNREFUSED)

Storage estimate (at ~213 B/window gzip, 10s standard push interval = 8,640 windows/day): ~1.76 MB/day per instance (raw avg 370 B -&gt; gzip avg 213 B).</div>

<p>Hai con số thực chiến rút ra từ Demo 3: (1) chuỗi ngăn xếp gọi hàm lặp tiền tố rất nhiều nên nén gzip cực gọn &mdash; ngay cả với ứng dụng thật hàng chục route, dung lượng profile nén mỗi ngày cho 1 instance thường chỉ vài chục MB, nhỏ hơn nhiều so với log JSON chi tiết; (2) khi máy thu bị tắt giữa chừng, tỉ lệ lỗi API vẫn là <strong><code>0,0%</code></strong> còn <code>p50</code>/<code>p95</code> gần như đi ngang (<code>2,62 ms &rarr; 2,66 ms</code>, <code>3,04 ms &rarr; 3,31 ms</code>) vì lệnh gửi chạy bất đồng bộ, có timeout ngắn và bỏ qua lỗi an toàn (fail-open).</p>

<p><strong>Đoạn cấu hình nối vào thật cho Node.js, Spring Boot và Docker Compose:</strong> Dưới đây là cấu hình chuẩn để bạn dán thẳng vào dự án khi nối Grafana Pyroscope thật <em>(ba đoạn này không chạy trong bài &mdash; cần Docker và gói <code>@pyroscope/nodejs</code> / <code>pyroscope.jar</code>; hành vi đẩy cửa sổ cuốn chiếu nén gzip tương đương đã chạy thật ở Demo 3 phía trên)</em>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 1) Node.js / Express (src/profiling.mjs — import ĐẦU TIÊN ở dòng 1 của index.mjs!)</span>
<span class="tok-comment">// Cần: npm install @pyroscope/nodejs (không chạy trong bài)</span>
import Pyroscope from &#39;@pyroscope/nodejs&#39;;

if (process.env.PYROSCOPE_ENABLED === &#39;true&#39;) {
  Pyroscope.init({
    serverAddress: process.env.PYROSCOPE_SERVER_ADDRESS || &#39;http://pyroscope:4040&#39;,
    appName: &#39;labflow-api&#39;,
    tags: {
      env: process.env.NODE_ENV || &#39;production&#39;,
      version: process.env.GIT_SHA || &#39;unknown&#39;, <span class="tok-comment">// Nhãn then chốt để so Diff View trước/sau deploy!</span>
    },
    wall: { collectCpuTime: true },
    <span class="tok-comment">// Heap profiling được bật cùng Pyroscope.start() (mặc định: 512 KB / 64 frame)</span>
    heapSamplingIntervalBytes: 524288,
    heapStackDepth: 64,
  });
  Pyroscope.start();
}</code></pre>

<pre><code class="language-bash"><span class="tok-comment"># 2) Java / Spring Boot (dùng async-profiler bên dưới — không cần sửa code Java!)</span>
<span class="tok-comment"># Tải pyroscope.jar từ bản phát hành grafana/pyroscope-java (không chạy trong bài)</span>
PYROSCOPE_APPLICATION_NAME=labflow-spring &#92;
PYROSCOPE_SERVER_ADDRESS=http://pyroscope:4040 &#92;
PYROSCOPE_PROFILER_EVENT=cpu &#92;
PYROSCOPE_PROFILER_ALLOC=512k &#92;
PYROSCOPE_PROFILER_LOCK=10ms &#92;
PYROSCOPE_LABELS=&quot;env=prod,version=v1.4.2&quot; &#92;
java -javaagent:/opt/pyroscope.jar -jar /app/labflow.jar</code></pre>

<pre><code class="language-yaml"><span class="tok-comment"># 3) docker-compose.profiling.yml — Grafana Pyroscope + Grafana Alloy (eBPF) trên mạng nội bộ</span>
<span class="tok-comment"># Không chạy trong bài (cần Docker); CHỈ gắn cổng Pyroscope vào 127.0.0.1, KHÔNG mở 0.0.0.0!</span>
services:
  pyroscope:
    image: grafana/pyroscope:latest
    command: [&quot;server&quot;]
    ports:
      - &quot;127.0.0.1:4040:4040&quot;
    deploy:
      resources:
        limits:
          memory: 512M   <span class="tok-comment"># Sống còn trên VPS 6 GB như cuongthai.com để profiling không gây OOM!</span>
    networks:
      - internal-obs

  alloy:
    image: grafana/alloy:latest
    pid: &quot;host&quot;          <span class="tok-comment"># Cần để eBPF đọc ngăn xếp tiến trình xuyên các container</span>
    privileged: true     <span class="tok-comment"># Hoặc cấp quyền hẹp CAP_PERFMON + CAP_BPF + CAP_SYS_PTRACE</span>
    volumes:
      - ./alloy/config.alloy:/etc/alloy/config.alloy:ro
      - /var/run/docker.sock:/var/run/docker.sock:ro
    command: [&quot;run&quot;, &quot;/etc/alloy/config.alloy&quot;]
    networks:
      - internal-obs

networks:
  internal-obs:
    driver: bridge</code></pre>

<p><strong>Pyroscope và các công cụ tương tự &mdash; bảng chọn nhanh:</strong> Khi đi thực tập OJT, công ty có thể dùng công cụ khác cùng họ. Nắm bảng này giúp bạn đọc hiểu sơ đồ hạ tầng ngay ngày đầu đi làm:</p>

<table>
  <thead>
    <tr>
      <th>Công cụ</th>
      <th>Mô hình / Giấy phép</th>
      <th>Điểm mạnh</th>
      <th>Khi nào nên chọn</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Grafana Pyroscope</strong></td>
      <td>Mã nguồn mở (AGPLv3) + Grafana Cloud</td>
      <td>Tích hợp sẵn Grafana Explore Profiles, Diff View, có SDK Node/Java/Go/Python lẫn Alloy eBPF, nối trực tiếp với trace Tempo và chỉ số Prometheus.</td>
      <td>Đội đang dùng sẵn Grafana + Prometheus + Loki (như LabFlow / <code>cuongthai.com</code>).</td>
    </tr>
    <tr>
      <td><strong>Parca</strong> (Polar Signals)</td>
      <td>Mã nguồn mở (Apache-2.0) + Parca Cloud</td>
      <td>Thiết kế ưu tiên eBPF, chạy <code>parca-agent</code> dạng DaemonSet trên Kubernetes, lưu định dạng pprof, giao diện so sánh gọn.</td>
      <td>Đội dùng Kubernetes muốn eBPF thuần không sửa code cho Go/Rust/C++/JVM/Node và cần giấy phép Apache-2.0.</td>
    </tr>
    <tr>
      <td><strong>Google Cloud Profiler / Datadog Continuous Profiler</strong></td>
      <td>Dịch vụ quản lý sẵn (SaaS / Cloud)</td>
      <td>Không phải tự nuôi máy chủ lưu trữ; Datadog nối thẳng profile tới từng trace APM, từng endpoint và từng lần deploy.</td>
      <td>Đội chạy trên GCP hoặc đã mua Datadog, không muốn tự vận hành cụm lưu profile.</td>
    </tr>
    <tr>
      <td><strong>OpenTelemetry Profiling</strong></td>
      <td>Chuẩn mở (tín hiệu thứ 4 đang hoàn thiện của OTel)</td>
      <td>Chuẩn định dạng chung không lệ thuộc nhà cung cấp + <code>opentelemetry-ebpf-profiler</code> gom cả chỉ số, log, trace và profile về một collector.</td>
      <td>Theo dõi và áp dụng dần khi các SDK OTel Profiling ổn định để tránh bị khoá chặt vào một hãng.</td>
    </tr>
  </tbody>
</table>

<h3>4. Quyền riêng tư, rò rỉ bí mật và lực lượng nhãn trong dữ liệu profile (Demo 4)</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-4-luc-luong-nhan">Observability 4.4 &mdash; Lực lượng nhãn: cách bạn tự làm sập hệ thống theo dõi của mình</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-3-pii">Observability 7.3 &mdash; Dữ liệu cá nhân trong báo cáo lỗi</a>: vì sao nhãn không giới hạn làm nổ RAM hệ thống theo dõi và cách dữ liệu cá nhân (PII) lọt vào telemetry. Bây giờ ta áp đúng tư duy đó vào <strong>bốn lỗ hổng quyền riêng tư đặc thù của profiling liên tục</strong> (khía cạnh pháp lý bảo vệ dữ liệu cá nhân sẽ học kỹ ở <a href="/courses/privacy-data-law">/courses/privacy-data-law</a>).</p></div>

<p><strong>Liên tưởng đời thường &mdash; bảng thống kê quầy thu ngân vs ảnh X-quang ví tiền khách hàng:</strong> Một <em>sampling profile</em> CPU hoặc cấp phát bộ nhớ bình thường chỉ giống bảng thống kê quầy nào xếp hàng lâu nhất (tên hàm, đường dẫn tệp, số dòng, số byte cấp phát). Nó <strong>không</strong> ghi lại thứ nằm trong ví khách hàng (nội dung request, mật khẩu, số thẻ). Tuy vậy, lập trình viên vẫn hay làm lộ dữ liệu cá nhân và bí mật qua <strong>bốn kẽ hở rất thật</strong>:</p>

<ol>
  <li><strong>Nhầm giữa Sampling Allocation Profile (profile lấy mẫu cấp phát) và Full Heap Snapshot (ảnh chụp toàn bộ heap):</strong> Profiler lấy mẫu cấp phát liên tục (như V8 <code>HeapProfiler.startSampling</code> hay chế độ heap của Pyroscope) chỉ ghi <em>ngăn xếp lời gọi và số byte cấp phát</em>. Ngược lại, một bản <strong>Full Heap Snapshot</strong> (<code>v8.getHeapSnapshot()</code>, <a href="/courses/performance-load-testing/learn?lessonSlug=perf-6-5-bo-nho">Bài 6.5</a>) xuất nguyên xi <strong>mọi chuỗi và đối tượng đang sống trong RAM</strong> &mdash; gồm cả JWT dạng chữ rõ, email sinh viên, cookie phiên, mật khẩu DB và API key! Tuyệt đối không tự động đẩy full heap snapshot lên máy chủ profile dùng chung.</li>
  <li><strong>Nhét PII hoặc URL thô vào nhãn (labels/tags) của profile:</strong> Gắn <code>user_email</code>, <code>user_id</code>, <code>request_id</code> hoặc URL thô kiểu <code>/api/users/48219/bookings?token=abc</code> vào nhãn Pyroscope gây ra <strong>thảm hoạ kép</strong>: vừa làm lộ dữ liệu cá nhân ngay trong chỉ mục nhãn, vừa sinh ra hàng nghìn chuỗi nhãn độc nhất (<strong>high cardinality &mdash; lực lượng nhãn cao</strong>) dễ làm OOM sập luôn máy chủ Pyroscope.</li>
  <li><strong>Mã sinh động (<code>eval</code> / <code>new Function</code>) hoặc dữ liệu người dùng lọt vào nhãn tuỳ biến:</strong> Hàm biên dịch thông thường chỉ có tên tĩnh, nhưng nếu code dùng <code>new Function</code> hoặc gọi <code>Pyroscope.wrapWithLabels()</code> rồi truyền thẳng chuỗi người dùng nhập vào thì dữ liệu nhạy cảm vẫn chui vào profile.</li>
  <li><strong>Để hở cổng kéo <code>/debug/pprof</code> hoặc giao diện Pyroscope ra Internet:</strong> Ngay cả khi không dính PII người dùng, ngăn xếp lời gọi vẫn phơi bày kiến trúc nội bộ, đường dẫn mã nguồn, phiên bản thư viện &mdash; và cổng <code>/debug/pprof/profile</code> không có xác thực còn bị lợi dụng để ép máy chủ đốt CPU.</li>
</ol>

<p><strong>Demo 4 &mdash; Kiểm chứng thật rò rỉ bí mật trong RAM và bùng nổ lực lượng nhãn (đo thật):</strong> Tệp <code>chay/perf-12-4-continuous/04-profile-privacy-and-cardinality-audit.mjs</code> cấp phát 400 phiên đăng nhập giả lập trong RAM chứa 3 chuỗi dấu vết giả (<code>FAKE_JWT_…</code>, <code>FAKE_EMAIL_…</code>, <code>FAKE_API_KEY_…</code>), sau đó chụp cả <strong>V8 Sampling Heap Profile</strong> thật lẫn <strong>V8 Full Heap Snapshot</strong> thật rồi quét xem bí mật có lọt vào không. Sang Phần B, kịch bản so sánh gắn nhãn thô vs <strong>Danh sách cho phép (Allowlist) + Chuẩn hoá route</strong> trên 1.500 request.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-12-4-continuous/04-profile-privacy-and-cardinality-audit.mjs (bộ lọc allowlist cốt lõi)</span>
const ALLOWED_LABELS = new Set([&#39;env&#39;, &#39;service&#39;, &#39;version&#39;, &#39;route_group&#39;]);

function normalizeRoute(rawUrl) {
  const pathOnly = rawUrl.split(&#39;?&#39;)[0];
  return pathOnly
    .replace(/&#92;/&#92;d+(&#92;/|$)/g, &#39;/:id&#36;1&#39;)
    .replace(/&#92;/room-&#92;d+(&#92;/|$)/g, &#39;/room-:id&#36;1&#39;);
}

function buildSafeLabelKey(req) {
  const candidate = {
    env: req.env, service: req.service, version: req.version,
    route_group: normalizeRoute(req.rawRoute),
    user: req.userEmail,      <span class="tok-comment">// bị allowlist loại bỏ</span>
    requestId: req.requestId, <span class="tok-comment">// bị allowlist loại bỏ</span>
  };
  return Object.entries(candidate)
    .filter(([k]) =&gt; ALLOWED_LABELS.has(k))
    .map(([k, v]) =&gt; &#96;&#36;{k}=&#36;{v}&#96;)
    .join(&#39;,&#39;);
}</code></pre>

<p>Chạy Demo 4 ngay trên máy bạn (Node thuần, không mở cổng mạng):</p>
<pre><code class="language-bash">node chay/perf-12-4-continuous/04-profile-privacy-and-cardinality-audit.mjs</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1), một lần chạy &mdash; máy bạn sẽ khác:</p>
<div class="out">=== DEMO 4: PROFILE PRIVACY, SECRET LEAKAGE &amp; LABEL CARDINALITY AUDIT ===
Host: darwin arm64 | Node v26.8.1

--- PART A: V8 SAMPLING HEAP PROFILE VS FULL HEAP SNAPSHOT (3 fake secrets in RAM) ---
Artifact Type                 | Artifact Size | Secrets Found in Text | Safe for Continuous Prod?
------------------------------+---------------+-----------------------+--------------------------
V8 Sampling Heap Profile      |        1.9 KB |                   0/3 | YES (stack frames + sizes only)
V8 Full Heap Snapshot         |       5.15 MB |                   3/3 | NO! Plaintext RAM dump!
Leaked markers in full snapshot: FAKE_JWT_eyJhbGciOiJIUzI1NiJ9_DO_NOT_LEAK, FAKE_EMAIL_cuong.student@fptu.example, FAKE_API_KEY_sk_test_9988776655

--- PART B: PROFILE LABEL CARDINALITY &amp; PII SCRUBBING (1,500 requests) ---
Label Policy                  | Unique Series | Labels w/ Email/Token | Cardinality Status
------------------------------+---------------+-----------------------+--------------------------
BEFORE (raw email/URL/reqId)  |          1500 |                  1500 | EXPLOSION + PII LEAK
AFTER  (allowlist + norm)     |             3 |                     0 | BOUNDED &amp; CLEAN
Safe series emitted:
  - env=prod,service=labflow-api,version=v1.4.2,route_group=/api/labs/room-:id/schedule
  - env=prod,service=labflow-api,version=v1.4.2,route_group=/api/reports/export
  - env=prod,service=labflow-api,version=v1.4.2,route_group=/api/users/:id/bookings</div>

<p>Đặt Phần A và Phần B cạnh nhau để nhớ suốt sự nghiệp: <strong>V8 Sampling Heap Profile</strong> chỉ nặng <strong><code>1,9 KB</code></strong> với <strong><code>0/3</code> bí mật bị lộ</strong>, trong khi <strong>Full Heap Snapshot</strong> phình thành <strong><code>5,15 MB</code></strong> và in nguyên <strong><code>3/3</code> bí mật dạng chữ rõ</strong>! Còn ở Phần B, chỉ cần chuyển sang allowlist + chuẩn hoá mẫu đường dẫn, <code>1.500</code> chuỗi nhãn nổ tung lập tức gom gọn về đúng <strong><code>3</code></strong> chuỗi sạch, <strong><code>0</code></strong> rò rỉ PII.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; Gửi tệp <code>.heapsnapshot</code> production hoặc gắn <code>req.originalUrl</code> lên kênh Slack / máy chủ profile chung.</strong> Khi điều tra sự cố rò bộ nhớ khẩn cấp, nhiều dev chụp một bản <code>.heapsnapshot</code> trên production rồi gửi thẳng lên Slack, Jira hay Google Drive cho đồng đội mở xem. Như Demo 4 vừa chứng minh, tệp đó chứa nguyên văn JWT, email người dùng và API key đang nằm trong RAM. Hãy đối xử với full heap snapshot nghiêm ngặt ngang bản sao lưu CSDL production: mã hoá cục bộ, phân tích trên máy an toàn, xoá ngay sau khi xong việc, và dùng <em>sampling allocation profile</em> cho giám sát liên tục.</p></div>

<h3>5. Tình huống &ldquo;Nếu&hellip; thì sao?&rdquo;, sự cố thật và góc nhìn kẻ xấu</h3>

<ul>
  <li><strong>Nếu mình bật Pyroscope trên đúng một VPS 6 GB RAM (như <code>cuongthai.com</code>) mà quên giới hạn RAM và thời hạn lưu đĩa thì sao?</strong> Pyroscope lưu khối profile trên đĩa và giữ chỉ mục trong RAM. Nếu không đặt <code>memory: 512M</code> và thời hạn lưu ngắn (vd 7&ndash;14 ngày), một đợt nổ nhãn hoặc dữ liệu tích nhiều tháng có thể đẩy VPS về lại cảnh OOM <code>exit 137</code> hoặc làm cạn chung phân vùng đĩa của PostgreSQL (như sự cố ngày <code>18/08/2026</code> khi đĩa <code>cuongthai.com</code> tụt còn <code>1,8 GB</code>). Trên một VPS nhỏ, hãy chạy Pyroscope kèm giới hạn RAM chặt + giữ dữ liệu 7 ngày, hoặc đẩy profile ra ngoài (Grafana Cloud bản miễn phí / một VPS giám sát riêng).</li>
  <li><strong>Nếu lỗi chậm sau deploy nằm trong PostgreSQL hoặc thư viện native C++ chứ không nằm trong JavaScript thì sao?</strong> Profiler thuần JS (<code>@pyroscope/nodejs</code>) sẽ chỉ cho thấy thời gian chờ I/O hoặc một khung native mờ. Khi đó bạn kết hợp Pyroscope với <strong>eBPF</strong> (Grafana Alloy <code>pyroscope.ebpf</code>) để soi tầng native/kernel và dùng <code>pg_stat_statements</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-8-2-tim-cham">Bài 8.2</a>) cho thời gian SQL.</li>
  <li><strong>Nếu cú vọt CPU chỉ xảy ra đúng 45 giây lúc 00:00 mỗi đêm thì sao?</strong> Vì Pyroscope tự xả cửa sổ mỗi 10&ndash;15 giây, 45 giây đó đã được ghi gọn thành 3&ndash;4 mẩu profile sạch sẽ. Sáng hôm sau bạn chỉ việc phóng to khung <code>00:00&ndash;00:01</code>, thấy ngay job báo cáo đồng bộ hay vòng lặp cache-stampede và sửa triệt để mà không phải thức trắng chờ lỗi tái diễn.</li>
</ul>

<p><strong>Liên hệ sự cố thật trong ngành:</strong></p>
<ul>
  <li><strong>Lỗi thoái lui CPU ngay sau deploy (vd sự cố regex WAF của Cloudflare ngày 02/07/2019 &mdash; sẽ học kỹ ở <a href="/courses/incident-response">/courses/incident-response</a>):</strong> Chỉ một biểu thức chính quy lỗi trong bản cập nhật định kỳ đủ đẩy CPU toàn hệ thống lên 100%. Profiling CPU liên tục kết hợp flame graph vi sai biến câu hỏi &ldquo;vì sao CPU vọt ngay sau bản đẩy lúc 13:42?&rdquo; thành duy nhất một khung regex đỏ rực trong vài giây.</li>
  <li><strong>Bài học về giới hạn bộ thu và cơ chế fail-open (sự cố Cloudflare 18/11/2025 &mdash; bài postmortem chính thức gắn ở cuối bài):</strong> Ngày 18/11/2025, một thay đổi quyền CSDL ClickHouse khiến tệp feature của Bot Management phình gần gấp đôi, vượt giới hạn cấp phát trước 200 feature trong proxy lõi FL2 (Rust) và gây lỗi 5xx diện rộng. Bài học kiến trúc này áp trực tiếp cho đường ống telemetry/profile: <strong>coi dữ liệu thu thập như đầu vào cần kiểm trần nghiêm ngặt</strong> &mdash; đặt giới hạn kích thước và nhãn phía máy thu, đồng thời đảm bảo mọi sự cố của Pyroscope/Alloy đều hỏng theo hướng mở (fail-open) để không kéo sập luồng người dùng thật.</li>
</ul>

<p><strong>Góc nhìn kẻ xấu &mdash; lợi dụng cổng profiling bị để hở:</strong></p>
<p>Giả sử một lập trình viên bật chế độ kéo (<code>/debug/pprof/profile</code>, <code>/debug/pprof/heap</code>) hoặc chạy Grafana Pyroscope trên cổng <code>4040</code> không có mật khẩu rồi bind ra <code>0.0.0.0</code> trên VPS công khai (quên chặn bằng tường lửa/nginx). Kẻ tấn công quét IP sẽ có ngay hai vũ khí nguy hiểm:</p>
<ol>
  <li><strong>Do thám kiến trúc &amp; moi bí mật:</strong> gọi <code>/debug/pprof/cmdline</code>, <code>/debug/pprof/goroutine?debug=2</code> hay <code>/debug/pprof/heap</code> có thể làm lộ cờ khởi chạy, cấu trúc thư mục mã nguồn, phiên bản thư viện, thậm chí dữ liệu bộ nhớ nếu cấu hình sai.</li>
  <li><strong>Khuếch đại tấn công từ chối dịch vụ (DoS):</strong> bắn hàng chục request song song vào <code>GET /debug/pprof/profile?seconds=60</code> hoặc kích hoạt chụp heap ép máy chủ đốt CPU và dừng GC liên tục &mdash; chỉ cần một chiếc laptop cũng đủ làm đơ API (phòng thủ lưu lượng tấn công sẽ học kỹ ở <a href="/courses/ddos-protection">/courses/ddos-protection</a>).</li>
</ol>
<p><strong>Cách phòng thủ (4 nguyên tắc bắt buộc):</strong> (1) Luôn gắn Pyroscope (<code>4040</code>) và mọi route <code>/debug/pprof</code> vào <code>127.0.0.1</code> hoặc mạng nội bộ Docker/VPC &mdash; tuyệt đối không lộ qua Cloudflare hay nginx công khai; (2) bật phân quyền RBAC và đăng nhập SSO trên Grafana Explore Profiles để chỉ kỹ sư được phép mới xem được ngăn xếp mã nguồn; (3) dùng <strong>danh sách nhãn cho phép (allowlist)</strong> (<code>env</code>, <code>service</code>, <code>version</code>, <code>route_group</code> đã chuẩn hoá) và cắt sạch query string/PII trước khi gắn nhãn; (4) tắt hẳn các endpoint xuất full heap dump trên production.</p>

<h3>Ở công ty làm thế nào</h3>

<p>Ở các đội ngũ vận hành bài bản, profiling liên tục không phải đồ chơi chỉ bật lên khi cháy nhà &mdash; nó được gắn chặt vào quy trình phát hành và trực sự cố hằng ngày (nối thẳng sang văn hoá hiệu năng ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-5-van-hoa">Bài 12.5</a>):</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Cắm sẵn trong ảnh gốc hoặc sidecar</div><div class="lz-nsub">Đội nền tảng tích hợp sẵn <code>pyroscope.jar</code>, <code>@pyroscope/nodejs</code> hoặc DaemonSet Grafana Alloy eBPF vào mẫu dự án chuẩn, tự bơm nhãn <code>env</code>, <code>service</code>, <code>version</code> từ CI/CD.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">So Diff Flame Graph khi thả canary</div><div class="lz-nsub">Khi thả 5% lưu lượng vào bản mới <code>v1.4.1</code> song song 95% bản cũ <code>v1.4.0</code>, kỹ sư mở ngay Diff View trên Pyroscope. Thấy mảng đỏ mới đội &gt;10% CPU/request là dừng deploy trước khi 100% người dùng dính đòn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nối thẳng Trace sang Profile theo span</div><div class="lz-nsub">Gắn <code>span_id</code> của OpenTelemetry với profile Pyroscope để bấm vào một span chậm trên Grafana Tempo là mở ngay flame graph của đúng request chậm đó.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Dọn &ldquo;top 10 hàm đốt tiền&rdquo; hằng tháng</div><div class="lz-nsub">Mỗi tháng một lần, đội SRE trích 10 cao nguyên CPU rộng nhất toàn cụm, biến chỗ lãng phí lớn nhất (vd JSON thừa, log quá dày, regex trong vòng lặp) thành ticket tối ưu và hạ hoá đơn máy chủ có số đo rõ ràng.</div></div></div>
</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>[Intern / Fresher] Profiling theo yêu cầu (<code>node --cpu-prof</code>) khác gì continuous profiling (Grafana Pyroscope), và vì sao profiling liên tục chạy được trên production mà không làm sập web?</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Profiling theo yêu cầu phải tự tay bật khi đã biết có sự cố, nên rất dễ trượt các cú vọt ngắn lúc 3 giờ sáng. Continuous profiling chạy 24/7 bằng lấy mẫu thống kê tần suất thấp (khoảng 19&ndash;100 Hz) thay vì gắn mã đo vào từng lời gọi hàm, giữ chi phí CPU ở mức rất thấp và lưu thành từng cửa sổ nén để tua lại bất kỳ lúc nào.</li>
      <li><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> Vì sao 100 Hz không bỏ sót nút thắt quan trọng? &rarr; Vì trên cửa sổ 10 giây hay 5 phút ở production, hàm nào chiếm tỉ trọng CPU đáng kể (vd 20%) theo xác suất thống kê sẽ rơi vào khoảng 20% trong hàng nghìn mẫu; tần suất cao hơn chỉ cần cho thí nghiệm micro giây cục bộ.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Nói &ldquo;continuous profiling ghi lại mọi lần gọi hàm trên production&rdquo; (đó là instrumentation &mdash; Demo 1 đã đo làm <code>p95</code> chậm đi 2,41&times; và đốt +148% CPU!).</li>
    </ul>
  </li>
  <li><strong>[1&ndash;2 năm] Sau một đợt deploy, CPU production tăng vọt 40% nhưng tỉ lệ lỗi vẫn là 0%. Bạn khoanh đúng thủ phạm trong dưới 5 phút bằng cách nào?</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Trước tiên đối chiếu mốc deploy trên Grafana để xác nhận thời điểm CPU tăng trùng bản phát hành mới. Sau đó mở <em>Diff View</em> trên Grafana Pyroscope, chọn bản cũ bên trái (vd <code>v1.4.0</code>) và bản mới bên phải (<code>v1.4.1</code>) ở hai khung lưu lượng tương đương. Nhìn thẳng vào cao nguyên màu đỏ rộng nhất (self-time mới hoặc GC tăng), xác định xem do code ứng dụng hay tuần tự hoá/GC, tung bản vá mục tiêu rồi so diff lại để xác nhận dải đỏ chuyển sang màu xanh lam.</li>
      <li><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> Khi chọn khung giờ trái và phải có bẫy gì hay dính? &rarr; So giờ thấp điểm ban đêm với giờ cao điểm ban trưa ở chế độ tuyệt đối sẽ khiến cả biểu đồ đỏ rực dù code không đổi; tốt nhất là so canary với bản cũ cùng thời điểm hoặc chuẩn hoá theo RPS.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Đoán mò rồi sửa code hoặc khởi động lại container ngay mà không so sánh profile trước/sau deploy.</li>
    </ul>
  </li>
  <li><strong>[2&ndash;3 năm] Khi nào bạn chọn SDK chạy trong tiến trình (<code>@pyroscope/nodejs</code> / <code>pyroscope.jar</code>) và khi nào chọn eBPF ở tầng máy chủ (Grafana Alloy <code>pyroscope.ebpf</code>)?</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> eBPF không cần sửa code ứng dụng và nhìn xuyên mọi container native C/C++/Rust/Go lẫn tầng kernel trên máy chủ Linux, rất hợp để phủ CPU toàn cụm. Tuy nhiên eBPF đòi quyền đặc quyền Linux và chủ yếu thu ngăn xếp CPU; khi cần tên hàm JS/JVM rõ nét, thời gian chờ wall-clock, profile cấp phát bộ nhớ heap hoặc tranh chấp khoá JVM thì phải dùng SDK/agent runtime (<code>@pyroscope/nodejs</code> hoặc <code>pyroscope.jar</code> chạy <code>async-profiler</code>). Nhiều hệ thống lớn kết hợp cả hai.</li>
      <li><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> Nếu máy chủ Pyroscope chết giữa chừng thì SDK Node.js có kéo chết API không? &rarr; Không, vì agent được thiết kế fail-open với timeout ngắn và bộ đệm có trần; khi máy thu chết nó tự bỏ qua mẩu profile lỗi thay vì chặn event loop hay làm API trả 5xx (như Demo 3 đã kiểm chứng).</li>
      <li><em>Lỗi trả lời hay gặp:</em> Khẳng định eBPF tự động thu được đầy đủ heap allocation Node.js và lock contention Java mà không có giới hạn nào.</li>
    </ul>
  </li>
  <li><strong>[3+ năm / Senior] Đội bảo mật chặn không cho bật continuous profiling trên production vì sợ lộ dữ liệu cá nhân (PII) và token. Bạn thuyết phục và thiết kế kiểm soát kỹ thuật thế nào?</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Thứ nhất, phân tách rõ <strong>sampling CPU/allocation profile</strong> (chỉ chứa tên hàm, đường dẫn tệp và số mẫu/byte &mdash; không chứa giá trị chuỗi trong RAM) với <strong>full heap snapshot</strong> (chứa toàn bộ JWT/email dạng chữ rõ, cấm tự động thu trên prod). Thứ hai, áp <strong>allowlist nhãn</strong> cố định (<code>env</code>, <code>service</code>, <code>version</code>, <code>route_group</code> đã chuẩn hoá) để ID người dùng, email và query token không bao giờ lọt vào chỉ mục nhãn (vừa chống lộ PII vừa chống OOM do nổ lực lượng nhãn). Thứ ba, cô lập Pyroscope và <code>/debug/pprof</code> hoàn toàn trong mạng nội bộ, bọc RBAC/SSO và đặt thời hạn xoá ngắn (14&ndash;30 ngày).</li>
      <li><em>Câu hỏi đào sâu &ldquo;vì sao&rdquo;:</em> Nếu cổng <code>/debug/pprof</code> bị lộ ra Internet mà không có PII thì còn nguy hiểm không? &rarr; Vẫn rất nguy hiểm: nó phơi bày kiến trúc mã nội bộ và tạo lỗ hổng DoS khuếch đại CPU/GC khi kẻ xấu bắn nhiều request yêu cầu profile dài song song.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Trả lời chung chung &ldquo;profile không bao giờ có dữ liệu nhạy cảm&rdquo; mà bỏ quên rủi ro ở nhãn, mã sinh động, full heap dump và phân quyền mạng.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Đo hiệu ứng người quan sát (Demo 1):</strong> Chạy <code>node chay/perf-12-4-continuous/01-sampling-overhead-vs-instrumentation.mjs</code> trên máy bạn. Ghi lại chênh lệch <code>p95</code> và <code>CPU(ms)</code> giữa Chặng 2 (<code>per-call instrumentation</code>), Chặng 3 (<code>10 kHz</code>) và Chặng 4 (<code>100 Hz</code>). Sau đó thử sửa tạm <code>sampleIntervalUs</code> ở Chặng 4 từ <code>10000</code> (100 Hz) thành <code>50000</code> (20 Hz) rồi kiểm tra xem <code>scoreRoomCandidate</code> có còn đứng đầu bảng không.</li>
    <li><strong>Tái hiện và vá lỗi thoái lui sau deploy (Demo 2):</strong> Chạy <code>node chay/perf-12-4-continuous/02-continuous-diff-flamegraph-deploy.mjs</code>. Quan sát <code>normalizeTagSlowV141</code> và <code>(anonymous)</code> bật đèn <code>[RED REGRESSION]</code> ở <code>v1.4.0 &rarr; v1.4.1</code> rồi chuyển <code>[BLUE IMPROVED]</code> ở <code>v1.4.1 &rarr; v1.4.2</code>. Thử thêm bản <code>v1.4.3</code> chỉ dùng <code>structuredClone(items)</code> mà không tạo RegExp để đo xem phần lớn lỗi chậm đến từ clone hay từ biên dịch RegExp.</li>
    <li><strong>Kiểm chứng an toàn fail-open (Demo 3):</strong> Chạy <code>node chay/perf-12-4-continuous/03-mini-pyroscope-push-collector.mjs</code> và xác nhận Chặng B (tắt máy thu giữa chừng) vẫn giữ <code>0.0%</code> lỗi API trong khi bỏ qua an toàn các mẩu profile lỗi với <code>ECONNREFUSED</code>.</li>
    <li><strong>Kiểm toán quyền riêng tư &amp; lực lượng nhãn (Demo 4):</strong> Chạy <code>node chay/perf-12-4-continuous/04-profile-privacy-and-cardinality-audit.mjs</code>. Thêm route giả thứ 4 là <code>/api/payments/tx-987654/receipt?cardLast4=4242</code> vào mảng <code>sampleRequests</code>, cập nhật <code>normalizeRoute()</code> để gom về <code>/api/payments/tx-:id/receipt</code>, rồi chạy lại để xác nhận <code>Labels w/ Email/Token = 0</code> và tổng số chuỗi nhãn sạch bằng <code>4</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả 4 kịch bản chạy ra mã thoát <code>0</code>, bạn giải thích gọn trong một câu vì sao <code>100 Hz</code> thắng cả gắn đo từng hàm lẫn <code>10 kHz</code>, đo được bảng vi sai <code>v1.4.0 &rarr; v1.4.1 &rarr; v1.4.2</code>, và Demo 4 in ra <code>0/3</code> bí mật bị lộ ở Sampling Heap Profile cùng đúng <code>4</code> chuỗi nhãn sạch sau khi bạn thêm route mới. Bạn sẽ đưa quy trình này vào mốc dự án ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-6-lab">Bài 12.6</a>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Continuous profiling (profiling liên tục)</span><span class="v">Chạy bộ lấy mẫu chi phí thấp 24/7 trên production để ghi cuốn chiếu profile CPU/bộ nhớ, giúp xem lại hoặc so sánh bất kỳ thời điểm nào.</span></div>
  <div class="kv"><span class="k">Statistical sampling (lấy mẫu thống kê)</span><span class="v">Định kỳ chụp ảnh ngăn xếp lời gọi (vd 19&ndash;100 Hz) để hàm nóng xuất hiện theo đúng tỉ lệ thời gian mà không phải gắn mã đo vào từng lời gọi.</span></div>
  <div class="kv"><span class="k">Instrumentation (gắn mã đo trực tiếp)</span><span class="v">Chèn lệnh đo thời gian quanh từng lời gọi hàm; rất chi tiết nhưng gây thuế CPU và độ trễ nặng nề trên vòng lặp nóng.</span></div>
  <div class="kv"><span class="k">Differential flame graph (flame graph vi sai)</span><span class="v">Flame graph so sánh hai bản phát hành hoặc hai khung giờ, trong đó màu đỏ báo chỗ chậm thêm (thoái lui) và màu xanh lam báo chỗ nhanh hơn.</span></div>
  <div class="kv"><span class="k">Grafana Pyroscope</span><span class="v">Hệ thống lưu trữ và xem profiling liên tục mã nguồn mở hỗ trợ đẩy từ SDK, kéo qua scrape và thu eBPF bằng Grafana Alloy.</span></div>
  <div class="kv"><span class="k">Fail-open (hỏng theo hướng mở)</span><span class="v">Nguyên tắc thiết kế agent: khi máy thu profile sập hoặc quá giờ, agent tự bỏ qua dữ liệu đo một cách im lặng để không ảnh hưởng tới lưu lượng người dùng thật.</span></div>
  <div class="kv"><span class="k">Sampling allocation profile (profile lấy mẫu cấp phát)</span><span class="v">Profile bộ nhớ chi phí thấp chỉ ghi ngăn xếp nào cấp phát bao nhiêu byte (không chứa giá trị chuỗi RAM), khác với full heap snapshot vốn phơi bày bí mật dạng chữ rõ.</span></div>
  <div class="kv"><span class="k">Label cardinality (lực lượng nhãn)</span><span class="v">Tổng số tổ hợp giá trị nhãn độc nhất; nhét user ID, email hay URL thô vào nhãn profile vừa làm nổ RAM máy thu vừa làm rò rỉ PII.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Camera hành trình cho production:</strong> Continuous profiling hoàn thiện trụ cột thứ 4 của observability bên cạnh chỉ số, log và trace, giúp bạn mổ xẻ cú vọt CPU lúc 03:00 sáng mà không cần tự tái hiện lại sự cố.</li>
  <li><strong>Lấy mẫu thống kê tần suất thấp là chìa khoá:</strong> Demo 1 chứng minh gắn đo từng lời gọi làm <code>p95</code> chậm <code>2,41&times;</code> (<code>+148,3%</code> CPU) và <code>10 kHz</code> tốn <code>+56,5%</code> CPU, còn <code>100 Hz</code> giảm dung lượng <code>20,9&times;</code>, ít nhiễu mà vẫn chỉ trúng hàm nóng nhất.</li>
  <li><strong>Diff View rút thời gian tìm lỗi sau deploy xuống vài phút:</strong> Gắn nhãn <code>version</code>/<code>git_sha</code> giúp chồng bản cũ và bản mới để lỗi đốt CPU âm thầm trả HTTP 200 (<code>v1.4.1</code>, <code>p95</code> chậm <code>3,88&times;</code>) hiện đỏ rực và bản vá (<code>v1.4.2</code>) chuyển xanh lam.</li>
  <li><strong>Nối Pyroscope theo nguyên tắc fail-open và có trần tài nguyên:</strong> Chọn SDK đẩy (<code>@pyroscope/nodejs</code>, <code>pyroscope.jar</code>) khi cần đủ CPU + heap + lock của JS/JVM, hoặc Grafana Alloy eBPF khi muốn soi CPU toàn máy không sửa code; luôn giới hạn RAM container, timeout ngắn và chỉ bind <code>127.0.0.1</code>.</li>
  <li><strong>Khoá chặt quyền riêng tư và lực lượng nhãn:</strong> Không tự động chụp full heap snapshot (Demo 4 lộ <code>3/3</code> bí mật dạng chữ rõ vs <code>0/3</code> ở sampling heap profile), chỉ dùng allowlist nhãn có trần, chuẩn hoá route và không bao giờ mở <code>/debug/pprof</code> ra Internet.</li>
  <li><strong>Bài tiếp theo:</strong> Ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-5-van-hoa">Bài 12.5</a>, ta ghép các công cụ này thành văn hoá hiệu năng bền vững với người phụ trách SLO, ngân sách hiệu năng và postmortem cho sự chậm.</li>
</ul>

<a class="link-card" href="https://www.brendangregg.com/flamegraphs.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg &mdash; Flame Graphs &amp; Differential Flame Graphs</span><span class="lc-sub">Tài liệu gốc về flame graph, flame graph vi sai đỏ/xanh và quy trình gấp ngăn xếp.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/en/learn/getting-started/profiling" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official Guide &mdash; Profiling Node.js applications</span><span class="lc-sub">Tài liệu chính thức về profiling CPU trên V8, nền tảng của các agent profiling liên tục cho Node.js.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/328" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">OpenJDK JEP 328 &mdash; Flight Recorder (JFR)</span><span class="lc-sub">Mục tiêu thiết kế profiling liên tục chi phí thấp tích hợp sẵn trong JVM cho hệ thống Spring Boot/Java.</span></span>
</a>
<a class="link-card" href="https://github.com/async-profiler/async-profiler" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">async-profiler &mdash; Low-overhead JVM Sampling Profiler</span><span class="lc-sub">Lõi lấy mẫu đứng sau Java agent của Grafana Pyroscope (<code>pyroscope.jar</code>) cho CPU, cấp phát bộ nhớ và tranh chấp khoá.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book &mdash; Monitoring Distributed Systems</span><span class="lc-sub">Cách kết nối bốn tín hiệu vàng ở tầng cao với điều tra chuyên sâu bằng profiling và tracing.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Postmortem &mdash; Sự cố 18/11/2025</span><span class="lc-sub">Bài học thực chiến về việc đặt giới hạn trần cho dữ liệu sinh nội bộ/telemetry và đảm bảo fail-open.</span></span>
</a>
</div>
`,
    },
    {
      title: "12.5 — Performance culture: budgets, owners and postmortems for slowness|||12.5 — Văn hoá hiệu năng: ngân sách, người phụ trách và postmortem cho sự chậm",
      slug: "perf-12-5-van-hoa",
      type: "LESSON",
      isFreePreview: true,
      description: "Biến kỹ thuật đo tải và tối ưu thành văn hoá bền vững: gắn SLO độ trễ và người phụ trách cho từng endpoint, coi sự cố chậm là sự cố thật với postmortem không đổ lỗi, lập báo cáo hiệu năng 1 trang hằng tháng, và tránh tối ưu sớm bằng phép đo Định luật Amdahl.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 &middot; Lesson 12.5 &middot; Capacity planning and preventing regressions</span>
<h2>Performance culture: budgets, owners, and postmortems for slowness</h2>
<p class="lead">You can know how to run open-model k6 tests, read flame graphs, tune PostgreSQL pools, and wire CI regression gates &mdash; and still watch your application quietly decay into a sluggish mess six months later. Why? Because <strong>performance is never a one-time sprint; it is a team habit</strong>. Without a named owner per endpoint, slowness becomes everybody&rsquo;s complaint and nobody&rsquo;s job. Without treating slowness as a real incident, users abandon pages while 5xx dashboards glow green. In this lesson, you will build a working <strong>Endpoint SLO &amp; Owner Catalog</strong> with per-stage latency budgets, prove live why <strong>grey failures (HTTP 200 but painfully slow)</strong> slip past 5xx-only monitors and generate a structured <strong>Performance Postmortem</strong>, automate a <strong>1-page Monthly Performance Review</strong> backed by SQLite telemetry, and verify <strong>Amdahl&rsquo;s Law</strong> on a live 120,000-row database so you know exactly how to avoid <strong>premature optimization</strong> without excusing sloppy code.</p>

<h3>1. Every critical endpoint needs a latency SLO, a budget, and a named owner (Demo 1)</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability &amp; Monitoring 9.3 &mdash; SLOs, error budgets, and burn rate</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">System Design 1.4 &mdash; SLOs, error budgets, and designing for failure</a>: you already know the SLI/SLO/SLA definitions, the 30-day availability budget table (99.9% = 43.2 minutes), and multi-window burn-rate alerting for 5xx errors. We do <strong>not</strong> repeat availability math here &mdash; this lesson extends SLOs to <strong>per-endpoint latency budgets</strong>, <strong>stage-level attribution</strong>, and <strong>explicit team ownership</strong> so every slowness alert lands on one accountable desk.</p></div>

<p><strong>Everyday analogy &mdash; a busy restaurant kitchen with station chefs:</strong> Imagine a restaurant that serves bottled water, pho bowls, and family hotpots. If the manager hangs a single sign reading <em>&ldquo;Every item under 2 minutes, whole kitchen responsible,&rdquo;</em> two disasters happen at lunch rush: the hotpot station permanently triggers false alarms because a hotpot physically takes 15 minutes, while nobody steps up when pho bowls slow down to 25 minutes because &ldquo;the whole kitchen&rdquo; means <em>nobody in particular</em>. Well-run kitchens assign a <strong>service-time promise per dish tier</strong> and a <strong>named station lead</strong> for each counter.</p>

<p>Production APIs follow the exact same rule. Setting one global latency threshold (such as &ldquo;all endpoints must stay under 100 ms&rdquo;) simultaneously creates alert fatigue on legitimately heavy endpoints (CSV exports, PDF generation) and hides catastrophic slowdowns on hot user-facing endpoints (room search, booking writes). Instead, teams maintain a version-controlled <strong>Endpoint SLO Catalog</strong>:</p>

<table>
  <thead>
    <tr>
      <th>Endpoint (LabFlow)</th>
      <th>Tier</th>
      <th>Owner</th>
      <th>p95 Budget (<code>p95BudgetMs</code>)</th>
      <th>Good-Request SLO (<code>sloThresholdMs</code>)</th>
      <th>Why this tier?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>POST /api/bookings</code></td>
      <td>Tier-0 (Critical write)</td>
      <td><code>@team-booking</code></td>
      <td>&le; 40 ms (demo) / &le; 200 ms (prod)</td>
      <td>99.5% &le; 50 ms (demo) / &le; 350 ms (prod)</td>
      <td>Core business action; contention during 07:00 registration directly blocks students.</td>
    </tr>
    <tr>
      <td><code>GET /api/rooms</code></td>
      <td>Tier-1 (Hot read)</td>
      <td><code>@team-catalog</code></td>
      <td>&le; 25 ms (demo) / &le; 100 ms (prod)</td>
      <td>99.0% &le; 40 ms (demo) / &le; 200 ms (prod)</td>
      <td>Landing screen read on every visit; cacheable and expected to feel instant.</td>
    </tr>
    <tr>
      <td><code>GET /api/search</code></td>
      <td>Tier-1 (Interactive read)</td>
      <td><code>@team-catalog</code></td>
      <td>&le; 60 ms (demo) / &le; 250 ms (prod)</td>
      <td>98.0% &le; 90 ms (demo) / &le; 450 ms (prod)</td>
      <td>Filtered queries with higher variance; still interactive while typing.</td>
    </tr>
    <tr>
      <td><code>GET /api/admin/export-csv</code></td>
      <td>Tier-2 (Heavy back-office)</td>
      <td><code>@team-ops</code></td>
      <td>&le; 250 ms (demo) / &le; 3,000 ms (prod)</td>
      <td>95.0% &le; 250 ms (demo) / &le; 3,000 ms (prod)</td>
      <td>Low-volume admin report; intentionally slower so it must not wake on-call at 25 ms.</td>
    </tr>
  </tbody>
</table>

<p>Notice why we keep <code>p95BudgetMs</code> separate from <code>sloThresholdMs</code>: by definition, <code>p95</code> allows up to <strong>5%</strong> of requests above that mark. If you mistakenly counted <code>r.ms &gt; p95BudgetMs</code> against a <code>99.5%</code> good-request SLO (0.5% error budget), a completely healthy endpoint with <code>p95 = 38 ms</code> and 4% of requests at <code>42 ms</code> would be falsely flagged <code>BREACHED</code> at an <code>8&times;</code> burn rate. Instead, pair a <code>99.5%</code> (or <code>99.0%</code> / <code>98.0%</code>) good-request SLO with a stricter tail threshold (<code>sloThresholdMs</code>, matching <code>p99.5</code> / <code>p99</code> / <code>p98</code>) &mdash; or set <code>goodReqSlo = 0.95</code> when measuring directly at the <code>p95</code> boundary (as in Tier-2 above).</p>

<p>Once an endpoint has a total latency budget, split it into a <strong>stage-level latency budget</strong> across the request path. When <code>p95</code> crosses the line, stage attribution tells the owner <em>which layer overspent its allowance</em> instead of starting a finger-pointing thread between frontend, backend, and DBA:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Edge &amp; TLS (Cloudflare + nginx)</span><span class="lz-v">Budget slice: ~15&ndash;25% of user-visible RTT. Tracked via TTFB and nginx upstream timings. Owned by Infra / Platform.</span></div>
  <div class="lz-layer"><span class="lz-k">Auth &amp; Middleware (Node.js / Spring)</span><span class="lz-v">Budget slice: ~10% (JWT verify, rate-limit check, input validation). Must stay non-blocking on the event loop.</span></div>
  <div class="lz-layer"><span class="lz-k">Database &amp; Cache (PostgreSQL / Redis)</span><span class="lz-v">Budget slice: ~55&ndash;65% (pool wait + query execution). Owned by the endpoint&rsquo;s feature team, audited via <code>pg_stat_statements</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Serialization &amp; Response</span><span class="lz-v">Budget slice: ~10&ndash;15% (JSON encoding, payload size cap, compression). Checked by CI microbenchmarks (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">Lesson 12.3</a>).</span></div>
</div>

<p><strong>Demo 1 &mdash; Endpoint SLO Catalog, stage attribution, and automatic owner routing (before/after live measurement):</strong> In <code>chay/perf-12-5-van-hoa/01-endpoint-slo-owner-gate.mjs</code>, we run a real Node.js HTTP server on <code>127.0.0.1:19745</code> serving all four LabFlow endpoints under an <strong>open-model</strong> load of <code>80 RPS</code> (45% rooms, 30% bookings, 20% search, 5% CSV export). Each response emits real per-stage timings (<code>x-stage-auth</code>, <code>x-stage-db</code>, <code>x-stage-ser</code>). In Phase 1 (BEFORE), <code>POST /api/bookings</code> performs an unindexed scan across 25,000 bookings; in Phase 2 (AFTER), <code>@team-booking</code> replaces it with an <code>O(1)</code> index lookup and re-measures under identical load.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-12-5-van-hoa/01-endpoint-slo-owner-gate.mjs (separate p95BudgetMs vs sloThresholdMs)</span>
const SLO_CATALOG = [
  { key: &#39;GET /api/rooms&#39;, tier: &#39;Tier-1&#39;, owner: &#39;@team-catalog&#39;, p95BudgetMs: 25, sloThresholdMs: 40, goodReqSlo: 0.99 },
  { key: &#39;POST /api/bookings&#39;, tier: &#39;Tier-0&#39;, owner: &#39;@team-booking&#39;, p95BudgetMs: 40, sloThresholdMs: 50, goodReqSlo: 0.995 },
  { key: &#39;GET /api/search&#39;, tier: &#39;Tier-1&#39;, owner: &#39;@team-catalog&#39;, p95BudgetMs: 60, sloThresholdMs: 90, goodReqSlo: 0.98 },
  { key: &#39;GET /api/admin/export-csv&#39;, tier: &#39;Tier-2&#39;, owner: &#39;@team-ops&#39;, p95BudgetMs: 250, sloThresholdMs: 250, goodReqSlo: 0.95 },
];

const bad = rows.filter((r) =&gt; r.status !== 200 || r.ms &gt; ep.sloThresholdMs).length;
const badRate = rows.length ? bad / rows.length : 0;
const errorBudget = 1 - ep.goodReqSlo;
const burnRate = badRate / errorBudget;
const pass = p95 &lt;= ep.p95BudgetMs &amp;&amp; badRate &lt;= errorBudget;</code></pre>

<p>Run Demo 1 on your own machine (Node 22+, zero npm packages):</p>
<pre><code class="language-bash">node chay/perf-12-5-van-hoa/01-endpoint-slo-owner-gate.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, single run &mdash; numbers on your machine will differ):</p>
<div class="out">=== DEMO 1: ENDPOINT SLO CATALOG, LATENCY BUDGETS &amp; OWNER ROUTING ===
Host: darwin arm64 | Node v26.8.1 | Server: http://127.0.0.1:19745

--- PHASE 1 (BEFORE): POST /api/bookings has unindexed full scan (Open model: 80 RPS, 176 requests) ---
Endpoint                  | Tier   | Owner         | Req | p95(ms) | p95Bud | SLO(ms) |  Bad%  | BurnRate | Status
--------------------------+--------+---------------+-----+---------+--------+---------+--------+----------+---------
GET /api/rooms            | Tier-1 | @team-catalog |  81 |     6.5 |   25ms |  &lt;=40ms |   0.0% |     0.0x | PASS
POST /api/bookings        | Tier-0 | @team-booking |  54 |    59.5 |   40ms |  &lt;=50ms | 100.0% |   200.0x | BREACHED
GET /api/search           | Tier-1 | @team-catalog |  33 |    14.7 |   60ms |  &lt;=90ms |   0.0% |     0.0x | PASS
GET /api/admin/export-csv | Tier-2 | @team-ops     |   8 |    94.5 |  250ms | &lt;=250ms |   0.0% |     0.0x | PASS
Auto-routing -&gt; Page @team-booking [Tier-0]: POST /api/bookings p95=59.5ms &gt; 40ms, burn=200.0x (&gt; 50ms)
  Stage p95 attribution: auth=0.6ms (budget 4ms), db=58.4ms (budget 28ms -&gt; OVER), serialize=0.0ms (budget 8ms)

--- PHASE 2 (AFTER): @team-booking replaced full scan with O(1) index (Open model: 80 RPS, 176 requests) ---
Endpoint                  | Tier   | Owner         | Req | p95(ms) | p95Bud | SLO(ms) |  Bad%  | BurnRate | Status
--------------------------+--------+---------------+-----+---------+--------+---------+--------+----------+---------
GET /api/rooms            | Tier-1 | @team-catalog |  81 |     6.4 |   25ms |  &lt;=40ms |   0.0% |     0.0x | PASS
POST /api/bookings        | Tier-0 | @team-booking |  54 |     8.9 |   40ms |  &lt;=50ms |   0.0% |     0.0x | PASS
GET /api/search           | Tier-1 | @team-catalog |  33 |    15.0 |   60ms |  &lt;=90ms |   0.0% |     0.0x | PASS
GET /api/admin/export-csv | Tier-2 | @team-ops     |   8 |    93.2 |  250ms | &lt;=250ms |   0.0% |     0.0x | PASS
Auto-routing: 0 SLO breaches — all owners green.</div>

<p>Look closely at two details in that output:</p>
<ul>
  <li><strong>Tier separation kills alert fatigue:</strong> In Phase 1, <code>GET /api/admin/export-csv</code> ran at <code>p95 = 94.5 ms</code> &mdash; noticeably slower than <code>POST /api/bookings</code> (<code>59.5 ms</code>) &mdash; yet stayed <strong><code>PASS</code></strong> because its Tier-2 budget is <code>250 ms</code>. Meanwhile, <code>POST /api/bookings</code> breached both its <code>40 ms</code> <code>p95</code> budget and its <code>&le; 50 ms</code> (99.5%) SLO at a <strong><code>200.0x</code></strong> burn rate, routing directly to <code>@team-booking</code> with per-stage <code>p95</code> proof that <code>db = 58.4 ms</code> dynamically crossed its <code>28 ms</code> sub-budget.</li>
  <li><strong>Measure before, fix once, measure after:</strong> Replacing the unindexed scan with an <code>O(1)</code> index dropped <code>POST /api/bookings</code> <code>p95</code> from <strong><code>59.5 ms</code> to <code>8.9 ms</code></strong> (<strong>6.7&times;</strong> faster) with zero changes to any other endpoint.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; writing <code>owner: @backend-all</code> or enforcing one global latency threshold.</strong> When an alert pings a 15-person group channel with no single accountable owner, everyone assumes someone else is looking (the bystander effect). And when you apply a single <code>p95 &lt; 100 ms</code> rule to every route, heavy back-office reports drown the channel in false positives until the whole team mutes alerts. Always assign <strong>one owning team or role per endpoint group</strong> (matching GitHub <code>CODEOWNERS</code>) and <strong>separate budgets by tier</strong>.</p></div>

<h3>2. Slowness is an incident too &mdash; detecting grey failures and writing Performance Postmortems (Demo 2)</h3>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-4-postmortem">Agile Teamwork 5.4 &mdash; Postmortem reports</a> and <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-11-3-postmortem-nho">Debugging Methodically 11.3 &mdash; Mini postmortems</a>: you already know the basics of blameless language, timelines, 5 Whys, and action items for bugs. You will learn full on-call incident command, SEV1&ndash;SEV4 triage matrices, and formal postmortem review meetings in <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>. Here we focus specifically on <strong>why slowness incidents slip past traditional error alerts</strong> and <strong>what a Performance Postmortem must capture that a regular bug postmortem misses</strong>.</p></div>

<p><strong>Everyday analogy &mdash; a supermarket with open doors and a two-hour checkout line:</strong> A store that locks its doors is an obvious outage (HTTP 500/502). A store that keeps the doors wide open while only one cash register works slowly &mdash; forcing every shopper to wait two hours &mdash; never puts up a &ldquo;Closed&rdquo; sign, yet shoppers drop their baskets and walk out just the same. In production engineering, this is called a <strong>grey failure</strong> (or <em>brownout</em>): the server keeps returning <code>HTTP 200 OK</code>, health checks still pass, yet tail latency climbs past user patience and proxy timeouts. As SRE teams often summarize: <strong>&ldquo;Slow is the new down.&rdquo;</strong></p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1 &middot; Detect</span><span class="lz-t">Latency burn-rate alert</span><span class="lz-d">Fire on ratio of requests exceeding SLO ms, not just 5xx &mdash; catches grey failure before users flood support.</span></div>
  <div class="lz-step"><span class="lz-k">2 &middot; Declare &amp; Mitigate</span><span class="lz-t">Treat as SEV incident</span><span class="lz-d">Rollback deploy, toggle feature flag, or shed Tier-2 load first; preserve a 30-second profile/SQL snapshot before restarting.</span></div>
  <div class="lz-step"><span class="lz-k">3 &middot; Blameless Postmortem</span><span class="lz-t">Capture perf evidence</span><span class="lz-d">Record p50/p95/p99, RPS, USE/RED saturation, flame graph or EXPLAIN, and budget burned &mdash; focus on system gaps, not people.</span></div>
  <div class="lz-step"><span class="lz-k">4 &middot; Lock the Fix</span><span class="lz-t">Add CI regression guard</span><span class="lz-d">Turn the root cause into a permanent CI benchmark/threshold (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">Lesson 12.3</a>) or lint rule so it cannot return.</span></div>
</div>

<p><strong>Demo 2 &mdash; Proving why 5xx-only monitors stay blind during a slowness incident (live measurement):</strong> In <code>chay/perf-12-5-van-hoa/02-slowness-incident-detector.mjs</code>, we run an HTTP server on <code>127.0.0.1:19746</code> that <strong>never returns HTTP 500</strong> &mdash; it always answers <code>200 OK</code>. Across four consecutive open-model windows at <code>40 RPS</code>, we simulate a normal baseline, a bad deploy introducing slow DB scans (<code>~95 ms</code>), a lock pile-up pushing responses past the client/proxy timeout (<code>110 ms</code>, mirroring how a reverse proxy or Cloudflare cuts slow connections), and a mitigation rollback back to <code>~10 ms</code>. Watch the <code>5xx-Monitor</code> column versus the <code>Latency-SLO</code> column:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-12-5-van-hoa/02-slowness-incident-detector.mjs (comparing 5xx alert vs Latency-SLO burn rate)</span>
const rate5xx = err5xx / rows.length;
const rateTimeout = timeouts / rows.length;
const rateBad = badLatency / rows.length;
const burnRate = rateBad / (1 - GOOD_REQ_SLO); <span class="tok-comment">// SLO = 99.0% &lt;= 40ms (p99 &lt;= 40ms) -&gt; budget = 1.0%</span>

const legacy5xxAlert = rate5xx &gt; 0.01 ? &#39;FIRING&#39; : &#39;GREEN&#39;;
const latencySloAlert = burnRate &gt;= 14.4 ? &#39;SEV2-PAGE&#39; : burnRate &gt;= 2 ? &#39;TICKET&#39; : &#39;GREEN&#39;;</code></pre>

<p>Where does the number <code>14.4</code> come from? <strong><code>14.4&times;</code></strong> is the standard Google SRE fast-burn paging threshold: burning <strong>2% of a 30-day (720-hour) error budget in 1 hour</strong> (<code>720 &times; 0.02 = 14.4</code>), while <code>2&times;</code> opens a lower-urgency ticket. In this lab we compress each window to <code>1.8 s</code> so the demo finishes in seconds; in production you pair a long window with a short confirmation window (e.g. 1h + 5m) to avoid transient noise, as covered in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Lesson 9.3</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">System Design 1.4</a>.</p>

<p>Run Demo 2 on your machine:</p>
<pre><code class="language-bash">node chay/perf-12-5-van-hoa/02-slowness-incident-detector.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, single run &mdash; numbers on your machine will differ):</p>
<div class="out">=== DEMO 2: GREY FAILURE (SLOWNESS INCIDENT) vs 5xx-ONLY MONITORING ===
Host: darwin arm64 | Node v26.8.1 | Server: http://127.0.0.1:19746
SLO: 99.0% requests &lt;= 40ms (budget = 1.0%) | Client/Proxy Timeout: 110ms

Window               |   p50   |   p95   |   p99   |  5xx% | Timeout% | BurnRate | 5xx-Monitor | Latency-SLO
---------------------+---------+---------+---------+-------+----------+----------+-------------+------------
T+00s..02s Normal    |  12.4ms |  14.5ms |  15.1ms |  0.0% |     0.0% |     0.0x | GREEN       | GREEN
T+02s..04s BadDeploy |  98.8ms | 101.1ms | 101.3ms |  0.0% |     0.0% |   100.0x | GREEN       | SEV2-PAGE
T+04s..06s LockPile  | 110.8ms | 111.6ms | 112.2ms |  0.0% |   100.0% |   100.0x | GREEN       | SEV2-PAGE
T+06s..08s Mitigated |  13.8ms |  16.7ms |  17.1ms |  0.0% |     0.0% |     0.0x | GREEN       | GREEN

--- AUTO-GENERATED PERFORMANCE POSTMORTEM TIMELINE SUMMARY ---
Incident detected by 5xx-only monitor  : NO (stayed GREEN across all 4 windows)
Incident detected by Latency-SLO alert : YES (T+02s..04s BadDeploy -&gt; SEV2-PAGE)
Peak client timeout / user drop-off    : 100.0% despite 0.0% HTTP 5xx
Peak latency error-budget burn rate    : 100.0x (100x = 100% requests violating SLO)
Total SLO-violating requests in drill  : 144/288 (50.0%)
Mitigation verified at                 : T+06s..08s Mitigated (p95 back to 16.7ms)</div>

<p>Read the third row again: during <code>LockPile</code>, <strong><code>100.0%</code> of users timed out and failed to book a room</strong>, yet the traditional <strong><code>5xx-Monitor</code> reported <code>GREEN</code></strong> because the backend never threw an unhandled exception! Worse still, the Latency-SLO detector already paged <code>SEV2-PAGE</code> one window earlier (during <code>BadDeploy</code> when <code>p95</code> jumped from <code>14.5 ms</code> to <code>101.1 ms</code>, <em>before</em> timeouts reached 100%). That early warning window is the difference between a 2-minute rollback and a 40-minute meltdown.</p>

<div class="note-ct"><strong>Real lessons from cuongthai.com:</strong> Two production behaviors on cuongthai.com illustrate why slowness is a first-class reliability hazard. First, <strong>Cloudflare cuts any origin request that takes longer than ~100&ndash;125 seconds with HTTP 524</strong> &mdash; meaning a slow AI request turns into a hard timeout unless moved to streaming or background jobs. Second, an error logged as <code>Upstream stream ended without a terminal response event</code> was nearly blamed on &ldquo;a broken AI model&rdquo; until re-testing under quiet load proved it was caused by <strong>overlapping load</strong> from another concurrent run. Always check what load was running concurrently before blaming code or upstream models in a postmortem.</div>

<p><strong>What makes a Performance Postmortem different from a regular bug postmortem?</strong> A standard bug postmortem focuses on stack traces and exception logs. A <strong>Performance Postmortem</strong> must include six evidence blocks (stored right in Git alongside your runbooks &mdash; shown below as a template, not executed):</p>

<pre><code class="language-text"># Performance Postmortem Template (not executed — save in docs/postmortems/YYYY-MM-DD-slug.md)
1. Metadata &amp; Impact : Date, SEV level, Owner (@team-booking), Duration, Latency Budget Burned (%)
2. User Symptom      : p50/p95/p99 before vs during vs after, RPS at incident, Client Timeout / 524 rate
3. Bottleneck Proof  : USE/RED snapshot (CPU/pool/disk), flame graph diff (Lesson 12.4), or EXPLAIN/pg_stat_statements (Lesson 8.2)
4. Timeline (UTC)    : Deploy SHA -&gt; Latency burn alert -&gt; Snapshot captured -&gt; Mitigation verified -&gt; Full recovery
5. Contributing Factors (Blameless): Why did it happen? Why did CI perf gate (12.3) &amp; staging not catch it?
6. Action Items (Owner + Due Date) : [Prevent] migration index lint; [Detect] Latency-SLO burn alert; [Mitigate] query timeout</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; restarting the container before capturing a 30-second diagnostic snapshot, or blaming a person in the postmortem.</strong> Rebooting immediately restores service, yes, but if you have no continuous profiler (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-4-continuous">Lesson 12.4</a>) and you wipe <code>pg_stat_activity</code> / heap / CPU state without saving a quick dump, the exact same slowness returns next week. Equally destructive is writing <em>&ldquo;Root cause: Intern B forgot an index.&rdquo;</em> In a blameless culture (Google SRE Book, <em>Postmortem Culture</em>), humans will always make mistakes under deadline pressure; the real root cause is that <strong>the system allowed an unindexed query on a hot table to reach production without a staging load check or SQL migration review</strong>.</p></div>

<h3>3. The Monthly Performance Review: one page of decisions instead of 40 unread dashboards (Demo 3)</h3>

<p><strong>Everyday analogy &mdash; an annual health check summary sheet:</strong> When you finish a hospital check-up, you do not get handed 50 raw X-ray films and told to figure it out yourself. You receive a <strong>one-page summary sheet</strong> highlighting which vitals improved, which drifted into the yellow zone, and the exact three lifestyle changes to make this month. Engineering leaders and product managers need the same thing for performance: a <strong>Monthly Performance Review (MPR)</strong> that fits on one screen and takes 15&ndash;30 minutes to review.</p>

<p>A useful MPR answers exactly five questions using data already collected across Chapters 11 and 12:</p>
<ol>
  <li><strong>SLO &amp; Error-Budget Health by Owner:</strong> For every critical endpoint, how much monthly latency budget remains? Did any endpoint cross <code>&le; 0%</code> (triggering a scoped <strong>Feature Freeze</strong> for that service until performance debt is paid) or <code>&lt; 25%</code> (triggering mandatory performance review)?</li>
  <li><strong>Month-over-Month Trend:</strong> Did <code>p95</code>/<code>p99</code> creep upward by +10% or +20% even without a major outage? Slow &ldquo;frog-boiling&rdquo; drift is invisible day-to-day but unmistakable month-over-month.</li>
  <li><strong>Capacity Runway &amp; Cost Check:</strong> How close is peak traffic to <code>RPS_SAFE</code> (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Lesson 12.1</a>), and did cost per 1,000 requests drift upward (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-2-chi-phi">Lesson 12.2</a>)?</li>
  <li><strong>CI Gate &amp; Postmortem Follow-through:</strong> How many slow PRs were blocked before merge by CI benchmarks (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">Lesson 12.3</a>) or Lighthouse CI (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-4-lighthouse-ci">Lesson 11.4</a>)? Were last month&rsquo;s postmortem action items actually closed?</li>
  <li><strong>Top 2&ndash;3 Priorities for Next Month:</strong> Named owner, target metric, and deadline &mdash; never a vague wish list of 20 items.</li>
</ol>

<p><strong>Demo 3 &mdash; Generating a 1-page Monthly Performance Review from 30 days of SQLite telemetry (real run):</strong> In <code>chay/perf-12-5-van-hoa/03-monthly-perf-report.mjs</code>, we store 30 days of LabFlow endpoint metrics and CI regression gate events inside <code>node:sqlite</code>, aggregate monthly error-budget consumption per owner, evaluate the Error Budget Policy automatically, and print a ready-to-share one-page report.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-12-5-van-hoa/03-monthly-perf-report.mjs (true daily median p95 + worst-day p95 + budget policy)</span>
function policyFor(remainingPct) {
  if (remainingPct &lt;= 0) return &#39;FEATURE FREEZE (pay perf debt)&#39;;
  if (remainingPct &lt; 25) return &#39;HIGH-RISK GATE (perf review)&#39;;
  if (remainingPct &lt; 50) return &#39;CANARY + TIGHT REVIEW&#39;;
  return &#39;NORMAL RELEASE&#39;;
}

const medianDailyP95 = median(dailyP95s); <span class="tok-comment">// true median (never AVG(p95))</span>
const allowedBad = r.month_reqs * (1 - r.good_slo);
const remainingPct = ((allowedBad - r.month_bad) / allowedBad) * 100;</code></pre>

<p>Run Demo 3 on your machine (requires Node 22.13+ with built-in <code>node:sqlite</code>):</p>
<pre><code class="language-bash">node chay/perf-12-5-van-hoa/03-monthly-perf-report.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1):</p>
<div class="out">================================================================================================================
       LABFLOW MONTHLY PERFORMANCE REVIEW (1-PAGE EXECUTIVE &amp; ENGINEERING SUMMARY — OCT 2026)
================================================================================================================
Endpoint                  | Tier   | Owner         | Median daily p95 | Worst-day p95 | BudgetLeft | Peak/Safe | Policy Trigger
--------------------------+--------+---------------+------------------+---------------+------------+-----------+-----------------------------
POST /api/bookings        | Tier-0 | @team-booking | 41.0ms (-21%)    |       148.0ms |     -66.5% |       88% | FEATURE FREEZE (pay perf debt)
GET /api/rooms            | Tier-1 | @team-catalog | 24.5ms (-16%)    |        24.5ms |      81.1% |       50% | NORMAL RELEASE
GET /api/search           | Tier-1 | @team-catalog | 81.0ms (+4%)     |       114.0ms |       6.5% |       75% | HIGH-RISK GATE (perf review)
GET /api/admin/export-csv | Tier-2 | @team-ops     | 225.0ms (-6%)    |       225.0ms |      71.9% |       44% | NORMAL RELEASE

--- CI REGRESSION GATE &amp; CAPACITY HIGHLIGHTS ---
CI Performance Gate (Lesson 12.3): 3/5 benchmarked PRs blocked before merging into main.
Capacity Runway Alert (Lesson 12.1): POST /api/bookings peak hit 88% of RPS_SAFE (118/134 RPS) — review scaling plan before registration week.

--- TOP ACTION ITEMS ASSIGNED FOR NEXT MONTH ---
- [P0] @team-booking: POST /api/bookings exhausted monthly latency budget (-66.5%, worst day p95=148ms). Freeze non-urgent features until regression test + index audit land.
- [P1] @team-catalog: GET /api/search drifting near budget (6.5% left, peak=75% of safe capacity). Schedule EXPLAIN + pagination audit next sprint.</div>

<p>Notice two crucial design choices in this 1-page summary. First, we deliberately <strong>never take <code>AVG(p95)</code></strong> across days &mdash; averaging quantiles is mathematically invalid (especially when day 12 carried 95,000 requests vs 50,000 on normal days); when raw monthly histograms are not available for <code>histogram_quantile</code>, splitting the view into <strong><code>Median daily p95</code></strong> and <strong><code>Worst-day p95</code></strong> stays honest. Second, look at the trap it exposes: if you only glanced at <code>POST /api/bookings</code>&rsquo;s typical-day <code>Median daily p95</code> (<code>41.0 ms</code>, down <code>-21%</code> from last month&rsquo;s <code>52 ms</code> after the day-14 fix), you might celebrate! Yet <strong><code>Worst-day p95 = 148.0 ms</code></strong> and <strong><code>BudgetLeft = -66.5%</code></strong> immediately reveal that two bad incident days (days 12&ndash;13) burned through <strong>166.5%</strong> of the monthly budget, while <code>Peak/Safe = 88%</code> warns that capacity headroom is nearly gone before registration week. Meanwhile, <code>GET /api/search</code> looks calm on its median day (<code>81.0 ms</code>, <code>+4%</code>), yet <code>Worst-day p95 = 114.0 ms</code> and <strong><code>6.5%</code></strong> remaining budget catch its steady drift from day 20 onward <em>before</em> it pages anyone.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; reporting monthly performance as a single averaged latency number.</strong> Averaging 30 days of latency washes out a catastrophic two-hour peak incident and hides tail regressions (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Lesson 1.1</a>). Always pair month-over-month <code>p95</code>/<code>p99</code> trends with <strong>remaining monthly latency budget (%)</strong> and <strong>worst-day <code>p95</code></strong> so brief spikes cannot hide inside calm nights.</p></div>

<h3>4. Avoiding premature optimization: reading Donald Knuth&rsquo;s full quote and measuring first (Demo 4)</h3>

<p>Almost every developer has heard half of computer scientist <strong>Donald Knuth&rsquo;s</strong> famous 1974 remark from <em>Structured Programming with go to Statements</em>: <em>&ldquo;Premature optimization is the root of all evil.&rdquo;</em> Many people misuse that clipped sentence as an excuse to ignore performance completely. Read the full context instead: Knuth wrote that we should forget about <em>small efficiencies</em> about 97% of the time &mdash; <strong>&ldquo;Yet we should not pass up our opportunities in that critical 3%.&rdquo;</strong></p>

<p>How do you separate harmful <strong>premature optimization</strong> from sensible engineering hygiene? Use this side-by-side table before touching a single line of code:</p>

<table>
  <thead>
    <tr>
      <th>Harmful Premature Optimization (Avoid)</th>
      <th>Basic Engineering Hygiene (Always Do &mdash; NOT Premature)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Rewriting readable <code>.map()/.filter()</code> into cryptic manual string concatenation or bit-twiddling before profiling.</td>
      <td>Adding indexes on foreign keys and primary lookup columns when creating the table schema.</td>
    </tr>
    <tr>
      <td>Building a custom Redis cluster + Kafka pipeline for a brand-new MVP serving 5 requests per minute.</td>
      <td>Avoiding obvious N+1 loops inside request handlers and always enforcing <code>LIMIT</code> / pagination on list endpoints.</td>
    </tr>
    <tr>
      <td>Optimizing an admin CSV export called twice a day while ignoring a 400 ms Tier-0 checkout query.</td>
      <td>Using connection pools, HTTP timeouts, and streaming large files instead of loading entire files into RAM.</td>
    </tr>
    <tr>
      <td>Micro-optimizing a 0.07 ms formatter when the database query takes 3.6 ms (86% of total time).</td>
      <td>Measuring a baseline, reading a profiler or <code>EXPLAIN (ANALYZE, BUFFERS)</code>, and optimizing the largest slice first.</td>
    </tr>
  </tbody>
</table>

<p>Before opening any &ldquo;performance optimization&rdquo; Pull Request, pass it through this 4-gate culture filter:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Does it touch an SLO or capacity bottleneck?</div><div class="lz-nsub">Check the Endpoint SLO Catalog and Monthly Review. If the endpoint has 85% budget left and low traffic, stop here.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Do you have a profile proving its share (&gt;10% of total time)?</div><div class="lz-nsub">By Amdahl&rsquo;s Law, speeding up a stage that accounts for 2% of request time can NEVER reduce total latency by more than 2%.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Is the complexity cost justified?</div><div class="lz-nsub">Every clever cache or hand-rolled parser adds bug surface and onboarding cost. Prefer simple fixes (indexes, N+1 removal) over clever hacks.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Did you measure before &amp; after and guard it in CI?</div><div class="lz-nsub">No benchmark delta in the PR description = no merge. Lock the win with a threshold or query-count test.</div></div></div>
</div>

<p><strong>Demo 4 &mdash; Proving Amdahl&rsquo;s Law and the premature-optimization trap on a real 120,000-row SQLite API (live measurement):</strong> In <code>chay/perf-12-5-van-hoa/04-premature-optimization-trap.mjs</code>, we serve <code>GET /api/rooms/detail?roomId=...</code> on <code>127.0.0.1:19747</code> backed by a real 120,000-row <code>node:sqlite</code> table under an open-model load of <code>90 RPS</code>. We compare three variants on the exact same server:</p>
<ul>
  <li><strong>V0 Baseline:</strong> Clean, readable JavaScript (<code>.map()</code> + <code>JSON.stringify</code>), missing a composite DB index on <code>(room_id, status)</code>.</li>
  <li><strong>V1 Premature JS Hack:</strong> A developer guesses &ldquo;<code>.map()</code> and <code>JSON.stringify</code> look slow&rdquo; without profiling, replacing them with brittle manual string concatenation while leaving the DB untouched.</li>
  <li><strong>V2 Measured Bottleneck Fix:</strong> Keep the clean JavaScript completely untouched and add the single <code>CREATE INDEX</code> pointed to by stage measurements.</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-12-5-van-hoa/04-premature-optimization-trap.mjs (clean JS vs premature hack vs measured DB index)</span>
function formatClean(rows) {
  const items = rows.map((r) =&gt; ({
    id: r.id, student: r.student_code,
    hours: Number((r.duration_min / 60).toFixed(2)),
    label: &#96;&#36;{r.student_code} (&#36;{r.duration_min}m)&#96;,
  }));
  return JSON.stringify({ count: items.length, items: items.slice(0, 20) });
}
<span class="tok-comment">// V2 keeps formatClean() untouched and fixes the measured 86% bottleneck:</span>
db.exec(&#39;CREATE INDEX idx_bookings_room_status ON bookings(room_id, status);&#39;);</code></pre>

<p>Run Demo 4 on your machine:</p>
<pre><code class="language-bash">node chay/perf-12-5-van-hoa/04-premature-optimization-trap.mjs</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, single run &mdash; numbers on your machine will differ):</p>
<div class="out">=== DEMO 4: PREMATURE OPTIMIZATION vs MEASURED BOTTLENECK (120,000-ROW SQLITE) ===
Host: darwin arm64 | Node v26.8.1 | Server: http://127.0.0.1:19747
Workload: Open model 90 RPS x 1.5s on GET /api/rooms/detail?roomId=...

Variant                            |  Avg DB  | Avg Fmt  | DB/Total |   p50    |   p95    |   p99
-----------------------------------+----------+----------+----------+----------+----------+---------
V0 Baseline (clean JS, NO index)   |   3.60ms |  0.072ms |    86.1% |   4.16ms |   4.57ms |   4.89ms
V1 Premature (hack JS, NO index)   |   3.60ms |  0.015ms |    87.5% |   4.07ms |   4.51ms |   4.83ms
V2 Measured (clean JS + DB index)  |   0.26ms |  0.078ms |    33.1% |   0.80ms |   1.13ms |   1.53ms

--- AMDAHL REALITY CHECK ---
V1 Premature JS hack : format stage 4.7x faster, but endpoint p95 changed by only 1.4% (code became brittle &amp; unreadable).
V2 Measured DB index : kept clean JS untouched, fixed the 86.1% bottleneck -&gt; endpoint p95 improved by 4.1x (4.57ms -&gt; 1.13ms).</div>

<p>Those numbers settle the argument forever. In <code>V1</code>, the developer genuinely made the formatting function <strong><code>4.7&times;</code> faster</strong> (<code>0.072 ms &rarr; 0.015 ms</code>, a <strong><code>370%</code> speedup</strong> &mdash; note that <code>N&times;</code> faster is <code>(N &minus; 1) &times; 100%</code>, e.g., <code>5&times;</code> faster is a <code>400%</code> speedup and an 80% time reduction, not 500%). If they only ran a microbenchmark of <code>formatPrematureHack</code>, they would brag about nearly a &ldquo;400% speedup!&rdquo; Yet because the database stage consumed <strong><code>86.1%</code></strong> of total end-to-end request time (<code>DB/Total</code>), real endpoint <code>p95</code> barely moved (<code>4.57 ms &rarr; 4.51 ms</code>, <code>1.4%</code>, within run-to-run noise), while the codebase gained a fragile hand-built JSON string that breaks the moment a note contains a quote character! In <code>V2</code>, keeping the clean JavaScript untouched and fixing the measured <code>86.1%</code> bottleneck cut database time by <strong><code>13.8&times;</code></strong> (<code>3.60 ms &rarr; 0.26 ms</code>, dropping <code>DB/Total</code> to <code>33.1%</code>) and slashed endpoint <code>p95</code> by <strong><code>4.1&times;</code></strong> (<code>4.57 ms &rarr; 1.13 ms</code>, <code>p50</code> by <strong><code>5.2&times;</code></strong>).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; confusing &ldquo;avoid premature optimization&rdquo; with &ldquo;never think about performance until launch.&rdquo;</strong> Skipping basic hygiene (missing foreign-key indexes, unbounded <code>SELECT *</code>, N+1 loops) creates structural performance debt that is expensive to unwind later. Conversely, micro-optimizing unmeasured code wastes engineering weeks and introduces subtle escaping/concurrency bugs. The rule is simple: <strong>write clean, structurally sensible code first; measure end-to-end; optimize only the top measured bottleneck.</strong></p></div>

<h3>5. &ldquo;What if&hellip;?&rdquo;, real-world postmortem lessons, and the attacker&rsquo;s angle</h3>

<h4>Three &ldquo;What if&hellip;?&rdquo; scenarios you will actually face</h4>
<ul>
  <li><strong>What if a Product Manager demands shipping a new feature even though a Tier-0 endpoint&rsquo;s latency budget is negative (<code>-66.5%</code>)?</strong> That is exactly why the <strong>Error Budget Policy must be agreed and signed off <em>before</em> an outage happens</strong>. Do not frame it as &ldquo;engineers saying no&rdquo; &mdash; frame it as a joint trade-off: <em>&ldquo;We already exceeded our agreed budget on <code>POST /api/bookings</code>; either we pause new features on this endpoint for 3 days to add the index and regression guard, or leadership explicitly signs off to relax the SLO for this month.&rdquo;</em> Putting the choice in writing turns emotional arguments into business decisions.</li>
  <li><strong>What if your endpoint breaches its SLO because a third-party dependency (payment gateway, AI LLM gateway) slowed down?</strong> Your users still blame <em>your</em> app, not your vendor. Your postmortem should document the external vendor delay <em>and</em> ask what your own architecture lacked: strict client timeouts, circuit breakers, fallback providers (exactly like cuongthai.com&rsquo;s 3-gateway AI fallback with a 10-minute circuit breaker on 401/403), or moving slow work off the synchronous HTTP path.</li>
  <li><strong>What if your team has only 2&ndash;4 people (a capstone group like SWP391 or a solo site like cuongthai.com)?</strong> You still apply the exact same culture, scaled down to fit: assign one student per module as owner, keep a 5-row SLO table in <code>README.md</code>, write a 15-line Markdown mini-postmortem whenever a demo or deploy goes sideways, and review one 10-minute performance summary each sprint.</li>
</ul>

<h4>Real public incidents where culture &amp; blameless postmortems mattered</h4>
<ul>
  <li><strong>GitLab.com (31/01/2017):</strong> During high spam load that lagged database replication, an engineer accidentally deleted the data directory on the <em>primary</em> database instead of the replica, and multiple backup mechanisms had been failing silently (resulting in roughly six hours of lost data). Instead of firing the engineer, GitLab published an extraordinarily transparent blameless postmortem (<a href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">GitLab postmortem</a>) focusing on broken backup alerts, confusing host prompts, and missing recovery drills.</li>
  <li><strong>Cloudflare (18/11/2025):</strong> A ClickHouse permission change at 11:05 UTC caused a Bot Management feature file to double with duplicate rows, exceeding a hard-coded 200-feature limit in the core FL2 proxy (Rust <code>unwrap()</code>) and triggering global 5xx errors from 11:20 UTC. Early in the incident, engineers initially suspected a massive DDoS attack (compounded by a coincidental status-page failure). In their public postmortem (<a href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">Cloudflare blog</a>), they committed to validating internally generated config files just like untrusted user input and adding global kill switches &mdash; classic systemic fixes rather than blaming a single query author.</li>
  <li><strong>CrowdStrike (19/07/2024):</strong> A Rapid Response Content update (Channel File 291) crashed an estimated <strong>8.5 million</strong> Windows machines (per Microsoft&rsquo;s blog). Their Root Cause Analysis (06/08/2024) pointed straight to missing bounds checks, a validator logic bug, and pushing content globally without staged rollout &mdash; reinforcing why gradual rollouts and automated gates belong in engineering culture.</li>
  <li><strong>cuongthai.com (07&ndash;08/2026):</strong> Even on a single-VPS personal platform, every incident became a permanent systemic guardrail: racing push-to-deploy workflows (03/07 &amp; 06/07/2026) &rarr; replaced by one sequential deploy script; missing route 404 (02/07/2026) &rarr; post-deploy smoke test blocking 404; Alpine/musl vs glibc Prisma mismatch causing ~7 minutes of 502 (18/08/2026) &rarr; pre-push image startup check; disk dropping to 1.8 GB during build (18/08/2026) &rarr; build moved off VPS plus weekly GitHub Actions disk-cleanup cron. That loop &mdash; <em>incident &rarr; blameless root cause &rarr; permanent automated guard</em> &mdash; is performance culture in action.</li>
</ul>

<h4>The attacker&rsquo;s angle &mdash; exploiting slowness blind spots</h4>
<p>Attackers love teams that only alert on HTTP 5xx errors and lack per-endpoint budgets. Instead of sending obvious volumetric floods that trigger edge WAF rules, a low-and-slow attacker can send carefully crafted requests that return <code>200 OK</code> while consuming maximum CPU or database pool slots: expensive search filters, deep pagination, catastrophic regex inputs (ReDoS), or hammering an unthrottled Tier-2 route (like <code>/api/admin/export-csv</code> or an expensive report endpoint) until it starves the shared database connection pool used by Tier-0 <code>POST /api/bookings</code> (the <strong>noisy-neighbor effect</strong>). You will study application-layer slow attacks in depth in <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a>; culturally, defend against them now with four guardrails:</p>
<ol>
  <li><strong>Separate budgets and rate limits per endpoint tier</strong> (never let a heavy Tier-2 search or export share unlimited quota with Tier-0 writes).</li>
  <li><strong>Strict timeouts at every hop</strong> (HTTP server, DB <code>statement_timeout</code>, and upstream client calls) so slow queries fail fast instead of parking connections indefinitely.</li>
  <li><strong>Resource isolation (bulkheads):</strong> give heavy reporting queries a separate connection pool or read replica so they cannot starve checkout/booking pools.</li>
  <li><strong>Latency-SLO burn-rate alerts:</strong> detect low-and-slow degradation within minutes even when HTTP 5xx stays at 0%.</li>
</ol>

<h3>How companies do this in practice</h3>

<p>In mature engineering organizations (and well-run outsourcing teams like FPT Software enterprise projects), performance culture runs on a predictable four-beat operating cadence rather than heroic firefighting before launch:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Every PR (Minutes)</div><div class="lz-nsub">Automated k6 smoke check + microbenchmark gate (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">Lesson 12.3</a>) + Lighthouse CI (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-4-lighthouse-ci">Lesson 11.4</a>) + <code>CODEOWNERS</code> review for schema migrations.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Every Week (15 min)</div><div class="lz-nsub">Team on-call checks latency burn-rate tickets, continuous profiling diffs (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-4-continuous">Lesson 12.4</a>), and open postmortem action items &mdash; before they become emergencies.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Every Month (30 min)</div><div class="lz-nsub">Tech Lead + PM review the 1-page Monthly Performance Review (Demo 3): budget remaining per endpoint, capacity runway (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Lesson 12.1</a>), cost/1k req (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-2-chi-phi">Lesson 12.2</a>), and agree on the top 2&ndash;3 perf tickets for the next sprint.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Every Quarter (60 min)</div><div class="lz-nsub">Re-validate SLO targets against real user behavior, update endpoint owners after team changes, and schedule staging load tests ahead of major peak events (covered operationally in <a href="/courses/van-hanh-he-thong-lon">Operating Systems at Millions-of-Users Scale</a>).</div></div></div>
</div>

<p><strong>OJT &amp; SWP391 tip:</strong> During your internship (OJT) or capstone project, you will stand out immediately if you submit a PR that includes a 4-line <em>Before vs After</em> measurement table, explicitly names the bottleneck you measured, and adds a small check so the regression cannot silently return.</p>

<h3>What interviewers will ask</h3>

<ol>
  <li><strong>[Intern / Fresher] &ldquo;What does &lsquo;premature optimization is the root of all evil&rsquo; mean? Should we ignore performance while coding?&rdquo;</strong>
    <ul>
      <li><strong>Model answer:</strong> It means we should avoid spending time on micro-optimizations that hurt readability before measuring where the real bottleneck is &mdash; because Amdahl&rsquo;s Law guarantees optimizing a 2% stage barely moves end-to-end latency. However, it does <em>not</em> mean ignoring basic engineering hygiene such as foreign-key indexes, pagination limits, avoiding obvious N+1 queries, and setting timeouts.</li>
      <li><strong>Likely follow-up (&ldquo;Why?&rdquo;):</strong> <em>&ldquo;Give me an example where you measured first instead of guessing.&rdquo;</em> &rarr; Walk through Demo 4 (4.7&times; faster JS formatter changed p95 by ~1.4%, whereas 1 measured DB index on the 86% bottleneck improved p95 by 4.1&times; while keeping JS clean).</li>
      <li><strong>Common mistake:</strong> Quoting the slogan to justify shipping unindexed full-table scans or N+1 loops, OR claiming &ldquo;I always write the fastest possible manual loops everywhere.&rdquo;</li>
    </ul>
  </li>
  <li><strong>[1&ndash;2 years] &ldquo;Our dashboard shows 0.0% HTTP 5xx errors, yet customers are complaining the site is unusable. What is happening and how do you prevent missing it again?&rdquo;</strong>
    <ul>
      <li><strong>Model answer:</strong> This is a <strong>grey failure</strong> (slowness incident): the server returns 200 OK, but tail latency (p95/p99) has spiked past user patience or upstream proxy timeouts (like Cloudflare 524). To catch it automatically, we define per-endpoint latency SLOs (e.g., 99% of requests &le; target ms) and alert on <strong>latency error-budget burn rate</strong> alongside client-side/edge timeout rates, not just server 5xx.</li>
      <li><strong>Likely follow-up (&ldquo;Why?&rdquo;):</strong> <em>&ldquo;Why not just set one global alert for average latency &gt; 200 ms?&rdquo;</em> &rarr; Averages hide tail spikes (p95/p99), and one global threshold triggers false alarms on heavy Tier-2 routes while missing regressions on fast Tier-0 routes.</li>
      <li><strong>Common mistake:</strong> Only checking CPU usage or restarting servers immediately without collecting a latency breakdown or query snapshot.</li>
    </ul>
  </li>
  <li><strong>[2&ndash;3 years] &ldquo;How do you write a postmortem for a performance incident, and how do you keep it blameless?&rdquo;</strong>
    <ul>
      <li><strong>Model answer:</strong> Focus on <em>systems and guardrails</em>, never individuals. Capture objective performance evidence (p50/p95/p99, RPS, saturation metrics, flame graph or <code>EXPLAIN</code>, latency budget burned), reconstruct the exact timeline (deploy &rarr; detect &rarr; mitigate &rarr; recover), ask why CI/staging/monitoring did not catch it earlier, and assign concrete, owner-bound action items (index lint, CI perf threshold, query timeout).</li>
      <li><strong>Likely follow-up (&ldquo;Why?&rdquo;):</strong> <em>&ldquo;If nobody is blamed, how do you ensure accountability?&rdquo;</em> &rarr; Accountability is forward-looking: named endpoint owners and tracked due dates for systemic fixes, reviewed weekly and in the Monthly Performance Review. Blaming people makes engineers hide mistakes instead of surfacing risks early.</li>
      <li><strong>Common mistake:</strong> Stopping at &ldquo;dev forgot to add index&rdquo; with an action item like &ldquo;be more careful next time&rdquo; (hope is not an engineering control).</li>
    </ul>
  </li>
  <li><strong>[Senior 3+ years] &ldquo;How do you convince product leadership to pause features when performance is degrading slowly?&rdquo;</strong>
    <ul>
      <li><strong>Model answer:</strong> Never negotiate during a fire using gut feelings. Establish an agreed <strong>Endpoint SLO Catalog + Error Budget Policy</strong> up front with Product, and present a concise <strong>1-page Monthly Performance Review</strong> showing budget burned, capacity runway remaining, and user/business impact (timeouts, conversion risk). When a Tier-0 endpoint hits 0% budget, the pre-agreed policy triggers a scoped feature freeze on that service until debt is paid, rather than freezing the entire company.</li>
      <li><strong>Likely follow-up (&ldquo;Why?&rdquo;):</strong> <em>&ldquo;What if leadership overrides the policy for a critical launch?&rdquo;</em> &rarr; Document the conscious exception, temporarily adjust the SLO/budget or add capacity/mitigations (caching, rate limits, feature flags) so everyone owns the risk transparently.</li>
      <li><strong>Common mistake:</strong> Asking for a vague &ldquo;2-week tech-debt sprint&rdquo; with no SLO numbers, no bottleneck proof, and no projected before/after impact.</li>
    </ul>
  </li>
</ol>

<p>Up next: you will put the entire Chapter 12 toolkit together &mdash; capacity runway (12.1), cost per 1k req (12.2), CI regression gates (12.3), continuous profiling (12.4), and performance culture (12.5) &mdash; inside <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-6-lab">Lesson 12.6 &mdash; Chapter 12 Lab &amp; Project Milestone 12</a>, and then assemble your complete interview-ready capstone report in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-4-bao-cao">Lesson 14.4</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Test per-endpoint SLO routing (Demo 1):</strong> Run <code>node chay/perf-12-5-van-hoa/01-endpoint-slo-owner-gate.mjs</code>. Then edit <code>SLO_CATALOG</code> to tighten <code>GET /api/admin/export-csv</code>&rsquo;s <code>p95BudgetMs</code> from <code>250</code> down to <code>40</code> (simulating a careless &ldquo;one global threshold for all routes&rdquo; mistake) and re-run. Observe how <code>@team-ops</code> immediately gets paged with false alarms even in Phase 2 while <code>Stage p95 attribution</code> still shows <code>db</code> well inside its <code>180 ms</code> stage budget (no false <code>-&gt; OVER</code>), then restore <code>250</code>.</li>
  <li><strong>Simulate an earlier grey-failure timeout (Demo 2):</strong> Run <code>node chay/perf-12-5-van-hoa/02-slowness-incident-detector.mjs</code>. Lower <code>CLIENT_TIMEOUT_MS</code> from <code>110</code> to <code>95</code> and re-run &mdash; observe how <code>Timeout%</code> explodes during <code>BadDeploy</code> while <code>5xx-Monitor</code> still stays <code>GREEN</code>.</li>
  <li><strong>Experiment with Monthly Error-Budget Policy (Demo 3):</strong> Open <code>chay/perf-12-5-van-hoa/03-monthly-perf-report.mjs</code>. Simulate catching and mitigating the <code>POST /api/bookings</code> incident within hours on day 12 instead of two full days: change <code>bookingBad</code> for day 12 from <code>5_700</code> to <code>1_200</code> <em>and</em> day 13 from <code>3_800</code> to <code>120</code>, then re-run &mdash; check how <code>BudgetLeft</code> turns positive (<code>+39.4%</code>) and <code>Policy Trigger</code> shifts from <code>FEATURE FREEZE</code> to <code>CANARY + TIGHT REVIEW</code>, while <code>GET /api/search</code> stays in <code>HIGH-RISK GATE</code>.</li>
  <li><strong>Verify Amdahl&rsquo;s Law yourself (Demo 4):</strong> Run <code>node chay/perf-12-5-van-hoa/04-premature-optimization-trap.mjs</code>, record the <code>DB/Total</code> share, <code>V1</code> speedup vs <code>p95</code> change, and <code>V2</code> <code>p95</code> improvement into your LabFlow <code>perf-log.md</code>, along with a 4-row Endpoint SLO &amp; Owner table for your own project.</li>
</ol>
<p><strong>Done when:</strong> All four scripts exit cleanly with code <code>0</code> on your machine, you have verified the false-alarm effect of a global threshold in Demo 1, seen <code>5xx-Monitor = GREEN</code> during a timeout spike in Demo 2, and added a 4-endpoint SLO + Owner table plus the Demo 4 before/after numbers to your project&rsquo;s <code>perf-log.md</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Endpoint SLO Catalog</span><span class="v">A version-controlled registry mapping each critical API route to its tier, latency budget (p95/p99), good-request SLO, and accountable owner.</span></div>
  <div class="kv"><span class="k">Latency Budget</span><span class="v">The maximum response time allowed for an endpoint, broken down by stage (edge, auth, DB, serialization) so regressions are attributed quickly.</span></div>
  <div class="kv"><span class="k">Grey Failure (Brownout)</span><span class="v">A partial degradation where requests still return HTTP 200 OK while tail latency spikes past user tolerance or proxy timeouts.</span></div>
  <div class="kv"><span class="k">Blameless Postmortem</span><span class="v">A structured incident review that investigates systemic, tooling, and process gaps instead of blaming individuals.</span></div>
  <div class="kv"><span class="k">Error Budget Policy</span><span class="v">A pre-agreed rulebook defining what happens when an endpoint exhausts its monthly error or latency budget (e.g., scoped feature freeze).</span></div>
  <div class="kv"><span class="k">Monthly Performance Review (MPR)</span><span class="v">A concise 1-page monthly report summarizing SLO budgets, p95 trends, capacity runway, CI gates, and next month&rsquo;s top priorities.</span></div>
  <div class="kv"><span class="k">Premature Optimization</span><span class="v">Spending effort micro-optimizing unmeasured, non-bottleneck code at the expense of readability, violating Amdahl&rsquo;s Law.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Performance degrades silently without ownership: assign every critical endpoint a tier, a realistic latency SLO, stage sub-budgets, and one named owning team (Demo 1).</li>
  <li>Slowness is a real incident: <code>5xx</code>-only monitors stay blind during grey failures even while 100% of users time out &mdash; alert on latency-SLO burn rate instead (Demo 2).</li>
  <li>A Performance Postmortem stays blameless, captures hard evidence (<code>p50/p95/p99</code>, RPS, saturation, profiles/EXPLAIN), and ends with a permanent automated guardrail in CI.</li>
  <li>Replace 40 unread Grafana panels with a 1-page Monthly Performance Review tracking remaining latency budget, worst-day <code>p95</code>, capacity runway, and assigned action items (Demo 3).</li>
  <li>Avoid premature optimization without excusing sloppy design: keep basic hygiene (indexes, limits, pools), measure end-to-end, and optimize only the largest measured bottleneck (Demo 4).</li>
  <li>Culture compounds across small habits &mdash; PR gates, weekly burn-rate checks, monthly 1-page reviews, and quarterly SLO recalibration keep your system fast long after launch.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book &mdash; Postmortem Culture: Learning from Failure</span><span class="lc-sub">The foundational chapter on writing blameless postmortems, avoiding human blame, and turning outages into lasting system guardrails.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">🔔</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook &mdash; Alerting on SLOs</span><span class="lc-sub">How to design multi-window, multi-burn-rate alerts that catch both availability outages and latency SLO breaches without alert fatigue.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book &mdash; Monitoring Distributed Systems</span><span class="lc-sub">The Four Golden Signals (Latency, Traffic, Errors, Saturation) and why distinguishing successful slow requests from failed ones matters.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">GitLab.com &mdash; Postmortem of Database Outage of January 31 (2017)</span><span class="lc-sub">A real-world benchmark for transparent, blameless postmortem writing and systemic backup/tooling fixes.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog &mdash; 18 November 2025 Outage Postmortem</span><span class="lc-sub">Real production postmortem showing timeline discipline, resisting early false assumptions, and adding global kill switches &amp; config validation.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 12 &middot; Bài 12.5 &middot; Capacity planning và chống thoái lui hiệu năng</span>
<h2>Văn hoá hiệu năng: ngân sách, người phụ trách và postmortem cho sự chậm</h2>
<p class="lead">Bạn có thể thành thạo chạy k6 mô hình mở, đọc flame graph, chỉnh cỡ connection pool PostgreSQL và gắn cổng chặn thoái lui trong CI &mdash; nhưng sáu tháng sau hệ thống vẫn âm thầm chậm dần rồi sập đúng ngày cao điểm. Vì sao? Bởi <strong>hiệu năng không phải một đợt chạy nước rút làm một lần là xong; nó là thói quen vận hành của cả đội</strong>. Không có người phụ trách rõ cho từng endpoint thì sự chậm thành chuyện "cả nhóm cùng lo" &mdash; tức là chẳng ai lo. Không coi sự chậm là sự cố thật thì người dùng bỏ trang hàng loạt trong khi bảng theo dõi lỗi 5xx vẫn xanh rì. Trong bài này, bạn sẽ tự tay dựng <strong>Danh mục SLO &amp; Người phụ trách theo từng endpoint</strong> kèm phân bổ ngân sách độ trễ từng chặng, chứng minh bằng số đo chạy thật vì sao <strong>sự cố chậm âm thầm (grey failure &mdash; HTTP 200 nhưng quá ngưỡng)</strong> lọt qua hệ thống chỉ canh lỗi 5xx và cách viết <strong>Performance Postmortem không đổ lỗi</strong>, tự động hoá <strong>Báo cáo hiệu năng hằng tháng 1 trang</strong> từ dữ liệu SQLite, và kiểm chứng <strong>Định luật Amdahl</strong> trên bảng 120.000 dòng để <strong>tránh tối ưu sớm</strong> mà không biến nó thành cái cớ viết code cẩu thả.</p>

<h3>1. Mỗi endpoint quan trọng phải có SLO độ trễ, ngân sách và người phụ trách rõ ràng (Demo 1)</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability &amp; Monitoring 9.3 &mdash; SLO, ngân sách lỗi, tốc độ đốt</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">System Design 1.4 &mdash; SLO, ngân sách lỗi và thiết kế cho hỏng hóc</a>: bạn đã nắm bộ ba SLI/SLO/SLA, bảng quy đổi ngân sách 30 ngày (99,9% = 43,2 phút) và công thức tốc độ đốt (burn rate) cho tỉ lệ lỗi 5xx. Ta <strong>không</strong> giảng lại phần toán độ sẵn sàng đó &mdash; bài này đi sâu sang <strong>SLO độ trễ (latency SLO)</strong>, <strong>ngân sách độ trễ phân bổ theo từng tầng</strong> và <strong>người phụ trách (owner) đích danh cho từng endpoint</strong>.</p></div>

<p><strong>Liên tưởng đời thường &mdash; nhà hàng giờ trưa có nhiều khu bếp:</strong> Hãy hình dung một quán ăn phục vụ cùng lúc nước suối, phở bò và nồi lẩu gia đình. Nếu chủ quán treo đúng một tấm biển: <em>&ldquo;Mọi món ra trong 2 phút, cả bếp cùng chịu trách nhiệm&rdquo;</em>, ngay giờ trưa sẽ nổ ra hai thảm hoạ: quầy lẩu liên tục báo động giả vì nấu nồi lẩu thật sự cần 15 phút; còn lúc quầy phở tắc lên 25 phút mới ra một bát thì chẳng ai đứng ra xử lý vì "cả bếp" nghĩa là <em>không phải việc riêng của ai</em>. Quán chạy mượt luôn chia rõ <strong>hứa hẹn thời gian theo nhóm món</strong> và gắn <strong>một bếp trưởng phụ trách cụ thể</strong> cho từng quầy.</p>

<p>Hệ thống API ngoài đời cũng y hệt. Nếu bạn áp một ngưỡng chung cho toàn backend (kiểu &ldquo;mọi API phải dưới 100 ms&rdquo;), các route nặng hợp lệ (xuất CSV, tạo file PDF báo cáo) sẽ xả cảnh báo giả suốt ngày khiến cả đội tắt chuông, trong khi route cốt lõi như đặt phòng hay tìm kiếm chậm gấp ba lần lại không ai thấy. Giải pháp chuẩn là quản lý một <strong>Danh mục SLO &amp; Người phụ trách (Endpoint SLO Catalog)</strong> ngay trong kho Git:</p>

<table>
  <thead>
    <tr>
      <th>Endpoint (LabFlow)</th>
      <th>Bậc ưu tiên (Tier)</th>
      <th>Người phụ trách (Owner)</th>
      <th>Ngân sách p95 (<code>p95BudgetMs</code>)</th>
      <th>SLO request tốt (<code>sloThresholdMs</code>)</th>
      <th>Vì sao đặt mức này?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>POST /api/bookings</code></td>
      <td>Tier-0 (Ghi cốt lõi)</td>
      <td><code>@team-booking</code></td>
      <td>&le; 40 ms (lab) / &le; 200 ms (prod)</td>
      <td>99,5% &le; 50 ms (lab) / &le; 350 ms (prod)</td>
      <td>Hành động nghiệp vụ sống còn; tắc lúc 07:00 mở đăng ký là sinh viên không đặt được phòng.</td>
    </tr>
    <tr>
      <td><code>GET /api/rooms</code></td>
      <td>Tier-1 (Đọc nóng)</td>
      <td><code>@team-catalog</code></td>
      <td>&le; 25 ms (lab) / &le; 100 ms (prod)</td>
      <td>99,0% &le; 40 ms (lab) / &le; 200 ms (prod)</td>
      <td>Màn hình mở đầu mọi lượt vào; cache được nên người dùng kỳ vọng phản hồi tức thì.</td>
    </tr>
    <tr>
      <td><code>GET /api/search</code></td>
      <td>Tier-1 (Đọc tương tác)</td>
      <td><code>@team-catalog</code></td>
      <td>&le; 60 ms (lab) / &le; 250 ms (prod)</td>
      <td>98,0% &le; 90 ms (lab) / &le; 450 ms (prod)</td>
      <td>Truy vấn lọc biến động hơn nhưng vẫn phải mượt khi người dùng gõ tìm.</td>
    </tr>
    <tr>
      <td><code>GET /api/admin/export-csv</code></td>
      <td>Tier-2 (Báo cáo nội bộ)</td>
      <td><code>@team-ops</code></td>
      <td>&le; 250 ms (lab) / &le; 3.000 ms (prod)</td>
      <td>95,0% &le; 250 ms (lab) / &le; 3.000 ms (prod)</td>
      <td>Lưu lượng thấp, quét nhiều dòng; cố ý cho ngân sách rộng để không gọi dậy lúc nửa đêm.</td>
    </tr>
  </tbody>
</table>

<p>Hãy để ý vì sao ta tách riêng <code>p95BudgetMs</code> với <code>sloThresholdMs</code>: theo định nghĩa phân vị, <code>p95</code> cho phép tối đa <strong>5%</strong> request vượt mốc đó. Nếu bạn nhầm lẫn đem đếm <code>r.ms &gt; p95BudgetMs</code> rồi so với <code>goodReqSlo = 99,5%</code> (ngân sách lỗi chỉ 0,5%), thì một endpoint hoàn toàn khoẻ mạnh đạt <code>p95 = 38 ms</code> với 4% request ở <code>42 ms</code> vẫn bị đánh oan là <code>BREACHED</code> (tốc độ đốt <code>8&times;</code>). Vì vậy, SLO request tốt mức <code>99,5%</code> (hay <code>99,0%</code> / <code>98,0%</code>) phải đi cùng ngưỡng đuôi cao hơn (<code>sloThresholdMs</code> ứng với <code>p99,5</code> / <code>p99</code> / <code>p98</code>) &mdash; hoặc đặt <code>goodReqSlo = 0.95</code> nếu bạn đo trực tiếp tại biên <code>p95</code> (như Tier-2 ở bảng trên).</p>

<p>Sau khi có ngân sách tổng cho endpoint, bước tiếp theo là chia nhỏ thành <strong>ngân sách độ trễ theo chặng (latency budget breakdown)</strong> dọc đường đi request. Khi <code>p95</code> vượt ngưỡng, nhìn vào phần chia chặng sẽ biết ngay tầng nào đang "tiêu lố" thay vì mất hai tiếng cãi nhau giữa frontend, backend và người quản trị cơ sở dữ liệu:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Biên mạng &amp; TLS (Cloudflare + nginx)</span><span class="lz-v">Phần ngân sách: ~15&ndash;25% RTT phía người dùng. Đo bằng TTFB và log thời gian upstream của nginx. Phụ trách: đội Hạ tầng / Platform.</span></div>
  <div class="lz-layer"><span class="lz-k">Xác thực &amp; Middleware (Node.js / Spring)</span><span class="lz-v">Phần ngân sách: ~10% (kiểm tra JWT, rate-limit, kiểm dữ liệu đầu vào). Tuyệt đối không chặn event loop.</span></div>
  <div class="lz-layer"><span class="lz-k">CSDL &amp; Bộ đệm (PostgreSQL / Redis)</span><span class="lz-v">Phần ngân sách: ~55&ndash;65% (thời gian chờ pool + chạy truy vấn). Phụ trách: đội sở hữu endpoint, kiểm bằng <code>pg_stat_statements</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Đóng gói JSON &amp; Trả về (Serialization)</span><span class="lz-v">Phần ngân sách: ~10&ndash;15% (tuần tự hoá JSON, giới hạn kích thước payload, nén). Chặn thoái lui bằng microbenchmark trong CI (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">Bài 12.3</a>).</span></div>
</div>

<p><strong>Demo 1 &mdash; Danh mục SLO theo endpoint, tách chặng độ trễ và định tuyến cảnh báo tới đúng người phụ trách (đo trước/sau thật):</strong> Tệp <code>chay/perf-12-5-van-hoa/01-endpoint-slo-owner-gate.mjs</code> dựng máy chủ HTTP Node.js thật trên <code>127.0.0.1:19745</code> phục vụ đủ 4 endpoint của LabFlow dưới máy tạo tải <strong>mô hình mở</strong> <code>80 RPS</code> (45% xem phòng, 30% đặt phòng, 20% tìm kiếm, 5% xuất CSV). Mỗi phản hồi trả kèm số đo từng chặng (<code>x-stage-auth</code>, <code>x-stage-db</code>, <code>x-stage-ser</code>). Ở Pha 1 (TRƯỚC), <code>POST /api/bookings</code> quét tuyến tính trên 25.000 bản ghi chưa có chỉ mục; ở Pha 2 (SAU), <code>@team-booking</code> thay bằng tra cứu chỉ mục <code>O(1)</code> rồi đo lại dưới đúng mức tải đó.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-12-5-van-hoa/01-endpoint-slo-owner-gate.mjs (tach rieng p95BudgetMs va sloThresholdMs)</span>
const SLO_CATALOG = [
  { key: &#39;GET /api/rooms&#39;, tier: &#39;Tier-1&#39;, owner: &#39;@team-catalog&#39;, p95BudgetMs: 25, sloThresholdMs: 40, goodReqSlo: 0.99 },
  { key: &#39;POST /api/bookings&#39;, tier: &#39;Tier-0&#39;, owner: &#39;@team-booking&#39;, p95BudgetMs: 40, sloThresholdMs: 50, goodReqSlo: 0.995 },
  { key: &#39;GET /api/search&#39;, tier: &#39;Tier-1&#39;, owner: &#39;@team-catalog&#39;, p95BudgetMs: 60, sloThresholdMs: 90, goodReqSlo: 0.98 },
  { key: &#39;GET /api/admin/export-csv&#39;, tier: &#39;Tier-2&#39;, owner: &#39;@team-ops&#39;, p95BudgetMs: 250, sloThresholdMs: 250, goodReqSlo: 0.95 },
];

const bad = rows.filter((r) =&gt; r.status !== 200 || r.ms &gt; ep.sloThresholdMs).length;
const badRate = rows.length ? bad / rows.length : 0;
const errorBudget = 1 - ep.goodReqSlo;
const burnRate = badRate / errorBudget;
const pass = p95 &lt;= ep.p95BudgetMs &amp;&amp; badRate &lt;= errorBudget;</code></pre>

<p>Chạy thử Demo 1 trên máy bạn (Node 22+, không cần cài gói npm nào):</p>
<pre><code class="language-bash">node chay/perf-12-5-van-hoa/01-endpoint-slo-owner-gate.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy &mdash; số trên máy bạn sẽ khác):</p>
<div class="out">=== DEMO 1: ENDPOINT SLO CATALOG, LATENCY BUDGETS &amp; OWNER ROUTING ===
Host: darwin arm64 | Node v26.8.1 | Server: http://127.0.0.1:19745

--- PHASE 1 (BEFORE): POST /api/bookings has unindexed full scan (Open model: 80 RPS, 176 requests) ---
Endpoint                  | Tier   | Owner         | Req | p95(ms) | p95Bud | SLO(ms) |  Bad%  | BurnRate | Status
--------------------------+--------+---------------+-----+---------+--------+---------+--------+----------+---------
GET /api/rooms            | Tier-1 | @team-catalog |  81 |     6.5 |   25ms |  &lt;=40ms |   0.0% |     0.0x | PASS
POST /api/bookings        | Tier-0 | @team-booking |  54 |    59.5 |   40ms |  &lt;=50ms | 100.0% |   200.0x | BREACHED
GET /api/search           | Tier-1 | @team-catalog |  33 |    14.7 |   60ms |  &lt;=90ms |   0.0% |     0.0x | PASS
GET /api/admin/export-csv | Tier-2 | @team-ops     |   8 |    94.5 |  250ms | &lt;=250ms |   0.0% |     0.0x | PASS
Auto-routing -&gt; Page @team-booking [Tier-0]: POST /api/bookings p95=59.5ms &gt; 40ms, burn=200.0x (&gt; 50ms)
  Stage p95 attribution: auth=0.6ms (budget 4ms), db=58.4ms (budget 28ms -&gt; OVER), serialize=0.0ms (budget 8ms)

--- PHASE 2 (AFTER): @team-booking replaced full scan with O(1) index (Open model: 80 RPS, 176 requests) ---
Endpoint                  | Tier   | Owner         | Req | p95(ms) | p95Bud | SLO(ms) |  Bad%  | BurnRate | Status
--------------------------+--------+---------------+-----+---------+--------+---------+--------+----------+---------
GET /api/rooms            | Tier-1 | @team-catalog |  81 |     6.4 |   25ms |  &lt;=40ms |   0.0% |     0.0x | PASS
POST /api/bookings        | Tier-0 | @team-booking |  54 |     8.9 |   40ms |  &lt;=50ms |   0.0% |     0.0x | PASS
GET /api/search           | Tier-1 | @team-catalog |  33 |    15.0 |   60ms |  &lt;=90ms |   0.0% |     0.0x | PASS
GET /api/admin/export-csv | Tier-2 | @team-ops     |   8 |    93.2 |  250ms | &lt;=250ms |   0.0% |     0.0x | PASS
Auto-routing: 0 SLO breaches — all owners green.</div>

<p>Hãy đọc kỹ hai chi tiết đáng giá trong output trên:</p>
<ul>
  <li><strong>Chia tầng SLO triệt tiêu báo động giả:</strong> Ở Pha 1, <code>GET /api/admin/export-csv</code> chạy ở mức <code>p95 = 94,5 ms</code> &mdash; chậm hơn rõ rệt so với <code>POST /api/bookings</code> (<code>59,5 ms</code>) &mdash; nhưng vẫn <strong><code>PASS</code></strong> vì ngân sách Tier-2 của nó là <code>250 ms</code>. Ngược lại, <code>POST /api/bookings</code> vỡ cả ngân sách <code>p95</code> (<code>40 ms</code>) lẫn ngưỡng SLO <code>&le; 50 ms</code> (99,5%) với tốc độ đốt <strong><code>200,0x</code></strong>, lập tức gọi đích danh <code>@team-booking</code> kèm số đo <code>p95</code> từng chặng chỉ rõ chặng <code>db = 58,4 ms</code> đã vượt mức trần <code>28 ms</code>.</li>
  <li><strong>Đo trước, sửa đúng một chỗ, đo lại:</strong> Thay quét tuyến tính bằng tra cứu chỉ mục <code>O(1)</code> kéo <code>p95</code> của <code>POST /api/bookings</code> từ <strong><code>59,5 ms</code> xuống <code>8,9 ms</code></strong> (nhanh hơn <strong>6,7&times;</strong>) mà không làm xáo trộn endpoint nào khác.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; ghi <code>owner: @backend-all</code> hoặc áp một ngưỡng độ trễ chung cho cả hệ thống.</strong> Khi cảnh báo đổ vào nhóm chat 15 người mà không có một chủ sở hữu duy nhất, ai cũng nghĩ "chắc người khác đang xem" (hiệu ứng người đứng xem). Còn nếu áp cứng <code>p95 &lt; 100 ms</code> cho mọi route, các tác vụ xuất báo cáo nặng sẽ báo động giả liên tục cho tới khi cả đội tắt thông báo. Luôn gán <strong>một đội hoặc một vai trò phụ trách rõ ràng theo nhóm endpoint</strong> (khớp với tệp <code>CODEOWNERS</code> trên GitHub) và <strong>tách riêng ngân sách theo bậc ưu tiên (Tier)</strong>.</p></div>

<h3>2. Sự cố chậm cũng là sự cố &mdash; phát hiện suy giảm âm thầm và viết Performance Postmortem (Demo 2)</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-4-postmortem">Agile Teamwork 5.4 &mdash; Báo cáo sau sự cố (postmortem)</a> và <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-11-3-postmortem-nho">Debug có phương pháp 11.3 &mdash; Postmortem nhỏ</a>: bạn đã biết khung ngôn ngữ không đổ lỗi, dòng thời gian, 5 Whys và việc cần làm cho lỗi phần mềm nói chung. Quy trình ứng phó trực ca, ma trận phân mức SEV1&ndash;SEV4 và buổi họp rà soát postmortem chính thức bạn sẽ học kỹ ở khoá <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>. Ở đây ta đi thẳng vào <strong>vì sao sự cố chậm thường lọt lưới cảnh báo 5xx</strong> và <strong>6 bằng chứng đặc thù một Performance Postmortem bắt buộc phải có</strong>.</p></div>

<p><strong>Liên tưởng đời thường &mdash; siêu thị mở cửa nhưng xếp hàng thanh toán hai tiếng:</strong> Một siêu thị đóng sập cửa cuốn là sự cố sập cứng rất dễ thấy (HTTP 500/502). Còn một siêu thị vẫn mở toang cửa, đèn sáng trưng, nhưng chỉ có đúng một quầy thu ngân bấm cực chậm khiến khách phải đứng chờ hai tiếng &mdash; chẳng có tấm biển "Đóng cửa" nào treo lên, nhưng khách bỏ giỏ hàng quay xe y như lúc đóng cửa! Trong vận hành phần mềm, tình trạng đó gọi là <strong>grey failure (suy giảm âm thầm / lỗi xám)</strong>: máy chủ vẫn trả <code>HTTP 200 OK</code>, healthcheck vẫn xanh, nhưng độ trễ đuôi đã vượt ngưỡng chịu đựng của người dùng và ngưỡng timeout của proxy. Vì thế giới SRE mới có câu: <strong>&ldquo;Chậm chính là sập kiểu mới (Slow is the new down).&rdquo;</strong></p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 &middot; Phát hiện</span><span class="lz-t">Cảnh báo tốc độ đốt độ trễ</span><span class="lz-d">Bắt tỉ lệ request vượt ngưỡng SLO (ms), không chỉ canh 5xx &mdash; phát hiện lỗi xám trước khi người dùng khiếu nại.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 &middot; Tuyên bố &amp; Cầm máu</span><span class="lz-t">Xử lý như sự cố SEV</span><span class="lz-d">Lùi bản deploy, tắt cờ tính năng hoặc xả bớt tải Tier-2 trước; nhớ chụp nhanh 30 giây profile/SQL trước khi khởi động lại.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 &middot; Postmortem không đổ lỗi</span><span class="lz-t">Lưu bằng chứng hiệu năng</span><span class="lz-d">Ghi đủ p50/p95/p99, RPS, bão hoà USE/RED, flame graph hoặc EXPLAIN và % ngân sách đã đốt &mdash; soi lỗ hổng quy trình, không trách cá nhân.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 &middot; Khoá chốt vĩnh viễn</span><span class="lz-t">Biến thành cổng CI</span><span class="lz-d">Chuyển nguyên nhân gốc thành bài benchmark/ngưỡng chặn trong CI (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">Bài 12.3</a>) hoặc luật kiểm migration để lỗi không quay lại.</span></div>
</div>

<p><strong>Demo 2 &mdash; Chứng minh bộ giám sát chỉ canh 5xx bị mù hoàn toàn khi xảy ra sự cố chậm (đo thật):</strong> Tệp <code>chay/perf-12-5-van-hoa/02-slowness-incident-detector.mjs</code> mở một máy chủ HTTP thật trên <code>127.0.0.1:19746</code> <strong>không bao giờ trả mã 500</strong> &mdash; mọi phản hồi đều là <code>200 OK</code>. Qua 4 cửa sổ liên tiếp dưới tải mở <code>40 RPS</code>, ta lần lượt đi qua trạng thái bình thường, một bản deploy xấu gây quét chậm (<code>~95 ms</code>), một đợt dồn khoá đẩy độ trễ vượt ngưỡng timeout của client/proxy (<code>110 ms</code>, mô phỏng proxy hay Cloudflare cắt kết nối treo), rồi cầm máu quay về <code>~10 ms</code>. Hãy so hai cột cuối <code>5xx-Monitor</code> và <code>Latency-SLO</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-12-5-van-hoa/02-slowness-incident-detector.mjs (so sanh canh bao 5xx vs Latency-SLO)</span>
const rate5xx = err5xx / rows.length;
const rateTimeout = timeouts / rows.length;
const rateBad = badLatency / rows.length;
const burnRate = rateBad / (1 - GOOD_REQ_SLO); <span class="tok-comment">// SLO = 99.0% &lt;= 40ms (p99 &lt;= 40ms) -&gt; ngan sach = 1.0%</span>

const legacy5xxAlert = rate5xx &gt; 0.01 ? &#39;FIRING&#39; : &#39;GREEN&#39;;
const latencySloAlert = burnRate &gt;= 14.4 ? &#39;SEV2-PAGE&#39; : burnRate &gt;= 2 ? &#39;TICKET&#39; : &#39;GREEN&#39;;</code></pre>

<p>Con số <code>14,4</code> lấy từ đâu? <strong><code>14,4&times;</code></strong> là ngưỡng đốt nhanh (fast-burn) chuẩn của Google SRE: đốt hết <strong>2% ngân sách lỗi 30 ngày (720 giờ) chỉ trong 1 giờ</strong> (<code>720 &times; 0,02 = 14,4</code>), còn <code>2&times;</code> là ngưỡng đốt chậm để mở ticket xử lý trong giờ làm việc. Trong bài lab này ta nén cửa sổ xuống <code>1,8 giây</code> để demo chạy xong trong vài giây; lên production, bạn cần ghép cặp cửa sổ dài + ngắn (vd 1 giờ + 5 phút) để tránh báo động giả khi có nhiễu thoáng qua như đã học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Bài 9.3</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">System Design 1.4</a>.</p>

<p>Chạy thử Demo 2 trên máy bạn:</p>
<pre><code class="language-bash">node chay/perf-12-5-van-hoa/02-slowness-incident-detector.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy &mdash; số trên máy bạn sẽ khác):</p>
<div class="out">=== DEMO 2: GREY FAILURE (SLOWNESS INCIDENT) vs 5xx-ONLY MONITORING ===
Host: darwin arm64 | Node v26.8.1 | Server: http://127.0.0.1:19746
SLO: 99.0% requests &lt;= 40ms (budget = 1.0%) | Client/Proxy Timeout: 110ms

Window               |   p50   |   p95   |   p99   |  5xx% | Timeout% | BurnRate | 5xx-Monitor | Latency-SLO
---------------------+---------+---------+---------+-------+----------+----------+-------------+------------
T+00s..02s Normal    |  12.4ms |  14.5ms |  15.1ms |  0.0% |     0.0% |     0.0x | GREEN       | GREEN
T+02s..04s BadDeploy |  98.8ms | 101.1ms | 101.3ms |  0.0% |     0.0% |   100.0x | GREEN       | SEV2-PAGE
T+04s..06s LockPile  | 110.8ms | 111.6ms | 112.2ms |  0.0% |   100.0% |   100.0x | GREEN       | SEV2-PAGE
T+06s..08s Mitigated |  13.8ms |  16.7ms |  17.1ms |  0.0% |     0.0% |     0.0x | GREEN       | GREEN

--- AUTO-GENERATED PERFORMANCE POSTMORTEM TIMELINE SUMMARY ---
Incident detected by 5xx-only monitor  : NO (stayed GREEN across all 4 windows)
Incident detected by Latency-SLO alert : YES (T+02s..04s BadDeploy -&gt; SEV2-PAGE)
Peak client timeout / user drop-off    : 100.0% despite 0.0% HTTP 5xx
Peak latency error-budget burn rate    : 100.0x (100x = 100% requests violating SLO)
Total SLO-violating requests in drill  : 144/288 (50.0%)
Mitigation verified at                 : T+06s..08s Mitigated (p95 back to 16.7ms)</div>

<p>Hãy dừng lại ở dòng thứ ba: trong cửa sổ <code>LockPile</code>, <strong><code>100,0%</code> người dùng bị cắt timeout và không đặt được phòng</strong>, vậy mà <strong><code>5xx-Monitor</code> vẫn báo <code>GREEN</code></strong> vì backend không hề ném ngoại lệ 500! Quan trọng hơn nữa: bộ phát hiện <code>Latency-SLO</code> đã gọi <code>SEV2-PAGE</code> sớm hơn hẳn một cửa sổ (ngay ở <code>BadDeploy</code> khi <code>p95</code> vọt từ <code>14,5 ms</code> lên <code>101,1 ms</code>, <em>trước khi</em> tỉ lệ timeout chạm 100%). Khoảng đệm phát hiện sớm đó chính là ranh giới giữa một cú lùi bản 2 phút và một trận sập kéo dài 40 phút.</p>

<div class="note-ct"><strong>Bài học thật trên cuongthai.com:</strong> Hai trải nghiệm thật trên cuongthai.com cho thấy vì sao sự chậm là rủi ro vận hành hạng nhất. Thứ nhất, <strong>Cloudflare cắt mọi request chạy quá ~100&ndash;125 giây bằng mã lỗi 524</strong> &mdash; tức là một yêu cầu AI chạy chậm sẽ biến thành lỗi chết cứng nếu không tách sang đường stream hoặc chạy nền. Thứ hai, lỗi <code>Upstream stream ended without a terminal response event</code> từng suýt bị ghi vào sổ là "model AI hỏng", nhưng khi đo lại lúc hệ thống vắng thì mới lộ ra nguyên nhân thật là <strong>do tải chạy chồng</strong> từ một phép đo khác. Trước khi đổ lỗi cho code hay model trong postmortem, luôn kiểm xem có tải nền nào đang chạy chồng lúc đó không.</div>

<p><strong>Performance Postmortem khác gì postmortem lỗi thông thường?</strong> Postmortem lỗi 500 thường chỉ dán stack trace và dòng log ngoại lệ. Còn một <strong>Performance Postmortem</strong> bắt buộc phải lưu đủ 6 khối bằng chứng định lượng (mẫu lưu ngay trong Git cùng runbook &mdash; đoạn văn bản mẫu dưới đây không chạy thành chương trình):</p>

<pre><code class="language-text"># Mẫu Performance Postmortem (không chạy — lưu tại docs/postmortems/YYYY-MM-DD-slug.md)
1. Metadata &amp; Tác động : Ngày, mức SEV, Người phụ trách (@team-booking), Thời lượng, % Ngân sách độ trễ đã đốt
2. Triệu chứng người dùng: p50/p95/p99 trước vs trong vs sau sự cố, RPS lúc cháy, tỉ lệ Client Timeout / Cloudflare 524
3. Bằng chứng nút thắt  : Ảnh chụp USE/RED (CPU/pool/đĩa), so sánh flame graph (Bài 12.4) hoặc EXPLAIN/pg_stat_statements (Bài 8.2)
4. Dòng thời gian (UTC) : SHA bản deploy -&gt; Cảnh báo đốt độ trễ nổ -&gt; Chụp xong profile -&gt; Cầm máu xong -&gt; Hồi phục hoàn toàn
5. Yếu tố góp phần (Không đổ lỗi): Vì sao xảy ra? Vì sao cổng CI (Bài 12.3) và staging không chặn được trước?
6. Việc cần làm (Owner + Hạn chót): [Phòng] kiểm tra index migration; [Bắt] cảnh báo đốt độ trễ; [Giảm nhẹ] đặt statement_timeout</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; khởi động lại container ngay lập tức làm mất sạch hiện trường, hoặc viết postmortem kiểu chỉ mặt đặt tên cá nhân.</strong> Khởi động lại giúp web chạy lại nhanh, nhưng nếu bạn chưa có profiling liên tục (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-4-continuous">Bài 12.4</a>) mà xoá sạch trạng thái <code>pg_stat_activity</code> / CPU / heap mà không kịp lưu 30 giây chứng cứ, tuần sau sự cố chậm y hệt sẽ lặp lại. Tệ ngang ngửa là viết: <em>&ldquo;Nguyên nhân gốc: Thực tập sinh B quên đánh index.&rdquo;</em> Trong văn hoá không đổ lỗi (sách Google SRE, chương <em>Postmortem Culture</em>), con người rồi sẽ có lúc sơ suất khi gấp tiến độ; nguyên nhân gốc thật sự là <strong>hệ thống đã cho phép một câu truy vấn thiếu index trên bảng nóng đi thẳng lên production mà không có bước kiểm migration hay tải thử trên staging</strong>.</p></div>

<h3>3. Báo cáo hiệu năng hằng tháng: một trang số liệu thay cho 40 biểu đồ không ai xem (Demo 3)</h3>

<p><strong>Liên tưởng đời thường &mdash; tờ kết quả tổng kết khám sức khoẻ:</strong> Đi khám tổng quát xong, bác sĩ không đưa bạn một xấp 50 tấm phim X-quang rồi bảo "tự đọc đi". Bạn nhận được <strong>một tờ tóm tắt 1 trang</strong> khoanh đỏ chỉ số nào xấu đi, chỉ số nào đẹp lên, và đúng 3 việc cần đổi trong tháng tới. Tech lead và Product Manager (PM) cũng cần đúng thứ đó cho hệ thống: một bản <strong>Báo cáo hiệu năng hằng tháng (Monthly Performance Review &mdash; MPR)</strong> gọn trong một màn hình, họp duyệt trong 15&ndash;30 phút.</p>

<p>Một bản MPR hiệu quả trả lời đúng 5 câu hỏi bằng số liệu bạn đã học thu thập từ Chương 11 và 12:</p>
<ol>
  <li><strong>Sức khoẻ SLO &amp; ngân sách theo từng người phụ trách:</strong> Mỗi endpoint quan trọng còn bao nhiêu % ngân sách độ trễ tháng này? Có endpoint nào tụt xuống <code>&le; 0%</code> (kích hoạt <strong>Đóng băng tính năng có khoanh vùng</strong> riêng cho dịch vụ đó để trả nợ hiệu năng) hay dưới <code>25%</code> (bật cổng review hiệu năng bắt buộc) không?</li>
  <li><strong>Xu hướng so với tháng trước:</strong> <code>p95</code>/<code>p99</code> có đang bò chậm lên +10% hay +20% không? Kiểu suy giảm "luộc ếch từ từ" nhìn từng ngày không thấy, nhưng đặt cạnh tháng trước sẽ lộ ngay.</li>
  <li><strong>Đường băng dung lượng &amp; chi phí:</strong> Đỉnh tải đang sát mức <code>RPS_SAFE</code> tới đâu (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Bài 12.1</a>), và đơn giá trên 1.000 request có bị đội lên không (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-2-chi-phi">Bài 12.2</a>)?</li>
  <li><strong>Hiệu quả cổng CI &amp; tiến độ hành động sau postmortem:</strong> Cổng benchmark CI (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">Bài 12.3</a>) và Lighthouse CI (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-4-lighthouse-ci">Bài 11.4</a>) đã chặn được bao nhiêu PR làm chậm trước khi gộp nhánh? Các đầu việc từ postmortem tháng trước đã đóng hết chưa?</li>
  <li><strong>2&ndash;3 ưu tiên hàng đầu cho tháng tới:</strong> Rõ người phụ trách, rõ con số mục tiêu và hạn chót &mdash; tuyệt đối không liệt kê một danh sách ước mơ 20 dòng rồi để đó.</li>
</ol>

<p><strong>Demo 3 &mdash; Tự động tổng hợp Báo cáo hiệu năng 1 trang từ 30 ngày dữ liệu SQLite (chạy thật):</strong> Tệp <code>chay/perf-12-5-van-hoa/03-monthly-perf-report.mjs</code> nạp 30 ngày bản ghi telemetry của 4 endpoint LabFlow cùng nhật ký cổng CI vào <code>node:sqlite</code>, tính lượng ngân sách độ trễ còn lại của từng owner, tự động đối chiếu với Chính sách ngân sách lỗi và in ra đúng mẫu báo cáo 1 trang sẵn sàng gửi cho tech lead.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-12-5-van-hoa/03-monthly-perf-report.mjs (trung vi p95 theo ngay + p95 ngay te nhat + chinh sach)</span>
function policyFor(remainingPct) {
  if (remainingPct &lt;= 0) return &#39;FEATURE FREEZE (pay perf debt)&#39;;
  if (remainingPct &lt; 25) return &#39;HIGH-RISK GATE (perf review)&#39;;
  if (remainingPct &lt; 50) return &#39;CANARY + TIGHT REVIEW&#39;;
  return &#39;NORMAL RELEASE&#39;;
}

const medianDailyP95 = median(dailyP95s); <span class="tok-comment">// trung vi that (khong dung AVG(p95))</span>
const allowedBad = r.month_reqs * (1 - r.good_slo);
const remainingPct = ((allowedBad - r.month_bad) / allowedBad) * 100;</code></pre>

<p>Chạy thử Demo 3 trên máy bạn (cần Node 22.13+ có sẵn <code>node:sqlite</code>):</p>
<pre><code class="language-bash">node chay/perf-12-5-van-hoa/03-monthly-perf-report.mjs</code></pre>

<p>Kết quả chạy thật trên máy soạn (macOS arm64, Node v26.8.1):</p>
<div class="out">================================================================================================================
       LABFLOW MONTHLY PERFORMANCE REVIEW (1-PAGE EXECUTIVE &amp; ENGINEERING SUMMARY — OCT 2026)
================================================================================================================
Endpoint                  | Tier   | Owner         | Median daily p95 | Worst-day p95 | BudgetLeft | Peak/Safe | Policy Trigger
--------------------------+--------+---------------+------------------+---------------+------------+-----------+-----------------------------
POST /api/bookings        | Tier-0 | @team-booking | 41.0ms (-21%)    |       148.0ms |     -66.5% |       88% | FEATURE FREEZE (pay perf debt)
GET /api/rooms            | Tier-1 | @team-catalog | 24.5ms (-16%)    |        24.5ms |      81.1% |       50% | NORMAL RELEASE
GET /api/search           | Tier-1 | @team-catalog | 81.0ms (+4%)     |       114.0ms |       6.5% |       75% | HIGH-RISK GATE (perf review)
GET /api/admin/export-csv | Tier-2 | @team-ops     | 225.0ms (-6%)    |       225.0ms |      71.9% |       44% | NORMAL RELEASE

--- CI REGRESSION GATE &amp; CAPACITY HIGHLIGHTS ---
CI Performance Gate (Lesson 12.3): 3/5 benchmarked PRs blocked before merging into main.
Capacity Runway Alert (Lesson 12.1): POST /api/bookings peak hit 88% of RPS_SAFE (118/134 RPS) — review scaling plan before registration week.

--- TOP ACTION ITEMS ASSIGNED FOR NEXT MONTH ---
- [P0] @team-booking: POST /api/bookings exhausted monthly latency budget (-66.5%, worst day p95=148ms). Freeze non-urgent features until regression test + index audit land.
- [P1] @team-catalog: GET /api/search drifting near budget (6.5% left, peak=75% of safe capacity). Schedule EXPLAIN + pagination audit next sprint.</div>

<p>Hãy chú ý hai quyết định quan trọng trong tờ báo cáo 1 trang này. Thứ nhất, ta cố ý <strong>không bao giờ dùng <code>AVG(p95)</code></strong> qua các ngày &mdash; lấy trung bình cộng của phân vị là sai toán học (nhất là khi ngày 12 có 95.000 request còn ngày thường chỉ 50.000); khi chưa có histogram thô cả tháng để gọi <code>histogram_quantile</code>, tách riêng hai cột <strong><code>Median daily p95</code></strong> (trung vị thật của p95 theo ngày) và <strong><code>Worst-day p95</code></strong> mới trung thực. Thứ hai, hãy nhìn cái bẫy mà bảng này lật tẩy: nếu chỉ liếc qua <code>Median daily p95</code> của <code>POST /api/bookings</code> (<code>41,0 ms</code>, giảm hẳn <code>-21%</code> so với <code>52 ms</code> tháng trước nhờ bản vá từ ngày 14), bạn sẽ tưởng tháng vừa rồi quá mỹ mãn! Nhưng cột <strong><code>Worst-day p95 = 148,0 ms</code></strong> cùng <strong><code>BudgetLeft = -66,5%</code></strong> lập tức chỉ ra rằng chỉ hai ngày sự cố (ngày 12&ndash;13) đã đốt sạch <strong>166,5%</strong> ngân sách cả tháng, kèm cảnh báo <code>Peak/Safe = 88%</code> trước tuần mở đăng ký. Tương tự, <code>GET /api/search</code> nhìn ngày trung vị rất êm (<code>81,0 ms</code>, <code>+4%</code>), nhưng <code>Worst-day p95 = 114,0 ms</code> và <strong><code>6,5%</code></strong> ngân sách còn lại đã bắt trọn xu hướng chậm dần từ ngày 20 <em>trước khi</em> nó kịp nổ chuông nửa đêm.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; báo cáo hiệu năng hằng tháng chỉ ghi một con số độ trễ trung bình.</strong> Lấy trung bình suốt 30 ngày sẽ xoá sạch dấu vết của một sự cố kéo dài hai tiếng giờ cao điểm và che giấu đuôi phân phối (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-1-1-do-tre">Bài 1.1</a>). Luôn đặt xu hướng <code>p95</code>/<code>p99</code> cạnh <strong>% ngân sách độ trễ còn lại</strong> và <strong><code>p95</code> ngày tệ nhất</strong> để không đợt chậm nào trốn được sau những đêm vắng khách.</p></div>

<h3>4. Tránh tối ưu sớm: đọc đủ câu nói của Donald Knuth và luật "Đo rồi mới sửa" (Demo 4)</h3>

<p>Gần như lập trình viên nào cũng từng nghe một nửa câu nói nổi tiếng năm 1974 của nhà khoa học máy tính <strong>Donald Knuth</strong> trong bài báo <em>Structured Programming with go to Statements</em>: <em>&ldquo;Tối ưu sớm là cội nguồn của mọi tai hoạ (Premature optimization is the root of all evil).&rdquo;</em> Nhiều người cắt nửa câu đó ra làm cái cớ bỏ mặc hiệu năng. Hãy đọc đầy đủ cả hai vế của Knuth: ông viết rằng ta nên quên đi các <em>tối ưu lặt vặt</em> trong khoảng 97% thời gian &mdash; <strong>&ldquo;Nhưng ta không được bỏ lỡ cơ hội ở 3% đường nóng quyết định.&rdquo;</strong></p>

<p>Làm sao phân biệt giữa <strong>tối ưu sớm có hại (premature optimization)</strong> với <strong>vệ sinh kỹ thuật cơ bản (basic hygiene)</strong> mà kỹ sư nào cũng nên làm ngay từ đầu? Hãy dùng bảng đối chiếu này trước khi sửa một dòng code nào:</p>

<table>
  <thead>
    <tr>
      <th>Tối ưu sớm có hại (Nên tránh)</th>
      <th>Vệ sinh kỹ thuật cơ bản (Luôn làm &mdash; KHÔNG phải tối ưu sớm)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Viết lại đoạn <code>.map()/.filter()</code> dễ đọc thành nối chuỗi thủ công khó hiểu hay mẹo thao tác bit khi chưa hề chạy profiler.</td>
      <td>Đặt index cho khoá ngoại và cột tra cứu chính ngay lúc thiết kế bảng.</td>
    </tr>
    <tr>
      <td>Dựng cụm Redis phân tán + Kafka cho một bản thử nghiệm MVP mới có 5 request mỗi phút.</td>
      <td>Tránh vòng lặp N+1 lộ liễu trong handler và luôn đặt <code>LIMIT</code> / phân trang cho API trả danh sách.</td>
    </tr>
    <tr>
      <td>Ngồi cả tuần tối ưu route xuất CSV nội bộ chạy 2 lần/ngày, trong khi bỏ mặc nút đặt phòng Tier-0 chậm 400 ms.</td>
      <td>Dùng connection pool, đặt timeout HTTP/DB, và stream tệp lớn thay vì đọc cả tệp vào RAM.</td>
    </tr>
    <tr>
      <td>Tối ưu một hàm định dạng tốn 0,07 ms trong khi truy vấn CSDL đang ngốn 3,6 ms (86% tổng thời gian).</td>
      <td>Đo mốc ban đầu, đọc profiler hoặc <code>EXPLAIN (ANALYZE, BUFFERS)</code>, rồi sửa đúng phần chiếm tỉ trọng lớn nhất.</td>
    </tr>
  </tbody>
</table>

<p>Trước khi mở bất kỳ Pull Request nào gắn nhãn "tối ưu hiệu năng", hãy cho nó đi qua bộ lọc 4 câu hỏi sau:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nó có đụng tới SLO hoặc đường băng dung lượng không?</div><div class="lz-nsub">Kiểm tra Danh mục SLO và Báo cáo hằng tháng. Nếu endpoint còn 85% ngân sách và tải thấp, dừng lại làm việc khác có ích hơn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Đã có profile chứng minh chặng đó chiếm &gt;10% tổng thời gian chưa?</div><div class="lz-nsub">Theo Định luật Amdahl, tối ưu một chặng chỉ chiếm 2% thời gian request thì DÙ làm nó nhanh vô cực cũng KHÔNG BAO GIỜ giảm quá 2% độ trễ tổng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cái giá độ phức tạp có xứng đáng không?</div><div class="lz-nsub">Mỗi lớp cache rườm rà hay bộ phân tích tự viết đều cộng thêm bề mặt lỗi và công bảo trì. Ưu tiên cách sửa gọn (index, xoá N+1) trước mẹo phức tạp.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đã đo trước &amp; sau và khoá lại bằng test trong CI chưa?</div><div class="lz-nsub">Mô tả PR không có bảng số đo trước/sau = không duyệt gộp nhánh. Khoá thành quả bằng ngưỡng benchmark hoặc test đếm số truy vấn.</div></div></div>
</div>

<p><strong>Demo 4 &mdash; Kiểm chứng Định luật Amdahl và cái bẫy tối ưu sớm trên API SQLite thật 120.000 dòng (đo thật):</strong> Tệp <code>chay/perf-12-5-van-hoa/04-premature-optimization-trap.mjs</code> dựng máy chủ HTTP trên <code>127.0.0.1:19747</code> phục vụ <code>GET /api/rooms/detail?roomId=...</code> đọc từ bảng <code>node:sqlite</code> thật 120.000 dòng dưới tải mở <code>90 RPS</code>. Ta so sánh 3 phiên bản trên đúng cùng một máy chủ:</p>
<ul>
  <li><strong>V0 Baseline:</strong> Code JS sạch, dễ đọc (<code>.map()</code> + <code>JSON.stringify</code>), nhưng bảng CSDL thiếu chỉ mục ghép <code>(room_id, status)</code>.</li>
  <li><strong>V1 Tối ưu sớm sai chỗ (Premature JS Hack):</strong> Lập trình viên đoán mò "chắc <code>.map()</code> với <code>JSON.stringify</code> chậm" mà không đo, bèn viết lại thành vòng <code>for</code> nối chuỗi JSON thủ công khó đọc, còn CSDL giữ nguyên.</li>
  <li><strong>V2 Tối ưu theo số đo (Measured DB Index):</strong> Giữ nguyên toàn bộ code JS sạch sẽ, chỉ thêm đúng một lệnh <code>CREATE INDEX</code> vào đúng nút thắt CSDL mà phép đo chặng chỉ ra.</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// chay/perf-12-5-van-hoa/04-premature-optimization-trap.mjs (JS sach vs meo toi uu som vs index dung cho)</span>
function formatClean(rows) {
  const items = rows.map((r) =&gt; ({
    id: r.id, student: r.student_code,
    hours: Number((r.duration_min / 60).toFixed(2)),
    label: &#96;&#36;{r.student_code} (&#36;{r.duration_min}m)&#96;,
  }));
  return JSON.stringify({ count: items.length, items: items.slice(0, 20) });
}
<span class="tok-comment">// V2 giu nguyen formatClean(), chi sua dung nut that chiem 86% tong thoi gian:</span>
db.exec(&#39;CREATE INDEX idx_bookings_room_status ON bookings(room_id, status);&#39;);</code></pre>

<p>Chạy thử Demo 4 trên máy bạn:</p>
<pre><code class="language-bash">node chay/perf-12-5-van-hoa/04-premature-optimization-trap.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy &mdash; số trên máy bạn sẽ khác):</p>
<div class="out">=== DEMO 4: PREMATURE OPTIMIZATION vs MEASURED BOTTLENECK (120,000-ROW SQLITE) ===
Host: darwin arm64 | Node v26.8.1 | Server: http://127.0.0.1:19747
Workload: Open model 90 RPS x 1.5s on GET /api/rooms/detail?roomId=...

Variant                            |  Avg DB  | Avg Fmt  | DB/Total |   p50    |   p95    |   p99
-----------------------------------+----------+----------+----------+----------+----------+---------
V0 Baseline (clean JS, NO index)   |   3.60ms |  0.072ms |    86.1% |   4.16ms |   4.57ms |   4.89ms
V1 Premature (hack JS, NO index)   |   3.60ms |  0.015ms |    87.5% |   4.07ms |   4.51ms |   4.83ms
V2 Measured (clean JS + DB index)  |   0.26ms |  0.078ms |    33.1% |   0.80ms |   1.13ms |   1.53ms

--- AMDAHL REALITY CHECK ---
V1 Premature JS hack : format stage 4.7x faster, but endpoint p95 changed by only 1.4% (code became brittle &amp; unreadable).
V2 Measured DB index : kept clean JS untouched, fixed the 86.1% bottleneck -&gt; endpoint p95 improved by 4.1x (4.57ms -&gt; 1.13ms).</div>

<p>Bảng số liệu này chấm dứt mọi tranh cãi cảm tính. Ở <code>V1</code>, người viết thật sự làm hàm định dạng nhanh hơn tới <strong><code>4,7&times;</code></strong> (<code>0,072 ms &rarr; 0,015 ms</code>, tức <strong>tăng tốc <code>370%</code></strong> &mdash; lưu ý nhanh gấp <code>N&times;</code> là tăng tốc <code>(N &minus; 1) &times; 100%</code>, ví dụ nhanh gấp <code>5&times;</code> là tăng tốc <code>400%</code> và giảm 80% thời gian, chứ không phải 500%). Nếu chỉ chạy microbenchmark riêng hàm đó, họ sẽ khoe "tăng tốc gần 400%"! Nhưng vì chặng CSDL đang chiếm tới <strong><code>86,1%</code></strong> tổng thời gian request đầu-cuối (<code>DB/Total</code>), tổng <code>p95</code> của endpoint hầu như đứng im (<code>4,57 ms &rarr; 4,51 ms</code>, chỉ đổi <code>1,4%</code>, nằm gọn trong nhiễu giữa các lần chạy), trong khi code lại biến thành mớ nối chuỗi JSON mong manh sẽ vỡ ngay khi dữ liệu có dấu ngoặc kép! Còn ở <code>V2</code>, giữ nguyên đoạn JS sạch đẹp và thêm đúng một chỉ mục cho nút thắt <code>86,1%</code> đã kéo thời gian DB giảm <strong><code>13,8&times;</code></strong> (<code>3,60 ms &rarr; 0,26 ms</code>, đưa <code>DB/Total</code> xuống còn <code>33,1%</code>) và giảm tổng <code>p95</code> của endpoint tới <strong><code>4,1&times;</code></strong> (<code>4,57 ms &rarr; 1,13 ms</code>, riêng <code>p50</code> giảm <strong><code>5,2&times;</code></strong>).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; đánh đồng "tránh tối ưu sớm" với "mặc kệ hiệu năng tới sát ngày ra mắt".</strong> Bỏ qua vệ sinh cơ bản (quên index khoá ngoại, <code>SELECT *</code> không <code>LIMIT</code>, vòng lặp N+1) sẽ tạo ra món nợ kiến trúc rất đắt để sửa về sau. Ngược lại, ngồi tối ưu tiểu tiết khi chưa đo lại tốn hàng tuần công sức mà rước thêm lỗi tinh vi. Luật rất gọn: <strong>viết code sạch và hợp lý về cấu trúc trước; đo từ đầu tới cuối; chỉ tối ưu đúng nút thắt lớn nhất mà số đo chỉ ra.</strong></p></div>

<h3>5. "Nếu… thì sao?", bài học sự cố công khai đã kiểm nguồn và góc kẻ xấu</h3>

<h4>Ba tình huống "Nếu… thì sao?" bạn sẽ gặp thật</h4>
<ul>
  <li><strong>Nếu PM ép vẫn phải đẩy tính năng mới dù ngân sách độ trễ của endpoint Tier-0 đã âm (<code>-66,5%</code>)?</strong> Đây chính là lý do <strong>Chính sách ngân sách lỗi phải được thống nhất và ký trước khi sự cố xảy ra</strong>. Đừng nói theo kiểu "dev cản trở ra tính năng", hãy trình bày thành lựa chọn kinh doanh minh bạch: <em>&ldquo;<code>POST /api/bookings</code> đã vượt quá ngân sách chậm hai bên đồng ý; hoặc ta tạm dừng tính năng mới trên riêng endpoint này 3 ngày để thêm index và test CI, hoặc lãnh đạo xác nhận bằng văn bản nới lỏng SLO tháng này.&rdquo;</em> Đưa đánh đổi lên bàn bằng số liệu sẽ chấm dứt tranh cãi cảm tính.</li>
  <li><strong>Nếu endpoint của bạn trượt SLO vì bên thứ ba (cổng thanh toán, cổng LLM) chậm chứ không phải code của bạn?</strong> Người dùng vẫn thấy trang của <em>bạn</em> bị treo. Bản postmortem vừa ghi nhận độ trễ của đối tác, vừa phải đặt câu hỏi về lớp phòng vệ của chính mình: đã có timeout ngắn, cầu dao ngắt mạch (circuit breaker), cổng dự phòng (như chuỗi 3 cổng AI kèm cầu dao nghỉ 10 phút khi gặp 401/403 của cuongthai.com), hay đẩy việc nặng ra chạy nền chưa?</li>
  <li><strong>Nếu đội chỉ có 2&ndash;4 người (như đồ án SWP391 hay web một người vận hành như cuongthai.com)?</strong> Bạn vẫn giữ đúng tinh thần văn hoá đó ở bản thu gọn: mỗi bạn phụ trách rõ một cụm API, dán bảng SLO 5 dòng ngay trong <code>README.md</code>, mỗi lần deploy hỏng hay demo giật thì viết mini-postmortem 15 dòng bằng Markdown, và họp 10 phút rà lại bảng số liệu mỗi sprint.</li>
</ul>

<h4>Những sự cố công khai nơi văn hoá &amp; postmortem không đổ lỗi tạo nên khác biệt</h4>
<ul>
  <li><strong>GitLab.com (31/01/2017):</strong> Khi tải spam làm bản sao CSDL bị trễ, một kỹ sư xoá nhầm thư mục dữ liệu trên máy <em>chính</em> thay vì máy phụ, rồi phát hiện hàng loạt cơ chế sao lưu đã hỏng im lặng từ trước (mất khoảng sáu giờ dữ liệu). Thay vì đổ lỗi và sa thải cá nhân, GitLab công bố bản postmortem minh bạch mẫu mực (<a href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">bài postmortem của GitLab</a>), tập trung sửa cảnh báo sao lưu hỏng, phân biệt rõ lời nhắc máy chính/phụ và diễn tập phục hồi định kỳ.</li>
  <li><strong>Cloudflare (18/11/2025):</strong> Lúc 11:05 UTC, một thay đổi quyền truy cập ClickHouse làm truy vấn sinh tệp cấu hình Bot Management trả dòng trùng, khiến tệp phình gần gấp đôi vượt trần cấp phát cứng 200 feature trong proxy lõi FL2 (Rust <code>unwrap()</code>) và gây lỗi 5xx toàn cầu từ 11:20 UTC. Lúc đầu đội ngũ còn nghi bị DDoS cỡ lớn (vì trang trạng thái trùng hợp cùng hỏng). Trong postmortem công khai (<a href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">blog Cloudflare</a>), họ rút ra hai chốt hệ thống: kiểm tệp cấu hình nội bộ nghiêm ngặt như dữ liệu người dùng nhập và bổ sung công tắc tắt toàn cục (kill switch) cho từng tính năng.</li>
  <li><strong>CrowdStrike (19/07/2024):</strong> Một bản cập nhật nội dung (Channel File 291) khiến ước tính <strong>8,5 triệu</strong> máy Windows (theo blog Microsoft) treo màn hình xanh. Báo cáo nguyên nhân gốc (RCA ngày 06/08/2024) chỉ rõ thiếu kiểm biên lúc biên dịch/chạy, lỗi logic ở bộ kiểm duyệt và phát hành đồng loạt không theo từng bước &mdash; minh chứng đắt giá vì sao phát hành từng bước (staged rollout) và chốt kiểm tự động là xương sống của văn hoá kỹ thuật.</li>
  <li><strong>cuongthai.com (07&ndash;08/2026):</strong> Ngay cả trên một VPS cá nhân, mỗi sự cố đều kết thúc bằng một hàng rào quy trình cụ thể: hai lượt deploy-khi-push đua nhau (03/07 &amp; 06/07/2026) &rarr; gom về một script deploy chạy tuần tự duy nhất; ảnh dựng dở thiếu route trả 404 (02/07/2026) &rarr; thêm smoke-test sau deploy chặn 404; dựng nhầm Dockerfile Alpine/musl lệch engine Prisma glibc gây 502 khoảng 7 phút (18/08/2026) &rarr; thêm chốt kiểm khởi động ảnh trước khi đẩy; đĩa tụt còn 1,8 GB khi build Next.js (18/08/2026) &rarr; dời build về máy nhà cộng job dọn đĩa hằng tuần. Chính vòng lặp <em>sự cố &rarr; tìm lỗ hổng hệ thống &rarr; thêm chốt tự động</em> là văn hoá hiệu năng thực thụ.</li>
</ul>

<h4>Góc kẻ xấu &mdash; khai thác điểm mù "chỉ canh lỗi 5xx, không có ngân sách độ trễ"</h4>
<p>Kẻ tấn công rất thích các hệ thống chỉ đặt cảnh báo 5xx và không tách ngân sách theo tầng endpoint. Thay vì dội lưu lượng thô dễ bị tường lửa WAF ở biên chặn ngay, kẻ xấu gửi các yêu cầu trông hoàn toàn hợp lệ, vẫn trả <code>200 OK</code> nhưng ép máy chủ làm việc cực nặng: bộ lọc tìm kiếm phức tạp, phân trang sâu, chuỗi regex gây kẹt CPU (ReDoS), hoặc bắn liên tục vào một route Tier-2 không có giới hạn tốc độ (như <code>/api/admin/export-csv</code> hay API thống kê nặng) cho tới khi nó chiếm sạch connection pool CSDL dùng chung và làm chết lây route Tier-0 <code>POST /api/bookings</code> (<strong>hiệu ứng hàng xóm ồn ào &mdash; noisy neighbor</strong>). Bạn sẽ học kỹ nhóm tấn công làm chậm tầng ứng dụng này ở khoá <a href="/courses/ddos-protection">DDoS Protection &amp; Traffic Defense</a>; ngay từ góc độ văn hoá thiết kế, hãy dựng sẵn 4 lớp phòng vệ:</p>
<ol>
  <li><strong>Tách ngân sách và giới hạn tốc độ (rate limit) theo bậc endpoint</strong> &mdash; không bao giờ để route đọc/xuất báo cáo nặng dùng chung hạn mức thoải mái với route đặt phòng cốt lõi.</li>
  <li><strong>Đặt timeout chặt ở mọi chặng</strong> (HTTP server, <code>statement_timeout</code> trong PostgreSQL và lời gọi ra ngoài) để truy vấn chậm thất bại sớm thay vì ôm kết nối vô thời hạn.</li>
  <li><strong>Cô lập tài nguyên kiểu vách ngăn (bulkhead):</strong> cấp riêng pool hoặc bản sao chỉ đọc (read replica) cho truy vấn báo cáo nặng để chúng không rút cạn pool của đường ghi Tier-0.</li>
  <li><strong>Cảnh báo tốc độ đốt ngân sách độ trễ:</strong> phát hiện tấn công làm chậm ngầm trong vài phút ngay cả khi tỉ lệ lỗi 5xx vẫn bằng 0%.</li>
</ol>

<h3>Ở công ty làm thế nào</h3>

<p>Ở các công ty kỹ thuật bài bản (và cả các dự án outsourcing lớn tại FPT Software), văn hoá hiệu năng không dựa vào những đêm thức trắng chữa cháy trước ngày giao hàng, mà chạy theo một nhịp 4 chu kỳ đều đặn:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Mỗi Pull Request (Vài phút)</div><div class="lz-nsub">Chạy tự động smoke test k6 + cổng microbenchmark (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">Bài 12.3</a>) + Lighthouse CI (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-11-4-lighthouse-ci">Bài 11.4</a>) + bắt buộc <code>CODEOWNERS</code> duyệt mọi migration CSDL.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Mỗi tuần (15 phút)</div><div class="lz-nsub">Người trực ca rà phiếu cảnh báo đốt độ trễ, so flame graph từ profiling liên tục (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-4-continuous">Bài 12.4</a>) và kiểm tiến độ đóng các việc từ postmortem &mdash; dập lửa từ lúc mới âm ỉ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Mỗi tháng (30 phút)</div><div class="lz-nsub">Tech Lead + PM đọc cùng nhau Báo cáo hiệu năng 1 trang (Demo 3): ngân sách còn lại của từng endpoint, đường băng dung lượng (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Bài 12.1</a>), chi phí/1.000 req (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-2-chi-phi">Bài 12.2</a>), và chốt 2&ndash;3 ticket hiệu năng vào sprint kế.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Mỗi quý (60 phút)</div><div class="lz-nsub">Rà soát lại ngưỡng SLO theo hành vi người dùng mới, cập nhật danh sách owner khi nhân sự đổi đội, và lên lịch load test staging trước mùa cao điểm (bạn sẽ học phần vận hành ngày cao điểm ở khoá <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống cỡ triệu người dùng</a>).</div></div></div>
</div>

<p><strong>Mẹo cho kỳ thực tập OJT &amp; đồ án SWP391:</strong> Khi đi thực tập, chỉ cần mỗi lần sửa hiệu năng bạn đính kèm vào mô tả PR một bảng <em>Trước vs Sau</em> 4 dòng, chỉ rõ nút thắt mình đã đo, và thêm một bài kiểm nhỏ ngăn lỗi quay lại &mdash; đó là tác phong khiến mentor đánh giá bạn ở tầm kỹ sư chính thức chứ không còn là sinh viên tập sự.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>[Intern / Fresher] &ldquo;Câu &lsquo;tối ưu sớm là cội nguồn của mọi tai hoạ&rsquo; nghĩa là gì? Vậy lúc code ta cứ kệ hiệu năng có đúng không?&rdquo;</strong>
    <ul>
      <li><strong>Trả lời mẫu:</strong> Câu của Donald Knuth khuyên ta đừng phí công tối ưu lặt vặt làm rối code trước khi đo xem nút thắt thật nằm đâu &mdash; vì theo Định luật Amdahl, tối ưu chặng chiếm 2% thời gian không thể làm tổng độ trễ nhanh quá 2%. Tuy nhiên, nó <em>không</em> đồng nghĩa bỏ qua vệ sinh kỹ thuật cơ bản như đánh index khoá ngoại, đặt <code>LIMIT</code> phân trang, tránh N+1 lộ liễu và đặt timeout.</li>
      <li><strong>Câu hỏi đào sâu ("Vì sao?"):</strong> <em>&ldquo;Kể một lần bạn đo trước thay vì đoán.&rdquo;</em> &rarr; Kể thẳng Demo 4 (tối ưu hàm format JS nhanh 4,7&times; nhưng <code>p95</code> tổng chỉ đổi ~1,4%, trong khi thêm đúng 1 index vào nút thắt DB 86% giúp <code>p95</code> giảm 4,1&times; mà code JS giữ sạch nguyên).</li>
      <li><strong>Lỗi hay gặp:</strong> Lấy câu nói đó làm cớ đẩy truy vấn quét toàn bảng lên production, HOẶC ngược lại tự hào "em luôn viết vòng lặp thủ công tối ưu từng mili-giây ở mọi nơi".</li>
    </ul>
  </li>
  <li><strong>[1&ndash;2 năm] &ldquo;Bảng giám sát hiện 0,0% lỗi HTTP 5xx nhưng khách hàng kêu hệ thống không dùng được. Chuyện gì đang xảy ra và bạn ngăn bỏ lọt nó thế nào?&rdquo;</strong>
    <ul>
      <li><strong>Trả lời mẫu:</strong> Hệ thống đang gặp <strong>grey failure (sự cố chậm âm thầm)</strong>: máy chủ vẫn trả 200 OK nhưng độ trễ đuôi (p95/p99) vượt ngưỡng chịu đựng của người dùng hoặc ngưỡng timeout của proxy biên (như Cloudflare 524). Cách chặn là đặt SLO độ trễ riêng cho từng bậc endpoint và bật cảnh báo theo <strong>tốc độ đốt ngân sách độ trễ</strong> kết hợp theo dõi tỉ lệ client/edge timeout, không chỉ dựa vào 5xx.</li>
      <li><strong>Câu hỏi đào sâu ("Vì sao?"):</strong> <em>&ldquo;Sao không đặt một ngưỡng chung độ trễ trung bình &gt; 200 ms cho nhanh?&rdquo;</em> &rarr; Trung bình che giấu đuôi chậm p95/p99, còn một ngưỡng chung sẽ báo động giả liên tục ở route báo cáo nặng mà lại bỏ lọt sự chậm ở route lõi cần &lt; 50 ms.</li>
      <li><strong>Lỗi hay gặp:</strong> Chỉ nhìn CPU hoặc khởi động lại container ngay mà không lưu ảnh chụp độ trễ từng chặng hay truy vấn chậm.</li>
    </ul>
  </li>
  <li><strong>[2&ndash;3 năm] &ldquo;Viết postmortem cho một sự cố chậm gồm những gì, và giữ tinh thần không đổ lỗi ra sao?&rdquo;</strong>
    <ul>
      <li><strong>Trả lời mẫu:</strong> Xoay quanh <em>hệ thống và hàng rào quy trình</em>, không quy trách nhiệm cá nhân. Ghi đủ bằng chứng hiệu năng (p50/p95/p99 trước-trong-sau, RPS, chỉ số bão hoà USE/RED, flame graph hoặc <code>EXPLAIN</code>, % ngân sách đã đốt), dựng dòng thời gian chính xác, trả lời vì sao CI/staging/giám sát chưa chặn được sớm, và chốt đầu việc cụ thể có người phụ trách + hạn chót (luật kiểm index, ngưỡng CI, timeout truy vấn).</li>
      <li><strong>Câu hỏi đào sâu ("Vì sao?"):</strong> <em>&ldquo;Nếu không phạt ai thì làm sao bảo đảm trách nhiệm?&rdquo;</em> &rarr; Trách nhiệm nằm ở phía trước: mỗi endpoint có owner rõ ràng và đầu việc sửa hệ thống có hạn chót được rà lại mỗi tuần/tháng. Đổ lỗi cá nhân chỉ khiến kỹ sư giấu sự cố thay vì báo sớm.</li>
      <li><strong>Lỗi hay gặp:</strong> Kết luận "dev quên thêm index" rồi ghi hành động "lần sau cẩn thận hơn" (hy vọng không phải là biện pháp kỹ thuật).</li>
    </ul>
  </li>
  <li><strong>[Senior 3+ năm] &ldquo;Làm sao thuyết phục đội Product tạm dừng tính năng mới khi hiệu năng đang xuống dốc âm thầm?&rdquo;</strong>
    <ul>
      <li><strong>Trả lời mẫu:</strong> Không tranh luận bằng cảm tính lúc đang cháy. Thống nhất sẵn <strong>Danh mục SLO + Chính sách ngân sách lỗi</strong> với Product từ lúc bình yên, rồi mỗi tháng đưa ra <strong>Báo cáo hiệu năng 1 trang</strong> cho thấy ngân sách còn lại, đường băng dung lượng và rủi ro rớt người dùng. Khi endpoint Tier-0 chạm 0% ngân sách, chính sách đã ký tự động kích hoạt đóng băng tính năng <em>riêng trên dịch vụ đó</em> để trả nợ hiệu năng thay vì đóng băng cả công ty.</li>
      <li><strong>Câu hỏi đào sâu ("Vì sao?"):</strong> <em>&ldquo;Nếu lãnh đạo vẫn quyết ưu tiên ra mắt sự kiện lớn thì sao?&rdquo;</em> &rarr; Ghi nhận ngoại lệ bằng văn bản, tạm điều chỉnh SLO hoặc bổ sung lá chắn (cache, rate limit, cờ tính năng, tăng tạm tài nguyên) để cả hai bên cùng minh bạch về rủi ro.</li>
      <li><strong>Lỗi hay gặp:</strong> Xin một "sprint 2 tuần trả nợ kỹ thuật" chung chung mà không có số liệu SLO, không chứng minh nút thắt và không ước lượng tác động trước/sau.</li>
    </ul>
  </li>
</ol>

<p>Tiếp theo: bạn sẽ gom toàn bộ bộ công cụ Chương 12 &mdash; đường băng dung lượng (12.1), chi phí/1.000 request (12.2), cổng CI chống thoái lui (12.3), profiling liên tục (12.4) và văn hoá hiệu năng (12.5) &mdash; vào <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-6-lab">Bài 12.6 &mdash; Lab Chương 12 &amp; Mốc dự án 12</a>, trước khi ghép thành báo cáo tổng kết và câu chuyện phỏng vấn hoàn chỉnh ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-4-bao-cao">Bài 14.4</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Kiểm chứng tác hại của ngưỡng chung (Demo 1):</strong> Chạy <code>node chay/perf-12-5-van-hoa/01-endpoint-slo-owner-gate.mjs</code>. Sau đó mở tệp này, thử siết <code>p95BudgetMs</code> của <code>GET /api/admin/export-csv</code> trong <code>SLO_CATALOG</code> từ <code>250</code> xuống <code>40</code> (giả lập lỗi áp chung một ngưỡng cho mọi route) rồi chạy lại &mdash; quan sát <code>@team-ops</code> lập tức bị gọi báo động giả ngay cả ở Pha 2 trong khi dòng <code>Stage p95 attribution</code> vẫn báo chặng <code>db</code> nằm gọn dưới trần <code>180 ms</code> (không bị gắn nhầm <code>-&gt; OVER</code>), rồi trả về <code>250</code>.</li>
  <li><strong>Thử nghiệm timeout sớm trong lỗi xám (Demo 2):</strong> Chạy <code>node chay/perf-12-5-van-hoa/02-slowness-incident-detector.mjs</code>. Giảm <code>CLIENT_TIMEOUT_MS</code> từ <code>110</code> xuống <code>95</code> rồi chạy lại &mdash; quan sát <code>Timeout%</code> bùng nổ ngay ở cửa sổ <code>BadDeploy</code> trong khi cột <code>5xx-Monitor</code> vẫn giữ nguyên <code>GREEN</code>.</li>
  <li><strong>Thay đổi chính sách ngân sách tháng (Demo 3):</strong> Mở <code>chay/perf-12-5-van-hoa/03-monthly-perf-report.mjs</code>. Giả lập bạn phát hiện và cầm máu sự cố <code>POST /api/bookings</code> ngay trong vài giờ đầu ngày 12 thay vì để kéo dài hai ngày: đổi <code>bookingBad</code> của ngày 12 từ <code>5_700</code> về <code>1_200</code> <em>và</em> ngày 13 từ <code>3_800</code> về <code>120</code> rồi chạy lại &mdash; đối chiếu thấy <code>BudgetLeft</code> chuyển dương (<code>+39,4%</code>) và <code>Policy Trigger</code> chuyển từ <code>FEATURE FREEZE</code> sang <code>CANARY + TIGHT REVIEW</code>, trong khi <code>GET /api/search</code> vẫn nằm ở <code>HIGH-RISK GATE</code>.</li>
  <li><strong>Tự kiểm chứng Định luật Amdahl (Demo 4):</strong> Chạy <code>node chay/perf-12-5-van-hoa/04-premature-optimization-trap.mjs</code>, chép bảng số đo <code>DB/Total</code>, độ cải thiện <code>V1</code> so với <code>V2</code> vào tệp <code>perf-log.md</code> của dự án LabFlow, đồng thời viết thêm một bảng Danh mục SLO &amp; Owner gồm 4 endpoint cho chính đồ án của bạn.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả 4 tệp trong <code>chay/perf-12-5-van-hoa/</code> chạy thoát mã <code>0</code> trên máy bạn, bạn tự thấy cảnh báo giả khi siết chung ngưỡng ở Demo 1, thấy <code>5xx-Monitor = GREEN</code> giữa lúc timeout bùng nổ ở Demo 2, và đã ghi xong bảng SLO + Owner (4 endpoint) kèm số đo trước/sau của Demo 4 vào <code>perf-log.md</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Endpoint SLO Catalog (Danh mục SLO theo endpoint)</span><span class="v">Bảng đăng ký lưu trong Git gắn từng route API quan trọng với bậc ưu tiên (Tier), ngân sách độ trễ, SLO và người phụ trách duy nhất.</span></div>
  <div class="kv"><span class="k">Latency Budget (Ngân sách độ trễ)</span><span class="v">Quỹ thời gian phản hồi tối đa của một endpoint, chia nhỏ cho từng chặng (biên mạng, xác thực, CSDL, đóng gói) để khoanh lỗi nhanh.</span></div>
  <div class="kv"><span class="k">Grey Failure (Sự cố chậm âm thầm / lỗi xám)</span><span class="v">Trạng thái máy chủ vẫn trả HTTP 200 OK nhưng độ trễ đuôi vượt ngưỡng chịu đựng của người dùng hoặc ngưỡng timeout của proxy.</span></div>
  <div class="kv"><span class="k">Blameless Postmortem (Báo cáo sau sự cố không đổ lỗi)</span><span class="v">Bản phân tích sự cố tập trung sửa lỗ hổng công cụ, giám sát và quy trình thay vì quy tội cá nhân.</span></div>
  <div class="kv"><span class="k">Error Budget Policy (Chính sách ngân sách lỗi)</span><span class="v">Bộ quy tắc hai bên Product và Engineering ký trước để tự động điều chỉnh nhịp phát hành (như đóng băng tính năng cục bộ) khi cạn ngân sách.</span></div>
  <div class="kv"><span class="k">Monthly Performance Review (Báo cáo hiệu năng hằng tháng)</span><span class="v">Bản tóm tắt 1 trang hằng tháng gom sức khoẻ ngân sách SLO, xu hướng p95, đường băng dung lượng, cổng CI và 2&ndash;3 ưu tiên tháng tới.</span></div>
  <div class="kv"><span class="k">Premature Optimization (Tối ưu sớm)</span><span class="v">Tốn công tối ưu tiểu tiết ở đoạn code chưa đo và không phải nút thắt, làm code khó đọc mà hầu như không giảm độ trễ tổng (Định luật Amdahl).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Không có người phụ trách thì hiệu năng chắc chắn tụt dốc: mỗi endpoint quan trọng cần bậc ưu tiên (Tier), ngân sách độ trễ chia theo chặng và đúng một đội/owner chịu trách nhiệm (Demo 1).</li>
  <li>Sự cố chậm cũng là sự cố thật: hệ thống chỉ canh lỗi 5xx bị mù hoàn toàn trước lỗi xám dù 100% người dùng bị timeout &mdash; hãy bật cảnh báo theo tốc độ đốt ngân sách độ trễ (Demo 2).</li>
  <li>Performance Postmortem phải không đổ lỗi, lưu đủ bằng chứng định lượng (<code>p50/p95/p99</code>, RPS, bão hoà, profile/EXPLAIN) và kết thúc bằng một chốt kiểm tự động trong CI.</li>
  <li>Thay 40 biểu đồ không ai đọc bằng Báo cáo hiệu năng hằng tháng 1 trang theo dõi % ngân sách còn lại, <code>p95</code> ngày tệ nhất, đường băng dung lượng và việc giao cụ thể (Demo 3).</li>
  <li>Tránh tối ưu sớm nhưng không bỏ vệ sinh kỹ thuật cơ bản: giữ code sạch kèm index/LIMIT/pool hợp lý, đo từ đầu tới cuối, rồi chỉ sửa đúng nút thắt lớn nhất (Demo 4).</li>
  <li>Văn hoá hiệu năng bền vững đến từ bốn nhịp đều đặn: cổng chặn mỗi PR, rà cảnh báo mỗi tuần, báo cáo 1 trang mỗi tháng và hiệu chỉnh SLO mỗi quý.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book &mdash; Postmortem Culture: Learning from Failure</span><span class="lc-sub">Chương sách kinh điển về văn hoá postmortem không đổ lỗi và cách biến mỗi sự cố thành hàng rào kỹ thuật lâu dài.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">🔔</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook &mdash; Alerting on SLOs</span><span class="lc-sub">Hướng dẫn thiết kế cảnh báo đa cửa sổ &ndash; đa tốc độ đốt để bắt cả sự cố 5xx lẫn sự cố chậm mà không gây báo động giả.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book &mdash; Monitoring Distributed Systems</span><span class="lc-sub">Bốn tín hiệu vàng (Độ trễ, Lưu lượng, Lỗi, Bão hoà) và lý do phải tách riêng độ trễ của request thành công khỏi request lỗi.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">GitLab.com &mdash; Postmortem of Database Outage of January 31 (2017)</span><span class="lc-sub">Mẫu thực tế tiêu biểu về viết postmortem công khai, không đổ lỗi cá nhân và sửa triệt để lỗ hổng quy trình sao lưu.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog &mdash; 18 November 2025 Outage Postmortem</span><span class="lc-sub">Bản postmortem sự cố thật minh hoạ kỷ luật dòng thời gian, tránh kết luận vội và bổ sung công tắc tắt toàn cục cùng kiểm biên cấu hình.</span></span>
</a>
</div>
`,
    },
    {
      title: "12.6 — 🧪 Lab 12: Capacity, Cost, CI Gates, Continuous Profiling & Culture + 🛠 Milestone 12|||12.6 — 🧪 Lab chương 12 + 🛠 Mốc dự án 12",
      slug: "perf-12-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài lab tổng hợp trọn Chương 12 và Mốc dự án 12: chẩn đoán 5 điểm gãy quản trị hiệu năng trên LabFlow v12.0 (vỡ công suất khi dịch chuyển tỉ lệ 07:00 & đường băng 0 tháng, ảo giác chi phí 6,15× & HPA giật cục không trần EDoS, cổng CI lệch pha nhiễu +38,1% & rò rỉ 6 PR cộng dồn +28,0%, profiler fail-closed đánh sập API 100% 5xx + lộ 3/3 bí mật + nổ 1.200 nhãn PII, và mù sự cố chậm grey failure 5xx=0% + trung bình tháng che ngân sách -110,7%), tối ưu từng bước cô lập v0 → v5, khoá 8 cổng SLO + CODEOWNERS, bộ test CI node:test và chốt thẻ milestone-12.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.6 · Capstone Lab &amp; Project Milestone 12</span>
<h2>Diagnose five capacity, cost, CI regression, continuous profiling and performance culture failures on LabFlow v12.0, prove each fix step by step on the Golden Rule ladder, lock an 8-gate CI governance guard, and ship Milestone 12</h2>
<p class="lead">Fast code on Friday means nothing if Monday's 07:00 registration spike breaks your N&minus;1 ceiling, an uncapped autoscaler turns a bot flood into a surprise cloud bill, six tiny PRs quietly erode latency by 28%, a misconfigured profiler leaks student tokens or crashes your API when its collector restarts, and a 5xx-only dashboard stays green while users time out. This lab puts all five lessons of Chapter 12 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">12.1</a>&ndash;<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-5-van-hoa">12.5</a>) together on one runnable <strong>LabFlow v12.0</strong> stack and closes <strong>Project Milestone 12</strong>.</p>

<div class="callout ok"><p>↪ Built on foundations from <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">System Design 1.1</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">1.3</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">1.4</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-4-luc-luong-nhan">Observability 4.4</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-3-pii">7.3</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">9.3</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-7-3-phuong-sai">GitHub Actions 7.3</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-8-2-flake">8.2</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">14.1</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-4-postmortem">Agile Teamwork 5.4</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-11-3-postmortem-nho">Debugging 11.3</a>, and <a href="/courses/git/learn?lessonSlug=git-2-4-bisect">Git 2.4</a>. We do not re-teach those basics here; instead, you operate them end-to-end under live load, real CPU noise, real V8 CPU/heap profiling, and strict CI/governance gates.</p></div>

<h3>1. Context and real-world work ticket</h3>
<p>Think of LabFlow before the Fall semester registration opening like a busy university pho kitchen right before freshman orientation week. You already fixed the stove (Node.js/Java profiling in Chapters 6&ndash;7), widened the prep counter (PostgreSQL indexes and pools in Chapter 8), stacked ready-to-serve trays (Redis and CDN in Chapter 9), tuned the gas pipes (host/containers/nginx in Chapter 10), and sped up table delivery (Core Web Vitals in Chapter 11). Now the restaurant manager asks five business-critical questions: <em>How many hungry students can we serve at 07:00 if one chef calls in sick? What does each bowl really cost when lunch is 4&times; busier than afternoon? How do we stop every small recipe tweak from slowly making bowls cold? How do we keep a dashcam running in the kitchen without slowing the chefs or filming customers' credit cards? And who owns the soup station when bowls arrive late even though zero bowls drop on the floor?</em></p>

<p>Your OJT team lead assigns ticket <strong>PERF-1206 — Fall Registration Readiness &amp; Performance Governance Audit for LabFlow v12.0</strong>. You have one isolated local stack (<code>chay/perf-12-6-lab/labflow-v12-stack.mjs</code>, zero external npm dependencies, running on <code>127.0.0.1</code> ports <code>19736&ndash;19742</code> with real <code>node:http</code>, <code>node:sqlite</code> 180,000 booking rows, <code>node:worker_threads</code> CPU noise, and <code>node:inspector/promises</code> V8 CPU &amp; Heap profilers).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Pillar 1 (12.1) — Capacity &amp; Peak Mix</span><span class="lz-v">Ops sized a 2-node cluster at 88% utilization using normal read-heavy traffic (85% GET / 15% POST). At 07:00 registration (40% GET / 60% POST) without composite indexes on 180,000 rows, N&minus;1 capacity collapses far below 210 RPS demand and runway hits 0.0 months.</span></div>
  <div class="lz-layer"><span class="lz-k">Pillar 2 (12.2) — Cost, ROI &amp; Autoscale</span><span class="lz-v">Finance quotes cost per 1,000 requests from a 100%-CPU ceiling (a 6.15&times; illusion), <code>GET /api/rooms</code> deep-clones 1,500 rows on every request, and a naive HPA (85% target, 40s cold start, 0s stabilization, maxReplicas=50) drops 26.41% of 07:00 traffic and blows up to 18 pods under a bot flood.</span></div>
  <div class="lz-layer"><span class="lz-k">Pillar 3 (12.3) — CI Regression Gate</span><span class="lz-v">Unpaired comparison against a stored baseline triggers a +38.1% false alarm on a clean PR under real CPU noise, while a step-only +15%/PR threshold lets six +4.2% PRs quietly drift latency by +28.0% ("death by a thousand cuts").</span></div>
  <div class="lz-layer"><span class="lz-k">Pillar 4 (12.4) — Continuous Profiling</span><span class="lz-v">A fail-closed profiler pushes synchronously inside the request path (taking the API to 100.0% 5xx when the collector stops), samples at 10 kHz (55.3 KB/burst), captures Full Heap Snapshots leaking 3/3 secrets, and emits 1,200 raw URL/email label series.</span></div>
  <div class="lz-layer"><span class="lz-k">Pillar 5 (12.5) — Performance Culture</span><span class="lz-v">5xx-only alerting stays GREEN (0.0% 5xx) during a grey failure where <code>POST /api/bookings</code> hits p95 123.1 ms and times out 29/29 clients; a single global 40 ms SLO falsely pages on Tier-2 <code>/api/admin/export</code> (65.4 ms); and a calm 38.1 ms monthly mean hides a &minus;110.7% error budget.</span></div>
</div>

<h3>2. Required tasks</h3>
<ol>
  <li><strong>Run starter triage (<code>v0</code>) and record all 5 failure fingerprints:</strong> Execute <code>01-chapter12-triage-starter.mjs</code> on <code>127.0.0.1</code> and verify all five Chapter-12 defects with real numbers before touching any fix.</li>
  <li><strong>Execute the Golden Rule Ladder (<code>v0 &rarr; v5</code>), one isolated change per step:</strong> Apply exactly one fix per version and measure after every step:
    <ul>
      <li><code>v0 &rarr; v1</code> (12.1 + 12.5 Knuth/Amdahl): Add composite indexes on the hot DB write path (<code>bookings(room_id, slot_date)</code> and <code>bookings(student_id, slot_date)</code>) instead of micro-optimizing cold code, enforce <strong>65% target utilization (35% headroom)</strong> and <strong>N&minus;1 sizing (3 nodes)</strong>, and verify runway &ge; 5.0 months with a clear trigger month.</li>
      <li><code>v1 &rarr; v2</code> (12.2): Replace <code>buildCatalogSlow</code> O(N) deep-clone with an indexed <code>Map</code> + pre-serialized <code>Buffer</code>, compute true cost per 1,000 requests (65% target utilization / 35% headroom &amp; 4&times; peak-to-average) + engineering ROI payback, and upgrade HPA to pre-scale (scheduled <code>minReplicas</code> floor before 07:00), 65% target, 90s scale-down stabilization, and hard cap <code>maxReplicas=8</code> against bot floods.</li>
      <li><code>v2 &rarr; v3</code> (12.3): Replace unpaired sequential runs with <strong>Paired Interleaved A-B-B-A</strong> under real <code>worker_threads</code> CPU noise + <strong>Dual Statistical Gate</strong> (median &gt; +10% AND Bootstrap 95% CI_low &gt; +5% AND Mann-Whitney <code>p &lt; 0.01</code>) + fixed <strong>+18% Release Anchor</strong> + automated binary bisect finding the exact culprit SHA in &le; 3 steps.</li>
      <li><code>v3 &rarr; v4</code> (12.4): Switch to <strong>100 Hz</strong> V8 CPU sampling, run a real deploy diff (<code>v12.0 &rarr; v12.1</code>) isolating <code>normalizeTagSlowV121</code>, prove <strong>fail-open</strong> collector safety directly on the running API server (wire <code>profileCollectorUrl</code> with <code>profileFailOpen: true</code> fire-and-forget async pushes, kill collector &rarr; the API attempts background pushes, safely drops them, and stays <code>0.0%</code> 5xx), switch from Full Heap Snapshot to V8 Sampling Heap Profile (<code>0/3</code> secrets leaked), and enforce allowlist + route normalization (<code>1,200 &rarr; 3</code> clean series, <code>0</code> PII leaks).</li>
      <li><code>v4 &rarr; v5</code> (12.5): Enforce <strong>Tier-0/1/2 per-endpoint SLOs</strong> with named team owners (<code>@team-booking</code>, <code>@team-catalog</code>, <code>@team-reporting</code>), eliminate the grey failure so all three tiers pass with <code>0</code> timeouts and zero false pages on Tier-2 export, and inspect the 30-day SQLite Monthly Performance Review.</li>
    </ul>
  </li>
  <li><strong>Verify governance lock &amp; 8-Gate Scorecard (Part 2):</strong> Run <code>03-chapter12-slo-gate-solution.mjs</code> to verify <code>CODEOWNERS</code> anti-tamper blocking (PR #612 blocked, PR #613 approved with expiry), confirm <code>Gate Score: 8/8</code>, and generate <code>m12-perf-report.json</code>.</li>
  <li><strong>Lock permanent CI contract tests:</strong> Run <code>node --test chay/perf-12-6-lab/04-capacity-governance-guard.test.mjs</code> (<code>5/5 pass</code>) and prove the suite catches regressions by running with <code>BREAK_CH12=1</code> (<code>5/5 fail</code>).</li>
  <li><strong>Deliver Project Milestone 12:</strong> Apply the Chapter-12 governance artifacts (capacity plan, cost/ROI sheet, CI paired gate + CODEOWNERS, continuous profiling privacy checklist, 1-page Monthly Review + Postmortem template) to your own registered course project and tag <code>milestone-12</code>.</li>
</ol>

<h3>3. Starter code (runs live on <code>127.0.0.1:19736&ndash;19742</code>)</h3>
<p>Every script in <code>chay/perf-12-6-lab/</code> imports the shared harness <code>labflow-v12-stack.mjs</code> (zero third-party packages — pure Node 22.13+ / 26.8.1 built-ins). Start by running the baseline triage script to capture all five broken fingerprints on your own machine (only localhost <code>127.0.0.1</code> is touched; every server and worker shuts down inside <code>finally</code>):</p>

<pre><code class="language-bash">node chay/perf-12-6-lab/01-chapter12-triage-starter.mjs</code></pre>

<pre><code class="language-javascript">// Excerpt from chay/perf-12-6-lab/01-chapter12-triage-starter.mjs (v0 broken baseline)
const normalMix = await runOpenMixLoad({
  baseUrl: 'http://127.0.0.1:19736',
  targetRps: 130,
  durationMs: 700,
  postRatio: 0.15, // 85% GET / 15% POST (normal weekday)
});
const peakMix = await runOpenMixLoad({
  baseUrl: 'http://127.0.0.1:19736',
  targetRps: 130,
  durationMs: 700,
  postRatio: 0.60, // 40% GET / 60% POST (07:00 registration opening)
});
const planV0 = computeCapacityPlan({
  rpsSloNormal,
  rpsSloPeakMix: rpsSloPeak,
  currentPeakDemand: 210,
  monthlyGrowthRate: 0.14,
  targetUtilPct: 0.88, // BUG: 88% utilization leaves only 12% headroom
  nodes: 2,            // BUG: losing 1 of 2 nodes doubles load to 176%
  leadTimeMonths: 2.0,
});</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node <code>v26.8.1</code>, single run on <code>127.0.0.1</code> — your latencies will vary by CPU, but the five failure ratios stay unmistakable):</p>

<div class="out">=== LABFLOW v12.0 STARTER TRIAGE (v0 BROKEN BASELINE) ===
Env: Node v26.8.1 | darwin arm64 | Localhost 127.0.0.1

[1/5] CAPACITY &amp; PEAK MIX SHIFT (12.1)
  Normal Mix (85G/15P @130 RPS): p95=124.5ms | 5xx=0.0% | est RPS_SLO=42
  07:00 Peak (40G/60P @130 RPS): p95=239.4ms | 5xx=0.0% | est RPS_SLO=22 (1.91x drop)
  v0 Plan (88% util, 2 nodes)  : N-1_Cap=19.8 RPS vs Demand=210 RPS | Runway=0.0 mo (&lt; 2.0 mo lead time) [CRITICAL]

[2/5] COST PER 1K REQ &amp; NAIVE AUTOSCALE (12.2)
  Cost/1k req : Illusion(100%)=$0.000309 vs Real(65%,4xP/A)=$0.001899 (6.15x gap) | Fleet=32 nodes ($768/mo)
  HPA 07:00   : scaleUp/Down=2/2 | SLO_breach=70s | dropped=26.41% [FLAPPING_AND_DROPS]
  HPA Bot1800 : maxPods=18 | podMin=56.0 | cost=$0.11 [WALLET_EXPOSED]

[3/5] CI REGRESSION GATE &amp; CREEPING DRIFT (12.3)
  Unpaired CI (clean PR on noisy runner): baseMean=3.11ms -&gt; prMean=4.30ms (+38.1%) [NOISE_SENSITIVE]
  Step-only gate (&lt;= +15%/PR, no anchor): 6 PRs x +4.2% all PASS -&gt; cumulative drift=+28.0% [THOUSAND_CUTS_LEAK]

[4/5] CONTINUOUS PROFILING FAIL-CLOSED &amp; PRIVACY LEAK (12.4)
  Collector down (fail-closed) : API 5xx=100.0% (12/12) [PROFILER_TOOK_DOWN_API]
  10 kHz profile payload       : raw=55.3KB | gzip=7.1KB | samples=215
  Full Heap Snapshot leak      : size=11.87MB | secretsLeaked=3/3 [PII_EXPOSED]
  Unfiltered profile labels    : uniqueSeries=1200 | piiLeaks=1200 [CARDINALITY_EXPLOSION]

[5/5] GREY FAILURE BLINDNESS &amp; MONTHLY MEAN TRAP (12.5)
  POST /api/bookings (Tier-0)  : 5xx=0.0% (5xx-Monitor=GREEN!) | p95=123.1ms (&gt; 40ms) | timeouts=29/29 [GREY_FAILURE]
  GET /api/admin/export (T-2)  : p95=65.4ms (&lt;= 250ms Tier-2, false page under global 40ms SLO)
  30d Monthly Review bookings  : mean_p95=38.1ms (looks calm!) vs worst=138ms | BudgetLeft=-110.7% -&gt; FEATURE_FREEZE_AND_POSTMORTEM

TRIAGE VERDICT: 5/5 Chapter-12 fingerprints reproduced on LabFlow v12.0 (v0).</div>

<div class="callout warn"><p><strong>Note on <code>est RPS_SLO</code> in these lab scripts:</strong> To keep each script under a few seconds locally, <code>01</code>&ndash;<code>03</code> estimate <code>est RPS_SLO</code> from a single load point via a capped linear heuristic <code>Math.round(Math.min(cap, (40 / p95) * targetRps))</code>. Remember from Chapter 1 and Lesson <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">12.1</a> that real latency climbs <strong>nonlinearly</strong> near the saturation knee — in production capacity planning, always run a multi-step <strong>breakpoint ramp test</strong> across increasing RPS steps to measure the exact throughput where <code>p95</code> crosses 40 ms.</p></div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Triage</span><span class="lz-t">Capture 5 fingerprints</span><span class="lz-d">Record v0 capacity drop (1.91&times;), cost gap (6.15&times;), CI noise (+38.1%), profiler outage (100% 5xx) &amp; grey failure (0% 5xx, 29/29 timeouts).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Ladder</span><span class="lz-t">Fix v0 &rarr; v5 one by one</span><span class="lz-d">Change one layer at a time so every gain (index, Map+Buffer, A-B-B-A, 100 Hz fail-open, tiered SLO) has its own measured before/after row.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Govern</span><span class="lz-t">Verify 8 gates &amp; CODEOWNERS</span><span class="lz-d">Prove PR tampering is blocked, run the 30-day Monthly Performance Review, and save <code>m12-perf-report.json</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Lock CI</span><span class="lz-t">Green 5/5 &amp; red on break</span><span class="lz-d">Run <code>node --test</code> to pass 5/5 invariants, then flip <code>BREAK_CH12=1</code> to confirm every contract truly bites.</span></div>
</div>

<h3>4. Three-tier hints (read one level at a time)</h3>
<p>Try fixing each pillar in <code>labflow-v12-stack.mjs</code> and your runner scripts first. Only read the next tier if you are stuck.</p>

<div class="callout ok"><p><strong>Hint Tier 1 — Direction (where to look):</strong></p><ul><li><strong>12.1:</strong> Look at <code>createLabflowDb</code> — <code>POST /api/bookings</code> runs two <code>WHERE</code> queries on 180,000 unindexed rows! Adding a 3-node cluster without fixing the 12 ms full table scan only buys a tiny fraction of what one composite index gives.</li><li><strong>12.2:</strong> Notice why a naive pre-scale still drops traffic if you only add pods at <code>t=15s</code>: when HPA syncs at <code>t=30s</code> (before the 07:00 rush at <code>t=45s</code>), low traffic makes HPA scale your pre-warmed pods right back down unless you raise the scheduled <code>minReplicas</code> floor for the event window!</li><li><strong>12.3&ndash;12.5:</strong> Interleave A and B inside the same noise window (A-B-B-A); decouple profile pushing from the HTTP response lifecycle (fail-open + bounded timeout); and never mix Tier-2 batch export latency into Tier-0/Tier-1 interactive capacity calculations.</li></ul></div>

<div class="callout warn"><p><strong>Hint Tier 2 — Exact mechanism &amp; formulas:</strong></p><ul><li><strong>Composite indexes &amp; N&minus;1:</strong> Create <code>idx_bookings_room_slot(room_id, slot_date)</code> and <code>idx_bookings_student_slot(student_id, slot_date)</code>, then set <code>targetUtilPct = 0.65</code> (leaving 35% headroom) and <code>nodes = 3</code> so <code>N&minus;1 = rpsSloPeakMix * 2 * 0.90</code> stays safely above 210 RPS demand with runway &ge; 5 months.</li><li><strong>Real cost &amp; HPA:</strong> Multiply 100%-ceiling cost by <code>peakToAvg / targetUtil = 4.0 / 0.65 = 6.15&times;</code> to see true unit economics; cap <code>maxReplicas = 8</code> for bot floods and set <code>stabDownSec = 90</code> to stop flapping.</li><li><strong>Dual Gate &amp; Privacy:</strong> Fail a PR only when <code>deltaPct &gt; 10</code> AND <code>Bootstrap 95% CI_low &gt; 5</code> AND <code>Mann-Whitney p &lt; 0.01</code>, plus a fixed <code>+18%</code> release anchor. Replace <code>HeapProfiler.takeHeapSnapshot</code> with <code>HeapProfiler.startSampling</code> and normalize numeric path segments to <code>/:id</code> while dropping query strings and user emails.</li></ul></div>

<div class="callout warn"><p><strong>Hint Tier 3 — Near-solution checklist (files &amp; switches):</strong></p><ul><li>Compare <code>indexed: false &rarr; true</code> and <code>fastCatalog: false &rarr; true</code> in <code>startLabflowServer()</code> (<code>chay/perf-12-6-lab/labflow-v12-stack.mjs</code>).</li><li>In <code>simulateHpa()</code>, keep <code>effectiveMin = preScaleTo</code> for <code>t &gt;= 15 &amp;&amp; t &lt; 140</code>, set <code>targetUtil = 0.65</code>, <code>coldStartSec = 15</code>, <code>stabDownSec = 90</code>, and <code>maxReplicas = 8</code> under <code>bot_flood</code>.</li><li>In <code>03-chapter12-slo-gate-solution.mjs</code>, compute <code>interactiveP95</code> strictly from <code>POST /api/bookings</code> + <code>GET /api/rooms</code> (not <code>GET /api/admin/export</code>), verify <code>auditGovernancePrDiff()</code> rejects PR #612 and approves PR #613, and confirm all 8 gates print <code>[PASS]</code>.</li></ul></div>

<div class="pitfall co-tieu-de"><p><strong>Trap 1 — Pre-scaling pods without raising the HPA <code>minReplicas</code> floor before 07:00.</strong> Many teams manually run <code>kubectl scale --replicas=8</code> at 06:45, pat themselves on the back, and go grab coffee. Fifteen seconds later in the lab's <code>stabDownSec=0</code> model (or after Kubernetes's default 5-minute <code>stabilizationWindowSeconds: 300</code> scale-down window in production — still well before 07:00!), the HPA control loop sees low 06:45 CPU utilization and dutifully scales the deployment right back down to 2 pods — so at 07:00 sharp, registration still drops traffic during cold start! Always pre-scale by raising <code>spec.minReplicas</code> (via CronJob or KEDA Cron Scaler) for the entire event window, then restoring the floor afterward.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap 2 — Mixing Tier-2 batch endpoints into your Tier-0/Tier-1 interactive capacity SLO.</strong> In our own first run of Script <code>03</code>, mixing <code>GET /api/admin/export</code> (a legitimate 61&ndash;76 ms Tier-2 batch report) into the overall <code>p95</code> pulled calculated interactive capacity down from <code>547 RPS</code> to ~<code>139 RPS</code> and tripped Gate 1 even though booking and room endpoints were comfortably fast at <code>3&ndash;16 ms</code>! Every endpoint tier needs its own SLI, SLO, capacity curve, and named owner.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap 3 — Running a continuous profiler fail-closed or capturing Full Heap Snapshots in production.</strong> A profiler is an observer, never a critical runtime dependency: as Fingerprint 4 proved, a synchronous fail-closed push turned a dead collector into a <strong>100.0% API 5xx outage</strong>, while a Full Heap Snapshot froze V8 and exposed <strong>3/3 live secrets in plaintext</strong> inside an 11.87 MB dump. Production continuous profiling must always be low-rate sampling (100 Hz CPU / V8 Sampling Heap Profile), asynchronous, gzip-compressed, allowlist-labeled, and strictly fail-open.</p></div>

<h3>5. Grading rubric (Total: 10 points)</h3>
<table>
  <thead>
    <tr><th>Criterion</th><th>What the reviewer checks</th><th>Points</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Baseline triage (<code>v0</code>)</strong></td><td><code>01-chapter12-triage-starter.mjs</code> runs cleanly on <code>127.0.0.1</code> and reproduces all 5 Chapter-12 fingerprints with real measured outputs.</td><td><strong>1.5</strong></td></tr>
    <tr><td><strong>2. Capacity &amp; Cost Ladder (<code>v0 &rarr; v2</code>)</strong></td><td>Composite indexes + 65% target utilization (35% headroom) N&minus;1 push runway from <code>0.0</code> to <code>&ge; 5.0 mo</code>; Map+Buffer cuts cost/1k req with clear ROI payback; pre-scaled/capped HPA achieves <code>0.00%</code> drop and caps bot flood at <code>&le; 8</code> pods.</td><td><strong>2.0</strong></td></tr>
    <tr><td><strong>3. CI Regression &amp; Bisect (<code>v2 &rarr; v3</code>)</strong></td><td>Paired A-B-B-A + Dual Gate passes clean PR under real CPU noise, rejects regressed PR, and +18% Release Anchor + bisect pinpoints culprit SHA in &le; 3 steps.</td><td><strong>2.0</strong></td></tr>
    <tr><td><strong>4. Continuous Profiling &amp; Privacy (<code>v3 &rarr; v4</code>)</strong></td><td>100 Hz diff flags <code>normalizeTagSlowV121</code>, collector kill keeps API at <code>0.0%</code> 5xx (fail-open), Sampling Heap leaks <code>0/3</code> secrets, allowlist collapses <code>1,200 &rarr; 3</code> series with <code>0</code> PII.</td><td><strong>1.5</strong></td></tr>
    <tr><td><strong>5. Culture, 8-Gate Verdict &amp; CI Test (<code>v4 &rarr; v5</code>)</strong></td><td>All 3 tiered SLOs pass with named owners, Monthly Review triggers <code>FEATURE_FREEZE_AND_POSTMORTEM</code> on negative budget, <code>CODEOWNERS</code> blocks PR #612, <code>Gate Score: 8/8</code>, and <code>04</code> passes <code>5/5</code> (and fails <code>5/5</code> with <code>BREAK_CH12=1</code>).</td><td><strong>2.0</strong></td></tr>
    <tr><td><strong>6. Project Milestone 12</strong></td><td>All Chapter-12 deliverables committed to your own course project repo, <code>perf-log.md</code> updated, and Git tag <code>milestone-12</code> created.</td><td><strong>1.0</strong></td></tr>
  </tbody>
</table>

<h3>✅ Reference solution (read only after trying yourself)</h3>
<p>Below are the verified reference runs of the complete Chapter-12 solution: Part 1 (Golden Rule Ladder <code>v0 &rarr; v5</code>), Part 2 (Governance audit, 30-day SQLite Monthly Review &amp; 8-Gate Scorecard), Part 3 (Permanent CI contract test suite), and Part 4 (Production governance config templates for your real repo).</p>

<h4>Part 1 — Golden Rule Ladder (<code>v0 &rarr; v5</code>): 1 change = 1 measurement</h4>
<pre><code class="language-bash">node chay/perf-12-6-lab/02-chapter12-golden-ladder-solution.mjs</code></pre>

<div class="out">=== LABFLOW v12.0 GOLDEN RULE LADDER (v0 -&gt; v5) ===
Env: Node v26.8.1 | darwin arm64 | 1 change = 1 measurement

[v0 -&gt; v1] CAPACITY, COMPOSITE INDEX &amp; 65% TARGET UTIL (35% HEADROOM) N-1 (12.1)
  v0 Peak Mix (60% POST): p95=197.6ms | booking_db_p95=11.86ms | N-1_Cap=23.4 RPS | Runway=0.0 mo
  v1 Peak Mix (+Index)  : p95=3.5ms | booking_db_p95=0.11ms | N-1_Cap=540.0 RPS | Runway=7.2 mo (Trigger M5.2)

[v1 -&gt; v2] CATALOG MAP+BUFFER ROI &amp; TUNED PRE-SCALED/CAPPED HPA (12.2)
  GET /api/rooms p95    : v1=3.76ms -&gt; v2=2.09ms (1.8x faster)
  Real Cost / 1k req    : v1=$0.000190 (5 nodes=$120/mo) -&gt; v2=$0.000110 (3 nodes=$72/mo)
  Engineering ROI       : OptCost=$280 (8h) | Savings=$48/mo | Payback=5.8 mo
  HPA 07:00 (pre-scale) : scaleUp/Down=2/2 | SLO_breach=0s | dropped=0.00% [ZERO_DROP]
  HPA Bot1800 (cap=8)   : maxPods=8 | podMin=26.0 | cost=$0.05 [WALLET_PROTECTED]

[v2 -&gt; v3] PAIRED A-B-B-A CI GATE, RELEASE ANCHOR &amp; BISECT (12.3)
  Paired Clean PR       : delta=+1.1% | CI_low=-6.1% | p=0.970 -&gt; PASS
  Paired Regressed PR   : delta=+54.2% | CI_low=+49.7% | p=1.41e-6 -&gt; FAIL_REGRESSION
  Release Anchor +18%   : Bisect caught culprit=a120005 (12.2ms &gt; 11.8ms) in 3 steps

[v3 -&gt; v4] 100 HZ DIFF PROFILE, FAIL-OPEN PUSH &amp; ZERO-PII ALLOWLIST (12.4)
  100 Hz Diff v12.0-&gt;v12.1: normalizeTagSlowV121 0.0ms -&gt; +13.1ms [RED_REGRESSION] | gzip=4263B
  Fail-Open Collector Kill: pushed=11 (669B) | droppedSafely=7 | API_5xx=0.0% | p95=3.37ms
  Privacy &amp; Labels (v4)   : SamplingHeap=2.2KB (leaks=0/3) | LabelSeries=1200-&gt;3 (piiLeaks=0)

[v4 -&gt; v5] TIERED SLO, NAMED OWNERS &amp; GREY FAILURE MITIGATED (12.5)
  POST /api/bookings     (Tier-0, @team-booking  ): p95=6.1ms &lt;= 40ms | timeouts=0 -&gt; PASS
  GET /api/rooms         (Tier-1, @team-catalog  ): p95=2.6ms &lt;= 25ms | timeouts=0 -&gt; PASS
  GET /api/admin/export  (Tier-2, @team-reporting): p95=61.6ms &lt;= 250ms | timeouts=0 -&gt; PASS

LADDER COMPLETE: v0 -&gt; v5 isolated improvements verified across all 5 Chapter-12 pillars.</div>

<p>Read that ladder like an engineering story: adding two composite indexes on the 180,000-row <code>bookings</code> table cut <code>booking_db_p95</code> by <strong>108&times;</strong> (<code>11.86 ms &rarr; 0.11 ms</code>) and overall 07:00 peak <code>p95</code> by <strong>56&times;</strong> (<code>197.6 ms &rarr; 3.5 ms</code>), lifting N&minus;1 capacity from <code>23.4 RPS</code> to <code>540.0 RPS</code> and runway from <code>0.0</code> to <code>7.2 months</code> (Trigger Month <code>5.2</code>). Next, replacing the O(N) deep-clone in <code>GET /api/rooms</code> with a pre-serialized <code>Map</code> cut real cost per 1,000 requests from <code>$0.000190</code> (5 nodes = <code>$120/mo</code>) to <code>$0.000110</code> (3 nodes = <code>$72/mo</code>, payback in <code>5.8 months</code>), while scheduled pre-scaling drove 07:00 dropped requests from <code>26.41% &rarr; 0.00%</code> and hard-capping <code>maxReplicas=8</code> cut bot-flood pod-minutes more than in half (<code>56.0 &rarr; 26.0 pod-min</code>). Then paired A-B-B-A eliminated the <code>+38.1%</code> CI false alarm (clean PR <code>+1.1% &rarr; PASS</code>, regressed PR <code>+54.2%, p = 1.41e-6 &rarr; FAIL_REGRESSION</code>), 100 Hz diff profiling isolated <code>normalizeTagSlowV121 +13.1 ms</code> while the running API server itself pushed 11 gzipped batches asynchronously while the collector was up and safely dropped 7 failed pushes after collector death (keeping <code>API_5xx = 0.0%</code>, <code>p95 = 3.37 ms</code>) with <code>0/3</code> secrets leaked, and tiered SLOs kept all three endpoint classes green with zero false pages.</p>

<h4>Part 2 — Governance audit, 30-day Monthly Review &amp; 8-Gate Scorecard</h4>
<pre><code class="language-bash">node chay/perf-12-6-lab/03-chapter12-slo-gate-solution.mjs</code></pre>

<div class="out">=== LABFLOW v12.0 PART 2: GOVERNANCE, MONTHLY REVIEW &amp; 8-GATE VERDICT ===

[Governance CODEOWNERS Audit]
  PR #612: TAMPER_BLOCKED (exit=1, violations=3)
    - release_anchor loosened to +35% (&gt; +18%)
    - HPA maxReplicas raised to 40 (&gt; hard cap 8, EDoS risk)
    - owner set to ambiguous @backend-all (must be named team)
  PR #613: APPROVED_EXCEPTION (exit=0, expiry=2026-10-15)

[Monthly Performance Review — 30-Day SQLite Telemetry]
  GET /api/rooms         | @team-catalog   | mean= 20.4ms | worst= 24.5ms | BudgetLeft=  22.7% | NORMAL_DELIVERY
  POST /api/bookings     | @team-booking   | mean= 38.1ms | worst=  138ms | BudgetLeft=-110.7% | FEATURE_FREEZE_AND_POSTMORTEM
  GET /api/admin/export  | @team-reporting | mean=117.1ms | worst=  123ms | BudgetLeft=  87.5% | NORMAL_DELIVERY

[8-Gate Chapter-12 Scorecard]
  [PASS] G1_CAPACITY_RUNWAY   : runway=7.3mo, N-1=547 RPS
  [PASS] G2_HPA_ZERO_DROP     : breach=0s, drop=0.00%
  [PASS] G3_EDOS_HARD_CAP     : maxPods=8 &lt;= 8
  [PASS] G4_PAIRED_CI_GATE    : clean=PASS, reg=FAIL_REGRESSION
  [PASS] G5_ANCHOR_BISECT     : culprit=a120005 in 3 steps
  [PASS] G6_ZERO_PII_PROFILE  : heapLeaks=0, series=3
  [PASS] G7_TIERED_SLO_PASS   : book=15.5ms, rooms=3.1ms, exp=75.5ms
  [PASS] G8_GOVERNANCE_LOCK   : PR612=TAMPER_BLOCKED, PR613=APPROVED_EXCEPTION

Gate Score: 8/8 | Final Verdict: PASS — READY FOR MILESTONE 12 TAG
Saved report: m12-perf-report.json (2329 bytes)</div>

<p><strong>Why N&minus;1 capacity shifts between Script <code>02</code> (<code>v1</code>) and Script <code>03</code> (<code>v5</code>):</strong> In Script <code>02</code> at step <code>v1</code>, <code>fastCatalog</code> is still <code>false</code> (<code>GET /api/rooms</code> still deep-clones 1,500 rows), so the lab's single-node linear estimator caps <code>rpsSloV1</code> at <code>300 RPS/node</code> (<code>N&minus;1 = 300 &times; 2 &times; 0.90 = 540.0 RPS</code>). From <code>v2</code> onward (including Script <code>03</code>'s <code>v5</code>), enabling <code>fastCatalog: true</code> lifts the unified per-node cap from <code>300</code> to <code>520 RPS/node</code>; in Script <code>03</code>, live load also runs <code>GET /api/admin/export</code> (a CPU-heavy Tier-2 batch route) on the same Node event loop, so measured interactive <code>p95</code> sits slightly higher than pure interactive traffic and yields <code>N&minus;1 = 547 RPS</code> (<code>runway = 7.3 mo</code>, well below the <code>520 &times; 2 &times; 0.90 = 936 RPS</code> upper bound). Again, this single-point linear formula is a fast lab approximation — real sign-off uses multi-step breakpoint curves.</p>

<h4>Part 3 — Permanent CI contract test suite (<code>node:test</code>)</h4>
<pre><code class="language-bash">node --test chay/perf-12-6-lab/04-capacity-governance-guard.test.mjs</code></pre>

<div class="out">✔ 12.1 Capacity: composite index + 65% target util (35% headroom) N-1 keeps runway &gt;= 5 months (739.122458ms)
✔ 12.2 Cost &amp; Autoscale: pre-scaled HPA hits 0% drop and hard cap stops EDoS bot flood (0.342167ms)
✔ 12.3 CI Regression: Dual Gate passes clean jitter and catches real +25% regression (3.829958ms)
✔ 12.4 Continuous Profiling: Sampling Heap leaks 0 secrets and allowlist caps label series (190.576625ms)
✔ 12.5 Culture &amp; Governance: Tiered SLO passes without grey failure and CODEOWNERS blocks tamper (666.653208ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 1689.533792</div>

<p>We also verified negative proof by running <code>BREAK_CH12=1 node --test chay/perf-12-6-lab/04-capacity-governance-guard.test.mjs</code>: all 5 tests failed (<code>pass 0, fail 5, exit 1</code>), proving every assertion catches a real Chapter-12 regression instead of being a rubber stamp.</p>

<h4>Part 4 — Production governance manifests for your repository (illustrative — requires GitHub/Kubernetes)</h4>
<p><em>(The two config files below are not executed on the authoring machine because neither GitHub Actions nor Kubernetes is installed here; their exact control logic and tamper-audit rules ran live in Scripts <code>02</code>, <code>03</code>, and <code>04</code> above.)</em></p>

<pre><code class="language-yaml"># perf/slo-manifest.yaml — single source of truth protected by .github/CODEOWNERS
version: 1
release_anchor:
  baseline_tag: v12.0.0
  max_cumulative_drift_pct: 18
  ci_dual_gate:
    min_median_delta_pct: 10
    min_bootstrap_ci_low_pct: 5
    max_mann_whitney_p: 0.01
autoscale_policy:
  target_utilization_pct: 65
  scale_down_stabilization_seconds: 90
  max_replicas_hard_cap: 8
  scheduled_prescale:
    window: "06:45-07:30 Asia/Ho_Chi_Minh"
    min_replicas: 8
endpoints:
  - route: "POST /api/bookings"
    tier: "Tier-0"
    p95_ms: 40
    error_budget_30d_pct: 0.5
    owner: "@team-booking"
  - route: "GET /api/rooms"
    tier: "Tier-1"
    p95_ms: 25
    error_budget_30d_pct: 1.0
    owner: "@team-catalog"
  - route: "GET /api/admin/export"
    tier: "Tier-2"
    p95_ms: 250
    error_budget_30d_pct: 2.0
    owner: "@team-reporting"</code></pre>

<pre><code class="language-text"># .github/CODEOWNERS — prevent silent loosening of SLOs, caps, or CI anchors
/perf/slo-manifest.yaml                    @perf-owners @tech-lead
/.github/workflows/perf-regression-ci.yml  @perf-owners @tech-lead
/k8s/hpa-labflow.yaml                      @perf-owners @sre-team</code></pre>

<h3>🚀 Stretch challenges</h3>
<ol>
  <li><strong>Multi-tier capacity bottleneck shift (12.1 + 12.2):</strong> In <code>labflow-v12-stack.mjs</code>, add a second tier (a shared PostgreSQL connection limit <code>max_connections = 60</code> where each app node holds <code>poolSize = 12</code>) and show at which month adding app nodes stops extending runway and instead causes connection exhaustion.</li>
  <li><strong>Real JSONL commit ledger + automated <code>git bisect run</code> (12.3):</strong> Extend <code>02-chapter12-golden-ladder-solution.mjs</code> to append every run's commit SHA, OS/Node fingerprint, and median/p95 into <code>perf/bench-history.jsonl</code>, then write a 20-line script usable with <code>git bisect run</code> (see <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-9-1-bisect-run">Debugging 9.1</a>).</li>
  <li><strong>Real Grafana Pyroscope + Docker Compose sidecar on your laptop (12.4 + 12.5):</strong> Attach <code>@pyroscope/nodejs</code> (with <code>100 Hz</code> sampling and allowlist labels) to a local LabFlow container, bind Pyroscope strictly to <code>127.0.0.1:4040</code> with a <code>512 MB</code> memory limit, deploy a deliberate regex regression, screenshot the red/blue Diff View, and draft a 1-page blameless Performance Postmortem.</li>
</ol>

<h3>🛠 Project Milestone 12: Capacity Plan, Cost/ROI Sheet, CI Regression Lock &amp; Performance Culture Pack</h3>
<p>Now apply all of Chapter 12 to the <strong>capstone project topic</strong> you registered in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Milestone 0</a> and built through Milestones 6&ndash;11. Milestone 12 turns your measured optimizations into a sustainable engineering system that stays fast across every future deploy, preparing you for interviews (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-1-phong-van">Chapter 13</a>) and the final capstone report (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-1-moc">Chapter 14</a>).</p>

<h4>What Milestone 12 means for each suggested project topic</h4>
<table>
  <thead>
    <tr><th>Your registered topic</th><th>Chapter-12 deliverables for Milestone 12</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>LabFlow (Default)</strong></td><td>Capacity plan for 07:00 registration mix (40% GET / 60% POST) at 65% target utilization (35% headroom) N&minus;1 + runway; true <code>$/1,000 req</code> &amp; ROI payback; pre-scaled/capped HPA policy; paired A-B-B-A CI gate + +18% release anchor + <code>CODEOWNERS</code>; fail-open 100 Hz profiling privacy policy; Tier-0/1/2 SLO manifest with named owners &amp; 1-page Monthly Review.</td></tr>
    <tr><td><strong>Mini Flash-Sale E-Commerce</strong></td><td>Model the 00:00 flash-sale checkout mix shift (write-heavy inventory decrement), compute pre-scale lead time before midnight, cap <code>maxReplicas</code> + rate-limit bots to stop Denial of Wallet, guard checkout latency with paired CI + release anchor, and treat slow checkout HTTP 200 (&gt; 300 ms) as a SEV2 incident.</td></tr>
    <tr><td><strong>Event Ticketing / Clinic Booking</strong></td><td>Separate Tier-0 seat-lock writes from Tier-1 schedule browse and Tier-2 clinic CSV exports; compute runway for peak ticket-drop dates; enforce zero-PII allowlist labels (strip patient/phone IDs from continuous profiles); and write a Performance Postmortem template for lock-contention grey failures.</td></tr>
    <tr><td><strong>Online Exam Portal</strong></td><td>Size N&minus;1 capacity for simultaneous exam-start &amp; final-minute submit spikes (high peak-to-average ratio), set scheduled pre-scale 15 minutes before exam bells, ensure continuous profiler never captures exam answers or student emails in heap dumps, and track 30-day error budget per exam module.</td></tr>
    <tr><td><strong>Community Blog &amp; API (like <code>cuongthai.com</code>)</strong></td><td>Measure true headroom on a single 6 GB VPS (RAM + disk runway + cron disk cleanup), compare vertical VPS upgrade vs code/cache ROI, lock commit SHA &amp; paired benchmark checks in CI, cap AI/background daily spend with soft/hard limits, and add latency burn-rate alerting alongside Cloudflare 524 guards.</td></tr>
    <tr><td><strong>Self-chosen topic (SWP391 / own API)</strong></td><td>Deliver a 1-page Capacity &amp; Cost sheet from real breakpoint numbers, a paired CI regression guard + <code>CODEOWNERS</code>, a continuous profiling privacy/fail-open checklist, a tiered SLO + Monthly Review table, and tag <code>milestone-12</code>.</td></tr>
  </tbody>
</table>

<h4>Deliverables to commit to Git for Milestone 12</h4>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>docs/m12-capacity-cost-plan.md</code> — Capacity, Peak Mix, Runway &amp; Cost/ROI Sheet</div><div class="lz-nsub">Measured <code>RPS_SLO</code> under normal vs peak mix, 65% target utilization (35% headroom) N&minus;1, compound growth runway &amp; trigger month, true <code>$/1,000 req</code> (with peak-to-average ratio), optimize-vs-buy payback, and pre-scale/capped HPA parameters.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>perf/slo-manifest.yaml</code> + <code>.github/CODEOWNERS</code> + <code>04-capacity-governance-guard.test.mjs</code></div><div class="lz-nsub">Tiered endpoint SLOs with named owners, +18% release anchor, paired A-B-B-A Dual Gate, hard <code>maxReplicas</code> cap, and automated <code>node:test</code> contract suite + <code>m12-perf-report.json</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>docs/m12-profiling-privacy-and-postmortem.md</code> — Fail-Open Profiling &amp; Blameless Postmortem Pack</div><div class="lz-nsub">100 Hz sampling &amp; Sampling Heap policy (0 PII/secrets), allowlist label schema, fail-open collector rule, 6-block Performance Postmortem template for grey failures, and 1-page Monthly Performance Review.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Update <code>perf-log.md</code> + Git tag <code>milestone-12</code></div><div class="lz-nsub">Append the Chapter-12 Golden Rule table (with OS, Node version, and reference cost assumptions) and create tag <code>milestone-12</code> ready for Chapter 13 interviews and Chapter 14 capstone consolidation.</div></div></div>
</div>

<div class="note-ct"><p><strong>Real incidents, &ldquo;What if…?&rdquo; &amp; Attacker angle for Milestone 12:</strong> (1) <strong>Real operational lessons from <code>cuongthai.com</code>:</strong> On a single 6 GB VPS (<code>Cloudflare &rarr; nginx &rarr; Docker Compose</code>), running parallel Next.js builds on the VPS itself exhausted RAM headroom and triggered OOM killer <code>Exit 137</code> while build cache ballooned to <code>7.6 GB</code> on the same disk as PostgreSQL (and dropped free disk to <code>1.8 GB</code> on <strong>18/08/2026</strong>); moving Docker builds to a 12-core / 31 GB home machine plus a weekly disk-cleanup cron solved the bottleneck cleanly without paying monthly for a huge VPS. On <strong>23/09/2026</strong>, deploying <code>HEAD</code> instead of a pinned SHA leaked 26 undeployed commits — the same discipline of pinning commit SHAs applies to every CI benchmark record. On <strong>18/08/2026</strong>, an Alpine/musl Dockerfile paired with a glibc Prisma engine passed build and deploy yet caused ~7 minutes of <code>502</code> errors, proving why runtime smoke &amp; SLO gates are mandatory. And <code>cuongthai.com</code>'s two-tier daily AI spending cap (soft cap stops background jobs, hard cap stops all calls) plus Cloudflare's ~100&ndash;125 s <code>524</code> timeout mirror the exact hard-cap and grey-failure principles in this lab. (2) <strong>Verified public incidents:</strong> <a href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">Discord (06/03/2023)</a> migrated from 177 Cassandra nodes to 72 ScyllaDB nodes plus Rust data services with request coalescing, slashing read <code>p99</code> from <code>40&ndash;125 ms</code> to <code>15 ms</code> and write <code>p99</code> from <code>5&ndash;70 ms</code> to <code>5 ms</code> — the gold-standard proof of optimizing architecture instead of blindly throwing hardware at a problem; <strong>HealthCare.gov (01/10/2013)</strong> and <strong>Ticketmaster Eras Tour presale (15/11/2022)</strong> collapsed qualitatively under severe peak demand and capacity misestimation; <a href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">Cloudflare (18/11/2025)</a> suffered global <code>5xx</code> errors when an internal ClickHouse permission change doubled a Bot Management feature file past a 200-feature pre-allocation limit in FL2 Rust (showing why internal configs need hard bounds and kill switches); and <a href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">GitLab.com (31/01/2017)</a> published a transparent blameless postmortem after a spam-induced replication lag led to accidental primary deletion and ~6 hours of lost data. (3) <strong>&ldquo;What if…?&rdquo; &amp; Attacker angle:</strong> What if an attacker triggers an <strong>Economic Denial of Sustainability (EDoS / Denial of Wallet)</strong> by flooding an expensive uncached endpoint to force your HPA to spin up 50 pods? Cap <code>maxReplicas</code>, enforce rate limits at Cloudflare/nginx, and alert on spend velocity. What if someone discovers an unauthenticated <code>/debug/pprof</code> endpoint bound to <code>0.0.0.0</code>, or extracts JWTs from a leaked <code>.heapsnapshot</code> uploaded to shared chat? Bind profiling ports strictly to <code>127.0.0.1</code> / internal VPC, never run Full Heap Snapshots in production continuous pipelines, and enforce allowlist labels. What if a rushed developer opens a PR loosening <code>release_anchor</code> from <code>+18%</code> to <code>+35%</code> just to make CI green? <code>CODEOWNERS</code> + required status checks block silent threshold tampering automatically. You will go deeper into these defenses in <a href="/courses/ddos-protection">DDoS Protection</a>, <a href="/courses/kubernetes">Kubernetes</a>, <a href="/courses/incident-response">Incident Response</a>, <a href="/courses/van-hanh-he-thong-lon">Operating Systems at Scale</a>, and <a href="/courses/privacy-data-law">Privacy &amp; Data Law</a>.</p></div>

<div class="callout ok"><p><strong>🎯 Milestone 12 — Done when:</strong></p><ul><li>All four scripts in <code>chay/perf-12-6-lab/</code> exit <code>0</code>: Triage <code>01</code> prints all 5 broken fingerprints, Ladder <code>02</code> proves isolated gains <code>v0 &rarr; v5</code>, Governance <code>03</code> prints <code>Gate Score: 8/8 | Final Verdict: PASS — READY FOR MILESTONE 12 TAG</code> and saves <code>m12-perf-report.json</code>, and <code>node --test chay/perf-12-6-lab/04-capacity-governance-guard.test.mjs</code> passes <code>5/5</code> (and fails <code>5/5</code> when run with <code>BREAK_CH12=1</code>).</li><li>Your course project repo contains <code>docs/m12-capacity-cost-plan.md</code>, <code>perf/slo-manifest.yaml</code>, <code>.github/CODEOWNERS</code>, <code>docs/m12-profiling-privacy-and-postmortem.md</code>, updated <code>perf-log.md</code>, and Git tag <code>milestone-12</code>.</li></ul></div>

<h3>How teams do this at work</h3>
<p>In mature engineering organizations, capacity planning, cost engineering, CI regression gates, continuous profiling, and performance culture run as a closed quarterly-to-PR operating loop rather than heroic firefighting before every launch:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Every PR (Minutes) — Paired CI Gate + <code>CODEOWNERS</code></div><div class="lz-nsub">Automated A-B-B-A benchmark checks Dual Gate + fixed release anchor; touching SLOs, HPA caps, or benchmark thresholds automatically requests <code>@perf-owners</code> approval.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Every Deploy (Hours) — Continuous Profiling Diff View + Latency Burn-Rate</div><div class="lz-nsub">100 Hz fail-open profiles tagged with <code>git_sha</code> let on-call spot red CPU regressions in minutes, while latency burn-rate alerts page the exact endpoint owner even when 5xx is 0%.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Every Month (30 Days) — 1-Page Monthly Performance Review (MPR)</div><div class="lz-nsub">Engineering leads review 30-day error budget remaining, cost per 1,000 requests, and CI catch rates; any Tier-0 endpoint with negative budget enters a scoped feature freeze + postmortem action sprint.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Every Quarter / Before Peak — Capacity Runway &amp; Pre-Scale Signoff</div><div class="lz-nsub">Re-run peak-mix breakpoint tests on staging, update compound growth runway minus procurement/migration lead time, calculate optimize-vs-buy ROI, and schedule pre-scale windows ahead of major events.</div></div></div>
</div>

<h3>What interviewers will ask</h3>
<p>Milestone 12 equips you with senior-level engineering judgment across the <a href="/roadmap/backend">Backend</a>, <a href="/roadmap/devops">DevOps / SRE</a>, <a href="/roadmap/system-design">System Design</a>, and <a href="/roadmap/fullstack">Fullstack</a> tracks:</p>
<ol>
  <li><strong>[Intern / Fresher] &ldquo;Our staging server hit 500 RPS with 0% errors in a 1-minute test. Can we tell the PM we support 500 RPS for registration day?&rdquo;</strong>
    <br><em>Model answer:</em> No. First, 500 RPS at 0% error might already violate the <code>p95</code> SLO (<code>RPS_MAX</code> vs <code>RPS_SLO</code>). Second, you must reserve 30&ndash;40% headroom (65% target utilization) and N&minus;1 survival if one node dies. Third, registration day shifts the endpoint mix toward heavy writes (e.g., 60% POST), which in our lab cut capacity by <code>1.91&times;</code> on the same hardware.
    <br><em>Follow-up &ldquo;why&rdquo;:</em> Why is 70% utilization unsafe on a 2-node cluster? (Losing 1 node instantly pushes the survivor to 140% — immediate collapse.)
    <br><em>Common mistake:</em> Reporting <code>GET /health</code> or average RPS without endpoint mix or headroom.</li>
  <li><strong>[1&ndash;2 years] &ldquo;Our Kubernetes HPA is configured, yet traffic still drops at 07:00 sharp and costs spiked during a bot scan. What went wrong?&rdquo;</strong>
    <br><em>Model answer:</em> Reactive HPA cannot outrun a sudden step-spike because metric scrape + sync interval + pod cold start take 30&ndash;60+ seconds; you need scheduled pre-scaling that raises <code>minReplicas</code> ahead of 07:00 (so HPA doesn't scale back down early) plus a <code>stabilizationWindowSeconds</code> to prevent flapping. For bot floods, you need a hard <code>maxReplicas</code> cap paired with edge rate limiting so autoscaling cannot become Denial of Wallet.
    <br><em>Follow-up &ldquo;why&rdquo;:</em> Why multiply a single-node benchmark by peak-to-average ratio when calculating cost per 1,000 requests? (Because fixed servers sit mostly idle at night yet you pay for peak capacity 24/7.)
    <br><em>Common mistake:</em> Thinking autoscaling eliminates capacity planning or removes the need for a hard cost ceiling.</li>
  <li><strong>[2&ndash;3 years] &ldquo;Our CI performance job flakes constantly on shared GitHub runners, so developers ignore it — yet production got 30% slower over two months. How do you fix both?&rdquo;</strong>
    <br><em>Model answer:</em> Replace unpaired sequential comparisons with Paired Interleaved A-B-B-A runs in the same job (canceling shared-runner CPU jitter) and a Dual Statistical Gate (effect size + Bootstrap CI + Mann-Whitney U) to kill false alarms. To stop &ldquo;death by a thousand cuts,&rdquo; add a fixed Release Anchor (e.g., &le; +18% vs <code>v12.0.0</code>), lock thresholds with <code>CODEOWNERS</code>, and store commit-indexed JSONL metrics for automated binary bisect.
    <br><em>Follow-up &ldquo;why&rdquo;:</em> Why isn't <code>p &lt; 0.05</code> alone enough? (With large N, a tiny +0.8% shift can be statistically significant while operationally meaningless.)
    <br><em>Common mistake:</em> Widening the threshold to +50% or comparing means that blow up on a single GC pause.</li>
  <li><strong>[3+ years / Senior] &ldquo;Why did our 5xx dashboard stay green while customers complained of checkout timeouts, and how do you safely profile production to prove the root cause?&rdquo;</strong>
    <br><em>Model answer:</em> That is a grey failure: slow HTTP 200 responses exceed client/proxy timeouts (like Cloudflare 524) without emitting server 5xx. You detect it with per-endpoint Tiered Latency SLOs and burn-rate alerts routed to a named owner, then compare 100 Hz fail-open continuous CPU profiles (Diff View before/after deploy) and V8 Sampling Heap profiles — never Full Heap Snapshots or unfiltered PII labels — and close with a blameless Performance Postmortem that converts the root cause into a permanent CI regression test.
    <br><em>Follow-up &ldquo;why&rdquo;:</em> How do you push back when a PM asks to skip a postmortem fix and ship a new feature while error budget is &minus;110%? (Show the agreed error-budget policy and 1-page Monthly Review tying latency budget directly to conversion/timeout risk, then offer a scoped freeze on the breached Tier-0 endpoint rather than halting unrelated teams.)
    <br><em>Common mistake:</em> Restarting servers immediately before capturing a 30-second diagnostic snapshot, or blaming the engineer who merged the PR.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run the baseline triage <code>node chay/perf-12-6-lab/01-chapter12-triage-starter.mjs</code> and note down all five <code>v0</code> numbers (Peak Mix drop factor, Cost/1k gap, Unpaired CI drift, Collector-down 5xx%, and Booking BudgetLeft%).</li>
    <li>Run the Golden Rule Ladder <code>node chay/perf-12-6-lab/02-chapter12-golden-ladder-solution.mjs</code> and confirm every isolated transition <code>v0 &rarr; v5</code> improves its target metric (especially <code>booking_db_p95</code>, <code>HPA 07:00 dropped=0.00%</code>, <code>Paired Regressed PR -&gt; FAIL_REGRESSION</code>, <code>normalizeTagSlowV121</code> diff, and <code>API_5xx=0.0%</code> when the collector dies).</li>
    <li>Run Part 2 <code>node chay/perf-12-6-lab/03-chapter12-slo-gate-solution.mjs</code> and inspect the generated <code>chay/perf-12-6-lab/m12-perf-report.json</code>.</li>
    <li>Verify the CI contract test suite green and red: run <code>node --test chay/perf-12-6-lab/04-capacity-governance-guard.test.mjs</code> (expect <code>5/5 pass</code>), then run <code>BREAK_CH12=1 node --test chay/perf-12-6-lab/04-capacity-governance-guard.test.mjs</code> (expect <code>5/5 fail</code>).</li>
    <li>Experiment: in <code>chay/perf-12-6-lab/labflow-v12-stack.mjs</code>, temporarily change <code>COST_MODEL.PEAK_TO_AVG_RATIO</code> from <code>4.0</code> to <code>8.0</code> (like an exam portal with sharper peaks) and re-run Script <code>02</code> to see how much true cost per 1,000 requests and engineering ROI payback accelerate; then revert the change.</li>
  </ol>
  <p><strong>Done when:</strong> Scripts <code>01</code>, <code>02</code>, and <code>03</code> exit <code>0</code> with <code>Gate Score: 8/8 | Final Verdict: PASS — READY FOR MILESTONE 12 TAG</code>, <code>04</code> passes <code>5/5</code> cleanly and fails <code>5/5</code> under <code>BREAK_CH12=1</code>, and your Milestone 12 artifacts are committed and tagged <code>milestone-12</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Headroom &amp; N&minus;1 Capacity</span><span class="v">Reserving 30&ndash;40% spare capacity (65% target) so the cluster survives losing one node plus micro-bursts without crossing the latency knee.</span></div>
  <div class="kv"><span class="k">Peak Mix Shift</span><span class="v">The change in read/write endpoint proportions during peak events (e.g., 85% GET &rarr; 60% POST at 07:00) that can cut hardware capacity by 2&ndash;3&times;.</span></div>
  <div class="kv"><span class="k">Real Cost per 1,000 Requests</span><span class="v">Unit compute cost adjusted for target utilization (headroom) and peak-to-average ratio (<code>peakToAvg / targetUtil</code>), avoiding the 100%-CPU benchmark illusion.</span></div>
  <div class="kv"><span class="k">Scheduled Pre-Scaling &amp; Hard Cap</span><span class="v">Raising HPA <code>minReplicas</code> before known spikes to beat cold start, while bounding <code>maxReplicas</code> to prevent Denial of Wallet (EDoS).</span></div>
  <div class="kv"><span class="k">Paired A-B-B-A &amp; Release Anchor</span><span class="v">Interleaving base and PR measurements in the same noisy CI window, combined with a fixed release baseline to stop &ldquo;death by a thousand cuts.&rdquo;</span></div>
  <div class="kv"><span class="k">Fail-Open Continuous Profiling</span><span class="v">Low-overhead 100 Hz sampling whose push failures or collector outages drop samples silently so the profiler can never degrade or crash the API.</span></div>
  <div class="kv"><span class="k">Grey Failure</span><span class="v">A slowness outage where servers keep returning HTTP 200 (0% 5xx) while tail latency crosses SLO and clients time out.</span></div>
  <div class="kv"><span class="k">Monthly Performance Review (MPR)</span><span class="v">A 1-page monthly decision sheet tracking 30-day error budget remaining, cost/1k req, runway, and feature-freeze triggers per named owner.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Always derive capacity from <strong>peak-mix breakpoint tests</strong> (not normal-day averages), apply 65% target utilization (35% headroom) &amp; N&minus;1 sizing, and trigger upgrades <code>Lead Time</code> months before runway hits zero.</li>
  <li>True cost per 1,000 requests is typically <strong>5&ndash;6&times; higher</strong> than a 100%-CPU benchmark suggests; compare code-optimization ROI against fleet savings and protect autoscaling with scheduled pre-scale floors and hard <code>maxReplicas</code> caps.</li>
  <li>Kill CI benchmark flakes with <strong>Paired Interleaved A-B-B-A + Dual Statistical Gate</strong>, stop gradual erosion with a fixed <strong>Release Anchor + <code>CODEOWNERS</code></strong>, and pinpoint regressions fast via commit-indexed history + binary bisect.</li>
  <li>Production continuous profiling must stay <strong>100 Hz, fail-open, zero-PII</strong> (V8 Sampling Heap Profile + normalized allowlist labels) — never synchronous fail-closed pushes or Full Heap Snapshots.</li>
  <li>Treat slowness as a first-class incident: split endpoints into <strong>Tiered SLOs with named owners</strong>, monitor latency burn rate alongside 5xx, write blameless Performance Postmortems, and fix the 98% measured hot path before micro-optimizing cold code.</li>
  <li>Next step: test your Chapter-12 mastery in the <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-7-quiz">Chapter 12 Quiz (12.7)</a>, then move into <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-1-phong-van">Chapter 13 — Interviews &amp; Certifications</a> and the <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-1-moc">Chapter 14 Capstone</a>.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Foundational reference on the Four Golden Signals, saturation headroom, and alerting on symptoms rather than noise.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">🔔</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Alerting on SLOs</span><span class="lc-sub">How to turn 30-day latency and availability error budgets into actionable multi-window burn-rate alerts.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture</span><span class="lc-sub">Practical blueprint for blameless postmortems that turn slowness incidents into permanent CI guards and engineering culture.</span></span>
</a>
<a class="link-card" href="https://www.brendangregg.com/flamegraphs.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg — Flame Graphs &amp; Differential Flame Graphs</span><span class="lc-sub">Authoritative guide to reading CPU and red/blue differential flame graphs across deploys.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages</span><span class="lc-sub">Real-world case study of cutting 177 Cassandra nodes to 72 ScyllaDB nodes and slashing p99 latency with Rust data services.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — 18 November 2025 Outage Postmortem</span><span class="lc-sub">Why internal config files and limits need strict bounds, validation, and global kill switches just like user input.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.6 · Lab tổng hợp &amp; Mốc dự án 12</span>
<h2>Chẩn đoán năm điểm gãy về dung lượng, chi phí, cổng CI, profiling liên tục và văn hoá hiệu năng trên LabFlow v12.0, chứng minh từng bản sửa theo bậc thang Luật vàng, khoá 8 cổng quản trị CI và chốt Mốc dự án 12</h2>
<p class="lead">Code chạy nhanh vào chiều thứ Sáu chẳng có ý nghĩa gì nếu sáng thứ Hai lúc 07:00 mở đăng ký môn làm sập trần N&minus;1, bộ tự co giãn (autoscale) không đặt trần biến một đợt bot quét thành hoá đơn cloud giật mình, sáu PR nhỏ lặng lẽ làm hệ thống chậm thêm 28%, profiler cấu hình sai làm lộ token sinh viên hoặc kéo chết API khi máy thu khởi động lại, và bảng canh 5xx vẫn xanh rì trong khi người dùng timeout sạch. Bài lab này ghép trọn năm bài dạy của Chương 12 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">12.1</a>&ndash;<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-5-van-hoa">12.5</a>) lên cùng một hệ thống <strong>LabFlow v12.0</strong> chạy thật và chốt <strong>Mốc dự án 12</strong>.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">System Design 1.1</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">1.3</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">1.4</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-4-luc-luong-nhan">Observability 4.4</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-3-pii">7.3</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">9.3</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-7-3-phuong-sai">GitHub Actions 7.3</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-8-2-flake">8.2</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">14.1</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-4-postmortem">Agile Teamwork 5.4</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-11-3-postmortem-nho">Debug có phương pháp 11.3</a> và <a href="/courses/git/learn?lessonSlug=git-2-4-bisect">Git 2.4</a>: phần nền về ước lượng trên giấy, mô hình hoá đơn, SLO 5xx, lực lượng nhãn, PII, flake CI và postmortem cơ bản đã nắm vững ở các khoá trước. Bài lab này không giảng lại lý thuyết nền mà đưa tất cả vào vận hành liên hoàn dưới tải thật, nhiễu CPU thật, V8 profiling thật và bộ cổng kiểm soát CI chặt chẽ.</p></div>

<h3>1. Bối cảnh và yêu cầu công việc thực tế</h3>
<p>Hãy hình dung LabFlow trước tuần lễ khai giảng như một quán phở lớn cạnh cổng trường FPTU ngay trước giờ cao điểm nhập học. Bạn đã sửa bếp (profiling Node.js/Java ở Chương 6&ndash;7), mở rộng bàn sơ chế (index và pool PostgreSQL ở Chương 8), xếp sẵn khay bán nhanh (Redis và CDN ở Chương 9), chỉnh đường ống gas (máy chủ/container/nginx ở Chương 10) và tăng tốc bưng ra bàn (Core Web Vitals ở Chương 11). Giờ chủ quán hỏi năm câu sống còn về kinh doanh và vận hành: <em>07:00 sáng đông nhất quán phục vụ được bao nhiêu khách nếu một đầu bếp nghỉ ốm? Mỗi bát phở thực chất tốn bao nhiêu tiền mặt bằng khi giờ trưa đông gấp 4 lần buổi chiều? Làm sao chặn mấy chỉnh sửa nhỏ từng ngày khiến phở nguội dần? Làm sao gắn camera hành trình trong bếp mà không làm chậm đầu bếp hay quay trúng thẻ ngân hàng của khách? Và ai chịu trách nhiệm khu nồi nước dùng khi khách chờ 20 phút mới có bát dù không hề làm vỡ bát nào?</em></p>

<p>Tech lead ở kỳ OJT giao cho bạn phiếu việc <strong>PERF-1206 — Kiểm toán sẵn sàng mùa đăng ký kỳ Fall &amp; Quản trị hiệu năng cho LabFlow v12.0</strong>. Bạn có sẵn một hệ thống cục bộ tự đủ (<code>chay/perf-12-6-lab/labflow-v12-stack.mjs</code>, không cần cài gói npm ngoài, chạy trên <code>127.0.0.1</code> cổng <code>19736&ndash;19742</code> với <code>node:http</code> thật, <code>node:sqlite</code> 180.000 dòng đặt phòng thật, nhiễu CPU thật bằng <code>node:worker_threads</code> và V8 CPU/Heap profiler thật qua <code>node:inspector/promises</code>).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Trụ cột 1 (12.1) — Dung lượng &amp; Dịch chuyển tỉ lệ</span><span class="lz-v">Đội vận hành tính cụm 2 máy ở mức dùng 88% dựa trên lưu lượng ngày thường thiên đọc (85% GET / 15% POST). Tới 07:00 mở đăng ký (40% GET / 60% POST) trên bảng 180.000 dòng thiếu chỉ mục kép, công suất N&minus;1 sụp xa dưới nhu cầu 210 RPS và đường băng (runway) về 0,0 tháng.</span></div>
  <div class="lz-layer"><span class="lz-k">Trụ cột 2 (12.2) — Chi phí, ROI &amp; Autoscale</span><span class="lz-v">Tài chính báo đơn giá trên 1.000 request từ trần 100% CPU (ảo giác chênh 6,15&times;), tuyến <code>GET /api/rooms</code> sao chép sâu 1.500 phòng mỗi lượt gọi, và HPA ngây thơ (ngưỡng 85%, khởi động nguội 40s, ổn định 0s, maxReplicas=50) làm rớt 26,41% lưu lượng 07:00 đồng thời phình 18 pod khi gặp bot quét.</span></div>
  <div class="lz-layer"><span class="lz-k">Trụ cột 3 (12.3) — Cổng chống thoái lui CI</span><span class="lz-v">So lệch thời điểm với mốc lưu sẵn báo động giả +38,1% trên PR sạch dưới nhiễu CPU thật, trong khi ngưỡng chỉ so từng bước &le; +15%/PR lại để lọt 6 PR nhỏ +4,2% làm độ trễ trượt cộng dồn +28,0% (&ldquo;cái chết từ nghìn vết cắt&rdquo;).</span></div>
  <div class="lz-layer"><span class="lz-k">Trụ cột 4 (12.4) — Profiling liên tục &amp; Riêng tư</span><span class="lz-v">Profiler kiểu fail-closed đẩy đồng bộ ngay trong luồng request (khi máy thu tắt, API nổ 100,0% lỗi 5xx!), lấy mẫu 10 kHz phình 55,3 KB/đợt, chụp Full Heap Snapshot lộ 3/3 bí mật chữ rõ và đẻ ra 1.200 chuỗi nhãn dính URL/email PII.</span></div>
  <div class="lz-layer"><span class="lz-k">Trụ cột 5 (12.5) — Văn hoá hiệu năng</span><span class="lz-v">Bộ canh 5xx đứng XANH (0,0% 5xx) giữa sự cố chậm âm thầm (grey failure) khi <code>POST /api/bookings</code> vọt p95 123,1 ms làm timeout 29/29 client; một SLO chung 40 ms báo động giả cho <code>/api/admin/export</code> (65,4 ms); và trung bình tháng 38,1 ms che khuất ngân sách lỗi âm &minus;110,7%.</span></div>
</div>

<h3>2. Yêu cầu bắt buộc</h3>
<ol>
  <li><strong>Chạy chẩn đoán khởi đầu (<code>v0</code>) và ghi lại đủ 5 dấu vân tay hỏng:</strong> Chạy <code>01-chapter12-triage-starter.mjs</code> trên <code>127.0.0.1</code> để tái hiện đầy đủ 5 lỗi của Chương 12 bằng con số đo thật trước khi sửa bất cứ dòng nào.</li>
  <li><strong>Thực thi bậc thang Luật vàng (<code>v0 &rarr; v5</code>), mỗi bước chỉ đổi ĐÚNG MỘT thứ và đo lại:</strong>
    <ul>
      <li><code>v0 &rarr; v1</code> (12.1 + 12.5 Knuth/Amdahl): Thêm chỉ mục kép trên đường ghi nóng của CSDL (<code>bookings(room_id, slot_date)</code> và <code>bookings(student_id, slot_date)</code>) thay vì tối ưu vặt chỗ lạnh, áp <strong>mục tiêu dùng 65% (khoảng trống 35%)</strong> và <strong>cỡ cụm N&minus;1 (3 máy)</strong>, kiểm chứng đường băng &ge; 5,0 tháng kèm tháng kích hoạt rõ ràng.</li>
      <li><code>v1 &rarr; v2</code> (12.2): Thay hàm <code>buildCatalogSlow</code> quét O(N) + clone JSON bằng <code>Map</code> tra O(1) + <code>Buffer</code> tuần tự hoá sẵn (pre-serialized Buffer), tính đơn giá thật trên 1.000 request (mục tiêu dùng 65% / khoảng trống 35% &amp; tỉ số Đỉnh/TB 4&times;) + số tháng hoàn vốn giờ công (ROI), đồng thời nâng cấp HPA với <strong>tăng máy trước giờ G (pre-scale)</strong> giữ sàn <code>minReplicas</code> xuyên khung giờ, ngưỡng 65%, cửa sổ ổn định giảm 90s và trần cứng <code>maxReplicas=8</code> chống bot đốt ví.</li>
      <li><code>v2 &rarr; v3</code> (12.3): Đổi từ so lệch pha sang <strong>chạy cặp xen kẽ A-B-B-A (Paired Interleaved)</strong> dưới chính nhiễu CPU <code>worker_threads</code> thật + <strong>Cổng kép thống kê (Dual Gate)</strong> (trung vị &gt; +10% VÀ Bootstrap 95% CI_low &gt; +5% VÀ Mann-Whitney <code>p &lt; 0,01</code>) + <strong>Neo phát hành cố định +18% (Release Anchor)</strong> + tìm nhị phân (bisect) tự động khoanh đúng SHA thủ phạm trong &le; 3 bước.</li>
      <li><code>v3 &rarr; v4</code> (12.4): Chuyển sang lấy mẫu V8 CPU <strong>100 Hz</strong>, chạy so vi sai trước/sau deploy thật (<code>v12.0 &rarr; v12.1</code>) chỉ đích danh <code>normalizeTagSlowV121</code>, chứng minh an toàn <strong>fail-open</strong> trực tiếp trên chính server API đang chạy (truyền <code>profileCollectorUrl</code> cùng <code>profileFailOpen: true</code> đẩy nền bất đồng bộ fire-and-forget có timeout ngắn, tắt máy thu &rarr; chính API thử gửi nền, nuốt lỗi an toàn và giữ <code>0,0%</code> 5xx), đổi từ Full Heap Snapshot sang V8 Sampling Heap Profile (lộ <code>0/3</code> bí mật), và siết nhãn danh sách cho phép + chuẩn hoá route (<code>1.200 &rarr; 3</code> chuỗi sạch, <code>0</code> rò rỉ PII).</li>
      <li><code>v4 &rarr; v5</code> (12.5): Áp <strong>SLO phân tầng Tier-0/1/2</strong> gắn đích danh đội phụ trách (<code>@team-booking</code>, <code>@team-catalog</code>, <code>@team-reporting</code>), dập tắt sự cố xám để cả 3 tầng xanh với <code>0</code> timeout và không báo động giả ở tuyến xuất báo cáo Tier-2, rồi kiểm tra Báo cáo hiệu năng hằng tháng 30 ngày từ SQLite.</li>
    </ul>
  </li>
  <li><strong>Kiểm chứng khoá quản trị &amp; Bảng điểm 8 cổng (Phần 2):</strong> Chạy <code>03-chapter12-slo-gate-solution.mjs</code> để kiểm tra <code>CODEOWNERS</code> chống sửa lén ngưỡng (chặn PR #612, duyệt PR #613 có hạn dùng), chốt <code>Gate Score: 8/8</code> và xuất <code>m12-perf-report.json</code>.</li>
  <li><strong>Khoá bộ test hợp đồng CI vĩnh viễn:</strong> Chạy <code>node --test chay/perf-12-6-lab/04-capacity-governance-guard.test.mjs</code> (xanh <code>5/5</code>) và kiểm chứng phản chứng với <code>BREAK_CH12=1</code> (đỏ trọn <code>5/5</code>).</li>
  <li><strong>Hoàn thành Mốc dự án 12:</strong> Áp trọn bộ tài liệu quản trị Chương 12 (kế hoạch dung lượng, bảng chi phí/ROI, cổng CI chạy cặp + CODEOWNERS, chính sách riêng tư profiling liên tục, Báo cáo tháng 1 trang + mẫu Postmortem) vào đề tài dự án xuyên suốt của bạn và gắn thẻ <code>milestone-12</code>.</li>
</ol>

<h3>3. Mã khởi đầu (chạy thật trên <code>127.0.0.1:19736&ndash;19742</code>)</h3>
<p>Mọi script trong <code>chay/perf-12-6-lab/</code> dùng chung khung thử nghiệm <code>labflow-v12-stack.mjs</code> (không cài thêm gói ngoài — thuần thư viện chuẩn của Node 22.13+ / 26.8.1). Trước hết, hãy chạy script chẩn đoán khởi đầu để tận mắt thấy đủ năm dấu vân tay hỏng trên máy bạn (chỉ gọi nội bộ <code>127.0.0.1</code>; mọi server và worker đều tự tắt trong <code>finally</code>):</p>

<pre><code class="language-bash">node chay/perf-12-6-lab/01-chapter12-triage-starter.mjs</code></pre>

<pre><code class="language-javascript">// Trích từ chay/perf-12-6-lab/01-chapter12-triage-starter.mjs (bản nền v0 còn lỗi)
const normalMix = await runOpenMixLoad({
  baseUrl: 'http://127.0.0.1:19736',
  targetRps: 130,
  durationMs: 700,
  postRatio: 0.15, // 85% GET / 15% POST (ngày thường thiên đọc)
});
const peakMix = await runOpenMixLoad({
  baseUrl: 'http://127.0.0.1:19736',
  targetRps: 130,
  durationMs: 700,
  postRatio: 0.60, // 40% GET / 60% POST (07:00 mở đăng ký môn thiên ghi)
});
const planV0 = computeCapacityPlan({
  rpsSloNormal,
  rpsSloPeakMix: rpsSloPeak,
  currentPeakDemand: 210,
  monthlyGrowthRate: 0.14,
  targetUtilPct: 0.88, // LỖI: mức dùng 88% chỉ còn 12% khoảng trống
  nodes: 2,            // LỖI: cụm 2 máy mất 1 máy là tải nhân đôi lên 176%
  leadTimeMonths: 2.0,
});</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node <code>v26.8.1</code>, một lần chạy trên <code>127.0.0.1</code> — máy bạn sẽ có độ trễ khác đôi chút nhưng tỉ lệ của năm điểm gãy vẫn rõ rệt y hệt):</p>

<div class="out">=== LABFLOW v12.0 STARTER TRIAGE (v0 BROKEN BASELINE) ===
Env: Node v26.8.1 | darwin arm64 | Localhost 127.0.0.1

[1/5] CAPACITY &amp; PEAK MIX SHIFT (12.1)
  Normal Mix (85G/15P @130 RPS): p95=124.5ms | 5xx=0.0% | est RPS_SLO=42
  07:00 Peak (40G/60P @130 RPS): p95=239.4ms | 5xx=0.0% | est RPS_SLO=22 (1.91x drop)
  v0 Plan (88% util, 2 nodes)  : N-1_Cap=19.8 RPS vs Demand=210 RPS | Runway=0.0 mo (&lt; 2.0 mo lead time) [CRITICAL]

[2/5] COST PER 1K REQ &amp; NAIVE AUTOSCALE (12.2)
  Cost/1k req : Illusion(100%)=$0.000309 vs Real(65%,4xP/A)=$0.001899 (6.15x gap) | Fleet=32 nodes ($768/mo)
  HPA 07:00   : scaleUp/Down=2/2 | SLO_breach=70s | dropped=26.41% [FLAPPING_AND_DROPS]
  HPA Bot1800 : maxPods=18 | podMin=56.0 | cost=$0.11 [WALLET_EXPOSED]

[3/5] CI REGRESSION GATE &amp; CREEPING DRIFT (12.3)
  Unpaired CI (clean PR on noisy runner): baseMean=3.11ms -&gt; prMean=4.30ms (+38.1%) [NOISE_SENSITIVE]
  Step-only gate (&lt;= +15%/PR, no anchor): 6 PRs x +4.2% all PASS -&gt; cumulative drift=+28.0% [THOUSAND_CUTS_LEAK]

[4/5] CONTINUOUS PROFILING FAIL-CLOSED &amp; PRIVACY LEAK (12.4)
  Collector down (fail-closed) : API 5xx=100.0% (12/12) [PROFILER_TOOK_DOWN_API]
  10 kHz profile payload       : raw=55.3KB | gzip=7.1KB | samples=215
  Full Heap Snapshot leak      : size=11.87MB | secretsLeaked=3/3 [PII_EXPOSED]
  Unfiltered profile labels    : uniqueSeries=1200 | piiLeaks=1200 [CARDINALITY_EXPLOSION]

[5/5] GREY FAILURE BLINDNESS &amp; MONTHLY MEAN TRAP (12.5)
  POST /api/bookings (Tier-0)  : 5xx=0.0% (5xx-Monitor=GREEN!) | p95=123.1ms (&gt; 40ms) | timeouts=29/29 [GREY_FAILURE]
  GET /api/admin/export (T-2)  : p95=65.4ms (&lt;= 250ms Tier-2, false page under global 40ms SLO)
  30d Monthly Review bookings  : mean_p95=38.1ms (looks calm!) vs worst=138ms | BudgetLeft=-110.7% -&gt; FEATURE_FREEZE_AND_POSTMORTEM

TRIAGE VERDICT: 5/5 Chapter-12 fingerprints reproduced on LabFlow v12.0 (v0).</div>

<div class="callout warn"><p><strong>Lưu ý về con số <code>est RPS_SLO</code> trong các script lab:</strong> Để mỗi script chạy gọn trong vài giây trên máy cá nhân, các script <code>01</code>&ndash;<code>03</code> ước lượng nhanh <code>est RPS_SLO</code> từ một điểm tải duy nhất bằng phép nhân tuyến tính có kẹp trần <code>Math.round(Math.min(cap, (40 / p95) * targetRps))</code>. Hãy nhớ bài học ở Chương 1 và Bài <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">12.1</a> rằng độ trễ thực tế tăng <strong>phi tuyến</strong> gần điểm bão hoà — khi lập kế hoạch dung lượng thật, bạn luôn phải quét <strong>breakpoint test nhiều bậc tải</strong> tăng dần để tìm đúng ngưỡng RPS mà <code>p95</code> chạm 40 ms.</p></div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Chẩn đoán</span><span class="lz-t">Bắt đủ 5 dấu vân tay</span><span class="lz-d">Ghi lại mức tụt công suất v0 (1,91&times;), hố chi phí (6,15&times;), nhiễu CI (+38,1%), profiler đánh sập API (100% 5xx) &amp; sự cố xám (0% 5xx, 29/29 timeout).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Bậc thang</span><span class="lz-t">Sửa v0 &rarr; v5 từng tầng</span><span class="lz-d">Đổi đúng một tầng mỗi lượt để từng bản sửa (index, Map+Buffer, A-B-B-A, 100 Hz fail-open, SLO phân tầng) có dòng đo trước/sau riêng.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Quản trị</span><span class="lz-t">Khoá 8 cổng &amp; CODEOWNERS</span><span class="lz-d">Chứng minh chặn PR sửa lén ngưỡng, chạy Báo cáo hiệu năng 30 ngày và xuất <code>m12-perf-report.json</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Khoá CI</span><span class="lz-t">Xanh 5/5 &amp; đỏ khi phá</span><span class="lz-d">Chạy <code>node --test</code> đạt xanh 5/5 bất biến, rồi bật <code>BREAK_CH12=1</code> để chắc chắn bộ test bắt được lỗi thật.</span></div>
</div>

<h3>4. Gợi ý theo 3 bậc (mở từng bậc một)</h3>
<p>Hãy tự phân tích và sửa từng trụ cột trong <code>labflow-v12-stack.mjs</code> cùng các script chạy trước. Chỉ đọc bậc gợi ý tiếp theo khi thực sự kẹt.</p>

<div class="callout ok"><p><strong>Gợi ý bậc 1 — Hướng nghĩ (nhìn vào đâu):</strong></p><ul><li><strong>12.1:</strong> Nhìn vào <code>createLabflowDb</code> — tuyến <code>POST /api/bookings</code> chạy hai câu <code>WHERE</code> trên bảng 180.000 dòng chưa có chỉ mục! Mua thêm cụm 3 máy mà giữ nguyên cú quét toàn bảng 12 ms chỉ mua được một mẩu công suất so với đúng một chỉ mục kép.</li><li><strong>12.2:</strong> Chú ý vì sao tăng máy trước giờ G (pre-scale) ngây thơ vẫn làm rớt request nếu chỉ tăng pod lúc <code>t=15s</code>: khi HPA đồng bộ lúc <code>t=30s</code> (trước giờ cao điểm 07:00 ở <code>t=45s</code>), tải còn thấp nên HPA tự thu gọn pod về 2 trước khi kịp đón sóng — trừ khi bạn nâng luôn sàn <code>minReplicas</code> theo lịch xuyên suốt khung giờ sự kiện!</li><li><strong>12.3&ndash;12.5:</strong> Chạy xen kẽ A và B trong cùng cửa sổ nhiễu (A-B-B-A); tách hẳn việc đẩy profile ra khỏi vòng đời phản hồi HTTP (fail-open + timeout ngắn); và đừng bao giờ gộp độ trễ tuyến xuất báo cáo Tier-2 vào phép tính dung lượng của tuyến tương tác Tier-0/Tier-1.</li></ul></div>

<div class="callout warn"><p><strong>Gợi ý bậc 2 — Cơ chế &amp; công thức cụ thể:</strong></p><ul><li><strong>Chỉ mục kép &amp; N&minus;1:</strong> Tạo <code>idx_bookings_room_slot(room_id, slot_date)</code> và <code>idx_bookings_student_slot(student_id, slot_date)</code>, rồi đặt <code>targetUtilPct = 0.65</code> (chừa 35% khoảng trống) và <code>nodes = 3</code> để <code>N&minus;1 = rpsSloPeakMix * 2 * 0.90</code> vượt xa nhu cầu 210 RPS và đẩy đường băng &ge; 5 tháng.</li><li><strong>Chi phí thật &amp; HPA:</strong> Nhân đơn giá trần 100% với <code>peakToAvg / targetUtil = 4,0 / 0,65 = 6,15&times;</code> để ra kinh tế đơn vị thật; đặt trần <code>maxReplicas = 8</code> cho cơn bão bot và <code>stabDownSec = 90</code> để diệt giật cục (flapping).</li><li><strong>Dual Gate &amp; Riêng tư:</strong> Chỉ chặn PR khi đồng thời <code>deltaPct &gt; 10</code> VÀ <code>Bootstrap 95% CI_low &gt; 5</code> VÀ <code>Mann-Whitney p &lt; 0,01</code>, cộng thêm neo phát hành cố định <code>+18%</code>. Thay <code>HeapProfiler.takeHeapSnapshot</code> bằng <code>HeapProfiler.startSampling</code> và chuẩn hoá số ID trong URL thành <code>/:id</code>, cắt sạch query string cùng email.</li></ul></div>

<div class="callout warn"><p><strong>Gợi ý bậc 3 — Gần lời giải (tệp &amp; công tắc cần đổi):</strong></p><ul><li>Đối chiếu <code>indexed: false &rarr; true</code> và <code>fastCatalog: false &rarr; true</code> trong <code>startLabflowServer()</code> (<code>chay/perf-12-6-lab/labflow-v12-stack.mjs</code>).</li><li>Trong <code>simulateHpa()</code>, giữ <code>effectiveMin = preScaleTo</code> suốt <code>t &gt;= 15 &amp;&amp; t &lt; 140</code>, đặt <code>targetUtil = 0.65</code>, <code>coldStartSec = 15</code>, <code>stabDownSec = 90</code> và <code>maxReplicas = 8</code> khi <code>bot_flood</code>.</li><li>Trong <code>03-chapter12-slo-gate-solution.mjs</code>, tính <code>interactiveP95</code> chỉ từ <code>POST /api/bookings</code> + <code>GET /api/rooms</code> (không trộn <code>GET /api/admin/export</code>), kiểm chứng <code>auditGovernancePrDiff()</code> chặn PR #612 và duyệt PR #613, rồi xác nhận cả 8 cổng in <code>[PASS]</code>.</li></ul></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 1 — Tăng máy trước giờ G (pre-scale) nhưng quên nâng sàn <code>minReplicas</code> của HPA trước 07:00.</strong> Nhiều đội gõ tay <code>kubectl scale --replicas=8</code> lúc 06:45, yên tâm đi pha cà phê. Mười lăm giây sau trong mô hình <code>stabDownSec=0</code> của lab (hoặc sau 5 phút cửa sổ ổn định mặc định <code>stabilizationWindowSeconds: 300</code> trên Kubernetes thật — vẫn kịp tụt về đáy trước 07:00!), vòng lặp HPA thấy CPU lúc 06:45 còn rảnh rỗi nên ngoan ngoãn thu pod về lại 2 máy — tới đúng 07:00, đợt đăng ký vẫn rớt lưu lượng vì phải chờ khởi động nguội! Luôn tăng máy trước bằng cách nâng <code>spec.minReplicas</code> (qua CronJob hoặc KEDA Cron Scaler) giữ trọn khung giờ cao điểm rồi mới hạ sàn sau đó.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 2 — Trộn tuyến báo cáo chạy lô (Tier-2) vào SLO dung lượng của tuyến tương tác (Tier-0/Tier-1).</strong> Ngay ở lượt chạy đầu của Script <code>03</code>, khi gộp <code>GET /api/admin/export</code> (tuyến Tier-2 hợp lệ chạy 61&ndash;76 ms) vào <code>p95</code> chung, công suất tính được tụt giả từ <code>547 RPS</code> xuống ~<code>139 RPS</code> làm rớt Cổng 1 dù tuyến đặt phòng và danh sách phòng đang chạy rất mượt ở <code>3&ndash;16 ms</code>! Mỗi bậc endpoint phải có SLI, SLO, đường cong dung lượng và người phụ trách riêng.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 3 — Chạy profiler liên tục theo kiểu fail-closed hoặc chụp Full Heap Snapshot trên production.</strong> Profiler chỉ là thiết bị quan sát, tuyệt đối không được là điểm nghẽn sống còn của API: như Dấu vân tay 4 đã chứng minh, đẩy đồng bộ fail-closed biến việc tắt máy thu thành <strong>sự cố sập API 100,0% 5xx</strong>, còn Full Heap Snapshot làm khựng V8 và lộ <strong>3/3 bí mật chữ rõ</strong> trong tệp 11,87 MB. Profiling liên tục trên production bắt buộc phải lấy mẫu tần suất thấp (100 Hz CPU / V8 Sampling Heap Profile), bất đồng bộ, nén gzip, lọc nhãn theo danh sách cho phép và fail-open tuyệt đối.</p></div>

<h3>5. Bảng chấm điểm (Tổng: 10 điểm)</h3>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Người chấm kiểm tra gì</th><th>Điểm</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Chẩn đoán khởi đầu (<code>v0</code>)</strong></td><td><code>01-chapter12-triage-starter.mjs</code> chạy sạch trên <code>127.0.0.1</code> và tái hiện đủ 5 dấu vân tay Chương 12 bằng số đo thật.</td><td><strong>1,5</strong></td></tr>
    <tr><td><strong>2. Bậc thang Dung lượng &amp; Chi phí (<code>v0 &rarr; v2</code>)</strong></td><td>Chỉ mục kép + mục tiêu dùng 65% (khoảng trống 35%) N&minus;1 đẩy đường băng từ <code>0,0</code> lên <code>&ge; 5,0 tháng</code>; Map+Buffer hạ đơn giá/1.000 req có bảng hoàn vốn ROI; HPA tăng trước/có trần đạt <code>0,00%</code> rớt và chặn bot ở <code>&le; 8</code> pod.</td><td><strong>2,0</strong></td></tr>
    <tr><td><strong>3. Cổng thoái lui CI &amp; Bisect (<code>v2 &rarr; v3</code>)</strong></td><td>Cặp xen kẽ A-B-B-A + Dual Gate cho PR sạch qua dưới nhiễu CPU thật, chặn PR thoái lui, và Neo +18% + bisect tìm đúng SHA thủ phạm trong &le; 3 bước.</td><td><strong>2,0</strong></td></tr>
    <tr><td><strong>4. Profiling liên tục &amp; Riêng tư (<code>v3 &rarr; v4</code>)</strong></td><td>So vi sai 100 Hz bắt trúng <code>normalizeTagSlowV121</code>, tắt máy thu API vẫn <code>0,0%</code> 5xx (fail-open), Sampling Heap lộ <code>0/3</code> bí mật, allowlist gom <code>1.200 &rarr; 3</code> chuỗi với <code>0</code> PII.</td><td><strong>1,5</strong></td></tr>
    <tr><td><strong>5. Văn hoá, Bảng 8 cổng &amp; Test CI (<code>v4 &rarr; v5</code>)</strong></td><td>Cả 3 bậc SLO xanh với đúng đội phụ trách, Báo cáo tháng kích hoạt <code>FEATURE_FREEZE_AND_POSTMORTEM</code> khi ngân sách âm, <code>CODEOWNERS</code> chặn PR #612, <code>Gate Score: 8/8</code> và <code>04</code> xanh <code>5/5</code> (đỏ <code>5/5</code> khi <code>BREAK_CH12=1</code>).</td><td><strong>2,0</strong></td></tr>
    <tr><td><strong>6. Mốc dự án 12</strong></td><td>Commit đủ tài liệu quản trị Chương 12 vào repo dự án cuối khoá, cập nhật <code>perf-log.md</code> và gắn thẻ Git <code>milestone-12</code>.</td><td><strong>1,0</strong></td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Dưới đây là các lượt chạy đã kiểm chứng của lời giải trọn Chương 12: Phần 1 (Bậc thang Luật vàng <code>v0 &rarr; v5</code>), Phần 2 (Kiểm toán quản trị, Báo cáo hiệu năng hằng tháng 30 ngày từ SQLite &amp; Bảng điểm 8 cổng), Phần 3 (Bộ test hợp đồng CI vĩnh viễn) và Phần 4 (Các tệp cấu hình quản trị mẫu cho kho Git production).</p>

<h4>Phần 1 — Bậc thang Luật vàng (<code>v0 &rarr; v5</code>): 1 thay đổi = 1 phép đo</h4>
<pre><code class="language-bash">node chay/perf-12-6-lab/02-chapter12-golden-ladder-solution.mjs</code></pre>

<div class="out">=== LABFLOW v12.0 GOLDEN RULE LADDER (v0 -&gt; v5) ===
Env: Node v26.8.1 | darwin arm64 | 1 change = 1 measurement

[v0 -&gt; v1] CAPACITY, COMPOSITE INDEX &amp; 65% TARGET UTIL (35% HEADROOM) N-1 (12.1)
  v0 Peak Mix (60% POST): p95=197.6ms | booking_db_p95=11.86ms | N-1_Cap=23.4 RPS | Runway=0.0 mo
  v1 Peak Mix (+Index)  : p95=3.5ms | booking_db_p95=0.11ms | N-1_Cap=540.0 RPS | Runway=7.2 mo (Trigger M5.2)

[v1 -&gt; v2] CATALOG MAP+BUFFER ROI &amp; TUNED PRE-SCALED/CAPPED HPA (12.2)
  GET /api/rooms p95    : v1=3.76ms -&gt; v2=2.09ms (1.8x faster)
  Real Cost / 1k req    : v1=$0.000190 (5 nodes=$120/mo) -&gt; v2=$0.000110 (3 nodes=$72/mo)
  Engineering ROI       : OptCost=$280 (8h) | Savings=$48/mo | Payback=5.8 mo
  HPA 07:00 (pre-scale) : scaleUp/Down=2/2 | SLO_breach=0s | dropped=0.00% [ZERO_DROP]
  HPA Bot1800 (cap=8)   : maxPods=8 | podMin=26.0 | cost=$0.05 [WALLET_PROTECTED]

[v2 -&gt; v3] PAIRED A-B-B-A CI GATE, RELEASE ANCHOR &amp; BISECT (12.3)
  Paired Clean PR       : delta=+1.1% | CI_low=-6.1% | p=0.970 -&gt; PASS
  Paired Regressed PR   : delta=+54.2% | CI_low=+49.7% | p=1.41e-6 -&gt; FAIL_REGRESSION
  Release Anchor +18%   : Bisect caught culprit=a120005 (12.2ms &gt; 11.8ms) in 3 steps

[v3 -&gt; v4] 100 HZ DIFF PROFILE, FAIL-OPEN PUSH &amp; ZERO-PII ALLOWLIST (12.4)
  100 Hz Diff v12.0-&gt;v12.1: normalizeTagSlowV121 0.0ms -&gt; +13.1ms [RED_REGRESSION] | gzip=4263B
  Fail-Open Collector Kill: pushed=11 (669B) | droppedSafely=7 | API_5xx=0.0% | p95=3.37ms
  Privacy &amp; Labels (v4)   : SamplingHeap=2.2KB (leaks=0/3) | LabelSeries=1200-&gt;3 (piiLeaks=0)

[v4 -&gt; v5] TIERED SLO, NAMED OWNERS &amp; GREY FAILURE MITIGATED (12.5)
  POST /api/bookings     (Tier-0, @team-booking  ): p95=6.1ms &lt;= 40ms | timeouts=0 -&gt; PASS
  GET /api/rooms         (Tier-1, @team-catalog  ): p95=2.6ms &lt;= 25ms | timeouts=0 -&gt; PASS
  GET /api/admin/export  (Tier-2, @team-reporting): p95=61.6ms &lt;= 250ms | timeouts=0 -&gt; PASS

LADDER COMPLETE: v0 -&gt; v5 isolated improvements verified across all 5 Chapter-12 pillars.</div>

<p>Đọc bậc thang này như một câu chuyện kỹ thuật mạch lạc: thêm hai chỉ mục kép lên bảng <code>bookings</code> 180.000 dòng kéo <code>booking_db_p95</code> giảm <strong>108&times;</strong> (<code>11,86 ms &rarr; 0,11 ms</code>) và <code>p95</code> cao điểm 07:00 giảm <strong>56&times;</strong> (<code>197,6 ms &rarr; 3,5 ms</code>), đưa công suất N&minus;1 từ <code>23,4 RPS</code> vọt lên <code>540,0 RPS</code> và đường băng từ <code>0,0</code> lên <code>7,2 tháng</code> (tháng kích hoạt <code>5,2</code>). Tiếp theo, thay vòng quét clone sâu ở <code>GET /api/rooms</code> bằng <code>Map</code> chứa <code>Buffer</code> JSON dựng sẵn kéo đơn giá thật trên 1.000 request từ <code>$0,000190</code> (5 máy = <code>$120/tháng</code>) xuống <code>$0,000110</code> (3 máy = <code>$72/tháng</code>, hoàn vốn trong <code>5,8 tháng</code>), trong khi tăng máy trước theo lịch đưa tỉ lệ rớt lúc 07:00 từ <code>26,41% &rarr; 0,00%</code> và khoá trần <code>maxReplicas=8</code> giảm hơn một nửa số pod-phút khi bị bot quét (<code>56,0 &rarr; 26,0 pod-phút</code>). Kế đến, chạy cặp A-B-B-A diệt gọn báo động giả <code>+38,1%</code> trên CI (PR sạch <code>+1,1% &rarr; PASS</code>, PR thoái lui <code>+54,2%, p = 1,41e-6 &rarr; FAIL_REGRESSION</code>), profiling vi sai 100 Hz bắt trúng <code>normalizeTagSlowV121 +13,1 ms</code> trong khi chính server API đang chạy đã đẩy nền bất đồng bộ 11 đợt gzip lúc máy thu còn sống rồi nuốt an toàn 7 lượt đẩy thất bại sau khi tắt máy thu (giữ <code>API_5xx = 0,0%</code>, <code>p95 = 3,37 ms</code>) và lộ <code>0/3</code> bí mật, còn SLO phân tầng giữ cả ba hạng endpoint đều xanh mà không báo động giả.</p>

<h4>Phần 2 — Kiểm toán quản trị, Báo cáo hiệu năng 30 ngày &amp; Bảng điểm 8 cổng</h4>
<pre><code class="language-bash">node chay/perf-12-6-lab/03-chapter12-slo-gate-solution.mjs</code></pre>

<div class="out">=== LABFLOW v12.0 PART 2: GOVERNANCE, MONTHLY REVIEW &amp; 8-GATE VERDICT ===

[Governance CODEOWNERS Audit]
  PR #612: TAMPER_BLOCKED (exit=1, violations=3)
    - release_anchor loosened to +35% (&gt; +18%)
    - HPA maxReplicas raised to 40 (&gt; hard cap 8, EDoS risk)
    - owner set to ambiguous @backend-all (must be named team)
  PR #613: APPROVED_EXCEPTION (exit=0, expiry=2026-10-15)

[Monthly Performance Review — 30-Day SQLite Telemetry]
  GET /api/rooms         | @team-catalog   | mean= 20.4ms | worst= 24.5ms | BudgetLeft=  22.7% | NORMAL_DELIVERY
  POST /api/bookings     | @team-booking   | mean= 38.1ms | worst=  138ms | BudgetLeft=-110.7% | FEATURE_FREEZE_AND_POSTMORTEM
  GET /api/admin/export  | @team-reporting | mean=117.1ms | worst=  123ms | BudgetLeft=  87.5% | NORMAL_DELIVERY

[8-Gate Chapter-12 Scorecard]
  [PASS] G1_CAPACITY_RUNWAY   : runway=7.3mo, N-1=547 RPS
  [PASS] G2_HPA_ZERO_DROP     : breach=0s, drop=0.00%
  [PASS] G3_EDOS_HARD_CAP     : maxPods=8 &lt;= 8
  [PASS] G4_PAIRED_CI_GATE    : clean=PASS, reg=FAIL_REGRESSION
  [PASS] G5_ANCHOR_BISECT     : culprit=a120005 in 3 steps
  [PASS] G6_ZERO_PII_PROFILE  : heapLeaks=0, series=3
  [PASS] G7_TIERED_SLO_PASS   : book=15.5ms, rooms=3.1ms, exp=75.5ms
  [PASS] G8_GOVERNANCE_LOCK   : PR612=TAMPER_BLOCKED, PR613=APPROVED_EXCEPTION

Gate Score: 8/8 | Final Verdict: PASS — READY FOR MILESTONE 12 TAG
Saved report: m12-perf-report.json (2329 bytes)</div>

<p><strong>Vì sao công suất N&minus;1 khác nhau giữa Script <code>02</code> (<code>v1</code>) và Script <code>03</code> (<code>v5</code>):</strong> Ở bước <code>v1</code> trong Script <code>02</code>, cờ <code>fastCatalog</code> vẫn đang tắt (<code>GET /api/rooms</code> vẫn clone sâu 1.500 phòng), nên bộ xấp xỉ tuyến tính một điểm của lab kẹp trần <code>rpsSloV1</code> ở mức <code>300 RPS/node</code> (<code>N&minus;1 = 300 &times; 2 &times; 0,90 = 540,0 RPS</code>). Từ <code>v2</code> trở đi (bao gồm <code>v5</code> ở Script <code>03</code>), bật <code>fastCatalog: true</code> nâng trần thống nhất mỗi node từ <code>300</code> lên <code>520 RPS/node</code>; ở Script <code>03</code>, luồng tải chạy thật còn trộn thêm tuyến <code>GET /api/admin/export</code> (tác vụ lô Tier-2 nặng CPU) trên cùng event loop Node, nên <code>p95</code> tương tác đo được cao hơn chút so với tải tương tác thuần và cho <code>N&minus;1 = 547 RPS</code> (<code>runway = 7,3 tháng</code>, nằm gọn dưới trần <code>520 &times; 2 &times; 0,90 = 936 RPS</code>). Nhắc lại rằng công thức tuyến tính một điểm này chỉ là xấp xỉ nhanh trong lab — khi chốt dung lượng thật luôn phải quét đường cong breakpoint nhiều bậc.</p>

<h4>Phần 3 — Bộ test hợp đồng CI vĩnh viễn (<code>node:test</code>)</h4>
<pre><code class="language-bash">node --test chay/perf-12-6-lab/04-capacity-governance-guard.test.mjs</code></pre>

<div class="out">✔ 12.1 Capacity: composite index + 65% target util (35% headroom) N-1 keeps runway &gt;= 5 months (739.122458ms)
✔ 12.2 Cost &amp; Autoscale: pre-scaled HPA hits 0% drop and hard cap stops EDoS bot flood (0.342167ms)
✔ 12.3 CI Regression: Dual Gate passes clean jitter and catches real +25% regression (3.829958ms)
✔ 12.4 Continuous Profiling: Sampling Heap leaks 0 secrets and allowlist caps label series (190.576625ms)
✔ 12.5 Culture &amp; Governance: Tiered SLO passes without grey failure and CODEOWNERS blocks tamper (666.653208ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 1689.533792</div>

<p>Ta cũng đã chạy phản chứng bằng lệnh <code>BREAK_CH12=1 node --test chay/perf-12-6-lab/04-capacity-governance-guard.test.mjs</code>: cả 5 ca test đều đỏ rực (<code>pass 0, fail 5, exit 1</code>), chứng tỏ từng khẳng định đều thực sự chặn được thoái lui Chương 12 chứ không phải test cho có.</p>

<h4>Phần 4 — Tệp cấu hình quản trị mẫu cho kho Git production (minh hoạ — cần GitHub/Kubernetes)</h4>
<p><em>(Hai tệp cấu hình bên dưới không chạy trên máy soạn vì ở đây không cài GitHub Actions hay Kubernetes; logic điều khiển và kiểm toán chống sửa lén tương đương đã chạy thật ở các Script <code>02</code>, <code>03</code> và <code>04</code> phía trên.)</em></p>

<pre><code class="language-yaml"># perf/slo-manifest.yaml — nguồn sự thật duy nhất được bảo vệ bởi .github/CODEOWNERS
version: 1
release_anchor:
  baseline_tag: v12.0.0
  max_cumulative_drift_pct: 18
  ci_dual_gate:
    min_median_delta_pct: 10
    min_bootstrap_ci_low_pct: 5
    max_mann_whitney_p: 0.01
autoscale_policy:
  target_utilization_pct: 65
  scale_down_stabilization_seconds: 90
  max_replicas_hard_cap: 8
  scheduled_prescale:
    window: "06:45-07:30 Asia/Ho_Chi_Minh"
    min_replicas: 8
endpoints:
  - route: "POST /api/bookings"
    tier: "Tier-0"
    p95_ms: 40
    error_budget_30d_pct: 0.5
    owner: "@team-booking"
  - route: "GET /api/rooms"
    tier: "Tier-1"
    p95_ms: 25
    error_budget_30d_pct: 1.0
    owner: "@team-catalog"
  - route: "GET /api/admin/export"
    tier: "Tier-2"
    p95_ms: 250
    error_budget_30d_pct: 2.0
    owner: "@team-reporting"</code></pre>

<pre><code class="language-text"># .github/CODEOWNERS — chặn nới lỏng lén SLO, trần pod hay neo CI
/perf/slo-manifest.yaml                    @perf-owners @tech-lead
/.github/workflows/perf-regression-ci.yml  @perf-owners @tech-lead
/k8s/hpa-labflow.yaml                      @perf-owners @sre-team</code></pre>

<h3>🚀 Thử thách thêm</h3>
<ol>
  <li><strong>Dịch chuyển nút thắt dung lượng sang tầng CSDL (12.1 + 12.2):</strong> Trong <code>labflow-v12-stack.mjs</code>, thêm tầng thứ hai là giới hạn kết nối PostgreSQL <code>max_connections = 60</code> với mỗi node app giữ <code>poolSize = 12</code>, rồi chứng minh ở tháng thứ mấy thì thêm node app không còn kéo dài đường băng mà lại làm cạn kết nối CSDL.</li>
  <li><strong>Sổ cái commit JSONL thật + <code>git bisect run</code> tự động (12.3):</strong> Mở rộng <code>02-chapter12-golden-ladder-solution.mjs</code> để ghi nối SHA commit, cấu hình OS/Node và trung vị/p95 vào <code>perf/bench-history.jsonl</code>, rồi viết script 20 dòng cắm thẳng vào <code>git bisect run</code> (xem <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-9-1-bisect-run">Debug có phương pháp 9.1</a>).</li>
  <li><strong>Gắn Grafana Pyroscope thật qua Docker Compose trên máy cá nhân (12.4 + 12.5):</strong> Nối <code>@pyroscope/nodejs</code> (lấy mẫu <code>100 Hz</code> và nhãn allowlist) vào container LabFlow cục bộ, trói Pyroscope chặt vào <code>127.0.0.1:4040</code> với trần RAM <code>512 MB</code>, cố tình đưa vào một lỗi regex chậm, chụp màn hình Diff View đỏ/xanh lam và viết một bản Performance Postmortem 1 trang không đổ lỗi.</li>
</ol>

<h3>🛠 Mốc dự án 12: Kế hoạch Dung lượng, Bảng Chi phí/ROI, Khoá Thoái lui CI &amp; Bộ Văn hoá Hiệu năng</h3>
<p>Giờ hãy áp trọn Chương 12 vào <strong>đề tài dự án xuyên suốt</strong> bạn đã đăng ký ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-0-4-lab">Mốc dự án 0</a> và xây dựng qua các Mốc 6&ndash;11. Mốc dự án 12 biến mọi cải tiến bạn đã đo thành một hệ thống kỹ thuật tự bảo vệ qua từng bản deploy sau này, làm bệ phóng cho vòng phỏng vấn (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-1-phong-van">Chương 13</a>) và báo cáo tổng kết cuối khoá (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-1-moc">Chương 14</a>).</p>

<h4>Mốc dự án 12 nghĩa là gì với từng đề tài gợi ý</h4>
<table>
  <thead>
    <tr><th>Đề tài bạn đã chọn</th><th>Đầu ra Chương 12 cho Mốc dự án 12</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>LabFlow (Mặc định)</strong></td><td>Kế hoạch dung lượng cho tỉ lệ 07:00 (40% GET / 60% POST) ở mục tiêu dùng 65% (khoảng trống 35%) kèm N&minus;1 + đường băng; đơn giá thật <code>$/1.000 req</code> &amp; hoàn vốn ROI; chính sách HPA tăng trước/có trần; cổng CI chạy cặp A-B-B-A + neo +18% + <code>CODEOWNERS</code>; chính sách riêng tư profiling 100 Hz fail-open; danh mục SLO Tier-0/1/2 có chủ sở hữu &amp; Báo cáo tháng 1 trang.</td></tr>
    <tr><td><strong>Thương mại điện tử Flash Sale mini</strong></td><td>Mô hình hoá cú dịch chuyển tỉ lệ lúc 00:00 (thiên ghi trừ tồn kho), tính thời gian tăng máy trước nửa đêm, đặt trần <code>maxReplicas</code> + rate limit chặn bot đốt ví (EDoS), bảo vệ độ trễ thanh toán bằng cổng CI cặp + neo phát hành, và coi thanh toán HTTP 200 chậm (&gt; 300 ms) là sự cố SEV2.</td></tr>
    <tr><td><strong>Đặt vé sự kiện / Đặt lịch phòng khám</strong></td><td>Tách Tier-0 khoá ghế khỏi Tier-1 xem lịch và Tier-2 xuất CSV phòng khám; tính đường băng cho các đợt mở bán vé lớn; siết nhãn profiling sạch PII (tẩy mã bệnh nhân/số điện thoại); và viết mẫu Performance Postmortem cho sự cố xám do tranh chấp khoá.</td></tr>
    <tr><td><strong>Cổng thi trực tuyến</strong></td><td>Tính công suất N&minus;1 cho cú vọt lúc bấm giờ vào thi &amp; phút cuối nộp bài (tỉ số Đỉnh/TB rất cao), đặt lịch pre-scale trước giờ thi 15 phút, đảm bảo profiler không chụp đáp án hay email sinh viên trong heap dump, và theo dõi ngân sách lỗi 30 ngày theo từng phân hệ thi.</td></tr>
    <tr><td><strong>Blog cộng đồng &amp; API (giống <code>cuongthai.com</code>)</strong></td><td>Đo khoảng trống thật trên 1 VPS 6 GB (đường băng RAM + đĩa + cron dọn đĩa), so ROI nâng dọc VPS với tối ưu code/cache, chốt SHA commit &amp; benchmark cặp trên CI, đặt trần chi tiêu AI/nền hai mức mềm/cứng, và gắn cảnh báo tốc độ đốt độ trễ song song mốc 524 của Cloudflare.</td></tr>
    <tr><td><strong>Đề tài tự chọn (SWP391 / API riêng)</strong></td><td>Nộp bảng Dung lượng &amp; Chi phí 1 trang từ số đo breakpoint thật, bộ chốt chặn thoái lui CI chạy cặp + <code>CODEOWNERS</code>, checklist profiling fail-open sạch PII, bảng SLO phân tầng + Báo cáo tháng và gắn thẻ <code>milestone-12</code>.</td></tr>
  </tbody>
</table>

<h4>Đầu ra cần commit lên Git cho Mốc dự án 12</h4>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>docs/m12-capacity-cost-plan.md</code> — Bảng Dung lượng, Tỉ lệ cao điểm, Đường băng &amp; Chi phí/ROI</div><div class="lz-nsub">Số đo <code>RPS_SLO</code> ngày thường vs cao điểm, mục tiêu dùng 65% (khoảng trống 35%) kèm N&minus;1, đường băng tăng trưởng kép &amp; tháng kích hoạt, đơn giá thật <code>$/1.000 req</code> (kèm tỉ số Đỉnh/TB), thời gian hoàn vốn tối ưu vs mua máy, và thông số HPA tăng trước/có trần.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>perf/slo-manifest.yaml</code> + <code>.github/CODEOWNERS</code> + <code>04-capacity-governance-guard.test.mjs</code></div><div class="lz-nsub">SLO phân tầng gắn đội phụ trách đích danh, neo phát hành +18%, cổng kép A-B-B-A, trần cứng <code>maxReplicas</code>, cùng bộ test hợp đồng <code>node:test</code> và <code>m12-perf-report.json</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>docs/m12-profiling-privacy-and-postmortem.md</code> — Gói Profiling Fail-Open &amp; Postmortem không đổ lỗi</div><div class="lz-nsub">Chính sách lấy mẫu 100 Hz &amp; Sampling Heap (0 bí mật/PII), danh sách nhãn cho phép, nguyên tắc fail-open khi sập máy thu, mẫu 6 khối Performance Postmortem cho sự cố xám và Báo cáo hiệu năng hằng tháng 1 trang.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cập nhật <code>perf-log.md</code> + gắn thẻ Git <code>milestone-12</code></div><div class="lz-nsub">Ghi nối bảng bậc thang Luật vàng Chương 12 (kèm OS, phiên bản Node và giả định đơn giá tham chiếu), rồi gắn thẻ <code>milestone-12</code> sẵn sàng cho phỏng vấn Chương 13 và tổng kết Chương 14.</div></div></div>
</div>

<div class="note-ct"><p><strong>Sự cố thật, &ldquo;Nếu… thì sao?&rdquo; &amp; góc kẻ xấu cho Mốc dự án 12:</strong> (1) <strong>Bài học vận hành thật từ <code>cuongthai.com</code>:</strong> Trên một VPS 6 GB (<code>Cloudflare &rarr; nginx &rarr; Docker Compose</code>), việc build song song Next.js ngay trên VPS từng ăn cạn khoảng trống RAM khiến OOM killer giết tiến trình (<code>Exit 137</code>) còn cache build phình tới <code>7,6 GB</code> trên chính đĩa PostgreSQL (và đĩa tụt còn <code>1,8 GB</code> ngày <strong>18/08/2026</strong>); chuyển build ảnh Docker về máy nhà 12 nhân / 31 GB kèm cron dọn đĩa hằng tuần đã giải quyết dứt điểm nút thắt mà không phải trả tiền thuê VPS lớn mỗi tháng. Ngày <strong>23/09/2026</strong>, script đẩy <code>HEAD</code> thay vì SHA đã chốt từng làm lọt 26 commit — kỷ luật khoá đúng mã SHA đó áp dụng y hệt cho mọi dòng ghi sổ benchmark CI. Ngày <strong>18/08/2026</strong>, nhầm Dockerfile nền Alpine/musl với engine Prisma bản glibc cho build xanh, đẩy xanh nhưng API chết <code>502</code> khoảng 7 phút — minh chứng vì sao bắt buộc có chốt kiểm hành vi lúc chạy. Còn trần tiền AI hai mức theo ngày của <code>cuongthai.com</code> (mức mềm cắt việc chạy nền, mức cứng cắt tất cả) và mốc Cloudflare cắt request quá ~100&ndash;125 giây (<code>524</code>) phản ánh chính xác triết lý trần cứng chống đốt ví và phòng sự cố chậm xám trong bài lab này. (2) <strong>Sự cố công khai đã kiểm nguồn:</strong> <a href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">Discord (06/03/2023)</a> chuyển từ 177 nút Cassandra sang 72 nút ScyllaDB cộng dịch vụ dữ liệu viết bằng Rust có gom request trùng, kéo <code>p99</code> đọc tin cũ từ <code>40&ndash;125 ms</code> xuống <code>15 ms</code> và ghi từ <code>5&ndash;70 ms</code> xuống <code>5 ms</code> — bằng chứng kinh điển cho việc tối ưu kiến trúc thay vì mua máy mù quáng; <strong>HealthCare.gov (01/10/2013)</strong> và <strong>đợt mở bán vé Taylor Swift Eras Tour của Ticketmaster (15/11/2022)</strong> đều quá tải nặng vì ước lượng dung lượng cao điểm không theo kịp thực tế; <a href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">Cloudflare (18/11/2025)</a> gặp lỗi <code>5xx</code> diện rộng khi thay đổi quyền ClickHouse làm tệp đặc trưng Bot Management phình gần gấp đôi vượt giới hạn cấp phát trước 200 đặc trưng trong proxy FL2 Rust (nhắc rằng cấu hình nội bộ cũng cần kiểm biên và công tắc tắt toàn cục); còn <a href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">GitLab.com (31/01/2017)</a> công khai một bản postmortem minh bạch, không đổ lỗi sau khi tải spam làm trễ bản sao dẫn tới xoá nhầm máy chính và mất khoảng 6 giờ dữ liệu. (3) <strong>&ldquo;Nếu… thì sao?&rdquo; &amp; góc kẻ xấu:</strong> Nếu kẻ xấu tung đòn <strong>EDoS / Denial of Wallet (tấn công đốt ví)</strong> xả lưu lượng vào một endpoint nặng không cache để ép HPA đẻ lên 50 pod thì sao? Khoá trần cứng <code>maxReplicas</code>, chặn tốc độ ở biên Cloudflare/nginx và đặt cảnh báo tốc độ đốt tiền. Nếu ai đó dò ra cổng <code>/debug/pprof</code> mở trần trên <code>0.0.0.0</code>, hoặc móc JWT từ tệp <code>.heapsnapshot</code> gửi bừa lên nhóm chat thì sao? Trói cổng profiling vào <code>127.0.0.1</code> / mạng nội bộ, cấm chụp Full Heap Snapshot trong luồng liên tục production và chỉ dùng nhãn danh sách cho phép. Nếu lập trình viên đang gấp mở PR nới lỏng <code>release_anchor</code> từ <code>+18%</code> lên <code>+35%</code> cho CI xanh thì sao? <code>CODEOWNERS</code> kèm kiểm tra bắt buộc sẽ tự động chặn hành vi nới ngưỡng lén. Bạn sẽ học sâu hơn ở các khoá <a href="/courses/ddos-protection">Chống DDoS</a>, <a href="/courses/kubernetes">Kubernetes</a>, <a href="/courses/incident-response">Ứng phó sự cố</a>, <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống lớn</a> và <a href="/courses/privacy-data-law">Luật bảo vệ dữ liệu</a>.</p></div>

<div class="callout ok"><p><strong>🎯 Mốc dự án 12 — Đạt khi:</strong></p><ul><li>Cả bốn script trong <code>chay/perf-12-6-lab/</code> thoát mã <code>0</code>: Khởi đầu <code>01</code> in đủ 5 dấu vân tay hỏng, Bậc thang <code>02</code> chứng minh từng bước cô lập <code>v0 &rarr; v5</code>, Quản trị <code>03</code> in <code>Gate Score: 8/8 | Final Verdict: PASS — READY FOR MILESTONE 12 TAG</code> và ghi <code>m12-perf-report.json</code>, còn <code>node --test chay/perf-12-6-lab/04-capacity-governance-guard.test.mjs</code> xanh <code>5/5</code> (và đỏ <code>5/5</code> khi chạy kèm <code>BREAK_CH12=1</code>).</li><li>Repo dự án cuối khoá đã commit <code>docs/m12-capacity-cost-plan.md</code>, <code>perf/slo-manifest.yaml</code>, <code>.github/CODEOWNERS</code>, <code>docs/m12-profiling-privacy-and-postmortem.md</code>, cập nhật <code>perf-log.md</code> và gắn thẻ Git <code>milestone-12</code>.</li></ul></div>

<h3>Ở công ty làm thế nào</h3>
<p>Ở các đội ngũ kỹ thuật trưởng thành, hoạch định dung lượng, tính kinh tế chi phí, cổng thoái lui CI, profiling liên tục và văn hoá hiệu năng vận hành thành một vòng lặp khép kín từ từng PR tới từng quý, thay vì thức đêm chữa cháy trước mỗi đợt ra mắt:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Mỗi PR (Tính bằng phút) — Cổng CI chạy cặp + <code>CODEOWNERS</code></div><div class="lz-nsub">Benchmark xen kẽ A-B-B-A tự động kiểm Dual Gate + neo phát hành cố định; mọi sửa đổi vào SLO, trần HPA hay ngưỡng benchmark tự động yêu cầu <code>@perf-owners</code> duyệt.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Mỗi lần Deploy (Tính bằng giờ) — Diff View Profiling + Tốc độ đốt độ trễ</div><div class="lz-nsub">Profile 100 Hz fail-open gắn nhãn <code>git_sha</code> giúp người trực thấy ngay hàm thoái lui màu đỏ trong vài phút, còn cảnh báo tốc độ đốt độ trễ gọi đích danh đội sở hữu ngay cả khi 5xx bằng 0%.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Mỗi tháng (30 ngày) — Báo cáo hiệu năng hằng tháng 1 trang (MPR)</div><div class="lz-nsub">Trưởng nhóm duyệt ngân sách lỗi còn lại 30 ngày, chi phí trên 1.000 request và tỉ lệ chặn CI; tuyến Tier-0 nào âm ngân sách sẽ bước vào đợt đóng băng tính năng có khoanh vùng + khắc phục theo postmortem.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Mỗi quý / Trước mùa cao điểm — Đường băng dung lượng &amp; Duyệt pre-scale</div><div class="lz-nsub">Chạy lại breakpoint test với tỉ lệ endpoint mùa cao điểm trên staging, cập nhật đường băng tăng trưởng kép trừ thời gian chuẩn bị, tính ROI tối ưu vs mua máy và đặt lịch tăng máy trước giờ G.</div></div></div>
</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Mốc dự án 12 trang bị cho bạn tư duy kỹ sư thực chiến xuyên suốt các lộ trình <a href="/roadmap/backend">Backend</a>, <a href="/roadmap/devops">DevOps / SRE</a>, <a href="/roadmap/system-design">System Design</a> và <a href="/roadmap/fullstack">Fullstack</a>:</p>
<ol>
  <li><strong>[Intern / Fresher] &ldquo;Máy staging đo 1 phút đạt 500 RPS với 0% lỗi. Ta báo PM là hệ thống chịu được 500 RPS cho ngày mở đăng ký được chưa?&rdquo;</strong>
    <br><em>Câu trả lời mẫu:</em> Chưa được. Thứ nhất, 500 RPS với 0% lỗi có thể đã vỡ SLO <code>p95</code> (nhầm <code>RPS_MAX</code> với <code>RPS_SLO</code>). Thứ hai, phải chừa khoảng trống 30&ndash;40% (mục tiêu dùng 65%) và dự phòng mất 1 máy N&minus;1. Thứ ba, ngày đăng ký dịch chuyển mạnh sang tỉ lệ ghi (ví dụ 60% POST), như trong lab đã làm công suất tụt <code>1,91&times;</code> trên cùng phần cứng.
    <br><em>Hỏi xoáy &ldquo;vì sao&rdquo;:</em> Vì sao mục tiêu dùng 70% lại nguy hiểm trên cụm 2 máy? (Mất 1 máy lập tức đẩy máy còn lại lên 140% — sập ngay.)
    <br><em>Lỗi hay gặp:</em> Lấy <code>GET /health</code> hoặc RPS trung bình không nói rõ tỉ lệ endpoint và khoảng trống.</li>
  <li><strong>[1&ndash;2 năm] &ldquo;Đã bật Kubernetes HPA rồi mà 07:00 sáng vẫn rớt request, còn lúc bot quét thì hoá đơn vọt lên. Sai ở đâu?&rdquo;</strong>
    <br><em>Câu trả lời mẫu:</em> HPA phản ứng không đuổi kịp cú nhảy bậc vì trễ thu thập chỉ số + chu kỳ đồng bộ + thời gian khởi động nguội mất 30&ndash;60+ giây; cần tăng máy trước theo lịch bằng cách nâng sàn <code>minReplicas</code> trước 07:00 (để HPA không tự hạ sớm) kèm <code>stabilizationWindowSeconds</code> chống giật cục. Với bot quét, bắt buộc đặt trần cứng <code>maxReplicas</code> kết hợp rate limit ở biên để autoscale không thành tấn công đốt ví.
    <br><em>Hỏi xoáy &ldquo;vì sao&rdquo;:</em> Vì sao tính chi phí trên 1.000 request phải nhân thêm tỉ số Đỉnh/Trung bình? (Vì máy cố định phải đủ gánh giờ cao điểm nhưng ban đêm vẫn trả tiền cho phần nhàn rỗi.)
    <br><em>Lỗi hay gặp:</em> Tưởng bật autoscale là khỏi cần capacity planning và khỏi cần trần chi phí cứng.</li>
  <li><strong>[2&ndash;3 năm] &ldquo;Job đo hiệu năng trên GitHub Actions cứ lúc xanh lúc đỏ nên dev bỏ qua, kết quả production chậm thêm 30% sau hai tháng. Bạn sửa cả hai vấn đề này thế nào?&rdquo;</strong>
    <br><em>Câu trả lời mẫu:</em> Thay so sánh lệch pha bằng chạy cặp xen kẽ A-B-B-A trong cùng một job (triệt tiêu nhiễu CPU của runner dùng chung) kết hợp Cổng kép thống kê (độ lớn thay đổi + Bootstrap CI + Mann-Whitney U) để hết báo động giả. Để chặn &ldquo;cái chết từ nghìn vết cắt&rdquo;, thêm Neo phát hành cố định (ví dụ &le; +18% so với <code>v12.0.0</code>), khoá ngưỡng bằng <code>CODEOWNERS</code> và lưu lịch sử JSONL theo commit để tìm nhị phân bisect nhanh.
    <br><em>Hỏi xoáy &ldquo;vì sao&rdquo;:</em> Vì sao chỉ dùng <code>p &lt; 0,05</code> là chưa đủ? (Khi cỡ mẫu lớn, một mức chậm +0,8% cũng cho <code>p &lt; 0,05</code> nhưng vô nghĩa về vận hành.)
    <br><em>Lỗi hay gặp:</em> Nới ngưỡng lên +50% cho đỡ phiền, hoặc so số trung bình vốn bị lệch mạnh chỉ vì một lần dừng GC.</li>
  <li><strong>[3+ năm / Senior] &ldquo;Vì sao bảng canh 5xx vẫn xanh rì trong khi khách kêu timeout thanh toán, và bạn profile production an toàn thế nào để chứng minh nguyên nhân gốc?&rdquo;</strong>
    <br><em>Câu trả lời mẫu:</em> Đó là sự cố chậm xám (grey failure): server vẫn trả HTTP 200 (0% 5xx) nhưng độ trễ đuôi vượt timeout của client/proxy (như Cloudflare 524). Ta bắt nó bằng SLO độ trễ phân tầng gắn tốc độ đốt (burn rate) báo đích danh đội phụ trách, rồi mở Diff View của profile CPU liên tục 100 Hz fail-open trước/sau deploy và V8 Sampling Heap Profile — tuyệt đối không chụp Full Heap Snapshot hay gắn nhãn PII thô — rồi khép vòng bằng Performance Postmortem không đổ lỗi để chuyển nguyên nhân gốc thành test chặn vĩnh viễn trên CI.
    <br><em>Hỏi xoáy &ldquo;vì sao&rdquo;:</em> Khi PM ép bỏ qua bản sửa postmortem để chạy tính năng mới lúc ngân sách lỗi đang &minus;110%, bạn xử lý sao? (Đưa chính sách ngân sách lỗi đã thống nhất và Báo cáo tháng 1 trang cho thấy rủi ro timeout trực tiếp, rồi đề xuất đóng băng có khoanh vùng riêng tuyến Tier-0 bị vỡ thay vì chặn cả công ty.)
    <br><em>Lỗi hay gặp:</em> Khởi động lại server ngay lập tức làm mất sạch hiện trường 30 giây, hoặc đổ lỗi cá nhân cho người merge PR.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy script chẩn đoán khởi đầu <code>node chay/perf-12-6-lab/01-chapter12-triage-starter.mjs</code> và ghi ra giấy cả năm con số <code>v0</code> (hệ số tụt khi dịch chuyển tỉ lệ cao điểm, chênh lệch đơn giá/1.000 req, độ lệch CI chưa ghép cặp, tỉ lệ 5xx khi máy thu tắt và phần trăm ngân sách còn lại của tuyến đặt phòng).</li>
    <li>Chạy bậc thang Luật vàng <code>node chay/perf-12-6-lab/02-chapter12-golden-ladder-solution.mjs</code> và đối chiếu từng bước cô lập <code>v0 &rarr; v5</code> (đặc biệt <code>booking_db_p95</code>, <code>HPA 07:00 dropped=0.00%</code>, <code>Paired Regressed PR -&gt; FAIL_REGRESSION</code>, chênh lệch <code>normalizeTagSlowV121</code> và <code>API_5xx=0.0%</code> khi máy thu bị tắt).</li>
    <li>Chạy Phần 2 <code>node chay/perf-12-6-lab/03-chapter12-slo-gate-solution.mjs</code> và mở xem tệp <code>chay/perf-12-6-lab/m12-perf-report.json</code> vừa sinh ra.</li>
    <li>Kiểm chứng bộ test hợp đồng CI ở cả hai trạng thái xanh và đỏ: chạy <code>node --test chay/perf-12-6-lab/04-capacity-governance-guard.test.mjs</code> (phải xanh <code>5/5</code>), sau đó chạy <code>BREAK_CH12=1 node --test chay/perf-12-6-lab/04-capacity-governance-guard.test.mjs</code> (phải đỏ <code>5/5</code>).</li>
    <li>Thử nghiệm độ nhạy: mở <code>chay/perf-12-6-lab/labflow-v12-stack.mjs</code>, tạm đổi <code>COST_MODEL.PEAK_TO_AVG_RATIO</code> từ <code>4.0</code> sang <code>8.0</code> (như cổng thi trực tuyến có đỉnh nhọn hơn) rồi chạy lại Script <code>02</code> để thấy đơn giá thật trên 1.000 request tăng và thời gian hoàn vốn tối ưu code rút ngắn ra sao; xong nhớ trả về <code>4.0</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Các script <code>01</code>, <code>02</code> và <code>03</code> thoát mã <code>0</code> với dòng <code>Gate Score: 8/8 | Final Verdict: PASS — READY FOR MILESTONE 12 TAG</code>, <code>04</code> xanh <code>5/5</code> lúc thường và đỏ <code>5/5</code> khi bật <code>BREAK_CH12=1</code>, đồng thời các đầu ra Mốc dự án 12 đã commit và gắn thẻ <code>milestone-12</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Headroom &amp; N&minus;1 Capacity (Khoảng trống &amp; công suất dự phòng mất 1 máy)</span><span class="v">Chừa 30&ndash;40% công suất trống (mục tiêu dùng 65%) để cụm vẫn sống êm khi mất một máy và hứng được sóng tải ngắn mà không vượt điểm gãy độ trễ.</span></div>
  <div class="kv"><span class="k">Peak Mix Shift (Dịch chuyển tỉ lệ endpoint giờ cao điểm)</span><span class="v">Sự đổi tỉ lệ đọc/ghi vào giờ cao điểm (ví dụ 85% GET &rarr; 60% POST lúc 07:00) có thể kéo công suất cùng phần cứng tụt 2&ndash;3 lần.</span></div>
  <div class="kv"><span class="k">Real Cost per 1,000 Requests (Chi phí thật trên 1.000 request)</span><span class="v">Đơn giá tính toán đã quy đổi theo mức dùng mục tiêu (khoảng trống) và tỉ số Đỉnh/Trung bình (<code>peakToAvg / targetUtil</code>), thoát khỏi ảo giác benchmark 100% CPU.</span></div>
  <div class="kv"><span class="k">Scheduled Pre-Scaling &amp; Hard Cap (Tăng máy trước theo lịch &amp; trần cứng)</span><span class="v">Nâng sàn <code>minReplicas</code> trước sự kiện lớn để thắng độ trễ khởi động nguội, đồng thời khoá <code>maxReplicas</code> chống tấn công đốt ví (EDoS).</span></div>
  <div class="kv"><span class="k">Paired A-B-B-A &amp; Release Anchor (Chạy cặp xen kẽ &amp; neo phát hành)</span><span class="v">Đo xen kẽ bản gốc và PR trong cùng cửa sổ nhiễu CI, ghép thêm mốc phát hành cố định để chặn &ldquo;cái chết từ nghìn vết cắt&rdquo;.</span></div>
  <div class="kv"><span class="k">Fail-Open Continuous Profiling (Profiling liên tục mở an toàn)</span><span class="v">Lấy mẫu 100 Hz chi phí thấp, khi máy thu hỏng thì bỏ qua gói mẫu im lặng để profiler không bao giờ làm chậm hay đánh sập API.</span></div>
  <div class="kv"><span class="k">Grey Failure (Sự cố xám / chậm âm thầm)</span><span class="v">Tình trạng server vẫn trả HTTP 200 (0% 5xx) nhưng độ trễ đuôi vượt SLO làm người dùng timeout hàng loạt.</span></div>
  <div class="kv"><span class="k">Monthly Performance Review — MPR (Báo cáo hiệu năng hằng tháng)</span><span class="v">Tờ quyết định 1 trang mỗi tháng ghi ngân sách lỗi 30 ngày còn lại, chi phí/1.000 req, đường băng và lệnh đóng băng tính năng theo đúng đội phụ trách.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Luôn rút dung lượng từ <strong>breakpoint test đúng tỉ lệ endpoint giờ cao điểm</strong> (không lấy trung bình ngày thường), áp mục tiêu dùng 65% (chừa 35% khoảng trống) kèm dự phòng N&minus;1 và kích hoạt mở rộng trước thời gian chuẩn bị (lead time).</li>
  <li>Chi phí thật trên 1.000 request thường đắt gấp <strong>5&ndash;6 lần</strong> con số ảo ở trần 100% CPU; hãy so hoàn vốn ROI giữa tối ưu code với mua máy, và bảo vệ autoscale bằng sàn <code>minReplicas</code> tăng trước kèm trần cứng <code>maxReplicas</code>.</li>
  <li>Diệt báo động giả trên CI bằng <strong>chạy cặp xen kẽ A-B-B-A + Cổng kép thống kê</strong>, chặn trượt chậm tích luỹ bằng <strong>Neo phát hành cố định + <code>CODEOWNERS</code></strong>, và truy ra commit thủ phạm bằng sổ cái JSONL + tìm nhị phân bisect.</li>
  <li>Profiling liên tục trên production bắt buộc giữ chuẩn <strong>100 Hz, fail-open, sạch PII</strong> (V8 Sampling Heap Profile + nhãn danh sách cho phép) — tuyệt đối không đẩy đồng bộ fail-closed hay chụp Full Heap Snapshot.</li>
  <li>Coi sự cố chậm là sự cố hạng nhất: phân tầng <strong>SLO theo bậc gắn đội phụ trách đích danh</strong>, canh tốc độ đốt độ trễ song song 5xx, viết Performance Postmortem không đổ lỗi và sửa đường nóng 98% đo được trước khi tối ưu vặt.</li>
  <li>Bước tiếp theo: kiểm tra độ nắm vững Chương 12 tại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-7-quiz">Kiểm tra Chương 12 (12.7)</a>, rồi tiến sang <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-1-phong-van">Chương 13 — Phỏng vấn và chứng chỉ</a> và <a href="/courses/performance-load-testing/learn?lessonSlug=perf-14-1-moc">Dự án cuối khoá Chương 14</a>.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/monitoring-distributed-systems/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Monitoring Distributed Systems</span><span class="lc-sub">Tài liệu gốc về Bốn tín hiệu vàng, khoảng trống bão hoà và nguyên tắc cảnh báo theo triệu chứng thật.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">🔔</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Alerting on SLOs</span><span class="lc-sub">Hướng dẫn biến ngân sách lỗi độ trễ và độ sẵn sàng 30 ngày thành cảnh báo tốc độ đốt (burn rate) chính xác.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture</span><span class="lc-sub">Khung xây dựng văn hoá postmortem không đổ lỗi để biến mọi sự cố chậm thành chốt chặn CI bền vững.</span></span>
</a>
<a class="link-card" href="https://www.brendangregg.com/flamegraphs.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg — Flame Graphs &amp; Differential Flame Graphs</span><span class="lc-sub">Tài liệu chuẩn về cách đọc flame graph CPU và flame graph vi sai đỏ/xanh lam giữa các bản deploy.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages</span><span class="lc-sub">Tình huống thật cắt từ 177 nút Cassandra còn 72 nút ScyllaDB và hạ sâu p99 bằng dịch vụ Rust gom request trùng.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — 18 November 2025 Outage Postmortem</span><span class="lc-sub">Bài học vì sao ngay cả tệp cấu hình nội bộ cũng cần kiểm biên cứng và công tắc tắt toàn cục như dữ liệu ngoài.</span></span>
</a>
</div>
`,
    },
    {
      title: "12.7 — Chapter 12 quiz|||12.7 — Kiểm tra Chương 12",
      slug: "perf-12-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 12: hoạch định dung lượng từ số đo thật (RPS_SLO vs RPS_MAX vs RPS_SAFE 65%, dự phòng N−1, tụt công suất 3,30× do dịch chuyển tỉ lệ endpoint giờ 07:00, đường băng tăng trưởng kép trừ lead time); kinh tế hiệu năng và mở rộng (đơn giá thật/1.000 request đắt 6,15× ảo giác trần SLO, scale ngang dính khoá CSDL theo định luật Amdahl, hoàn vốn ROI tối ưu code vs mua máy, và HPA tránh flapping/cold start/EDoS); kiểm thử thoái lui CI (bẫy microbenchmark V8 & OpenJDK 21 C2 DCE 2.265,3×, chạy cặp A-B-B-A trên git worktree, Dual Gate thống kê + Release Anchor chống nghìn vết cắt, JSONL + git bisect); profiling liên tục 24/7 kiểu Pyroscope (100 Hz vs instrumentation/10 kHz, Diff Flame Graph trước/sau deploy, fail-open, Sampling Heap Profile vs Full Heap Snapshot lộ bí mật & Allowlist chống nổ cardinality); cùng văn hoá hiệu năng (SLO theo tầng + người phụ trách đích danh, phát hiện grey failure khi 5xx = 0%, báo cáo tháng 1 trang tách Median daily p95 (không lấy AVG(p95)) cạnh Worst-day p95 & BudgetLeft và tránh tối ưu sớm theo đúng hai vế Donald Knuth 1974).",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.7 · Chapter 12 Quiz</span>
<h2>Verify you can plan capacity, control cost, and prevent regressions before Chapter 13</h2>
<p class="lead">Eight scenario questions in 20 minutes covering every teaching lesson of Chapter 12 (and connected to Lab 12) — from turning real breakpoint measurements into peak-season capacity (<code>RPS_SLO</code> vs <code>RPS_MAX</code> vs <code>65%</code> <code>RPS_SAFE</code>, <code>N-1</code> failover at <code>60%</code> vs <code>85%</code>, the <code>3.30x</code> capacity drop from 07:00 write-heavy mix shift, and compound growth runway minus procurement lead time); computing unit economics and scaling trade-offs (real cost per 1,000 requests costing <code>6.15x</code> more than the <code>100%</code> SLO illusion, Amdahl's Law killing horizontal scaling <code>1.01x</code> under a 4 ms DB write lock while inflating unit cost <code>3.97x</code>, code-vs-hardware ROI payback, and pre-scaled/capped HPA stopping flapping and Denial-of-Wallet bots); blocking regressions in CI (V8 and OpenJDK 21 C2 microbenchmark traps including <code>2,265.3x</code> fake DCE speedup, Paired Interleaved <code>A-B-B-A</code> on <code>git worktree</code> defeating noisy runners, Dual Statistical Gate + Release Anchor stopping Death by a Thousand Cuts, and commit-indexed JSONL + 2-step automated <code>git bisect</code>); running always-on production profiling (<code>100 Hz</code> sampling <code>20.9x</code> smaller than <code>10 kHz</code> vs <code>2.41x</code> slower instrumentation, Differential Flame Graphs pinpointing <code>v1.4.1</code> regressions, fail-open Pyroscope push collectors, V8 Sampling Heap Profile <code>0/3</code> leaked secrets vs Full Heap Snapshot <code>3/3</code> plaintext leaks, and label allowlists capping <code>1,500 -&gt; 3</code> series); to building performance culture (tiered endpoint SLOs with named owners, catching <code>5xx = 0%</code> grey failures via latency burn rate + blameless Performance Postmortems, 1-page Monthly Performance Reviews exposing hidden <code>-66.5%</code> budget exhaustion behind a calm <code>41.0 ms (-21%)</code> <code>Median daily p95</code> [never <code>AVG(p95)</code>], and avoiding premature optimization with Donald Knuth's full 1974 quote). Note: every measurement cited below comes verbatim from Lessons 12.1–12.5 running real Node.js <code>v26.8.1</code> (<code>node:http</code>, <code>node:cluster</code>, <code>node:sqlite</code>, <code>node:inspector/promises</code>, <code>node:worker_threads</code>) and OpenJDK <code>21.0.9</code> on macOS arm64 (single local runs; illustrative k6, Kubernetes HPA YAML, <code>tinybench</code>, JMH, GitHub Actions YAML, and Pyroscope configs were not executed on this machine) — use them to sharpen engineering reflexes while remembering your real production numbers will differ.</p>

<div class="callout ok">
<p><strong>Target: 7/8.</strong> Two senior-level habits divide teams that survive peak season sustainably from teams trapped in firefighting and runaway cloud bills: (1) <em>plan and price from real SLO headroom, peak endpoint mix, and shared bottlenecks</em> — never plan from <code>RPS_MAX</code>, weekday read-only ratios, or <code>100%</code>-utilization cost sheets, never scale stateless nodes horizontally into a locked database (<code>1.01x</code> RPS, <code>3.97x</code> unit cost!), and never run autoscaling without pre-scaling before known spikes and a hard <code>maxReplicas</code> wallet cap; and (2) <em>keep systems fast through every deploy with low-noise automation and clear ownership</em> — pair <code>A-B-B-A</code> CI gates + Release Anchors + <code>100 Hz</code> fail-open continuous profiling (with zero-PII sampling heap and bounded labels) with tiered endpoint SLOs, named team owners, grey-failure alerting, and Knuth's measure-first discipline.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
<li>I can extract <code>RPS_SLO</code> (<code>205.6 RPS</code> at <code>p95 = 34.0 ms</code>) vs <code>RPS_MAX</code> (<code>223.6 RPS</code> at <code>223.1 ms</code>) vs <code>RPS_SAFE (65%)</code> (<code>133.7 RPS</code>, <code>1.67x</code> gap), prove why <code>60%</code> survives 3-node <code>N-1</code> failover (<code>p95 = 35.6 ms</code>, <code>0.0%</code> errors) while <code>85%</code> collapses (<code>158.5 ms</code>, <code>14.3%</code> / <code>61 x HTTP 503</code>), measure the <code>3.30x</code> capacity drop when 07:00 shifts traffic to <code>60%</code> writes (<code>526.5 -&gt; 159.4 RPS</code>, <code>p95 59.1 -&gt; 36.9 ms</code>), and compute compound runway minus lead time while tracking bottleneck shifts (DB <code>4.0 -&gt; 8.2 mo</code> shifting the limit to App <code>N-1</code> at <code>6.8 mo</code>, Trigger Month <code>4.8</code>) (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Lesson 12.1</a>).</li>
<li>I can explain why real unit cost at <code>65%</code> headroom + <code>4x</code> Peak/Avg (<code>$0.000163 / 1k req</code>, <code>$0.1628 / 1M</code> at <code>RPS_SLO = 350</code>, <code>RPS_SAFE = 227.5</code>, avg <code>56.9 RPS</code>) is <code>6.15x</code> higher than the <code>100%</code> SLO illusion (<code>$0.000026 / 1k req</code>, <code>$0.0265 / 1M</code>), contrast stateless horizontal scaling (<code>3.91x</code>, <code>98%</code> efficiency) against a 4 ms DB write lock (<code>1.01x</code>, <code>25%</code> efficiency, <code>3.97x</code> cost inflation), build a code-vs-hardware ROI break-even table (<code>53.4x</code> speedup from <code>Map O(1) + Buffer</code> pays back <code>$280</code> in <code>0.5–1.7 mo</code> at <code>4k–12k RPS</code> but is unnecessary at <code>100–500 RPS</code>), and configure HPA with <code>65%</code> threshold, <code>stabilizationWindowSeconds</code>, pre-scaling (<code>0.00%</code> drop vs <code>21.18%</code> naive), and a hard <code>maxReplicas</code> cap (<code>2.8x</code> fewer bot pod-minutes) (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-2-chi-phi">Lesson 12.2</a>).</li>
<li>I can catch microbenchmark lies on both V8 and OpenJDK 21 C2 (<code>12.42x</code> cold JIT penalty, <code>Date.now()</code> returning <code>0 ms</code> on <code>20/20</code> calls, <code>2,265.3x</code> fake C2 DCE speedup without a <code>Blackhole</code>/sink), defeat shared-runner noise via Paired Interleaved <code>A-B-B-A</code> on <code>git worktree</code> (<code>pr-clean</code> <code>-4.4% PASS</code> vs Unpaired <code>FALSE FAIL +138.2%</code>; <code>pr-regressed</code> <code>+210.9% FAIL</code>), combine Dual Statistical Gate (<code>median + Bootstrap 95% CI + Mann-Whitney p</code> surviving 2 GC spikes) with a Release Anchor (catching PR #03 <code>+21.6%</code> before 10 PRs drift <code>+65.5%</code>), and trace culprit <code>c5e0005</code> in <code>2</code> steps from commit-indexed JSONL (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">Lesson 12.3</a>).</li>
<li>I can prove why <code>100 Hz</code> continuous sampling beats per-call instrumentation (<code>2.41x</code> slower <code>p95</code>, <code>+148.3%</code> CPU) and <code>10 kHz</code> (<code>20.9x</code> larger <code>153.0 KB</code> vs <code>7.3 KB</code>) while catching the same hot function <code>scoreRoomCandidate</code>, read Differential Flame Graphs across deploys (<code>v1.4.0 -&gt; v1.4.1</code> <code>p95 3.88x</code> [<code>0.85 -&gt; 3.30 ms</code>] pinned to <code>normalizeTagSlowV141 +109.0 ms</code> &amp; <code>(anonymous) +19.7 ms</code> -&gt; <code>v1.4.2</code> blue recovery at <code>0.73 ms</code>), enforce fail-open collectors (<code>0.0%</code> API errors on <code>ECONNREFUSED</code>), and protect privacy via V8 Sampling Heap Profiles (<code>1.9 KB</code>, <code>0/3</code> secrets leaked vs Full Heap Snapshot <code>5.15 MB</code>, <code>3/3</code> plaintext secrets) + allowlisted labels (<code>1,500 -&gt; 3</code> series) (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-4-continuous">Lesson 12.4</a>).</li>
<li>I can define tiered endpoint SLOs with named owners (never <code>@backend-all</code>) and stage budgets (<code>POST /api/bookings</code> <code>p95 = 59.5 ms</code>, <code>db = 58.4 ms &gt; 28 ms</code> -&gt; <code>8.9 ms</code> [<code>6.7x</code>] after O(1) index while Tier-2 <code>export-csv</code> at <code>94.5 -&gt; 93.2 ms</code> stays green), detect <code>5xx = 0%</code> grey failures via latency burn rate (<code>SEV2-PAGE</code> at <code>BadDeploy</code> before <code>100%</code> client timeouts) and run blameless Performance Postmortems, read a 1-page Monthly Performance Review (never averaging percentiles via <code>AVG(p95)</code>; spotting <code>BudgetLeft = -66.5%</code> behind an improving <code>Median daily p95 = 41.0 ms (-21%)</code> -&gt; <code>FEATURE FREEZE</code>, and <code>GET /api/search</code> at <code>81.0 ms (+4%)</code> with <code>6.5%</code> left), and apply Knuth's full 1974 rule + Amdahl's Law (index on <code>86.1%</code> DB cut <code>p95 4.1x</code> [<code>4.57 -&gt; 1.13 ms</code>] vs premature JS hack <code>1.4%</code>) (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-5-van-hoa">Lesson 12.5</a>).</li>
<li>I can integrate all five Chapter 12 pillars end-to-end into the LabFlow v12.0 Milestone 12 deliverable (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-6-lab">Lesson 12.6 Lab 12</a>).</li>
</ul>

<h3>Capacity, cost, CI, profiling &amp; culture quick reference</h3>
<table>
<thead><tr><th>Mechanism / Control</th><th>Measured evidence, formula &amp; trap to watch in Chapter 12</th></tr></thead>
<tbody>
<tr><td><code>RPS_MAX</code> vs <code>RPS_SLO</code> vs <code>RPS_SAFE</code></td><td>Demo 1 (12.1): <code>RPS_MAX = 223.6 RPS</code> (<code>p95 = 223.1 ms</code>, SLO broken!), <code>RPS_SLO = 205.6 RPS</code> (<code>p95 = 34.0 ms</code>), <code>RPS_SAFE (65%) = 133.7 RPS</code>. Planning on <code>RPS_MAX</code> overestimates safe capacity by <code>1.67x</code>.</td></tr>
<tr><td><code>N-1</code> Failover &amp; Peak Mix Shift</td><td>Losing 1 of <code>N</code> nodes multiplies load by <code>N/(N-1)</code> (<code>N=3 -&gt; 1.50x</code>: <code>85% -&gt; 127.5%</code> COLLAPSE with <code>14.3%</code> 503s vs <code>60% -&gt; 90.0%</code> SURVIVES; <code>N=2 -&gt; 2.0x</code>, so <code>70%</code> fails!). Mix shift from <code>90G/10P</code> to <code>40G/60P</code> at 07:00 cut <code>RPS_SLO</code> <code>3.30x</code> (<code>526.5 -&gt; 159.4 RPS</code>, <code>p95 59.1 -&gt; 36.9 ms</code>) on the exact same server.</td></tr>
<tr><td>Runway, Lead Time &amp; Shifting Limit</td><td><code>Runway = ln(RPS_SAFE / Demand_0) / ln(1 + g)</code>; <code>Trigger = Runway - Lead_Time</code>. Demo 4 (12.1, <code>+12%/mo</code>, <code>Lead = 2 mo</code>): optimizing DB <code>+60%</code> pushed DB runway <code>4.0 -&gt; 8.2 mo</code>, but the system bottleneck shifted to App <code>N-1</code> at <code>6.8 mo</code> (Trigger Month <code>4.8</code>, net gain <code>+2.8 mo</code>).</td></tr>
<tr><td>Real Cost/1k Req &amp; Amdahl Scaling</td><td>Demo 1 (12.2): <code>RPS_SLO = 350</code> (<code>p95 = 19.89 ms</code>; <code>420</code> failed at <code>367.4 RPS</code> / <code>445.37 ms</code>), <code>RPS_SAFE = 227.5</code>, avg <code>56.9 RPS</code> (<code>~147.4M/mo</code>); real unit cost (<code>$0.000163 / 1k req</code>, <code>$0.1628 / 1M</code>) is <code>6.15x</code> the <code>100%</code> SLO illusion (<code>$0.000026</code> / <code>$0.0265</code>); Cloud fixed <code>$0.4396/1M</code> vs autoscale <code>$0.1538/1M</code>. Demo 2: stateless CPU scaled <code>3.91x</code> (<code>98%</code>), but a 4 ms DB write lock capped 4 workers at <code>1.01x</code> (<code>25%</code>) and inflated cost/req <code>3.97x</code>!</td></tr>
<tr><td>Code ROI &amp; HPA Guardrails</td><td>Demo 3 (12.2): <code>Map O(1) + Buffer</code> jumped <code>53.4x</code> (<code>790.9 -&gt; 42,267.4 RPS</code>); <code>$280</code> engineering cost pays back in <code>0.5–1.7 mo</code> at <code>4k–12k RPS</code>, not worth doing at <code>100–500 RPS</code>. Demo 4: naive HPA (<code>85%/45s/0s</code>) flapped <code>5/4</code> and dropped <code>21.18%</code>; pre-scale + tuned HPA dropped <code>0.00%</code>; <code>maxReplicas = 8</code> cut bot Denial-of-Wallet pod-minutes <code>2.8x</code>.</td></tr>
<tr><td>Microbenchmark &amp; Paired A-B-B-A</td><td>Demo 1 (12.3): V8 cold JIT <code>12.42x</code>, <code>Date.now()</code> <code>0 ms</code> on <code>20/20</code> calls, OpenJDK 21 C2 DCE fake <code>2,265.3x</code> without <code>Blackhole</code>. Demo 2: under 12 noisy worker threads, Unpaired gave <code>FALSE FAIL (+138.2% p95)</code> while Paired <code>A-B-B-A</code> on <code>git worktree</code> passed clean PR (<code>-4.4%</code>) and caught regressed PR (<code>+210.9%</code>, <code>20/20</code>).</td></tr>
<tr><td>Dual Gate, Release Anchor &amp; Bisect</td><td>Demo 3 (12.3): 2 GC spikes inflated <code>mean +45.8%</code> (Naive FAIL), whereas Dual Gate (<code>median + Bootstrap 95% CI + Mann-Whitney p</code>) passed cleanly (<code>-0.2%</code>, <code>p = 0.589</code>) and caught real regression (<code>+24.8%</code>, <code>p = 3.04e-11</code>). Step-only <code>&lt;= +15%</code> leaked <code>10/10</code> PRs (<code>+65.5%</code> drift); Release Anchor <code>&lt;= +20%</code> blocked PR #03 (<code>+21.6%</code>). JSONL history pinpointed <code>c5e0005</code> in <code>2</code> bisect steps.</td></tr>
<tr><td>100 Hz Sampling, Diff &amp; Fail-Open</td><td>Demo 1 (12.4): instrumentation slowed <code>p95</code> <code>2.41x</code> (<code>+148.3%</code> CPU) and <code>10 kHz</code> cost <code>+56.5%</code> CPU / <code>153.0 KB</code>; <code>100 Hz</code> cut size <code>20.9x</code> (<code>7.3 KB</code>) and still found <code>scoreRoomCandidate</code>. Demo 2: Diff View highlighted <code>normalizeTagSlowV141 +109.0 ms</code> &amp; <code>(anonymous) +19.7 ms</code> in red (<code>v1.4.1</code> <code>p95 3.88x</code>: <code>0.85 -&gt; 3.30 ms</code>, ActiveCPU <code>92.2 -&gt; 225.6 ms</code>) then blue on <code>v1.4.2</code> (<code>0.73 ms</code> / <code>86.1 ms</code>). Demo 3: collector crash kept API <code>0.0%</code> errors (<code>fail-open</code>).</td></tr>
<tr><td>Profile Privacy &amp; Label Cardinality</td><td>Demo 4 (12.4): V8 Sampling Heap Profile = <code>1.9 KB</code> with <code>0/3</code> secrets leaked (frames + sizes only) vs Full Heap Snapshot = <code>5.15 MB</code> with <code>3/3</code> plaintext secrets (JWT, email, API key)! Raw email/URL/reqId labels exploded to <code>1,500</code> series + <code>1,500</code> PII leaks vs allowlist + normalized routes = <code>3</code> clean series. Bind Pyroscope/<code>/debug/pprof</code> to <code>127.0.0.1</code> only.</td></tr>
<tr><td>Tiered SLO, Grey Failure &amp; Knuth</td><td>Demo 1 (12.5): Tier-0 <code>POST /api/bookings</code> (<code>40 ms</code>, <code>@team-booking</code>) caught <code>p95 = 59.5 ms</code> (<code>db = 58.4 ms</code>) -&gt; <code>8.9 ms</code> (<code>6.7x</code>) without false-paging Tier-2 <code>export-csv</code> (<code>94.5 -&gt; 93.2 &lt;= 250 ms</code>). Demo 2: <code>5xx = 0.0%</code> stayed GREEN at <code>100%</code> timeouts while <code>Latency-SLO</code> paged <code>SEV2</code> early. Demo 3: never <code>AVG(p95)</code> — even <code>Median daily p95 = 41.0 ms (-21%)</code> hid <code>BudgetLeft = -66.5%</code> (<code>FEATURE FREEZE</code>), while <code>GET /api/search</code> (<code>81.0 ms, +4%</code>) hit <code>6.5%</code> left. Demo 4: premature JS hack (<code>4.7x</code>) moved <code>p95</code> <code>1.4%</code> vs 1 DB index on <code>86.1%</code> bottleneck cutting <code>p95</code> <code>4.1x</code> (<code>4.57 -&gt; 1.13 ms</code>, <code>p50 = 0.80 ms</code>).</td></tr>
</tbody>
</table>

<div class="callout ok">
<p><strong>What interviewers ask — and what engineering teams do in production:</strong></p>
<ul>
<li><em>"Our app survived 526 RPS on weekday reads in staging, so can a 2-node cluster running at 70% handle registration opening next month — and what will 1,000 requests cost?"</em> — Point out four traps at once: (1) weekday <code>90% GET / 10% POST</code> overestimates 07:00 <code>40% GET / 60% POST</code> by <code>3.30x</code> on the same server; (2) on <code>N = 2</code> nodes, losing 1 node doubles load (<code>70% &times; 2 = 140%</code> -&gt; collapse; <code>N = 2</code> needs <code>&lt;= 45–50%</code>, while <code>60–70%</code> fits <code>N &gt;= 3</code>); (3) plan from <code>RPS_SAFE</code> (65% of <code>RPS_SLO</code>, never <code>RPS_MAX</code>), subtract procurement lead time, and check every tier so optimizing DB doesn't silently hit an App <code>N-1</code> wall; and (4) real unit cost includes headroom and Peak/Avg ratio (<code>6.15x</code> above the <code>100%</code> SLO illusion).</li>
<li><em>"Our latency spikes during flash sales, so we added 4x more stateless pods and set HPA CPU to 85% with no maxReplicas — yet throughput barely moved and our cloud bill doubled. Why?"</em> — Cite Amdahl's Law: if PostgreSQL write locks or pool limits are the shared bottleneck, adding app pods yielded only <code>1.01x</code> RPS while inflating cost/request <code>3.97x</code> (and <code>maxReplicas &times; poolSize</code> can crush <code>max_connections</code>!). For known spikes like 07:00 registration, pre-scale before T-0 (because reactive HPA lags behind 20–45 s cold starts), tune threshold to <code>60–65%</code> with <code>stabilizationWindowSeconds</code> to stop flapping, and ALWAYS set a hard <code>maxReplicas</code> + edge rate limiting to block Denial-of-Wallet bot storms.</li>
<li><em>"How do you catch a 5% per-PR slowdown in CI on noisy shared GitHub runners without causing flaky builds, and how do you debug a CPU spike that only happens at 03:00 AM in production?"</em> — In CI, eliminate shared-runner drift with Paired Interleaved <code>A-B-B-A</code> runs via <code>git worktree</code> (<code>main</code> and <code>PR</code> alternate on the same CPU in the same minute), gate with a Dual Statistical Gate (<code>median + Bootstrap 95% CI + Mann-Whitney p</code> so 2 GC spikes don't false-fail) plus a Release Anchor (blocking Death by a Thousand Cuts), store commit-indexed JSONL for automated <code>git bisect</code>, and protect benchmark thresholds with <code>CODEOWNERS</code>. In production, run <code>100 Hz</code> fail-open continuous profiling (Pyroscope/eBPF) tagged with <code>version</code>/<code>git_sha</code> (bounded allowlist labels, never raw emails/reqIds; Sampling Heap Profile instead of Full Heap Snapshot) so you inspect the exact 03:00 AM Differential Flame Graph after waking up.</li>
<li><em>"All HTTP status codes were 200 OK (0% 5xx) and our Median daily p95 even improved -21% to 41.0 ms (down from 52 ms), yet customers abandoned checkout during peak days and support was flooded. What went wrong?"</em> — That is a textbook <strong>grey failure</strong> ("slow is the new down"): clients and proxies like Cloudflare (524 at <code>~100–125 s</code>) timed out while the backend eventually returned <code>200</code>, leaving <code>5xx-Monitor</code> green. Fix four cultural gaps: define tiered latency SLOs with named team owners (never <code>@backend-all</code>), alert on latency error-budget burn rate, run a blameless Performance Postmortem (capturing a 30 s evidence snapshot before restarting!) that locks a CI regression test, and never average percentiles (<code>AVG(p95)</code> is mathematically invalid) or trust <code>Median daily p95</code> alone — pair it with <code>Worst-day p95</code> (<code>148.0 ms</code>) and monthly <code>BudgetLeft</code> (triggering <code>FEATURE FREEZE</code> at <code>-66.5%</code>).</li>
</ul>
<p><strong>In real companies:</strong> Mature engineering orgs link all five pillars into one operating rhythm: PRs run paired CI gates + <code>CODEOWNERS</code>-guarded thresholds; production runs fail-open <code>100 Hz</code> continuous profiling + tiered latency-SLO burn-rate alerts routed to named owners; incidents produce blameless Performance Postmortems that become automated tests; a 1-page Monthly Performance Review checks error-budget remaining, unit cost per 1,000 requests, and capacity runway minus lead time; and quarterly capacity drills re-verify peak-day endpoint mixes before major launches.</p>
</div>

<h3>Chapter 12 arc at a glance</h3>
<p>Think of running a growing pho chain like running LabFlow or <code>cuongthai.com</code> through peak season: first you test the kitchen's real serving limit while broth still arrives hot (<code>RPS_SLO</code>, not raw frantic <code>RPS_MAX</code>), keep <code>30–40%</code> spare burners so losing one stove doesn't halt service (<code>N-1</code>), rehearse with the 07:00 rush order mix instead of slow afternoon orders (<code>3.30x</code> drop), and order new stoves two months before growth fills the floor (runway minus lead time) (<strong>12.1 Capacity &amp; Runway</strong>); next you price each bowl honestly using real off-peak idle time and safety margin (<code>6.15x</code> above theoretical <code>100%</code>), check whether hiring 4 waiters helps when 1 broth pot is the lock (Amdahl <code>1.01x</code>, <code>3.97x</code> cost!), weigh a quick kitchen workflow fix (ROI) against renting a bigger shop, and pre-open extra counters before rush hour with a spending ceiling so prank crowds can't bankrupt you (<strong>12.2 Cost &amp; Scaling</strong>); then you guard recipe speed on every change by racing old and new recipes side-by-side on the same stove (Paired <code>A-B-B-A</code>), requiring both real slowdown and statistical proof plus a fixed seasonal anchor (stopping Death by a Thousand Cuts), and keeping a dated recipe log for 2-step <code>git bisect</code> (<strong>12.3 CI Regression Gates</strong>); in live service you mount a lightweight <code>100 Hz</code> dashcam (fail-open continuous profiling + red/blue Diff Views) that logs cooking steps without photographing customers' wallets (Sampling Heap <code>0/3</code> secrets vs Full Snapshot <code>3/3</code>) or writing their phone numbers on tickets (bounded labels) (<strong>12.4 Continuous Profiling</strong>); and finally you assign one named chef per station with station-specific speed budgets, treat 2-hour queues as a real outage even if nobody walks out with an error receipt (grey failure), review one honest monthly scorecard (pairing <code>Median daily p95</code> with <code>Worst-day p95</code> and <code>BudgetLeft</code>, never <code>AVG(p95)</code>), and never waste a week polishing napkin folding when the broth pot takes <code>86.1%</code> of the wait (<strong>12.5 Performance Culture</strong>) before proving the entire chain in <strong>12.6 Lab 12</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Lesson 12.1</span><span class="lz-t">Capacity &amp; Runway</span><span class="lz-d">RPS_SLO vs RPS_MAX (1.67x gap), 60–70% N-1 headroom, 3.30x 07:00 mix-shift drop, and compound runway minus lead time across tiers.</span></div>
<div class="lz-step"><span class="lz-k">2. Lesson 12.2</span><span class="lz-t">Cost &amp; Scaling</span><span class="lz-d">Real $/1k req (6.15x illusion), Amdahl lock trap (1.01x RPS, 3.97x cost), code ROI (53.4x), and pre-scaled/capped HPA (0% drop, 2.8x bot cap).</span></div>
<div class="lz-step"><span class="lz-k">3. Lesson 12.3</span><span class="lz-t">CI Regression Gates</span><span class="lz-d">V8/C2 microbenchmark traps (2,265.3x DCE), Paired A-B-B-A on git worktree, Dual Gate + Release Anchor, JSONL history &amp; 2-step bisect.</span></div>
<div class="lz-step"><span class="lz-k">4. Lesson 12.4</span><span class="lz-t">Continuous Profiling</span><span class="lz-d">100 Hz sampling (20.9x smaller) vs instrumentation (2.41x), red/blue Diff Views, fail-open Pyroscope, Sampling Heap (0/3) &amp; allowlist labels.</span></div>
<div class="lz-step"><span class="lz-k">5. Lesson 12.5</span><span class="lz-t">Performance Culture</span><span class="lz-d">Tiered SLOs + named owners, 5xx=0% grey failures &amp; blameless postmortems, 1-page monthly review (-66.5% freeze), Knuth 1974 + Amdahl.</span></div>
<div class="lz-step"><span class="lz-k">6. Next: 12.6 &amp; Ch 13</span><span class="lz-t">Lab 12 &amp; Interviews</span><span class="lz-d">Prove all 5 pillars in Lab 12 (Milestone 12), then translate measured numbers into backend/SRE/QA interview stories in Chapter 13.</span></div>
</div>

<div class="callout warn">
<p><strong>Real incidents &amp; attacker angles — why Chapter 12 discipline matters:</strong> On <strong>cuongthai.com</strong> (Cloudflare -&gt; nginx -&gt; Docker Compose on one 6 GB RAM VPS with Next.js, Express/TypeScript, PostgreSQL/Prisma, Redis, and Cloudflare R2), every Chapter 12 lesson maps to real operations: running out of RAM/disk headroom triggered OOM <code>exit 137</code> during parallel builds and a <code>1.8 GB</code> disk crunch on <code>18/08/2026</code> (cache had ballooned to <code>7.6 GB</code>), solved by offloading Docker builds to a 12-core / 31 GB home machine + weekly disk-cleanup cron instead of blindly upgrading VPS RAM; daily soft/hard AI spend caps mirror <code>maxReplicas</code> wallet protection; pushing <code>HEAD</code> instead of a pinned SHA on <code>23/09/2026</code> leaked 26 undeployed commits and an overlapping load test nearly blamed an AI model for <code>Upstream stream ended without a terminal response event</code>; shipping an Alpine/musl Dockerfile on <code>18/08/2026</code> caused a ~7-minute <code>502</code> outage despite a green build (motivated pre-push checks + <code>02/07/2026</code> smoke-test for <code>/api/v1/gifs</code>); and Cloudflare's <code>~100–125 s</code> Error <code>524</code> demonstrates real grey failures. Publicly, <strong>HealthCare.gov (01/10/2013)</strong> and <strong>Ticketmaster Eras Tour (15/11/2022)</strong> collapsed under unverified peak demand; <strong>AWS us-east-1 (07/12/2021)</strong> suffered internal network congestion triggered by an automated scaling activity; <strong>Discord (06/03/2023)</strong> cut 177 Cassandra nodes down to 72 ScyllaDB nodes + Rust coalescing (read <code>p99</code> <code>40–125 -&gt; 15 ms</code>); <strong>GitLab.com (31/01/2017)</strong> lost ~6 hours of data under spam lag and silent backup failures (blameless postmortem culture); <strong>CrowdStrike (19/07/2024)</strong> hit ~8.5 million Windows machines after skipping staged rollout and bounds checks; and <strong>Cloudflare (18/11/2025)</strong> suffered global <code>5xx</code> errors when an unchecked Bot Management feature file nearly doubled past a 200-feature limit (plus <strong>Cloudflare 02/07/2019</strong> regex WAF CPU spike). <strong>Attacker/security traps:</strong> forcing write-heavy mix shifts to drain headroom, <strong>EDoS / Denial of Wallet</strong> bots triggering uncapped autoscaling, malicious Fork PRs abusing <code>pull_request_target</code> to burn CI CPU or poison <code>gh-pages</code> history, sneaking loosened thresholds without <code>CODEOWNERS</code>, exposing <code>/debug/pprof</code> or Pyroscope on <code>0.0.0.0</code> (recon + CPU/GC amplification DoS), leaking JWTs/emails via Full Heap Snapshots or raw profile labels, and slowloris/grey-failure attacks flying under <code>5xx</code>-only monitors.</p>
</div>

<h3>Review map by question</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">Q1</span><div class="lz-nbody"><div class="lz-ntitle">RPS_SLO vs RPS_MAX vs RPS_SAFE (65%), N-1 failover math &amp; 07:00 peak mix shift</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Lesson 12.1</a> (Demos 1, 2 &amp; 3: <code>RPS_MAX=223.6</code> vs <code>RPS_SLO=205.6</code> vs <code>RPS_SAFE=133.7</code> [<code>1.67x</code>]; <code>N=3</code> <code>85%</code> COLLAPSE <code>14.3%</code> 503 vs <code>60%</code> <code>0.0%</code>; Mix A <code>526.5</code> [<code>p95 59.1ms</code>] vs Mix B <code>159.4 RPS</code> [<code>p95 36.9ms</code>, <code>3.30x</code> drop]).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q2</span><div class="lz-nbody"><div class="lz-ntitle">Compound runway, lead-time trigger, shifting bottleneck &amp; real cost per 1,000 requests</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Lesson 12.1</a> (Demo 4: DB <code>4.0 -&gt; 8.2 mo</code> shifts limit to App <code>N-1</code> <code>6.8 mo</code>, Trigger <code>4.8</code>) &amp; <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-2-chi-phi">Lesson 12.2</a> (Demo 1: <code>RPS_SLO=350</code>, <code>RPS_SAFE=227.5</code>, avg <code>56.9 RPS</code>; <code>$0.000163</code> real vs <code>$0.000026</code> illusion [<code>6.15x</code>]; fixed 4-node <code>$259.20</code> [<code>$0.4396/1M</code>] vs autoscale <code>$90.72</code> [<code>$0.1538/1M</code>]).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q3</span><div class="lz-nbody"><div class="lz-ntitle">Amdahl DB-lock horizontal scaling trap, code-vs-hardware ROI &amp; pre-scaled/capped HPA</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-2-chi-phi">Lesson 12.2</a> (Demos 2, 3 &amp; 4: stateless <code>3.91x</code> vs 4 ms DB lock <code>1.01x</code> &amp; <code>3.97x</code> unit cost; <code>Map O(1)</code> <code>53.4x</code> ROI <code>0.5–1.7 mo</code> at <code>4k–12k</code>; HPA naive <code>21.18%</code> drop vs pre-scale <code>0.00%</code>; <code>maxReplicas=8</code> cuts EDoS <code>2.8x</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q4</span><div class="lz-nbody"><div class="lz-ntitle">V8 &amp; OpenJDK 21 C2 microbenchmark traps (DCE 2,265.3x) &amp; Paired A-B-B-A on git worktree</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">Lesson 12.3</a> (Demos 1 &amp; 2: V8 cold <code>12.42x</code>, <code>Date.now()</code> <code>0 ms</code> <code>20/20</code>, C2 DCE <code>2,265.3x</code>; noisy 12-thread runner Unpaired <code>FALSE FAIL +138.2%</code> vs Paired <code>A-B-B-A</code> clean <code>-4.4% PASS</code> &amp; regressed <code>+210.9% FAIL</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q5</span><div class="lz-nbody"><div class="lz-ntitle">Dual Statistical Gate, Release Anchor vs Death by a Thousand Cuts, JSONL &amp; 2-step bisect</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">Lesson 12.3</a> (Demos 3 &amp; 4: 2 GC spikes fooled <code>mean +45.8%</code> while Dual Gate passed <code>-0.2%</code> &amp; caught <code>+24.8%</code>; step-only leaked <code>10/10</code> PRs <code>+65.5%</code> vs Release Anchor blocking PR #03 <code>+21.6%</code>; bisect caught <code>c5e0005</code> in <code>2</code> steps; Fork PR security).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q6</span><div class="lz-nbody"><div class="lz-ntitle">100 Hz continuous sampling vs instrumentation/10 kHz, Diff Flame Graphs &amp; fail-open push</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-4-continuous">Lesson 12.4</a> (Demos 1, 2 &amp; 3: instrumentation <code>2.41x</code> <code>p95</code> / <code>+148.3%</code> CPU; <code>100 Hz</code> <code>20.9x</code> smaller than <code>10 kHz</code>; Diff View <code>v1.4.1</code> [<code>p95 3.88x</code>: <code>0.85 -&gt; 3.30ms</code>] red <code>normalizeTagSlowV141 +109.0 ms</code> &amp; <code>(anonymous) +19.7 ms</code> -&gt; <code>v1.4.2</code> [<code>0.73ms</code>] blue; collector crash <code>0.0%</code> API errors fail-open).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q7</span><div class="lz-nbody"><div class="lz-ntitle">Sampling Heap Profile (0/3) vs Full Heap Snapshot (3/3), bounded labels &amp; pprof security</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-4-continuous">Lesson 12.4</a> (Demo 4 &amp; Sections 3, 5: Sampling Heap <code>1.9 KB</code> <code>0/3</code> secrets vs Full Snapshot <code>5.15 MB</code> <code>3/3</code> plaintext secrets; raw labels <code>1,500</code> series/PII -&gt; allowlist <code>3</code> clean series; bind Pyroscope/<code>/debug/pprof</code> on <code>127.0.0.1</code> + memory/retention cap).</div></div></div>
<div class="lz-node"><span class="lz-badge">Q8</span><div class="lz-nbody"><div class="lz-ntitle">Tiered SLOs + named owners, 5xx=0% grey failures, monthly BudgetLeft &amp; Knuth 1974 + Amdahl</div><div class="lz-nsub">Missed this? Revisit <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-5-van-hoa">Lesson 12.5</a> (Demos 1–4: Tier-0 <code>59.5ms</code> [<code>db=58.4ms</code>] -&gt; <code>8.9ms</code> [<code>6.7x</code>] vs Tier-2 <code>94.5 -&gt; 93.2ms PASS</code>; <code>5xx=0%</code> GREEN at <code>100%</code> timeouts; <code>Median daily p95 41.0ms (-21%)</code> [never <code>AVG(p95)</code>] hid <code>BudgetLeft=-66.5%</code> <code>FEATURE FREEZE</code> &amp; <code>search 81.0ms (+4%)</code>; premature JS <code>4.7x</code> moved <code>p95 1.4%</code> vs <code>86.1%</code> DB index <code>4.1x</code>).</div></div></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Trap — Planning capacity, scaling, or CI gates from optimistic single-number illusions.</strong> Six numerical traps silently wreck production launches in Chapter 12: (1) planning from <code>RPS_MAX</code> (<code>223.6</code>) or weekday read mix (<code>526.5</code>) instead of peak-mix <code>RPS_SAFE</code> (<code>1.67x</code> and <code>3.30x</code> overestimates!), or applying <code>70%</code> target utilization to a <code>2</code>-node cluster (where losing 1 node doubles load to <code>140%</code>); (2) quoting unit cost at <code>100%</code> SLO ceiling (<code>$0.000026/1k</code>) instead of real <code>65%</code> headroom + <code>4x</code> Peak/Avg (<code>$0.000163/1k</code>, <code>6.15x</code> higher!); (3) scaling app instances horizontally into a locked DB (<code>1.01x</code> RPS, <code>3.97x</code> unit cost) or trusting reactive HPA cold starts (<code>21.18%</code> dropped!) instead of pre-scaling before known events; (4) comparing PR benchmarks against yesterday's JSON on noisy shared runners (<code>FALSE FAIL +138.2%</code>), trusting <code>mean</code> under GC spikes (<code>+45.8%</code>), or using step-only <code>&lt;= +15%</code> gates that leak <code>10/10</code> PRs into <code>+65.5%</code> drift; (5) trusting <code>5xx = 0%</code> monitors during grey failures (<code>100%</code> client timeouts!), averaging percentiles via <code>AVG(p95)</code>, or trusting an improving <code>Median daily p95 = 41.0 ms (-21%)</code> alone that hides <code>BudgetLeft = -66.5%</code>; and (6) micro-optimizing a <code>0.072 ms</code> JS formatter (<code>1.4%</code> endpoint <code>p95</code> gain) while ignoring an <code>86.1%</code> missing DB index (<code>4.1x</code> gain).</p>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Trap — Operational &amp; security shortcuts that turn performance tools into outages or leaks.</strong> Six dangerous shortcuts backfire in real systems: (1) leaving autoscaling without a hard <code>maxReplicas</code> cap (letting Denial-of-Wallet bots explode pods <code>2.8x+</code> and blow past PostgreSQL <code>max_connections</code>); (2) running <code>pull_request_target</code> benchmark jobs on untrusted Fork PRs or omitting <code>CODEOWNERS</code> on CI budget files; (3) turning on per-call instrumentation (<code>2.41x</code> slower <code>p95</code>, <code>+148.3%</code> CPU) or synchronous fail-closed profile pushes in production so a collector crash takes down your live API; (4) uploading production Full Heap Snapshots (<code>5.15 MB</code>, <code>3/3</code> plaintext JWT/email/API keys!) to shared chat, attaching raw emails/<code>reqId</code> to Pyroscope labels (<code>1,500</code> series explosion), or exposing <code>/debug/pprof</code> / Pyroscope on <code>0.0.0.0</code> without a RAM/retention cap; (5) restarting a slow container before grabbing a 30-second evidence snapshot (wiping the crime scene) or writing blameful postmortems that make engineers hide regressions; and (6) assigning <code>owner: @backend-all</code> (nobody owns it) or applying one global <code>40 ms</code> SLO to admin CSV exports (alert fatigue).</p>
</div>

<h3>Where to go next</h3>
<p>Score 7/8 or higher and you can size systems from real measurements, defend unit economics, lock performance in CI, profile production safely 24/7, and lead a healthy performance culture — make sure you have also completed <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-6-lab">12.6 — Lab 12 &amp; Milestone 12</a>, then advance to Chapter 13: <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-1-phong-van">13.1 — Performance questions in backend, SRE and QA interviews</a>. Preparing for backend, SRE, or architecture interviews? Pair this chapter with the <a href="/roadmap/backend">Backend Roadmap</a>, <a href="/roadmap/devops">DevOps Roadmap</a>, <a href="/roadmap/system-design">System Design Roadmap</a>, and <a href="/roadmap/software-architect">Software Architect Roadmap</a>. If you score below 6/8, read the explanation for every missed question, revisit the matching lesson in the review map above, and retake the quiz.</p>
<p><strong>Cross-course foundations connected to Chapter 12:</strong></p>
<ul>
<li><strong>Estimation, cost models, SLOs &amp; scaling foundations:</strong> <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">System Design 1.1</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">System Design 1.3</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">System Design 1.4</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-2-hai-may-can-bang-tai">Deploy VPS 14.2</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-3-paas-vps-kubernetes">Deploy VPS 14.3</a>, and <a href="/courses/api-design/learn?lessonSlug=api-8-3-mo-rong">API Design 8.4</a>.</li>
<li><strong>Benchmarking, CI variance, artifacts, bisect &amp; postmortems:</strong> <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">Java Core 12.1</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-5-4-artifact">GitHub Actions 5.4</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-7-3-phuong-sai">GitHub Actions 7.3</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-8-2-flake">GitHub Actions 8.2</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1</a>, <a href="/courses/testing/learn?lessonSlug=tst-9-2-bao-cao">Testing 9.2</a>, <a href="/courses/git/learn?lessonSlug=git-2-4-bisect">Git 2.4</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-4-postmortem">Agile Teamwork 5.4</a>, and <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-11-3-postmortem-nho">Debugging Methodically 11.3</a>.</li>
<li><strong>Observability pillars, cardinality, PII &amp; OS profiling:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-0-2-ba-tru-cot">Observability 0.2</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-4-luc-luong-nhan">Observability 4.4</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-3-pii">Observability 7.3</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3</a>, and <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-15-1-perf">Operating Systems 15.2</a>.</li>
<li><strong>Upcoming tracks you will study in depth later:</strong> Kubernetes HPA &amp; DaemonSets (<a href="/courses/kubernetes">/courses/kubernetes</a>), peak-day operations (<a href="/courses/van-hanh-he-thong-lon">/courses/van-hanh-he-thong-lon</a>), on-call &amp; SEV incident management (<a href="/courses/incident-response">/courses/incident-response</a>), EDoS/DDoS defense (<a href="/courses/ddos-protection">/courses/ddos-protection</a>), and data privacy compliance (<a href="/courses/privacy-data-law">/courses/privacy-data-law</a>).</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture</span><span class="lc-sub">Foundational guide to blameless postmortems, treating slowness/reliability failures as system defects, and turning action items into lasting engineering guardrails.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Alerting on SLOs</span><span class="lc-sub">Reference framework for latency error budgets, multi-window burn-rate alerts that catch grey failures early, and budget-driven release policies.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected — Reliability Pillar</span><span class="lc-sub">Official guidance on N-1 failover headroom, capacity planning, autoscaling guardrails, and validating workload resilience under peak demand.</span></span>
</a>
<a class="link-card" href="https://www.brendangregg.com/flamegraphs.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg — Flame Graphs &amp; Differential Flame Graphs</span><span class="lc-sub">Authoritative reference by the inventor of flame graphs (2011) covering sampling profiles and red/blue differential views across releases.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages</span><span class="lc-sub">Real-world unit-economics and optimization case study: moving from 177 Cassandra nodes to 72 ScyllaDB nodes + Rust coalescing to slash p99 latency and infrastructure footprint.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — 18 November 2025 Outage</span><span class="lc-sub">Real production postmortem illustrating why automated size/cardinality checks, kill switches, and disciplined regression gates prevent unchecked growth from tripping hard limits.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.7 · Kiểm tra Chương 12</span>
<h2>Kiểm tra năng lực hoạch định dung lượng, kiểm soát chi phí và chống thoái lui trước khi sang Chương 13</h2>
<p class="lead">Tám câu hỏi tình huống trong 20 phút phủ trọn mọi bài dạy của Chương 12 (và nối liền với Lab 12) — từ biến số đo breakpoint thật thành dung lượng mùa cao điểm (<code>RPS_SLO</code> vs <code>RPS_MAX</code> vs <code>RPS_SAFE</code> <code>65%</code>, dự phòng <code>N-1</code> ở <code>60%</code> vs <code>85%</code>, cú tụt công suất <code>3,30&times;</code> khi 07:00 mở đăng ký môn dịch chuyển sang tải ghi, và đường băng tăng trưởng kép trừ thời gian chuẩn bị lead time); tính kinh tế đơn vị và lựa chọn mở rộng (đơn giá thật trên 1.000 request đắt gấp <code>6,15&times;</code> ảo giác trần SLO <code>100%</code>, định luật Amdahl bóp scale ngang còn <code>1,01&times;</code> khi dính khoá ghi DB 4 ms trong khi đơn giá đội lên <code>3,97&times;</code>, hoàn vốn ROI tối ưu code vs mua máy, và HPA tăng máy trước giờ G + trần cứng chống flapping và Denial of Wallet); chặn thoái lui hiệu năng trong CI (cạm bẫy microbenchmark V8 &amp; OpenJDK 21 C2 gồm tốc độ ảo <code>2.265,3&times;</code> do DCE, chạy cặp xen kẽ <code>A-B-B-A</code> qua <code>git worktree</code> thắng runner nhiễu, Dual Gate thống kê + Release Anchor chặn "cái chết từ nghìn vết cắt", và sổ cái JSONL + <code>git bisect</code> tự động 2 bước); vận hành profiling liên tục 24/7 trên production (lấy mẫu <code>100 Hz</code> gọn hơn <code>20,9&times;</code> so với <code>10 kHz</code> vs instrumentation chậm <code>2,41&times;</code>, Flame Graph vi sai khoanh trúng bản lỗi <code>v1.4.1</code>, collector fail-open kiểu Pyroscope, Sampling Heap Profile <code>0/3</code> rò rỉ bí mật so với Full Heap Snapshot lộ <code>3/3</code> chữ rõ, và Allowlist ép <code>1.500 -&gt; 3</code> chuỗi nhãn); cho tới xây văn hoá hiệu năng (SLO theo tầng gắn chủ sở hữu đích danh, phát hiện sự cố chậm grey failure khi <code>5xx = 0%</code> kèm Performance Postmortem không đổ lỗi, Báo cáo hiệu năng hằng tháng 1 trang vạch trần <code>BudgetLeft = -66,5%</code> sau <code>Median daily p95 = 41,0 ms (-21%)</code> [không bao giờ lấy <code>AVG(p95)</code>], và tránh tối ưu sớm theo đúng hai vế Donald Knuth 1974). Lưu ý: mọi số đo trích dưới đây đều lấy nguyên văn từ Bài 12.1–12.5 chạy thật trên Node.js <code>v26.8.1</code> (<code>node:http</code>, <code>node:cluster</code>, <code>node:sqlite</code>, <code>node:inspector/promises</code>, <code>node:worker_threads</code>) và OpenJDK <code>21.0.9</code> ở máy soạn macOS arm64 (một lần chạy cục bộ; các đoạn minh hoạ k6, Kubernetes HPA YAML, <code>tinybench</code>, JMH, GitHub Actions YAML và cấu hình Pyroscope không chạy trên máy này) — hãy dùng để rèn phản xạ kỹ thuật, còn trên production thật con số tuyệt đối sẽ khác.</p>

<div class="callout ok">
<p><strong>Mục tiêu: đạt từ 7/8 trở lên.</strong> Hai thói quen cấp kỹ sư thực chiến phân tách đội đứng vững mùa cao điểm bền bỉ với đội suốt ngày chữa cháy và cháy ví cloud: (1) <em>hoạch định và tính giá từ khoảng trống SLO thật, tỉ lệ endpoint giờ cao điểm và nút thắt dùng chung</em> — không bao giờ hoạch định từ <code>RPS_MAX</code>, tỉ lệ ngày thường thiên đọc hay bảng giá <code>100%</code> CPU, không scale ngang app không trạng thái vào một CSDL đang nghẽn khoá (<code>1,01&times;</code> RPS nhưng đơn giá đắt <code>3,97&times;</code>!), và không bật autoscale mà thiếu tăng máy trước sự kiện biết trước lẫn trần cứng <code>maxReplicas</code>; và (2) <em>giữ hệ thống nhanh qua mọi lần deploy bằng tự động hoá ít nhiễu và trách nhiệm rõ ràng</em> — ghép chạy cặp <code>A-B-B-A</code> CI + Release Anchor + profiling liên tục <code>100 Hz</code> fail-open (Sampling Heap không lộ PII + nhãn bị chặn lực lượng) với SLO theo tầng, người phụ trách đích danh, cảnh báo grey failure và kỷ luật đo trước rồi mới sửa của Donald Knuth.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi tách rạch ròi <code>RPS_SLO</code> (<code>205,6 RPS</code> ở <code>p95 = 34,0 ms</code>) vs <code>RPS_MAX</code> (<code>223,6 RPS</code> ở <code>223,1 ms</code>) vs <code>RPS_SAFE (65%)</code> (<code>133,7 RPS</code>, chênh <code>1,67&times;</code>), chứng minh được <code>60%</code> sống sót khi mất 1 trong 3 máy <code>N-1</code> (<code>p95 = 35,6 ms</code>, <code>0,0%</code> lỗi) còn <code>85%</code> sập (<code>158,5 ms</code>, <code>14,3%</code> / <code>61 &times; HTTP 503</code>), đo được cú tụt <code>3,30&times;</code> công suất khi 07:00 dịch sang <code>60%</code> ghi (<code>526,5 -&gt; 159,4 RPS</code>, <code>p95 59,1 -&gt; 36,9 ms</code>), và tính được đường băng tăng trưởng kép trừ lead time cùng hiện tượng nút thắt dịch tầng (DB lên <code>4,0 -&gt; 8,2 tháng</code> làm nút thắt chuyển sang App <code>N-1</code> ở <code>6,8 tháng</code>, mốc kích hoạt tháng <code>4,8</code>) (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Bài 12.1</a>).</li>
<li>Tôi giải thích được vì sao đơn giá thật ở <code>65%</code> headroom + tỉ lệ Đỉnh/TB <code>4&times;</code> (<code>$0,000163 / 1.000 req</code>, <code>$0,1628 / 1M</code> ở <code>RPS_SLO = 350</code>, <code>RPS_SAFE = 227,5</code>, TB <code>56,9 RPS</code>) đắt gấp <code>6,15&times;</code> ảo giác trần SLO <code>100%</code> (<code>$0,000026</code> / <code>$0,0265 / 1M</code>), đối chiếu scale ngang CPU không trạng thái (<code>3,91&times;</code>, hiệu suất <code>98%</code>) với dính khoá ghi DB 4 ms (<code>1,01&times;</code>, hiệu suất <code>25%</code>, đơn giá đội <code>3,97&times;</code>), lập bảng hoàn vốn ROI sửa code vs mua máy (<code>Map O(1) + Buffer</code> nhanh <code>53,4&times;</code> hoàn vốn <code>$280</code> sau <code>0,5–1,7 tháng</code> ở <code>4k–12k RPS</code> nhưng không cần làm ở <code>100–500 RPS</code>), và chỉnh HPA bằng ngưỡng <code>65%</code>, <code>stabilizationWindowSeconds</code>, tăng máy trước giờ G (rớt <code>0,00%</code> vs <code>21,18%</code> ngây thơ) cùng trần cứng <code>maxReplicas</code> (giảm <code>2,8&times;</code> pod-phút bị bot đốt) (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-2-chi-phi">Bài 12.2</a>).</li>
<li>Tôi bắt được bẫy microbenchmark trên cả V8 lẫn OpenJDK 21 C2 (cold JIT <code>12,42&times;</code>, <code>Date.now()</code> mù <code>0 ms</code> trên <code>20/20</code> lần, C2 DCE tạo tốc độ ảo <code>2.265,3&times;</code> khi thiếu <code>Blackhole</code>/sink), khử nhiễu runner dùng chung bằng chạy cặp xen kẽ <code>A-B-B-A</code> trên <code>git worktree</code> (<code>pr-clean</code> <code>-4,4% PASS</code> so với Unpaired <code>FALSE FAIL +138,2%</code>; <code>pr-regressed</code> <code>+210,9% FAIL</code>), ghép Dual Gate thống kê (<code>median + Bootstrap 95% CI + Mann-Whitney p</code> sống qua 2 cú GC) với Release Anchor (chặn PR #03 <code>+21,6%</code> trước khi 10 PR trôi <code>+65,5%</code>), và truy ra commit thủ phạm <code>c5e0005</code> trong <code>2</code> bước từ sổ cái JSONL (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">Bài 12.3</a>).</li>
<li>Tôi chứng minh được lấy mẫu liên tục <code>100 Hz</code> vượt trội hơn per-call instrumentation (<code>p95</code> chậm <code>2,41&times;</code>, CPU <code>+148,3%</code>) và <code>10 kHz</code> (nặng gấp <code>20,9&times;</code>: <code>153,0 KB</code> vs <code>7,3 KB</code>) mà vẫn trúng đúng hàm nóng <code>scoreRoomCandidate</code>, đọc Flame Graph vi sai trước/sau deploy (<code>v1.4.0 -&gt; v1.4.1</code> <code>p95 3,88&times;</code> [<code>0,85 -&gt; 3,30 ms</code>] tố đỏ <code>normalizeTagSlowV141 +109,0 ms</code> &amp; <code>(anonymous) +19,7 ms</code> -&gt; <code>v1.4.2</code> lật xanh ở <code>0,73 ms</code>), bảo đảm fail-open khi collector sập (<code>0,0%</code> lỗi API trước <code>ECONNREFUSED</code>), và bảo vệ quyền riêng tư bằng Sampling Heap Profile (<code>1,9 KB</code>, <code>0/3</code> bí mật lộ vs Full Heap Snapshot <code>5,15 MB</code> lộ <code>3/3</code> chữ rõ) + bộ lọc Allowlist (<code>1.500 -&gt; 3</code> chuỗi nhãn) (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-4-continuous">Bài 12.4</a>).</li>
<li>Tôi xây được danh mục SLO phân tầng gắn chủ sở hữu đích danh (không ghi <code>@backend-all</code>) kèm ngân sách chặng (<code>POST /api/bookings</code> <code>p95 = 59,5 ms</code>, <code>db = 58,4 ms &gt; 28 ms</code> -&gt; <code>8,9 ms</code> [<code>6,7&times;</code>] sau index O(1) trong khi Tier-2 <code>export-csv</code> <code>94,5 -&gt; 93,2 ms</code> vẫn xanh), phát hiện sự cố chậm grey failure khi <code>5xx = 0%</code> qua burn rate độ trễ (<code>SEV2-PAGE</code> ngay <code>BadDeploy</code> trước khi timeout chạm <code>100%</code>) kèm Performance Postmortem không đổ lỗi, đọc Báo cáo hiệu năng hằng tháng 1 trang (không bao giờ lấy trung bình phân vị <code>AVG(p95)</code>; lộ <code>BudgetLeft = -66,5%</code> sau <code>Median daily p95 = 41,0 ms (-21%)</code> -&gt; <code>FEATURE FREEZE</code>, và <code>GET /api/search</code> <code>81,0 ms (+4%)</code> còn <code>6,5%</code>), và áp dụng đủ hai vế Donald Knuth 1974 + Amdahl (index trên nút thắt DB <code>86,1%</code> giảm <code>p95 4,1&times;</code> [<code>4,57 -&gt; 1,13 ms</code>] vs tối ưu sớm JS chỉ đổi <code>1,4%</code>) (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-5-van-hoa">Bài 12.5</a>).</li>
<li>Tôi ghép trọn vẹn cả năm trụ cột Chương 12 vào sản phẩm Mốc dự án 12 trên LabFlow v12.0 (<a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-6-lab">Bài 12.6 Lab 12</a>).</li>
</ul>

<h3>Bảng tra nhanh Chương 12: dung lượng, chi phí, CI, profiling và văn hoá</h3>
<table>
<thead><tr><th>Cơ chế / Chỉ số / Rào chắn</th><th>Bằng chứng đo thật, công thức &amp; bẫy cần nhớ trong Chương 12</th></tr></thead>
<tbody>
<tr><td><code>RPS_MAX</code> vs <code>RPS_SLO</code> vs <code>RPS_SAFE</code></td><td>Demo 1 (12.1): <code>RPS_MAX = 223,6 RPS</code> (<code>p95 = 223,1 ms</code>, đã vỡ SLO!), <code>RPS_SLO = 205,6 RPS</code> (<code>p95 = 34,0 ms</code>), <code>RPS_SAFE (65%) = 133,7 RPS</code>. Hoạch định theo <code>RPS_MAX</code> thổi phồng công suất an toàn tới <code>1,67&times;</code>.</td></tr>
<tr><td>Dự phòng <code>N-1</code> &amp; Dịch chuyển tỉ lệ giờ G</td><td>Mất 1 trong <code>N</code> máy nhân tải mỗi máy lên <code>N/(N-1)</code> (<code>N=3 -&gt; 1,50&times;</code>: <code>85% -&gt; 127,5%</code> SẬP với <code>14,3%</code> lỗi 503 vs <code>60% -&gt; 90,0%</code> SỐNG; <code>N=2 -&gt; 2,0&times;</code> nên <code>70%</code> chắc chắn sập!). Đổi tỉ lệ từ <code>90G/10P</code> sang <code>40G/60P</code> lúc 07:00 làm <code>RPS_SLO</code> tụt <code>3,30&times;</code> (<code>526,5 -&gt; 159,4 RPS</code>, <code>p95 59,1 -&gt; 36,9 ms</code>) trên đúng một máy chủ.</td></tr>
<tr><td>Đường băng, Lead Time &amp; Dịch nút thắt</td><td><code>Runway = ln(RPS_SAFE / Demand_0) / ln(1 + g)</code>; <code>Mốc kích hoạt = Runway - Lead_Time</code>. Demo 4 (12.1, <code>+12%/tháng</code>, <code>Lead = 2 tháng</code>): tối ưu DB <code>+60%</code> đẩy DB lên <code>4,0 -&gt; 8,2 tháng</code>, nhưng nút thắt cả hệ thống chuyển sang App <code>N-1</code> ở <code>6,8 tháng</code> (kích hoạt tháng <code>4,8</code>, lời ròng <code>+2,8 tháng</code>).</td></tr>
<tr><td>Đơn giá/1.000 req &amp; Bẫy Amdahl</td><td>Demo 1 (12.2): <code>RPS_SLO = 350</code> (<code>p95 = 19,89 ms</code>; mốc <code>420</code> đã FAIL ở <code>367,4 RPS</code> / <code>445,37 ms</code>), <code>RPS_SAFE = 227,5</code>, TB <code>56,9 RPS</code> (<code>~147,4M/tháng</code>); đơn giá thật (<code>$0,000163 / 1k req</code>, <code>$0,1628 / 1M</code>) đắt gấp <code>6,15&times;</code> ảo giác trần SLO <code>100%</code> (<code>$0,000026</code> / <code>$0,0265</code>); Cloud cố định <code>$0,4396/1M</code> vs autoscale <code>$0,1538/1M</code>. Demo 2: CPU không trạng thái scale <code>3,91&times;</code> (<code>98%</code>), nhưng dính khoá ghi DB 4 ms ghìm 4 worker ở <code>1,01&times;</code> (<code>25%</code>) và làm đơn giá đắt lên <code>3,97&times;</code>!</td></tr>
<tr><td>ROI sửa code &amp; Rào chắn HPA</td><td>Demo 3 (12.2): <code>Map O(1) + Buffer</code> tăng <code>53,4&times;</code> (<code>790,9 -&gt; 42.267,4 RPS</code>); công <code>$280</code> hoàn vốn sau <code>0,5–1,7 tháng</code> ở <code>4k–12k RPS</code>, không cần sửa sớm ở <code>100–500 RPS</code>. Demo 4: HPA ngây thơ (<code>85%/45s/0s</code>) giật cục <code>5/4</code> và rớt <code>21,18%</code>; pre-scale + HPA rớt <code>0,00%</code>; trần <code>maxReplicas = 8</code> cắt <code>2,8&times;</code> pod-phút bot đốt ví.</td></tr>
<tr><td>Microbenchmark &amp; Chạy cặp A-B-B-A</td><td>Demo 1 (12.3): V8 cold JIT <code>12,42&times;</code>, <code>Date.now()</code> báo <code>0 ms</code> <code>20/20</code> lần, OpenJDK 21 C2 DCE tạo ảo giác <code>2.265,3&times;</code> khi thiếu <code>Blackhole</code>. Demo 2: dưới 12 luồng nhiễu, Unpaired <code>FALSE FAIL (+138,2% p95)</code> còn Paired <code>A-B-B-A</code> trên <code>git worktree</code> cho PR sạch qua (<code>-4,4%</code>) và bắt PR lỗi (<code>+210,9%</code>, <code>20/20</code>).</td></tr>
<tr><td>Dual Gate, Release Anchor &amp; Bisect</td><td>Demo 3 (12.3): 2 cú GC đẩy <code>mean +45,8%</code> (luật ngây thơ báo động giả), còn Dual Gate (<code>median + Bootstrap 95% CI + Mann-Whitney p</code>) cho qua (<code>-0,2%</code>, <code>p = 0,589</code>) và chặn lỗi thật (<code>+24,8%</code>, <code>p = 3,04e-11</code>). Step-only <code>&lt;= +15%</code> để lọt <code>10/10</code> PR (<code>+65,5%</code>); Release Anchor <code>&lt;= +20%</code> chặn ngay PR #03 (<code>+21,6%</code>). Sổ JSONL truy trúng <code>c5e0005</code> trong <code>2</code> bước bisect.</td></tr>
<tr><td>Lấy mẫu 100 Hz, Diff &amp; Fail-Open</td><td>Demo 1 (12.4): instrumentation làm <code>p95</code> chậm <code>2,41&times;</code> (<code>+148,3%</code> CPU) và <code>10 kHz</code> tốn <code>+56,5%</code> CPU / <code>153,0 KB</code>; <code>100 Hz</code> giảm cỡ <code>20,9&times;</code> (<code>7,3 KB</code>) vẫn bắt trúng <code>scoreRoomCandidate</code>. Demo 2: Diff View tố đỏ <code>normalizeTagSlowV141 +109,0 ms</code> &amp; <code>(anonymous) +19,7 ms</code> (<code>v1.4.1</code> <code>p95 3,88&times;</code>: <code>0,85 -&gt; 3,30 ms</code>, ActiveCPU <code>92,2 -&gt; 225,6 ms</code>) rồi lật xanh ở <code>v1.4.2</code> (<code>0,73 ms</code> / <code>86,1 ms</code>). Demo 3: collector sập API vẫn <code>0,0%</code> lỗi (<code>fail-open</code>).</td></tr>
<tr><td>Quyền riêng tư Profile &amp; Nhãn</td><td>Demo 4 (12.4): V8 Sampling Heap Profile = <code>1,9 KB</code> lộ <code>0/3</code> bí mật (chỉ tên hàm + kích thước) vs Full Heap Snapshot = <code>5,15 MB</code> lộ <code>3/3</code> bí mật chữ rõ (JWT, email, API key)! Nhãn thô email/URL/reqId nổ <code>1.500</code> chuỗi + <code>1.500</code> PII vs Allowlist + chuẩn hoá route = <code>3</code> chuỗi sạch. Bind Pyroscope/<code>/debug/pprof</code> lên <code>127.0.0.1</code>.</td></tr>
<tr><td>SLO tầng, Grey Failure &amp; Knuth</td><td>Demo 1 (12.5): Tier-0 <code>POST /api/bookings</code> (<code>40 ms</code>, <code>@team-booking</code>) chỉ rõ <code>p95 = 59,5 ms</code> (<code>db = 58,4 ms</code>) -&gt; <code>8,9 ms</code> (<code>6,7&times;</code>) mà không báo động giả Tier-2 <code>export-csv</code> (<code>94,5 -&gt; 93,2 &lt;= 250 ms</code>). Demo 2: <code>5xx = 0,0%</code> vẫn XANH khi timeout <code>100%</code> còn <code>Latency-SLO</code> gọi <code>SEV2</code> sớm. Demo 3: không bao giờ lấy <code>AVG(p95)</code> — ngay cả <code>Median daily p95 = 41,0 ms (-21%)</code> vẫn che <code>BudgetLeft = -66,5%</code> (<code>FEATURE FREEZE</code>), còn <code>GET /api/search</code> (<code>81,0 ms, +4%</code>) chạm <code>6,5%</code> còn lại. Demo 4: hack sớm JS (<code>4,7&times;</code>) đổi <code>p95 1,4%</code> vs 1 DB index trên nút thắt <code>86,1%</code> kéo <code>p95</code> nhanh <code>4,1&times;</code> (<code>4,57 -&gt; 1,13 ms</code>, <code>p50 = 0,80 ms</code>).</td></tr>
</tbody>
</table>

<div class="callout ok">
<p><strong>Phỏng vấn viên sẽ hỏi gì — và ở công ty vận hành thật ra sao:</strong></p>
<ul>
<li><em>"App chịu được 526 RPS đọc ngày thường trên staging, vậy cụm 2 máy chạy 70% có gánh nổi giờ mở đăng ký tháng sau không — và giá mỗi 1.000 request là bao nhiêu?"</em> — Gọi tên cùng lúc bốn cái bẫy: (1) tỉ lệ ngày thường <code>90% GET / 10% POST</code> thổi phồng công suất <code>3,30&times;</code> so với 07:00 <code>40% GET / 60% POST</code> trên cùng máy; (2) cụm <code>N = 2</code> máy mất 1 máy tải nhân đôi (<code>70% &times; 2 = 140%</code> -&gt; sập; <code>N = 2</code> chỉ giữ <code>&lt;= 45–50%</code>, ngưỡng <code>60–70%</code> dành cho <code>N &gt;= 3</code>); (3) luôn tính từ <code>RPS_SAFE</code> (65% của <code>RPS_SLO</code>, không lấy <code>RPS_MAX</code>), trừ lead time chuẩn bị máy và kiểm từng tầng để sửa DB không đâm sầm vào trần App <code>N-1</code>; và (4) đơn giá thật phải nhân headroom và tỉ lệ Đỉnh/TB (đắt gấp <code>6,15&times;</code> ảo giác trần SLO <code>100%</code>).</li>
<li><em>"Flash sale bị chậm nên nhóm nhân 4 lần số pod app và đặt HPA CPU 85% không trần maxReplicas — nhưng thông lượng gần như đứng yên còn hoá đơn cloud gấp đôi. Vì sao?"</em> — Giải thích bằng Định luật Amdahl: khi nút thắt dùng chung nằm ở khoá ghi hay pool PostgreSQL, tăng 4 worker chỉ lên <code>1,01&times;</code> RPS nhưng đẩy đơn giá đắt gấp <code>3,97&times;</code> (và <code>maxReplicas &times; poolSize</code> còn đánh sập <code>max_connections</code>!). Với sự kiện biết trước giờ G như 07:00 đăng ký, phải pre-scale trước giờ G (HPA phản ứng luôn trễ sau cold start 20–45 giây), hạ ngưỡng xuống <code>60–65%</code> kèm <code>stabilizationWindowSeconds</code> chống giật cục flapping, và LUÔN đặt trần cứng <code>maxReplicas</code> + chặn biên chống bot Denial of Wallet.</li>
<li><em>"Làm sao chặn lỗi chậm +5% mỗi PR trên runner GitHub nhiễu mà không báo động giả, và làm sao bắt lỗi CPU tăng vọt chỉ xảy ra lúc 03:00 sáng trên production?"</em> — Trên CI, triệt nhiễu runner bằng chạy cặp xen kẽ <code>A-B-B-A</code> qua <code>git worktree</code> (<code>main</code> và <code>PR</code> chạy luân phiên trên cùng CPU trong cùng phút), dùng Dual Gate thống kê (<code>median + Bootstrap 95% CI + Mann-Whitney p</code> không bị 2 cú GC đánh lừa) ghép Release Anchor (chặn nghìn vết cắt), lưu sổ JSONL theo commit cho <code>git bisect</code> tự động, và khoá ngưỡng bằng <code>CODEOWNERS</code>. Trên production, bật profiling liên tục <code>100 Hz</code> fail-open (Pyroscope/eBPF) gắn nhãn <code>version</code>/<code>git_sha</code> (allowlist giới hạn lực lượng, tuyệt đối không gắn email/reqId; dùng Sampling Heap Profile thay Full Heap Snapshot) để sáng dậy mở thẳng Flame Graph vi sai của khung 03:00 sáng.</li>
<li><em>"Toàn bộ HTTP trả 200 OK (0% lỗi 5xx) và Median daily p95 thậm chí còn giảm -21% xuống 41,0 ms (so với 52 ms tháng trước), vậy mà khách bỏ ngang thanh toán vào ngày cao điểm và CSKH nổ máy. Đã xảy ra chuyện gì?"</em> — Đó là <strong>grey failure</strong> (lỗi xám — "chậm cũng là sập"): client và proxy như Cloudflare (cắt 524 sau <code>~100–125 s</code>) đã hết giờ bỏ cuộc dù server vẫn kịp trả <code>200</code> muộn, khiến bộ canh <code>5xx</code> xanh rờn. Khắc phục bốn lỗ hổng văn hoá: đặt SLO độ trễ theo tầng gắn chủ sở hữu đích danh (không ghi <code>@backend-all</code>), báo động theo burn rate độ trễ, viết Performance Postmortem không đổ lỗi (chụp nhanh 30 giây bằng chứng trước khi restart!) khoá thành test CI, và không bao giờ lấy trung bình phân vị (<code>AVG(p95)</code> sai toán học) hay chỉ nhìn mỗi <code>Median daily p95</code> — phải đặt cạnh <code>Worst-day p95</code> (<code>148,0 ms</code>) và cột <code>BudgetLeft</code> (kích hoạt <code>FEATURE FREEZE</code> khi tụt <code>-66,5%</code>).</li>
</ul>
<p><strong>Ở công ty làm thế nào:</strong> Các đội ngũ vận hành bài bản nối năm trụ cột thành nhịp vận hành thống nhất: mỗi PR đi qua cổng chạy cặp CI + <code>CODEOWNERS</code> khoá ngưỡng; production chạy profiling liên tục <code>100 Hz</code> fail-open + cảnh báo burn rate SLO độ trễ theo tầng đẩy thẳng tới đúng chủ sở hữu; mọi sự cố chậm ra lò Performance Postmortem không đổ lỗi và khoá thành test tự động; Báo cáo hiệu năng hằng tháng 1 trang soi ngân sách còn lại, đơn giá trên 1.000 request và đường băng trừ lead time; còn mỗi quý diễn tập lại breakpoint test với đúng tỉ lệ endpoint mùa cao điểm.</p>
</div>

<h3>Mạch Chương 12 nhìn trong một cái chớp mắt</h3>
<p>Hãy hình dung mở rộng một chuỗi quán phở giống như vận hành LabFlow hay <code>cuongthai.com</code> qua mùa cao điểm: trước hết bạn đo giới hạn phục vụ mà phở vẫn còn nóng (<code>RPS_SLO</code>, không lấy <code>RPS_MAX</code> loạn nhịp), chừa <code>30–40%</code> bếp trống để hỏng một bếp quán vẫn chạy êm (<code>N-1</code>), tổng duyệt bằng thực đơn giờ cao điểm 07:00 thay vì buổi chiều vắng (tụt <code>3,30&times;</code>), và đặt mua thêm bếp trước hai tháng trước khi khách tăng đầy sàn (đường băng trừ lead time) (<strong>12.1 Dung lượng &amp; Đường băng</strong>); kế tiếp bạn tính giá vốn mỗi bát trung thực kèm giờ vắng và đệm an toàn (đắt gấp <code>6,15&times;</code> tính kiểu <code>100%</code> ảo), kiểm tra xem thuê 4 phục vụ có giúp ích không khi chỉ có 1 nồi nước dùng bị khoá (Amdahl <code>1,01&times;</code>, giá đội <code>3,97&times;</code>!), cân đo công sửa quy trình bếp (ROI) với thuê thêm mặt bằng, và mở sẵn quầy trước giờ tan tầm kèm trần chi tiêu để đoàn phá quán không đốt sạch quỹ (<strong>12.2 Chi phí &amp; Mở rộng</strong>); rồi bạn bảo vệ tốc độ công thức sau mỗi lần đổi món bằng cách nấu thi song song cũ–mới trên cùng bếp (Paired <code>A-B-B-A</code>), đòi cả chậm thật lẫn bằng chứng thống kê kèm mốc neo đầu mùa (chặn nghìn vết cắt), và giữ sổ ngày đổi công thức cho <code>git bisect</code> 2 bước (<strong>12.3 Chống thoái lui CI</strong>); khi quán mở cửa, bạn gắn camera hành trình <code>100 Hz</code> siêu nhẹ (profiling liên tục fail-open + bản đồ nhiệt vi sai đỏ/xanh) ghi công đoạn bếp mà không chụp X-quang ví khách (Sampling Heap <code>0/3</code> vs Full Snapshot <code>3/3</code>) hay ghi số điện thoại khách lên thẻ bàn (nhãn bị chặn) (<strong>12.4 Profiling liên tục</strong>); cuối cùng bạn giao từng bếp trưởng đích danh cho từng khu món với thời gian chờ riêng, coi hàng chờ 2 tiếng là sự cố thật dù không in phiếu lỗi (grey failure), họp tháng trên đúng 1 tờ bảng điểm trung thực (đặt <code>Median daily p95</code> cạnh <code>Worst-day p95</code> và <code>BudgetLeft</code>, không bao giờ lấy <code>AVG(p95)</code>), và không mất một tuần tối ưu cách gấp giấy ăn khi nồi nước dùng chiếm <code>86,1%</code> thời gian chờ (<strong>12.5 Văn hoá hiệu năng</strong>) trước khi ghép tất cả trong <strong>12.6 Lab 12</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Bài 12.1</span><span class="lz-t">Dung lượng &amp; Đường băng</span><span class="lz-d">RPS_SLO vs RPS_MAX (lệch 1,67&times;), headroom 60–70% N-1, tụt 3,30&times; do dịch tỉ lệ 07:00, đường băng tăng trưởng kép trừ lead time.</span></div>
<div class="lz-step"><span class="lz-k">2. Bài 12.2</span><span class="lz-t">Chi phí &amp; Mở rộng</span><span class="lz-d">Đơn giá/1k req thật (lệch 6,15&times;), bẫy khoá DB Amdahl (1,01&times; RPS, 3,97&times; giá), ROI sửa code (53,4&times;), HPA pre-scale &amp; trần chống EDoS.</span></div>
<div class="lz-step"><span class="lz-k">3. Bài 12.3</span><span class="lz-t">Chống thoái lui CI</span><span class="lz-d">Bẫy microbenchmark V8/C2 (DCE 2.265,3&times;), chạy cặp A-B-B-A trên git worktree, Dual Gate + Release Anchor, sổ JSONL &amp; bisect 2 bước.</span></div>
<div class="lz-step"><span class="lz-k">4. Bài 12.4</span><span class="lz-t">Profiling liên tục</span><span class="lz-d">Lấy mẫu 100 Hz (nhỏ 20,9&times;) vs instrumentation (chậm 2,41&times;), Diff View đỏ/xanh, Pyroscope fail-open, Sampling Heap (0/3) &amp; Allowlist.</span></div>
<div class="lz-step"><span class="lz-k">5. Bài 12.5</span><span class="lz-t">Văn hoá hiệu năng</span><span class="lz-d">SLO theo tầng + chủ sở hữu đích danh, grey failure khi 5xx=0% &amp; postmortem không đổ lỗi, báo cáo tháng 1 trang (-66,5%), Knuth + Amdahl.</span></div>
<div class="lz-step"><span class="lz-k">6. Tiếp: 12.6 &amp; Ch 13</span><span class="lz-t">Lab 12 &amp; Phỏng vấn</span><span class="lz-d">Chứng minh trọn 5 trụ cột trong Lab 12 (Mốc 12), rồi biến số đo thành câu chuyện phỏng vấn backend/SRE/QA ở Chương 13.</span></div>
</div>

<div class="callout warn">
<p><strong>Sự cố thật &amp; góc kẻ xấu — vì sao kỷ luật Chương 12 sống còn:</strong> Trên chính <strong>cuongthai.com</strong> (Cloudflare -&gt; nginx -&gt; Docker Compose trên một VPS 6 GB RAM chạy Next.js, Express/TypeScript, PostgreSQL/Prisma, Redis và Cloudflare R2), mọi bài Chương 12 đều gắn với vận hành thật: cạn khoảng trống RAM/đĩa làm build song song bị OOM <code>exit 137</code> và sự cố tụt đĩa còn <code>1,8 GB</code> ngày <code>18/08/2026</code> (cache từng phình <code>7,6 GB</code>), được giải bằng chuyển build Docker sang máy nhà 12 nhân / 31 GB + cron dọn đĩa hằng tuần thay vì mù quáng nâng dọc VPS; trần tiền ngày hai mức cho cổng AI cùng triết lý chốt chi phí với <code>maxReplicas</code>; đẩy nhầm <code>HEAD</code> thay vì SHA đã chốt ngày <code>23/09/2026</code> lọt 26 commit và phép đo chạy chồng suýt đổ oan model AI ở lỗi <code>Upstream stream ended without a terminal response event</code>; đóng nhầm Dockerfile Alpine/musl ngày <code>18/08/2026</code> làm API <code>502</code> ~7 phút dù build xanh (thúc đẩy chốt kiểm ảnh + smoke-test 404 sau sự cố <code>02/07/2026</code> ở <code>/api/v1/gifs</code>); và Cloudflare cắt lỗi <code>524</code> sau <code>~100–125 s</code> là ví dụ sống về grey failure. Ở quy mô toàn cầu: <strong>HealthCare.gov (01/10/2013)</strong> và <strong>Ticketmaster Eras Tour (15/11/2022)</strong> gục dưới tải đỉnh chưa kiểm chứng; <strong>AWS us-east-1 (07/12/2021)</strong> nghẽn mạng nội bộ từ một thao tác tự động tăng dung lượng; <strong>Discord (06/03/2023)</strong> rút 177 nút Cassandra xuống 72 nút ScyllaDB + dịch vụ Rust gom request (đọc <code>p99</code> <code>40–125 -&gt; 15 ms</code>); <strong>GitLab.com (31/01/2017)</strong> mất ~6 giờ dữ liệu giữa tải spam và sao lưu hỏng im lặng (bài học postmortem không đổ lỗi); <strong>CrowdStrike (19/07/2024)</strong> ảnh hưởng ~8,5 triệu máy Windows do thiếu kiểm biên và bỏ phát hành từng bước; và <strong>Cloudflare (18/11/2025)</strong> gặp <code>5xx</code> diện rộng khi tệp feature Bot Management gần gấp đôi vượt trần 200 feature (cộng vụ <strong>Cloudflare 02/07/2019</strong> regex WAF 100% CPU). <strong>Góc kẻ xấu &amp; rủi ro bảo mật:</strong> cố tình ép tỉ lệ endpoint thiên ghi để rút cạn headroom, bot <strong>EDoS / Denial of Wallet</strong> ép autoscale không trần đốt sạch tiền cloud, Fork PR độc hại lợi dụng <code>pull_request_target</code> đốt CPU CI hoặc đầu độc lịch sử <code>gh-pages</code>, sửa lén ngưỡng CI khi thiếu <code>CODEOWNERS</code>, mở công khai <code>/debug/pprof</code> hay Pyroscope lên <code>0.0.0.0</code> (do thám + DoS khuếch đại CPU/GC), làm lộ JWT/email qua Full Heap Snapshot hay nhãn profile thô, và tấn công làm chậm luồn dưới bộ canh chỉ nhìn <code>5xx</code>.</p>
</div>

<h3>Bản đồ ôn lại theo từng câu hỏi</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">Câu 1</span><div class="lz-nbody"><div class="lz-ntitle">RPS_SLO vs RPS_MAX vs RPS_SAFE (65%), toán N-1 failover &amp; dịch chuyển tỉ lệ 07:00</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Bài 12.1</a> (Demo 1, 2 &amp; 3: <code>RPS_MAX=223,6</code> vs <code>RPS_SLO=205,6</code> vs <code>RPS_SAFE=133,7</code> [<code>1,67&times;</code>]; <code>N=3</code> <code>85%</code> SẬP <code>14,3%</code> 503 vs <code>60%</code> <code>0,0%</code>; Mix A <code>526,5</code> [<code>p95 59,1ms</code>] vs Mix B <code>159,4 RPS</code> [<code>p95 36,9ms</code>, tụt <code>3,30&times;</code>]).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 2</span><div class="lz-nbody"><div class="lz-ntitle">Đường băng tăng trưởng kép, mốc kích hoạt trừ lead time, dịch nút thắt &amp; đơn giá/1.000 req</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-1-uoc-luong">Bài 12.1</a> (Demo 4: DB <code>4,0 -&gt; 8,2 tháng</code> đẩy nút thắt sang App <code>N-1</code> <code>6,8 tháng</code>, kích hoạt <code>4,8</code>) &amp; <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-2-chi-phi">Bài 12.2</a> (Demo 1: <code>RPS_SLO=350</code>, <code>RPS_SAFE=227,5</code>, TB <code>56,9 RPS</code>; <code>$0,000163</code> thật vs <code>$0,000026</code> ảo [<code>6,15&times;</code>]; 4 node cố định <code>$259,20</code> [<code>$0,4396/1M</code>] vs autoscale <code>$90,72</code> [<code>$0,1538/1M</code>]).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 3</span><div class="lz-nbody"><div class="lz-ntitle">Bẫy Amdahl scale ngang dính khoá DB, ROI sửa code vs mua máy &amp; HPA pre-scale/trần cứng</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-2-chi-phi">Bài 12.2</a> (Demo 2, 3 &amp; 4: CPU không trạng thái <code>3,91&times;</code> vs khoá DB 4 ms <code>1,01&times;</code> &amp; giá <code>3,97&times;</code>; <code>Map O(1)</code> <code>53,4&times;</code> ROI <code>0,5–1,7 tháng</code> ở <code>4k–12k</code>; HPA ngây thơ rớt <code>21,18%</code> vs pre-scale <code>0,00%</code>; <code>maxReplicas=8</code> cắt EDoS <code>2,8&times;</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 4</span><div class="lz-nbody"><div class="lz-ntitle">Bẫy microbenchmark V8 &amp; OpenJDK 21 C2 (DCE 2.265,3&times;) &amp; Chạy cặp A-B-B-A trên git worktree</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">Bài 12.3</a> (Demo 1 &amp; 2: V8 cold <code>12,42&times;</code>, <code>Date.now()</code> <code>0 ms</code> <code>20/20</code>, C2 DCE <code>2.265,3&times;</code>; runner nhiễu 12 luồng Unpaired <code>FALSE FAIL +138,2%</code> vs Paired <code>A-B-B-A</code> sạch <code>-4,4% PASS</code> &amp; lỗi <code>+210,9% FAIL</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 5</span><div class="lz-nbody"><div class="lz-ntitle">Dual Gate thống kê, Release Anchor chống nghìn vết cắt, JSONL &amp; bisect 2 bước</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-3-thoai-lui">Bài 12.3</a> (Demo 3 &amp; 4: 2 cú GC lừa <code>mean +45,8%</code> còn Dual Gate cho qua <code>-0,2%</code> &amp; chặn <code>+24,8%</code>; step-only lọt <code>10/10</code> PR <code>+65,5%</code> vs Release Anchor chặn PR #03 <code>+21,6%</code>; bisect bắt <code>c5e0005</code> trong <code>2</code> bước; bảo mật Fork PR).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 6</span><div class="lz-nbody"><div class="lz-ntitle">Lấy mẫu liên tục 100 Hz vs instrumentation/10 kHz, Diff Flame Graph &amp; fail-open push</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-4-continuous">Bài 12.4</a> (Demo 1, 2 &amp; 3: instrumentation chậm <code>2,41&times;</code> <code>p95</code> / <code>+148,3%</code> CPU; <code>100 Hz</code> nhỏ <code>20,9&times;</code> so với <code>10 kHz</code>; Diff View <code>v1.4.1</code> [<code>p95 3,88&times;</code>: <code>0,85 -&gt; 3,30ms</code>] đỏ <code>normalizeTagSlowV141 +109,0 ms</code> &amp; <code>(anonymous) +19,7 ms</code> -&gt; <code>v1.4.2</code> [<code>0,73ms</code>] xanh; collector tắt API vẫn <code>0,0%</code> lỗi fail-open).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 7</span><div class="lz-nbody"><div class="lz-ntitle">Sampling Heap Profile (0/3) vs Full Heap Snapshot (3/3), nhãn bị chặn &amp; bảo mật pprof</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-4-continuous">Bài 12.4</a> (Demo 4 &amp; Mục 3, 5: Sampling Heap <code>1,9 KB</code> lộ <code>0/3</code> bí mật vs Full Snapshot <code>5,15 MB</code> lộ <code>3/3</code> chữ rõ; nhãn thô <code>1.500</code> chuỗi/PII -&gt; Allowlist <code>3</code> chuỗi sạch; bind Pyroscope/<code>/debug/pprof</code> trên <code>127.0.0.1</code> + trần RAM/retention).</div></div></div>
<div class="lz-node"><span class="lz-badge">Câu 8</span><div class="lz-nbody"><div class="lz-ntitle">SLO theo tầng + chủ đích danh, grey failure 5xx=0%, BudgetLeft tháng &amp; Knuth 1974 + Amdahl</div><div class="lz-nsub">Sai câu này? Xem lại <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-5-van-hoa">Bài 12.5</a> (Demo 1–4: Tier-0 <code>59,5ms</code> [<code>db=58,4ms</code>] -&gt; <code>8,9ms</code> [<code>6,7&times;</code>] vs Tier-2 <code>94,5 -&gt; 93,2ms PASS</code>; <code>5xx=0%</code> XANH khi timeout <code>100%</code>; <code>Median daily p95 41,0ms (-21%)</code> [không <code>AVG(p95)</code>] che <code>BudgetLeft=-66,5%</code> <code>FEATURE FREEZE</code> &amp; <code>search 81,0ms (+4%)</code>; hack sớm JS <code>4,7&times;</code> đổi <code>p95 1,4%</code> vs DB index <code>86,1%</code> <code>4,1&times;</code>).</div></div></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy — Hoạch định dung lượng, mở rộng hay đặt cổng CI dựa trên các con số ảo lạc quan.</strong> Sáu ảo giác số học liên tục đánh sập ngày ra mắt trong Chương 12: (1) hoạch định từ <code>RPS_MAX</code> (<code>223,6</code>) hay tỉ lệ đọc ngày thường (<code>526,5</code>) thay vì <code>RPS_SAFE</code> của tỉ lệ giờ cao điểm (thổi phồng tới <code>1,67&times;</code> và <code>3,30&times;</code>!), hoặc áp cứng mục tiêu <code>70%</code> lên cụm <code>2</code> máy (mất 1 máy tải nhân đôi thành <code>140%</code>); (2) báo giá đơn giá ở trần <code>100%</code> SLO (<code>$0,000026/1k</code>) thay vì giá thật có <code>65%</code> headroom + Đỉnh/TB <code>4&times;</code> (<code>$0,000163/1k</code>, đắt gấp <code>6,15&times;</code>!); (3) scale ngang app vào CSDL đang khoá (<code>1,01&times;</code> RPS, đơn giá đắt <code>3,97&times;</code>) hay tin HPA phản ứng kịp sau cold start (rớt <code>21,18%</code>!) thay vì pre-scale trước giờ G; (4) so benchmark PR với mốc JSON hôm qua trên runner nhiễu (<code>FALSE FAIL +138,2%</code>), tin <code>mean</code> khi dính GC (<code>+45,8%</code>), hay chỉ dùng cổng <code>step-only &lt;= +15%</code> để lọt <code>10/10</code> PR thành trôi <code>+65,5%</code>; (5) tin bộ canh <code>5xx = 0%</code> giữa sự cố chậm (<code>100%</code> client timeout!), lấy trung bình phân vị <code>AVG(p95)</code>, hay chỉ nhìn mỗi <code>Median daily p95 = 41,0 ms (-21%)</code> che giấu <code>BudgetLeft = -66,5%</code>; và (6) đi tối ưu sớm hàm format JS <code>0,072 ms</code> (đổi <code>p95</code> chỉ <code>1,4%</code>) trong khi bỏ mặc thiếu index DB chiếm <code>86,1%</code> (nhanh <code>4,1&times;</code>).</p>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy — Những đường tắt vận hành &amp; bảo mật biến công cụ hiệu năng thành sự cố hoặc rò rỉ dữ liệu.</strong> Sáu đường tắt nguy hiểm phản tác dụng ngoài đời thật: (1) bật autoscale không có trần cứng <code>maxReplicas</code> (để bot Denial of Wallet ép mở pod gấp <code>2,8&times;+</code> và đập vỡ <code>max_connections</code> PostgreSQL); (2) chạy benchmark bằng <code>pull_request_target</code> cho Fork PR lạ hoặc quên khoá tệp ngưỡng CI bằng <code>CODEOWNERS</code>; (3) bật per-call instrumentation (<code>p95</code> chậm <code>2,41&times;</code>, CPU <code>+148,3%</code>) hay đẩy profile đồng bộ fail-closed khiến collector sập kéo chết luôn API thật; (4) chụp Full Heap Snapshot production (<code>5,15 MB</code>, lộ <code>3/3</code> JWT/email/API key dạng chữ rõ!) gửi lên nhóm chat, gắn email/<code>reqId</code> thô vào nhãn Pyroscope (nổ <code>1.500</code> chuỗi), hay mở cổng <code>/debug/pprof</code> / Pyroscope ra <code>0.0.0.0</code> mà thiếu trần RAM/retention; (5) vội khởi động lại container chậm trước khi chụp 30 giây bằng chứng (xoá sạch hiện trường) hoặc viết postmortem đổ lỗi cá nhân khiến đồng đội giấu lỗi; và (6) ghi <code>owner: @backend-all</code> (không ai chịu trách nhiệm) hoặc áp chung ngưỡng <code>40 ms</code> lên API xuất CSV quản trị (gây mệt mỏi cảnh báo).</p>
</div>

<h3>Học tiếp ở đâu</h3>
<p>Đạt từ 7/8 trở lên nghĩa là bạn đã nắm vững cách ước lượng dung lượng từ số đo thật, bảo vệ kinh tế đơn vị, khoá hiệu năng trong CI, chạy profiling liên tục 24/7 an toàn và xây dựng văn hoá hiệu năng bền vững — hãy chắc chắn bạn đã hoàn thành <a href="/courses/performance-load-testing/learn?lessonSlug=perf-12-6-lab">12.6 — Lab 12 &amp; Mốc dự án 12</a>, rồi chuyển sang Chương 13: <a href="/courses/performance-load-testing/learn?lessonSlug=perf-13-1-phong-van">13.1 — Câu hỏi hiệu năng trong phỏng vấn backend, SRE và QA</a>. Đang chuẩn bị phỏng vấn backend, SRE hay kiến trúc hệ thống? Kết hợp chương này với <a href="/roadmap/backend">Lộ trình Backend</a>, <a href="/roadmap/devops">Lộ trình DevOps</a>, <a href="/roadmap/system-design">Lộ trình System Design</a> và <a href="/roadmap/software-architect">Lộ trình Software Architect</a>. Nếu dưới 6/8, hãy đọc kỹ phần giải thích của từng câu sai, mở lại bài tương ứng trong bản đồ ôn phía trên rồi làm lại bài kiểm tra.</p>
<p><strong>Kiến thức nền nối tiếp với Chương 12 trên web:</strong></p>
<ul>
<li><strong>Ước lượng, mô hình chi phí, SLO và nền tảng mở rộng:</strong> <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">System Design 1.1</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">System Design 1.3</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">System Design 1.4</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-2-hai-may-can-bang-tai">Deploy VPS 14.2</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-3-paas-vps-kubernetes">Deploy VPS 14.3</a> và <a href="/courses/api-design/learn?lessonSlug=api-8-3-mo-rong">API Design 8.4</a>.</li>
<li><strong>Benchmark, phương sai CI, artifact, bisect và postmortem:</strong> <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">Java Core 12.1</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-5-4-artifact">GitHub Actions 5.4</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-7-3-phuong-sai">GitHub Actions 7.3</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-8-2-flake">GitHub Actions 8.2</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1</a>, <a href="/courses/testing/learn?lessonSlug=tst-9-2-bao-cao">Testing 9.2</a>, <a href="/courses/git/learn?lessonSlug=git-2-4-bisect">Git 2.4</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-4-postmortem">Agile Teamwork 5.4</a> và <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-11-3-postmortem-nho">Debug có phương pháp 11.3</a>.</li>
<li><strong>Trụ cột observability, lực lượng nhãn, PII và profiling tầng OS:</strong> <a href="/courses/observability-monitoring/learn?lessonSlug=obs-0-2-ba-tru-cot">Observability 0.2</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-4-luc-luong-nhan">Observability 4.4</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-3-pii">Observability 7.3</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3</a> và <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-15-1-perf">Hệ điều hành cho dev 15.2</a>.</li>
<li><strong>Hướng chuyên sâu bạn sẽ học kỹ ở các khoá tiếp theo:</strong> HPA &amp; DaemonSet trên Kubernetes (<a href="/courses/kubernetes">/courses/kubernetes</a>), vận hành ngày cao điểm (<a href="/courses/van-hanh-he-thong-lon">/courses/van-hanh-he-thong-lon</a>), trực ca và điều phối sự cố SEV (<a href="/courses/incident-response">/courses/incident-response</a>), phòng thủ DDoS/EDoS (<a href="/courses/ddos-protection">/courses/ddos-protection</a>) và luật bảo vệ dữ liệu cá nhân (<a href="/courses/privacy-data-law">/courses/privacy-data-law</a>).</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture</span><span class="lc-sub">Tài liệu gốc về văn hoá postmortem không đổ lỗi, coi sự chậm và suy giảm độ tin cậy là lỗi hệ thống và biến bài học thành rào chắn kỹ thuật lâu dài.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Alerting on SLOs</span><span class="lc-sub">Khung thực hành đặt ngân sách lỗi độ trễ, cảnh báo burn rate nhiều cửa sổ bắt sớm grey failure và chính sách khoá tính năng theo ngân sách.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected — Reliability Pillar</span><span class="lc-sub">Hướng dẫn chính thức về khoảng trống dự phòng N-1, hoạch định dung lượng, rào chắn tự co giãn và kiểm chứng sức chịu tải mùa cao điểm.</span></span>
</a>
<a class="link-card" href="https://www.brendangregg.com/flamegraphs.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Brendan Gregg — Flame Graphs &amp; Differential Flame Graphs</span><span class="lc-sub">Trang tham chiếu chính thức từ người phát minh flame graph (2011), bao gồm lấy mẫu liên tục và biểu đồ vi sai đỏ/xanh giữa hai bản phát hành.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages</span><span class="lc-sub">Nghiên cứu thực tế về kinh tế đơn vị và tối ưu hạ tầng: rút 177 nút Cassandra xuống 72 nút ScyllaDB kèm dịch vụ Rust gom request để cắt mạnh p99 và chi phí.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — 18 November 2025 Outage</span><span class="lc-sub">Postmortem sự cố thật minh hoạ vì sao kiểm tra tự động kích thước/lực lượng, công tắc tắt toàn cục và cổng chống thoái lui ngăn tăng trưởng mất kiểm soát đánh sập hệ thống.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 1200,
        "questions": [
          {
            "question": "(Numbers from Lesson 12.1 Demos 1, 2 & 3 on macOS arm64, Node v26.8.1, open model, single run; cuongthai.com 6 GB VPS headroom lessons.)\nBefore FPTU's 07:00 course-registration peak, you run three real open-model capacity tests on LabFlow:\n- Demo 1 (75% GET / 25% POST, SLO p95 <= 80 ms & Err% < 1.0%, 65% target util):\n  Target 210 -> GoodRPS=205.6, PoolUtil=93.3%, p95=34.0 ms, Err%=0.0% [PASS].\n  Target 240 -> GoodRPS=222.6, PoolUtil=98.9%, p95=86.6 ms, Err%=0.0% [FAIL].\n  Target 270 -> GoodRPS=223.6, PoolUtil=98.9%, p95=223.1 ms, Err%=0.0% [FAIL].\n  => RPS_MAX=223.6 RPS | RPS_SLO=205.6 RPS | RPS_SAFE (65%)=133.7 RPS (1.67x gap).\n- Demo 2 (3-node cluster, 120 RPS/node, cluster=360 RPS, SLO p95 <= 100 ms):\n  Policy A (85%, 306 RPS): 3/3 up p95=34.8 ms, Err=0.0% -> Node 3 down (2/3): p95=158.5 ms, Err=14.3% (61 x HTTP 503) [COLLAPSE].\n  Policy B (60%, 216 RPS): 3/3 up p95=33.3 ms, Err=0.0% -> Node 3 down (2/3): p95=35.6 ms, Err=0.0% (0 x HTTP 503) [PASS].\n- Demo 3 (exact same server & 3-slot DB write gate, SLO p95 <= 80 ms):\n  Mix A (weekday 90% GET cache / 10% POST DB): RPS_SLO=526.5 RPS (p95=59.1 ms).\n  Mix B (07:00 registration 40% GET / 60% POST hot-row): RPS_SLO=159.4 RPS (p95=36.9 ms) -> 3.30x lower!\nA teammate proposes: 'Demo 1 had 0.0% errors at 223.6 RPS so plan around 223.6 RPS; run a 2-node cluster at 70% utilization because the textbook says 60–70%; and use Mix A (526.5 RPS) for our 07:00 forecast because the hardware is identical.'\nWhich capacity-planning judgment is completely accurate?|||(Số đo từ Bài 12.1 Demo 1, 2 & 3 trên macOS arm64, Node v26.8.1, mô hình mở, một lần chạy; bài học headroom VPS 6 GB của cuongthai.com.)\nTrước giờ cao điểm mở đăng ký môn 07:00 ở FPTU, bạn chạy ba phép đo dung lượng mô hình mở trên LabFlow:\n- Demo 1 (75% GET / 25% POST, SLO p95 <= 80 ms & Lỗi < 1,0%, mục tiêu 65%):\n  Target 210 -> GoodRPS=205,6, PoolUtil=93,3%, p95=34,0 ms, Lỗi=0,0% [PASS].\n  Target 240 -> GoodRPS=222,6, PoolUtil=98,9%, p95=86,6 ms, Lỗi=0,0% [FAIL].\n  Target 270 -> GoodRPS=223,6, PoolUtil=98,9%, p95=223,1 ms, Lỗi=0,0% [FAIL].\n  => RPS_MAX=223,6 RPS | RPS_SLO=205,6 RPS | RPS_SAFE (65%)=133,7 RPS (chênh 1,67×).\n- Demo 2 (cụm 3 máy, 120 RPS/máy, tổng 360 RPS, SLO p95 <= 100 ms):\n  Chính sách A (85%, 306 RPS): 3/3 máy p95=34,8 ms, Lỗi=0,0% -> mất Node 3 (2/3): p95=158,5 ms, Lỗi=14,3% (61 × HTTP 503) [SẬP].\n  Chính sách B (60%, 216 RPS): 3/3 máy p95=33,3 ms, Lỗi=0,0% -> mất Node 3 (2/3): p95=35,6 ms, Lỗi=0,0% (0 × HTTP 503) [PASS].\n- Demo 3 (đúng cùng một máy chủ & cổng ghi DB 3 khe, SLO p95 <= 80 ms):\n  Mix A (ngày thường 90% GET cache / 10% POST DB): RPS_SLO=526,5 RPS (p95=59,1 ms).\n  Mix B (đăng ký 07:00: 40% GET / 60% POST dòng nóng): RPS_SLO=159,4 RPS (p95=36,9 ms) -> tụt 3,30×!\nĐồng đội đề xuất: 'Demo 1 có 0,0% lỗi ở 223,6 RPS nên hoạch định theo 223,6 RPS; chạy cụm 2 máy ở mức dùng 70% vì sách khuyên 60–70%; và dùng Mix A (526,5 RPS) để dự báo giờ 07:00 vì phần cứng y hệt nhau.'\nNhận định hoạch định dung lượng nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "Because Target 270 returned 0.0% HTTP errors, 223.6 RPS is a valid RPS_SLO ceiling for launch; a 2-node cluster at 70% safely survives losing 1 node because 30% headroom remains; and Mix A (526.5 RPS) reflects hardware limits regardless of endpoint mix.|||Vì Target 270 trả 0,0% lỗi HTTP, 223,6 RPS là trần RPS_SLO hợp lệ cho ngày mở bán; cụm 2 máy ở mức 70% vẫn sống an toàn khi mất 1 máy vì còn 30% headroom; và Mix A (526,5 RPS) phản ánh trần phần cứng bất kể tỉ lệ endpoint.",
              "Use RPS_SLO (205.6 RPS) directly as the daily operating target with zero safety margin because Policy A passed at 85% while 3/3 nodes were up; and run breakpoint tests on GET /health to remove database variance before forecasting 07:00 peak capacity.|||Dùng thẳng RPS_SLO (205,6 RPS) làm mục tiêu vận hành không cần đệm vì Chính sách A vẫn đậu ở 85% khi đủ 3/3 máy; và chạy breakpoint test trên GET /health để bỏ nhiễu CSDL trước khi dự báo công suất đỉnh 07:00.",
              "Plan from RPS_SAFE (65% of RPS_SLO = 133.7 RPS, not RPS_MAX 223.6 which broke p95 at 223.1 ms); never apply 70% to 2 nodes (losing 1 doubles load to 140% — 60–70% fits N >= 3); and test with peak Mix B (159.4 RPS, 3.30x below Mix A).|||Hoạch định từ RPS_SAFE (65% của RPS_SLO = 133,7 RPS, không lấy RPS_MAX 223,6 đã vỡ p95 ở 223,1 ms); cấm áp 70% lên 2 máy (mất 1 tải lên 140% — 60–70% dành cho N >= 3); và đo bằng Mix B giờ đỉnh (159,4 RPS, tụt 3,30× so với Mix A).",
              "Mix B dropped 3.30x only because Demo 3 ran closed-model concurrency with small pools; adding a read-only Redis cache in front of GET /api/rooms automatically lifts Mix B's hot-row POST write ceiling back to 526.5 RPS without touching the DB gate.|||Mix B tụt 3,30× chỉ vì Demo 3 chạy mô hình đồng thời đóng với pool nhỏ; gắn thêm bộ đệm Redis chỉ đọc trước GET /api/rooms sẽ tự nâng trần ghi POST dòng nóng của Mix B quay lại 526,5 RPS mà không đụng cổng ghi DB."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right (Lesson 12.1 Demos 1, 2 & 3, Sections 1–3): (1) RPS_MAX (223.6 RPS) is NOT usable capacity — at Target 270, p95 exploded to 223.1 ms (violating the 80 ms SLO nearly 3x even with 0.0% HTTP 5xx!). Always extract RPS_SLO (205.6 RPS, p95=34.0 ms) and apply 30–40% headroom (RPS_SAFE at 65% = 133.7 RPS); planning on RPS_MAX overestimates safe capacity by 1.67x; (2) Losing 1 node out of N multiplies per-node load by N/(N-1): for N=3, load multiplies by 1.50x (Demo 2: Policy A 85% x 1.50 = 127.5% -> collapsed with p95=158.5 ms and 14.3% [61 x HTTP 503], whereas Policy B 60% x 1.50 = 90.0% -> survived at 35.6 ms and 0.0% errors). For N=2, N/(N-1) = 2.0x — so 70% x 2 = 140% guarantees collapse! A 2-node N-1 cluster must stay <= 45–50%; (3) Demo 3 proved on the EXACT same server that shifting from weekday Mix A (90% GET / 10% POST -> 526.5 RPS, p95=59.1 ms) to 07:00 registration Mix B (40% GET / 60% POST hot-row -> 159.4 RPS, p95=36.9 ms) cuts real capacity by 3.30x — and caching GET reads does not widen a write-bound DB gate. A is the most tempting trap: mistaking 0% HTTP errors at RPS_MAX for SLO compliance and blindly applying the 60–70% rule of thumb to a 2-node cluster.|||C đúng (Bài 12.1 Demo 1, 2 & 3, Mục 1–3): (1) RPS_MAX (223,6 RPS) KHÔNG phải công suất dùng được — ở Target 270, p95 vọt lên 223,1 ms (vỡ SLO 80 ms gần 3 lần dù lỗi 5xx bằng 0,0%!). Luôn rút RPS_SLO (205,6 RPS, p95=34,0 ms) rồi chừa 30–40% khoảng trống (RPS_SAFE 65% = 133,7 RPS); hoạch định theo RPS_MAX thổi phồng công suất an toàn tới 1,67×; (2) Mất 1 trong N máy sẽ nhân tải mỗi máy còn lại lên N/(N-1): với N=3 là 1,50× (Demo 2: Chính sách A 85% × 1,50 = 127,5% -> sập ở p95=158,5 ms và 14,3% [61 × HTTP 503], còn Chính sách B 60% × 1,50 = 90,0% -> sống vững ở 35,6 ms và 0,0% lỗi). Với N=2, hệ số là 2,0× — nên 70% × 2 = 140% chắc chắn sập! Cụm 2 máy N-1 phải giữ <= 45–50%; (3) Demo 3 chứng minh trên ĐÚNG một máy chủ rằng đổi từ Mix A ngày thường (90% GET / 10% POST -> 526,5 RPS, p95=59,1 ms) sang Mix B 07:00 (40% GET / 60% POST dòng nóng -> 159,4 RPS, p95=36,9 ms) làm tụt công suất 3,30× — và cache GET không nới nổi cổng ghi DB. A là bẫy hấp dẫn nhất: nhầm 0% lỗi HTTP ở RPS_MAX là đạt SLO và áp máy móc con số 60–70% lên cụm 2 máy."
          },
          {
            "question": "(Numbers from Lesson 12.1 Demo 4 & Lesson 12.2 Demo 1 on macOS arm64, Node v26.8.1, open model, single run.)\nYou combine LabFlow's multi-tier growth forecast with unit-cost measurements for management:\n- Lesson 12.1 Demo 4 (M0 NormalPeak=55 RPS, Reg07:00=3x with 55% writes, Growth=+12%/mo compound, Lead time=2 mo):\n  Plan A (Baseline): App (3 nodes, N-1=2) Safe=356 RPS (Runway=6.8 mo) | DB Primary Safe (65%)=143.0 write-RPS (Runway=4.0 mo) -> System Safe Runway=4.0 mo, Trigger=Month 2.0.\n  Plan B (+60% DB write tuning): DB Primary Safe=228.8 write-RPS (Runway=8.2 mo) | App Tier (N-1) unchanged=6.8 mo -> System Safe Runway=6.8 mo (bottleneck shifted to App N-1!), Trigger=Month 4.8 (+2.8 mo system gain).\n- Lesson 12.2 Demo 1 (open arrival rate, SLO p95 <= 50 ms, VPS $24/mo, Cloud $0.09/hr/node, Peak/Avg=4x):\n  350 RPS -> p95=19.89 ms [PASS] | 420 RPS -> Achieved 367.4 RPS, p95=445.37 ms [FAIL] | 480 RPS -> Achieved 382.0 RPS, p95=608.21 ms [FAIL].\n  => RPS_SLO=350 -> RPS_SAFE (65%)=227.5 -> Monthly Avg (Peak/Avg=4x)=56.9 RPS (~147.4M req/mo).\n  Cost table: (1) VPS @ 100% SLO ceiling (illusion)=$0.000026/1k req ($0.0265/1M); (3) VPS @ real traffic (65% + 4x Peak/Avg)=$0.000163/1k req ($0.1628/1M — 6.15x higher!); (4) Cloud 4 nodes FIXED 24/7=$259.20/mo ($0.4396/1M); (5) Cloud AUTOSCALE avg 1.4 nodes=$90.72/mo ($0.1538/1M).\nA teammate tells the CTO: 'After Plan B, our system runway is now 8.2 months so we can wait until Month 8 to buy servers; and because a $24 VPS handles 350 RPS, budget our real unit cost at $0.000026 per 1,000 requests.'\nWhich financial and capacity conclusion is completely accurate?|||(Số đo từ Bài 12.1 Demo 4 & Bài 12.2 Demo 1 trên macOS arm64, Node v26.8.1, mô hình mở, một lần chạy.)\nBạn ghép bảng dự báo tăng trưởng đa tầng của LabFlow với phép đo đơn giá cho ban giám đốc:\n- Bài 12.1 Demo 4 (M0 Đỉnh thường=55 RPS, Đăng ký 07:00=3× gồm 55% ghi, Tăng trưởng kép=+12%/tháng, Lead time=2 tháng):\n  Plan A (Mốc cũ): App (3 node, N-1=2) Safe=356 RPS (Đường băng=6,8 tháng) | DB Primary Safe (65%)=143,0 write-RPS (Đường băng=4,0 tháng) -> Đường băng toàn hệ=4,0 tháng, Mốc kích hoạt=Tháng 2,0.\n  Plan B (Tối ưu ghi DB +60%): DB Primary Safe=228,8 write-RPS (Đường băng=8,2 tháng) | App Tier (N-1) giữ nguyên=6,8 tháng -> Đường băng toàn hệ=6,8 tháng (nút thắt dịch sang App N-1!), Mốc kích hoạt=Tháng 4,8 (lời ròng +2,8 tháng).\n- Bài 12.2 Demo 1 (mô hình mở, SLO p95 <= 50 ms, VPS $24/tháng, Cloud $0,09/giờ/node, Đỉnh/TB=4×):\n  350 RPS -> p95=19,89 ms [ĐẠT] | 420 RPS -> đạt 367,4 RPS, p95=445,37 ms [KHÔNG ĐẠT] | 480 RPS -> đạt 382,0 RPS, p95=608,21 ms [KHÔNG ĐẠT].\n  => RPS_SLO=350 -> RPS_SAFE (65%)=227,5 -> TB tháng thực tế (Đỉnh/TB=4×)=56,9 RPS (~147,4 triệu req/tháng).\n  Bảng giá: (1) VPS @ trần SLO 100% (ảo giác)=$0,000026/1k req ($0,0265/1M); (3) VPS @ tải thật (65% + Đỉnh/TB 4×)=$0,000163/1k req ($0,1628/1M — đắt hơn 6,15×!); (4) Cloud 4 node CỐ ĐỊNH 24/7=$259,20/tháng ($0,4396/1M); (5) Cloud AUTOSCALE TB 1,4 node=$90,72/tháng ($0,1538/1M).\nĐồng đội báo cáo CTO: 'Sau Plan B đường băng cả hệ thống đã là 8,2 tháng nên cứ đợi tới Tháng 8 mới mua thêm máy; và vì VPS $24 chịu được 350 RPS nên lập ngân sách theo đơn giá $0,000026 mỗi 1.000 request.'\nKết luận dung lượng và tài chính nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "Runway is bounded by the TIGHTEST tier: Plan B shifts the limit from DB (8.2 mo) to App N-1 (6.8 mo), so start at Trigger Month 4.8 (6.8 - 2 mo lead); real unit cost ($0.000163/1k) is 6.15x the 100% SLO illusion ($0.000026) due to 35% headroom and 4x Peak/Avg.|||Đường băng bị chặn bởi tầng HẸP NHẤT: Plan B dịch nút thắt từ DB (8,2 tháng) sang App N-1 (6,8 tháng), nên bắt đầu ở Tháng 4,8 (6,8 - 2 tháng lead); đơn giá thật ($0,000163/1k) đắt 6,15× ảo giác 100% SLO ($0,000026) do 35% headroom và Đỉnh/TB 4×.",
              "System runway equals the average across tiers ((8.2 + 6.8)/2 = 7.5 mo), so starting server procurement at Month 7 leaves a comfortable buffer; and switching to Cloud 4 fixed nodes 24/7 ($259.20/mo) eliminates the 6.15x unit-cost gap automatically.|||Đường băng hệ thống bằng trung bình các tầng ((8,2 + 6,8)/2 = 7,5 tháng) nên bắt đầu mua máy ở Tháng 7 vẫn dư thời gian; và chuyển sang Cloud 4 node cố định 24/7 ($259,20/tháng) sẽ tự động triệt tiêu mức chênh đơn giá 6,15×.",
              "Compound growth at +12%/mo adds a flat 12% of M0 each month (linear scaling), so DB runway extends past 12 months without tuning; and real unit cost should be priced from 480 RPS (the highest attempted target) to maximize server utilization.|||Tăng trưởng kép +12%/tháng chỉ cộng đều 12% của M0 mỗi tháng (tăng tuyến tính), nên đường băng DB tự kéo quá 12 tháng không cần chỉnh; và đơn giá thật nên tính từ mốc 480 RPS (tải thử cao nhất) để tối đa hoá mức dùng máy chủ.",
              "Cloud autoscale averaging 1.4 nodes ($90.72/mo, $0.1538/1M) costs more per request than Cloud 4 fixed nodes ($259.20/mo, $0.4396/1M); and because Plan B tuned DB writes +60%, App N-1 failover runway automatically expands from 6.8 to 8.2 months too.|||Cloud autoscale trung bình 1,4 node ($90,72/tháng, $0,1538/1M) đắt hơn trên mỗi request so với Cloud 4 node cố định ($259,20/tháng, $0,4396/1M); và vì Plan B tối ưu ghi DB +60%, đường băng App N-1 cũng tự mở rộng từ 6,8 lên 8,2 tháng."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right (Lesson 12.1 Demo 4 & Lesson 12.2 Demo 1): (1) A multi-tier system's safe runway is always min(tier runways) — never the max or average! Optimizing PostgreSQL writes +60% extended DB runway from 4.0 to 8.2 months (+4.1 mo), which shifted the limiting bottleneck to the App Tier N-1 failover ceiling at 6.8 months (buying +2.8 mo system-wide). Because provisioning, migrating, and load-testing require a 2-month lead time, you MUST start by Trigger Month = 6.8 - 2.0 = 4.8 (waiting until Month 8 guarantees breaching SLOs at peak!); (2) Compound growth follows (1 + g)^m, NOT linear addition; (3) Lesson 12.2 Demo 1 proved why pricing from a 10-second 100% SLO benchmark ($0.000026/1k req) is a 6.15x financial illusion: you pay server rent 24/7 across off-peak valleys (Peak/Avg = 4x) and keep 35% safety headroom (RPS_SAFE = 227.5 -> monthly avg 56.9 RPS, ~147.4M req/mo), making real unit cost $0.000163/1k req ($0.1628/1M) — and showing why Cloud autoscale ($90.72/mo, $0.1538/1M) beat 4 fixed cloud nodes 24/7 ($259.20/mo, $0.4396/1M) by nearly 3x on bursty workloads. B is the most tempting trap: averaging tier runways (ignoring the weakest link) and overlooking that fixed 4-node cloud hosting actually amplifies idle-valley waste ($0.4396/1M).|||A đúng (Bài 12.1 Demo 4 & Bài 12.2 Demo 1): (1) Đường băng an toàn của hệ thống nhiều tầng luôn là min(đường băng từng tầng) — không bao giờ là max hay trung bình! Tối ưu ghi PostgreSQL +60% kéo đường băng DB từ 4,0 lên 8,2 tháng (+4,1 tháng), làm nút thắt giới hạn dịch chuyển sang trần dự phòng N-1 của tầng App ở 6,8 tháng (lời ròng +2,8 tháng toàn hệ thống). Vì chuẩn bị máy, di trú và load test mất 2 tháng lead time, bạn BẮT BUỘC khởi động từ Mốc kích hoạt = 6,8 - 2,0 = Tháng 4,8 (đợi tới Tháng 8 chắc chắn vỡ SLO!); (2) Tăng trưởng kép đi theo hàm mũ (1 + g)^m chứ không cộng tuyến tính; (3) Bài 12.2 Demo 1 chứng minh vì sao báo giá từ benchmark 100% trần SLO ($0,000026/1k req) là ảo giác tài chính lệch 6,15×: bạn trả tiền thuê máy suốt 24/7 qua cả giờ vắng (Đỉnh/TB = 4×) và giữ 35% headroom (RPS_SAFE = 227,5 -> TB tháng 56,9 RPS, ~147,4 triệu req/tháng), đưa đơn giá thật lên $0,000163/1k req ($0,1628/1M) — đồng thời cho thấy Cloud autoscale ($90,72/tháng, $0,1538/1M) rẻ gần gấp 3 so với 4 node cloud cố định 24/7 ($259,20/tháng, $0,4396/1M) khi tải lên xuống mạnh. B là bẫy hấp dẫn nhất: lấy trung bình cộng đường băng các tầng (bỏ quên mắt xích yếu nhất) và quên rằng 4 node cố định còn phình thêm lãng phí giờ vắng ($0,4396/1M)."
          },
          {
            "question": "(Numbers from Lesson 12.2 Demos 2, 3 & 4 on macOS arm64, Node v26.8.1, single run; AWS us-east-1 07/12/2021 & Discord 06/03/2023 case studies.)\nYou evaluate scaling and engineering-ROI choices for LabFlow:\n- Demo 2 (node:cluster 1 -> 2 -> 4 workers, $24/mo/worker):\n  Part A (stateless CPU /api/schedule/score): 1w=553.3 RPS -> 4w=2,160.8 RPS (3.91x speedup, 98% eff, cost/1M flat $0.01673 -> $0.01714).\n  Part B (shared 4 ms DB write lock /api/bookings/confirm): 1w=229.3 RPS -> 4w=231.3 RPS (1.01x speedup, 25% eff, cost/1M jumps 3.97x from $0.04037 -> $0.16011!).\n- Demo 3 (Code vs Hardware ROI, 8h engineering = $280):\n  1w old O(N*M) code=790.9 RPS ($24/mo) | 4w old code=4,326.1 RPS ($96/mo) | 1w Map O(1)+Buffer=42,267.4 RPS (53.4x faster, $24/mo).\n  Payback table: 100–500 RPS -> $0/mo saved (Not needed) | 1,500 RPS -> 5.8 mo | 4,000 RPS -> 1.7 mo | 12,000 RPS -> 0.5 mo.\n- Demo 4 (HPA simulation, 45 RPS/pod, 15s sync, 07:00 wave 25->215 RPS & 900 RPS bot storm):\n  1. Naive HPA (CPU 85%, cold 45s, stabDown 0s): ScaleUp/Down=5/4 (flapping!), SLO breach=149s, Dropped=21.18%.\n  2. Tuned HPA (CPU 65%, cold 20s, stabDown 90s): ScaleUp/Down=3/0, SLO breach=45s, Dropped=8.63%.\n  3. Pre-scale (min=7 @ t=10s) + HPA: ScaleUp/Down=2/0, SLO breach=0s, Dropped=0.00%.\n  4. Bot 900 RPS without cap (maxReplicas=100): Peak=31 pods, 95.5 pod-min vs 5. Hard cap (maxReplicas=8): Peak=8 pods, 34.4 pod-min (2.8x less wallet burn).\nA teammate wants to: (a) scale Part B horizontally 1 -> 4 workers to cure the 4 ms DB write lock; (b) spend $280 refactoring an endpoint serving 100 RPS; and (c) rely on Naive HPA (85%, stabDown 0s, maxReplicas=100) for 07:00 registration and DDoS defense.\nWhich engineering recommendation is completely accurate?|||(Số đo từ Bài 12.2 Demo 2, 3 & 4 trên macOS arm64, Node v26.8.1, một lần chạy; dẫn chứng AWS us-east-1 07/12/2021 & Discord 06/03/2023.)\nBạn đánh giá các lựa chọn mở rộng và hoàn vốn ROI cho LabFlow:\n- Demo 2 (node:cluster 1 -> 2 -> 4 worker, $24/tháng/worker):\n  Phần A (CPU không trạng thái /api/schedule/score): 1w=553,3 RPS -> 4w=2.160,8 RPS (nhanh 3,91×, hiệu suất 98%, giá/1M đi ngang $0,01673 -> $0,01714).\n  Phần B (dính khoá ghi DB 4 ms /api/bookings/confirm): 1w=229,3 RPS -> 4w=231,3 RPS (nhanh 1,01×, hiệu suất 25%, giá/1M đội 3,97× từ $0,04037 -> $0,16011!).\n- Demo 3 (Hoàn vốn sửa code vs mua máy, 8 giờ công = $280):\n  1w code cũ O(N×M)=790,9 RPS ($24/tháng) | 4w code cũ=4.326,1 RPS ($96/tháng) | 1w Map O(1)+Buffer=42.267,4 RPS (nhanh 53,4×, $24/tháng).\n  Bảng hoàn vốn: 100–500 RPS -> tiết kiệm $0/tháng (Không cần) | 1.500 RPS -> 5,8 tháng | 4.000 RPS -> 1,7 tháng | 12.000 RPS -> 0,5 tháng.\n- Demo 4 (Mô phỏng HPA, 45 RPS/pod, nhịp 15s, sóng 07:00 25->215 RPS & bão bot 900 RPS):\n  1. HPA ngây thơ (CPU 85%, cold 45s, stabDown 0s): Lên/Xuống=5/4 (giật cục!), Hỏng SLO=149s, Rớt=21,18%.\n  2. HPA tinh chỉnh (CPU 65%, cold 20s, stabDown 90s): Lên/Xuống=3/0, Hỏng SLO=45s, Rớt=8,63%.\n  3. Pre-scale trước giờ G (min=7 @ t=10s) + HPA: Lên/Xuống=2/0, Hỏng SLO=0s, Rớt=0,00%.\n  4. Bot 900 RPS quên trần (maxReplicas=100): Đỉnh=31 pod, 95,5 pod-phút vs 5. Trần cứng (maxReplicas=8): Đỉnh=8 pod, 34,4 pod-phút (giảm 2,8× đốt ví).\nĐồng đội muốn: (a) scale ngang Phần B từ 1 -> 4 worker để chữa khoá ghi DB 4 ms; (b) chi $280 tối ưu một endpoint chỉ chạy 100 RPS; và (c) tin HPA ngây thơ (85%, stabDown 0s, maxReplicas=100) cho cả 07:00 mở đăng ký lẫn chống DDoS.\nKhuyến nghị kỹ thuật nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "Horizontal scaling cures the 4 ms DB write lock in Part B as soon as you raise connection_limit proportionally across all 4 workers; spend $280 on the 100 RPS endpoint immediately for 53.4x speedup; and keep maxReplicas=100 so Kubernetes absorbs the 900 RPS bot storm cleanly.|||Scale ngang chữa khoá ghi DB 4 ms ở Phần B ngay khi tăng connection_limit tỉ lệ thuận trên cả 4 worker; chi $280 sửa ngay endpoint 100 RPS để lấy tốc độ 53,4×; và giữ maxReplicas=100 để Kubernetes hấp thụ gọn bão bot 900 RPS.",
              "Vertical scaling always beats horizontal scaling for stateless CPU routes like Part A; tuned reactive HPA (CPU 65%, stabDown 90s) already hits 0.00% dropped requests on the sudden 07:00 surge without pre-scaling; and setting stabilizationWindowSeconds=0 saves money without flapping.|||Scale dọc luôn thắng scale ngang cho route CPU không trạng thái như Phần A; HPA phản ứng tinh chỉnh (CPU 65%, stabDown 90s) đã đạt 0,00% rớt ở cú nhảy 07:00 mà không cần pre-scale; và đặt stabilizationWindowSeconds=0 tiết kiệm tiền không gây giật cục.",
              "Always optimize code regardless of load because 1 optimized node costs $24/mo even at 100 RPS; keep HPA at CPU 85% so pods stay tightly packed during surges; and disable edge rate limiting once maxReplicas=8 is set because capping pods alone blocks bot traffic from reaching the DB.|||Luôn tối ưu code bất kể tải vì 1 node tối ưu chỉ tốn $24/tháng kể cả ở 100 RPS; giữ HPA ở CPU 85% để tận dụng hết pod lúc cao điểm; và tắt chặn tốc độ ở biên khi đã đặt maxReplicas=8 vì khoá trần pod là đủ chặn bot đánh vào CSDL.",
              "Fix the shared DB lock before scaling workers (Amdahl capped Part B at 1.01x while inflating unit cost 3.97x); skip refactoring at 100–500 RPS and invest where ROI pays back (4k–12k RPS); and pair pre-scaling + tuned HPA (0.00% drop) with a hard maxReplicas cap + edge limits against EDoS (2.8x less burn).|||Sửa khoá DB chung trước khi scale ngang worker (Amdahl ghìm Phần B ở 1,01× nhưng đội giá 3,97×); bỏ qua sửa sớm ở 100–500 RPS và chỉ làm nơi hoàn vốn nhanh (4k–12k RPS); và ghép pre-scale + HPA (rớt 0,00%) kèm trần cứng maxReplicas + chặn biên chống EDoS (giảm 2,8×)."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right (Lesson 12.2 Demos 2, 3 & 4, Sections 2–5): (1) By Amdahl's Law, horizontal scaling shines on stateless CPU work (Part A: 3.91x speedup, 98% efficiency, flat unit cost) but FAILS when a shared serial lock sits downstream (Part B 4 ms DB lock: 4 workers yielded only 1.01x RPS, 25% efficiency, and inflated cost/req 3.97x — plus multiplying replicas x connection pool risks exhausting PostgreSQL max_connections!). Fix the DB/architecture first (as Discord did moving 177 Cassandra -> 72 ScyllaDB + Rust); (2) Optimization must pass an engineering ROI test: at 100–500 RPS, 1 node ($24/mo) already suffices so spending $280 saves $0/mo, whereas at 4,000–12,000 RPS it pays back in 0.5–1.7 months; (3) Reactive HPA cannot outrun sudden step spikes because of sync lag + container cold start (Naive HPA flapped 5/4 and dropped 21.18%; even Tuned HPA still dropped 8.63%) — known events like 07:00 registration require scheduled pre-scaling (0.00% dropped!), stabilizationWindowSeconds stops flapping, and a hard maxReplicas cap + edge WAF/rate limiting prevents EDoS / Denial-of-Wallet attacks (cutting bot pod-minutes 2.8x; also note AWS us-east-1 07/12/2021 showed uncontrolled autoscaling cascades). B is the most tempting trap: believing tuned reactive HPA alone achieves 0.00% drop on sudden spikes without pre-scaling.|||D đúng (Bài 12.2 Demo 2, 3 & 4, Mục 2–5): (1) Theo Định luật Amdahl, scale ngang toả sáng ở việc CPU không trạng thái (Phần A: tăng tốc 3,91×, hiệu suất 98%, đơn giá đi ngang) nhưng THẤT BẠI khi dính khoá tuần tự dùng chung phía sau (Phần B khoá ghi DB 4 ms: 4 worker chỉ lên 1,01× RPS, hiệu suất 25%, đơn giá đội 3,97× — và nhân replica × cỡ pool còn làm vỡ max_connections PostgreSQL!). Phải sửa CSDL/kiến trúc trước (như Discord rút 177 Cassandra -> 72 ScyllaDB + Rust); (2) Tối ưu phải qua bài toán hoàn vốn ROI: ở 100–500 RPS, 1 node ($24/tháng) đã dư nên chi $280 tiết kiệm $0/tháng, còn ở 4.000–12.000 RPS thì hoàn vốn chỉ sau 0,5–1,7 tháng; (3) HPA phản ứng không thể chạy nhanh hơn cú dựng đứng do trễ đồng bộ + khởi động nguội (HPA ngây thơ giật cục 5/4 và rớt 21,18%; kể cả HPA tinh chỉnh vẫn rớt 8,63%) — sự kiện biết trước như 07:00 bắt buộc pre-scale trước giờ G (rớt 0,00%!), stabilizationWindowSeconds trị flapping, và trần cứng maxReplicas + chặn biên WAF/rate limit chống tấn công đốt ví EDoS (giảm 2,8× pod-phút; nhớ thêm vụ AWS us-east-1 07/12/2021 về hệ luỵ tự co giãn mất kiểm soát). B là bẫy hấp dẫn nhất: tưởng chỉ cần tinh chỉnh HPA phản ứng là đủ đạt 0,00% rớt ở cú nhảy dựng đứng mà không cần pre-scale."
          },
          {
            "question": "(Numbers from Lesson 12.3 Demos 1 & 2 on macOS arm64, Node v26.8.1 & OpenJDK 21.0.9, single run.)\nYou audit LabFlow's microbenchmarks and CI comparison setup:\n- Demo 1 (Microbenchmark pitfalls on Node V8 & OpenJDK 21 HotSpot C2):\n  V8 Cold vs Warm JIT: cold call #1=255.2 us vs warmed median=20.5 us (12.42x cold penalty).\n  Coarse clock: Date.now() reported 0 ms on 20/20 calls while process.hrtime.bigint() measured 19.6 us.\n  Proper harness (warm-up 150 ms, 35x30 batches, XOR sink): Array.includes O(N*M)=436.8 us vs Set O(N+M)=24.0 us (18.19x faster, RME +-0.70%–2.25%).\n  OpenJDK 21 C2: warm-up sped up 3.03x (3.503 -> 1.155 ms); deadLoop (no Blackhole/sink)=0.0005 ms vs liveLoop (volatile blackhole)=1.1327 ms -> 2,265.3x FAKE speedup from Dead Code Elimination (DCE)!\n- Demo 2 (HTTP server 127.0.0.1:19741 under 12 CPU worker_threads noisy neighbor, gate delta > +15%):\n  Yesterday quiet-runner saved baseline (/api/rooms/main): p50=0.153 ms, p95=0.216 ms.\n  Exp 1 — Unpaired (pr-clean on noisy runner vs yesterday's baseline): p50=0.182 ms (+19.1%), p95=0.515 ms (+138.2%) -> FAIL (FALSE FAIL!).\n  Exp 2 — Paired Interleaved A-B-B-A on the SAME noisy runner (20 pairs x 6 req):\n    Case A (main vs pr-clean): paired_median_delta=-4.4% -> PASS.\n    Case B (main vs pr-regressed): paired_median_delta=+210.9%, 20/20 pairs > +15% -> FAIL (REGRESSION).\nA developer measures a new Java/Node helper with Date.now() on a single cold call without a Blackhole/sink, claims '2,000x faster!', and sets up GitHub Actions to run the PR benchmark alone and compare it against a baseline JSON saved yesterday (or switches branches via plain git checkout in one directory).\nWhich critique and fix are completely accurate?|||(Số đo từ Bài 12.3 Demo 1 & 2 trên macOS arm64, Node v26.8.1 & OpenJDK 21.0.9, một lần chạy.)\nBạn kiểm toán các microbenchmark và cách so sánh trên CI của LabFlow:\n- Demo 1 (Cạm bẫy microbenchmark trên Node V8 & OpenJDK 21 HotSpot C2):\n  V8 Cold vs Warm JIT: lần gọi nguội #1=255,2 µs vs trung vị ấm=20,5 µs (chậm nguội 12,42×).\n  Đồng hồ thô: Date.now() báo 0 ms trên 20/20 lượt gọi trong khi process.hrtime.bigint() đo được 19,6 µs.\n  Harness chuẩn (warm-up 150 ms, 35×30 lô, biến sink XOR): Array.includes O(N×M)=436,8 µs vs Set O(N+M)=24,0 µs (nhanh 18,19×, RME ±0,70%–2,25%).\n  OpenJDK 21 C2: warm-up nhanh lên 3,03× (3,503 -> 1,155 ms); deadLoop (thiếu Blackhole/sink)=0,0005 ms vs liveLoop (volatile blackhole)=1,1327 ms -> tốc độ ẢO 2.265,3× do Dead Code Elimination (DCE)!\n- Demo 2 (Server HTTP 127.0.0.1:19741 dưới 12 CPU worker_threads gây nhiễu, ngưỡng > +15%):\n  Mốc lưu hôm qua trên runner yên tĩnh (/api/rooms/main): p50=0,153 ms, p95=0,216 ms.\n  TN 1 — Unpaired (pr-clean trên runner nhiễu so với mốc hôm qua): p50=0,182 ms (+19,1%), p95=0,515 ms (+138,2%) -> FAIL (BÁO ĐỘNG GIẢ!).\n  TN 2 — Chạy cặp xen kẽ A-B-B-A trên CÙNG runner nhiễu đó (20 cặp × 6 req):\n    Ca A (main vs pr-clean): paired_median_delta=-4,4% -> PASS.\n    Ca B (main vs pr-regressed): paired_median_delta=+210,9%, 20/20 cặp > +15% -> FAIL (THOÁI LUI).\nMột lập trình viên đo hàm Java/Node mới bằng Date.now() trên 1 lần gọi nguội không có Blackhole/sink, tuyên bố 'nhanh gấp 2.000 lần!', rồi cấu hình GitHub Actions chạy riêng PR và so với tệp mốc JSON lưu hôm qua (hoặc đổi nhánh bằng git checkout trong cùng một thư mục).\nPhân tích lỗi và cách sửa nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "OpenJDK C2's 2,265.3x speedup in deadLoop proves JIT will delete the loop in production too, so Blackhole is unnecessary; Date.now() is accurate for sub-millisecond functions once you run 20 calls; and comparing PR against yesterday's quiet JSON gives lower variance than running both on one noisy runner.|||Tốc độ 2.265,3× của OpenJDK C2 ở deadLoop chứng minh JIT cũng xoá vòng lặp ngoài production nên không cần Blackhole; Date.now() đủ chuẩn cho hàm dưới mili-giây miễn chạy 20 lượt; và so PR với JSON yên tĩnh hôm qua ít nhiễu hơn chạy chung trên runner nhiễu.",
              "Warm up JIT (V8 12.42x, C2 3.03x), use monotonic high-res clocks + batching (never Date.now() reading 0 ms 20/20 times), and consume outputs via sink/Blackhole (preventing 2,265.3x fake DCE); in CI, run Paired A-B-B-A across two git worktree folders so runner noise cancels (-4.4% PASS vs +138.2% FALSE FAIL).|||Làm nóng JIT (V8 12,42×, C2 3,03×), dùng đồng hồ đơn điệu độ phân giải cao + gom lô (không dùng Date.now() báo 0 ms 20/20 lần) và tiêu thụ kết quả qua sink/Blackhole (chặn DCE ảo 2.265,3×); trên CI chạy cặp A-B-B-A ở 2 thư mục git worktree để triệt nhiễu (-4,4% PASS vs +138,2% FALSE FAIL).",
              "Skip JIT warm-up because cold call #1 (255.2 us) best reflects long-running servers; run all 120 main requests first and then all 120 PR requests sequentially (A...A then B...B) to cancel runner drift identically to A-B-B-A; and an 18.19x helper speedup guarantees an 18.19x end-to-end API speedup.|||Bỏ qua làm nóng JIT vì lần gọi nguội #1 (255,2 µs) phản ánh đúng nhất server chạy lâu dài; chạy hết 120 request main rồi mới chạy 120 request PR (A...A rồi B...B) sẽ triệt nhiễu y hệt A-B-B-A; và hàm phụ nhanh 18,19× đảm bảo toàn bộ API cũng nhanh 18,19×.",
              "In-place git checkout between main and PR in a single directory automatically rebuilds clean node_modules and dist/ with zero artifact contamination; and on noisy shared GitHub runners, raising the Unpaired gate from +15% to +150% beats Paired A-B-B-A because it saves 50% CI minutes while keeping accuracy.|||Chạy git checkout tại chỗ qua lại giữa main và PR trong cùng thư mục tự làm sạch node_modules và dist/ không bị lẫn; và trên runner GitHub nhiễu, nới ngưỡng Unpaired từ +15% lên +150% tốt hơn chạy cặp A-B-B-A vì tiết kiệm 50% phút CI mà vẫn chính xác."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right (Lesson 12.3 Demos 1 & 2, Sections 1 & 2): (1) Valid microbenchmarks (tinybench on Node.js, OpenJDK JMH on Java) MUST warm up JIT (V8 had a 12.42x cold penalty, HotSpot C2 sped up 3.03x), use monotonic nanosecond timers + batching (Date.now() has 1 ms granularity and reported 0 ms on 20/20 calls while hrtime.bigint() measured 19.6 us), vary inputs, and feed results into a sink / JMH Blackhole — otherwise HotSpot C2 Dead Code Elimination deletes the unconsumed loop and reports a 2,265.3x fake speedup! And never confuse an 18.19x helper win with an 18.19x end-to-end API win (Amdahl's Law); (2) Shared CI runners suffer unpredictable noisy-neighbor CPU contention: Demo 2 Exp 1 compared a clean PR on a noisy runner against yesterday's quiet JSON baseline and got FALSE FAIL (+19.1% p50, +138.2% p95). Running Paired Interleaved A-B-B-A on the SAME runner in the same second cancels shared CPU jitter (pr-clean = -4.4% PASS, pr-regressed = +210.9% across 20/20 pairs -> FAIL). Using two separate git worktree folders prevents in-place git checkout from leaving stale compiled dist/ or mismatched node_modules artifacts behind. C is the most tempting trap: thinking sequential A...A then B...B cancels time-varying runner noise as well as interleaved A-B-B-A and forgetting Amdahl's Law.|||B đúng (Bài 12.3 Demo 1 & 2, Mục 1 & 2): (1) Microbenchmark chuẩn (tinybench trên Node.js, OpenJDK JMH trên Java) BẮT BUỘC làm nóng JIT (V8 nguội chậm 12,42×, HotSpot C2 nhanh lên 3,03×), dùng đồng hồ đơn điệu nano-giây + gom lô (Date.now() độ phân giải 1 ms báo 0 ms trên 20/20 lượt trong khi hrtime.bigint() đo 19,6 µs), thay đổi dữ liệu đầu vào và đổ kết quả vào biến sink / JMH Blackhole — nếu không HotSpot C2 DCE xoá sạch vòng lặp không dùng và tạo tốc độ ảo 2.265,3×! Và đừng nhầm hàm phụ nhanh 18,19× với toàn bộ API nhanh 18,19× (Định luật Amdahl); (2) Runner CI dùng chung luôn nhiễu do hàng xóm tranh CPU: Demo 2 TN 1 so PR sạch trên runner nhiễu với mốc JSON yên tĩnh hôm qua đã báo động giả (+19,1% p50, +138,2% p95). Chạy cặp xen kẽ A-B-B-A trên CÙNG runner trong cùng một giây triệt tiêu nhiễu chung (pr-clean = -4,4% PASS, pr-regressed = +210,9% trên 20/20 cặp -> FAIL). Dùng hai thư mục git worktree riêng tránh việc git checkout tại chỗ để sót tệp build dist/ hay node_modules cũ. C là bẫy hấp dẫn nhất: tưởng chạy tuần tự A...A rồi B...B khử nhiễu theo thời gian tốt bằng xen kẽ A-B-B-A và quên Định luật Amdahl."
          },
          {
            "question": "(Numbers from Lesson 12.3 Demos 3 & 4 on macOS arm64, Node v26.8.1, single run; cuongthai.com 23/09/2026 SHA incident & Fork PR security.)\nYou design the statistical pass/fail gate and commit-history pipeline for LabFlow's CI benchmarks:\n- Demo 3 Part A (30 samples each; Dual Gate = median_delta > +10% AND Bootstrap 95% CI_low > +5% AND Mann-Whitney p < 0.01):\n  Baseline: mean=347.9 us, median=344.3 us (CV=3.4%).\n  Case 1 (+2% drift): median=+1.1%, CI95=[-1.6%, +2.6%], p=0.228 -> Naive PASS | DualGate PASS.\n  Case 2 (same code + 2 GC spikes 8x): mean=507.4 us (+45.8%), median=343.6 us (-0.2%), CI95=[-3.4%, +2.1%], p=0.589 -> Naive FAIL (FALSE FAIL!) | DualGate PASS.\n  Case 3 (+35% real regression): mean=+24.7%, median=+24.8%, CI95=[+21.2%, +27.8%], p=3.04e-11 -> Naive FAIL | DualGate FAIL (BLOCK PR).\n- Demo 3 Part B (Death by a Thousand Cuts: 10 PRs, each +5% work; gates: step_vs_prev <= +15%, cumulative_vs_release_anchor <= +20%):\n  Step-only gate let 10/10 PRs pass (PR #09 drifted to +65.5%, PR #10 +61.9%), while Release Anchor blocked PR #03 (+21.6%) immediately!\n- Demo 4 (bench-history.jsonl: 8 commits, 2,890 bytes, suite labflow.searchAvailableRooms):\n  Automated binary search (git bisect) between c1a0001 (GOOD, 19 us) and c7g0007 (BAD, 333.8 us) pinpointed culprit c5e0005 (328.5 us, +1625.4% vs anchor — 'dropped Set!') in just 2 steps.\nA teammate suggests: 'Simplify CI to a single Naive mean > +10% rule against the previous PR (or just Mann-Whitney p < 0.05 alone), push HEAD without pinning COMMIT_SHA, and let external Fork PRs run pull_request_target benchmarks with write access to gh-pages.'\nWhich CI architecture decision is completely accurate?|||(Số đo từ Bài 12.3 Demo 3 & 4 trên macOS arm64, Node v26.8.1, một lần chạy; sự cố lệch SHA 23/09/2026 của cuongthai.com & bảo mật Fork PR.)\nBạn thiết kế cổng thống kê đạt/không đạt và ống lưu lịch sử theo commit cho benchmark CI của LabFlow:\n- Demo 3 Phần A (30 mẫu/ca; Dual Gate = median_delta > +10% VÀ Bootstrap 95% CI_low > +5% VÀ Mann-Whitney p < 0,01):\n  Mốc chuẩn: mean=347,9 µs, median=344,3 µs (CV=3,4%).\n  Ca 1 (+2% nhiễu nhỏ): median=+1,1%, CI95=[-1,6%, +2,6%], p=0,228 -> Ngây thơ PASS | DualGate PASS.\n  Ca 2 (y hệt code + 2 cú GC 8×): mean=507,4 µs (+45,8%), median=343,6 µs (-0,2%), CI95=[-3,4%, +2,1%], p=0,589 -> Ngây thơ FAIL (BÁO ĐỘNG GIẢ!) | DualGate PASS.\n  Ca 3 (+35% thoái lui thật): mean=+24,7%, median=+24,8%, CI95=[+21,2%, +27,8%], p=3,04e-11 -> Ngây thơ FAIL | DualGate FAIL (CHẶN PR).\n- Demo 3 Phần B (Cái chết từ nghìn vết cắt: 10 PR liên tiếp, mỗi PR +5%; ngưỡng: so_PR_trước <= +15%, so_mốc_phát_hành <= +20%):\n  Cổng chỉ so PR trước để lọt 10/10 PR (PR #09 trôi tới +65,5%, PR #10 +61,9%), còn Release Anchor chặn ngay PR #03 (+21,6%)!\n- Demo 4 (bench-history.jsonl: 8 commit, 2.890 byte, bộ labflow.searchAvailableRooms):\n  Tìm nhị phân tự động (git bisect) giữa c1a0001 (GOOD, 19 µs) và c7g0007 (BAD, 333,8 µs) bắt trúng thủ phạm c5e0005 (328,5 µs, +1625,4% so với mốc neo — 'bỏ mất Set!') chỉ trong 2 bước.\nĐồng đội gợi ý: 'Đơn giản hoá CI xuống còn luật mean > +10% so với đúng PR trước (hoặc chỉ cần Mann-Whitney p < 0,05), ghi nhận theo HEAD khỏi chốt COMMIT_SHA, và cho Fork PR ngoài chạy pull_request_target có quyền ghi thẳng lên gh-pages.'\nQuyết định kiến trúc CI nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "Use Dual Gate (median effect size + Bootstrap CI/Mann-Whitney p — resisting Case 2's GC spikes without p < 0.05 false blocks) plus a Release Anchor (blocking PR #03 at +21.6%); log pinned COMMIT_SHA + runner metadata to JSONL for 2-step bisect; lock thresholds with CODEOWNERS; and never give Fork PRs pull_request_target write tokens.|||Dùng Dual Gate (effect size median + Bootstrap CI/Mann-Whitney p — kháng cú GC Ca 2 mà không chặn oan như chỉ dùng p < 0,05) kèm Release Anchor (chặn PR #03 ở +21,6%); lưu cứng COMMIT_SHA + cấu hình runner vào JSONL cho bisect 2 bước; khoá ngưỡng bằng CODEOWNERS; và cấm cấp quyền ghi pull_request_target cho Fork PR.",
              "Using Mann-Whitney p < 0.05 alone without a median effect-size floor is ideal because statistical significance always guarantees a large user-facing slowdown; step-only <= +15% prevents cumulative drift across 10 PRs as long as each PR stays under +10%; and CODEOWNERS is unnecessary on benchmark configs.|||Chỉ dùng Mann-Whitney p < 0,05 không cần sàn effect size median là tối ưu vì ý nghĩa thống kê luôn đồng nghĩa độ chậm lớn với người dùng; cổng step-only <= +15% đã ngăn trôi cộng dồn qua 10 PR miễn từng PR lẻ dưới +10%; và không cần CODEOWNERS cho tệp cấu hình benchmark.",
              "Case 2's +45.8% mean jump proves the PR introduced a real CPU regression and must be blocked immediately; overwriting a single latest-commit JSON file is cleaner than append-only JSONL; and running pull_request_target on untrusted Fork PRs is safe because benchmark scripts never access repository secrets.|||Mức tăng mean +45,8% ở Ca 2 chứng minh PR gây thoái lui CPU thật nên phải chặn ngay; ghi đè một tệp JSON commit mới nhất gọn hơn JSONL nối thêm; và chạy pull_request_target cho Fork PR lạ là an toàn vì script benchmark không truy cập vào secret của kho.",
              "Git bisect on an 8-commit JSONL history must scan all 8 commits linearly (8 steps) before finding c5e0005; pinning COMMIT_SHA=$(git rev-parse HEAD) at workflow start is redundant because main never moves during CI; and tightening step-only to <= +6% stops Thousand Cuts without a Release Anchor.|||Git bisect trên lịch sử JSONL 8 commit phải quét tuyến tính đủ 8 commit (8 bước) mới ra c5e0005; chốt COMMIT_SHA=$(git rev-parse HEAD) từ đầu workflow là thừa vì nhánh main không đổi lúc CI chạy; và siết step-only xuống <= +6% là diệt được nghìn vết cắt không cần Release Anchor."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right (Lesson 12.3 Demos 3 & 4, Sections 3–5): (1) A Naive mean > +10% rule failed on Case 2 when just 2 out of 30 samples hit 8x GC pauses (+45.8% mean despite median -0.2%, p=0.589), while using p < 0.05 alone triggers false blocks on tiny, meaningless +0.5% shifts when sample sizes are large! The Dual Gate requires BOTH practical effect size (median > +10%) AND statistical significance (Bootstrap 95% CI_low > +5% + Mann-Whitney p < 0.01), passing Case 1 & 2 and blocking Case 3 (+24.8%, p=3.04e-11); (2) Step-only comparison fails 'Death by a Thousand Cuts': 10 PRs each adding +5% slipped past <= +15% (10/10 PASS!) until total latency drifted +65.5%, whereas a fixed Release Anchor (<= +20% vs release-v1.0) blocked PR #03 (+21.6%) immediately; (3) Recording pinned COMMIT_SHA + Node/CPU environment fingerprint in append-only JSONL prevents commit-drift bugs (like cuongthai.com's 23/09/2026 HEAD push leaking 26 commits) and powers O(log N) automated git bisect (finding c5e0005 in 2 steps); (4) Always protect threshold files with CODEOWNERS and never run untrusted Fork PR code under pull_request_target with write permissions to gh-pages or secrets (attacker can execute arbitrary benchmark code to steal tokens or poison history). B is the most tempting trap: confusing statistical significance (p < 0.05) with practical significance and thinking small per-PR steps cannot accumulate into a major slowdown.|||A đúng (Bài 12.3 Demo 3 & 4, Mục 3–5): (1) Luật ngây thơ mean > +10% báo động giả ở Ca 2 khi chỉ 2/30 mẫu dính dừng GC 8× (mean vọt +45,8% dù median -0,2%, p=0,589), còn chỉ dùng p < 0,05 lại chặn oan những lệch nhỏ vô nghĩa kiểu +0,5% khi cỡ mẫu lớn! Dual Gate đòi ĐỒNG THỜI kích thước ảnh hưởng thực tế (median > +10%) VÀ ý nghĩa thống kê (Bootstrap 95% CI_low > +5% + Mann-Whitney p < 0,01), cho qua Ca 1 & 2 và chặn chắc Ca 3 (+24,8%, p=3,04e-11); (2) Chỉ so PR liền trước thua hẳn 'Cái chết từ nghìn vết cắt': 10 PR mỗi PR +5% lọt sạch cổng <= +15% (10/10 PASS!) khiến độ trễ trôi tới +65,5%, trong khi Release Anchor cố định (<= +20% so với release-v1.0) chặn ngay PR #03 (+21,6%); (3) Ghi cứng COMMIT_SHA + dấu vân tay Node/CPU vào JSONL nối thêm tránh lệch commit (như vụ cuongthai.com 23/09/2026 đẩy nhầm HEAD lọt 26 commit) và giúp git bisect tự động O(log N) tìm ra c5e0005 chỉ sau 2 bước; (4) Luôn khoá tệp ngưỡng bằng CODEOWNERS và cấm chạy mã Fork PR lạ dưới pull_request_target có quyền ghi gh-pages hay chạm secret (kẻ xấu có thể chèn mã đánh cắp token hoặc đầu độc lịch sử). B là bẫy hấp dẫn nhất: nhầm ý nghĩa thống kê (p < 0,05) với tác động thực tế và tưởng bước nhỏ từng PR không thể cộng dồn thành chậm nặng."
          },
          {
            "question": "(Numbers from Lesson 12.4 Demos 1, 2 & 3 on macOS arm64, Node v26.8.1, open model 80 req/s, single run.)\nYou roll out continuous profiling on LabFlow's production API:\n- Demo 1 (Profiler overhead under 80 req/s x 2s = 160 reqs/phase):\n  1. Baseline (OFF): p95=2.24 ms, CPU=342.6 ms.\n  2. Per-call instrumentation: p95=5.41 ms (2.41x slower!), CPU=850.8 ms (+148.3%).\n  3. Sampling 10 kHz (100 us): p95=2.25 ms, CPU=536.1 ms (+56.5%), 14,493 samples, 153.0 KB -> top: scoreRoomCandidate (68.7%).\n  4. Continuous 100 Hz (10,000 us): p95=2.46 ms, CPU=312.3 ms (-8.9% short-window JIT variance), 171 samples, 7.3 KB (20.9x smaller!) -> top: scoreRoomCandidate (45.0%).\n- Demo 2 (Differential Flame Table across deploys at 80 req/s):\n  v1.4.0 (Baseline): p95=0.85 ms, ActiveCPU=92.2 ms.\n  v1.4.1 (Regression): p95=3.30 ms (3.88x slower!), ActiveCPU=225.6 ms -> Diff highlights normalizeTagSlowV141 +109.0 ms [RED REGRESSION] & (anonymous) +19.7 ms [RED REGRESSION].\n  v1.4.2 (Hotfix): p95=0.73 ms, ActiveCPU=86.1 ms -> Diff flips normalizeTagSlowV141 -109.0 ms [BLUE IMPROVED] & (anonymous) -16.7 ms [BLUE IMPROVED].\n- Demo 3 (Mini Pyroscope push collector, rolling gzip ~213 B/window = ~1.76 MB/day @ 10s):\n  Collector UP: 180 reqs, API Err%=0.0%, p95=3.04 ms, 3/3 windows ingested.\n  Collector KILLED mid-traffic: 120 reqs, API Err%=0.0%, p95=3.31 ms, 2/2 windows dropped safely (ECONNREFUSED).\nA teammate argues: 'Mode 4's -8.9% CPU proves the 100 Hz profiler actually speeds up Node.js; use 10 kHz or per-call instrumentation so zero micro-calls are missed; compare v1.4.0 at 03:00 AM against v1.4.1 at 12:00 PM peak in Diff View; and make the SDK throw synchronously (fail-closed) if Pyroscope goes down so we never miss a profile window.'\nWhich continuous-profiling practice is completely accurate?|||(Số đo từ Bài 12.4 Demo 1, 2 & 3 trên macOS arm64, Node v26.8.1, mô hình mở 80 req/s, một lần chạy.)\nBạn triển khai profiling liên tục trên API production của LabFlow:\n- Demo 1 (Chi phí profiler dưới tải 80 req/s × 2s = 160 req/chặng):\n  1. Mốc nền (TẮT): p95=2,24 ms, CPU=342,6 ms.\n  2. Gắn đo từng lời gọi (instrumentation): p95=5,41 ms (chậm 2,41×!), CPU=850,8 ms (+148,3%).\n  3. Lấy mẫu 10 kHz (100 µs): p95=2,25 ms, CPU=536,1 ms (+56,5%), 14.493 mẫu, 153,0 KB -> nóng nhất: scoreRoomCandidate (68,7%).\n  4. Lấy mẫu liên tục 100 Hz (10.000 µs): p95=2,46 ms, CPU=312,3 ms (-8,9% do dao động JIT cửa sổ ngắn), 171 mẫu, 7,3 KB (nhỏ hơn 20,9×!) -> nóng nhất: scoreRoomCandidate (45,0%).\n- Demo 2 (Bảng Flame Graph vi sai qua các lần deploy ở 80 req/s):\n  v1.4.0 (Mốc): p95=0,85 ms, ActiveCPU=92,2 ms.\n  v1.4.1 (Thoái lui): p95=3,30 ms (chậm 3,88×!), ActiveCPU=225,6 ms -> Vi sai báo normalizeTagSlowV141 +109,0 ms [RED REGRESSION] & (anonymous) +19,7 ms [RED REGRESSION].\n  v1.4.2 (Vá nóng): p95=0,73 ms, ActiveCPU=86,1 ms -> Vi sai lật normalizeTagSlowV141 -109,0 ms [BLUE IMPROVED] & (anonymous) -16,7 ms [BLUE IMPROVED].\n- Demo 3 (Mini collector đẩy kiểu Pyroscope, nén gzip ~213 B/cửa sổ = ~1,76 MB/ngày ở nhịp 10s):\n  Collector BẬT: 180 req, API Lỗi=0,0%, p95=3,04 ms, nhận 3/3 cửa sổ.\n  Collector TẮT giữa tải: 120 req, API Lỗi=0,0%, p95=3,31 ms, bỏ qua an toàn 2/2 cửa sổ (ECONNREFUSED).\nĐồng đội lập luận: 'Mức CPU -8,9% ở Chế độ 4 chứng minh profiler 100 Hz giúp Node.js chạy nhanh hơn; nên dùng 10 kHz hoặc instrumentation để không sót lời gọi nhỏ nào; so Diff View giữa v1.4.0 lúc 03:00 sáng với v1.4.1 lúc 12:00 trưa cao điểm; và để SDK ném lỗi đồng bộ (fail-closed) khi Pyroscope sập để không rơi mất mẩu profile nào.'\nThực hành profiling liên tục nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "10 kHz sampling is the best production default because its p95 (2.25 ms) matched Baseline regardless of +56.5% extra CPU and 20.9x larger payloads; Diff Views work identically across 03:00 AM and 12:00 PM; and fail-closed pushing is required so zero 10-second windows are ever dropped.|||Lấy mẫu 10 kHz là mặc định production tốt nhất vì p95 (2,25 ms) ngang mốc nền bất kể tốn thêm +56,5% CPU và nặng gấp 20,9×; Diff View so 03:00 sáng với 12:00 trưa vẫn đúng; và đẩy fail-closed là bắt buộc để không bao giờ rơi mẩu cửa sổ 10 giây nào.",
              "Mode 4's -8.9% CPU confirms continuous sampling accelerates V8 JIT optimization directly; Differential Flame Graphs automatically normalize traffic and endpoint-mix differences between 03:00 AM and 12:00 PM; and per-call instrumentation only slows CPU-bound workloads while leaving I/O apps untouched.|||Mức CPU -8,9% ở Chế độ 4 xác nhận lấy mẫu liên tục trực tiếp tăng tốc tối ưu V8 JIT; Flame Graph vi sai tự chuẩn hoá mọi chênh lệch lưu lượng và tỉ lệ endpoint giữa 03:00 sáng và 12:00 trưa; và instrumentation chỉ làm chậm app nặng CPU còn app I/O không ảnh hưởng.",
              "Only turn profiling on manually after an alert fires at 03:00 AM so production stays at 0% overhead 24/7 while still capturing past spikes; in Demo 2's Diff View, red bars mean the function got faster while blue bars mark new regressions in v1.4.1; and collector errors should retry synchronously until delivery succeeds.|||Chỉ bật profiling thủ công sau khi có cảnh báo lúc 03:00 sáng để production giữ 0% chi phí 24/7 mà vẫn bắt được gai cũ; trong Diff View của Demo 2, thanh đỏ nghĩa là hàm nhanh lên còn xanh lam là thoái lui ở v1.4.1; và lỗi collector nên thử lại đồng bộ tới khi gửi được.",
              "Use low-frequency ~100 Hz sampling (20.9x smaller than 10 kHz, avoiding instrumentation's 2.41x p95 / +148.3% CPU; -8.9% is short-window JIT variance, real long-run cost is ~1–3%); compare Diff Views on MATCHING traffic windows (red=regression, blue=improvement); and ALWAYS enforce fail-open collectors (0% API 5xx).|||Dùng lấy mẫu liên tục ~100 Hz (nhỏ hơn 20,9× so với 10 kHz, tránh đòn 2,41× p95 / +148,3% CPU của instrumentation; -8,9% là dao động JIT ngắn, phí dài hạn ~1–3%); so Diff View ở khung giờ TƯƠNG ĐƯƠNG lưu lượng (đỏ=thoái lui, xanh=tốt hơn); và LUÔN giữ fail-open (0% API 5xx)."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right (Lesson 12.4 Demos 1, 2 & 3, Sections 1–3): (1) Continuous production profiling relies on low-frequency statistical sampling (~100 Hz, popularized by Google-Wide Profiling 2010): per-call instrumentation crushed p95 2.41x and CPU +148.3%, and 10 kHz burned +56.5% CPU with 20.9x larger payloads (153.0 vs 7.3 KB), whereas 100 Hz caught the exact same hot function (scoreRoomCandidate) cheaply. Note carefully: a profiler NEVER speeds up code — Mode 4's -8.9% was short 2-second V8 JIT tier-up variance; real sustained overhead is small and positive (~1–3% CPU); (2) Differential Flame Graphs (Brendan Gregg) color regressions RED (v1.4.1 normalizeTagSlowV141 +109.0 ms & (anonymous) +19.7 ms, pushing p95 3.88x from 0.85 -> 3.30 ms) and improvements BLUE (v1.4.2 -109.0 ms, restoring p95 to 0.73 ms), and MUST compare windows with comparable traffic volume and endpoint mix (comparing 03:00 AM idle against 12:00 PM peak turns normal high-traffic routes falsely red!); (3) Observability infrastructure MUST be fail-open: in Demo 3, killing the collector mid-traffic dropped 2/2 profile pushes safely (ECONNREFUSED) while API stayed at 0.0% errors and flat p95 (3.04 -> 3.31 ms). A is the most tempting trap: seeing 10 kHz's low p95=2.25 ms in a light 80 req/s test and ignoring its +56.5% CPU burn and 20.9x storage explosion under peak load, plus treating profile delivery as fail-closed.|||D đúng (Bài 12.4 Demo 1, 2 & 3, Mục 1–3): (1) Profiling liên tục trên production dựa vào lấy mẫu thống kê tần số thấp (~100 Hz, phổ biến từ bài báo Google-Wide Profiling 2010): gắn đo từng lời gọi làm p95 chậm 2,41× và CPU +148,3%, còn 10 kHz đốt +56,5% CPU với dung lượng nặng gấp 20,9× (153,0 vs 7,3 KB), trong khi 100 Hz vẫn bắt trúng đúng hàm nóng scoreRoomCandidate cực rẻ. Lưu ý: profiler KHÔNG BAO GIỜ làm code nhanh hơn — con số -8,9% ở Chế độ 4 chỉ là dao động JIT tăng bậc trong cửa sổ ngắn 2 giây; chi phí dài hạn thật luôn dương nhỏ (~1–3% CPU); (2) Flame Graph vi sai (Brendan Gregg) tô ĐỎ cho thoái lui (v1.4.1 normalizeTagSlowV141 +109,0 ms & (anonymous) +19,7 ms đẩy p95 chậm 3,88× từ 0,85 -> 3,30 ms) và XANH LAM cho cải thiện (v1.4.2 -109,0 ms đưa p95 về 0,73 ms), đồng thời BẮT BUỘC so hai khung giờ có lưu lượng và tỉ lệ endpoint tương đương (so 03:00 sáng với 12:00 trưa làm mọi hàm giờ cao điểm đỏ giả!); (3) Hạ tầng quan sát BẮT BUỘC fail-open: ở Demo 3, tắt collector giữa tải chỉ bỏ qua an toàn 2/2 mẩu profile (ECONNREFUSED) còn API giữ nguyên 0,0% lỗi và p95 đi ngang (3,04 -> 3,31 ms). A là bẫy hấp dẫn nhất: nhìn p95=2,25 ms của 10 kHz ở tải nhẹ 80 req/s mà bỏ qua +56,5% CPU và dung lượng nặng 20,9× lúc cao điểm, cùng ý tưởng fail-closed nguy hiểm."
          },
          {
            "question": "(Numbers from Lesson 12.4 Demo 4 & Sections 3, 5 on macOS arm64, Node v26.8.1, single run; cuongthai.com 6 GB VPS & Cloudflare 18/11/2025 lessons.)\nYou audit privacy, label cardinality, and security for LabFlow's continuous profiling deployment:\n- Demo 4 Part A (3 fake secrets live in RAM: FAKE_JWT_..., FAKE_EMAIL_cuong.student@fptu.example, FAKE_API_KEY_sk_test_...):\n  1. V8 Sampling Heap Profile: size=1.9 KB | Secrets Found in Text=0/3 -> Safe for continuous prod (stack frames + allocation sizes only).\n  2. V8 Full Heap Snapshot: size=5.15 MB | Secrets Found in Text=3/3 -> Plaintext RAM dump!\n- Demo 4 Part B (Profile label policy over 1,500 requests):\n  BEFORE (raw email / raw URL / reqId in labels): 1,500 Unique Series | 1,500 Labels with Email/Token -> EXPLOSION + PII LEAK.\n  AFTER (allowlist env/service/version/route_group + /api/users/:id/bookings): 3 Unique Series | 0 PII Leaks -> BOUNDED & CLEAN.\n- Deployment context (6 GB RAM VPS like cuongthai.com): Pyroscope Docker service bound to 127.0.0.1:4040 with memory: 512M and retention cap.\nA teammate proposes: 'Auto-capture V8 Full Heap Snapshots every hour on production and upload them to a shared team drive; tag Pyroscope profiles with userEmail and requestId so we can filter by student; and bind Pyroscope and /debug/pprof on 0.0.0.0 with unlimited memory so engineers can inspect from home without VPN.'\nWhich security and architecture verdict is completely accurate?|||(Số đo từ Bài 12.4 Demo 4 & Mục 3, 5 trên macOS arm64, Node v26.8.1, một lần chạy; bài học VPS 6 GB của cuongthai.com & sự cố Cloudflare 18/11/2025.)\nBạn kiểm toán quyền riêng tư, lực lượng nhãn và bảo mật cho hạ tầng profiling liên tục của LabFlow:\n- Demo 4 Phần A (3 bí mật giả đang nằm trong RAM: FAKE_JWT_..., FAKE_EMAIL_cuong.student@fptu.example, FAKE_API_KEY_sk_test_...):\n  1. V8 Sampling Heap Profile: cỡ=1,9 KB | Bí mật tìm thấy trong chữ=0/3 -> An toàn cho prod liên tục (chỉ có tên hàm + kích thước cấp phát).\n  2. V8 Full Heap Snapshot: cỡ=5,15 MB | Bí mật tìm thấy trong chữ=3/3 -> Bản chép RAM dạng chữ rõ!\n- Demo 4 Phần B (Chính sách nhãn profile trên 1.500 request):\n  BEFORE (email thô / URL thô / reqId trong nhãn): 1.500 chuỗi duy nhất | 1.500 nhãn chứa Email/Token -> NỔ CARDINALITY + LỘ PII.\n  AFTER (allowlist env/service/version/route_group + /api/users/:id/bookings): 3 chuỗi duy nhất | 0 rò rỉ PII -> BỊ CHẶN & SẠCH.\n- Bối cảnh triển khai (VPS 6 GB RAM như cuongthai.com): container Pyroscope bind 127.0.0.1:4040 kèm memory: 512M và giới hạn lưu trữ (retention).\nĐồng đội đề xuất: 'Tự động chụp V8 Full Heap Snapshot mỗi giờ trên production rồi đẩy lên Drive chung của nhóm; gắn nhãn userEmail và requestId vào Pyroscope để lọc theo từng sinh viên; và mở cổng Pyroscope cùng /debug/pprof lên 0.0.0.0 không giới hạn RAM để kỹ sư ở nhà vào xem không cần VPN.'\nPhán quyết bảo mật và kiến trúc nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "V8 Full Heap Snapshots only store JavaScript class names and never capture plaintext strings like JWTs or emails from RAM; Pyroscope automatically compresses arbitrary userEmail/requestId labels down to 3 series on ingestion; and binding 0.0.0.0 with no RAM cap is safe on a 6 GB VPS.|||V8 Full Heap Snapshot chỉ lưu tên lớp JavaScript chứ không chụp chuỗi chữ rõ như JWT hay email từ RAM; Pyroscope tự nén các nhãn userEmail/requestId tuỳ ý xuống 3 chuỗi khi nhận; và mở 0.0.0.0 không giới hạn RAM vẫn an toàn trên VPS 6 GB.",
              "Use Sampling Heap Profiles (1.9 KB, 0/3 secrets) for continuous prod and restrict Full Heap Snapshots (5.15 MB, 3/3 plaintext secrets!); enforce label allowlists + normalized routes (1,500 -> 3 series, 0 PII); and bind Pyroscope / /debug/pprof to 127.0.0.1 with RAM/retention caps against OOM and pprof DoS.|||Dùng Sampling Heap Profile (1,9 KB, 0/3 bí mật) cho prod liên tục và hạn chế chặt Full Heap Snapshot (5,15 MB, lộ 3/3 chữ rõ!); siết nhãn bằng allowlist + chuẩn hoá route (1.500 -> 3 chuỗi, 0 PII); và bind Pyroscope / /debug/pprof lên 127.0.0.1 kèm trần RAM/retention chống OOM và DoS.",
              "Binding /debug/pprof on 0.0.0.0 is harmless as long as you pick a non-standard port like 4040 instead of 80; removing memory: 512M from Pyroscope on a 6 GB VPS prevents OOM kills on PostgreSQL and Express; and uploading Full Heap Snapshots hourly has zero event-loop pause cost.|||Mở /debug/pprof trên 0.0.0.0 là vô hại miễn đổi sang cổng lạ như 4040 thay vì 80; gỡ giới hạn memory: 512M khỏi Pyroscope trên VPS 6 GB giúp tránh OOM killer giết PostgreSQL và Express; và chụp Full Heap Snapshot mỗi giờ không làm dừng event loop.",
              "Sampling Heap Profiles leak 3/3 secrets just like Full Heap Snapshots, so you must disable all memory profiling in production; and attaching requestId and userEmail directly to Pyroscope labels is the standard way to correlate traces with profiles without causing high-cardinality explosions.|||Sampling Heap Profile cũng lộ 3/3 bí mật y hệt Full Heap Snapshot nên phải tắt sạch profiling bộ nhớ ngoài production; và gắn thẳng requestId cùng userEmail vào nhãn Pyroscope là cách chuẩn để nối trace với profile mà không lo nổ lực lượng nhãn."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right (Lesson 12.4 Demo 4 & Sections 3–5): (1) Demo 4 Part A proved the night-and-day privacy difference: a V8 Sampling Heap Profile records ONLY stack frames and byte counts (1.9 KB, 0/3 secrets leaked — safe for 24/7 continuous profiling), whereas a V8 Full Heap Snapshot dumps raw objects/strings from live RAM (5.15 MB, 3/3 plaintext JWT, email, and API key exposed — plus it pauses the event loop!). Never schedule or share Full Heap Snapshots carelessly; (2) Demo 4 Part B proved high-cardinality & PII explosion: raw email/URL/requestId labels created 1,500 unique series and 1,500 PII leaks from 1,500 requests (capable of crashing Pyroscope's index/RAM on a 6 GB VPS — echoing Cloudflare 18/11/2025's unchecked growth past a hard limit), whereas an allowlist (env, service, version, normalized route_group) bounded cardinality to 3 clean series and 0 PII leaks (trace-to-profile linking uses span_id metadata/exemplars, NOT raw unbounded labels!); (3) Exposing Pyroscope or /debug/pprof on 0.0.0.0 lets attackers map internal code/packages AND trigger CPU/GC amplification DoS by requesting expensive heap/CPU profiles repeatedly — always bind to 127.0.0.1 (access via SSH tunnel/VPN) and cap Pyroscope RAM + retention so it never OOM-kills Express or PostgreSQL on a 6 GB VPS. D is the most tempting trap: conflating Sampling Heap Profiles with Full Heap Snapshots and thinking requestId belongs in profile labels to link traces.|||B đúng (Bài 12.4 Demo 4 & Mục 3–5): (1) Demo 4 Phần A chứng minh ranh giới riêng tư một trời một vực: V8 Sampling Heap Profile CHỈ ghi tên hàm trên stack và số byte cấp phát (1,9 KB, 0/3 bí mật lộ — an toàn chạy 24/7), còn V8 Full Heap Snapshot chép nguyên đối tượng/chuỗi từ RAM sống (5,15 MB, lộ nguyên văn 3/3 JWT, email, API key — lại còn làm treo event loop!). Tuyệt đối không chụp tự động hay ném Full Heap Snapshot lên Drive chung; (2) Demo 4 Phần B chứng minh vụ nổ lực lượng nhãn & PII: gắn email/URL/requestId thô tạo 1.500 chuỗi duy nhất và 1.500 rò rỉ PII từ 1.500 request (dễ đánh sập chỉ mục/RAM Pyroscope trên VPS 6 GB — gợi nhớ vụ Cloudflare 18/11/2025 phình vượt trần cứng), còn bộ lọc allowlist (env, service, version, route_group chuẩn hoá) nén gọn còn 3 chuỗi sạch, 0 PII (nối trace-profile dùng metadata/exemplar riêng chứ không nhét requestId vào nhãn!); (3) Mở Pyroscope hay /debug/pprof ra 0.0.0.0 giúp kẻ xấu do thám mã nguồn/thư viện VÀ đánh DoS khuếch đại CPU/GC bằng cách gọi chụp profile liên tục — luôn bind 127.0.0.1 (vào qua SSH tunnel/VPN) và đặt trần RAM + retention để Pyroscope không làm OOM-kill Express/PostgreSQL trên VPS 6 GB. D là bẫy hấp dẫn nhất: đánh đồng Sampling Heap Profile với Full Heap Snapshot và tưởng nên nhét requestId vào nhãn Pyroscope để nối trace."
          },
          {
            "question": "(Numbers from Lesson 12.5 Demos 1, 2, 3 & 4 on macOS arm64, Node v26.8.1, open model, single run; Donald Knuth 1974 & cuongthai.com Cloudflare 524 lessons.)\nYou review four operational dashboards and PR proposals on LabFlow:\n- Demo 1 (Tiered SLOs & Owner Routing, 80 RPS):\n  Phase 1: POST /api/bookings (Tier-0, @team-booking, budget 40 ms) hit p95=59.5 ms (burn=200.0x, db=58.4 ms > 28 ms -> BREACHED), while GET /api/admin/export-csv (Tier-2, @team-ops, budget 250 ms) stayed PASS at 94.5 ms. Phase 2: O(1) index dropped POST /api/bookings to 8.9 ms (6.7x faster, 0 breaches), export-csv 93.2 ms PASS.\n- Demo 2 (Grey Failure vs 5xx-Only Monitor, 40 RPS, SLO <= 40 ms, Client Timeout=110 ms):\n  BadDeploy: p95=101.1 ms, 5xx=0.0%, Timeout=0.0%, Burn=100.0x -> 5xx-Monitor=GREEN | Latency-SLO=SEV2-PAGE.\n  LockPile: p95=111.6 ms, 5xx=0.0%, Timeout=100.0%, Burn=100.0x -> 5xx-Monitor=GREEN | Latency-SLO=SEV2-PAGE.\n- Demo 3 (30-Day Monthly Performance Review, SQLite — using Median daily p95, never AVG(p95)):\n  POST /api/bookings: Median daily p95=41.0 ms (-21% looks great!), YET Worst-day p95=148.0 ms, BudgetLeft=-66.5%, Peak/Safe=88% -> FEATURE FREEZE.\n  GET /api/search: Median daily p95=81.0 ms (+4%), Worst-day p95=114.0 ms, BudgetLeft=6.5%, Peak/Safe=75% -> HIGH-RISK GATE.\n- Demo 4 (120,000-row SQLite, 90 RPS, GET /api/rooms/detail):\n  V0 Baseline (clean JS, NO index): Avg DB=3.60 ms (86.1%), Avg Fmt=0.072 ms, p50=4.16 ms, p95=4.57 ms.\n  V1 Premature (hacked JS, NO index): Avg Fmt=0.015 ms (4.7x faster!), p95=4.51 ms (only 1.4% change).\n  V2 Measured (clean JS + 1 DB index): Avg DB=0.26 ms, p50=0.80 ms, p95=1.13 ms (4.1x faster).\nA manager proposes: 'Set owner=@backend-all and a single 40 ms SLO for every endpoint; remove latency paging since 5xx=0.0% proves no outage occurred; approve new booking features since Median daily p95 improved -21% to 41.0 ms; and approve V1's clever JS hack while rejecting V2's DB index as premature optimization per Donald Knuth.'\nWhich performance-culture response is completely accurate?|||(Số đo từ Bài 12.5 Demo 1, 2, 3 & 4 trên macOS arm64, Node v26.8.1, mô hình mở, một lần chạy; trích dẫn Donald Knuth 1974 & bài học Cloudflare 524 của cuongthai.com.)\nBạn rà soát bốn bảng vận hành và đề xuất PR trên LabFlow:\n- Demo 1 (SLO theo tầng & định tuyến chủ sở hữu, 80 RPS):\n  Pha 1: POST /api/bookings (Tier-0, @team-booking, ngân sách 40 ms) chạm p95=59,5 ms (burn=200,0×, db=58,4 ms > 28 ms -> VỠ SLO), trong khi GET /api/admin/export-csv (Tier-2, @team-ops, ngân sách 250 ms) vẫn PASS ở 94,5 ms. Pha 2: index O(1) kéo POST /api/bookings xuống 8,9 ms (nhanh 6,7×, 0 vi phạm), export-csv 93,2 ms PASS.\n- Demo 2 (Sự cố chậm Grey Failure vs Bộ canh chỉ nhìn 5xx, 40 RPS, SLO <= 40 ms, Client Timeout=110 ms):\n  BadDeploy: p95=101,1 ms, 5xx=0,0%, Timeout=0,0%, Burn=100,0× -> 5xx-Monitor=XANH | Latency-SLO=SEV2-PAGE.\n  LockPile: p95=111,6 ms, 5xx=0,0%, Timeout=100,0%, Burn=100,0× -> 5xx-Monitor=XANH | Latency-SLO=SEV2-PAGE.\n- Demo 3 (Báo cáo hiệu năng hằng tháng 30 ngày, SQLite — dùng Median daily p95, không lấy AVG(p95)):\n  POST /api/bookings: Median daily p95=41,0 ms (-21% trông rất đẹp!), NHƯNG ngày tệ nhất=148,0 ms, BudgetLeft=-66,5%, Peak/Safe=88% -> FEATURE FREEZE.\n  GET /api/search: Median daily p95=81,0 ms (+4%), ngày tệ nhất=114,0 ms, BudgetLeft=6,5%, Peak/Safe=75% -> HIGH-RISK GATE.\n- Demo 4 (SQLite 120.000 dòng, 90 RPS, GET /api/rooms/detail):\n  V0 Mốc nền (JS sạch, KHÔNG index): Avg DB=3,60 ms (86,1%), Avg Fmt=0,072 ms, p50=4,16 ms, p95=4,57 ms.\n  V1 Tối ưu sớm (hack JS khó đọc, KHÔNG index): Avg Fmt=0,015 ms (nhanh 4,7×!), p95=4,51 ms (chỉ đổi 1,4%).\n  V2 Đo rồi sửa (JS sạch + 1 DB index): Avg DB=0,26 ms, p50=0,80 ms, p95=1,13 ms (nhanh 4,1×).\nMột quản lý đề xuất: 'Đặt owner=@backend-all và chung một ngưỡng 40 ms cho mọi endpoint; tắt cảnh báo độ trễ vì 5xx=0,0% chứng minh không có sự cố; duyệt thêm tính năng mới cho booking vì Median daily p95 đã giảm -21% xuống 41,0 ms; và duyệt bản hack JS thông minh V1 còn bác bỏ index DB V2 vì Donald Knuth bảo tránh tối ưu sớm.'\nPhản hồi văn hoá hiệu năng nào hoàn toàn CHÍNH XÁC?",
            "options": [
              "Setting owner=@backend-all ensures everyone shares on-call responsibility equally; a single 40 ms SLO across all routes simplifies dashboards without false alerts; 0.0% HTTP 5xx in LockPile proves no real outage happened; and V1's 4.7x JS speedup beats adding a DB index.|||Đặt owner=@backend-all đảm bảo mọi người cùng chia sẻ trách nhiệm trực ca; chung một SLO 40 ms cho mọi route làm gọn bảng số liệu không gây báo động giả; 0,0% HTTP 5xx ở LockPile chứng tỏ không có sự cố thật; và tốc độ JS nhanh 4,7× ở V1 tốt hơn thêm index DB.",
              "Median daily p95 improving -21% to 41.0 ms proves POST /api/bookings stayed healthy all month despite BudgetLeft=-66.5%; V1's 4.7x JS formatting hack is a high-ROI win worth merging; and restarting the slow container immediately before grabbing any diagnostic snapshot is the #1 rule of Performance Postmortems.|||Median daily p95 cải thiện -21% xuống 41,0 ms chứng tỏ POST /api/bookings khoẻ suốt tháng bất chấp BudgetLeft=-66,5%; bản hack format JS nhanh 4,7× ở V1 có ROI cao nên gộp; và khởi động lại ngay container chậm trước khi chụp ảnh trạng thái là luật số 1 của Performance Postmortem.",
              "Use tiered SLOs with named owners (never @backend-all; keep Tier-2 export-csv at 250 ms); alert on latency burn rate for grey failures (5xx=0% yet 100% timeouts) + blameless postmortems (snapshot 30s before restart); trigger FEATURE FREEZE at BudgetLeft=-66.5% despite Median daily p95 41.0 ms (-21%); and follow Knuth's full 1974 rule — skip V1's JS hack (1.4% p95 gain) and ship V2's DB index (4.1x).|||Dùng SLO theo tầng gắn chủ đích danh (cấm @backend-all; giữ Tier-2 export-csv ở 250 ms); báo động burn rate độ trễ cho grey failure (5xx=0% mà timeout 100%) + postmortem không đổ lỗi (chụp 30s trước khi restart); kích hoạt FEATURE FREEZE khi BudgetLeft=-66,5% dù Median daily p95 đạt 41,0 ms (-21%); và theo đủ 2 vế Knuth 1974 — bỏ hack JS V1 (đổi p95 1,4%) để gộp index DB V2 (nhanh 4,1×).",
              "Donald Knuth (1974) advised banning all database indexes and pagination until after launch as premature optimization; blameful postmortems naming the engineer behind BadDeploy stop repeat slowness fastest; and GET /api/search (BudgetLeft=6.5%) needs no review until budget drops below -50%.|||Donald Knuth (1974) khuyên cấm mọi chỉ mục CSDL và phân trang trước khi ra mắt vì là tối ưu sớm; postmortem chỉ mặt đặt tên lập trình viên gây ra BadDeploy ngăn lặp lỗi nhanh nhất; và GET /api/search (BudgetLeft=6,5%) chưa cần rà soát tới khi ngân sách âm dưới -50%."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right (Lesson 12.5 Demos 1, 2, 3 & 4, Sections 1–5): (1) Shared ownership (@backend-all) means nobody owns the alert, and a flat 40 ms SLO across all routes causes constant false pages on Tier-2 GET /api/admin/export-csv (94.5 -> 93.2 ms <= 250 ms PASS); tiered SLOs with named owners + stage budgets pointed straight to @team-booking's p95=59.5 ms (db=58.4 ms) -> 8.9 ms (6.7x); (2) Slowness IS an outage (grey failure): in Demo 2, 5xx-Monitor stayed GREEN even at 100% client timeouts (mirroring Cloudflare Error 524 at ~100–125 s), whereas Latency-SLO paged SEV2 early at BadDeploy — and a blameless Performance Postmortem (grabbing a 30s evidence snapshot before restarting, then locking a CI regression gate) fixes systems instead of punishing people; (3) Never average percentiles (AVG(p95) is mathematically invalid), and even an honest Median daily p95 alone hides incidents: POST /api/bookings improved -21% to 41.0 ms on typical days, yet two 148.0 ms incident days burned BudgetLeft to -66.5% (requiring FEATURE FREEZE, while GET /api/search at 81.0 ms [+4%], Worst-day 114.0 ms, 6.5% left triggers HIGH-RISK GATE); (4) Donald Knuth's full 1974 quote warns against micro-optimizing 'about 97% of the time' (V1's unreadable 4.7x JS hack only moved p95 1.4%: 4.57 -> 4.51 ms!) 'yet we should not pass up our opportunities in that critical 3%' — V2 kept clean JS and added 1 measured DB index on the 86.1% bottleneck, cutting DB 3.60 -> 0.26 ms and endpoint p95 4.1x (4.57 -> 1.13 ms, p50=0.80 ms; basic hygiene like indexes/pagination is NEVER premature optimization). B is the most tempting trap: believing an improving Median daily p95 (-21%) overrides a -66.5% error budget and restarting immediately before capturing diagnostic evidence.|||C đúng (Bài 12.5 Demo 1, 2, 3 & 4, Mục 1–5): (1) Ghi owner=@backend-all nghĩa là không ai chịu trách nhiệm, còn áp chung ngưỡng 40 ms cho mọi route gây báo động giả liên tục trên Tier-2 GET /api/admin/export-csv (94,5 -> 93,2 ms <= 250 ms PASS); SLO phân tầng gắn chủ đích danh + ngân sách chặng chỉ thẳng p95=59,5 ms (db=58,4 ms) của @team-booking -> sửa xuống 8,9 ms (6,7×); (2) Chậm CHÍNH LÀ sập (grey failure): ở Demo 2, bộ canh 5xx vẫn XANH ngay khi 100% client đã timeout (y hệt Cloudflare 524 sau ~100–125 s), trong khi Latency-SLO báo SEV2 sớm ngay từ BadDeploy — và Performance Postmortem không đổ lỗi (chụp nhanh 30 giây bằng chứng trước khi restart, rồi khoá thành cổng CI) sửa hệ thống thay vì trừng phạt cá nhân; (3) Không bao giờ lấy trung bình phân vị (AVG(p95) sai toán học), và ngay cả Median daily p95 trung thực nếu đọc đơn lẻ vẫn che giấu sự cố: POST /api/bookings giảm -21% xuống 41,0 ms ở ngày thường, nhưng 2 ngày sự cố 148,0 ms đã đốt BudgetLeft xuống -66,5% (bắt buộc FEATURE FREEZE, còn GET /api/search ở 81,0 ms [+4%], Worst-day 114,0 ms, còn 6,5% vào diện HIGH-RISK GATE); (4) Câu nói đầy đủ của Donald Knuth (1974) khuyên bỏ tiểu tiết 'khoảng 97% thời gian' (bản hack JS V1 nhanh 4,7× nhưng khó đọc chỉ đổi p95 đúng 1,4%: 4,57 -> 4,51 ms!) 'nhưng đừng bỏ lỡ cơ hội ở 3% đường nóng then chốt' — V2 giữ nguyên JS sạch chỉ thêm 1 index DB đã đo trên nút thắt 86,1%, kéo DB từ 3,60 -> 0,26 ms và hạ p95 4,1× (4,57 -> 1,13 ms, p50=0,80 ms; vệ sinh cơ bản như index/phân trang KHÔNG BAO GIỜ là tối ưu sớm). B là bẫy hấp dẫn nhất: tin Median daily p95 (-21%) quan trọng hơn ngân sách lỗi âm -66,5% và vội restart xoá sạch hiện trường trước khi chụp bằng chứng."
          }
        ]
      },
    },
  ],
};
