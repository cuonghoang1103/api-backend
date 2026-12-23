/**
 * background-jobs — Chapter 8 — Operating queues in production / Chương 8 — Vận hành hàng đợi trên production
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-background-jobs/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-06T22:21. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 8 — Operating queues in production|||Chương 8 — Vận hành hàng đợi trên production",
  description: "Giám sát, mở rộng và chạy worker trong Docker.",
  lessons: [
    {
      title: "8.1 — Monitoring: depth, latency, failures|||8.1 — Giám sát: độ dài hàng đợi, độ trễ, lỗi",
      slug: "job-8-1-giam-sat",
      type: "LESSON",
      isFreePreview: true,
      description: "Giám sát hàng đợi BullMQ 5 trên production: phân tách độ dài theo trạng thái, đo độ trễ chờ vs xử lý theo phân vị p95/p99, xuất chỉ số Prometheus tích hợp, vận hành Bull Board an toàn và thiết kế cảnh báo chống mệt mỏi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.1 · Operating Queues in Production</span>
<h2>Queues fail silently: monitoring depth, latency, failures, Bull Board, and actionable alerts</h2>
<p class="lead">Your HTTP API can return <code>202 Accepted</code> in 12 ms with 100% uptime while your background workers quietly freeze, loop on expired SMTP credentials, or pile up thousands of undelivered emails in Redis. Welcome to Chapter 8 — operating BullMQ in production. By the end of this lesson, you will measure the four core queue signal groups (depth across every state, split queueing vs. processing latency at p50/p95/p99, retries/failures/stalled events, and worker liveness), expose BullMQ 5's built-in Prometheus metrics alongside custom histograms, harden <strong>Bull Board</strong> for production use without opening security or Redis risks, and run a stateful alerting engine with sustained windows, hysteresis, cooldowns, and a dead-man's switch.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-5-worker-chet-va-van-hanh">Node.js 13.5 (When workers die: stalled jobs, deploys, and cleanup)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-1-bon-loai-chi-so">Observability 4.1 (Four metric types)</a>, and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-1-loi-hua-danh-thuc">Observability 9.1 (An alert is a promise to wake someone up)</a>: basic metric types (counter, gauge, histogram), a minimal <code>/health/queues</code> route, and general alerting principles. We will not repeat those foundations here — instead, this lesson goes straight into <strong>production-grade BullMQ 5 observability</strong>: real percentile decomposition, BullMQ's native <code>metrics</code> and <code>exportPrometheusMetrics()</code>, hardened multi-role Bull Board architecture, and a live anti-fatigue alert engine.</p></div>

<h3>1. Why queues fail silently — and the Air Traffic Control radar analogy</h3>
<p>When a synchronous web endpoint breaks, users see an HTTP <code>500</code> immediately and your uptime monitor turns red within seconds. When a background worker breaks, the HTTP route still hands the ticket to Redis and smiles back with <code>202 Accepted</code>. Nobody sees an error page until an angry student emails support two hours later asking why their LabFlow lab booking confirmation never arrived.</p>

<p>Think of production queue monitoring like an <strong>Air Traffic Control (ATC) radar tower</strong> at a busy airport:</p>
<ul>
  <li><strong>HTTP API = Check-in counter in the terminal:</strong> Handing out boarding passes quickly tells you nothing about whether planes are actually landing.</li>
  <li><strong>Queue Depth (<code>waiting</code>, <code>prioritized</code>, <code>delayed</code>, <code>paused</code>, <code>active</code>) = Planes circling in holding patterns:</strong> Counting circling aircraft matters, but you must separate planes waiting to land <em>right now</em> (<code>waiting</code> + <code>prioritized</code> + <code>paused</code>) from flights scheduled for tomorrow morning (<code>delayed</code>).</li>
  <li><strong>Queueing Latency (<code>oldestWaitingAge</code> &amp; wait time) = How long a plane has been circling:</strong> Five circling planes that land in 30 seconds are normal; two planes circling for 45 minutes mean the runway is blocked.</li>
  <li><strong>Processing Latency (<code>finishedOn - processedOn</code>) = Taxi-and-unload time at the gate:</strong> If planes land promptly but unloading suddenly jumps from 20 ms to 220 ms, the bottleneck is at the gate (SMTP gateway, PostgreSQL, or image processing), not the runway.</li>
  <li><strong>Retries, Failures &amp; Stalled Events = Go-arounds and emergency diversions:</strong> A high retry rate means pilots are aborting landings even if final crashes (<code>failed</code>) still read zero. A <code>stalled</code> event means a runway crew vanished mid-landing (worker crash or blocked event loop).</li>
  <li><strong>Worker Liveness (<code>workersConnected</code>, <code>isPaused</code>) = Open, lit runways:</strong> If zero runways are open, even three incoming flights become an incident immediately.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Raw Signals</span><span class="lz-v">BullMQ Redis state (<code>getJobCounts()</code>, <code>getWaiting(0,0)</code>, <code>getWorkersCount()</code>, <code>isPaused()</code>) plus live <code>Worker</code> / <code>QueueEvents</code> hooks (<code>completed</code>, <code>failed</code>, <code>stalled</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Metrics Endpoint</span><span class="lz-v">Structured time-series exported via <code>queue.exportPrometheusMetrics()</code> + custom latency histograms and low-cardinality error counters at an internal <code>/metrics</code> endpoint.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Dual Dashboards</span><span class="lz-v"><strong>Grafana / Prometheus</strong> shows 30-day trends and p95/p99 curves; <strong>Bull Board</strong> (behind strict auth) lets operators inspect individual failed job payloads, stack traces, and run controlled retries.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Actionable Alerts</span><span class="lz-v">Stateful rules with sustained windows (<code>for</code>), hysteresis recovery, cooldowns, and Dead-Man's Switch heartbeats — every Critical alert links to a short runbook.</span></div>
</div>

<p>A common beginner mistake is installing <strong>Bull Board</strong> and calling monitoring "done". Look at why you need all three layers working together:</p>

<table>
  <thead>
    <tr>
      <th>Tool / Layer</th>
      <th>Primary Question It Answers</th>
      <th>What It Does Well</th>
      <th>Critical Blind Spot</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Bull Board</strong> (Queue UI)</td>
      <td>"What is inside <em>this specific</em> failed job right now, and can I retry it?"</td>
      <td>Live snapshot of states, inspect <code>job.data</code> &amp; stack traces, manual retry/promote/clean</td>
      <td>No 30-day history, no p95/p99 latency graphs, <strong>never wakes you up at 3 a.m.</strong></td>
    </tr>
    <tr>
      <td><strong>Metrics &amp; Time-Series</strong> (Prometheus + Grafana)</td>
      <td>"Did wait time climb slowly over the last 6 hours? Was it queue wait or SMTP lag?"</td>
      <td>Historical trends, p50/p95/p99 histograms, rate of arrival vs. drain, correlation with CPU/RAM</td>
      <td>Does not store raw <code>job.data</code> or full stack traces (high cardinality would crash TSDB)</td>
    </tr>
    <tr>
      <td><strong>Alert Engine</strong> (Alertmanager / Watcher)</td>
      <td>"Is something broken right now that requires human action before users notice?"</td>
      <td>Active notification via Slack/Telegram/PagerDuty with noise filtering &amp; Dead-Man's Switch</td>
      <td>Useless without clear thresholds, low false-positive rate, and a linked runbook</td>
    </tr>
  </tbody>
</table>

<h3>2. Four core signal groups: Depth, Latency (Wait vs. Process), Failures, and Worker Liveness</h3>
<p>To diagnose any queue incident in under five minutes, separate your telemetry into four precise groups — and watch out for two subtle BullMQ 5 details that trip up even experienced engineers.</p>

<p><strong>Group A — Queue Depth (split actionable backlog from future schedules):</strong> Calling <code>queue.getJobCounts()</code> returns 8 keys in BullMQ 5.81.6: <code>active</code>, <code>completed</code>, <code>delayed</code>, <code>failed</code>, <code>paused</code>, <code>prioritized</code>, <code>waiting</code>, and <code>waiting-children</code>. Your true <em>ready backlog</em> — jobs that want a worker right now — is <code>waiting + prioritized + paused</code>. If your team uses <code>priority</code> (like VIP OTP emails in LabFlow) or someone hits <strong>Pause</strong> in Bull Board, those jobs sit in <code>prioritized</code> or <code>paused</code>, not <code>waiting</code>! Meanwhile, <code>delayed</code> holds scheduled future work (such as 2,000 lab reminders for tomorrow from <a href="/courses/background-jobs/learn?lessonSlug=job-4-3-nhac-lich">Lesson 4.3</a> — normal business activity, not congestion), and <code>waiting-children</code> holds parent jobs in a parent–child Flow that are paused until all of their child jobs finish (covered in <a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">Lesson 5.1</a>).</p>

<p><strong>Group B — Latency decomposed into Queue Wait vs. Processing Time (with p50/p95/p99):</strong> Never collapse total job time into a single average. As proved in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability 4.2 (Averages lie)</a>, a 5% slow tail disappears inside a friendly average. <strong>What is a percentile?</strong> If you sort all job durations from fastest to slowest, <strong>p95</strong> means <strong>95% of jobs finish faster than or equal to this value, and only 5% are slower</strong> (similarly, <code>p50</code> is the median — half faster, half slower; <code>p99</code> marks the slowest 1%). For example, across 20 jobs where 18 finish in <code>20 ms</code> and 2 hit SMTP lag at <code>180 ms</code> and <code>220 ms</code>, the average is a comfortable <code>38 ms</code> and <code>p50 = 20 ms</code>, yet <code>p95</code> (the 19th job) jumps to <code>180 ms</code> — immediately exposing the slow tail. Worse, if you do not split the clock into two segments, you cannot tell whether to add more workers or call your SMTP provider:</p>
<ul>
  <li><strong>Queue Wait Time:</strong> <code>job.processedOn - (job.timestamp + (job.opts.delay || 0))</code>. High queue wait + normal processing time = <em>not enough worker capacity</em> (low concurrency, worker down, or rate-limited — see <a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Lesson 5.2</a>).</li>
  <li><strong>Processing Time:</strong> <code>job.finishedOn - job.processedOn</code>. Normal queue wait + high processing time = <em>downstream slowdown</em> (slow SMTP, slow SQL query, or heavy image resize).</li>
  <li><strong>Oldest Waiting Job Age:</strong> <code>Date.now() - oldest.timestamp</code> where <code>const [oldest] = await queue.getWaiting(0, 0)</code>. In BullMQ 5, <code>getWaiting(0, 0)</code> calls <code>getJobs(['waiting'], 0, 0, true)</code> (ascending), returning the <strong>oldest</strong> waiting job (and BullMQ automatically includes <code>paused</code> when querying <code>waiting</code>). <strong>Important limitation:</strong> <code>getWaiting(0, 0)</code> does <em>not</em> return <code>prioritized</code> or <code>delayed</code> jobs! If an OTP queue uses <code>priority</code> (like <code>otp-01</code> sitting in <code>prioritized</code> in Demo 1 below), watching only <code>getWaiting(0, 0)</code> will never trigger a 15 s SLA alert when prioritized OTP jobs get stuck. <strong>Two fixes:</strong> (a) also query <code>queue.getPrioritized(0, 0)</code> and take the minimum <code>timestamp</code> across both (demonstrated in Demos 2 and 3; note <code>getPrioritized(0, 0)</code> returns the oldest job at the highest priority level), or (b) better yet for strict-SLA queues like OTP, run them in a dedicated queue <em>without</em> <code>priority</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-5-3-uu-tien">Lesson 5.3</a>) so every ready job waits in strict FIFO order inside <code>waiting</code>.</li>
</ul>

<p><strong>Group C — Failures, Retries, and Stalled Events:</strong> Track three separate numbers: <em>transient retry rate</em> (jobs failing attempt 1 then succeeding on attempt 2 — your early warning that an upstream API is flapping while <code>failed</code> is still 0), <em>terminal failure count</em> (exhausted <code>attempts</code> or <code>UnrecoverableError</code> entering <code>failed</code>/DLQ), and <em><code>stalled</code> events</em> (which should be 0 in healthy operation — see <a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Lesson 2.3</a>).</p>

<p><strong>Group D — Worker Liveness &amp; Saturation:</strong> <code>await queue.getWorkersCount()</code> inspects Redis <code>CLIENT LIST</code> for clients matching this queue's worker name, and <code>await queue.isPaused()</code> detects an accidentally paused queue. Note from BullMQ 5.81.6's source code (<code>queue-getters.js</code>): managed Redis providers that disable <code>CLIENT SETNAME</code> (such as GCP Memorystore) cannot populate <code>getWorkers()</code>, so production workers should also emit their own periodic heartbeat or process metrics.</p>

<p><strong>Run Demo 1 yourself</strong> (Node 22+ runs <code>.mjs</code> directly; for <code>.ts</code> files Node 22.18+/23.6+ runs natively while older Node 22 needs <code>--experimental-strip-types</code>). We push 25 mixed jobs into <code>labflow-notify-obs</code> (18 normal, 2 slow-tail SMTP, 2 flaky retry, 1 permanent failure, 1 prioritized OTP, and 1 delayed reminder), empirically verify <code>getWaiting(0, 0)</code> vs. <code>getWaiting(-1, -1)</code> and <code>job.delay</code> vs. <code>job.opts.delay</code>, and compute exact p50/p95/p99 latencies:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-8-1-giam-sat/01-do-sau-do-tre-phan-vi.mjs</span>
<span class="tok-comment">// Demo 1: Measure full Depth, verify Oldest Waiting Job order, split Wait vs Processing p50/p95/p99,</span>
<span class="tok-comment">// track retries/failures, and verify Worker Liveness via getWorkersCount().</span>
import { Queue, Worker, UnrecoverableError } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const timer = setTimeout(() =&gt; { console.error('Timeout 18s!'); process.exit(1); }, 18000);
timer.unref();

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[idx];
}

function summarize(label, values) {
  const s = [...values].sort((a, b) =&gt; a - b);
  const avg = s.length ? Math.round(s.reduce((a, b) =&gt; a + b, 0) / s.length) : 0;
  return &#96;&#36;{label}: count=&#36;{s.length} avg=&#36;{avg}ms p50=&#36;{percentile(s, 50)}ms p95=&#36;{percentile(s, 95)}ms p99=&#36;{percentile(s, 99)}ms max=&#36;{s[s.length - 1] ?? 0}ms&#96;;
}

const redis = await batRedisTam(18641);
const connection = { host: '127.0.0.1', port: redis.port, maxRetriesPerRequest: null };
const queueName = 'labflow-notify-obs';
const queue = new Queue(queueName, {
  connection: { host: '127.0.0.1', port: redis.port },
  prefix: 'labflow',
  defaultJobOptions: { removeOnComplete: { count: 200 }, removeOnFail: { count: 100 } },
});

let worker;
try {
  <span class="tok-comment">// 1) Seed mixed jobs before starting Worker to observe Depth &amp; verify Oldest Waiting Job</span>
  await queue.add('send-email', { bookingId: 'BK-001', kind: 'normal', workMs: 15 }, { jobId: 'em-01' });
  await sleep(35);
  await queue.add('send-email', { bookingId: 'BK-002', kind: 'normal', workMs: 15 }, { jobId: 'em-02' });
  await sleep(35);

  const batch = [];
  for (let i = 3; i &lt;= 18; i++) {
    batch.push({
      name: 'send-email',
      data: { bookingId: &#96;BK-&#36;{String(i).padStart(3, '0')}&#96;, kind: 'normal', workMs: 12 + (i % 4) * 4 },
      opts: { jobId: &#96;em-&#36;{String(i).padStart(2, '0')}&#96; },
    });
  }
  batch.push({ name: 'send-email', data: { bookingId: 'BK-019', kind: 'slow-smtp', workMs: 180 }, opts: { jobId: 'em-19' } });
  batch.push({ name: 'send-email', data: { bookingId: 'BK-020', kind: 'slow-smtp', workMs: 220 }, opts: { jobId: 'em-20' } });
  batch.push({ name: 'send-email', data: { bookingId: 'BK-021', kind: 'flaky-smtp', workMs: 20 }, opts: { jobId: 'em-21', attempts: 3, backoff: { type: 'fixed', delay: 60 } } });
  batch.push({ name: 'send-email', data: { bookingId: 'BK-022', kind: 'flaky-smtp', workMs: 20 }, opts: { jobId: 'em-22', attempts: 3, backoff: { type: 'fixed', delay: 60 } } });
  batch.push({ name: 'send-email', data: { bookingId: 'BK-023', kind: 'bad-address', workMs: 10 }, opts: { jobId: 'em-23', attempts: 3 } });
  await queue.addBulk(batch);

  <span class="tok-comment">// 1 prioritized job (lives in prioritized set, NOT wait!) and 1 future delayed reminder</span>
  await queue.add('send-otp', { bookingId: 'BK-VIP', kind: 'otp', workMs: 10 }, { jobId: 'otp-01', priority: 1 });
  await queue.add('send-reminder', { bookingId: 'BK-REM', kind: 'reminder', workMs: 15 }, { jobId: 'rem-01', delay: 140 });

  const preCounts = await queue.getJobCounts();
  const [firstWaiting] = await queue.getWaiting(0, 0);
  const [lastWaiting] = await queue.getWaiting(-1, -1);
  const [firstPrioritized] = await queue.getPrioritized(0, 0);
  const workersBefore = await queue.getWorkersCount();

  console.log('=== 1. SNAPSHOT TRƯỚC KHI BẬT WORKER ===');
  console.log('counts:', JSON.stringify(preCounts));
  console.log(&#96;readyBacklog (waiting+prioritized+paused) = &#36;{preCounts.waiting + preCounts.prioritized + preCounts.paused} | scheduled (delayed) = &#36;{preCounts.delayed}&#96;);
  console.log(&#96;getWaiting(0, 0)  -&gt; id=&#36;{firstWaiting?.id} timestamp=&#36;{firstWaiting?.timestamp} (age=&#36;{Date.now() - firstWaiting.timestamp}ms)&#96;);
  console.log(&#96;getWaiting(-1,-1) -&gt; id=&#36;{lastWaiting?.id} timestamp=&#36;{lastWaiting?.timestamp} (age=&#36;{Date.now() - lastWaiting.timestamp}ms)&#96;);
  console.log(&#96;getPrioritized(0,0) -&gt; id=&#36;{firstPrioritized?.id} priority=&#36;{firstPrioritized?.opts?.priority} (age=&#36;{Date.now() - firstPrioritized.timestamp}ms)&#96;);
  console.log(&#96;workersConnected (trước khi bật) = &#36;{workersBefore}&#96;);

  <span class="tok-comment">// 2) Start Worker and record latencies on completion/failure</span>
  const queueWaitSamples = [], processingSamples = [], endToEndSamples = [];
  let remJobDelay = null, remOptsDelay = null;
  let rawReminderWait = 0, adjustedReminderWait = 0, retryCount = 0, completedCount = 0, failedCount = 0;
  let resolveDone;
  const allDone = new Promise((r) =&gt; { resolveDone = r; });
  const checkDone = () =&gt; { if (completedCount + failedCount &gt;= 25) resolveDone(); };

  worker = new Worker(
    queueName,
    async (job) =&gt; {
      if (job.data.kind === 'bad-address') throw new UnrecoverableError('Invalid email syntax: missing @');
      if (job.data.kind === 'flaky-smtp' &amp;&amp; job.attemptsMade === 0) {
        retryCount++;
        throw new Error('SMTP 421 temporary busy');
      }
      <span class="tok-comment">// Simulated mail send (no external Mailpit needed here)</span>
      await sleep(job.data.workMs);
      return { deliveredTo: job.data.bookingId, attempts: job.attemptsMade + 1 };
    },
    { connection, prefix: 'labflow', concurrency: 4 },
  );

  await worker.waitUntilReady();
  const workersDuring = await queue.getWorkersCount();

  worker.on('completed', (job) =&gt; {
    completedCount++;
    <span class="tok-comment">// BullMQ 5 subtlety: job.delay resets to 0 after promotion, so read job.opts.delay;</span>
    <span class="tok-comment">// and job.attemptsMade is already 1 when the 'completed' event fires on first attempt!</span>
    const configuredDelay = job.opts?.delay || 0;
    const scheduledAt = job.timestamp + configuredDelay;
    const waitMs = Math.max(0, job.processedOn - scheduledAt);
    const procMs = Math.max(0, job.finishedOn - job.processedOn);
    const e2eMs = Math.max(0, job.finishedOn - scheduledAt);

    if (job.id === 'rem-01') {
      remJobDelay = job.delay;
      remOptsDelay = job.opts?.delay;
      rawReminderWait = job.processedOn - job.timestamp;
      adjustedReminderWait = waitMs;
    } else if (job.attemptsMade === 1) {
      queueWaitSamples.push(waitMs);
    }
    processingSamples.push(procMs);
    endToEndSamples.push(e2eMs);
    checkDone();
  });

  worker.on('failed', (job, err) =&gt; {
    if (!job) return;
    if (err?.name === 'UnrecoverableError' || job.attemptsMade &gt;= (job.opts.attempts || 1)) {
      failedCount++;
      checkDone();
    }
  });

  await allDone;
  const postCounts = await queue.getJobCounts();

  console.log('&#92;n=== 2. KẾT QUẢ ĐO ĐỘ TRỄ, LỖI &amp; SỨC SỐNG WORKER ===');
  console.log(&#96;workersConnected (đang chạy) = &#36;{workersDuring}&#96;);
  console.log(summarize('queueWaitMs  (chờ trong hàng)', queueWaitSamples));
  console.log(summarize('processingMs (thời gian chạy)', processingSamples));
  console.log(summarize('endToEndMs   (tổng từ lúc hẹn)', endToEndSamples));
  console.log(&#96;kiểm chứng job.delay (rem-01 trong completed): job.delay=&#36;{remJobDelay} | job.opts.delay=&#36;{remOptsDelay}&#96;);
  console.log(&#96;bẫy job delay (rem-01, delay=140ms): nếu quên trừ delay = &#36;{rawReminderWait}ms | đúng (trừ opts.delay) = &#36;{adjustedReminderWait}ms&#96;);
  console.log(&#96;tổng kết lỗi: completed=&#36;{completedCount} | terminalFailed=&#36;{failedCount} | transientRetries=&#36;{retryCount} | retryRatio=&#36;{((retryCount / 25) * 100).toFixed(1)}%&#96;);
  console.log('postCounts:', JSON.stringify(postCounts));

  await worker.close();
  worker = undefined;
  console.log(&#96;workersConnected (sau worker.close) = &#36;{await queue.getWorkersCount()}&#96;);
} finally {
  if (worker) await worker.close();
  await queue.close();
  await redis.tat();
}</code></pre>

<div class="out">=== 1. SNAPSHOT TRƯỚC KHI BẬT WORKER ===
counts: {"active":0,"completed":0,"delayed":1,"failed":0,"paused":0,"prioritized":1,"waiting":23,"waiting-children":0}
readyBacklog (waiting+prioritized+paused) = 24 | scheduled (delayed) = 1
getWaiting(0, 0)  -&gt; id=em-01 timestamp=1796584931060 (age=84ms)
getWaiting(-1,-1) -&gt; id=em-23 timestamp=1796584931137 (age=7ms)
getPrioritized(0,0) -&gt; id=otp-01 priority=1 (age=5ms)
workersConnected (trước khi bật) = 0

=== 2. KẾT QUẢ ĐO ĐỘ TRỄ, LỖI &amp; SỨC SỐNG WORKER ===
workersConnected (đang chạy) = 1
queueWaitMs  (chờ trong hàng): count=21 avg=56ms p50=52ms p95=95ms p99=95ms max=95ms
processingMs (thời gian chạy): count=24 avg=34ms p50=19ms p95=183ms p99=222ms max=222ms
endToEndMs   (tổng từ lúc hẹn): count=24 avg=101ms p50=77ms p95=273ms p99=317ms max=317ms
kiểm chứng job.delay (rem-01 trong completed): job.delay=0 | job.opts.delay=140
bẫy job delay (rem-01, delay=140ms): nếu quên trừ delay = 175ms | đúng (trừ opts.delay) = 35ms
tổng kết lỗi: completed=24 | terminalFailed=1 | transientRetries=2 | retryRatio=8.0%
postCounts: {"active":0,"completed":24,"delayed":0,"failed":1,"paused":0,"prioritized":0,"waiting":0,"waiting-children":0}
workersConnected (sau worker.close) = 0</div>

<p><em>(Single live run measured on the authoring machine — macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6; exact millisecond timings will vary on your machine.)</em> Look closely at four numbers in that output:</p>
<ol>
  <li><strong><code>getWaiting(0, 0)</code> vs. <code>getWaiting(-1, -1)</code>:</strong> Index <code>0</code> returned <code>em-01</code> (age <code>84 ms</code>, oldest), while <code>-1</code> returned <code>em-23</code> (age <code>7 ms</code>, newest). And <code>otp-01</code> sat in <code>prioritized: 1</code> (age <code>5 ms</code>), completely invisible if you only read <code>getWaiting(0, 0)</code>.</li>
  <li><strong>Average hides the tail:</strong> <code>processingMs</code> shows <code>avg = 34 ms</code> and <code>p50 = 19 ms</code> (looks great!), while <code>p95 = 183 ms</code> and <code>p99 = 222 ms</code> — roughly <strong>10× slower than the median</strong> — instantly exposing the two slow SMTP calls.</li>
  <li><strong>The <code>job.delay</code> reset gotcha (verified live):</strong> For <code>rem-01</code> (configured with <code>delay: 140</code>), the <code>completed</code> handler explicitly printed <code>job.delay=0 | job.opts.delay=140</code>. Subtracting <code>job.opts.delay</code> gives the true queue wait of <code>35 ms</code>, whereas reading <code>job.delay</code> (now <code>0</code>) or forgetting delay altogether reports <code>175 ms</code> (or <strong>24 hours</strong> for a 24-hour booking reminder!).</li>
  <li><strong>Retries vs. terminal failures:</strong> Only <code>1</code> job landed in <code>failed</code>, yet <code>transientRetries = 2</code> (<code>8.0%</code> retry ratio) revealed early SMTP flakiness.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — Subtracting <code>job.delay</code> instead of <code>job.opts.delay</code> (or forgetting <code>attemptsMade === 1</code> in <code>completed</code>).</strong> In BullMQ 5, once a delayed job moves into <code>wait</code> and finishes, <code>job.delay</code> is reset to <code>0</code> while the original delay stays in <code>job.opts.delay</code>. Similarly, inside the worker processor function <code>job.attemptsMade</code> starts at <code>0</code> on the first attempt, but by the time the <code>worker.on('completed', job)</code> event fires, BullMQ has incremented <code>job.attemptsMade</code> to <code>1</code> (so filtering by <code>job.attemptsMade === 0</code> inside <code>completed</code> matches nothing and silently drops every sample). Always verify telemetry formulas against a real local test run — silent bugs in your metrics code are worse than no metrics because they give false confidence.</p></div>

<h3>3. Built-in Prometheus metrics in BullMQ 5: <code>getMetrics()</code>, <code>exportPrometheusMetrics()</code>, and the cardinality trap</h3>
<p>Many Node.js teams write custom Redis polling scripts from scratch without realizing BullMQ 5 ships with two native telemetry features right inside <code>Worker</code> and <code>Queue</code>:</p>
<ul>
  <li><strong>Minute-bucket throughput counters (<code>metrics: { maxDataPoints }</code> on <code>Worker</code>):</strong> Passing <code>metrics: { maxDataPoints: MetricsTime.ONE_HOUR }</code> (or <code>MetricsTime.TWO_WEEKS</code>) instructs the worker's Lua completion/failure scripts to record completed and failed job counts per 1-minute bucket inside Redis, readable via <code>await queue.getMetrics('completed')</code> and <code>await queue.getMetrics('failed')</code>. <strong>Catch:</strong> this option is <em>off by default</em>! If you forget to enable it on the Worker, <code>getMetrics('completed').meta.count</code> stays <code>0</code> forever even after millions of completed jobs.</li>
  <li><strong>Native Prometheus exposition (<code>queue.exportPrometheusMetrics(globalVariables)</code>):</strong> Verified directly in <code>bullmq@5.81.6</code> (<code>queue-getters.js</code>), this method outputs standard Prometheus text format with <code>bullmq_job_count{queue, state}</code> (gauge for all 8 states), <code>bullmq_job_completed_total</code> (counter), and <code>bullmq_job_failed_total</code> (counter), plus any static global labels you pass such as <code>{ app: 'labflow', env: 'staging' }</code>.</li>
</ul>

<p>However, <code>exportPrometheusMetrics()</code> alone leaves three vital production gaps: it does <strong>not</strong> export (1) <code>oldest_waiting_seconds</code>, (2) latency histograms (for computing p95/p99 via PromQL <code>histogram_quantile</code>), or (3) <code>stalled_total</code>, <code>retries_total</code>, and <code>workers_connected</code>. The production pattern is to combine <code>exportPrometheusMetrics()</code> with lightweight custom gauges, counters, and histograms in one internal <code>/metrics</code> HTTP endpoint.</p>

<p>Before you add labels to custom metrics, remember the cardinal rule from <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-4-luc-luong-nhan">Observability 4.4 (Label cardinality)</a> and <a href="/courses/nodejs/learn?lessonSlug=nodejs-15-4-metrics-prometheus">Node.js 15.4 (Metrics and the 939 MB label)</a>: <strong>never put unbounded values</strong> like <code>jobId</code>, <code>userId</code>, <code>bookingId</code>, or raw <code>err.message</code> into Prometheus labels. Every unique label combination creates a brand-new time series in RAM. Stick to bounded, low-cardinality labels: <code>queue</code>, <code>job_name</code>, <code>state</code>, <code>env</code>, and a fixed enum like <code>error_class</code> (<code>smtp_timeout</code>, <code>validation_error</code>, <code>rate_limit</code>). Put <code>bookingId</code> and <code>correlationId</code> in structured logs instead (covered in <a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Lesson 9.2</a>).</p>

<p><strong>Run Demo 2</strong> to prove the forgotten-<code>metrics</code> trap, observe a real <code>stalled</code> event (including collateral lock loss on a sibling concurrent job!), and scrape a real local HTTP <code>/metrics</code> server on <code>127.0.0.1:18643</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-8-1-giam-sat/02-chi-so-bullmq-prometheus.mjs</span>
<span class="tok-comment">// Demo 2: Built-in BullMQ 5 metrics (MetricsTime, getMetrics, exportPrometheusMetrics)</span>
<span class="tok-comment">// combined with custom duration histogram, stalled counter, and local /metrics HTTP endpoint.</span>
import http from 'node:http';
import { Queue, Worker, MetricsTime, UnrecoverableError } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const timer = setTimeout(() =&gt; { console.error('Timeout 18s!'); process.exit(1); }, 18000);
timer.unref();

function blockCpuSync(ms) {
  const end = Date.now() + ms;
  while (Date.now() &lt; end) { <span class="tok-comment">/* intentionally block event loop to trigger stalled */</span> }
}

const redis = await batRedisTam(18642);
const baseConn = { host: '127.0.0.1', port: redis.port };
const workerConn = { host: '127.0.0.1', port: redis.port, maxRetriesPerRequest: null };

const queueNoMetrics = new Queue('labflow-no-metrics', { connection: baseConn, prefix: 'labflow' });
const queueMain = new Queue('labflow-email-metrics', {
  connection: baseConn,
  prefix: 'labflow',
  defaultJobOptions: { removeOnComplete: { count: 100 }, removeOnFail: { count: 100 } },
});

const durationBuckets = [0.05, 0.1, 0.25, 0.5];
const bucketCounts = new Map(durationBuckets.map((b) =&gt; [b, 0]));
let durationInf = 0, durationSum = 0, durationCount = 0, stalledTotal = 0, retriesTotal = 0;
const failureByClass = { smtp_timeout: 0, validation_error: 0 };

let workerA, workerB, server;
try {
  <span class="tok-comment">// 1) Prove the trap: Worker WITHOUT metrics option -&gt; getMetrics() stays 0</span>
  let doneA;
  const pA = new Promise((r) =&gt; { doneA = r; });
  workerA = new Worker('labflow-no-metrics', async () =&gt; 'ok', { connection: workerConn, prefix: 'labflow' });
  workerA.on('completed', () =&gt; doneA());
  await queueNoMetrics.add('ping', { id: 1 });
  await pA;
  const mA = await queueNoMetrics.getMetrics('completed');
  console.log('=== 1. SO SÁNH BẬT / QUÊN BẬT Worker.metrics ===');
  console.log(&#96;Worker KHÔNG cấu hình metrics -&gt; getMetrics('completed').meta.count = &#36;{mA.meta.count} (dù 1 job đã completed!)&#96;);
  await workerA.close();
  workerA = undefined;

  <span class="tok-comment">// 2) Main Worker WITH metrics enabled + stalled/retry/histogram collectors</span>
  let finishedMain = 0, doneMain;
  const pMain = new Promise((r) =&gt; { doneMain = r; });

  workerB = new Worker(
    'labflow-email-metrics',
    async (job) =&gt; {
      if (job.data.mode === 'bad-input') throw new UnrecoverableError('validation_error: empty recipient');
      if (job.data.mode === 'flaky' &amp;&amp; job.attemptsMade === 0) {
        retriesTotal++;
        throw new Error('smtp_timeout: 421 busy');
      }
      if (job.data.mode === 'stall-once' &amp;&amp; job.stalledCounter === 0) {
        blockCpuSync(260); <span class="tok-comment">// exceeds lockDuration (120ms) -&gt; triggers stalled</span>
        return { recovered: false };
      }
      await sleep(job.data.workMs);
      return { sent: true };
    },
    {
      connection: workerConn,
      prefix: 'labflow',
      concurrency: 2,
      lockDuration: 120,
      stalledInterval: 150,
      maxStalledCount: 2,
      metrics: { maxDataPoints: MetricsTime.ONE_HOUR },
    },
  );

  workerB.on('error', (err) =&gt; { console.log(&#96;[worker error] &#36;{err.message}&#96;); });
  workerB.on('stalled', (jobId) =&gt; {
    stalledTotal++;
    console.log(&#96;[worker stalled] jobId=&#36;{jobId} (stalledTotal=&#36;{stalledTotal})&#96;);
  });

  workerB.on('completed', (job) =&gt; {
    const sec = Math.max(0, (job.finishedOn - job.processedOn) / 1000);
    durationCount++;
    durationSum += sec;
    durationInf++;
    for (const b of durationBuckets) {
      if (sec &lt;= b) bucketCounts.set(b, bucketCounts.get(b) + 1);
    }
    if (++finishedMain &gt;= 6) doneMain();
  });

  workerB.on('failed', (job, err) =&gt; {
    if (!job) return;
    if (err?.name === 'UnrecoverableError' || job.attemptsMade &gt;= (job.opts.attempts || 1)) {
      if (String(err?.message).includes('validation_error')) failureByClass.validation_error++;
      else failureByClass.smtp_timeout++;
      if (++finishedMain &gt;= 6) doneMain();
    }
  });

  await workerB.waitUntilReady();
  await queueMain.addBulk([
    { name: 'confirm-booking', data: { mode: 'ok', workMs: 25 }, opts: { jobId: 'm-1' } },
    { name: 'confirm-booking', data: { mode: 'ok', workMs: 70 }, opts: { jobId: 'm-2' } },
    { name: 'confirm-booking', data: { mode: 'ok', workMs: 140 }, opts: { jobId: 'm-3' } },
    { name: 'confirm-booking', data: { mode: 'flaky', workMs: 30 }, opts: { jobId: 'm-4', attempts: 2, backoff: { type: 'fixed', delay: 50 } } },
    { name: 'confirm-booking', data: { mode: 'bad-input', workMs: 10 }, opts: { jobId: 'm-5', attempts: 2 } },
    { name: 'heavy-pdf', data: { mode: 'stall-once', workMs: 20 }, opts: { jobId: 'm-6' } },
  ]);

  await pMain;
  <span class="tok-comment">// Pause queue and enqueue 1 job so oldest_waiting_seconds &amp; paused gauge show non-zero values</span>
  await queueMain.pause();
  await queueMain.add('confirm-booking', { mode: 'ok', workMs: 10 }, { jobId: 'm-paused-1' });
  await sleep(60);

  const completedMetrics = await queueMain.getMetrics('completed');
  const failedMetrics = await queueMain.getMetrics('failed');
  console.log(&#96;Worker CÓ cấu hình metrics -&gt; completed.meta.count=&#36;{completedMetrics.meta.count}, failed.meta.count=&#36;{failedMetrics.meta.count}, stalledTotal=&#36;{stalledTotal}, retriesTotal=&#36;{retriesTotal}&#96;);

  <span class="tok-comment">// 3) Serve combined Prometheus text format on 127.0.0.1:18643/metrics</span>
  server = http.createServer(async (req, res) =&gt; {
    if (req.url !== '/metrics') { res.writeHead(404); res.end('Not Found'); return; }
    const builtIn = await queueMain.exportPrometheusMetrics({ app: 'labflow', env: 'staging' });
    const [[oldestWait], [oldestPrio]] = await Promise.all([
      queueMain.getWaiting(0, 0),
      queueMain.getPrioritized(0, 0),
    ]);
    const oldestCandidates = [oldestWait, oldestPrio].filter(Boolean);
    const oldestTs = oldestCandidates.length
      ? Math.min(...oldestCandidates.map((j) =&gt; j.timestamp))
      : null;
    const oldestAgeSec = oldestTs ? ((Date.now() - oldestTs) / 1000).toFixed(3) : '0';
    const workersUp = await queueMain.getWorkersCount();
    const isPaused = (await queueMain.isPaused()) ? 1 : 0;

    const custom = [
      '# HELP labflow_queue_workers_connected Connected BullMQ workers for queue',
      '# TYPE labflow_queue_workers_connected gauge',
      &#96;labflow_queue_workers_connected{queue="labflow-email-metrics", env="staging"} &#36;{workersUp}&#96;,
      '# HELP labflow_queue_paused Whether the queue is paused (1=paused, 0=active)',
      '# TYPE labflow_queue_paused gauge',
      &#96;labflow_queue_paused{queue="labflow-email-metrics", env="staging"} &#36;{isPaused}&#96;,
      '# HELP labflow_queue_oldest_waiting_seconds Age of oldest waiting job in seconds',
      '# TYPE labflow_queue_oldest_waiting_seconds gauge',
      &#96;labflow_queue_oldest_waiting_seconds{queue="labflow-email-metrics", env="staging"} &#36;{oldestAgeSec}&#96;,
      '# HELP labflow_job_stalled_total Total stalled events observed',
      '# TYPE labflow_job_stalled_total counter',
      &#96;labflow_job_stalled_total{queue="labflow-email-metrics", env="staging"} &#36;{stalledTotal}&#96;,
      '# HELP labflow_job_retries_total Total transient retries observed',
      '# TYPE labflow_job_retries_total counter',
      &#96;labflow_job_retries_total{queue="labflow-email-metrics", env="staging"} &#36;{retriesTotal}&#96;,
      '# HELP labflow_job_terminal_failures_total Terminal failures by low-cardinality error class',
      '# TYPE labflow_job_terminal_failures_total counter',
      &#96;labflow_job_terminal_failures_total{queue="labflow-email-metrics", error_class="validation_error"} &#36;{failureByClass.validation_error}&#96;,
      &#96;labflow_job_terminal_failures_total{queue="labflow-email-metrics", error_class="smtp_timeout"} &#36;{failureByClass.smtp_timeout}&#96;,
      '# HELP labflow_job_duration_seconds Job processing duration histogram',
      '# TYPE labflow_job_duration_seconds histogram',
      ...durationBuckets.map((b) =&gt; &#96;labflow_job_duration_seconds_bucket{queue="labflow-email-metrics", le="&#36;{b}"} &#36;{bucketCounts.get(b)}&#96;),
      &#96;labflow_job_duration_seconds_bucket{queue="labflow-email-metrics", le="+Inf"} &#36;{durationInf}&#96;,
      &#96;labflow_job_duration_seconds_sum{queue="labflow-email-metrics"} &#36;{durationSum.toFixed(4)}&#96;,
      &#96;labflow_job_duration_seconds_count{queue="labflow-email-metrics"} &#36;{durationCount}&#96;,
    ].join('&#92;n');

    res.writeHead(200, { 'Content-Type': 'text/plain; version=0.0.4; charset=utf-8' });
    res.end(&#96;&#36;{builtIn}&#92;n&#36;{custom}&#92;n&#96;);
  });

  await new Promise((r) =&gt; server.listen(18643, '127.0.0.1', r));
  const resp = await fetch('http://127.0.0.1:18643/metrics');
  console.log('&#92;n=== 2. OUTPUT THẬT TỪ GET http://127.0.0.1:18643/metrics ===');
  console.log((await resp.text()).trim());
} finally {
  if (server) await new Promise((r) =&gt; server.close(r));
  if (workerA) await workerA.close();
  if (workerB) await workerB.close();
  await queueNoMetrics.close();
  await queueMain.close();
  await redis.tat();
}</code></pre>

<div class="out">=== 1. SO SÁNH BẬT / QUÊN BẬT Worker.metrics ===
Worker KHÔNG cấu hình metrics -&gt; getMetrics('completed').meta.count = 0 (dù 1 job đã completed!)
[worker error] could not renew lock for job m-3
[worker error] Missing lock for job m-6. moveToFinished
[worker error] Missing lock for job m-3. moveToFinished
[worker error] Missing lock for job m-6. moveToFinished
[worker error] Missing lock for job m-3. moveToFinished
[worker stalled] jobId=m-6 (stalledTotal=1)
[worker stalled] jobId=m-3 (stalledTotal=2)
Worker CÓ cấu hình metrics -&gt; completed.meta.count=5, failed.meta.count=1, stalledTotal=2, retriesTotal=1

=== 2. OUTPUT THẬT TỪ GET http://127.0.0.1:18643/metrics ===
# HELP bullmq_job_count Number of jobs in the queue by state
# TYPE bullmq_job_count gauge
bullmq_job_count{queue="labflow-email-metrics", state="active", app="labflow", env="staging"} 0
bullmq_job_count{queue="labflow-email-metrics", state="completed", app="labflow", env="staging"} 5
bullmq_job_count{queue="labflow-email-metrics", state="delayed", app="labflow", env="staging"} 0
bullmq_job_count{queue="labflow-email-metrics", state="failed", app="labflow", env="staging"} 1
bullmq_job_count{queue="labflow-email-metrics", state="paused", app="labflow", env="staging"} 1
bullmq_job_count{queue="labflow-email-metrics", state="prioritized", app="labflow", env="staging"} 0
bullmq_job_count{queue="labflow-email-metrics", state="waiting", app="labflow", env="staging"} 0
bullmq_job_count{queue="labflow-email-metrics", state="waiting-children", app="labflow", env="staging"} 0
# HELP bullmq_job_completed_total Total number of completed jobs
# TYPE bullmq_job_completed_total counter
bullmq_job_completed_total{queue="labflow-email-metrics", app="labflow", env="staging"} 5
# HELP bullmq_job_failed_total Total number of failed jobs
# TYPE bullmq_job_failed_total counter
bullmq_job_failed_total{queue="labflow-email-metrics", app="labflow", env="staging"} 1
# HELP labflow_queue_workers_connected Connected BullMQ workers for queue
# TYPE labflow_queue_workers_connected gauge
labflow_queue_workers_connected{queue="labflow-email-metrics", env="staging"} 1
# HELP labflow_queue_paused Whether the queue is paused (1=paused, 0=active)
# TYPE labflow_queue_paused gauge
labflow_queue_paused{queue="labflow-email-metrics", env="staging"} 1
# HELP labflow_queue_oldest_waiting_seconds Age of oldest waiting job in seconds
# TYPE labflow_queue_oldest_waiting_seconds gauge
labflow_queue_oldest_waiting_seconds{queue="labflow-email-metrics", env="staging"} 0.072
# HELP labflow_job_stalled_total Total stalled events observed
# TYPE labflow_job_stalled_total counter
labflow_job_stalled_total{queue="labflow-email-metrics", env="staging"} 2
# HELP labflow_job_retries_total Total transient retries observed
# TYPE labflow_job_retries_total counter
labflow_job_retries_total{queue="labflow-email-metrics", env="staging"} 1
# HELP labflow_job_terminal_failures_total Terminal failures by low-cardinality error class
# TYPE labflow_job_terminal_failures_total counter
labflow_job_terminal_failures_total{queue="labflow-email-metrics", error_class="validation_error"} 1
labflow_job_terminal_failures_total{queue="labflow-email-metrics", error_class="smtp_timeout"} 0
# HELP labflow_job_duration_seconds Job processing duration histogram
# TYPE labflow_job_duration_seconds histogram
labflow_job_duration_seconds_bucket{queue="labflow-email-metrics", le="0.05"} 3
labflow_job_duration_seconds_bucket{queue="labflow-email-metrics", le="0.1"} 4
labflow_job_duration_seconds_bucket{queue="labflow-email-metrics", le="0.25"} 5
labflow_job_duration_seconds_bucket{queue="labflow-email-metrics", le="0.5"} 5
labflow_job_duration_seconds_bucket{queue="labflow-email-metrics", le="+Inf"} 5
labflow_job_duration_seconds_sum{queue="labflow-email-metrics"} 0.2940
labflow_job_duration_seconds_count{queue="labflow-email-metrics"} 5</div>

<p>Notice one dramatic real-world side effect in lines 3–9 of that live output: when <code>m-6</code> blocked the Node.js event loop for 260 ms inside a worker with <code>concurrency: 2</code>, it did not only stall itself — it also prevented BullMQ's <code>LockManager</code> (the internal timer that renews active job locks) from renewing the lock of innocent sibling job <code>m-3</code> (<code>could not renew lock for job m-3</code> → <code>stalledTotal = 2</code>)! That is why watching <code>stalled_total</code> is priceless: one bad CPU-bound job in a shared worker process poisons every concurrent job sharing its event loop.</p>

<p><strong>How Prometheus scrapes multi-process workers (do NOT expect an API <code>/metrics</code> route to see worker RAM!):</strong> In Demo 2, the worker and HTTP server lived in one script for clarity. In production, custom histograms and counters (<code>durationBuckets</code>, <code>stalledTotal</code>, <code>retriesTotal</code>) live strictly in <strong>each worker process's own RAM</strong>, not in Redis and not in your HTTP API server. Exposing <code>/metrics</code> only on your API server will never see worker processing histograms or <code>stalled</code> events! Instead, each worker process/container exposes its own internal <code>/metrics</code> port (e.g., <code>:9101</code>, <code>:9102</code>) — or merges Node.js cluster processes with <code>prom-client</code>'s <code>AggregatorRegistry</code> — while shared Redis-level queue gauges (<code>exportPrometheusMetrics()</code>, <code>oldest_waiting_seconds</code>) are exported once from a single queue-exporter (or internal API) so Prometheus does not duplicate Redis counts per worker. Prometheus then polls all targets every <code>15s</code> via <code>scrape_configs</code> and sums worker histograms in PromQL:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Worker 1 (:9101)</span><span class="lz-t">Per-process RAM metrics</span><span class="lz-d">Serves <code>/metrics</code> with its own in-memory <code>duration_seconds</code> histogram, <code>stalled_total</code>, and <code>retries_total</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Worker 2 (:9102)</span><span class="lz-t">Per-process RAM metrics</span><span class="lz-d">Independent worker process/container exposing its own <code>/metrics</code> on an internal port (or merged via <code>prom-client</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Queue Exporter (:9100)</span><span class="lz-t">Shared Redis gauges</span><span class="lz-d">Single scraper calling <code>exportPrometheusMetrics()</code>, <code>oldest_waiting_seconds</code>, and <code>workers_connected</code> once per scrape.</span></div>
  <div class="lz-step"><span class="lz-k">Prometheus (every 15s)</span><span class="lz-t">Pull &amp; aggregate</span><span class="lz-d">Scrapes all targets via <code>scrape_configs</code>, then computes cluster-wide p95 with <code>sum by (le, queue)</code>.</span></div>
</div>

<p>Here is a minimal <code>prometheus.yml</code> scrape configuration <em>(illustrative — not executed in this workspace)</em>:</p>

<pre><code class="language-yaml"><span class="tok-comment"># prometheus.yml — Scrape BullMQ workers &amp; queue exporter every 15s (illustrative, not executed)</span>
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'bullmq-workers'
    static_configs:
      - targets: ['worker-1:9101', 'worker-2:9102']

  - job_name: 'bullmq-queue-exporter'
    static_configs:
      - targets: ['queue-exporter:9100']</code></pre>

<h3>4. Operating Bull Board safely in production: RBAC, PII discipline, and protecting Redis</h3>
<p>In <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">Lesson 0.2</a>, you built a mini HTTP dashboard and saw how <code>@bull-board/express</code> mounts on Express. In production, the hard part is not rendering the UI — it is stopping Bull Board from turning into a <strong>data leak</strong>, an <strong>accidental pause button</strong>, or a <strong>Redis CPU hog</strong>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Edge / Tunnel</span><span class="lz-t">Cloudflare Access or SSH tunnel</span><span class="lz-d">Never expose <code>/ops/queues</code> to the open internet. Require Zero Trust login, VPN, or local <code>ssh -L</code> port forwarding.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Reverse Proxy</span><span class="lz-t">Nginx allow-list &amp; rate limit</span><span class="lz-d">Block public access to <code>/metrics</code> and <code>/ops/queues</code>; forward only verified internal/admin traffic with request logging.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · App RBAC</span><span class="lz-t">Read-only vs. Admin routes</span><span class="lz-d">Developers get <code>readOnlyMode: true</code> to read stack traces; only <code>OPS_ADMIN</code> reaches write actions (Retry/Pause/Clean) with audit logs.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Redis Guardrails</span><span class="lz-t">Bounded retention &amp; thin payloads</span><span class="lz-d">Enforce <code>removeOnComplete</code>/<code>removeOnFail</code> bounds and store only IDs in <code>job.data</code> so Bull Board never leaks secrets or scans 500k keys.</span></div>
</div>

<p>Four strict production rules for Bull Board:</p>
<ol>
  <li><strong>Split Read-Only viewers from Admin operators:</strong> Most of the time, developers only need to read error messages and stack traces — they do not need buttons that can <strong>Pause</strong> a production queue or <strong>Clean</strong> failed evidence. Mount two paths: a read-only board (<code>readOnlyMode: true</code>) for engineering viewers, and a separate write-enabled board restricted to on-call admins with mandatory audit logging on every mutating HTTP method (<code>POST</code>, <code>PUT</code>, <code>DELETE</code>).</li>
  <li><strong>Keep secrets and sensitive PII out of <code>job.data</code>:</strong> As taught in <a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">Lesson 1.3</a>, pass IDs (<code>{ bookingId, userId, template }</code>), never passwords, OTP codes, session tokens, or credit card numbers. Anyone who opens Bull Board sees raw JSON payloads on screen.</li>
  <li><strong>Protect single-threaded Redis from dashboard polling:</strong> Keep <code>removeOnComplete</code> (e.g., <code>{ age: 3600, count: 1000 }</code>) and <code>removeOnFail</code> (e.g., <code>{ age: 7 * 24 * 3600, count: 5000 }</code>) bounded. If 10 engineers keep Bull Board tabs open with fast polling against hundreds of thousands of retained jobs, those Redis range scans compete directly with live workers.</li>
  <li><strong>Never click "Retry All" without a root-cause check:</strong> If 1,500 jobs failed because an SMTP API key expired, clicking "Retry All" before rotating the key just creates 1,500 fresh failures and burns provider quota. And if the handler is not idempotent (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Lesson 3.2</a>), bulk-retrying partially succeeded jobs spams duplicate emails or double charges.</li>
</ol>

<p>Here is how a production Express service mounts dual-tier Bull Board routes with role enforcement and audit logging <em>(illustrative code — not executed in this workspace because <code>@bull-board/api</code>, <code>@bull-board/express</code>, and <code>express</code> are not installed here; the underlying queue inspection, metrics, and pause/resume controls ran live in Demos 1–3)</em>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// ops-bull-board.ts — Production dual-role Bull Board mount (illustrative, requires @bull-board/* &amp; express)</span>
import type { Request, Response, NextFunction, Express } from 'express';
import { createBullBoard } from '@bull-board/api';
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { ExpressAdapter } from '@bull-board/express';
import type { Queue } from 'bullmq';

function requireRole(allowed: ReadonlyArray&lt;string&gt;) {
  return (req: Request, res: Response, next: NextFunction) =&gt; {
    const role = (req as Request &amp; { user?: { role: string } }).user?.role;
    if (!role || !allowed.includes(role)) {
      return res.status(403).json({ error: 'Forbidden: insufficient ops role' });
    }
    return next();
  };
}

function auditQueueMutations(req: Request, _res: Response, next: NextFunction) {
  if (req.method !== 'GET' &amp;&amp; req.method !== 'HEAD') {
    const actor = (req as Request &amp; { user?: { id: string } }).user?.id ?? 'unknown';
    console.info(JSON.stringify({
      event: 'bull_board_mutation',
      actor,
      method: req.method,
      path: req.originalUrl,
      ip: req.ip,
      at: new Date().toISOString(),
    }));
  }
  next();
}

export function mountHardenedBullBoard(app: Express, queues: Queue[]) {
  <span class="tok-comment">// 1) Read-only board for developers &amp; QA: inspect payloads/errors, cannot pause/retry/clean</span>
  const readOnlyServer = new ExpressAdapter();
  readOnlyServer.setBasePath('/ops/queues/readonly');
  createBullBoard({
    queues: queues.map((q) =&gt; new BullMQAdapter(q, { readOnlyMode: true })),
    serverAdapter: readOnlyServer,
  });
  app.use('/ops/queues/readonly', requireRole(['DEV', 'OPS_ADMIN']), readOnlyServer.getRouter());

  <span class="tok-comment">// 2) Write-enabled board for on-call admins only + mandatory audit log</span>
  const adminServer = new ExpressAdapter();
  adminServer.setBasePath('/ops/queues/admin');
  createBullBoard({
    queues: queues.map((q) =&gt; new BullMQAdapter(q, { readOnlyMode: false })),
    serverAdapter: adminServer,
  });
  app.use(
    '/ops/queues/admin',
    requireRole(['OPS_ADMIN']),
    auditQueueMutations,
    adminServer.getRouter(),
  );
}</code></pre>

<div class="note-ct"><strong>Real-world note from cuongthai.com:</strong> On a single 6 GB RAM VPS behind Cloudflare → nginx → Docker Compose, you do not need to publish Bull Board on a public subdomain at all. Binding an internal admin port strictly to <code>127.0.0.1</code> on the VPS and opening it via an SSH tunnel when debugging keeps the public attack surface at zero while costing almost zero extra RAM. And remember the <strong>10/10/2026</strong> incident on cuongthai.com (where local dev pointed at production keys, creating 98 test files on R2 and sending real emails): always pass explicit <code>env</code> labels (<code>dev</code> vs. <code>prod</code>) and distinct Redis prefixes so a developer never opens or clicks Retry on the production board by mistake.</div>

<h3>5. Alerting without 3 a.m. burnout: thresholds, sustained windows, hysteresis, and Dead-Man's Switch</h3>
<p>As <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-4-met-moi-va-truc-ca">Observability 9.4 (Alert fatigue and solo on-call)</a> explains, an alert that cries wolf every night gets muted — and the night you mute it is the night production actually dies. Good queue alerts follow two golden principles: <strong>alert on user-facing symptoms (job age, failure spike, zero drain), not raw counts</strong>, and <strong>require proof that a problem is sustained</strong>.</p>

<table>
  <thead>
    <tr>
      <th>Alert Rule</th>
      <th>Signal &amp; Condition</th>
      <th>Sustained Window (<code>for</code>)</th>
      <th>Severity</th>
      <th>First Runbook Check</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Oldest Ready Job Age &gt; SLA</strong></td>
      <td><code>oldest_waiting_seconds &gt; 60</code> (OTP: <code>15</code>, bulk: <code>1800</code>) — measured across <code>min(getWaiting(0,0), getPrioritized(0,0))</code>, or use a dedicated no-priority queue for OTP</td>
      <td>2–3 consecutive polls (e.g., 2 min)</td>
      <td><strong>CRITICAL</strong></td>
      <td>Check <code>workers_connected</code>, <code>isPaused</code>, then processing latency p95</td>
    </tr>
    <tr>
      <td><strong>Backlog Growing Steadily</strong></td>
      <td><code>waiting + prioritized</code> rises over 5 consecutive minutes (arrival &gt; drain)</td>
      <td>5 min</td>
      <td><strong>WARNING</strong></td>
      <td>Check if traffic spiked or downstream slowed; scale workers (<a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Lesson 8.3</a>)</td>
    </tr>
    <tr>
      <td><strong>Terminal Failure Spike</strong></td>
      <td>Failed jobs &ge; 5% of total (or &ge; 10 jobs) in 5 min (excluding client 4xx)</td>
      <td>1–2 min</td>
      <td><strong>CRITICAL</strong></td>
      <td>Open read-only Bull Board, inspect stack trace &amp; upstream status before Retry</td>
    </tr>
    <tr>
      <td><strong>Stalled Jobs Appearing</strong></td>
      <td><code>increase(stalled_total[5m]) &gt; 0</code></td>
      <td>Immediate / 2 events</td>
      <td><strong>WARNING</strong> (escalate to CRITICAL if repeating)</td>
      <td>Check container OOM (<code>Exited 137</code>), crashes, or CPU-blocking code</td>
    </tr>
    <tr>
      <td><strong>Zero Workers / Accidental Pause</strong></td>
      <td><code>(workers_connected == 0 || paused == 1) &amp;&amp; readyBacklog &gt; 0</code></td>
      <td>1–2 min</td>
      <td><strong>CRITICAL</strong></td>
      <td>Inspect Docker container status / audit log for accidental Bull Board Pause</td>
    </tr>
    <tr>
      <td><strong>Dead-Man's Switch (Missing Heartbeat)</strong></td>
      <td>Scheduled job (backup, nightly report) did not ping within <code>expectedInterval + grace</code></td>
      <td>1 breach past deadline</td>
      <td><strong>WARNING / CRITICAL</strong></td>
      <td>Check BullMQ Job Scheduler, Redis connectivity, and cron worker logs</td>
    </tr>
  </tbody>
</table>

<p>In production with Prometheus + Alertmanager, you translate those table rows directly into YAML alerting rules with PromQL expressions and <code>for:</code> sustained windows <em>(illustrative — not executed in this workspace)</em>:</p>

<pre><code class="language-yaml"><span class="tok-comment"># alerts-bullmq.yml — Prometheus / Alertmanager rules for BullMQ (illustrative, not executed)</span>
groups:
  - name: labflow-bullmq-alerts
    rules:
      - alert: LabFlowQueueOldestJobTooOld
        expr: labflow_queue_oldest_waiting_seconds &gt; 60
        for: 2m
        labels:
          severity: critical
        annotations:
          summary: "Queue {{ $labels.queue }} oldest ready job exceeds 60s SLA"
          runbook: "Check workers_connected, isPaused, and p95 processing duration"

      - alert: LabFlowQueueP95DurationHigh
        expr: histogram_quantile(0.95, sum by (le, queue) (rate(labflow_job_duration_seconds_bucket[5m]))) &gt; 0.5
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "Queue {{ $labels.queue }} p95 processing duration &gt; 500ms"

      - alert: LabFlowQueueStalledJobs
        expr: increase(labflow_job_stalled_total[5m]) &gt; 0
        for: 1m
        labels:
          severity: warning
        annotations:
          summary: "Stalled jobs detected on {{ $labels.queue }} (check OOM / event-loop blocking)"

      - alert: LabFlowQueueNoWorkersOrPaused
        expr: |
          (labflow_queue_workers_connected == 0 or labflow_queue_paused == 1)
          and on(queue) (sum by (queue) (bullmq_job_count{state=~"waiting|prioritized|paused"}) &gt; 0)
        for: 2m
        labels:
          severity: critical
        annotations:
          summary: "Queue {{ $labels.queue }} has ready backlog with 0 workers or paused"</code></pre>

<p>To understand how Alertmanager (or a lightweight custom watcher) eliminates noise and flapping under the hood, look at the state-machine safeguards:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">OK → PENDING (Sustained Window / <code>for</code>)</div><div class="lz-nsub">A single bad poll (e.g., a 10-second email burst) enters <code>PENDING</code> without waking anyone. If workers drain the burst before the next poll, it quietly resets to <code>OK</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">PENDING → FIRING (Send Alert + Runbook)</div><div class="lz-nsub">Only after N consecutive bad polls does the rule enter <code>FIRING</code>, emitting severity, current metric values, and a 1-line runbook link.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">FIRING (COOLDOWN = Still FIRING, Quiet)</div><div class="lz-nsub">While the condition stays broken, <code>s.status</code> stays <code>FIRING</code> — the engine simply suppresses duplicate notifications (logging <code>[COOLDOWN]</code>) until the cooldown expires (e.g., remind every 15–30 min instead of every 15 seconds).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">FIRING → HOLDING → RESOLVED (Hysteresis Recovery)</div><div class="lz-nsub">Set the recovery threshold strictly lower than the firing threshold (e.g., fire at <code>age &ge; 200 ms</code>, resolve only when <code>age &lt; 60 ms</code>). If the metric drops below 200 ms but stays above 60 ms, the engine logs <code>[HOLDING ]</code> and stays in <code>FIRING</code> so hovering near the boundary never flaps.</div></div></div>
</div>

<p>Notice how the code matches the diagram: <code>COOLDOWN</code> is <strong>not</strong> a separate <code>status</code> value — it is simply <code>FIRING</code> staying silent to prevent spam; and <code>[HOLDING ]</code> is the hysteresis buffer zone where the firing condition cleared (<code>!breached</code>) but the stricter recovery threshold (<code>isRecovered</code>) has not been met yet.</p>

<p><strong>Run Demo 3</strong> to test all four live scenarios against real BullMQ 5 queues (<code>labflow-alerts</code> + a real scheduled job via <code>upsertJobScheduler</code> on <code>labflow-nightly-cron</code> writing <code>labflow:heartbeat:nightly-report</code> to Redis on port <code>18644</code>): (A) a brief spike filtered out with zero false alarms, (B) an accidental <code>queue.pause()</code> firing CRITICAL + cooldown + hysteresis RESOLVED, (C) an SMTP 535 failure burst, and (D) removing the real Job Scheduler (<code>removeJobScheduler</code>) so the Dead-Man's Switch catches genuine cron silence in Redis even when <code>backlog = 0</code> and <code>failed = 0</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-8-1-giam-sat/03-bo-may-canh-bao-hang-doi.mjs</span>
<span class="tok-comment">// Demo 3: Stateful Queue Alert Engine (Sustained Window + Hysteresis + Cooldown + Dead-Man's Switch)</span>
<span class="tok-comment">// running 4 real production incident drills on BullMQ 5 + temporary Redis (port 18644).</span>
import { Queue, Worker, UnrecoverableError } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const timer = setTimeout(() =&gt; { console.error('Timeout 18s!'); process.exit(1); }, 18000);
timer.unref();

class QueueAlertEngine {
  constructor(rules) {
    this.rules = rules;
    this.state = new Map();
    this.sentAlerts = [];
    this.suppressedByWindow = 0;
    this.suppressedByCooldown = 0;
  }

  evaluate(snapshot, now) {
    const events = [];
    for (const rule of this.rules) {
      const s = this.state.get(rule.id) ?? { status: 'OK', badPolls: 0, lastNotifiedAt: 0 };
      const breached = rule.isBreached(snapshot, now);
      const recovered = rule.isRecovered(snapshot, now);

      if (breached) {
        s.badPolls++;
        if (s.badPolls &lt; rule.forPolls) {
          s.status = 'PENDING';
          events.push(&#96;[PENDING ] &#36;{rule.id} (&#36;{s.badPolls}/&#36;{rule.forPolls}) — &#36;{rule.detail(snapshot, now)}&#96;);
        } else {
          const cooldownPassed = now - s.lastNotifiedAt &gt;= rule.cooldownMs;
          if (s.status !== 'FIRING' || cooldownPassed) {
            s.status = 'FIRING';
            s.lastNotifiedAt = now;
            const msg = &#96;[&#36;{rule.severity}] &#36;{rule.id} FIRING — &#36;{rule.detail(snapshot, now)} | Runbook: &#36;{rule.runbook}&#96;;
            this.sentAlerts.push(msg);
            events.push(msg);
          } else {
            this.suppressedByCooldown++;
            events.push(&#96;[COOLDOWN] &#36;{rule.id} vẫn FIRING (bỏ qua spam)&#96;);
          }
        }
      } else if (s.status === 'PENDING') {
        this.suppressedByWindow++;
        s.status = 'OK';
        s.badPolls = 0;
        events.push(&#96;[FILTERED] &#36;{rule.id} tự hết sau 1 nhịp — KHÔNG đánh thức trực ca!&#96;);
      } else if (s.status === 'FIRING' &amp;&amp; recovered) {
        s.status = 'OK';
        s.badPolls = 0;
        const msg = &#96;[RESOLVED] &#36;{rule.id} đã hồi phục dưới ngưỡng hysteresis — &#36;{rule.detail(snapshot, now)}&#96;;
        this.sentAlerts.push(msg);
        events.push(msg);
      } else if (s.status === 'FIRING' &amp;&amp; !recovered) {
        events.push(&#96;[HOLDING ] &#36;{rule.id} chờ xuống dưới ngưỡng hồi phục hysteresis&#96;);
      }
      this.state.set(rule.id, s);
    }
    return events;
  }
}

const redis = await batRedisTam(18644);
const baseConn = { host: '127.0.0.1', port: redis.port };
const workerConn = { host: '127.0.0.1', port: redis.port, maxRetriesPerRequest: null };
const queue = new Queue('labflow-alerts', {
  connection: baseConn,
  prefix: 'labflow',
  defaultJobOptions: { removeOnComplete: { count: 100 }, removeOnFail: { count: 100 } },
});
const cronQueue = new Queue('labflow-nightly-cron', {
  connection: baseConn,
  prefix: 'labflow',
  defaultJobOptions: { removeOnComplete: { count: 20 }, removeOnFail: { count: 20 } },
});
const HEARTBEAT_KEY = 'labflow:heartbeat:nightly-report';
const hbRedis = await cronQueue.client;

const rules = [
  {
    id: 'OLDEST_JOB_TOO_OLD', severity: 'CRITICAL', forPolls: 2, cooldownMs: 500,
    isBreached: (m) =&gt; m.oldestAgeMs &gt;= 200,
    isRecovered: (m) =&gt; m.oldestAgeMs &lt; 60, <span class="tok-comment">// Hysteresis: fire &gt;= 200ms, resolve &lt; 60ms</span>
    detail: (m) =&gt; &#96;oldestAge=&#36;{m.oldestAgeMs}ms backlog=&#36;{m.readyBacklog}&#96;,
    runbook: 'Kiểm workersConnected, isPaused và log lỗi SMTP/DB',
  },
  {
    id: 'QUEUE_PAUSED_WITH_BACKLOG', severity: 'CRITICAL', forPolls: 2, cooldownMs: 500,
    isBreached: (m) =&gt; m.paused &amp;&amp; m.readyBacklog &gt; 0,
    isRecovered: (m) =&gt; !m.paused,
    detail: (m) =&gt; &#96;paused=&#36;{m.paused} readyBacklog=&#36;{m.readyBacklog}&#96;,
    runbook: 'Kiểm audit log xem ai vừa bấm Pause trên Bull Board',
  },
  {
    id: 'FAILURE_SPIKE', severity: 'CRITICAL', forPolls: 1, cooldownMs: 500,
    isBreached: (m) =&gt; m.newFailedInWindow &gt;= 3,
    isRecovered: (m) =&gt; m.newFailedInWindow === 0,
    detail: (m) =&gt; &#96;newFailed=&#36;{m.newFailedInWindow}&#96;,
    runbook: 'Mở Bull Board (read-only) soi stack trace trước khi Retry',
  },
  {
    id: 'HEARTBEAT_MISSING', severity: 'WARNING ', forPolls: 1, cooldownMs: 500,
    isBreached: (m, now) =&gt; now - m.lastCronHeartbeatAt &gt; 300,
    isRecovered: (m, now) =&gt; now - m.lastCronHeartbeatAt &lt;= 300,
    detail: (m, now) =&gt; &#96;nightly-report im lặng &#36;{now - m.lastCronHeartbeatAt}ms (SLA 300ms)&#96;,
    runbook: 'Kiểm Job Scheduler + logs cron báo cáo đêm (Dead-Man Switch)',
  },
];

const engine = new QueueAlertEngine(rules);
let worker, cronWorker, lastFailedTotal = 0;

async function pollOnce(label) {
  const counts = await queue.getJobCounts();
  const [[oldestWait], [oldestPrio]] = await Promise.all([
    queue.getWaiting(0, 0),
    queue.getPrioritized(0, 0),
  ]);
  const oldestCandidates = [oldestWait, oldestPrio].filter(Boolean);
  const oldestTs = oldestCandidates.length
    ? Math.min(...oldestCandidates.map((j) =&gt; j.timestamp))
    : null;
  const paused = await queue.isPaused();
  const workers = await queue.getWorkersCount();
  const hbRaw = await hbRedis.get(HEARTBEAT_KEY);
  const lastCronHeartbeatAt = hbRaw ? Number(hbRaw) : 0;
  const now = Date.now();
  const newFailedInWindow = Math.max(0, counts.failed - lastFailedTotal);
  lastFailedTotal = counts.failed;

  const snapshot = {
    readyBacklog: counts.waiting + counts.prioritized + counts.paused,
    oldestAgeMs: oldestTs ? now - oldestTs : 0,
    paused, workers, failed: counts.failed, newFailedInWindow, lastCronHeartbeatAt,
  };
  const ev = engine.evaluate(snapshot, now);
  console.log(&#96;[&#36;{label}] backlog=&#36;{snapshot.readyBacklog} oldest=&#36;{snapshot.oldestAgeMs}ms paused=&#36;{paused} workers=&#36;{workers} newFail=&#36;{newFailedInWindow} hbAge=&#36;{now - lastCronHeartbeatAt}ms&#96;);
  for (const line of ev) console.log(&#96;  -&gt; &#36;{line}&#96;);
}

try {
  <span class="tok-comment">// Real BullMQ Job Scheduler: nightly-report writes heartbeat timestamp into Redis every 120ms</span>
  let resolveFirstBeat;
  const firstBeat = new Promise((r) =&gt; { resolveFirstBeat = r; });
  cronWorker = new Worker(
    'labflow-nightly-cron',
    async () =&gt; {
      await hbRedis.set(HEARTBEAT_KEY, String(Date.now()));
      return { ok: true };
    },
    { connection: workerConn, prefix: 'labflow' },
  );
  cronWorker.once('completed', () =&gt; resolveFirstBeat());
  await cronWorker.waitUntilReady();
  await cronQueue.upsertJobScheduler('nightly-report', { every: 120 }, { name: 'nightly-report' });
  await firstBeat;

  worker = new Worker(
    'labflow-alerts',
    async (job) =&gt; {
      if (job.data.failPermanent) throw new UnrecoverableError('SMTP 535 Authentication credentials invalid');
      await sleep(job.data.workMs ?? 20);
      return 'sent';
    },
    { connection: workerConn, prefix: 'labflow', concurrency: 4 },
  );
  await worker.waitUntilReady();

  console.log('=== KỊCH BẢN A: ĐỈNH TẢI NGẮN (KHÔNG ĐÁNH THỨC GIẢ) ===');
  await queue.addBulk(Array.from({ length: 16 }, (_, i) =&gt; ({ name: 'notify', data: { workMs: 85 }, opts: { jobId: &#96;sp-&#36;{i}&#96; } })));
  await sleep(210); await pollOnce('A-poll-1');
  await sleep(240); await pollOnce('A-poll-2');

  console.log('&#92;n=== KỊCH BẢN B: QUEUE BỊ PAUSE NHẦM -&gt; FIRING -&gt; COOLDOWN -&gt; RESOLVED ===');
  await queue.pause();
  await queue.addBulk(Array.from({ length: 5 }, (_, i) =&gt; ({ name: 'notify', data: { workMs: 10 }, opts: { jobId: &#96;pz-&#36;{i}&#96; } })));
  await sleep(220); await pollOnce('B-poll-1');
  await sleep(100); await pollOnce('B-poll-2');
  await sleep(100); await pollOnce('B-poll-3');
  await queue.resume();
  await sleep(120); await pollOnce('B-poll-4');

  console.log('&#92;n=== KỊCH BẢN C: BÃO LỖI SMTP 535 (FAILURE SPIKE) ===');
  await queue.addBulk(Array.from({ length: 4 }, (_, i) =&gt; ({ name: 'notify', data: { failPermanent: true }, opts: { jobId: &#96;err-&#36;{i}&#96; } })));
  await sleep(120); await pollOnce('C-poll-1');
  await sleep(80);  await pollOnce('C-poll-2');

  console.log('&#92;n=== KỊCH BẢN D: DEAD-MAN SWITCH (JOB ĐỊNH KỲ IM LẶNG) ===');
  await cronQueue.removeJobScheduler('nightly-report'); <span class="tok-comment">// stop real cron job -&gt; Redis heartbeat stops updating</span>
  await sleep(360); await pollOnce('D-poll-1');

  console.log('&#92;n=== TỔNG KẾT BỘ MÁY CẢNH BÁO ===');
  console.log(&#96;Cảnh báo thật đã gửi (gồm RESOLVED): &#36;{engine.sentAlerts.length}&#96;);
  console.log(&#96;Cảnh báo giả bị lọc bởi cửa sổ duy trì (forPolls): &#36;{engine.suppressedByWindow}&#96;);
  console.log(&#96;Tin lặp bị chặn bởi cooldown: &#36;{engine.suppressedByCooldown}&#96;);
} finally {
  if (worker) await worker.close();
  if (cronWorker) await cronWorker.close();
  await queue.close();
  await cronQueue.close();
  await redis.tat();
}</code></pre>

<div class="out">=== KỊCH BẢN A: ĐỈNH TẢI NGẮN (KHÔNG ĐÁNH THỨC GIẢ) ===
[A-poll-1] backlog=4 oldest=217ms paused=false workers=1 newFail=0 hbAge=76ms
  -&gt; [PENDING ] OLDEST_JOB_TOO_OLD (1/2) — oldestAge=217ms backlog=4
[A-poll-2] backlog=0 oldest=0ms paused=false workers=1 newFail=0 hbAge=107ms
  -&gt; [FILTERED] OLDEST_JOB_TOO_OLD tự hết sau 1 nhịp — KHÔNG đánh thức trực ca!

=== KỊCH BẢN B: QUEUE BỊ PAUSE NHẦM -&gt; FIRING -&gt; COOLDOWN -&gt; RESOLVED ===
[B-poll-1] backlog=5 oldest=221ms paused=true workers=1 newFail=0 hbAge=36ms
  -&gt; [PENDING ] OLDEST_JOB_TOO_OLD (1/2) — oldestAge=221ms backlog=5
  -&gt; [PENDING ] QUEUE_PAUSED_WITH_BACKLOG (1/2) — paused=true readyBacklog=5
[B-poll-2] backlog=5 oldest=323ms paused=true workers=1 newFail=0 hbAge=36ms
  -&gt; [CRITICAL] OLDEST_JOB_TOO_OLD FIRING — oldestAge=323ms backlog=5 | Runbook: Kiểm workersConnected, isPaused và log lỗi SMTP/DB
  -&gt; [CRITICAL] QUEUE_PAUSED_WITH_BACKLOG FIRING — paused=true readyBacklog=5 | Runbook: Kiểm audit log xem ai vừa bấm Pause trên Bull Board
[B-poll-3] backlog=5 oldest=425ms paused=true workers=1 newFail=0 hbAge=37ms
  -&gt; [COOLDOWN] OLDEST_JOB_TOO_OLD vẫn FIRING (bỏ qua spam)
  -&gt; [COOLDOWN] QUEUE_PAUSED_WITH_BACKLOG vẫn FIRING (bỏ qua spam)
[B-poll-4] backlog=0 oldest=0ms paused=false workers=1 newFail=0 hbAge=0ms
  -&gt; [RESOLVED] OLDEST_JOB_TOO_OLD đã hồi phục dưới ngưỡng hysteresis — oldestAge=0ms backlog=0
  -&gt; [RESOLVED] QUEUE_PAUSED_WITH_BACKLOG đã hồi phục dưới ngưỡng hysteresis — paused=false readyBacklog=0

=== KỊCH BẢN C: BÃO LỖI SMTP 535 (FAILURE SPIKE) ===
[C-poll-1] backlog=0 oldest=0ms paused=false workers=1 newFail=4 hbAge=1ms
  -&gt; [CRITICAL] FAILURE_SPIKE FIRING — newFailed=4 | Runbook: Mở Bull Board (read-only) soi stack trace trước khi Retry
[C-poll-2] backlog=0 oldest=0ms paused=false workers=1 newFail=0 hbAge=1ms
  -&gt; [RESOLVED] FAILURE_SPIKE đã hồi phục dưới ngưỡng hysteresis — newFailed=0

=== KỊCH BẢN D: DEAD-MAN SWITCH (JOB ĐỊNH KỲ IM LẶNG) ===
[D-poll-1] backlog=0 oldest=0ms paused=false workers=1 newFail=0 hbAge=363ms
  -&gt; [WARNING ] HEARTBEAT_MISSING FIRING — nightly-report im lặng 363ms (SLA 300ms) | Runbook: Kiểm Job Scheduler + logs cron báo cáo đêm (Dead-Man Switch)

=== TỔNG KẾT BỘ MÁY CẢNH BÁO ===
Cảnh báo thật đã gửi (gồm RESOLVED): 7
Cảnh báo giả bị lọc bởi cửa sổ duy trì (forPolls): 1
Tin lặp bị chặn bởi cooldown: 2</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Sending queue failure alerts THROUGH the same broken queue (and alerting on fixed counts like <code>waiting &gt; 100</code>).</strong> Never push alert notifications into the very <code>email</code> queue you are monitoring: when SMTP or that worker dies, your alert sits trapped behind the exact same pileup! Deliver alerts via an independent, short-timeout HTTP webhook (Slack/Telegram/PagerDuty) or external monitor (Prometheus Alertmanager / Uptime check). Likewise, replace static count alerts (<code>waiting &gt; 100</code>) with <em>oldest job age</em> plus <em>trend</em> — 150 jobs cleared in 4 seconds is healthy throughput, whereas 2 stuck jobs sitting for 20 minutes is an outage.</p></div>

<h3>6. "What if…?" scenarios, attacker perspective, and lessons from real incidents</h3>
<p>Think through three "what if…?" failure modes before they hit you on call:</p>
<ul>
  <li><strong>What if Redis itself freezes or disconnects when Prometheus scrapes <code>/metrics</code> or Nginx hits <code>/health/queues</code>?</strong> Wrap every queue inspection call inside a strict timeout (<code>Promise.race</code> with a 1,000 ms timer) and fail fast with HTTP <code>503 Service Unavailable</code>. That lets external monitors immediately alert on <code>up == 0</code> instead of hanging your Express event loop or piling up half-open HTTP connections. (See <a href="/courses/nodejs/learn?lessonSlug=nodejs-15-6-health-check-canh-bao">Node.js 15.6</a> for health-check design.)</li>
  <li><strong>What if Redis RAM climbs toward its limit while <code>waiting</code> is still <code>0</code>?</strong> Check <code>completed</code>, <code>failed</code>, <code>delayed</code>, <code>waiting-children</code>, and Redis <code>INFO memory</code> — the usual culprits are forgetting <code>removeOnComplete</code>/<code>removeOnFail</code>, stuffing bulky payloads into <code>job.data</code>, or letting <code>delayed</code>/<code>waiting-children</code> jobs pile up indefinitely until Redis throws <code>OOM command not allowed</code>. (Note: BullMQ automatically trims the <code>events</code> stream around <code>streams.events.maxLen = 10000</code> by default, so that stream does not grow unbounded unless you explicitly raise the limit.) We cover Redis memory and scaling in <a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Lesson 8.3</a> and full diagnosis in <a href="/courses/background-jobs/learn?lessonSlug=job-9-3-su-co">Lesson 9.3</a> (plus <a href="/courses/redis/learn?lessonSlug=rd-12-4-giam-sat">Redis 12.4</a> for Redis-level alerts).</li>
  <li><strong>What if your scheduled maintenance job stops getting scheduled at all?</strong> No error is thrown and <code>failed</code> stays at <code>0</code>. Only a <strong>Dead-Man's Switch</strong> (expecting a "completed OK" ping before a deadline) detects silence.</li>
</ul>

<p><strong>Attacker perspective — how attackers abuse monitoring &amp; dashboards:</strong></p>
<ul>
  <li><strong>Publicly exposed <code>/metrics</code> endpoint (Information leak + Amplification DoS):</strong> Leaving <code>/metrics</code> reachable from the internet exposes internal queue names, business volume, and error classes — and because scraping runs multiple Redis commands per request, an attacker flooding <code>/metrics</code> with a high volume of requests per second can saturate your single-threaded Redis! <em>Defense:</em> restrict <code>/metrics</code> in Nginx to internal/localhost IPs only, and cache the scraped text payload in memory for 3–5 seconds so even heavy scraping never hammers Redis.</li>
  <li><strong>Exposed Bull Board UI:</strong> Grants attackers live PII from <code>job.data</code>, a silent denial-of-service switch (clicking <strong>Pause</strong>), and a weapon to replay side-effecting jobs via <strong>Retry</strong>. <em>Defense:</em> Cloudflare Access / VPN / SSH tunnel + RBAC (<code>readOnlyMode</code> vs. audited admin) + strict ID-only payloads + idempotent workers.</li>
  <li><strong>Alert Flooding (distraction attack):</strong> An attacker sends malformed inputs to a public form, triggering hundreds of failing jobs to flood your alert channel until engineers mute alerts — masking a real attack. <em>Defense:</em> validate inputs synchronously at the API edge before enqueuing, classify client errors (<code>4xx</code>/validation) separately from infrastructure errors (<code>5xx</code>) in metrics, and enforce grouping + cooldown in your alert engine.</li>
</ul>

<p><strong>Lessons from real incidents:</strong></p>
<ul>
  <li><strong>GitLab.com database outage (31 January 2017, official postmortem 10 February 2017):</strong> When an engineer accidentally deleted production data and turned to automated <code>pg_dump</code> backups, they discovered backups had been failing silently due to a version mismatch — and the automated failure notification emails were silently rejected by DMARC! <em>Lesson:</em> Never rely solely on "alert me when a job throws an error"; use a <strong>Dead-Man's Switch</strong> for critical recurring jobs (backups, billing, nightly reports — <a href="/courses/background-jobs/learn?lessonSlug=job-4-4-bao-tri">Lesson 4.4</a>) and test your alert delivery channel regularly.</li>
  <li><strong>cuongthai.com Dockerfile mismatch (18 August 2026) &amp; CT Work lease heartbeat:</strong> Building the backend image with the wrong Dockerfile (Alpine/musl vs. glibc Prisma engine) passed CI build and deploy checks yet sent the container into an endless crash loop causing roughly seven minutes of <code>502</code> errors — proving that "green CI" never replaces runtime health monitoring. Conversely, cuongthai.com's <strong>CT Work</strong> project tool gives AI agents time-limited task leases with required heartbeats and runs a 60-second scanner that flags expired leases as <code>Blocked</code> and notifies the owner — the exact same liveness + Dead-Man's Switch architecture you just built in Demo 3.</li>
</ul>

<h3>7. How companies do it in practice</h3>
<p>When you start your OJT internship or junior backend role, expect production teams to standardize queue monitoring with five concrete habits:</p>
<ol>
  <li><strong>Central <code>QUEUE_REGISTRY</code> (zero orphan queues):</strong> Every BullMQ queue is registered in one shared array at startup. Both <code>/metrics</code>, <code>/health/queues</code>, and Bull Board iterate over that single registry so a newly added feature queue is monitored automatically from day one.</li>
  <li><strong>Two-tier dashboard workflow (Overview → Drill-down):</strong> Grafana shows 4 golden panels per queue (Depth by state, p95 Queue Wait vs. Processing Duration, Completed/Failed/Stalled rate, Workers Connected + Redis RAM). Clicking a queue panel links straight to its locked-down Bull Board view for payload and stack-trace inspection.</li>
  <li><strong>Runbook attached to every Critical alert:</strong> Every pager alert carries a 3-step runbook: (a) verify worker/Redis/upstream health, (b) apply safe mitigation (pause non-critical queue or scale concurrency — <a href="/courses/background-jobs/learn?lessonSlug=job-8-2-docker">Lesson 8.2</a> &amp; <a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Lesson 8.3</a>), (c) verify idempotency and root-cause fix before replaying failed jobs.</li>
  <li><strong>Per-queue SLA tiers (Critical vs. Bulk):</strong> Transactional OTP/booking queues get tight SLAs (<code>oldestAge &gt; 15 s</code> → Critical), while nightly bulk digests get relaxed SLAs (<code>oldestAge &gt; 30 min</code> → Warning), preventing bulk campaigns from paging on-call engineers.</li>
  <li><strong>Monthly Alert Fire Drill:</strong> Trigger one controlled test alert on staging every month to verify Slack/PagerDuty webhooks have not expired or broken silently — and monitor how graceful deploys affect active/stalled counts (covered in <a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Lesson 8.4</a>).</li>
</ol>

<h3>8. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "Our API returns <code>202 Accepted</code> quickly with 100% HTTP uptime, yet users say confirmation emails never arrive. Which queue metrics do you check first?"</strong>
    <p><em>Model answer:</em> Check four things in order: (1) <code>workersConnected</code> and <code>isPaused</code> to confirm workers are alive and pulling work, (2) actionable depth (<code>waiting + prioritized + paused</code>) and <code>oldestWaitingAge</code> to see if jobs are stuck, (3) <code>failed</code> count, retry ratio, and <code>stalled</code> count to see if jobs are crashing or timing out, and (4) processing latency p95/p99 to see if SMTP is hanging.</p>
    <p><em>Follow-up "why":</em> "Why isn't checking <code>waiting</code> alone enough?" (Jobs might be in <code>prioritized</code> or <code>paused</code>, or workers could be crashing every job straight into <code>failed</code> so <code>waiting</code> stays at 0.)</p>
    <p><em>Common mistake:</em> Saying "I check the HTTP 500 graph" or "I open <code>console.log</code> on the API server" (the worker runs in a separate process).</p>
  </li>
  <li><strong>[Junior 1–2 years] "Between queue depth (<code>waiting = 200</code>) and oldest waiting job age (<code>oldestWaitingAge = 12 min</code>), which one should page on-call? And how do you measure wait time accurately for delayed jobs?"</strong>
    <p><em>Model answer:</em> Page on <strong>oldest waiting job age</strong> (paired with a sustained window), because depth depends on throughput: 200 jobs cleared in 5 seconds by fast workers is normal, while 2 jobs waiting 12 minutes means real user impact. For delayed jobs, subtract the scheduled delay from creation time — specifically <code>job.processedOn - (job.timestamp + (job.opts.delay || 0))</code> — because BullMQ 5 resets <code>job.delay</code> to 0 after promotion.</p>
    <p><em>Follow-up "why":</em> "Why do you still monitor queue depth if you alert on job age?" (Depth trend shows arrival rate vs. drain rate early, helping you decide when to autoscale workers before age breaches SLA.)</p>
    <p><em>Common mistake:</em> Alerting on an arbitrary static count like <code>waiting &gt; 50</code>, or including <code>delayed</code> future reminders in the backlog alarm.</p>
  </li>
  <li><strong>[Mid 2–3 years] "A team added <code>jobId</code> and <code>userId</code> labels to their BullMQ Prometheus metrics and crashed Prometheus. Why? And how do you tell whether slow queues are caused by too few workers vs. a slow third-party API?"</strong>
    <p><em>Model answer:</em> High-cardinality labels like <code>jobId</code> or <code>userId</code> create a new time series for every job/user, blowing up Prometheus RAM and disk indexes; only bounded labels (<code>queue</code>, <code>job_name</code>, <code>state</code>, <code>error_class</code>) belong in metrics. To pinpoint the bottleneck, split latency into <strong>queue wait time</strong> vs. <strong>processing duration</strong> (p95/p99): high queue wait with flat processing time means worker under-provisioning or rate limiting; flat queue wait with rising processing time means a slow downstream dependency (SMTP/DB/API).</p>
    <p><em>Follow-up "why":</em> "What if both queue wait AND processing time rise together?" (Usually the downstream dependency slowed down first, holding worker concurrency slots longer, which then caused incoming jobs to queue up behind them — fix the downstream bottleneck before blindly adding workers that could DDoS that dependency!)</p>
    <p><em>Common mistake:</em> Putting raw <code>err.message</code> (which contains dynamic IDs/URLs) as a Prometheus label, or blindly scaling worker concurrency when the database/SMTP is already saturated.</p>
  </li>
  <li><strong>[Senior 3+ years] "You run a full-stack app + BullMQ + Redis on a single 6 GB RAM VPS (like cuongthai.com). Design a lightweight monitoring and alerting setup that catches silent failures without wasting RAM or opening security holes."</strong>
    <p><em>Model answer:</em> Enable BullMQ's built-in <code>metrics: { maxDataPoints: MetricsTime.ONE_HOUR }</code> on workers and expose an internal-only <code>/metrics</code> endpoint combining <code>exportPrometheusMetrics()</code> with custom latency histograms, <code>oldest_waiting_seconds</code>, <code>stalled_total</code>, and <code>workers_connected</code> (cached 5 seconds in memory, blocked from public Nginx). Mount Bull Board only behind SSH tunnel / VPN / Cloudflare Access with split read-only vs. audited admin routes and bounded <code>removeOnComplete</code>/<code>removeOnFail</code>. Run a lightweight alert evaluator (or external Prometheus/Alertmanager) with sustained windows, hysteresis, cooldowns, an independent webhook channel (never through the monitored queue), plus a Dead-Man's Switch heartbeat for nightly cron/backup jobs.</p>
    <p><em>Follow-up "why":</em> "How do you prevent the monitor itself from becoming a single point of failure?" (External uptime ping against a fast timeout-guarded <code>/health/queues</code> plus an external heartbeat monitor for the Dead-Man's Switch, so if the whole VPS dies you still get alerted.)</p>
    <p><em>Common mistake:</em> Deploying a heavy multi-container observability stack on the same 6 GB VPS until it triggers OOM (<code>Exited 137</code>), or exposing Bull Board on a public URL with weak Basic Auth.</p>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Run all three demos locally:</strong> Execute <code>node chay/job-8-1-giam-sat/01-do-sau-do-tre-phan-vi.mjs</code>, <code>02-chi-so-bullmq-prometheus.mjs</code>, and <code>03-bo-may-canh-bao-hang-doi.mjs</code> in order. Confirm Redis cleans up cleanly on every exit.</li>
    <li><strong>Verify the <code>delay</code> &amp; <code>p95</code> trap in Demo 1:</strong> In <code>01-do-sau-do-tre-phan-vi.mjs</code>, add 3 more <code>slow-smtp</code> jobs (<code>workMs: 250</code>) and change <code>rem-01</code>'s <code>delay</code> to <code>300</code>. Re-run and compare <code>avg</code> vs. <code>p95</code> and the raw vs. delay-adjusted wait time.</li>
    <li><strong>Add a <code>queue_wait_seconds</code> histogram to Demo 2:</strong> In <code>02-chi-so-bullmq-prometheus.mjs</code>, add a second Prometheus histogram <code>labflow_job_queue_wait_seconds</code> computed from <code>job.processedOn - (job.timestamp + (job.opts?.delay || 0))</code> and add a 3-second in-memory cache around the <code>/metrics</code> handler so repeated scrapes do not hit Redis on every request.</li>
    <li><strong>Test Hysteresis Holding in Demo 3:</strong> In <code>03-bo-may-canh-bao-hang-doi.mjs</code>, add a poll inside Scenario B where <code>oldestAgeMs</code> sits between <code>60 ms</code> and <code>199 ms</code> right after firing (e.g., enqueue one fresh job 100 ms before resuming), and confirm the engine prints <code>[HOLDING ] OLDEST_JOB_TOO_OLD</code> instead of flapping to <code>RESOLVED</code> prematurely.</li>
  </ol>
  <p><strong>Done when:</strong> All three scripts exit with code <code>0</code>; your updated Demo 2 prints valid <code>labflow_job_queue_wait_seconds_bucket</code> lines from <code>GET /metrics</code>; and your updated Demo 3 logs <code>[FILTERED]</code> in Scenario A, <code>[HOLDING ]</code> then <code>[RESOLVED]</code> in Scenario B, and <code>[WARNING ] HEARTBEAT_MISSING</code> in Scenario D.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Queue Depth</span><span class="v">Number of jobs currently sitting in each queue state; actionable backlog is <code>waiting + prioritized + paused</code> (excluding future <code>delayed</code> jobs).</span></div>
  <div class="kv"><span class="k">Oldest Waiting Job Age</span><span class="v">Elapsed time since the oldest ready job was enqueued — a far more reliable alert trigger than raw job count.</span></div>
  <div class="kv"><span class="k">Queue Wait vs. Processing Latency</span><span class="v">Splitting time spent waiting for a worker from time spent executing the handler to pinpoint capacity vs. downstream bottlenecks.</span></div>
  <div class="kv"><span class="k">Tail Latency (p95 / p99)</span><span class="v">The 95th or 99th percentile latency showing what the slowest 5% or 1% of jobs experience, exposing slowness hidden by averages.</span></div>
  <div class="kv"><span class="k">Bull Board</span><span class="v">Open-source web UI over BullMQ's inspection APIs for viewing payloads, stack traces, and running controlled manual retries — must be locked behind RBAC and network isolation.</span></div>
  <div class="kv"><span class="k">Label Cardinality</span><span class="v">Number of unique label-value combinations in a metric; unbounded labels like <code>jobId</code> or <code>userId</code> blow up Prometheus memory.</span></div>
  <div class="kv"><span class="k">Hysteresis</span><span class="v">Using a lower threshold to resolve an alert than to trigger it, preventing rapid <code>FIRING</code>/<code>RESOLVED</code> flapping near the boundary.</span></div>
  <div class="kv"><span class="k">Dead-Man's Switch</span><span class="v">An alert that fires when an expected periodic "I succeeded" heartbeat fails to arrive by its deadline, catching silent failures when <code>failed == 0</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Queues fail silently behind green HTTP <code>202</code> responses — monitor four distinct signal groups: actionable depth (<code>waiting + prioritized + paused</code>), split wait vs. processing latency (p50/p95/p99), failures/retries/stalled events, and worker liveness.</li>
  <li>Always compute queue wait time using <code>job.opts.delay || 0</code> (since BullMQ 5 resets <code>job.delay</code> to 0 after promotion) and remember <code>job.attemptsMade</code> is <code>1</code> on first completion inside the <code>completed</code> event.</li>
  <li>BullMQ 5 provides built-in <code>metrics: { maxDataPoints }</code> on <code>Worker</code> and <code>queue.exportPrometheusMetrics()</code>, which you extend with custom latency histograms, <code>oldest_waiting_seconds</code>, and <code>stalled_total</code> using only low-cardinality labels.</li>
  <li>Bull Board is an operational drill-down UI, never a full monitoring system — harden it behind VPN/SSH tunnel/Cloudflare Access, split <code>readOnlyMode</code> from audited admin routes, keep PII out of <code>job.data</code>, and bound job retention.</li>
  <li>Stop 3 a.m. alert fatigue by alerting on job age and sustained windows (<code>for</code>), adding hysteresis and cooldowns, routing alerts outside the monitored queue, and adding a Dead-Man's Switch for critical scheduled jobs.</li>
  <li>Next up: running workers cleanly in containers in <a href="/courses/background-jobs/learn?lessonSlug=job-8-2-docker">Lesson 8.2 (Docker Compose)</a>, scaling workers and Redis memory in <a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Lesson 8.3</a>, and tracing individual requests across queues in <a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Lesson 9.2</a>.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation — Metrics &amp; Telemetry</span><span class="lc-sub">Reference for built-in Worker metrics, Prometheus export, QueueGetters, and production operational guides.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">🐙</span>
  <span class="lc-body"><span class="lc-title">taskforcesh/bullmq Source Code (GitHub)</span><span class="lc-sub">Verify exact implementations of <code>QueueGetters</code>, <code>exportPrometheusMetrics</code>, <code>getWaiting</code>, and <code>LockManager</code>.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🟥</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Commands and server metrics (<code>INFO memory</code>, <code>CLIENT LIST</code>, persistence, eviction policies) underlying BullMQ monitoring.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Postmortem of Database Outage (31 Jan 2017)</span><span class="lc-sub">Classic real-world case study of silent cron backup failure combined with silently rejected failure emails — why Dead-Man's Switch alerting matters.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.1 · Vận hành hàng đợi trên production</span>
<h2>Hàng đợi hỏng trong im lặng: giám sát độ dài, độ trễ, lỗi, Bull Board và cảnh báo đáng tin</h2>
<p class="lead">API HTTP của bạn có thể trả <code>202 Accepted</code> trong 12 ms với uptime (thời gian hoạt động) 100%, trong khi ở phía sau, worker đang đơ im lìm, lặp lỗi vô hạn vì khoá SMTP hết hạn, hoặc chất đống hàng nghìn email chưa gửi trong Redis. Chào mừng sang Chương 8 — vận hành BullMQ trên production (môi trường thật). Học xong bài này, bạn sẽ đo được đủ bốn nhóm tín hiệu cốt lõi của hàng đợi (độ dài theo từng trạng thái, độ trễ tách riêng thời gian chờ vs thời gian xử lý ở phân vị p50/p95/p99, lỗi/thử lại/job treo, và sức sống worker), xuất chỉ số Prometheus (chuẩn thu thập chỉ số theo chuỗi thời gian) có sẵn của BullMQ 5 kèm histogram tự bổ sung, khoá chặt <strong>Bull Board</strong> an toàn trên production, và tự chạy một bộ máy cảnh báo chống mệt mỏi có cửa sổ duy trì, hysteresis (độ trễ hồi phục), cooldown (khoảng nghỉ chống spam) và Dead-Man's Switch (công tắc báo im lặng).</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-5-worker-chet-va-van-hanh">Node.js 13.5 (Khi worker chết: job treo, deploy và dọn dẹp)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-1-bon-loai-chi-so">Observability 4.1 (Bốn loại chỉ số)</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-1-loi-hua-danh-thuc">Observability 9.1 (Một cảnh báo là lời hứa sẽ đánh thức ai đó)</a>: bốn loại chỉ số cơ bản (counter, gauge, histogram), một route <code>/health/queues</code> tối giản, và triết lý đặt cảnh báo nói chung. Bài này KHÔNG giảng lại phần nền đó — ta đi thẳng vào <strong>giám sát BullMQ 5 chuẩn production</strong>: bóc tách phân vị độ trễ chạy thật, cơ chế <code>metrics</code> &amp; <code>exportPrometheusMetrics()</code> tích hợp sẵn, kiến trúc Bull Board tách quyền an toàn, và bộ máy cảnh báo có trạng thái chạy thật.</p></div>

<h3>1. Vì sao hàng đợi "hỏng trong im lặng" — và liên tưởng đài kiểm soát không lưu</h3>
<p>Khi một API đồng bộ hỏng, người dùng thấy ngay lỗi HTTP <code>500</code> và công cụ kiểm tra uptime báo đỏ trong vài giây. Nhưng khi một worker chạy nền hỏng, API HTTP vẫn nhận yêu cầu, nhét phiếu vào Redis rồi cười tươi trả <code>202 Accepted</code>. Không ai thấy màn hình lỗi cho tới hai tiếng sau, khi sinh viên nhắn tin than phiền rằng đặt phòng lab trên LabFlow xong mà mãi chẳng thấy email xác nhận đâu.</p>

<p>Hãy hình dung việc giám sát hàng đợi trên production giống hệt một <strong>đài kiểm soát không lưu (Air Traffic Control — ATC)</strong> ở sân bay đông đúc:</p>
<ul>
  <li><strong>API HTTP = Quầy làm thủ tục ở sảnh:</strong> Quầy in vé lên máy bay nhanh không nói lên được liệu máy bay có đang hạ cánh nổi hay không.</li>
  <li><strong>Queue Depth (Độ dài hàng đợi: <code>waiting</code>, <code>prioritized</code>, <code>delayed</code>, <code>paused</code>, <code>active</code>) = Số máy bay đang bay vòng trên trời:</strong> Đếm số máy bay là cần, nhưng phải tách bạch nhóm đang chờ hạ cánh <em>ngay bây giờ</em> (<code>waiting</code> + <code>prioritized</code> + <code>paused</code>) khỏi nhóm chuyến bay hẹn lịch sáng mai mới cất cánh (<code>delayed</code>).</li>
  <li><strong>Queueing Latency (Độ trễ xếp hàng: <code>oldestWaitingAge</code> &amp; thời gian chờ) = Một máy bay đã phải bay vòng bao lâu:</strong> Năm máy bay bay vòng rồi hạ cánh trong 30 giây là chuyện thường; hai máy bay bay vòng suốt 45 phút nghĩa là đường băng đã tê liệt.</li>
  <li><strong>Processing Latency (Độ trễ xử lý: <code>finishedOn - processedOn</code>) = Thời gian lăn vào cổng và trả khách:</strong> Nếu máy bay chạm đường băng đúng giờ nhưng thời gian trả khách bỗng vọt từ 20 ms lên 220 ms, nút cổ chai nằm ở cổng đón (máy chủ SMTP, PostgreSQL, hoặc bước nén ảnh), không phải do thiếu đường băng.</li>
  <li><strong>Retries, Failures &amp; Stalled Events (Thử lại, lỗi chết và job treo) = Số chuyến phải bay vòng lại và chuyến chuyển hướng khẩn cấp:</strong> Tỉ lệ retry tăng vọt nghĩa là phi công liên tục phải huỷ hạ cánh dù số tai nạn (<code>failed</code>) vẫn bằng 0. Sự kiện <code>stalled</code> (job treo) nghĩa là đội đường băng biến mất giữa chừng (worker sập hoặc bị chặn event loop).</li>
  <li><strong>Worker Liveness (Sức sống worker: <code>workersConnected</code>, <code>isPaused</code>) = Số đường băng đang mở đèn:</strong> Nếu 0 đường băng mở, chỉ 3 máy bay chờ cũng lập tức là sự cố.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Tín hiệu thô</span><span class="lz-v">Trạng thái BullMQ trong Redis (<code>getJobCounts()</code>, <code>getWaiting(0,0)</code>, <code>getWorkersCount()</code>, <code>isPaused()</code>) cộng móc sự kiện trực tiếp từ <code>Worker</code> / <code>QueueEvents</code> (<code>completed</code>, <code>failed</code>, <code>stalled</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Endpoint chỉ số</span><span class="lz-v">Xuất chuỗi thời gian (time-series) qua <code>queue.exportPrometheusMetrics()</code> kết hợp histogram độ trễ và bộ đếm lỗi lực lượng nhãn thấp tại route nội bộ <code>/metrics</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Hai loại bảng điều khiển</span><span class="lz-v"><strong>Grafana / Prometheus</strong> cho thấy xu hướng 30 ngày và đường cong p95/p99; <strong>Bull Board</strong> (sau lớp khoá quyền chặt) cho phép soi từng job hỏng, đọc stack trace và chạy lại có kiểm soát.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Cảnh báo hành động được</span><span class="lz-v">Quy tắc có trạng thái kèm cửa sổ duy trì (<code>for</code>), độ trễ hồi phục (hysteresis), chống spam (cooldown) và Dead-Man's Switch — mọi cảnh báo Critical đều gắn sẵn runbook (sổ tay xử lý nhanh).</span></div>
</div>

<p>Sai lầm phổ biến nhất của người mới là cài xong <strong>Bull Board</strong> rồi nghĩ "thế là giám sát xong". Bảng dưới chỉ rõ vì sao cả ba lớp phải đi cùng nhau:</p>

<table>
  <thead>
    <tr>
      <th>Công cụ / Tầng</th>
      <th>Câu hỏi chính nó trả lời</th>
      <th>Điểm mạnh</th>
      <th>Điểm mù chí mạng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Bull Board</strong> (Giao diện hàng đợi)</td>
      <td>"Bên trong <em>cái job hỏng cụ thể này</em> có dữ liệu gì, lỗi dòng nào, chạy lại được chưa?"</td>
      <td>Ảnh chụp tức thời theo trạng thái, soi <code>job.data</code> &amp; vết ngăn xếp lỗi, bấm retry/promote/clean bằng tay</td>
      <td>Không có lịch sử 30 ngày, không có đồ thị p95/p99, <strong>KHÔNG bao giờ đánh thức bạn lúc 3 giờ sáng</strong></td>
    </tr>
    <tr>
      <td><strong>Metrics &amp; Time-Series</strong> (Prometheus + Grafana)</td>
      <td>"Độ trễ chờ có đang leo dần suốt 6 tiếng qua không? Chậm do chờ hàng hay do SMTP?"</td>
      <td>Xu hướng theo thời gian, histogram phân vị p50/p95/p99, tốc độ vào vs tốc độ xả, đối chiếu với CPU/RAM</td>
      <td>Không lưu <code>job.data</code> thô hay stack trace đầy đủ (nhãn biến thiên lớn sẽ làm sập cơ sở dữ liệu chuỗi thời gian)</td>
    </tr>
    <tr>
      <td><strong>Alert Engine</strong> (Alertmanager / Watcher)</td>
      <td>"Ngay lúc này có thứ gì hỏng cần con người can thiệp trước khi khách khiếu nại không?"</td>
      <td>Chủ động gọi qua Slack/Telegram/PagerDuty kèm bộ lọc nhiễu và Dead-Man's Switch</td>
      <td>Vô dụng nếu đặt ngưỡng mò mẫm, báo giả liên tục hoặc không có runbook đi kèm</td>
    </tr>
  </tbody>
</table>

<h3>2. Bốn nhóm chỉ số cốt lõi: Depth, Latency (chờ vs chạy), Failures và Worker Liveness</h3>
<p>Để chẩn đoán mọi sự cố hàng đợi trong dưới 5 phút, hãy tách dữ liệu đo đạc (telemetry) thành 4 nhóm rạch ròi — và chú ý hai chi tiết ngầm của BullMQ 5 mà ngay cả người đi làm cũng rất dễ vướng.</p>

<p><strong>Nhóm A — Queue Depth (Độ dài hàng đợi — tách phần việc "chờ chạy ngay" khỏi "hẹn tương lai"):</strong> Lệnh <code>queue.getJobCounts()</code> trong BullMQ 5.81.6 trả về đủ 8 khoá: <code>active</code>, <code>completed</code>, <code>delayed</code>, <code>failed</code>, <code>paused</code>, <code>prioritized</code>, <code>waiting</code> và <code>waiting-children</code>. Lượng việc tồn đọng thật sự cần worker xử lý ngay (<em>ready backlog</em>) là <code>waiting + prioritized + paused</code>. Nếu dự án có dùng <code>priority</code> (như email OTP khẩn trong LabFlow) hoặc ai đó lỡ tay bấm <strong>Pause</strong> trên Bull Board, các job đó nằm ở <code>prioritized</code> hoặc <code>paused</code> chứ KHÔNG nằm ở <code>waiting</code>! Ngược lại, <code>delayed</code> chứa các việc hẹn giờ tương lai (như 2.000 job nhắc lịch phòng lab ngày mai ở <a href="/courses/background-jobs/learn?lessonSlug=job-4-3-nhac-lich">Bài 4.3</a> — hoạt động nghiệp vụ bình thường, không phải ùn tắc), còn <code>waiting-children</code> là các job cha trong luồng cha–con (Flow) đang nằm chờ toàn bộ job con chạy xong (xem <a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">Bài 5.1</a>).</p>

<p><strong>Nhóm B — Latency (Độ trễ) tách làm HAI khúc: Thời gian chờ hàng vs Thời gian xử lý (đo bằng p50/p95/p99):</strong> Tuyệt đối đừng gộp mọi thứ vào một con số trung bình duy nhất. Như <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability 4.2 (Trung bình là một lời nói dối)</a> đã chứng minh, 5% job chậm rì sẽ bị con số trung bình êm đẹp che khuất. <strong>Phân vị (percentile) là gì?</strong> Nếu bạn xếp thời gian chạy của mọi job từ nhanh tới chậm, <strong>p95</strong> là mốc mà <strong>95% job nhanh hơn hoặc bằng số này, chỉ 5% chậm hơn</strong> (tương tự <code>p50</code> là trung vị — một nửa nhanh hơn, một nửa chậm hơn; <code>p99</code> là mốc của 1% chậm nhất). Ví dụ với 20 job gồm 18 job chạy <code>20 ms</code> và 2 job dính nghẽn SMTP mất <code>180 ms</code> và <code>220 ms</code>: số trung bình chỉ <code>38 ms</code> và <code>p50 = 20 ms</code> trông rất ổn, nhưng <code>p95</code> (mốc job thứ 19) vọt lên <code>180 ms</code> — phơi bày ngay đuôi chậm. Quan trọng hơn, nếu không tách đồng hồ làm hai khúc, bạn không thể biết nên thêm worker hay đi sửa máy chủ SMTP:</p>
<ul>
  <li><strong>Queue Wait Time (Thời gian chờ trong hàng đợi):</strong> <code>job.processedOn - (job.timestamp + (job.opts.delay || 0))</code>. Thời gian chờ cao + thời gian xử lý bình thường = <em>thiếu sức xử lý của worker</em> (concurrency thấp, worker chết, hoặc bị bóp bởi rate limiter ở <a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Bài 5.2</a>).</li>
  <li><strong>Processing Time (Thời gian thực thi handler):</strong> <code>job.finishedOn - job.processedOn</code>. Thời gian chờ thấp + thời gian xử lý tăng vọt = <em>bên thứ ba hoặc CSDL chậm đi</em> (SMTP nghẽn, câu SQL chậm, hoặc nén ảnh nặng).</li>
  <li><strong>Oldest Waiting Job Age (Tuổi của job chờ lâu nhất):</strong> <code>Date.now() - oldest.timestamp</code> với <code>const [oldest] = await queue.getWaiting(0, 0)</code>. Trong BullMQ 5, <code>getWaiting(0, 0)</code> gọi <code>getJobs(['waiting'], 0, 0, true)</code> (thứ tự tăng dần), trả đúng job <strong>cũ nhất</strong> đang chờ (và BullMQ tự động quét cả tập <code>paused</code> khi bạn hỏi <code>waiting</code>). <strong>Giới hạn quan trọng:</strong> <code>getWaiting(0, 0)</code> <em>không</em> trả job ở tập <code>prioritized</code> hay <code>delayed</code>! Nếu hàng đợi OTP dùng <code>priority</code> (như chính <code>otp-01</code> nằm ở <code>prioritized</code> trong Demo 1 dưới đây), cảnh báo SLA 15 giây chỉ dựa trên <code>getWaiting(0, 0)</code> sẽ không bao giờ nổ khi job ưu tiên bị kẹt. <strong>Hai cách xử lý:</strong> (a) lấy thêm <code>queue.getPrioritized(0, 0)</code> rồi lấy <code>Math.min</code> giữa hai <code>timestamp</code> (như Demo 2 và Demo 3; lưu ý <code>getPrioritized(0, 0)</code> trả job cũ nhất ở mức ưu tiên cao nhất), hoặc (b) tốt hơn nữa với hàng có SLA gắt như OTP: tách thành hàng đợi riêng <em>không dùng</em> <code>priority</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-5-3-uu-tien">Bài 5.3</a>) để mọi job đều xếp hàng FIFO trong <code>waiting</code>.</li>
</ul>

<p><strong>Nhóm C — Failures, Retries và Stalled Events (Lỗi, thử lại và job treo):</strong> Phải theo dõi đủ 3 con số tách biệt: <em>tỉ lệ thử lại tạm thời (transient retry ratio)</em> — cảnh báo sớm khi đối tác chập chờn dù <code>failed</code> vẫn bằng 0; <em>lỗi chết hẳn (terminal failure)</em> — đã hết <code>attempts</code> hoặc ném <code>UnrecoverableError</code> rơi vào tập <code>failed</code>/DLQ; và <em>số sự kiện <code>stalled</code></em> — ở trạng thái khoẻ mạnh phải bằng 0 (xem <a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Bài 2.3</a>).</p>

<p><strong>Nhóm D — Worker Liveness &amp; Saturation (Sức sống worker &amp; độ bão hoà):</strong> <code>await queue.getWorkersCount()</code> đọc <code>CLIENT LIST</code> trong Redis để đếm số kết nối worker đang gắn với hàng đợi, còn <code>await queue.isPaused()</code> bắt ngay trường hợp hàng đợi bị tạm dừng. Lưu ý đọc trực tiếp từ mã nguồn BullMQ 5.81.6 (<code>queue-getters.js</code>): một số dịch vụ Redis quản lý chặn lệnh <code>CLIENT SETNAME</code> (như GCP Memorystore) khiến <code>getWorkers()</code> không đọc được danh sách thật — do đó trên production worker vẫn nên tự phát thêm heartbeat (nhịp tim báo sống định kỳ) hoặc metric cấp tiến trình.</p>

<p><strong>Chạy thử Demo 1 trên máy bạn</strong> (Node 22+ chạy trực tiếp tệp <code>.mjs</code>; nếu bạn viết <code>.ts</code> thì Node 22.18+/23.6+ chạy thẳng, còn Node 22 cũ hơn cần thêm cờ <code>--experimental-strip-types</code>). Ta đẩy 25 job hỗn hợp vào <code>labflow-notify-obs</code> (18 email thường, 2 job đuôi chậm SMTP, 2 job lỗi tạm retry 1 lần, 1 job lỗi vĩnh viễn, 1 job ưu tiên OTP và 1 job hẹn trễ), kiểm chứng tận mắt thứ tự <code>getWaiting(0, 0)</code> vs <code>getWaiting(-1, -1)</code> lẫn giá trị <code>job.delay</code> vs <code>job.opts.delay</code>, rồi tính chính xác p50/p95/p99:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-8-1-giam-sat/01-do-sau-do-tre-phan-vi.mjs</span>
<span class="tok-comment">// Demo 1: Đo Depth (đủ trạng thái), kiểm chứng Oldest Waiting Job,</span>
<span class="tok-comment">// tách Queue Wait vs Processing Latency (p50/p95/p99), Failure/Retry và Worker Liveness.</span>
import { Queue, Worker, UnrecoverableError } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const timer = setTimeout(() =&gt; { console.error('Quá thời gian 18s!'); process.exit(1); }, 18000);
timer.unref();

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[idx];
}

function summarize(label, values) {
  const s = [...values].sort((a, b) =&gt; a - b);
  const avg = s.length ? Math.round(s.reduce((a, b) =&gt; a + b, 0) / s.length) : 0;
  return &#96;&#36;{label}: count=&#36;{s.length} avg=&#36;{avg}ms p50=&#36;{percentile(s, 50)}ms p95=&#36;{percentile(s, 95)}ms p99=&#36;{percentile(s, 99)}ms max=&#36;{s[s.length - 1] ?? 0}ms&#96;;
}

const redis = await batRedisTam(18641);
const connection = { host: '127.0.0.1', port: redis.port, maxRetriesPerRequest: null };
const queueName = 'labflow-notify-obs';
const queue = new Queue(queueName, {
  connection: { host: '127.0.0.1', port: redis.port },
  prefix: 'labflow',
  defaultJobOptions: { removeOnComplete: { count: 200 }, removeOnFail: { count: 100 } },
});

let worker;
try {
  <span class="tok-comment">// 1) Bơm hỗn hợp job trước khi bật Worker để quan sát Depth &amp; kiểm chứng Oldest Waiting Job</span>
  await queue.add('send-email', { bookingId: 'BK-001', kind: 'normal', workMs: 15 }, { jobId: 'em-01' });
  await sleep(35);
  await queue.add('send-email', { bookingId: 'BK-002', kind: 'normal', workMs: 15 }, { jobId: 'em-02' });
  await sleep(35);

  const batch = [];
  for (let i = 3; i &lt;= 18; i++) {
    batch.push({
      name: 'send-email',
      data: { bookingId: &#96;BK-&#36;{String(i).padStart(3, '0')}&#96;, kind: 'normal', workMs: 12 + (i % 4) * 4 },
      opts: { jobId: &#96;em-&#36;{String(i).padStart(2, '0')}&#96; },
    });
  }
  batch.push({ name: 'send-email', data: { bookingId: 'BK-019', kind: 'slow-smtp', workMs: 180 }, opts: { jobId: 'em-19' } });
  batch.push({ name: 'send-email', data: { bookingId: 'BK-020', kind: 'slow-smtp', workMs: 220 }, opts: { jobId: 'em-20' } });
  batch.push({ name: 'send-email', data: { bookingId: 'BK-021', kind: 'flaky-smtp', workMs: 20 }, opts: { jobId: 'em-21', attempts: 3, backoff: { type: 'fixed', delay: 60 } } });
  batch.push({ name: 'send-email', data: { bookingId: 'BK-022', kind: 'flaky-smtp', workMs: 20 }, opts: { jobId: 'em-22', attempts: 3, backoff: { type: 'fixed', delay: 60 } } });
  batch.push({ name: 'send-email', data: { bookingId: 'BK-023', kind: 'bad-address', workMs: 10 }, opts: { jobId: 'em-23', attempts: 3 } });
  await queue.addBulk(batch);

  <span class="tok-comment">// 1 job ưu tiên (nằm ở tập prioritized, KHÔNG nằm ở wait!) và 1 job hẹn giờ tương lai</span>
  await queue.add('send-otp', { bookingId: 'BK-VIP', kind: 'otp', workMs: 10 }, { jobId: 'otp-01', priority: 1 });
  await queue.add('send-reminder', { bookingId: 'BK-REM', kind: 'reminder', workMs: 15 }, { jobId: 'rem-01', delay: 140 });

  const preCounts = await queue.getJobCounts();
  const [firstWaiting] = await queue.getWaiting(0, 0);
  const [lastWaiting] = await queue.getWaiting(-1, -1);
  const [firstPrioritized] = await queue.getPrioritized(0, 0);
  const workersBefore = await queue.getWorkersCount();

  console.log('=== 1. SNAPSHOT TRƯỚC KHI BẬT WORKER ===');
  console.log('counts:', JSON.stringify(preCounts));
  console.log(&#96;readyBacklog (waiting+prioritized+paused) = &#36;{preCounts.waiting + preCounts.prioritized + preCounts.paused} | scheduled (delayed) = &#36;{preCounts.delayed}&#96;);
  console.log(&#96;getWaiting(0, 0)  -&gt; id=&#36;{firstWaiting?.id} timestamp=&#36;{firstWaiting?.timestamp} (age=&#36;{Date.now() - firstWaiting.timestamp}ms)&#96;);
  console.log(&#96;getWaiting(-1,-1) -&gt; id=&#36;{lastWaiting?.id} timestamp=&#36;{lastWaiting?.timestamp} (age=&#36;{Date.now() - lastWaiting.timestamp}ms)&#96;);
  console.log(&#96;getPrioritized(0,0) -&gt; id=&#36;{firstPrioritized?.id} priority=&#36;{firstPrioritized?.opts?.priority} (age=&#36;{Date.now() - firstPrioritized.timestamp}ms)&#96;);
  console.log(&#96;workersConnected (trước khi bật) = &#36;{workersBefore}&#96;);

  <span class="tok-comment">// 2) Bật Worker và đo chi tiết từng job hoàn tất / thất bại</span>
  const queueWaitSamples = [], processingSamples = [], endToEndSamples = [];
  let remJobDelay = null, remOptsDelay = null;
  let rawReminderWait = 0, adjustedReminderWait = 0, retryCount = 0, completedCount = 0, failedCount = 0;
  let resolveDone;
  const allDone = new Promise((r) =&gt; { resolveDone = r; });
  const checkDone = () =&gt; { if (completedCount + failedCount &gt;= 25) resolveDone(); };

  worker = new Worker(
    queueName,
    async (job) =&gt; {
      if (job.data.kind === 'bad-address') throw new UnrecoverableError('Invalid email syntax: missing @');
      if (job.data.kind === 'flaky-smtp' &amp;&amp; job.attemptsMade === 0) {
        retryCount++;
        throw new Error('SMTP 421 temporary busy');
      }
      <span class="tok-comment">// Mô phỏng gửi email (không cần Mailpit ngoài)</span>
      await sleep(job.data.workMs);
      return { deliveredTo: job.data.bookingId, attempts: job.attemptsMade + 1 };
    },
    { connection, prefix: 'labflow', concurrency: 4 },
  );

  await worker.waitUntilReady();
  const workersDuring = await queue.getWorkersCount();

  worker.on('completed', (job) =&gt; {
    completedCount++;
    <span class="tok-comment">// Chi tiết quan trọng trong BullMQ 5: sau khi job chạy xong, job.delay bị đặt lại về 0,</span>
    <span class="tok-comment">// độ trễ hẹn ban đầu nằm ở job.opts.delay; và job.attemptsMade là 1 ở lần chạy đầu tiên!</span>
    const configuredDelay = job.opts?.delay || 0;
    const scheduledAt = job.timestamp + configuredDelay;
    const waitMs = Math.max(0, job.processedOn - scheduledAt);
    const procMs = Math.max(0, job.finishedOn - job.processedOn);
    const e2eMs = Math.max(0, job.finishedOn - scheduledAt);

    if (job.id === 'rem-01') {
      remJobDelay = job.delay;
      remOptsDelay = job.opts?.delay;
      rawReminderWait = job.processedOn - job.timestamp;
      adjustedReminderWait = waitMs;
    } else if (job.attemptsMade === 1) {
      queueWaitSamples.push(waitMs);
    }
    processingSamples.push(procMs);
    endToEndSamples.push(e2eMs);
    checkDone();
  });

  worker.on('failed', (job, err) =&gt; {
    if (!job) return;
    if (err?.name === 'UnrecoverableError' || job.attemptsMade &gt;= (job.opts.attempts || 1)) {
      failedCount++;
      checkDone();
    }
  });

  await allDone;
  const postCounts = await queue.getJobCounts();

  console.log('&#92;n=== 2. KẾT QUẢ ĐO ĐỘ TRỄ, LỖI &amp; SỨC SỐNG WORKER ===');
  console.log(&#96;workersConnected (đang chạy) = &#36;{workersDuring}&#96;);
  console.log(summarize('queueWaitMs  (chờ trong hàng)', queueWaitSamples));
  console.log(summarize('processingMs (thời gian chạy)', processingSamples));
  console.log(summarize('endToEndMs   (tổng từ lúc hẹn)', endToEndSamples));
  console.log(&#96;kiểm chứng job.delay (rem-01 trong completed): job.delay=&#36;{remJobDelay} | job.opts.delay=&#36;{remOptsDelay}&#96;);
  console.log(&#96;bẫy job delay (rem-01, delay=140ms): nếu quên trừ delay = &#36;{rawReminderWait}ms | đúng (trừ opts.delay) = &#36;{adjustedReminderWait}ms&#96;);
  console.log(&#96;tổng kết lỗi: completed=&#36;{completedCount} | terminalFailed=&#36;{failedCount} | transientRetries=&#36;{retryCount} | retryRatio=&#36;{((retryCount / 25) * 100).toFixed(1)}%&#96;);
  console.log('postCounts:', JSON.stringify(postCounts));

  await worker.close();
  worker = undefined;
  console.log(&#96;workersConnected (sau worker.close) = &#36;{await queue.getWorkersCount()}&#96;);
} finally {
  if (worker) await worker.close();
  await queue.close();
  await redis.tat();
}</code></pre>

<div class="out">=== 1. SNAPSHOT TRƯỚC KHI BẬT WORKER ===
counts: {"active":0,"completed":0,"delayed":1,"failed":0,"paused":0,"prioritized":1,"waiting":23,"waiting-children":0}
readyBacklog (waiting+prioritized+paused) = 24 | scheduled (delayed) = 1
getWaiting(0, 0)  -&gt; id=em-01 timestamp=1796584931060 (age=84ms)
getWaiting(-1,-1) -&gt; id=em-23 timestamp=1796584931137 (age=7ms)
getPrioritized(0,0) -&gt; id=otp-01 priority=1 (age=5ms)
workersConnected (trước khi bật) = 0

=== 2. KẾT QUẢ ĐO ĐỘ TRỄ, LỖI &amp; SỨC SỐNG WORKER ===
workersConnected (đang chạy) = 1
queueWaitMs  (chờ trong hàng): count=21 avg=56ms p50=52ms p95=95ms p99=95ms max=95ms
processingMs (thời gian chạy): count=24 avg=34ms p50=19ms p95=183ms p99=222ms max=222ms
endToEndMs   (tổng từ lúc hẹn): count=24 avg=101ms p50=77ms p95=273ms p99=317ms max=317ms
kiểm chứng job.delay (rem-01 trong completed): job.delay=0 | job.opts.delay=140
bẫy job delay (rem-01, delay=140ms): nếu quên trừ delay = 175ms | đúng (trừ opts.delay) = 35ms
tổng kết lỗi: completed=24 | terminalFailed=1 | transientRetries=2 | retryRatio=8.0%
postCounts: {"active":0,"completed":24,"delayed":0,"failed":1,"paused":0,"prioritized":0,"waiting":0,"waiting-children":0}
workersConnected (sau worker.close) = 0</div>

<p><em>(Một lần chạy thật đo trên máy soạn — macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6; số mili-giây trên máy bạn sẽ khác đôi chút.)</em> Hãy đọc kỹ 4 chi tiết biết nói trong output đó:</p>
<ol>
  <li><strong><code>getWaiting(0, 0)</code> vs <code>getWaiting(-1, -1)</code>:</strong> Vị trí <code>0</code> trả về <code>em-01</code> (tuổi <code>84 ms</code>, cũ nhất), còn <code>-1</code> trả về <code>em-23</code> (tuổi <code>7 ms</code>, mới nhất). Và <code>otp-01</code> nằm ở <code>prioritized: 1</code> (tuổi <code>5 ms</code>), hoàn toàn tàng hình nếu bạn chỉ gọi <code>getWaiting(0, 0)</code>.</li>
  <li><strong>Số trung bình giấu mất đuôi chậm:</strong> <code>processingMs</code> có <code>avg = 34 ms</code> và <code>p50 = 19 ms</code> (trông mượt mà!), nhưng <code>p95 = 183 ms</code> và <code>p99 = 222 ms</code> — chậm hơn <strong>xấp xỉ 10 lần trung vị</strong> — lập tức vạch mặt hai job dính độ trễ SMTP.</li>
  <li><strong>Cú lừa <code>job.delay</code> bị đặt lại về 0 (đã kiểm chứng trực tiếp):</strong> Với <code>rem-01</code> (hẹn <code>delay: 140</code>), dòng log trong <code>completed</code> in rõ <code>job.delay=0 | job.opts.delay=140</code>. Trừ <code>job.opts.delay</code> ra đúng thời gian chờ thật là <code>35 ms</code>; còn nếu đọc nhầm <code>job.delay</code> (lúc này bằng <code>0</code>) hoặc quên trừ delay, hệ thống báo chờ <code>175 ms</code> (ngoài đời với job nhắc lịch 24 giờ sẽ báo chờ <strong>24 tiếng</strong> và nổ cảnh báo giả hàng loạt!).</li>
  <li><strong>Thử lại vs lỗi chết hẳn:</strong> Chỉ có <code>1</code> job rơi vào <code>failed</code>, nhưng <code>transientRetries = 2</code> (tỉ lệ thử lại <code>8.0%</code>) đã sớm báo hiệu SMTP chập chờn.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Trừ <code>job.delay</code> thay vì <code>job.opts.delay</code> (hoặc quên rằng <code>attemptsMade === 1</code> trong sự kiện <code>completed</code>).</strong> Trong BullMQ 5, khi job hẹn trễ chuyển sang hàng chờ và chạy xong, trường <code>job.delay</code> bị đặt lại về <code>0</code>, chỉ còn độ trễ cấu hình ban đầu nằm trong <code>job.opts.delay</code>. Tương tự, bên trong thân hàm processor thì <code>job.attemptsMade</code> bắt đầu từ <code>0</code> ở lượt chạy đầu, nhưng tới lúc sự kiện <code>worker.on('completed', job)</code> bắn ra thì BullMQ đã tăng <code>job.attemptsMade</code> lên <code>1</code> (nên nếu viết nhầm điều kiện <code>job.attemptsMade === 0</code> trong <code>completed</code> thì sẽ không khớp job nào và âm thầm bỏ sót toàn bộ mẫu đo). Luôn kiểm công thức đo chỉ số bằng một lần chạy thật — lỗi âm thầm trong code giám sát còn nguy hiểm hơn không có giám sát vì nó tạo ra cảm giác an toàn giả.</p></div>

<h3>3. Chỉ số chuẩn Prometheus có sẵn trong BullMQ 5: <code>getMetrics()</code>, <code>exportPrometheusMetrics()</code> và bẫy lực lượng nhãn</h3>
<p>Nhiều đội Node.js tự ngồi viết script quét Redis từ đầu mà không biết BullMQ 5 đã tích hợp sẵn hai tính năng đo đạc ngay trong lõi <code>Worker</code> và <code>Queue</code>:</p>
<ul>
  <li><strong>Bộ đếm thông lượng theo phút (<code>metrics: { maxDataPoints }</code> — số ô dữ liệu tối đa trên <code>Worker</code>, mỗi ô là 1 phút):</strong> Truyền <code>metrics: { maxDataPoints: MetricsTime.ONE_HOUR }</code> (60 ô = 1 giờ) hoặc <code>MetricsTime.TWO_WEEKS</code> bảo script Lua của worker ghi lại số job <code>completed</code> và <code>failed</code> theo từng ô 1 phút trong Redis, đọc ra bằng <code>await queue.getMetrics('completed')</code> và <code>await queue.getMetrics('failed')</code>. <strong>Điểm dễ quên:</strong> tuỳ chọn này <em>TẮT mặc định</em>! Nếu quên bật trên Worker, <code>getMetrics('completed').meta.count</code> mãi mãi trả <code>0</code> dù hàng triệu job đã chạy xong.</li>
  <li><strong>Xuất chuẩn Prometheus sẵn (<code>queue.exportPrometheusMetrics(globalVariables)</code>):</strong> Kiểm trực tiếp trong mã nguồn <code>bullmq@5.81.6</code> (<code>queue-getters.js</code>), hàm này sinh đúng định dạng văn bản Prometheus gồm <code>bullmq_job_count{queue, state}</code> (gauge cho đủ 8 trạng thái), <code>bullmq_job_completed_total</code> (counter), và <code>bullmq_job_failed_total</code> (counter), cộng thêm nhãn tĩnh bạn truyền vào như <code>{ app: 'labflow', env: 'staging' }</code>.</li>
</ul>

<p>Tuy vậy, chỉ dùng <code>exportPrometheusMetrics()</code> vẫn thiếu 3 thứ sống còn trên production: (1) <code>oldest_waiting_seconds</code> (tuổi job chờ lâu nhất), (2) histogram độ trễ (để tính p95/p99 bằng PromQL <code>histogram_quantile</code>), và (3) <code>stalled_total</code>, <code>retries_total</code>, <code>workers_connected</code>. Cách làm chuẩn là ghép output sẵn của <code>exportPrometheusMetrics()</code> với vài gauge/counter/histogram tự bổ sung trong cùng một endpoint nội bộ <code>/metrics</code>.</p>

<p>Trước khi thêm nhãn (label) vào chỉ số tự viết, nhớ lại bài học sống còn ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-4-luc-luong-nhan">Observability 4.4 (Lực lượng nhãn)</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-15-4-metrics-prometheus">Node.js 15.4 (Metric và cái nhãn ngốn 939 MB)</a>: <strong>tuyệt đối KHÔNG đặt giá trị vô hạn</strong> như <code>jobId</code>, <code>userId</code>, <code>bookingId</code> hay chuỗi <code>err.message</code> thô làm nhãn Prometheus. Mỗi tổ hợp nhãn khác nhau tạo ra một chuỗi thời gian mới trong RAM. Chỉ dùng các nhãn có tập giá trị nhỏ cố định: <code>queue</code>, <code>job_name</code>, <code>state</code>, <code>env</code>, và nhóm lỗi cố định <code>error_class</code> (<code>smtp_timeout</code>, <code>validation_error</code>, <code>rate_limit</code>). Còn <code>bookingId</code> và mã lần vết (correlation ID) thì ghi vào structured log (xem <a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Bài 9.2</a>).</p>

<p><strong>Chạy thử Demo 2</strong> để thấy tận mắt bẫy quên bật <code>metrics</code>, chứng kiến một sự kiện <code>stalled</code> thật (kèm hiệu ứng dây chuyền làm mất khoá của job chạy cùng worker!), và gọi thật tới HTTP server <code>http://127.0.0.1:18643/metrics</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-8-1-giam-sat/02-chi-so-bullmq-prometheus.mjs</span>
<span class="tok-comment">// Demo 2: Chỉ số tích hợp trong BullMQ 5 (MetricsTime, getMetrics, exportPrometheusMetrics)</span>
<span class="tok-comment">// kết hợp custom Histogram + stalled + workers trên HTTP endpoint /metrics cục bộ (127.0.0.1:18643).</span>
import http from 'node:http';
import { Queue, Worker, MetricsTime, UnrecoverableError } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const timer = setTimeout(() =&gt; { console.error('Quá thời gian 18s!'); process.exit(1); }, 18000);
timer.unref();

function blockCpuSync(ms) {
  const end = Date.now() + ms;
  while (Date.now() &lt; end) { <span class="tok-comment">/* cố ý chặn event loop để kích hoạt stalled */</span> }
}

const redis = await batRedisTam(18642);
const baseConn = { host: '127.0.0.1', port: redis.port };
const workerConn = { host: '127.0.0.1', port: redis.port, maxRetriesPerRequest: null };

const queueNoMetrics = new Queue('labflow-no-metrics', { connection: baseConn, prefix: 'labflow' });
const queueMain = new Queue('labflow-email-metrics', {
  connection: baseConn,
  prefix: 'labflow',
  defaultJobOptions: { removeOnComplete: { count: 100 }, removeOnFail: { count: 100 } },
});

const durationBuckets = [0.05, 0.1, 0.25, 0.5];
const bucketCounts = new Map(durationBuckets.map((b) =&gt; [b, 0]));
let durationInf = 0, durationSum = 0, durationCount = 0, stalledTotal = 0, retriesTotal = 0;
const failureByClass = { smtp_timeout: 0, validation_error: 0 };

let workerA, workerB, server;
try {
  <span class="tok-comment">// 1) Chứng minh bẫy: quên bật metrics trên Worker -&gt; getMetrics() trả về 0</span>
  let doneA;
  const pA = new Promise((r) =&gt; { doneA = r; });
  workerA = new Worker('labflow-no-metrics', async () =&gt; 'ok', { connection: workerConn, prefix: 'labflow' });
  workerA.on('completed', () =&gt; doneA());
  await queueNoMetrics.add('ping', { id: 1 });
  await pA;
  const mA = await queueNoMetrics.getMetrics('completed');
  console.log('=== 1. SO SÁNH BẬT / QUÊN BẬT Worker.metrics ===');
  console.log(&#96;Worker KHÔNG cấu hình metrics -&gt; getMetrics('completed').meta.count = &#36;{mA.meta.count} (dù 1 job đã completed!)&#96;);
  await workerA.close();
  workerA = undefined;

  <span class="tok-comment">// 2) Worker chính BẬT metrics + bộ thu thập stalled/retry/histogram</span>
  let finishedMain = 0, doneMain;
  const pMain = new Promise((r) =&gt; { doneMain = r; });

  workerB = new Worker(
    'labflow-email-metrics',
    async (job) =&gt; {
      if (job.data.mode === 'bad-input') throw new UnrecoverableError('validation_error: empty recipient');
      if (job.data.mode === 'flaky' &amp;&amp; job.attemptsMade === 0) {
        retriesTotal++;
        throw new Error('smtp_timeout: 421 busy');
      }
      if (job.data.mode === 'stall-once' &amp;&amp; job.stalledCounter === 0) {
        blockCpuSync(260); <span class="tok-comment">// vượt lockDuration (120ms) -&gt; kích hoạt stalled</span>
        return { recovered: false };
      }
      await sleep(job.data.workMs);
      return { sent: true };
    },
    {
      connection: workerConn,
      prefix: 'labflow',
      concurrency: 2,
      lockDuration: 120,
      stalledInterval: 150,
      maxStalledCount: 2,
      metrics: { maxDataPoints: MetricsTime.ONE_HOUR },
    },
  );

  workerB.on('error', (err) =&gt; { console.log(&#96;[worker error] &#36;{err.message}&#96;); });
  workerB.on('stalled', (jobId) =&gt; {
    stalledTotal++;
    console.log(&#96;[worker stalled] jobId=&#36;{jobId} (stalledTotal=&#36;{stalledTotal})&#96;);
  });

  workerB.on('completed', (job) =&gt; {
    const sec = Math.max(0, (job.finishedOn - job.processedOn) / 1000);
    durationCount++;
    durationSum += sec;
    durationInf++;
    for (const b of durationBuckets) {
      if (sec &lt;= b) bucketCounts.set(b, bucketCounts.get(b) + 1);
    }
    if (++finishedMain &gt;= 6) doneMain();
  });

  workerB.on('failed', (job, err) =&gt; {
    if (!job) return;
    if (err?.name === 'UnrecoverableError' || job.attemptsMade &gt;= (job.opts.attempts || 1)) {
      if (String(err?.message).includes('validation_error')) failureByClass.validation_error++;
      else failureByClass.smtp_timeout++;
      if (++finishedMain &gt;= 6) doneMain();
    }
  });

  await workerB.waitUntilReady();
  await queueMain.addBulk([
    { name: 'confirm-booking', data: { mode: 'ok', workMs: 25 }, opts: { jobId: 'm-1' } },
    { name: 'confirm-booking', data: { mode: 'ok', workMs: 70 }, opts: { jobId: 'm-2' } },
    { name: 'confirm-booking', data: { mode: 'ok', workMs: 140 }, opts: { jobId: 'm-3' } },
    { name: 'confirm-booking', data: { mode: 'flaky', workMs: 30 }, opts: { jobId: 'm-4', attempts: 2, backoff: { type: 'fixed', delay: 50 } } },
    { name: 'confirm-booking', data: { mode: 'bad-input', workMs: 10 }, opts: { jobId: 'm-5', attempts: 2 } },
    { name: 'heavy-pdf', data: { mode: 'stall-once', workMs: 20 }, opts: { jobId: 'm-6' } },
  ]);

  await pMain;
  <span class="tok-comment">// Tạm pause và thêm 1 job để đo oldest_waiting_seconds &gt; 0 và paused = 1</span>
  await queueMain.pause();
  await queueMain.add('confirm-booking', { mode: 'ok', workMs: 10 }, { jobId: 'm-paused-1' });
  await sleep(60);

  const completedMetrics = await queueMain.getMetrics('completed');
  const failedMetrics = await queueMain.getMetrics('failed');
  console.log(&#96;Worker CÓ cấu hình metrics -&gt; completed.meta.count=&#36;{completedMetrics.meta.count}, failed.meta.count=&#36;{failedMetrics.meta.count}, stalledTotal=&#36;{stalledTotal}, retriesTotal=&#36;{retriesTotal}&#96;);

  <span class="tok-comment">// 3) Phục vụ định dạng chuẩn Prometheus tại 127.0.0.1:18643/metrics</span>
  server = http.createServer(async (req, res) =&gt; {
    if (req.url !== '/metrics') { res.writeHead(404); res.end('Not Found'); return; }
    const builtIn = await queueMain.exportPrometheusMetrics({ app: 'labflow', env: 'staging' });
    const [[oldestWait], [oldestPrio]] = await Promise.all([
      queueMain.getWaiting(0, 0),
      queueMain.getPrioritized(0, 0),
    ]);
    const oldestCandidates = [oldestWait, oldestPrio].filter(Boolean);
    const oldestTs = oldestCandidates.length
      ? Math.min(...oldestCandidates.map((j) =&gt; j.timestamp))
      : null;
    const oldestAgeSec = oldestTs ? ((Date.now() - oldestTs) / 1000).toFixed(3) : '0';
    const workersUp = await queueMain.getWorkersCount();
    const isPaused = (await queueMain.isPaused()) ? 1 : 0;

    const custom = [
      '# HELP labflow_queue_workers_connected Connected BullMQ workers for queue',
      '# TYPE labflow_queue_workers_connected gauge',
      &#96;labflow_queue_workers_connected{queue="labflow-email-metrics", env="staging"} &#36;{workersUp}&#96;,
      '# HELP labflow_queue_paused Whether the queue is paused (1=paused, 0=active)',
      '# TYPE labflow_queue_paused gauge',
      &#96;labflow_queue_paused{queue="labflow-email-metrics", env="staging"} &#36;{isPaused}&#96;,
      '# HELP labflow_queue_oldest_waiting_seconds Age of oldest waiting job in seconds',
      '# TYPE labflow_queue_oldest_waiting_seconds gauge',
      &#96;labflow_queue_oldest_waiting_seconds{queue="labflow-email-metrics", env="staging"} &#36;{oldestAgeSec}&#96;,
      '# HELP labflow_job_stalled_total Total stalled events observed',
      '# TYPE labflow_job_stalled_total counter',
      &#96;labflow_job_stalled_total{queue="labflow-email-metrics", env="staging"} &#36;{stalledTotal}&#96;,
      '# HELP labflow_job_retries_total Total transient retries observed',
      '# TYPE labflow_job_retries_total counter',
      &#96;labflow_job_retries_total{queue="labflow-email-metrics", env="staging"} &#36;{retriesTotal}&#96;,
      '# HELP labflow_job_terminal_failures_total Terminal failures by low-cardinality error class',
      '# TYPE labflow_job_terminal_failures_total counter',
      &#96;labflow_job_terminal_failures_total{queue="labflow-email-metrics", error_class="validation_error"} &#36;{failureByClass.validation_error}&#96;,
      &#96;labflow_job_terminal_failures_total{queue="labflow-email-metrics", error_class="smtp_timeout"} &#36;{failureByClass.smtp_timeout}&#96;,
      '# HELP labflow_job_duration_seconds Job processing duration histogram',
      '# TYPE labflow_job_duration_seconds histogram',
      ...durationBuckets.map((b) =&gt; &#96;labflow_job_duration_seconds_bucket{queue="labflow-email-metrics", le="&#36;{b}"} &#36;{bucketCounts.get(b)}&#96;),
      &#96;labflow_job_duration_seconds_bucket{queue="labflow-email-metrics", le="+Inf"} &#36;{durationInf}&#96;,
      &#96;labflow_job_duration_seconds_sum{queue="labflow-email-metrics"} &#36;{durationSum.toFixed(4)}&#96;,
      &#96;labflow_job_duration_seconds_count{queue="labflow-email-metrics"} &#36;{durationCount}&#96;,
    ].join('&#92;n');

    res.writeHead(200, { 'Content-Type': 'text/plain; version=0.0.4; charset=utf-8' });
    res.end(&#96;&#36;{builtIn}&#92;n&#36;{custom}&#92;n&#96;);
  });

  await new Promise((r) =&gt; server.listen(18643, '127.0.0.1', r));
  const resp = await fetch('http://127.0.0.1:18643/metrics');
  console.log('&#92;n=== 2. OUTPUT THẬT TỪ GET http://127.0.0.1:18643/metrics ===');
  console.log((await resp.text()).trim());
} finally {
  if (server) await new Promise((r) =&gt; server.close(r));
  if (workerA) await workerA.close();
  if (workerB) await workerB.close();
  await queueNoMetrics.close();
  await queueMain.close();
  await redis.tat();
}</code></pre>

<div class="out">=== 1. SO SÁNH BẬT / QUÊN BẬT Worker.metrics ===
Worker KHÔNG cấu hình metrics -&gt; getMetrics('completed').meta.count = 0 (dù 1 job đã completed!)
[worker error] could not renew lock for job m-3
[worker error] Missing lock for job m-6. moveToFinished
[worker error] Missing lock for job m-3. moveToFinished
[worker error] Missing lock for job m-6. moveToFinished
[worker error] Missing lock for job m-3. moveToFinished
[worker stalled] jobId=m-6 (stalledTotal=1)
[worker stalled] jobId=m-3 (stalledTotal=2)
Worker CÓ cấu hình metrics -&gt; completed.meta.count=5, failed.meta.count=1, stalledTotal=2, retriesTotal=1

=== 2. OUTPUT THẬT TỪ GET http://127.0.0.1:18643/metrics ===
# HELP bullmq_job_count Number of jobs in the queue by state
# TYPE bullmq_job_count gauge
bullmq_job_count{queue="labflow-email-metrics", state="active", app="labflow", env="staging"} 0
bullmq_job_count{queue="labflow-email-metrics", state="completed", app="labflow", env="staging"} 5
bullmq_job_count{queue="labflow-email-metrics", state="delayed", app="labflow", env="staging"} 0
bullmq_job_count{queue="labflow-email-metrics", state="failed", app="labflow", env="staging"} 1
bullmq_job_count{queue="labflow-email-metrics", state="paused", app="labflow", env="staging"} 1
bullmq_job_count{queue="labflow-email-metrics", state="prioritized", app="labflow", env="staging"} 0
bullmq_job_count{queue="labflow-email-metrics", state="waiting", app="labflow", env="staging"} 0
bullmq_job_count{queue="labflow-email-metrics", state="waiting-children", app="labflow", env="staging"} 0
# HELP bullmq_job_completed_total Total number of completed jobs
# TYPE bullmq_job_completed_total counter
bullmq_job_completed_total{queue="labflow-email-metrics", app="labflow", env="staging"} 5
# HELP bullmq_job_failed_total Total number of failed jobs
# TYPE bullmq_job_failed_total counter
bullmq_job_failed_total{queue="labflow-email-metrics", app="labflow", env="staging"} 1
# HELP labflow_queue_workers_connected Connected BullMQ workers for queue
# TYPE labflow_queue_workers_connected gauge
labflow_queue_workers_connected{queue="labflow-email-metrics", env="staging"} 1
# HELP labflow_queue_paused Whether the queue is paused (1=paused, 0=active)
# TYPE labflow_queue_paused gauge
labflow_queue_paused{queue="labflow-email-metrics", env="staging"} 1
# HELP labflow_queue_oldest_waiting_seconds Age of oldest waiting job in seconds
# TYPE labflow_queue_oldest_waiting_seconds gauge
labflow_queue_oldest_waiting_seconds{queue="labflow-email-metrics", env="staging"} 0.072
# HELP labflow_job_stalled_total Total stalled events observed
# TYPE labflow_job_stalled_total counter
labflow_job_stalled_total{queue="labflow-email-metrics", env="staging"} 2
# HELP labflow_job_retries_total Total transient retries observed
# TYPE labflow_job_retries_total counter
labflow_job_retries_total{queue="labflow-email-metrics", env="staging"} 1
# HELP labflow_job_terminal_failures_total Terminal failures by low-cardinality error class
# TYPE labflow_job_terminal_failures_total counter
labflow_job_terminal_failures_total{queue="labflow-email-metrics", error_class="validation_error"} 1
labflow_job_terminal_failures_total{queue="labflow-email-metrics", error_class="smtp_timeout"} 0
# HELP labflow_job_duration_seconds Job processing duration histogram
# TYPE labflow_job_duration_seconds histogram
labflow_job_duration_seconds_bucket{queue="labflow-email-metrics", le="0.05"} 3
labflow_job_duration_seconds_bucket{queue="labflow-email-metrics", le="0.1"} 4
labflow_job_duration_seconds_bucket{queue="labflow-email-metrics", le="0.25"} 5
labflow_job_duration_seconds_bucket{queue="labflow-email-metrics", le="0.5"} 5
labflow_job_duration_seconds_bucket{queue="labflow-email-metrics", le="+Inf"} 5
labflow_job_duration_seconds_sum{queue="labflow-email-metrics"} 0.2940
labflow_job_duration_seconds_count{queue="labflow-email-metrics"} 5</div>

<p>Hãy để ý hiệu ứng thực tế cực đắt giá ở các dòng 3–9: khi <code>m-6</code> chặn event loop Node.js trong 260 ms trên một worker có <code>concurrency: 2</code>, nó không chỉ tự làm mình bị treo — nó còn chặn luôn <code>LockManager</code> (bộ tự động gia hạn khoá job của BullMQ) của job vô tội <code>m-3</code> đang chạy song song (<code>could not renew lock for job m-3</code> → <code>stalledTotal = 2</code>)! Đó là lý do theo dõi <code>stalled_total</code> cực kỳ quý: chỉ một job nặng CPU lạc vào worker chung là đủ kéo sập cả các job khác chạy cùng event loop.</p>

<p><strong>Cách Prometheus quét (scrape) khi worker chạy nhiều tiến trình (đừng tưởng mở <code>/metrics</code> trên API là thấy được số liệu worker!):</strong> Trong Demo 2, ta đặt worker và HTTP server chung một script cho gọn. Ngoài production, các histogram và bộ đếm tự viết (<code>durationBuckets</code>, <code>stalledTotal</code>, <code>retriesTotal</code>) nằm trong <strong>RAM của từng tiến trình (process) worker</strong>, KHÔNG nằm trong Redis và KHÔNG nằm trong server API HTTP. Nếu bạn chỉ mở <code>/metrics</code> ở server API, số liệu thời gian xử lý hay <code>stalled</code> của worker sẽ luôn bằng 0! Vì vậy, khi chạy nhiều tiến trình/container worker, <strong>mỗi tiến trình worker phải tự mở một cổng <code>/metrics</code> nội bộ riêng</strong> (vd <code>:9101</code>, <code>:9102</code>) — hoặc nếu chạy cụm Node.js cluster trên một máy thì gộp qua <code>AggregatorRegistry</code> của <code>prom-client</code>. Còn các chỉ số dùng chung cấp hàng đợi trong Redis (<code>exportPrometheusMetrics()</code>, <code>oldest_waiting_seconds</code>) nên do một bộ xuất duy nhất (queue-exporter hoặc cổng nội bộ API) trả về để Prometheus không đếm lặp ở từng worker. Sau đó Prometheus định kỳ kéo (scrape) mọi mục tiêu mỗi <code>15s</code> qua <code>scrape_configs</code> rồi cộng gộp histogram bằng PromQL:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Worker 1 (:9101)</span><span class="lz-t">Chỉ số trong RAM riêng</span><span class="lz-d">Mở <code>/metrics</code> nội bộ xuất histogram <code>duration_seconds</code>, <code>stalled_total</code>, <code>retries_total</code> của riêng tiến trình này.</span></div>
  <div class="lz-step"><span class="lz-k">Worker 2 (:9102)</span><span class="lz-t">Chỉ số trong RAM riêng</span><span class="lz-d">Tiến trình/container worker độc lập, tự mở cổng <code>/metrics</code> riêng (hoặc gộp bằng <code>prom-client</code> nếu chung máy).</span></div>
  <div class="lz-step"><span class="lz-k">Queue Exporter (:9100)</span><span class="lz-t">Chỉ số Redis dùng chung</span><span class="lz-d">Một điểm duy nhất gọi <code>exportPrometheusMetrics()</code>, <code>oldest_waiting_seconds</code> và <code>workers_connected</code> để không đếm lặp.</span></div>
  <div class="lz-step"><span class="lz-k">Prometheus (mỗi 15s)</span><span class="lz-t">Quét &amp; cộng gộp</span><span class="lz-d">Đọc <code>scrape_configs</code> để kéo toàn bộ mục tiêu theo chu kỳ <code>15s</code>, rồi tính p95 toàn cụm bằng <code>sum by (le, queue)</code>.</span></div>
</div>

<p>Dưới đây là cấu hình <code>prometheus.yml</code> tối giản để Prometheus quét định kỳ mỗi 15 giây <em>(minh hoạ, không chạy trong bài)</em>:</p>

<pre><code class="language-yaml"><span class="tok-comment"># prometheus.yml — Cấu hình Prometheus quét worker &amp; queue exporter mỗi 15s (minh hoạ, không chạy)</span>
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'bullmq-workers'
    static_configs:
      - targets: ['worker-1:9101', 'worker-2:9102']

  - job_name: 'bullmq-queue-exporter'
    static_configs:
      - targets: ['queue-exporter:9100']</code></pre>

<h3>4. Vận hành Bull Board an toàn trên production: phân quyền, che PII và bảo vệ Redis</h3>
<p>Ở <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">Bài 0.2</a>, bạn đã tự dựng Mini-Dashboard và biết cách gắn <code>@bull-board/express</code> vào Express. Lên production, cái khó không phải làm sao cho giao diện hiện lên, mà là ngăn Bull Board biến thành <strong>lỗ rò dữ liệu</strong>, <strong>công tắc bấm nhầm làm tê liệt hàng đợi</strong>, hoặc <strong>thủ phạm ngốn CPU Redis</strong>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Lớp mạng</span><span class="lz-t">Cloudflare Access hoặc SSH tunnel</span><span class="lz-d">Không mở <code>/ops/queues</code> ra internet công cộng. Bắt buộc qua Zero Trust, VPN hoặc đường hầm <code>ssh -L</code> cục bộ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Reverse Proxy</span><span class="lz-t">Nginx chặn công khai &amp; ghi log</span><span class="lz-d">Chặn truy cập ngoài vào <code>/metrics</code> và <code>/ops/queues</code>; chỉ cho IP nội bộ hoặc phiên quản trị đã xác thực đi qua.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Phân quyền RBAC</span><span class="lz-t">Tách đường Xem vs đường Sửa</span><span class="lz-d">Dev thường vào <code>readOnlyMode: true</code> để đọc lỗi; chỉ <code>OPS_ADMIN</code> mới có nút Retry/Pause/Clean kèm nhật ký kiểm toán (audit log).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Bảo vệ Redis</span><span class="lz-t">Giới hạn lưu trữ &amp; payload mỏng</span><span class="lz-d">Đặt trần <code>removeOnComplete</code>/<code>removeOnFail</code> và chỉ lưu ID trong <code>job.data</code> để không lộ bí mật và không quét 500 nghìn khoá.</span></div>
</div>

<p>Bốn quy tắc cứng khi chạy Bull Board trên production:</p>
<ol>
  <li><strong>Tách quyền Xem (<code>readOnlyMode: true</code>) và quyền Thao tác:</strong> Phần lớn thời gian, lập trình viên chỉ cần đọc thông báo lỗi và stack trace — họ KHÔNG cần nút <strong>Pause</strong> hàng đợi production hay nút <strong>Clean</strong> xoá sạch bằng chứng job hỏng. Hãy mở hai đường dẫn riêng: đường chỉ-đọc cho cả đội kỹ thuật, và đường có quyền ghi dành riêng cho người trực ca kèm middleware ghi audit log (ai, lúc nào, bấm thao tác gì).</li>
  <li><strong>Không nhét bí mật hay PII (dữ liệu định danh cá nhân nhạy cảm) vào <code>job.data</code>:</strong> Nhắc lại <a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">Bài 1.3</a>: chỉ đẩy ID (<code>{ bookingId, userId, template }</code>), tuyệt đối không bỏ mật khẩu, mã OTP, token phiên hay số thẻ vào <code>job.data</code>, vì ai mở Bull Board cũng đọc nguyên chuỗi JSON trên màn hình.</li>
  <li><strong>Bảo vệ Redis đơn luồng trước thao tác tự làm mới (polling) của dashboard:</strong> Đặt giới hạn <code>removeOnComplete</code> (vd <code>{ age: 3600, count: 1000 }</code>) và <code>removeOnFail</code> (vd <code>{ age: 7 * 24 * 3600, count: 5000 }</code>). Nếu 10 tab Bull Board cùng mở tự refresh vài giây một lần trên hàng đợi giữ hàng trăm nghìn job, lệnh quét range sẽ tranh trực tiếp CPU với worker đang chạy thật.</li>
  <li><strong>Cấm bấm "Retry All" khi chưa kiểm tra gốc rễ:</strong> Nếu 1.500 job hỏng vì khoá SMTP hết hạn mà bạn bấm Retry All trước khi thay khoá, bạn chỉ tạo thêm 1.500 lỗi mới và đốt hạn mức API. Còn nếu handler chưa idempotent (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Bài 3.2</a>), Retry All sẽ gửi trùng email hoặc trừ tiền hai lần.</li>
</ol>

<p>Dưới đây là mẫu gắn Bull Board hai tầng quyền kèm audit log trong Express + TypeScript <em>(đoạn này không chạy trong bài — cần cài <code>@bull-board/api</code>, <code>@bull-board/express</code> và <code>express</code>; hành vi đọc chỉ số, pause/resume và kiểm soát hàng đợi tương đương đã chạy thật ở Demo 1–3)</em>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// ops-bull-board.ts — Gắn Bull Board hai tầng quyền trên Express (minh hoạ, cần @bull-board/* &amp; express)</span>
import type { Request, Response, NextFunction, Express } from 'express';
import { createBullBoard } from '@bull-board/api';
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { ExpressAdapter } from '@bull-board/express';
import type { Queue } from 'bullmq';

function requireRole(allowed: ReadonlyArray&lt;string&gt;) {
  return (req: Request, res: Response, next: NextFunction) =&gt; {
    const role = (req as Request &amp; { user?: { role: string } }).user?.role;
    if (!role || !allowed.includes(role)) {
      return res.status(403).json({ error: 'Forbidden: insufficient ops role' });
    }
    return next();
  };
}

function auditQueueMutations(req: Request, _res: Response, next: NextFunction) {
  if (req.method !== 'GET' &amp;&amp; req.method !== 'HEAD') {
    const actor = (req as Request &amp; { user?: { id: string } }).user?.id ?? 'unknown';
    console.info(JSON.stringify({
      event: 'bull_board_mutation',
      actor,
      method: req.method,
      path: req.originalUrl,
      ip: req.ip,
      at: new Date().toISOString(),
    }));
  }
  next();
}

export function mountHardenedBullBoard(app: Express, queues: Queue[]) {
  <span class="tok-comment">// 1) Bảng chỉ-đọc cho dev &amp; QA: soi payload và stack trace, KHÔNG có nút Pause/Retry/Clean</span>
  const readOnlyServer = new ExpressAdapter();
  readOnlyServer.setBasePath('/ops/queues/readonly');
  createBullBoard({
    queues: queues.map((q) =&gt; new BullMQAdapter(q, { readOnlyMode: true })),
    serverAdapter: readOnlyServer,
  });
  app.use('/ops/queues/readonly', requireRole(['DEV', 'OPS_ADMIN']), readOnlyServer.getRouter());

  <span class="tok-comment">// 2) Bảng toàn quyền chỉ dành cho người trực ca OPS_ADMIN + bắt buộc ghi audit log</span>
  const adminServer = new ExpressAdapter();
  adminServer.setBasePath('/ops/queues/admin');
  createBullBoard({
    queues: queues.map((q) =&gt; new BullMQAdapter(q, { readOnlyMode: false })),
    serverAdapter: adminServer,
  });
  app.use(
    '/ops/queues/admin',
    requireRole(['OPS_ADMIN']),
    auditQueueMutations,
    adminServer.getRouter(),
  );
}</code></pre>

<div class="note-ct"><strong>Ghi chú thực tế từ cuongthai.com:</strong> Trên một VPS 6 GB RAM chạy Cloudflare → nginx → Docker Compose, bạn hoàn toàn không cần mở Bull Board ra tên miền công khai. Chỉ cần cho cổng quản trị nghe trên <code>127.0.0.1</code> bên trong VPS rồi mở qua đường hầm SSH khi cần soi lỗi — bề mặt tấn công công khai bằng 0 mà gần như không tốn thêm RAM. Và hãy nhớ lại sự cố ngày <strong>10/10/2026</strong> trên cuongthai.com (máy dev trỏ nhầm khoá production làm rác 98 tệp trên R2 và gửi email thật ra ngoài): luôn gắn nhãn <code>env</code> (<code>dev</code> vs <code>prod</code>) và tách riêng <code>prefix</code> Redis để không ai mở nhầm hay bấm Retry nhầm lên bảng production.</div>

<h3>5. Thiết kế cảnh báo không gây kiệt sức lúc 3 giờ sáng: ngưỡng, cửa sổ duy trì, hysteresis và Dead-Man's Switch</h3>
<p>Như <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-4-met-moi-va-truc-ca">Observability 9.4 (Mệt mỏi vì cảnh báo và trực ca một mình)</a> chỉ rõ, một cảnh báo báo giả mỗi đêm sẽ sớm bị bạn tắt tiếng — và đúng đêm bạn tắt tiếng là đêm production chết thật. Cảnh báo hàng đợi tốt bám sát hai nguyên tắc vàng: <strong>báo theo triệu chứng ảnh hưởng người dùng (tuổi job chờ, bão lỗi, mất worker) thay vì con số đếm cứng nhắc</strong>, và <strong>đòi hỏi bằng chứng lỗi duy trì liên tục</strong>.</p>

<table>
  <thead>
    <tr>
      <th>Quy tắc cảnh báo</th>
      <th>Tín hiệu &amp; Điều kiện</th>
      <th>Cửa sổ duy trì (<code>for</code>)</th>
      <th>Mức độ</th>
      <th>Bước đầu tiên trong Runbook</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Tuổi job sẵn sàng cũ nhất vượt SLA</strong></td>
      <td><code>oldest_waiting_seconds &gt; 60</code> (OTP: <code>15</code>, gửi hàng loạt: <code>1800</code>) — lấy <code>min(getWaiting(0,0), getPrioritized(0,0))</code>, hoặc tách hàng OTP riêng không dùng <code>priority</code></td>
      <td>2–3 nhịp đo liên tiếp (vd 2 phút)</td>
      <td><strong>CRITICAL</strong></td>
      <td>Kiểm <code>workers_connected</code>, <code>isPaused</code>, rồi xem p95 thời gian xử lý</td>
    </tr>
    <tr>
      <td><strong>Hàng đợi phình đều theo xu hướng</strong></td>
      <td><code>waiting + prioritized</code> tăng liên tiếp trong 5 phút (vào nhanh hơn xả)</td>
      <td>5 phút</td>
      <td><strong>WARNING</strong></td>
      <td>Kiểm xem tải đột biến hay đối tác chậm; cân nhắc thêm worker (<a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Bài 8.3</a>)</td>
    </tr>
    <tr>
      <td><strong>Bão lỗi chết hẳn (Failure Spike)</strong></td>
      <td>Job hỏng hẳn &ge; 5% tổng (hoặc &ge; 10 job) trong 5 phút (đã loại lỗi đầu vào 4xx)</td>
      <td>1–2 phút</td>
      <td><strong>CRITICAL</strong></td>
      <td>Mở Bull Board (chỉ-đọc) soi stack trace &amp; trạng thái đối tác trước khi Retry</td>
    </tr>
    <tr>
      <td><strong>Xuất hiện job treo (Stalled)</strong></td>
      <td><code>increase(stalled_total[5m]) &gt; 0</code></td>
      <td>Ngay lập tức / 2 lần</td>
      <td><strong>WARNING</strong> (nâng CRITICAL nếu lặp)</td>
      <td>Kiểm container OOM (<code>Exited 137</code>), worker crash, hay hàm chặn event loop</td>
    </tr>
    <tr>
      <td><strong>Mất sạch Worker / Bị Pause nhầm</strong></td>
      <td><code>(workers_connected == 0 || paused == 1) &amp;&amp; readyBacklog &gt; 0</code></td>
      <td>1–2 phút</td>
      <td><strong>CRITICAL</strong></td>
      <td>Kiểm trạng thái container Docker / audit log xem ai bấm Pause trên Bull Board</td>
    </tr>
    <tr>
      <td><strong>Dead-Man's Switch (Im lặng bất thường)</strong></td>
      <td>Job định kỳ (sao lưu, báo cáo đêm) không gửi nhịp tim trong <code>chu kỳ + ân hạn</code></td>
      <td>1 lần quá hạn</td>
      <td><strong>WARNING / CRITICAL</strong></td>
      <td>Kiểm Job Scheduler, kết nối Redis và log worker cron</td>
    </tr>
  </tbody>
</table>

<p>Trên production với Prometheus + Alertmanager, bạn viết thẳng các dòng trong bảng trên thành tệp rule YAML kèm biểu thức PromQL và cửa sổ duy trì <code>for:</code> <em>(minh hoạ, không chạy trong bài)</em>:</p>

<pre><code class="language-yaml"><span class="tok-comment"># alerts-bullmq.yml — Rule cảnh báo Prometheus / Alertmanager cho BullMQ (minh hoạ, không chạy)</span>
groups:
  - name: labflow-bullmq-alerts
    rules:
      - alert: LabFlowQueueOldestJobTooOld
        expr: labflow_queue_oldest_waiting_seconds &gt; 60
        for: 2m
        labels:
          severity: critical
        annotations:
          summary: "Hàng đợi {{ $labels.queue }} có job chờ quá 60s SLA"
          runbook: "Kiểm workers_connected, isPaused và p95 thời gian xử lý"

      - alert: LabFlowQueueP95DurationHigh
        expr: histogram_quantile(0.95, sum by (le, queue) (rate(labflow_job_duration_seconds_bucket[5m]))) &gt; 0.5
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "p95 thời gian xử lý trên {{ $labels.queue }} vượt 500ms"

      - alert: LabFlowQueueStalledJobs
        expr: increase(labflow_job_stalled_total[5m]) &gt; 0
        for: 1m
        labels:
          severity: warning
        annotations:
          summary: "Xuất hiện job stalled trên {{ $labels.queue }} (kiểm OOM / chặn event loop)"

      - alert: LabFlowQueueNoWorkersOrPaused
        expr: |
          (labflow_queue_workers_connected == 0 or labflow_queue_paused == 1)
          and on(queue) (sum by (queue) (bullmq_job_count{state=~"waiting|prioritized|paused"}) &gt; 0)
        for: 2m
        labels:
          severity: critical
        annotations:
          summary: "Hàng đợi {{ $labels.queue }} còn việc chờ nhưng 0 worker hoặc đang bị paused"</code></pre>

<p>Để hiểu cơ chế bên dưới giúp Alertmanager (hoặc bộ cảnh báo tự viết) diệt sạch cảnh báo giả và tình trạng nhấp nháy bật/tắt liên hồi (flapping), hãy xem máy trạng thái sau:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">OK → PENDING (Cửa sổ duy trì / <code>for</code>)</div><div class="lz-nsub">Một nhịp đo vượt ngưỡng (vd đợt gửi email dồn 10 giây) chỉ vào trạng thái <code>PENDING</code>, chưa đánh thức ai. Nếu worker xả kịp trước nhịp sau, hệ thống tự hạ về <code>OK</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">PENDING → FIRING (Bắn cảnh báo + Runbook)</div><div class="lz-nsub">Chỉ khi vượt ngưỡng đủ N nhịp liên tiếp mới chuyển sang <code>FIRING</code>, gửi kèm mức độ, con số đo thật và 1 dòng runbook hành động ngay.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">FIRING (COOLDOWN = vẫn FIRING nhưng im lặng)</div><div class="lz-nsub">Trong lúc lỗi chưa sửa xong, <code>s.status</code> vẫn giữ nguyên là <code>FIRING</code> — bộ máy chỉ tạm im (in thông điệp <code>[COOLDOWN]</code>) để không spam mỗi 15 giây cho tới khi hết khoảng nghỉ (vd 15–30 phút).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">FIRING → HOLDING → RESOLVED (Ngưỡng hồi phục Hysteresis)</div><div class="lz-nsub">Đặt ngưỡng tắt THẤP HƠN ngưỡng bật (vd bật khi <code>age &ge; 200 ms</code>, chỉ báo hết lỗi khi <code>age &lt; 60 ms</code>). Nếu chỉ số tụt dưới 200 ms nhưng còn trên 60 ms, bộ máy in <code>[HOLDING ]</code> và giữ nguyên <code>FIRING</code> để không nhấp nháy quanh biên.</div></div></div>
</div>

<p>Đối chiếu sơ đồ với mã nguồn Demo 3 bên dưới: <code>COOLDOWN</code> <strong>không</strong> phải một trạng thái riêng trong <code>s.status</code> — nó chỉ là trạng thái <code>FIRING</code> nhưng tạm im lặng chống spam; còn <code>[HOLDING ]</code> là vùng đệm hysteresis (độ trễ hồi phục) khi điều kiện bật đã hết (<code>!breached</code>) nhưng chỉ số chưa xuống dưới ngưỡng hồi phục chặt hơn (<code>isRecovered</code>).</p>

<p><strong>Chạy thử Demo 3</strong> để diễn tập đủ 4 kịch bản production thật trên BullMQ 5 (gồm hàng đợi <code>labflow-alerts</code> và một job định kỳ thật tạo bằng <code>upsertJobScheduler</code> trên <code>labflow-nightly-cron</code> tự ghi khoá nhịp tim <code>labflow:heartbeat:nightly-report</code> vào Redis cổng <code>18644</code>): (A) đỉnh tải ngắn bị lọc sạch không báo giả, (B) ai đó bấm <code>queue.pause()</code> làm nổ CRITICAL + cooldown + hồi phục hysteresis RESOLVED, (C) bão lỗi SMTP 535, và (D) gỡ Job Scheduler thật (<code>removeJobScheduler</code>) khiến khoá nhịp tim trong Redis ngừng cập nhật và bị Dead-Man's Switch tóm sống ngay cả khi <code>backlog = 0</code> và <code>failed = 0</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-8-1-giam-sat/03-bo-may-canh-bao-hang-doi.mjs</span>
<span class="tok-comment">// Demo 3: Bộ máy cảnh báo có trạng thái (Sustained Window + Hysteresis + Cooldown + Dead-Man's Switch)</span>
<span class="tok-comment">// diễn tập 4 kịch bản production trên BullMQ 5 + Redis tạm (cổng 18644).</span>
import { Queue, Worker, UnrecoverableError } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const timer = setTimeout(() =&gt; { console.error('Quá thời gian 18s!'); process.exit(1); }, 18000);
timer.unref();

class QueueAlertEngine {
  constructor(rules) {
    this.rules = rules;
    this.state = new Map();
    this.sentAlerts = [];
    this.suppressedByWindow = 0;
    this.suppressedByCooldown = 0;
  }

  evaluate(snapshot, now) {
    const events = [];
    for (const rule of this.rules) {
      const s = this.state.get(rule.id) ?? { status: 'OK', badPolls: 0, lastNotifiedAt: 0 };
      const breached = rule.isBreached(snapshot, now);
      const recovered = rule.isRecovered(snapshot, now);

      if (breached) {
        s.badPolls++;
        if (s.badPolls &lt; rule.forPolls) {
          s.status = 'PENDING';
          events.push(&#96;[PENDING ] &#36;{rule.id} (&#36;{s.badPolls}/&#36;{rule.forPolls}) — &#36;{rule.detail(snapshot, now)}&#96;);
        } else {
          const cooldownPassed = now - s.lastNotifiedAt &gt;= rule.cooldownMs;
          if (s.status !== 'FIRING' || cooldownPassed) {
            s.status = 'FIRING';
            s.lastNotifiedAt = now;
            const msg = &#96;[&#36;{rule.severity}] &#36;{rule.id} FIRING — &#36;{rule.detail(snapshot, now)} | Runbook: &#36;{rule.runbook}&#96;;
            this.sentAlerts.push(msg);
            events.push(msg);
          } else {
            this.suppressedByCooldown++;
            events.push(&#96;[COOLDOWN] &#36;{rule.id} vẫn FIRING (bỏ qua spam)&#96;);
          }
        }
      } else if (s.status === 'PENDING') {
        this.suppressedByWindow++;
        s.status = 'OK';
        s.badPolls = 0;
        events.push(&#96;[FILTERED] &#36;{rule.id} tự hết sau 1 nhịp — KHÔNG đánh thức trực ca!&#96;);
      } else if (s.status === 'FIRING' &amp;&amp; recovered) {
        s.status = 'OK';
        s.badPolls = 0;
        const msg = &#96;[RESOLVED] &#36;{rule.id} đã hồi phục dưới ngưỡng hysteresis — &#36;{rule.detail(snapshot, now)}&#96;;
        this.sentAlerts.push(msg);
        events.push(msg);
      } else if (s.status === 'FIRING' &amp;&amp; !recovered) {
        events.push(&#96;[HOLDING ] &#36;{rule.id} chờ xuống dưới ngưỡng hồi phục hysteresis&#96;);
      }
      this.state.set(rule.id, s);
    }
    return events;
  }
}

const redis = await batRedisTam(18644);
const baseConn = { host: '127.0.0.1', port: redis.port };
const workerConn = { host: '127.0.0.1', port: redis.port, maxRetriesPerRequest: null };
const queue = new Queue('labflow-alerts', {
  connection: baseConn,
  prefix: 'labflow',
  defaultJobOptions: { removeOnComplete: { count: 100 }, removeOnFail: { count: 100 } },
});
const cronQueue = new Queue('labflow-nightly-cron', {
  connection: baseConn,
  prefix: 'labflow',
  defaultJobOptions: { removeOnComplete: { count: 20 }, removeOnFail: { count: 20 } },
});
const HEARTBEAT_KEY = 'labflow:heartbeat:nightly-report';
const hbRedis = await cronQueue.client;

const rules = [
  {
    id: 'OLDEST_JOB_TOO_OLD', severity: 'CRITICAL', forPolls: 2, cooldownMs: 500,
    isBreached: (m) =&gt; m.oldestAgeMs &gt;= 200,
    isRecovered: (m) =&gt; m.oldestAgeMs &lt; 60, <span class="tok-comment">// Hysteresis: bật &gt;= 200ms, tắt &lt; 60ms</span>
    detail: (m) =&gt; &#96;oldestAge=&#36;{m.oldestAgeMs}ms backlog=&#36;{m.readyBacklog}&#96;,
    runbook: 'Kiểm workersConnected, isPaused và log lỗi SMTP/DB',
  },
  {
    id: 'QUEUE_PAUSED_WITH_BACKLOG', severity: 'CRITICAL', forPolls: 2, cooldownMs: 500,
    isBreached: (m) =&gt; m.paused &amp;&amp; m.readyBacklog &gt; 0,
    isRecovered: (m) =&gt; !m.paused,
    detail: (m) =&gt; &#96;paused=&#36;{m.paused} readyBacklog=&#36;{m.readyBacklog}&#96;,
    runbook: 'Kiểm audit log xem ai vừa bấm Pause trên Bull Board',
  },
  {
    id: 'FAILURE_SPIKE', severity: 'CRITICAL', forPolls: 1, cooldownMs: 500,
    isBreached: (m) =&gt; m.newFailedInWindow &gt;= 3,
    isRecovered: (m) =&gt; m.newFailedInWindow === 0,
    detail: (m) =&gt; &#96;newFailed=&#36;{m.newFailedInWindow}&#96;,
    runbook: 'Mở Bull Board (read-only) soi stack trace trước khi Retry',
  },
  {
    id: 'HEARTBEAT_MISSING', severity: 'WARNING ', forPolls: 1, cooldownMs: 500,
    isBreached: (m, now) =&gt; now - m.lastCronHeartbeatAt &gt; 300,
    isRecovered: (m, now) =&gt; now - m.lastCronHeartbeatAt &lt;= 300,
    detail: (m, now) =&gt; &#96;nightly-report im lặng &#36;{now - m.lastCronHeartbeatAt}ms (SLA 300ms)&#96;,
    runbook: 'Kiểm Job Scheduler + logs cron báo cáo đêm (Dead-Man Switch)',
  },
];

const engine = new QueueAlertEngine(rules);
let worker, cronWorker, lastFailedTotal = 0;

async function pollOnce(label) {
  const counts = await queue.getJobCounts();
  const [[oldestWait], [oldestPrio]] = await Promise.all([
    queue.getWaiting(0, 0),
    queue.getPrioritized(0, 0),
  ]);
  const oldestCandidates = [oldestWait, oldestPrio].filter(Boolean);
  const oldestTs = oldestCandidates.length
    ? Math.min(...oldestCandidates.map((j) =&gt; j.timestamp))
    : null;
  const paused = await queue.isPaused();
  const workers = await queue.getWorkersCount();
  const hbRaw = await hbRedis.get(HEARTBEAT_KEY);
  const lastCronHeartbeatAt = hbRaw ? Number(hbRaw) : 0;
  const now = Date.now();
  const newFailedInWindow = Math.max(0, counts.failed - lastFailedTotal);
  lastFailedTotal = counts.failed;

  const snapshot = {
    readyBacklog: counts.waiting + counts.prioritized + counts.paused,
    oldestAgeMs: oldestTs ? now - oldestTs : 0,
    paused, workers, failed: counts.failed, newFailedInWindow, lastCronHeartbeatAt,
  };
  const ev = engine.evaluate(snapshot, now);
  console.log(&#96;[&#36;{label}] backlog=&#36;{snapshot.readyBacklog} oldest=&#36;{snapshot.oldestAgeMs}ms paused=&#36;{paused} workers=&#36;{workers} newFail=&#36;{newFailedInWindow} hbAge=&#36;{now - lastCronHeartbeatAt}ms&#96;);
  for (const line of ev) console.log(&#96;  -&gt; &#36;{line}&#96;);
}

try {
  <span class="tok-comment">// Job Scheduler thật: nightly-report chạy mỗi 120ms và ghi timestamp nhịp tim vào Redis</span>
  let resolveFirstBeat;
  const firstBeat = new Promise((r) =&gt; { resolveFirstBeat = r; });
  cronWorker = new Worker(
    'labflow-nightly-cron',
    async () =&gt; {
      await hbRedis.set(HEARTBEAT_KEY, String(Date.now()));
      return { ok: true };
    },
    { connection: workerConn, prefix: 'labflow' },
  );
  cronWorker.once('completed', () =&gt; resolveFirstBeat());
  await cronWorker.waitUntilReady();
  await cronQueue.upsertJobScheduler('nightly-report', { every: 120 }, { name: 'nightly-report' });
  await firstBeat;

  worker = new Worker(
    'labflow-alerts',
    async (job) =&gt; {
      if (job.data.failPermanent) throw new UnrecoverableError('SMTP 535 Authentication credentials invalid');
      await sleep(job.data.workMs ?? 20);
      return 'sent';
    },
    { connection: workerConn, prefix: 'labflow', concurrency: 4 },
  );
  await worker.waitUntilReady();

  console.log('=== KỊCH BẢN A: ĐỈNH TẢI NGẮN (KHÔNG ĐÁNH THỨC GIẢ) ===');
  await queue.addBulk(Array.from({ length: 16 }, (_, i) =&gt; ({ name: 'notify', data: { workMs: 85 }, opts: { jobId: &#96;sp-&#36;{i}&#96; } })));
  await sleep(210); await pollOnce('A-poll-1');
  await sleep(240); await pollOnce('A-poll-2');

  console.log('&#92;n=== KỊCH BẢN B: QUEUE BỊ PAUSE NHẦM -&gt; FIRING -&gt; COOLDOWN -&gt; RESOLVED ===');
  await queue.pause();
  await queue.addBulk(Array.from({ length: 5 }, (_, i) =&gt; ({ name: 'notify', data: { workMs: 10 }, opts: { jobId: &#96;pz-&#36;{i}&#96; } })));
  await sleep(220); await pollOnce('B-poll-1');
  await sleep(100); await pollOnce('B-poll-2');
  await sleep(100); await pollOnce('B-poll-3');
  await queue.resume();
  await sleep(120); await pollOnce('B-poll-4');

  console.log('&#92;n=== KỊCH BẢN C: BÃO LỖI SMTP 535 (FAILURE SPIKE) ===');
  await queue.addBulk(Array.from({ length: 4 }, (_, i) =&gt; ({ name: 'notify', data: { failPermanent: true }, opts: { jobId: &#96;err-&#36;{i}&#96; } })));
  await sleep(120); await pollOnce('C-poll-1');
  await sleep(80);  await pollOnce('C-poll-2');

  console.log('&#92;n=== KỊCH BẢN D: DEAD-MAN SWITCH (JOB ĐỊNH KỲ IM LẶNG) ===');
  await cronQueue.removeJobScheduler('nightly-report'); <span class="tok-comment">// gỡ job định kỳ thật -&gt; key nhịp tim ngừng cập nhật</span>
  await sleep(360); await pollOnce('D-poll-1');

  console.log('&#92;n=== TỔNG KẾT BỘ MÁY CẢNH BÁO ===');
  console.log(&#96;Cảnh báo thật đã gửi (gồm RESOLVED): &#36;{engine.sentAlerts.length}&#96;);
  console.log(&#96;Cảnh báo giả bị lọc bởi cửa sổ duy trì (forPolls): &#36;{engine.suppressedByWindow}&#96;);
  console.log(&#96;Tin lặp bị chặn bởi cooldown: &#36;{engine.suppressedByCooldown}&#96;);
} finally {
  if (worker) await worker.close();
  if (cronWorker) await cronWorker.close();
  await queue.close();
  await cronQueue.close();
  await redis.tat();
}</code></pre>

<div class="out">=== KỊCH BẢN A: ĐỈNH TẢI NGẮN (KHÔNG ĐÁNH THỨC GIẢ) ===
[A-poll-1] backlog=4 oldest=217ms paused=false workers=1 newFail=0 hbAge=76ms
  -&gt; [PENDING ] OLDEST_JOB_TOO_OLD (1/2) — oldestAge=217ms backlog=4
[A-poll-2] backlog=0 oldest=0ms paused=false workers=1 newFail=0 hbAge=107ms
  -&gt; [FILTERED] OLDEST_JOB_TOO_OLD tự hết sau 1 nhịp — KHÔNG đánh thức trực ca!

=== KỊCH BẢN B: QUEUE BỊ PAUSE NHẦM -&gt; FIRING -&gt; COOLDOWN -&gt; RESOLVED ===
[B-poll-1] backlog=5 oldest=221ms paused=true workers=1 newFail=0 hbAge=36ms
  -&gt; [PENDING ] OLDEST_JOB_TOO_OLD (1/2) — oldestAge=221ms backlog=5
  -&gt; [PENDING ] QUEUE_PAUSED_WITH_BACKLOG (1/2) — paused=true readyBacklog=5
[B-poll-2] backlog=5 oldest=323ms paused=true workers=1 newFail=0 hbAge=36ms
  -&gt; [CRITICAL] OLDEST_JOB_TOO_OLD FIRING — oldestAge=323ms backlog=5 | Runbook: Kiểm workersConnected, isPaused và log lỗi SMTP/DB
  -&gt; [CRITICAL] QUEUE_PAUSED_WITH_BACKLOG FIRING — paused=true readyBacklog=5 | Runbook: Kiểm audit log xem ai vừa bấm Pause trên Bull Board
[B-poll-3] backlog=5 oldest=425ms paused=true workers=1 newFail=0 hbAge=37ms
  -&gt; [COOLDOWN] OLDEST_JOB_TOO_OLD vẫn FIRING (bỏ qua spam)
  -&gt; [COOLDOWN] QUEUE_PAUSED_WITH_BACKLOG vẫn FIRING (bỏ qua spam)
[B-poll-4] backlog=0 oldest=0ms paused=false workers=1 newFail=0 hbAge=0ms
  -&gt; [RESOLVED] OLDEST_JOB_TOO_OLD đã hồi phục dưới ngưỡng hysteresis — oldestAge=0ms backlog=0
  -&gt; [RESOLVED] QUEUE_PAUSED_WITH_BACKLOG đã hồi phục dưới ngưỡng hysteresis — paused=false readyBacklog=0

=== KỊCH BẢN C: BÃO LỖI SMTP 535 (FAILURE SPIKE) ===
[C-poll-1] backlog=0 oldest=0ms paused=false workers=1 newFail=4 hbAge=1ms
  -&gt; [CRITICAL] FAILURE_SPIKE FIRING — newFailed=4 | Runbook: Mở Bull Board (read-only) soi stack trace trước khi Retry
[C-poll-2] backlog=0 oldest=0ms paused=false workers=1 newFail=0 hbAge=1ms
  -&gt; [RESOLVED] FAILURE_SPIKE đã hồi phục dưới ngưỡng hysteresis — newFailed=0

=== KỊCH BẢN D: DEAD-MAN SWITCH (JOB ĐỊNH KỲ IM LẶNG) ===
[D-poll-1] backlog=0 oldest=0ms paused=false workers=1 newFail=0 hbAge=363ms
  -&gt; [WARNING ] HEARTBEAT_MISSING FIRING — nightly-report im lặng 363ms (SLA 300ms) | Runbook: Kiểm Job Scheduler + logs cron báo cáo đêm (Dead-Man Switch)

=== TỔNG KẾT BỘ MÁY CẢNH BÁO ===
Cảnh báo thật đã gửi (gồm RESOLVED): 7
Cảnh báo giả bị lọc bởi cửa sổ duy trì (forPolls): 1
Tin lặp bị chặn bởi cooldown: 2</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gửi cảnh báo hàng đợi hỏng QUA CHÍNH hàng đợi đang hỏng (và đặt cảnh báo theo số cứng <code>waiting &gt; 100</code>).</strong> Đừng bao giờ đẩy tin nhắn cảnh báo vào chính hàng đợi <code>email</code> mà bạn đang giám sát: khi SMTP hay worker đó chết, tin cầu cứu cũng nằm kẹt phía sau đúng đống ùn tắc đó! Hãy gửi cảnh báo qua một HTTP webhook độc lập có timeout ngắn (Slack/Telegram/PagerDuty) hoặc hệ thống giám sát bên ngoài (Prometheus Alertmanager / bộ kiểm ngoài). Tương tự, hãy thay ngưỡng cứng <code>waiting &gt; 100</code> bằng <em>tuổi job chờ cũ nhất</em> kết hợp <em>xu hướng</em> — 150 job xả xong trong 4 giây là hoàn toàn khoẻ, còn 2 job kẹt cứng suốt 20 phút mới là sự cố.</p></div>

<h3>6. Tình huống "Nếu… thì sao?", góc nhìn kẻ xấu và bài học từ sự cố thật</h3>
<p>Hãy đặt ba câu hỏi "nếu… thì sao?" trước khi chúng xảy ra vào lúc bạn đang trực ca:</p>
<ul>
  <li><strong>Nếu chính Redis bị treo hoặc ngắt kết nối khi Prometheus quét <code>/metrics</code> hay Nginx gọi <code>/health/queues</code> thì sao?</strong> Hãy bọc mọi lời gọi kiểm tra hàng đợi bằng timeout ngắn (<code>Promise.race</code> 1.000 ms) và trả nhanh HTTP <code>503 Service Unavailable</code>. Nhờ đó bộ giám sát ngoài thấy ngay <code>up == 0</code> và báo động, thay vì làm treo kín kết nối Express. (Đọc thêm <a href="/courses/nodejs/learn?lessonSlug=nodejs-15-6-health-check-canh-bao">Node.js 15.6</a> về health check.)</li>
  <li><strong>Nếu RAM Redis leo sát trần trong khi <code>waiting</code> vẫn bằng <code>0</code> thì sao?</strong> Kiểm tra ngay <code>completed</code>, <code>failed</code>, <code>delayed</code>, <code>waiting-children</code> và <code>INFO memory</code> — nguyên nhân thường gặp là quên đặt <code>removeOnComplete</code>/<code>removeOnFail</code>, nhét payload nặng vào <code>job.data</code>, hoặc để các job <code>delayed</code>/<code>waiting-children</code> tích tụ mãi cho tới khi nổ <code>OOM command not allowed</code>. (Lưu ý: BullMQ mặc định đã tự cắt stream <code>events</code> ở khoảng <code>streams.events.maxLen = 10000</code>, nên stream này không phình vô hạn trừ khi bạn tự nâng trần quá cao.) Ta sẽ đi sâu bộ nhớ Redis và mở rộng ở <a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Bài 8.3</a> và chẩn đoán sự cố kinh điển ở <a href="/courses/background-jobs/learn?lessonSlug=job-9-3-su-co">Bài 9.3</a> (xem thêm cảnh báo cấp Redis ở <a href="/courses/redis/learn?lessonSlug=rd-12-4-giam-sat">Redis 12.4</a>).</li>
  <li><strong>Nếu job bảo trì định kỳ không hề được đẩy vào hàng đợi nữa thì sao?</strong> Không có ngoại lệ nào bị ném và <code>failed</code> vẫn bằng <code>0</code>. Chỉ có <strong>Dead-Man's Switch</strong> (chờ tín hiệu "tôi đã xong" trước hạn chót) mới bắt được sự im lặng đó.</li>
</ul>

<p><strong>Góc nhìn kẻ xấu — người ta lợi dụng hệ thống giám sát &amp; dashboard thế nào?</strong></p>
<ul>
  <li><strong>Lộ endpoint <code>/metrics</code> ra ngoài (Rò thông tin + Amplification DoS — tấn công khuếch đại từ chối dịch vụ):</strong> Để <code>/metrics</code> công khai làm lộ tên hàng đợi nội bộ, lưu lượng kinh doanh, phân loại lỗi — và tệ hơn, mỗi lần gọi <code>/metrics</code> lại chạy nhiều lệnh Redis, nên kẻ xấu chỉ cần bắn một lượng lớn request/giây liên tục vào <code>/metrics</code> là đủ làm nghẽn Redis đơn luồng! <em>Cách phòng:</em> chặn <code>/metrics</code> ở Nginx (chỉ mở cho IP nội bộ / <code>127.0.0.1</code>) và cache chuỗi kết quả trong RAM khoảng 3–5 giây.</li>
  <li><strong>Lộ giao diện Bull Board:</strong> Kẻ xấu đọc trọn PII trong <code>job.data</code>, bấm <strong>Pause</strong> để làm tê liệt hệ thống chạy nền âm thầm, hoặc bấm <strong>Retry</strong> lặp lại các job có tác dụng phụ. <em>Cách phòng:</em> Cloudflare Access / VPN / đường hầm SSH + phân quyền <code>readOnlyMode</code> vs admin có audit log + chỉ lưu ID trong <code>job.data</code> + worker idempotent.</li>
  <li><strong>Alert Flooding (Làm ngập kênh cảnh báo để đánh lạc hướng):</strong> Kẻ xấu cố tình gửi hàng trăm dữ liệu đầu vào sai định dạng làm job lỗi liên hoàn, khiến đội ngũ phát chán tắt chuông cảnh báo — rồi nhân cơ hội tấn công thật. <em>Cách phòng:</em> kiểm hợp lệ dữ liệu ngay ở tầng API trước khi đẩy hàng đợi, tách riêng nhãn lỗi đầu vào (<code>4xx</code>/validation) khỏi lỗi hạ tầng (<code>5xx</code>), và bật gom nhóm + cooldown trong bộ máy cảnh báo.</li>
</ul>

<p><strong>Bài học từ sự cố thật (có nguồn):</strong></p>
<ul>
  <li><strong>Sự cố cơ sở dữ liệu GitLab.com (31/01/2017, postmortem chính thức 10/02/2017):</strong> Khi một kỹ sư xoá nhầm dữ liệu trên máy chính và tìm bản sao lưu <code>pg_dump</code> định kỳ, đội vận hành mới phát hiện job sao lưu đã hỏng âm thầm vì lệch phiên bản — còn email báo lỗi tự động bị từ chối bởi chính sách DMARC! <em>Bài học:</em> Không bao giờ chỉ trông chờ "khi job ném lỗi thì gửi mail báo"; với việc định kỳ quan trọng (sao lưu, đối soát, báo cáo đêm — <a href="/courses/background-jobs/learn?lessonSlug=job-4-4-bao-tri">Bài 4.4</a>), bắt buộc phải có <strong>Dead-Man's Switch</strong> và diễn tập kiểm tra kênh báo lỗi định kỳ.</li>
  <li><strong>Sự cố dựng nhầm Dockerfile trên cuongthai.com (18/08/2026) &amp; cơ chế lease heartbeat của CT Work:</strong> Việc dựng ảnh backend bằng nhầm Dockerfile (Alpine/musl cho engine Prisma glibc) qua hết bước build xanh, đẩy xanh, tráo xanh nhưng làm container khởi động lại vô tận, gây lỗi <code>502</code> khoảng bảy phút — chứng minh "CI xanh" không thay thế được giám sát lúc chạy (runtime). Ngược lại, trong <strong>CT Work</strong> của chính cuongthai.com, mỗi agent AI nhận việc bằng <em>lease</em> (thuê việc có hạn) bắt buộc gửi heartbeat, kèm một bộ quét mỗi 60 giây tự gắn cờ <code>Blocked</code> và báo người phụ trách khi hết hạn — đúng bản chất Worker Liveness + Dead-Man's Switch bạn vừa chạy ở Demo 3.</li>
</ul>

<h3>7. Ở công ty làm thế nào?</h3>
<p>Khi vào thực tập OJT hoặc làm lập trình viên backend Node.js, các đội production thường chuẩn hoá việc giám sát hàng đợi theo 5 thói quen sau:</p>
<ol>
  <li><strong>Một bảng đăng ký <code>QUEUE_REGISTRY</code> duy nhất (không có hàng đợi "mồ côi"):</strong> Mọi hàng đợi BullMQ đều đăng ký vào chung một mảng lúc khởi động. Cả <code>/metrics</code>, <code>/health/queues</code> và Bull Board đều duyệt trên đúng mảng đó, đảm bảo tính năng mới thêm hàng đợi nào là được giám sát ngay từ ngày đầu.</li>
  <li><strong>Quy trình bảng điều khiển 2 tầng (Tổng quan → Soi chi tiết):</strong> Grafana trưng 4 biểu đồ vàng cho từng hàng đợi (Độ dài theo trạng thái, p95 Thời gian chờ vs Thời gian xử lý, tốc độ Completed/Failed/Stalled, Số worker kết nối + RAM Redis). Bấm vào từng bảng là nhảy thẳng sang Bull Board (đã khoá quyền) để soi payload và vết ngăn xếp của job lỗi.</li>
  <li><strong>Mọi cảnh báo Critical bắt buộc đính kèm Runbook 3 bước:</strong> (a) Xác nhận tình trạng worker/Redis/đối tác ngoài, (b) Giảm đau an toàn (tạm dừng hàng đợi ít quan trọng hoặc tăng concurrency — <a href="/courses/background-jobs/learn?lessonSlug=job-8-2-docker">Bài 8.2</a> &amp; <a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Bài 8.3</a>), (c) Xác nhận gốc rễ đã sửa và handler đã idempotent trước khi chạy lại các job failed.</li>
  <li><strong>Chia tầng SLA theo từng hàng đợi (Khẩn cấp vs Hàng loạt):</strong> Hàng đợi OTP/xác nhận đặt phòng có SLA gắt (<code>oldestAge &gt; 15 s</code> → Critical), còn hàng đợi gửi bản tin đêm có SLA rộng (<code>oldestAge &gt; 30 phút</code> → Warning), tránh việc chiến dịch gửi thư hàng loạt đánh thức người trực ca.</li>
  <li><strong>Diễn tập cảnh báo định kỳ hằng tháng (Alert Fire Drill):</strong> Mỗi tháng chủ động kích hoạt một cảnh báo thử trên staging để chắc chắn webhook Slack/Telegram/PagerDuty chưa hết hạn hay hỏng âm thầm — và theo dõi sát các chỉ số active/stalled trong mỗi lượt deploy (học kỹ ở <a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Bài 8.4</a>).</li>
</ol>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "API trả <code>202 Accepted</code> rất nhanh, uptime HTTP 100%, nhưng người dùng báo không nhận được email xác nhận. Bạn kiểm tra những chỉ số hàng đợi nào đầu tiên?"</strong>
    <p><em>Câu trả lời mẫu:</em> Kiểm tra theo thứ tự 4 nhóm: (1) <code>workersConnected</code> và <code>isPaused</code> để chắc chắn có worker sống đang kéo việc, (2) độ dài cần chạy (<code>waiting + prioritized + paused</code>) và <code>oldestWaitingAge</code> xem hàng có đang kẹt không, (3) số lượng <code>failed</code>, tỉ lệ retry và <code>stalled</code> xem job có đang chết hoặc treo không, và (4) phân vị p95/p99 thời gian xử lý xem SMTP có đang phản hồi chậm không.</p>
    <p><em>Câu hỏi đào sâu "vì sao?":</em> "Vì sao chỉ nhìn mỗi <code>waiting</code> là không đủ?" (Job có thể đang kẹt trong <code>prioritized</code> hoặc <code>paused</code>, hoặc worker cứ kéo ra là ném lỗi vào thẳng <code>failed</code> nên <code>waiting</code> vẫn bằng 0.)</p>
    <p><em>Lỗi trả lời hay gặp:</em> Nói "em xem biểu đồ lỗi HTTP 500" hoặc "em xem <code>console.log</code> trên server API" (trong khi worker chạy ở tiến trình tách biệt).</p>
  </li>
  <li><strong>[Junior 1–2 năm] "Giữa độ dài hàng đợi (<code>waiting = 200</code>) và tuổi của job chờ cũ nhất (<code>oldestWaitingAge = 12 phút</code>), bạn chọn cái nào để đánh thức trực ca? Và tính thời gian chờ thế nào cho đúng với job có <code>delay</code>?"</strong>
    <p><em>Câu trả lời mẫu:</em> Đánh thức theo <strong>tuổi job chờ cũ nhất</strong> (kèm cửa sổ duy trì), vì độ dài phụ thuộc thông lượng: 200 job mà worker xả hết trong 5 giây là bình thường, còn 2 job nằm chờ suốt 12 phút là khách đang bị ảnh hưởng thật. Với job có <code>delay</code>, phải lấy <code>job.processedOn - (job.timestamp + (job.opts.delay || 0))</code> vì trong BullMQ 5 trường <code>job.delay</code> bị đặt lại về 0 sau khi job hết thời gian hẹn.</p>
    <p><em>Câu hỏi đào sâu "vì sao?":</em> "Nếu đã cảnh báo theo tuổi job, vì sao vẫn cần vẽ biểu đồ độ dài hàng đợi?" (Xu hướng độ dài cho thấy tốc độ vào &gt; tốc độ xả từ sớm để chủ động mở rộng worker trước khi tuổi chờ vi phạm SLA.)</p>
    <p><em>Lỗi trả lời hay gặp:</em> Đặt cảnh báo theo con số tuyệt đối mò mẫm kiểu <code>waiting &gt; 50</code>, hoặc cộng gộp cả <code>delayed</code> (nhắc lịch tương lai) vào báo động ùn tắc.</p>
  </li>
  <li><strong>[Mid 2–3 năm] "Một đội gắn <code>jobId</code> và <code>userId</code> làm nhãn Prometheus cho metric BullMQ rồi làm sập luôn Prometheus. Vì sao? Và làm sao phân biệt hàng đợi chậm do thiếu worker hay chậm do API bên thứ ba?"</strong>
    <p><em>Câu trả lời mẫu:</em> Nhãn lực lượng cao (high cardinality) như <code>jobId</code>/<code>userId</code> sinh ra một chuỗi thời gian riêng cho từng job/người dùng, làm nổ RAM và chỉ mục Prometheus; chỉ được dùng nhãn có tập giá trị nhỏ cố định (<code>queue</code>, <code>job_name</code>, <code>state</code>, <code>error_class</code>). Để tìm nút cổ chai, tách độ trễ thành <strong>thời gian chờ trong hàng</strong> vs <strong>thời gian xử lý</strong> (p95/p99): chờ tăng mà xử lý đứng yên = thiếu worker hoặc bị rate limit; chờ thấp mà xử lý tăng vọt = đối tác SMTP/DB/API chậm.</p>
    <p><em>Câu hỏi đào sâu "vì sao?":</em> "Nếu cả thời gian chờ LẪN thời gian xử lý đều cùng tăng thì sao?" (Thường là đối tác bên dưới chậm trước, giữ chỗ concurrency của worker lâu hơn, kéo theo các job sau phải xếp hàng chờ — phải xử lý nút cổ chai bên dưới trước khi tăng worker kẻo tự DDoS đối tác/CSDL!)</p>
    <p><em>Lỗi trả lời hay gặp:</em> Nhét nguyên chuỗi <code>err.message</code> (chứa ID/URL động) vào nhãn Prometheus, hoặc tăng concurrency mù quáng khi CSDL/SMTP đã bão hoà.</p>
  </li>
  <li><strong>[Senior 3+ năm] "Bạn chỉ có một VPS 6 GB RAM (kiểu cuongthai.com) chạy đủ web + Postgres + Redis + Worker. Bạn thiết kế hệ giám sát và cảnh báo cho BullMQ thế nào để vừa nhẹ RAM, vừa an toàn, vừa không lọt sự cố im lặng?"</strong>
    <p><em>Câu trả lời mẫu:</em> Bật sẵn <code>metrics: { maxDataPoints: MetricsTime.ONE_HOUR }</code> trên worker và mở route <code>/metrics</code> nội bộ kết hợp <code>exportPrometheusMetrics()</code> với histogram độ trễ, <code>oldest_waiting_seconds</code>, <code>stalled_total</code> và <code>workers_connected</code> (cache 5 giây trong RAM, chặn hoàn toàn ở Nginx công khai). Gắn Bull Board chỉ qua đường hầm SSH / VPN / Cloudflare Access, tách rõ route <code>readOnlyMode</code> vs admin có audit log và đặt trần <code>removeOnComplete</code>/<code>removeOnFail</code>. Dùng bộ đánh giá cảnh báo nhẹ có cửa sổ duy trì, hysteresis, cooldown, gửi qua webhook độc lập (không đi qua chính hàng đợi đang giám sát) và thêm Dead-Man's Switch cho cron bảo trì/sao lưu.</p>
    <p><em>Câu hỏi đào sâu "vì sao?":</em> "Làm sao tránh việc chính bộ giám sát nằm trên cùng VPS đó chết theo VPS?" (Đặt một công cụ kiểm uptime bên ngoài ping vào <code>/health/queues</code> có timeout ngắn, cộng một điểm nhận heartbeat bên ngoài cho Dead-Man's Switch để cả VPS sập vẫn có cảnh báo.)</p>
    <p><em>Lỗi trả lời hay gặp:</em> Nhồi cả cụm giám sát nặng nhiều container lên cùng VPS 6 GB gây OOM (<code>Exited 137</code>), hoặc mở Bull Board ra internet chỉ bọc Basic Auth yếu.</p>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Chạy đủ ba demo trên máy bạn:</strong> Lần lượt chạy <code>node chay/job-8-1-giam-sat/01-do-sau-do-tre-phan-vi.mjs</code>, <code>02-chi-so-bullmq-prometheus.mjs</code> và <code>03-bo-may-canh-bao-hang-doi.mjs</code>. Kiểm tra mỗi script tự tắt Redis tạm sạch sẽ và thoát mã <code>0</code>.</li>
    <li><strong>Kiểm chứng bẫy <code>delay</code> và <code>p95</code> ở Demo 1:</strong> Mở <code>01-do-sau-do-tre-phan-vi.mjs</code>, thêm 3 job <code>slow-smtp</code> (<code>workMs: 250</code>) và đổi <code>delay</code> của <code>rem-01</code> thành <code>300</code>. Chạy lại rồi so sánh <code>avg</code> vs <code>p95</code> và so sánh thời gian chờ khi quên trừ vs đã trừ <code>job.opts.delay</code>.</li>
    <li><strong>Thêm histogram <code>queue_wait_seconds</code> và cache vào Demo 2:</strong> Trong <code>02-chi-so-bullmq-prometheus.mjs</code>, bổ sung thêm histogram Prometheus <code>labflow_job_queue_wait_seconds</code> tính từ <code>job.processedOn - (job.timestamp + (job.opts?.delay || 0))</code> và bọc endpoint <code>/metrics</code> bằng cache trong RAM 3 giây để nhiều lần quét liên tiếp không đập vào Redis mỗi request.</li>
    <li><strong>Thử trạng thái Hysteresis Holding ở Demo 3:</strong> Trong <code>03-bo-may-canh-bao-hang-doi.mjs</code>, chèn thêm một nhịp <code>pollOnce</code> trong Kịch bản B sao cho sau khi <code>OLDEST_JOB_TOO_OLD</code> đã <code>FIRING</code>, giá trị <code>oldestAgeMs</code> nằm giữa <code>60 ms</code> và <code>199 ms</code> (vd thêm 1 job mới 100 ms trước khi <code>resume()</code>) và xác nhận bộ máy in ra <code>[HOLDING ] OLDEST_JOB_TOO_OLD</code> thay vì chuyển vội sang <code>RESOLVED</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả ba script chạy thoát mã <code>0</code>; bản Demo 2 sau khi sửa xuất ra các dòng <code>labflow_job_queue_wait_seconds_bucket</code> hợp lệ tại <code>GET /metrics</code>; và bản Demo 3 sau khi sửa in đủ <code>[FILTERED]</code> ở Kịch bản A, <code>[HOLDING ]</code> rồi mới <code>[RESOLVED]</code> ở Kịch bản B, và <code>[WARNING ] HEARTBEAT_MISSING</code> ở Kịch bản D.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Queue Depth (Độ dài hàng đợi)</span><span class="v">Số lượng job đang nằm ở từng trạng thái; lượng việc tồn đọng cần chạy ngay là <code>waiting + prioritized + paused</code> (tách riêng <code>delayed</code> hẹn tương lai).</span></div>
  <div class="kv"><span class="k">Oldest Waiting Job Age (Tuổi job chờ cũ nhất)</span><span class="v">Khoảng thời gian tính từ lúc job cũ nhất được đẩy vào hàng đợi tới hiện tại — tín hiệu cảnh báo đáng tin hơn hẳn số lượng đếm tuyệt đối.</span></div>
  <div class="kv"><span class="k">Queue Wait vs Processing Latency (Độ trễ chờ vs xử lý)</span><span class="v">Tách thời gian chờ có worker rảnh khỏi thời gian thực thi hàm xử lý để phân biệt thiếu worker hay đối tác bên thứ ba chậm.</span></div>
  <div class="kv"><span class="k">Tail Latency (Độ trễ đuôi — p95 / p99)</span><span class="v">Phân vị thứ 95 hoặc 99 cho thấy 5% hay 1% job chậm nhất đang chịu đựng điều gì, phơi bày nút cổ chai mà con số trung bình giấu mất.</span></div>
  <div class="kv"><span class="k">Bull Board (Bảng điều khiển hàng đợi BullMQ)</span><span class="v">Giao diện web mã nguồn mở đặt trên API kiểm tra của BullMQ để soi payload, stack trace và chạy lại job có kiểm soát — bắt buộc khoá quyền và cô lập mạng.</span></div>
  <div class="kv"><span class="k">Label Cardinality (Lực lượng nhãn)</span><span class="v">Số tổ hợp giá trị nhãn duy nhất của một chỉ số; đặt nhãn vô hạn như <code>jobId</code> hoặc <code>userId</code> sẽ làm tràn RAM Prometheus.</span></div>
  <div class="kv"><span class="k">Hysteresis (Độ trễ hồi phục)</span><span class="v">Đặt ngưỡng báo hết lỗi thấp hơn ngưỡng báo lỗi để tránh cảnh báo nhấp nháy <code>FIRING</code>/<code>RESOLVED</code> liên tục quanh ranh giới.</span></div>
  <div class="kv"><span class="k">Dead-Man's Switch (Công tắc báo im lặng)</span><span class="v">Cơ chế tự báo động khi một job định kỳ KHÔNG gửi nhịp tim "tôi đã xong" đúng hạn, bắt gọn lỗi im lặng ngay cả khi <code>failed == 0</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Hàng đợi hỏng trong im lặng phía sau mã HTTP <code>202</code> xanh mướt — luôn giám sát đủ 4 nhóm tín hiệu: độ dài cần chạy (<code>waiting + prioritized + paused</code>), độ trễ tách riêng chờ vs xử lý (p50/p95/p99), lỗi/thử lại/job treo và sức sống worker.</li>
  <li>Luôn trừ <code>job.opts.delay || 0</code> khi tính thời gian chờ (vì BullMQ 5 đặt lại <code>job.delay = 0</code> sau khi hết hẹn) và nhớ <code>job.attemptsMade</code> bằng <code>1</code> ở lần chạy đầu tiên trong sự kiện <code>completed</code>.</li>
  <li>BullMQ 5 tích hợp sẵn <code>metrics: { maxDataPoints }</code> trên <code>Worker</code> và <code>queue.exportPrometheusMetrics()</code> — hãy ghép thêm histogram độ trễ, <code>oldest_waiting_seconds</code> và <code>stalled_total</code> chỉ với nhãn lực lượng thấp.</li>
  <li>Bull Board là công cụ soi chi tiết và cứu hộ, KHÔNG phải hệ thống giám sát đầy đủ — bắt buộc khoá sau VPN/SSH tunnel/Cloudflare Access, tách <code>readOnlyMode</code> khỏi admin có audit log, không bỏ PII vào <code>job.data</code> và đặt trần lưu trữ job.</li>
  <li>Tránh kiệt sức lúc 3 giờ sáng bằng cách cảnh báo theo tuổi job và cửa sổ duy trì (<code>for</code>), dùng hysteresis + cooldown, gửi cảnh báo ngoài hàng đợi đang giám sát, và gắn Dead-Man's Switch cho job định kỳ quan trọng.</li>
  <li>Bước tiếp theo: đóng gói và chạy worker gọn gàng trong container ở <a href="/courses/background-jobs/learn?lessonSlug=job-8-2-docker">Bài 8.2 (Docker Compose)</a>, mở rộng worker và bộ nhớ Redis ở <a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Bài 8.3</a>, và lần theo từng request qua hàng đợi ở <a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Bài 9.2</a>.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ — Metrics &amp; Vận hành</span><span class="lc-sub">Tra cứu cấu hình metrics trên Worker, xuất Prometheus, các hàm QueueGetters và hướng dẫn chạy production.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">🐙</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn taskforcesh/bullmq (GitHub)</span><span class="lc-sub">Kiểm chứng trực tiếp cách cài đặt <code>QueueGetters</code>, <code>exportPrometheusMetrics</code>, <code>getWaiting</code> và <code>LockManager</code>.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🟥</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Các lệnh và chỉ số máy chủ Redis (<code>INFO memory</code>, <code>CLIENT LIST</code>, lưu bền vững, chính sách đẩy khoá) làm nền cho giám sát BullMQ.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Báo cáo sự cố cơ sở dữ liệu GitLab.com (31/01/2017)</span><span class="lc-sub">Bài học kinh điển về job sao lưu định kỳ hỏng âm thầm kèm email báo lỗi bị chặn — lý do Dead-Man's Switch là bắt buộc.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.2 — Running workers with Docker Compose|||8.2 — Chạy worker bằng Docker Compose",
      slug: "job-8-2-docker",
      type: "LESSON",
      isFreePreview: true,
      description: "Tách service BullMQ worker riêng trong Docker Compose từ chung một image, mở rộng bằng --scale đúng trần kết nối, căn chuẩn PID 1 và stop_grace_period để tắt êm không rớt job, cùng healthcheck không cần cổng HTTP.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.2 · Operating Queues in Production</span>
<h2>One image, dedicated worker services, safe scaling, and clean shutdowns in Docker Compose</h2>
<p class="lead">Putting <code>new Worker(...)</code> inside your Express API container feels convenient on day one and turns into an outage on day ten: a single heavy image-resize job can starve live HTTP logins or trigger an out-of-memory kill that drops every active user session. In this lesson, you will separate BullMQ workers into dedicated Docker Compose services built from the <strong>exact same Docker image</strong>, scale replicas horizontally with <code>--scale</code> while respecting PostgreSQL and Redis connection budgets, align Docker's <code>PID 1</code> and <code>stop_grace_period</code> with <code>worker.close()</code> so deploys stop severing jobs mid-flight, and build a port-free heartbeat healthcheck that catches both frozen event loops and lost Redis connections.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/docker/learn?lessonSlug=dk-10-3-api-migration">Docker 10.3 (API, worker, and migration)</a>, <a href="/courses/docker/learn?lessonSlug=dk-1-3-vong-doi">Docker 1.3 (Container lifecycle and PID 1)</a>, <a href="/courses/docker/learn?lessonSlug=dk-9-3-thu-tu-khoi-dong">Docker 9.3 (depends_on, healthcheck, and startup order)</a>, and <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-5-worker-chet-va-van-hanh">Node.js 13.5 (When workers die: stalled jobs, deploys, and cleanup)</a>: basic Docker Compose syntax, general container lifecycle, and the introductory <code>SIGTERM</code> handler with <code>worker.close()</code>. We will not repeat those foundations here — instead, this lesson focuses exclusively on <strong>operating BullMQ 5 workers inside Docker Compose</strong>: one-image multi-role architecture, replica scaling math and live multi-replica runs, PID 1 + <code>stop_grace_period</code> alignment proofs, port-free worker healthchecks, and real single-VPS lessons.</p></div>

<h3>1. Dedicated worker services: one Docker image, multiple roles</h3>
<p>Imagine running an <strong>auto service center</strong>. You have a front reception desk, express wash bays, and heavy engine-overhaul bays. Receptionists never crawl under a car with a wrench — their job is to hand the customer a ticket in five seconds and keep the lobby moving. Meanwhile, express washes take two minutes and engine overhauls take an hour; putting both in the same bay guarantees that one broken engine blocks twenty quick washes.</p>
<p>In Docker Compose, your backend works the exact same way:</p>
<ul>
  <li><strong><code>api</code> service (Reception desk):</strong> Runs Express, validates HTTP requests, writes to PostgreSQL, enqueues jobs to Redis, and returns <code>202 Accepted</code> immediately.</li>
  <li><strong><code>worker-email</code> service (Express wash bays):</strong> Processes fast I/O-bound jobs (OTP emails, LabFlow booking confirmations, webhook calls). High concurrency, small memory footprint, short <code>stop_grace_period</code>.</li>
  <li><strong><code>worker-media</code> service (Engine-overhaul bays):</strong> Processes heavy CPU/RAM jobs (resizing lab proof photos with Sharp, generating nightly PDF reports). Low concurrency, larger memory cap, longer <code>stop_grace_period</code>.</li>
  <li><strong><code>redis-queue</code> &amp; <code>postgres</code> (Ticket board &amp; parts warehouse):</strong> Shared state on an internal Docker network — never exposed directly to the public internet.</li>
</ul>

<p>The most important packaging rule is <strong>One Image, Multiple Commands</strong>: do <em>not</em> maintain separate Dockerfiles or separate repositories for <code>api</code> and <code>worker</code> unless their runtime binaries are completely different (for example, adding FFmpeg only to a media image). Build <strong>one</strong> immutable image tagged with the Git commit SHA (<code>labflow-backend:sha-4f91a2</code>), push it once, and run it in multiple Compose services by overriding only <code>command</code> and environment variables (<code>WORKER_ROLE</code>, <code>WORKER_CONCURRENCY</code>). That guarantees your producer and workers always share the exact same Prisma client, TypeScript DTOs, and queue names — zero version drift.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Edge &amp; Web Tier</span><span class="lz-v">Nginx reverse proxy routes public HTTPS traffic strictly to <code>api:3000</code>. Workers are <strong>never</strong> exposed to Nginx or host <code>ports:</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Worker Tier (Bulkheads)</span><span class="lz-v"><code>worker-email</code> (fast I/O, scalable with <code>--scale</code>) and <code>worker-media</code> (heavy CPU/RAM, isolated memory cap) run the <em>same</em> image with <code>command: ["node", "dist/worker.js"]</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">State Tier (Internal Net)</span><span class="lz-v"><code>redis-queue</code> (BullMQ broker, <code>maxmemory-policy noeviction</code>) and <code>postgres</code> sit on an internal bridge network without public host port bindings.</span></div>
  <div class="lz-layer"><span class="lz-k">Compose Control Plane</span><span class="lz-v">Enforces <code>depends_on: service_healthy</code>, <code>init: true</code>, aligned <code>stop_grace_period</code>, heartbeat <code>healthcheck</code>, <code>mem_limit</code>, and JSON log rotation.</span></div>
</div>

<p>Below is a production-ready multi-stage <code>Dockerfile</code> (see <a href="/courses/docker/learn?lessonSlug=dk-6-1-multi-stage">Docker 6.1</a> and <a href="/courses/docker/learn?lessonSlug=dk-6-4-chay-an-toan">Docker 6.4</a> for the full build-cache and hardening background) followed by a Compose file using YAML extension fields (<code>x-worker-base</code>) so shared worker settings stay DRY. <em>(Note: the Dockerfile and Compose YAML below are illustrative configuration — Docker is not installed in the authoring environment, so they have no <code>.out</code> block; their exact runtime behaviors — scaling, PID 1 shutdown, and heartbeat healthchecks — are executed live in Demos 1–3 below.)</em></p>

<pre><code class="language-bash"><span class="tok-comment"># Dockerfile — One multi-stage image for api, worker-email, and worker-media</span>
<span class="tok-comment"># (Illustrative — needs Docker Engine to build)</span>
FROM node:22-bookworm-slim AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY tsconfig.json ./
COPY prisma ./prisma
COPY src ./src
RUN npx prisma generate &amp;&amp; npm run build &amp;&amp; npm prune --omit=dev

FROM node:22-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder --chown=node:node /app/node_modules ./node_modules
COPY --from=builder --chown=node:node /app/dist ./dist
COPY --from=builder --chown=node:node /app/package.json ./

<span class="tok-comment"># Non-root user: limits blast radius if a malicious image/PDF exploits a worker library</span>
USER node

<span class="tok-comment"># JSON exec form (REQUIRED): Node runs directly without an intermediate shell wrapper blocking SIGTERM</span>
CMD ["node", "dist/server.js"]</code></pre>

<p>Notice the choice of <code>node:22-bookworm-slim</code> (glibc) instead of Alpine (musl) when using Prisma or native libraries like Sharp — we will revisit why that single line saved a 7-minute outage in Section 5 (see also <a href="/courses/docker/learn?lessonSlug=dk-6-2-chon-anh-nen">Docker 6.2</a>). Note also that YAML merge keys (<code>&lt;&lt;: *worker-base</code>) perform a <em>shallow</em> merge: overriding <code>environment:</code> in a child service replaces the whole map, which is why the shared env keys are repeated below (or you can move shared keys into <code>env_file:</code>). Now wire the services together in <code>compose.yaml</code>:</p>

<pre><code class="language-yaml"><span class="tok-comment"># compose.yaml — Dedicated BullMQ worker services for LabFlow Notify</span>
<span class="tok-comment"># (Illustrative — needs Docker Compose v2 on your machine or VPS)</span>
x-logging: &amp;default-logging
  driver: json-file
  options:
    max-size: "10m"
    max-file: "3"

x-worker-base: &amp;worker-base
  image: ghcr.io/labflow/backend:&#36;{APP_TAG:?APP_TAG is required}
  restart: unless-stopped
  init: true                          <span class="tok-comment"># Runs tini as PID 1: forwards SIGTERM cleanly &amp; reaps zombies</span>
  depends_on:
    redis-queue:
      condition: service_healthy
    postgres:
      condition: service_healthy
  environment:
    REDIS_HOST: redis-queue
    REDIS_PORT: 6379
    REDIS_PASSWORD: &#36;{REDIS_PASSWORD:?REDIS_PASSWORD is required}
    DATABASE_URL: &#36;{DATABASE_URL:?DATABASE_URL is required}
    HEALTH_FILE: /tmp/worker-health.json
  networks:
    - labflow-internal
  logging: *default-logging
  <span class="tok-comment"># Security hardening: read-only rootfs + bounded /tmp for heartbeat &amp; temp files</span>
  read_only: true
  tmpfs:
    - /tmp:size=128m,mode=1777
  cap_drop:
    - ALL
  security_opt:
    - no-new-privileges:true
  <span class="tok-comment"># IMPORTANT: NO container_name and NO host ports — otherwise --scale fails!</span>

services:
  redis-queue:
    image: redis:7.4-alpine
    restart: unless-stopped
    command:
      - redis-server
      - --requirepass
      - &#36;{REDIS_PASSWORD:?REDIS_PASSWORD is required}
      - --appendonly
      - "yes"
      - --maxmemory
      - 512mb
      - --maxmemory-policy
      - noeviction
    volumes:
      - redis-queue-data:/data
    healthcheck:
      test: ["CMD-SHELL", "REDISCLI_AUTH=&#36;REDIS_PASSWORD redis-cli ping | grep -q PONG"]
      interval: 10s
      timeout: 3s
      retries: 5
    networks:
      - labflow-internal
    logging: *default-logging

  postgres:
    image: postgres:16-alpine
    restart: unless-stopped
    environment:
      POSTGRES_DB: labflow
      POSTGRES_USER: labflow
      POSTGRES_PASSWORD: &#36;{POSTGRES_PASSWORD:?POSTGRES_PASSWORD is required}
    volumes:
      - pg-data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U labflow -d labflow"]
      interval: 10s
      timeout: 3s
      retries: 5
    networks:
      - labflow-internal
    logging: *default-logging

  api:
    image: ghcr.io/labflow/backend:&#36;{APP_TAG:?APP_TAG is required}
    restart: unless-stopped
    init: true
    command: ["node", "dist/server.js"]
    ports:
      - "127.0.0.1:3000:3000"         <span class="tok-comment"># Only localhost; Nginx proxies public traffic here</span>
    depends_on:
      redis-queue:
        condition: service_healthy
      postgres:
        condition: service_healthy
    environment:
      REDIS_HOST: redis-queue
      REDIS_PORT: 6379
      REDIS_PASSWORD: &#36;{REDIS_PASSWORD}
      DATABASE_URL: &#36;{DATABASE_URL}
    mem_limit: 512m
    stop_grace_period: 20s
    networks:
      - labflow-internal
    logging: *default-logging

  worker-email:
    &lt;&lt;: *worker-base
    command: ["node", "dist/worker.js"]
    environment:
      REDIS_HOST: redis-queue
      REDIS_PORT: 6379
      REDIS_PASSWORD: &#36;{REDIS_PASSWORD}
      DATABASE_URL: &#36;{DATABASE_URL}
      HEALTH_FILE: /tmp/worker-health.json
      QUEUE_NAME: labflow-email
      WORKER_CONCURRENCY: 8
    mem_limit: 256m
    stop_grace_period: 30s            <span class="tok-comment"># Longest email/SMTP timeout (15s) + 15s safety margin</span>
    healthcheck:
      test: ["CMD", "node", "-e", "const d=JSON.parse(require('fs').readFileSync('/tmp/worker-health.json','utf8')); process.exit(d.redisOk &amp;&amp; Date.now()-d.ts &lt; 15000 ? 0 : 1)"]
      interval: 10s
      timeout: 3s
      retries: 3
      start_period: 15s

  worker-media:
    &lt;&lt;: *worker-base
    command: ["node", "dist/worker.js"]
    environment:
      REDIS_HOST: redis-queue
      REDIS_PORT: 6379
      REDIS_PASSWORD: &#36;{REDIS_PASSWORD}
      DATABASE_URL: &#36;{DATABASE_URL}
      HEALTH_FILE: /tmp/worker-health.json
      QUEUE_NAME: labflow-media
      WORKER_CONCURRENCY: 2
    mem_limit: 512m
    stop_grace_period: 90s            <span class="tok-comment"># Heavy image/PDF job (up to 60s) + 30s safety margin</span>
    healthcheck:
      test: ["CMD", "node", "-e", "const d=JSON.parse(require('fs').readFileSync('/tmp/worker-health.json','utf8')); process.exit(d.redisOk &amp;&amp; Date.now()-d.ts &lt; 20000 ? 0 : 1)"]
      interval: 10s
      timeout: 3s
      retries: 3
      start_period: 20s

networks:
  labflow-internal:
    driver: bridge

volumes:
  redis-queue-data:
  pg-data:</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — putting <code>container_name:</code> or host <code>ports:</code> on a worker service breaks <code>--scale</code> immediately.</strong> Container names and host TCP ports are unique per machine. If <code>worker-email</code> declares <code>container_name: labflow-worker-email</code> or <code>ports: ["9100:9100"]</code>, running <code>docker compose up -d --scale worker-email=3</code> crashes on replica #2 with a name conflict or <code>port is already allocated</code>. Always omit <code>container_name</code> and host <code>ports</code> on scalable worker services — Compose automatically names replicas <code>&lt;project&gt;-worker-email-1</code>, <code>-2</code>, <code>-3</code>, and if a worker exposes internal <code>/metrics</code> (from <a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Lesson 8.1</a>), Prometheus scrapes it on the internal Docker network without binding any host port.</p></div>

<h3>2. Scaling workers with Docker Compose: <code>--scale</code>, <code>deploy.replicas</code>, and connection math</h3>
<p>Scaling an HTTP <code>api</code> service is tricky because you must place a load balancer (Nginx) in front of it so requests get distributed across replicas. Scaling a BullMQ worker service is gloriously simpler: <strong>workers are pull-based</strong>. Every replica connects outbound to <code>redis-queue:6379</code> and executes BullMQ's atomic Lua pop script. Whether you run 1 replica or 5 replicas, Redis hands each job to exactly one worker slot at a time — <strong>zero load balancer required</strong>.</p>
<p>Docker Compose v2 gives you two ways to set replica count:</p>
<ul>
  <li><strong>Imperative CLI (quick burst scaling during traffic spikes):</strong> <code>docker compose up -d --scale worker-email=3 --no-recreate</code> adds 2 new replicas without restarting the running replica #1.</li>
  <li><strong>Declarative in <code>compose.yaml</code> (persists across deploys):</strong> add <code>deploy: { replicas: 3 }</code> under <code>worker-email</code>. Compose v2 honors <code>deploy.replicas</code> locally even without Docker Swarm, so your next <code>docker compose up -d</code> does not accidentally reset replicas back to 1!</li>
</ul>

<p>Before you scale up, always do a <strong>30-second back-of-the-envelope resource check</strong>. Because numbers depend on your hardware, here is an explicit estimation template for a single <strong>6 GB RAM VPS</strong> (like cuongthai.com) running Postgres (default <code>max_connections = 100</code>) and Redis — plug in your own project's values:</p>
<ul>
  <li><strong>Total concurrent job slots:</strong> <code>replicas × WORKER_CONCURRENCY</code>. Example: <code>3 replicas × 8 = 24</code> concurrent email jobs.</li>
  <li><strong>RAM ceiling:</strong> <code>(3 × 256 MB worker-email) + (1 × 512 MB worker-media) + 512 MB api + 512 MB Next.js + 512 MB Redis + 1024 MB Postgres ≈ 3.84 GB</code> — leaving ~2 GB headroom for Linux page cache and temporary spikes, safely below 6 GB OOM killer territory.</li>
  <li><strong>PostgreSQL connection pool ceiling:</strong> If Prisma uses <code>connection_limit=5</code> per container, then <code>(1 api + 3 worker-email + 1 worker-media) × 5 = 25</code> connections — well inside Postgres's 100-connection cap. If you blindly scaled to 15 replicas with default pools, you would hit <code>P2024: Timed out fetching a new connection</code> even while CPU sits idle!</li>
  <li><strong>Redis connections per replica:</strong> As examined in <a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">Lesson 1.2</a>, each BullMQ <code>Worker</code> opens roughly <strong>2 TCP connections</strong> to Redis (1 normal command connection + 1 dedicated blocking connection for <code>BZPOPMIN</code>). Three replicas running 1 worker each = only ~6 Redis connections — cheap for Redis, but watch total connections once you run many queues across dozens of containers (deep-dived in <a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Lesson 8.3</a>).</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Scaling Knob</th>
      <th>Best For</th>
      <th>Watch Out For</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Raise <code>WORKER_CONCURRENCY</code> (1 replica)</td>
      <td>I/O-bound jobs (SMTP, webhooks, HTTP calls) where CPU is idle waiting on sockets</td>
      <td>One crash or OOM kills all in-flight jobs; still shares 1 Node.js event loop and 1 CPU core</td>
    </tr>
    <tr>
      <td>Raise <code>--scale</code> / <code>deploy.replicas</code></td>
      <td>Using multiple CPU cores, fault isolation (1 container crash leaves other replicas alive), rolling deploys</td>
      <td>Multiplies RAM footprint (each Node process needs base V8 heap) and multiplies DB connection pools</td>
    </tr>
    <tr>
      <td>Split into separate Compose services (<code>worker-email</code> vs <code>worker-media</code>)</td>
      <td>Mixing fast high-SLA jobs (OTP) with slow/heavy jobs (Sharp resize, PDF export)</td>
      <td>Slightly more YAML config; solved cleanly with <code>x-worker-base</code> anchor</td>
    </tr>
  </tbody>
</table>

<p>Let's verify multi-replica scaling live! <strong>How to run Demos 1–3 on your machine:</strong> create an empty folder, run <code>npm init -y &amp;&amp; npm i bullmq</code>, and place these files side-by-side in that same folder: <code>redis-tam.mjs</code> (tiny Redis helper below), <code>worker-dich-vu.mjs</code> (shared worker entrypoint below), plus the demo script you want to run (<code>01-mo-phong-scale-compose.mjs</code>, <code>02-mo-phong-tat-em-docker.mjs</code>, or <code>03-healthcheck-khong-cong-http.mjs</code>). If you have <code>redis-server</code> installed locally, the helper starts and stops a clean in-memory Redis automatically; if you prefer Docker Redis for Demos 1 and 2, run <code>docker run --rm -p 127.0.0.1:6379:6379 redis:7.4-alpine</code> and launch with <code>REDIS_PORT=6379 node 01-mo-phong-scale-compose.mjs</code> (Demo 3 needs local <code>redis-server</code> so it can kill Redis in step 3).</p>

<pre><code class="language-javascript"><span class="tok-comment">// redis-tam.mjs — Place in the same folder as worker-dich-vu.mjs and Demos 1–3</span>
<span class="tok-comment">// Starts an ephemeral in-memory redis-server on 127.0.0.1, or reuses REDIS_HOST/REDIS_PORT when allowExternal=true.</span>
import { spawn } from 'node:child_process';
import net from 'node:net';

export async function batRedisTam(port, { allowExternal = false } = {}) {
  if (allowExternal &amp;&amp; process.env.REDIS_PORT) {
    return {
      host: process.env.REDIS_HOST || '127.0.0.1',
      port: Number(process.env.REDIS_PORT),
      tat: async () =&gt; {},
    };
  }
  const p = spawn(
    'redis-server',
    ['--port', String(port), '--bind', '127.0.0.1', '--save', '', '--appendonly', 'no', '--protected-mode', 'yes'],
    { stdio: ['ignore', 'pipe', 'pipe'] },
  );
  let log = '';
  p.stdout.on('data', (d) =&gt; (log += d));
  p.stderr.on('data', (d) =&gt; (log += d));
  const deadline = Date.now() + 5000;
  for (;;) {
    const ok = await new Promise((r) =&gt; {
      const c = net.connect(port, '127.0.0.1', () =&gt; { c.destroy(); r(true); });
      c.on('error', (e) =&gt; r(e.code));
    });
    if (ok === true) break;
    if (p.exitCode !== null || Date.now() &gt; deadline) {
      p.kill();
      throw new Error('redis-server failed to start: ' + log.slice(-300));
    }
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  return {
    host: '127.0.0.1',
    port,
    tat: () =&gt; new Promise((r) =&gt; {
      if (p.exitCode !== null) return r();
      p.once('exit', () =&gt; r());
      p.kill('SIGTERM');
    }),
  };
}</code></pre>

<p>Next, save our standalone 12-factor worker entrypoint <code>worker-dich-vu.mjs</code> in the same folder — the exact pattern run by <code>command: ["node", "dist/worker.js"]</code> inside Docker Compose (shared by Demos 1, 2, and 3):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-8-2-docker/worker-dich-vu.mjs</span>
<span class="tok-comment">// Standard Docker Compose Worker entrypoint (shared by Demos 1, 2, 3).</span>
<span class="tok-comment">// Reads all config from environment variables (12-factor) — zero hardcoded hosts or concurrency.</span>
import fs from 'node:fs';
import { Worker } from 'bullmq';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

const redisHost = process.env.REDIS_HOST || '127.0.0.1';
const redisPort = Number(process.env.REDIS_PORT || 6379);
const redisPassword = process.env.REDIS_PASSWORD || undefined;
const queueName = process.env.QUEUE_NAME || 'labflow-email-compose';
const replica = process.env.WORKER_REPLICA || &#96;worker-&#36;{process.pid}&#96;;
const concurrency = Number(process.env.WORKER_CONCURRENCY || 2);
const lockDuration = Number(process.env.LOCK_DURATION_MS || 1200);
const stalledInterval = Number(process.env.STALLED_INTERVAL_MS || 400);
const healthFile = process.env.HEALTH_FILE || '';
const healthIntervalMs = Number(process.env.HEALTH_INTERVAL_MS || 200);

const connection = {
  host: redisHost,
  port: redisPort,
  ...(redisPassword ? { password: redisPassword } : {}),
  maxRetriesPerRequest: null,
  enableReadyCheck: true,
};

let activeCount = 0;
let shuttingDown = false;
let hbTimer = null;

const worker = new Worker(
  queueName,
  async (job) =&gt; {
    activeCount++;
    try {
      const { kind = 'email', bookingId = job.id, workMs = 120, blockMs = 0 } = job.data;
      if (kind === 'block-loop' &amp;&amp; blockMs &gt; 0) {
        console.log(&#96;[&#36;{replica}] START job=&#36;{job.id} kind=block-loop (&#36;{blockMs}ms CPU sync)&#96;);
        const end = Date.now() + blockMs;
        while (Date.now() &lt; end) {
          <span class="tok-comment">// Intentionally block event loop so Demo 3 proves healthcheck catches freezes</span>
        }
        console.log(&#96;[&#36;{replica}] DONE  job=&#36;{job.id} kind=block-loop&#96;);
        return { replica, pid: process.pid, bookingId, kind };
      }

      console.log(&#96;[&#36;{replica}] START job=&#36;{job.id} booking=&#36;{bookingId} attempt=&#36;{job.attemptsMade + 1}&#96;);
      await sleep(workMs);
      console.log(&#96;[&#36;{replica}] DONE  job=&#36;{job.id} booking=&#36;{bookingId}&#96;);
      return { replica, pid: process.pid, bookingId, kind };
    } finally {
      activeCount--;
    }
  },
  { name: replica, prefix: 'labflow', connection, concurrency, lockDuration, stalledInterval },
);

worker.on('error', (err) =&gt; {
  if (!shuttingDown) console.log(&#96;[&#36;{replica}] REDIS_ERR: &#36;{err.code || err.message}&#96;);
});

async function writeHeartbeat() {
  if (!healthFile || shuttingDown) return;
  let redisOk = false;
  try {
    const client = await worker.client;
    const pong = await Promise.race([
      client.ping(),
      new Promise((_, reject) =&gt; setTimeout(() =&gt; reject(new Error('PING_TIMEOUT')), 180)),
    ]);
    redisOk = pong === 'PONG';
  } catch {
    redisOk = false;
  }
  const payload = JSON.stringify({
    replica, pid: process.pid, ts: Date.now(), redisOk, activeCount, running: worker.isRunning(),
  });
  const tmpFile = &#96;&#36;{healthFile}.&#36;{process.pid}.tmp&#96;;
  fs.writeFileSync(tmpFile, payload, 'utf8');
  fs.renameSync(tmpFile, healthFile); <span class="tok-comment">// Atomic rename prevents healthcheck reading half-written JSON</span>
}

await worker.waitUntilReady();

if (healthFile) {
  await writeHeartbeat();
  hbTimer = setInterval(() =&gt; { void writeHeartbeat(); }, healthIntervalMs);
  hbTimer.unref();
}

console.log(&#96;READY replica=&#36;{replica} pid=&#36;{process.pid} concurrency=&#36;{concurrency} queue=&#36;{queueName}&#96;);

async function gracefulShutdown(signal) {
  if (shuttingDown) {
    console.log(&#96;[&#36;{replica}] BO-QUA &#36;{signal} trung (dang tat)&#96;);
    return;
  }
  shuttingDown = true;
  const t0 = Date.now();
  if (hbTimer) clearInterval(hbTimer);
  console.log(&#96;[&#36;{replica}] NHAN &#36;{signal} -&gt; goi worker.close() (active=&#36;{activeCount})&#96;);
  try {
    await worker.close();
    console.log(&#96;[&#36;{replica}] CLOSED sach sau &#36;{Date.now() - t0}ms -&gt; exit(0)&#96;);
    process.exit(0);
  } catch (err) {
    console.error(&#96;[&#36;{replica}] CLOSE_ERR:&#96;, err.message);
    process.exit(1);
  }
}

process.on('SIGTERM', () =&gt; { void gracefulShutdown('SIGTERM'); });
process.on('SIGINT', () =&gt; { void gracefulShutdown('SIGINT'); });</code></pre>

<p><strong>Run Demo 1 yourself</strong> (save as <code>01-mo-phong-scale-compose.mjs</code> next to <code>redis-tam.mjs</code> and <code>worker-dich-vu.mjs</code>; Node 22+ runs <code>.mjs</code> directly, while for <code>.ts</code> files Node 22.18+/23.6+ runs natively and older Node 22 needs <code>--experimental-strip-types</code>). It simulates <code>docker compose up -d --scale worker-email=1</code> vs. <code>--scale worker-email=3</code> by spawning 1 then 3 identical processes from <code>worker-dich-vu.mjs</code> against a live BullMQ 5.81.6 queue on Redis:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-8-2-docker/01-mo-phong-scale-compose.mjs</span>
<span class="tok-comment">// Demo 1: Simulate &#96;--scale worker-email=1&#96; vs &#96;--scale worker-email=3&#96; using identical entrypoint.</span>
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Queue, QueueEvents } from 'bullmq';
import { batRedisTam } from './redis-tam.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const workerScript = path.join(__dirname, 'worker-dich-vu.mjs');
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function startReplica(name, host, port, queueName, concurrency) {
  return new Promise((resolve, reject) =&gt; {
    const child = spawn(process.execPath, [workerScript], {
      env: {
        ...process.env,
        REDIS_HOST: host,
        REDIS_PORT: String(port),
        QUEUE_NAME: queueName,
        WORKER_REPLICA: name,
        WORKER_CONCURRENCY: String(concurrency),
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let ready = false;
    child.stdout.on('data', (chunk) =&gt; {
      if (!ready &amp;&amp; chunk.toString().includes('READY ')) { ready = true; resolve(child); }
    });
    child.once('exit', (code) =&gt; { if (!ready) reject(new Error(&#96;&#36;{name} exited code=&#36;{code}&#96;)); });
  });
}

function stopReplica(child) {
  return new Promise((resolve) =&gt; {
    if (child.exitCode !== null || child.signalCode !== null) return resolve();
    child.once('exit', () =&gt; resolve());
    child.kill('SIGTERM');
  });
}

async function runBatch(queue, queueEvents, host, port, queueName, replicaCount, concurrency, totalJobs) {
  const children = [];
  for (let i = 1; i &lt;= replicaCount; i++) {
    children.push(await startReplica(&#96;worker-email-&#36;{i}&#96;, host, port, queueName, concurrency));
  }
  await sleep(100);
  const connectedWorkers = await queue.getWorkersCount();

  const perReplica = new Map();
  const seenBookings = new Set();
  let duplicates = 0, completed = 0;

  const donePromise = new Promise((resolve) =&gt; {
    const onCompleted = ({ returnvalue }) =&gt; {
      const val = typeof returnvalue === 'string' ? JSON.parse(returnvalue) : returnvalue;
      perReplica.set(val.replica, (perReplica.get(val.replica) || 0) + 1);
      if (seenBookings.has(val.bookingId)) duplicates++;
      seenBookings.add(val.bookingId);
      if (++completed === totalJobs) { queueEvents.off('completed', onCompleted); resolve(); }
    };
    queueEvents.on('completed', onCompleted);
  });

  const t0 = Date.now();
  const jobs = Array.from({ length: totalJobs }, (_, idx) =&gt; ({
    name: 'booking-confirm',
    data: { bookingId: &#96;BK-S&#36;{replicaCount}-&#36;{String(idx + 1).padStart(2, '0')}&#96;, workMs: 120 },
  }));
  await queue.addBulk(jobs);
  await donePromise;
  const elapsedMs = Date.now() - t0;

  for (const c of children) await stopReplica(c);
  await sleep(100);
  return { elapsedMs, connectedWorkers, afterWorkers: await queue.getWorkersCount(), perReplica, duplicates };
}

const redis = await batRedisTam(18645, { allowExternal: true });
const queueName = 'labflow-email-scale';
const queue = new Queue(queueName, {
  prefix: 'labflow',
  connection: { host: redis.host, port: redis.port },
  defaultJobOptions: { removeOnComplete: { count: 100 }, removeOnFail: { count: 50 } },
});
const queueEvents = new QueueEvents(queueName, {
  prefix: 'labflow',
  connection: { host: redis.host, port: redis.port, maxRetriesPerRequest: null },
});

try {
  await queueEvents.waitUntilReady();
  console.log('=== PHA 1: --scale worker-email=1 (concurrency=2, 12 job x 120ms) ===');
  const r1 = await runBatch(queue, queueEvents, redis.host, redis.port, queueName, 1, 2, 12);
  console.log(&#96;workersConnected=&#36;{r1.connectedWorkers} -&gt; sau tat=&#36;{r1.afterWorkers}&#96;);
  console.log(&#96;thoiGian=&#36;{r1.elapsedMs}ms | trung=&#36;{r1.duplicates} | phanBo=&#36;{JSON.stringify(Object.fromEntries(r1.perReplica))}&#96;);

  console.log('&#92;n=== PHA 2: --scale worker-email=3 (concurrency=2 x 3 = 6 slot, 12 job x 120ms) ===');
  const r3 = await runBatch(queue, queueEvents, redis.host, redis.port, queueName, 3, 2, 12);
  console.log(&#96;workersConnected=&#36;{r3.connectedWorkers} -&gt; sau tat=&#36;{r3.afterWorkers}&#96;);
  console.log(&#96;thoiGian=&#36;{r3.elapsedMs}ms | trung=&#36;{r3.duplicates} | phanBo=&#36;{JSON.stringify(Object.fromEntries(r3.perReplica))}&#96;);

  const speedup = (r1.elapsedMs / Math.max(1, r3.elapsedMs)).toFixed(2);
  console.log(&#96;&#92;n==&gt; Tang toc: &#36;{speedup}x (&#36;{r1.elapsedMs}ms -&gt; &#36;{r3.elapsedMs}ms), KHONG can load balancer, 0 job trung.&#96;);
} finally {
  await queueEvents.close();
  await queue.close();
  await redis.tat();
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — one run; timings on your machine will vary slightly):</p>

<div class="out">=== PHA 1: --scale worker-email=1 (concurrency=2, 12 job x 120ms) ===
workersConnected=1 -&gt; sau tat=0
thoiGian=737ms | trung=0 | phanBo={"worker-email-1":12}

=== PHA 2: --scale worker-email=3 (concurrency=2 x 3 = 6 slot, 12 job x 120ms) ===
workersConnected=3 -&gt; sau tat=0
thoiGian=247ms | trung=0 | phanBo={"worker-email-1":4,"worker-email-2":4,"worker-email-3":4}

==&gt; Tang toc: 2.98x (737ms -&gt; 247ms), KHONG can load balancer, 0 job trung.</div>

<p>Look at those numbers: scaling from 1 replica to 3 replicas cut wall-clock drain time cleanly from <code>737ms</code> to <code>247ms</code> (2.98×), distributed 12 jobs evenly (<code>4 / 4 / 4</code>) across <code>worker-email-1..3</code> with <code>0</code> duplicates, and <code>queue.getWorkersCount()</code> tracked <code>1 → 0</code> and <code>3 → 0</code> automatically as containers came up and exited cleanly.</p>

<h3>3. Graceful shutdown in Docker: PID 1, <code>stop_grace_period</code>, and <code>SIGKILL</code></h3>
<p>In <a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">Lesson 1.2</a> you learned how <code>worker.close()</code> works inside Node.js. Yet in production, engineers write a perfect <code>process.on('SIGTERM', ...)</code> handler and <em>still</em> see jobs severed mid-flight during every <code>docker compose up -d</code> deploy. Why? Because Docker adds <strong>two outer layers</strong> around your Node.js process: <strong>PID 1 signal forwarding</strong> and the <strong><code>stop_grace_period</code> axe</strong>.</p>
<p>Go back to our auto service center analogy: at 17:00 the manager rings the closing bell (<code>SIGTERM</code>) so mechanics finish tightening the last bolt and lower the car lift safely. Two things can ruin that:</p>
<ol>
  <li><strong>The gatekeeper wears headphones (PID 1 blocks or drops <code>SIGTERM</code>):</strong> Docker sends <code>SIGTERM</code> <em>only</em> to <strong>PID 1</strong> inside the container. Note that behavior varies by shell — on Debian-slim, <code>/bin/sh</code> is <code>dash</code>, which often optimizes a single simple command via implicit <code>exec</code> straight into <code>node</code>. The real traps happen in two cases: (a) a shell or wrapper stays in front as PID 1 instead of <code>exec</code>-ing into Node — for example <code>CMD npm run worker</code>, compound shell commands like <code>CMD sh -c "npx prisma migrate deploy &amp;&amp; node dist/worker.js"</code>, or an entrypoint script missing <code>exec "&#36;@"</code>; and (b) in the Linux kernel, PID 1 has special protection so any signal without an explicit handler (including <code>SIGTERM</code>) is silently ignored! When PID 1 swallows <code>SIGTERM</code>, Node's <code>process.on('SIGTERM')</code> never fires — Node keeps pulling new jobs until the grace clock hits zero and Docker kills the entire container.</li>
  <li><strong>The main breaker trips too early (default <code>stop_grace_period: 10s</code>):</strong> Even when Node <em>does</em> receive <code>SIGTERM</code> and calls <code>worker.close()</code>, Docker waits only <strong>10 seconds by default</strong>. If your <code>worker-media</code> job needs 45 seconds to finish resizing a batch of images, Docker sends <code>SIGKILL</code> (<code>exit 137</code>) at second 10. The job is left stranded in <code>active</code> until BullMQ's <code>lockDuration + stalledInterval</code> expires (60 seconds by default — see <a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Lesson 2.3</a>), wasting a full minute before another replica retries it!</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Deploy sends SIGTERM to old replica</span><span class="lz-d"><code>docker compose stop</code> or <code>up -d</code> (new image) sends <code>SIGTERM</code> exclusively to PID 1 of the old container.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">PID 1 forwards signal</span><span class="lz-d">With JSON exec form <code>CMD ["node", "dist/worker.js"]</code> + <code>init: true</code> (tini), Node receives <code>SIGTERM</code> immediately and zombies are reaped.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">worker.close() drains active job</span><span class="lz-d">BullMQ closes <code>blockingConnection</code> (no new jobs pulled), finishes active jobs while renewing locks, then exits <code>0</code> — remaining jobs stay safely in Redis <code>waiting</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">stop_grace_period vs SIGKILL (137)</span><span class="lz-d">If the process is still alive after <code>stop_grace_period</code> (must exceed <code>maxJobDuration + margin</code>), Docker kills the cgroup with <code>SIGKILL</code> → active job becomes <code>stalled</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">New replica picks up waiting jobs</span><span class="lz-d">Once the old replica exits <code>0</code>, Compose starts the new-image replica, which immediately pulls the remaining <code>waiting</code> jobs from Redis with <code>stalled=0</code>.</span></div>
</div>

<p>Notice how a deploy actually works with queues: <code>docker compose up -d</code> with a new image sends <code>SIGTERM</code> to the old replica so it finishes its in-flight job and exits cleanly, and then starts the new replica to pick up the remaining <code>waiting</code> jobs from Redis — zero jobs lost (we will cover rolling deploy choreography and job-payload schema versioning in <a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Lesson 8.4</a>).</p>

<p><strong>The Golden Rule for Shutdown Budgets:</strong> Always set <code>stop_grace_period &gt; maxJobDuration + 10s</code>. And what if a rogue third-party API hangs forever? Combine a per-job <code>AbortSignal</code> timeout (from <a href="/courses/background-jobs/learn?lessonSlug=job-2-4-timeout">Lesson 2.4</a>, declaring all 3 processor parameters <code>(job, token, signal)</code>) with an internal shutdown timer set slightly shorter than Docker's grace period (for example, <code>stop_grace_period: 30s</code> in Compose + internal <code>25s</code> deadline calling <code>worker.cancelAllJobs()</code> as in <a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">Lesson 1.2</a>) so Node still exits cleanly before Docker swings <code>SIGKILL</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Pairing Compose stop_grace_period: 30s with an internal 25s cancellation deadline</span>
const worker = new Worker('labflow-email', async (job, token, signal) =&gt; {
  await sendEmailWithAbort(job.data, { signal }); <span class="tok-comment">// Stops immediately when aborted</span>
}, { connection });

process.on('SIGTERM', async () =&gt; {
  const forceCancel = setTimeout(() =&gt; {
    worker.cancelAllJobs('docker-shutdown-deadline'); <span class="tok-comment">// Fires AbortSignal on stuck jobs at 25s</span>
  }, 25_000);
  forceCancel.unref();
  await worker.close();                               <span class="tok-comment">// Stops pulling new jobs, waits for active ones</span>
  clearTimeout(forceCancel);
  process.exit(0);                                    <span class="tok-comment">// Exits cleanly before Docker's 30s SIGKILL</span>
});</code></pre>

<p><strong>Run Demo 2 yourself</strong> (save as <code>02-mo-phong-tat-em-docker.mjs</code> in the same folder as <code>redis-tam.mjs</code> and <code>worker-dich-vu.mjs</code>). It reproduces all three Docker Compose stop scenarios side by side against real BullMQ workers and a live Redis server. Note that <strong>Scenario A explicitly simulates</strong> a PID 1 that drops <code>SIGTERM</code> (using <code>trap "" TERM</code> in a subshell) so you can observe the exact <code>SIGKILL → stalled</code> cascade reliably on your local machine without a Linux PID 1 container namespace:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-8-2-docker/02-mo-phong-tat-em-docker.mjs</span>
<span class="tok-comment">// Demo 2: Reproduce 3 Docker Compose stop scenarios against BullMQ 5.81.6:</span>
<span class="tok-comment">// (A) Simulated PID 1 swallowing SIGTERM (via &#96;trap "" TERM&#96;) -&gt; grace expires -&gt; SIGKILL -&gt; stalled</span>
<span class="tok-comment">// (B) Exec-form PID 1 receives SIGTERM, but stop_grace_period (350ms) &lt; job (750ms) -&gt; SIGKILL -&gt; stalled</span>
<span class="tok-comment">// (C) Exec-form PID 1 + aligned stop_grace_period (2500ms) -&gt; clean exit(0), stalled=0</span>
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Queue, QueueEvents } from 'bullmq';
import { batRedisTam } from './redis-tam.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const workerScript = path.join(__dirname, 'worker-dich-vu.mjs');
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function spawnWorker({ replica, host, port, queueName, shellSwallowsTerm = false }) {
  const env = {
    ...process.env,
    REDIS_HOST: host, REDIS_PORT: String(port),
    QUEUE_NAME: queueName, WORKER_REPLICA: replica,
    WORKER_CONCURRENCY: '1', LOCK_DURATION_MS: '700', STALLED_INTERVAL_MS: '300',
  };
  const child = shellSwallowsTerm
    ? spawn('/bin/sh', ['-c', &#96;trap "" TERM; "&#36;{process.execPath}" "&#36;{workerScript}"&#96;], { env, detached: true, stdio: ['ignore', 'pipe', 'pipe'] })
    : spawn(process.execPath, [workerScript], { env, detached: true, stdio: ['ignore', 'pipe', 'pipe'] });

  const logs = [];
  let resolveReady, resolveStart;
  const readyPromise = new Promise((r) =&gt; { resolveReady = r; });
  const startPromise = new Promise((r) =&gt; { resolveStart = r; });
  child.stdout.on('data', (chunk) =&gt; {
    for (const line of chunk.toString().split('&#92;n')) {
      const s = line.trim();
      if (!s) continue;
      logs.push(s);
      if (s.includes('READY ')) resolveReady();
      if (s.includes('START ')) resolveStart();
    }
  });
  return { child, logs, readyPromise, startPromise };
}

async function dockerComposeStop(proc, graceMs) {
  const t0 = Date.now();
  let exited = false;
  let result = { code: null, signal: null, killedByDocker: false, elapsedMs: 0 };
  const exitPromise = new Promise((resolve) =&gt; {
    proc.child.once('exit', (code, signal) =&gt; {
      exited = true;
      result = { code, signal, killedByDocker: false, elapsedMs: Date.now() - t0 };
      resolve(result);
    });
  });
  try { proc.child.kill('SIGTERM'); } catch {}            <span class="tok-comment">// Step 1: SIGTERM to PID 1 only</span>
  await Promise.race([exitPromise, sleep(graceMs)]);      <span class="tok-comment">// Step 2: Wait up to stop_grace_period</span>
  if (!exited) {
    try { process.kill(-proc.child.pid, 'SIGKILL'); } catch {} <span class="tok-comment">// Step 3: SIGKILL entire cgroup</span>
    const r = await exitPromise;
    return { ...r, killedByDocker: true, elapsedMs: Date.now() - t0 };
  }
  return result;
}

const redis = await batRedisTam(18646, { allowExternal: true });
try {
  <span class="tok-comment">// === SCENARIO A: Simulated PID 1 swallows SIGTERM ===</span>
  console.log('=== KICH BAN A: Mo phong PID 1 nuot SIGTERM (grace=500ms, job=700ms) ===');
  {
    const qName = 'labflow-stop-a';
    const q = new Queue(qName, { prefix: 'labflow', connection: { host: redis.host, port: redis.port } });
    const qe = new QueueEvents(qName, { prefix: 'labflow', connection: { host: redis.host, port: redis.port, maxRetriesPerRequest: null } });
    await qe.waitUntilReady();

    let stalledEvents = 0;
    qe.on('stalled', () =&gt; { stalledEvents++; });

    const wOld = spawnWorker({ replica: 'worker-shell-old', host: redis.host, port: redis.port, queueName: qName, shellSwallowsTerm: true });
    await wOld.readyPromise;
    await q.add('send-report', { bookingId: 'BK-A1', workMs: 700 }, { jobId: 'job-a1' });
    await wOld.startPromise;
    await sleep(100);

    const stopRes = await dockerComposeStop(wOld, 500);
    const countsAfterKill = await q.getJobCounts('waiting', 'active', 'completed', 'failed');
    console.log(&#96;stopResult: killedByDocker=&#36;{stopRes.killedByDocker} signal=&#36;{stopRes.signal} sau=&#36;{stopRes.elapsedMs}ms&#96;);
    console.log(&#96;ngay sau SIGKILL: &#36;{JSON.stringify(countsAfterKill)} (job mac ket o active!)&#96;);

    const doneA = new Promise((resolve) =&gt; qe.once('completed', resolve));
    const wNew = spawnWorker({ replica: 'worker-survivor-a', host: redis.host, port: redis.port, queueName: qName });
    await wNew.readyPromise;
    await doneA;
    const countsAfterRecover = await q.getJobCounts('waiting', 'active', 'completed', 'failed');
    console.log(&#96;sau khi worker moi vao cuu: stalledEvents=&#36;{stalledEvents} counts=&#36;{JSON.stringify(countsAfterRecover)}&#96;);

    await dockerComposeStop(wNew, 1500);
    await qe.close();
    await q.close();
  }

  <span class="tok-comment">// === SCENARIO B: Exec-form PID 1, but stop_grace_period too short ===</span>
  console.log('&#92;n=== KICH BAN B: Exec-form PID 1 nhung stop_grace_period qua ngan (350ms &lt; job 750ms) ===');
  {
    const qName = 'labflow-stop-b';
    const q = new Queue(qName, { prefix: 'labflow', connection: { host: redis.host, port: redis.port } });
    const qe = new QueueEvents(qName, { prefix: 'labflow', connection: { host: redis.host, port: redis.port, maxRetriesPerRequest: null } });
    await qe.waitUntilReady();

    let stalledEvents = 0;
    qe.on('stalled', () =&gt; { stalledEvents++; });

    const wOld = spawnWorker({ replica: 'worker-short-grace', host: redis.host, port: redis.port, queueName: qName });
    await wOld.readyPromise;
    await q.add('send-report', { bookingId: 'BK-B1', workMs: 750 }, { jobId: 'job-b1' });
    await wOld.startPromise;
    await sleep(80);

    const stopRes = await dockerComposeStop(wOld, 350);
    const countsAfterKill = await q.getJobCounts('waiting', 'active', 'completed', 'failed');
    console.log(&#96;log truoc khi bi chem: &#36;{wOld.logs.filter((l) =&gt; l.includes('NHAN') || l.includes('START')).join(' | ')}&#96;);
    console.log(&#96;stopResult: killedByDocker=&#36;{stopRes.killedByDocker} signal=&#36;{stopRes.signal} sau=&#36;{stopRes.elapsedMs}ms&#96;);
    console.log(&#96;ngay sau SIGKILL: &#36;{JSON.stringify(countsAfterKill)}&#96;);

    const doneB = new Promise((resolve) =&gt; qe.once('completed', resolve));
    const wNew = spawnWorker({ replica: 'worker-survivor-b', host: redis.host, port: redis.port, queueName: qName });
    await wNew.readyPromise;
    await doneB;
    console.log(&#96;worker moi phai cuu lai job da bi cat ngang: stalledEvents=&#36;{stalledEvents}&#96;);

    await dockerComposeStop(wNew, 1500);
    await qe.close();
    await q.close();
  }

  <span class="tok-comment">// === SCENARIO C: Exec-form PID 1 + aligned stop_grace_period ===</span>
  console.log('&#92;n=== KICH BAN C: Exec-form PID 1 + stop_grace_period du dai (2500ms &gt; job 750ms) ===');
  {
    const qName = 'labflow-stop-c';
    const q = new Queue(qName, { prefix: 'labflow', connection: { host: redis.host, port: redis.port } });
    const qe = new QueueEvents(qName, { prefix: 'labflow', connection: { host: redis.host, port: redis.port, maxRetriesPerRequest: null } });
    await qe.waitUntilReady();

    let stalledEvents = 0;
    qe.on('stalled', () =&gt; { stalledEvents++; });

    const wOld = spawnWorker({ replica: 'worker-clean-old', host: redis.host, port: redis.port, queueName: qName });
    await wOld.readyPromise;

    await q.add('send-report', { bookingId: 'BK-C1', workMs: 750 }, { jobId: 'job-c1' });
    await q.add('send-report', { bookingId: 'BK-C2', workMs: 80 }, { jobId: 'job-c2' });
    await q.add('send-report', { bookingId: 'BK-C3', workMs: 80 }, { jobId: 'job-c3' });
    await q.add('send-report', { bookingId: 'BK-C4', workMs: 80 }, { jobId: 'job-c4' });
    await wOld.startPromise;
    await sleep(80);

    const stopRes = await dockerComposeStop(wOld, 2500);
    const countsAfterStop = await q.getJobCounts('waiting', 'active', 'completed', 'failed');
    console.log(&#96;log tat em: &#36;{wOld.logs.filter((l) =&gt; !l.startsWith('READY')).join(' | ')}&#96;);
    console.log(&#96;stopResult: killedByDocker=&#36;{stopRes.killedByDocker} exitCode=&#36;{stopRes.code} sau=&#36;{stopRes.elapsedMs}ms&#96;);
    console.log(&#96;ngay sau tat em: &#36;{JSON.stringify(countsAfterStop)} (completed=1, waiting=3 cho ban moi!)&#96;);

    let doneCount = 1;
    const allDone = new Promise((resolve) =&gt; {
      qe.on('completed', () =&gt; { if (++doneCount === 4) resolve(); });
    });
    const wNew = spawnWorker({ replica: 'worker-clean-new', host: redis.host, port: redis.port, queueName: qName });
    await wNew.readyPromise;
    await allDone;
    const finalCounts = await q.getJobCounts('waiting', 'active', 'completed', 'failed');
    console.log(&#96;sau khi container moi tiep quan: stalledEvents=&#36;{stalledEvents} final=&#36;{JSON.stringify(finalCounts)}&#96;);

    await dockerComposeStop(wNew, 1500);
    await qe.close();
    await q.close();
  }
} finally {
  await redis.tat();
}</code></pre>

<p>Real output from running <code>node chay/job-8-2-docker/02-mo-phong-tat-em-docker.mjs</code> (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — one run):</p>

<div class="out">=== KICH BAN A: Mo phong PID 1 nuot SIGTERM (grace=500ms, job=700ms) ===
stopResult: killedByDocker=true signal=SIGKILL sau=503ms
ngay sau SIGKILL: {"waiting":0,"active":1,"completed":0,"failed":0,"paused":0} (job mac ket o active!)
sau khi worker moi vao cuu: stalledEvents=1 counts={"waiting":0,"active":0,"completed":1,"failed":0,"paused":0}

=== KICH BAN B: Exec-form PID 1 nhung stop_grace_period qua ngan (350ms &lt; job 750ms) ===
log truoc khi bi chem: [worker-short-grace] START job=job-b1 booking=BK-B1 attempt=1 | [worker-short-grace] NHAN SIGTERM -&gt; goi worker.close() (active=1)
stopResult: killedByDocker=true signal=SIGKILL sau=354ms
ngay sau SIGKILL: {"waiting":0,"active":1,"completed":0,"failed":0,"paused":0}
worker moi phai cuu lai job da bi cat ngang: stalledEvents=1

=== KICH BAN C: Exec-form PID 1 + stop_grace_period du dai (2500ms &gt; job 750ms) ===
log tat em: [worker-clean-old] START job=job-c1 booking=BK-C1 attempt=1 | [worker-clean-old] NHAN SIGTERM -&gt; goi worker.close() (active=1) | [worker-clean-old] DONE  job=job-c1 booking=BK-C1 | [worker-clean-old] CLOSED sach sau 672ms -&gt; exit(0)
stopResult: killedByDocker=false exitCode=0 sau=675ms
ngay sau tat em: {"waiting":3,"active":0,"completed":1,"failed":0,"paused":0} (completed=1, waiting=3 cho ban moi!)
sau khi container moi tiep quan: stalledEvents=0 final={"waiting":0,"active":0,"completed":4,"failed":0,"paused":0}</div>

<p>Compare the three outcomes side by side: in <strong>Scenario A</strong> (our <code>trap "" TERM</code> simulation of a blocked PID 1), Node never printed <code>NHAN SIGTERM</code>; in <strong>Scenario B</strong>, Node <em>did</em> catch <code>SIGTERM</code> and started closing, yet Docker swung <code>SIGKILL</code> at <code>354ms</code> anyway — both left <code>active: 1</code> stranded until a survivor recovered it via <code>stalledEvents=1</code>. Only <strong>Scenario C</strong> finished <code>job-c1</code> cleanly, exited with <code>exitCode=0</code> in <code>675ms</code>, left the 3 remaining jobs untouched in <code>waiting: 3</code> for the new container, and achieved <code>stalledEvents=0</code>.</p>

<p><strong>Why <code>stalled</code> is still dangerous even when recovered:</strong> When <code>SIGKILL</code> severs a job mid-flight and BullMQ rescues it from <code>stalled</code>, the surviving replica <strong>re-runs the job from the beginning</strong> (at-least-once delivery). If the killed container had already sent an email or called a payment gateway right before dying, the customer receives a duplicate email or gets charged twice unless your processor is <strong>idempotent</strong> (see <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Lesson 3.2 — Writing idempotent jobs</a>). Worse yet, BullMQ's default <code>maxStalledCount</code> is <strong><code>1</code></strong>: a job can survive being stalled once, but if two back-to-back forced kills cut the same job twice, BullMQ stops recovering it and moves it straight to <strong><code>failed</code></strong> (<code>job stalled more than allowable limit</code>). Graceful shutdown prevents unnecessary retries, while idempotency protects you when an unavoidable crash or OOM still hits.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — assuming <code>npm run worker</code> in a Dockerfile is safe because you wrote JSON brackets <code>CMD ["npm", "run", "worker"]</code>.</strong> Even in JSON exec form, <code>npm</code> itself spawns a shell subprocess to execute your <code>package.json</code> script, and older/different npm versions may not propagate <code>SIGTERM</code> reliably or may exit early with error code 143 before your worker finishes draining. In production Dockerfiles, always invoke Node directly: <code>CMD ["node", "dist/worker.js"]</code> together with <code>init: true</code> in <code>compose.yaml</code>.</p></div>

<h3>4. Healthchecks and startup order for workers with NO HTTP port</h3>
<p>An HTTP API exposes <code>GET /health</code>, so Docker Compose simply runs a quick HTTP check. A pure BullMQ worker listens on <strong>zero HTTP ports</strong>. How do you prevent Docker from reporting a zombie worker as <code>Up 5 hours (healthy)</code> while it stopped processing jobs four hours ago?</p>
<p>There are two clean, production-grade patterns:</p>
<ol>
  <li><strong>Heartbeat file probe (zero open ports — simplest &amp; safest):</strong> Every few seconds, a timer on the worker's own event loop pings Redis via <code>await (await worker.client).ping()</code> and atomically writes <code>{ ts: Date.now(), redisOk, activeCount }</code> to <code>/tmp/worker-health.json</code> (write to <code>.tmp</code> then <code>fs.renameSync</code> so readers never see half-written JSON). Compose's <code>healthcheck</code> runs a tiny <code>node -e</code> check verifying <code>redisOk === true</code> and <code>Date.now() - ts &lt; 15000</code>. Why is this brilliant? Because it tests <strong>three things at once</strong>: (a) the Node process is alive, (b) the <strong>event loop is not frozen</strong> (otherwise <code>setInterval</code> cannot fire and <code>ts</code> goes stale), and (c) the worker's <strong>Redis connection is alive</strong> (<code>PING</code> returns <code>PONG</code>)!</li>
  <li><strong>Internal-only HTTP probe (when already exporting Prometheus <code>/metrics</code> from <a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Lesson 8.1</a>):</strong> Bind a minimal <code>node:http</code> server on port <code>9100</code> inside the container for <code>/healthz</code> and <code>/metrics</code>, and <strong>never</strong> publish <code>ports:</code> to the host. That stays 100% compatible with <code>--scale</code> while letting both Docker healthcheck and Prometheus talk to the worker over the internal bridge network.</li>
</ol>

<p>Pair your healthcheck with <code>depends_on: { redis-queue: { condition: service_healthy } }</code> so Compose waits for Redis to answer <code>PONG</code> before launching workers (<a href="/courses/docker/learn?lessonSlug=dk-9-3-thu-tu-khoi-dong">Docker 9.3</a>). Remember, however, that <code>depends_on</code> only helps at <em>initial startup</em> — if Redis restarts three days later, your worker survives only because you configured <code>maxRetriesPerRequest: null</code> and attached <code>worker.on('error', ...)</code>!</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">redis-queue passes PING healthcheck</div><div class="lz-nsub">Compose holds <code>worker-email</code> until <code>redis-queue</code> and <code>postgres</code> both report <code>healthy</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Worker boots &amp; starts heartbeat timer</div><div class="lz-nsub">Calls <code>await worker.waitUntilReady()</code>, then schedules periodic <code>client.ping()</code> on its own event loop.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Atomic write to /tmp/worker-health.json</div><div class="lz-nsub">Writes temp file + <code>fs.renameSync()</code> on <code>tmpfs</code> (RAM-backed, zero disk wear, works with <code>read_only: true</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Compose probe evaluates freshness &amp; Redis</div><div class="lz-nsub">Every 10s Docker runs <code>node -e</code>: requires <code>redisOk === true</code> and <code>ageMs &lt; threshold</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Freeze or Redis loss → unhealthy (exit 1)</div><div class="lz-nsub">Blocked event loop causes <code>STALE_HEARTBEAT</code>; dead Redis causes <code>REDIS_PING_FAILED</code> — visible in <code>docker compose ps</code>, though Compose does <strong>not</strong> auto-restart <code>unhealthy</code> containers on its own.</div></div></div>
</div>

<p><strong>Run Demo 3 yourself</strong> (save as <code>03-healthcheck-khong-cong-http.mjs</code> next to <code>redis-tam.mjs</code> and <code>worker-dich-vu.mjs</code>; requires local <code>redis-server</code> so step <code>[3]</code> can stop Redis). It starts <code>worker-dich-vu.mjs</code> with <code>HEALTH_FILE</code> and executes the exact Compose healthcheck probe across three real states: healthy operation, a synchronous event-loop freeze (<code>950ms</code> busy loop), and a sudden Redis outage:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-8-2-docker/03-healthcheck-khong-cong-http.mjs</span>
<span class="tok-comment">// Demo 3: Port-free worker healthcheck via heartbeat JSON + Redis PING.</span>
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Queue } from 'bullmq';
import { batRedisTam } from './redis-tam.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const workerScript = path.join(__dirname, 'worker-dich-vu.mjs');
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

<span class="tok-comment">// Exact check logic run inside Docker Compose &#96;healthcheck.test&#96;</span>
function probeWorkerHealth(filePath, maxAgeMs = 450) {
  try {
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const ageMs = Date.now() - data.ts;
    if (!data.redisOk) {
      return { healthy: false, exitCode: 1, reason: 'REDIS_PING_FAILED', ageMs, redisOk: false };
    }
    if (ageMs &gt; maxAgeMs) {
      return { healthy: false, exitCode: 1, reason: &#96;STALE_HEARTBEAT (&#36;{ageMs}ms &gt; &#36;{maxAgeMs}ms)&#96;, ageMs, redisOk: true };
    }
    return { healthy: true, exitCode: 0, reason: 'OK', ageMs, redisOk: true, activeCount: data.activeCount };
  } catch (err) {
    return { healthy: false, exitCode: 1, reason: &#96;NO_HEALTH_FILE (&#36;{err.code})&#96;, ageMs: -1, redisOk: false };
  }
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'labflow-hc-'));
const healthFile = path.join(tmpDir, 'worker-health.json');
const redis = await batRedisTam(18647);
const queueName = 'labflow-health-probe';
const queue = new Queue(queueName, { prefix: 'labflow', connection: { host: '127.0.0.1', port: redis.port } });

let workerProc = null;
try {
  workerProc = spawn(process.execPath, [workerScript], {
    env: {
      ...process.env, REDIS_HOST: '127.0.0.1', REDIS_PORT: String(redis.port),
      QUEUE_NAME: queueName, WORKER_REPLICA: 'worker-media-1',
      WORKER_CONCURRENCY: '1', HEALTH_FILE: healthFile, HEALTH_INTERVAL_MS: '150',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  await new Promise((resolve, reject) =&gt; {
    workerProc.stdout.on('data', (c) =&gt; { if (c.toString().includes('READY ')) resolve(); });
    workerProc.once('exit', (code) =&gt; reject(new Error(&#96;exited code=&#36;{code}&#96;)));
  });

  await queue.add('resize-avatar', { bookingId: 'BK-H1', workMs: 120 });
  await sleep(60);
  const s1 = probeWorkerHealth(healthFile, 450);
  console.log(&#96;[1] Binh thuong       -&gt; exit=&#36;{s1.exitCode} healthy=&#36;{s1.healthy} age=&#36;{s1.ageMs}ms redisOk=&#36;{s1.redisOk} active=&#36;{s1.activeCount}&#96;);

  await sleep(180);
  await queue.add('bad-sync-parse', { bookingId: 'BK-H2', kind: 'block-loop', blockMs: 950 });
  await sleep(700);
  const s2 = probeWorkerHealth(healthFile, 450);
  console.log(&#96;[2] Event loop treo   -&gt; pidAlive=&#36;{workerProc.exitCode === null} | exit=&#36;{s2.exitCode} healthy=&#36;{s2.healthy} reason=&#36;{s2.reason}&#96;);

  await sleep(500);
  const s2Recover = probeWorkerHealth(healthFile, 450);
  console.log(&#96;[2b] Sau khi het treo -&gt; exit=&#36;{s2Recover.exitCode} healthy=&#36;{s2Recover.healthy} age=&#36;{s2Recover.ageMs}ms redisOk=&#36;{s2Recover.redisOk}&#96;);

  await queue.close();
  await redis.tat();
  await sleep(450);
  const s3 = probeWorkerHealth(healthFile, 450);
  console.log(&#96;[3] Mat ket noi Redis -&gt; pidAlive=&#36;{workerProc.exitCode === null} | exit=&#36;{s3.exitCode} healthy=&#36;{s3.healthy} reason=&#36;{s3.reason}&#96;);
} finally {
  if (workerProc &amp;&amp; workerProc.exitCode === null) {
    workerProc.kill('SIGKILL');
    await new Promise((r) =&gt; workerProc.once('exit', r));
  }
  try { await queue.close(); } catch {}
  await redis.tat();
  fs.rmSync(tmpDir, { recursive: true, force: true });
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — one run):</p>

<div class="out">[1] Binh thuong       -&gt; exit=0 healthy=true age=66ms redisOk=true active=0
[2] Event loop treo   -&gt; pidAlive=true | exit=1 healthy=false reason=STALE_HEARTBEAT (798ms &gt; 450ms)
[2b] Sau khi het treo -&gt; exit=0 healthy=true age=99ms redisOk=true
[3] Mat ket noi Redis -&gt; pidAlive=true | exit=1 healthy=false reason=REDIS_PING_FAILED</div>

<p>Look closely at lines <code>[2]</code> and <code>[3]</code>: in both failures, <code>pidAlive=true</code> — the Node process is still sitting in memory! Yet our port-free probe instantly returned <code>exit=1</code> with the exact root cause (<code>STALE_HEARTBEAT</code> during the event-loop freeze and <code>REDIS_PING_FAILED</code> when Redis went away).</p>

<div class="callout warn"><p><strong>Important — Docker Compose does NOT automatically restart an <code>unhealthy</code> container!</strong> A <code>healthcheck</code> only flips the container's status to <code>unhealthy</code> (visible in <code>docker compose ps</code> and Docker events) and gates <code>depends_on: condition: service_healthy</code>. The <code>restart: unless-stopped</code> policy only triggers when the container's main process actually <strong>exits</strong>. To turn an <code>unhealthy</code> detection into real recovery, pick one (or combine): (1) wire <code>unhealthy</code> status to monitoring alerts so your team or script acts immediately; (2) run a companion watchdog like <code>autoheal</code> (watching containers labeled for auto-restart); or (3) let your worker's heartbeat loop call <code>process.exit(1)</code> after N consecutive Redis ping failures so <code>restart: unless-stopped</code> restarts it cleanly (note: self-exit handles broken Redis/async failures, while a completely frozen synchronous event loop still needs external alerts or <code>autoheal</code>).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — writing <code>test: ["CMD", "pgrep", "node"]</code> or <code>kill -0 1</code> as your worker healthcheck.</strong> As Demo 3 just proved, both a frozen event loop and a broken Redis connection keep <code>pidAlive=true</code>. A process-existence check will report <code>(healthy)</code> forever while your queue backlog climbs to the ceiling. Always test <em>event-loop liveness + Redis reachability</em>, not just PID existence.</p></div>

<h3>5. Running on a small VPS: real production lessons from cuongthai.com</h3>
<p>Everything in this lesson matters twice as much when you operate your entire stack — frontend, API, workers, PostgreSQL, and Redis — on a single VPS with finite RAM and disk.</p>

<div class="note-ct">
  <p><strong>Real production architecture &amp; incidents from cuongthai.com:</strong> cuongthai.com runs Cloudflare → Nginx → Docker Compose on a <strong>single 6 GB RAM VPS</strong> (Next.js + Express/TypeScript + PostgreSQL/Prisma + Redis, with media on Cloudflare R2). Four real incidents directly shape how you should run BullMQ workers in Docker Compose:</p>
  <ul>
    <li><strong>Never build Docker images on the VPS:</strong> Building images directly on the 6 GB VPS previously triggered Linux OOM kills (<code>exit 137</code>) during parallel builds and bloated the Docker build cache to <strong>7.6 GB</strong> on the same disk as PostgreSQL (and on <code>18/08/2026</code> a deploy died with <code>no space left on device</code> when free space fell to <code>1.8 GB</code>). Solution: build images on the home machine (12 cores / 31 GB RAM), push to a registry, and have the VPS only pull and swap containers.</li>
    <li><strong>Wrong-Dockerfile crash loop (<code>18/08/2026</code>):</strong> A backend image was built using the wrong Dockerfile (Alpine/musl base with a glibc Prisma engine). Build was green, push was green, swap was green — then the backend entered an infinite restart loop and caused <strong>HTTP 502 for ~7 minutes</strong>. <em>Worker lesson:</em> because workers receive zero HTTP traffic, a broken worker image can crash-loop silently for hours unless you run a pre-push container smoke test and alert on <code>workersConnected === 0</code> (Lesson 8.1) or <code>unhealthy</code> containers!</li>
    <li><strong>Overlapping deploys (<code>06/07/2026</code>):</strong> Two deploy runs triggered concurrently while recreating the backend container → container died <code>Exited (137)</code> plus orphan containers. <em>Worker lesson:</em> serialize all Compose deploys through a single manual/locked script, never run two <code>docker compose up -d</code> commands at the same time on the same VPS.</li>
    <li><strong>Dev laptop using production keys (<code>10/10/2026</code>):</strong> Running dev/test locally with production R2/email credentials left 98 test files in production R2 and sent real report emails. <em>Worker lesson:</em> if your local dev <code>compose.override.yaml</code> or <code>.env</code> accidentally points <code>REDIS_HOST</code> to production Redis, your laptop worker will silently <strong>steal real production jobs</strong> and process them with half-finished local code! Keep prod Redis isolated on an internal Docker network with no host port and strict password separation.</li>
  </ul>
</div>

<h3>6. "What if…?" scenarios and the attacker's view of Compose workers</h3>
<p><strong>Three "What if…?" operational traps to rehearse before production:</strong></p>
<ul>
  <li><strong>What if you scale <code>worker-email=5</code> with <code>concurrency: 10</code> while PostgreSQL has <code>max_connections = 100</code>?</strong> If every container opens a default Prisma pool, 5 worker replicas + API + admin tools quickly exhaust Postgres connections and throw <code>P2024</code> pool timeouts. <em>Fix:</em> explicitly cap <code>connection_limit</code> in <code>DATABASE_URL</code> for every service and verify <code>sum(replicas × pool) &lt; 0.8 × max_connections</code> before scaling.</li>
  <li><strong>What if <code>worker-media</code> writes downloaded images into <code>/tmp</code> and forgets to delete them on error?</strong> Even with <code>read_only: true</code>, if <code>/tmp</code> is not bounded or cleaned inside <code>finally</code>, either <code>tmpfs</code> fills up (<code>ENOSPC</code> failing every subsequent job) or an unbounded container writable layer fills the VPS root disk and crashes PostgreSQL. <em>Fix:</em> always delete temp files in <code>try/finally</code>, cap <code>tmpfs: ["/tmp:size=128m"]</code>, and configure Compose log rotation (<code>max-size: "10m", max-file: "3"</code> — see <a href="/courses/docker/learn?lessonSlug=dk-11-3-log">Docker 11.3</a>).</li>
  <li><strong>What if someone runs <code>docker compose down -v</code> while debugging a stuck worker?</strong> The <code>-v</code> flag deletes <strong>every named volume</strong> — wiping both <code>redis-queue-data</code> (all pending/delayed jobs!) and <code>pg-data</code> (your entire database!). <em>Fix:</em> recreate only the specific worker service with <code>docker compose up -d --no-deps --force-recreate worker-email</code>.</li>
</ul>

<p><strong>The attacker's view (3 real security risks + defenses):</strong></p>
<ol>
  <li><strong>Exposed Redis port bypassing host firewall:</strong> Publishing <code>ports: ["6379:6379"]</code> binds <code>0.0.0.0:6379</code> and Docker inserts <code>iptables</code> rules that bypass standard <code>ufw</code> blocks (see <a href="/courses/docker/learn?lessonSlug=dk-8-2-cong-bo-cong">Docker 8.2</a> and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-3-cong-mo-ra-internet">Deploy VPS 12.3</a>). An attacker who reaches Redis can inject forged jobs or attach a rogue worker to harvest emails/PII from queue payloads. <em>Defense:</em> never publish port <code>6379</code> in production Compose; keep <code>redis-queue</code> strictly on <code>labflow-internal</code> and require a strong <code>REDIS_PASSWORD</code>.</li>
  <li><strong>Container escape / secret theft via native media parser bug:</strong> If a user uploads a maliciously crafted image or PDF that triggers a vulnerability in Sharp/ImageMagick inside <code>worker-media</code> while the container runs as <code>root</code> with a writable filesystem, the attacker gets root inside the container. <em>Defense:</em> <code>USER node</code>, <code>read_only: true</code>, <code>cap_drop: ["ALL"]</code>, <code>security_opt: ["no-new-privileges:true"]</code>, and <strong>never</strong> mount <code>/var/run/docker.sock</code> into any worker container!</li>
  <li><strong>Zip-bomb OOM &amp; log-flood DoS:</strong> An attacker uploads a tiny compressed file that expands to gigabytes in memory or forces huge stack traces on every retry, causing cascading <code>exit 137</code> OOM loops or disk exhaustion. <em>Defense:</em> validate file size/dimensions at <code>api</code> before enqueueing, isolate heavy jobs in <code>worker-media</code> with strict <code>mem_limit</code>, and enforce <code>json-file</code> log rotation on every service.</li>
</ol>

<h3>7. How engineering teams run Compose workers (and your Docker course roadmap)</h3>
<p>On real backend teams running Docker Compose (startups, FPT Software OJT projects, and single-VPS indie products), five habits prevent the vast majority of worker operational incidents:</p>
<ol>
  <li><strong>Immutable commit-SHA tags, never <code>:latest</code>:</strong> Both <code>api</code> and <code>worker-*</code> pull <code>ghcr.io/org/app:sha-&lt;commit&gt;</code> so rolling back is changing one env var <code>APP_TAG</code> and running <code>docker compose up -d</code>.</li>
  <li><strong>Two-file Compose split (<code>compose.yaml</code> + <code>compose.prod.yaml</code>):</strong> Dev binds <code>127.0.0.1</code> ports and includes Mailpit; prod strips host ports on Redis/workers and enforces memory limits, log rotation, and <code>restart: unless-stopped</code> (see <a href="/courses/docker/learn?lessonSlug=dk-9-5-nhieu-file">Docker 9.5</a>).</li>
  <li><strong>Daily Compose operator commands (illustrative CLI cheat sheet — run on a host with Docker Compose v2):</strong></li>
</ol>

<pre><code class="language-bash"><span class="tok-comment"># 1. Scale worker-email to 3 replicas without touching api or redis</span>
docker compose up -d --scale worker-email=3 --no-recreate

<span class="tok-comment"># 2. Restart ONLY worker-email after config change (never use down -v!)</span>
docker compose up -d --no-deps --force-recreate worker-email

<span class="tok-comment"># 3. Check container health status (healthy / unhealthy / starting)</span>
docker compose ps

<span class="tok-comment"># 4. Inspect whether a worker exited cleanly (0) or got SIGKILL/OOMKilled (137)</span>
docker inspect --format '{{.Name}} status={{.State.Status}} exit={{.State.ExitCode}} oom={{.State.OOMKilled}}' &#36;(docker compose ps -a -q worker-email)

<span class="tok-comment"># 5. Tail logs of all worker-email replicas merged with container prefixes</span>
docker compose logs -f --tail=50 worker-email</code></pre>

<ol start="4">
  <li><strong>PR Review checklist for every new Compose worker:</strong> (a) JSON exec-form <code>CMD</code> + <code>init: true</code>? (b) <code>stop_grace_period</code> &gt; longest job + 10s? (c) non-root <code>USER node</code> + <code>mem_limit</code> + log rotation? (d) no <code>container_name</code> and no host <code>ports</code>? (e) what happens if this container receives <code>SIGKILL</code> halfway through a job (idempotency check from <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Lesson 3.2</a>)?</li>
  <li><strong>Deep-dive map into the Docker &amp; Deploy VPS courses (when you want the full container internals behind each Compose line):</strong></li>
</ol>

<table>
  <thead>
    <tr>
      <th>Topic in This Lesson</th>
      <th>Go Deeper in Docker / Deploy VPS Course</th>
      <th>What You Will Master There</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>PID 1 &amp; <code>SIGTERM</code> forwarding</td>
      <td><a href="/courses/docker/learn?lessonSlug=dk-1-3-vong-doi">Docker 1.3 — Container lifecycle &amp; PID 1</a> · <a href="/courses/nodejs/learn?lessonSlug=nodejs-17-3-pid-1-tat-em">Node.js 17.3 — PID 1 &amp; graceful shutdown</a> · <a href="/courses/deploy-vps/learn?lessonSlug=deploy-3-2-tat-tu-te">Deploy VPS 3.2 — Graceful shutdown</a></td>
      <td>Why PID 1 behaves differently in Linux kernels and how signals propagate</td>
    </tr>
    <tr>
      <td>Multi-stage Dockerfile, glibc vs musl, non-root</td>
      <td><a href="/courses/docker/learn?lessonSlug=dk-6-1-multi-stage">Docker 6.1</a> · <a href="/courses/docker/learn?lessonSlug=dk-6-2-chon-anh-nen">Docker 6.2</a> · <a href="/courses/docker/learn?lessonSlug=dk-6-4-chay-an-toan">Docker 6.4</a></td>
      <td>Shrinking images, avoiding the Alpine/Prisma musl trap, hardening containers</td>
    </tr>
    <tr>
      <td><code>depends_on</code>, healthcheck &amp; dev/prod files</td>
      <td><a href="/courses/docker/learn?lessonSlug=dk-9-3-thu-tu-khoi-dong">Docker 9.3</a> · <a href="/courses/docker/learn?lessonSlug=dk-9-5-nhieu-file">Docker 9.5</a> · <a href="/courses/docker/learn?lessonSlug=dk-10-3-api-migration">Docker 10.3</a></td>
      <td>Full Compose stack wiring with Postgres, Redis, API, worker, and migrations</td>
    </tr>
    <tr>
      <td>Memory limits (<code>exit 137</code>), restart &amp; log rotation</td>
      <td><a href="/courses/docker/learn?lessonSlug=dk-11-1-restart">Docker 11.1</a> · <a href="/courses/docker/learn?lessonSlug=dk-11-2-han-muc-137">Docker 11.2</a> · <a href="/courses/docker/learn?lessonSlug=dk-11-3-log">Docker 11.3</a></td>
      <td>Preventing OOM crashes and disk-full outages in production Compose</td>
    </tr>
    <tr>
      <td>Ports, firewall bypass &amp; single-VPS Compose</td>
      <td><a href="/courses/docker/learn?lessonSlug=dk-8-2-cong-bo-cong">Docker 8.2</a> · <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-1-compose-tren-vps">Deploy VPS 13.1</a></td>
      <td>Keeping Redis private behind Docker networks and operating Compose on a VPS</td>
    </tr>
  </tbody>
</table>

<p>And inside <em>this</em> course, we will continue straight into two dedicated follow-up lessons: <a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Lesson 8.3 (Scaling workers and Redis)</a> covers Redis memory sizing and <code>maxmemory-policy noeviction</code> in depth, while <a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Lesson 8.4 (Deploying without losing jobs)</a> covers zero-downtime worker rollouts and evolving job payload schemas safely.</p>

<h3>8. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / OJT] Why separate BullMQ workers into their own Docker Compose service instead of starting <code>new Worker()</code> inside the Express <code>api</code> container?</strong>
    <br><em>Strong answer:</em> Separating isolates CPU, RAM, and the Node.js event loop (a heavy media job or OOM kill in a worker will not crash live HTTP logins), lets you scale API and workers independently (e.g., 1 API + 4 email workers), and prevents API restarts from interrupting long background jobs.
    <br><em>Follow-up "why?":</em> "If they are separate services, do you need to build and maintain two separate Docker images?" → No! Build one immutable image containing both entrypoints and override only <code>command</code> + env vars in Compose, preventing schema/payload drift.
    <br><em>Common mistake:</em> Saying "Docker does not allow running Express and BullMQ in the same container." Technically you <em>can</em> — we separate them for fault isolation and independent scaling, not because Docker forbids it.</li>
  <li><strong>[Junior · 1–2 years] You added <code>process.on('SIGTERM', () =&gt; worker.close())</code>, yet every <code>docker compose up -d</code> deploy still cuts off 25-second jobs and triggers <code>stalled</code> events. Name the two most common Docker causes.</strong>
    <br><em>Strong answer:</em> (1) A wrapper or shell stays as PID 1 (such as <code>CMD npm run worker</code> or <code>sh -c "migrate &amp;&amp; node ..."</code>) and does not forward <code>SIGTERM</code>, or PID 1 lacks a handler so the Linux kernel ignores <code>SIGTERM</code> — fix with JSON exec form <code>CMD ["node", "dist/worker.js"]</code> and <code>init: true</code>; (2) Docker's default <code>stop_grace_period</code> is only <strong>10 seconds</strong>, so Docker sends <code>SIGKILL</code> before the 25-second job finishes — fix by raising <code>stop_grace_period</code> above <code>maxJobDuration + buffer</code> (e.g., <code>45s</code>).
    <br><em>Follow-up "why?":</em> "Why not just set <code>stop_grace_period: 3600s</code> so nothing is ever killed?" → If a job hangs on a dead socket with no timeout, your deploy hangs for an hour! Always combine a reasonable <code>stop_grace_period</code> with per-job timeouts / <code>AbortSignal</code> and keep jobs short.
    <br><em>Common mistake:</em> Blaming BullMQ's <code>lockDuration</code> without checking Docker's 10s default grace period or PID 1 signal delivery.</li>
  <li><strong>[Mid · 2–3 years] Your BullMQ worker opens zero HTTP ports. How do you design a Docker Compose <code>healthcheck</code> that catches both a frozen event loop and a broken Redis connection?</strong>
    <br><em>Strong answer:</em> Run a periodic timer on the worker's event loop that executes <code>(await worker.client).ping()</code> and atomically writes <code>{ ts, redisOk }</code> to a <code>tmpfs</code> file like <code>/tmp/worker-health.json</code>; Compose's <code>healthcheck</code> verifies <code>redisOk === true</code> and <code>Date.now() - ts &lt; threshold</code>. (Alternatively, expose an internal-only <code>/healthz</code> without publishing host <code>ports:</code>.)
    <br><em>Follow-up "why?":</em> "Why isn't running <code>redis-cli ping</code> directly in the worker's <code>healthcheck</code> enough?" → Because <code>redis-cli</code> runs as a separate short-lived process; it only proves Redis is reachable, <em>not</em> that your Node.js worker event loop is responsive or still connected to Redis!
    <br><em>Common mistake:</em> Using <code>pgrep node</code> or <code>kill -0 1</code>, which still exits <code>0</code> when the event loop is frozen or Redis is down.</li>
  <li><strong>[Senior · 3+ years] A teammate wants to run <code>docker compose up -d --scale worker-media=10</code> on a single 6 GB VPS that also hosts PostgreSQL and Redis. What five limits must you check before running that command?</strong>
    <br><em>Strong answer:</em> (1) Total RAM (<code>10 × mem_limit</code> + API + Postgres + Redis vs. 6 GB host RAM — avoid OOM <code>exit 137</code>); (2) PostgreSQL <code>max_connections</code> vs. <code>10 × Prisma connection_limit + API pool</code>; (3) CPU core contention &amp; disk I/O (10 Sharp/FFmpeg containers on 2–4 vCPUs will thrash rather than speed up); (4) downstream third-party rate limits (SMTP/API 429s); (5) Compose config has no <code>container_name</code> or host <code>ports</code> collisions.
    <br><em>Follow-up "why?":</em> "When should you increase <code>concurrency</code> inside 2 replicas instead of scaling to 10 replicas?" → When jobs are I/O-bound (waiting on network/SMTP) and CPU is low — raising <code>concurrency</code> avoids multiplying base Node/V8 RAM and DB connection pools across 10 containers. Scale replicas when jobs are CPU-bound or you need multi-core parallelism and fault isolation.
    <br><em>Common mistake:</em> Assuming more replicas always equals linearly faster throughput without checking DB pools, RAM, or CPU cores.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Verify horizontal pull-based scaling:</strong> In one folder, run <code>npm init -y &amp;&amp; npm i bullmq</code> and save <code>redis-tam.mjs</code>, <code>worker-dich-vu.mjs</code>, and <code>01-mo-phong-scale-compose.mjs</code> side-by-side. Run <code>node 01-mo-phong-scale-compose.mjs</code> (if you do not have local <code>redis-server</code>, start Docker Redis with <code>docker run --rm -p 127.0.0.1:6379:6379 redis:7.4-alpine</code> and run <code>REDIS_PORT=6379 node 01-mo-phong-scale-compose.mjs</code>). Change Phase 2's replica count from <code>3</code> to <code>4</code> (keeping <code>concurrency=2</code>) and compare wall-clock time, <code>workersConnected</code>, and per-replica job distribution.</li>
    <li><strong>Break and fix graceful shutdown:</strong> Save <code>02-mo-phong-tat-em-docker.mjs</code> in the same folder and run <code>node 02-mo-phong-tat-em-docker.mjs</code> (or with <code>REDIS_PORT=6379</code> against Docker Redis) to observe Scenarios A, B, and C. Now edit Scenario B's <code>dockerComposeStop(wOld, 350)</code> grace period to <code>1200</code> ms and confirm <code>killedByDocker</code> flips from <code>true</code> to <code>false</code> and <code>stalledEvents</code> drops from <code>1</code> to <code>0</code>.</li>
    <li><strong>Trigger and catch an unhealthy worker:</strong> Save <code>03-healthcheck-khong-cong-http.mjs</code> in the same folder and run <code>node 03-healthcheck-khong-cong-http.mjs</code> (requires local <code>redis-server</code> so step <code>[3]</code> can stop Redis). Then tighten <code>probeWorkerHealth(healthFile, 450)</code> to <code>200</code> ms while changing <code>HEALTH_INTERVAL_MS</code> to <code>300</code> ms to see why a healthcheck timeout shorter than the heartbeat interval causes false-positive <code>STALE_HEARTBEAT</code> alerts.</li>
    <li><strong>Apply to LabFlow Notify (local Docker Compose):</strong> If you have Docker installed locally, copy the <code>compose.yaml</code> pattern from Section 1 into your LabFlow project, omit <code>container_name</code> and host <code>ports</code> on <code>worker-email</code>, run <code>docker compose up -d --scale worker-email=2</code>, inspect <code>docker compose ps</code> until both show <code>(healthy)</code>, then run <code>docker compose stop worker-email</code> and verify via <code>docker inspect --format '{{.Name}} exit={{.State.ExitCode}} oom={{.State.OOMKilled}}' &#36;(docker compose ps -a -q worker-email)</code> that every replica shows <code>exit=0</code> and <code>oom=false</code> (and if you added your own shutdown log around <code>await worker.close()</code> in <code>dist/worker.js</code>, confirm it appears in <code>docker compose logs worker-email</code>).</li>
  </ol>
  <p><strong>Done when:</strong> Demo 1 shows <code>trung=0</code> with load split across all replicas; Demo 2 Scenario C prints <code>killedByDocker=false exitCode=0</code> and <code>stalledEvents=0</code>; Demo 3 catches both <code>STALE_HEARTBEAT</code> and <code>REDIS_PING_FAILED</code> with <code>exit=1</code> while <code>pidAlive=true</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Dedicated worker service</span><span class="v">An isolated Docker Compose service running only BullMQ workers, separated from the HTTP API container for independent scaling and fault isolation.</span></div>
  <div class="kv"><span class="k">One image, multiple commands</span><span class="v">Packaging API and worker entrypoints into a single immutable Docker image and overriding only <code>command</code> and env vars per Compose service.</span></div>
  <div class="kv"><span class="k">PID 1 &amp; <code>init: true</code></span><span class="v">The first process inside a container that receives Docker's <code>SIGTERM</code>; enabling <code>init: true</code> runs <code>tini</code> to forward signals cleanly and reap zombie child processes.</span></div>
  <div class="kv"><span class="k">JSON exec form (<code>CMD ["node", ...]</code>)</span><span class="v">Dockerfile syntax that launches Node directly without an intermediate shell or wrapper (like <code>npm run</code> or <code>sh -c "a &amp;&amp; b"</code>) that can block <code>SIGTERM</code>.</span></div>
  <div class="kv"><span class="k"><code>stop_grace_period</code></span><span class="v">How long Docker waits after sending <code>SIGTERM</code> before forcing <code>SIGKILL</code> (default 10s); must exceed your longest job plus cleanup margin.</span></div>
  <div class="kv"><span class="k">Exit code 137 (<code>SIGKILL</code> / OOM)</span><span class="v">Container termination status (128 + 9) caused either by exceeding <code>stop_grace_period</code> or hitting <code>mem_limit</code> (Linux OOM killer).</span></div>
  <div class="kv"><span class="k">Heartbeat file probe</span><span class="v">A port-free worker healthcheck pattern where the worker's event loop periodically pings Redis and atomically updates a <code>tmpfs</code> JSON timestamp.</span></div>
  <div class="kv"><span class="k">YAML anchor (<code>x-worker-base</code>)</span><span class="v">A Compose extension block merged into multiple worker services (<code>&lt;&lt;: *worker-base</code>) to keep networks, hardening, and logging DRY.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Never run <code>new Worker()</code> inside your Express <code>api</code> container in production: build <strong>one immutable Docker image</strong> and run separate <code>api</code>, <code>worker-email</code>, and <code>worker-media</code> services in Docker Compose.</li>
  <li>BullMQ workers are pull-based and need zero load balancer: omit <code>container_name</code> and host <code>ports</code> so <code>docker compose up -d --scale worker-email=3</code> or <code>deploy.replicas</code> works cleanly, and always verify RAM + Postgres/Redis connection budgets first.</li>
  <li>Graceful shutdown in Docker requires <strong>all three pieces</strong>: JSON exec-form <code>CMD ["node", "dist/worker.js"]</code>, <code>init: true</code>, and <code>stop_grace_period &gt; maxJobDuration + buffer</code> aligned with <code>worker.close()</code>.</li>
  <li>For port-free workers, use an event-loop heartbeat file (<code>client.ping()</code> + atomic rename on <code>tmpfs</code>) rather than <code>pgrep node</code> — and remember Docker Compose does <em>not</em> auto-restart <code>unhealthy</code> containers, so pair it with alerts, <code>autoheal</code>, or self-exit on repeated Redis failures.</li>
  <li>Harden worker containers with non-root <code>USER node</code>, <code>read_only: true</code>, bounded <code>tmpfs</code>, <code>mem_limit</code>, log rotation, and an internal Docker network (never publish Redis <code>6379</code> publicly), and build images off small VPS hosts.</li>
  <li>Next up: <a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Lesson 8.3</a> dives into scaling Redis memory and <code>maxmemory-policy noeviction</code>, and <a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Lesson 8.4</a> covers zero-downtime deploys and job payload versioning.</li>
</ul>

<a class="link-card" href="/courses/docker">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">Docker Course — Full Container &amp; Compose Deep Dive</span><span class="lc-sub">Master multi-stage builds, PID 1, Compose networks, memory limits (exit 137), and production log rotation in depth.</span></span>
</a>
<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation — Going to Production</span><span class="lc-sub">Official guidance on worker lifecycle, graceful shutdown with worker.close(), Redis persistence, and noeviction policy.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">BullMQ Source Code (taskforcesh/bullmq)</span><span class="lc-sub">Inspect Worker.close(), LockManager, and Queue.getWorkersCount() directly in the TypeScript source.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation (process signals &amp; fs)</span><span class="lc-sub">Reference for POSIX signal events (SIGTERM, SIGINT), process exit codes, and atomic fs.renameSync behavior.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Reference for Redis persistence (AOF), memory policies (noeviction), authentication, and container operations.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.2 · Vận hành hàng đợi trên production</span>
<h2>Một image duy nhất, service worker riêng, mở rộng an toàn và tắt êm trong Docker Compose</h2>
<p class="lead">Đặt <code>new Worker(...)</code> nằm chung trong container Express API có vẻ tiện lợi vào ngày đầu tiên nhưng sẽ biến thành sự cố vào ngày thứ mười: chỉ một job xử lý ảnh nặng có thể làm nghẹt toàn bộ yêu cầu đăng nhập HTTP hoặc kích hoạt cơ chế giết tiến trình vì hết RAM (OOM kill) kéo sập mọi phiên người dùng đang mở. Trong bài này, bạn sẽ tách BullMQ worker thành các <strong>dedicated worker service</strong> (dịch vụ worker riêng) trong Docker Compose chạy từ <strong>cùng một Docker image</strong> (ảnh đóng gói), mở rộng ngang số lượng <strong>replica</strong> (bản sao container) bằng <code>--scale</code> mà vẫn giữ an toàn trần kết nối PostgreSQL và Redis, căn chuẩn <code>PID 1</code> (tiến trình gốc số 1 trong container) cùng <code>stop_grace_period</code> (thời gian ân hạn khi dừng container) với <code>worker.close()</code> để mỗi lần deploy không cắt ngang job đang chạy, và dựng cơ chế <strong>healthcheck</strong> (kiểm tra sức khoẻ định kỳ) không cần mở cổng HTTP nhưng vẫn bắt sống cả trường hợp treo event loop lẫn mất kết nối Redis.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-10-3-api-migration">Docker 10.3 (API, worker, và migration)</a>, <a href="/courses/docker/learn?lessonSlug=dk-1-3-vong-doi">Docker 1.3 (Vòng đời một container, và PID 1)</a>, <a href="/courses/docker/learn?lessonSlug=dk-9-3-thu-tu-khoi-dong">Docker 9.3 (depends_on, healthcheck, thứ tự khởi động)</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-5-worker-chet-va-van-hanh">Node.js 13.5 (Khi worker chết: job treo, deploy và dọn dẹp)</a>: cú pháp Docker Compose cơ bản, vòng đời container nói chung và đoạn xử lý <code>SIGTERM</code> gọi <code>worker.close()</code> nhập môn. Bài này không giảng lại phần nền đó — thay vào đó đi sâu trọn vẹn vào <strong>vận hành worker BullMQ 5 trong Docker Compose</strong>: kiến trúc một image nhiều vai trò, bài toán ước lượng tài nguyên khi <code>--scale</code> kèm chạy thật nhiều replica, chứng minh căn chuẩn PID 1 + <code>stop_grace_period</code>, healthcheck tệp nhịp tim không mở cổng HTTP và bài học thật trên một VPS nhỏ.</p></div>

<h3>1. Service worker riêng: một Docker image, nhiều vai trò</h3>
<p>Hãy tưởng tượng bạn điều hành một <strong>trung tâm bảo dưỡng ô tô</strong>. Bạn có quầy lễ tân phía trước, các khoang rửa xe nhanh và các khoang đại tu động cơ nặng. Nhân viên lễ tân không bao giờ chui xuống gầm xe vặn ốc — việc của họ là ghi phiếu tiếp nhận trong năm giây để sảnh chờ luôn thông thoáng. Trong khi đó, rửa xe chỉ mất hai phút còn đại tu động cơ tốn cả tiếng; nhét hai việc này vào chung một khoang chắc chắn sẽ khiến một chiếc xe hỏng máy chặn đứng hai mươi chiếc chỉ tới rửa nhanh.</p>
<p>Trong Docker Compose, backend của bạn vận hành theo đúng nguyên lý <strong>bulkhead</strong> (vách ngăn khoang tàu) đó:</p>
<ul>
  <li><strong>Service <code>api</code> (Quầy lễ tân):</strong> Chạy Express, kiểm tra dữ liệu HTTP, ghi PostgreSQL, đẩy job vào Redis rồi trả về <code>202 Accepted</code> ngay lập tức.</li>
  <li><strong>Service <code>worker-email</code> (Khoang rửa xe nhanh):</strong> Xử lý job nhẹ thiên về chờ mạng I/O (email OTP, email xác nhận đặt lịch phòng lab của <strong>LabFlow Notify</strong>, gọi webhook). <code>concurrency</code> (số việc song song) cao, tốn ít RAM, <code>stop_grace_period</code> ngắn.</li>
  <li><strong>Service <code>worker-media</code> (Khoang đại tu động cơ):</strong> Xử lý job nặng CPU/RAM (nén ảnh minh chứng bằng Sharp, xuất báo cáo PDF hằng đêm). <code>concurrency</code> thấp, trần RAM rộng hơn, <code>stop_grace_period</code> dài hơn.</li>
  <li><strong><code>redis-queue</code> &amp; <code>postgres</code> (Bảng treo phiếu &amp; kho phụ tùng):</strong> Tầng lưu trạng thái nằm trong mạng Docker nội bộ — tuyệt đối không phơi trực tiếp ra internet công cộng.</li>
</ul>

<p>Quy tắc đóng gói quan trọng nhất là <strong>One Image, Multiple Commands</strong> (một ảnh duy nhất, nhiều lệnh chạy khác nhau): <em>đừng</em> duy trì Dockerfile hay kho mã riêng cho <code>api</code> và <code>worker</code> trừ khi nhị phân nền hoàn toàn khác nhau (ví dụ chỉ ảnh media mới cần cài thêm FFmpeg). Hãy dựng <strong>một</strong> ảnh bất biến gắn thẻ theo mã commit Git (<code>labflow-backend:sha-4f91a2</code>), đẩy lên registry một lần, rồi chạy trong nhiều service Compose bằng cách chỉ ghi đè <code>command</code> và biến môi trường (<code>WORKER_ROLE</code>, <code>WORKER_CONCURRENCY</code>). Cách này đảm bảo producer (bên đẩy job) và worker (bên xử lý job) luôn dùng chung đúng một bản Prisma client, kiểu dữ liệu TypeScript và tên hàng đợi — không bao giờ lệch phiên bản.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng biên &amp; Web</span><span class="lz-v">Reverse proxy Nginx chỉ chuyển lưu lượng HTTPS công cộng vào <code>api:3000</code>. Các container worker <strong>không bao giờ</strong> được phơi qua Nginx hay mục <code>ports:</code> ra máy chủ.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng Worker (Vách ngăn)</span><span class="lz-v"><code>worker-email</code> (I/O nhanh, co giãn bằng <code>--scale</code>) và <code>worker-media</code> (CPU/RAM nặng, cô lập trần bộ nhớ) chạy <em>cùng một ảnh</em> với <code>command: ["node", "dist/worker.js"]</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng Trạng thái (Mạng nội bộ)</span><span class="lz-v"><code>redis-queue</code> (hàng đợi BullMQ, đặt <code>maxmemory-policy noeviction</code>) và <code>postgres</code> nằm trên mạng bridge nội bộ, không mở cổng công khai ra máy chủ.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng Điều khiển Compose</span><span class="lz-v">Áp đặt <code>depends_on: service_healthy</code>, <code>init: true</code>, căn chuẩn <code>stop_grace_period</code>, <code>healthcheck</code> nhịp tim, <code>mem_limit</code> và xoay vòng log JSON.</span></div>
</div>

<p>Dưới đây là <code>Dockerfile</code> nhiều tầng (<strong>multi-stage</strong>) sẵn sàng cho production (xem thêm <a href="/courses/docker/learn?lessonSlug=dk-6-1-multi-stage">Docker 6.1</a> và <a href="/courses/docker/learn?lessonSlug=dk-6-4-chay-an-toan">Docker 6.4</a> để hiểu kỹ về cache build và gia cố bảo mật), theo sau là tệp <code>compose.yaml</code> dùng trường mở rộng YAML (<strong>YAML anchor</strong> — mỏ neo cấu hình dùng chung <code>x-worker-base</code>) để khỏi lặp lại cấu hình. <em>(Đoạn Dockerfile và Compose YAML này không chạy trong bài — cần Docker Engine / Docker Compose v2 trên máy bạn; hành vi tương đương lúc chạy thật — mở rộng replica, tắt êm theo PID 1 và healthcheck nhịp tim — đã được chạy thật ở Demo 1–3 phía dưới.)</em></p>

<pre><code class="language-bash"><span class="tok-comment"># Dockerfile — Một ảnh nhiều tầng dùng chung cho api, worker-email và worker-media</span>
<span class="tok-comment"># (Minh hoạ — cần Docker Engine để build)</span>
FROM node:22-bookworm-slim AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY tsconfig.json ./
COPY prisma ./prisma
COPY src ./src
RUN npx prisma generate &amp;&amp; npm run build &amp;&amp; npm prune --omit=dev

FROM node:22-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder --chown=node:node /app/node_modules ./node_modules
COPY --from=builder --chown=node:node /app/dist ./dist
COPY --from=builder --chown=node:node /app/package.json ./

<span class="tok-comment"># Người dùng non-root: khoanh vùng thiệt hại nếu ảnh/PDF độc hại khai thác lỗ hổng thư viện</span>
USER node

<span class="tok-comment"># Dạng mảng JSON exec (BẮT BUỘC): Node chạy trực tiếp, không qua lớp vỏ shell trung gian cản SIGTERM</span>
CMD ["node", "dist/server.js"]</code></pre>

<p>Hãy để ý lựa chọn <code>node:22-bookworm-slim</code> (nền glibc) thay vì Alpine (nền musl) khi dùng Prisma hoặc thư viện native như Sharp — chúng ta sẽ xem lại vì sao đúng một dòng này liên quan tới sự cố sập API 7 phút ở Mục 5 (xem thêm <a href="/courses/docker/learn?lessonSlug=dk-6-2-chon-anh-nen">Docker 6.2</a>). Lưu ý thêm rằng cú pháp gộp YAML (<code>&lt;&lt;: *worker-base</code>) chỉ gộp <em>nông</em> (shallow merge): khi service con viết lại khoá <code>environment:</code>, toàn bộ bảng biến môi trường của mỏ neo sẽ bị thay thế, nên các biến chung được liệt kê đầy đủ ở dưới (hoặc bạn gom biến chung vào <code>env_file:</code> để gọn hơn). Giờ nối các service lại trong <code>compose.yaml</code>:</p>

<pre><code class="language-yaml"><span class="tok-comment"># compose.yaml — Các service BullMQ worker tách riêng cho LabFlow Notify</span>
<span class="tok-comment"># (Minh hoạ — cần Docker Compose v2 trên máy cá nhân hoặc VPS)</span>
x-logging: &amp;default-logging
  driver: json-file
  options:
    max-size: "10m"
    max-file: "3"

x-worker-base: &amp;worker-base
  image: ghcr.io/labflow/backend:&#36;{APP_TAG:?APP_TAG is required}
  restart: unless-stopped
  init: true                          <span class="tok-comment"># Chạy tini làm PID 1: chuyển tiếp SIGTERM chuẩn &amp; dọn tiến trình zombie</span>
  depends_on:
    redis-queue:
      condition: service_healthy
    postgres:
      condition: service_healthy
  environment:
    REDIS_HOST: redis-queue
    REDIS_PORT: 6379
    REDIS_PASSWORD: &#36;{REDIS_PASSWORD:?REDIS_PASSWORD is required}
    DATABASE_URL: &#36;{DATABASE_URL:?DATABASE_URL is required}
    HEALTH_FILE: /tmp/worker-health.json
  networks:
    - labflow-internal
  logging: *default-logging
  <span class="tok-comment"># Gia cố bảo mật: hệ thống tệp gốc chỉ đọc + vùng /tmp giới hạn trên RAM cho heartbeat và tệp tạm</span>
  read_only: true
  tmpfs:
    - /tmp:size=128m,mode=1777
  cap_drop:
    - ALL
  security_opt:
    - no-new-privileges:true
  <span class="tok-comment"># QUAN TRỌNG: KHÔNG đặt container_name và KHÔNG mở ports ra host — nếu đặt sẽ hỏng --scale!</span>

services:
  redis-queue:
    image: redis:7.4-alpine
    restart: unless-stopped
    command:
      - redis-server
      - --requirepass
      - &#36;{REDIS_PASSWORD:?REDIS_PASSWORD is required}
      - --appendonly
      - "yes"
      - --maxmemory
      - 512mb
      - --maxmemory-policy
      - noeviction
    volumes:
      - redis-queue-data:/data
    healthcheck:
      test: ["CMD-SHELL", "REDISCLI_AUTH=&#36;REDIS_PASSWORD redis-cli ping | grep -q PONG"]
      interval: 10s
      timeout: 3s
      retries: 5
    networks:
      - labflow-internal
    logging: *default-logging

  postgres:
    image: postgres:16-alpine
    restart: unless-stopped
    environment:
      POSTGRES_DB: labflow
      POSTGRES_USER: labflow
      POSTGRES_PASSWORD: &#36;{POSTGRES_PASSWORD:?POSTGRES_PASSWORD is required}
    volumes:
      - pg-data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U labflow -d labflow"]
      interval: 10s
      timeout: 3s
      retries: 5
    networks:
      - labflow-internal
    logging: *default-logging

  api:
    image: ghcr.io/labflow/backend:&#36;{APP_TAG:?APP_TAG is required}
    restart: unless-stopped
    init: true
    command: ["node", "dist/server.js"]
    ports:
      - "127.0.0.1:3000:3000"         <span class="tok-comment"># Chỉ gắn localhost; Nginx làm proxy nhận lưu lượng công cộng vào đây</span>
    depends_on:
      redis-queue:
        condition: service_healthy
      postgres:
        condition: service_healthy
    environment:
      REDIS_HOST: redis-queue
      REDIS_PORT: 6379
      REDIS_PASSWORD: &#36;{REDIS_PASSWORD}
      DATABASE_URL: &#36;{DATABASE_URL}
    mem_limit: 512m
    stop_grace_period: 20s
    networks:
      - labflow-internal
    logging: *default-logging

  worker-email:
    &lt;&lt;: *worker-base
    command: ["node", "dist/worker.js"]
    environment:
      REDIS_HOST: redis-queue
      REDIS_PORT: 6379
      REDIS_PASSWORD: &#36;{REDIS_PASSWORD}
      DATABASE_URL: &#36;{DATABASE_URL}
      HEALTH_FILE: /tmp/worker-health.json
      QUEUE_NAME: labflow-email
      WORKER_CONCURRENCY: 8
    mem_limit: 256m
    stop_grace_period: 30s            <span class="tok-comment"># Timeout gửi email/SMTP lâu nhất (15s) + 15s biên an toàn</span>
    healthcheck:
      test: ["CMD", "node", "-e", "const d=JSON.parse(require('fs').readFileSync('/tmp/worker-health.json','utf8')); process.exit(d.redisOk &amp;&amp; Date.now()-d.ts &lt; 15000 ? 0 : 1)"]
      interval: 10s
      timeout: 3s
      retries: 3
      start_period: 15s

  worker-media:
    &lt;&lt;: *worker-base
    command: ["node", "dist/worker.js"]
    environment:
      REDIS_HOST: redis-queue
      REDIS_PORT: 6379
      REDIS_PASSWORD: &#36;{REDIS_PASSWORD}
      DATABASE_URL: &#36;{DATABASE_URL}
      HEALTH_FILE: /tmp/worker-health.json
      QUEUE_NAME: labflow-media
      WORKER_CONCURRENCY: 2
    mem_limit: 512m
    stop_grace_period: 90s            <span class="tok-comment"># Job xử lý ảnh/PDF nặng (tối đa 60s) + 30s biên an toàn</span>
    healthcheck:
      test: ["CMD", "node", "-e", "const d=JSON.parse(require('fs').readFileSync('/tmp/worker-health.json','utf8')); process.exit(d.redisOk &amp;&amp; Date.now()-d.ts &lt; 20000 ? 0 : 1)"]
      interval: 10s
      timeout: 3s
      retries: 3
      start_period: 20s

networks:
  labflow-internal:
    driver: bridge

volumes:
  redis-queue-data:
  pg-data:</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt <code>container_name:</code> hoặc cổng <code>ports:</code> ra máy chủ cho service worker sẽ làm hỏng <code>--scale</code> ngay lập tức.</strong> Tên container và cổng TCP trên máy chủ là duy nhất. Nếu <code>worker-email</code> khai báo <code>container_name: labflow-worker-email</code> hoặc <code>ports: ["9100:9100"]</code>, lệnh <code>docker compose up -d --scale worker-email=3</code> sẽ báo lỗi đụng tên hoặc <code>port is already allocated</code> ngay ở replica thứ 2. Luôn bỏ <code>container_name</code> và cổng máy chủ <code>ports</code> trên mọi service worker cần scale — Compose sẽ tự đặt tên <code>&lt;project&gt;-worker-email-1</code>, <code>-2</code>, <code>-3</code>, còn nếu worker cần phơi <code>/metrics</code> nội bộ (từ <a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Bài 8.1</a>) thì Prometheus cứ thu thập trực tiếp qua mạng Docker nội bộ mà không cần gắn cổng ra máy chủ.</p></div>

<h3>2. Mở rộng worker với Docker Compose: <code>--scale</code>, <code>deploy.replicas</code> và phép tính kết nối</h3>
<p>Mở rộng một service HTTP <code>api</code> khá rắc rối vì bạn phải đặt bộ cân bằng tải (<strong>load balancer</strong> như Nginx) đứng trước để chia đều request cho các bản sao. Mở rộng một service BullMQ worker lại đơn giản hơn nhiều: <strong>worker hoạt động theo cơ chế pull-based</strong> (chủ động kéo việc). Mỗi bản sao tự mở kết nối đi ra tới <code>redis-queue:6379</code> và chạy script Lua rút job nguyên tử của BullMQ. Dù bạn chạy 1 replica hay 5 replica, Redis chỉ giao mỗi job cho đúng một suất xử lý tại một thời điểm — <strong>không cần bất kỳ load balancer nào</strong>.</p>
<p>Docker Compose v2 cho bạn hai cách chỉnh số bản sao:</p>
<ul>
  <li><strong>Lệnh CLI tức thời (xả tải đột biến ngay lúc cao điểm):</strong> <code>docker compose up -d --scale worker-email=3 --no-recreate</code> bật thêm 2 replica mới mà không khởi động lại replica số 1 đang chạy.</li>
  <li><strong>Khai báo cứng trong <code>compose.yaml</code> (bền qua mọi lần deploy):</strong> thêm <code>deploy: { replicas: 3 }</code> dưới <code>worker-email</code>. Compose v2 tôn trọng <code>deploy.replicas</code> ngay cả khi chạy cục bộ không có Docker Swarm, nhờ đó lần chạy <code>docker compose up -d</code> tiếp theo không vô tình kéo số bản sao tụt về 1!</li>
</ul>

<p>Trước khi tăng số replica, luôn làm một phép <strong>ước tính nhanh trên giấy nháp (back-of-the-envelope) trong 30 giây</strong>. Vì giới hạn phụ thuộc cấu hình máy thật của bạn, dưới đây là mẫu ước tính cho một <strong>VPS 6 GB RAM</strong> (giống hạ tầng thật của cuongthai.com) chạy Postgres (mặc định <code>max_connections = 100</code>) và Redis — bạn cứ thay số của dự án mình vào:</p>
<ul>
  <li><strong>Tổng suất xử lý song song:</strong> <code>replicas × WORKER_CONCURRENCY</code>. Ví dụ: <code>3 replica × 8 = 24</code> job email chạy đồng thời.</li>
  <li><strong>Trần RAM:</strong> <code>(3 × 256 MB worker-email) + (1 × 512 MB worker-media) + 512 MB api + 512 MB Next.js + 512 MB Redis + 1024 MB Postgres ≈ 3,84 GB</code> — còn dư khoảng 2 GB làm đệm cho bộ nhớ đệm trang (page cache) của Linux và đỉnh tải tạm, đứng an toàn dưới ngưỡng bị <strong>OOM killer</strong> (bộ giết tiến trình khi hết RAM) chém ở 6 GB.</li>
  <li><strong>Trần bể kết nối PostgreSQL:</strong> Nếu Prisma đặt <code>connection_limit=5</code> cho mỗi container, thì <code>(1 api + 3 worker-email + 1 worker-media) × 5 = 25</code> kết nối — nằm gọn trong trần 100 kết nối của Postgres. Nếu nhắm mắt scale lên 15 replica với bể kết nối mặc định, app sẽ văng lỗi <code>P2024: Timed out fetching a new connection</code> dù CPU vẫn đang rảnh rỗi!</li>
  <li><strong>Số kết nối Redis mỗi replica:</strong> Như đã mổ xẻ ở <a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">Bài 1.2</a>, mỗi <code>Worker</code> BullMQ mở khoảng <strong>2 kết nối TCP</strong> tới Redis (1 kết nối gửi lệnh thường + 1 kết nối chờ lệnh chặn <code>BZPOPMIN</code> riêng). Ba replica mỗi cái chạy 1 worker chỉ tốn khoảng 6 kết nối Redis — rất nhẹ với Redis, nhưng cần theo dõi tổng số kết nối khi bạn có nhiều hàng đợi chạy trên hàng chục container (sẽ đi sâu ở <a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Bài 8.3</a>).</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Nút vặn mở rộng</th>
      <th>Hợp nhất cho tình huống nào</th>
      <th>Điểm cần cảnh giác</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Tăng <code>WORKER_CONCURRENCY</code> (giữ 1 replica)</td>
      <td>Job thiên về I/O (gửi SMTP, gọi webhook, gọi HTTP) khi CPU chủ yếu ngồi chờ mạng</td>
      <td>Một lần sập hoặc OOM giết sạch mọi job đang bay; vẫn dùng chung 1 event loop Node.js và 1 nhân CPU</td>
    </tr>
    <tr>
      <td>Tăng <code>--scale</code> / <code>deploy.replicas</code></td>
      <td>Tận dụng nhiều nhân CPU, cô lập lỗi (1 container sập vẫn còn các bản sao khác sống), deploy cuốn chiếu</td>
      <td>Nhân bội mức tiêu thụ RAM (mỗi tiến trình Node cần phần V8 heap nền) và nhân bội số bể kết nối CSDL</td>
    </tr>
    <tr>
      <td>Tách riêng service Compose (<code>worker-email</code> vs <code>worker-media</code>)</td>
      <td>Trộn lẫn việc nhanh yêu cầu SLA gấp (OTP) với việc chậm/nặng (nén ảnh Sharp, xuất PDF)</td>
      <td>Thêm một ít dòng YAML; giải quyết gọn bằng mỏ neo <code>x-worker-base</code></td>
    </tr>
  </tbody>
</table>

<p>Hãy kiểm chứng việc scale nhiều replica bằng chạy thật! <strong>Cách chuẩn bị để tự chạy Demo 1–3 trên máy bạn:</strong> tạo một thư mục trống, chạy <code>npm init -y &amp;&amp; npm i bullmq</code>, rồi đặt các tệp sau nằm cạnh nhau trong cùng thư mục đó: <code>redis-tam.mjs</code> (helper bật Redis nhỏ gọn ngay dưới đây), <code>worker-dich-vu.mjs</code> (tệp đầu vào worker dùng chung ở dưới), kèm tệp demo bạn muốn chạy (<code>01-mo-phong-scale-compose.mjs</code>, <code>02-mo-phong-tat-em-docker.mjs</code> hoặc <code>03-healthcheck-khong-cong-http.mjs</code>). Nếu máy bạn có sẵn lệnh <code>redis-server</code>, helper tự bật và tắt một Redis sạch chạy trên RAM; nếu bạn dùng Redis trong Docker cho Demo 1 và 2, hãy bật <code>docker run --rm -p 127.0.0.1:6379:6379 redis:7.4-alpine</code> rồi chạy <code>REDIS_PORT=6379 node 01-mo-phong-scale-compose.mjs</code> (riêng Demo 3 cần <code>redis-server</code> cài sẵn để tắt Redis ở bước 3).</p>

<pre><code class="language-javascript"><span class="tok-comment">// redis-tam.mjs — Đặt cùng thư mục với worker-dich-vu.mjs và các tệp Demo 1–3</span>
<span class="tok-comment">// Bật một redis-server tạm trên 127.0.0.1 (chạy trong RAM), hoặc dùng lại REDIS_HOST/REDIS_PORT khi allowExternal=true.</span>
import { spawn } from 'node:child_process';
import net from 'node:net';

export async function batRedisTam(port, { allowExternal = false } = {}) {
  if (allowExternal &amp;&amp; process.env.REDIS_PORT) {
    return {
      host: process.env.REDIS_HOST || '127.0.0.1',
      port: Number(process.env.REDIS_PORT),
      tat: async () =&gt; {},
    };
  }
  const p = spawn(
    'redis-server',
    ['--port', String(port), '--bind', '127.0.0.1', '--save', '', '--appendonly', 'no', '--protected-mode', 'yes'],
    { stdio: ['ignore', 'pipe', 'pipe'] },
  );
  let log = '';
  p.stdout.on('data', (d) =&gt; (log += d));
  p.stderr.on('data', (d) =&gt; (log += d));
  const deadline = Date.now() + 5000;
  for (;;) {
    const ok = await new Promise((r) =&gt; {
      const c = net.connect(port, '127.0.0.1', () =&gt; { c.destroy(); r(true); });
      c.on('error', (e) =&gt; r(e.code));
    });
    if (ok === true) break;
    if (p.exitCode !== null || Date.now() &gt; deadline) {
      p.kill();
      throw new Error('redis-server khong khoi dong duoc: ' + log.slice(-300));
    }
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  return {
    host: '127.0.0.1',
    port,
    tat: () =&gt; new Promise((r) =&gt; {
      if (p.exitCode !== null) return r();
      p.once('exit', () =&gt; r());
      p.kill('SIGTERM');
    }),
  };
}</code></pre>

<p>Tiếp theo, lưu tệp đầu vào worker chuẩn <strong>12-factor</strong> (đọc mọi cấu hình qua biến môi trường) <code>worker-dich-vu.mjs</code> trong cùng thư mục — đúng mẫu mà <code>command: ["node", "dist/worker.js"]</code> chạy bên trong Docker Compose (dùng chung cho Demo 1, 2 và 3):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-8-2-docker/worker-dich-vu.mjs</span>
<span class="tok-comment">// Entrypoint chuẩn cho container Worker trong Docker Compose (dùng chung cho Demo 1, 2, 3).</span>
<span class="tok-comment">// Toàn bộ cấu hình đọc từ biến môi trường (12-factor), không hardcode địa chỉ Redis hay concurrency.</span>
import fs from 'node:fs';
import { Worker } from 'bullmq';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

const redisHost = process.env.REDIS_HOST || '127.0.0.1';
const redisPort = Number(process.env.REDIS_PORT || 6379);
const redisPassword = process.env.REDIS_PASSWORD || undefined;
const queueName = process.env.QUEUE_NAME || 'labflow-email-compose';
const replica = process.env.WORKER_REPLICA || &#96;worker-&#36;{process.pid}&#96;;
const concurrency = Number(process.env.WORKER_CONCURRENCY || 2);
const lockDuration = Number(process.env.LOCK_DURATION_MS || 1200);
const stalledInterval = Number(process.env.STALLED_INTERVAL_MS || 400);
const healthFile = process.env.HEALTH_FILE || '';
const healthIntervalMs = Number(process.env.HEALTH_INTERVAL_MS || 200);

const connection = {
  host: redisHost,
  port: redisPort,
  ...(redisPassword ? { password: redisPassword } : {}),
  maxRetriesPerRequest: null,
  enableReadyCheck: true,
};

let activeCount = 0;
let shuttingDown = false;
let hbTimer = null;

const worker = new Worker(
  queueName,
  async (job) =&gt; {
    activeCount++;
    try {
      const { kind = 'email', bookingId = job.id, workMs = 120, blockMs = 0 } = job.data;
      if (kind === 'block-loop' &amp;&amp; blockMs &gt; 0) {
        console.log(&#96;[&#36;{replica}] START job=&#36;{job.id} kind=block-loop (&#36;{blockMs}ms CPU sync)&#96;);
        const end = Date.now() + blockMs;
        while (Date.now() &lt; end) {
          <span class="tok-comment">// Cố ý chặn event loop để Demo 3 chứng minh healthcheck bắt được treo</span>
        }
        console.log(&#96;[&#36;{replica}] DONE  job=&#36;{job.id} kind=block-loop&#96;);
        return { replica, pid: process.pid, bookingId, kind };
      }

      console.log(&#96;[&#36;{replica}] START job=&#36;{job.id} booking=&#36;{bookingId} attempt=&#36;{job.attemptsMade + 1}&#96;);
      await sleep(workMs);
      console.log(&#96;[&#36;{replica}] DONE  job=&#36;{job.id} booking=&#36;{bookingId}&#96;);
      return { replica, pid: process.pid, bookingId, kind };
    } finally {
      activeCount--;
    }
  },
  { name: replica, prefix: 'labflow', connection, concurrency, lockDuration, stalledInterval },
);

worker.on('error', (err) =&gt; {
  if (!shuttingDown) console.log(&#96;[&#36;{replica}] REDIS_ERR: &#36;{err.code || err.message}&#96;);
});

async function writeHeartbeat() {
  if (!healthFile || shuttingDown) return;
  let redisOk = false;
  try {
    const client = await worker.client;
    const pong = await Promise.race([
      client.ping(),
      new Promise((_, reject) =&gt; setTimeout(() =&gt; reject(new Error('PING_TIMEOUT')), 180)),
    ]);
    redisOk = pong === 'PONG';
  } catch {
    redisOk = false;
  }
  const payload = JSON.stringify({
    replica, pid: process.pid, ts: Date.now(), redisOk, activeCount, running: worker.isRunning(),
  });
  const tmpFile = &#96;&#36;{healthFile}.&#36;{process.pid}.tmp&#96;;
  fs.writeFileSync(tmpFile, payload, 'utf8');
  fs.renameSync(tmpFile, healthFile); <span class="tok-comment">// Đổi tên nguyên tử tránh healthcheck đọc phải JSON đang ghi dở</span>
}

await worker.waitUntilReady();

if (healthFile) {
  await writeHeartbeat();
  hbTimer = setInterval(() =&gt; { void writeHeartbeat(); }, healthIntervalMs);
  hbTimer.unref();
}

console.log(&#96;READY replica=&#36;{replica} pid=&#36;{process.pid} concurrency=&#36;{concurrency} queue=&#36;{queueName}&#96;);

async function gracefulShutdown(signal) {
  if (shuttingDown) {
    console.log(&#96;[&#36;{replica}] BO-QUA &#36;{signal} trung (dang tat)&#96;);
    return;
  }
  shuttingDown = true;
  const t0 = Date.now();
  if (hbTimer) clearInterval(hbTimer);
  console.log(&#96;[&#36;{replica}] NHAN &#36;{signal} -&gt; goi worker.close() (active=&#36;{activeCount})&#96;);
  try {
    await worker.close();
    console.log(&#96;[&#36;{replica}] CLOSED sach sau &#36;{Date.now() - t0}ms -&gt; exit(0)&#96;);
    process.exit(0);
  } catch (err) {
    console.error(&#96;[&#36;{replica}] CLOSE_ERR:&#96;, err.message);
    process.exit(1);
  }
}

process.on('SIGTERM', () =&gt; { void gracefulShutdown('SIGTERM'); });
process.on('SIGINT', () =&gt; { void gracefulShutdown('SIGINT'); });</code></pre>

<p><strong>Chạy thử Demo 1 trên máy bạn</strong> (lưu thành <code>01-mo-phong-scale-compose.mjs</code> cạnh <code>redis-tam.mjs</code> và <code>worker-dich-vu.mjs</code>; Node 22+ chạy thẳng tệp <code>.mjs</code>, còn nếu bạn viết lại bằng <code>.ts</code> thì Node 22.18+ / 23.6+ chạy thẳng mặc định và bản Node 22 cũ hơn cần thêm cờ <code>--experimental-strip-types</code>). Script này mô phỏng <code>docker compose up -d --scale worker-email=1</code> so với <code>--scale worker-email=3</code> bằng cách bật 1 rồi 3 tiến trình giống hệt nhau từ <code>worker-dich-vu.mjs</code> kết nối vào hàng đợi BullMQ 5.81.6 trên Redis thật:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-8-2-docker/01-mo-phong-scale-compose.mjs</span>
<span class="tok-comment">// Demo 1: Mô phỏng &#96;--scale worker-email=1&#96; so với &#96;--scale worker-email=3&#96; dùng chung một entrypoint.</span>
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Queue, QueueEvents } from 'bullmq';
import { batRedisTam } from './redis-tam.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const workerScript = path.join(__dirname, 'worker-dich-vu.mjs');
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function startReplica(name, host, port, queueName, concurrency) {
  return new Promise((resolve, reject) =&gt; {
    const child = spawn(process.execPath, [workerScript], {
      env: {
        ...process.env,
        REDIS_HOST: host,
        REDIS_PORT: String(port),
        QUEUE_NAME: queueName,
        WORKER_REPLICA: name,
        WORKER_CONCURRENCY: String(concurrency),
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let ready = false;
    child.stdout.on('data', (chunk) =&gt; {
      if (!ready &amp;&amp; chunk.toString().includes('READY ')) { ready = true; resolve(child); }
    });
    child.once('exit', (code) =&gt; { if (!ready) reject(new Error(&#96;&#36;{name} thoat som code=&#36;{code}&#96;)); });
  });
}

function stopReplica(child) {
  return new Promise((resolve) =&gt; {
    if (child.exitCode !== null || child.signalCode !== null) return resolve();
    child.once('exit', () =&gt; resolve());
    child.kill('SIGTERM');
  });
}

async function runBatch(queue, queueEvents, host, port, queueName, replicaCount, concurrency, totalJobs) {
  const children = [];
  for (let i = 1; i &lt;= replicaCount; i++) {
    children.push(await startReplica(&#96;worker-email-&#36;{i}&#96;, host, port, queueName, concurrency));
  }
  await sleep(100);
  const connectedWorkers = await queue.getWorkersCount();

  const perReplica = new Map();
  const seenBookings = new Set();
  let duplicates = 0, completed = 0;

  const donePromise = new Promise((resolve) =&gt; {
    const onCompleted = ({ returnvalue }) =&gt; {
      const val = typeof returnvalue === 'string' ? JSON.parse(returnvalue) : returnvalue;
      perReplica.set(val.replica, (perReplica.get(val.replica) || 0) + 1);
      if (seenBookings.has(val.bookingId)) duplicates++;
      seenBookings.add(val.bookingId);
      if (++completed === totalJobs) { queueEvents.off('completed', onCompleted); resolve(); }
    };
    queueEvents.on('completed', onCompleted);
  });

  const t0 = Date.now();
  const jobs = Array.from({ length: totalJobs }, (_, idx) =&gt; ({
    name: 'booking-confirm',
    data: { bookingId: &#96;BK-S&#36;{replicaCount}-&#36;{String(idx + 1).padStart(2, '0')}&#96;, workMs: 120 },
  }));
  await queue.addBulk(jobs);
  await donePromise;
  const elapsedMs = Date.now() - t0;

  for (const c of children) await stopReplica(c);
  await sleep(100);
  return { elapsedMs, connectedWorkers, afterWorkers: await queue.getWorkersCount(), perReplica, duplicates };
}

const redis = await batRedisTam(18645, { allowExternal: true });
const queueName = 'labflow-email-scale';
const queue = new Queue(queueName, {
  prefix: 'labflow',
  connection: { host: redis.host, port: redis.port },
  defaultJobOptions: { removeOnComplete: { count: 100 }, removeOnFail: { count: 50 } },
});
const queueEvents = new QueueEvents(queueName, {
  prefix: 'labflow',
  connection: { host: redis.host, port: redis.port, maxRetriesPerRequest: null },
});

try {
  await queueEvents.waitUntilReady();
  console.log('=== PHA 1: --scale worker-email=1 (concurrency=2, 12 job x 120ms) ===');
  const r1 = await runBatch(queue, queueEvents, redis.host, redis.port, queueName, 1, 2, 12);
  console.log(&#96;workersConnected=&#36;{r1.connectedWorkers} -&gt; sau tat=&#36;{r1.afterWorkers}&#96;);
  console.log(&#96;thoiGian=&#36;{r1.elapsedMs}ms | trung=&#36;{r1.duplicates} | phanBo=&#36;{JSON.stringify(Object.fromEntries(r1.perReplica))}&#96;);

  console.log('&#92;n=== PHA 2: --scale worker-email=3 (concurrency=2 x 3 = 6 slot, 12 job x 120ms) ===');
  const r3 = await runBatch(queue, queueEvents, redis.host, redis.port, queueName, 3, 2, 12);
  console.log(&#96;workersConnected=&#36;{r3.connectedWorkers} -&gt; sau tat=&#36;{r3.afterWorkers}&#96;);
  console.log(&#96;thoiGian=&#36;{r3.elapsedMs}ms | trung=&#36;{r3.duplicates} | phanBo=&#36;{JSON.stringify(Object.fromEntries(r3.perReplica))}&#96;);

  const speedup = (r1.elapsedMs / Math.max(1, r3.elapsedMs)).toFixed(2);
  console.log(&#96;&#92;n==&gt; Tang toc: &#36;{speedup}x (&#36;{r1.elapsedMs}ms -&gt; &#36;{r3.elapsedMs}ms), KHONG can load balancer, 0 job trung.&#96;);
} finally {
  await queueEvents.close();
  await queue.close();
  await redis.tat();
}</code></pre>

<p>Output đo thật trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — một lần chạy; thời gian trên máy bạn sẽ chênh nhẹ):</p>

<div class="out">=== PHA 1: --scale worker-email=1 (concurrency=2, 12 job x 120ms) ===
workersConnected=1 -&gt; sau tat=0
thoiGian=737ms | trung=0 | phanBo={"worker-email-1":12}

=== PHA 2: --scale worker-email=3 (concurrency=2 x 3 = 6 slot, 12 job x 120ms) ===
workersConnected=3 -&gt; sau tat=0
thoiGian=247ms | trung=0 | phanBo={"worker-email-1":4,"worker-email-2":4,"worker-email-3":4}

==&gt; Tang toc: 2.98x (737ms -&gt; 247ms), KHONG can load balancer, 0 job trung.</div>

<p>Nhìn vào những con số thật đó: tăng từ 1 replica lên 3 replica cắt thời gian xả sạch 12 job từ <code>737ms</code> xuống <code>247ms</code> (nhanh gấp 2,98 lần), chia đều 12 job (<code>4 / 4 / 4</code>) cho <code>worker-email-1..3</code> với <code>0</code> job chạy trùng, và <code>queue.getWorkersCount()</code> tự động ghi nhận <code>1 → 0</code> rồi <code>3 → 0</code> khi các container lên và tắt êm.</p>

<h3>3. Tắt êm (graceful shutdown) trong Docker: PID 1, <code>stop_grace_period</code> và <code>SIGKILL</code></h3>
<p>Ở <a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">Bài 1.2</a> bạn đã học cách <code>worker.close()</code> hoạt động bên trong Node.js. Thế nhưng khi lên production, rất nhiều lập trình viên đã viết <code>process.on('SIGTERM', ...)</code> cẩn thận mà <em>vẫn</em> thấy job bị cắt ngang mỗi lần chạy <code>docker compose up -d</code>. Vì sao? Vì Docker bọc thêm <strong>hai lớp vỏ bên ngoài</strong> tiến trình Node.js của bạn: <strong>chuyển tiếp tín hiệu ở PID 1</strong> và <strong>lưỡi rìu <code>stop_grace_period</code></strong>.</p>
<p>Quay lại hình ảnh trung tâm bảo dưỡng ô tô: đúng 17:00 quản lý bấm chuông đóng cửa (<code>SIGTERM</code>) để thợ siết nốt con ốc cuối rồi hạ cầu nâng an toàn. Có hai chuyện phá hỏng quy trình đó:</p>
<ol>
  <li><strong>Người gác cổng đeo tai nghe (PID 1 chặn hoặc bỏ qua <code>SIGTERM</code>):</strong> Docker chỉ gửi <code>SIGTERM</code> cho <strong>duy nhất PID 1</strong> trong container. Lưu ý hành vi này tuỳ vào shell: trên ảnh nền Debian-slim, <code>/bin/sh</code> là <code>dash</code> và với một lệnh đơn giản thì thường tự <code>exec</code> thẳng vào <code>node</code>. Nguyên nhân thật làm Node mất <code>SIGTERM</code> đến từ hai chỗ: (a) một lớp vỏ hoặc tiến trình bọc vẫn đứng giữa làm PID 1 thay vì <code>exec</code> vào Node — ví dụ <code>CMD npm run worker</code>, lệnh shell ghép <code>CMD sh -c "npx prisma migrate deploy &amp;&amp; node dist/worker.js"</code>, hoặc script entrypoint quên viết <code>exec "&#36;@"</code>; và (b) trong hạt nhân Linux, PID 1 được bảo vệ đặc biệt nên mọi tín hiệu chưa đăng ký handler (kể cả <code>SIGTERM</code>) sẽ bị hạt nhân bỏ qua im lặng! Khi PID 1 không chuyển tín hiệu xuống, <code>process.on('SIGTERM')</code> của Node không bao giờ chạy — Node cứ rút thêm job mới cho tới khi hết giờ và Docker giết sạch cả container.</li>
  <li><strong>Cầu dao tổng ngắt quá sớm (mặc định <code>stop_grace_period: 10s</code>):</strong> Ngay cả khi Node <em>nhận được</em> <code>SIGTERM</code> và gọi <code>worker.close()</code>, mặc định Docker chỉ chờ đúng <strong>10 giây</strong>. Nếu job <code>worker-media</code> cần 45 giây để nén xong một lô ảnh, Docker sẽ tung <code>SIGKILL</code> (<code>exit 137</code>) ở giây thứ 10. Job bị bỏ lại giữa chừng ở trạng thái <code>active</code> cho tới khi hết hạn <code>lockDuration + stalledInterval</code> của BullMQ (mặc định là 60 giây — xem <a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Bài 2.3</a>), lãng phí nguyên một phút trước khi replica khác nhảy vào cứu!</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Deploy gửi SIGTERM cho replica cũ</span><span class="lz-d"><code>docker compose stop</code> hoặc <code>up -d</code> (ảnh mới) gửi <code>SIGTERM</code> tới duy nhất PID 1 của container cũ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">PID 1 chuyển tín hiệu</span><span class="lz-d">Nhờ dạng mảng JSON exec <code>CMD ["node", "dist/worker.js"]</code> + <code>init: true</code> (<code>tini</code>), Node nhận <code>SIGTERM</code> ngay lập tức và tiến trình xác sống (zombie process) được dọn sạch.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">worker.close() xả job đang chạy</span><span class="lz-d">BullMQ đóng <code>blockingConnection</code> (ngừng rút job mới), chạy nốt job đang dở trong khi vẫn gia hạn khoá, rồi thoát <code>0</code> — các job còn lại nằm yên ở <code>waiting</code> trong Redis.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">stop_grace_period vs SIGKILL (137)</span><span class="lz-d">Nếu hết <code>stop_grace_period</code> (phải lớn hơn <code>maxJobDuration + biên</code>) tiến trình vẫn chưa tắt, Docker giết cả cgroup bằng <code>SIGKILL</code> → job đang chạy thành <code>stalled</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Replica mới tiếp quản job waiting</span><span class="lz-d">Khi replica cũ thoát <code>0</code>, Compose khởi chạy container ảnh mới để rút tiếp các job đang nằm ở <code>waiting</code> trong Redis với <code>stalled=0</code>.</span></div>
</div>

<p>Để ý bản chất của một lượt deploy với hàng đợi: khi chạy <code>docker compose up -d</code> với ảnh mới, Compose gửi <code>SIGTERM</code> cho replica cũ để nó làm nốt job đang dở rồi thoát sạch, sau đó bật replica mới lên rút tiếp các job còn lại ở <code>waiting</code> từ Redis — không mất một job nào (quy trình deploy cuốn chiếu và đổi cấu trúc payload job an toàn sẽ học sâu ở <a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Bài 8.4</a>).</p>

<p><strong>Quy tắc vàng cho ngân sách tắt êm:</strong> Luôn đặt <code>stop_grace_period &gt; maxJobDuration + 10s</code>. Còn nếu một API bên thứ ba treo vĩnh viễn thì sao? Hãy kết hợp timeout bằng <code>AbortSignal</code> trên từng job (từ <a href="/courses/background-jobs/learn?lessonSlug=job-2-4-timeout">Bài 2.4</a>, nhớ khai báo đủ 3 tham số hàm xử lý <code>(job, token, signal)</code>) với một đồng hồ hẹn giờ tắt nội bộ ngắn hơn hạn của Docker vài giây (ví dụ Compose đặt <code>stop_grace_period: 30s</code> + đồng hồ nội bộ <code>25s</code> gọi <code>worker.cancelAllJobs()</code> như <a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">Bài 1.2</a>) để Node vẫn thoát gọn trước khi Docker vung <code>SIGKILL</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Ghép stop_grace_period: 30s của Compose với hạn huỷ nội bộ 25s (chừa 5s trước SIGKILL)</span>
const worker = new Worker('labflow-email', async (job, token, signal) =&gt; {
  await sendEmailWithAbort(job.data, { signal }); <span class="tok-comment">// Dừng ngay khi nhận tín hiệu huỷ</span>
}, { connection });

process.on('SIGTERM', async () =&gt; {
  const forceCancel = setTimeout(() =&gt; {
    worker.cancelAllJobs('docker-shutdown-deadline'); <span class="tok-comment">// Kích AbortSignal cho job kẹt ở giây 25</span>
  }, 25_000);
  forceCancel.unref();
  await worker.close();                               <span class="tok-comment">// Ngừng rút job mới, chờ job đang chạy xong/huỷ</span>
  clearTimeout(forceCancel);
  process.exit(0);                                    <span class="tok-comment">// Thoát sạch trước mốc SIGKILL 30s của Docker</span>
});</code></pre>

<p><strong>Chạy thử Demo 2 trên máy bạn</strong> (lưu thành <code>02-mo-phong-tat-em-docker.mjs</code> cùng thư mục với <code>redis-tam.mjs</code> và <code>worker-dich-vu.mjs</code>). Chương trình diễn tập đủ ba kịch bản dừng container trong Docker Compose cạnh nhau trên worker BullMQ và Redis thật. Lưu ý <strong>Kịch bản A chủ động mô phỏng</strong> trạng thái PID 1 nuốt <code>SIGTERM</code> bằng lệnh <code>trap "" TERM</code> trong subshell để bạn tái hiện chắc chắn chuỗi <code>SIGKILL → stalled</code> ngay trên máy cá nhân mà không cần tạo PID 1 namespace của Linux:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-8-2-docker/02-mo-phong-tat-em-docker.mjs</span>
<span class="tok-comment">// Demo 2: Diễn tập 3 kịch bản dừng container Docker Compose thật trên BullMQ 5.81.6:</span>
<span class="tok-comment">// (A) Mô phỏng PID 1 nuốt SIGTERM (dùng &#96;trap "" TERM&#96;) -&gt; hết grace -&gt; SIGKILL -&gt; stalled</span>
<span class="tok-comment">// (B) PID 1 dạng exec nhận SIGTERM, nhưng stop_grace_period (350ms) &lt; job (750ms) -&gt; SIGKILL -&gt; stalled</span>
<span class="tok-comment">// (C) PID 1 dạng exec + stop_grace_period đủ dài (2500ms) -&gt; thoát êm exit(0), stalled=0</span>
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Queue, QueueEvents } from 'bullmq';
import { batRedisTam } from './redis-tam.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const workerScript = path.join(__dirname, 'worker-dich-vu.mjs');
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function spawnWorker({ replica, host, port, queueName, shellSwallowsTerm = false }) {
  const env = {
    ...process.env,
    REDIS_HOST: host, REDIS_PORT: String(port),
    QUEUE_NAME: queueName, WORKER_REPLICA: replica,
    WORKER_CONCURRENCY: '1', LOCK_DURATION_MS: '700', STALLED_INTERVAL_MS: '300',
  };
  const child = shellSwallowsTerm
    ? spawn('/bin/sh', ['-c', &#96;trap "" TERM; "&#36;{process.execPath}" "&#36;{workerScript}"&#96;], { env, detached: true, stdio: ['ignore', 'pipe', 'pipe'] })
    : spawn(process.execPath, [workerScript], { env, detached: true, stdio: ['ignore', 'pipe', 'pipe'] });

  const logs = [];
  let resolveReady, resolveStart;
  const readyPromise = new Promise((r) =&gt; { resolveReady = r; });
  const startPromise = new Promise((r) =&gt; { resolveStart = r; });
  child.stdout.on('data', (chunk) =&gt; {
    for (const line of chunk.toString().split('&#92;n')) {
      const s = line.trim();
      if (!s) continue;
      logs.push(s);
      if (s.includes('READY ')) resolveReady();
      if (s.includes('START ')) resolveStart();
    }
  });
  return { child, logs, readyPromise, startPromise };
}

async function dockerComposeStop(proc, graceMs) {
  const t0 = Date.now();
  let exited = false;
  let result = { code: null, signal: null, killedByDocker: false, elapsedMs: 0 };
  const exitPromise = new Promise((resolve) =&gt; {
    proc.child.once('exit', (code, signal) =&gt; {
      exited = true;
      result = { code, signal, killedByDocker: false, elapsedMs: Date.now() - t0 };
      resolve(result);
    });
  });
  try { proc.child.kill('SIGTERM'); } catch {}            <span class="tok-comment">// Bước 1: Gửi SIGTERM tới đúng PID 1</span>
  await Promise.race([exitPromise, sleep(graceMs)]);      <span class="tok-comment">// Bước 2: Chờ tối đa stop_grace_period</span>
  if (!exited) {
    try { process.kill(-proc.child.pid, 'SIGKILL'); } catch {} <span class="tok-comment">// Bước 3: Giết sạch cả cgroup bằng SIGKILL</span>
    const r = await exitPromise;
    return { ...r, killedByDocker: true, elapsedMs: Date.now() - t0 };
  }
  return result;
}

const redis = await batRedisTam(18646, { allowExternal: true });
try {
  <span class="tok-comment">// === KỊCH BẢN A: Mô phỏng PID 1 nuốt SIGTERM ===</span>
  console.log('=== KICH BAN A: Mo phong PID 1 nuot SIGTERM (grace=500ms, job=700ms) ===');
  {
    const qName = 'labflow-stop-a';
    const q = new Queue(qName, { prefix: 'labflow', connection: { host: redis.host, port: redis.port } });
    const qe = new QueueEvents(qName, { prefix: 'labflow', connection: { host: redis.host, port: redis.port, maxRetriesPerRequest: null } });
    await qe.waitUntilReady();

    let stalledEvents = 0;
    qe.on('stalled', () =&gt; { stalledEvents++; });

    const wOld = spawnWorker({ replica: 'worker-shell-old', host: redis.host, port: redis.port, queueName: qName, shellSwallowsTerm: true });
    await wOld.readyPromise;
    await q.add('send-report', { bookingId: 'BK-A1', workMs: 700 }, { jobId: 'job-a1' });
    await wOld.startPromise;
    await sleep(100);

    const stopRes = await dockerComposeStop(wOld, 500);
    const countsAfterKill = await q.getJobCounts('waiting', 'active', 'completed', 'failed');
    console.log(&#96;stopResult: killedByDocker=&#36;{stopRes.killedByDocker} signal=&#36;{stopRes.signal} sau=&#36;{stopRes.elapsedMs}ms&#96;);
    console.log(&#96;ngay sau SIGKILL: &#36;{JSON.stringify(countsAfterKill)} (job mac ket o active!)&#96;);

    const doneA = new Promise((resolve) =&gt; qe.once('completed', resolve));
    const wNew = spawnWorker({ replica: 'worker-survivor-a', host: redis.host, port: redis.port, queueName: qName });
    await wNew.readyPromise;
    await doneA;
    const countsAfterRecover = await q.getJobCounts('waiting', 'active', 'completed', 'failed');
    console.log(&#96;sau khi worker moi vao cuu: stalledEvents=&#36;{stalledEvents} counts=&#36;{JSON.stringify(countsAfterRecover)}&#96;);

    await dockerComposeStop(wNew, 1500);
    await qe.close();
    await q.close();
  }

  <span class="tok-comment">// === KỊCH BẢN B: PID 1 dạng exec nhưng stop_grace_period quá ngắn ===</span>
  console.log('&#92;n=== KICH BAN B: Exec-form PID 1 nhung stop_grace_period qua ngan (350ms &lt; job 750ms) ===');
  {
    const qName = 'labflow-stop-b';
    const q = new Queue(qName, { prefix: 'labflow', connection: { host: redis.host, port: redis.port } });
    const qe = new QueueEvents(qName, { prefix: 'labflow', connection: { host: redis.host, port: redis.port, maxRetriesPerRequest: null } });
    await qe.waitUntilReady();

    let stalledEvents = 0;
    qe.on('stalled', () =&gt; { stalledEvents++; });

    const wOld = spawnWorker({ replica: 'worker-short-grace', host: redis.host, port: redis.port, queueName: qName });
    await wOld.readyPromise;
    await q.add('send-report', { bookingId: 'BK-B1', workMs: 750 }, { jobId: 'job-b1' });
    await wOld.startPromise;
    await sleep(80);

    const stopRes = await dockerComposeStop(wOld, 350);
    const countsAfterKill = await q.getJobCounts('waiting', 'active', 'completed', 'failed');
    console.log(&#96;log truoc khi bi chem: &#36;{wOld.logs.filter((l) =&gt; l.includes('NHAN') || l.includes('START')).join(' | ')}&#96;);
    console.log(&#96;stopResult: killedByDocker=&#36;{stopRes.killedByDocker} signal=&#36;{stopRes.signal} sau=&#36;{stopRes.elapsedMs}ms&#96;);
    console.log(&#96;ngay sau SIGKILL: &#36;{JSON.stringify(countsAfterKill)}&#96;);

    const doneB = new Promise((resolve) =&gt; qe.once('completed', resolve));
    const wNew = spawnWorker({ replica: 'worker-survivor-b', host: redis.host, port: redis.port, queueName: qName });
    await wNew.readyPromise;
    await doneB;
    console.log(&#96;worker moi phai cuu lai job da bi cat ngang: stalledEvents=&#36;{stalledEvents}&#96;);

    await dockerComposeStop(wNew, 1500);
    await qe.close();
    await q.close();
  }

  <span class="tok-comment">// === KỊCH BẢN C: PID 1 dạng exec + stop_grace_period đủ dài ===</span>
  console.log('&#92;n=== KICH BAN C: Exec-form PID 1 + stop_grace_period du dai (2500ms &gt; job 750ms) ===');
  {
    const qName = 'labflow-stop-c';
    const q = new Queue(qName, { prefix: 'labflow', connection: { host: redis.host, port: redis.port } });
    const qe = new QueueEvents(qName, { prefix: 'labflow', connection: { host: redis.host, port: redis.port, maxRetriesPerRequest: null } });
    await qe.waitUntilReady();

    let stalledEvents = 0;
    qe.on('stalled', () =&gt; { stalledEvents++; });

    const wOld = spawnWorker({ replica: 'worker-clean-old', host: redis.host, port: redis.port, queueName: qName });
    await wOld.readyPromise;

    await q.add('send-report', { bookingId: 'BK-C1', workMs: 750 }, { jobId: 'job-c1' });
    await q.add('send-report', { bookingId: 'BK-C2', workMs: 80 }, { jobId: 'job-c2' });
    await q.add('send-report', { bookingId: 'BK-C3', workMs: 80 }, { jobId: 'job-c3' });
    await q.add('send-report', { bookingId: 'BK-C4', workMs: 80 }, { jobId: 'job-c4' });
    await wOld.startPromise;
    await sleep(80);

    const stopRes = await dockerComposeStop(wOld, 2500);
    const countsAfterStop = await q.getJobCounts('waiting', 'active', 'completed', 'failed');
    console.log(&#96;log tat em: &#36;{wOld.logs.filter((l) =&gt; !l.startsWith('READY')).join(' | ')}&#96;);
    console.log(&#96;stopResult: killedByDocker=&#36;{stopRes.killedByDocker} exitCode=&#36;{stopRes.code} sau=&#36;{stopRes.elapsedMs}ms&#96;);
    console.log(&#96;ngay sau tat em: &#36;{JSON.stringify(countsAfterStop)} (completed=1, waiting=3 cho ban moi!)&#96;);

    let doneCount = 1;
    const allDone = new Promise((resolve) =&gt; {
      qe.on('completed', () =&gt; { if (++doneCount === 4) resolve(); });
    });
    const wNew = spawnWorker({ replica: 'worker-clean-new', host: redis.host, port: redis.port, queueName: qName });
    await wNew.readyPromise;
    await allDone;
    const finalCounts = await q.getJobCounts('waiting', 'active', 'completed', 'failed');
    console.log(&#96;sau khi container moi tiep quan: stalledEvents=&#36;{stalledEvents} final=&#36;{JSON.stringify(finalCounts)}&#96;);

    await dockerComposeStop(wNew, 1500);
    await qe.close();
    await q.close();
  }
} finally {
  await redis.tat();
}</code></pre>

<p>Output chạy thật từ lệnh <code>node chay/job-8-2-docker/02-mo-phong-tat-em-docker.mjs</code> (đo trên máy soạn macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — một lần chạy):</p>

<div class="out">=== KICH BAN A: Mo phong PID 1 nuot SIGTERM (grace=500ms, job=700ms) ===
stopResult: killedByDocker=true signal=SIGKILL sau=503ms
ngay sau SIGKILL: {"waiting":0,"active":1,"completed":0,"failed":0,"paused":0} (job mac ket o active!)
sau khi worker moi vao cuu: stalledEvents=1 counts={"waiting":0,"active":0,"completed":1,"failed":0,"paused":0}

=== KICH BAN B: Exec-form PID 1 nhung stop_grace_period qua ngan (350ms &lt; job 750ms) ===
log truoc khi bi chem: [worker-short-grace] START job=job-b1 booking=BK-B1 attempt=1 | [worker-short-grace] NHAN SIGTERM -&gt; goi worker.close() (active=1)
stopResult: killedByDocker=true signal=SIGKILL sau=354ms
ngay sau SIGKILL: {"waiting":0,"active":1,"completed":0,"failed":0,"paused":0}
worker moi phai cuu lai job da bi cat ngang: stalledEvents=1

=== KICH BAN C: Exec-form PID 1 + stop_grace_period du dai (2500ms &gt; job 750ms) ===
log tat em: [worker-clean-old] START job=job-c1 booking=BK-C1 attempt=1 | [worker-clean-old] NHAN SIGTERM -&gt; goi worker.close() (active=1) | [worker-clean-old] DONE  job=job-c1 booking=BK-C1 | [worker-clean-old] CLOSED sach sau 672ms -&gt; exit(0)
stopResult: killedByDocker=false exitCode=0 sau=675ms
ngay sau tat em: {"waiting":3,"active":0,"completed":1,"failed":0,"paused":0} (completed=1, waiting=3 cho ban moi!)
sau khi container moi tiep quan: stalledEvents=0 final={"waiting":0,"active":0,"completed":4,"failed":0,"paused":0}</div>

<p>Đặt ba kết quả cạnh nhau sẽ thấy rõ rệt: ở <strong>Kịch bản A</strong> (mô phỏng PID 1 bị chặn bằng <code>trap "" TERM</code>), Node không in nổi dòng <code>NHAN SIGTERM</code>; ở <strong>Kịch bản B</strong>, Node <em>có</em> bắt được <code>SIGTERM</code> và bắt đầu đóng, nhưng Docker vẫn chém <code>SIGKILL</code> ở mốc <code>354ms</code> — cả hai đều để lại <code>active: 1</code> kẹt cứng cho tới khi worker sống sót vào cứu với <code>stalledEvents=1</code>. Duy nhất <strong>Kịch bản C</strong> làm xong trọn vẹn <code>job-c1</code>, thoát sạch với <code>exitCode=0</code> sau <code>675ms</code>, để nguyên 3 job còn lại ở <code>waiting: 3</code> cho container bản mới tiếp quản, và đạt <code>stalledEvents=0</code>.</p>

<p><strong>Vì sao job bị <code>stalled</code> vẫn rất nguy hiểm dù được cứu lại:</strong> Khi <code>SIGKILL</code> cắt ngang một job và BullMQ cứu nó từ trạng thái <code>stalled</code>, replica sống sót sẽ <strong>chạy lại job đó từ đầu</strong> (giao ít nhất một lần — <em>at-least-once</em>). Nếu container bị giết đã kịp gửi email hoặc gọi cổng thanh toán ngay trước khoảnh khắc ăn <code>SIGKILL</code>, khách hàng sẽ nhận hai email hoặc bị trừ tiền hai lần trừ phi hàm xử lý của bạn có tính <strong>idempotent</strong> (xem <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Bài 3.2 — Viết job idempotent</a>). Nguy hiểm hơn, <code>maxStalledCount</code> mặc định của BullMQ chỉ là <strong><code>1</code></strong>: một job chỉ được cứu khỏi <code>stalled</code> một lần, còn nếu bị cắt ngang hai lần liên tiếp (ví dụ hai đợt deploy chồng hoặc OOM liên hoàn) thì BullMQ ngừng cứu và đẩy thẳng sang <strong><code>failed</code></strong> (<code>job stalled more than allowable limit</code>). Tắt êm giúp tránh chạy lại vô ích, còn idempotency bảo vệ bạn khi sự cố chết đột ngột hay OOM vẫn xảy ra.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng rằng viết <code>CMD ["npm", "run", "worker"]</code> có ngoặc vuông JSON là đã an toàn.</strong> Dù viết dạng mảng JSON exec, bản thân <code>npm</code> vẫn tự mở một tiến trình shell con để chạy lệnh trong <code>package.json</code>, và ở nhiều phiên bản <code>npm</code> tín hiệu <code>SIGTERM</code> không được truyền xuống ổn định hoặc <code>npm</code> thoát sớm với mã lỗi 143 trước khi worker xả xong job. Trong Dockerfile production, luôn gọi thẳng Node: <code>CMD ["node", "dist/worker.js"]</code> kết hợp với <code>init: true</code> trong <code>compose.yaml</code>.</p></div>

<h3>4. Healthcheck và thứ tự khởi động cho worker KHÔNG mở cổng HTTP</h3>
<p>Một HTTP API mở sẵn route <code>GET /health</code> nên Docker Compose chỉ cần gọi HTTP là biết nó sống hay chết. Một BullMQ worker thuần túy <strong>không mở cổng HTTP nào cả</strong>. Làm sao tránh cảnh Docker cứ báo <code>Up 5 hours (healthy)</code> cho một worker xác sống đã ngừng xử lý job suốt bốn tiếng đồng hồ?</p>
<p>Có hai mẫu chuẩn dùng được ngay trên production:</p>
<ol>
  <li><strong>Kiểm tra qua tệp nhịp tim (heartbeat file probe — không mở cổng, đơn giản &amp; an toàn nhất):</strong> Cứ mỗi vài giây, một timer chạy trên chính event loop của worker gọi <code>await (await worker.client).ping()</code> tới Redis rồi ghi nguyên tử <code>{ ts: Date.now(), redisOk, activeCount }</code> vào <code>/tmp/worker-health.json</code> (ghi ra tệp <code>.tmp</code> rồi <code>fs.renameSync</code> để tiến trình đọc không bao giờ thấy JSON ghi dở). Mục <code>healthcheck</code> của Compose chạy một lệnh <code>node -e</code> siêu nhỏ kiểm tra <code>redisOk === true</code> và <code>Date.now() - ts &lt; 15000</code>. Vì sao cách này cực lợi hại? Bởi nó kiểm cùng lúc <strong>ba thứ</strong>: (a) tiến trình Node còn sống, (b) <strong>event loop không bị đóng băng</strong> (nếu treo thì <code>setInterval</code> không chạy được và <code>ts</code> bị cũ), và (c) <strong>kết nối Redis của worker còn thông</strong> (<code>PING</code> trả <code>PONG</code>)!</li>
  <li><strong>Cổng HTTP chỉ-nội-bộ (khi bạn đã sẵn xuất <code>/metrics</code> cho Prometheus từ <a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Bài 8.1</a>):</strong> Mở một máy chủ <code>node:http</code> tối giản ở cổng <code>9100</code> bên trong container cho <code>/healthz</code> và <code>/metrics</code>, nhưng <strong>tuyệt đối không</strong> khai báo <code>ports:</code> ra máy chủ. Cách này vẫn tương thích 100% với <code>--scale</code> mà cả Docker healthcheck lẫn Prometheus đều gọi được qua mạng bridge nội bộ.</li>
</ol>

<p>Kết hợp healthcheck với <code>depends_on: { redis-queue: { condition: service_healthy } }</code> để Compose chờ Redis trả lời <code>PONG</code> xong rồi mới khởi chạy worker (<a href="/courses/docker/learn?lessonSlug=dk-9-3-thu-tu-khoi-dong">Docker 9.3</a>). Tuy nhiên, nhớ rằng <code>depends_on</code> chỉ có tác dụng <em>lúc khởi động ban đầu</em> — nếu ba ngày sau Redis khởi động lại, worker của bạn chỉ sống sót nhờ đã cấu hình <code>maxRetriesPerRequest: null</code> và gắn <code>worker.on('error', ...)</code>!</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">redis-queue vượt qua healthcheck PING</div><div class="lz-nsub">Compose giữ <code>worker-email</code> chờ cho tới khi cả <code>redis-queue</code> và <code>postgres</code> đều báo <code>healthy</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Worker khởi chạy &amp; bật bộ đếm nhịp tim</div><div class="lz-nsub">Gọi <code>await worker.waitUntilReady()</code>, sau đó định kỳ chạy <code>client.ping()</code> ngay trên event loop của chính nó.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Ghi nguyên tử vào /tmp/worker-health.json</div><div class="lz-nsub">Ghi tệp tạm rồi <code>fs.renameSync()</code> trên <strong>tmpfs</strong> (lưu trên RAM, không mòn đĩa SSD, chạy tốt với <code>read_only: true</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đầu dò Compose kiểm độ mới &amp; trạng thái Redis</div><div class="lz-nsub">Mỗi 10 giây Docker chạy <code>node -e</code>: yêu cầu <code>redisOk === true</code> và <code>ageMs &lt; ngưỡng</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Treo event loop hoặc mất Redis → unhealthy (exit 1)</div><div class="lz-nsub">Chặn event loop sinh <code>STALE_HEARTBEAT</code>; mất Redis sinh <code>REDIS_PING_FAILED</code> — hiện rõ trong <code>docker compose ps</code>, nhưng lưu ý Compose <strong>không</strong> tự khởi động lại container <code>unhealthy</code>.</div></div></div>
</div>

<p><strong>Chạy thử Demo 3 trên máy bạn</strong> (lưu thành <code>03-healthcheck-khong-cong-http.mjs</code> cạnh <code>redis-tam.mjs</code> và <code>worker-dich-vu.mjs</code>; cần <code>redis-server</code> cài sẵn để bước <code>[3]</code> tắt được Redis). Script bật <code>worker-dich-vu.mjs</code> với <code>HEALTH_FILE</code> rồi chạy đúng logic healthcheck của Compose qua ba trạng thái thật: chạy bình thường, treo event loop đồng bộ (vòng lặp <code>950ms</code>) và tắt đột ngột Redis:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-8-2-docker/03-healthcheck-khong-cong-http.mjs</span>
<span class="tok-comment">// Demo 3: Healthcheck cho container Worker không mở cổng HTTP bằng tệp heartbeat JSON + Redis PING.</span>
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Queue } from 'bullmq';
import { batRedisTam } from './redis-tam.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const workerScript = path.join(__dirname, 'worker-dich-vu.mjs');
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

<span class="tok-comment">// Đúng logic kiểm tra chạy bên trong &#96;healthcheck.test&#96; của Docker Compose</span>
function probeWorkerHealth(filePath, maxAgeMs = 450) {
  try {
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const ageMs = Date.now() - data.ts;
    if (!data.redisOk) {
      return { healthy: false, exitCode: 1, reason: 'REDIS_PING_FAILED', ageMs, redisOk: false };
    }
    if (ageMs &gt; maxAgeMs) {
      return { healthy: false, exitCode: 1, reason: &#96;STALE_HEARTBEAT (&#36;{ageMs}ms &gt; &#36;{maxAgeMs}ms)&#96;, ageMs, redisOk: true };
    }
    return { healthy: true, exitCode: 0, reason: 'OK', ageMs, redisOk: true, activeCount: data.activeCount };
  } catch (err) {
    return { healthy: false, exitCode: 1, reason: &#96;NO_HEALTH_FILE (&#36;{err.code})&#96;, ageMs: -1, redisOk: false };
  }
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'labflow-hc-'));
const healthFile = path.join(tmpDir, 'worker-health.json');
const redis = await batRedisTam(18647);
const queueName = 'labflow-health-probe';
const queue = new Queue(queueName, { prefix: 'labflow', connection: { host: '127.0.0.1', port: redis.port } });

let workerProc = null;
try {
  workerProc = spawn(process.execPath, [workerScript], {
    env: {
      ...process.env, REDIS_HOST: '127.0.0.1', REDIS_PORT: String(redis.port),
      QUEUE_NAME: queueName, WORKER_REPLICA: 'worker-media-1',
      WORKER_CONCURRENCY: '1', HEALTH_FILE: healthFile, HEALTH_INTERVAL_MS: '150',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  await new Promise((resolve, reject) =&gt; {
    workerProc.stdout.on('data', (c) =&gt; { if (c.toString().includes('READY ')) resolve(); });
    workerProc.once('exit', (code) =&gt; reject(new Error(&#96;exited code=&#36;{code}&#96;)));
  });

  await queue.add('resize-avatar', { bookingId: 'BK-H1', workMs: 120 });
  await sleep(60);
  const s1 = probeWorkerHealth(healthFile, 450);
  console.log(&#96;[1] Binh thuong       -&gt; exit=&#36;{s1.exitCode} healthy=&#36;{s1.healthy} age=&#36;{s1.ageMs}ms redisOk=&#36;{s1.redisOk} active=&#36;{s1.activeCount}&#96;);

  await sleep(180);
  await queue.add('bad-sync-parse', { bookingId: 'BK-H2', kind: 'block-loop', blockMs: 950 });
  await sleep(700);
  const s2 = probeWorkerHealth(healthFile, 450);
  console.log(&#96;[2] Event loop treo   -&gt; pidAlive=&#36;{workerProc.exitCode === null} | exit=&#36;{s2.exitCode} healthy=&#36;{s2.healthy} reason=&#36;{s2.reason}&#96;);

  await sleep(500);
  const s2Recover = probeWorkerHealth(healthFile, 450);
  console.log(&#96;[2b] Sau khi het treo -&gt; exit=&#36;{s2Recover.exitCode} healthy=&#36;{s2Recover.healthy} age=&#36;{s2Recover.ageMs}ms redisOk=&#36;{s2Recover.redisOk}&#96;);

  await queue.close();
  await redis.tat();
  await sleep(450);
  const s3 = probeWorkerHealth(healthFile, 450);
  console.log(&#96;[3] Mat ket noi Redis -&gt; pidAlive=&#36;{workerProc.exitCode === null} | exit=&#36;{s3.exitCode} healthy=&#36;{s3.healthy} reason=&#36;{s3.reason}&#96;);
} finally {
  if (workerProc &amp;&amp; workerProc.exitCode === null) {
    workerProc.kill('SIGKILL');
    await new Promise((r) =&gt; workerProc.once('exit', r));
  }
  try { await queue.close(); } catch {}
  await redis.tat();
  fs.rmSync(tmpDir, { recursive: true, force: true });
}</code></pre>

<p>Output đo thật trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — một lần chạy):</p>

<div class="out">[1] Binh thuong       -&gt; exit=0 healthy=true age=66ms redisOk=true active=0
[2] Event loop treo   -&gt; pidAlive=true | exit=1 healthy=false reason=STALE_HEARTBEAT (798ms &gt; 450ms)
[2b] Sau khi het treo -&gt; exit=0 healthy=true age=99ms redisOk=true
[3] Mat ket noi Redis -&gt; pidAlive=true | exit=1 healthy=false reason=REDIS_PING_FAILED</div>

<p>Hãy đọc kỹ hai dòng <code>[2]</code> và <code>[3]</code>: ở cả hai lỗi, <code>pidAlive=true</code> — tiến trình Node vẫn nằm nguyên trong RAM! Thế nhưng đầu dò không mở cổng của chúng ta vẫn lập tức trả <code>exit=1</code> kèm đúng nguyên nhân gốc (<code>STALE_HEARTBEAT</code> khi event loop đóng băng và <code>REDIS_PING_FAILED</code> khi mất Redis).</p>

<div class="callout warn"><p><strong>Quan trọng — Docker và Docker Compose KHÔNG tự khởi động lại container <code>unhealthy</code>!</strong> Một <code>healthcheck</code> chỉ đổi nhãn trạng thái container thành <code>unhealthy</code> (hiện trong <code>docker compose ps</code> và sự kiện Docker) cùng làm chốt cho <code>depends_on: condition: service_healthy</code>. Chính sách <code>restart: unless-stopped</code> chỉ phản ứng khi tiến trình chính của container thực sự <strong>thoát</strong>. Vì vậy healthcheck không tự chữa bệnh — để biến cảnh báo <code>unhealthy</code> thành phục hồi thật, hãy chọn một (hoặc kết hợp): (1) nối trạng thái <code>unhealthy</code> vào hệ thống cảnh báo để đội vận hành hay script can thiệp; (2) chạy thêm dịch vụ giám sát như <code>autoheal</code> (tự restart các container gắn nhãn cho phép); hoặc (3) để chính vòng lặp nhịp tim của worker gọi <code>process.exit(1)</code> sau N lần ping Redis thất bại liên tiếp để <code>restart: unless-stopped</code> tự bật lại container (lưu ý: tự thoát xử lý tốt lỗi đứt Redis/treo bất đồng bộ, còn khi event loop treo đồng bộ hoàn toàn thì vẫn cần cảnh báo ngoài hoặc <code>autoheal</code>).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết <code>test: ["CMD", "pgrep", "node"]</code> hoặc <code>kill -0 1</code> làm healthcheck cho worker.</strong> Như Demo 3 vừa chứng minh, cả khi event loop treo cứng lẫn khi mất kết nối Redis thì <code>pidAlive</code> vẫn là <code>true</code>. Lệnh chỉ kiểm tra "tiến trình còn tồn tại không" sẽ báo <code>(healthy)</code> mãi mãi trong khi hàng đợi phình chạm trần. Luôn kiểm tra <em>nhịp sống event loop + khả năng chạm tới Redis</em>, tuyệt đối không chỉ kiểm sự tồn tại của PID.</p></div>

<h3>5. Chạy trên một VPS nhỏ: bài học thật từ cuongthai.com</h3>
<p>Mọi nguyên tắc trong bài này nhân đôi tầm quan trọng khi bạn tự vận hành cả hệ thống — frontend, API, worker, PostgreSQL và Redis — trên đúng một VPS có RAM và ổ đĩa hữu hạn.</p>

<div class="note-ct">
  <p><strong>Kiến trúc thật &amp; 4 sự cố thật của cuongthai.com:</strong> cuongthai.com chạy Cloudflare → Nginx → Docker Compose trên <strong>một VPS 6 GB RAM</strong> (Next.js + Express/TypeScript + PostgreSQL/Prisma + Redis, ảnh/video lưu trên Cloudflare R2). Bốn sự cố thật đã xảy ra định hình trực tiếp cách chạy BullMQ worker trong Docker Compose:</p>
  <ul>
    <li><strong>Không bao giờ build ảnh Docker trên VPS:</strong> Việc build ảnh trực tiếp trên VPS 6 GB từng bị Linux giết vì hết RAM (<code>exit 137</code>) khi build song song, và cache build từng phình tới <strong>7,6 GB</strong> trên chính ổ đĩa chứa PostgreSQL (và ngày <code>18/08/2026</code> một lần deploy chết giữa chừng vì <code>no space left on device</code> khi đĩa trống tụt còn <code>1,8 GB</code>). Cách giải quyết: build ảnh ở máy nhà (12 nhân / 31 GB RAM), đẩy lên registry, còn VPS chỉ kéo ảnh về và tráo container.</li>
    <li><strong>Vòng lặp chết vì dựng nhầm Dockerfile (<code>18/08/2026</code>):</strong> Một bản ảnh backend bị dựng bằng nhầm Dockerfile (nền Alpine/musl trong khi engine Prisma là bản glibc). Build xanh, đẩy ảnh xanh, tráo container xanh — rồi backend rơi vào vòng lặp khởi động lại vô tận, <strong>API chết 502 khoảng bảy phút</strong>. <em>Bài học cho worker:</em> vì worker không nhận lưu lượng HTTP, một ảnh worker lỗi có thể âm thầm khởi động lại hàng giờ liền nếu bạn không có chốt kiểm (smoke test) chạy thử container trước khi đẩy và cảnh báo khi <code>workersConnected === 0</code> (Bài 8.1) hoặc container <code>unhealthy</code>!</li>
    <li><strong>Deploy chạy chồng nhau (<code>06/07/2026</code>):</strong> Hai quy trình deploy cùng chạy lúc tạo lại container backend → container chết <code>Exited (137)</code> kèm container mồ côi. <em>Bài học cho worker:</em> tuần tự hoá mọi lượt deploy Compose qua một script duy nhất có khoá, tuyệt đối không chạy hai lệnh <code>docker compose up -d</code> cùng lúc trên cùng một VPS.</li>
    <li><strong>Máy dev dùng nhầm khoá production (<code>10/10/2026</code>):</strong> Chạy dev/test trên máy cá nhân với khoá R2/email production để lại 98 tệp rác trên bucket thật và gửi email báo cáo thật ra ngoài. <em>Bài học cho worker:</em> nếu tệp <code>compose.override.yaml</code> hay <code>.env</code> trên laptop của bạn vô tình trỏ <code>REDIS_HOST</code> vào Redis production, worker chạy cục bộ sẽ âm thầm <strong>cướp job thật của người dùng</strong> và xử lý bằng đoạn code còn dang dở! Hãy giữ Redis production trong mạng Docker nội bộ không mở cổng máy chủ và tách biệt mật khẩu hoàn toàn.</li>
  </ul>
</div>

<h3>6. Tình huống "Nếu… thì sao?" và góc nhìn kẻ xấu với worker Compose</h3>
<p><strong>Ba tình huống "Nếu… thì sao?" cần diễn tập trước khi lên production:</strong></p>
<ul>
  <li><strong>Nếu bạn chạy <code>--scale worker-email=5</code> với <code>concurrency: 10</code> trong khi PostgreSQL có <code>max_connections = 100</code> thì sao?</strong> Nếu mỗi container mở bể kết nối Prisma mặc định, 5 replica worker + API + công cụ quản trị sẽ nhanh chóng vắt cạn kết nối Postgres và văng lỗi timeout <code>P2024</code>. <em>Cách phòng:</em> luôn đặt rõ <code>connection_limit</code> trong <code>DATABASE_URL</code> cho từng service và tính trước <code>tổng(replicas × pool) &lt; 0,8 × max_connections</code> trước khi scale.</li>
  <li><strong>Nếu <code>worker-media</code> tải ảnh vào <code>/tmp</code> nhưng quên xoá khi gặp lỗi thì sao?</strong> Ngay cả khi bật <code>read_only: true</code>, nếu <code>/tmp</code> không được giới hạn dung lượng hoặc không dọn trong khối <code>finally</code>, hoặc là vùng <code>tmpfs</code> đầy cứng (<code>ENOSPC</code> làm hỏng toàn bộ job sau đó), hoặc tầng ghi không giới hạn làm đầy đĩa gốc VPS khiến PostgreSQL sập theo. <em>Cách phòng:</em> luôn xoá tệp tạm trong <code>try/finally</code>, giới hạn <code>tmpfs: ["/tmp:size=128m"]</code> và bật xoay vòng log Compose (<code>max-size: "10m", max-file: "3"</code> — xem <a href="/courses/docker/learn?lessonSlug=dk-11-3-log">Docker 11.3</a>).</li>
  <li><strong>Nếu ai đó gõ <code>docker compose down -v</code> lúc đang gỡ lỗi một worker bị kẹt thì sao?</strong> Cờ <code>-v</code> xoá sạch <strong>mọi volume có tên</strong> — thổi bay cả <code>redis-queue-data</code> (toàn bộ job đang chờ/hẹn giờ!) lẫn <code>pg-data</code> (cả cơ sở dữ liệu!). <em>Cách phòng:</em> chỉ dựng lại đúng service worker cần sửa bằng <code>docker compose up -d --no-deps --force-recreate worker-email</code>.</li>
</ul>

<p><strong>Góc nhìn kẻ xấu (3 rủi ro bảo mật thật + cách phòng thủ):</strong></p>
<ol>
  <li><strong>Phơi cổng Redis xuyên qua tường lửa máy chủ:</strong> Khai báo <code>ports: ["6379:6379"]</code> gắn lên <code>0.0.0.0:6379</code> và Docker tự chèn luật <code>iptables</code> đi vòng qua chặn mặc định của <code>ufw</code> (xem <a href="/courses/docker/learn?lessonSlug=dk-8-2-cong-bo-cong">Docker 8.2</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-3-cong-mo-ra-internet">Deploy VPS 12.3</a>). Kẻ xấu chạm tới Redis có thể bơm job giả mạo hoặc gắn một worker lậu để hút sạch email/dữ liệu cá nhân trong payload. <em>Cách phòng:</em> không bao giờ mở cổng <code>6379</code> trong Compose production; giữ <code>redis-queue</code> chặt trong mạng <code>labflow-internal</code> kèm <code>REDIS_PASSWORD</code> mạnh.</li>
  <li><strong>Thoát container / đánh cắp bí mật qua lỗ hổng thư viện xử lý ảnh/PDF:</strong> Nếu kẻ xấu tải lên một tệp ảnh hoặc PDF chế riêng kích hoạt lỗ hổng trong Sharp/ImageMagick bên trong <code>worker-media</code> khi container đang chạy quyền <code>root</code> và ghi được lên đĩa, kẻ xấu có quyền root trong container. <em>Cách phòng:</em> <code>USER node</code>, <code>read_only: true</code>, <code>cap_drop: ["ALL"]</code>, <code>security_opt: ["no-new-privileges:true"]</code> và <strong>tuyệt đối không</strong> gắn <code>/var/run/docker.sock</code> vào bất kỳ container worker nào!</li>
  <li><strong>Tấn công bom nén (zip-bomb) gây OOM &amp; làm ngập log tràn đĩa:</strong> Kẻ xấu gửi một tệp nén siêu nhỏ nhưng bung ra hàng gigabyte trong RAM, hoặc cố tình gây ngoại lệ có stack trace khổng lồ ở mỗi lượt retry, kéo theo vòng lặp chết <code>exit 137</code> hoặc đầy ổ đĩa. <em>Cách phòng:</em> kiểm tra kích thước/độ phân giải ngay tại <code>api</code> trước khi đẩy vào hàng đợi, cô lập việc nặng trong <code>worker-media</code> có <code>mem_limit</code> chặt, và bật xoay log <code>json-file</code> cho mọi service.</li>
</ol>

<h3>7. Ở công ty làm thế nào (và bản đồ trỏ sang khoá Docker)</h3>
<p>Ở các đội backend chạy Docker Compose thật (startup, dự án OJT ở FPT Software, và các sản phẩm tự vận hành trên một VPS), năm thói quen giúp tránh phần lớn sự cố vận hành worker:</p>
<ol>
  <li><strong>Gắn thẻ ảnh bất biến theo commit SHA, không bao giờ dùng <code>:latest</code>:</strong> Cả <code>api</code> lẫn <code>worker-*</code> đều kéo đúng <code>ghcr.io/org/app:sha-&lt;commit&gt;</code> để khi cần lùi bản chỉ cần đổi một biến môi trường <code>APP_TAG</code> rồi chạy <code>docker compose up -d</code>.</li>
  <li><strong>Tách hai tệp Compose (<code>compose.yaml</code> + <code>compose.prod.yaml</code>):</strong> Bản dev mở cổng <code>127.0.0.1</code> và kèm Mailpit; bản prod gỡ bỏ cổng host của Redis/worker, áp trần RAM, xoay log và <code>restart: unless-stopped</code> (xem <a href="/courses/docker/learn?lessonSlug=dk-9-5-nhieu-file">Docker 9.5</a>).</li>
  <li><strong>Bộ lệnh vận hành Compose hằng ngày (bảng lệnh CLI minh hoạ — chạy trên máy có Docker Compose v2):</strong></li>
</ol>

<pre><code class="language-bash"><span class="tok-comment"># 1. Tăng worker-email lên 3 replica mà không động vào api hay redis</span>
docker compose up -d --scale worker-email=3 --no-recreate

<span class="tok-comment"># 2. Khởi động lại CHỈ riêng worker-email sau khi đổi cấu hình (tuyệt đối không down -v!)</span>
docker compose up -d --no-deps --force-recreate worker-email

<span class="tok-comment"># 3. Xem trạng thái sức khoẻ container (healthy / unhealthy / starting)</span>
docker compose ps

<span class="tok-comment"># 4. Kiểm tra xem worker thoát êm (0) hay bị SIGKILL/OOMKilled (137)</span>
docker inspect --format '{{.Name}} status={{.State.Status}} exit={{.State.ExitCode}} oom={{.State.OOMKilled}}' &#36;(docker compose ps -a -q worker-email)

<span class="tok-comment"># 5. Xem log trực tiếp của mọi replica worker-email có gắn nhãn từng container</span>
docker compose logs -f --tail=50 worker-email</code></pre>

<ol start="4">
  <li><strong>Checklist review PR cho mọi service worker mới trong Compose:</strong> (a) Đã dùng <code>CMD</code> dạng mảng JSON exec + <code>init: true</code> chưa? (b) <code>stop_grace_period</code> đã lớn hơn job lâu nhất + 10s chưa? (c) Đã bật <code>USER node</code> + <code>mem_limit</code> + xoay log chưa? (d) Đã bỏ <code>container_name</code> và cổng host <code>ports</code> chưa? (e) Nếu container ăn <code>SIGKILL</code> giữa lúc job đang chạy dở thì sao (kiểm tra tính idempotent từ <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Bài 3.2</a>)?</li>
  <li><strong>Bản đồ trỏ sâu sang khoá Docker &amp; Deploy VPS (khi bạn muốn hiểu tận gốc cơ chế container phía sau từng dòng Compose):</strong></li>
</ol>

<table>
  <thead>
    <tr>
      <th>Chủ đề trong bài này</th>
      <th>Đào sâu ở khoá Docker / Deploy VPS / Node.js</th>
      <th>Bạn sẽ làm chủ được gì ở đó</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>PID 1 &amp; chuyển tiếp <code>SIGTERM</code></td>
      <td><a href="/courses/docker/learn?lessonSlug=dk-1-3-vong-doi">Docker 1.3 — Vòng đời container &amp; PID 1</a> · <a href="/courses/nodejs/learn?lessonSlug=nodejs-17-3-pid-1-tat-em">Node.js 17.3 — PID 1 &amp; tắt êm</a> · <a href="/courses/deploy-vps/learn?lessonSlug=deploy-3-2-tat-tu-te">Deploy VPS 3.2 — Tắt tử tế</a></td>
      <td>Vì sao PID 1 hành xử đặc biệt trong hạt nhân Linux và tín hiệu lan truyền thế nào</td>
    </tr>
    <tr>
      <td>Dockerfile nhiều tầng, glibc vs musl, non-root</td>
      <td><a href="/courses/docker/learn?lessonSlug=dk-6-1-multi-stage">Docker 6.1</a> · <a href="/courses/docker/learn?lessonSlug=dk-6-2-chon-anh-nen">Docker 6.2</a> · <a href="/courses/docker/learn?lessonSlug=dk-6-4-chay-an-toan">Docker 6.4</a></td>
      <td>Thu gọn ảnh, tránh bẫy Alpine/Prisma musl và gia cố bảo mật container</td>
    </tr>
    <tr>
      <td><code>depends_on</code>, healthcheck &amp; tách file dev/prod</td>
      <td><a href="/courses/docker/learn?lessonSlug=dk-9-3-thu-tu-khoi-dong">Docker 9.3</a> · <a href="/courses/docker/learn?lessonSlug=dk-9-5-nhieu-file">Docker 9.5</a> · <a href="/courses/docker/learn?lessonSlug=dk-10-3-api-migration">Docker 10.3</a></td>
      <td>Lắp ráp cả stack Compose với Postgres, Redis, API, worker và migration</td>
    </tr>
    <tr>
      <td>Giới hạn RAM (<code>exit 137</code>), restart &amp; xoay log</td>
      <td><a href="/courses/docker/learn?lessonSlug=dk-11-1-restart">Docker 11.1</a> · <a href="/courses/docker/learn?lessonSlug=dk-11-2-han-muc-137">Docker 11.2</a> · <a href="/courses/docker/learn?lessonSlug=dk-11-3-log">Docker 11.3</a></td>
      <td>Chặn chết OOM và chống đầy ổ đĩa trên Compose production</td>
    </tr>
    <tr>
      <td>Cổng, vòng tường lửa &amp; Compose trên 1 VPS</td>
      <td><a href="/courses/docker/learn?lessonSlug=dk-8-2-cong-bo-cong">Docker 8.2</a> · <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-1-compose-tren-vps">Deploy VPS 13.1</a></td>
      <td>Giữ Redis kín trong mạng nội bộ và vận hành Compose mượt trên VPS</td>
    </tr>
  </tbody>
</table>

<p>Và ngay trong <em>chính khoá này</em>, chúng ta sẽ đi tiếp sang hai bài nối liền: <a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Bài 8.3 (Mở rộng worker và Redis)</a> mổ xẻ dung lượng RAM Redis và <code>maxmemory-policy noeviction</code>, còn <a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Bài 8.4 (Deploy mà không mất job)</a> xử lý cập nhật cuốn chiếu và đổi cấu trúc dữ liệu (schema) job an toàn.</p>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / OJT] Vì sao nên tách BullMQ worker ra thành một service Docker Compose riêng thay vì khởi tạo <code>new Worker()</code> ngay trong container Express <code>api</code>?</strong>
    <br><em>Câu trả lời mẫu:</em> Tách riêng giúp cô lập CPU, RAM và event loop của Node.js (một job nén ảnh nặng hay OOM kill ở worker sẽ không kéo sập trang đăng nhập HTTP), cho phép mở rộng API và worker độc lập (ví dụ 1 API + 4 worker email), và tránh việc khởi động lại API làm cắt ngang các job chạy nền dài.
    <br><em>Câu hỏi đào sâu "vì sao?":</em> "Tách thành hai service riêng vậy có phải dựng và bảo trì hai Docker image riêng không?" → Không! Dựng một ảnh bất biến duy nhất chứa cả hai tệp đầu vào rồi chỉ ghi đè <code>command</code> và biến môi trường trong Compose, giúp tránh lệch phiên bản schema/payload giữa producer và worker.
    <br><em>Lỗi hay gặp:</em> Trả lời rằng "Docker không cho phép chạy chung Express và BullMQ trong một container". Về kỹ thuật chạy chung vẫn được — ta tách để cô lập lỗi và co giãn độc lập, không phải vì Docker cấm.</li>
  <li><strong>[Junior · 1–2 năm] Bạn đã gắn <code>process.on('SIGTERM', () =&gt; worker.close())</code>, nhưng mỗi lần chạy <code>docker compose up -d</code> các job 25 giây vẫn bị cắt ngang và nổ sự kiện <code>stalled</code>. Nêu hai nguyên nhân phổ biến nhất phía Docker.</strong>
    <br><em>Câu trả lời mẫu:</em> (1) Một tiến trình vỏ hoặc wrapper đứng giữa làm PID 1 (như <code>CMD npm run worker</code> hoặc <code>sh -c "migrate &amp;&amp; node ..."</code>) không chuyển tiếp <code>SIGTERM</code>, hoặc PID 1 chưa gắn handler nên hạt nhân Linux bỏ qua <code>SIGTERM</code> — sửa bằng dạng mảng JSON exec <code>CMD ["node", "dist/worker.js"]</code> kèm <code>init: true</code>; (2) <code>stop_grace_period</code> mặc định của Docker chỉ có <strong>10 giây</strong> nên Docker tung <code>SIGKILL</code> trước khi job 25 giây kịp xong — sửa bằng cách nâng <code>stop_grace_period</code> lớn hơn <code>maxJobDuration + biên</code> (ví dụ <code>45s</code>).
    <br><em>Câu hỏi đào sâu "vì sao?":</em> "Vậy sao không đặt luôn <code>stop_grace_period: 3600s</code> cho khỏi bị giết bao giờ?" → Nếu một job bị treo mãi trên socket chết mà không có timeout, cả lượt deploy sẽ đứng hình suốt một tiếng! Luôn kết hợp <code>stop_grace_period</code> hợp lý với timeout / <code>AbortSignal</code> trên từng job và giữ mỗi job đủ ngắn.
    <br><em>Lỗi hay gặp:</em> Chỉ đổ lỗi cho <code>lockDuration</code> của BullMQ mà quên kiểm tra thời hạn 10 giây mặc định của Docker hoặc đường truyền tín hiệu PID 1.</li>
  <li><strong>[Mid · 2–3 năm] Worker BullMQ của bạn không mở cổng HTTP nào. Làm sao thiết kế <code>healthcheck</code> trong Docker Compose bắt được cả event loop bị đóng băng lẫn kết nối Redis bị đứt?</strong>
    <br><em>Câu trả lời mẫu:</em> Chạy một timer định kỳ trên chính event loop của worker để gọi <code>(await worker.client).ping()</code> và ghi nguyên tử <code>{ ts, redisOk }</code> ra tệp nằm trên <code>tmpfs</code> như <code>/tmp/worker-health.json</code>; lệnh <code>healthcheck</code> của Compose kiểm tra <code>redisOk === true</code> và <code>Date.now() - ts &lt; ngưỡng</code>. (Hoặc mở một endpoint <code>/healthz</code> chỉ-nội-bộ không gắn <code>ports:</code> ra máy chủ.)
    <br><em>Câu hỏi đào sâu "vì sao?":</em> "Sao không chạy thẳng <code>redis-cli ping</code> trong <code>healthcheck</code> của worker cho gọn?" → Vì <code>redis-cli</code> là một tiến trình phụ chạy rời bên ngoài; nó chỉ chứng minh Redis đang sống chứ <em>không</em> chứng minh được event loop của Node worker không bị treo hay kết nối Redis của chính worker còn sống!
    <br><em>Lỗi hay gặp:</em> Dùng <code>pgrep node</code> hoặc <code>kill -0 1</code>, những lệnh vẫn trả mã <code>0</code> kể cả khi event loop đóng băng hoặc Redis đã sập.</li>
  <li><strong>[Senior · 3+ năm] Một đồng đội muốn chạy <code>docker compose up -d --scale worker-media=10</code> trên một VPS 6 GB đang chạy chung PostgreSQL và Redis. Bạn phải kiểm tra năm giới hạn nào trước khi bấm Enter?</strong>
    <br><em>Câu trả lời mẫu:</em> (1) Tổng RAM (<code>10 × mem_limit</code> + API + Postgres + Redis so với 6 GB RAM máy chủ — tránh OOM <code>exit 137</code>); (2) Trần <code>max_connections</code> của PostgreSQL so với <code>10 × Prisma connection_limit + API pool</code>; (3) Số nhân CPU và đĩa I/O (10 container Sharp/FFmpeg trên 2–4 vCPU sẽ tranh chấp nhau thay vì nhanh hơn); (4) Giới hạn tần suất (rate limit) của dịch vụ bên thứ ba (SMTP/API trả 429); (5) Cấu hình Compose không đặt <code>container_name</code> hay cổng host <code>ports</code> gây đụng độ.
    <br><em>Câu hỏi đào sâu "vì sao?":</em> "Khi nào nên tăng <code>concurrency</code> trong 2 replica thay vì scale lên 10 replica?" → Khi job thiên về chờ I/O (mạng/SMTP) và CPU còn thấp — tăng <code>concurrency</code> tránh nhân bội phần RAM nền của V8 và bể kết nối CSDL ra 10 container. Chỉ tăng số replica khi job nặng CPU hoặc cần tận dụng nhiều nhân và cô lập lỗi.
    <br><em>Lỗi hay gặp:</em> Mặc định nghĩ rằng càng nhiều replica thì thông lượng càng tăng tuyến tính mà không tính tới bể kết nối CSDL, RAM hay số nhân CPU.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Kiểm chứng mở rộng ngang theo cơ chế kéo việc:</strong> Trong một thư mục, chạy <code>npm init -y &amp;&amp; npm i bullmq</code> rồi lưu <code>redis-tam.mjs</code>, <code>worker-dich-vu.mjs</code> và <code>01-mo-phong-scale-compose.mjs</code> cạnh nhau. Chạy <code>node 01-mo-phong-scale-compose.mjs</code> (nếu máy bạn chưa cài <code>redis-server</code>, bật Redis bằng Docker <code>docker run --rm -p 127.0.0.1:6379:6379 redis:7.4-alpine</code> rồi chạy <code>REDIS_PORT=6379 node 01-mo-phong-scale-compose.mjs</code>). Đổi số replica ở Pha 2 từ <code>3</code> lên <code>4</code> (giữ <code>concurrency=2</code>) rồi so sánh tổng thời gian, <code>workersConnected</code> và phân bố job theo từng replica.</li>
    <li><strong>Làm hỏng rồi sửa cơ chế tắt êm:</strong> Lưu <code>02-mo-phong-tat-em-docker.mjs</code> vào cùng thư mục và chạy <code>node 02-mo-phong-tat-em-docker.mjs</code> (hoặc kèm <code>REDIS_PORT=6379</code> với Docker Redis) để đối chiếu Kịch bản A, B, C. Sau đó sửa thời gian ân hạn ở Kịch bản B từ <code>dockerComposeStop(wOld, 350)</code> thành <code>1200</code> ms và kiểm chứng <code>killedByDocker</code> đổi từ <code>true</code> sang <code>false</code>, đồng thời <code>stalledEvents</code> giảm từ <code>1</code> về <code>0</code>.</li>
    <li><strong>Kích hoạt và bắt sống worker unhealthy:</strong> Lưu <code>03-healthcheck-khong-cong-http.mjs</code> vào cùng thư mục và chạy <code>node 03-healthcheck-khong-cong-http.mjs</code> (cần <code>redis-server</code> cài sẵn để bước <code>[3]</code> tắt được Redis). Tiếp theo siết ngưỡng <code>probeWorkerHealth(healthFile, 450)</code> xuống <code>200</code> ms trong khi nâng <code>HEALTH_INTERVAL_MS</code> lên <code>300</code> ms để tận mắt thấy vì sao đặt ngưỡng kiểm tra ngắn hơn chu kỳ ghi nhịp tim sẽ gây báo động giả <code>STALE_HEARTBEAT</code>.</li>
    <li><strong>Áp dụng vào LabFlow Notify (Docker Compose trên máy bạn):</strong> Nếu máy bạn đã cài Docker, hãy chép mẫu <code>compose.yaml</code> ở Mục 1 vào dự án LabFlow, bỏ <code>container_name</code> và cổng host <code>ports</code> ở <code>worker-email</code>, chạy <code>docker compose up -d --scale worker-email=2</code>, chờ <code>docker compose ps</code> báo cả hai <code>(healthy)</code>, sau đó chạy <code>docker compose stop worker-email</code> và kiểm tra bằng <code>docker inspect --format '{{.Name}} exit={{.State.ExitCode}} oom={{.State.OOMKilled}}' &#36;(docker compose ps -a -q worker-email)</code> để xác nhận mọi replica đều có <code>exit=0</code> và <code>oom=false</code> (nếu bạn tự thêm dòng log tắt êm quanh <code>await worker.close()</code> trong <code>dist/worker.js</code>, kiểm tra thêm trong <code>docker compose logs worker-email</code>).</li>
  </ol>
  <p><strong>Đạt khi:</strong> Demo 1 in <code>trung=0</code> với tải chia đều qua các replica; Demo 2 Kịch bản C in <code>killedByDocker=false exitCode=0</code> và <code>stalledEvents=0</code>; Demo 3 bắt được cả <code>STALE_HEARTBEAT</code> lẫn <code>REDIS_PING_FAILED</code> với <code>exit=1</code> dù <code>pidAlive=true</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Dedicated worker service (dịch vụ worker riêng)</span><span class="v">Service Docker Compose tách biệt chỉ chạy BullMQ worker, không chung container với HTTP API để mở rộng và cô lập lỗi độc lập.</span></div>
  <div class="kv"><span class="k">One image, multiple commands (một ảnh, nhiều lệnh)</span><span class="v">Đóng gói chung mã nguồn API và worker vào một Docker image bất biến duy nhất, chỉ ghi đè <code>command</code> và biến môi trường ở từng service Compose.</span></div>
  <div class="kv"><span class="k">PID 1 &amp; <code>init: true</code> (tiến trình gốc số 1)</span><span class="v">Tiến trình đầu tiên trong container nhận <code>SIGTERM</code> từ Docker; bật <code>init: true</code> chạy <code>tini</code> để chuyển tiếp tín hiệu chuẩn và dọn tiến trình xác sống (zombie).</span></div>
  <div class="kv"><span class="k">JSON exec form (dạng mảng thực thi <code>CMD ["node", ...]</code>)</span><span class="v">Cú pháp Dockerfile khởi chạy thẳng Node mà không qua lớp vỏ shell hay tiến trình trung gian (như <code>npm run</code> hay <code>sh -c "a &amp;&amp; b"</code>) có thể chặn <code>SIGTERM</code>.</span></div>
  <div class="kv"><span class="k"><code>stop_grace_period</code> (thời gian ân hạn khi dừng)</span><span class="v">Thời gian Docker chờ sau khi gửi <code>SIGTERM</code> trước khi tung <code>SIGKILL</code> (mặc định 10s); phải dài hơn job lâu nhất cộng biên dọn dẹp.</span></div>
  <div class="kv"><span class="k">Exit code 137 (mã thoát <code>SIGKILL</code> / OOM)</span><span class="v">Mã thoát container (128 + 9) xảy ra khi vượt quá <code>stop_grace_period</code> hoặc chạm trần <code>mem_limit</code> bị OOM killer giết.</span></div>
  <div class="kv"><span class="k">Heartbeat file probe (đầu dò tệp nhịp tim)</span><span class="v">Mẫu healthcheck không cần cổng HTTP: event loop worker định kỳ ping Redis rồi ghi nguyên tử dấu thời gian JSON lên <code>tmpfs</code>.</span></div>
  <div class="kv"><span class="k">YAML anchor (mỏ neo cấu hình <code>x-worker-base</code>)</span><span class="v">Khối cấu hình dùng chung trong Compose được gộp vào nhiều service worker (<code>&lt;&lt;: *worker-base</code>) để tránh lặp lại mạng, bảo mật và log.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Không chạy <code>new Worker()</code> chung trong container Express <code>api</code> trên production: dựng <strong>một Docker image bất biến</strong> rồi tách thành các service <code>api</code>, <code>worker-email</code> và <code>worker-media</code> trong Docker Compose.</li>
  <li>BullMQ worker kéo việc chủ động nên không cần load balancer: bỏ <code>container_name</code> và cổng host <code>ports</code> để chạy mượt <code>docker compose up -d --scale worker-email=3</code> hoặc <code>deploy.replicas</code>, và luôn tính trần RAM + kết nối Postgres/Redis trước khi scale.</li>
  <li>Tắt êm trong Docker cần đủ <strong>cả ba mảnh ghép</strong>: <code>CMD ["node", "dist/worker.js"]</code> dạng mảng JSON exec, <code>init: true</code>, và <code>stop_grace_period &gt; maxJobDuration + biên</code> khớp với <code>worker.close()</code>.</li>
  <li>Với worker không mở cổng HTTP, hãy dùng tệp nhịp tim trên event loop (<code>client.ping()</code> + đổi tên nguyên tử trên <code>tmpfs</code>) thay vì <code>pgrep node</code> — và nhớ Docker Compose <em>không</em> tự restart container <code>unhealthy</code>, nên phải ghép thêm cảnh báo, <code>autoheal</code> hoặc tự <code>process.exit(1)</code> khi Redis hỏng kéo dài.</li>
  <li>Gia cố container worker bằng <code>USER node</code>, <code>read_only: true</code>, giới hạn <code>tmpfs</code>, <code>mem_limit</code>, xoay vòng log và mạng Docker nội bộ (không phơi Redis <code>6379</code> ra ngoài), đồng thời dựng ảnh ngoài VPS nhỏ.</li>
  <li>Tiếp theo: <a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Bài 8.3</a> đi sâu vào mở rộng bộ nhớ Redis và <code>maxmemory-policy noeviction</code>, còn <a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Bài 8.4</a> hướng dẫn deploy không mất job và đánh phiên bản dữ liệu job.</li>
</ul>

<a class="link-card" href="/courses/docker">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">Khoá Docker — Học trọn Container &amp; Docker Compose từ gốc</span><span class="lc-sub">Làm chủ multi-stage build, PID 1, mạng Compose, giới hạn bộ nhớ (exit 137) và xoay vòng log production.</span></span>
</a>
<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ — Đưa lên Production</span><span class="lc-sub">Hướng dẫn chính thức về vòng đời worker, tắt êm bằng worker.close(), lưu bền Redis và chính sách noeviction.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn BullMQ (taskforcesh/bullmq)</span><span class="lc-sub">Đọc thẳng mã nguồn TypeScript của Worker.close(), LockManager và Queue.getWorkersCount().</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức Node.js (tín hiệu tiến trình &amp; fs)</span><span class="lc-sub">Tra cứu sự kiện tín hiệu POSIX (SIGTERM, SIGINT), mã thoát tiến trình và tính nguyên tử của fs.renameSync.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Tra cứu lưu bền AOF, chính sách bộ nhớ noeviction, xác thực mật khẩu và vận hành Redis trong container.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.3 — Scaling workers and Redis|||8.3 — Mở rộng worker và Redis",
      slug: "job-8-3-mo-rong",
      type: "LESSON",
      isFreePreview: true,
      description: "Mở rộng worker an toàn với định luật Little, setGlobalConcurrency và dùng chung kết nối IORedis; giải phẫu bộ nhớ Redis cho BullMQ, chứng minh vì sao bắt buộc maxmemory-policy noeviction và lộ trình mở rộng Redis từ tách nhóm hàng đợi tới Sentinel và Cluster.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.3 · Operating Queues in Production</span>
<h2>Scaling workers without crushing downstream — and scaling Redis without losing a single job</h2>
<p class="lead">When traffic grows tenfold, multiplying worker containers is the easy part; keeping your PostgreSQL connection pool, third-party APIs, and Redis memory alive at the same time is where production outages actually happen. In this lesson, you will size worker fleets with Little's Law, cap fleet-wide load dynamically with BullMQ's <code>setGlobalConcurrency()</code>, slash TCP connection overhead by sharing an <code>IORedis</code> instance, dissect where every kilobyte of BullMQ RAM goes inside Redis, prove live why <code>maxmemory-policy noeviction</code> is non-negotiable, and plan how to scale Redis itself from functional sharding to Sentinel and Cluster hash tags.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Redis 9.2 (maxmemory and the eight eviction policies)</a>: how Redis configures <code>maxmemory</code> and how its eight general eviction algorithms (<code>allkeys-lru</code>, <code>volatile-lru</code>, <code>noeviction</code>, etc.) choose keys to drop. We will not repeat those general Redis foundations here — instead, this lesson focuses exclusively on <strong>scaling BullMQ workers and Redis in production</strong>: fleet sizing with Little's Law and <code>setGlobalConcurrency()</code>, shared <code>IORedis</code> connections, full BullMQ RAM anatomy (including <code>returnvalue</code>, <code>:events</code> stream, and <code>fork()</code> Copy-on-Write), live proof of <code>allkeys-lru</code> queue corruption vs <code>noeviction</code> recovery, and the four-rung Redis scaling ladder.</p></div>
<p>This lesson also builds directly on earlier chapters of this course — worker <code>concurrency</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">Lesson 1.2</a>), <code>removeOnComplete</code> retention (<a href="/courses/background-jobs/learn?lessonSlug=job-1-4-tuy-chon">Lesson 1.4</a>), global concurrency vs rate limiting (<a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Lesson 5.2</a>), and Docker Compose <code>--scale</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-8-2-docker">Lesson 8.2</a>) — taking them from single-service setup to fleet-wide capacity and Redis scaling.</p>

<h3>1. Adding workers the right way: Little's Law, Global Concurrency, and shared Redis connections</h3>
<p>Think of your background-job system as a <strong>regional parcel sorting hub</strong>. Your BullMQ workers are the sorting staff pulling parcels off the conveyor belt. If parcel volume triples during a holiday sale, hiring more sorters (adding worker containers) clears the belt faster — <em>until</em> the loading dock outside (your PostgreSQL connection pool or SMTP provider) runs out of bays. Once the dock jams, adding ten more sorters only creates ten times more traffic jams inside the building.</p>

<h4>How many worker slots do you actually need? (Little's Law)</h4>
<p>Instead of guessing replica counts, use <strong>Little's Law</strong> from queueing theory. In steady state, the minimum number of concurrent execution slots needed to keep up with incoming jobs is:</p>
<pre><code class="language-text">Required Slots &gt;= Arrival Rate (jobs/sec) x Average Job Duration (sec) x Safety Margin (1.5 to 2.0)

Example (LabFlow Notify morning registration peak — illustrative assumptions):
- Peak arrival rate:  40 confirmation emails / second
- Avg SMTP + DB time: 0.25 seconds per job
- Break-even slots:   40 x 0.25 = 10 active slots
- With 1.8x margin:   18 active slots  =&gt; e.g. 3 worker containers x concurrency=6 (or 4 x 5)</code></pre>
<p>Notice the two separate knobs you combine to reach those 18 slots: <strong>in-process <code>concurrency</code></strong> (how many async jobs one Node process runs concurrently) and <strong>replica count</strong> (how many OS processes / containers you run). The rule of thumb stays simple:</p>
<ul>
  <li><strong>I/O-bound jobs</strong> (sending email, calling webhooks, light SQL updates): raise <code>concurrency</code> first (typically <code>5–30</code> per Node process, verified by measuring event-loop lag) before multiplying containers, because each extra container costs base V8 RAM (~50–100 MB) and extra DB/Redis connections.</li>
  <li><strong>CPU-bound jobs</strong> (resizing LabFlow proof photos with Sharp, rendering PDFs, hashing): keep <code>concurrency</code> low (<code>1–2</code> per process, or isolate in a sandboxed processor from <a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">Lesson 1.2</a>) and scale horizontally by adding containers up to your available CPU cores (see also <a href="/courses/nodejs/learn?lessonSlug=nodejs-16-4-cluster-mo-rong">Node.js 16.4</a>). <strong>Why raising <code>concurrency</code> high backfires here (a classic interview question):</strong> piling many CPU-heavy jobs onto one Node process chokes the single-threaded event loop, so BullMQ's background timer cannot renew job locks in Redis before <code>lockDuration</code> expires. The stalled checker (<a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Lesson 2.3</a>) then assumes the worker crashed, marks the active job as stalled, and hands it to another worker — causing <strong>duplicate execution</strong> unless your job handler is strictly idempotent (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Lesson 3.2</a>).</li>
</ul>

<h4>Protecting downstream dynamically with <code>queue.setGlobalConcurrency(N)</code></h4>
<div class="callout ok"><p><strong>↪ Already covered in <a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Lesson 5.2 (Rate-limited queues for third-party APIs)</a>:</strong> the difference between per-worker <code>concurrency</code>, fleet-wide <code>queue.setGlobalConcurrency(N)</code> (stored in <code>HASH :meta</code>), and rate <code>limiter</code>. We will not repeat those definitions here — what is new for scaling operations is <strong>tightening or raising the global cap live at runtime without restarting workers</strong>, and measuring <code>peakActive</code> across a multi-worker fleet in Demo 1 below.</p></div>
<p>This solves a scaling trap almost every growing team hits: each <code>worker-email</code> container runs with <code>concurrency: 4</code>, and during a burst an operator or autoscaler jumps from 1 replica to 3 or 10 replicas — multiplying total active slots to 12 or 40 and overwhelming PostgreSQL or triggering HTTP 429 bans. With BullMQ 5 (verified in <code>bullmq@5.81.6</code>, <code>classes/queue.js</code>), calling <code>await queue.setGlobalConcurrency(N)</code> updates <code>bull:&lt;queue&gt;:meta</code> atomically so every running worker immediately obeys the new ceiling on its next Redis Lua fetch — <strong>zero container restarts required</strong> — and you can inspect or clear the cap live with <code>queue.getGlobalConcurrency()</code> and <code>queue.removeGlobalConcurrency()</code>.</p>

<h4>Preventing Redis TCP connection explosions with a shared <code>IORedis</code> client</h4>
<p>Every BullMQ <code>Worker</code> opens <strong>two</strong> TCP connections to Redis: one normal command connection and one dedicated <code>blockingConnection</code> parked on <code>BZPOPMIN</code> waiting for new jobs. Every <code>Queue</code> opens <strong>one</strong> connection. If a Node process registers 5 queues and 5 workers by passing a plain config object (<code>{ host, port }</code>), that single container opens <code>5 + 5 x 2 = 15</code> TCP sockets — multiply by 15 containers and you consume 225 Redis connections before a single HTTP user arrives!</p>
<p>When you pass an existing <strong><code>IORedis</code> instance</strong> (constructed with <code>maxRetriesPerRequest: null</code>), BullMQ's <code>QueueBase</code> sets <code>shared: true</code>: all <code>Queue</code> instances and the non-blocking side of all <code>Worker</code> instances share that <strong>one</strong> socket, while each <code>Worker</code> duplicates only its mandatory <code>blockingConnection</code> (because a blocking command occupies a TCP socket exclusively). Five queues + five workers drop from <code>15</code> sockets to <code>1 + 5 = 6</code> sockets per container. Remember: when using a shared instance, you own its lifecycle and must call <code>await sharedConn.quit()</code> yourself <em>after</em> closing every queue and worker (see also <a href="/courses/redis/learn?lessonSlug=rd-10-5-ket-noi">Redis 10.5</a>).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Measure latency &amp; rate</span><span class="lz-d">Read arrival rate, <code>p95</code> processing time (the duration within which 95% of jobs finish), and <code>oldest_waiting_seconds</code> (Lesson 8.1) — never scale blindly on CPU%.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Check downstream ceiling</span><span class="lz-d">Calculate PostgreSQL <code>max_connections</code>, SMTP/API quotas, and VPS RAM budget before adding replicas.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Scale + set global cap</span><span class="lz-d">Add worker replicas (Compose <code>--scale</code> / Kubernetes HPA — Kubernetes's built-in autoscaler) and guard downstream with <code>setGlobalConcurrency()</code> or <code>setGlobalRateLimit()</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Share connections</span><span class="lz-d">Reuse one <code>IORedis</code> client per process for non-blocking commands and watch <code>INFO clients</code> (<code>connected_clients</code>).</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Scaling lever</th>
      <th>What it scales</th>
      <th>Primary resource cost</th>
      <th>Best used when</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>Worker({ concurrency })</code></td>
      <td>Async slots inside 1 Node process</td>
      <td>Event-loop time, heap RAM, downstream pool</td>
      <td>I/O-bound jobs (email, HTTP webhooks) up to ~10–30 slots/process</td>
    </tr>
    <tr>
      <td>More worker replicas (<code>--scale</code>)</td>
      <td>OS processes across CPU cores / hosts</td>
      <td>Base Node RAM per container + Redis blocking sockets + DB pools</td>
      <td>CPU-bound jobs (Sharp/PDF), high availability, or beyond 1 process's I/O sweet spot</td>
    </tr>
    <tr>
      <td><code>queue.setGlobalConcurrency(N)</code></td>
      <td>Hard ceiling across ALL worker replicas</td>
      <td>Zero extra sockets (checked inside Redis Lua)</td>
      <td>Protecting a fragile downstream DB, payment gateway, or legacy API while scaling replicas for HA</td>
    </tr>
    <tr>
      <td>Separate queue + worker pool</td>
      <td>Isolated lanes (bulkhead — compartment isolation so a flood in one queue cannot stall another)</td>
      <td>Dedicated worker service per lane</td>
      <td>Preventing slow bulk jobs (nightly reports) from starving fast OTP/booking confirmations</td>
    </tr>
  </tbody>
</table>

<h4>Run it live — Demo 1: 3 workers, <code>setGlobalConcurrency(5)</code>, and Redis TCP connection sharing</h4>
<p>Let's run a real BullMQ 5 script (<code>chay/job-8-3-mo-rong/01-mo-rong-worker-va-global-concurrency.mjs</code>) against a temporary local Redis on port <code>18631</code>. <strong>Part A</strong> starts 3 workers with <code>concurrency: 4</code> each (12 local slots total), runs 18 jobs uncapped, then calls <code>queue.setGlobalConcurrency(5)</code> live without restarting any worker and proves <code>peakActive</code> drops cleanly from <code>12</code> to <code>5</code>. <strong>Part B</strong> measures Redis's real <code>connected_clients</code> for 3 Queues + 3 Workers using plain config objects vs one shared <code>IORedis</code> instance.</p>
<p><em>Note for running on your own machine (Node 22 LTS, macOS/Windows/Linux):</em> copy the file into your project, replace <code>batRedisTam(18631)</code> with your local Docker Redis address (e.g. <code>127.0.0.1:6380</code> + <code>password</code> from <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">Lesson 0.2</a>), and call <code>await queue.obliterate({ force: true })</code> between re-runs if AOF is enabled. TypeScript <code>.ts</code> files run directly with <code>node file.ts</code> from Node 22.18+ / 23.6+ (earlier Node 22 needs <code>--experimental-strip-types</code>).</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-8-3-mo-rong/01-mo-rong-worker-va-global-concurrency.mjs</span>
<span class="tok-comment">// Demo 1: Scaling multiple Workers, setGlobalConcurrency(), and comparing Redis TCP connections</span>
import IORedis from 'ioredis';
import { Queue, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function parseInfoField(infoText, field) {
  const m = infoText.match(new RegExp(&#96;^&#36;{field}:([^&#92;r&#92;n]+)&#96;, 'm'));
  return m ? m[1].trim() : 'unknown';
}

async function runBatch(queue, batchLabel, count, donePromise) {
  const t0 = Date.now();
  const jobs = Array.from({ length: count }, (_, i) =&gt; ({
    name: 'send-booking-email',
    data: { bookingId: &#96;BK-&#36;{batchLabel}-&#36;{i + 1}&#96; },
    opts: { removeOnComplete: true },
  }));
  await queue.addBulk(jobs);
  await donePromise;
  return Date.now() - t0;
}

const safetyTimer = setTimeout(() =&gt; {
  console.error('TIMEOUT: script exceeded 18s');
  process.exit(1);
}, 18000);
safetyTimer.unref();

const r = await batRedisTam(18631);
const connOpts = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
const inspect = new IORedis({ host: '127.0.0.1', port: r.port });

const queueName = 'labflow-scale';
let queue;
const workers = [];

try {
  console.log('=== PHẦN A: 3 WORKER × concurrency=4 (12 slot cục bộ) — KHÔNG GIỚI HẠN vs setGlobalConcurrency(5) ===');

  queue = new Queue(queueName, { connection: { host: '127.0.0.1', port: r.port } });
  await queue.waitUntilReady();

  let currentActive = 0;
  let peakActive = 0;
  let completedCount = 0;
  let targetCount = 0;
  let resolveBatch = null;
  let perWorker = { 'worker-1': 0, 'worker-2': 0, 'worker-3': 0 };

  for (const wName of ['worker-1', 'worker-2', 'worker-3']) {
    const w = new Worker(
      queueName,
      async () =&gt; {
        currentActive += 1;
        if (currentActive &gt; peakActive) peakActive = currentActive;
        perWorker[wName] += 1;
        await sleep(80);
        currentActive -= 1;
        completedCount += 1;
        if (completedCount === targetCount &amp;&amp; resolveBatch) {
          resolveBatch();
        }
        return { ok: true };
      },
      { name: wName, connection: connOpts, concurrency: 4 },
    );
    w.on('error', (err) =&gt; console.error(&#96;[&#36;{wName} error]&#96;, err.message));
    await w.waitUntilReady();
    workers.push(w);
  }

  <span class="tok-comment">// Round 1: No global cap (all 12 local slots can run concurrently)</span>
  currentActive = 0; peakActive = 0; completedCount = 0; targetCount = 18;
  perWorker = { 'worker-1': 0, 'worker-2': 0, 'worker-3': 0 };
  let done1 = new Promise((res) =&gt; { resolveBatch = res; });
  const ms1 = await runBatch(queue, 'UNCAP', 18, done1);
  console.log(
    &#96;Lượt 1 (chưa giới hạn toàn cục) | 18 job × 80ms | peakActive=&#36;{peakActive}/12 | elapsed=&#36;{ms1}ms | phân bổ=&#36;{JSON.stringify(perWorker)}&#96;,
  );

  <span class="tok-comment">// Round 2: Enable setGlobalConcurrency(5) dynamically — zero worker restarts!</span>
  await queue.setGlobalConcurrency(5);
  const metaConcurrency = await inspect.hget(&#96;bull:&#36;{queueName}:meta&#96;, 'concurrency');
  const apiConcurrency = await queue.getGlobalConcurrency();
  console.log(
    &#96;Đã bật setGlobalConcurrency(5) | Redis HGET bull:&#36;{queueName}:meta concurrency = "&#36;{metaConcurrency}" | getGlobalConcurrency() = &#36;{apiConcurrency}&#96;,
  );

  currentActive = 0; peakActive = 0; completedCount = 0; targetCount = 18;
  perWorker = { 'worker-1': 0, 'worker-2': 0, 'worker-3': 0 };
  let done2 = new Promise((res) =&gt; { resolveBatch = res; });
  const ms2 = await runBatch(queue, 'CAP5', 18, done2);
  console.log(
    &#96;Lượt 2 (globalConcurrency=5)    | 18 job × 80ms | peakActive=&#36;{peakActive}/12 | elapsed=&#36;{ms2}ms | phân bổ=&#36;{JSON.stringify(perWorker)}&#96;,
  );

  await queue.removeGlobalConcurrency();
  const afterRemove = await queue.getGlobalConcurrency();
  console.log(&#96;Sau removeGlobalConcurrency()   | getGlobalConcurrency() = &#36;{afterRemove}&#96;);

  await Promise.all(workers.map((w) =&gt; w.close()));
  workers.length = 0;
  await queue.close();
  queue = null;

  console.log('');
  console.log('=== PHẦN B: ĐẾM KẾT NỐI TCP REDIS — OBJECT CẤU HÌNH RỜI vs DÙNG CHUNG 1 IOREDIS ===');
  await sleep(60);
  const baseClients = Number(parseInfoField(await inspect.info('clients'), 'connected_clients'));

  <span class="tok-comment">// Method 1: Plain config objects for 3 Queues + 3 Workers =&gt; 3*1 + 3*2 = 9 new sockets</span>
  const sepQueues = [];
  const sepWorkers = [];
  for (let i = 1; i &lt;= 3; i += 1) {
    const q = new Queue(&#96;sep-q-&#36;{i}&#96;, { connection: { host: '127.0.0.1', port: r.port } });
    const w = new Worker(&#96;sep-q-&#36;{i}&#96;, async () =&gt; ({ ok: true }), { connection: connOpts, concurrency: 2 });
    w.on('error', () =&gt; {});
    await Promise.all([q.waitUntilReady(), w.waitUntilReady()]);
    sepQueues.push(q);
    sepWorkers.push(w);
  }
  const sepClients = Number(parseInfoField(await inspect.info('clients'), 'connected_clients'));
  console.log(
    &#96;Cách 1 (plain config object, 3 Queue + 3 Worker): connected_clients=&#36;{sepClients} (tăng +&#36;{sepClients - baseClients} kết nối TCP)&#96;,
  );
  await Promise.all(sepWorkers.map((w) =&gt; w.close()));
  await Promise.all(sepQueues.map((q) =&gt; q.close()));
  await sleep(60);

  <span class="tok-comment">// Method 2: 1 shared IORedis instance =&gt; 1 shared + 3 blocking = 4 new sockets</span>
  const sharedConn = new IORedis({ host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null });
  const shQueues = [];
  const shWorkers = [];
  for (let i = 1; i &lt;= 3; i += 1) {
    const q = new Queue(&#96;shared-q-&#36;{i}&#96;, { connection: sharedConn });
    const w = new Worker(&#96;shared-q-&#36;{i}&#96;, async () =&gt; ({ ok: true }), { connection: sharedConn, concurrency: 2 });
    w.on('error', () =&gt; {});
    await Promise.all([q.waitUntilReady(), w.waitUntilReady()]);
    shQueues.push(q);
    shWorkers.push(w);
  }
  const shClients = Number(parseInfoField(await inspect.info('clients'), 'connected_clients'));
  console.log(
    &#96;Cách 2 (1 shared IORedis,    3 Queue + 3 Worker): connected_clients=&#36;{shClients} (tăng +&#36;{shClients - baseClients} kết nối TCP)&#96;,
  );
  console.log(
    &#96;Tiết kiệm kết nối trên mỗi tiến trình: &#36;{(sepClients - baseClients)} -&gt; &#36;{(shClients - baseClients)} TCP sockets&#96;,
  );

  await Promise.all(shWorkers.map((w) =&gt; w.close()));
  await Promise.all(shQueues.map((q) =&gt; q.close()));
  await sharedConn.quit();
} finally {
  await Promise.all(workers.map((w) =&gt; w.close().catch(() =&gt; {})));
  if (queue) await queue.close().catch(() =&gt; {});
  await inspect.quit().catch(() =&gt; {});
  await r.tat();
}</code></pre>
<p>Real output from one run on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — timings and per-worker distribution will vary slightly on your machine):</p>
<div class="out">=== PHẦN A: 3 WORKER × concurrency=4 (12 slot cục bộ) — KHÔNG GIỚI HẠN vs setGlobalConcurrency(5) ===
Lượt 1 (chưa giới hạn toàn cục) | 18 job × 80ms | peakActive=12/12 | elapsed=169ms | phân bổ={"worker-1":6,"worker-2":8,"worker-3":4}
Đã bật setGlobalConcurrency(5) | Redis HGET bull:labflow-scale:meta concurrency = "5" | getGlobalConcurrency() = 5
Lượt 2 (globalConcurrency=5)    | 18 job × 80ms | peakActive=5/12 | elapsed=330ms | phân bổ={"worker-1":4,"worker-2":6,"worker-3":8}
Sau removeGlobalConcurrency()   | getGlobalConcurrency() = null

=== PHẦN B: ĐẾM KẾT NỐI TCP REDIS — OBJECT CẤU HÌNH RỜI vs DÙNG CHUNG 1 IOREDIS ===
Cách 1 (plain config object, 3 Queue + 3 Worker): connected_clients=10 (tăng +9 kết nối TCP)
Cách 2 (1 shared IORedis,    3 Queue + 3 Worker): connected_clients=5 (tăng +4 kết nối TCP)
Tiết kiệm kết nối trên mỗi tiến trình: 9 -&gt; 4 TCP sockets</div>

<p>Read those numbers carefully. In Round 1, 18 jobs × 80 ms ran in 2 waves (<code>12 + 6</code>) taking <code>169 ms</code> with <code>peakActive = 12/12</code>. In Round 2, one call to <code>queue.setGlobalConcurrency(5)</code> wrote <code>"5"</code> into <code>bull:labflow-scale:meta</code>; all 3 workers immediately obeyed the cap (<code>peakActive = 5/12</code>, 4 waves = <code>330 ms</code>) with zero restarts. In Part B, passing one shared <code>IORedis</code> client cut Redis sockets per process from <code>9</code> down to <code>4</code> (55% savings — and the bigger the number of queues per process, the bigger the savings).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — autoscaling I/O workers on CPU% (or multiplying replicas without a downstream budget).</strong> An email or webhook worker spends most of its wall-clock time waiting on network sockets, so its CPU utilization typically stays low (only a few to a few dozen percent) even when a massive backlog of jobs is piling up! CPU-based autoscaling will never trigger when you need it — scale on <code>oldest_waiting_seconds</code> or queue depth instead. Conversely, if an autoscaler jumps from 2 to 12 worker containers without checking PostgreSQL <code>max_connections</code>, your own workers will exhaust every DB slot and take down the user-facing API.</p></div>

<h3>2. Dissecting Redis memory for BullMQ: where every kilobyte actually goes</h3>
<p>Back to our parcel sorting hub: Redis RAM is the <strong>sorting floor</strong>, not an archival warehouse. Every byte stored in Redis lives in RAM (see <a href="/courses/redis/learn?lessonSlug=rd-9-1-bo-nho-di-dau">Redis 9.1</a> for Redis allocator internals). When a BullMQ Redis instance mysteriously grows from 50 MB to 1.5 GB even when <code>waiting = 0</code>, the memory is almost always hiding in one of six buckets:</p>
<ol>
  <li><strong>Job Hash (<code>&lt;prefix&gt;:&lt;queue&gt;:&lt;id&gt;</code>):</strong> holds <code>data</code> (input payload), <code>opts</code>, <code>returnvalue</code> (whatever your worker function <code>return</code>s!), and <code>stacktrace</code> (multi-kilobyte error traces on failed jobs).</li>
  <li><strong>Job Logs (<code>&lt;prefix&gt;:&lt;queue&gt;:&lt;id&gt;:logs</code>):</strong> a Redis LIST created whenever your processor calls <code>job.log(...)</code>.</li>
  <li><strong>State Indexes:</strong> <code>:wait</code>, <code>:active</code>, <code>:delayed</code>, <code>:prioritized</code>, <code>:completed</code>, <code>:failed</code>. Small individually, huge if <code>removeOnComplete</code> or <code>removeOnFail</code> is left as <code>false</code> (the BullMQ default!).</li>
  <li><strong>Event Stream (<code>&lt;prefix&gt;:&lt;queue&gt;:events</code>):</strong> BullMQ writes <code>added</code>, <code>active</code>, <code>completed</code>, <code>failed</code> entries into this Redis Stream for <code>QueueEvents</code>. In <code>bullmq@5.81.6</code> (<code>classes/queue.js</code>), its default cap is <code>streams.events.maxLen = 10000</code> — and critically, the <code>completed</code> stream entry <strong>also carries the serialized <code>returnvalue</code></strong>! You can lower it via <code>new Queue(name, { streams: { events: { maxLen: 1000 } } })</code> or trim on demand via <code>await queue.trimEvents(maxLen)</code>.</li>
  <li><strong>Fixed overhead &amp; allocator fragmentation:</strong> BullMQ's cached Lua scripts in Redis only take a few tens of KB (Demo 2 below measures <code>used_memory_scripts</code> = 17.5 KB once per Redis instance), whereas jemalloc can leave freed pages mapped in RSS (<code>mem_fragmentation_ratio = used_memory_rss / used_memory</code>). Note: on tiny empty Redis instances (&lt; 10 MB), <code>frag_ratio</code> naturally reads 3–9 because of the base binary/arena footprint; worry when a <em>large</em> Redis (hundreds of MB+) stays above ~1.5 consistently.</li>
  <li><strong>Persistence <code>fork()</code> Copy-on-Write (COW) headroom:</strong> When Redis runs RDB snapshots (<code>BGSAVE</code>) or AOF rewrites (<code>BGREWRITEAOF</code>) — see <a href="/courses/redis/learn?lessonSlug=rd-9-3-rdb">Redis 9.3</a> and <a href="/courses/redis/learn?lessonSlug=rd-9-4-aof">Redis 9.4</a> — the OS calls <code>fork()</code>. Any memory page modified by active BullMQ jobs while the child writes to disk gets duplicated in RAM. Under heavy queue churn, peak RAM can temporarily double.</li>
</ol>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Container / Host RAM Limit</span><span class="lz-v">Hard OS ceiling (e.g. <code>mem_limit: 1024m</code> on a 6 GB VPS). Crossing this triggers Linux OOM Killer (<code>exit 137</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">COW &amp; Buffer Headroom (35–45%)</span><span class="lz-v">Reserved OUTSIDE <code>maxmemory</code> for <code>fork()</code> Copy-on-Write during AOF rewrite/RDB, client output buffers, and jemalloc fragmentation.</span></div>
  <div class="lz-layer"><span class="lz-k">Redis <code>maxmemory</code> Ceiling (55–65%)</span><span class="lz-v">Configured explicitly (e.g. <code>--maxmemory 512mb</code> inside a 1 GB container) paired with <code>--maxmemory-policy noeviction</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Alert Threshold (~70–75% of maxmemory)</span><span class="lz-v">Pages Ops early (Lesson 8.1) while there is still 25% room for workers to keep completing jobs cleanly.</span></div>
  <div class="lz-layer"><span class="lz-k">BullMQ Live Working Set</span><span class="lz-v">Active + waiting + delayed job Hashes (ID-only payloads, tiny <code>returnvalue</code>) + bounded <code>completed</code>/<code>failed</code> + capped <code>:events</code> stream.</span></div>
</div>

<h4>Quick RAM sizing formula (back-of-the-envelope)</h4>
<pre><code class="language-text">Estimated Data RAM ~= (N_backlog + N_delayed + N_kept_completed + N_kept_failed) x Bytes_Per_Job
                    + Events_Stream_Bytes + Fixed_Overhead

Example (LabFlow Notify — illustrative assumptions):
- Worst-case 1-hour outage backlog: 20,000 waiting jobs
- Scheduled 24h reminders:          30,000 delayed jobs
- Retained history:                 1,000 completed + 2,000 failed
- Total live jobs in Redis:         53,000 jobs
- Case 1 (Lean ID-only, ~1 KB/job): 53,000 x 1 KB  ~=  53 MB  =&gt; maxmemory 256 MB (container 512 MB) is comfy!
- Case 2 (Bloated 14 KB/job):       53,000 x 14 KB ~= 742 MB  =&gt; needs maxmemory 1.5 GB (container 3 GB)!</code></pre>

<h4>Run it live — Demo 2: Measuring bloated vs lean BullMQ jobs with <code>INFO memory</code> and <code>MEMORY USAGE</code></h4>
<p>Now let's measure real bytes in Redis using <code>chay/job-8-3-mo-rong/02-giai-phau-bo-nho-redis.mjs</code> on two clean temporary Redis instances (<code>18632</code> and <code>18635</code>). Notice a subtle Redis trick in the code: calling <code>MEMORY USAGE &lt;key&gt;</code> without <code>SAMPLES 0</code> only samples 5 Hash fields by default and can completely miss big fields like <code>data</code> or <code>returnvalue</code>! Passing <code>SAMPLES 0</code> forces Redis to measure every field accurately.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-8-3-mo-rong/02-giai-phau-bo-nho-redis.mjs</span>
<span class="tok-comment">// Demo 2: Redis memory anatomy — bloated (8KB payload + 4KB returnvalue + logs + keep all) vs lean production config</span>
import IORedis from 'ioredis';
import { Queue, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

function parseInfoField(infoText, field) {
  const m = infoText.match(new RegExp(&#96;^&#36;{field}:([^&#92;r&#92;n]+)&#96;, 'm'));
  return m ? m[1].trim() : 'unknown';
}

function fmtKB(bytes) {
  return &#96;&#36;{(bytes / 1024).toFixed(1)} KB&#96;;
}

async function runScenario({ port, label, queueName, totalJobs, queueOpts, jobDataFn, jobOpts, handlerFn, trimAfter = false }) {
  const r = await batRedisTam(port);
  const inspect = new IORedis({ host: '127.0.0.1', port: r.port });
  const connOpts = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
  let queue;
  let worker;

  try {
    queue = new Queue(queueName, { connection: { host: '127.0.0.1', port: r.port }, ...queueOpts });
    await queue.waitUntilReady();

    let done = 0;
    let resolveAll;
    const allDone = new Promise((res) =&gt; { resolveAll = res; });

    worker = new Worker(
      queueName,
      async (job) =&gt; {
        const res = await handlerFn(job);
        done += 1;
        if (done === totalJobs) resolveAll();
        return res;
      },
      { connection: connOpts, concurrency: 10 },
    );
    worker.on('error', (err) =&gt; console.error(&#96;[&#36;{label} error]&#96;, err.message));
    await worker.waitUntilReady();

    <span class="tok-comment">// Baseline AFTER Queue/Worker connect</span>
    const infoBefore = await inspect.info('memory');
    const memBefore = Number(parseInfoField(infoBefore, 'used_memory'));
    const scriptsMem = Number(parseInfoField(infoBefore, 'used_memory_scripts'));

    const batch = Array.from({ length: totalJobs }, (_, i) =&gt; ({
      name: 'process-booking',
      data: jobDataFn(i + 1),
      opts: jobOpts,
    }));
    await queue.addBulk(batch);
    await allDone;

    await worker.close();
    worker = null;

    const infoAfter = await inspect.info('memory');
    const memAfter = Number(parseInfoField(infoAfter, 'used_memory'));
    const memRss = Number(parseInfoField(infoAfter, 'used_memory_rss'));
    const fragRatio = parseInfoField(infoAfter, 'mem_fragmentation_ratio');
    const delta = memAfter - memBefore;
    const dbsize = await inspect.dbsize();

    const sampleJobKey = &#96;bull:&#36;{queueName}:&#36;{totalJobs}&#96;;
    const sampleLogKey = &#96;bull:&#36;{queueName}:&#36;{totalJobs}:logs&#96;;
    const eventsKey = &#96;bull:&#36;{queueName}:events&#96;;

    <span class="tok-comment">// SAMPLES 0 inspects every field of the Hash (including data and returnvalue)</span>
    const sampleJobBytes = await inspect.call('MEMORY', 'USAGE', sampleJobKey, 'SAMPLES', '0');
    const sampleLogBytes = await inspect.call('MEMORY', 'USAGE', sampleLogKey, 'SAMPLES', '0');
    const eventsLen = await inspect.xlen(eventsKey);
    const eventsBytes = await inspect.call('MEMORY', 'USAGE', eventsKey, 'SAMPLES', '0');
    const counts = await queue.getJobCounts('completed', 'failed', 'waiting');

    console.log(&#96;--- &#36;{label} (&#36;{totalJobs} job) ---&#96;);
    console.log(
      &#96;used_memory tăng thêm cho job: +&#36;{fmtKB(delta)} (nền sau nạp Lua=&#36;{fmtKB(memBefore)}, trong đó scripts=&#36;{fmtKB(scriptsMem)})&#96;,
    );
    console.log(
      &#96;used_memory=&#36;{fmtKB(memAfter)} | RSS=&#36;{fmtKB(memRss)} | frag_ratio=&#36;{fragRatio} | DBSIZE=&#36;{dbsize} khoá | counts=&#36;{JSON.stringify(counts)}&#96;,
    );
    console.log(
      &#96;MEMORY USAGE (SAMPLES 0) 1 job Hash (&#36;{sampleJobKey}) = &#36;{sampleJobBytes ? fmtKB(sampleJobBytes) : '0 KB'} | :logs = &#36;{sampleLogBytes ? fmtKB(sampleLogBytes) : '0 KB'}&#96;,
    );
    console.log(
      &#96;Stream :events | XLEN=&#36;{eventsLen} mục | MEMORY USAGE=&#36;{eventsBytes ? fmtKB(eventsBytes) : '0 KB'}&#96;,
    );

    if (trimAfter) {
      await queue.trimEvents(50);
      const eventsLenAfterTrim = await inspect.xlen(eventsKey);
      const eventsBytesAfterTrim = await inspect.call('MEMORY', 'USAGE', eventsKey, 'SAMPLES', '0');
      console.log(
        &#96;Sau queue.trimEvents(50) -&gt; XLEN=&#36;{eventsLenAfterTrim} mục | MEMORY USAGE=&#36;{fmtKB(eventsBytesAfterTrim)}&#96;,
      );
    }

    return { delta, sampleJobBytes, eventsLen, dbsize };
  } finally {
    if (worker) await worker.close().catch(() =&gt; {});
    if (queue) await queue.close().catch(() =&gt; {});
    await inspect.quit().catch(() =&gt; {});
    await r.tat();
  }
}

const safetyTimer = setTimeout(() =&gt; {
  console.error('TIMEOUT: script exceeded 18s');
  process.exit(1);
}, 18000);
safetyTimer.unref();

const fakeBase64Photo = 'A'.repeat(8192);   <span class="tok-comment">// 8 KB base64 photo mistakenly stuffed into job.data</span>
const fakeHtmlReport = '&lt;p&gt;'.repeat(1024);  <span class="tok-comment">// 4 KB HTML mistakenly returned in returnvalue</span>

const bloat = await runScenario({
  port: 18632,
  label: 'KỊCH BẢN A — PHÌNH BỘ NHỚ (payload 8KB + returnvalue 4KB + 4 job.log + giữ hết)',
  queueName: 'labflow-bloat',
  totalJobs: 100,
  queueOpts: {},
  jobDataFn: (n) =&gt; ({ bookingId: &#96;BK-&#36;{n}&#96;, photoBase64: fakeBase64Photo }),
  jobOpts: { removeOnComplete: false, removeOnFail: false },
  handlerFn: async (job) =&gt; {
    await job.log('Bắt đầu tải dữ liệu đặt phòng');
    await job.log('Kiểm tra ảnh minh chứng');
    await job.log('Gọi cổng gửi email');
    await job.log('Hoàn tất gửi email xác nhận');
    return { status: 'sent', renderedHtml: fakeHtmlReport };
  },
});

console.log('');

const lean = await runScenario({
  port: 18635,
  label: 'KỊCH BẢN B — CHUẨN PRODUCTION (chỉ ID + return gọn + giữ 20 job + maxLen=200)',
  queueName: 'labflow-lean',
  totalJobs: 100,
  queueOpts: {
    streams: { events: { maxLen: 200 } },
    defaultJobOptions: {
      removeOnComplete: { count: 20 },
      removeOnFail: { count: 50 },
    },
  },
  jobDataFn: (n) =&gt; ({ bookingId: &#96;BK-&#36;{n}&#96;, assetKey: &#96;r2://labflow/bk-&#36;{n}.webp&#96; }),
  jobOpts: {},
  handlerFn: async () =&gt; ({ ok: true }),
  trimAfter: true,
});

console.log('');
console.log(
  &#96;TỔNG KẾT SO SÁNH: Kịch bản A tốn +&#36;{fmtKB(bloat.delta)} vs Kịch bản B tốn +&#36;{fmtKB(lean.delta)} (giảm &#36;{(bloat.delta / lean.delta).toFixed(1)}× RAM cho cùng 100 job!)&#96;,
);</code></pre>
<p>Real output on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6):</p>
<div class="out">--- KỊCH BẢN A — PHÌNH BỘ NHỚ (payload 8KB + returnvalue 4KB + 4 job.log + giữ hết) (100 job) ---
used_memory tăng thêm cho job: +2396.2 KB (nền sau nạp Lua=1325.3 KB, trong đó scripts=17.5 KB)
used_memory=3721.5 KB | RSS=11136.0 KB | frag_ratio=3.25 | DBSIZE=205 khoá | counts={"completed":100,"failed":0,"waiting":0,"paused":0}
MEMORY USAGE (SAMPLES 0) 1 job Hash (bull:labflow-bloat:100) = 14.4 KB | :logs = 0.2 KB
Stream :events | XLEN=401 mục | MEMORY USAGE=442.6 KB

--- KỊCH BẢN B — CHUẨN PRODUCTION (chỉ ID + return gọn + giữ 20 job + maxLen=200) (100 job) ---
used_memory tăng thêm cho job: +571.9 KB (nền sau nạp Lua=1325.3 KB, trong đó scripts=17.5 KB)
used_memory=1897.1 KB | RSS=6912.0 KB | frag_ratio=8.82 | DBSIZE=25 khoá | counts={"completed":20,"failed":0,"waiting":0,"paused":0}
MEMORY USAGE (SAMPLES 0) 1 job Hash (bull:labflow-lean:100) = 1.0 KB | :logs = 0 KB
Stream :events | XLEN=301 mục | MEMORY USAGE=18.6 KB
Sau queue.trimEvents(50) -&gt; XLEN=119 mục | MEMORY USAGE=9.6 KB

TỔNG KẾT SO SÁNH: Kịch bản A tốn +2396.2 KB vs Kịch bản B tốn +571.9 KB (giảm 4.2× RAM cho cùng 100 job!)</div>

<p>Look closely at three real discoveries in that output:</p>
<ul>
  <li><strong>One bloated job Hash = <code>14.4 KB</code> vs <code>1.0 KB</code>:</strong> just 100 bloated jobs kept <code>205</code> keys and consumed <code>+2,396.2 KB</code> (over 2.3 MB). Scale that to 100,000 jobs and you burn ~2.3 GB of Redis RAM — vs keeping <code>DBSIZE = 25</code> bounded in Scenario B (the <code>+571.9 KB</code> delta in this run was not broken down further; it combines the 20 retained job Hashes (~20 KB), the <code>:events</code> stream (<code>18.6 KB</code>), and Redis's internal structures/buffers allocated during the run — not simply Lua scripts, as <code>used_memory_scripts</code> was only <code>17.5 KB</code>).</li>
  <li><strong><code>Stream :events</code> exploded to <code>442.6 KB</code> for only 401 entries in Scenario A vs <code>18.6 KB</code> in Scenario B (23.8× smaller!):</strong> because BullMQ embeds your processor's serialized <code>returnvalue</code> inside the <code>completed</code> event in <code>:events</code>!</li>
  <li><strong>Approximate trimming (<code>~</code> — BullMQ's default, not a bug!):</strong> Notice <code>maxLen: 200</code> still left <code>XLEN = 301</code> and <code>trimEvents(50)</code> left <code>XLEN = 119</code>. BullMQ uses <code>~</code> (approximate trimming) by default in both <code>XADD MAXLEN ~</code> and <code>trimEvents()</code>: <code>~</code> means Redis trims whole chunks of roughly 100 entries (internal storage blocks called <em>macro-nodes</em>) for fast O(1) performance, so the stream can keep a few dozen extra entries above your target. If you run manual Redis <code>XTRIM</code> commands and need an exact cap, use <code>=</code> instead (for example, <code>XTRIM key MAXLEN = 50</code>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — returning giant objects from your worker processor.</strong> You carefully kept <code>job.data</code> tiny (just <code>{ bookingId }</code>, as taught in <a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">Lesson 1.3</a>), yet Redis RAM still climbs fast. Look at the last line of your worker: <code>return renderedPdfHtml</code> or <code>return fullDatabaseRows</code>! BullMQ serializes every processor return value into BOTH the job Hash's <code>returnvalue</code> field AND the <code>:events</code> Stream — so even with <code>removeOnComplete: true</code>, huge return values bloat <code>:events</code> (up to 10,000 entries by default). Unless a parent flow (<a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">Lesson 5.1</a>) needs a small summary, return <code>{ ok: true }</code> or an object-storage key.</p></div>

<h3>3. Why BullMQ REQUIRES <code>maxmemory-policy noeviction</code> — and what really breaks under <code>allkeys-lru</code></h3>
<p>In <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Redis 9.2</a>, you learned Redis's eight eviction policies. For a <strong>cache</strong> (like product cards or session lookups), <code>allkeys-lru</code> is wonderful: throwing away the least-recently-used cached page simply causes one extra database read on the next request. Think of a <strong>promotional flyer rack</strong> — tossing old flyers to make room for new ones hurts nobody.</p>
<p>BullMQ is <strong>not a cache</strong>. It is a multi-key state machine whose Lua scripts assume every piece of a queue's metadata stays alive until BullMQ itself deletes it. Imagine an automatic janitor marching onto our parcel sorting floor whenever floor space hits 100% and randomly throwing away parcels, routing clipboards, or active delivery permits:</p>
<ul>
  <li><strong>Under <code>allkeys-lru</code> / <code>allkeys-lfu</code> / <code>allkeys-random</code>:</strong> Redis knows nothing about BullMQ's key relationships. It can evict a waiting Job Hash (<code>bull:q:42</code>), leaving a ghost ID inside <code>:wait</code> — or evict <code>:wait</code> itself so queued jobs disappear silently — or evict <code>bull:q:id</code> so the counter resets back to <code>1</code> and collides with active jobs — or evict <code>bull:q:meta</code> wiping out global concurrency and rate limits! Worst of all, <strong>producers receive ZERO errors</strong>; everything looks green while customer orders vanish into thin air.</li>
  <li><strong>Under <code>volatile-lru</code> / <code>volatile-ttl</code> (still broken!):</strong> Many beginners think "I'll use <code>volatile-lru</code> so only keys with a TTL get evicted." Fatal mistake! BullMQ always puts TTLs (<code>PX</code>) on <strong>job locks (<code>bull:q:&lt;id&gt;:lock</code>)</strong> and <strong>rate-limiter keys (<code>:limiter</code>)</strong> — plus <strong>deduplication keys (<code>bull:q:de:*</code>) when configured with <code>ttl</code></strong> (simple-mode deduplication without <code>ttl</code> lives until the job finishes). Under memory pressure, <code>volatile-lru</code> targets BullMQ's locks first — making the stalled checker believe live workers crashed (<a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Lesson 2.3</a>) and handing the same payment or email job to a second worker simultaneously!</li>
  <li><strong>Under <code>noeviction</code> (the ONLY safe policy):</strong> When Redis reaches <code>maxmemory</code>, Redis refuses new write commands with an explicit error: <code>OOM command not allowed when used memory &gt; 'maxmemory'.</code> Zero existing keys are touched, so queued jobs are never lost. Your producer immediately knows Redis is full (can return <code>503</code> or leave the event safely in your Postgres Outbox table from <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Lesson 6.2</a> to retry later), while reads and <code>DEL</code>/<code>UNLINK</code> commands keep working; however, workers can only finish jobs while Redis still has write headroom — which is why you alert early at 70–75% or free space before draining.</li>
</ul>
<p>In fact, BullMQ checks this on every startup: inside <code>bullmq@5.81.6</code> (<code>classes/redis-connection.js</code>), <code>getRedisVersionAndType()</code> parses <code>maxmemory_policy:</code> from Redis <code>INFO</code> and prints <code>IMPORTANT! Eviction policy is &lt;policy&gt;. It should be "noeviction"</code> whenever it sees anything else.</p>

<div class="callout warn"><p><strong>Honest operational caveat about <code>noeviction</code>:</strong> Once Redis sits at 100% of <code>maxmemory</code>, even a worker finishing an active job executes a Lua script (<code>moveToFinished</code>) that performs writes (<code>XADD :events</code>, <code>ZADD :completed</code>), which can also hit <code>OOM</code> until memory drops below the cap. That is why <code>noeviction</code> must ALWAYS be paired with a <strong>70%–75% memory alert</strong> (<a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Lesson 8.1</a>) so you trim history or bump <code>maxmemory</code> <em>before</em> hitting 100%.</p></div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Redis hits 100%</span><span class="lz-t">allkeys-lru (Disaster)</span><span class="lz-d">Producer gets <code>OK</code>; Redis silently evicts <code>:wait</code>, job Hashes, <code>:lock</code>, or <code>:id</code>. Jobs vanish or run twice with zero alerts.</span></div>
  <div class="lz-step"><span class="lz-k">Redis hits 100%</span><span class="lz-t">noeviction (Safe stop)</span><span class="lz-d">Redis refuses new writes with explicit <code>OOM</code> error. All queued jobs, locks, and metadata remain 100% intact (<code>evicted_keys = 0</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Backpressure</span><span class="lz-t">Producer / Outbox holds</span><span class="lz-d">API logs error / returns <code>503</code>, or Transactional Outbox keeps pending rows safely in PostgreSQL.</span></div>
  <div class="lz-step"><span class="lz-k">Recovery</span><span class="lz-t">Free RAM &amp; drain 100%</span><span class="lz-d">Ops trims <code>:events</code> / cleans old failed jobs / bumps <code>maxmemory</code> so Redis has write headroom again; workers resume and finish every waiting job.</span></div>
</div>

<h4>Run it live — Demo 3: <code>allkeys-lru</code> wiping out 5 VIP jobs silently vs <code>noeviction</code> saving 5/5</h4>
<p>Watch this happen live with <code>chay/job-8-3-mo-rong/03-noeviction-vs-allkeys-lru.mjs</code>. Both temporary Redis servers get an identical <code>--maxmemory 2mb</code> ceiling and 5 queued LabFlow VIP booking jobs (<code>vip-1</code> to <code>vip-5</code>), followed by a burst of 8 KB keys (simulating a shared cache or runaway bulk flood):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-8-3-mo-rong/03-noeviction-vs-allkeys-lru.mjs</span>
<span class="tok-comment">// Demo 3: Side-by-side at --maxmemory 2mb: allkeys-lru silently destroys 5 VIP jobs vs noeviction protects &amp; drains 5/5</span>
import IORedis from 'ioredis';
import { Queue, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

function parseInfoField(infoText, field) {
  const m = infoText.match(new RegExp(&#96;^&#36;{field}:([^&#92;r&#92;n]+)&#96;, 'm'));
  return m ? m[1].trim() : 'unknown';
}

const safetyTimer = setTimeout(() =&gt; {
  console.error('TIMEOUT: script exceeded 18s');
  process.exit(1);
}, 18000);
safetyTimer.unref();

const vipIds = ['vip-1', 'vip-2', 'vip-3', 'vip-4', 'vip-5'];
const junkPayload = 'X'.repeat(8192); <span class="tok-comment">// 8 KB per cache/flood key</span>

async function runExperiment({ port, policy, label }) {
  const r = await batRedisTam(port, ['--maxmemory', '2mb', '--maxmemory-policy', policy]);
  const redis = new IORedis({ host: '127.0.0.1', port: r.port });
  const queueName = 'labflow-vip';
  let queue;
  let worker;

  try {
    console.log(&#96;=== &#36;{label} (--maxmemory 2mb --maxmemory-policy &#36;{policy}) ===&#96;);
    queue = new Queue(queueName, { connection: { host: '127.0.0.1', port: r.port } });
    await queue.waitUntilReady();

    <span class="tok-comment">// 1) Enqueue 5 critical VIP booking jobs first</span>
    for (const id of vipIds) {
      await queue.add('confirm-vip', { bookingId: id.toUpperCase() }, { jobId: id, removeOnComplete: true });
    }
    const beforeWait = await redis.llen(&#96;bull:&#36;{queueName}:wait&#96;);
    console.log(&#96;Đã xếp 5 job VIP vào hàng đợi | LLEN :wait = &#36;{beforeWait}&#96;);

    <span class="tok-comment">// 2) Flood Redis with 8 KB keys to hit the 2 MB maxmemory cap</span>
    let written = 0;
    let oomError = null;
    for (let i = 1; i &lt;= 400; i += 1) {
      try {
        await redis.set(&#96;cache:feed:page:&#36;{i}&#96;, junkPayload);
        written += 1;
      } catch (err) {
        oomError = err.message;
        break;
      }
    }

    const stats = await redis.info('stats');
    const mem = await redis.info('memory');
    const evicted = Number(parseInfoField(stats, 'evicted_keys'));
    const usedMem = Number(parseInfoField(mem, 'used_memory'));
    const waitLenAfter = await redis.llen(&#96;bull:&#36;{queueName}:wait&#96;);

    console.log(
      &#96;Sau đợt bơm dữ liệu | ghi thành công=&#36;{written}/400 | evicted_keys=&#36;{evicted} | used_memory=&#36;{(usedMem / 1024).toFixed(0)} KB&#96;,
    );
    console.log(
      &#96;Lỗi ghi trả về cho producer: &#36;{oomError ? oomError : '(KHÔNG CÓ LỖI — âm thầm thành công!)'}&#96;,
    );

    <span class="tok-comment">// 3) Check whether each VIP job Hash survived in Redis</span>
    let intact = 0;
    const missing = [];
    for (const id of vipIds) {
      const exists = await redis.exists(&#96;bull:&#36;{queueName}:&#36;{id}&#96;);
      if (exists === 1) intact += 1;
      else missing.push(id);
    }
    console.log(
      &#96;Kiểm tra 5 job VIP | LLEN :wait=&#36;{waitLenAfter} | Hash còn nguyên=&#36;{intact}/5 | bị xoá mất=&#36;{missing.length ? missing.join(', ') : 'không có'}&#96;,
    );

    <span class="tok-comment">// 4) Under noeviction: Ops frees memory via UNLINK, then Worker drains all 5/5 VIP jobs cleanly</span>
    if (policy === 'noeviction') {
      const junkKeys = [];
      for (let i = 1; i &lt;= written; i += 1) junkKeys.push(&#96;cache:feed:page:&#36;{i}&#96;);
      if (junkKeys.length &gt; 0) await redis.unlink(...junkKeys);
      const memAfterClean = Number(parseInfoField(await redis.info('memory'), 'used_memory'));
      console.log(&#96;Ops chạy UNLINK &#36;{junkKeys.length} khoá rác -&gt; used_memory giảm còn &#36;{(memAfterClean / 1024).toFixed(0)} KB&#96;);

      const processed = [];
      let resolveDone;
      const doneAll = new Promise((res) =&gt; { resolveDone = res; });

      worker = new Worker(
        queueName,
        async (job) =&gt; {
          processed.push(job.data.bookingId);
          if (processed.length === vipIds.length) resolveDone();
          return { ok: true };
        },
        { connection: { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null }, concurrency: 5 },
      );
      worker.on('error', (err) =&gt; console.error('[worker error]', err.message));
      await worker.waitUntilReady();
      await doneAll;
      console.log(&#96;Worker hồi phục &amp; xử lý trọn vẹn: &#36;{processed.length}/5 job VIP (&#36;{processed.join(', ')})&#96;);
    }
  } finally {
    if (worker) await worker.close().catch(() =&gt; {});
    if (queue) await queue.close().catch(() =&gt; {});
    await redis.quit().catch(() =&gt; {});
    await r.tat();
  }
}

await runExperiment({ port: 18633, policy: 'allkeys-lru', label: 'THÍ NGHIỆM A: Redis dùng allkeys-lru' });
console.log('');
await runExperiment({ port: 18634, policy: 'noeviction', label: 'THÍ NGHIỆM B: Redis dùng noeviction' });</code></pre>
<p>Real output on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6):</p>
<div class="out">=== THÍ NGHIỆM A: Redis dùng allkeys-lru (--maxmemory 2mb --maxmemory-policy allkeys-lru) ===
IMPORTANT! Eviction policy is allkeys-lru. It should be "noeviction"
Đã xếp 5 job VIP vào hàng đợi | LLEN :wait = 5
Sau đợt bơm dữ liệu | ghi thành công=400/400 | evicted_keys=337 | used_memory=2044 KB
Lỗi ghi trả về cho producer: (KHÔNG CÓ LỖI — âm thầm thành công!)
Kiểm tra 5 job VIP | LLEN :wait=0 | Hash còn nguyên=0/5 | bị xoá mất=vip-1, vip-2, vip-3, vip-4, vip-5

=== THÍ NGHIỆM B: Redis dùng noeviction (--maxmemory 2mb --maxmemory-policy noeviction) ===
Đã xếp 5 job VIP vào hàng đợi | LLEN :wait = 5
Sau đợt bơm dữ liệu | ghi thành công=72/400 | evicted_keys=0 | used_memory=2040 KB
Lỗi ghi trả về cho producer: OOM command not allowed when used memory &gt; 'maxmemory'.
Kiểm tra 5 job VIP | LLEN :wait=5 | Hash còn nguyên=5/5 | bị xoá mất=không có
Ops chạy UNLINK 72 khoá rác -&gt; used_memory giảm còn 1340 KB
Worker hồi phục &amp; xử lý trọn vẹn: 5/5 job VIP (VIP-1, VIP-2, VIP-3, VIP-4, VIP-5)</div>

<p>That single terminal output is worth framing on a wall. In Experiment A, BullMQ even shouted <code>IMPORTANT! Eviction policy is allkeys-lru. It should be "noeviction"</code> on startup — and when the memory flood hit, Redis silently evicted <strong>both <code>:wait</code> AND all 5 VIP job Hashes (<code>0/5</code> survived)</strong> while telling the producer every single write succeeded. In Experiment B (<code>noeviction</code>), Redis stopped the flood at key <code>72</code> with an unmistakable <code>OOM</code> error, evicted <strong>zero</strong> keys, preserved <strong>5/5 VIP jobs</strong>, and — notice the crucial order — <em>after</em> <code>UNLINK</code> freed RAM below the 2 MB cap, the worker had room to record completion and finished all <code>5/5</code> VIP bookings (this demo proves recovery after freeing space with <code>UNLINK</code>; if Redis stayed pinned at 100%, <code>moveToFinished</code> itself could hit <code>OOM</code>).</p>

<p>In production, do not rely on someone spotting a console warning — enforce <code>noeviction</code> automatically at startup before mounting your queues (illustrative helper — requires your production Redis connection; the underlying <code>INFO memory</code> check already ran live in Demos 2 and 3):</p>
<pre><code class="language-typescript"><span class="tok-comment">// src/shared/assert-redis-queue-policy.ts</span>
<span class="tok-comment">// (Illustrative — add to API &amp; worker startup so a misconfigured Redis fails fast at boot)</span>
import type IORedis from 'ioredis';

export async function assertNoEvictionPolicy(redis: IORedis): Promise&lt;void&gt; {
  const info = await redis.info('memory');
  const match = info.match(/^maxmemory_policy:([^&#92;r&#92;n]+)/m);
  const policy = match ? match[1].trim() : 'unknown';

  if (policy !== 'noeviction') {
    throw new Error(
      &#96;FATAL: BullMQ Redis must use maxmemory-policy=noeviction, got "&#36;{policy}". Refusing to start.&#96;,
    );
  }
}</code></pre>

<h3>4. Scaling Redis itself: from tuning and functional sharding to Sentinel and Cluster hash tags</h3>
<p>What happens when you have already tuned job payloads, enabled <code>removeOnComplete</code>, and separated <code>redis-cache</code> from <code>redis-queue</code>, yet your single BullMQ Redis instance is genuinely running out of RAM or single-core CPU? Follow this <strong>four-rung scaling ladder</strong> — never jump straight to Redis Cluster on day one:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Rung 1 — Trim &amp; isolate first (Free)</div><div class="lz-nsub">Separate <code>redis-queue</code> from <code>redis-cache</code>, store IDs only, trim <code>returnvalue</code> &amp; <code>streams.events.maxLen</code>, share <code>IORedis</code> sockets, and avoid noisy sub-second <code>stalledInterval</code> polling.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Rung 2 — Vertical scale-up (Simplest)</div><div class="lz-nsub">Give <code>redis-queue</code> more RAM, a faster single-core CPU clock, and NVMe SSD for AOF. Zero code changes; handles huge Node.js workloads effortlessly.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Rung 3 — Functional sharding by queue group (Recommended horizontal step)</div><div class="lz-nsub">Split queues across independent Redis instances: e.g. <code>redis-queue-critical</code> (OTP, bookings, webhooks) vs <code>redis-queue-bulk</code> (nightly reports, media thumbnails). Linear RAM + CPU scaling AND total blast-radius isolation with zero <code>CROSSSLOT</code> pain.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Rung 4 — Redis Sentinel (HA) or Redis Cluster (<code>{hashTag}</code>)</div><div class="lz-nsub">Use <strong>Sentinel</strong> (<a href="/courses/redis/learn?lessonSlug=rd-11-3-sentinel">Redis 11.3</a>) when you need automatic failover (availability, not write scaling). Use <strong>Cluster</strong> (<a href="/courses/redis/learn?lessonSlug=rd-11-4-cluster">Redis 11.4</a>) only at massive scale — and ALWAYS wrap each queue's <code>prefix</code> in a Redis hash tag like <code>{labflow-email}</code>.</div></div></div>
</div>

<h4>Why Functional Sharding usually beats Redis Cluster for BullMQ</h4>
<p>In BullMQ, every queue operation runs a multi-key <strong>Lua script</strong> touching <code>&lt;prefix&gt;:&lt;queue&gt;:wait</code>, <code>:active</code>, <code>:meta</code>, <code>:events</code>, and individual job Hashes in one atomic step. On a single Redis (or Sentinel primary), all keys live on the same node, so Lua scripts work effortlessly.</p>
<p>On <strong>Redis Cluster</strong>, keys are hashed across 16,384 slots spread across multiple primary nodes. Redis Cluster rejects any Lua script whose keys land in different slots with <code>CROSSSLOT Keys in request don't hash to the same slot</code>. BullMQ solves this via Redis <strong>hash tags</strong>: when a key contains <code>{...}</code>, Redis hashes <em>only</em> the substring inside the braces. Setting <code>prefix: '{q-email}'</code> guarantees every key belonging to the email queue hashes to the same slot on one Cluster node, while setting <code>prefix: '{q-media}'</code> lets the media queue hash to a <em>different</em> Cluster node! (Note: if you use <code>FlowProducer</code> parent–child flows across two queues on Cluster, both queues participating in the same cross-queue Lua script need the same hash tag — another reason functional sharding by domain is far simpler until you truly need Cluster.)</p>

<p>Below is how both Rung 3 (functional sharding in Compose) and Rung 4 (Cluster with per-queue hash tags) look in practice <em>(illustrative configuration/code — requires Docker Compose or a multi-node Redis Cluster; not executed in the single-node authoring environment)</em>:</p>

<pre><code class="language-yaml"><span class="tok-comment"># compose.sharded-redis.yaml — Rung 3: Functional sharding (Critical vs Bulk Redis)</span>
<span class="tok-comment"># (Illustrative — requires Docker Compose)</span>
services:
  redis-queue-critical:
    image: redis:7.4-alpine
    command: ["redis-server", "--requirepass", "&#36;{REDIS_CRIT_PASS}", "--appendonly", "yes", "--maxmemory", "256mb", "--maxmemory-policy", "noeviction"]
    volumes: ["redis-crit-data:/data"]

  redis-queue-bulk:
    image: redis:7.4-alpine
    command: ["redis-server", "--requirepass", "&#36;{REDIS_BULK_PASS}", "--appendonly", "yes", "--maxmemory", "512mb", "--maxmemory-policy", "noeviction"]
    volumes: ["redis-bulk-data:/data"]</code></pre>

<pre><code class="language-typescript"><span class="tok-comment">// src/shared/bullmq-cluster.ts — Rung 4: Redis Cluster with per-queue {hashTag} prefixes</span>
<span class="tok-comment">// (Illustrative — requires a real Redis Cluster)</span>
import IORedis from 'ioredis';
import { Queue, Worker } from 'bullmq';

const cluster = new IORedis.Cluster(
  [{ host: 'redis-node-1', port: 6379 }, { host: 'redis-node-2', port: 6379 }],
  { redisOptions: { maxRetriesPerRequest: null, password: process.env.REDIS_PASSWORD } },
);

<span class="tok-comment">// Distinct hash tags distribute different queues across Cluster shards while keeping each queue's Lua keys in 1 slot</span>
export const emailQueue = new Queue('email', { connection: cluster, prefix: '{labflow-email}' });
export const mediaQueue = new Queue('media', { connection: cluster, prefix: '{labflow-media}' });

export const emailWorker = new Worker(
  'email',
  async (job) =&gt; ({ ok: true, id: job.id }),
  { connection: cluster, prefix: '{labflow-email}', concurrency: 10 },
);</code></pre>

<table>
  <thead>
    <tr>
      <th>Redis topology</th>
      <th>Scales RAM &amp; CPU?</th>
      <th>Automatic failover (HA)?</th>
      <th>BullMQ gotchas</th>
      <th>Best fit</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1 dedicated <code>redis-queue</code></td>
      <td>Vertical only</td>
      <td>No (restart restores AOF)</td>
      <td>Keep <code>maxmemory</code> ≤ 60% of container RAM</td>
      <td>Student projects, startups, single-VPS apps like <code>cuongthai.com</code></td>
    </tr>
    <tr>
      <td>Functional sharding (2+ Redis)</td>
      <td>Yes (per queue group)</td>
      <td>Optional (pair with Sentinel)</td>
      <td>Workers connect to their group's Redis URL; zero <code>CROSSSLOT</code></td>
      <td>Growing production backends separating OTP/billing from bulk jobs</td>
    </tr>
    <tr>
      <td>Redis Sentinel (Primary + Replicas)</td>
      <td>No (1 primary writes)</td>
      <td>Yes (quorum failover)</td>
      <td>Async replication lag can drop last ms of jobs on hard crash → pair with Outbox</td>
      <td>Production systems needing automatic Redis failover</td>
    </tr>
    <tr>
      <td>Redis Cluster</td>
      <td>Yes (across shards)</td>
      <td>Yes (per-shard replica)</td>
      <td>Requires <code>{hashTag}</code> <code>prefix</code> per queue; watch <code>CROSSSLOT</code> &amp; single-slot <code>{bull}</code> trap</td>
      <td>Very large multi-team fleets exceeding vertical/sharded single-node limits</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — using <code>prefix: '{bull}'</code> for EVERY queue on a Redis Cluster.</strong> Wrapping <code>bull</code> in braces silences <code>CROSSSLOT</code> errors, so many tutorials copy-paste <code>prefix: '{bull}'</code> everywhere. The catch? Because every key starts with the exact same hash tag <code>{bull}</code>, <strong>100% of all queues land on ONE single hash slot on ONE single node</strong> — leaving all other nodes in your expensive Redis Cluster completely idle! Give each independent queue its own hash tag (<code>{labflow-email}</code>, <code>{labflow-media}</code>) so Cluster actually shards your workload.</p></div>

<h3>5. "What if…?" scenarios, attacker angles, and real lessons from cuongthai.com</h3>

<h4>Three "What if…?" production scenarios</h4>
<ul>
  <li><strong>What if Redis hits <code>maxmemory</code> under <code>noeviction</code> at 2 AM while bookings are still arriving?</strong> Without a Transactional Outbox (<a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Lesson 6.2</a>), <code>queue.add()</code> throws <code>OOM</code> right inside your Express route — either failing the booking with <code>500</code> or committing the booking and dropping the confirmation email forever. <em>With</em> an Outbox, PostgreSQL commits the booking + outbox row atomically; the relay catches <code>OOM</code>, backs off, and delivers every single email the moment Ops frees Redis RAM.</li>
  <li><strong>What if you set <code>--maxmemory 4gb</code> on a 6 GB VPS and Redis starts an AOF rewrite during peak morning load?</strong> Linux calls <code>fork()</code> and Copy-on-Write duplicates modified RAM pages on top of the 4 GB dataset. Combined with PostgreSQL, Express, and Next.js on the same host, total RAM breaches 6 GB and the Linux OOM Killer shoots <code>redis-server</code> dead with <code>exit 137</code> (see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-2-giet-ai">Deploy VPS 8.2</a>). Rule: keep <code>maxmemory</code> around 50%–60% of Redis's dedicated container limit when AOF/RDB persistence is on.</li>
  <li><strong>What if you scale <code>worker-email</code> from 1 to 10 containers for a campus-wide announcement without checking PostgreSQL?</strong> If each container opens a Prisma pool of 10 connections, workers alone claim <code>100</code> connections — hitting PostgreSQL's default <code>max_connections = 100</code>! Suddenly the user-facing API cannot open a single DB connection and returns 500 across the whole site, even though HTTP traffic didn't spike.</li>
</ul>

<div class="note-ct"><strong>Real-world single-VPS reality — cuongthai.com:</strong> <code>cuongthai.com</code> runs Next.js, Express + TypeScript, PostgreSQL, and Redis together on a <strong>single 6 GB RAM VPS</strong> behind Cloudflare and Nginx. Earlier, building Docker images directly on that VPS triggered OS out-of-memory kills (<code>exit 137</code>) during parallel builds and let build cache balloon to <code>7.6 GB</code> on the same disk hosting PostgreSQL; on <strong>06/07/2026</strong>, overlapping container recreation again caused backend <code>Exited (137)</code> + orphan containers, and on <strong>18/08/2026</strong>, free disk fell to <code>1.8 GB</code> and aborted a deploy with <code>no space left on device</code>. The exact same physical law governs BullMQ + Redis on a small VPS: RAM and disk are one shared finite pool. An unbounded <code>redis-queue</code> (forgetting <code>removeOnComplete</code> or letting AOF grow unchecked) or over-scaling worker replicas without <code>mem_limit</code> will trigger the exact same <code>exit 137</code> or disk-full outage!</div>

<h4>Two attacker / abuse angles and how to defend against them</h4>
<ul>
  <li><strong>Attack 1 — Queue Memory Exhaustion DoS (Payload &amp; Flood Bloat):</strong> An attacker spams a public endpoint that enqueues background work (password-reset emails, contact forms, incoming webhooks) with oversized JSON bodies or tens of thousands of requests, deliberately driving <code>redis-queue</code> into <code>maxmemory</code> so <code>OOM</code> blocks legitimate paid orders across other queues. <em>Defense:</em> enforce strict API rate limits (<a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Lesson 5.2</a>), validate &amp; cap request/payload sizes before <code>queue.add()</code>, store only small IDs in Redis, isolate public/untrusted queues onto a separate Redis instance (Rung 3), and monitor <code>used_memory / maxmemory</code> at 70%.</li>
  <li><strong>Attack 2 — Eviction-Induced Lock &amp; Rate-Limit Bypass (when misconfigured with <code>volatile-lru</code>/<code>allkeys-lru</code>):</strong> If a team lazily shares one Redis for both public page cache and BullMQ under an LRU policy, an attacker can generate millions of unique cache-miss URLs to fill Redis RAM and force key evictions. Redis evicts BullMQ's TTL-bearing <code>:lock</code> and <code>:limiter</code> keys (plus <code>:de:*</code> deduplication keys when configured with <code>ttl</code>) — stripping rate limits and inducing duplicate concurrent execution of voucher/payment jobs! <em>Defense:</em> dedicated <code>redis-queue</code> with mandatory <code>noeviction</code>, startup assertion rejecting non-<code>noeviction</code> policies, and database-level idempotency constraints (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Lesson 3.2</a>).</li>
</ul>

<h3>6. How teams do this in production</h3>
<ol>
  <li><strong>Boot-time policy gate:</strong> Every API and worker service runs <code>assertNoEvictionPolicy(redis)</code> on startup; in staging and production, starting against an <code>allkeys-lru</code> Redis fails deployment immediately instead of losing jobs weeks later.</li>
  <li><strong>Three-budget capacity sheet before scaling:</strong> Before raising replicas or <code>concurrency</code>, engineers check (a) Worker RAM (<code>replicas × mem_limit</code>), (b) DB pool (<code>replicas × prisma_pool + api_pool ≤ 0.8 × max_connections</code>), and (c) Redis clients (shared <code>IORedis</code> + <code>maxclients</code> headroom).</li>
  <li><strong>Latency-driven autoscaling with hard guardrails:</strong> On Kubernetes (using KEDA — Kubernetes's event/queue-driven autoscaler) or Compose scripts, scale workers on queue wait time / backlog depth — NEVER raw CPU% for I/O queues — and pair autoscaling with a strict <code>maxReplicas</code> cap plus <code>queue.setGlobalConcurrency()</code> for fragile downstream services.</li>
  <li><strong>Emergency "Redis &gt; 75% / OOM" runbook:</strong> (1) <em>NEVER</em> panic-switch <code>maxmemory-policy</code> to <code>allkeys-lru</code>! (2) Inspect <code>INFO memory</code>, <code>getJobCounts()</code>, and sample big keys safely with <code>SCAN</code> / <code>redis-cli --bigkeys</code> (never <code>KEYS *</code> — see <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-6-van-hanh-production">Node.js 12.6</a>) to see whether <code>failed</code>, <code>completed</code>, or <code>:events</code> bloated. (3) Temporarily raise <code>CONFIG SET maxmemory</code> if host RAM permits, run <code>queue.clean()</code> / <code>queue.trimEvents()</code>, and ship the root fix.</li>
  <li><strong>PR review scaling question:</strong> On every new job PR, reviewers ask: <em>"What happens if we run 5 replicas of this worker tomorrow? What does the processor return in <code>returnvalue</code>? Are <code>removeOnComplete</code> and <code>removeOnFail</code> bounded?"</em></li>
</ol>
<p>Once your workers and Redis scale safely, one big operational challenge remains: how do you roll out new worker code — especially when a job's JSON payload schema changes mid-flight — without breaking jobs already sitting in Redis? That is the exact focus of <a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Lesson 8.4 (Deploying without losing jobs)</a>, and we will walk through full incident diagnosis playbooks in <a href="/courses/background-jobs/learn?lessonSlug=job-9-3-su-co">Lesson 9.3</a> (and <a href="/courses/redis/learn?lessonSlug=rd-12-2-bay-hinh-dang">Redis 12.2</a>).</p>

<h3>7. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / OJT] Why does BullMQ require Redis <code>maxmemory-policy noeviction</code> instead of <code>allkeys-lru</code>?</strong>
    <p><em>Sample answer:</em> BullMQ stores each queue across multiple interdependent keys (<code>:wait</code>, job Hashes, <code>:id</code>, <code>:meta</code>, <code>:lock</code>). Under <code>allkeys-lru</code>, Redis silently deletes keys when full without telling the producer, causing lost jobs, ghost queue IDs, or broken locks. Under <code>noeviction</code>, Redis refuses new writes with an explicit <code>OOM</code> error so queued jobs and locks are never lost; however, workers still need write headroom to finish jobs (<code>moveToFinished</code> writes to Redis), which is why you alert early at 70–75% or have Ops free space first (<code>UNLINK</code> / <code>trimEvents</code> / raising <code>maxmemory</code>) before draining the backlog cleanly.</p>
    <p><em>Follow-up "Why?":</em> "What about <code>volatile-lru</code> — only keys with TTLs get evicted, isn't that safe?" → <strong>No!</strong> BullMQ always puts TTLs on job <code>:lock</code> and <code>:limiter</code> keys (and on <code>deduplication</code> keys when <code>ttl</code> is set), so <code>volatile-lru</code> specifically evicts locks and causes duplicate job execution.</p>
    <p><em>Common mistake:</em> Saying "<code>noeviction</code> stops Redis from ever running out of RAM" — it does NOT create RAM; it trades silent data corruption for loud write refusal (<code>OOM</code>).</p>
  </li>
  <li><strong>[Junior 1–2 years] Backlog is growing, so you scaled your email worker from 2 to 10 containers — yet throughput dropped and the HTTP API started returning 500s. Why?</strong>
    <p><em>Sample answer:</em> Adding worker containers multiplied downstream connections (e.g., 10 workers × Prisma pool 10 = 100 PostgreSQL connections), exhausting Postgres <code>max_connections</code> and starving the API — or triggered SMTP/API 429 throttling and retry storms. Fix: reduce per-worker DB pool size, cap fleet-wide concurrency with <code>queue.setGlobalConcurrency()</code> (or <code>setGlobalRateLimit()</code>), and size slots using Little's Law against the downstream bottleneck.</p>
    <p><em>Follow-up "Why?":</em> "How does <code>setGlobalConcurrency()</code> coordinate 10 separate containers without them talking to each other?" → BullMQ stores the limit in <code>bull:&lt;queue&gt;:meta</code> in Redis and checks active count atomically inside the Redis Lua fetch script.</p>
    <p><em>Common mistake:</em> Immediately blaming Redis CPU or blindly doubling the worker count again.</p>
  </li>
  <li><strong>[Mid 2–3 years] Redis <code>used_memory</code> was 1.2 GB inside a 2 GB container (<code>maxmemory 1.8gb</code>), yet Redis crashed with <code>exit 137</code> during a burst. What happened?</strong>
    <p><em>Sample answer:</em> <code>maxmemory</code> only caps Redis's logical data memory, not total OS RSS. When Redis runs AOF rewrite or RDB <code>BGSAVE</code>, Linux calls <code>fork()</code>; Copy-on-Write (COW) duplicates every memory page modified by high BullMQ write churn, pushing container RSS above 2 GB so the Linux OOM Killer terminates Redis with <code>exit 137</code>. Fix: keep <code>maxmemory</code> at 50%–60% of the container limit when persistence is enabled, shrink job payloads/<code>returnvalue</code>/<code>:events</code>, and alert at 70%–75% of <code>maxmemory</code>.</p>
    <p><em>Follow-up "Why?":</em> "Why did <code>:events</code> still grow RAM even though we enabled <code>removeOnComplete: true</code>?" → Because <code>streams.events.maxLen</code> defaults to 10,000 entries and stores each completed job's serialized <code>returnvalue</code> inside the stream.</p>
    <p><em>Common mistake:</em> Setting <code>maxmemory</code> to 95% of container RAM assuming <code>used_memory</code> equals container RSS.</p>
  </li>
  <li><strong>[Senior 3+ years] A single BullMQ Redis instance serving 12 queues is approaching its RAM and single-core CPU ceiling. How do you scale Redis horizontally without breaking BullMQ?</strong>
    <p><em>Sample answer:</em> First, trim bloated payloads/<code>returnvalue</code> and share <code>IORedis</code> connections. Next, prefer <strong>functional sharding</strong>: split independent queue groups onto dedicated Redis instances (e.g., <code>redis-critical</code> for OTP/payments vs <code>redis-bulk</code> for media/reports), which scales linearly, isolates blast radius, and keeps single-node Lua simplicity. Only if a single queue group still outgrows vertical limits or requires Cluster do we deploy Redis Cluster — assigning a <em>distinct</em> Redis hash tag <code>prefix</code> per queue (<code>{q-email}</code>, <code>{q-media}</code>) so each queue's multi-key Lua scripts stay in one hash slot without hitting <code>CROSSSLOT</code> and without falling into the single-slot <code>{bull}</code> trap.</p>
    <p><em>Follow-up "Why?":</em> "What if two queues on Redis Cluster participate in a <code>FlowProducer</code> parent–child flow?" → Cross-queue Lua operations require those queues' keys to hash to the same slot (same hash tag), so keep closely coupled flow queues on the same hash tag or the same functionally sharded Redis.</p>
    <p><em>Common mistake:</em> Jumping straight to Redis Cluster with <code>prefix: '{bull}'</code> on all queues, putting 100% of load onto one shard.</p>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Tune global concurrency live:</strong> Run <code>node chay/job-8-3-mo-rong/01-mo-rong-worker-va-global-concurrency.mjs</code>. Then edit <code>queue.setGlobalConcurrency(5)</code> to <code>2</code> and re-run — verify <code>peakActive</code> drops to <code>2/12</code> and total elapsed time roughly doubles while all 3 workers stay running.</li>
  <li><strong>Measure connection savings at higher queue counts:</strong> In <code>01-mo-rong-worker-va-global-concurrency.mjs</code>, change the loop in Part B from <code>i &lt;= 3</code> to <code>i &lt;= 6</code> (6 Queues + 6 Workers), re-run the script, and check your measured output against the formula: Method 1 should add <code>6 + 6 × 2 = +18</code> TCP connections while Method 2 (<code>sharedConn</code>) should add only <code>1 + 6 = +7</code>.</li>
  <li><strong>Expose the hidden <code>returnvalue</code> bloat:</strong> Run <code>node chay/job-8-3-mo-rong/02-giai-phau-bo-nho-redis.mjs</code>. Then modify Scenario A to set <code>removeOnComplete: true</code> while <em>keeping</em> <code>renderedHtml: fakeHtmlReport</code> in the worker's <code>return</code> statement — re-run and watch <code>Stream :events</code> STILL stay over <code>400 KB</code> even with 0 completed jobs!</li>
  <li><strong>Reproduce <code>volatile-lru</code> vs <code>noeviction</code>:</strong> Run <code>node chay/job-8-3-mo-rong/03-noeviction-vs-allkeys-lru.mjs</code> and observe <code>0/5</code> VIP jobs surviving under <code>allkeys-lru</code> vs <code>5/5</code> under <code>noeviction</code>. Then add a startup check calling <code>INFO memory</code> and throwing if <code>maxmemory_policy !== 'noeviction'</code> so Experiment A fails immediately at boot.</li>
</ol>
<p><strong>Done when:</strong> You have verified <code>peakActive=2/12</code> under <code>setGlobalConcurrency(2)</code>, re-run Part B with 6 queues/workers and confirmed your measured TCP socket deltas match the formula (<code>6 + 6 × 2 = +18</code> vs <code>1 + 6 = +7</code>), proved <code>:events</code> stays &gt;400 KB when returning 4 KB objects even with <code>removeOnComplete: true</code>, and seen your policy guard reject <code>allkeys-lru</code> at startup.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Little's Law</span><span class="v">Queueing formula (<code>Slots &gt;= Arrival Rate x Avg Duration</code>) used to size total worker concurrency instead of guessing.</span></div>
  <div class="kv"><span class="k">Global Concurrency (<code>setGlobalConcurrency</code>)</span><span class="v">A Redis-backed cap stored in <code>:meta</code> that limits total simultaneous active jobs across ALL worker replicas without restarts.</span></div>
  <div class="kv"><span class="k">Shared <code>IORedis</code> connection</span><span class="v">Reusing one <code>IORedis</code> instance across Queues and Workers' non-blocking side so each Worker only adds 1 blocking socket instead of 2.</span></div>
  <div class="kv"><span class="k">Copy-on-Write (COW) <code>fork()</code></span><span class="v">Linux mechanism used by Redis RDB/AOF rewrites that duplicates modified RAM pages, requiring 35–45% RAM headroom outside <code>maxmemory</code>.</span></div>
  <div class="kv"><span class="k"><code>maxmemory-policy noeviction</code></span><span class="v">The only safe Redis memory policy for BullMQ: refuses new writes with an explicit <code>OOM</code> error instead of silently deleting queue keys.</span></div>
  <div class="kv"><span class="k"><code>Stream :events</code> (<code>maxLen</code>)</span><span class="v">BullMQ's Redis Stream for lifecycle events (default <code>10000</code> entries) that also stores serialized job <code>returnvalue</code>s.</span></div>
  <div class="kv"><span class="k">Functional sharding</span><span class="v">Scaling Redis by placing independent queue groups (e.g. critical vs bulk) on separate Redis instances for linear scale and blast-radius isolation.</span></div>
  <div class="kv"><span class="k">Redis Cluster hash tag (<code>{...}</code>)</span><span class="v">Curly-brace substring in BullMQ's <code>prefix</code> forcing all keys of one queue onto the same Cluster hash slot so Lua scripts avoid <code>CROSSSLOT</code> errors.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Size worker slots using <strong>Little's Law</strong> and scale on queue wait latency/depth rather than CPU% for I/O-bound queues, always checking PostgreSQL and third-party API limits first.</li>
  <li>Use <code>queue.setGlobalConcurrency(N)</code> to protect downstream bottlenecks dynamically across multiple worker replicas, and share one <code>IORedis</code> instance per process to cut Redis TCP socket usage in half.</li>
  <li>Keep Redis RAM lean by storing ID-only payloads, returning tiny <code>returnvalue</code>s (because large return values bloat both job Hashes AND the <code>:events</code> stream), bounding <code>removeOnComplete</code>/<code>removeOnFail</code>, and tuning <code>streams.events.maxLen</code>.</li>
  <li>Leave 35%–45% container RAM headroom above <code>maxmemory</code> for Linux <code>fork()</code> Copy-on-Write during AOF rewrites and RDB snapshots so the OOM Killer does not hit Redis with <code>exit 137</code>.</li>
  <li>Enforce <code>maxmemory-policy noeviction</code> at startup: <code>allkeys-lru</code> and <code>volatile-lru</code> silently destroy jobs and locks, whereas <code>noeviction</code> fails writes loudly while keeping queued jobs intact (pair with 70–75% memory alerts so workers keep write headroom to finish jobs cleanly).</li>
  <li>Scale Redis along the four-rung ladder (trim → vertical → <strong>functional sharding by queue group</strong> → Sentinel HA / Cluster with per-queue <code>{hashTag}</code> prefixes), then head to <a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Lesson 8.4</a> to deploy worker updates safely without losing jobs.</li>
</ul>

<a class="link-card" href="/courses/redis">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Redis Course — Memory, Persistence, Sentinel &amp; Cluster</span><span class="lc-sub">Deep dive into Redis memory internals (9.1–9.2), RDB/AOF fork COW (9.3–9.4), connections (10.5), Sentinel (11.3), and Cluster (11.4).</span></span>
</a>
<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation — Going to Production &amp; Patterns</span><span class="lc-sub">Official guidance on noeviction, reusing Redis connections, global concurrency, event stream limits, and Redis Cluster hash tags.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">BullMQ Source Code (taskforcesh/bullmq)</span><span class="lc-sub">Inspect RedisConnection's maxmemory_policy check, Queue.setGlobalConcurrency(), and streams.events.maxLen directly in source.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation — Memory Management &amp; Scaling</span><span class="lc-sub">Authoritative reference for INFO memory, MEMORY USAGE SAMPLES, maxmemory eviction policies, Sentinel, and Cluster hash tags.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for runtime behavior, event loop monitoring, and running ESM/TypeScript scripts cleanly on Node 22+.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.3 · Vận hành hàng đợi trên production</span>
<h2>Mở rộng worker mà không làm sập hạ tầng phía sau — và mở rộng Redis mà không mất một job nào</h2>
<p class="lead">Khi lượng người dùng tăng gấp mười lần, nhân thêm container worker là phần dễ nhất; giữ cho bể kết nối PostgreSQL, API bên thứ ba và bộ nhớ RAM của Redis cùng sống sót mới là nơi sự cố production thật sự xảy ra. Trong bài này, bạn sẽ tính số khe xử lý worker bằng định luật Little, chặn tải toàn đội worker bằng <code>setGlobalConcurrency()</code>, cắt giảm hơn nửa số kết nối TCP Redis bằng một đối tượng <code>IORedis</code> dùng chung, giải phẫu từng kilobyte RAM BullMQ ăn trong Redis, chứng minh tận mắt vì sao <code>maxmemory-policy noeviction</code> là luật bất di bất dịch, và nắm lộ trình mở rộng chính Redis từ tách máy chủ theo nhóm hàng đợi tới Sentinel và Cluster dùng hash tag.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Redis 9.2 (maxmemory và tám chính sách đẩy khoá)</a>: cách đặt trần <code>maxmemory</code> và nguyên lý tám chính sách đẩy khoá tổng quát của Redis (<code>allkeys-lru</code>, <code>volatile-lru</code>, <code>noeviction</code>…). Ta sẽ không giảng lại phần nền Redis đó — bài này dành trọn cho <strong>bài toán mở rộng worker BullMQ và Redis trên production</strong>: tính tải toàn đội bằng định luật Little &amp; <code>setGlobalConcurrency()</code>, gom kết nối TCP với <code>IORedis</code> dùng chung, giải phẫu trọn bộ RAM Redis cho BullMQ (gồm <code>returnvalue</code>, luồng <code>:events</code> và <code>fork()</code> Copy-on-Write), thực nghiệm đối chứng <code>allkeys-lru</code> phá hỏng hàng đợi vs <code>noeviction</code> bảo toàn dữ liệu, và bốn nấc mở rộng chính Redis.</p></div>
<p>Bài này cũng nối tiếp các kiến thức về <code>concurrency</code> của worker (<a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">Bài 1.2</a>), giữ lịch sử <code>removeOnComplete</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-1-4-tuy-chon">Bài 1.4</a>), giới hạn đồng thời toàn cục vs rate limit (<a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Bài 5.2</a>) và lệnh <code>--scale</code> trong Docker Compose (<a href="/courses/background-jobs/learn?lessonSlug=job-8-2-docker">Bài 8.2</a>) để nâng lên bài toán điều phối công suất toàn đội và mở rộng Redis.</p>

<h3>1. Thêm worker đúng cách: định luật Little, giới hạn toàn cục (Global Concurrency) và gom kết nối Redis</h3>
<p>Hãy hình dung hệ thống việc chạy nền của bạn giống như một <strong>trung tâm phân loại bưu kiện liên tỉnh</strong>. Các worker BullMQ là đội nhân viên đứng bên băng chuyền nhặt bưu kiện đi xử lý. Dịp cao điểm lượng hàng tăng gấp ba, bạn thuê thêm nhân viên (nhân bản thêm container worker) để dọn băng chuyền nhanh hơn — <em>cho tới khi</em> bãi đậu xe tải ngoài sân (bể kết nối PostgreSQL hoặc hạn mức cổng gửi email SMTP) hết sạch chỗ đậu. Khi sân xe đã tắc, thuê thêm mười nhân viên chỉ làm kẹt cứng thêm gấp mười lần ngay bên trong kho.</p>

<h4>Cần bao nhiêu khe worker mới đủ? (Định luật Little — Little's Law)</h4>
<p>Thay vì đoán mò số bản sao (replica), hãy dùng <strong>định luật Little (Little's Law)</strong> từ lý thuyết hàng đợi. Ở trạng thái ổn định, tổng số khe chạy song song tối thiểu để xử lý kịp tốc độ job đổ vào là:</p>
<pre><code class="language-text">Số khe cần thiết &gt;= Tốc độ job đến (job/giây) x Thời gian xử lý trung bình (giây) x Hệ số an toàn (1,5 đến 2,0)

Ví dụ ước lượng (LabFlow Notify giờ cao điểm đăng ký phòng lab — giả định minh hoạ):
- Tốc độ đổ vào lúc đỉnh:    40 email xác nhận / giây
- Thời gian SMTP + DB TB:    0,25 giây mỗi job
- Số khe vừa đủ hoà vốn:     40 x 0,25 = 10 khe chạy cùng lúc
- Cộng hệ số an toàn 1,8x:   18 khe  =&gt; ví dụ 3 container worker x concurrency=6 (hoặc 4 x 5)</code></pre>
<p>Để đạt 18 khe đó, bạn có hai nút vặn riêng biệt: tăng <strong><code>concurrency</code> (số việc song song trong một tiến trình Node)</strong> và tăng <strong>số bản sao (replica — nhiều tiến trình hệ điều hành / container)</strong>. Nguyên tắc chọn rất rõ:</p>
<ul>
  <li><strong>Việc nặng I/O (I/O-bound — chờ mạng/đĩa)</strong> như gửi email, gọi webhook, cập nhật SQL nhẹ: hãy tăng <code>concurrency</code> trước (thường <code>5–30</code> khe mỗi tiến trình Node, kèm theo dõi độ trễ vòng lặp sự kiện — event loop lag) rồi mới nhân bản container, vì mỗi container thêm tốn sẵn 50–100 MB RAM nền cho V8 và thêm kết nối CSDL/Redis.</li>
  <li><strong>Việc nặng CPU (CPU-bound — tính toán nặng)</strong> như thu nhỏ ảnh minh chứng LabFlow bằng Sharp, xuất PDF, băm mật khẩu: giữ <code>concurrency</code> thấp (<code>1–2</code> mỗi tiến trình, hoặc tách sang sandboxed processor ở <a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">Bài 1.2</a>) và mở rộng ngang bằng cách thêm container theo đúng số nhân CPU sẵn có (đọc thêm <a href="/courses/nodejs/learn?lessonSlug=nodejs-16-4-cluster-mo-rong">Node.js 16.4</a>). <strong>Vì sao tăng <code>concurrency</code> cao lại phản tác dụng (câu phỏng vấn kinh điển):</strong> nhồi nhiều tác vụ nặng CPU vào chung một tiến trình Node sẽ làm nghẹt vòng lặp sự kiện (event loop), khiến bộ hẹn giờ nền của BullMQ không kịp gia hạn khoá (<code>lock</code>) trong Redis trước khi hết <code>lockDuration</code>. Khi đó bộ kiểm tra job treo (<a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Bài 2.3</a>) tưởng worker đã chết, đánh dấu job là <em>stalled</em> rồi giao lại cho worker khác — gây <strong>chạy trùng song song</strong> nếu hàm xử lý chưa được thiết kế idempotent (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Bài 3.2</a>).</li>
</ul>

<h4>Chặn quá tải hạ tầng phía sau linh hoạt bằng <code>queue.setGlobalConcurrency(N)</code></h4>
<div class="callout ok"><p><strong>↪ Đã học ở <a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Bài 5.2 (Hàng đợi giới hạn tần suất cho API bên thứ ba)</a>:</strong> sự khác nhau giữa <code>concurrency</code> trên từng worker, trần toàn hàng đợi <code>queue.setGlobalConcurrency(N)</code> (lưu tại <code>HASH :meta</code>) và bộ giới hạn tốc độ <code>limiter</code>. Ta không giảng lại định nghĩa ở đây — điểm mới khi vận hành mở rộng là <strong>đổi trần ngay lúc đang chạy mà không cần khởi động lại worker</strong>, và đo trực tiếp <code>peakActive</code> trên nhiều worker ở Demo 1 bên dưới.</p></div>
<p>Điều này giải quyết cái bẫy mở rộng gần như đội ngũ nào lớn lên cũng gặp: mỗi container <code>worker-email</code> đặt <code>concurrency: 4</code>, lúc cao điểm người vận hành hoặc autoscaler nâng từ 1 lên 3 hoặc 10 container khiến tổng khe vọt lên 12 hoặc 40, làm sập bể kết nối PostgreSQL hoặc dính mã <code>429 Too Many Requests</code>. Với BullMQ 5 (đã kiểm trong <code>bullmq@5.81.6</code>, <code>classes/queue.js</code>), chỉ một lệnh <code>await queue.setGlobalConcurrency(N)</code> cập nhật nguyên tử vào <code>bull:&lt;queue&gt;:meta</code> giúp mọi worker đang chạy tuân theo trần mới ngay ở nhịp script Lua kế tiếp — <strong>KHÔNG cần khởi động lại bất kỳ container nào</strong> — và bạn có thể đọc hoặc gỡ trần bất cứ lúc nào bằng <code>queue.getGlobalConcurrency()</code> và <code>queue.removeGlobalConcurrency()</code>.</p>

<h4>Chống bùng nổ kết nối TCP tới Redis bằng đối tượng <code>IORedis</code> dùng chung (shared connection)</h4>
<p>Mỗi đối tượng <code>Worker</code> của BullMQ mở tới <strong>hai</strong> kết nối TCP sang Redis: một kết nối chạy lệnh thường và một <code>blockingConnection</code> (kết nối chờ chặn) nằm chờ lệnh <code>BZPOPMIN</code> để hứng job mới. Mỗi đối tượng <code>Queue</code> mở thêm <strong>một</strong> kết nối. Nếu một tiến trình Node khai báo 5 hàng đợi và 5 worker bằng cách truyền object cấu hình rời (<code>{ host, port }</code>), riêng tiến trình đó mở <code>5 + 5 x 2 = 15</code> kết nối TCP — nhân lên 15 container là mất ngay 225 kết nối Redis trước cả khi có người dùng web đầu tiên!</p>
<p>Khi bạn tạo sẵn <strong>một đối tượng <code>IORedis</code> duy nhất</strong> (có <code>maxRetriesPerRequest: null</code>) rồi truyền nó vào mọi <code>Queue</code> và <code>Worker</code>, lớp <code>QueueBase</code> của BullMQ tự nhận <code>shared: true</code>: toàn bộ các <code>Queue</code> và nhánh lệnh thường của mọi <code>Worker</code> dùng chung đúng <strong>1</strong> socket TCP đó; mỗi <code>Worker</code> chỉ nhân bản thêm đúng 1 <code>blockingConnection</code> bắt buộc (vì lệnh chờ chặn chiếm trọn đường ống TCP). Năm hàng đợi + năm worker lập tức giảm từ <code>15</code> xuống còn <code>1 + 5 = 6</code> kết nối mỗi container. Lưu ý nhỏ: khi tự tạo đối tượng dùng chung, chính mã của bạn chịu trách nhiệm gọi <code>await sharedConn.quit()</code> <em>sau khi</em> đã đóng hết mọi Queue và Worker (đọc thêm <a href="/courses/redis/learn?lessonSlug=rd-10-5-ket-noi">Redis 10.5</a>).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đo độ trễ &amp; tốc độ đến</span><span class="lz-d">Xem tốc độ job đổ vào, độ trễ xử lý <code>p95</code> (95% job xong trong thời gian này) và tuổi job cũ nhất <code>oldest_waiting_seconds</code> (Bài 8.1) — đừng nhìn mỗi CPU%.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kiểm trần hạ tầng phía sau</span><span class="lz-d">Tính trước <code>max_connections</code> của PostgreSQL, hạn mức SMTP/API và quỹ RAM VPS trước khi tăng replica.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Thêm worker + đặt trần toàn cục</span><span class="lz-d">Mở rộng bản sao (Compose <code>--scale</code> / Kubernetes HPA — bộ tự co giãn số bản sao của Kubernetes) kèm rào chắn <code>setGlobalConcurrency()</code> hoặc <code>setGlobalRateLimit()</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Gom kết nối TCP Redis</span><span class="lz-d">Dùng chung một đối tượng <code>IORedis</code> mỗi tiến trình cho lệnh thường và theo dõi <code>INFO clients</code> (<code>connected_clients</code>).</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Nút vặn mở rộng</th>
      <th>Mở rộng thứ gì</th>
      <th>Tài nguyên bị tiêu thụ chính</th>
      <th>Khi nào nên dùng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>Worker({ concurrency })</code></td>
      <td>Số khe bất đồng bộ trong 1 tiến trình Node</td>
      <td>Thời gian event loop, RAM heap, bể kết nối DB</td>
      <td>Việc nặng I/O (email, webhook) tới khoảng 10–30 khe/tiến trình</td>
    </tr>
    <tr>
      <td>Thêm bản sao worker (<code>--scale</code>)</td>
      <td>Nhiều tiến trình OS trên nhiều nhân CPU / máy</td>
      <td>RAM nền mỗi container + socket blocking Redis + bể DB</td>
      <td>Việc nặng CPU (Sharp/PDF), tăng sẵn sàng (HA), hoặc khi 1 tiến trình đã chạm ngưỡng I/O</td>
    </tr>
    <tr>
      <td><code>queue.setGlobalConcurrency(N)</code></td>
      <td>Trần cứng chung cho TOÀN BỘ bản sao worker</td>
      <td>Không tốn thêm socket (kiểm nguyên tử trong Lua Redis)</td>
      <td>Bảo vệ DB yếu, cổng thanh toán hay API cũ khi vẫn cần chạy nhiều container dự phòng</td>
    </tr>
    <tr>
      <td>Tách hàng đợi &amp; đội worker riêng</td>
      <td>Vách ngăn (bulkhead — cô lập từng làn như vách tàu thuỷ để hàng đợi này tắc không làm kẹt hàng đợi khác)</td>
      <td>Thêm service worker riêng cho từng làn</td>
      <td>Ngăn lô việc chậm (báo cáo đêm) làm nghẽn việc gấp (OTP, xác nhận đặt phòng)</td>
    </tr>
  </tbody>
</table>

<h4>Chạy thử từng bước — Demo 1: 3 worker, <code>setGlobalConcurrency(5)</code> và gom kết nối TCP Redis</h4>
<p>Ta chạy kịch bản thật trên BullMQ 5 (<code>chay/job-8-3-mo-rong/01-mo-rong-worker-va-global-concurrency.mjs</code>) với một máy chủ Redis tạm cổng <code>18631</code>. <strong>Phần A</strong> bật 3 worker, mỗi worker <code>concurrency: 4</code> (tổng 12 khe cục bộ): lượt 1 thả tự do 18 job (mỗi job 80 ms), lượt 2 gọi <code>queue.setGlobalConcurrency(5)</code> ngay lúc đang chạy mà không khởi động lại worker nào để thấy <code>peakActive</code> bị kìm đúng ở mức <code>5/12</code>. <strong>Phần B</strong> đo thật chỉ số <code>connected_clients</code> của Redis khi tạo 3 Queue + 3 Worker bằng object cấu hình rời so với dùng chung 1 đối tượng <code>IORedis</code>.</p>
<p><em>Ghi chú khi tự chạy trên máy bạn (Node 22 LTS, macOS/Windows/Linux):</em> chép tệp vào dự án, thay <code>batRedisTam(18631)</code> bằng địa chỉ Redis Docker của bạn (ví dụ <code>127.0.0.1:6380</code> kèm <code>password</code> từ <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">Bài 0.2</a>), và gọi <code>await queue.obliterate({ force: true })</code> giữa các lần chạy lại nếu có bật AOF. Nếu viết bằng TypeScript <code>.ts</code>, Node chạy thẳng <code>node file.ts</code> từ bản 22.18+ / 23.6+ (bản Node 22 cũ hơn cần thêm cờ <code>--experimental-strip-types</code>).</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-8-3-mo-rong/01-mo-rong-worker-va-global-concurrency.mjs</span>
<span class="tok-comment">// Demo 1: Mở rộng nhiều Worker, giới hạn đồng thời toàn cục (setGlobalConcurrency)</span>
<span class="tok-comment">// và so sánh số kết nối TCP Redis khi tách rời vs dùng chung 1 instance IORedis.</span>
import IORedis from 'ioredis';
import { Queue, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function parseInfoField(infoText, field) {
  const m = infoText.match(new RegExp(&#96;^&#36;{field}:([^&#92;r&#92;n]+)&#96;, 'm'));
  return m ? m[1].trim() : 'unknown';
}

async function runBatch(queue, batchLabel, count, donePromise) {
  const t0 = Date.now();
  const jobs = Array.from({ length: count }, (_, i) =&gt; ({
    name: 'send-booking-email',
    data: { bookingId: &#96;BK-&#36;{batchLabel}-&#36;{i + 1}&#96; },
    opts: { removeOnComplete: true },
  }));
  await queue.addBulk(jobs);
  await donePromise;
  return Date.now() - t0;
}

const safetyTimer = setTimeout(() =&gt; {
  console.error('TIMEOUT: script exceeded 18s');
  process.exit(1);
}, 18000);
safetyTimer.unref();

const r = await batRedisTam(18631);
const connOpts = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
const inspect = new IORedis({ host: '127.0.0.1', port: r.port });

const queueName = 'labflow-scale';
let queue;
const workers = [];

try {
  console.log('=== PHẦN A: 3 WORKER × concurrency=4 (12 slot cục bộ) — KHÔNG GIỚI HẠN vs setGlobalConcurrency(5) ===');

  queue = new Queue(queueName, { connection: { host: '127.0.0.1', port: r.port } });
  await queue.waitUntilReady();

  let currentActive = 0;
  let peakActive = 0;
  let completedCount = 0;
  let targetCount = 0;
  let resolveBatch = null;
  let perWorker = { 'worker-1': 0, 'worker-2': 0, 'worker-3': 0 };

  for (const wName of ['worker-1', 'worker-2', 'worker-3']) {
    const w = new Worker(
      queueName,
      async () =&gt; {
        currentActive += 1;
        if (currentActive &gt; peakActive) peakActive = currentActive;
        perWorker[wName] += 1;
        await sleep(80);
        currentActive -= 1;
        completedCount += 1;
        if (completedCount === targetCount &amp;&amp; resolveBatch) {
          resolveBatch();
        }
        return { ok: true };
      },
      { name: wName, connection: connOpts, concurrency: 4 },
    );
    w.on('error', (err) =&gt; console.error(&#96;[&#36;{wName} error]&#96;, err.message));
    await w.waitUntilReady();
    workers.push(w);
  }

  <span class="tok-comment">// Lượt 1: Không đặt global concurrency (tổng 12 slot chạy tối đa)</span>
  currentActive = 0; peakActive = 0; completedCount = 0; targetCount = 18;
  perWorker = { 'worker-1': 0, 'worker-2': 0, 'worker-3': 0 };
  let done1 = new Promise((res) =&gt; { resolveBatch = res; });
  const ms1 = await runBatch(queue, 'UNCAP', 18, done1);
  console.log(
    &#96;Lượt 1 (chưa giới hạn toàn cục) | 18 job × 80ms | peakActive=&#36;{peakActive}/12 | elapsed=&#36;{ms1}ms | phân bổ=&#36;{JSON.stringify(perWorker)}&#96;,
  );

  <span class="tok-comment">// Lượt 2: Bật setGlobalConcurrency(5) — KHÔNG cần khởi động lại worker nào!</span>
  await queue.setGlobalConcurrency(5);
  const metaConcurrency = await inspect.hget(&#96;bull:&#36;{queueName}:meta&#96;, 'concurrency');
  const apiConcurrency = await queue.getGlobalConcurrency();
  console.log(
    &#96;Đã bật setGlobalConcurrency(5) | Redis HGET bull:&#36;{queueName}:meta concurrency = "&#36;{metaConcurrency}" | getGlobalConcurrency() = &#36;{apiConcurrency}&#96;,
  );

  currentActive = 0; peakActive = 0; completedCount = 0; targetCount = 18;
  perWorker = { 'worker-1': 0, 'worker-2': 0, 'worker-3': 0 };
  let done2 = new Promise((res) =&gt; { resolveBatch = res; });
  const ms2 = await runBatch(queue, 'CAP5', 18, done2);
  console.log(
    &#96;Lượt 2 (globalConcurrency=5)    | 18 job × 80ms | peakActive=&#36;{peakActive}/12 | elapsed=&#36;{ms2}ms | phân bổ=&#36;{JSON.stringify(perWorker)}&#96;,
  );

  await queue.removeGlobalConcurrency();
  const afterRemove = await queue.getGlobalConcurrency();
  console.log(&#96;Sau removeGlobalConcurrency()   | getGlobalConcurrency() = &#36;{afterRemove}&#96;);

  await Promise.all(workers.map((w) =&gt; w.close()));
  workers.length = 0;
  await queue.close();
  queue = null;

  console.log('');
  console.log('=== PHẦN B: ĐẾM KẾT NỐI TCP REDIS — OBJECT CẤU HÌNH RỜI vs DÙNG CHUNG 1 IOREDIS ===');
  await sleep(60);
  const baseClients = Number(parseInfoField(await inspect.info('clients'), 'connected_clients'));

  <span class="tok-comment">// Cách 1: Truyền plain object cho 3 Queue + 3 Worker -&gt; 3×1 + 3×2 = 9 kết nối mới</span>
  const sepQueues = [];
  const sepWorkers = [];
  for (let i = 1; i &lt;= 3; i += 1) {
    const q = new Queue(&#96;sep-q-&#36;{i}&#96;, { connection: { host: '127.0.0.1', port: r.port } });
    const w = new Worker(&#96;sep-q-&#36;{i}&#96;, async () =&gt; ({ ok: true }), { connection: connOpts, concurrency: 2 });
    w.on('error', () =&gt; {});
    await Promise.all([q.waitUntilReady(), w.waitUntilReady()]);
    sepQueues.push(q);
    sepWorkers.push(w);
  }
  const sepClients = Number(parseInfoField(await inspect.info('clients'), 'connected_clients'));
  console.log(
    &#96;Cách 1 (plain config object, 3 Queue + 3 Worker): connected_clients=&#36;{sepClients} (tăng +&#36;{sepClients - baseClients} kết nối TCP)&#96;,
  );
  await Promise.all(sepWorkers.map((w) =&gt; w.close()));
  await Promise.all(sepQueues.map((q) =&gt; q.close()));
  await sleep(60);

  <span class="tok-comment">// Cách 2: Dùng chung 1 instance IORedis -&gt; 1 kết nối chung + 3 blocking = 4 kết nối mới</span>
  const sharedConn = new IORedis({ host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null });
  const shQueues = [];
  const shWorkers = [];
  for (let i = 1; i &lt;= 3; i += 1) {
    const q = new Queue(&#96;shared-q-&#36;{i}&#96;, { connection: sharedConn });
    const w = new Worker(&#96;shared-q-&#36;{i}&#96;, async () =&gt; ({ ok: true }), { connection: sharedConn, concurrency: 2 });
    w.on('error', () =&gt; {});
    await Promise.all([q.waitUntilReady(), w.waitUntilReady()]);
    shQueues.push(q);
    shWorkers.push(w);
  }
  const shClients = Number(parseInfoField(await inspect.info('clients'), 'connected_clients'));
  console.log(
    &#96;Cách 2 (1 shared IORedis,    3 Queue + 3 Worker): connected_clients=&#36;{shClients} (tăng +&#36;{shClients - baseClients} kết nối TCP)&#96;,
  );
  console.log(
    &#96;Tiết kiệm kết nối trên mỗi tiến trình: &#36;{(sepClients - baseClients)} -&gt; &#36;{(shClients - baseClients)} TCP sockets&#96;,
  );

  await Promise.all(shWorkers.map((w) =&gt; w.close()));
  await Promise.all(shQueues.map((q) =&gt; q.close()));
  await sharedConn.quit();
} finally {
  await Promise.all(workers.map((w) =&gt; w.close().catch(() =&gt; {})));
  if (queue) await queue.close().catch(() =&gt; {});
  await inspect.quit().catch(() =&gt; {});
  await r.tat();
}</code></pre>
<p>Kết quả chạy thật một lần trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — máy bạn sẽ cho thời gian và phân bổ từng worker dao động nhẹ):</p>
<div class="out">=== PHẦN A: 3 WORKER × concurrency=4 (12 slot cục bộ) — KHÔNG GIỚI HẠN vs setGlobalConcurrency(5) ===
Lượt 1 (chưa giới hạn toàn cục) | 18 job × 80ms | peakActive=12/12 | elapsed=169ms | phân bổ={"worker-1":6,"worker-2":8,"worker-3":4}
Đã bật setGlobalConcurrency(5) | Redis HGET bull:labflow-scale:meta concurrency = "5" | getGlobalConcurrency() = 5
Lượt 2 (globalConcurrency=5)    | 18 job × 80ms | peakActive=5/12 | elapsed=330ms | phân bổ={"worker-1":4,"worker-2":6,"worker-3":8}
Sau removeGlobalConcurrency()   | getGlobalConcurrency() = null

=== PHẦN B: ĐẾM KẾT NỐI TCP REDIS — OBJECT CẤU HÌNH RỜI vs DÙNG CHUNG 1 IOREDIS ===
Cách 1 (plain config object, 3 Queue + 3 Worker): connected_clients=10 (tăng +9 kết nối TCP)
Cách 2 (1 shared IORedis,    3 Queue + 3 Worker): connected_clients=5 (tăng +4 kết nối TCP)
Tiết kiệm kết nối trên mỗi tiến trình: 9 -&gt; 4 TCP sockets</div>

<p>Hãy đọc kỹ từng con số. Ở Lượt 1, 18 job × 80 ms chạy trong 2 đợt (<code>12 + 6</code>), xong sau <code>169 ms</code> với <code>peakActive = 12/12</code>. Ở Lượt 2, chỉ một lệnh <code>queue.setGlobalConcurrency(5)</code> ghi <code>"5"</code> vào khoá <code>bull:labflow-scale:meta</code>; cả 3 worker lập tức tuân theo trần chung (<code>peakActive = 5/12</code>, 4 đợt = <code>330 ms</code>) mà không cần khởi động lại. Ở Phần B, truyền chung một đối tượng <code>IORedis</code> đã cắt số socket TCP Redis trên mỗi tiến trình từ <code>9</code> xuống <code>4</code> (tiết kiệm hơn một nửa — tiến trình càng nhiều hàng đợi thì tiết kiệm càng lớn).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tự động mở rộng (autoscale) worker I/O theo phần trăm CPU, hoặc nhân bản container mà quên tính trần hạ tầng phía sau.</strong> Worker gửi email hay gọi webhook dành gần hết thời gian chờ socket mạng, nên CPU thường rất thấp (chỉ vài % đến vài chục %) ngay cả khi hàng đợi đang ùn ứ dày đặc! Nếu bạn cấu hình mở rộng theo CPU%, hệ thống sẽ không bao giờ thêm worker lúc cần — hãy mở rộng dựa trên <code>oldest_waiting_seconds</code> (tuổi job chờ lâu nhất) hoặc độ dài hàng đợi. Ngược lại, nếu bộ tự mở rộng bật từ 2 lên 12 container worker mà không kiểm <code>max_connections</code> của PostgreSQL, chính đội worker của bạn sẽ chiếm sạch kết nối CSDL và đánh sập API người dùng đang vào web.</p></div>

<h3>2. Giải phẫu bộ nhớ Redis cho BullMQ: RAM thật sự chảy đi đâu và cách dự toán</h3>
<p>Quay lại trung tâm phân loại bưu kiện: RAM của Redis chính là <strong>diện tích mặt sàn phân loại</strong>, không phải kho lưu trữ dài hạn. Mọi byte nằm trong Redis đều chiếm RAM vật lý (xem <a href="/courses/redis/learn?lessonSlug=rd-9-1-bo-nho-di-dau">Redis 9.1</a> về cơ chế cấp phát bên trong Redis). Khi Redis chạy BullMQ bỗng phình từ 50 MB lên 1,5 GB dù <code>waiting = 0</code>, bộ nhớ hầu như luôn nằm ở một trong sáu ngăn sau:</p>
<ol>
  <li><strong>Hash của từng job (<code>&lt;prefix&gt;:&lt;queue&gt;:&lt;id&gt;</code>):</strong> chứa <code>data</code> (dữ liệu đầu vào), <code>opts</code>, <code>returnvalue</code> (giá trị hàm worker trả về!) và <code>stacktrace</code> (dấu vết lỗi dài hàng kilobyte trên job thất bại).</li>
  <li><strong>Nhật ký job (<code>&lt;prefix&gt;:&lt;queue&gt;:&lt;id&gt;:logs</code>):</strong> một danh sách Redis LIST được tạo ra mỗi khi code gọi <code>job.log(...)</code>.</li>
  <li><strong>Các chỉ mục trạng thái:</strong> <code>:wait</code>, <code>:active</code>, <code>:delayed</code>, <code>:prioritized</code>, <code>:completed</code>, <code>:failed</code>. Từng mục nhỏ nhưng sẽ phình không phanh nếu để <code>removeOnComplete</code> hoặc <code>removeOnFail</code> bằng <code>false</code> (giá trị mặc định của BullMQ!).</li>
  <li><strong>Luồng sự kiện (<code>Stream &lt;prefix&gt;:&lt;queue&gt;:events</code>):</strong> BullMQ ghi các sự kiện <code>added</code>, <code>active</code>, <code>completed</code>, <code>failed</code> vào Stream này cho <code>QueueEvents</code> đọc. Trong <code>bullmq@5.81.6</code> (<code>classes/queue.js</code>), trần mặc định là <code>streams.events.maxLen = 10000</code> — và điểm cực kỳ ít người biết là sự kiện <code>completed</code> trong Stream <strong>mang theo cả chuỗi JSON của <code>returnvalue</code></strong>! Bạn có thể hạ trần lúc tạo Queue bằng <code>streams: { events: { maxLen: 1000 } }</code> hoặc cắt tay bất cứ lúc nào bằng <code>await queue.trimEvents(maxLen)</code>.</li>
  <li><strong>Bộ nhớ nền &amp; phân mảnh bộ cấp phát (allocator fragmentation):</strong> script Lua của BullMQ nạp sẵn vào Redis chỉ chiếm khoảng vài chục KB (Demo 2 bên dưới đo <code>used_memory_scripts</code> = 17,5 KB cho mỗi máy chủ Redis), trong khi bộ cấp phát jemalloc đôi khi giữ lại các trang nhớ vừa giải phóng trên RSS (<code>mem_fragmentation_ratio = used_memory_rss / used_memory</code>). Lưu ý thực tế: trên một Redis mới tinh rất nhỏ (&lt; 10 MB), <code>frag_ratio</code> tự nhiên nhảy 3–9 chỉ vì kích thước tiến trình nền; chỉ cần lo ngại khi một Redis <em>lớn</em> (hàng trăm MB trở lên) giữ tỉ lệ này liên tục trên ~1,5.</li>
  <li><strong>Khoảng đệm Copy-on-Write (COW — sao chép khi ghi) lúc <code>fork()</code> lưu đĩa:</strong> Khi Redis chụp ảnh RDB (<code>BGSAVE</code>) hoặc viết lại nhật ký AOF (<code>BGREWRITEAOF</code>) — xem <a href="/courses/redis/learn?lessonSlug=rd-9-3-rdb">Redis 9.3</a> và <a href="/courses/redis/learn?lessonSlug=rd-9-4-aof">Redis 9.4</a> — hệ điều hành gọi <code>fork()</code> tách tiến trình con. Trong lúc tiến trình con ghi đĩa, mọi trang RAM bị job BullMQ mới sửa đổi sẽ bị nhân đôi trong RAM. Lúc tải ghi dày đặc, RAM đỉnh có thể tạm thời phình gần gấp đôi.</li>
</ol>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Trần RAM Container / Máy chủ</span><span class="lz-v">Giới hạn cứng của hệ điều hành (ví dụ <code>mem_limit: 1024m</code> trên VPS 6 GB). Vượt ngưỡng này là Linux OOM Killer giết tiến trình (<code>exit 137</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Khoảng đệm COW &amp; Buffer (35–45%)</span><span class="lz-v">Chừa NGOÀI <code>maxmemory</code> cho <code>fork()</code> Copy-on-Write khi chạy AOF rewrite/RDB, bộ đệm xuất mạng và phân mảnh jemalloc.</span></div>
  <div class="lz-layer"><span class="lz-k">Trần Redis <code>maxmemory</code> (55–65%)</span><span class="lz-v">Cấu hình tường minh (ví dụ <code>--maxmemory 512mb</code> trong container 1 GB) đi kèm <code>--maxmemory-policy noeviction</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Ngưỡng cảnh báo (~70–75% maxmemory)</span><span class="lz-v">Gọi người trực sớm (Bài 8.1) khi vẫn còn 25% chỗ trống để worker tiếp tục đóng job sạch sẽ.</span></div>
  <div class="lz-layer"><span class="lz-k">Tập dữ liệu sống của BullMQ</span><span class="lz-v">Hash job đang chờ/chạy/trễ (payload chỉ chứa ID, <code>returnvalue</code> gọn) + lịch sử <code>completed</code>/<code>failed</code> có giới hạn + Stream <code>:events</code> có trần.</span></div>
</div>

<h4>Công thức ước lượng RAM Redis trên giấy nháp (back-of-the-envelope)</h4>
<pre><code class="language-text">RAM dữ liệu ước tính ~= (N_chờ + N_hẹn_trễ + N_giữ_completed + N_giữ_failed) x Số_Byte_Mỗi_Job
                      + RAM_Stream_events + RAM_nền_cố_định

Ví dụ ước lượng (LabFlow Notify — giả định minh hoạ để bạn tự thay số):
- Đợt tồn đọng xấu nhất 1 giờ mất SMTP: 20.000 job đang chờ (waiting)
- Nhắc lịch 24h đang hẹn giờ:          30.000 job hẹn trễ (delayed)
- Lịch sử giữ lại tra cứu:              1.000 completed + 2.000 failed
- Tổng job sống đồng thời trong Redis:  53.000 job
- Trường hợp 1 (Gọn, ~1 KB/job):        53.000 x 1 KB  ~=  53 MB  =&gt; maxmemory 256 MB (container 512 MB) rất thoáng!
- Trường hợp 2 (Phình, ~14 KB/job):     53.000 x 14 KB ~= 742 MB  =&gt; cần maxmemory 1,5 GB (container 3 GB)!</code></pre>

<h4>Chạy thử từng bước — Demo 2: Soi từng kilobyte giữa job phình và job chuẩn production</h4>
<p>Giờ hãy đo thật từng byte trong Redis bằng <code>chay/job-8-3-mo-rong/02-giai-phau-bo-nho-redis.mjs</code> trên hai máy chủ Redis tạm sạch hoàn toàn (<code>18632</code> và <code>18635</code>). Để ý một mẹo cực đáng giá khi chẩn đoán Redis: lệnh <code>MEMORY USAGE &lt;key&gt;</code> nếu KHÔNG truyền <code>SAMPLES 0</code> sẽ chỉ lấy mẫu mặc định 5 trường (field) của Hash nên rất dễ bỏ sót đúng hai trường to nhất là <code>data</code> và <code>returnvalue</code>! Truyền <code>SAMPLES 0</code> ép Redis cộng đủ mọi trường.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-8-3-mo-rong/02-giai-phau-bo-nho-redis.mjs</span>
<span class="tok-comment">// Demo 2: Giải phẫu bộ nhớ Redis cho BullMQ — đo thực tế payload lớn + returnvalue lớn</span>
<span class="tok-comment">// + job.log() + removeOnComplete: false + :events mặc định vs cấu hình gọn production.</span>
import IORedis from 'ioredis';
import { Queue, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

function parseInfoField(infoText, field) {
  const m = infoText.match(new RegExp(&#96;^&#36;{field}:([^&#92;r&#92;n]+)&#96;, 'm'));
  return m ? m[1].trim() : 'unknown';
}

function fmtKB(bytes) {
  return &#96;&#36;{(bytes / 1024).toFixed(1)} KB&#96;;
}

async function runScenario({ port, label, queueName, totalJobs, queueOpts, jobDataFn, jobOpts, handlerFn, trimAfter = false }) {
  const r = await batRedisTam(port);
  const inspect = new IORedis({ host: '127.0.0.1', port: r.port });
  const connOpts = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
  let queue;
  let worker;

  try {
    queue = new Queue(queueName, { connection: { host: '127.0.0.1', port: r.port }, ...queueOpts });
    await queue.waitUntilReady();

    let done = 0;
    let resolveAll;
    const allDone = new Promise((res) =&gt; { resolveAll = res; });

    worker = new Worker(
      queueName,
      async (job) =&gt; {
        const res = await handlerFn(job);
        done += 1;
        if (done === totalJobs) resolveAll();
        return res;
      },
      { connection: connOpts, concurrency: 10 },
    );
    worker.on('error', (err) =&gt; console.error(&#96;[&#36;{label} error]&#96;, err.message));
    await worker.waitUntilReady();

    <span class="tok-comment">// Đo nền SAU KHI Queue/Worker đã nối xong</span>
    const infoBefore = await inspect.info('memory');
    const memBefore = Number(parseInfoField(infoBefore, 'used_memory'));
    const scriptsMem = Number(parseInfoField(infoBefore, 'used_memory_scripts'));

    const batch = Array.from({ length: totalJobs }, (_, i) =&gt; ({
      name: 'process-booking',
      data: jobDataFn(i + 1),
      opts: jobOpts,
    }));
    await queue.addBulk(batch);
    await allDone;

    await worker.close();
    worker = null;

    const infoAfter = await inspect.info('memory');
    const memAfter = Number(parseInfoField(infoAfter, 'used_memory'));
    const memRss = Number(parseInfoField(infoAfter, 'used_memory_rss'));
    const fragRatio = parseInfoField(infoAfter, 'mem_fragmentation_ratio');
    const delta = memAfter - memBefore;
    const dbsize = await inspect.dbsize();

    const sampleJobKey = &#96;bull:&#36;{queueName}:&#36;{totalJobs}&#96;;
    const sampleLogKey = &#96;bull:&#36;{queueName}:&#36;{totalJobs}:logs&#96;;
    const eventsKey = &#96;bull:&#36;{queueName}:events&#96;;

    <span class="tok-comment">// SAMPLES 0 buộc Redis cộng đủ mọi field của Hash (gồm data và returnvalue)</span>
    const sampleJobBytes = await inspect.call('MEMORY', 'USAGE', sampleJobKey, 'SAMPLES', '0');
    const sampleLogBytes = await inspect.call('MEMORY', 'USAGE', sampleLogKey, 'SAMPLES', '0');
    const eventsLen = await inspect.xlen(eventsKey);
    const eventsBytes = await inspect.call('MEMORY', 'USAGE', eventsKey, 'SAMPLES', '0');
    const counts = await queue.getJobCounts('completed', 'failed', 'waiting');

    console.log(&#96;--- &#36;{label} (&#36;{totalJobs} job) ---&#96;);
    console.log(
      &#96;used_memory tăng thêm cho job: +&#36;{fmtKB(delta)} (nền sau nạp Lua=&#36;{fmtKB(memBefore)}, trong đó scripts=&#36;{fmtKB(scriptsMem)})&#96;,
    );
    console.log(
      &#96;used_memory=&#36;{fmtKB(memAfter)} | RSS=&#36;{fmtKB(memRss)} | frag_ratio=&#36;{fragRatio} | DBSIZE=&#36;{dbsize} khoá | counts=&#36;{JSON.stringify(counts)}&#96;,
    );
    console.log(
      &#96;MEMORY USAGE (SAMPLES 0) 1 job Hash (&#36;{sampleJobKey}) = &#36;{sampleJobBytes ? fmtKB(sampleJobBytes) : '0 KB'} | :logs = &#36;{sampleLogBytes ? fmtKB(sampleLogBytes) : '0 KB'}&#96;,
    );
    console.log(
      &#96;Stream :events | XLEN=&#36;{eventsLen} mục | MEMORY USAGE=&#36;{eventsBytes ? fmtKB(eventsBytes) : '0 KB'}&#96;,
    );

    if (trimAfter) {
      await queue.trimEvents(50);
      const eventsLenAfterTrim = await inspect.xlen(eventsKey);
      const eventsBytesAfterTrim = await inspect.call('MEMORY', 'USAGE', eventsKey, 'SAMPLES', '0');
      console.log(
        &#96;Sau queue.trimEvents(50) -&gt; XLEN=&#36;{eventsLenAfterTrim} mục | MEMORY USAGE=&#36;{fmtKB(eventsBytesAfterTrim)}&#96;,
      );
    }

    return { delta, sampleJobBytes, eventsLen, dbsize };
  } finally {
    if (worker) await worker.close().catch(() =&gt; {});
    if (queue) await queue.close().catch(() =&gt; {});
    await inspect.quit().catch(() =&gt; {});
    await r.tat();
  }
}

const safetyTimer = setTimeout(() =&gt; {
  console.error('TIMEOUT: script exceeded 18s');
  process.exit(1);
}, 18000);
safetyTimer.unref();

const fakeBase64Photo = 'A'.repeat(8192);   <span class="tok-comment">// 8 KB ảnh base64 nhét nhầm vào job.data</span>
const fakeHtmlReport = '&lt;p&gt;'.repeat(1024);  <span class="tok-comment">// 4 KB HTML trả nhầm trong returnvalue</span>

const bloat = await runScenario({
  port: 18632,
  label: 'KỊCH BẢN A — PHÌNH BỘ NHỚ (payload 8KB + returnvalue 4KB + 4 job.log + giữ hết)',
  queueName: 'labflow-bloat',
  totalJobs: 100,
  queueOpts: {},
  jobDataFn: (n) =&gt; ({ bookingId: &#96;BK-&#36;{n}&#96;, photoBase64: fakeBase64Photo }),
  jobOpts: { removeOnComplete: false, removeOnFail: false },
  handlerFn: async (job) =&gt; {
    await job.log('Bắt đầu tải dữ liệu đặt phòng');
    await job.log('Kiểm tra ảnh minh chứng');
    await job.log('Gọi cổng gửi email');
    await job.log('Hoàn tất gửi email xác nhận');
    return { status: 'sent', renderedHtml: fakeHtmlReport };
  },
});

console.log('');

const lean = await runScenario({
  port: 18635,
  label: 'KỊCH BẢN B — CHUẨN PRODUCTION (chỉ ID + return gọn + giữ 20 job + maxLen=200)',
  queueName: 'labflow-lean',
  totalJobs: 100,
  queueOpts: {
    streams: { events: { maxLen: 200 } },
    defaultJobOptions: {
      removeOnComplete: { count: 20 },
      removeOnFail: { count: 50 },
    },
  },
  jobDataFn: (n) =&gt; ({ bookingId: &#96;BK-&#36;{n}&#96;, assetKey: &#96;r2://labflow/bk-&#36;{n}.webp&#96; }),
  jobOpts: {},
  handlerFn: async () =&gt; ({ ok: true }),
  trimAfter: true,
});

console.log('');
console.log(
  &#96;TỔNG KẾT SO SÁNH: Kịch bản A tốn +&#36;{fmtKB(bloat.delta)} vs Kịch bản B tốn +&#36;{fmtKB(lean.delta)} (giảm &#36;{(bloat.delta / lean.delta).toFixed(1)}× RAM cho cùng 100 job!)&#96;,
);</code></pre>
<p>Kết quả chạy thật trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6):</p>
<div class="out">--- KỊCH BẢN A — PHÌNH BỘ NHỚ (payload 8KB + returnvalue 4KB + 4 job.log + giữ hết) (100 job) ---
used_memory tăng thêm cho job: +2396.2 KB (nền sau nạp Lua=1325.3 KB, trong đó scripts=17.5 KB)
used_memory=3721.5 KB | RSS=11136.0 KB | frag_ratio=3.25 | DBSIZE=205 khoá | counts={"completed":100,"failed":0,"waiting":0,"paused":0}
MEMORY USAGE (SAMPLES 0) 1 job Hash (bull:labflow-bloat:100) = 14.4 KB | :logs = 0.2 KB
Stream :events | XLEN=401 mục | MEMORY USAGE=442.6 KB

--- KỊCH BẢN B — CHUẨN PRODUCTION (chỉ ID + return gọn + giữ 20 job + maxLen=200) (100 job) ---
used_memory tăng thêm cho job: +571.9 KB (nền sau nạp Lua=1325.3 KB, trong đó scripts=17.5 KB)
used_memory=1897.1 KB | RSS=6912.0 KB | frag_ratio=8.82 | DBSIZE=25 khoá | counts={"completed":20,"failed":0,"waiting":0,"paused":0}
MEMORY USAGE (SAMPLES 0) 1 job Hash (bull:labflow-lean:100) = 1.0 KB | :logs = 0 KB
Stream :events | XLEN=301 mục | MEMORY USAGE=18.6 KB
Sau queue.trimEvents(50) -&gt; XLEN=119 mục | MEMORY USAGE=9.6 KB

TỔNG KẾT SO SÁNH: Kịch bản A tốn +2396.2 KB vs Kịch bản B tốn +571.9 KB (giảm 4.2× RAM cho cùng 100 job!)</div>

<p>Hãy để ý ba phát hiện rất thật từ bảng đo trên:</p>
<ul>
  <li><strong>Một Hash job phình nặng tới <code>14,4 KB</code> so với <code>1,0 KB</code>:</strong> chỉ 100 job phình đã để lại <code>205</code> khoá và ngốn <code>+2.396,2 KB</code> (hơn 2,3 MB). Nhân lên 100.000 job là mất ngay ~2,3 GB RAM Redis — trong khi Kịch bản B giữ <code>DBSIZE = 25</code> ổn định có chặn trần (mức tăng <code>+571,9 KB</code> trong lần đo này chưa tách được thành phần cụ thể; nó gồm 20 Hash job giữ lại (~20 KB), luồng <code>:events</code> (<code>18,6 KB</code>) và các cấu trúc nội bộ / bộ đệm Redis cấp phát trong lúc chạy — không thể quy cho script Lua vì <code>used_memory_scripts</code> chỉ là <code>17,5 KB</code>).</li>
  <li><strong><code>Stream :events</code> phình lên <code>442,6 KB</code> chỉ với 401 mục ở Kịch bản A so với <code>18,6 KB</code> ở Kịch bản B (nhỏ hơn 23,8 lần!):</strong> bởi vì BullMQ chép luôn chuỗi JSON <code>returnvalue</code> 4 KB vào sự kiện <code>completed</code> trong <code>:events</code>!</li>
  <li><strong>Cắt gần đúng (<code>~</code> — mặc định của BullMQ, không phải <code>maxLen</code> bị lỗi!):</strong> Thấy rõ đặt <code>maxLen: 200</code> vẫn còn <code>XLEN = 301</code> và <code>trimEvents(50)</code> cắt xuống <code>XLEN = 119</code>. BullMQ mặc định dùng <code>~</code> (cắt gần đúng) trong cả lệnh <code>XADD MAXLEN ~</code> lẫn <code>trimEvents()</code>: dấu <code>~</code> nghĩa là Redis cắt theo từng khối khoảng 100 mục (gọi là <em>macro-node</em> bên trong bộ nhớ), nên có thể dư vài chục mục so với ngưỡng đặt. Nếu tự chạy lệnh Redis <code>XTRIM</code> và muốn cắt chính xác tuyệt đối, hãy dùng dấu <code>=</code> (ví dụ <code>XTRIM key MAXLEN = 50</code>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — trả về (<code>return</code>) đối tượng khổng lồ từ hàm xử lý worker.</strong> Bạn đã rất cẩn thận giữ <code>job.data</code> siêu gọn (chỉ gửi <code>{ bookingId }</code> như <a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">Bài 1.3</a>), vậy mà RAM Redis vẫn leo dốc. Hãy kiểm dòng cuối hàm worker: bạn có đang <code>return renderedPdfHtml</code> hay <code>return fullDatabaseRows</code> không? BullMQ tuần tự hoá mọi giá trị trả về vào CẢ trường <code>returnvalue</code> của Hash job LẪN vào luồng <code>:events</code> — nên dù bạn bật <code>removeOnComplete: true</code>, giá trị trả về nặng vẫn làm phình <code>:events</code> (tối đa 10.000 mục mặc định). Trừ khi một luồng cha–con (<a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">Bài 5.1</a>) cần tóm tắt nhỏ, hãy chỉ trả về <code>{ ok: true }</code> hoặc khoá lưu trữ trên R2.</p></div>

<h3>3. Vì sao BullMQ BẮT BUỘC <code>maxmemory-policy noeviction</code> — và thảm hoạ thật khi dùng <code>allkeys-lru</code></h3>
<p>Ở <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Redis 9.2</a>, bạn đã học tám chính sách đẩy khoá (eviction policy) của Redis. Với một <strong>bộ đệm (cache)</strong> như trang sản phẩm, <code>allkeys-lru</code> rất hợp lý: vứt bớt trang cũ ít người xem chỉ khiến lần sau đọc lại từ PostgreSQL chậm hơn vài mili-giây. Nó giống một <strong>kệ tờ rơi quảng cáo</strong> — bỏ bớt tờ rơi cũ lấy chỗ cho tờ mới chẳng ai thiệt hại gì.</p>
<p>BullMQ <strong>KHÔNG phải bộ đệm</strong>. Nó là một máy trạng thái trải trên nhiều khoá liên đới mà các script Lua mặc định mọi mảnh siêu dữ liệu đều còn sống cho tới khi chính BullMQ xoá. Hãy tưởng tượng một lao công tự động xông vào sàn phân loại bưu kiện mỗi khi sàn đầy 100% rồi bốc đại bưu kiện, sổ phân luồng hoặc thẻ khoá đang giao hàng đem vứt ra bãi rác:</p>
<ul>
  <li><strong>Với <code>allkeys-lru</code> / <code>allkeys-lfu</code> / <code>allkeys-random</code>:</strong> Redis hoàn toàn không hiểu mối quan hệ giữa các khoá của BullMQ. Nó có thể đẩy mất Hash của một job đang chờ (<code>bull:q:42</code>) trong khi ID vẫn nằm chơ vơ trong <code>:wait</code> — hoặc đẩy luôn cả danh sách <code>:wait</code> khiến hàng loạt job bốc hơi — hoặc đẩy khoá đếm <code>bull:q:id</code> khiến bộ đếm quay về <code>1</code> và ghi đè job khác — hoặc đẩy <code>bull:q:meta</code> làm mất sạch trần <code>globalConcurrency</code> và rate limit! Đáng sợ nhất: <strong>producer KHÔNG nhận bất kỳ lỗi nào</strong>; màn hình báo xanh rì trong khi đơn đặt phòng của khách biến mất không dấu vết.</li>
  <li><strong>Với <code>volatile-lru</code> / <code>volatile-ttl</code> (vẫn hỏng nặng!):</strong> Rất nhiều người mới nghĩ "để <code>volatile-lru</code> thì chỉ xoá khoá có TTL, job không có TTL sẽ an toàn". Sai lầm chết người! BullMQ chắc chắn đặt TTL (<code>PX</code>) lên chính <strong>khoá giữ job đang chạy (<code>bull:q:&lt;id&gt;:lock</code>)</strong> và <strong>bộ đếm giới hạn tần suất (<code>:limiter</code>)</strong>, cùng <strong>khoá chống trùng (<code>bull:q:de:*</code>) khi đặt <code>ttl</code></strong> (ở chế độ Simple không đặt <code>ttl</code>, khoá chống trùng sống đến khi job xong). Khi thiếu RAM, <code>volatile-lru</code> nhắm đúng khoá <code>:lock</code> để xoá trước — khiến bộ kiểm tra treo (<a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Bài 2.3</a>) tưởng worker đang chạy bị chết và giao luôn job đó cho worker thứ hai chạy TRÙNG!</li>
  <li><strong>Với <code>noeviction</code> (chính sách an toàn DUY NHẤT):</strong> Khi chạm trần <code>maxmemory</code>, Redis từ chối lệnh ghi mới bằng một lỗi rõ ràng: <code>OOM command not allowed when used memory &gt; 'maxmemory'.</code> Không một khoá nào đang có bị đụng tới nên job đang chờ không bị mất. Producer biết ngay Redis đang đầy (có thể trả <code>503</code> hoặc để bảng Outbox trong PostgreSQL ở <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Bài 6.2</a> giữ an toàn rồi đẩy lại sau), trong khi các lệnh đọc và xoá (<code>DEL</code>/<code>UNLINK</code>) vẫn chạy bình thường; tuy nhiên worker chỉ hoàn tất được job khi Redis còn chỗ ghi (nên phải cảnh báo sớm ở 70–75% hoặc dọn bớt RAM trước rồi mới xả sạch hàng đợi).</li>
</ul>
<p>Chính BullMQ cũng tự kiểm điều này mỗi khi khởi động: trong <code>bullmq@5.81.6</code> (tệp <code>classes/redis-connection.js</code>), hàm <code>getRedisVersionAndType()</code> đọc trường <code>maxmemory_policy:</code> từ lệnh <code>INFO</code> và in cảnh báo <code>IMPORTANT! Eviction policy is &lt;policy&gt;. It should be "noeviction"</code> ngay khi thấy cấu hình khác.</p>

<div class="callout warn"><p><strong>Lưu ý vận hành trung thực về <code>noeviction</code>:</strong> Khi Redis đã kẹt cứng 100% <code>maxmemory</code>, ngay cả lúc worker hoàn tất job đang chạy, script Lua <code>moveToFinished</code> vẫn có thao tác ghi (<code>XADD :events</code>, <code>ZADD :completed</code>) nên cũng có thể bị Redis trả <code>OOM</code> cho tới khi RAM hạ xuống dưới trần. Vì thế <code>noeviction</code> LUÔN phải đi kèm <strong>cảnh báo sớm ở mức 70%–75% <code>maxmemory</code></strong> (<a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Bài 8.1</a>) để bạn kịp dọn bớt lịch sử hoặc nới <code>maxmemory</code> <em>trước khi</em> chạm 100%.</p></div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Redis chạm 100%</span><span class="lz-t">allkeys-lru (Thảm hoạ)</span><span class="lz-d">Producer nhận <code>OK</code>; Redis âm thầm xoá <code>:wait</code>, Hash job, <code>:lock</code> hoặc <code>:id</code>. Job bốc hơi hoặc chạy trùng mà không có cảnh báo.</span></div>
  <div class="lz-step"><span class="lz-k">Redis chạm 100%</span><span class="lz-t">noeviction (Dừng an toàn)</span><span class="lz-d">Redis chặn lệnh ghi mới bằng lỗi <code>OOM</code> rõ ràng. Toàn bộ job đang chờ, khoá và siêu dữ liệu còn nguyên 100% (<code>evicted_keys = 0</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Áp lực ngược</span><span class="lz-t">Producer / Outbox giữ việc</span><span class="lz-d">API ghi log lỗi / trả <code>503</code>, hoặc Transactional Outbox giữ dòng sự kiện an toàn trong PostgreSQL.</span></div>
  <div class="lz-step"><span class="lz-k">Hồi phục</span><span class="lz-t">Dọn RAM &amp; xả sạch 100%</span><span class="lz-d">Ops cắt <code>:events</code> / dọn job cũ / nới <code>maxmemory</code> để Redis có lại chỗ ghi; worker chạy tiếp và hoàn tất từng job đang chờ.</span></div>
</div>

<h4>Chạy thử từng bước — Demo 3: <code>allkeys-lru</code> xoá sạch 5 job VIP trong im lặng vs <code>noeviction</code> bảo toàn 5/5</h4>
<p>Xem tận mắt bằng kịch bản <code>chay/job-8-3-mo-rong/03-noeviction-vs-allkeys-lru.mjs</code>. Cả hai Redis tạm đều đặt trần hẹp <code>--maxmemory 2mb</code> và nhận sẵn 5 job đặt phòng VIP (<code>vip-1</code> đến <code>vip-5</code>), sau đó bị bơm liên tục các khoá 8 KB (mô phỏng dùng chung Redis cache hoặc bão dữ liệu):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-8-3-mo-rong/03-noeviction-vs-allkeys-lru.mjs</span>
<span class="tok-comment">// Demo 3: So sánh tận mắt khi Redis chạm trần maxmemory=2mb:</span>
<span class="tok-comment">// - Redis A (allkeys-lru): âm thầm XÓA mất các job VIP đang chờ trong hàng đợi mà không báo lỗi!</span>
<span class="tok-comment">// - Redis B (noeviction): từ chối lệnh ghi mới bằng lỗi OOM rõ ràng, bảo toàn 100% job VIP,</span>
<span class="tok-comment">//   và sau khi dọn rác RAM thì Worker chạy trọn vẹn 5/5 job VIP.</span>
import IORedis from 'ioredis';
import { Queue, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

function parseInfoField(infoText, field) {
  const m = infoText.match(new RegExp(&#96;^&#36;{field}:([^&#92;r&#92;n]+)&#96;, 'm'));
  return m ? m[1].trim() : 'unknown';
}

const safetyTimer = setTimeout(() =&gt; {
  console.error('TIMEOUT: script exceeded 18s');
  process.exit(1);
}, 18000);
safetyTimer.unref();

const vipIds = ['vip-1', 'vip-2', 'vip-3', 'vip-4', 'vip-5'];
const junkPayload = 'X'.repeat(8192); <span class="tok-comment">// 8 KB mỗi key rác/cache</span>

async function runExperiment({ port, policy, label }) {
  const r = await batRedisTam(port, ['--maxmemory', '2mb', '--maxmemory-policy', policy]);
  const redis = new IORedis({ host: '127.0.0.1', port: r.port });
  const queueName = 'labflow-vip';
  let queue;
  let worker;

  try {
    console.log(&#96;=== &#36;{label} (--maxmemory 2mb --maxmemory-policy &#36;{policy}) ===&#96;);
    queue = new Queue(queueName, { connection: { host: '127.0.0.1', port: r.port } });
    await queue.waitUntilReady();

    <span class="tok-comment">// 1) Đẩy 5 job đặt phòng VIP vào hàng đợi trước</span>
    for (const id of vipIds) {
      await queue.add('confirm-vip', { bookingId: id.toUpperCase() }, { jobId: id, removeOnComplete: true });
    }
    const beforeWait = await redis.llen(&#96;bull:&#36;{queueName}:wait&#96;);
    console.log(&#96;Đã xếp 5 job VIP vào hàng đợi | LLEN :wait = &#36;{beforeWait}&#96;);

    <span class="tok-comment">// 2) Bơm dữ liệu cache/rác 8KB làm đầy trần 2MB</span>
    let written = 0;
    let oomError = null;
    for (let i = 1; i &lt;= 400; i += 1) {
      try {
        await redis.set(&#96;cache:feed:page:&#36;{i}&#96;, junkPayload);
        written += 1;
      } catch (err) {
        oomError = err.message;
        break;
      }
    }

    const stats = await redis.info('stats');
    const mem = await redis.info('memory');
    const evicted = Number(parseInfoField(stats, 'evicted_keys'));
    const usedMem = Number(parseInfoField(mem, 'used_memory'));
    const waitLenAfter = await redis.llen(&#96;bull:&#36;{queueName}:wait&#96;);

    console.log(
      &#96;Sau đợt bơm dữ liệu | ghi thành công=&#36;{written}/400 | evicted_keys=&#36;{evicted} | used_memory=&#36;{(usedMem / 1024).toFixed(0)} KB&#96;,
    );
    console.log(
      &#96;Lỗi ghi trả về cho producer: &#36;{oomError ? oomError : '(KHÔNG CÓ LỖI — âm thầm thành công!)'}&#96;,
    );

    <span class="tok-comment">// 3) Kiểm tra từng job VIP xem Hash dữ liệu của nó còn sống hay đã bị đẩy mất</span>
    let intact = 0;
    const missing = [];
    for (const id of vipIds) {
      const exists = await redis.exists(&#96;bull:&#36;{queueName}:&#36;{id}&#96;);
      if (exists === 1) intact += 1;
      else missing.push(id);
    }
    console.log(
      &#96;Kiểm tra 5 job VIP | LLEN :wait=&#36;{waitLenAfter} | Hash còn nguyên=&#36;{intact}/5 | bị xoá mất=&#36;{missing.length ? missing.join(', ') : 'không có'}&#96;,
    );

    <span class="tok-comment">// 4) Riêng với noeviction: Ops dọn bớt khoá rác rồi bật Worker chạy xả sạch 5/5 job VIP</span>
    if (policy === 'noeviction') {
      const junkKeys = [];
      for (let i = 1; i &lt;= written; i += 1) junkKeys.push(&#96;cache:feed:page:&#36;{i}&#96;);
      if (junkKeys.length &gt; 0) await redis.unlink(...junkKeys);
      const memAfterClean = Number(parseInfoField(await redis.info('memory'), 'used_memory'));
      console.log(&#96;Ops chạy UNLINK &#36;{junkKeys.length} khoá rác -&gt; used_memory giảm còn &#36;{(memAfterClean / 1024).toFixed(0)} KB&#96;);

      const processed = [];
      let resolveDone;
      const doneAll = new Promise((res) =&gt; { resolveDone = res; });

      worker = new Worker(
        queueName,
        async (job) =&gt; {
          processed.push(job.data.bookingId);
          if (processed.length === vipIds.length) resolveDone();
          return { ok: true };
        },
        { connection: { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null }, concurrency: 5 },
      );
      worker.on('error', (err) =&gt; console.error('[worker error]', err.message));
      await worker.waitUntilReady();
      await doneAll;
      console.log(&#96;Worker hồi phục &amp; xử lý trọn vẹn: &#36;{processed.length}/5 job VIP (&#36;{processed.join(', ')})&#96;);
    }
  } finally {
    if (worker) await worker.close().catch(() =&gt; {});
    if (queue) await queue.close().catch(() =&gt; {});
    await redis.quit().catch(() =&gt; {});
    await r.tat();
  }
}

await runExperiment({ port: 18633, policy: 'allkeys-lru', label: 'THÍ NGHIỆM A: Redis dùng allkeys-lru' });
console.log('');
await runExperiment({ port: 18634, policy: 'noeviction', label: 'THÍ NGHIỆM B: Redis dùng noeviction' });</code></pre>
<p>Kết quả chạy thật trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6):</p>
<div class="out">=== THÍ NGHIỆM A: Redis dùng allkeys-lru (--maxmemory 2mb --maxmemory-policy allkeys-lru) ===
IMPORTANT! Eviction policy is allkeys-lru. It should be "noeviction"
Đã xếp 5 job VIP vào hàng đợi | LLEN :wait = 5
Sau đợt bơm dữ liệu | ghi thành công=400/400 | evicted_keys=337 | used_memory=2044 KB
Lỗi ghi trả về cho producer: (KHÔNG CÓ LỖI — âm thầm thành công!)
Kiểm tra 5 job VIP | LLEN :wait=0 | Hash còn nguyên=0/5 | bị xoá mất=vip-1, vip-2, vip-3, vip-4, vip-5

=== THÍ NGHIỆM B: Redis dùng noeviction (--maxmemory 2mb --maxmemory-policy noeviction) ===
Đã xếp 5 job VIP vào hàng đợi | LLEN :wait = 5
Sau đợt bơm dữ liệu | ghi thành công=72/400 | evicted_keys=0 | used_memory=2040 KB
Lỗi ghi trả về cho producer: OOM command not allowed when used memory &gt; 'maxmemory'.
Kiểm tra 5 job VIP | LLEN :wait=5 | Hash còn nguyên=5/5 | bị xoá mất=không có
Ops chạy UNLINK 72 khoá rác -&gt; used_memory giảm còn 1340 KB
Worker hồi phục &amp; xử lý trọn vẹn: 5/5 job VIP (VIP-1, VIP-2, VIP-3, VIP-4, VIP-5)</div>

<p>Đoạn output này đáng để đóng khung treo trước bàn làm việc. Ở Thí nghiệm A, ngay lúc kết nối BullMQ đã hét lên <code>IMPORTANT! Eviction policy is allkeys-lru. It should be "noeviction"</code> — và khi đợt bơm bộ nhớ tràn tới, Redis âm thầm xoá sạch <strong>cả danh sách <code>:wait</code> LẪN cả 5 Hash job VIP (<code>0/5</code> sống sót)</strong> trong khi vẫn báo thành công cho producer. Ở Thí nghiệm B (<code>noeviction</code>), Redis chặn đứng đợt tràn ở khoá thứ <code>72</code> bằng lỗi <code>OOM</code> không thể nhầm lẫn, đẩy <strong>0</strong> khoá, giữ nguyên <strong>5/5 job VIP</strong>, và — hãy để ý đúng thứ tự — <em>sau khi</em> <code>UNLINK</code> dọn bớt khoá rác xuống dưới trần 2 MB, worker mới có chỗ ghi hoàn tất và chạy sạch cả <code>5/5</code> đơn đặt phòng VIP (demo này chứng minh trường hợp đã giải phóng RAM trước bằng <code>UNLINK</code>; nếu để Redis kẹt cứng 100% thì ngay cả <code>moveToFinished</code> cũng có thể vướng <code>OOM</code>).</p>

<p>Trên production, đừng trông chờ ai đó đọc thấy dòng cảnh báo trên console — hãy chặn cứng ngay lúc khởi động ứng dụng <em>(đoạn mã minh hoạ này không chạy riêng trong bài vì cần nối vào điểm khởi động API/worker thật của bạn; lệnh <code>INFO memory</code> phía sau đã chạy thật ở Demo 2 và Demo 3)</em>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// src/shared/assert-redis-queue-policy.ts</span>
<span class="tok-comment">// (Mã minh hoạ — gọi lúc khởi động API và Worker để từ chối chạy nếu Redis sai cấu hình)</span>
import type IORedis from 'ioredis';

export async function assertNoEvictionPolicy(redis: IORedis): Promise&lt;void&gt; {
  const info = await redis.info('memory');
  const match = info.match(/^maxmemory_policy:([^&#92;r&#92;n]+)/m);
  const policy = match ? match[1].trim() : 'unknown';

  if (policy !== 'noeviction') {
    throw new Error(
      &#96;FATAL: Redis cho BullMQ bắt buộc dùng maxmemory-policy=noeviction, hiện tại là "&#36;{policy}". Dừng khởi động.&#96;,
    );
  }
}</code></pre>

<h3>4. Mở rộng chính Redis: từ tối ưu, tách Redis theo nhóm hàng đợi, tới Sentinel và Cluster</h3>
<p>Điều gì xảy ra khi bạn đã tinh gọn payload, đặt <code>removeOnComplete</code> và tách riêng <code>redis-queue</code> khỏi <code>redis-cache</code>, nhưng máy chủ Redis duy nhất của bạn vẫn thật sự chạm trần RAM hoặc CPU đơn luồng? Hãy đi theo <strong>bốn nấc mở rộng Redis</strong> sau — tuyệt đối đừng nhảy thẳng lên Redis Cluster từ ngày đầu:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nấc 1 — Tinh gọn &amp; cô lập trước (Miễn phí)</div><div class="lz-nsub">Tách <code>redis-queue</code> khỏi <code>redis-cache</code>, chỉ lưu ID, thu gọn <code>returnvalue</code> và <code>streams.events.maxLen</code>, dùng chung socket <code>IORedis</code> và tránh đặt <code>stalledInterval</code> quá nhỏ gây dò hỏi liên tục.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nấc 2 — Mở rộng dọc (Vertical scale-up — Đơn giản nhất)</div><div class="lz-nsub">Nâng thêm RAM, chọn CPU xung đơn nhân nhanh hơn và ổ NVMe cho AOF. Không sửa một dòng code nào; gánh tốt phần lớn backend Node.js quy mô vừa.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nấc 3 — Phân mảnh theo chức năng (Functional Sharding — Bước mở rộng ngang KHUYÊN DÙNG)</div><div class="lz-nsub">Tách các nhóm hàng đợi sang nhiều Redis độc lập: ví dụ <code>redis-queue-critical</code> (OTP, đặt phòng, webhook) và <code>redis-queue-bulk</code> (báo cáo đêm, nén ảnh). Mở rộng tuyến tính cả RAM lẫn CPU, cô lập hoàn toàn bán kính sự cố, không vướng lỗi <code>CROSSSLOT</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nấc 4 — Redis Sentinel (Sẵn sàng cao — HA) hoặc Redis Cluster (<code>{hashTag}</code>)</div><div class="lz-nsub">Dùng <strong>Sentinel</strong> (<a href="/courses/redis/learn?lessonSlug=rd-11-3-sentinel">Redis 11.3</a>) khi cần tự động chuyển dự phòng (failover — giải bài toán sẵn sàng, không nhân sức ghi). Chỉ dùng <strong>Cluster</strong> (<a href="/courses/redis/learn?lessonSlug=rd-11-4-cluster">Redis 11.4</a>) khi quy mô rất lớn — và BẮT BUỘC bọc <code>prefix</code> của mỗi hàng đợi trong dấu ngoặc nhọn <code>{...}</code> (hash tag).</div></div></div>
</div>

<h4>Vì sao tách Redis theo nhóm hàng đợi (Functional Sharding) thường ngon hơn Redis Cluster cho BullMQ?</h4>
<p>Mọi thao tác của BullMQ đều chạy bằng <strong>script Lua nhiều khoá</strong> chạm cùng lúc vào <code>&lt;prefix&gt;:&lt;queue&gt;:wait</code>, <code>:active</code>, <code>:meta</code>, <code>:events</code> và Hash job trong một nhịp nguyên tử. Trên một máy chủ Redis đơn (hoặc máy chính của Sentinel), mọi khoá nằm cùng một chỗ nên script Lua chạy mượt mà.</p>
<p>Trên <strong>Redis Cluster</strong>, dữ liệu bị chia thành 16.384 ô băm (hash slot) rải trên nhiều nút chính khác nhau. Redis Cluster sẽ từ chối ngay mọi script Lua chạm vào hai khoá nằm ở hai ô khác nhau với lỗi <code>CROSSSLOT Keys in request don't hash to the same slot</code>. BullMQ vượt rào này bằng <strong>thẻ băm (hash tag)</strong> của Redis: khi tên khoá có cặp ngoặc <code>{...}</code>, Redis <em>chỉ băm đúng chuỗi bên trong cặp ngoặc</em>. Đặt <code>prefix: '{q-email}'</code> bảo đảm toàn bộ khoá của hàng đợi email rơi vào cùng một ô trên một nút Cluster, còn đặt <code>prefix: '{q-media}'</code> cho phép hàng đợi ảnh rơi sang một nút Cluster <em>khác</em>! (Lưu ý: nếu dùng luồng cha–con <code>FlowProducer</code> nối hai hàng đợi trên Cluster, hai hàng đợi chạm chung script Lua phải dùng chung một hash tag — thêm một lý do nữa khiến phân mảnh theo chức năng đơn giản hơn hẳn cho tới khi bạn thật sự cần Cluster.)</p>

<p>Dưới đây là cách triển khai Nấc 3 (Compose tách hai Redis) và Nấc 4 (Cluster dùng hash tag riêng cho từng hàng đợi) <em>(đoạn cấu hình/mã minh hoạ này không chạy trong bài — cần Docker Compose hoặc cụm Redis Cluster nhiều nút; máy soạn chỉ có một tiến trình Redis đơn)</em>:</p>

<pre><code class="language-yaml"><span class="tok-comment"># compose.sharded-redis.yaml — Nấc 3: Tách Redis theo nhóm hàng đợi (Quan trọng vs Lô lớn)</span>
<span class="tok-comment"># (Minh hoạ — cần Docker Compose)</span>
services:
  redis-queue-critical:
    image: redis:7.4-alpine
    command: ["redis-server", "--requirepass", "&#36;{REDIS_CRIT_PASS}", "--appendonly", "yes", "--maxmemory", "256mb", "--maxmemory-policy", "noeviction"]
    volumes: ["redis-crit-data:/data"]

  redis-queue-bulk:
    image: redis:7.4-alpine
    command: ["redis-server", "--requirepass", "&#36;{REDIS_BULK_PASS}", "--appendonly", "yes", "--maxmemory", "512mb", "--maxmemory-policy", "noeviction"]
    volumes: ["redis-bulk-data:/data"]</code></pre>

<pre><code class="language-typescript"><span class="tok-comment">// src/shared/bullmq-cluster.ts — Nấc 4: Redis Cluster với hash tag {…} riêng cho từng hàng đợi</span>
<span class="tok-comment">// (Minh hoạ — cần cụm Redis Cluster thật)</span>
import IORedis from 'ioredis';
import { Queue, Worker } from 'bullmq';

const cluster = new IORedis.Cluster(
  [{ host: 'redis-node-1', port: 6379 }, { host: 'redis-node-2', port: 6379 }],
  { redisOptions: { maxRetriesPerRequest: null, password: process.env.REDIS_PASSWORD } },
);

<span class="tok-comment">// Hash tag riêng rải các hàng đợi ra nhiều nút Cluster, đồng thời gom mọi khoá Lua của 1 hàng đợi vào đúng 1 ô</span>
export const emailQueue = new Queue('email', { connection: cluster, prefix: '{labflow-email}' });
export const mediaQueue = new Queue('media', { connection: cluster, prefix: '{labflow-media}' });

export const emailWorker = new Worker(
  'email',
  async (job) =&gt; ({ ok: true, id: job.id }),
  { connection: cluster, prefix: '{labflow-email}', concurrency: 10 },
);</code></pre>

<table>
  <thead>
    <tr>
      <th>Mô hình Redis</th>
      <th>Mở rộng RAM &amp; CPU?</th>
      <th>Tự chuyển dự phòng (HA)?</th>
      <th>Điểm cần lưu ý với BullMQ</th>
      <th>Phù hợp nhất với</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1 <code>redis-queue</code> riêng biệt</td>
      <td>Chỉ mở rộng dọc</td>
      <td>Không (khởi động lại nạp AOF)</td>
      <td>Giữ <code>maxmemory</code> ≤ 60% RAM container</td>
      <td>Đồ án SV, startup, app chạy 1 VPS như <code>cuongthai.com</code></td>
    </tr>
    <tr>
      <td>Tách nhiều Redis theo nhóm (Functional Sharding)</td>
      <td>Có (theo từng nhóm)</td>
      <td>Tuỳ chọn (ghép thêm Sentinel)</td>
      <td>Mỗi đội worker nối đúng URL Redis nhóm mình; không lo <code>CROSSSLOT</code></td>
      <td>Backend đang tăng trưởng cần tách OTP/thanh toán khỏi việc lô nặng</td>
    </tr>
    <tr>
      <td>Redis Sentinel (Chính + Bản sao)</td>
      <td>Không (vẫn 1 máy chính ghi)</td>
      <td>Có (bầu chọn quorum tự động)</td>
      <td>Độ trễ nhân bản bất đồng bộ có thể rơi vài ms job khi máy chính sập đột ngột → ghép Outbox</td>
      <td>Hệ thống production cần chịu lỗi sập máy chủ Redis tự động</td>
    </tr>
    <tr>
      <td>Redis Cluster</td>
      <td>Có (rải nhiều mảnh)</td>
      <td>Có (bản sao từng mảnh)</td>
      <td>Bắt buộc <code>prefix</code> dạng <code>{hashTag}</code> riêng từng hàng đợi; tránh bẫy dồn hết vào <code>{bull}</code></td>
      <td>Hệ thống đa đội ngũ rất lớn đã vượt ngưỡng từng máy chủ rời</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt chung <code>prefix: '{bull}'</code> cho MỌI hàng đợi trên Redis Cluster.</strong> Bọc chữ <code>bull</code> trong ngoặc nhọn làm hết lỗi <code>CROSSSLOT</code>, nên nhiều bài hướng dẫn trên mạng cứ chép y nguyên <code>prefix: '{bull}'</code> cho tất cả hàng đợi. Hậu quả? Vì mọi khoá đều mang cùng một hash tag <code>{bull}</code>, <strong>100% toàn bộ hàng đợi bị dồn vào ĐÚNG MỘT ô băm trên ĐÚNG MỘT nút máy chủ</strong> — các nút còn lại trong cụm Cluster đắt tiền ngồi chơi xơi nước! Hãy đặt hash tag riêng cho từng hàng đợi độc lập (<code>{labflow-email}</code>, <code>{labflow-media}</code>) để Cluster thật sự chia tải.</p></div>

<h3>5. Tình huống "Nếu… thì sao?", góc nhìn kẻ xấu và bài học thật từ cuongthai.com</h3>

<h4>Ba tình huống "Nếu… thì sao?" trên production</h4>
<ul>
  <li><strong>Nếu Redis chạm trần <code>maxmemory</code> dưới <code>noeviction</code> lúc 2 giờ sáng khi sinh viên vẫn đang đặt phòng lab thì sao?</strong> Nếu không có Transactional Outbox (<a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Bài 6.2</a>), lệnh <code>queue.add()</code> văng lỗi <code>OOM</code> ngay giữa route Express — hoặc trả lỗi 500 làm hỏng đơn đặt phòng, hoặc lưu DB xong rồi làm rớt vĩnh viễn email xác nhận. <em>Có</em> Outbox thì PostgreSQL vẫn commit đơn + dòng sự kiện nguyên tử; tiến trình relay bắt lỗi <code>OOM</code>, chờ lùi dần và đẩy hết email ngay khi Ops giải phóng RAM Redis.</li>
  <li><strong>Nếu bạn đặt <code>--maxmemory 4gb</code> trên VPS 6 GB rồi Redis chạy viết lại AOF đúng giờ cao điểm sáng thì sao?</strong> Hệ điều hành gọi <code>fork()</code>, cơ chế Copy-on-Write nhân đôi các trang nhớ bị ghi mới chồng lên 4 GB sẵn có. Cộng thêm PostgreSQL, Express và Next.js trên cùng máy, tổng RAM vượt 6 GB và Linux OOM Killer bắn chết <code>redis-server</code> với mã thoát <code>exit 137</code> (xem <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-2-giet-ai">Deploy VPS 8.2</a>). Nguyên tắc: luôn giữ <code>maxmemory</code> quanh mức 50%–60% giới hạn container Redis khi có bật lưu đĩa AOF/RDB.</li>
  <li><strong>Nếu bạn kéo <code>worker-email</code> từ 1 lên 10 container cho đợt gửi thông báo toàn trường mà quên kiểm PostgreSQL thì sao?</strong> Nếu mỗi container mở bể Prisma 10 kết nối, riêng worker đã chiếm <code>100</code> kết nối — chạm đúng trần mặc định <code>max_connections = 100</code> của PostgreSQL! Lập tức API phục vụ người dùng web không xin nổi một kết nối DB nào và trả lỗi 500 toàn trang, dù lượng truy cập HTTP chẳng tăng chút nào.</li>
</ul>

<div class="note-ct"><strong>Thực tế trên một VPS nhỏ — cuongthai.com:</strong> <code>cuongthai.com</code> chạy chung Next.js, Express + TypeScript, PostgreSQL và Redis trên <strong>một VPS duy nhất 6 GB RAM</strong> sau Cloudflare và Nginx. Trước đây, dựng ảnh Docker ngay trên VPS này từng bị hệ điều hành giết vì hết RAM (<code>exit 137</code>) khi build song song, và cache build từng phình tới <code>7,6 GB</code> trên đúng đĩa chứa PostgreSQL; ngày <strong>06/07/2026</strong>, tạo lại container backend chồng chéo lại làm container chết <code>Exited (137)</code> + container mồ côi; và ngày <strong>18/08/2026</strong>, đĩa trống tụt còn <code>1,8 GB</code> khiến deploy chết giữa chừng với lỗi <code>no space left on device</code>. Đúng quy luật vật lý ấy chi phối BullMQ + Redis trên VPS nhỏ: RAM và đĩa là một quỹ hữu hạn dùng chung. Một <code>redis-queue</code> thả rông (quên <code>removeOnComplete</code> hoặc để tệp AOF phình vô hạn) hay nhân bản worker quá đà không đặt <code>mem_limit</code> sẽ lặp lại chính xác thảm hoạ <code>exit 137</code> hoặc đầy đĩa!</div>

<h4>Hai góc nhìn kẻ xấu / lạm dụng và cách phòng thủ</h4>
<ul>
  <li><strong>Góc tấn công 1 — Làm cạn RAM Redis qua hàng đợi (Memory Exhaustion DoS):</strong> Kẻ xấu gửi bão request vào một endpoint công khai có đẩy job (quên mật khẩu, form liên hệ, webhook mở) kèm thân JSON thật lớn để cố tình lấp đầy <code>maxmemory</code> của <code>redis-queue</code>, khiến lỗi <code>OOM</code> làm tê liệt cả các hàng đợi quan trọng khác. <em>Cách phòng:</em> giới hạn tần suất (rate limit) chặt ngay tầng API (<a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Bài 5.2</a>), kiểm duyệt và giới hạn kích thước dữ liệu trước <code>queue.add()</code>, chỉ lưu ID nhỏ trong Redis, tách hàng đợi công khai sang máy Redis riêng (Nấc 3) và đặt cảnh báo ở 70% RAM.</li>
  <li><strong>Góc tấn công 2 — Mượn chính sách đẩy khoá để bóc khoá <code>:lock</code> &amp; vượt rate limit (khi cấu hình nhầm <code>volatile-lru</code>/<code>allkeys-lru</code>):</strong> Nếu đội dev tiện tay dùng chung một Redis cho cả cache công khai lẫn BullMQ dưới chính sách LRU, kẻ xấu chỉ cần gửi hàng loạt URL lạ gây trượt cache để làm đầy RAM và ép Redis đẩy khoá. Redis sẽ đẩy mất các khoá có TTL của BullMQ như <code>:lock</code> và <code>:limiter</code> (cùng khoá chống trùng <code>:de:*</code> khi đặt <code>ttl</code>) — vừa vô hiệu hoá giới hạn tần suất vừa ép cùng một job cộng điểm/thanh toán chạy trùng đồng thời! <em>Cách phòng:</em> tách riêng <code>redis-queue</code> bắt buộc <code>noeviction</code>, chốt kiểm ngay lúc khởi động ứng dụng và luôn có ràng buộc idempotent ở tầng PostgreSQL (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Bài 3.2</a>).</li>
</ul>

<h3>6. Ở công ty làm thế nào?</h3>
<ol>
  <li><strong>Chốt chặn chính sách ngay lúc khởi động (boot-time gate):</strong> Mọi service API và worker đều gọi <code>assertNoEvictionPolicy(redis)</code> khi bật lên; trên staging và production, hễ nối nhầm vào Redis cấu hình <code>allkeys-lru</code> là deploy thất bại ngay lập tức thay vì mất job âm thầm vài tuần sau.</li>
  <li><strong>Bảng ngân sách 3 tài nguyên trước khi mở rộng:</strong> Trước khi nâng số replica hay <code>concurrency</code>, kỹ sư luôn kiểm đủ 3 con số: (a) RAM Worker (<code>số replica × mem_limit</code>), (b) bể kết nối DB (<code>số replica × prisma_pool + api_pool ≤ 0,8 × max_connections</code>), và (c) kết nối Redis (dùng <code>IORedis</code> chung + khoảng dư <code>maxclients</code>).</li>
  <li><strong>Tự co giãn theo độ trễ hàng đợi có trần cứng:</strong> Trên Kubernetes (dùng KEDA — bộ tự co giãn của Kubernetes theo sự kiện/độ sâu hàng đợi) hay script Compose, mở rộng worker dựa trên tuổi job chờ hoặc độ sâu hàng đợi — KHÔNG dùng CPU% cho hàng đợi I/O — và luôn đi kèm <code>maxReplicas</code> cùng <code>queue.setGlobalConcurrency()</code> bảo vệ hạ tầng phía sau.</li>
  <li><strong>Sổ tay ứng cứu (Runbook) "Redis &gt; 75% / OOM dưới noeviction":</strong> (1) <em>TUYỆT ĐỐI KHÔNG</em> hoảng loạn đổi <code>maxmemory-policy</code> sang <code>allkeys-lru</code>! (2) Kiểm <code>INFO memory</code>, <code>getJobCounts()</code> và tìm khoá phình an toàn bằng <code>SCAN</code> / <code>redis-cli --bigkeys</code> (cấm <code>KEYS *</code> — xem <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-6-van-hanh-production">Node.js 12.6</a>) để biết đang phình ở <code>failed</code>, <code>completed</code> hay <code>:events</code>. (3) Nếu RAM máy chủ còn dư, nới tạm <code>CONFIG SET maxmemory</code>, dọn bằng <code>queue.clean()</code> / <code>queue.trimEvents()</code>, rồi vá tận gốc trong code.</li>
  <li><strong>Câu hỏi bắt buộc khi review PR:</strong> Với mọi PR thêm job mới, người duyệt hỏi: <em>"Ngày mai nhân lên 5 container worker thì điểm nghẽn nào phía sau sập trước? Hàm xử lý đang <code>return</code> thứ gì vào <code>returnvalue</code>? Đã chặn trần <code>removeOnComplete</code> và <code>removeOnFail</code> chưa?"</em></li>
</ol>
<p>Khi worker và Redis đã mở rộng an toàn, còn một thử thách vận hành lớn ngay trước mắt: làm sao phát hành bản code worker mới — đặc biệt khi cấu trúc JSON dữ liệu job thay đổi giữa chừng — mà không làm hỏng những job cũ đang nằm chờ trong Redis? Đó chính là nội dung <a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Bài 8.4 (Deploy mà không mất job)</a>, và ta sẽ diễn tập chẩn đoán từng bước các sự cố kinh điển ở <a href="/courses/background-jobs/learn?lessonSlug=job-9-3-su-co">Bài 9.3</a> (cùng <a href="/courses/redis/learn?lessonSlug=rd-12-2-bay-hinh-dang">Redis 12.2</a>).</p>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / OJT] Vì sao BullMQ bắt buộc Redis dùng <code>maxmemory-policy noeviction</code> thay vì <code>allkeys-lru</code>?</strong>
    <p><em>Câu trả lời mẫu:</em> BullMQ trải một hàng đợi trên nhiều khoá liên đới (<code>:wait</code>, Hash từng job, <code>:id</code>, <code>:meta</code>, <code>:lock</code>). Với <code>allkeys-lru</code>, khi đầy RAM Redis âm thầm xoá khoá mà không báo lỗi cho producer, gây mất job, để lại ID ma hoặc làm hỏng khoá giữ việc. Với <code>noeviction</code>, Redis chặn lệnh ghi mới bằng lỗi <code>OOM</code> rõ ràng nên job đang chờ và khoá không bị mất; tuy nhiên worker chỉ ghi hoàn tất được (<code>moveToFinished</code>) khi Redis còn chỗ ghi, nên cần cảnh báo sớm ở 70–75% và để Ops dọn bớt RAM trước (<code>UNLINK</code> / <code>trimEvents</code> / nới <code>maxmemory</code>) rồi worker mới xả sạch hàng đợi.</p>
    <p><em>Câu hỏi đào sâu "Vì sao?":</em> "Thế còn <code>volatile-lru</code> — chỉ đẩy khoá có TTL thì có an toàn không?" → <strong>KHÔNG!</strong> BullMQ chắc chắn gắn TTL lên khoá <code>:lock</code> của job đang chạy và khoá giới hạn tần suất <code>:limiter</code> (cùng khoá chống trùng <code>deduplication</code> khi có đặt <code>ttl</code>), nên <code>volatile-lru</code> ưu tiên xoá khoá giữ job và gây chạy trùng!</p>
    <p><em>Lỗi hay gặp:</em> Trả lời rằng "<code>noeviction</code> giúp Redis không bao giờ hết RAM" — sai; nó không đẻ thêm RAM mà đổi việc <em>mất dữ liệu âm thầm</em> lấy <em>từ chối ghi rõ ràng (OOM)</em>.</p>
  </li>
  <li><strong>[Junior 1–2 năm] Hàng đợi đang ùn, bạn tăng worker email từ 2 lên 10 container — nhưng thông lượng lại GIẢM và API bắt đầu trả lỗi 500. Chuyện gì xảy ra và sửa thế nào?</strong>
    <p><em>Câu trả lời mẫu:</em> Nhân container worker lên 5 lần đồng thời nhân số kết nối tới hạ tầng phía sau lên 5 lần (ví dụ 10 worker × Prisma pool 10 = 100 kết nối PostgreSQL), vắt cạn <code>max_connections</code> làm chết lây API — hoặc chạm trần 429 của cổng SMTP gây bão retry. Cách sửa: hạ kích thước pool DB trên từng worker, đặt trần toàn đội bằng <code>queue.setGlobalConcurrency()</code> (hoặc <code>setGlobalRateLimit()</code>), và tính lại số khe bằng định luật Little theo nút cổ chai phía sau.</p>
    <p><em>Câu hỏi đào sâu "Vì sao?":</em> "Làm sao <code>setGlobalConcurrency()</code> điều phối được 10 container riêng lẻ mà chúng không nói chuyện trực tiếp với nhau?" → BullMQ lưu trần vào khoá <code>bull:&lt;queue&gt;:meta</code> trong Redis và kiểm số job đang chạy một cách nguyên tử ngay trong script Lua lúc lấy việc.</p>
    <p><em>Lỗi hay gặp:</em> Đổ lỗi ngay cho CPU của Redis hoặc lại tăng gấp đôi container lần nữa làm sự cố nặng thêm.</p>
  </li>
  <li><strong>[Mid 2–3 năm] Redis báo <code>used_memory</code> mới 1,2 GB trong container 2 GB (<code>maxmemory 1.8gb</code>), vậy mà đúng giờ cao điểm Redis chết với mã <code>exit 137</code>. Giải thích nguyên nhân và cách đặt cấu hình đúng?</strong>
    <p><em>Câu trả lời mẫu:</em> <code>maxmemory</code> chỉ chặn bộ nhớ dữ liệu logic của Redis chứ không chặn tổng RSS của hệ điều hành. Khi Redis chạy viết lại AOF hoặc chụp RDB <code>BGSAVE</code>, Linux gọi <code>fork()</code>; cơ chế Copy-on-Write (COW) nhân đôi mọi trang RAM bị các job BullMQ ghi mới, đẩy tổng RSS vượt 2 GB khiến Linux OOM Killer giết tiến trình bằng <code>exit 137</code>. Cách sửa: đặt <code>maxmemory</code> chỉ khoảng 50%–60% giới hạn container khi bật lưu đĩa, tinh gọn payload/<code>returnvalue</code>/<code>:events</code>, và cảnh báo sớm ở 70%–75% <code>maxmemory</code>.</p>
    <p><em>Câu hỏi đào sâu "Vì sao?":</em> "Vì sao bật <code>removeOnComplete: true</code> rồi mà <code>:events</code> vẫn ăn RAM mạnh?" → Vì <code>streams.events.maxLen</code> mặc định giữ 10.000 mục và sự kiện <code>completed</code> lưu kèm cả chuỗi JSON <code>returnvalue</code>.</p>
    <p><em>Lỗi hay gặp:</em> Đặt <code>maxmemory</code> bằng 95% RAM container vì nhầm <code>used_memory</code> là tổng RAM tiến trình.</p>
  </li>
  <li><strong>[Senior 3+ năm] Một máy Redis BullMQ gánh 12 hàng đợi đang chạm ngưỡng RAM và CPU đơn luồng. Bạn mở rộng ngang Redis thế nào để không làm vỡ script Lua của BullMQ?</strong>
    <p><em>Câu trả lời mẫu:</em> Trước hết tinh gọn payload/<code>returnvalue</code> và gom kết nối <code>IORedis</code>. Bước mở rộng ngang ưu tiên là <strong>phân mảnh theo chức năng (functional sharding)</strong>: tách các nhóm hàng đợi độc lập sang nhiều Redis riêng (ví dụ <code>redis-critical</code> cho OTP/thanh toán, <code>redis-bulk</code> cho ảnh/báo cáo), vừa tăng tuyến tính RAM+CPU, vừa cô lập bán kính sự cố, vừa giữ nguyên sự đơn giản của Redis đơn. Chỉ khi một nhóm vẫn quá lớn hoặc buộc phải dùng Cluster mới chuyển sang Redis Cluster — khi đó gắn <code>prefix</code> dạng thẻ băm <code>{hashTag}</code> <em>riêng cho từng hàng đợi</em> (<code>{q-email}</code>, <code>{q-media}</code>) để script Lua cùng hàng đợi nằm trọn trong 1 slot (không dính <code>CROSSSLOT</code>) mà vẫn rải tải ra nhiều nút (tránh bẫy dồn hết vào <code>{bull}</code>).</p>
    <p><em>Câu hỏi đào sâu "Vì sao?":</em> "Nếu hai hàng đợi trên Redis Cluster chạy chung một luồng cha–con <code>FlowProducer</code> thì sao?" → Thao tác Lua xuyên hàng đợi buộc các khoá liên quan phải nằm cùng hash slot (cùng hash tag), nên cần giữ các hàng đợi phụ thuộc chặt trong cùng một hash tag hoặc cùng một máy Redis khi phân mảnh theo chức năng.</p>
    <p><em>Lỗi hay gặp:</em> Nhảy thẳng lên Redis Cluster rồi đặt chung <code>prefix: '{bull}'</code> cho mọi hàng đợi, dồn 100% tải vào đúng 1 nút.</p>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Chỉnh trần toàn cục ngay lúc chạy:</strong> Chạy <code>node chay/job-8-3-mo-rong/01-mo-rong-worker-va-global-concurrency.mjs</code>. Sau đó sửa <code>queue.setGlobalConcurrency(5)</code> thành <code>2</code> rồi chạy lại — kiểm chứng <code>peakActive</code> tụt đúng còn <code>2/12</code> và tổng thời gian chạy tăng xấp xỉ gấp đôi trong khi cả 3 worker vẫn hoạt động.</li>
  <li><strong>Đo mức tiết kiệm kết nối khi nhiều hàng đợi hơn:</strong> Trong <code>01-mo-rong-worker-va-global-concurrency.mjs</code>, đổi vòng lặp Phần B từ <code>i &lt;= 3</code> sang <code>i &lt;= 6</code> (6 Queue + 6 Worker), chạy lại kịch bản và tự đối chiếu với công thức: theo công thức <code>6 + 6 × 2 = 18</code> và <code>1 + 6 = 7</code>, Cách 1 sẽ tăng <code>+18</code> kết nối TCP trong khi Cách 2 (<code>sharedConn</code>) chỉ tăng <code>+7</code>.</li>
  <li><strong>Bắt tận tay bẫy phình <code>returnvalue</code> trong <code>:events</code>:</strong> Chạy <code>node chay/job-8-3-mo-rong/02-giai-phau-bo-nho-redis.mjs</code>. Tiếp theo sửa Kịch bản A sang <code>removeOnComplete: true</code> nhưng vẫn <em>giữ nguyên</em> <code>renderedHtml: fakeHtmlReport</code> ở lệnh <code>return</code> của worker — chạy lại và quan sát <code>Stream :events</code> VẪN nặng hơn <code>400 KB</code> dù số job <code>completed</code> là 0!</li>
  <li><strong>Tự viết chốt kiểm <code>noeviction</code> lúc khởi động:</strong> Chạy <code>node chay/job-8-3-mo-rong/03-noeviction-vs-allkeys-lru.mjs</code> để tận mắt thấy <code>0/5</code> job VIP sống sót dưới <code>allkeys-lru</code> so với <code>5/5</code> dưới <code>noeviction</code>. Sau đó thêm đoạn kiểm <code>INFO memory</code> ném lỗi nếu <code>maxmemory_policy !== 'noeviction'</code> để Thí nghiệm A bị chặn ngay trước khi đẩy job đầu tiên.</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn đo được <code>peakActive=2/12</code> với <code>setGlobalConcurrency(2)</code>, tự chạy lại Phần B với 6 hàng đợi và đối chiếu kết quả đo khớp công thức (<code>6 + 6 × 2 = +18</code> so với <code>1 + 6 = +7</code> kết nối TCP), chứng minh được <code>:events</code> vẫn trên 400 KB khi trả về chuỗi 4 KB dù <code>removeOnComplete: true</code>, và thấy chốt kiểm của bạn từ chối khởi động ngay ở Thí nghiệm A.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Little's Law (Định luật Little)</span><span class="v">Công thức hàng đợi (<code>Số khe &gt;= Tốc độ đến x Thời gian xử lý TB</code>) để tính số khe worker có cơ sở thay vì đoán mò.</span></div>
  <div class="kv"><span class="k">Global Concurrency (<code>setGlobalConcurrency</code> — Đồng thời toàn cục)</span><span class="v">Trần cứng lưu ở <code>:meta</code> trong Redis giới hạn tổng số job chạy cùng lúc trên TOÀN BỘ bản sao worker mà không cần khởi động lại.</span></div>
  <div class="kv"><span class="k">Shared <code>IORedis</code> connection (Kết nối dùng chung)</span><span class="v">Tái sử dụng một đối tượng <code>IORedis</code> cho mọi Queue và nhánh không chặn của Worker để mỗi Worker chỉ mở thêm 1 socket blocking thay vì 2.</span></div>
  <div class="kv"><span class="k">Copy-on-Write — COW <code>fork()</code> (Sao chép khi ghi)</span><span class="v">Cơ chế Linux khi Redis chạy RDB/AOF rewrite làm nhân đôi trang nhớ bị sửa, đòi hỏi chừa 35–45% RAM đệm ngoài <code>maxmemory</code>.</span></div>
  <div class="kv"><span class="k"><code>maxmemory-policy noeviction</code> (Chính sách không đẩy khoá)</span><span class="v">Chính sách bộ nhớ an toàn duy nhất cho BullMQ: từ chối lệnh ghi mới bằng lỗi <code>OOM</code> thay vì âm thầm xoá khoá hàng đợi.</span></div>
  <div class="kv"><span class="k"><code>Stream :events</code> (<code>maxLen</code> — Luồng sự kiện)</span><span class="v">Redis Stream ghi lại vòng đời job của BullMQ (mặc định <code>10000</code> mục) và lưu kèm cả chuỗi JSON <code>returnvalue</code>.</span></div>
  <div class="kv"><span class="k">Functional sharding (Phân mảnh theo chức năng)</span><span class="v">Mở rộng Redis bằng cách đặt các nhóm hàng đợi độc lập (quan trọng vs lô nặng) lên các máy chủ Redis riêng biệt.</span></div>
  <div class="kv"><span class="k">Redis Cluster hash tag (<code>{...}</code> — Thẻ băm Cluster)</span><span class="v">Phần chuỗi trong ngoặc nhọn của <code>prefix</code> ép mọi khoá của một hàng đợi rơi vào cùng một ô băm để script Lua không bị lỗi <code>CROSSSLOT</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Ước lượng số khe worker bằng <strong>định luật Little</strong> và mở rộng worker I/O theo độ trễ chờ / độ sâu hàng đợi thay vì CPU%, luôn kiểm trước trần kết nối PostgreSQL và hạn mức API đối tác.</li>
  <li>Dùng <code>queue.setGlobalConcurrency(N)</code> để bảo vệ nút cổ chai phía sau ngay lúc đang chạy trên nhiều container, và dùng chung một đối tượng <code>IORedis</code> mỗi tiến trình để giảm hơn nửa số kết nối TCP tới Redis.</li>
  <li>Giữ RAM Redis gọn bằng cách chỉ truyền ID trong <code>job.data</code>, trả về <code>returnvalue</code> tối giản (vì giá trị lớn phình cả Hash job LẪN Stream <code>:events</code>), giới hạn <code>removeOnComplete</code>/<code>removeOnFail</code> và chỉnh <code>streams.events.maxLen</code>.</li>
  <li>Chừa sẵn 35%–45% khoảng đệm RAM container ngoài <code>maxmemory</code> cho cơ chế <code>fork()</code> Copy-on-Write lúc viết lại AOF / chụp RDB để tránh Linux OOM Killer giết Redis bằng <code>exit 137</code>.</li>
  <li>Bắt buộc đặt <code>maxmemory-policy noeviction</code> và chốt kiểm ngay lúc boot: <code>allkeys-lru</code> và <code>volatile-lru</code> âm thầm phá hỏng job và khoá <code>:lock</code>, còn <code>noeviction</code> chặn ghi rõ ràng và bảo toàn job chờ (đi kèm cảnh báo sớm 70–75% để worker còn chỗ ghi hoàn tất).</li>
  <li>Mở rộng chính Redis theo đúng 4 nấc (tinh gọn → mở rộng dọc → <strong>tách Redis theo nhóm hàng đợi</strong> → Sentinel HA / Cluster dùng <code>{hashTag}</code> riêng từng hàng đợi), rồi sang tiếp <a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Bài 8.4</a> để deploy bản cập nhật worker mà không mất job.</li>
</ul>

<a class="link-card" href="/courses/redis">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Khoá Redis — Bộ nhớ, Lưu đĩa, Sentinel &amp; Cluster</span><span class="lc-sub">Đào sâu cơ chế RAM Redis (9.1–9.2), RDB/AOF fork COW (9.3–9.4), kết nối (10.5), Sentinel (11.3) và Cluster (11.4).</span></span>
</a>
<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ — Going to Production &amp; Patterns</span><span class="lc-sub">Hướng dẫn chính thức về noeviction, dùng chung kết nối Redis, global concurrency, giới hạn stream sự kiện và hash tag trên Redis Cluster.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn BullMQ (taskforcesh/bullmq)</span><span class="lc-sub">Xem trực tiếp cách RedisConnection kiểm tra maxmemory_policy, Queue.setGlobalConcurrency() và streams.events.maxLen.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis — Quản lý bộ nhớ &amp; Mở rộng</span><span class="lc-sub">Tham khảo chuẩn về INFO memory, MEMORY USAGE SAMPLES, các chính sách đẩy khoá maxmemory, Sentinel và hash tag của Cluster.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API</span><span class="lc-sub">Tham khảo hành vi runtime, theo dõi event loop và chạy script ESM/TypeScript chuẩn trên Node 22+.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.4 — Deploying without losing jobs|||8.4 — Deploy mà không mất job",
      slug: "job-8-4-deploy",
      type: "LESSON",
      isFreePreview: true,
      description: "Deploy worker BullMQ trên production không rơi job và không vỡ dữ liệu cũ: bàn giao cuốn chiếu với worker.close(false), tránh bẫy force close và queue.pause(), đổi schema job 3 pha Expand-Migrate-Contract, ba chiến lược phiên bản job và rollback an toàn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.4 · Operating Queues in Production</span>
<h2>Deploying new code without dropping active jobs or breaking old payloads</h2>
<p class="lead">Deploying a stateless HTTP API is forgiving: a request lasts 50 milliseconds, and once nginx drains it, the old version is gone. Deploying a BullMQ fleet is different — active jobs can run for tens of seconds, while waiting, prioritized, delayed, paused, flow parent, and scheduled jobs can sit in Redis for hours or days carrying yesterday's JSON shape. In this lesson, you will execute zero-drop rolling worker handoffs, avoid the <code>worker.close(true)</code> and <code>queue.pause()</code> deploy traps, evolve job payload schemas safely with the three-phase Expand–Migrate–Contract workflow, choose between three job versioning strategies, and drill safe rollbacks without corrupting your queue.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-5-worker-chet-va-van-hanh">Node.js 13.5 (When a worker dies: stalled jobs, deploys and cleanup)</a>: basic single-process <code>SIGTERM</code> handling with <code>worker.close()</code>, how BullMQ recovers a <code>SIGKILL</code>ed job via lock expiry and stalled checks, blocking the event loop, trimming history with <code>removeOnComplete</code>/<code>removeOnFail</code>, and basic queue health checks. We will not repeat those introductory measurements here — instead, this lesson goes deep into <strong>production deployment choreography for BullMQ 5</strong>: rolling handoffs between worker v1 and worker v2, the subtle traps of <code>worker.close(true)</code> and <code>queue.pause()</code>, schema evolution for in-flight/delayed jobs and Job Schedulers, paginated Contract Gates, job versioning strategies, and safe rollbacks.</p></div>
<p>This lesson also builds on earlier foundations in this course — worker shutdown basics (<a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">Lesson 1.2</a>), stalled job recovery (<a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Lesson 2.3</a>), <code>AbortSignal</code> timeouts (<a href="/courses/background-jobs/learn?lessonSlug=job-2-4-timeout">Lesson 2.4</a>), idempotent handlers (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Lesson 3.2</a>), Job Schedulers (<a href="/courses/background-jobs/learn?lessonSlug=job-4-2-lap-lich">Lesson 4.2</a>), and Docker Compose <code>stop_grace_period</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-8-2-docker">Lesson 8.2</a>) — and connects to general zero-downtime deployment patterns in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-3-2-tat-tu-te">Deploy VPS 3.2</a> and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-5-2-mo-rong-thu-hep">Deploy VPS 5.2</a>.</p>

<h3>1. Draining old workers gracefully and rolling handoff</h3>
<p>Picture a <strong>busy supermarket checkout at shift change</strong>. The outgoing cashier (Worker v1) does not unplug the register while a customer's groceries are half-scanned, nor does management lock the front doors of the entire supermarket. Instead, the incoming cashier (Worker v2) opens the lane next door to start serving the waiting line, while the outgoing cashier puts up a <em>"Lane closed after current customer"</em> sign, finishes ringing up the customer already at the belt, and only then clocks out.</p>
<p>That exact choreography is a <strong>rolling handoff</strong> in BullMQ 5. When you inspect the real source of <code>Worker.close(force = false)</code> in <code>bullmq@5.81.6</code> (<code>classes/worker.js</code>), you can see why it is built for this shift change:</p>
<ol>
  <li><strong>Idempotent guard:</strong> if <code>this.closing</code> is already set (for example, both a deploy script and an orchestrator deliver <code>SIGTERM</code> twice), a second <code>worker.close()</code> call safely awaits the same shutdown promise instead of crashing.</li>
  <li><strong>Stop fetching new jobs:</strong> BullMQ emits <code>'closing'</code>, aborts any internal delay timers, and disconnects its dedicated blocking Redis connection (<code>BZPOPMIN</code>) so the worker immediately stops pulling new jobs from <code>:wait</code> — even if one of its concurrency slots opens up while another job is still finishing.</li>
  <li><strong>Drain active jobs (only when <code>force = false</code>):</strong> BullMQ awaits <code>whenCurrentJobsFinished(false)</code> — every job currently executing inside this worker's concurrency slots finishes cleanly and writes its completion to Redis.</li>
  <li><strong>Clean teardown:</strong> only after active jobs finish does BullMQ stop the lock-renewal timer (<code>lockManager.close()</code>), clean up any sandboxed child pool, and close its Redis sockets.</li>
</ol>
<p>Notice the critical parameter: <strong><code>force</code> defaults to <code>false</code></strong>. If you pass <code>worker.close(true)</code> — or if Docker sends <code>SIGKILL</code> before drain finishes — BullMQ skips <code>whenCurrentJobsFinished()</code>, drops the Redis sockets immediately, and leaves every active job stranded in Redis's <code>:active</code> list until <code>lockDuration</code> expires and the stalled checker rescues it. Crucially, stalled jobs do <strong>not</strong> re-run forever: in BullMQ 5, <code>maxStalledCount</code> defaults to <strong><code>1</code></strong> (<code>classes/worker.js</code>). On the first stall, BullMQ returns the job to wait and re-runs it; if the same job stalls a <strong>second</strong> time (exceeding <code>maxStalledCount</code> — for example, during two back-to-back broken deploys or a crash-looping container image), BullMQ moves it straight to <code>failed</code> with the error <code>"job stalled more than allowable limit"</code> and stops retrying it (see <a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Lesson 2.3</a>). Always attach an alert to the <code>stalled</code> event so a spike during deploys warns you before jobs cross <code>maxStalledCount</code> and fail permanently.</p>
<p>Even more deceptive is the difference between <strong><code>worker.pause()</code></strong> and <strong><code>queue.pause()</code></strong> during a deploy:</p>
<ul>
  <li><code>await worker.pause()</code> pauses <em>only that single local worker instance</em> (waiting for its active jobs to finish by default unless <code>doNotWaitActive: true</code> is passed). Other workers — including your brand-new Worker v2 — keep pulling jobs normally.</li>
  <li><code>await queue.pause()</code> writes a global paused state into Redis for the <strong>entire queue</strong>. Every worker connected to that queue — old AND newly deployed v2 — freezes completely until someone calls <code>await queue.resume()</code>. Calling <code>queue.pause()</code> inside a worker's <code>SIGTERM</code> handler is a classic production footgun: the moment a deploy stops an old container, the entire queue halts!</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Boot Worker v2</span><span class="lz-d">Start the new worker container alongside v1 and verify readiness (<code>waitUntilReady()</code> / heartbeat from Lesson 8.2).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Send SIGTERM to v1</span><span class="lz-d">Your deploy script or orchestrator signals only the old worker container, never calling <code>queue.pause()</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Drain active jobs</span><span class="lz-d">v1 executes <code>await worker.close()</code> (<code>force=false</code>): stops fetching new jobs, finishes in-flight work, while v2 serves <code>waiting</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Enforce grace deadline</span><span class="lz-d">Keep <code>stop_grace_period &gt; maxJobDuration + 10s</code>; if a job hangs near the limit, trigger <code>worker.cancelAllJobs()</code> + <code>AbortSignal</code> (Lesson 2.4).</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Deploy Producer v2</span><span class="lz-d">Only after Worker v2 is live and healthy do you swap the API/producer containers to emit any new payload format.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Stop / pause call</th>
      <th>Scope</th>
      <th>In-flight (<code>active</code>) jobs</th>
      <th><code>waiting</code> jobs &amp; other workers</th>
      <th>When to use during deploy</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>await worker.close()</code> (<code>force=false</code>)</td>
      <td>This worker only</td>
      <td>Finishes cleanly before exiting</td>
      <td>Other workers keep pulling normally</td>
      <td><strong>Standard choice</strong> in <code>SIGTERM</code> / <code>SIGINT</code> handler</td>
    </tr>
    <tr>
      <td><code>await worker.close(true)</code></td>
      <td>This worker only</td>
      <td>Abandoned in <code>:active</code> → <code>stalled</code> (1st stall re-runs; 2nd stall exceeds <code>maxStalledCount=1</code> → <code>failed</code>)</td>
      <td>Other workers keep pulling (and recover stalled job later)</td>
      <td>Emergency abort only (e.g. second <code>SIGTERM</code> or imminent <code>SIGKILL</code>)</td>
    </tr>
    <tr>
      <td><code>await worker.pause()</code></td>
      <td>This worker only</td>
      <td>Finishes cleanly (unless <code>doNotWaitActive: true</code>)</td>
      <td>Other workers keep pulling; process stays alive</td>
      <td>Pre-shutdown drain or temporary local maintenance without exiting</td>
    </tr>
    <tr>
      <td><code>await queue.pause()</code></td>
      <td><strong>Global (entire Redis queue)</strong></td>
      <td>Active jobs finish, then ALL workers freeze</td>
      <td>Even brand-new Worker v2 is frozen until <code>queue.resume()</code></td>
      <td><strong>Never</strong> in a rolling deploy; only for intentional incident freeze (e.g. broken downstream SMTP)</td>
    </tr>
    <tr>
      <td><code>SIGKILL</code> (<code>docker kill</code> / OOM 137)</td>
      <td>This process immediately</td>
      <td>Killed mid-flight → stuck in <code>:active</code> until <code>lockDuration + stalledInterval</code>; fails permanently if stalled twice</td>
      <td>Other workers recover 1st stall (risking duplicate side-effects)</td>
      <td>Avoid by tuning <code>stop_grace_period</code> and keeping jobs short</td>
    </tr>
  </tbody>
</table>

<h4>Run it live — Demo 1: Rolling handoff vs <code>worker.close(true)</code> and <code>queue.pause()</code></h4>
<p>Let's verify all three behaviors against a real local Redis instance on port <code>18640</code>. Below are the core snippets from the full runnable script <code>chay/job-8-4-deploy/01-rolling-handoff-khong-mat-job.mjs</code> (run <code>node chay/job-8-4-deploy/01-rolling-handoff-khong-mat-job.mjs</code> to execute the complete demo). Notice the key design detail in <strong>Part A</strong>: <code>worker-v1</code> has <code>concurrency: 2</code> and starts two jobs with <em>different</em> durations — <code>BK-101</code> finishes quickly in <code>60ms</code> while <code>BK-102</code> takes <code>260ms</code>. When <code>BK-101</code> completes, <code>worker-v1</code> immediately has a free concurrency slot while 4 jobs are still sitting in <code>waiting</code> — directly testing whether <code>workerV1.close()</code> truly stops pulling new jobs. <strong>Part B1</strong> demonstrates <code>worker.close(true)</code>, and <strong>Part B2</strong> contrasts global <code>queue.pause()</code> against local <code>worker.pause()</code>.</p>
<p><em>Note for running on your own machine (Node 22 LTS, macOS/Windows/Linux):</em> replace <code>batRedisTam(18640)</code> with your local Docker Redis connection from <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">Lesson 0.2</a>. If you convert scripts to TypeScript (<code>.ts</code>), Node runs erasable TypeScript directly from Node 22.18+ / 23.6+ (older Node 22 builds need <code>--experimental-strip-types</code>).</p>

<pre><code class="language-javascript"><span class="tok-comment">// Core excerpts — full runnable file: chay/job-8-4-deploy/01-rolling-handoff-khong-mat-job.mjs</span>
<span class="tok-comment">// Part A: worker-v1 finishes BK-101 in 60ms (freeing 1 slot while waiting &gt; 0),</span>
<span class="tok-comment">// yet grabs ZERO new jobs because workerV1.close() (force=false) was already called</span>
const workerV1 = new Worker(
  qName,
  async (job) =&gt; {
    v1ActiveStarted++;
    console.log(&#96;[worker-v1] START  &#36;{job.data.bookingId}&#96;);
    if (v1ActiveStarted === 2) v1StartedTwoResolve();
    const workMs = job.data.bookingId === 'BK-101' ? 60 : 260;
    await sleep(workMs);
    processedBy.v1.push(job.data.bookingId);
    const waitNow = await queue.getWaitingCount();
    console.log(&#96;[worker-v1] DONE   &#36;{job.data.bookingId} (&#36;{workMs}ms, waitingConLai=&#36;{waitNow})&#96;);
    return { handledBy: 'v1' };
  },
  { connection, concurrency: 2, lockDuration: 2000, stalledInterval: 400 }
);

await v1StartedTwo;      <span class="tok-comment">// active=2, waiting=6</span>
await workerV2.waitUntilReady();
await workerV1.close();  <span class="tok-comment">// force=false: stop fetching, finish BK-101 (60ms) &amp; BK-102 (260ms)</span>

<span class="tok-comment">// Part B1 trap: force=true exits in 0ms and strands active job into STALLED</span>
await workerOld.close(true);

<span class="tok-comment">// Part B2 trap: queue.pause() freezes ALL workers (even worker-v2) vs local worker.pause()</span>
await queue.pause();      <span class="tok-comment">// global freeze in Redis -&gt; worker-v2 handles 0 jobs</span>
await queue.resume();     <span class="tok-comment">// unfreezes queue</span>
await workerNew.pause();  <span class="tok-comment">// local only -&gt; workerPeer still processes BK-LOCAL-3</span></code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — timings reflect one live run and will vary slightly on your machine):</p>
<div class="out">=== PHAN A: ROLLING HANDOFF CHUAN (worker-v1 dong em + worker-v2 nhan ca) ===
[worker-v1] START  BK-101
[worker-v1] START  BK-102
[deploy] luc bat dau trao: active=2 waiting=6
[deploy] worker-v2 da san sang -&gt; goi workerV1.close() (force=false)
[worker-v2] START  BK-103
[worker-v2] START  BK-104
[worker-v1] DONE   BK-101 (60ms, waitingConLai=4)
[worker-v2] DONE   BK-103
[worker-v2] DONE   BK-104
[worker-v2] START  BK-105
[worker-v2] START  BK-106
[worker-v2] DONE   BK-105
[worker-v2] DONE   BK-106
[worker-v2] START  BK-107
[worker-v2] START  BK-108
[worker-v1] DONE   BK-102 (260ms, waitingConLai=0)
[deploy] worker-v1 da dong em sau 259ms (lam not 2 job dang chay)
[worker-v2] DONE   BK-107
[worker-v2] DONE   BK-108
KET QUA PHAN A: completed=8/8 failed=0 stalled=0 unique=8 | v1=[BK-101,BK-102] v2=[BK-103,BK-104,BK-105,BK-106,BK-107,BK-108]

=== PHAN B1: BAY worker.close(true) — CAT NGANG JOB DANG CHAY ===
[worker-old] START BK-FORCE-1 (lan chay #1)
[deploy] workerOld.close(true) thoat ngay sau 0ms | Redis: active=1 waiting=0 completed=0
[events] STALLED jobId=1
[worker-new] RECOVERED &amp; START BK-FORCE-1 (lan chay #2)
KET QUA PHAN B1: completed=1 failed=0 stalled=1 totalHandlerStarts=2 (bi chay 2 lan!)

=== PHAN B2: BAY queue.pause() VS worker.pause() KHI DEPLOY ===
[sau queue.pause() 250ms] worker-v2 dang chay nhung handled=0 | paused=2 completed=0
[worker-v2] xu ly BK-PAUSE-1
[worker-v2] xu ly BK-PAUSE-2
[sau queue.resume() 250ms] worker-v2 da xu ly handled=2 | paused=0 completed=2
[worker-v2-peer] van nhan duoc BK-LOCAL-3 khi worker kia pause() cuc bo
KET QUA PHAN B2: workerNew.isPaused()=true | queue.isPaused()=false | peerHandled=1</div>

<p>Read every line of that output like a production trace:</p>
<ul>
  <li>In <strong>Part A</strong>, look at line <code>[worker-v1] DONE BK-101 (60ms, waitingConLai=4)</code>: <code>worker-v1</code> freed one of its two concurrency slots while <strong>4 jobs were still waiting in Redis</strong>, yet it pulled zero additional jobs because <code>workerV1.close()</code> had already cut its fetch loop. It waited another ~200ms to finish <code>BK-102</code> cleanly (exiting after <code>259ms</code>), while <code>worker-v2</code> processed all six remaining jobs <code>BK-103..BK-108</code>. Result: <code>completed=8/8, failed=0, stalled=0, unique=8</code>.</li>
  <li>In <strong>Part B1</strong>, <code>workerOld.close(true)</code> returned in <code>0ms</code> — faster, right? Yes, because it abandoned <code>BK-FORCE-1</code> in Redis's <code>active</code> state! The job sat stuck until its lock expired, fired <code>STALLED</code>, and ran a <strong>second time</strong> (<code>totalHandlerStarts=2</code>). If the first run had already called an external SMTP or payment API right before <code>close(true)</code>, you just sent a duplicate email or charge — and if a second bad deploy stalled it one more time, it would exceed <code>maxStalledCount=1</code> and die permanently in <code>failed</code>.</li>
  <li>In <strong>Part B2</strong>, calling <code>queue.pause()</code> froze the brand-new <code>worker-v2</code> at <code>handled=0</code> (<code>paused=2</code>) until <code>queue.resume()</code> was called, whereas <code>workerNew.pause()</code> paused only one instance while <code>worker-v2-peer</code> processed <code>BK-LOCAL-3</code> without blinking.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — calling <code>queue.pause()</code> inside a worker's <code>SIGTERM</code> handler or using <code>worker.close(true)</code> for "faster deploys".</strong> Beginners often write <code>await queue.pause(); await worker.close();</code> thinking they are pausing just the container being replaced. In reality, <code>queue.pause()</code> sets a global flag in Redis — so the new v2 container boots up healthy, connects to Redis, and does <em>zero work</em> while jobs pile up silently in the <code>paused</code> state. Always use <code>await worker.close()</code> (<code>force=false</code>) inside <code>SIGTERM</code>, and reserve <code>worker.close(true)</code> strictly as a last-resort fallback right before the platform's <code>SIGKILL</code> deadline.</p></div>

<h3>2. Evolving job payload schemas: why a big-bang change breaks production</h3>
<p>Graceful shutdown solves <em>in-flight execution</em> during a deploy. It does <strong>not</strong> solve what happens when your code changes the shape of <code>job.data</code>. Before diving into code, trace the <strong>three-phase Expand–Migrate–Contract timeline</strong> — notice which version runs in the Producer, in the Worker, and inside Redis at every moment:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">T0 · Before</span><span class="lz-t">Baseline (v1 only)</span><span class="lz-d"><strong>Producer:</strong> v1 · <strong>Worker:</strong> v1 · <strong>Redis:</strong> v1 jobs &amp; schedulers only.</span></div>
  <div class="lz-step"><span class="lz-k">T1 · Deploy 1 (Expand)</span><span class="lz-t">Worker v1.5 first</span><span class="lz-d"><strong>Producer:</strong> still v1 · <strong>Worker:</strong> v1.5 (reads v1 + v2 via Upcaster) · <strong>Redis:</strong> v1. Safe to roll back immediately.</span></div>
  <div class="lz-step"><span class="lz-k">T2 · Deploy 2 (Migrate)</span><span class="lz-t">Producer v2 + Schedulers</span><span class="lz-d"><strong>Producer:</strong> v2 + <code>upsertJobScheduler(v2)</code> · <strong>Worker:</strong> v1.5 · <strong>Redis:</strong> mixed v1 (delayed/prioritized/failed) + v2.</span></div>
  <div class="lz-step"><span class="lz-k">T3 · Contract Gate</span><span class="lz-t">Wait &gt; max delay &amp; scan</span><span class="lz-d">Paginate all 7 job states + schedulers and cross-check <code>getJobCounts()</code> until <code>totalV1 === 0</code>.</span></div>
  <div class="lz-step"><span class="lz-k">T4 · Deploy 3 (Contract)</span><span class="lz-t">Worker v2-clean</span><span class="lz-d"><strong>Producer:</strong> v2 · <strong>Worker:</strong> v2 only (delete v1 adapter) · <strong>Redis:</strong> 100% v2.</span></div>
</div>

<p>Why do we need three separate deploys instead of changing both Producer and Worker together? Think of <strong>changing the paper booking form at a university lab desk</strong>. Yesterday's form (v1) had one free-text line: <code>slotText: "08:00-10:00"</code> and <code>studentEmail</code>. Today you redesign the form (v2) with structured boxes: <code>recipient: { email, channel }</code> and <code>window: { start, end }</code>. Inside the cabinet of upcoming appointments — Redis's <code>waiting</code>, <code>prioritized</code>, <code>delayed</code> (LabFlow's 24-hour booking reminders from <a href="/courses/background-jobs/learn?lessonSlug=job-4-3-nhac-lich">Lesson 4.3</a>), <code>active</code>, <code>paused</code>, <code>waiting-children</code> (Flow parents), <code>failed</code> jobs waiting for manual retry, and registered <code>Job Schedulers</code> — there are already hundreds of v1 forms filled out yesterday! If Worker v2 only reads the v2 boxes, tomorrow's reminders all fail.</p>
<p>There is also a <strong>second direction of version skew</strong> during rolling deploys:</p>
<ul>
  <li><strong>Old job → New worker:</strong> v1 jobs sitting in Redis hit Worker v2.</li>
  <li><strong>New job → Old worker:</strong> if you deploy <strong>API/Producer v2 BEFORE Worker v2</strong>, the new API immediately pushes v2 jobs into Redis while Worker v1 is still draining — crashing Worker v1 on every v2 job!</li>
</ul>
<p>Just like database schema migrations (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-5-1-hai-thoi-diem-khac-nhau">Deploy VPS 5.1</a> &amp; <a href="/courses/deploy-vps/learn?lessonSlug=deploy-5-2-mo-rong-thu-hep">5.2</a>), always deploy <strong>Consumer/Worker BEFORE Producer</strong>, and never delete v1 parsing until a complete, paginated <strong>Contract Gate</strong> proves zero v1 items remain in Redis.</p>

<h4>Run it live — Demo 2: Big-Bang breakage vs Expand–Migrate–Contract + full paginated Contract Gate</h4>
<p>Below are the two core functions from <code>chay/job-8-4-deploy/02-expand-contract-doi-schema-job.mjs</code> (run <code>node chay/job-8-4-deploy/02-expand-contract-doi-schema-job.mjs</code> against temporary Redis on port <code>18641</code> to see the full demo). <strong>Part A</strong> simulates a Big-Bang deploy where naive Worker v2 crashes on 3 v1 jobs (including a delayed reminder), burning all 3 retries. <strong>Part B</strong> seeds waiting, prioritized (<code>priority: 2</code>), delayed v1 jobs plus a v1 Job Scheduler, then runs <code>normalizeNotifyPayload()</code> (with <code>UnrecoverableError</code> for corrupt payloads), updates the scheduler via <code>upsertJobScheduler()</code>, and verifies zero v1 items remain with a paginated <code>countRemainingV1InRedis()</code> that covers <strong>all 7 non-completed job states</strong> (<code>waiting</code>, <code>prioritized</code>, <code>delayed</code>, <code>active</code>, <code>paused</code> via <code>getJobs(['paused'])</code>, <code>waiting-children</code>, and <code>failed</code>) plus <code>getJobSchedulers()</code> — never stopping at a hardcoded 1,000-job cap — and cross-checks total scanned jobs against <code>queue.getJobCounts()</code>.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Core excerpts — full runnable file: chay/job-8-4-deploy/02-expand-contract-doi-schema-job.mjs</span>
<span class="tok-comment">// 1. Upcaster / Tolerant Reader used in Phase 1 (Expand) &amp; Phase 2 (Migrate)</span>
function normalizeNotifyPayload(raw) {
  if (!raw || typeof raw !== 'object') {
    throw new UnrecoverableError('INVALID_PAYLOAD: job.data is not an object');
  }
  if (raw.schemaVersion === 2) {
    if (!raw.bookingId || !raw.recipient?.email || !raw.window?.start || !raw.window?.end) {
      throw new UnrecoverableError('INVALID_V2_PAYLOAD: missing bookingId/recipient/window');
    }
    return {
      sourceVersion: 2, bookingId: raw.bookingId,
      email: raw.recipient.email, channel: raw.recipient.channel ?? 'email',
      startAt: raw.window.start, endAt: raw.window.end,
    };
  }
  if (raw.schemaVersion === undefined || raw.schemaVersion === 1) {
    if (!raw.bookingId || !raw.studentEmail || typeof raw.slotText !== 'string') {
      throw new UnrecoverableError('INVALID_V1_PAYLOAD: missing bookingId/studentEmail/slotText');
    }
    const [startAt, endAt] = raw.slotText.split('-').map((s) =&gt; s.trim());
    if (!startAt || !endAt) {
      throw new UnrecoverableError(&#96;INVALID_V1_SLOT: cannot parse "&#36;{raw.slotText}"&#96;);
    }
    return {
      sourceVersion: 1, bookingId: raw.bookingId,
      email: raw.studentEmail, channel: 'email', startAt, endAt,
    };
  }
  throw new UnrecoverableError(&#96;UNSUPPORTED_SCHEMA_VERSION: &#36;{String(raw.schemaVersion)}&#96;);
}

<span class="tok-comment">// 2. Paginated scanner: walks every page until exhausted (never truncates at 1000!)</span>
async function scanPages(fetchPage, matchFn, pageSize = 200) {
  let start = 0, matched = 0, scanned = 0;
  while (true) {
    const batch = await fetchPage(start, start + pageSize - 1);
    scanned += batch.length;
    for (const item of batch) if (matchFn(item)) matched++;
    if (batch.length &lt; pageSize) break;
    start += pageSize;
  }
  return { matched, scanned };
}

<span class="tok-comment">// 3. Contract Gate: scans all 7 job states + Job Schedulers and cross-checks getJobCounts()</span>
async function countRemainingV1InRedis(queue, pageSize = 200) {
  const isV1 = (d) =&gt; Boolean(d &amp;&amp; (d.schemaVersion === undefined || d.schemaVersion === 1));
  const states = ['waiting', 'prioritized', 'delayed', 'active', 'paused', 'waiting-children', 'failed'];

  const [counts, schedulerTotal, waiting, prioritized, delayed, active, paused, waitingChildren, failed, schedulers] =
    await Promise.all([
      queue.getJobCounts(...states),
      queue.getJobSchedulersCount(),
      scanPages((s, e) =&gt; queue.getWaiting(s, e), (j) =&gt; isV1(j.data), pageSize),
      scanPages((s, e) =&gt; queue.getPrioritized(s, e), (j) =&gt; isV1(j.data), pageSize),
      scanPages((s, e) =&gt; queue.getDelayed(s, e), (j) =&gt; isV1(j.data), pageSize),
      scanPages((s, e) =&gt; queue.getActive(s, e), (j) =&gt; isV1(j.data), pageSize),
      scanPages((s, e) =&gt; queue.getJobs(['paused'], s, e, true), (j) =&gt; isV1(j.data), pageSize),
      scanPages((s, e) =&gt; queue.getWaitingChildren(s, e), (j) =&gt; isV1(j.data), pageSize),
      scanPages((s, e) =&gt; queue.getFailed(s, e), (j) =&gt; isV1(j.data), pageSize),
      scanPages((s, e) =&gt; queue.getJobSchedulers(s, e), (sch) =&gt; isV1(sch.template?.data), pageSize),
    ]);

  const v1 = {
    waiting: waiting.matched, prioritized: prioritized.matched, delayed: delayed.matched,
    active: active.matched, paused: paused.matched, waitingChildren: waitingChildren.matched,
    failed: failed.matched, scheduler: schedulers.matched,
  };
  const totalV1 = Object.values(v1).reduce((sum, n) =&gt; sum + n, 0);
  const totalJobsByCounts = states.reduce((sum, k) =&gt; sum + (counts[k] ?? 0), 0);
  const totalJobsScanned =
    waiting.scanned + prioritized.scanned + delayed.scanned + active.scanned +
    paused.scanned + waitingChildren.scanned + failed.scanned;

  return {
    v1, totalV1, readyToRemoveV1Code: totalV1 === 0,
    crossCheck: { totalJobsByCounts, totalJobsScanned, schedulerTotal, schedulersScanned: schedulers.scanned, counts },
  };
}</code></pre>

<p>Real output from one live run on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6):</p>
<div class="out">=== PHAN A: BIG-BANG DEPLOY (DOI THANG v1 -&gt; v2, KHONG UPCASTER) ===
[big-bang FAIL] BK-OLD-1 attemptsMade=3 | reason=Cannot read properties of undefined (reading 'email')
[big-bang FAIL] BK-OLD-2 attemptsMade=3 | reason=Cannot read properties of undefined (reading 'email')
[big-bang FAIL] BK-DELAYED-3 attemptsMade=3 | reason=Cannot read properties of undefined (reading 'email')
KET QUA PHAN A: completed=0 failed=3 (ca 3 job cu dot het 3 luot retry roi chet!)

=== PHAN B: EXPAND -&gt; MIGRATE -&gt; CONTRACT (KHONG VO MOT JOB NAO) ===
[Contract Gate - truoc Pha 1] v1={"waiting":2,"prioritized":1,"delayed":1,"active":0,"paused":0,"waitingChildren":0,"failed":0,"scheduler":1} | scannedJobs=4/4 schedulers=1/1 -&gt; readyToRemoveV1Code=false
[worker-v1.5] OK src=v1 booking=BK-V1-WAIT email=cuong@fpt.edu.vn window=08:00..10:00
[worker-v1.5] OK src=v1 booking=DIGEST-OLD email=admin@fpt.edu.vn window=00:00..23:59
[worker-v1.5] OK src=v2 booking=BK-V2-NEW-1 email=em@fpt.edu.vn window=15:00..17:00
[worker-v1.5] OK src=v1 booking=BK-V1-PRIO email=giang@fpt.edu.vn window=10:00..12:00
[worker-v1.5] REJECTED (Unrecoverable) booking=BK-CORRUPT attemptsMade=1 | reason=INVALID_V2_PAYLOAD: missing bookingId/recipient/window
[worker-v1.5] OK src=v1 booking=BK-V1-DELAY email=duy@fpt.edu.vn window=13:00..15:00
[Contract Gate - sau Pha 2] v1={"waiting":0,"prioritized":0,"delayed":0,"active":0,"paused":0,"waitingChildren":0,"failed":0,"scheduler":0} | scannedJobs=2/2 schedulers=1/1 -&gt; readyToRemoveV1Code=true
KET QUA PHAN B: v1Upcast=4 v2Native=1 unrecoverableRejected=1</div>

<p>Look closely at three details in Part B that teams miss all the time in real life:</p>
<ol>
  <li><strong>BullMQ 5 has more queues/sets than just <code>waiting</code> and <code>delayed</code>:</strong> before Phase 1, the Contract Gate caught <code>prioritized: 1</code> (<code>BK-V1-PRIO</code>, because BullMQ 5 stores jobs with <code>priority</code> in a separate <code>:prioritized</code> sorted set), plus <code>waiting: 2</code>, <code>delayed: 1</code>, and <code>scheduler: 1</code>. Skipping <code>prioritized</code>, <code>paused</code>, or <code>waiting-children</code> — or stopping a scan at <code>(0, 1000)</code> when your queue has 1,500 delayed reminders — would return a false <code>readyToRemoveV1Code=true</code>! Cross-checking <code>scannedJobs</code> against <code>getJobCounts()</code> confirms the scan did not truncate (on a busy live queue a tiny race delta is normal, so run the gate twice a few minutes apart before Phase 3).</li>
  <li><strong><code>upsertJobScheduler()</code> stores its own template in Redis:</strong> even if you update every Express route to push v2, an untouched scheduler keeps spawning v1 jobs forever until you re-call <code>upsertJobScheduler()</code> with the v2 template!</li>
  <li><strong><code>UnrecoverableError</code> stops retry storms:</strong> <code>BK-CORRUPT</code> failed cleanly with <code>attemptsMade=1</code> (and notice after Phase 2 <code>scannedJobs=2/2</code> includes that failed v2 job plus the next scheduled v2 job, while every v1 bucket is 0), whereas in Part A every broken schema job wasted all 3 retries.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — seeing <code>waiting = 0</code> in Bull Board (or scanning only the first 1,000 jobs) and deleting v1 code the same afternoon.</strong> An empty <code>waiting</code> list proves almost nothing when your app holds <code>prioritized</code> jobs, <code>delayed</code> reminders 24 hours or 7 days ahead, <code>paused</code> queues, Flow parents in <code>waiting-children</code>, <code>failed</code> jobs kept for 7 days, or recurring Job Schedulers. Always run a paginated Contract Gate across all 7 states (<code>waiting</code>, <code>prioritized</code>, <code>delayed</code>, <code>active</code>, <code>paused</code>, <code>waiting-children</code>, <code>failed</code>) plus <code>getJobSchedulers()</code>, cross-checked against <code>getJobCounts()</code> — and wait past your longest delay horizon — before deploying Phase 3 (Contract).</p></div>

<h3>3. Three job versioning strategies and safe rollbacks</h3>
<p>When designing how a job declares its version (connecting to event contract versioning in <a href="/courses/api-design/learn?lessonSlug=api-10-2-su-kien">API Design 10.3</a>), BullMQ teams converge on <strong>three proven strategies</strong>. Each fits a different size of change:</p>

<table>
  <thead>
    <tr>
      <th>Strategy</th>
      <th>How it looks in BullMQ</th>
      <th>Bull Board &amp; metrics visibility</th>
      <th>Rollback complexity</th>
      <th>Best used when</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. <code>schemaVersion</code> in <code>job.data</code></strong></td>
      <td><code>{ schemaVersion: 2, bookingId, ... }</code> with same <code>job.name</code></td>
      <td>Same job name; must inspect <code>job.data</code> or log tags to split v1 vs v2</td>
      <td>Low — if you keep bilingual worker v1.5 and toggle Producer flag</td>
      <td>Small/medium schema tweaks: renaming fields, splitting strings, adding optional fields</td>
    </tr>
    <tr>
      <td><strong>2. Versioned <code>job.name</code></strong></td>
      <td><code>'booking-reminder.v1'</code> vs <code>'booking-reminder.v2'</code> on same queue</td>
      <td>High — Bull Board shows v1 vs v2 names at a glance; clean handler dispatch table</td>
      <td>Low/Medium — bilingual worker routes both names cleanly</td>
      <td>Different business behavior (e.g. v1 sends email only; v2 sends multi-channel email + push)</td>
    </tr>
    <tr>
      <td><strong>3. Separate queue (<code>queue-v2</code>)</strong></td>
      <td>Producer writes to <code>labflow-notify-v2</code>; old worker drains <code>labflow-notify-v1</code> to 0 then retires</td>
      <td>Highest — completely separate depth, latency, failure charts, and retry policies</td>
      <td>Clean isolation, but requires running two worker pools during cutover</td>
      <td>Breaking architectural shifts: changing Redis shard, rate limiter, priority model, or splitting a giant queue</td>
    </tr>
  </tbody>
</table>

<p>Whichever strategy you pick, structure every version-safe worker as four clean layers so schema compatibility never pollutes your core business logic (in TypeScript projects, modeling <code>BookingNotifyV1 | BookingNotifyV2</code> as a discriminated union enforces compile-time exhaustiveness on top of this exact runtime pipeline):</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Version Router</span><span class="lz-v">Inspects <code>job.name</code> (e.g. <code>.v1</code> / <code>.v2</code>) or <code>job.data.schemaVersion</code> and selects the matching parser. Unknown versions fail immediately with <code>UnrecoverableError</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Strict Validator</span><span class="lz-v">Validates v1 and v2 against separate strict schemas (never make every field blindly <code>optional</code>!). Rejects malformed payloads in 1 attempt.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Upcaster / Adapter</span><span class="lz-v">Converts v1 payloads into the single canonical v2 domain object so downstream logic only ever handles one shape.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Idempotent Handler</span><span class="lz-v">Reads authoritative current state from PostgreSQL by <code>bookingId</code> (Lesson 1.3) and applies side-effects idempotently (Lesson 3.2).</span></div>
</div>

<h4>Run it live — Demo 3: Versioned <code>job.name</code> routing and the Rollback drill</h4>
<p>What happens when you ship Phase 2 (Producer v2), discover a bug 5 minutes later, and have to roll back? Below are the core routing and rollback handlers from <code>chay/job-8-4-deploy/03-phien-ban-job-va-rollback-an-toan.mjs</code> (run <code>node chay/job-8-4-deploy/03-phien-ban-job-va-rollback-an-toan.mjs</code> on temporary Redis port <code>18642</code>). <strong>Part A</strong> routes <code>booking-reminder.v1</code> and <code>booking-reminder.v2</code> cleanly inside one worker. <strong>Part B</strong> compares a <strong>naive rollback</strong> (blindly reverting the worker container to old image v1 while v2 jobs are already in Redis) against a <strong>safe rollback</strong> (flipping the Producer feature flag back to v1 while keeping the bilingual worker v1.5 running with a safe email-only fallback).</p>

<pre><code class="language-javascript"><span class="tok-comment">// Core excerpts — full runnable file: chay/job-8-4-deploy/03-phien-ban-job-va-rollback-an-toan.mjs</span>
<span class="tok-comment">// Part A: Clean versioned job.name dispatch table</span>
const handlers = {
  'booking-reminder.v1': async (data) =&gt;
    &#96;v1-handler: sent reminder to &#36;{data.email} for &#36;{data.bookingId}&#96;,
  'booking-reminder.v2': async (data) =&gt;
    &#96;v2-handler: sent [&#36;{data.channels.join('+')}] to user=&#36;{data.userId} for &#36;{data.bookingId}&#96;,
};

const worker = new Worker(qName, async (job) =&gt; {
  const fn = handlers[job.name];
  if (!fn) throw new UnrecoverableError(&#96;UNKNOWN_JOB_NAME: &#36;{job.name}&#96;);
  return fn(job.data);
}, { connection, concurrency: 2 });

<span class="tok-comment">// Part B: Naive rollback (workerOldV1 rejects v2) vs Safe rollback (bilingual worker v1.5)</span>
const workerBilingual = new Worker(qSafe, async (job) =&gt; {
  if (job.name === 'booking-reminder.v1') {
    console.log(&#96;[rollback-an-toan -&gt; worker-v1.5] OK v1 &#36;{job.data.bookingId}&#96;);
    return { version: 'v1' };
  }
  if (job.name === 'booking-reminder.v2') {
    <span class="tok-comment">// Safe fallback to email-only while push feature is disabled via feature flag</span>
    console.log(&#96;[rollback-an-toan -&gt; worker-v1.5] OK v2 (fallback email-only) &#36;{job.data.bookingId}&#96;);
    return { version: 'v2-fallback' };
  }
  throw new UnrecoverableError(&#96;Unknown job &#36;{job.name}&#96;);
}, { connection, concurrency: 2 });</code></pre>

<p>Real output from one live run on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6):</p>
<div class="out">=== PHAN A: PHIEN BAN THEO job.name (booking-reminder.v1 vs .v2) ===
[router] job.name=booking-reminder.v1 -&gt; v1-handler: sent reminder to hoa@fpt.edu.vn for BK-301
[router] job.name=booking-reminder.v2 -&gt; v2-handler: sent [email+push] to user=usr_42 for BK-302
KET QUA PHAN A: completed=2 failed=0

=== PHAN B: DIEN TAP ROLLBACK — ROLLBACK AU (VE v1) VS ROLLBACK AN TOAN ===
[rollback-au -&gt; worker-v1] FAIL: Worker v1 khong hieu job.name=booking-reminder.v2
[rollback-au -&gt; worker-v1] FAIL: Worker v1 khong hieu job.name=booking-reminder.v2
KET QUA ROLLBACK AU: completed=0 failed=2 (job v2 bi vo hang loat sau rollback!)
[rollback-an-toan -&gt; worker-v1.5] OK v2 (fallback email-only) BK-SAFE-1
[rollback-an-toan -&gt; worker-v1.5] OK v1 BK-SAFE-3
[rollback-an-toan -&gt; worker-v1.5] OK v2 (fallback email-only) BK-SAFE-2
KET QUA ROLLBACK AN TOAN: completed=3/3 failed=0 (khong roi job nao!)</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — assuming "rollback = redeploy the previous Docker image tag for everything".</strong> Once Producer v2 has emitted even a handful of v2 jobs into Redis (especially <code>delayed</code> jobs), rolling the <em>Worker</em> all the way back to a pre-Expand v1 image turns every v2 job in Redis into a guaranteed failure (as Part B just proved: <code>0/2</code> completed). The golden rollback rule for queues (see also <a href="/courses/deploy-vps/learn?lessonSlug=deploy-6-1-lui-chay-duoc">Deploy VPS 6.1</a> &amp; <a href="/courses/nodejs/learn?lessonSlug=nodejs-17-6-deploy-hong-quay-lui">Node.js 17.6</a>): <strong>roll back or feature-flag the Producer back to v1 first, and keep the bilingual Worker v1.5 running</strong> (with the broken v2 sub-feature disabled by a flag/fallback) until all v2 jobs have drained!</p></div>

<h3>4. "What if…?" scenarios, attacker perspective, and real lessons from cuongthai.com</h3>

<h4>Three "What if…?" drills you will face on the job</h4>
<ol>
  <li><strong>What if a teammate deploys API v2 BEFORE Worker v2?</strong> During the gap (even 30 seconds on a busy app), every new request pushes v2 payloads onto Redis while Worker v1 is still consuming. Worker v1 throws runtime errors, retries exhaust <code>attempts</code>, and valid user actions land in <code>failed</code>. <em>Fix:</em> enforce deploy order in CI/script — always roll Workers first (Expand), wait for readiness, then roll API/Producers.</li>
  <li><strong>What if a job takes 90 seconds to render a PDF, but Docker Compose uses its default 10-second <code>stop_grace_period</code>?</strong> Even with a spotless <code>SIGTERM</code> handler calling <code>worker.close()</code>, Docker sends <code>SIGKILL</code> at second 10, slicing the job in half and leaving it <code>active</code> until stalled recovery re-runs it (or permanently fails it on a second stall once <code>maxStalledCount=1</code> is exceeded). <em>Fix:</em> either raise <code>stop_grace_period</code> above <code>maxJobDuration + 10s</code> (Lesson 8.2), or split 90-second jobs into short idempotent steps / flows (Chapter 5) and wire <code>worker.cancelAllJobs()</code> + <code>AbortSignal</code> (Lesson 2.4) at second <code>grace - 5s</code> so cleanup runs cleanly before <code>SIGKILL</code>.</li>
  <li><strong>What if you change a job's schema, wait 24 hours, and think v1 is gone — but an operator clicks "Retry" on a 3-day-old job in Bull Board's <code>failed</code> tab?</strong> That failed job still holds the v1 payload! If you already deleted v1 parsing in Phase 3, retrying it crashes immediately. <em>Fix:</em> include all 7 job states — including <code>failed</code>, <code>prioritized</code>, <code>paused</code>, and <code>waiting-children</code> — inside your paginated Contract Gate (<code>countRemainingV1InRedis</code> above) and replay/migrate or purge old v1 failed jobs before removing v1 support.</li>
</ol>

<div class="note-ct">
  <p><strong>Real lessons from <code>cuongthai.com</code> and industry postmortems:</strong></p>
  <ul>
    <li><strong><code>cuongthai.com</code> — 03/07/2026 &amp; 06/07/2026 (deploy races &amp; schema skew):</strong> two automatic deploy workflows triggered on push to <code>main</code> raced each other — the feed returned 500 because the DB schema lagged behind the new container image, and three days later another racing container recreation left the backend dead with <code>Exited (137)</code> plus orphaned containers. The fix was disabling auto-deploy-on-push in favor of a single serialized deploy script with a fixed step order — the exact same discipline BullMQ needs so Worker Expand always precedes Producer Migrate.</li>
    <li><strong><code>cuongthai.com</code> — 18/08/2026 (green build ≠ runnable image):</strong> building the backend with the wrong Dockerfile (Alpine/musl for a glibc Prisma engine) passed build, push, and container swap — then caused an infinite crash loop and ~7 minutes of 502 downtime. For BullMQ workers, a bad image that crash-loops while pulling jobs quickly burns past <code>maxStalledCount</code> (default 1) and permanently fails real jobs; always smoke-test the built image before swapping production containers.</li>
    <li><strong><code>cuongthai.com</code> — 23/09/2026 &amp; 19–20/08/2026 (unpinned SHA &amp; duplicate releases):</strong> pushing the moving <code>HEAD</code> instead of the exact deployed commit SHA leaked 26 undeployed commits, and concurrent desktop release triggers bumped version numbers 11 times in 4.5 hours and overwrote a published build. Always pin the exact immutable commit SHA for both API and Worker images, and guard deploys with a single lock.</li>
    <li><strong>GitLab.com (31/01/2017, official postmortem):</strong> an administrator accidentally deleted data on the primary database; during recovery, engineers discovered that periodic background <strong>cron</strong> backups using <code>pg_dump</code> (note: a periodic cron task, <em>not</em> a message queue like BullMQ) had been failing silently due to a version mismatch while error-notification emails were rejected by DMARC. Lesson that carries directly to BullMQ deploys: never let version-mismatch failures in background tasks go unnoticed — alert immediately on any spike in <code>failed</code> or <code>stalled</code> after a release.</li>
    <li><strong>Stripe (2017, official idempotency engineering blog):</strong> Stripe popularized idempotency keys so retries across network drops or server restarts never double-charge customers. In BullMQ deploys, idempotency is your final safety net whenever an unexpected OOM or <code>SIGKILL</code> interrupts a graceful drain.</li>
  </ul>
</div>

<h4>Attacker perspective — how bad actors exploit deploy windows and schema transitions</h4>
<ul>
  <li><strong>1. Schema Downgrade / Payload Poisoning during the Expand window:</strong> while your worker accepts both v1 and v2, a sloppy developer marks every field optional (<code>email?: string; role?: string</code>) instead of validating v1 and v2 strictly. An attacker who finds an unpatched legacy endpoint or replays an old webhook payload forces the worker down a half-validated branch (skipping checks or triggering infinite retry loops that starve legitimate jobs). <em>Defense:</em> validate v1 and v2 with two separate strict schemas, upcast to one canonical internal type before any business rule runs, throw <code>UnrecoverableError</code> on invalid payloads, and stick to "ID-only payloads" (<a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">Lesson 1.3</a>) so the worker reloads fresh authorization/booking state from PostgreSQL.</li>
  <li><strong>2. Deploy-Window Drain Exhaustion &amp; Duplicate Side-Effect Race:</strong> if an attacker floods heavy jobs (large image/PDF exports) right during a scheduled deploy window, active jobs exceed <code>stop_grace_period</code>, Docker fires <code>SIGKILL</code>, BullMQ marks them <code>stalled</code> and re-runs them — letting the attacker probe for non-idempotent side-effects (double credits, duplicate reservations). <em>Defense:</em> enforce DB-level idempotency (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Lesson 3.2</a>), enforce per-user rate limits (<a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Lesson 5.2</a>), cap job runtime with <code>AbortSignal</code>, and drain cleanly before swapping.</li>
</ul>

<h3>5. How teams do this in production</h3>
<p>On a real single-VPS Docker Compose setup (like <code>cuongthai.com</code>: build Docker image on a home/CI machine → push pinned SHA to registry → VPS pulls and swaps containers) or on Kubernetes, mature teams run every BullMQ deploy through one deterministic 6-step sequence:</p>
<ol>
  <li><strong>One immutable image per commit SHA:</strong> build API and Worker from the exact same commit tag (e.g. <code>ghcr.io/team/labflow:sha-a1b2c3d</code>) and run a container startup smoke-test before pushing.</li>
  <li><strong>Single deploy lock:</strong> only one deploy runs at a time (e.g. <code>flock</code> on VPS or serialized deployment job) so two pushes can never race.</li>
  <li><strong>Database Expand migration first:</strong> run additive migrations (<code>npx prisma migrate deploy</code>) before touching running containers.</li>
  <li><strong>Graceful Worker replacement FIRST:</strong> replace worker containers before touching the API, ensuring <code>stop_grace_period</code> covers your longest job so <code>SIGTERM</code> → <code>worker.close()</code> drains every active job cleanly.</li>
  <li><strong>API / Producer rollout + Job Scheduler sync:</strong> swap API containers (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-4-khong-rot-request-voi-container">Deploy VPS 13.4</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-17-5-deploy-khong-gian-doan">Node.js 17.5</a>), and run an idempotent startup sync for <code>queue.upsertJobScheduler()</code> so recurring job templates stay aligned with the active code version.</li>
  <li><strong>Post-deploy canary &amp; 5-minute watch:</strong> run HTTP smoke-tests plus a lightweight canary job through the queue, and watch <code>failed</code>, <code>stalled</code>, and <code>oldest_waiting_seconds</code> (Lesson 8.1) before declaring the deploy green.</li>
</ol>

<p><strong>Important nuance for Step 4 on single-VPS Docker Compose:</strong> running <code>docker compose up -d --no-deps --wait worker-email worker-media</code> performs a <strong>graceful stop-then-start replacement</strong>, <em>not</em> an overlapping rolling handoff — Docker first stops the old v1 container (sending <code>SIGTERM</code> and waiting within <code>stop_grace_period</code>) and only then boots v2. For those few seconds while v2 starts up, the queue temporarily has <strong>zero active worker</strong>. For most single-VPS apps this is completely acceptable and zero-loss because incoming jobs wait safely in Redis and get picked up the instant v2 connects. If your workload cannot tolerate even a few seconds of pause and requires true v1/v2 overlap (as in Section 1), scale up first with <code>--scale worker-email=2</code> (or run on Kubernetes <code>RollingUpdate</code>), wait for the new v2 container to become healthy, then stop the old v1 container and scale back to 1.</p>

<p>Below is an illustrative single-VPS deploy script using graceful stop-then-start replacement (<em>illustrative bash script — not executed in this lesson because Docker Engine is not installed on the authoring machine; the underlying worker handoff, schema upcasting, and rollback behavior were executed live in Demos 1–3 above</em>):</p>
<pre><code class="language-bash"><span class="tok-comment">#!/usr/bin/env bash</span>
<span class="tok-comment"># deploy-labflow.sh — illustrative single-VPS zero-loss deploy sequence</span>
set -euo pipefail

IMAGE_TAG="&#36;{1:?Usage: ./deploy-labflow.sh sha-xxxxxxx}"
export IMAGE_TAG

<span class="tok-comment"># 1. Serialize deploys with flock so two operators/CI runs never race</span>
exec 9&gt;/tmp/labflow-deploy.lock
flock -n 9 || { echo "Another deploy is already running"; exit 1; }

<span class="tok-comment"># 2. Pull the exact pinned SHA image before touching any live container</span>
docker compose pull api worker-email worker-media

<span class="tok-comment"># 3. Run additive DB migrations (Expand phase)</span>
docker compose run --rm --no-deps api npx prisma migrate deploy

<span class="tok-comment"># 4. Graceful Worker replacement FIRST (stop-then-start within stop_grace_period;</span>
<span class="tok-comment">#    jobs wait safely in Redis while v2 boots — use --scale=2 for true overlap)</span>
docker compose up -d --no-deps --wait worker-email worker-media

<span class="tok-comment"># 5. Sync recurring Job Schedulers idempotently, then swap API (Producer)</span>
docker compose run --rm --no-deps worker-email node dist/jobs/sync-schedulers.js
docker compose up -d --no-deps --wait api

<span class="tok-comment"># 6. Smoke-test HTTP + queue health endpoint (reject 404/500 or rising failed/stalled)</span>
curl -fsS http://127.0.0.1:4000/health/live &gt;/dev/null
curl -fsS http://127.0.0.1:4000/health/queues | grep -q '"status":"ok"'
echo "Deploy &#36;{IMAGE_TAG} verified."</code></pre>

<h4>PR Review Checklist before merging any job schema or worker change</h4>
<ul>
  <li>Does this PR rename, remove, or change the type of any field in <code>job.data</code>? If yes, is it split into <strong>Expand (PR 1) → Migrate (PR 2) → Contract (PR 3)</strong>?</li>
  <li>Are jobs across all 7 Redis states (<code>waiting</code>, <code>prioritized</code>, <code>delayed</code>, <code>active</code>, <code>paused</code>, <code>waiting-children</code>, <code>failed</code>) and <strong><code>upsertJobScheduler</code> templates</strong> still compatible with the new worker — and does the Contract Gate paginate to completion and cross-check <code>getJobCounts()</code>?</li>
  <li>Does invalid/unknown schema throw <code>UnrecoverableError</code> instead of retrying endlessly?</li>
  <li>If we have to roll back 5 minutes after deploy, will the rollback target still parse any jobs emitted during those 5 minutes?</li>
  <li>Is <code>stop_grace_period</code> in <code>compose.yaml</code> larger than the slowest job's timeout + 10 seconds, does <code>SIGTERM</code> call <code>worker.close()</code> (never <code>queue.pause()</code>), and is an alert wired to the <code>stalled</code> event?</li>
</ul>
<p>For blue/green swaps and container rollback mechanics on your VPS, read <a href="/courses/deploy-vps/learn?lessonSlug=deploy-3-3-xanh-lam">Deploy VPS 3.3</a> and <a href="/courses/docker/learn?lessonSlug=dk-11-4-cap-nhat-quay-lui">Docker 11.4</a>. Next in this course, you will put all of Chapter 8 into practice in <a href="/courses/background-jobs/learn?lessonSlug=job-8-5-lab">Lab 8 + Project Milestone 8</a>, then move to Chapter 9 on testing (<a href="/courses/background-jobs/learn?lessonSlug=job-9-1-test">9.1</a>), request tracing (<a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">9.2</a>), and classic incident diagnosis (<a href="/courses/background-jobs/learn?lessonSlug=job-9-3-su-co">9.3</a>).</p>

<h3>6. What interviewers will ask</h3>
<ol>
  <li><strong>Intern / OJT level:</strong> <em>"When you deploy a new version of a BullMQ worker while 5 jobs are currently running, what happens if you kill the container immediately instead of handling <code>SIGTERM</code>?"</em>
    <ul>
      <li><strong>Model answer:</strong> The 5 active jobs are interrupted mid-flight and remain stuck in Redis's <code>active</code> list until their locks expire (<code>lockDuration</code>, default 30s) and another worker's stalled checker (<code>stalledInterval</code>, default 30s) moves them back to wait to run again — causing delay and duplicate execution. Worse, because <code>maxStalledCount</code> defaults to 1, if a second bad deploy or crash loop stalls those same jobs again, they fail permanently with <code>"job stalled more than allowable limit"</code>. Handling <code>SIGTERM</code> with <code>await worker.close()</code> (<code>force=false</code>) stops fetching new jobs and lets those 5 active jobs finish cleanly before exiting.</li>
      <li><strong>Follow-up "Why?":</strong> <em>"Why is <code>worker.close()</code> alone still not enough inside Docker?"</em> → Because Docker defaults to a 10-second <code>stop_grace_period</code> before sending <code>SIGKILL</code>, and shell-form <code>CMD</code>/<code>npm run</code> can swallow <code>SIGTERM</code> (Lesson 8.2).</li>
      <li><strong>Common mistake:</strong> Answering "Redis loses the 5 jobs completely" or assuming stalled jobs will retry indefinitely regardless of <code>maxStalledCount</code>.</li>
    </ul>
  </li>
  <li><strong>Junior level (1–2 years):</strong> <em>"You need to rename <code>studentEmail</code> to <code>recipient.email</code> in a BullMQ job payload, and Redis already has thousands of waiting jobs plus 24-hour delayed reminders. How do you deploy this safely?"</em>
    <ul>
      <li><strong>Model answer:</strong> Use three-phase <strong>Expand–Migrate–Contract</strong>. Deploy 1 updates Workers first with an upcaster/tolerant reader supporting both v1 and v2. Deploy 2 updates Producers and any <code>upsertJobScheduler</code> templates to emit v2. After waiting past the 24-hour delay window and running a paginated Contract Gate across all 7 states (<code>waiting</code>, <code>prioritized</code>, <code>delayed</code>, <code>active</code>, <code>paused</code>, <code>waiting-children</code>, <code>failed</code>) plus <code>getJobSchedulers()</code> (cross-checked with <code>getJobCounts()</code>) until zero v1 items remain, Deploy 3 removes the v1 adapter code.</li>
      <li><strong>Follow-up "Why?":</strong> <em>"Why must Workers be deployed before Producers?"</em> → Because during a rolling deploy, if Producer v2 ships first, still-running Worker v1 instances pull v2 jobs and crash on missing v1 fields.</li>
      <li><strong>Common mistake:</strong> Suggesting "just pause the queue, deploy both at once, and resume" — that causes downtime AND still crashes all 24-hour delayed v1 jobs already stored in Redis!</li>
    </ul>
  </li>
  <li><strong>Mid level (2–3 years):</strong> <em>"Five minutes after deploying v2, you spot a bug and need to roll back immediately. Why can blindly redeploying the old v1 Worker image cause an even bigger outage?"</em>
    <ul>
      <li><strong>Model answer:</strong> During those 5 minutes, Producer v2 already wrote v2 jobs (including delayed ones) into Redis. An old v1 Worker image does not recognize the v2 schema or job name, so rolling the Worker back to v1 fails every v2 job in the queue. Instead, roll back or feature-flag the <em>Producer</em> back to v1 first while keeping the bilingual Worker v1.5 running (with a safe fallback) until all v2 jobs drain.</li>
      <li><strong>Follow-up "Why?":</strong> <em>"What error type should a worker throw if a genuinely corrupted or unknown schema version arrives?"</em> → <code>UnrecoverableError</code> so BullMQ moves it to <code>failed</code> after 1 attempt instead of wasting retries and backoff slots.</li>
      <li><strong>Common mistake:</strong> Forgetting that queue state in Redis is persistent across deployments, unlike stateless HTTP requests.</li>
    </ul>
  </li>
  <li><strong>Senior level (3+ years):</strong> <em>"Compare versioning via <code>job.data.schemaVersion</code>, versioned <code>job.name</code>, and a separate queue <code>queue-v2</code>. When would you choose each, and how do you automate the Contract Gate?"</em>
    <ul>
      <li><strong>Model answer:</strong> Use <code>schemaVersion</code> in <code>job.data</code> for small/additive field changes within one workflow; use versioned <code>job.name</code> (<code>.v1</code>/<code>.v2</code>) when handler logic diverges significantly and you want clean routing plus instant visibility in Bull Board; use a separate <code>queue-v2</code> only for breaking infrastructure changes (Redis shard, limiter, priority model) where draining v1 independently is worth the operational overhead. Automate the Contract Gate with a paginated scan (never capped at 1,000) across <code>getWaiting</code>, <code>getPrioritized</code>, <code>getDelayed</code>, <code>getActive</code>, <code>getJobs(['paused'])</code>, <code>getWaitingChildren</code>, <code>getFailed</code>, and <code>getJobSchedulers</code>, cross-checked against <code>getJobCounts()</code> and <code>getJobSchedulersCount()</code>, paired with a worker metric confirming v1 upcasts/hour stayed zero past the maximum delay window.</li>
      <li><strong>Follow-up "Why?":</strong> <em>"Why is counting v1 upcasts in worker metrics not enough by itself without scanning <code>delayed</code>, <code>prioritized</code>, <code>paused</code>, <code>waiting-children</code>, and <code>failed</code>?"</em> → Because a job scheduled 7 days ahead, waiting on flow children, or sitting in <code>failed</code> emits zero upcast logs today, then explodes days later if you delete v1 code prematurely.</li>
      <li><strong>Common mistake:</strong> Recommending a brand-new queue for every tiny field rename (creates queue proliferation, extra Redis connections, and split monitoring dashboards).</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Verify drain with a slower second job:</strong> copy <code>chay/job-8-4-deploy/01-rolling-handoff-khong-mat-job.mjs</code>, increase the <code>BK-102</code> sleep in <code>workerV1</code> from <code>260</code> ms to <code>600</code> ms (keeping <code>BK-101</code> at <code>60</code> ms), and re-run. Confirm that <code>BK-101</code> still finishes early while <code>waitingConLai &gt; 0</code> without <code>worker-v1</code> grabbing another job, Part A achieves <code>completed=8/8, stalled=0</code>, and Part B1 still triggers <code>STALLED</code> and <code>totalHandlerStarts=2</code>.</li>
    <li><strong>Break the deploy order intentionally:</strong> in <code>chay/job-8-4-deploy/02-expand-contract-doi-schema-job.mjs</code>, add a job with <code>schemaVersion: 3</code> (simulating a Producer v3 accidentally deployed before Worker v3). Run the script and verify that <code>normalizeNotifyPayload()</code> catches it via <code>UnrecoverableError</code> with <code>attemptsMade=1</code> and prints <code>UNSUPPORTED_SCHEMA_VERSION: 3</code>.</li>
    <li><strong>Simulate a forgotten Job Scheduler:</strong> in <code>02-expand-contract-doi-schema-job.mjs</code>, comment out the Phase 2 <code>queue.upsertJobScheduler(...)</code> update. Re-run and observe <code>countRemainingV1InRedis()</code> keeping <code>"scheduler":1</code> and <code>readyToRemoveV1Code=false</code> — proving why the Contract Gate catches forgotten schedulers!</li>
    <li><strong>Add a v3 route + safe fallback:</strong> extend <code>chay/job-8-4-deploy/03-phien-ban-job-va-rollback-an-toan.mjs</code> with a <code>'booking-reminder.v3'</code> job carrying <code>{ bookingId, userId, channels, templateId }</code>, route it in Part A, and add a safe rollback fallback in <code>workerBilingual</code>.</li>
  </ol>
  <p><strong>Done when:</strong> all four modified scripts run cleanly against Redis, Part A of Demo 1 prints <code>stalled=0</code> with <code>v1=[BK-101,BK-102]</code>, the forgotten scheduler makes <code>readyToRemoveV1Code=false</code>, the unknown <code>schemaVersion: 3</code> fails in <code>attemptsMade=1</code>, and Demo 3 completes 100% of jobs with <code>failed=0</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Rolling handoff</span><span class="v">Starting Worker v2 before gracefully draining Worker v1 via <code>worker.close()</code> so zero jobs drop or stall.</span></div>
  <div class="kv"><span class="k"><code>worker.close(false)</code> vs <code>close(true)</code></span><span class="v">Default <code>false</code> drains active jobs cleanly; <code>true</code> cuts Redis connections immediately and strands active jobs into <code>stalled</code>.</span></div>
  <div class="kv"><span class="k"><code>maxStalledCount</code></span><span class="v">Maximum times a job may stall (default <code>1</code> in BullMQ 5) before moving permanently to <code>failed</code> with <code>"job stalled more than allowable limit"</code>.</span></div>
  <div class="kv"><span class="k"><code>worker.pause()</code> vs <code>queue.pause()</code></span><span class="v"><code>worker.pause()</code> pauses one local worker; <code>queue.pause()</code> freezes the entire Redis queue for every worker.</span></div>
  <div class="kv"><span class="k">Version skew</span><span class="v">Temporary mismatch where old jobs hit new workers, or new jobs hit old workers during a rolling deploy.</span></div>
  <div class="kv"><span class="k">Expand–Migrate–Contract</span><span class="v">Three-deploy schema change: bilingual worker first, migrate producer/schedulers second, remove old code only after Redis has zero v1 jobs.</span></div>
  <div class="kv"><span class="k">Upcaster / Tolerant reader</span><span class="v">Adapter function that converts older job payload versions (v1) into the current canonical structure (v2) before business logic runs.</span></div>
  <div class="kv"><span class="k">Contract Gate</span><span class="v">Paginated check across all 7 states (<code>waiting</code>, <code>prioritized</code>, <code>delayed</code>, <code>active</code>, <code>paused</code>, <code>waiting-children</code>, <code>failed</code>) plus <code>getJobSchedulers()</code>, cross-checked against <code>getJobCounts()</code>, proving zero legacy items remain before deleting old code.</span></div>
  <div class="kv"><span class="k">Safe rollback</span><span class="v">Reverting or feature-flagging the Producer to v1 first while keeping the bilingual Worker running until all v2 jobs drain.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Drain workers with <code>await worker.close()</code> (<code>force=false</code>) and never call <code>queue.pause()</code> or <code>worker.close(true)</code> in normal deploys; alert on <code>stalled</code> events because exceeding <code>maxStalledCount=1</code> fails jobs permanently.</li>
  <li>On single-VPS Docker Compose, plain <code>docker compose up -d</code> does a graceful stop-then-start replacement (jobs wait safely in Redis); use <code>--scale=2</code> + healthcheck wait when you need true overlapping rolling handoff.</li>
  <li>Redis queues hold long-lived state across <code>waiting</code>, <code>prioritized</code>, <code>delayed</code>, <code>active</code>, <code>paused</code>, <code>waiting-children</code>, <code>failed</code>, and <code>Job Schedulers</code>, so follow the 3-deploy <strong>Expand–Migrate–Contract</strong> workflow and always deploy <strong>Worker BEFORE Producer</strong>.</li>
  <li>Paginate your Contract Gate across all 7 states plus <code>getJobSchedulers()</code> and cross-check <code>getJobCounts()</code> before removing v1 code; throw <code>UnrecoverableError</code> on invalid or unsupported schemas to prevent retry storms.</li>
  <li>Choose <code>job.data.schemaVersion</code> for minor field tweaks, versioned <code>job.name</code> for diverging handlers, and a separate <code>queue-v2</code> only for major infrastructure shifts.</li>
  <li>Never blindly roll a Worker back to v1 while v2 jobs remain in Redis — switch the Producer back to v1 first and keep the bilingual Worker alive until the Contract Gate hits zero.</li>
</ul>

<a class="link-card" href="/courses/deploy-vps">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Course: Deploy to VPS (Zero-downtime swaps, Expand-Contract &amp; Rollbacks)</span><span class="lc-sub">Full single-VPS deployment mechanics: graceful shutdown, blue/green swaps, database schema evolution, and safe rollbacks.</span></span>
</a>
<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation</span><span class="lc-sub">Reference guides for Worker graceful shutdown, pausing workers vs queues, Job Schedulers, and production best practices.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">BullMQ Source Code (taskforcesh/bullmq)</span><span class="lc-sub">Inspect Worker.close(force), maxStalledCount, whenCurrentJobsFinished(), Worker.pause(), and UnrecoverableError directly in the TypeScript source.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Postmortem — Database Outage of January 31, 2017</span><span class="lc-sub">Official incident report showing how periodic pg_dump cron backups (not a message queue) failed silently from a version mismatch while DMARC rejected alert emails.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing Robust and Predictable APIs with Idempotency</span><span class="lc-sub">Official guide on why idempotency keys are the indispensable safety net behind retries, restarts, and rolling deploys.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.4 · Vận hành hàng đợi trên production</span>
<h2>Deploy mã mới mà không làm rơi job đang chạy hay vỡ dữ liệu cũ</h2>
<p class="lead">Deploy một API HTTP không trạng thái (stateless) khá dễ chịu: mỗi request sống 50 mili-giây, nginx xả xong là bản cũ biến mất hoàn toàn. Deploy một dàn worker BullMQ lại hoàn toàn khác — các job <code>active</code> có thể đang chạy dở hàng chục giây, còn các job <code>waiting</code>, <code>prioritized</code>, <code>delayed</code>, <code>paused</code>, <code>waiting-children</code> và job định kỳ nằm trong Redis hàng giờ thậm chí hàng ngày với cấu trúc JSON của phiên bản cũ. Trong bài này, bạn sẽ thực hiện bàn giao cuốn chiếu giữa worker v1 và v2 mà không rơi job nào, tránh hai cái bẫy <code>worker.close(true)</code> và <code>queue.pause()</code>, đổi dạng dữ liệu job an toàn theo chuẩn 3 pha <strong>Expand–Migrate–Contract</strong>, chọn đúng một trong ba chiến lược đánh phiên bản job, và diễn tập rollback không làm vỡ hàng đợi.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-5-worker-chet-va-van-hanh">Node.js 13.5 (Khi worker chết: job treo, deploy và dọn dẹp)</a>: cách bắt tín hiệu <code>SIGTERM</code> gọi <code>worker.close()</code> cho một tiến trình đơn, cách BullMQ cứu job khi bị <code>SIGKILL</code> nhờ hết hạn khoá và kiểm tra treo (stalled), lỗi chặn event loop, cấu hình <code>removeOnComplete</code>/<code>removeOnFail</code>, và theo dõi sức khoẻ cơ bản. Bài này không giảng lại phần nhập môn đó — mà đi sâu vào <strong>nghiệp vụ deploy thực chiến trên production cho BullMQ 5</strong>: bàn giao cuốn chiếu giữa worker v1 và v2, tránh bẫy <code>worker.close(true)</code> và <code>queue.pause()</code>, đổi dạng dữ liệu (schema) cho job đang chờ/hẹn giờ và Job Scheduler, Cổng Thu hẹp quét phân trang đầy đủ, ba chiến lược phiên bản job, và cách rollback an toàn.</p></div>
<p>Bài này cũng nối tiếp các viên gạch bạn đã xây từ đầu khoá — tắt êm căn bản (<a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">Bài 1.2</a>), cơ chế job treo (<a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Bài 2.3</a>), huỷ job bằng <code>AbortSignal</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-2-4-timeout">Bài 2.4</a>), viết job idempotent (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Bài 3.2</a>), Job Scheduler (<a href="/courses/background-jobs/learn?lessonSlug=job-4-2-lap-lich">Bài 4.2</a>), và <code>stop_grace_period</code> trong Docker Compose (<a href="/courses/background-jobs/learn?lessonSlug=job-8-2-docker">Bài 8.2</a>) — đồng thời liên thông với nền tảng deploy không gián đoạn ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-3-2-tat-tu-te">Deploy VPS 3.2</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-5-2-mo-rong-thu-hep">Deploy VPS 5.2</a>.</p>

<h3>1. Tắt worker cũ êm và bàn giao cuốn chiếu (Rolling Handoff)</h3>
<p>Hãy tưởng tượng cảnh <strong>đổi ca thu ngân ở một siêu thị đang đông khách</strong>. Thu ngân ca cũ (Worker v1) không bao giờ rút phích cắm máy tính tiền khi khách đang quét dở nửa giỏ hàng, và quản lý cũng tuyệt đối không khoá cổng chính của cả siêu thị. Thay vào đó, thu ngân ca mới (Worker v2) mở quầy kế bên để đón ngay dòng khách đang xếp hàng (<code>waiting</code>), còn thu ngân ca cũ đặt tấm biển <em>"Quầy tạm đóng sau vị khách này"</em>, tính tiền nốt cho đúng vị khách đang đứng trước mặt (<code>active</code>), rồi mới rút chìa khoá ra về.</p>
<p>Đó chính xác là kịch bản <strong>bàn giao cuốn chiếu (rolling handoff)</strong> trong BullMQ 5. Khi mở mã nguồn thật của hàm <code>Worker.close(force = false)</code> trong <code>bullmq@5.81.6</code> (<code>classes/worker.js</code>), bạn sẽ thấy nó được thiết kế chuẩn xác cho màn đổi ca này qua 4 bước tuần tự:</p>
<ol>
  <li><strong>Chống gọi trùng (idempotent):</strong> nếu <code>this.closing</code> đã được bật (ví dụ cả script deploy lẫn bộ điều phối cùng gửi <code>SIGTERM</code> hai lần), lần gọi <code>worker.close()</code> thứ hai chỉ đơn giản chờ chung một Promise đang đóng chứ không ném lỗi.</li>
  <li><strong>Ngừng nhận job mới ngay lập tức:</strong> BullMQ phát sự kiện <code>'closing'</code>, huỷ bộ hẹn giờ chờ nội bộ, và ngắt kết nối chặn (blocking connection đang chờ lệnh <code>BZPOPMIN</code>) để worker không bốc thêm bất kỳ job nào từ hàng <code>:wait</code> nữa — kể cả khi một slot <code>concurrency</code> vừa trống trong lúc job khác vẫn đang chạy nốt.</li>
  <li><strong>Xả hết job đang chạy dở (chỉ khi <code>force = false</code>):</strong> BullMQ gọi <code>await this.whenCurrentJobsFinished(false)</code> — mọi job đang chạy trong các slot <code>concurrency</code> của worker này được chạy tới xong và ghi nhận <code>completed</code> vào Redis.</li>
  <li><strong>Dọn sạch tài nguyên:</strong> chỉ sau khi job đang chạy đã xong, BullMQ mới tắt bộ gia hạn khoá (<code>lockManager.close()</code>), dọn tiến trình con (nếu dùng sandboxed processor) và đóng các socket Redis.</li>
</ol>
<p>Hãy để ý tham số quyết định: <strong><code>force</code> mặc định là <code>false</code></strong>. Nếu bạn truyền <code>worker.close(true)</code> — hoặc nếu Docker giáng <code>SIGKILL</code> trước khi xả xong — BullMQ bỏ qua bước chờ <code>whenCurrentJobsFinished()</code>, cắt kết nối Redis ngay lập tức và bỏ mặc mọi job đang chạy kẹt lại ở trạng thái <code>active</code> trong Redis cho tới khi hết <code>lockDuration</code> rồi bộ kiểm tra job treo (stalled check) mới cứu lại. Điểm sống còn cần nhớ là job bị treo <strong>không</strong> chạy lại vô hạn: trong BullMQ 5, <code>maxStalledCount</code> mặc định chỉ bằng <strong><code>1</code></strong> (<code>classes/worker.js</code>). Lần bị <code>stalled</code> đầu tiên thì BullMQ đưa job về hàng chờ để chạy lại; nhưng nếu cùng job đó bị <code>stalled</code> <strong>lần thứ hai</strong> (vượt <code>maxStalledCount</code> — ví dụ deploy lỗi hai lần liền hoặc ảnh container bị crash-loop), BullMQ đẩy thẳng job sang <code>failed</code> với lỗi <code>"job stalled more than allowable limit"</code> và ngừng chạy lại vĩnh viễn (xem lại <a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Bài 2.3</a>). Vì vậy, hãy luôn đặt cảnh báo trên sự kiện <code>stalled</code> để phát hiện sớm trước khi job vượt ngưỡng <code>maxStalledCount</code> và hỏng hẳn.</p>
<p>Còn một cặp hàm nữa cực dễ nhầm khi viết script deploy: <strong><code>worker.pause()</code></strong> khác một trời một vực với <strong><code>queue.pause()</code></strong>:</p>
<ul>
  <li><code>await worker.pause()</code> chỉ tạm dừng <em>duy nhất instance worker cục bộ này</em> (mặc định chờ các job đang <code>active</code> trên nó chạy xong, trừ khi truyền <code>doNotWaitActive: true</code>). Các worker khác — kể cả Worker v2 vừa khởi động — vẫn bốc job bình thường.</li>
  <li><code>await queue.pause()</code> ghi một cờ tạm dừng toàn cục vào Redis cho <strong>TOÀN BỘ hàng đợi</strong>. Mọi worker nối vào hàng đợi đó — cả bản cũ lẫn bản v2 mới tinh — đều đóng băng 100% cho tới khi có người gọi <code>await queue.resume()</code>. Gọi <code>queue.pause()</code> bên trong handler <code>SIGTERM</code> là lỗi kinh điển trên production: vừa deploy tắt một container cũ là cả hàng đợi đứng hình!</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Bật Worker v2 trước</span><span class="lz-d">Khởi động container worker mới song song với v1 và chờ sẵn sàng (<code>waitUntilReady()</code> / nhịp tim khoẻ ở Bài 8.2).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Gửi SIGTERM cho v1</span><span class="lz-d">Script deploy chỉ gửi tín hiệu dừng cho container cũ, tuyệt đối không gọi <code>queue.pause()</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Xả êm job đang chạy</span><span class="lz-d">v1 chạy <code>await worker.close()</code> (<code>force=false</code>): ngừng bốc job mới, làm nốt job <code>active</code>, trong khi v2 ăn ngay hàng <code>waiting</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Khống chế hạn ân hạn</span><span class="lz-d">Đặt <code>stop_grace_period &gt; maxJobDuration + 10s</code>; nếu job sắp quá hạn, kích hoạt <code>worker.cancelAllJobs()</code> + <code>AbortSignal</code> (Bài 2.4).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Mới deploy Producer v2</span><span class="lz-d">Chỉ khi Worker v2 đã lên ổn định mới tráo container API/Producer sang phát định dạng payload mới.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Lệnh dừng / tạm ngưng</th>
      <th>Phạm vi tác động</th>
      <th>Số phận job đang <code>active</code></th>
      <th>Job <code>waiting</code> &amp; worker khác</th>
      <th>Khi nào dùng lúc deploy</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>await worker.close()</code> (<code>force=false</code>)</td>
      <td>Chỉ worker này</td>
      <td>Chạy tới xong rồi mới thoát</td>
      <td>Worker khác vẫn bốc job bình thường</td>
      <td><strong>Lựa chọn chuẩn</strong> trong handler <code>SIGTERM</code> / <code>SIGINT</code></td>
    </tr>
    <tr>
      <td><code>await worker.close(true)</code></td>
      <td>Chỉ worker này</td>
      <td>Bị bỏ kẹt ở <code>:active</code> → <code>stalled</code> (lần 1 chạy lại; lần 2 vượt <code>maxStalledCount=1</code> → <code>failed</code>)</td>
      <td>Worker khác vẫn chạy (và sau đó phải cứu job treo)</td>
      <td>Chỉ dùng ở tình huống khẩn (vd nhận <code>SIGTERM</code> lần 2 hoặc sát giờ <code>SIGKILL</code>)</td>
    </tr>
    <tr>
      <td><code>await worker.pause()</code></td>
      <td>Chỉ worker này</td>
      <td>Chạy tới xong (trừ khi truyền <code>doNotWaitActive: true</code>)</td>
      <td>Worker khác vẫn chạy; tiến trình chưa thoát</td>
      <td>Muốn xả việc cục bộ trước khi tắt hoặc bảo trì tạm một node</td>
    </tr>
    <tr>
      <td><code>await queue.pause()</code></td>
      <td><strong>Toàn cục (cả hàng đợi trong Redis)</strong></td>
      <td>Job đang chạy làm nốt, rồi MỌI worker đứng yên</td>
      <td>Cả Worker v2 mới bật cũng đóng băng cho tới khi <code>queue.resume()</code></td>
      <td><strong>Cấm dùng</strong> khi rolling deploy; chỉ dùng khi chủ động khoá khẩn sự cố (vd SMTP sập)</td>
    </tr>
    <tr>
      <td><code>SIGKILL</code> (<code>docker kill</code> / OOM 137)</td>
      <td>Giết tiến trình ngay lập tức</td>
      <td>Cắt ngang giữa chừng → kẹt <code>:active</code> tới hết <code>lockDuration + stalledInterval</code>; treo lần 2 là <code>failed</code> hẳn</td>
      <td>Worker khác cứu lại lần treo đầu (nguy cơ chạy trùng)</td>
      <td>Cần tránh bằng <code>stop_grace_period</code> đủ dài và thiết kế job ngắn</td>
    </tr>
  </tbody>
</table>

<h4>Chạy thử từng bước — Demo 1: Bàn giao cuốn chiếu vs bẫy <code>worker.close(true)</code> và <code>queue.pause()</code></h4>
<p>Hãy kiểm chứng tận mắt cả ba hành vi trên một máy chủ Redis thật tại cổng <code>18640</code>. Dưới đây là các đoạn mã cốt lõi trích từ tệp chạy đầy đủ <code>chay/job-8-4-deploy/01-rolling-handoff-khong-mat-job.mjs</code> (chạy lệnh <code>node chay/job-8-4-deploy/01-rolling-handoff-khong-mat-job.mjs</code> để xem toàn bộ kịch bản). Để ý thiết kế kiểm chứng ở <strong>Phần A</strong>: <code>worker-v1</code> đặt <code>concurrency: 2</code> và nhận 2 job có thời lượng <em>lệch nhau</em> — <code>BK-101</code> xong nhanh sau <code>60ms</code> còn <code>BK-102</code> mất <code>260ms</code>. Khi <code>BK-101</code> xong, <code>worker-v1</code> trống ngay 1 slot trong lúc hàng <code>waiting</code> vẫn còn 4 job — đo thật sự việc <code>workerV1.close()</code> không bốc thêm job mới. <strong>Phần B1</strong> phơi bày hậu quả của <code>worker.close(true)</code>, còn <strong>Phần B2</strong> đối chiếu <code>queue.pause()</code> toàn cục với <code>worker.pause()</code> cục bộ.</p>
<p><em>Lưu ý khi tự chạy trên máy bạn (Node 22 LTS, macOS/Windows/Linux):</em> thay <code>batRedisTam(18640)</code> bằng địa chỉ Redis trong Docker bạn đã dựng ở <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">Bài 0.2</a>. Nếu bạn viết lại bằng tệp TypeScript (<code>.ts</code>), Node chạy thẳng mặc định từ bản 22.18+ / 23.6+ (các bản 22 cũ hơn cần thêm cờ <code>--experimental-strip-types</code>).</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trich doan cot loi — tep chay day du: chay/job-8-4-deploy/01-rolling-handoff-khong-mat-job.mjs</span>
<span class="tok-comment">// Phan A: worker-v1 xong BK-101 sau 60ms (trong 1 slot khi waiting &gt; 0),</span>
<span class="tok-comment">// nhung KHONG boc them job nao vi da goi workerV1.close() (force=false)</span>
const workerV1 = new Worker(
  qName,
  async (job) =&gt; {
    v1ActiveStarted++;
    console.log(&#96;[worker-v1] START  &#36;{job.data.bookingId}&#96;);
    if (v1ActiveStarted === 2) v1StartedTwoResolve();
    const workMs = job.data.bookingId === 'BK-101' ? 60 : 260;
    await sleep(workMs);
    processedBy.v1.push(job.data.bookingId);
    const waitNow = await queue.getWaitingCount();
    console.log(&#96;[worker-v1] DONE   &#36;{job.data.bookingId} (&#36;{workMs}ms, waitingConLai=&#36;{waitNow})&#96;);
    return { handledBy: 'v1' };
  },
  { connection, concurrency: 2, lockDuration: 2000, stalledInterval: 400 }
);

await v1StartedTwo;      <span class="tok-comment">// active=2, waiting=6</span>
await workerV2.waitUntilReady();
await workerV1.close();  <span class="tok-comment">// force=false: ngung boc moi, lam not BK-101 (60ms) &amp; BK-102 (260ms)</span>

<span class="tok-comment">// Bay Phan B1: force=true thoat sau 0ms va bo ket job active thanh STALLED</span>
await workerOld.close(true);

<span class="tok-comment">// Bay Phan B2: queue.pause() dong bang MOI worker (ca worker-v2) vs worker.pause() cuc bo</span>
await queue.pause();      <span class="tok-comment">// khoa toan cuc tren Redis -&gt; worker-v2 xu ly 0 job</span>
await queue.resume();     <span class="tok-comment">// mo lai hang doi</span>
await workerNew.pause();  <span class="tok-comment">// chi dung cuc bo -&gt; workerPeer van an BK-LOCAL-3</span></code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — con số mili-giây thuộc một lần chạy và sẽ dao động nhẹ trên máy bạn):</p>
<div class="out">=== PHAN A: ROLLING HANDOFF CHUAN (worker-v1 dong em + worker-v2 nhan ca) ===
[worker-v1] START  BK-101
[worker-v1] START  BK-102
[deploy] luc bat dau trao: active=2 waiting=6
[deploy] worker-v2 da san sang -&gt; goi workerV1.close() (force=false)
[worker-v2] START  BK-103
[worker-v2] START  BK-104
[worker-v1] DONE   BK-101 (60ms, waitingConLai=4)
[worker-v2] DONE   BK-103
[worker-v2] DONE   BK-104
[worker-v2] START  BK-105
[worker-v2] START  BK-106
[worker-v2] DONE   BK-105
[worker-v2] DONE   BK-106
[worker-v2] START  BK-107
[worker-v2] START  BK-108
[worker-v1] DONE   BK-102 (260ms, waitingConLai=0)
[deploy] worker-v1 da dong em sau 259ms (lam not 2 job dang chay)
[worker-v2] DONE   BK-107
[worker-v2] DONE   BK-108
KET QUA PHAN A: completed=8/8 failed=0 stalled=0 unique=8 | v1=[BK-101,BK-102] v2=[BK-103,BK-104,BK-105,BK-106,BK-107,BK-108]

=== PHAN B1: BAY worker.close(true) — CAT NGANG JOB DANG CHAY ===
[worker-old] START BK-FORCE-1 (lan chay #1)
[deploy] workerOld.close(true) thoat ngay sau 0ms | Redis: active=1 waiting=0 completed=0
[events] STALLED jobId=1
[worker-new] RECOVERED &amp; START BK-FORCE-1 (lan chay #2)
KET QUA PHAN B1: completed=1 failed=0 stalled=1 totalHandlerStarts=2 (bi chay 2 lan!)

=== PHAN B2: BAY queue.pause() VS worker.pause() KHI DEPLOY ===
[sau queue.pause() 250ms] worker-v2 dang chay nhung handled=0 | paused=2 completed=0
[worker-v2] xu ly BK-PAUSE-1
[worker-v2] xu ly BK-PAUSE-2
[sau queue.resume() 250ms] worker-v2 da xu ly handled=2 | paused=0 completed=2
[worker-v2-peer] van nhan duoc BK-LOCAL-3 khi worker kia pause() cuc bo
KET QUA PHAN B2: workerNew.isPaused()=true | queue.isPaused()=false | peerHandled=1</div>

<p>Đọc kỹ từng con số trong ba phần kết quả trên:</p>
<ul>
  <li>Ở <strong>Phần A</strong>, hãy soi đúng dòng <code>[worker-v1] DONE BK-101 (60ms, waitingConLai=4)</code>: <code>worker-v1</code> vừa giải phóng 1 trong 2 slot <code>concurrency</code> trong khi <strong>vẫn còn tới 4 job đang chờ trong Redis</strong>, nhưng nó không bốc thêm bất kỳ job nào vì <code>workerV1.close()</code> đã cắt kết nối chờ nhận việc. Nó chỉ chờ nốt ~200ms để xong <code>BK-102</code> (đóng êm sau <code>259ms</code>), còn <code>worker-v2</code> quét sạch <code>BK-103..BK-108</code>. Kết quả hoàn hảo: <code>completed=8/8, failed=0, stalled=0, unique=8</code>.</li>
  <li>Ở <strong>Phần B1</strong>, <code>workerOld.close(true)</code> thoát ngay sau <code>0ms</code> — nghe có vẻ "nhanh", nhưng nó bỏ rơi <code>BK-FORCE-1</code> kẹt trong danh sách <code>active</code> của Redis! Job phải đợi khoá hết hạn, nổ sự kiện <code>STALLED</code>, rồi bị <strong>chạy lại lần thứ 2</strong> (<code>totalHandlerStarts=2</code>). Nếu lần chạy 1 đã kịp gửi email hoặc gọi cổng thanh toán ngay trước lúc bị cắt, người dùng nhận ngay 2 email hoặc bị trừ tiền 2 lần — và nếu một đợt deploy lỗi kế tiếp làm job treo thêm lần nữa, nó sẽ vượt <code>maxStalledCount=1</code> rồi chết hẳn trong <code>failed</code>.</li>
  <li>Ở <strong>Phần B2</strong>, gọi <code>queue.pause()</code> làm <code>worker-v2</code> mới toanh đứng im ở <code>handled=0</code> (<code>paused=2</code>) cho tới khi có người gọi <code>queue.resume()</code>; còn <code>workerNew.pause()</code> chỉ dừng đúng một worker đó trong khi <code>worker-v2-peer</code> vẫn ăn gọn <code>BK-LOCAL-3</code>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — gọi <code>queue.pause()</code> trong handler <code>SIGTERM</code> hoặc dùng <code>worker.close(true)</code> để "deploy cho nhanh".</strong> Người mới rất hay viết <code>await queue.pause(); await worker.close();</code> vì tưởng chỉ tạm dừng container sắp tắt. Thật ra <code>queue.pause()</code> dựng một lá cờ toàn cục trong Redis — khiến container v2 vừa lên vẫn khoẻ mạnh nhưng ngồi chơi <em>không xử lý bất kỳ job nào</em> trong khi hàng đợi ứ đọng ở trạng thái <code>paused</code>. Luôn dùng <code>await worker.close()</code> (<code>force=false</code>) trong <code>SIGTERM</code>, và chỉ coi <code>worker.close(true)</code> là phương án cực chẳng đã sát mốc <code>SIGKILL</code>.</p></div>

<h3>2. Đổi dạng dữ liệu job (Job Schema Evolution): vì sao đổi thẳng sẽ làm vỡ production?</h3>
<p>Tắt worker cũ êm chỉ giải quyết các job <em>đang chạy dở trong RAM</em> ngay phút deploy. Nó <strong>không</strong> giải quyết được thảm hoạ xảy ra khi mã mới của bạn thay đổi hình dạng (schema) của <code>job.data</code>. Trước khi đọc mã, hãy nhìn dòng thời gian <strong>3 pha Expand–Migrate–Contract</strong> để thấy rõ ở từng mốc thời gian Producer chạy bản nào, Worker chạy bản nào, và Redis đang chứa gì:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">T0 · Trước deploy</span><span class="lz-t">Trạng thái gốc (chỉ v1)</span><span class="lz-d"><strong>Producer:</strong> v1 · <strong>Worker:</strong> v1 · <strong>Redis:</strong> toàn bộ job &amp; scheduler đều là v1.</span></div>
  <div class="lz-step"><span class="lz-k">T1 · Deploy 1 (Expand)</span><span class="lz-t">Worker v1.5 trước</span><span class="lz-d"><strong>Producer:</strong> vẫn v1 · <strong>Worker:</strong> v1.5 (đọc cả v1 + v2 qua Upcaster) · <strong>Redis:</strong> v1. Rollback tức thì không rủi ro.</span></div>
  <div class="lz-step"><span class="lz-k">T2 · Deploy 2 (Migrate)</span><span class="lz-t">Producer v2 + Scheduler</span><span class="lz-d"><strong>Producer:</strong> v2 + <code>upsertJobScheduler(v2)</code> · <strong>Worker:</strong> v1.5 · <strong>Redis:</strong> trộn lẫn v1 (delayed/prioritized/failed) + v2.</span></div>
  <div class="lz-step"><span class="lz-k">T3 · Cổng Thu hẹp</span><span class="lz-t">Chờ &gt; max delay &amp; quét</span><span class="lz-d">Quét phân trang đủ 7 tập trạng thái job + scheduler, đối chiếu <code>getJobCounts()</code> tới khi <code>totalV1 === 0</code>.</span></div>
  <div class="lz-step"><span class="lz-k">T4 · Deploy 3 (Contract)</span><span class="lz-t">Worker v2 sạch</span><span class="lz-d"><strong>Producer:</strong> v2 · <strong>Worker:</strong> chỉ v2 (xoá bộ đọc v1) · <strong>Redis:</strong> 100% v2.</span></div>
</div>

<p>Vì sao phải tách thành 3 lần deploy thay vì đổi thẳng cả Producer lẫn Worker một lượt? Hãy liên tưởng tới việc <strong>đổi mẫu đơn đặt phòng lab ở văn phòng khoa</strong>. Mẫu cũ (v1) ghi gộp một dòng chữ tự do <code>slotText: "08:00-10:00"</code> kèm <code>studentEmail</code>. Hôm nay bạn cải tiến sang mẫu mới (v2) chia ô rõ ràng: <code>recipient: { email, channel }</code> và <code>window: { start, end }</code>. Trong tủ hồ sơ lịch hẹn — tức là các tập <code>waiting</code>, <code>prioritized</code>, <code>delayed</code> (các job nhắc lịch trước 24 giờ của LabFlow Notify ở <a href="/courses/background-jobs/learn?lessonSlug=job-4-3-nhac-lich">Bài 4.3</a>), <code>active</code>, <code>paused</code>, <code>waiting-children</code> (job cha trong Flow), <code>failed</code> chờ chạy lại bằng tay, và template của các <code>Job Scheduler</code> — vẫn còn hàng trăm tờ đơn mẫu cũ viết từ hôm qua! Nếu Worker v2 chỉ biết đọc mẫu v2, toàn bộ lịch nhắc ngày mai sẽ nổ lỗi hàng loạt.</p>
<p>Không chỉ vậy, khi deploy cuốn chiếu còn xuất hiện <strong>lệch phiên bản (version skew) theo chiều ngược lại</strong>:</p>
<ul>
  <li><strong>Job cũ → Worker mới:</strong> job v1 tồn đọng trong Redis rơi vào tay Worker v2.</li>
  <li><strong>Job mới → Worker cũ:</strong> nếu bạn lỡ deploy <strong>API/Producer v2 TRƯỚC Worker v2</strong>, API mới lập tức bắn job v2 vào Redis trong khi Worker v1 đang chạy — làm Worker v1 vấp lỗi hàng loạt trên mọi job mới!</li>
</ul>
<p>Giống hệt nguyên tắc đổi cột cơ sở dữ liệu (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-5-1-hai-thoi-diem-khac-nhau">Deploy VPS 5.1</a> &amp; <a href="/courses/deploy-vps/learn?lessonSlug=deploy-5-2-mo-rong-thu-hep">5.2</a>), luôn deploy <strong>Worker (Consumer) TRƯỚC Producer</strong>, và tuyệt đối không xoá code đọc v1 trước khi một <strong>Cổng Thu hẹp (Contract Gate)</strong> quét phân trang đầy đủ xác nhận Redis sạch bóng v1.</p>

<h4>Chạy thử từng bước — Demo 2: Đổi thẳng (Big-Bang) vs Expand–Migrate–Contract + Cổng Thu hẹp phân trang</h4>
<p>Dưới đây là hai hàm cốt lõi trích từ tệp chạy đầy đủ <code>chay/job-8-4-deploy/02-expand-contract-doi-schema-job.mjs</code> (chạy <code>node chay/job-8-4-deploy/02-expand-contract-doi-schema-job.mjs</code> với Redis tạm cổng <code>18641</code>). <strong>Phần A</strong> mô phỏng kiểu deploy Big-Bang làm vỡ cả 3 job v1 (gồm job nhắc lịch <code>delayed</code>) và đốt sạch 3 lượt retry. <strong>Phần B</strong> nạp đủ job v1 ở <code>waiting</code>, <code>prioritized</code> (<code>priority: 2</code>), <code>delayed</code> cùng 1 <code>Job Scheduler</code> v1; chạy <code>normalizeNotifyPayload()</code> (kèm <code>UnrecoverableError</code> cho payload hỏng), nâng cấp scheduler bằng <code>upsertJobScheduler()</code>, và chạy hàm <code>countRemainingV1InRedis()</code> duyệt phân trang đến hết trên <strong>đủ 7 tập trạng thái job chưa hoàn tất</strong> (<code>waiting</code>, <code>prioritized</code>, <code>delayed</code>, <code>active</code>, <code>paused</code> qua <code>getJobs(['paused'])</code>, <code>waiting-children</code>, <code>failed</code>) cộng thêm <code>getJobSchedulers()</code> — không cắt cụt ở mốc 1.000 job — rồi đối chiếu tổng số job đã quét với <code>queue.getJobCounts()</code>.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trich doan cot loi — tep chay day du: chay/job-8-4-deploy/02-expand-contract-doi-schema-job.mjs</span>
<span class="tok-comment">// 1. Upcaster / Tolerant Reader dung trong Pha 1 (Expand) &amp; Pha 2 (Migrate)</span>
function normalizeNotifyPayload(raw) {
  if (!raw || typeof raw !== 'object') {
    throw new UnrecoverableError('INVALID_PAYLOAD: job.data is not an object');
  }
  if (raw.schemaVersion === 2) {
    if (!raw.bookingId || !raw.recipient?.email || !raw.window?.start || !raw.window?.end) {
      throw new UnrecoverableError('INVALID_V2_PAYLOAD: missing bookingId/recipient/window');
    }
    return {
      sourceVersion: 2, bookingId: raw.bookingId,
      email: raw.recipient.email, channel: raw.recipient.channel ?? 'email',
      startAt: raw.window.start, endAt: raw.window.end,
    };
  }
  if (raw.schemaVersion === undefined || raw.schemaVersion === 1) {
    if (!raw.bookingId || !raw.studentEmail || typeof raw.slotText !== 'string') {
      throw new UnrecoverableError('INVALID_V1_PAYLOAD: missing bookingId/studentEmail/slotText');
    }
    const [startAt, endAt] = raw.slotText.split('-').map((s) =&gt; s.trim());
    if (!startAt || !endAt) {
      throw new UnrecoverableError(&#96;INVALID_V1_SLOT: cannot parse "&#36;{raw.slotText}"&#96;);
    }
    return {
      sourceVersion: 1, bookingId: raw.bookingId,
      email: raw.studentEmail, channel: 'email', startAt, endAt,
    };
  }
  throw new UnrecoverableError(&#96;UNSUPPORTED_SCHEMA_VERSION: &#36;{String(raw.schemaVersion)}&#96;);
}

<span class="tok-comment">// 2. Ham quet phan trang den het (khong bao gio dung o moc 1000 job!)</span>
async function scanPages(fetchPage, matchFn, pageSize = 200) {
  let start = 0, matched = 0, scanned = 0;
  while (true) {
    const batch = await fetchPage(start, start + pageSize - 1);
    scanned += batch.length;
    for (const item of batch) if (matchFn(item)) matched++;
    if (batch.length &lt; pageSize) break;
    start += pageSize;
  }
  return { matched, scanned };
}

<span class="tok-comment">// 3. Cong Thu hep: quet du 7 tap job + Job Schedulers va doi chieu getJobCounts()</span>
async function countRemainingV1InRedis(queue, pageSize = 200) {
  const isV1 = (d) =&gt; Boolean(d &amp;&amp; (d.schemaVersion === undefined || d.schemaVersion === 1));
  const states = ['waiting', 'prioritized', 'delayed', 'active', 'paused', 'waiting-children', 'failed'];

  const [counts, schedulerTotal, waiting, prioritized, delayed, active, paused, waitingChildren, failed, schedulers] =
    await Promise.all([
      queue.getJobCounts(...states),
      queue.getJobSchedulersCount(),
      scanPages((s, e) =&gt; queue.getWaiting(s, e), (j) =&gt; isV1(j.data), pageSize),
      scanPages((s, e) =&gt; queue.getPrioritized(s, e), (j) =&gt; isV1(j.data), pageSize),
      scanPages((s, e) =&gt; queue.getDelayed(s, e), (j) =&gt; isV1(j.data), pageSize),
      scanPages((s, e) =&gt; queue.getActive(s, e), (j) =&gt; isV1(j.data), pageSize),
      scanPages((s, e) =&gt; queue.getJobs(['paused'], s, e, true), (j) =&gt; isV1(j.data), pageSize),
      scanPages((s, e) =&gt; queue.getWaitingChildren(s, e), (j) =&gt; isV1(j.data), pageSize),
      scanPages((s, e) =&gt; queue.getFailed(s, e), (j) =&gt; isV1(j.data), pageSize),
      scanPages((s, e) =&gt; queue.getJobSchedulers(s, e), (sch) =&gt; isV1(sch.template?.data), pageSize),
    ]);

  const v1 = {
    waiting: waiting.matched, prioritized: prioritized.matched, delayed: delayed.matched,
    active: active.matched, paused: paused.matched, waitingChildren: waitingChildren.matched,
    failed: failed.matched, scheduler: schedulers.matched,
  };
  const totalV1 = Object.values(v1).reduce((sum, n) =&gt; sum + n, 0);
  const totalJobsByCounts = states.reduce((sum, k) =&gt; sum + (counts[k] ?? 0), 0);
  const totalJobsScanned =
    waiting.scanned + prioritized.scanned + delayed.scanned + active.scanned +
    paused.scanned + waitingChildren.scanned + failed.scanned;

  return {
    v1, totalV1, readyToRemoveV1Code: totalV1 === 0,
    crossCheck: { totalJobsByCounts, totalJobsScanned, schedulerTotal, schedulersScanned: schedulers.scanned, counts },
  };
}</code></pre>

<p>Output thật từ một lần chạy trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6):</p>
<div class="out">=== PHAN A: BIG-BANG DEPLOY (DOI THANG v1 -&gt; v2, KHONG UPCASTER) ===
[big-bang FAIL] BK-OLD-1 attemptsMade=3 | reason=Cannot read properties of undefined (reading 'email')
[big-bang FAIL] BK-OLD-2 attemptsMade=3 | reason=Cannot read properties of undefined (reading 'email')
[big-bang FAIL] BK-DELAYED-3 attemptsMade=3 | reason=Cannot read properties of undefined (reading 'email')
KET QUA PHAN A: completed=0 failed=3 (ca 3 job cu dot het 3 luot retry roi chet!)

=== PHAN B: EXPAND -&gt; MIGRATE -&gt; CONTRACT (KHONG VO MOT JOB NAO) ===
[Contract Gate - truoc Pha 1] v1={"waiting":2,"prioritized":1,"delayed":1,"active":0,"paused":0,"waitingChildren":0,"failed":0,"scheduler":1} | scannedJobs=4/4 schedulers=1/1 -&gt; readyToRemoveV1Code=false
[worker-v1.5] OK src=v1 booking=BK-V1-WAIT email=cuong@fpt.edu.vn window=08:00..10:00
[worker-v1.5] OK src=v1 booking=DIGEST-OLD email=admin@fpt.edu.vn window=00:00..23:59
[worker-v1.5] OK src=v2 booking=BK-V2-NEW-1 email=em@fpt.edu.vn window=15:00..17:00
[worker-v1.5] OK src=v1 booking=BK-V1-PRIO email=giang@fpt.edu.vn window=10:00..12:00
[worker-v1.5] REJECTED (Unrecoverable) booking=BK-CORRUPT attemptsMade=1 | reason=INVALID_V2_PAYLOAD: missing bookingId/recipient/window
[worker-v1.5] OK src=v1 booking=BK-V1-DELAY email=duy@fpt.edu.vn window=13:00..15:00
[Contract Gate - sau Pha 2] v1={"waiting":0,"prioritized":0,"delayed":0,"active":0,"paused":0,"waitingChildren":0,"failed":0,"scheduler":0} | scannedJobs=2/2 schedulers=1/1 -&gt; readyToRemoveV1Code=true
KET QUA PHAN B: v1Upcast=4 v2Native=1 unrecoverableRejected=1</div>

<p>Hãy để ý ba chi tiết cực đắt giá trong Phần B mà nhiều đội vận hành bỏ sót:</p>
<ol>
  <li><strong>BullMQ 5 cất job ở nhiều tập hơn chỉ <code>waiting</code> và <code>delayed</code>:</strong> trước Pha 1, Cổng Thu hẹp bắt được <code>prioritized: 1</code> (<code>BK-V1-PRIO</code>, vì BullMQ 5 đưa job có <code>priority</code> vào tập riêng <code>:prioritized</code>), cùng <code>waiting: 2</code>, <code>delayed: 1</code> và <code>scheduler: 1</code>. Nếu quên <code>prioritized</code>, <code>paused</code>, <code>waiting-children</code> — hoặc cắt cụt vòng quét ở <code>(0, 1000)</code> khi hàng đợi có 1.500 job hẹn giờ — cổng sẽ báo nhầm <code>readyToRemoveV1Code=true</code>! Đối chiếu <code>scannedJobs</code> với tổng <code>getJobCounts()</code> xác nhận không bị thiếu trang (trên hàng đợi đang chạy tải thật có thể lệch nhẹ vài job đang chuyển trạng thái, nên hãy chạy cổng kiểm 2 lần cách nhau vài phút trước Pha 3).</li>
  <li><strong><code>upsertJobScheduler()</code> tự lưu template riêng trong Redis:</strong> dù bạn sửa sạch các route Express sang phát v2, một scheduler chưa được gọi lại <code>upsertJobScheduler()</code> sẽ âm thầm đẻ tiếp job v1 mãi mãi!</li>
  <li><strong><code>UnrecoverableError</code> chặn bão retry:</strong> job lỗi cấu trúc <code>BK-CORRUPT</code> dừng ngay ở <code>attemptsMade=1</code> (để ý sau Pha 2, <code>scannedJobs=2/2</code> gồm 1 job v2 hỏng và 1 job lịch v2 kế tiếp, còn toàn bộ bộ đếm v1 đều bằng 0), khác hẳn Phần A nơi cả 3 job lệch schema đốt sạch 3 lượt retry.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhìn Bull Board thấy <code>waiting = 0</code> (hoặc chỉ quét 1.000 job đầu) liền xoá luôn code đọc v1 ngay buổi chiều cùng ngày.</strong> Danh sách <code>waiting</code> rỗng chẳng chứng minh được gì nếu app của bạn có job <code>prioritized</code>, job <code>delayed</code> hẹn nhắc 24 giờ hoặc 7 ngày sau, hàng đang <code>paused</code>, job cha của Flow ở <code>waiting-children</code>, job <code>failed</code> giữ suốt 7 ngày, hay <code>Job Scheduler</code> định kỳ. Luôn chạy Cổng Thu hẹp quét phân trang đến hết cả 7 trạng thái (<code>waiting</code>, <code>prioritized</code>, <code>delayed</code>, <code>active</code>, <code>paused</code>, <code>waiting-children</code>, <code>failed</code>) cộng <code>getJobSchedulers()</code>, đối chiếu với <code>getJobCounts()</code> — đồng thời chờ quá độ trễ tối đa của hệ thống — rồi mới deploy Pha 3 (Thu hẹp).</p></div>

<h3>3. Ba chiến lược đánh phiên bản job (Job Versioning) và Rollback an toàn</h3>
<p>Khi quyết định cách gắn phiên bản cho job (nối tiếp phần hợp đồng sự kiện ở <a href="/courses/api-design/learn?lessonSlug=api-10-2-su-kien">API Design 10.3</a>), các đội dùng BullMQ hội tụ vào <strong>ba chiến lược chính</strong>, mỗi chiến lược hợp với một mức độ thay đổi khác nhau:</p>

<table>
  <thead>
    <tr>
      <th>Chiến lược</th>
      <th>Hình dạng trong BullMQ</th>
      <th>Độ rõ trên Bull Board &amp; log</th>
      <th>Độ khó khi rollback</th>
      <th>Hợp nhất khi nào</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Trường <code>schemaVersion</code> trong <code>job.data</code></strong></td>
      <td><code>{ schemaVersion: 2, bookingId, ... }</code>, giữ nguyên <code>job.name</code></td>
      <td>Cùng tên job; phải đọc <code>job.data</code> hoặc nhãn log để tách v1 vs v2</td>
      <td>Thấp — chỉ cần giữ Worker song ngữ v1.5 và gạt cờ Producer về v1</td>
      <td>Thay đổi nhỏ/vừa: đổi tên trường, tách chuỗi, thêm trường tuỳ chọn trong cùng một luồng nghiệp vụ</td>
    </tr>
    <tr>
      <td><strong>2. Phiên bản theo <code>job.name</code></strong></td>
      <td><code>'booking-reminder.v1'</code> vs <code>'booking-reminder.v2'</code> trên cùng hàng đợi</td>
      <td>Cao — nhìn Bull Board thấy ngay bao nhiêu job v1 vs v2; tách bảng định tuyến handler cực gọn</td>
      <td>Thấp/Trung bình — Worker song ngữ định tuyến cả hai tên rất rõ ràng</td>
      <td>Logic xử lý rẽ nhánh lớn (vd v1 chỉ gửi email; v2 gửi đa kênh email + push notification)</td>
    </tr>
    <tr>
      <td><strong>3. Tách hàng đợi mới (<code>queue-v2</code>)</strong></td>
      <td>Producer đẩy vào <code>labflow-notify-v2</code>; worker cũ xả sạch <code>labflow-notify-v1</code> về 0 rồi tắt</td>
      <td>Cao nhất — tách hẳn biểu đồ độ dài, độ trễ, tỉ lệ lỗi và chính sách retry</td>
      <td>Cô lập sạch, nhưng phải chạy song song hai nhóm worker trong lúc chuyển giao</td>
      <td>Thay đổi hạ tầng/kiến trúc lớn: đổi shard Redis, đổi rate limiter, đổi cơ chế ưu tiên hoặc tách một hàng đợi quá to</td>
    </tr>
  </tbody>
</table>

<p>Dù chọn chiến lược nào, hãy tổ chức worker chịu được đa phiên bản thành đúng bốn tầng sạch sẽ để code tương thích ngược không làm rối logic nghiệp vụ cốt lõi (trong dự án TypeScript, khai báo kiểu hợp nhất phân biệt <code>BookingNotifyV1 | BookingNotifyV2</code> sẽ giúp trình biên dịch kiểm soát đủ nhánh ngay trên đúng kiến trúc 4 tầng này):</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Bộ định tuyến phiên bản (Version Router)</span><span class="lz-v">Đọc <code>job.name</code> (<code>.v1</code> / <code>.v2</code>) hoặc <code>job.data.schemaVersion</code> để chọn đúng bộ phân tích. Phiên bản lạ ném ngay <code>UnrecoverableError</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Kiểm dữ liệu chặt (Strict Validator)</span><span class="lz-v">Kiểm v1 và v2 bằng hai schema chặt tách biệt (tuyệt đối không biến mọi trường thành <code>optional</code> tuỳ tiện!). Payload hỏng fail ngay sau 1 lần thử.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Bộ nâng cấp dữ liệu (Upcaster / Adapter)</span><span class="lz-v">Chuyển payload v1 sang đúng một kiểu dữ liệu chuẩn v2 để mọi code phía dưới chỉ làm việc với MỘT hình dạng duy nhất.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Nghiệp vụ Idempotent</span><span class="lz-v">Đọc lại trạng thái mới nhất từ PostgreSQL theo <code>bookingId</code> (Bài 1.3) và thực thi tác vụ an toàn khi chạy trùng (Bài 3.2).</span></div>
</div>

<h4>Chạy thử từng bước — Demo 3: Định tuyến theo <code>job.name</code> và Diễn tập Rollback an toàn</h4>
<p>Chuyện gì xảy ra nếu bạn vừa deploy Pha 2 (Producer v2), chạy được 5 phút thì phát hiện bug nặng ở tính năng mới và phải lùi bản (rollback) khẩn cấp? Dưới đây là đoạn định tuyến và nhánh rollback cốt lõi trích từ tệp chạy đầy đủ <code>chay/job-8-4-deploy/03-phien-ban-job-va-rollback-an-toan.mjs</code> (chạy <code>node chay/job-8-4-deploy/03-phien-ban-job-va-rollback-an-toan.mjs</code> trên Redis tạm cổng <code>18642</code>). <strong>Phần A</strong> minh hoạ định tuyến <code>booking-reminder.v1</code> và <code>booking-reminder.v2</code> trong cùng một worker. <strong>Phần B</strong> đặt lên bàn cân: <strong>rollback ẩu</strong> (chạy lại ngay ảnh Docker Worker v1 cũ khi trong Redis đã có sẵn job v2) vs <strong>rollback an toàn</strong> (gạt cờ tính năng của Producer về lại v1 và GIỮ Worker song ngữ v1.5 chạy kèm nhánh dự phòng email).</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trich doan cot loi — tep chay day du: chay/job-8-4-deploy/03-phien-ban-job-va-rollback-an-toan.mjs</span>
<span class="tok-comment">// Phan A: Bang dinh tuyen sach theo ten job.name (.v1 / .v2)</span>
const handlers = {
  'booking-reminder.v1': async (data) =&gt;
    &#96;v1-handler: sent reminder to &#36;{data.email} for &#36;{data.bookingId}&#96;,
  'booking-reminder.v2': async (data) =&gt;
    &#96;v2-handler: sent [&#36;{data.channels.join('+')}] to user=&#36;{data.userId} for &#36;{data.bookingId}&#96;,
};

const worker = new Worker(qName, async (job) =&gt; {
  const fn = handlers[job.name];
  if (!fn) throw new UnrecoverableError(&#96;UNKNOWN_JOB_NAME: &#36;{job.name}&#96;);
  return fn(job.data);
}, { connection, concurrency: 2 });

<span class="tok-comment">// Phan B: Rollback au (workerOldV1 vo voi v2) vs Rollback an toan (worker song ngu v1.5)</span>
const workerBilingual = new Worker(qSafe, async (job) =&gt; {
  if (job.name === 'booking-reminder.v1') {
    console.log(&#96;[rollback-an-toan -&gt; worker-v1.5] OK v1 &#36;{job.data.bookingId}&#96;);
    return { version: 'v1' };
  }
  if (job.name === 'booking-reminder.v2') {
    <span class="tok-comment">// Fallback an toan ve kenh email khi tinh nang push bi tat bang feature flag</span>
    console.log(&#96;[rollback-an-toan -&gt; worker-v1.5] OK v2 (fallback email-only) &#36;{job.data.bookingId}&#96;);
    return { version: 'v2-fallback' };
  }
  throw new UnrecoverableError(&#96;Unknown job &#36;{job.name}&#96;);
}, { connection, concurrency: 2 });</code></pre>

<p>Output thật từ một lần chạy trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6):</p>
<div class="out">=== PHAN A: PHIEN BAN THEO job.name (booking-reminder.v1 vs .v2) ===
[router] job.name=booking-reminder.v1 -&gt; v1-handler: sent reminder to hoa@fpt.edu.vn for BK-301
[router] job.name=booking-reminder.v2 -&gt; v2-handler: sent [email+push] to user=usr_42 for BK-302
KET QUA PHAN A: completed=2 failed=0

=== PHAN B: DIEN TAP ROLLBACK — ROLLBACK AU (VE v1) VS ROLLBACK AN TOAN ===
[rollback-au -&gt; worker-v1] FAIL: Worker v1 khong hieu job.name=booking-reminder.v2
[rollback-au -&gt; worker-v1] FAIL: Worker v1 khong hieu job.name=booking-reminder.v2
KET QUA ROLLBACK AU: completed=0 failed=2 (job v2 bi vo hang loat sau rollback!)
[rollback-an-toan -&gt; worker-v1.5] OK v2 (fallback email-only) BK-SAFE-1
[rollback-an-toan -&gt; worker-v1.5] OK v1 BK-SAFE-3
[rollback-an-toan -&gt; worker-v1.5] OK v2 (fallback email-only) BK-SAFE-2
KET QUA ROLLBACK AN TOAN: completed=3/3 failed=0 (khong roi job nao!)</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng rằng "rollback = chạy lại tag Docker image v1 cũ cho tất cả mọi thứ".</strong> Một khi Producer v2 đã kịp đẩy dù chỉ vài chục job v2 vào Redis (đặc biệt là job <code>delayed</code>), việc kéo ngược <em>Worker</em> về ảnh v1 cũ chưa biết v2 sẽ biến toàn bộ job v2 đó thành lỗi chết chắc (như Phần B vừa chứng minh: <code>0/2</code> thành công). Quy tắc vàng khi rollback hệ hàng đợi (xem thêm <a href="/courses/deploy-vps/learn?lessonSlug=deploy-6-1-lui-chay-duoc">Deploy VPS 6.1</a> &amp; <a href="/courses/nodejs/learn?lessonSlug=nodejs-17-6-deploy-hong-quay-lui">Node.js 17.6</a>): <strong>đưa Producer về v1 trước (bằng rollback hoặc tắt feature flag), nhưng GIỮ Worker song ngữ v1.5 chạy tiếp</strong> (kèm nhánh dự phòng an toàn) cho tới khi Redis xả sạch job v2!</p></div>

<h3>4. Kịch bản "Nếu… thì sao?", góc nhìn kẻ xấu và bài học thật từ cuongthai.com</h3>

<h4>Ba tình huống "Nếu… thì sao?" bạn chắc chắn gặp khi đi làm</h4>
<ol>
  <li><strong>Nếu đồng đội lỡ deploy API v2 TRƯỚC Worker v2 thì sao?</strong> Trong khoảng hở đó (chỉ cần 30 giây trên hệ đang có tải), mọi request mới đều đẩy payload v2 vào Redis trong lúc Worker v1 vẫn đang ăn việc. Worker v1 nổ lỗi liên tục, đốt sạch <code>attempts</code> rồi ném dữ liệu thật của người dùng vào <code>failed</code>. <em>Cách phòng:</em> khoá cứng thứ tự trong script/CI — luôn deploy Worker (Pha Expand) và chờ khoẻ rồi mới deploy API/Producer.</li>
  <li><strong>Nếu một job xuất PDF mất 90 giây, nhưng Docker Compose vẫn để mặc định <code>stop_grace_period</code> là 10 giây thì sao?</strong> Dù code Node.js của bạn đã viết handler <code>SIGTERM</code> gọi <code>worker.close()</code> cực chuẩn, tới giây thứ 10 Docker vẫn giáng <code>SIGKILL</code>, chặt đôi job đang chạy và để kẹt trong <code>active</code> tới khi stalled check chạy lại lần hai (và nếu bị treo thêm lần nữa vượt <code>maxStalledCount=1</code> thì rơi hẳn sang <code>failed</code>). <em>Cách phòng:</em> nâng <code>stop_grace_period</code> lớn hơn <code>maxJobDuration + 10s</code> (Bài 8.2), hoặc chia nhỏ job 90 giây thành các bước ngắn / luồng cha–con (Chương 5) kết hợp <code>worker.cancelAllJobs()</code> + <code>AbortSignal</code> (Bài 2.4) ở mốc <code>grace - 5s</code> để kịp dọn dẹp trước khi bị giết.</li>
  <li><strong>Nếu bạn đã đợi đủ 24 giờ sau khi đổi schema, thấy sạch job v1 nên xoá code v1 — nhưng tuần sau vận hành bấm nút "Retry" một job <code>failed</code> từ 3 ngày trước trong Bull Board thì sao?</strong> Job hỏng đó vẫn mang payload v1! Khi chạy lại trên Worker v2 sạch, nó nổ lỗi ngay lập tức. <em>Cách phòng:</em> luôn đưa đủ cả 7 trạng thái — gồm <code>failed</code>, <code>prioritized</code>, <code>paused</code> và <code>waiting-children</code> — vào Cổng Thu hẹp phân trang (<code>countRemainingV1InRedis</code> ở Demo 2) rồi xử lý/chuyển đổi hoặc dọn sạch job v1 trước khi bỏ code đọc v1.</li>
</ol>

<div class="note-ct">
  <p><strong>Bài học thật từ chính <code>cuongthai.com</code> và các sự cố lớn trong ngành:</strong></p>
  <ul>
    <li><strong><code>cuongthai.com</code> — 03/07/2026 &amp; 06/07/2026 (đua deploy &amp; lệch schema):</strong> hai quy trình deploy tự chạy khi push lên <code>main</code> đua nhau làm trang feed trả 500 vì schema CSDL đi sau ảnh container mới; ba ngày sau lại đua nhau khi tạo lại container backend khiến container chết <code>Exited (137)</code> và để lại container mồ côi. Cách sửa: bỏ deploy-khi-push, chỉ dùng MỘT script chạy tay theo trình tự cố định — đúng tinh thần khoá tuần tự bắt buộc của hệ có worker BullMQ.</li>
    <li><strong><code>cuongthai.com</code> — 18/08/2026 ("build xanh không có nghĩa ảnh chạy được"):</strong> dựng ảnh backend bằng nhầm Dockerfile (Alpine/musl trong khi Prisma cần glibc) — build xanh, đẩy xanh, tráo xanh, rồi backend khởi động lại vô tận làm API chết 502 khoảng 7 phút. Với worker BullMQ, một ảnh lỗi cứ bật lên nhận job rồi sập liên hồi sẽ nhanh chóng vượt <code>maxStalledCount</code> (mặc định 1) và làm hỏng hẳn job thật; luôn kiểm chạy thử ảnh trước khi tráo lên production.</li>
    <li><strong><code>cuongthai.com</code> — 23/09/2026 &amp; 19–20/08/2026 (không chốt SHA &amp; phát hành chồng):</strong> script đẩy <code>HEAD</code> lúc đẩy thay vì đúng commit đã deploy làm lọt 26 commit chưa deploy; còn ở bản phát hành app desktop, nhiều phiên bấm phát hành cùng lúc đã tăng số phiên bản 11 lần trong 4,5 giờ và dựng đè hai lượt lên cùng một bản phát hành. Bài học sống còn khi deploy API + Worker: luôn chốt đúng mã commit (SHA) bất biến cho cả hai service và khoá chỉ cho chạy 1 lượt deploy tại một thời điểm.</li>
    <li><strong>GitLab.com (31/01/2017, theo postmortem chính thức):</strong> một quản trị viên xoá nhầm dữ liệu trên máy chính; khi khôi phục thì phát hiện tác vụ định kỳ (cron) chạy nền sao lưu bằng <code>pg_dump</code> (lưu ý: đây là cron backup định kỳ, <em>không phải</em> hàng đợi kiểu BullMQ) đã hỏng âm thầm từ trước do lệch phiên bản, còn email báo lỗi bị từ chối bởi DMARC. Bài học rút sang deploy hàng đợi BullMQ: lỗi lệch phiên bản ở tác vụ chạy nền tuyệt đối không được hỏng trong im lặng — phải có cảnh báo tức thì khi <code>failed</code> hoặc <code>stalled</code> nhích lên sau deploy.</li>
    <li><strong>Stripe (2017, blog kỹ thuật chính thức về idempotency):</strong> Stripe dùng idempotency key để mọi lần thử lại sau rớt mạng hay khởi động lại máy chủ không bao giờ trừ tiền hai lần. Trong deploy BullMQ, idempotency là tấm lưới đỡ cuối cùng khi OOM hoặc <code>SIGKILL</code> bất ngờ cắt ngang màn tắt êm.</li>
  </ul>
</div>

<h4>Góc nhìn kẻ xấu — kẻ tấn công lợi dụng cửa sổ deploy và giai đoạn đổi schema thế nào?</h4>
<ul>
  <li><strong>1. Lợi dụng giai đoạn Expand để đầu độc / hạ cấp dữ liệu (Schema Downgrade &amp; Payload Poisoning):</strong> khi mở cửa sổ chấp nhận cả v1 và v2, một lập trình viên làm ẩu thường sửa hết mọi trường thành tuỳ chọn (<code>email?: string; role?: string</code>) thay vì kiểm tra chặt từng phiên bản. Kẻ xấu dò ra một endpoint cũ chưa tắt hoặc phát lại (replay) webhook cũ để nhét payload thiếu trường vào hàng đợi, đẩy worker vào nhánh xử lý thiếu kiểm tra quyền hoặc vòng lặp retry vô hạn gây nghẽn hàng đợi (DoS). <em>Cách phòng:</em> kiểm tra chặt v1 và v2 bằng hai schema riêng biệt, nâng cấp (upcast) về một kiểu chuẩn duy nhất trước khi chạy nghiệp vụ, ném <code>UnrecoverableError</code> với dữ liệu lỗi, và giữ nguyên tắc "chỉ gửi ID" (<a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">Bài 1.3</a>) để worker tự đọc lại trạng thái thật từ PostgreSQL.</li>
  <li><strong>2. Spam việc nặng đúng lúc deploy để ép <code>SIGKILL</code> và khai thác chạy trùng:</strong> kẻ xấu canh lúc hệ thống bảo trì/deploy rồi bắn dồn dập tác vụ nặng (như xuất báo cáo/xử lý ảnh lớn) nhằm kéo dài thời gian xả vượt quá <code>stop_grace_period</code>, ép Docker giết bằng <code>SIGKILL</code> khiến job bị <code>stalled</code> chạy lại lần hai — từ đó dò lỗ hổng nhân đôi quyền lợi trên các handler chưa idempotent. <em>Cách phòng:</em> khoá idempotency bằng ràng buộc CSDL (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Bài 3.2</a>), giới hạn tốc độ theo người dùng (<a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Bài 5.2</a>), chặn thời gian chạy bằng <code>AbortSignal</code> và xả êm trước khi tráo.</li>
</ul>

<h3>5. Ở công ty làm thế nào?</h3>
<p>Trên mô hình một VPS chạy Docker Compose thật (như chính <code>cuongthai.com</code>: build ảnh Docker ở máy nhà/CI → đẩy ảnh gắn SHA lên registry → VPS kéo về tráo container) hay trên cụm Kubernetes nhiều máy, các đội backend chuẩn hoá mọi lần deploy BullMQ theo một kịch bản 6 bước cố định:</p>
<ol>
  <li><strong>Một ảnh bất biến theo đúng commit SHA:</strong> build cả API lẫn Worker từ cùng một mã commit (vd <code>ghcr.io/team/labflow:sha-a1b2c3d</code>) và chạy kiểm khởi động ảnh trước khi đẩy lên registry.</li>
  <li><strong>Khoá tuần tự (single deploy lock):</strong> tại một thời điểm chỉ cho phép đúng một lượt deploy chạy (dùng <code>flock</code> trên VPS hoặc khoá môi trường trên CI) để không bao giờ xảy ra đua deploy.</li>
  <li><strong>Chạy DB migration pha Expand trước:</strong> chỉ thêm cột/bảng mới (<code>npx prisma migrate deploy</code>), không xoá cột cũ khi container cũ còn sống.</li>
  <li><strong>Thay thế êm Worker TRƯỚC:</strong> cập nhật các container worker trước khi đụng vào API, đảm bảo <code>stop_grace_period</code> lớn hơn job chạy lâu nhất để <code>SIGTERM</code> → <code>worker.close()</code> xả hết job đang chạy.</li>
  <li><strong>Cập nhật API (Producer) + đồng bộ Job Scheduler:</strong> tráo container API (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-4-khong-rot-request-voi-container">Deploy VPS 13.4</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-17-5-deploy-khong-gian-doan">Node.js 17.5</a>), đồng thời chạy một lệnh đồng bộ idempotent gọi <code>queue.upsertJobScheduler()</code> để template các job định kỳ khớp với phiên bản mã mới.</li>
  <li><strong>Kiểm khói (smoke-test) và canh 5 phút:</strong> gọi các route GET cốt lõi cộng thêm một job thử nhẹ qua hàng đợi, đồng thời nhìn chỉ số <code>failed</code>, <code>stalled</code> và <code>oldest_waiting_seconds</code> (Bài 8.1) trước khi báo deploy xong.</li>
</ol>

<p><strong>Điểm cần hiểu thật đúng ở Bước 4 khi chạy Docker Compose trên 1 VPS:</strong> lệnh <code>docker compose up -d --no-deps --wait worker-email worker-media</code> thực chất là kiểu <strong>thay thế êm "dừng rồi chạy" (stop-then-start)</strong> chứ <em>không</em> tạo hai worker v1 và v2 chạy chồng lên nhau — Docker dừng container v1 cũ trước (gửi <code>SIGTERM</code> và chờ trong <code>stop_grace_period</code>) rồi mới khởi động container v2. Trong vài giây v2 khởi động, hàng đợi tạm thời <strong>không có worker nào</strong>. Với đa số app 1 VPS, cách này hoàn toàn chấp nhận được và không mất job vì mọi job mới chỉ nằm chờ an toàn trong Redis rồi được v2 ăn ngay khi lên. Nếu hệ thống yêu cầu chồng lấp thực sự (Worker v2 chạy song song trước khi xả v1 như Mục 1), hãy tăng bản sao bằng <code>--scale worker-email=2</code> (hoặc dùng <code>RollingUpdate</code> trên Kubernetes), chờ container mới báo healthy, rồi mới dừng container cũ và thu lại về 1.</p>

<p>Dưới đây là một script bash minh hoạ trình tự 6 bước dùng kiểu thay thế êm trên 1 VPS Docker Compose (<em>đoạn này không chạy trong bài — cần máy có Docker Engine và Compose thật; hành vi bàn giao worker, nâng cấp schema và rollback tương đương đã chạy thật ở Demo 1–3 phía trên</em>):</p>
<pre><code class="language-bash"><span class="tok-comment">#!/usr/bin/env bash</span>
<span class="tok-comment"># deploy-labflow.sh — script minh hoa trinh tu deploy khong mat job tren 1 VPS</span>
set -euo pipefail

IMAGE_TAG="&#36;{1:?Cach dung: ./deploy-labflow.sh sha-xxxxxxx}"
export IMAGE_TAG

<span class="tok-comment"># 1. Khoa bang flock de hai nguoi/CI khong bao gio dua deploy cung luc</span>
exec 9&gt;/tmp/labflow-deploy.lock
flock -n 9 || { echo "Dang co luot deploy khac chay"; exit 1; }

<span class="tok-comment"># 2. Keo dung anh da chot SHA ve may truoc khi dung vao container dang chay</span>
docker compose pull api worker-email worker-media

<span class="tok-comment"># 3. Chay migration CSDL kieu Expand (chi them, chua xoa cot cu)</span>
docker compose run --rm --no-deps api npx prisma migrate deploy

<span class="tok-comment"># 4. Thay the em Worker TRUOC (dung-roi-chay trong stop_grace_period;</span>
<span class="tok-comment">#    job cho an toan trong Redis luc v2 khoi dong — dung --scale=2 neu can chong lap)</span>
docker compose up -d --no-deps --wait worker-email worker-media

<span class="tok-comment"># 5. Dong bo Job Scheduler (idempotent), roi moi trao API (Producer)</span>
docker compose run --rm --no-deps worker-email node dist/jobs/sync-schedulers.js
docker compose up -d --no-deps --wait api

<span class="tok-comment"># 6. Smoke-test HTTP + suc khoe hang doi (chan 404/500 va kiem tra failed/stalled)</span>
curl -fsS http://127.0.0.1:4000/health/live &gt;/dev/null
curl -fsS http://127.0.0.1:4000/health/queues | grep -q '"status":"ok"'
echo "Deploy &#36;{IMAGE_TAG} da kiem chung thanh cong."</code></pre>

<h4>Checklist Review PR trước khi duyệt bất kỳ thay đổi nào trên job hoặc worker</h4>
<ul>
  <li>PR có đổi tên, xoá, hoặc đổi kiểu trường nào trong <code>job.data</code> không? Nếu có, đã tách thành <strong>Expand (PR 1) → Migrate (PR 2) → Contract (PR 3)</strong> chưa?</li>
  <li>Các job trên đủ cả 7 trạng thái trong Redis (<code>waiting</code>, <code>prioritized</code>, <code>delayed</code>, <code>active</code>, <code>paused</code>, <code>waiting-children</code>, <code>failed</code>) và template của <strong><code>upsertJobScheduler</code></strong> có còn chạy được với worker mới không — và Cổng Thu hẹp đã duyệt phân trang đến hết + đối chiếu <code>getJobCounts()</code> chưa?</li>
  <li>Payload sai/phiên bản lạ đã ném <code>UnrecoverableError</code> thay vì retry mù quáng chưa?</li>
  <li>Nếu 5 phút sau deploy phải rollback, phiên bản lùi về có xử lý được các job v2 vừa lỡ bắn vào Redis không?</li>
  <li><code>stop_grace_period</code> trong <code>compose.yaml</code> đã lớn hơn timeout job chậm nhất + 10 giây chưa, <code>SIGTERM</code> có gọi <code>worker.close()</code> (không gọi <code>queue.pause()</code>) và đã đặt cảnh báo cho sự kiện <code>stalled</code> chưa?</li>
</ul>
<p>Để xem kỹ hơn về tráo xanh-lam (blue/green) và quay lui container trên VPS, đọc thêm <a href="/courses/deploy-vps/learn?lessonSlug=deploy-3-3-xanh-lam">Deploy VPS 3.3</a> và <a href="/courses/docker/learn?lessonSlug=dk-11-4-cap-nhat-quay-lui">Docker 11.4</a>. Bước kế tiếp trong khoá này, bạn sẽ gom toàn bộ Chương 8 vào <a href="/courses/background-jobs/learn?lessonSlug=job-8-5-lab">Bài 8.5 (Lab Chương 8 + Mốc dự án 8)</a>, rồi sang Chương 9 học viết test (<a href="/courses/background-jobs/learn?lessonSlug=job-9-1-test">9.1</a>), lần vết request qua hàng đợi (<a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">9.2</a>) và chẩn đoán các sự cố kinh điển (<a href="/courses/background-jobs/learn?lessonSlug=job-9-3-su-co">9.3</a>).</p>

<h3>6. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Mức Intern / OJT:</strong> <em>"Khi bạn deploy bản mới cho worker BullMQ đang chạy dở 5 job, chuyện gì xảy ra nếu bạn giết thẳng container thay vì bắt tín hiệu <code>SIGTERM</code>?"</em>
    <ul>
      <li><strong>Câu trả lời mẫu ngắn:</strong> 5 job đang chạy bị cắt ngang và kẹt ở trạng thái <code>active</code> trong Redis cho tới khi khoá hết hạn (<code>lockDuration</code>, mặc định 30 giây) và bộ kiểm tra treo của worker khác (<code>stalledInterval</code>, mặc định 30 giây) kéo chúng về chờ chạy lại — vừa bị trễ lâu vừa gây chạy lặp lần hai. Nặng hơn, vì <code>maxStalledCount</code> mặc định bằng 1, nếu một đợt deploy lỗi kế tiếp hoặc container crash-loop làm job treo lần hai, job sẽ hỏng vĩnh viễn ở <code>failed</code> với lỗi <code>"job stalled more than allowable limit"</code>. Nếu bắt <code>SIGTERM</code> và gọi <code>await worker.close()</code> (<code>force=false</code>), worker ngừng bốc job mới và làm nốt 5 job đang chạy êm rồi mới thoát.</li>
      <li><strong>Câu hỏi đào sâu "Vì sao?":</strong> <em>"Vì sao viết đúng <code>worker.close()</code> rồi mà trong Docker job vẫn có thể bị cắt ngang?"</em> → Vì mặc định Docker chỉ chờ <code>stop_grace_period</code> 10 giây trước khi gửi <code>SIGKILL</code>, và nếu viết <code>CMD</code> dạng shell hay <code>npm run</code> thì tín hiệu <code>SIGTERM</code> có thể không tới được tiến trình Node (Bài 8.2).</li>
      <li><strong>Lỗi hay gặp:</strong> Trả lời "5 job đó bị mất trắng luôn" hoặc tưởng job bị treo sẽ cứ tự chạy lại mãi bất chấp <code>maxStalledCount</code>.</li>
    </ul>
  </li>
  <li><strong>Mức Junior (1–2 năm):</strong> <em>"Bạn cần đổi tên trường <code>studentEmail</code> trong <code>job.data</code> thành <code>recipient.email</code> trong khi Redis đang chứa hàng nghìn job <code>waiting</code> và job <code>delayed</code> nhắc lịch 24 giờ. Bạn deploy theo thứ tự nào?"</em>
    <ul>
      <li><strong>Câu trả lời mẫu ngắn:</strong> Dùng quy trình 3 pha <strong>Expand–Migrate–Contract</strong>. Deploy 1 nâng cấp Worker trước với hàm upcaster/tolerant reader hiểu cả v1 và v2. Deploy 2 đổi Producer và các <code>upsertJobScheduler</code> sang phát v2. Chờ vượt quá 24 giờ và chạy Cổng Thu hẹp quét phân trang đủ cả 7 trạng thái (<code>waiting</code>, <code>prioritized</code>, <code>delayed</code>, <code>active</code>, <code>paused</code>, <code>waiting-children</code>, <code>failed</code>) cộng <code>getJobSchedulers()</code> (đối chiếu tổng <code>getJobCounts()</code>) tới khi còn 0 mục v1 rồi mới Deploy 3 xoá code đọc v1.</li>
      <li><strong>Câu hỏi đào sâu "Vì sao?":</strong> <em>"Tại sao bắt buộc deploy Worker trước Producer?"</em> → Vì trong lúc rolling deploy, nếu Producer v2 lên trước thì Worker v1 còn sống sẽ bốc phải job v2 và nổ lỗi do thiếu trường cũ.</li>
      <li><strong>Lỗi hay gặp:</strong> Đề xuất "gọi <code>queue.pause()</code>, deploy cả hai cùng lúc rồi <code>resume()</code>" — cách này vừa gây downtime vừa KHÔNG cứu được hàng nghìn job v1 <code>delayed</code> 24 giờ đã nằm sẵn trong Redis!</li>
    </ul>
  </li>
  <li><strong>Mức Mid (2–3 năm):</strong> <em>"Deploy v2 xong được 5 phút thì phát hiện bug và phải rollback gấp. Vì sao chỉ kéo ngược Docker image của Worker về v1 lại có thể làm sập cả hàng đợi?"</em>
    <ul>
      <li><strong>Câu trả lời mẫu ngắn:</strong> Trong 5 phút vừa rồi, Producer v2 đã kịp đẩy job định dạng v2 (kể cả job <code>delayed</code>) vào Redis. Ảnh Worker v1 cũ không hiểu schema/tên job v2 nên kéo Worker về v1 sẽ làm hỏng hàng loạt job v2 đang tồn. Cách đúng là đưa <em>Producer</em> về v1 trước (bằng rollback hoặc tắt feature flag), đồng thời giữ Worker song ngữ v1.5 chạy tiếp với nhánh dự phòng an toàn tới khi xả hết job v2.</li>
      <li><strong>Câu hỏi đào sâu "Vì sao?":</strong> <em>"Khi gặp payload hỏng hoặc <code>schemaVersion</code> lạ, worker nên ném lỗi gì?"</em> → Ném <code>UnrecoverableError</code> để BullMQ đưa thẳng vào <code>failed</code> sau 1 lần thử thay vì đốt hết retry và backoff.</li>
      <li><strong>Lỗi hay gặp:</strong> Quên rằng hàng đợi trong Redis giữ trạng thái bền vững qua nhiều lần deploy, khác hoàn toàn với request HTTP ngắn hạn.</li>
    </ul>
  </li>
  <li><strong>Mức Senior (3+ năm):</strong> <em>"So sánh ba cách đánh phiên bản: <code>job.data.schemaVersion</code>, <code>job.name</code> có hậu tố <code>.v1/.v2</code>, và tách hàng đợi <code>queue-v2</code>. Khi nào chọn cách nào và làm sao tự động hoá Cổng Thu hẹp?"</em>
    <ul>
      <li><strong>Câu trả lời mẫu ngắn:</strong> Dùng <code>schemaVersion</code> trong <code>job.data</code> cho thay đổi trường nhỏ/vừa trong cùng luồng; dùng <code>job.name</code> (<code>.v1</code>/<code>.v2</code>) khi logic handler rẽ nhánh mạnh và cần nhìn rõ tỉ lệ v1/v2 ngay trên Bull Board; chỉ tách <code>queue-v2</code> khi đổi hạ tầng/kiến trúc lớn (đổi shard Redis, limiter, mô hình ưu tiên) đáng với chi phí vận hành hai cụm worker. Tự động hoá Cổng Thu hẹp bằng script quét phân trang đến hết (không dừng ở 1.000) trên <code>getWaiting</code>, <code>getPrioritized</code>, <code>getDelayed</code>, <code>getActive</code>, <code>getJobs(['paused'])</code>, <code>getWaitingChildren</code>, <code>getFailed</code> và <code>getJobSchedulers</code>, đối chiếu với <code>getJobCounts()</code> và <code>getJobSchedulersCount()</code>, kết hợp đếm số lượt upcast v1 về 0 quá ngưỡng delay tối đa.</li>
      <li><strong>Câu hỏi đào sâu "Vì sao?":</strong> <em>"Tại sao chỉ nhìn biểu đồ lượt upcast v1 trong log worker bằng 0 suốt 2 giờ vẫn chưa đủ để xoá code v1?"</em> → Vì có thể vẫn còn job v1 đang ngủ trong <code>delayed</code> 7 ngày, nằm ở <code>prioritized</code>/<code>paused</code>, chờ job con ở <code>waiting-children</code> hoặc nằm trong <code>failed</code> chờ vận hành bấm chạy lại tuần sau.</li>
      <li><strong>Lỗi hay gặp:</strong> Cứ thêm hay đổi một trường nhỏ lại tạo hẳn một queue mới (làm bùng nổ số lượng queue, socket Redis và phân mảnh bảng giám sát).</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Đo xả êm với job thứ hai chạy lâu hơn:</strong> sao chép tệp <code>chay/job-8-4-deploy/01-rolling-handoff-khong-mat-job.mjs</code>, tăng thời gian ngủ của <code>BK-102</code> trong <code>workerV1</code> từ <code>260</code> ms lên <code>600</code> ms (giữ <code>BK-101</code> là <code>60</code> ms) rồi chạy lại. Kiểm chứng <code>BK-101</code> vẫn xong sớm khi <code>waitingConLai &gt; 0</code> mà <code>worker-v1</code> không bốc thêm job mới, Phần A đạt <code>completed=8/8, stalled=0</code>, còn Phần B1 vẫn nổ <code>STALLED</code> và <code>totalHandlerStarts=2</code>.</li>
    <li><strong>Thử phá thứ tự deploy có chủ đích:</strong> trong <code>chay/job-8-4-deploy/02-expand-contract-doi-schema-job.mjs</code>, thêm một job có <code>schemaVersion: 3</code> (giả lập Producer v3 bị deploy nhầm trước Worker v3). Chạy lại và kiểm chứng <code>normalizeNotifyPayload()</code> chặn ngay bằng <code>UnrecoverableError</code> ở <code>attemptsMade=1</code> với lý do <code>UNSUPPORTED_SCHEMA_VERSION: 3</code>.</li>
    <li><strong>Diễn tập quên cập nhật Job Scheduler:</strong> trong <code>02-expand-contract-doi-schema-job.mjs</code>, tạm comment (vô hiệu hoá) lời gọi <code>queue.upsertJobScheduler(...)</code> ở Pha 2 rồi chạy lại. Quan sát <code>countRemainingV1InRedis()</code> giữ nguyên <code>"scheduler":1</code> và in <code>readyToRemoveV1Code=false</code> — chứng minh Cổng Thu hẹp bắt được lỗi quên nâng cấp lịch lặp.</li>
    <li><strong>Thêm phiên bản v3 và nhánh rollback dự phòng:</strong> mở rộng <code>chay/job-8-4-deploy/03-phien-ban-job-va-rollback-an-toan.mjs</code> thêm job tên <code>'booking-reminder.v3'</code> mang <code>{ bookingId, userId, channels, templateId }</code>, định tuyến nó ở Phần A và thêm nhánh dự phòng an toàn trong <code>workerBilingual</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> cả bốn bài sửa chạy xanh trên Redis, Phần A của Demo 1 in <code>stalled=0</code> với <code>v1=[BK-101,BK-102]</code>, bài quên scheduler khiến <code>readyToRemoveV1Code=false</code>, job <code>schemaVersion: 3</code> dừng ngay ở <code>attemptsMade=1</code>, và Demo 3 hoàn tất 100% job với <code>failed=0</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Rolling handoff (bàn giao cuốn chiếu)</span><span class="v">Bật Worker v2 trước rồi mới tắt êm Worker v1 bằng <code>worker.close()</code> để không rơi hay treo job nào.</span></div>
  <div class="kv"><span class="k"><code>worker.close(false)</code> vs <code>close(true)</code></span><span class="v">Mặc định <code>false</code> chờ job đang chạy xong rồi mới đóng; <code>true</code> cắt kết nối ngay và bỏ job <code>active</code> thành <code>stalled</code>.</span></div>
  <div class="kv"><span class="k"><code>maxStalledCount</code> (giới hạn số lần treo)</span><span class="v">Số lần tối đa một job được phép <code>stalled</code> (mặc định <code>1</code> ở BullMQ 5) trước khi chuyển hẳn sang <code>failed</code> với lỗi <code>"job stalled more than allowable limit"</code>.</span></div>
  <div class="kv"><span class="k"><code>worker.pause()</code> vs <code>queue.pause()</code></span><span class="v"><code>worker.pause()</code> chỉ dừng 1 worker cục bộ; <code>queue.pause()</code> đóng băng toàn bộ hàng đợi trên Redis cho mọi worker.</span></div>
  <div class="kv"><span class="k">Version skew (lệch phiên bản)</span><span class="v">Trạng thái tạm thời lúc deploy khi job cũ gặp worker mới, hoặc job mới rơi vào worker cũ.</span></div>
  <div class="kv"><span class="k">Expand–Migrate–Contract (Mở rộng–Chuyển đổi–Thu hẹp)</span><span class="v">Quy trình 3 lần deploy đổi schema job: worker song ngữ trước, đổi producer/scheduler sau, chỉ xoá code cũ khi Redis sạch v1.</span></div>
  <div class="kv"><span class="k">Upcaster / Tolerant reader (bộ chuyển đổi / người đọc dễ tính)</span><span class="v">Hàm chuyển payload phiên bản cũ (v1) về cấu trúc chuẩn mới (v2) trước khi đưa vào logic nghiệp vụ.</span></div>
  <div class="kv"><span class="k">Contract Gate (Cổng Thu hẹp)</span><span class="v">Bước quét phân trang đủ cả 7 trạng thái (<code>waiting</code>, <code>prioritized</code>, <code>delayed</code>, <code>active</code>, <code>paused</code>, <code>waiting-children</code>, <code>failed</code>) cộng <code>getJobSchedulers()</code>, đối chiếu <code>getJobCounts()</code>, chứng minh không còn mục v1 nào trước khi xoá code cũ.</span></div>
  <div class="kv"><span class="k">Safe rollback (lùi bản an toàn)</span><span class="v">Đưa Producer về v1 trước (hoặc tắt feature flag) và giữ Worker song ngữ chạy tiếp cho tới khi xả sạch job v2 trong Redis.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Xả êm worker bằng <code>await worker.close()</code> (<code>force=false</code>), tuyệt đối không gọi <code>queue.pause()</code> hay <code>worker.close(true)</code> lúc deploy thường; đặt cảnh báo trên sự kiện <code>stalled</code> vì vượt <code>maxStalledCount=1</code> sẽ đẩy job sang <code>failed</code> vĩnh viễn.</li>
  <li>Trên Docker Compose 1 VPS, lệnh <code>docker compose up -d</code> là kiểu thay thế êm dừng-rồi-chạy (job chờ an toàn trong Redis); dùng <code>--scale=2</code> + chờ healthy nếu cần bàn giao cuốn chiếu chồng lấp thật sự.</li>
  <li>Hàng đợi Redis giữ trạng thái sống lâu trên <code>waiting</code>, <code>prioritized</code>, <code>delayed</code>, <code>active</code>, <code>paused</code>, <code>waiting-children</code>, <code>failed</code> và <code>Job Scheduler</code>, nên luôn đi theo quy trình 3 lần deploy <strong>Expand–Migrate–Contract</strong> và deploy <strong>Worker TRƯỚC Producer</strong>.</li>
  <li>Quét Cổng Thu hẹp theo trang đến hết cả 7 trạng thái cộng <code>getJobSchedulers()</code> và đối chiếu <code>getJobCounts()</code> trước khi xoá code v1; ném <code>UnrecoverableError</code> với payload lỗi/phiên bản lạ để chặn bão retry.</li>
  <li>Dùng <code>job.data.schemaVersion</code> cho thay đổi nhỏ, <code>job.name</code> (<code>.v1/.v2</code>) khi logic rẽ nhánh lớn, và chỉ tách <code>queue-v2</code> khi đổi hạ tầng/kiến trúc hàng đợi.</li>
  <li>Không bao giờ rollback mù quáng Worker về ảnh v1 khi trong Redis vẫn còn job v2 — hãy đưa Producer về v1 trước và giữ Worker song ngữ chạy kèm nhánh dự phòng cho tới khi Cổng Thu hẹp về 0.</li>
</ul>

<a class="link-card" href="/courses/deploy-vps">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Khoá học: Deploy lên VPS (Tráo không gián đoạn, Expand–Contract &amp; Rollback)</span><span class="lc-sub">Cơ chế deploy đầy đủ trên một VPS: tắt tử tế, tráo xanh-lam, tiến hoá lược đồ CSDL và lùi bản an toàn.</span></span>
</a>
<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ (docs.bullmq.io)</span><span class="lc-sub">Tài liệu gốc về Graceful Shutdown, tạm dừng worker vs queue, Job Schedulers và thực hành production.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn BullMQ (taskforcesh/bullmq)</span><span class="lc-sub">Đọc thẳng cài đặt Worker.close(force), maxStalledCount, whenCurrentJobsFinished(), Worker.pause() và UnrecoverableError trong mã nguồn TypeScript.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Postmortem — Sự cố cơ sở dữ liệu ngày 31/01/2017</span><span class="lc-sub">Báo cáo sự cố chính thức cho thấy tác hại khi tác vụ cron sao lưu pg_dump định kỳ (không phải hàng đợi) hỏng âm thầm vì lệch phiên bản còn email báo lỗi bị DMARC từ chối.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Thiết kế API bền vững với Idempotency</span><span class="lc-sub">Bài viết chính thức giải thích vì sao idempotency key là tấm lưới an toàn không thể thiếu sau mỗi lần thử lại và deploy.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.5 — 🧪 Lab 8: Rescue ClubPulse Ops from 5 Production Bugs & Milestone 8|||8.5 — 🧪 Lab 8: Giải cứu ClubPulse Ops khỏi 5 lỗi vận hành Chương 8 & Mốc dự án 8",
      slug: "job-8-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài lab thực chiến tổng hợp Chương 8 (giám sát Worker.metrics + Prometheus + oldest waiting có priority + Dead-Man's Switch, tắt êm Docker + healthcheck nhịp tim không cổng HTTP, setGlobalConcurrency + shared IORedis + cắt phình RAM + chốt boot noeviction, và nâng cấp schema job v1→v2 + UnrecoverableError + Contract Gate 7 trạng thái) cùng Mốc dự án 8 cho CourtSlot Notify.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.5 · Lab &amp; Course Project Milestone 8</span>
<h2>Rescue ClubPulse Ops from five Chapter 8 production bugs and complete Milestone 8</h2>
<p class="lead">Code that works on your laptop often fails silently at 2:00 AM on a 6 GB VPS. In this hands-on lab, you diagnose and repair five real BullMQ 5 + Redis 8 operational bugs — spanning monitoring, Docker graceful shutdown, scaling &amp; <code>noeviction</code>, and zero-downtime job schema upgrades — then ship Milestone 8 for your course project.</p>

<div class="callout ok"><p>↪ Already covered in earlier published lessons: worker <code>SIGKILL</code> recovery, event-loop blocking and basic <code>removeOnComplete</code> in <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-5-worker-chet-va-van-hanh">Node.js 13.5</a>; Redis <code>maxmemory</code> and the eight eviction policies in <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Redis 9.2</a>; Docker container PID 1, Compose startup order and multi-service stacks in <a href="/courses/docker/learn?lessonSlug=dk-1-3-vong-doi">Docker 1.3</a>, <a href="/courses/docker/learn?lessonSlug=dk-9-3-thu-tu-khoi-dong">Docker 9.3</a> and <a href="/courses/docker/learn?lessonSlug=dk-10-3-api-migration">Docker 10.3</a>; why averages hide tail latency in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability 4.2</a>; and Expand–Contract database migrations in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-5-2-mo-rong-thu-hep">Deploy VPS 5.2</a>. This lab does not re-teach those foundations — it throws you into an end-to-end BullMQ 5 production rescue combining all four lessons of Chapter 8.</p></div>

<h3>1. Context and brief: rescuing ClubPulse Ops before Freshman Night</h3>
<p>Imagine you just joined the student backend team running <strong>ClubPulse Ops</strong> — the background-job engine for an FPTU student club &amp; event portal running on a single <strong>6 GB RAM VPS</strong> behind Cloudflare and Nginx, with Node.js/Express API, BullMQ 5 workers, PostgreSQL, and Redis 8. Tonight is Freshman Night: thousands of students are claiming e-tickets, clubs are uploading event posters, and a nightly club bulletin runs at midnight. During dress rehearsal, five production defects fired at once.</p>
<p>Think of operating a queue in production like running a <strong>small power substation control room</strong>:</p>
<ul>
  <li><strong>Control gauges &amp; alarms (Lesson 8.1)</strong>: voltage and load meters tell you when lines are backing up — and a dead-man alarm rings if a scheduled generator never turns on, even when no fault light is red.</li>
  <li><strong>Isolated turbines &amp; timed circuit breakers (Lesson 8.2)</strong>: each worker container runs as its own service with a heartbeat sensor (not just checking whether the machine sits in the room) and a grace timer long enough to finish the current cycle before cutting power.</li>
  <li><strong>Master breaker &amp; battery room rules (Lesson 8.3)</strong>: a global cap protects downstream transformers (SMTP/DB pools), shared wiring reduces wasted connections, and a strict <code>noeviction</code> rule guarantees the substation never throws away pending power orders to make room for brochures.</li>
  <li><strong>Live turbine swap (Lesson 8.4)</strong>: you upgrade the control packet format from v1 to v2 while current is still flowing — new turbines understand both v1 and v2, reject malformed packets immediately, and only retire v1 wiring after verifying zero v1 packets remain anywhere in the grid.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bug 1 · 8.1</span><span class="lz-t">Blind monitoring &amp; fake latency</span><span class="lz-d"><code>Worker.metrics</code> is off (<code>0</code> completed), <code>getWaiting(0,0)</code> misses prioritized jobs (and <code>getPrioritized(0,0)</code> only sees highest priority, not oldest), <code>job.delay</code> fakes queueing latency, and no Dead-Man's Switch catches a silent nightly job.</span></div>
  <div class="lz-step"><span class="lz-k">Bug 2 · 8.2</span><span class="lz-t">Brutal deploy &amp; naive probe</span><span class="lz-d">A signal-swallowing wrapper + short grace period ends in <code>SIGKILL</code> and <code>stalled=1</code>, while a PID-only probe reports healthy during an event-loop freeze.</span></div>
  <div class="lz-step"><span class="lz-k">Bug 3 · 8.3a</span><span class="lz-t">Runaway scale &amp; bloated RAM</span><span class="lz-d">3 workers × <code>concurrency=4</code> spike to 12 parallel calls, unshared connections burn extra sockets, and 8 KB payloads/returnvalues + no cleanup bloat Redis hashes.</span></div>
  <div class="lz-step"><span class="lz-k">Bug 4 · 8.3b</span><span class="lz-t">Silent eviction on allkeys-lru</span><span class="lz-d">No boot guard blocks <code>allkeys-lru</code>; when cache junk hits the 2 MB cap, Redis silently evicts all 5 queued VIP ticket jobs with zero producer error.</span></div>
  <div class="lz-step"><span class="lz-k">Bug 5 · 8.4</span><span class="lz-t">Big-Bang v2 &amp; blind Contract Gate</span><span class="lz-d">Worker v2 crashes all v1 jobs in flight, retries corrupt payloads 3 times, and a waiting-only gate declares v1 gone while <code>delayed</code> and <code>Job Scheduler</code> still emit v1.</span></div>
</div>

<div class="note-ct"><p><strong>Real-world operational lessons:</strong> On <strong>cuongthai.com</strong> (1 VPS with 6 GB RAM behind Cloudflare and Nginx), building Docker images directly on the VPS triggered Linux OOM kills (<code>exit 137</code>) and a <code>7.6 GB</code> build cache on the PostgreSQL disk; on <strong>18/08/2026</strong>, disk space dropped to <code>1.8 GB</code> (<code>no space left on device</code>), and on the same day an Alpine/musl Dockerfile mismatch against glibc Prisma left the API returning <code>502</code> for roughly seven minutes despite a green build. On <strong>03/07/2026</strong> and <strong>06/07/2026</strong>, racing deploys caused <code>500</code> schema mismatches, <code>Exited (137)</code> and orphan containers. On <strong>10/10/2026</strong>, pointing dev/test at production keys left <code>98</code> junk files on R2 and sent real emails to fake addresses. Across the industry, the official <strong>GitLab.com 31/01/2017</strong> postmortem (published 10/02/2017) showed how silent cron backup failures (<code>pg_dump</code> version mismatch + DMARC-rejected alert emails) go unnoticed without end-to-end verification, and <strong>Stripe Engineering (2017)</strong> established why at-least-once retries during restarts require idempotent handlers.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Attacker perspective on production queues.</strong> Every operational shortcut opens an attack surface: (1) exposing <code>/metrics</code> or Bull Board publicly without auth/network isolation leaks queue structure and triggers multiple Redis commands per scrape (<code>exportPrometheusMetrics</code> plus state-inspection queries), so hammering the endpoint saturates Redis (server-side workload exhaustion, not DNS-style packet amplification); (2) publishing Redis port <code>6379</code> on <code>0.0.0.0</code> bypasses host UFW rules via Docker iptables; (3) letting unvalidated user blobs enter <code>job.data</code> enables Memory Exhaustion DoS on a <code>noeviction</code> Redis; and (4) lacking strict schema validation + <code>UnrecoverableError</code> lets an attacker poison a queue with malformed payloads that burn retry slots. <strong>Defense:</strong> bind Redis and <code>/metrics</code> to internal Docker networks only, place Bull Board behind zero-trust/VPN + RBAC, store only compact IDs in <code>job.data</code>, and validate strictly at worker entry.</p></div>

<h3>2. Five mandatory requirements and automated self-check</h3>
<div class="callout ok"><p><strong>Chapter 8 quick map:</strong> review <a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Lesson 8.1</a> (metrics, Prometheus, Bull Board, Dead-Man's Switch), <a href="/courses/background-jobs/learn?lessonSlug=job-8-2-docker">Lesson 8.2</a> (Docker Compose workers, graceful shutdown, heartbeat probes), <a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Lesson 8.3</a> (scaling, <code>setGlobalConcurrency</code>, Redis RAM, <code>noeviction</code>), and <a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Lesson 8.4</a> (rolling handoff, schema evolution, Contract Gate) whenever a check points you back.</p></div>

<p>Unlike simulated broker exercises, <strong>all five checks in this lab run 100% live against real BullMQ 5.81.6 + real Redis 8.2.2</strong> (via <code>cong-cu/redis-tam.mjs</code> on local ports <code>18601–18607</code>), real Node.js child worker processes, and a real local HTTP <code>/metrics</code> server. Your repaired script must turn all five checks from <code>FAIL</code> to <code>PASS</code>:</p>
<ol>
  <li><strong>Check 1 — Monitoring, Metrics &amp; Dead-Man's Switch (Lesson 8.1):</strong> Enable <code>metrics: { maxDataPoints: MetricsTime.ONE_HOUR }</code> on the worker so <code>getMetrics('completed')</code> and <code>exportPrometheusMetrics()</code> record real counts; compute oldest waiting as <code>min(timestamp)</code> across <em>both</em> <code>getWaiting(0, 0)</code> (FIFO) and a scan of <code>getPrioritized()</code> (warning: <code>prioritized</code> is a sorted set ordered by priority first, not arrival time — so <code>getPrioritized(0, 0)</code> only returns the highest-priority job and misses an earlier lower-priority job like <code>vip-silver</code>); compute true queueing wait using <code>job.opts.delay || 0</code> (not <code>job.delay</code>); and fire <code>DEAD_MAN_SWITCH</code> when Redis heartbeat key <code>clubpulse:hb:nightly-digest</code> is missing/stale even while <code>waiting=0, failed=0</code>.</li>
  <li><strong>Check 2 — Docker Graceful Shutdown &amp; Heartbeat Probe (Lesson 8.2):</strong> Launch <code>worker-proc.mjs</code> directly with graceful shutdown (<code>GRACEFUL=1</code>, no signal swallowing) and a grace window (<code>1500ms</code>) larger than job duration (<code>360ms</code>) so <code>SIGTERM</code> finishes the active job cleanly (<code>exitCode=0</code>, <code>sigkill=false</code>, <code>stalled=0</code>). Replace the naive PID probe with an atomic heartbeat-file check (threshold <code>250ms</code>) that flags <code>STALE_HEARTBEAT</code> when a CPU-heavy job blocks the event loop for <code>450ms</code>.</li>
  <li><strong>Check 3 — Global Concurrency, Shared Sockets &amp; Slim RAM (Lesson 8.3):</strong> Share a single <code>IORedis</code> instance (<code>maxRetriesPerRequest: null</code>) across the Queue and 3 Workers so extra Redis sockets stay <code>&lt;= 4</code>; apply <code>await queue.setGlobalConcurrency(4)</code> so <code>peakActive &lt;= 4</code> despite <code>3 × concurrency=4</code>; store only compact IDs/keys and slim <code>returnvalue</code>; cap history with <code>removeOnComplete: { count: 5 }</code> and <code>streams: { events: { maxLen: 20 } }</code> so per-job hash memory stays well under <code>2048</code> bytes.</li>
  <li><strong>Check 4 — Boot Guard &amp; <code>noeviction</code> Preservation (Lesson 8.3):</strong> Implement <code>assertNoEvictionPolicy(redis)</code> at startup to throw <code>BOOT_BLOCKED</code> on <code>allkeys-lru</code> (and any policy other than <code>noeviction</code>). Prove that on a 2 MB <code>noeviction</code> Redis, filling cache junk raises <code>OOM</code> with <code>evicted_keys=0</code>, preserves all <code>5/5</code> VIP jobs, and after <code>UNLINK</code> frees space, a worker processes all <code>5/5</code> VIP jobs.</li>
  <li><strong>Check 5 — Zero-Downtime Schema v1→v2, <code>UnrecoverableError</code> &amp; Contract Gate (Lesson 8.4):</strong> Build a bilingual <code>normalizePassPayload()</code> upcaster handling both v1 (<code>userEmail</code>) and v2 (<code>schemaVersion: 2, recipient.email</code>), throwing <code>UnrecoverableError</code> on malformed payloads (<code>corruptAttempts === 1</code>). Build a paginated <code>scanRemainingV1(queue)</code> Contract Gate scanning all <strong>7 non-completed states</strong> (<code>waiting</code>, <code>prioritized</code>, <code>delayed</code>, <code>active</code>, <code>paused</code>, <code>waiting-children</code>, <code>failed</code>) plus <code>getJobSchedulers()</code>, verifying it returns <code>readyToDropV1=false</code> while v1 delayed/scheduler/failed artifacts exist and <code>true</code> only after upgrading the scheduler and draining/cleaning v1 remnants.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — Four subtle BullMQ 5 behaviors that trip up production engineers.</strong> (1) After a delayed job moves to active, BullMQ resets <code>job.delay</code> to <code>0</code> — always read <code>job.opts.delay</code> when measuring queueing latency. (2) <code>volatile-lru</code> is just as dangerous as <code>allkeys-lru</code> because BullMQ sets TTLs on <code>:lock</code>, <code>:limiter</code> and deduplication keys — only <code>noeviction</code> is safe. (3) Calling <code>upsertJobScheduler(id, { every: 60_000 }, ...)</code> only creates the immediate first run at registration time (<code>getDelayed()</code> does not yet contain the next iteration); BullMQ generates the next <code>delayed</code> job only when a worker picks up that current run — so after the first run, your Contract Gate still sees both the v1 scheduler template and that newly created delayed v1 job. (4) Do not weaken test assertions or hardcode return values to fake a pass — the rubric awards 0 points for bypassed checks.</p></div>

<h3>3. Starter code (intentionally broken) — run it to see all 5 failures</h3>
<p>Before running on your own machine: scripts use Node 22+ ESM (<code>.mjs</code>) and import <code>cong-cu/redis-tam.mjs</code> which spawns temporary local <code>redis-server</code> processes (requires <code>redis-server</code> on your <code>PATH</code>; if you write TypeScript <code>.ts</code> files locally, Node 22.18+ / 23.6+ runs them natively without flags, while older Node 22 needs <code>--experimental-strip-types</code>).</p>
<p>First, inspect the child worker entrypoint used by Check 2 at <code>chay/job-8-5-lab/worker-proc.mjs</code>. Notice how it writes an atomic heartbeat file (temp file + <code>fs.renameSync</code> after <code>client.ping()</code>) and responds to <code>SIGTERM</code> according to <code>SWALLOW_TERM</code> and <code>GRACEFUL</code>:</p>

<pre><code class="language-javascript">// chay/job-8-5-lab/worker-proc.mjs (core excerpt — full file in chay/job-8-5-lab/)
import fs from 'node:fs';
import { Worker } from 'bullmq';

const graceful = process.env.GRACEFUL === '1';
const swallowTerm = process.env.SWALLOW_TERM === '1';

const worker = new Worker(
  queueName,
  async (job) =&gt; {
    if (job.data?.blockLoopMs) {
      const end = Date.now() + Number(job.data.blockLoopMs);
      while (Date.now() &lt; end) {} // Intentionally blocks the event loop
      return { ok: true, blocked: true };
    }
    console.log(&#96;WORKER_START job=&#36;{job.id}&#96;);
    await sleep(jobDurationMs);
    console.log(&#96;WORKER_DONE job=&#36;{job.id}&#96;);
    return { ok: true, jobId: job.id };
  },
  { connection, prefix, concurrency: 1, lockDuration: 600, stalledInterval: 250 },
);

async function writeHeartbeat() {
  const client = await worker.client;
  if ((await client.ping()) !== 'PONG') return;
  const tmp = &#96;&#36;{hbFile}.tmp.&#36;{process.pid}&#96;;
  fs.writeFileSync(tmp, JSON.stringify({ ts: Date.now(), pid: process.pid, redis: 'PONG' }));
  fs.renameSync(tmp, hbFile); // Atomic rename prevents half-written JSON reads
}

process.on('SIGTERM', async () =&gt; {
  if (swallowTerm) return; // Simulates a wrapper/PID 1 swallowing SIGTERM
  await worker.close(!graceful); // false = graceful drain, true = force cut
  process.exit(0);
});</code></pre>

<p>Now inspect the five intentionally broken checks inside <code>chay/job-8-5-lab/01-khoi-dau-hong.mjs</code> (key excerpts below; open the full file in <code>chay/job-8-5-lab/01-khoi-dau-hong.mjs</code> to edit and fix):</p>

<pre><code class="language-javascript">// chay/job-8-5-lab/01-khoi-dau-hong.mjs (broken excerpts across Checks 1–5)

// CHECK 1 BUG: misses prioritized jobs (and remember getPrioritized(0,0) is sorted by priority, not arrival time!), omits Worker.metrics, uses job.delay, ignores heartbeat
const [oldestOnlyWaiting] = await q1.getWaiting(0, 0);
const w1 = new Worker('clubpulse-notify', async () =&gt; ({ sent: true }), {
  connection: connMain, prefix, concurrency: 2, // Missing metrics: { maxDataPoints }
});
w1.on('completed', (job) =&gt; {
  if (job.name === 'delayed-remind') {
    const wrongWait = job.processedOn - (job.timestamp + (job.delay || 0)); // BUG: job.delay is 0!
    queueWaits.push(wrongWait);
  }
});
const alertState = counts1.waiting &gt; 50 || counts1.failed &gt; 5 ? 'FIRING' : 'OK'; // BUG: no Dead-Man check

// CHECK 2 BUG: naive kill-0 probe + SWALLOW_TERM=1 + short grace (120ms &lt; 360ms) -&gt; SIGKILL + stalled=1
const child = spawn(process.execPath, [WORKER_SCRIPT], {
  env: { ...process.env, JOB_DURATION_MS: '360', GRACEFUL: '0', SWALLOW_TERM: '1' },
});
process.kill(child.pid, 0); // BUG: PID still exists even while event loop is frozen!

// CHECK 3 BUG: 3 workers x concurrency=4 (no global cap), unshared connections, 8 KB payload/returnvalue
for (let i = 0; i &lt; 3; i++) {
  new Worker('clubpulse-scale', async (job) =&gt; {
    await sleep(55);
    return { ok: true, id: job.data.id, echoBlob: fatBlob }; // BUG: bloats Hash + :events stream
  }, { connection: { host: '127.0.0.1', port: PORT_MAIN, maxRetriesPerRequest: null }, prefix, concurrency: 4 });
}

// CHECK 4 BUG: empty boot check lets BullMQ run on allkeys-lru -&gt; silent eviction of 5/5 VIP jobs
async function brokenBootCheck() { return { blocked: false }; }

// CHECK 5 BUG: Big-Bang v2 worker + waiting-only Contract Gate
const w5 = new Worker('clubpulse-deploy', async (job) =&gt; {
  const email = job.data.recipient.email; // BUG: crashes all v1 jobs &amp; retries corrupt 3x!
  return { deliveredTo: email };
}, { connection: connMain, prefix, concurrency: 2 });
const waitingOnly = await q5.getWaiting(0, 10); // BUG: misses delayed v1 &amp; Job Scheduler v1!</code></pre>

<p>Run the starter script from the workspace root:</p>
<pre><code class="language-bash">node chay/job-8-5-lab/01-khoi-dau-hong.mjs</code></pre>

<div class="out">=== CLUBPULSE OPS — LAB CHƯƠNG 8 (MÃ KHỞI ĐẦU HỎNG) ===
[FAIL] Check 1 — Monitoring, Metrics &amp; Dead-Man Switch (Bài 8.1): metricsCount=0 oldestSeen=std-ticket delayedQueueWait=275ms alert=OK
[FAIL] Check 2 — Docker Graceful Shutdown &amp; Heartbeat Probe (Bài 8.2): blockedProbeHealthy=true sigkill=true exitCode=null stalled=1
[FAIL] Check 3 — Global Concurrency, Shared Sockets &amp; Slim RAM (Bài 8.3): peakActive=12 addedSockets=+7 completedKept=16 hashBytes=21360
IMPORTANT! Eviction policy is allkeys-lru. It should be "noeviction"
[FAIL] Check 4 — Boot Guard &amp; noeviction Preservation (Bài 8.3): lruBlockedAtBoot=false oomCaught=false evictedKeys=168 vipSurviving=0/5
[FAIL] Check 5 — Zero-Downtime Schema v1-&gt;v2 &amp; Contract Gate (Bài 8.4): completed=1 failed=4 corruptAttempts=3 gateSaysReadyWhileV1Left=true
TỔNG KẾT KHỞI ĐẦU: 0/5 PASS</div>

<p>Look closely at every single number from that real run (measured on macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — millisecond timings will vary slightly on your machine): BullMQ itself printed <code>IMPORTANT! Eviction policy is allkeys-lru. It should be "noeviction"</code>, yet the app kept running and lost <strong>all 5/5 VIP jobs</strong> (<code>evictedKeys=168</code>) without throwing an error to the producer! Meanwhile, each job hash ballooned to <code>21,360</code> bytes, <code>delayedQueueWait</code> falsely jumped to <code>275ms</code>, and Check 5's blind gate declared v1 safe to delete while <code>delayed</code> and <code>Job Scheduler</code> were still producing v1 payloads.</p>

<h3>4. Three-tier hints — read one tier at a time only when stuck</h3>
<p>Try fixing <code>01-khoi-dau-hong.mjs</code> yourself first. Only move to the next tier when you genuinely get stuck:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tier 1 — Architectural direction (what is missing)</div><div class="lz-nsub">Check 1: turn on worker metrics, compute <code>min(timestamp)</code> across FIFO <code>waiting</code> and a scan of <code>prioritized</code> (remembering <code>prioritized</code> is sorted by priority, not arrival time), subtract original scheduled delay, and check a Redis heartbeat key. Check 2: remove signal swallowing, let graceful close finish before the grace deadline, and read heartbeat file age instead of PID existence. Check 3: share one Redis client, cap cluster-wide concurrency, slim payloads/returnvalues, and bound completed/event retention. Check 4: fail fast at boot when policy != <code>noeviction</code>, then verify <code>OOM</code> + <code>UNLINK</code> recovery. Check 5: accept both v1 &amp; v2 via an upcaster, fail corrupt payloads once with <code>UnrecoverableError</code>, and scan all 7 non-completed states + schedulers before dropping v1.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tier 2 — Exact BullMQ 5 &amp; Redis APIs</div><div class="lz-nsub">Check 1: <code>metrics: { maxDataPoints: MetricsTime.ONE_HOUR }</code>, <code>q1.getWaiting(0, 0)</code> (FIFO) combined with scanning <code>q1.getPrioritized(start, end)</code> (full or bounded page) to take <code>min(timestamp)</code> — warning: <code>getPrioritized(0, 0)</code> only returns the highest-priority job (<code>vip-ticket</code>) and misses the earlier lower-priority <code>vip-silver</code>; <code>job.processedOn - (job.timestamp + (job.opts.delay || 0))</code>; <code>cli.get('clubpulse:hb:nightly-digest')</code>. Check 2: <code>GRACEFUL: '1'</code>, <code>SWALLOW_TERM: '0'</code>, grace timeout <code>1500</code>ms, parse JSON from <code>hbFile</code> and fail if <code>Date.now() - data.ts &gt; 250</code>. Check 3: <code>new Redis({ host, port, maxRetriesPerRequest: null })</code> passed to Queue + 3 Workers, <code>await q3.setGlobalConcurrency(4)</code>, <code>removeOnComplete: { count: 5 }</code>, <code>streams: { events: { maxLen: 20 } }</code>. Check 4: parse <code>maxmemory_policy:</code> from <code>redis.info('memory')</code>, then <code>cliNoEvict.unlink(...junkKeys)</code> after catching <code>OOM</code>. Check 5: <code>throw new UnrecoverableError(...)</code>, <code>queue.getJobCounts(...)</code>, <code>queue.getJobs(['paused'], s, e, true)</code>, <code>queue.getJobSchedulers(s, e)</code>, <code>queue.getJobSchedulersCount()</code>, and <code>delayedV1.promote()</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tier 3 — Subtle edge cases right before peeking at the solution</div><div class="lz-nsub">(a) In Check 3, do not forget <code>maxRetriesPerRequest: null</code> on the <em>shared</em> <code>IORedis</code> instance because Workers reuse it for non-blocking commands while still opening 1 blocking connection each (<code>1 shared + 3 blocking = +4 sockets</code>). (b) In Check 4, always test <em>both</em> Redis servers: prove <code>assertNoEvictionPolicy</code> blocks <code>PORT_LRU</code>, then run the VIP preservation + <code>UNLINK</code> recovery test on <code>PORT_NOEVICT</code>. (c) In Check 5, remember <code>upsertJobScheduler('weekly-club-digest', { every: 60_000 }, ...)</code> creates only the immediate first run at registration; when the worker picks up that run, BullMQ creates the next <code>delayed</code> v1 iteration — so the first Contract Gate scan still sees both the v1 scheduler template and that newly created delayed v1 job. In total, 4 v1 jobs get upcasted (waiting + prioritized + scheduler first run + promoted <code>delayedV1</code>), upgrading the scheduler replaces its pending delayed job with v2, and removing the investigated failed <code>corrupt-1</code> job lets the second Contract Gate scan return <code>readyToDropV1=true</code>.</div></div></div>
</div>

<h3>5. Grading rubric (10 points total)</h3>
<table>
  <thead><tr><th>Criterion</th><th>Max</th><th>How it is verified (automated + code review)</th></tr></thead>
  <tbody>
    <tr><td>1. Monitoring, Prometheus &amp; Dead-Man's Switch (8.1)</td><td>2.0</td><td><code>metricsCount &gt;= 4</code>, <code>/metrics</code> exposes <code>bullmq_job_count</code> + <code>clubpulse_oldest_waiting_seconds</code>, <code>oldestSeen=vip-silver</code> (earliest lower-priority job found by scanning <code>prioritized</code>), <code>delayedQueueWait &lt; 120ms</code>, and <code>alert=DEAD_MAN_SWITCH</code>.</td></tr>
    <tr><td>2. Graceful Shutdown &amp; Heartbeat Probe (8.2)</td><td>2.0</td><td>Atomic heartbeat probe reports <code>STALE_HEARTBEAT</code> during 450ms event-loop freeze; <code>SIGTERM</code> triggers <code>worker.close(false)</code> and finishes within grace period with <code>exitCode=0</code>, <code>sigkill=false</code>, <code>stalled=0</code>.</td></tr>
    <tr><td>3. Global Concurrency, Shared Sockets &amp; Slim RAM (8.3)</td><td>2.0</td><td><code>peakActive &lt;= 4</code> via <code>setGlobalConcurrency(4)</code>, <code>addedSockets &lt;= 4</code> via shared <code>IORedis</code>, <code>completedKept &lt;= 5</code>, and Job Hash <code>MEMORY USAGE &lt; 2048</code> bytes.</td></tr>
    <tr><td>4. Boot Guard &amp; <code>noeviction</code> Safety (8.3)</td><td>2.0</td><td><code>assertNoEvictionPolicy</code> throws <code>BOOT_BLOCKED</code> on <code>allkeys-lru</code>; on <code>noeviction</code> Redis, memory fill raises <code>OOM</code> with <code>evictedKeys=0</code> and <code>5/5</code> VIP jobs finish after <code>UNLINK</code>.</td></tr>
    <tr><td>5. Schema Evolution v1→v2 &amp; Contract Gate (8.4)</td><td>2.0</td><td>Upcaster handles all 4 v1 jobs + native v2; corrupt job stops at <code>attemptsMade=1</code> via <code>UnrecoverableError</code>; paginated 7-state + scheduler Contract Gate blocks before cleanup and opens only when zero v1 artifacts remain.</td></tr>
  </tbody>
</table>
<p><strong>Pass threshold:</strong> ≥ <strong>8.0 / 10.0</strong> (with all 5 checks passing genuinely — weakening assertions or hardcoding outputs scores 0 on that criterion).</p>

<h3>✅ Reference solution (read only after finishing)</h3>
<p>Below are the core operational building blocks from the complete runnable solution in <code>chay/job-8-5-lab/02-loi-giai-chuan.mjs</code>:</p>

<pre><code class="language-javascript">// chay/job-8-5-lab/02-loi-giai-chuan.mjs (core reusable production helpers)
import { MetricsTime, UnrecoverableError } from 'bullmq';

// 1. Boot Guard (Lesson 8.3): refuse to start unless Redis is strictly noeviction
async function assertNoEvictionPolicy(redisClient) {
  const info = await redisClient.info('memory');
  const policy = info.match(/maxmemory_policy:([^&#92;r&#92;n]+)/)?.[1]?.trim() ?? 'unknown';
  if (policy !== 'noeviction') {
    throw new Error(&#96;BOOT_BLOCKED: Redis maxmemory-policy="&#36;{policy}" (must be "noeviction")&#96;);
  }
  return policy;
}

// 2. Bilingual Upcaster + Strict Validator (Lesson 8.4)
function normalizePassPayload(raw) {
  if (!raw || typeof raw !== 'object') throw new UnrecoverableError('Payload is not a valid object');
  const version = raw.schemaVersion ?? 1;
  if (version === 2) {
    const email = raw.recipient?.email;
    if (typeof email !== 'string' || !email.includes('@')) throw new UnrecoverableError('Invalid v2 recipient.email');
    return { schemaVersion: 2, recipient: { email }, club: String(raw.club ?? 'unknown'), upcasted: false };
  }
  if (version === 1) {
    if (typeof raw.userEmail !== 'string' || !raw.userEmail.includes('@')) throw new UnrecoverableError('Invalid v1 userEmail');
    return { schemaVersion: 2, recipient: { email: raw.userEmail }, club: String(raw.club ?? 'unknown'), upcasted: true };
  }
  throw new UnrecoverableError(&#96;Unsupported schemaVersion=&#36;{version}&#96;);
}

// 3. Paginated 7-State + Scheduler Contract Gate (Lesson 8.4)
async function scanRemainingV1(queue, pageSize = 50) {
  const counts = await queue.getJobCounts(
    'waiting', 'prioritized', 'delayed', 'active', 'paused', 'waiting-children', 'failed',
  );
  const expectedJobs = Object.values(counts).reduce((a, b) =&gt; a + b, 0);
  const fetchers = [
    (s, e) =&gt; queue.getWaiting(s, e),
    (s, e) =&gt; queue.getPrioritized(s, e),
    (s, e) =&gt; queue.getDelayed(s, e),
    (s, e) =&gt; queue.getActive(s, e),
    (s, e) =&gt; queue.getJobs(['paused'], s, e, true),
    (s, e) =&gt; queue.getWaitingChildren(s, e),
    (s, e) =&gt; queue.getFailed(s, e),
  ];
  let totalScanned = 0, v1Jobs = 0;
  for (const fetcher of fetchers) {
    for (let start = 0; ; start += pageSize) {
      const batch = await fetcher(start, start + pageSize - 1);
      if (!batch.length) break;
      totalScanned += batch.length;
      for (const job of batch) if ((job.data?.schemaVersion ?? 1) &lt; 2) v1Jobs++;
      if (batch.length &lt; pageSize) break;
    }
  }
  const schedExpected = await queue.getJobSchedulersCount();
  let schedScanned = 0, v1Schedulers = 0;
  for (let start = 0; ; start += pageSize) {
    const scheds = await queue.getJobSchedulers(start, start + pageSize - 1);
    if (!scheds.length) break;
    schedScanned += scheds.length;
    for (const sc of scheds) if ((sc.template?.data?.schemaVersion ?? 1) &lt; 2) v1Schedulers++;
    if (scheds.length &lt; pageSize) break;
  }
  const readyToDropV1 =
    v1Jobs === 0 &amp;&amp; v1Schedulers === 0 &amp;&amp; totalScanned &gt;= expectedJobs &amp;&amp; schedScanned &gt;= schedExpected;
  return { v1Jobs, v1Schedulers, totalScanned, expectedJobs, schedScanned, schedExpected, readyToDropV1 };
}</code></pre>

<p>And the key wiring fixes in Checks 1–3 inside <code>chay/job-8-5-lab/02-loi-giai-chuan.mjs</code>:</p>
<pre><code class="language-javascript">// Check 1 fixes: min(timestamp) across FIFO waiting + scanned prioritized (NOT getPrioritized(0,0)!), Worker.metrics, true queueWait with opts.delay
async function findOldestQueuedJob(queue, pageSize = 100, maxPrioScan = 500) {
  const [oldestWait] = await queue.getWaiting(0, 0);
  let oldest = oldestWait ?? null;
  // Warning: prioritized is a sorted set ordered by priority first, then arrival order
  for (let start = 0; start &lt; maxPrioScan; start += pageSize) {
    const end = Math.min(start + pageSize - 1, maxPrioScan - 1);
    const batch = await queue.getPrioritized(start, end);
    if (!batch.length) break;
    for (const job of batch) if (!oldest || job.timestamp &lt; oldest.timestamp) oldest = job;
    if (batch.length &lt; end - start + 1) break;
  }
  return oldest;
}
const oldestJob = await findOldestQueuedJob(q1);
const w1 = new Worker('clubpulse-notify', processor, {
  connection: connMain, prefix, concurrency: 2,
  metrics: { maxDataPoints: MetricsTime.ONE_HOUR },
});
// In 'completed' event: Math.max(0, job.processedOn - (job.timestamp + (job.opts.delay || 0)))

// Check 2 fixes: atomic heartbeat file check + direct exec spawn (GRACEFUL=1) + 1500ms grace period
function checkHeartbeatFile(filePath, maxAgeMs = 250) {
  if (!fs.existsSync(filePath)) return { healthy: false, reason: 'NO_HEARTBEAT' };
  const age = Date.now() - JSON.parse(fs.readFileSync(filePath, 'utf8')).ts;
  return age &gt; maxAgeMs ? { healthy: false, reason: &#96;STALE_HEARTBEAT(&#36;{age}ms)&#96; } : { healthy: true, reason: &#96;OK(&#36;{age}ms)&#96; };
}

// Check 3 fixes: 1 shared IORedis + dynamic setGlobalConcurrency(4) + bounded retention
const sharedRedis = new Redis({ host: '127.0.0.1', port: PORT_MAIN, maxRetriesPerRequest: null });
const q3 = new Queue('clubpulse-scale', {
  connection: sharedRedis, prefix,
  streams: { events: { maxLen: 20 } },
  defaultJobOptions: { removeOnComplete: { count: 5 } },
});
await q3.setGlobalConcurrency(4);</code></pre>

<p>Run the reference solution and compare every single metric against the broken run:</p>
<pre><code class="language-bash">node chay/job-8-5-lab/02-loi-giai-chuan.mjs</code></pre>

<div class="out">=== CLUBPULSE OPS — LAB CHƯƠNG 8 (LỜI GIẢI CHUẨN) ===
[PASS] Check 1 — Monitoring, Metrics &amp; Dead-Man Switch (Bài 8.1): metricsCount=4 oldestSeen=vip-silver delayedQueueWait=75ms alert=DEAD_MAN_SWITCH
[PASS] Check 2 — Docker Graceful Shutdown &amp; Heartbeat Probe (Bài 8.2): blockedProbe=STALE_HEARTBEAT(362ms) sigkill=false exitCode=0 afterStop(done=2,wait=2) stalled=0
[PASS] Check 3 — Global Concurrency, Shared Sockets &amp; Slim RAM (Bài 8.3): peakActive=4 addedSockets=+4 completedKept=5 hashBytes=368
[PASS] Check 4 — Boot Guard &amp; noeviction Preservation (Bài 8.3): lruBlockedAtBoot=true policy=noeviction oomCaught=true evictedKeys=0 vipProcessed=5/5
[PASS] Check 5 — Zero-Downtime Schema v1-&gt;v2 &amp; Contract Gate (Bài 8.4): upcast=4 v2Native=1 corruptAttempts=1 gateBefore(v1Jobs=3,v1Sched=1,ready=false) gateAfter(ready=true)
TỔNG KẾT LỜI GIẢI: 5/5 PASS</div>

<p>Look at the concrete operational gains measured in that single run (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6): per-job Redis Hash size shrank from <code>21,360</code> bytes to <code>368</code> bytes (a <strong>58×</strong> reduction), peak parallel load dropped from <code>12</code> to <code>4</code> without restarting any worker, extra Redis sockets dropped from <code>+7</code> to <code>+4</code>, <code>stalled</code> events during deploy dropped from <code>1</code> to <code>0</code>, and VIP job survival under memory pressure jumped from <code>0/5</code> to <code>5/5</code>.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 5 · Deploy &amp; Schema Governance</span><span class="lz-v">Bilingual v1/v2 Upcaster, <code>UnrecoverableError</code> fast-fail, Rolling Handoff (<code>worker.close(false)</code>), and 7-state + Scheduler Contract Gate.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Observability &amp; Alerting</span><span class="lz-v"><code>Worker.metrics</code> + <code>exportPrometheusMetrics()</code>, <code>min(timestamp)</code> across FIFO <code>waiting</code> and scanned <code>prioritized</code>, true <code>opts.delay</code> wait, and Dead-Man's Switch heartbeats.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Container Lifecycle</span><span class="lz-v">Direct exec-form entrypoint (<code>CMD ["node", ...]</code> + <code>init: true</code>), <code>stop_grace_period &gt; maxJobDuration + 10s</code>, atomic heartbeat + Redis <code>PING</code> probe.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Scaling &amp; Backpressure</span><span class="lz-v">Dynamic <code>setGlobalConcurrency(N)</code> protecting downstream DB/SMTP pools, shared <code>IORedis</code> base client, slim payloads/returnvalues, bounded retention.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 1 · Redis Queue Foundation</span><span class="lz-v">Dedicated <code>redis-queue</code> isolated from cache, strict <code>maxmemory-policy noeviction</code> verified by boot guard, internal Docker network only.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — The "False Green Deploy" illusion.</strong> Passing unit tests and getting a green <code>docker build</code> proves zero things about production survival. Just like cuongthai.com's <code>18/08/2026</code> Alpine/musl incident (green build → 7 minutes of <code>502</code>), a worker image can build cleanly yet swallow <code>SIGTERM</code>, boot against an <code>allkeys-lru</code> Redis, or crash on yesterday's delayed v1 jobs. Always run an automated operational pre-flight (like Checks 1–5) before calling a worker production-ready.</p></div>

<h3>🚀 Stretch challenges (for going further)</h3>
<p>Make a copy of <code>chay/job-8-5-lab/02-loi-giai-chuan.mjs</code> and run these three live experiments:</p>
<ol>
  <li><strong>Prove <code>volatile-lru</code> also breaks BullMQ:</strong> Change <code>PORT_LRU</code> from <code>allkeys-lru</code> to <code>volatile-lru</code>, confirm <code>assertNoEvictionPolicy</code> still blocks it, then observe why BullMQ warns against <em>every</em> eviction policy (because <code>:lock</code> and <code>:limiter</code> carry TTLs).</li>
  <li><strong>Shrink <code>stop_grace_period</code> below job time even with <code>GRACEFUL=1</code>:</strong> In Check 2, keep <code>GRACEFUL: '1'</code> but lower the <code>SIGKILL</code> timer from <code>1500ms</code> to <code>150ms</code> (less than <code>360ms</code>). Watch how even a properly coded <code>worker.close(false)</code> still gets cut off by <code>SIGKILL</code> mid-job (leaving an orphaned job in <code>active</code>); once the recovery worker starts, observe whether <code>stalled</code> increments (which depends on <code>lockDuration</code>, <code>stalledInterval</code>, and whether the recovery worker runs its expired-lock sweep in time).</li>
  <li><strong>Compare <code>worker.pause()</code> vs <code>queue.pause()</code>:</strong> Add a second worker in Check 2 and pause only one worker with <code>worker.pause()</code> vs pausing the whole queue with <code>queue.pause()</code> — verify that <code>queue.pause()</code> freezes <em>every</em> worker across the cluster, which is almost never what you want during a rolling deploy.</li>
</ol>

<h3>🛠 Course project · Milestone 8 — Production Operations Pack</h3>
<p>Now apply all of Chapter 8 to the course-long project you registered in <a href="/courses/background-jobs/learn?lessonSlug=job-0-8-bat-dau-tai-day">Lesson 0.8</a> (continuing directly from <a href="/courses/background-jobs/learn?lessonSlug=job-7-5-lab">Milestone 7</a>). Here is what Milestone 8 upgrades for each suggested topic (self-chosen topics follow the same four requirements):</p>

<table>
  <thead><tr><th>Project topic</th><th>Milestone 7 baseline</th><th>Milestone 8 upgrade (what you add now)</th></tr></thead>
  <tbody>
    <tr><td><strong>LabFlow Notify</strong> (lab booking)</td><td>ADR-004 + Port &amp; Adapter + 100-job burst proof</td><td>Separate <code>worker-email</code> &amp; <code>worker-media</code> in <code>compose.prod.yaml</code>, <code>/metrics</code> + <code>/health/worker</code>, boot guard <code>noeviction</code>, <code>setGlobalConcurrency</code> for Mailpit/SMTP, and v1→v2 booking-reminder upcaster + Contract Gate.</td></tr>
    <tr><td><strong>ClinicRemind</strong> (clinic reminders)</td><td>ADR-004 + Port &amp; Adapter + burst proof</td><td>Dead-Man's Switch on daily appointment sweep, <code>stop_grace_period</code> covering SMS gateway timeout, <code>noeviction</code> boot guard, and bilingual v1→v2 patient-reminder schema upgrade.</td></tr>
    <tr><td><strong>ShopPulse</strong> (order &amp; invoice jobs)</td><td>ADR-004 + Port &amp; Adapter + burst proof</td><td>Cap invoice-PDF worker concurrency with <code>setGlobalConcurrency</code>, slim job payloads (order ID only, no line-item dump), atomic heartbeat probe, and rolling deploy without duplicate invoices.</td></tr>
    <tr><td><strong>CourseMail</strong> (LMS notifications)</td><td>ADR-004 + Port &amp; Adapter + burst proof</td><td><code>Worker.metrics</code> Prometheus scrape + oldest waiting across priority OTP vs bulk announcements, shared <code>IORedis</code> across replicas, and Contract Gate scanning scheduled cohort reminders.</td></tr>
    <tr><td><strong>DevDeploy Notifier</strong> (CI/CD hooks)</td><td>ADR-004 + Port &amp; Adapter + burst proof</td><td>Boot guard blocking <code>allkeys-lru</code>, Dead-Man's Switch on nightly disk-cleanup job, graceful webhook drain on deploy, and versioned webhook payload v1→v2 with <code>UnrecoverableError</code>.</td></tr>
  </tbody>
</table>

<h4>Required deliverables for Milestone 8</h4>
<ol>
  <li><strong>Production Compose file (<code>compose.prod.yaml</code>):</strong> Separate <code>api</code>, <code>worker-email</code> (and heavy worker if applicable), and dedicated <code>redis-queue</code> running with <code>--maxmemory-policy noeviction</code>, <code>init: true</code>, <code>stop_grace_period</code> &gt; longest job + 10s, non-root <code>USER node</code>, and zero host <code>ports:</code> on Redis or workers.</li>
  <li><strong>Boot Guard + Telemetry (<code>src/ops/</code>):</strong> Startup <code>assertNoEvictionPolicy()</code>, internal <code>/metrics</code> exporting <code>exportPrometheusMetrics()</code> + <code>oldest_waiting_seconds</code>, and <code>/health/worker</code> (or atomic tmpfs heartbeat file + Redis <code>PING</code>).</li>
  <li><strong>Operational Verification Script (<code>scripts/verify-milestone-8.mjs</code>):</strong> Automated live script proving the exact 4 gates printed by the sample below: (1) <strong>Boot Guard</strong> (blocking non-<code>noeviction</code> policies), (2) <strong>Telemetry</strong> (Prometheus <code>/metrics</code> + <code>/health/worker</code> heartbeat &amp; Redis <code>PING</code>), (3) <strong>Scaling Cap</strong> (<code>setGlobalConcurrency</code> + shared <code>IORedis</code>), and (4) <strong>Deploy &amp; Gate</strong> (graceful shutdown <code>worker.close(false)</code> with <code>stalled=0</code>, v1→v2 upcaster + <code>UnrecoverableError</code>, and 7-state + scheduler Contract Gate).</li>
  <li><strong>Operations Runbook (<code>docs/ops-runbook.md</code>):</strong> 1-page runbook covering 3 incidents (queue depth climbing, Redis memory &gt; 75%, stuck v1 Contract Gate) plus your exact deploy &amp; rollback steps.</li>
</ol>

<p>Illustrative <code>compose.prod.yaml</code> layout for the sample topic <strong>CourtSlot Notify</strong> (this YAML is illustrative and not executed on the authoring machine because Docker is not installed here; the live BullMQ/Redis/HTTP operational behavior is executed right below in <code>03-moc-du-an-8-mau.mjs</code>):</p>

<pre><code class="language-yaml"># compose.prod.yaml (illustrative — not executed in this environment; needs Docker Compose)
x-worker-base: &amp;worker-base
  image: ghcr.io/your-org/courtslot-notify:&#36;{GIT_SHA}
  user: "node" # Non-root user (also set USER node in Dockerfile)
  init: true
  restart: unless-stopped
  stop_grace_period: 30s # 30s = longest job 15s + 10s buffer + 5s margin
  depends_on:
    redis-queue:
      condition: service_healthy
  networks: [internal]

services:
  redis-queue:
    image: redis:8-alpine
    command: ["redis-server", "--maxmemory", "256mb", "--maxmemory-policy", "noeviction", "--appendonly", "yes"]
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 3s
      retries: 3
    networks: [internal] # Never publish 6379 to host 0.0.0.0

  worker-email:
    &lt;&lt;: *worker-base
    command: ["node", "dist/worker-email.js"] # Exec form: receives SIGTERM directly
    deploy:
      replicas: 2
    environment:
      REDIS_URL: redis://redis-queue:6379
      WORKER_CONCURRENCY: "4"
      GLOBAL_CONCURRENCY_CAP: "4"
    healthcheck:
      test: ["CMD", "node", "dist/ops/check-heartbeat.js"]
      interval: 15s
      timeout: 3s
      retries: 3

networks:
  internal:
    driver: bridge</code></pre>

<p>Now run the minimal working Milestone 8 verification script for <strong>CourtSlot Notify</strong> — <code>chay/job-8-5-lab/03-moc-du-an-8-mau.mjs</code> (ports <code>18608–18609</code>, live Redis 8.2.2 + BullMQ 5.81.6 + HTTP <code>/metrics</code> &amp; <code>/health/worker</code>):</p>

<pre><code class="language-javascript">// chay/job-8-5-lab/03-moc-du-an-8-mau.mjs (core excerpt — full runnable file in chay/job-8-5-lab/)
const policy = (await infoCli.info('memory')).match(/maxmemory_policy:([^&#92;r&#92;n]+)/)?.[1]?.trim();
if (policy !== 'noeviction') throw new Error(&#96;Wrong policy: &#36;{policy}&#96;);

await q.setGlobalConcurrency(4); // 2 workers x concurrency=4 capped cleanly at 4
// Worker enables metrics: { maxDataPoints: MetricsTime.ONE_HOUR } and runs normalizeCourtJob (v1/v2 + UnrecoverableError)
// Local HTTP server serves /health/worker (Redis PING + heartbeat age) and /metrics (exportPrometheusMetrics + oldest_waiting_seconds)
// Graceful drain: await wA.close(false); await wB.close(false); then verify 7-state remaining count === 0</code></pre>

<pre><code class="language-bash">node chay/job-8-5-lab/03-moc-du-an-8-mau.mjs</code></pre>

<div class="out">=== COURTSLOT NOTIFY — MỐC DỰ ÁN 8 (CHẠY THẬT) ===
[1. Boot Guard] maxmemory-policy=noeviction
[2. Telemetry] health=true(redis=PONG) metricsCompleted=10 hasProm=true
[3. Scaling Cap] workers=2 globalConcurrency=4 peakActive=4
[4. Deploy &amp; Gate] v1Upcast=4 v2Native=6 corruptAttempts=1 stalled=0 pendingRemaining=0
MỐC DỰ ÁN 8 MẪU: ĐẠT</div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">M0–M6</span><span class="lz-t">Core queue to Outbox &amp; Saga</span><span class="lz-d">Queue/Worker, retry/DLQ, idempotency, schedulers, flows, rate limits, and transactional outbox.</span></div>
  <div class="lz-step"><span class="lz-k">M7</span><span class="lz-t">Broker ADR &amp; Port/Adapter</span><span class="lz-d">Documented ADR-004, swappable narrow port (BullMQ/SQLite), and 100-job burst proof.</span></div>
  <div class="lz-step"><span class="lz-k">M8 · Now</span><span class="lz-t">Production Ops Pack</span><span class="lz-d"><code>compose.prod.yaml</code>, Prometheus <code>/metrics</code>, heartbeat healthcheck, <code>noeviction</code> guard, global cap, v1→v2 deploy + runbook.</span></div>
  <div class="lz-step"><span class="lz-k">M9 &amp; Ch.10</span><span class="lz-t">Test, Trace &amp; Capstone Drill</span><span class="lz-d">Integration testing, Correlation ID tracing, incident drills, and full Capstone defense.</span></div>
</div>

<div class="callout ok"><p><strong>🎯 Done when (Milestone 8):</strong></p><ul><li><code>compose.prod.yaml</code> separates <code>api</code>, workers, and <code>redis-queue</code> (<code>noeviction</code>, <code>user: "node"</code> / <code>USER node</code>, <code>init: true</code>, <code>stop_grace_period</code> &gt; longest job + 10s, no exposed Redis port).</li><li><code>verify-milestone-8.mjs</code> passes all 4 gates live: (1) <strong>Boot Guard</strong> (<code>noeviction</code>), (2) <strong>Telemetry</strong> (<code>/metrics</code> + <code>/health/worker</code>), (3) <strong>Scaling Cap</strong> (<code>setGlobalConcurrency</code>), and (4) <strong>Deploy &amp; Gate</strong> (zero-stalled graceful drain + v1→v2 upcaster/<code>UnrecoverableError</code> + Contract Gate).</li><li><code>docs/ops-runbook.md</code> documents your 3 incident playbooks and deploy/rollback order, committed and tagged as <code>milestone-8</code>.</li></ul></div>

<h3>🏢 How companies handle this in production</h3>
<ul>
  <li><strong>One immutable image, multiple commands:</strong> Teams build a single Docker image tagged by Git commit SHA (preventing drift like cuongthai.com's <code>23/09/2026</code> <code>HEAD</code> mismatch) and override only <code>command:</code> per Compose service (<code>api</code>, <code>worker-email</code>, <code>worker-media</code>).</li>
  <li><strong>Fail-fast boot guards + post-deploy smoke tests:</strong> Every worker refuses to start if <code>maxmemory-policy !== 'noeviction'</code> or required env vars are missing, and the deploy script checks <code>/health/worker</code> + <code>/metrics</code> before marking a rollout green.</li>
  <li><strong>Symptom-based alerts + Dead-Man's Switch:</strong> On-call engineers page on <em>oldest waiting age</em> (computed as <code>min(timestamp)</code> across FIFO <code>waiting</code> and a scan of <code>prioritized</code> — never just <code>getPrioritized(0, 0)</code>, which is sorted by priority and hides starved low-priority jobs), sustained failure rate, <code>stalled &gt; 0</code>, Redis memory &gt; 75%, and missing heartbeat keys for scheduled jobs — not noisy static <code>waiting &gt; 100</code> spikes.</li>
  <li><strong>Strict Expand–Migrate–Contract discipline:</strong> Workers always deploy <em>before</em> producers when introducing a new payload schema, and v1 parsing code is deleted in a separate PR only after an automated paginated Contract Gate confirms zero v1 jobs or schedulers remain.</li>
  <li><strong>Five-question PR review checklist for queue changes:</strong> (1) Is <code>job.data</code> compact IDs only? (2) Are <code>removeOnComplete</code>/<code>removeOnFail</code> bounded? (3) Does the handler stay idempotent if <code>SIGKILL</code> triggers a retry? (4) Does a schema change support both v1 and v2? (5) Does <code>stop_grace_period</code> exceed the worst-case job timeout?</li>
</ul>

<h3>🎯 What interviewers will ask</h3>
<ol>
  <li><strong>Intern / OJT:</strong> <em>"Why must BullMQ run on its own Redis with <code>maxmemory-policy noeviction</code> instead of sharing your app's LRU cache Redis?"</em><br><strong>Model answer:</strong> BullMQ stores each job across multiple linked keys (<code>:wait</code>, job hash, <code>:meta</code>, <code>:lock</code>). Under <code>allkeys-lru</code> or <code>volatile-lru</code>, Redis silently deletes queued jobs or active locks when RAM fills, causing silent data loss or duplicate execution without throwing an error to producers. With <code>noeviction</code>, Redis returns <code>OOM</code> loudly while preserving existing jobs.<br><strong>Follow-up "why?":</strong> <em>"Wait — if Redis hits 100% under <code>noeviction</code>, can workers still finish active jobs?"</em> (No — <code>moveToFinished</code> also writes to Redis, so you must alert at 70–75% RAM and free space before hitting 100%.)<br><strong>Common mistake:</strong> Claiming <code>volatile-lru</code> is safe because "jobs don't have TTLs" — forgetting BullMQ puts TTLs on <code>:lock</code> and <code>:limiter</code>.</li>
  <li><strong>Junior (1–2 years):</strong> <em>"We added <code>process.on('SIGTERM', () =&gt; worker.close())</code>, yet every Docker deploy still causes <code>stalled</code> jobs. What two Docker settings do you check first?"</em><br><strong>Model answer:</strong> First, check whether the container runs via a shell/npm wrapper (e.g., <code>CMD npm run worker</code>) that swallows <code>SIGTERM</code> instead of exec form <code>CMD ["node", "dist/worker.js"]</code> + <code>init: true</code>. Second, check <code>stop_grace_period</code> (Docker defaults to 10s): if a job takes 45s, Docker sends <code>SIGKILL</code> at 10s before <code>worker.close(false)</code> finishes.<br><strong>Follow-up "why?":</strong> <em>"Why is <code>pgrep node</code> a bad Docker healthcheck for a BullMQ worker?"</em> (Because a frozen event loop or dead Redis socket still leaves the <code>node</code> PID alive — you need an atomic heartbeat file + Redis <code>PING</code>.)<br><strong>Common mistake:</strong> Blaming BullMQ's <code>lockDuration</code> and lowering it to 2 seconds, which makes false stalls worse.</li>
  <li><strong>Mid-level (2–3 years):</strong> <em>"You need to rename <code>userEmail</code> to <code>recipient.email</code> in a live BullMQ queue that holds 24-hour delayed reminders and a Job Scheduler. Walk through your zero-downtime rollout."</em><br><strong>Model answer:</strong> Phase 1 (Expand): deploy Worker v1.5 with a bilingual upcaster supporting both v1 and v2 + <code>UnrecoverableError</code> for corrupt payloads. Phase 2 (Migrate): deploy Producer v2 and call <code>upsertJobScheduler</code> with the v2 template. Phase 3 (Contract): wait past the longest delay, run a paginated Contract Gate across all 7 non-completed states (<code>waiting</code>, <code>prioritized</code>, <code>delayed</code>, <code>active</code>, <code>paused</code>, <code>waiting-children</code>, <code>failed</code>) + <code>getJobSchedulers()</code>, and remove v1 code only when count is zero.<br><strong>Follow-up "why?":</strong> <em>"What if you have to roll back the API/worker right after Phase 2?"</em> (Never roll back to v1-only worker while v2 jobs exist in Redis — roll back to the bilingual v1.5 worker.)<br><strong>Common mistake:</strong> Checking only <code>getWaiting()</code> and forgetting <code>delayed</code> reminders or <code>Job Scheduler</code> templates still emitting v1.</li>
  <li><strong>Senior (3+ years):</strong> <em>"Your Prometheus dashboard shows <code>waiting=0</code> and <code>failed=0</code>, yet customers complain that VIP emails are delayed 15 minutes and nightly reports stopped running three days ago. How did monitoring miss both?"</em><br><strong>Model answer:</strong> First, VIP jobs using <code>priority</code> live in BullMQ's <code>prioritized</code> sorted set, not <code>waiting</code>, so polling only <code>getWaiting(0, 0)</code> hides them — and because <code>prioritized</code> is ordered by priority first (not arrival time), even <code>getPrioritized(0, 0)</code> only returns the highest-priority job and still hides starved lower-priority jobs; you must compute <code>min(timestamp)</code> across <code>getWaiting(0, 0)</code> and a scan of <code>getPrioritized()</code>. Second, a broken cron/scheduler produces zero jobs — so queue depth and error counters stay at <code>0</code>; you need a Dead-Man's Switch (a heartbeat key updated on every successful nightly run, alerted when age exceeds SLA). Third, verify <code>Worker.metrics</code> is enabled and latency separates true queueing wait (using <code>job.opts.delay</code>) from processing duration.<br><strong>Follow-up "why?":</strong> <em>"How do you prevent high-cardinality metric explosions when labeling BullMQ Prometheus metrics?"</em> (Only use bounded labels like <code>queue</code> and <code>job_name</code> — never put <code>jobId</code>, <code>userId</code>, or <code>orderId</code> in Prometheus labels.)<br><strong>Common mistake:</strong> Alerting only on <code>waiting &gt; 100</code>, relying on <code>getPrioritized(0, 0)</code> as if it were FIFO, or tracking mean duration instead of oldest age, p95/p99, and Dead-Man's Switch.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run <code>node chay/job-8-5-lab/01-khoi-dau-hong.mjs</code> and record all five failure diagnostics (especially <code>hashBytes</code>, <code>evictedKeys</code>, and <code>vipSurviving</code>).</li>
  <li>Copy <code>chay/job-8-5-lab/01-khoi-dau-hong.mjs</code> to a working copy (e.g., <code>01-my-fix.mjs</code>) and repair Checks 1–5 one by one without peeking at <code>02-loi-giai-chuan.mjs</code> until stuck.</li>
  <li>Compare your fixes against <code>node chay/job-8-5-lab/02-loi-giai-chuan.mjs</code> and verify all 5 checks report <code>PASS</code> (<code>5/5 PASS</code>).</li>
  <li>Run <code>node chay/job-8-5-lab/03-moc-du-an-8-mau.mjs</code>, then create <code>compose.prod.yaml</code>, <code>scripts/verify-milestone-8.mjs</code>, and <code>docs/ops-runbook.md</code> in your own course project repo and tag <code>milestone-8</code>.</li>
</ol>
<p><strong>Done when:</strong> your own repaired Lab 8 script prints <code>5/5 PASS</code> on live Redis 8 + BullMQ 5 (with <code>stalled=0</code>, <code>peakActive &lt;= 4</code>, <code>evictedKeys=0</code>, and <code>gateAfter(ready=true)</code>), and your project's Milestone 8 verification script exits with code <code>0</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Dead-Man's Switch</span><span class="v">An alert that fires when an expected periodic heartbeat does NOT arrive on time, catching silent scheduler failures.</span></div>
  <div class="kv"><span class="k">Atomic Heartbeat Probe</span><span class="v">Writing a timestamp after Redis <code>PING</code> via temp file + <code>fs.renameSync</code> so Docker detects frozen event loops without opening an HTTP port.</span></div>
  <div class="kv"><span class="k">Global Concurrency</span><span class="v">A queue-wide active-job ceiling stored in Redis (<code>setGlobalConcurrency</code>) shared across every worker replica dynamically.</span></div>
  <div class="kv"><span class="k">Boot Guard (<code>noeviction</code>)</span><span class="v">A startup check that refuses to boot workers if Redis <code>maxmemory-policy</code> is anything other than <code>noeviction</code>.</span></div>
  <div class="kv"><span class="k">Rolling Handoff</span><span class="v">Draining old workers gracefully via <code>worker.close(false)</code> while new workers pick up queued jobs with zero stalled retries.</span></div>
  <div class="kv"><span class="k">Bilingual Upcaster</span><span class="v">A normalization layer inside workers that upgrades older v1 job payloads into v2 format on the fly during Expand–Migrate–Contract.</span></div>
  <div class="kv"><span class="k">Contract Gate</span><span class="v">A paginated audit across all 7 non-completed BullMQ states plus <code>getJobSchedulers()</code> confirming zero v1 artifacts remain before deleting legacy code.</span></div>
  <div class="kv"><span class="k">UnrecoverableError</span><span class="v">A BullMQ 5 error class telling the worker to fail a malformed job immediately after 1 attempt instead of burning retry slots.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Production queue monitoring requires enabling <code>Worker.metrics</code>, computing oldest waiting as <code>min(timestamp)</code> across FIFO <code>getWaiting(0, 0)</code> and a scan of <code>getPrioritized()</code> (warning: <code>prioritized</code> is sorted by priority, not arrival time), subtracting <code>job.opts.delay</code> for true queue wait, and wiring a Dead-Man's Switch for scheduled jobs.</li>
  <li>Safe Docker workers use exec form (<code>CMD ["node", ...]</code> + <code>init: true</code>), set <code>stop_grace_period</code> longer than the longest job, drain with <code>worker.close(false)</code>, and prove liveness via atomic heartbeat + Redis <code>PING</code>.</li>
  <li>Scaling safely on a small VPS combines dynamic <code>setGlobalConcurrency(N)</code>, a shared <code>IORedis</code> base client, compact ID-only payloads/returnvalues, and bounded <code>removeOnComplete</code> / <code>streams.events.maxLen</code>.</li>
  <li>Never let BullMQ boot on <code>allkeys-lru</code> or <code>volatile-lru</code>: enforce <code>maxmemory-policy noeviction</code> at startup so memory pressure fails loudly instead of silently erasing VIP jobs.</li>
  <li>Zero-downtime job schema changes follow Expand–Migrate–Contract (Worker before Producer, v1/v2 upcaster + <code>UnrecoverableError</code>, and a 7-state + scheduler Contract Gate before dropping v1).</li>
  <li>Ready to test your instincts? Take the <a href="/courses/background-jobs/learn?lessonSlug=job-8-6-quiz">Chapter 8 Quiz (8.6)</a> next, then move into Chapter 9 (<a href="/courses/background-jobs/learn?lessonSlug=job-9-1-test">Lesson 9.1 — Testing jobs and workers</a>) to learn systematic async testing and tracing.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation</span><span class="lc-sub">Reference for Worker metrics, Prometheus export, global concurrency, job schedulers, and going-to-production checklists.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">taskforcesh/bullmq Source Code</span><span class="lc-sub">Inspect real BullMQ 5 implementation details for Worker.close(), lock renewal, eviction warnings, and Lua scripts.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Deep dive into maxmemory-policy noeviction, INFO memory/clients, MEMORY USAGE, and UNLINK non-blocking deletion.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙</span>
  <span class="lc-body"><span class="lc-title">Node.js API Documentation</span><span class="lc-sub">Official reference for POSIX signal events (SIGTERM/SIGINT), child_process.spawn, atomic fs.renameSync, and http servers.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Postmortem (Jan 31, 2017)</span><span class="lc-sub">Classic production postmortem demonstrating why silent scheduled-job failures and broken alert delivery demand Dead-Man's Switches.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.5 · Lab &amp; Mốc dự án cuối khoá 8</span>
<h2>Giải cứu ClubPulse Ops khỏi năm lỗi vận hành Chương 8 và hoàn thành Mốc dự án 8</h2>
<p class="lead">Code chạy ngon trên máy cá nhân vẫn có thể hỏng im lặng lúc 2 giờ sáng trên một VPS 6 GB RAM. Trong bài lab thực chiến này, bạn tự tay chẩn đoán và sửa năm lỗi vận hành thật trên BullMQ 5 + Redis 8 — gom trọn giám sát, tắt êm Docker, mở rộng kèm <code>noeviction</code>, và nâng cấp schema job không gián đoạn — rồi hoàn thiện Mốc dự án 8 cho dự án cuối khoá.</p>

<div class="callout ok"><p>↪ Đã học ở các bài trước trên web: cơ chế cứu job khi worker chết <code>SIGKILL</code>, chặn event loop và <code>removeOnComplete</code> căn bản ở <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-5-worker-chet-va-van-hanh">Node.js 13.5</a>; <code>maxmemory</code> và tám chính sách đẩy khoá Redis ở <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Redis 9.2</a>; PID 1 trong container, thứ tự khởi động và ghép dịch vụ Docker Compose ở <a href="/courses/docker/learn?lessonSlug=dk-1-3-vong-doi">Docker 1.3</a>, <a href="/courses/docker/learn?lessonSlug=dk-9-3-thu-tu-khoi-dong">Docker 9.3</a> và <a href="/courses/docker/learn?lessonSlug=dk-10-3-api-migration">Docker 10.3</a>; vì sao trung bình che giấu độ trễ đuôi ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability 4.2</a>; và kỹ thuật mở rộng–thu hẹp (Expand–Contract) cho lược đồ ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-5-2-mo-rong-thu-hep">Deploy VPS 5.2</a>. Bài lab này không giảng lại phần nền đó mà đẩy thẳng bạn vào một ca ứng cứu vận hành BullMQ 5 tổng hợp cả bốn bài Chương 8.</p></div>

<h3>1. Bối cảnh và đề bài: giải cứu ClubPulse Ops trước đêm hội tân sinh viên</h3>
<p>Hình dung bạn vừa vào đội backend sinh viên vận hành <strong>ClubPulse Ops</strong> — hệ thống việc chạy nền cho cổng sự kiện và bảng tin câu lạc bộ FPTU, chạy trên <strong>một VPS 6 GB RAM</strong> sau Cloudflare và Nginx, gồm API Node.js/Express, các worker BullMQ 5, PostgreSQL và Redis 8. Tối nay là Đêm hội tân sinh viên: hàng nghìn sinh viên nhận vé điện tử, các câu lạc bộ tải poster sự kiện lên hàng loạt, và bản tin câu lạc bộ tự gửi lúc nửa đêm. Lúc tổng duyệt trước giờ G, năm lỗi vận hành nổ ra cùng lúc.</p>
<p>Hãy hình dung vận hành hàng đợi trên production (môi trường chạy thật) giống như <strong>trực phòng điều khiển một trạm biến áp điện nhỏ</strong>:</p>
<ul>
  <li><strong>Đồng hồ phụ tải &amp; chuông báo im lặng (Bài 8.1)</strong>: đồng hồ công suất cho biết đường dây đang ùn ở đâu — còn chuông "người gác máy" (Dead-Man's Switch — cảnh báo mất nhịp sống) phải reo nếu máy phát chạy theo lịch không hề khởi động, dù trên bảng chẳng có đèn đỏ báo lỗi nào.</li>
  <li><strong>Tổ máy tách riêng &amp; cầu dao tắt có hẹn giờ (Bài 8.2)</strong>: mỗi container worker là một tổ máy độc lập có cảm biến nhịp tim (chứ không chỉ ngó xem vỏ máy còn đứng trong phòng hay không) và thời gian ân hạn đủ dài để hoàn thành chu kỳ đang quay trước khi cắt điện.</li>
  <li><strong>Cầu dao tổng &amp; kỷ luật phòng ắc-quy (Bài 8.3)</strong>: một trần tải toàn cục bảo vệ máy biến áp phía sau (bể kết nối SMTP/CSDL), đi chung đường dây để đỡ tốn ổ cắm kết nối, và quy tắc <code>noeviction</code> (cấm tự ý đẩy xoá dữ liệu) đảm bảo trạm không bao giờ vứt bỏ phiếu đóng điện quan trọng chỉ để lấy chỗ chứa tờ rơi.</li>
  <li><strong>Thay tuabin khi điện vẫn đang chạy (Bài 8.4)</strong>: bạn nâng cấp định dạng phiếu lệnh từ v1 lên v2 trong lúc lưới điện vẫn sáng — tuabin mới phải đọc được cả v1 lẫn v2, loại ngay phiếu lỗi cú pháp không thử lại vô ích, và chỉ tháo mạch v1 sau khi kiểm khắp trạm không còn sót một phiếu v1 nào.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Lỗi 1 · 8.1</span><span class="lz-t">Giám sát mù &amp; độ trễ giả</span><span class="lz-d"><code>Worker.metrics</code> tắt (<code>0</code> job), <code>getWaiting(0,0)</code> bỏ sót tập ưu tiên (và kể cả <code>getPrioritized(0,0)</code> chỉ trả job ưu tiên cao nhất chứ không phải job chờ lâu nhất), dùng <code>job.delay</code> làm sai độ trễ chờ, và thiếu Dead-Man's Switch bắt bản tin đêm chết im.</span></div>
  <div class="lz-step"><span class="lz-k">Lỗi 2 · 8.2</span><span class="lz-t">Deploy thô bạo &amp; probe ngây thơ</span><span class="lz-d">Wrapper nuốt <code>SIGTERM</code> cộng thời gian ân hạn quá ngắn dẫn tới <code>SIGKILL</code> và <code>stalled=1</code>, còn healthcheck chỉ kiểm PID vẫn báo khoẻ khi event loop đơ cứng.</span></div>
  <div class="lz-step"><span class="lz-k">Lỗi 3 · 8.3a</span><span class="lz-t">Scale mất phanh &amp; phình RAM</span><span class="lz-d">3 worker × <code>concurrency=4</code> vọt lên 12 luồng song song, không dùng chung kết nối Redis tốn thêm socket, và nhét payload/returnvalue 8 KB + quên dọn làm phình Hash.</span></div>
  <div class="lz-step"><span class="lz-k">Lỗi 4 · 8.3b</span><span class="lz-t">Bị xoá ngầm dưới allkeys-lru</span><span class="lz-d">Thiếu chốt kiểm lúc boot nên chạy bừa trên <code>allkeys-lru</code>; khi rác cache chạm trần 2 MB, Redis âm thầm đuổi sạch 5/5 job vé VIP mà producer không nhận lỗi nào.</span></div>
  <div class="lz-step"><span class="lz-k">Lỗi 5 · 8.4</span><span class="lz-t">Big-Bang v2 &amp; Contract Gate mù</span><span class="lz-d">Worker v2 làm vỡ mọi job v1 đang nằm trong hàng đợi, thử lại job hỏng 3 lần vô ích, còn cổng kiểm chỉ ngó <code>waiting</code> nên mở cờ sớm dù <code>delayed</code> và <code>Job Scheduler</code> vẫn đang đẻ v1.</span></div>
</div>

<div class="note-ct"><p><strong>Bài học từ sự cố thật:</strong> Trên chính <strong>cuongthai.com</strong> (1 VPS 6 GB RAM sau Cloudflare và Nginx), việc build ảnh Docker trực tiếp trên VPS từng bị hệ điều hành giết vì hết RAM (<code>exit 137</code>) và cache build phình tới <code>7,6 GB</code> trên đúng ổ đĩa chứa PostgreSQL; ngày <strong>18/08/2026</strong>, đĩa trống VPS tụt còn <code>1,8 GB</code> (<code>no space left on device</code>), và cũng trong ngày đó, dựng nhầm Dockerfile nền Alpine/musl cho engine Prisma bản glibc khiến build xanh, tráo xanh nhưng API chết <code>502</code> khoảng bảy phút. Ngày <strong>03/07/2026</strong> và <strong>06/07/2026</strong>, hai quy trình deploy đua nhau gây lỗi <code>500</code> lệch schema, <code>Exited (137)</code> và container mồ côi. Ngày <strong>10/10/2026</strong>, chạy dev/test bằng khoá production đổ <code>98</code> tệp rác lên R2 và gửi email thật tới địa chỉ giả. Ở quy mô ngành, báo cáo sự cố (postmortem) chính thức ngày <strong>10/02/2017</strong> của <strong>GitLab.com (31/01/2017)</strong> cho thấy việc sao lưu định kỳ (<code>pg_dump</code>) hỏng âm thầm do lệch phiên bản và email cảnh báo bị DMARC chặn mà không ai hay biết, còn bài viết kỹ thuật của <strong>Stripe (2017)</strong> chỉ rõ vì sao mọi lần thử lại sau sự cố đều buộc thao tác xử lý phải idempotent (chạy lại nhiều lần vẫn ra đúng một kết quả).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Góc nhìn kẻ xấu với hàng đợi trên production.</strong> Mỗi chỗ làm tắt khi vận hành là một kẽ hở an ninh: (1) phơi <code>/metrics</code> hoặc Bull Board ra Internet không qua xác thực vừa lộ cấu trúc hàng đợi, vừa khiến mỗi lượt scrape chạy nhiều lệnh Redis (<code>exportPrometheusMetrics</code> cùng truy vấn quét tập trạng thái), nên kẻ xấu gọi dồn dập sẽ làm Redis bận nghẽn (tốn tải xử lý phía máy chủ, không phải khuếch đại gói tin kiểu DNS); (2) mở cổng Redis <code>6379</code> ra <code>0.0.0.0</code> khiến tường lửa <code>ufw</code> bị Docker iptables đi vòng qua; (3) cho phép chuỗi lớn từ người dùng đi thẳng vào <code>job.data</code> giúp kẻ xấu làm đầy RAM Redis <code>noeviction</code> để khoá đứng hệ thống (Memory Exhaustion DoS); và (4) thiếu kiểm tra schema chặt + <code>UnrecoverableError</code> khiến kẻ xấu nhồi vài trăm payload lỗi để chiếm hết khe thử lại. <strong>Cách phòng:</strong> giữ Redis và <code>/metrics</code> hoàn toàn trong mạng nội bộ Docker, đặt Bull Board sau lớp mạng riêng/Zero-Trust + phân quyền RBAC, chỉ lưu mã ID gọn trong <code>job.data</code>, và kiểm dữ liệu chặt ngay đầu worker.</p></div>

<h3>2. Năm yêu cầu bắt buộc và cấu trúc chấm tự động</h3>
<div class="callout ok"><p><strong>Bản đồ ôn nhanh Chương 8:</strong> mở lại <a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Bài 8.1</a> (chỉ số, Prometheus, Bull Board, Dead-Man's Switch), <a href="/courses/background-jobs/learn?lessonSlug=job-8-2-docker">Bài 8.2</a> (worker trong Docker Compose, tắt êm, healthcheck nhịp tim), <a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Bài 8.3</a> (mở rộng, <code>setGlobalConcurrency</code>, bộ nhớ Redis, <code>noeviction</code>), và <a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Bài 8.4</a> (bàn giao cuốn chiếu, đổi schema job, Contract Gate) bất cứ khi nào cần đối chiếu.</p></div>

<p>Khác với bài tập mô phỏng nhiều broker, <strong>cả năm bài kiểm (Check 1–5) trong lab này đều chạy thật 100% trên BullMQ 5.81.6 + Redis 8.2.2 thật</strong> (qua <code>cong-cu/redis-tam.mjs</code> trên các cổng cục bộ <code>18601–18607</code>), tiến trình worker con Node.js thật và máy chủ HTTP <code>/metrics</code> cục bộ thật. Bản sửa của bạn phải đưa cả 5 mục từ <code>FAIL</code> lên <code>PASS</code>:</p>
<ol>
  <li><strong>Check 1 — Giám sát, Prometheus &amp; Dead-Man's Switch (Bài 8.1):</strong> Bật <code>metrics: { maxDataPoints: MetricsTime.ONE_HOUR }</code> trên Worker để <code>getMetrics('completed')</code> và <code>exportPrometheusMetrics()</code> ghi nhận số liệu thật; tìm job chờ lâu nhất bằng <code>min(timestamp)</code> trên <em>cả hai</em> tập <code>getWaiting(0, 0)</code> (FIFO) và quét tập <code>getPrioritized()</code> (cảnh báo: tập <code>prioritized</code> là sorted set xếp theo <code>priority</code> trước rồi mới theo thứ tự vào hàng, nên <code>getPrioritized(0, 0)</code> chỉ trả job ưu tiên cao nhất chứ không phải job chờ lâu nhất — job ưu tiên thấp vào sớm hơn là <code>vip-silver</code> sẽ giúp bắt lỗi này); tính đúng thời gian xếp hàng bằng <code>job.opts.delay || 0</code> (không dùng <code>job.delay</code>); và bắn cảnh báo <code>DEAD_MAN_SWITCH</code> khi khoá nhịp tim <code>clubpulse:hb:nightly-digest</code> bị thiếu hoặc quá hạn kể cả khi <code>waiting=0, failed=0</code>.</li>
  <li><strong>Check 2 — Tắt êm Docker &amp; Healthcheck không cổng HTTP (Bài 8.2):</strong> Khởi chạy thẳng <code>worker-proc.mjs</code> ở chế độ tắt êm (<code>GRACEFUL=1</code>, không nuốt <code>SIGTERM</code>) cùng khoảng ân hạn (<code>1500ms</code>) lớn hơn thời lượng job (<code>360ms</code>) để <code>SIGTERM</code> hoàn tất job đang chạy (<code>exitCode=0</code>, <code>sigkill=false</code>, <code>stalled=0</code>). Thay phép đo PID ngây thơ bằng hàm đọc tệp nhịp tim ghi nguyên tử (ngưỡng <code>250ms</code>) để bắt đúng <code>STALE_HEARTBEAT</code> khi job nặng CPU chặn event loop <code>450ms</code>.</li>
  <li><strong>Check 3 — Trần tải toàn cục, gom socket &amp; cắt phình RAM (Bài 8.3):</strong> Dùng chung một thực thể <code>IORedis</code> (<code>maxRetriesPerRequest: null</code>) cho Queue và 3 Worker để số kết nối Redis tăng thêm giữ ở mức <code>&lt;= 4</code>; gọi <code>await queue.setGlobalConcurrency(4)</code> để <code>peakActive &lt;= 4</code> dù đang có <code>3 × concurrency=4</code>; chỉ lưu ID/key gọn và trả về <code>returnvalue</code> ngắn; giới hạn lịch sử bằng <code>removeOnComplete: { count: 5 }</code> và <code>streams: { events: { maxLen: 20 } }</code> sao cho dung lượng mỗi Hash job xuống dưới <code>2048</code> byte.</li>
  <li><strong>Check 4 — Chốt kiểm lúc boot &amp; bảo toàn dữ liệu với <code>noeviction</code> (Bài 8.3):</strong> Viết hàm <code>assertNoEvictionPolicy(redis)</code> lúc khởi động để ném lỗi <code>BOOT_BLOCKED</code> ngay khi gặp <code>allkeys-lru</code> (hoặc bất kỳ chính sách nào khác <code>noeviction</code>). Chứng minh rằng trên Redis <code>noeviction</code> 2 MB, bơm rác cache sẽ trả lỗi <code>OOM</code> với <code>evicted_keys=0</code>, bảo toàn trọn vẹn <code>5/5</code> job VIP, và sau khi <code>UNLINK</code> dọn rác thì worker xử lý đủ <code>5/5</code> job VIP.</li>
  <li><strong>Check 5 — Nâng cấp schema v1→v2 không gián đoạn, <code>UnrecoverableError</code> &amp; Contract Gate (Bài 8.4):</strong> Viết bộ nâng cấp song ngữ <code>normalizePassPayload()</code> hiểu cả v1 (<code>userEmail</code>) lẫn v2 (<code>schemaVersion: 2, recipient.email</code>), ném <code>UnrecoverableError</code> (lỗi không thể phục hồi) khi payload sai cấu trúc để dừng ngay sau 1 lần thử (<code>corruptAttempts === 1</code>). Viết cổng chốt phân trang <code>scanRemainingV1(queue)</code> quét đủ <strong>7 tập trạng thái chưa hoàn tất</strong> (<code>waiting</code>, <code>prioritized</code>, <code>delayed</code>, <code>active</code>, <code>paused</code>, <code>waiting-children</code>, <code>failed</code>) cộng <code>getJobSchedulers()</code>, kiểm chứng cổng trả <code>readyToDropV1=false</code> khi còn sót job/scheduler v1 và chỉ trả <code>true</code> sau khi đã nâng cấp scheduler và dọn sạch v1.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bốn chi tiết ngầm của BullMQ 5 rất hay làm kỹ sư sập hố.</strong> (1) Khi một job hẹn trễ chuyển sang <code>active</code>, BullMQ đặt lại <code>job.delay</code> về <code>0</code> — luôn dùng <code>job.opts.delay</code> khi tính độ trễ xếp hàng. (2) Chính sách <code>volatile-lru</code> nguy hiểm chẳng kém <code>allkeys-lru</code> vì BullMQ có gắn hạn sống (TTL) lên các khoá <code>:lock</code>, <code>:limiter</code> và chống trùng — chỉ duy nhất <code>noeviction</code> là an toàn. (3) Gọi <code>upsertJobScheduler(id, { every: 60_000 }, ...)</code> đăng ký xong chỉ sinh lượt chạy đầu tiên (lúc này gọi <code>getDelayed()</code> chưa có job kế tiếp của scheduler); khi worker nhận chạy lượt đó, BullMQ mới tạo lượt <code>delayed</code> kế tiếp — nên sau lượt đầu, Contract Gate vẫn thấy cả mẫu scheduler v1 lẫn job <code>delayed</code> v1 vừa sinh. (4) Tuyệt đối không nới lỏng điều kiện kiểm tra hay điền cứng kết quả để lách qua bài chấm — bảng điểm trừ 0 điểm tiêu chí đó.</p></div>

<h3>3. Mã khởi đầu cố tình hỏng — chạy để tự thấy 5 lỗi</h3>
<p>Lưu ý trước khi gõ lại trên máy bạn: các kịch bản dùng Node 22+ dạng ESM (<code>.mjs</code>) và nạp <code>cong-cu/redis-tam.mjs</code> để tự bật <code>redis-server</code> tạm trên máy (cần có <code>redis-server</code> trong <code>PATH</code>; nếu bạn tự viết bản TypeScript <code>.ts</code> thì Node 22.18+ / 23.6+ chạy thẳng không cần cờ, bản Node 22 cũ hơn cần thêm <code>--experimental-strip-types</code>).</p>
<p>Trước tiên, xem tiến trình worker con dùng cho Check 2 tại <code>chay/job-8-5-lab/worker-proc.mjs</code>. Hãy chú ý cách nó ghi tệp nhịp tim nguyên tử (ghi tệp tạm rồi <code>fs.renameSync</code> sau khi <code>client.ping()</code>) và phản ứng với <code>SIGTERM</code> tuỳ theo hai biến môi trường <code>SWALLOW_TERM</code> và <code>GRACEFUL</code>:</p>

<pre><code class="language-javascript">// chay/job-8-5-lab/worker-proc.mjs (trích đoạn cốt lõi — tệp đầy đủ ở chay/job-8-5-lab/)
import fs from 'node:fs';
import { Worker } from 'bullmq';

const graceful = process.env.GRACEFUL === '1';
const swallowTerm = process.env.SWALLOW_TERM === '1';

const worker = new Worker(
  queueName,
  async (job) =&gt; {
    if (job.data?.blockLoopMs) {
      const end = Date.now() + Number(job.data.blockLoopMs);
      while (Date.now() &lt; end) {} // Cố ý chặn event loop để kiểm thử healthcheck
      return { ok: true, blocked: true };
    }
    console.log(&#96;WORKER_START job=&#36;{job.id}&#96;);
    await sleep(jobDurationMs);
    console.log(&#96;WORKER_DONE job=&#36;{job.id}&#96;);
    return { ok: true, jobId: job.id };
  },
  { connection, prefix, concurrency: 1, lockDuration: 600, stalledInterval: 250 },
);

async function writeHeartbeat() {
  const client = await worker.client;
  if ((await client.ping()) !== 'PONG') return;
  const tmp = &#96;&#36;{hbFile}.tmp.&#36;{process.pid}&#96;;
  fs.writeFileSync(tmp, JSON.stringify({ ts: Date.now(), pid: process.pid, redis: 'PONG' }));
  fs.renameSync(tmp, hbFile); // Đổi tên nguyên tử tránh probe đọc trúng JSON ghi dở
}

process.on('SIGTERM', async () =&gt; {
  if (swallowTerm) return; // Mô phỏng wrapper/PID 1 nuốt SIGTERM
  await worker.close(!graceful); // false = tắt êm, true = cắt ngang
  process.exit(0);
});</code></pre>

<p>Tiếp theo là năm đoạn mã cố tình hỏng trong <code>chay/job-8-5-lab/01-khoi-dau-hong.mjs</code> (trích phần lỗi cốt lõi; bạn mở tệp đầy đủ <code>chay/job-8-5-lab/01-khoi-dau-hong.mjs</code> để đọc và sửa):</p>

<pre><code class="language-javascript">// chay/job-8-5-lab/01-khoi-dau-hong.mjs (trích 5 chỗ hỏng trong Check 1–5)

// LỖI CHECK 1: bỏ sót tập prioritized (cũng lưu ý getPrioritized(0,0) xếp theo priority, không phải thời gian vào hàng!), quên Worker.metrics, dùng job.delay, thiếu Dead-Man's Switch
const [oldestOnlyWaiting] = await q1.getWaiting(0, 0);
const w1 = new Worker('clubpulse-notify', async () =&gt; ({ sent: true }), {
  connection: connMain, prefix, concurrency: 2, // Thiếu metrics: { maxDataPoints }
});
w1.on('completed', (job) =&gt; {
  if (job.name === 'delayed-remind') {
    const wrongWait = job.processedOn - (job.timestamp + (job.delay || 0)); // LỖI: job.delay = 0!
    queueWaits.push(wrongWait);
  }
});
const alertState = counts1.waiting &gt; 50 || counts1.failed &gt; 5 ? 'FIRING' : 'OK'; // LỖI: bỏ qua nhịp tim cron

// LỖI CHECK 2: probe ngây thơ kill -0 + SWALLOW_TERM=1 + ân hạn quá ngắn (120ms &lt; 360ms) -&gt; SIGKILL + stalled=1
const child = spawn(process.execPath, [WORKER_SCRIPT], {
  env: { ...process.env, JOB_DURATION_MS: '360', GRACEFUL: '0', SWALLOW_TERM: '1' },
});
process.kill(child.pid, 0); // LỖI: PID vẫn còn sống ngay cả khi event loop đang đơ cứng!

// LỖI CHECK 3: 3 worker x concurrency=4 không có trần toàn cục, mở socket riêng, nhét blob 8 KB
for (let i = 0; i &lt; 3; i++) {
  new Worker('clubpulse-scale', async (job) =&gt; {
    await sleep(55);
    return { ok: true, id: job.data.id, echoBlob: fatBlob }; // LỖI: làm phình Hash + Stream :events
  }, { connection: { host: '127.0.0.1', port: PORT_MAIN, maxRetriesPerRequest: null }, prefix, concurrency: 4 });
}

// LỖI CHECK 4: hàm kiểm boot rỗng cho BullMQ chạy thẳng trên allkeys-lru -&gt; mất sạch 5/5 job VIP
async function brokenBootCheck() { return { blocked: false }; }

// LỖI CHECK 5: Worker v2 Big-Bang + Contract Gate chỉ đọc getWaiting(0, 10)
const w5 = new Worker('clubpulse-deploy', async (job) =&gt; {
  const email = job.data.recipient.email; // LỖI: vỡ mọi job v1 và thử lại job hỏng 3 lần!
  return { deliveredTo: email };
}, { connection: connMain, prefix, concurrency: 2 });
const waitingOnly = await q5.getWaiting(0, 10); // LỖI: bỏ sót delayed v1 và Job Scheduler v1!</code></pre>

<p>Chạy tệp khởi đầu từ thư mục gốc của dự án:</p>
<pre><code class="language-bash">node chay/job-8-5-lab/01-khoi-dau-hong.mjs</code></pre>

<div class="out">=== CLUBPULSE OPS — LAB CHƯƠNG 8 (MÃ KHỞI ĐẦU HỎNG) ===
[FAIL] Check 1 — Monitoring, Metrics &amp; Dead-Man Switch (Bài 8.1): metricsCount=0 oldestSeen=std-ticket delayedQueueWait=275ms alert=OK
[FAIL] Check 2 — Docker Graceful Shutdown &amp; Heartbeat Probe (Bài 8.2): blockedProbeHealthy=true sigkill=true exitCode=null stalled=1
[FAIL] Check 3 — Global Concurrency, Shared Sockets &amp; Slim RAM (Bài 8.3): peakActive=12 addedSockets=+7 completedKept=16 hashBytes=21360
IMPORTANT! Eviction policy is allkeys-lru. It should be "noeviction"
[FAIL] Check 4 — Boot Guard &amp; noeviction Preservation (Bài 8.3): lruBlockedAtBoot=false oomCaught=false evictedKeys=168 vipSurviving=0/5
[FAIL] Check 5 — Zero-Downtime Schema v1-&gt;v2 &amp; Contract Gate (Bài 8.4): completed=1 failed=4 corruptAttempts=3 gateSaysReadyWhileV1Left=true
TỔNG KẾT KHỞI ĐẦU: 0/5 PASS</div>

<p>Hãy đọc kỹ từng con số từ lần chạy thật này (đo trên máy soạn macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — số mili-giây trên máy bạn sẽ xê dịch nhẹ): chính BullMQ đã in dòng cảnh báo <code>IMPORTANT! Eviction policy is allkeys-lru. It should be "noeviction"</code>, nhưng ứng dụng vẫn tiếp tục chạy và mất trắng <strong>5/5 job VIP</strong> (<code>evictedKeys=168</code>) mà producer chẳng hay biết! Đồng thời mỗi Hash job phình tới <code>21.360</code> byte, <code>delayedQueueWait</code> nhảy ảo lên <code>275ms</code>, và cổng kiểm mù ở Check 5 bật đèn xanh xoá mã v1 ngay khi <code>delayed</code> cùng <code>Job Scheduler</code> vẫn đang đẻ ra job v1.</p>

<h3>4. Gợi ý 3 bậc — chỉ đọc từng bậc khi thật sự kẹt</h3>
<p>Bạn hãy tự sửa tệp <code>01-khoi-dau-hong.mjs</code> trước. Chỉ đọc xuống bậc tiếp theo khi thật sự bí:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 1 — Hướng nghĩ kiến trúc (đang thiếu mảnh ghép nào)</div><div class="lz-nsub">Check 1: bật thu thập metric trên Worker, tính <code>min(timestamp)</code> trên cả tập <code>waiting</code> (FIFO) lẫn lượt quét tập <code>prioritized</code> (nhớ rằng <code>prioritized</code> xếp theo priority chứ không theo thời gian vào hàng), trừ đi độ trễ hẹn gốc, và kiểm khoá nhịp tim cron trong Redis. Check 2: bỏ chế độ nuốt <code>SIGTERM</code>, cho thời gian ân hạn lớn hơn thời lượng job để tắt êm, và đọc tuổi tệp nhịp tim thay vì kiểm PID. Check 3: dùng chung một client Redis, đặt trần tải toàn cục, rút gọn dữ liệu vào/ra, và giới hạn số bản lưu hoàn tất/sự kiện. Check 4: chặn ngay lúc boot nếu chính sách khác <code>noeviction</code>, rồi kiểm chứng <code>OOM</code> + dọn rác hồi phục. Check 5: viết lớp dịch ngược v1/v2, ngắt ngay job hỏng bằng lỗi không thử lại, và quét đủ 7 tập trạng thái + bộ lập lịch trước khi bỏ mã v1.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 2 — Đúng tên API BullMQ 5 &amp; Redis cần gọi</div><div class="lz-nsub">Check 1: <code>metrics: { maxDataPoints: MetricsTime.ONE_HOUR }</code>, kết hợp <code>q1.getWaiting(0, 0)</code> (FIFO) với quét toàn bộ hoặc một trang đủ lớn của <code>q1.getPrioritized(start, end)</code> để lấy <code>min(timestamp)</code> — cảnh báo: <code>getPrioritized(0, 0)</code> xếp theo độ ưu tiên nên chỉ trả <code>vip-ticket</code> mà bỏ sót <code>vip-silver</code> vào sớm hơn; <code>job.processedOn - (job.timestamp + (job.opts.delay || 0))</code>; <code>cli.get('clubpulse:hb:nightly-digest')</code>. Check 2: <code>GRACEFUL: '1'</code>, <code>SWALLOW_TERM: '0'</code>, hẹn giờ <code>SIGKILL</code> <code>1500</code>ms, đọc JSON từ <code>hbFile</code> và báo hỏng nếu <code>Date.now() - data.ts &gt; 250</code>. Check 3: tạo <code>new Redis({ host, port, maxRetriesPerRequest: null })</code> truyền chung cho Queue + 3 Worker, gọi <code>await q3.setGlobalConcurrency(4)</code>, đặt <code>removeOnComplete: { count: 5 }</code>, <code>streams: { events: { maxLen: 20 } }</code>. Check 4: tách <code>maxmemory_policy:</code> từ <code>redis.info('memory')</code>, rồi gọi <code>cliNoEvict.unlink(...junkKeys)</code> sau khi bắt <code>OOM</code>. Check 5: <code>throw new UnrecoverableError(...)</code>, <code>queue.getJobCounts(...)</code>, <code>queue.getJobs(['paused'], s, e, true)</code>, <code>queue.getJobSchedulers(s, e)</code>, <code>queue.getJobSchedulersCount()</code>, và <code>delayedV1.promote()</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 3 — Ba tiểu tiết tinh tế ngay trước khi mở lời giải</div><div class="lz-nsub">(a) Ở Check 3, bắt buộc đặt <code>maxRetriesPerRequest: null</code> trên thực thể <code>IORedis</code> <em>dùng chung</em> vì Worker dùng lại kết nối đó cho lệnh thường và chỉ mở thêm 1 kết nối chặn mỗi worker (<code>1 dùng chung + 3 blocking = +4 socket</code>). (b) Ở Check 4, phải kiểm trên <em>hai</em> Redis riêng: chứng minh <code>assertNoEvictionPolicy</code> chặn đứng <code>PORT_LRU</code>, rồi mới diễn tập bảo toàn VIP + <code>UNLINK</code> trên <code>PORT_NOEVICT</code>. (c) Ở Check 5, nhớ rằng <code>upsertJobScheduler('weekly-club-digest', { every: 60_000 }, ...)</code> đăng ký xong chỉ sinh lượt đầu tiên; khi worker nhận lượt đó, BullMQ mới tạo lượt <code>delayed</code> v1 kế tiếp (nên lần quét Gate 1 vẫn thấy cả mẫu scheduler v1 lẫn job delayed v1 này). Tổng cộng có 4 job v1 được nâng cấp (waiting + prioritized + lượt đầu của scheduler + <code>delayedV1</code> đã promote), gọi lại <code>upsertJobScheduler</code> sẽ nâng lượt delayed kế tiếp sang v2, và phải gỡ job hỏng <code>corrupt-1</code> sau khi đã điều tra thì lần quét Gate thứ hai mới ra <code>readyToDropV1=true</code>.</div></div></div>
</div>

<h3>5. Bảng tiêu chí chấm điểm (Rubric — tổng 10 điểm)</h3>
<table>
  <thead><tr><th>Tiêu chí</th><th>Điểm tối đa</th><th>Cách kiểm chứng (chấm tự động + soát mã)</th></tr></thead>
  <tbody>
    <tr><td>1. Giám sát, Prometheus &amp; Dead-Man's Switch (8.1)</td><td>2,0</td><td><code>metricsCount &gt;= 4</code>, <code>/metrics</code> trả về <code>bullmq_job_count</code> + <code>clubpulse_oldest_waiting_seconds</code>, <code>oldestSeen=vip-silver</code> (job ưu tiên thấp vào sớm hơn tìm thấy nhờ quét <code>prioritized</code>), <code>delayedQueueWait &lt; 120ms</code>, và <code>alert=DEAD_MAN_SWITCH</code>.</td></tr>
    <tr><td>2. Tắt êm Docker &amp; Healthcheck nhịp tim (8.2)</td><td>2,0</td><td>Hàm đọc nhịp tim báo <code>STALE_HEARTBEAT</code> khi event loop bị chặn 450ms; <code>SIGTERM</code> gọi <code>worker.close(false)</code> thoát sạch trong thời gian ân hạn với <code>exitCode=0</code>, <code>sigkill=false</code>, <code>stalled=0</code>.</td></tr>
    <tr><td>3. Trần toàn cục, gom socket &amp; gọn RAM (8.3)</td><td>2,0</td><td><code>peakActive &lt;= 4</code> qua <code>setGlobalConcurrency(4)</code>, <code>addedSockets &lt;= 4</code> nhờ dùng chung <code>IORedis</code>, <code>completedKept &lt;= 5</code>, và <code>MEMORY USAGE</code> của Hash job &lt; <code>2048</code> byte.</td></tr>
    <tr><td>4. Chốt boot &amp; bảo toàn <code>noeviction</code> (8.3)</td><td>2,0</td><td><code>assertNoEvictionPolicy</code> ném <code>BOOT_BLOCKED</code> trên <code>allkeys-lru</code>; trên Redis <code>noeviction</code>, bơm đầy RAM ném <code>OOM</code> với <code>evictedKeys=0</code> và <code>5/5</code> job VIP chạy xong sau khi <code>UNLINK</code>.</td></tr>
    <tr><td>5. Tiến hoá schema v1→v2 &amp; Contract Gate (8.4)</td><td>2,0</td><td>Upcaster chạy trọn 4 job v1 + v2 mới; job hỏng dừng ở <code>attemptsMade=1</code> nhờ <code>UnrecoverableError</code>; Contract Gate phân trang 7 trạng thái + scheduler chặn trước khi dọn và chỉ mở khi v1 về 0.</td></tr>
  </tbody>
</table>
<p><strong>Ngưỡng đạt:</strong> ≥ <strong>8,0 / 10,0 điểm</strong> (cả 5 bài kiểm phải xanh thật — tự ý làm yếu phép kiểm hoặc điền cứng kết quả bị 0 điểm tiêu chí đó).</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Dưới đây là các khối hàm vận hành cốt lõi trích từ tệp lời giải chạy trọn vẹn <code>chay/job-8-5-lab/02-loi-giai-chuan.mjs</code>:</p>

<pre><code class="language-javascript">// chay/job-8-5-lab/02-loi-giai-chuan.mjs (các hàm vận hành tái sử dụng được)
import { MetricsTime, UnrecoverableError } from 'bullmq';

// 1. Chốt kiểm lúc boot (Bài 8.3): từ chối khởi động nếu Redis không đặt noeviction
async function assertNoEvictionPolicy(redisClient) {
  const info = await redisClient.info('memory');
  const policy = info.match(/maxmemory_policy:([^&#92;r&#92;n]+)/)?.[1]?.trim() ?? 'unknown';
  if (policy !== 'noeviction') {
    throw new Error(&#96;BOOT_BLOCKED: Redis maxmemory-policy="&#36;{policy}" (bắt buộc "noeviction")&#96;);
  }
  return policy;
}

// 2. Bộ nâng cấp song ngữ v1 -&gt; v2 + kiểm tra chặt (Bài 8.4)
function normalizePassPayload(raw) {
  if (!raw || typeof raw !== 'object') throw new UnrecoverableError('Payload không phải object hợp lệ');
  const version = raw.schemaVersion ?? 1;
  if (version === 2) {
    const email = raw.recipient?.email;
    if (typeof email !== 'string' || !email.includes('@')) throw new UnrecoverableError('Payload v2 thiếu recipient.email hợp lệ');
    return { schemaVersion: 2, recipient: { email }, club: String(raw.club ?? 'unknown'), upcasted: false };
  }
  if (version === 1) {
    if (typeof raw.userEmail !== 'string' || !raw.userEmail.includes('@')) throw new UnrecoverableError('Payload v1 thiếu userEmail hợp lệ');
    return { schemaVersion: 2, recipient: { email: raw.userEmail }, club: String(raw.club ?? 'unknown'), upcasted: true };
  }
  throw new UnrecoverableError(&#96;Không hỗ trợ schemaVersion=&#36;{version}&#96;);
}

// 3. Contract Gate phân trang quét đủ 7 trạng thái + Job Schedulers (Bài 8.4)
async function scanRemainingV1(queue, pageSize = 50) {
  const counts = await queue.getJobCounts(
    'waiting', 'prioritized', 'delayed', 'active', 'paused', 'waiting-children', 'failed',
  );
  const expectedJobs = Object.values(counts).reduce((a, b) =&gt; a + b, 0);
  const fetchers = [
    (s, e) =&gt; queue.getWaiting(s, e),
    (s, e) =&gt; queue.getPrioritized(s, e),
    (s, e) =&gt; queue.getDelayed(s, e),
    (s, e) =&gt; queue.getActive(s, e),
    (s, e) =&gt; queue.getJobs(['paused'], s, e, true),
    (s, e) =&gt; queue.getWaitingChildren(s, e),
    (s, e) =&gt; queue.getFailed(s, e),
  ];
  let totalScanned = 0, v1Jobs = 0;
  for (const fetcher of fetchers) {
    for (let start = 0; ; start += pageSize) {
      const batch = await fetcher(start, start + pageSize - 1);
      if (!batch.length) break;
      totalScanned += batch.length;
      for (const job of batch) if ((job.data?.schemaVersion ?? 1) &lt; 2) v1Jobs++;
      if (batch.length &lt; pageSize) break;
    }
  }
  const schedExpected = await queue.getJobSchedulersCount();
  let schedScanned = 0, v1Schedulers = 0;
  for (let start = 0; ; start += pageSize) {
    const scheds = await queue.getJobSchedulers(start, start + pageSize - 1);
    if (!scheds.length) break;
    schedScanned += scheds.length;
    for (const sc of scheds) if ((sc.template?.data?.schemaVersion ?? 1) &lt; 2) v1Schedulers++;
    if (scheds.length &lt; pageSize) break;
  }
  const readyToDropV1 =
    v1Jobs === 0 &amp;&amp; v1Schedulers === 0 &amp;&amp; totalScanned &gt;= expectedJobs &amp;&amp; schedScanned &gt;= schedExpected;
  return { v1Jobs, v1Schedulers, totalScanned, expectedJobs, schedScanned, schedExpected, readyToDropV1 };
}</code></pre>

<p>Và các điểm đấu nối then chốt trong Check 1–3 của <code>chay/job-8-5-lab/02-loi-giai-chuan.mjs</code>:</p>
<pre><code class="language-javascript">// Sửa Check 1: tính min(timestamp) trên cả waiting (FIFO) lẫn lượt quét prioritized (KHÔNG chỉ getPrioritized(0,0)!), bật Worker.metrics, tính queueWait theo opts.delay
async function findOldestQueuedJob(queue, pageSize = 100, maxPrioScan = 500) {
  const [oldestWait] = await queue.getWaiting(0, 0);
  let oldest = oldestWait ?? null;
  // Cảnh báo: prioritized là sorted set xếp theo priority trước rồi mới theo thứ tự vào hàng
  for (let start = 0; start &lt; maxPrioScan; start += pageSize) {
    const end = Math.min(start + pageSize - 1, maxPrioScan - 1);
    const batch = await queue.getPrioritized(start, end);
    if (!batch.length) break;
    for (const job of batch) if (!oldest || job.timestamp &lt; oldest.timestamp) oldest = job;
    if (batch.length &lt; end - start + 1) break;
  }
  return oldest;
}
const oldestJob = await findOldestQueuedJob(q1);
const w1 = new Worker('clubpulse-notify', processor, {
  connection: connMain, prefix, concurrency: 2,
  metrics: { maxDataPoints: MetricsTime.ONE_HOUR },
});
// Trong sự kiện 'completed': Math.max(0, job.processedOn - (job.timestamp + (job.opts.delay || 0)))

// Sửa Check 2: đọc tệp nhịp tim nguyên tử + gọi trực tiếp node (GRACEFUL=1) + ân hạn 1500ms
function checkHeartbeatFile(filePath, maxAgeMs = 250) {
  if (!fs.existsSync(filePath)) return { healthy: false, reason: 'NO_HEARTBEAT' };
  const age = Date.now() - JSON.parse(fs.readFileSync(filePath, 'utf8')).ts;
  return age &gt; maxAgeMs ? { healthy: false, reason: &#96;STALE_HEARTBEAT(&#36;{age}ms)&#96; } : { healthy: true, reason: &#96;OK(&#36;{age}ms)&#96; };
}

// Sửa Check 3: 1 IORedis dùng chung + setGlobalConcurrency(4) động + giới hạn lưu trữ
const sharedRedis = new Redis({ host: '127.0.0.1', port: PORT_MAIN, maxRetriesPerRequest: null });
const q3 = new Queue('clubpulse-scale', {
  connection: sharedRedis, prefix,
  streams: { events: { maxLen: 20 } },
  defaultJobOptions: { removeOnComplete: { count: 5 } },
});
await q3.setGlobalConcurrency(4);</code></pre>

<p>Chạy lời giải chuẩn và đối chiếu từng chỉ số với lần chạy hỏng phía trên:</p>
<pre><code class="language-bash">node chay/job-8-5-lab/02-loi-giai-chuan.mjs</code></pre>

<div class="out">=== CLUBPULSE OPS — LAB CHƯƠNG 8 (LỜI GIẢI CHUẨN) ===
[PASS] Check 1 — Monitoring, Metrics &amp; Dead-Man Switch (Bài 8.1): metricsCount=4 oldestSeen=vip-silver delayedQueueWait=75ms alert=DEAD_MAN_SWITCH
[PASS] Check 2 — Docker Graceful Shutdown &amp; Heartbeat Probe (Bài 8.2): blockedProbe=STALE_HEARTBEAT(362ms) sigkill=false exitCode=0 afterStop(done=2,wait=2) stalled=0
[PASS] Check 3 — Global Concurrency, Shared Sockets &amp; Slim RAM (Bài 8.3): peakActive=4 addedSockets=+4 completedKept=5 hashBytes=368
[PASS] Check 4 — Boot Guard &amp; noeviction Preservation (Bài 8.3): lruBlockedAtBoot=true policy=noeviction oomCaught=true evictedKeys=0 vipProcessed=5/5
[PASS] Check 5 — Zero-Downtime Schema v1-&gt;v2 &amp; Contract Gate (Bài 8.4): upcast=4 v2Native=1 corruptAttempts=1 gateBefore(v1Jobs=3,v1Sched=1,ready=false) gateAfter(ready=true)
TỔNG KẾT LỜI GIẢI: 5/5 PASS</div>

<p>Nhìn sự khác biệt đo thật từ một lần chạy (trên máy soạn macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6): kích thước Hash của một job trong Redis giảm từ <code>21.360</code> byte xuống <code>368</code> byte (gọn hơn <strong>58 lần</strong>), số tác vụ chạy song song tối đa hạ từ <code>12</code> về đúng <code>4</code> mà không cần khởi động lại worker, số kết nối Redis tăng thêm giảm từ <code>+7</code> xuống <code>+4</code>, số lần <code>stalled</code> khi deploy về đúng <code>0</code>, và tỉ lệ sống sót của job VIP khi chạm trần bộ nhớ tăng từ <code>0/5</code> lên <code>5/5</code>.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 5 · Deploy &amp; Quản trị Schema</span><span class="lz-v">Upcaster song ngữ v1/v2, ngắt nhanh bằng <code>UnrecoverableError</code>, bàn giao cuốn chiếu (<code>worker.close(false)</code>), và Contract Gate 7 trạng thái + Scheduler.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Quan sát &amp; Cảnh báo</span><span class="lz-v"><code>Worker.metrics</code> + <code>exportPrometheusMetrics()</code>, <code>min(timestamp)</code> trên <code>waiting</code> (FIFO) và lượt quét <code>prioritized</code>, độ trễ thật trừ <code>opts.delay</code>, và nhịp tim Dead-Man's Switch.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Vòng đời Container</span><span class="lz-v">Entrypoint dạng exec trực tiếp (<code>CMD ["node", ...]</code> + <code>init: true</code>), <code>stop_grace_period &gt; maxJobDuration + 10s</code>, healthcheck tệp nhịp tim nguyên tử + Redis <code>PING</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Mở rộng &amp; Giảm áp</span><span class="lz-v"><code>setGlobalConcurrency(N)</code> động bảo vệ bể DB/SMTP, gom 1 client <code>IORedis</code> gốc, payload/returnvalue tinh gọn, giới hạn lưu trữ.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Nền Redis cho Hàng đợi</span><span class="lz-v"><code>redis-queue</code> tách hẳn khỏi cache, chốt cứng <code>maxmemory-policy noeviction</code> kiểm ngay lúc boot, chỉ nằm trong mạng nội bộ Docker.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ảo giác "Deploy xanh giả" (False Green Deploy).</strong> Chạy test đơn vị xanh và <code>docker build</code> xanh hoàn toàn không chứng minh được worker sẽ sống sót trên production. Y hệt sự cố ngày <code>18/08/2026</code> của <code>cuongthai.com</code> (dựng ảnh xanh → <code>502</code> suốt bảy phút vì lệch glibc/musl), một ảnh worker vẫn có thể build đẹp nhưng lại nuốt <code>SIGTERM</code>, chạy bừa trên Redis <code>allkeys-lru</code>, hoặc vỡ ngay khi gặp job v1 hẹn từ hôm qua. Hãy luôn chạy một kịch bản kiểm vận hành tự động (như Check 1–5) trước khi gọi hệ thống là sẵn sàng lên thật.</p></div>

<h3>🚀 Thử thách thêm (cho người muốn đào sâu)</h3>
<p>Tạo bản sao của <code>chay/job-8-5-lab/02-loi-giai-chuan.mjs</code> và tự thực hiện ba thí nghiệm chạy thật sau:</p>
<ol>
  <li><strong>Chứng minh <code>volatile-lru</code> cũng bị chặn:</strong> Đổi <code>PORT_LRU</code> từ <code>allkeys-lru</code> sang <code>volatile-lru</code>, kiểm chứng <code>assertNoEvictionPolicy</code> vẫn ném <code>BOOT_BLOCKED</code>, và ghi lại vì sao BullMQ cảnh báo với <em>mọi</em> chính sách đẩy khoá (vì <code>:lock</code> và <code>:limiter</code> đều có TTL).</li>
  <li><strong>Ép <code>stop_grace_period</code> nhỏ hơn thời lượng job dù đã bật <code>GRACEFUL=1</code>:</strong> Ở Check 2, giữ nguyên <code>GRACEFUL: '1'</code> nhưng hạ đồng hồ <code>SIGKILL</code> từ <code>1500ms</code> xuống <code>150ms</code> (ngắn hơn <code>360ms</code>). Quan sát rằng ngay cả khi code gọi <code>worker.close(false)</code> chuẩn chỉnh, worker vẫn bị <code>SIGKILL</code> cắt ngang giữa job (để lại job mồ côi trong <code>active</code>); sau khi bật worker hồi phục, quan sát xem <code>stalled</code> có tăng không (kết quả thực tế còn phụ thuộc <code>lockDuration</code>, <code>stalledInterval</code> và việc worker hồi phục có kịp chạy lượt quét khoá hết hạn hay không).</li>
  <li><strong>So sánh <code>worker.pause()</code> với <code>queue.pause()</code>:</strong> Thêm một worker thứ hai ở Check 2 rồi thử tạm dừng một worker bằng <code>worker.pause()</code> so với <code>queue.pause()</code> — kiểm chứng <code>queue.pause()</code> đóng băng <em>toàn bộ</em> worker trên cụm, gần như không bao giờ là thứ bạn muốn trong lúc deploy cuốn chiếu.</li>
</ol>

<h3>🛠 Mốc dự án 8 — Đóng gói vận hành Production cho dự án cuối khoá</h3>
<p>Bây giờ hãy áp toàn bộ Chương 8 vào đề tài xuyên suốt bạn đã đăng ký ở <a href="/courses/background-jobs/learn?lessonSlug=job-0-8-bat-dau-tai-day">Bài 0.8</a> (nối tiếp thẳng từ <a href="/courses/background-jobs/learn?lessonSlug=job-7-5-lab">Mốc dự án 7</a>). Bảng sau chỉ rõ nâng cấp từ Mốc 7 lên Mốc 8 cho từng đề tài gợi ý (đề tài tự chọn làm theo đúng 4 đầu ra bắt buộc bên dưới):</p>

<table>
  <thead><tr><th>Đề tài dự án</th><th>Nền đã xong ở Mốc 7</th><th>Phần nâng cấp ở Mốc 8 (bạn làm ngay bây giờ)</th></tr></thead>
  <tbody>
    <tr><td><strong>LabFlow Notify</strong> (đặt phòng lab)</td><td>ADR-004 + Port &amp; Adapter + đo burst 100 job</td><td>Tách <code>worker-email</code> &amp; <code>worker-media</code> trong <code>compose.prod.yaml</code>, mở <code>/metrics</code> + <code>/health/worker</code>, chốt boot <code>noeviction</code>, đặt <code>setGlobalConcurrency</code> bảo vệ Mailpit/SMTP, và upcaster nhắc lịch v1→v2 + Contract Gate.</td></tr>
    <tr><td><strong>ClinicRemind</strong> (nhắc hẹn phòng khám)</td><td>ADR-004 + Port &amp; Adapter + đo burst</td><td>Gắn Dead-Man's Switch cho job quét lịch khám mỗi sáng, <code>stop_grace_period</code> dài hơn timeout cổng SMS, chốt boot <code>noeviction</code>, và nâng cấp schema nhắc bệnh nhân v1→v2 song ngữ.</td></tr>
    <tr><td><strong>ShopPulse</strong> (đơn hàng &amp; hoá đơn)</td><td>ADR-004 + Port &amp; Adapter + đo burst</td><td>Chặn trần đồng thời worker xuất PDF hoá đơn bằng <code>setGlobalConcurrency</code>, rút gọn payload (chỉ gửi <code>orderId</code>), healthcheck nhịp tim nguyên tử, và deploy cuốn chiếu không tạo trùng hoá đơn.</td></tr>
    <tr><td><strong>CourseMail</strong> (thông báo học tập LMS)</td><td>ADR-004 + Port &amp; Adapter + đo burst</td><td>Xuất Prometheus <code>Worker.metrics</code> + đo <code>oldest_waiting</code> trên cả OTP ưu tiên và thông báo hàng loạt, dùng chung <code>IORedis</code> giữa các replica, và Contract Gate quét lịch nhắc khoá học.</td></tr>
    <tr><td><strong>DevDeploy Notifier</strong> (webhook CI/CD)</td><td>ADR-004 + Port &amp; Adapter + đo burst</td><td>Chốt boot chặn <code>allkeys-lru</code>, Dead-Man's Switch cho job dọn đĩa đêm, tắt êm khi xả webhook đang gửi, và đánh phiên bản payload webhook v1→v2 kèm <code>UnrecoverableError</code>.</td></tr>
  </tbody>
</table>

<h4>Bốn đầu ra bắt buộc cho Mốc dự án 8</h4>
<ol>
  <li><strong>Tệp Compose cho production (<code>compose.prod.yaml</code>):</strong> Tách riêng <code>api</code>, <code>worker-email</code> (và worker nặng nếu có) cùng <code>redis-queue</code> riêng chạy <code>--maxmemory-policy noeviction</code>, <code>init: true</code>, <code>stop_grace_period</code> &gt; job lâu nhất + 10 giây, chạy dưới <code>USER node</code> không phải root, và không phơi <code>ports:</code> của Redis hay worker ra máy chủ.</li>
  <li><strong>Chốt boot + Đo đạc (<code>src/ops/</code>):</strong> Hàm <code>assertNoEvictionPolicy()</code> chạy lúc khởi động, endpoint nội bộ <code>/metrics</code> xuất <code>exportPrometheusMetrics()</code> + <code>oldest_waiting_seconds</code>, và <code>/health/worker</code> (hoặc tệp nhịp tim tmpfs ghi nguyên tử + Redis <code>PING</code>).</li>
  <li><strong>Kịch bản tự kiểm vận hành (<code>scripts/verify-milestone-8.mjs</code>):</strong> Script chạy thật kiểm chứng đúng 4 chốt trùng khớp với 4 dòng kết quả của mẫu bên dưới: (1) <strong>Boot Guard</strong> (chặn policy khác <code>noeviction</code>), (2) <strong>Telemetry</strong> (<code>/metrics</code> Prometheus + <code>/health/worker</code> nhịp tim &amp; Redis <code>PING</code>), (3) <strong>Scaling Cap</strong> (<code>setGlobalConcurrency</code> + dùng chung <code>IORedis</code>), và (4) <strong>Deploy &amp; Gate</strong> (tắt êm <code>worker.close(false)</code> với <code>stalled=0</code>, upcaster v1→v2 + <code>UnrecoverableError</code> và Contract Gate 7 trạng thái + scheduler).</li>
  <li><strong>Sổ tay ứng cứu sự cố (<code>docs/ops-runbook.md</code>):</strong> Tài liệu 1 trang ghi rõ quy trình xử lý 3 sự cố (độ sâu hàng đợi tăng mãi, RAM Redis &gt; 75%, Contract Gate còn kẹt v1) cùng đúng thứ tự deploy và quay lui (rollback).</li>
</ol>

<p>Cấu hình <code>compose.prod.yaml</code> minh hoạ cho đề tài mẫu <strong>CourtSlot Notify</strong> — "Đặt sân cầu lông" (đoạn này không chạy trong bài vì máy soạn không cài Docker Compose; hành vi vận hành BullMQ/Redis/HTTP tương đương đã chạy thật ngay phía dưới trong <code>03-moc-du-an-8-mau.mjs</code>):</p>

<pre><code class="language-yaml"># compose.prod.yaml (minh hoạ — không chạy trong bài; cần Docker Compose)
x-worker-base: &amp;worker-base
  image: ghcr.io/your-org/courtslot-notify:&#36;{GIT_SHA}
  user: "node" # Chạy không phải root (đồng thời đặt USER node trong Dockerfile)
  init: true
  restart: unless-stopped
  stop_grace_period: 30s # 30s = job lâu nhất 15s + 10s đệm + 5s dư
  depends_on:
    redis-queue:
      condition: service_healthy
  networks: [internal]

services:
  redis-queue:
    image: redis:8-alpine
    command: ["redis-server", "--maxmemory", "256mb", "--maxmemory-policy", "noeviction", "--appendonly", "yes"]
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 3s
      retries: 3
    networks: [internal] # Tuyệt đối không phơi cổng 6379 ra 0.0.0.0

  worker-email:
    &lt;&lt;: *worker-base
    command: ["node", "dist/worker-email.js"] # Dạng exec: nhận thẳng SIGTERM
    deploy:
      replicas: 2
    environment:
      REDIS_URL: redis://redis-queue:6379
      WORKER_CONCURRENCY: "4"
      GLOBAL_CONCURRENCY_CAP: "4"
    healthcheck:
      test: ["CMD", "node", "dist/ops/check-heartbeat.js"]
      interval: 15s
      timeout: 3s
      retries: 3

networks:
  internal:
    driver: bridge</code></pre>

<p>Giờ hãy chạy ví dụ tối thiểu cho Mốc dự án 8 của đề tài mẫu <strong>CourtSlot Notify</strong> tại <code>chay/job-8-5-lab/03-moc-du-an-8-mau.mjs</code> (cổng <code>18608–18609</code>, chạy thật trên Redis 8.2.2 + BullMQ 5.81.6 + HTTP <code>/metrics</code> &amp; <code>/health/worker</code>):</p>

<pre><code class="language-javascript">// chay/job-8-5-lab/03-moc-du-an-8-mau.mjs (trích đoạn cốt lõi — tệp đầy đủ ở chay/job-8-5-lab/)
const policy = (await infoCli.info('memory')).match(/maxmemory_policy:([^&#92;r&#92;n]+)/)?.[1]?.trim();
if (policy !== 'noeviction') throw new Error(&#96;Policy sai: &#36;{policy}&#96;);

await q.setGlobalConcurrency(4); // 2 worker x concurrency=4 bị ghìm gọn ở mức 4
// Worker bật metrics: { maxDataPoints: MetricsTime.ONE_HOUR } và chạy normalizeCourtJob (v1/v2 + UnrecoverableError)
// HTTP server cục bộ mở /health/worker (Redis PING + tuổi nhịp tim) và /metrics (exportPrometheusMetrics + oldest_waiting_seconds)
// Tắt êm: await wA.close(false); await wB.close(false); rồi kiểm tổng 7 trạng thái còn lại === 0</code></pre>

<pre><code class="language-bash">node chay/job-8-5-lab/03-moc-du-an-8-mau.mjs</code></pre>

<div class="out">=== COURTSLOT NOTIFY — MỐC DỰ ÁN 8 (CHẠY THẬT) ===
[1. Boot Guard] maxmemory-policy=noeviction
[2. Telemetry] health=true(redis=PONG) metricsCompleted=10 hasProm=true
[3. Scaling Cap] workers=2 globalConcurrency=4 peakActive=4
[4. Deploy &amp; Gate] v1Upcast=4 v2Native=6 corruptAttempts=1 stalled=0 pendingRemaining=0
MỐC DỰ ÁN 8 MẪU: ĐẠT</div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">M0–M6</span><span class="lz-t">Từ hàng đợi gốc tới Outbox &amp; Saga</span><span class="lz-d">Queue/Worker, retry/DLQ, idempotency, lập lịch, luồng cha–con, rate limit và transactional outbox.</span></div>
  <div class="lz-step"><span class="lz-k">M7</span><span class="lz-t">ADR chọn broker &amp; Port/Adapter</span><span class="lz-d">Tài liệu quyết định ADR-004, cổng giao tiếp hẹp đổi được BullMQ/SQLite, đo tải 100 job.</span></div>
  <div class="lz-step"><span class="lz-k">M8 · Hiện tại</span><span class="lz-t">Gói vận hành Production</span><span class="lz-d"><code>compose.prod.yaml</code>, Prometheus <code>/metrics</code>, healthcheck nhịp tim, chốt <code>noeviction</code>, trần toàn cục, deploy v1→v2 + runbook.</span></div>
  <div class="lz-step"><span class="lz-k">M9 &amp; Ch.10</span><span class="lz-t">Test, Truy vết &amp; Diễn tập cuối khoá</span><span class="lz-d">Test tích hợp, truy vết Correlation ID, diễn tập sự cố kinh điển và bảo vệ dự án cuối khoá.</span></div>
</div>

<div class="callout ok"><p><strong>🎯 Đạt khi (Mốc dự án 8):</strong></p><ul><li><code>compose.prod.yaml</code> tách rạch ròi <code>api</code>, các worker và <code>redis-queue</code> (<code>noeviction</code>, <code>user: "node"</code> / <code>USER node</code>, <code>init: true</code>, <code>stop_grace_period</code> &gt; job lâu nhất + 10s, không mở cổng Redis ra ngoài).</li><li><code>verify-milestone-8.mjs</code> vượt qua cả 4 chốt chạy thật: (1) <strong>Boot Guard</strong> (<code>noeviction</code>), (2) <strong>Telemetry</strong> (<code>/metrics</code> + <code>/health/worker</code>), (3) <strong>Scaling Cap</strong> (<code>setGlobalConcurrency</code>), và (4) <strong>Deploy &amp; Gate</strong> (tắt êm không <code>stalled</code> + upcaster v1→v2/<code>UnrecoverableError</code> + Contract Gate).</li><li><code>docs/ops-runbook.md</code> ghi đủ 3 kịch bản ứng cứu và thứ tự deploy/rollback, đã commit và gắn tag <code>milestone-8</code>.</li></ul></div>

<h3>🏢 Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Một ảnh Docker bất biến, nhiều lệnh chạy:</strong> Đội ngũ chỉ build một ảnh duy nhất gắn thẻ theo mã commit SHA (tránh lệch commit như sự cố ngày <code>23/09/2026</code> đẩy nhầm <code>HEAD</code> của <code>cuongthai.com</code>) rồi ghi đè <code>command:</code> cho từng dịch vụ (<code>api</code>, <code>worker-email</code>, <code>worker-media</code>).</li>
  <li><strong>Chốt boot thất bại sớm + cửa kiểm khói sau deploy:</strong> Worker từ chối khởi động ngay nếu <code>maxmemory-policy !== 'noeviction'</code> hoặc thiếu biến môi trường, còn kịch bản deploy gọi kiểm <code>/health/worker</code> và <code>/metrics</code> trước khi chốt lượt phát hành xanh.</li>
  <li><strong>Cảnh báo theo triệu chứng + Dead-Man's Switch:</strong> Kỹ sư trực ca chỉ đánh thức người khi <em>tuổi job chờ lâu nhất</em> (đo <code>min(timestamp)</code> trên cả <code>waiting</code> FIFO lẫn lượt quét <code>prioritized</code> — tuyệt đối không chỉ lấy <code>getPrioritized(0, 0)</code> vì tập này xếp theo priority nên sẽ che mất job priority thấp bị bỏ đói) vượt SLA, tỉ lệ lỗi duy trì tăng, <code>stalled &gt; 0</code>, RAM Redis &gt; 75%, hoặc mất nhịp tim job định kỳ — không báo giả theo ngưỡng tĩnh kiểu <code>waiting &gt; 100</code>.</li>
  <li><strong>Kỷ luật Expand–Migrate–Contract tuyệt đối:</strong> Khi đổi dạng dữ liệu job, luôn deploy Worker <em>trước</em> Producer; mã đọc v1 chỉ được xoá ở một PR riêng sau khi Contract Gate phân trang xác nhận không còn job hay scheduler v1 nào trong Redis.</li>
  <li><strong>5 câu soát PR cho mọi thay đổi hàng đợi:</strong> (1) <code>job.data</code> đã gọn chỉ gồm ID chưa? (2) Đã giới hạn <code>removeOnComplete</code>/<code>removeOnFail</code> chưa? (3) Handler có an toàn nếu <code>SIGKILL</code> làm chạy lại lần hai không? (4) Đổi trường dữ liệu đã hỗ trợ song ngữ v1/v2 chưa? (5) <code>stop_grace_period</code> đã lớn hơn thời gian chạy lâu nhất của job chưa?</li>
</ul>

<h3>🎯 Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Thực tập / OJT:</strong> <em>"Vì sao BullMQ bắt buộc chạy trên Redis riêng đặt <code>maxmemory-policy noeviction</code> mà không dùng chung Redis cache đặt <code>allkeys-lru</code>?"</em><br><strong>Trả lời mẫu:</strong> BullMQ lưu mỗi job rải ra nhiều khoá liên kết (<code>:wait</code>, Hash job, <code>:meta</code>, <code>:lock</code>). Với <code>allkeys-lru</code> hay <code>volatile-lru</code>, khi đầy RAM Redis âm thầm xoá bớt job đang chờ hoặc khoá đang giữ mà không báo lỗi cho producer, làm mất việc hoặc chạy trùng. Với <code>noeviction</code>, Redis báo lỗi <code>OOM</code> ồn ào và giữ nguyên toàn bộ job đã nằm trong hàng.<br><strong>Đào sâu "vì sao?":</strong> <em>"Vậy nếu Redis chạm 100% RAM dưới <code>noeviction</code>, worker có làm xong được các job đang chờ không?"</em> (Không — bước kết thúc job <code>moveToFinished</code> cũng cần ghi vào Redis, nên phải cảnh báo sớm ở mức 70–75% RAM và dọn chỗ trống trước khi chạm trần.)<br><strong>Lỗi hay gặp:</strong> Tưởng <code>volatile-lru</code> an toàn vì nghĩ "job không có TTL", quên mất BullMQ gắn TTL lên <code>:lock</code> và <code>:limiter</code>.</li>
  <li><strong>Junior (1–2 năm):</strong> <em>"Đội bạn đã gắn <code>process.on('SIGTERM', () =&gt; worker.close())</code> rồi nhưng mỗi lần deploy Docker vẫn nổ job <code>stalled</code>. Bạn kiểm hai chỗ nào đầu tiên trong Docker?"</em><br><strong>Trả lời mẫu:</strong> Thứ nhất, kiểm xem container có chạy qua vỏ bọc shell/npm như <code>CMD npm run worker</code> làm nuốt <code>SIGTERM</code> hay không — phải đổi sang exec form <code>CMD ["node", "dist/worker.js"]</code> kèm <code>init: true</code>. Thứ hai, kiểm <code>stop_grace_period</code> (Docker mặc định chỉ 10 giây): nếu job tốn 45 giây thì giây thứ 10 Docker đã bắn <code>SIGKILL</code> trước khi <code>worker.close(false)</code> kịp xong.<br><strong>Đào sâu "vì sao?":</strong> <em>"Vì sao không nên dùng <code>pgrep node</code> làm healthcheck cho worker BullMQ?"</em> (Vì khi event loop bị treo hoặc mất kết nối Redis, tiến trình <code>node</code> vẫn còn PID — phải kiểm tuổi tệp nhịp tim ghi nguyên tử kèm Redis <code>PING</code>.)<br><strong>Lỗi hay gặp:</strong> Đổ lỗi cho <code>lockDuration</code> rồi hạ xuống 2 giây, càng làm job treo giả nhiều hơn.</li>
  <li><strong>Mid (2–3 năm):</strong> <em>"Bạn cần đổi trường <code>userEmail</code> thành <code>recipient.email</code> trên hàng đợi BullMQ đang chạy thật có sẵn job nhắc lịch trễ 24 giờ và một Job Scheduler. Trình bày từng pha deploy không gián đoạn."</em><br><strong>Trả lời mẫu:</strong> Pha 1 (Expand — mở rộng): deploy Worker v1.5 có upcaster song ngữ đọc cả v1 lẫn v2 và ném <code>UnrecoverableError</code> cho dữ liệu hỏng. Pha 2 (Migrate — chuyển dịch): deploy Producer v2 và gọi <code>upsertJobScheduler</code> cập nhật mẫu sang v2. Pha 3 (Contract — thu hẹp): đợi qua hạn trễ dài nhất, chạy Contract Gate phân trang quét đủ 7 trạng thái (<code>waiting</code>, <code>prioritized</code>, <code>delayed</code>, <code>active</code>, <code>paused</code>, <code>waiting-children</code>, <code>failed</code>) cộng <code>getJobSchedulers()</code>, về 0 hết mới xoá mã v1.<br><strong>Đào sâu "vì sao?":</strong> <em>"Nếu vừa qua Pha 2 mà phát hiện bug phải quay lui (rollback) ngay thì sao?"</em> (Tuyệt đối không lùi về Worker v1 thuần khi trong Redis đã có job v2 — chỉ lùi về bản Worker v1.5 song ngữ.)<br><strong>Lỗi hay gặp:</strong> Chỉ quét <code>getWaiting()</code> mà quên mất job <code>delayed</code> 24 giờ và mẫu trong <code>Job Scheduler</code> vẫn tiếp tục sinh v1.</li>
  <li><strong>Senior (3+ năm):</strong> <em>"Bảng Prometheus báo <code>waiting=0</code> và <code>failed=0</code>, nhưng khách phản ánh email VIP bị trễ 15 phút còn báo cáo đêm tắt lịm ba hôm nay. Hệ thống giám sát đã mù ở đâu?"</em><br><strong>Trả lời mẫu:</strong> Thứ nhất, job VIP có <code>priority</code> nằm trong sorted set <code>prioritized</code> chứ không nằm trong <code>waiting</code>, nên chỉ gọi <code>getWaiting(0, 0)</code> sẽ bỏ sót hoàn toàn — và vì <code>prioritized</code> xếp theo priority trước rồi mới theo thứ tự vào hàng, ngay cả <code>getPrioritized(0, 0)</code> cũng chỉ trả job ưu tiên cao nhất mà vẫn bỏ sót job ưu tiên thấp bị bỏ đói; bắt buộc tính <code>min(timestamp)</code> trên <code>getWaiting(0, 0)</code> và lượt quét <code>getPrioritized()</code>. Thứ hai, job định kỳ bị tắt không đẩy job nào vào hàng nên cả tồn đọng lẫn lỗi đều bằng <code>0</code> — bắt buộc có Dead-Man's Switch kiểm tuổi khoá nhịp tim thành công gần nhất. Thứ ba, kiểm xem đã bật <code>Worker.metrics</code> chưa và công thức độ trễ chờ đã trừ <code>job.opts.delay</code> thay vì <code>job.delay</code> chưa.<br><strong>Đào sâu "vì sao?":</strong> <em>"Làm sao tránh bùng nổ lực lượng nhãn (high cardinality) khi đẩy chỉ số BullMQ sang Prometheus?"</em> (Chỉ dùng nhãn hữu hạn như <code>queue</code> và <code>job_name</code>, tuyệt đối không nhét <code>jobId</code>, <code>userId</code> hay <code>orderId</code> vào nhãn Prometheus.)<br><strong>Lỗi hay gặp:</strong> Chỉ đặt cảnh báo <code>waiting &gt; 100</code>, nhầm <code>getPrioritized(0, 0)</code> là FIFO, hoặc xem trung bình thời gian chạy thay vì tuổi job cũ nhất, phân vị p95/p99 và Dead-Man's Switch.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy <code>node chay/job-8-5-lab/01-khoi-dau-hong.mjs</code> và ghi lại toàn bộ thông số của 5 lỗi (đặc biệt là <code>hashBytes</code>, <code>evictedKeys</code> và <code>vipSurviving</code>).</li>
  <li>Sao chép <code>chay/job-8-5-lab/01-khoi-dau-hong.mjs</code> thành bản làm việc riêng (ví dụ <code>01-bai-sua.mjs</code>) và tự sửa lần lượt Check 1–5; chỉ mở <code>02-loi-giai-chuan.mjs</code> khi thật sự kẹt.</li>
  <li>Chạy đối chiếu <code>node chay/job-8-5-lab/02-loi-giai-chuan.mjs</code> để xác nhận cả 5 bài kiểm đều xanh (<code>5/5 PASS</code>).</li>
  <li>Chạy <code>node chay/job-8-5-lab/03-moc-du-an-8-mau.mjs</code>, sau đó tạo <code>compose.prod.yaml</code>, <code>scripts/verify-milestone-8.mjs</code> và <code>docs/ops-runbook.md</code> trong repo dự án cuối khoá của bạn rồi gắn tag <code>milestone-8</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> tệp lab bạn tự sửa in ra <code>5/5 PASS</code> trên Redis 8 + BullMQ 5 thật (với <code>stalled=0</code>, <code>peakActive &lt;= 4</code>, <code>evictedKeys=0</code> và <code>gateAfter(ready=true)</code>), và script kiểm Mốc dự án 8 của riêng bạn thoát với mã <code>0</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Dead-Man's Switch (cảnh báo mất nhịp sống)</span><span class="v">Cơ chế nổ cảnh báo khi một tín hiệu nhịp tim định kỳ KHÔNG tới đúng hạn, giúp bắt lỗi cron tắt im lặng.</span></div>
  <div class="kv"><span class="k">Atomic Heartbeat Probe (đầu dò nhịp tim nguyên tử)</span><span class="v">Ghi dấu thời gian sau lệnh Redis <code>PING</code> qua tệp tạm rồi <code>fs.renameSync</code> để Docker phát hiện event loop đơ mà không cần mở cổng HTTP.</span></div>
  <div class="kv"><span class="k">Global Concurrency (trần đồng thời toàn cục)</span><span class="v">Giới hạn số job chạy song song của cả hàng đợi lưu trong Redis (<code>setGlobalConcurrency</code>), áp động lên mọi replica worker.</span></div>
  <div class="kv"><span class="k">Boot Guard (chốt kiểm lúc khởi động)</span><span class="v">Đoạn kiểm tra ngay khi tiến trình bật lên, từ chối chạy worker nếu <code>maxmemory-policy</code> của Redis không phải <code>noeviction</code>.</span></div>
  <div class="kv"><span class="k">Rolling Handoff (bàn giao cuốn chiếu)</span><span class="v">Xả êm worker cũ bằng <code>worker.close(false)</code> trong khi worker mới tiếp nhận hàng chờ mà không sinh job <code>stalled</code>.</span></div>
  <div class="kv"><span class="k">Bilingual Upcaster (bộ nâng cấp song ngữ)</span><span class="v">Hàm chuẩn hoá trong worker tự dịch payload v1 cũ sang khuôn v2 mới lúc chạy trong quy trình Expand–Migrate–Contract.</span></div>
  <div class="kv"><span class="k">Contract Gate (cổng chốt thu hẹp)</span><span class="v">Lượt quét phân trang cả 7 tập trạng thái chưa hoàn tất và <code>getJobSchedulers()</code> xác nhận sạch v1 trước khi xoá mã cũ.</span></div>
  <div class="kv"><span class="k">UnrecoverableError (lỗi không thể phục hồi)</span><span class="v">Lớp lỗi của BullMQ 5 báo worker đánh hỏng job sai cấu trúc ngay sau 1 lần thử thay vì đốt hết lượt retry.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Giám sát hàng đợi production cần bật <code>Worker.metrics</code>, tính tuổi job chờ cũ nhất bằng <code>min(timestamp)</code> trên cả <code>getWaiting(0, 0)</code> (FIFO) lẫn lượt quét <code>getPrioritized()</code> (cảnh báo: <code>prioritized</code> xếp theo priority chứ không theo thời gian vào hàng), trừ <code>job.opts.delay</code> để có độ trễ chờ thật, và gắn Dead-Man's Switch cho job định kỳ.</li>
  <li>Worker chạy trong Docker phải dùng dạng exec (<code>CMD ["node", ...]</code> + <code>init: true</code>), đặt <code>stop_grace_period</code> dài hơn job lâu nhất, xả êm bằng <code>worker.close(false)</code> và kiểm sức khoẻ bằng tệp nhịp tim nguyên tử + Redis <code>PING</code>.</li>
  <li>Mở rộng an toàn trên VPS nhỏ kết hợp <code>setGlobalConcurrency(N)</code> động, dùng chung một client <code>IORedis</code> gốc, chỉ lưu ID gọn trong payload/returnvalue và chặn trần <code>removeOnComplete</code> / <code>streams.events.maxLen</code>.</li>
  <li>Tuyệt đối không cho BullMQ khởi động trên <code>allkeys-lru</code> hay <code>volatile-lru</code>: dùng chốt boot bắt buộc <code>maxmemory-policy noeviction</code> để đầy RAM thì báo <code>OOM</code> rõ ràng thay vì âm thầm xoá job VIP.</li>
  <li>Đổi schema dữ liệu job không gián đoạn đi đúng 3 pha Expand–Migrate–Contract (Worker trước Producer, upcaster song ngữ + <code>UnrecoverableError</code>, và Contract Gate 7 trạng thái + scheduler trước khi bỏ v1).</li>
  <li>Sẵn sàng tự kiểm phản xạ Chương 8? Hãy làm <a href="/courses/background-jobs/learn?lessonSlug=job-8-6-quiz">Bài kiểm tra Chương 8 (8.6)</a>, rồi bước sang Chương 9 (<a href="/courses/background-jobs/learn?lessonSlug=job-9-1-test">Bài 9.1 — Test job và worker</a>) để học viết test và truy vết hệ bất đồng bộ.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ</span><span class="lc-sub">Tra cứu Worker metrics, xuất Prometheus, global concurrency, job schedulers và danh sách kiểm trước khi lên production.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn taskforcesh/bullmq trên GitHub</span><span class="lc-sub">Đọc thẳng mã BullMQ 5 về Worker.close(), cơ chế gia hạn khoá, cảnh báo eviction policy và các script Lua.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Tìm hiểu sâu maxmemory-policy noeviction, lệnh INFO memory/clients, MEMORY USAGE và xoá không chặn bằng UNLINK.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API Node.js</span><span class="lc-sub">Tham chiếu chính thức về tín hiệu POSIX (SIGTERM/SIGINT), child_process.spawn, fs.renameSync nguyên tử và module http.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Postmortem sự cố GitLab.com (31/01/2017)</span><span class="lc-sub">Báo cáo sự cố kinh điển giải thích vì sao job định kỳ hỏng âm thầm và cảnh báo bị chặn buộc hệ thống phải có Dead-Man's Switch.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.6 — Chapter 8 quiz|||8.6 — Kiểm tra Chương 8",
      slug: "job-8-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 8: giám sát BullMQ 5 (tách paused khỏi backlog sẵn sàng chạy, p95/p99, bẫy job.delay về 0 khi promote, getPrioritized(0,0) là ưu tiên cao nhất chứ không phải cũ nhất, Worker.metrics, khóa Bull Board và Dead-Man's Switch), chạy worker Docker Compose (vách ngăn, --scale, PID 1/stop_grace_period, healthcheck nhịp tim với (await worker.client).ping()), mở rộng worker và Redis (setGlobalConcurrency, socket rời vs shared IORedis, giải phẫu RAM + đo COW lúc BGSAVE, maxmemory-policy noeviction, tách Redis/Cluster hash tag), cùng deploy không mất job (worker.close(false), worker.pause vs queue.pause, maxStalledCount, Expand–Migrate–Contract, Contract Gate 7 trạng thái và rollback an toàn).",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.6 · Quiz</span>
<h2>Check whether production monitoring, Docker workers, Redis scaling, and zero-downtime deploys really stuck</h2>
<p class="lead">Eight production-style scenarios testing every lesson in Chapter 8: BullMQ 5 monitoring (8-state <code>getJobCounts()</code> separating <code>paused</code> from runnable work, <code>p95</code>/<code>p99</code> latency, the <code>job.delay</code> vs <code>job.opts.delay</code> trap after promotion, why <code>getPrioritized(0,0)</code> is highest-priority rather than oldest, <code>Worker.metrics</code>, Bull Board hardening, and Dead-Man's Switch alerting); running workers in Docker Compose (One Image Multiple Commands, <code>--scale</code> collisions, PID 1 + <code>stop_grace_period</code>, and heartbeat healthchecks using <code>(await worker.client).ping()</code>); scaling workers and Redis (<code>setGlobalConcurrency</code>, unshared vs shared <code>IORedis</code> sockets, RAM anatomy, <code>fork()</code> COW headroom, <code>maxmemory-policy noeviction</code> vs <code>allkeys-lru</code>/<code>volatile-lru</code>, functional sharding, and Cluster hash tags); plus zero-downtime deploys (<code>worker.close(false)</code> vs <code>close(true)</code>, <code>worker.pause()</code> vs <code>queue.pause()</code>, <code>maxStalledCount = 1</code>, Expand–Migrate–Contract, 7-state Contract Gates, and safe rollback). Reason from real runtime mechanics rather than guesswork.</p>

<div class="callout ok">
<p><strong>Target score: 7/8 (12 minutes).</strong> Questions follow the exact order of Chapter 8 lessons (8.1 through 8.5). Two operational reflexes separate production-ready engineers from 3 AM firefighting: (1) <strong>never trust silent defaults or superficial green checks</strong> — <code>Worker.metrics</code> defaults to off, <code>job.delay</code> drops to <code>0</code> when a delayed job is promoted (and stays <code>0</code> at <code>completed</code>), <code>pgrep node</code> stays green on a frozen event loop, and <code>allkeys-lru</code>/<code>volatile-lru</code> silently wipe BullMQ jobs and locks without throwing an error; and (2) <strong>deploy and evolve queues with explicit contracts</strong> — exec-form PID 1 + <code>stop_grace_period &gt; maxJobDuration + 10s</code> + <code>worker.close(false)</code>, Worker FIRST then Producer SECOND under Expand–Migrate–Contract, and a paginated 7-state + <code>getJobSchedulers()</code> Contract Gate before deleting legacy v1 code.</p>
</div>

<h3>Quick abbreviations &amp; terms (grouped by Lessons 8.1–8.4)</h3>
<p>Instead of one dense wall of jargon, scan these four bite-sized groups — one per Chapter 8 lesson — before starting the timer:</p>

<h4>Group 1 · Lesson 8.1 — Monitoring, alerts &amp; Bull Board</h4>
<p><em>Everyday picture:</em> A <strong>Dead-Man's Switch</strong> works like a night security guard who must press a check-in button every 15 minutes — if the guard stops pressing, the alarm rings even when no burglar tripped a door sensor.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">8-State <code>getJobCounts()</code> &amp; <code>backlogTotal</code></span><span class="v">BullMQ 5 counts <code>waiting</code>, <code>prioritized</code>, <code>paused</code>, <code>active</code>, <code>delayed</code>, <code>completed</code>, <code>failed</code>, and <code>waiting-children</code>. Note that <code>paused</code> jobs are frozen (workers will NOT pick them up until <code>queue.resume()</code>), so track <code>paused</code> separately and alert specifically on <code>queue paused + backlog &gt; 0</code>; sum runnable work as <code>waiting + prioritized</code>, or name the 3-way sum <code>backlogTotal = waiting + prioritized + paused</code> (never call frozen jobs "ready") (↪ Covered in <a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Lesson 8.1</a>).</span></div>
  <div class="kv"><span class="k"><code>job.delay</code> vs <code>job.opts.delay</code> &amp; <code>getPrioritized(0,0)</code></span><span class="v">After a delayed job is promoted to <code>waiting</code>, BullMQ sets <code>job.delay</code> to <code>0</code>, so by the time <code>completed</code> fires it is still <code>0</code> while <code>job.opts.delay</code> preserves the original delay — compute queue wait as <code>processedOn - (timestamp + (opts.delay ?? 0))</code>. Also, <code>getPrioritized(0,0)</code> returns the <em>highest-priority</em> job (ordered by priority score, NOT oldest timestamp): to find the true oldest prioritized job you must scan/track minimum <code>timestamp</code>, or — safer in production — split OTP/VIP work onto its own dedicated non-prioritized queue so <code>getWaiting(0,0)</code> is always truly oldest (<code>(-1,-1)</code> is newest).</span></div>
  <div class="kv"><span class="k"><code>Worker.metrics</code> &amp; Low-Cardinality Labels</span><span class="v"><code>queue.getMetrics('completed' | 'failed')</code> and <code>exportPrometheusMetrics()</code> stay at <code>0</code> unless <code>Worker</code> sets <code>metrics: { maxDataPoints: MetricsTime.ONE_HOUR }</code>. Never attach unbounded <code>jobId</code>/<code>userId</code> as Prometheus labels — keep labels to finite values like <code>queue</code>, <code>state</code>, and <code>error_class</code>.</span></div>
  <div class="kv"><span class="k">Dead-Man's Switch, Hysteresis &amp; Hardened Bull Board</span><span class="v">A broken Job Scheduler leaves <code>backlog = 0, failed = 0</code>, so update a Redis heartbeat key on each run and alert out-of-band (never via the monitored queue!) when age &gt; SLA. Replace noisy static <code>waiting &gt; 100</code> with sustained <code>for</code> windows + cooldown + <strong>hysteresis</strong> (two separate thresholds — trip high, clear low — like a fridge thermostat so alerts stop flapping). Lock Bull Board (an inspection UI, not a metric store) behind Cloudflare Access / SSH tunnel + Nginx + RBAC splitting <code>readOnlyMode: true</code> from audited <code>OPS_ADMIN</code>, and keep PII out of <code>job.data</code>.</span></div>
</div>

<h4>Group 2 · Lesson 8.2 — Running workers with Docker Compose</h4>
<p><em>Everyday picture:</em> Think of separate kitchen stations in one restaurant — same staff uniform (one Docker image), separate counters for fast drinks vs heavy oven dishes (bulkheads), and closing cleanly by letting the current pan finish before shutting off the gas valve (<code>stop_grace_period</code>).</p>
<div class="kv-grid">
  <div class="kv"><span class="k">One Image, Multiple Commands &amp; <code>--scale</code></span><span class="v">Build one glibc image (e.g. <code>node:22-bookworm-slim</code> + <code>USER node</code>) and run separate bulkhead services (<code>api</code>, <code>worker-email</code>, <code>worker-media</code>). Omit <code>container_name:</code> and host <code>ports:</code> so <code>docker compose up -d --scale worker-email=3</code> never collides — BullMQ workers pull jobs from Redis with no load balancer needed (↪ Covered in <a href="/courses/background-jobs/learn?lessonSlug=job-8-2-docker">Lesson 8.2</a>).</span></div>
  <div class="kv"><span class="k">PID 1 &amp; <code>stop_grace_period</code></span><span class="v">Avoid <code>CMD ["npm", "run", "worker"]</code> (npm can break clean <code>SIGTERM</code> delivery); invoke Node directly via exec-form <code>CMD ["node", "dist/worker.js"]</code> (+ <code>init: true</code>) and set <code>stop_grace_period &gt; maxJobDuration + 10s</code> so Docker waits for <code>worker.close()</code> instead of sending premature <code>SIGKILL</code>.</span></div>
  <div class="kv"><span class="k">Atomic Heartbeat Probe (<code>tmpfs</code>)</span><span class="v"><code>pgrep node</code> stays green even on a frozen event loop or dead Redis. Instead, write a <code>tmpfs</code> heartbeat file atomically with <code>(await worker.client).ping()</code> (or <code>sharedRedis.ping()</code> — in BullMQ 5 <code>worker.client</code> is a <code>Promise</code>!) + <code>fs.renameSync()</code>, or expose an internal-only HTTP health probe — remembering Compose does NOT auto-restart <code>unhealthy</code> containers.</span></div>
</div>

<h4>Group 3 · Lesson 8.3 — Scaling workers &amp; protecting Redis</h4>
<p><em>Everyday picture:</em> Run your queue Redis like a warehouse with a strict rule — "when shelves are full, refuse new shipments instead of silently throwing away paid customer boxes" (<code>noeviction</code>), and leave aisle space free during stocktaking snapshots (<code>fork()</code> COW).</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Little's Law, <code>setGlobalConcurrency(N)</code> &amp; Shared <code>IORedis</code></span><span class="v">Little's Law (<code>L = λ × W</code>) links concurrent work, arrival rate, and duration. <code>queue.setGlobalConcurrency(N)</code> writes <code>HSET bull:&lt;queue&gt;:meta concurrency</code> to cap active jobs across all replicas live without restarts. Unshared configs cost ~2 TCP sockets per Worker (1 normal + 1 blocking); reusing one shared <code>IORedis</code> (<code>maxRetriesPerRequest: null</code>) cuts a process to 1 shared non-blocking socket + 1 dedicated <code>blockingConnection</code> per Worker for <strong><code>BZPOPMIN</code></strong> (Redis's blocking pop command that waits quietly for the next job instead of busy-polling) (↪ Covered in <a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Lesson 8.3</a>).</span></div>
  <div class="kv"><span class="k">Redis RAM Anatomy, <code>:events</code> &amp; <code>fork()</code> COW</span><span class="v">BullMQ writes <code>returnvalue</code> into BOTH the Job Hash AND Stream <code>:events</code> (default <code>streams.events.maxLen = 10000</code>; <code>trimEvents(N)</code> uses approximate <code>~</code> trimming). Bound <code>removeOnComplete</code>/<code>removeOnFail</code> and return tiny values. Redis notes that RDB/AOF <code>fork()</code> Copy-on-Write (COW) can take up to ~2× memory in the worst case depending on write rate; as an operational rule of thumb (not a hard Redis number), many teams start with <code>maxmemory</code> around 50–65% of container RAM and measure <code>INFO memory</code> / <code>used_memory_peak</code> during <code>BGSAVE</code> to tune it.</span></div>
  <div class="kv"><span class="k"><code>maxmemory-policy noeviction</code> &amp; Boot Guard</span><span class="v"><code>allkeys-lru</code> silently wipes queued jobs/hashes without errors, and <code>volatile-lru</code> evicts TTL-bearing <code>:lock</code>, <code>:limiter</code>, and <code>:de:*</code> keys. Isolate <code>redis-queue</code> on <code>noeviction</code>, enforce <code>assertNoEvictionPolicy()</code> at boot, and alert at 70–75% RAM (at 100% OOM, even <code>moveToFinished</code> needs write headroom — free RAM with <code>UNLINK</code>).</span></div>
  <div class="kv"><span class="k">Functional Sharding vs Cluster <code>{hashTag}</code> &amp; <code>CROSSSLOT</code></span><span class="v">Scale Redis first by splitting instances by workload (<code>redis-queue-critical</code> vs <code>redis-queue-bulk</code>). On Redis Cluster, a <strong><code>CROSSSLOT</code></strong> error happens when one Lua script tries to touch keys stored on different hash slots/shards — give EACH queue its own hash tag (<code>prefix: '{labflow-email}'</code> vs <code>'{labflow-media}'</code>) so its keys stay together without jamming every queue onto one shard via a shared <code>'{bull}'</code> tag.</span></div>
</div>

<h4>Group 4 · Lesson 8.4 — Zero-downtime deploys &amp; schema evolution</h4>
<p><em>Everyday picture:</em> Renovating a highway toll bridge without closing traffic — first teach toll booths to read both old and new tickets (bilingual <code>worker-v1.5</code>), then issue new tickets (Producer v2), and only remove the old reader after zero old tickets remain on the road (7-state Contract Gate).</p>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>worker.close(false)</code>, <code>worker.pause()</code> &amp; <code>maxStalledCount</code></span><span class="v"><code>worker.close(false)</code> stops fetching new jobs and finishes active ones cleanly, whereas <code>close(true)</code> exits in 0 ms and triggers <code>stalled</code> duplicates. <code>queue.pause()</code> freezes EVERY worker globally in Redis (use <code>worker.pause()</code> for one local instance). Default <code>maxStalledCount = 1</code> moves a job to <code>failed</code> on its 2nd consecutive stall (↪ Covered in <a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Lesson 8.4</a>).</span></div>
  <div class="kv"><span class="k">Expand–Migrate–Contract, Upcaster &amp; 7-State Gate</span><span class="v">Deploy bilingual <code>worker-v1.5</code> FIRST with an <strong>Upcaster</strong> (a small translator function that upgrades old v1 job payloads into v2 shape in memory before running) + <code>UnrecoverableError</code> on corrupt payloads, then deploy Producer v2 + <code>upsertJobScheduler</code> v2. Before deleting v1 code, paginate across ALL 7 state sets (<code>waiting</code>, <code>prioritized</code>, <code>delayed</code>, <code>active</code>, <code>paused</code>, <code>waiting-children</code>, <code>failed</code>) + <code>getJobSchedulers()</code>, cross-checked with <code>getJobCounts()</code> and <code>getJobSchedulersCount()</code>.</span></div>
  <div class="kv"><span class="k">Safe Rollback</span><span class="v">Never roll workers straight back to old <code>worker-v1</code> while v2 jobs exist in Redis (every v2 job breaks). Revert the Producer to v1 (or toggle a feature flag) while keeping bilingual <code>worker-v1.5</code> (with v2 fallback) running until zero v2 jobs remain.</span></div>
</div>

<h3>Self-check before you start</h3>
<p>Take 30 seconds to scan these five short checklists. If any point feels fuzzy, open the linked lesson before starting the timer:</p>

<h4>1. Monitoring: depth, latency, failures &amp; alerting</h4>
<ul>
  <li>Split <code>getJobCounts()</code> into runnable work (<code>waiting + prioritized</code>), frozen <code>paused</code> (alert separately on <code>queue paused + backlog &gt; 0</code>; or name the sum <code>backlogTotal</code>), and scheduled <code>delayed</code>; compute true queue wait with <code>job.opts.delay</code> (because <code>job.delay</code> becomes <code>0</code> when promoted); know why <code>getPrioritized(0,0)</code> is highest-priority rather than oldest (scan timestamps or split OTP onto a dedicated queue); enable <code>Worker.metrics</code> for Prometheus export; and keep labels low-cardinality (<a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Lesson 8.1</a>).</li>
  <li>Design symptom-based alerts with <code>for</code> windows + cooldown/hysteresis + out-of-band Dead-Man's Switch heartbeats, and harden Bull Board behind Access/VPN + Nginx + RBAC (<code>readOnlyMode</code> vs audited <code>OPS_ADMIN</code>) (<a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Lesson 8.1</a>).</li>
</ul>

<h4>2. Running workers with Docker Compose</h4>
<ul>
  <li>Structure One Image Multiple Commands on <code>node:22-bookworm-slim</code> + <code>USER node</code>, split <code>worker-email</code> vs <code>worker-media</code> bulkheads, omit <code>container_name</code> and host <code>ports</code> for pull-based <code>--scale</code>, and budget RAM plus PostgreSQL/Redis connection totals (<a href="/courses/background-jobs/learn?lessonSlug=job-8-2-docker">Lesson 8.2</a>).</li>
  <li>Guarantee graceful shutdown via exec-form <code>CMD ["node", "dist/worker.js"]</code> + <code>init: true</code> + <code>worker.close()</code> + <code>stop_grace_period &gt; maxJobDuration + 10s</code>, and detect frozen event loops or dead Redis via a <code>tmpfs</code> atomic heartbeat probe calling <code>(await worker.client).ping()</code> (or <code>sharedRedis.ping()</code>) instead of <code>pgrep node</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-8-2-docker">Lesson 8.2</a>).</li>
</ul>

<h4>3. Scaling workers and Redis</h4>
<ul>
  <li>Apply Little's Law, cap cluster-wide concurrency live with <code>queue.setGlobalConcurrency(N)</code>, cut Redis TCP sockets with one shared <code>IORedis</code> (1 shared non-blocking socket + 1 <code>blockingConnection</code> per Worker, vs ~2/worker unshared), shrink Job Hash + <code>:events</code> stream RAM, and start <code>maxmemory</code> around 50–65% of container RAM as a rule of thumb while measuring <code>INFO memory</code> / <code>used_memory_peak</code> during <code>BGSAVE</code> for <code>fork()</code> COW (<a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Lesson 8.3</a>).</li>
  <li>Explain why both <code>allkeys-lru</code> and <code>volatile-lru</code> break BullMQ, enforce <code>maxmemory-policy noeviction</code> via an <code>assertNoEvictionPolicy()</code> boot guard (alerting at 70–75% and draining after <code>UNLINK</code>), and scale Redis via functional sharding or per-queue Cluster hash tags (<a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Lesson 8.3</a>).</li>
</ul>

<h4>4. Deploying without losing jobs</h4>
<ul>
  <li>Distinguish <code>worker.close(false)</code> vs <code>close(true)</code>, <code>worker.pause()</code> vs <code>queue.pause()</code>, and explain how BullMQ's default <code>maxStalledCount = 1</code> fails a job on its 2nd consecutive stall (<a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Lesson 8.4</a>).</li>
  <li>Execute 3-phase Expand–Migrate–Contract (Worker v1.5 FIRST, Producer v2 + <code>upsertJobScheduler</code> v2 SECOND, paginated 7-state + <code>getJobSchedulers()</code> Contract Gate THIRD), fail corrupt payloads on attempt 1 with <code>UnrecoverableError</code>, and roll back safely without killing queued v2 jobs (<a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Lesson 8.4</a>).</li>
</ul>

<h4>5. Production integration &amp; Lab 8 invariants</h4>
<ul>
  <li>Verify all 5 ClubPulse Ops checks and Milestone 8 deliverables together — Prometheus <code>Worker.metrics</code> + Dead-Man's Switch, atomic heartbeat + 0-stall shutdown, <code>setGlobalConcurrency</code> + shared socket + slim Hash, <code>noeviction</code> Boot Guard + 5/5 VIP survival, and zero-downtime v1→v2 Contract Gate (<a href="/courses/background-jobs/learn?lessonSlug=job-8-5-lab">Lesson 8.5</a>).</li>
</ul>

<div class="pitfall co-tieu-de">
<p><strong>Trap 1 — silent false-green traps in monitoring, alerting, and Docker Compose (<a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Lesson 8.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-8-2-docker">Lesson 8.2</a>):</strong></p>
<ul>
  <li><strong>Reading promoted <code>job.delay</code>, mistaking <code>getPrioritized(0,0)</code> for "oldest", or forgetting <code>Worker.metrics</code>:</strong> after a delayed job is promoted to <code>waiting</code>, <code>job.delay</code> is <code>0</code> so at <code>completed</code> it is still <code>0</code> (use <code>job.opts.delay</code>); <code>getWaiting(0,0)</code> misses prioritized OTP jobs while <code>getPrioritized(0,0)</code> returns the <em>highest-priority</em> job rather than the oldest timestamp (scan prioritized timestamps or split OTP onto its own non-prioritized queue); and omitting <code>Worker.metrics</code> leaves <code>getMetrics()</code> permanently at <code>0</code>.</li>
  <li><strong>Alerting on static <code>waiting &gt; 100</code> without Dead-Man's Switch or routing alerts into the same queue:</strong> short spikes page on-call needlessly, silent scheduler stoppages show <code>backlog=0, failed=0</code>, and an alert sent through a paused/OOM queue dies inside the outage.</li>
  <li><strong>Running <code>CMD ["npm", "run", "worker"]</code>, short 10s <code>stop_grace_period</code>, fixed <code>container_name</code>/host <code>ports</code>, <code>pgrep node</code> healthchecks, or un-awaited <code>worker.client.ping()</code>:</strong> <code>npm</code> breaks clean <code>SIGTERM</code> delivery, <code>SIGKILL</code> triggers <code>stalled</code> duplicates, fixed name/port blocks <code>--scale</code>, <code>pgrep node</code> stays <code>healthy</code> on a frozen event loop or dead Redis (and Compose never auto-restarts <code>unhealthy</code> containers), and in BullMQ 5 <code>worker.client</code> is a <code>Promise</code> so calling <code>worker.client.ping()</code> without <code>await</code> throws <code>TypeError</code>.</li>
</ul>
</div>

<pre><code class="language-javascript"><span class="tok-comment">// Illustrative patterns (verified live in Lessons 8.1 &amp; 8.2, Lab 8.5, and the sanity check below)</span>
<span class="tok-comment">// 1) True queue wait (using opts.delay) + dedicated non-prioritized OTP queue + Worker.metrics</span>
const worker = new Worker('labflow-email', processor, {
  connection: sharedRedis,
  metrics: { maxDataPoints: MetricsTime.ONE_HOUR },
});
worker.on('completed', (job) =&gt; {
  const scheduledAt = job.timestamp + (job.opts.delay ?? 0); <span class="tok-comment">// NOT job.delay (0 after promote)</span>
  const queueWaitMs = Math.max(0, job.processedOn - scheduledAt);
  recordQueueWaitHistogram(queueWaitMs);
});
<span class="tok-comment">// Best practice: split OTP onto its own non-prioritized queue so getWaiting(0, 0) is truly oldest</span>
const [oldestOtp] = await otpQueue.getWaiting(0, 0);

<span class="tok-comment">// 2) Heartbeat ping (await worker.client, or sharedRedis.ping()) + graceful SIGTERM handler</span>
const pong = await (await worker.client).ping(); <span class="tok-comment">// worker.client is a Promise in BullMQ 5</span>
process.on('SIGTERM', async () =&gt; {
  await worker.close(); <span class="tok-comment">// force=false: stop fetching, finish active jobs cleanly</span>
  await sharedRedis.quit();
  process.exit(0);
});</code></pre>

<div class="pitfall co-tieu-de">
<p><strong>Trap 2 — silent data-loss traps in Redis scaling and zero-downtime deploys (<a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Lesson 8.3</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Lesson 8.4</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-8-5-lab">Lesson 8.5</a>):</strong></p>
<ul>
  <li><strong>Thinking <code>volatile-lru</code> is safe for BullMQ or filling 100% of container RAM:</strong> <code>allkeys-lru</code> deletes queued jobs silently, while <code>volatile-lru</code> evicts TTL-bearing <code>:lock</code>, <code>:limiter</code>, and <code>:de:*</code> keys; and setting <code>maxmemory</code> near 100% leaves zero headroom for RDB/AOF <code>fork()</code> Copy-on-Write (Redis warns worst-case COW can reach ~2× memory depending on write rate — many teams start at ~50–65% RAM and measure <code>INFO memory</code> / <code>used_memory_peak</code> during <code>BGSAVE</code> to avoid Linux OOM <code>exit 137</code>).</li>
  <li><strong>Sharing one Redis Cluster tag <code>prefix: '{bull}'</code> or leaking large <code>returnvalue</code>:</strong> one shared tag jams every queue onto a single Cluster shard, while returning 4 KB payloads bloats BOTH the Job Hash and Stream <code>:events</code> (default <code>maxLen = 10000</code>).</li>
  <li><strong>Calling <code>worker.close(true)</code> / <code>queue.pause()</code> during deploys, checking only <code>getWaiting()</code> before Contract, or rolling straight back to <code>worker-v1</code>:</strong> <code>close(true)</code> causes <code>stalled</code> runs (2nd stall hits <code>maxStalledCount = 1</code> → <code>failed</code>), <code>queue.pause()</code> freezes <code>workerNew</code> globally, checking only <code>getWaiting()</code> misses 24h <code>delayed</code> v1 reminders and v1 Job Schedulers, and rolling back to <code>worker-v1</code> breaks every v2 job in Redis.</li>
</ul>
</div>

<pre><code class="language-javascript"><span class="tok-comment">// Illustrative patterns (verified live in Lessons 8.3 &amp; 8.4 and Lab 8.5)</span>
<span class="tok-comment">// 1) Fail-fast noeviction Boot Guard + dynamic cluster cap</span>
const [, policy] = await sharedRedis.config('GET', 'maxmemory-policy');
if (policy !== 'noeviction') {
  throw new Error('FATAL: Redis queue requires maxmemory-policy noeviction, got ' + policy);
}
await queue.setGlobalConcurrency(5); <span class="tok-comment">// HSET bull:&lt;queue&gt;:meta concurrency 5</span>

<span class="tok-comment">// 2) Expand-Migrate-Contract Upcaster + UnrecoverableError for corrupt payloads</span>
function normalizeNotifyPayload(raw) {
  if (raw &amp;&amp; raw.schemaVersion === 2 &amp;&amp; raw.bookingId &amp;&amp; raw.recipient?.email) return raw;
  if (raw &amp;&amp; raw.bookingId &amp;&amp; raw.email &amp;&amp; raw.slot) {
    return { schemaVersion: 2, bookingId: raw.bookingId, recipient: { email: raw.email }, window: parseSlot(raw.slot) };
  }
  throw new UnrecoverableError('INVALID_V2_PAYLOAD: missing required fields');
}</code></pre>

<h3>Live 5-point sanity check on BullMQ 5 + Redis</h3>
<p>Before taking the quiz, look at one short script actually executed against local BullMQ 5.81.6 + Redis 8.2.2 (<code>chay/job-8-6-quiz/01-kiem-nhanh-chuong-8.mjs</code>) proving five easy-to-miss runtime behaviors at once: <code>maxmemory-policy noeviction</code>, <code>getPrioritized(0,0)</code> returning highest priority instead of oldest, <code>paused</code> separated from runnable counts, <code>worker.client</code> being a <code>Promise</code>, and <code>job.delay === 0</code> after promotion while <code>job.opts.delay</code> stays intact. (All larger benchmark numbers cited inside the quiz explanations — e.g., <code>2.98×</code>, <code>798ms</code>, <code>4.2×</code>, <code>evicted_keys=337</code> — come directly from the live demo outputs of Lessons 8.1–8.5.)</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-8-6-quiz/01-kiem-nhanh-chuong-8.mjs (key assertions run live)</span>
const [, policy] = await sharedRedis.config('GET', 'maxmemory-policy');
console.log('[1] maxmemory-policy = ' + policy + ' | bootGuard = ' + (policy === 'noeviction' ? 'PASS' : 'FAIL'));

await queue.add('prio-old-low', { tag: 'old-low' }, { priority: 5 });
await new Promise((res) =&gt; setTimeout(res, 15));
await queue.add('prio-new-high', { tag: 'new-high' }, { priority: 1 });
const [topPrio] = await queue.getPrioritized(0, 0);
const allPrio = await queue.getPrioritized(0, -1);
const oldestPrio = allPrio.reduce((a, b) =&gt; (a.timestamp &lt;= b.timestamp ? a : b));

await queue.pause();
await queue.add('paused-job', { tag: 'frozen' });
await queue.add('delayed-job', { tag: 'delayed' }, { delay: 120 });
const counts = await queue.getJobCounts('waiting', 'prioritized', 'paused', 'delayed', 'active', 'completed', 'failed', 'waiting-children');

const isPromise = typeof worker.client?.then === 'function';
const pingRes = await (await worker.client).ping(); <span class="tok-comment">// must await worker.client</span></code></pre>

<div class="out">[1] maxmemory-policy = noeviction | bootGuard = PASS
[2] getPrioritized(0,0) = prio-new-high (priority=1) | trueOldest = prio-old-low (priority=5)
[3] counts: waiting=0 prioritized=2 paused=1 delayed=1 | runnable=2 backlogTotal=3
[4] worker.client isPromise=true | (await worker.client).ping() = PONG
[5] delayed completed: job.delay=0 | job.opts.delay=120 | wrongWait&gt;=120ms=true | trueWait&lt;120ms=true</div>

<h3>Chapter 8 recap in one flow</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · 8.1</span><span class="lz-t">See before users shout</span><span class="lz-d">Track 8-state counts (keeping <code>paused</code> separate), measure <code>p95</code>/<code>p99</code> wait with <code>opts.delay</code>, export Prometheus via <code>Worker.metrics</code>, harden Bull Board, and add Dead-Man's Switch alerts.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · 8.2</span><span class="lz-t">Package &amp; isolate in Compose</span><span class="lz-d">Run One Image Multiple Commands with bulkhead services, pull-based <code>--scale</code>, exec-form PID 1 + <code>stop_grace_period</code>, and <code>tmpfs</code> heartbeat probes calling <code>(await worker.client).ping()</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · 8.3</span><span class="lz-t">Scale workers &amp; protect Redis</span><span class="lz-d">Cap load live via <code>setGlobalConcurrency</code>, share <code>IORedis</code> sockets, slim Hash/<code>:events</code> RAM, measure <code>fork()</code> COW headroom, enforce <code>noeviction</code>, and shard cleanly.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · 8.4</span><span class="lz-t">Deploy &amp; evolve schemas safely</span><span class="lz-d">Hand off via <code>worker.close(false)</code>, deploy Worker v1.5 before Producer v2 + <code>upsertJobScheduler</code> v2, gate Contract across 7 states, and keep rollback bilingual.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 · 8.5</span><span class="lz-t">Prove all 5 invariants in Lab 8</span><span class="lz-d">Turn ClubPulse Ops from 0/5 to 5/5 PASS on live BullMQ + Redis and ship Milestone 8 with production Compose, boot guard, telemetry, and runbook.</span></div>
</div>

<h4>Four-layer production operations stack for BullMQ</h4>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Observability &amp; Edge</span><span class="lz-v">Prometheus scrapes per-process <code>/metrics</code> (low-cardinality labels + <code>Worker.metrics</code>); out-of-band Alertmanager runs symptom rules + Dead-Man's Switch; Bull Board sits behind Cloudflare Access/VPN + Nginx + RBAC (<code>readOnlyMode</code> vs audited <code>OPS_ADMIN</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Worker Container Fleet</span><span class="lz-v">One glibc image (<code>node:22-bookworm-slim</code>, <code>USER node</code>) split into <code>worker-email</code> and <code>worker-media</code> bulkheads; no <code>container_name</code>/host <code>ports</code>; exec-form PID 1 + <code>stop_grace_period &gt; maxJobDuration + 10s</code> + <code>tmpfs</code> atomic heartbeat.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Dedicated Redis Queue</span><span class="lz-v">Isolated <code>redis-queue</code> (never shared with LRU cache), <code>maxmemory-policy noeviction</code> verified by <code>assertNoEvictionPolicy()</code> at boot, <code>maxmemory</code> tuned from a ~50–65% starting point using <code>INFO memory</code> / <code>used_memory_peak</code> during <code>BGSAVE</code>, bounded <code>removeOnComplete</code>/<code>:events</code>, functional sharding or per-queue Cluster hash tags.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Release &amp; Schema Contract</span><span class="lz-v">Immutable SHA images built off-VPS, rolling handoff via <code>worker.close(false)</code> (avoiding <code>close(true)</code> and global <code>queue.pause()</code>), 3-phase Expand–Migrate–Contract (Worker FIRST, <code>UnrecoverableError</code>, 7-state + <code>getJobSchedulers()</code> Contract Gate), and bilingual rollback.</span></div>
</div>

<h3>How companies handle this in production</h3>
<div class="note-ct">
<p><strong>Real <code>cuongthai.com</code> (single 6 GB RAM VPS: Cloudflare → Nginx → Docker Compose) and industry incidents — mapped as Incident ⇒ Root cause ⇒ Prevention:</strong></p>
<table>
  <thead>
    <tr><th>Incident</th><th>Root cause</th><th>Prevention</th></tr>
  </thead>
  <tbody>
    <tr>
      <td><strong><code>cuongthai.com</code> VPS OOM &amp; disk full</strong> — parallel Docker builds killed with Linux OOM (<code>exit 137</code>), build cache grew to <code>7.6 GB</code> on the PostgreSQL disk, and on <code>18/08/2026</code> free disk fell to <code>1.8 GB</code> (<code>no space left on device</code>).</td>
      <td>Building Docker images directly on a small 6 GB RAM production VPS shared with PostgreSQL, without build isolation or scheduled disk cleanup.</td>
      <td>Move image builds off-VPS to a 12-core / 31 GB home machine, push to registry and only pull/swap on the VPS, set container memory limits, and run weekly VPS disk cleanup cron.</td>
    </tr>
    <tr>
      <td><strong><code>cuongthai.com</code> <code>18/08/2026</code> ~7-minute <code>502</code> outage</strong> — backend built green, pushed green, swapped green, then crash-looped continuously.</td>
      <td>Built the backend with the wrong Dockerfile (Alpine/musl base image while Prisma's engine required glibc).</td>
      <td>Standardize on one glibc base image (e.g. <code>node:22-bookworm-slim</code> + <code>USER node</code>) and run a startup/smoke check before swapping production traffic.</td>
    </tr>
    <tr>
      <td><strong><code>cuongthai.com</code> racing deploys &amp; wrong SHA</strong> — <code>03/07/2026</code> (500s from schema skew), <code>06/07/2026</code> (<code>Exited (137)</code> + orphan containers), and <code>23/09/2026</code> (26 undeployed commits leaked to GitHub).</td>
      <td>Concurrent auto-deploys on push raced each other, and the script pushed current <code>HEAD</code> instead of the exact deployed commit SHA.</td>
      <td>Replace racing push-deploys with one serialized deploy script, pin the exact commit SHA at deploy start, and hand off workers via <code>worker.close(false)</code>.</td>
    </tr>
    <tr>
      <td><strong><code>cuongthai.com</code> <code>10/10/2026</code> env leakage</strong> — 98 test files landed on the production R2 bucket and real report emails were sent to fake addresses.</td>
      <td>Local dev/test runs used live production R2 and mail credentials with no environment sandbox guard.</td>
      <td>Strictly separate dev/prod Redis, Bull Board, storage, and mail credentials with automatic sandbox mode outside production.</td>
    </tr>
    <tr>
      <td><strong>GitLab.com <code>31/01/2017</code></strong> (official postmortem <code>10/02/2017</code>) — scheduled <code>pg_dump</code> backups had been failing silently before a database outage.</td>
      <td>Version mismatch broke cron backups silently while DMARC rejected the failure alert emails.</td>
      <td>Use out-of-band Dead-Man's Switches (like CT Work's 60-second lease heartbeat scanner) so silence itself triggers an alert; pair with Stripe's 2017 idempotency keys for crash-induced replays.</td>
    </tr>
  </tbody>
</table>
<p><strong>Cross-course references already published on this site:</strong> cross-check <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-5-worker-chet-va-van-hanh">Node.js 13.5 (Worker Crashes &amp; Ops)</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-15-4-metrics-prometheus">Node.js 15.4 (Prometheus Metrics)</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-17-3-pid-1-tat-em">Node.js 17.3 (PID 1 Graceful Shutdown)</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-17-5-deploy-khong-gian-doan">Node.js 17.5 (Zero-Downtime Deploy)</a>, <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Redis 9.2 (maxmemory &amp; Eviction)</a>, <a href="/courses/redis/learn?lessonSlug=rd-12-4-giam-sat">Redis 12.4 (Redis Monitoring)</a>, <a href="/courses/docker/learn?lessonSlug=dk-1-3-vong-doi">Docker 1.3 (PID 1)</a>, <a href="/courses/docker/learn?lessonSlug=dk-9-3-thu-tu-khoi-dong">Docker 9.3 (Healthchecks)</a>, <a href="/courses/docker/learn?lessonSlug=dk-10-3-api-migration">Docker 10.3 (API &amp; Worker Compose)</a>, <a href="/courses/docker/learn?lessonSlug=dk-11-2-han-muc-137">Docker 11.2 (OOM Exit 137)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability 4.2 (Percentiles)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-1-loi-hua-danh-thuc">Observability 9.1 (Alerting)</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-5-2-mo-rong-thu-hep">Deploy VPS 5.2 (Expand–Contract)</a>, and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-1-compose-tren-vps">Deploy VPS 13.1 (Compose on VPS)</a>.</p>
</div>

<h3>What interviewers will ask</h3>
<p>Four leveled backend interview questions directly anchored in Chapter 8 — practice delivering each answer crisply with concrete trade-offs:</p>
<ul>
  <li><strong>Intern / Fresher — "Why must BullMQ run on a dedicated Redis with <code>maxmemory-policy noeviction</code> instead of sharing our API cache running <code>allkeys-lru</code> or <code>volatile-lru</code>?"</strong> — Because BullMQ stores every job across interrelated keys (<code>:wait</code>, Job Hash, <code>:id</code>, <code>:meta</code>, <code>:lock</code>, <code>:limiter</code>). Under <code>allkeys-lru</code>, Redis silently deletes queued jobs with zero producer error; under <code>volatile-lru</code>, Redis evicts TTL-bearing <code>:lock</code> and <code>:limiter</code> keys, causing duplicate stalled executions and rate-limit bypasses. Dedicated <code>redis-queue</code> + <code>noeviction</code> + a startup boot guard + alerts at 70–75% RAM protect every job.</li>
  <li><strong>Junior (1–2 yrs) — "Our Docker worker uses <code>CMD ["npm", "run", "worker"]</code>, default 10s <code>stop_grace_period</code>, and <code>HEALTHCHECK pgrep node</code>. Why do deploys cause duplicate emails and why didn't Docker catch a frozen worker?"</strong> — <code>npm</code> as PID 1 breaks clean <code>SIGTERM</code> propagation and 10s <code>SIGKILL</code> kills active jobs mid-flight, leaving them in <code>active</code> until lock expiry triggers <code>stalled</code> replays (and failing them on a 2nd stall at <code>maxStalledCount = 1</code>). Meanwhile, <code>pgrep node</code> stays green when the event loop is frozen or Redis is dead. Fix with exec-form <code>CMD ["node", "dist/worker.js"]</code> (+ <code>init: true</code>), <code>worker.close(false)</code>, <code>stop_grace_period &gt; maxJobDuration + 10s</code>, and a <code>tmpfs</code> atomic heartbeat probe checking <code>(await worker.client).ping()</code> (or <code>sharedRedis.ping()</code>).</li>
  <li><strong>Mid-level (2–3 yrs) — "Our BullMQ queue shows <code>waiting = 0</code> and <code>failed = 0</code>, yet Redis RAM keeps growing and our nightly report hasn't run in 5 days. Where do you look?"</strong> — For RAM with <code>waiting = 0</code>, inspect <code>completed</code>/<code>failed</code>/<code>delayed</code>/<code>waiting-children</code> counts, oversized <code>returnvalue</code> written into both Job Hash and Stream <code>:events</code> (default <code>maxLen = 10000</code>), and missing <code>removeOnComplete</code>/<code>removeOnFail</code> bounds — fix with tiny return values, bounded retention, and <code>trimEvents()</code>. For the missing nightly report, a removed or broken Job Scheduler leaves <code>backlog = 0, failed = 0</code>; you catch it with an out-of-band Dead-Man's Switch alerting when the worker's heartbeat key exceeds its SLA.</li>
  <li><strong>Senior (3+ yrs) — "Walk me through changing a BullMQ job payload schema from v1 to v2 with zero downtime when 24-hour delayed reminders and active Job Schedulers are in Redis — and how do you roll back safely?"</strong> — Use 3-phase Expand–Migrate–Contract: (1) deploy bilingual <code>worker-v1.5</code> FIRST with an Upcaster (supporting v1 + v2, throwing <code>UnrecoverableError</code> on corrupt payloads); (2) deploy Producer v2 AND call <code>upsertJobScheduler</code> to migrate recurring templates to v2; (3) run a paginated Contract Gate across all 7 job state sets (<code>waiting</code>, <code>prioritized</code>, <code>delayed</code>, <code>active</code>, <code>paused</code>, <code>waiting-children</code>, <code>failed</code>) plus <code>getJobSchedulers()</code>, cross-checked against <code>getJobCounts()</code> / <code>getJobSchedulersCount()</code>, before removing v1 code. To roll back safely, revert only the Producer while keeping bilingual <code>worker-v1.5</code> (with v2 fallback) running until zero v2 jobs remain — never roll straight back to <code>worker-v1</code>.</li>
</ul>

<p>Once you hit at least 7/8 and review the explanation for every question that made you pause, continue to Chapter 9 starting with Lesson 9.1 — Testing jobs and workers to test and debug async queue systems systematically.</p>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation</span><span class="lc-sub">Authoritative reference for Worker metrics, Prometheus export, global concurrency, graceful shutdown, stalled jobs, UnrecoverableError, Job Schedulers, and Redis noeviction requirements.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">taskforcesh/bullmq Source Repository</span><span class="lc-sub">Verify exact BullMQ 5.x internals: worker.close(force), worker.client Promise, maxStalledCount=1, streams.events.maxLen=10000, setGlobalConcurrency, and Redis eviction warnings.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Reference for maxmemory-policy (noeviction vs LRU), MEMORY USAGE, INFO memory, Copy-on-Write fork() behavior, Streams XTRIM, and Redis Cluster hash tags.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Official reference for process signal handling (SIGTERM), AbortController/AbortSignal, fs.renameSync atomic writes, and event-loop diagnostics.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Postmortem — Database Outage of January 31, 2017</span><span class="lc-sub">Official postmortem illustrating how scheduled cron pg_dump backups can fail silently when alert emails are blocked — the core lesson behind Dead-Man's Switches.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering (2017) — Designing Robust and Predictable APIs with Idempotency</span><span class="lc-sub">Official engineering guide on Idempotency-Key design that protects workers whenever host crashes or abrupt SIGKILLs trigger stalled replays.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.6 · Kiểm tra</span>
<h2>Kiểm tra xem giám sát, Docker worker, mở rộng Redis và deploy không mất job đã thật sự chắc chưa</h2>
<p class="lead">Tám câu hỏi tình huống sát thực tế kiểm tra trọn bộ kiến thức Chương 8: giám sát BullMQ 5 (8 trạng thái <code>getJobCounts()</code> tách riêng <code>paused</code> khỏi việc sẵn sàng chạy, độ trễ <code>p95</code>/<code>p99</code>, bẫy <code>job.delay</code> vs <code>job.opts.delay</code> sau khi promote, vì sao <code>getPrioritized(0,0)</code> là ưu tiên cao nhất chứ không phải cũ nhất, <code>Worker.metrics</code>, khóa Bull Board và cảnh báo Dead-Man's Switch); chạy worker trong Docker Compose (Một ảnh Nhiều lệnh, xung đột <code>--scale</code>, PID 1 + <code>stop_grace_period</code> và healthcheck nhịp tim gọi <code>(await worker.client).ping()</code>); mở rộng worker và Redis (<code>setGlobalConcurrency</code>, socket <code>IORedis</code> rời vs dùng chung, giải phẫu RAM, đệm <code>fork()</code> COW, <code>maxmemory-policy noeviction</code> vs <code>allkeys-lru</code>/<code>volatile-lru</code>, tách Redis theo chức năng và hash tag Cluster); cùng deploy không mất job (<code>worker.close(false)</code> vs <code>close(true)</code>, <code>worker.pause()</code> vs <code>queue.pause()</code>, <code>maxStalledCount = 1</code>, Expand–Migrate–Contract, Contract Gate 7 trạng thái và rollback an toàn). Hãy suy luận từ đúng cơ chế vận hành thật thay vì đoán mò.</p>

<div class="callout ok">
<p><strong>Mục tiêu: đạt từ 7/8 câu (12 phút).</strong> Các câu hỏi đi đúng thứ tự các bài trong Chương 8 (từ Bài 8.1 tới Bài 8.5). Hai phản xạ vận hành phân biệt kỹ sư sẵn sàng lên production với việc thức trắng chữa cháy lúc 3 giờ sáng là: (1) <strong>không bao giờ tin mặc định im lặng hay tín hiệu "xanh giả"</strong> — <code>Worker.metrics</code> mặc định tắt, <code>job.delay</code> về <code>0</code> ngay lúc job <code>delayed</code> được promote sang <code>waiting</code> (nên đến <code>completed</code> vẫn là <code>0</code>), <code>pgrep node</code> vẫn xanh khi event loop đóng băng, còn <code>allkeys-lru</code>/<code>volatile-lru</code> âm thầm xóa job và khóa của BullMQ mà không ném lỗi; và (2) <strong>deploy và đổi schema hàng đợi theo hợp đồng tường minh</strong> — PID 1 dạng exec + <code>stop_grace_period &gt; maxJobDuration + 10s</code> + <code>worker.close(false)</code>, Worker TRƯỚC Producer SAU theo Expand–Migrate–Contract, và chạy Contract Gate phân trang đủ 7 tập trạng thái + <code>getJobSchedulers()</code> trước khi xóa code v1.</p>
</div>

<h3>Từ viết tắt &amp; thuật ngữ nhanh (chia 4 nhóm theo Bài 8.1–8.4)</h3>
<p>Thay vì đọc một bảng 13 thuật ngữ dày đặc một lúc, hãy lướt nhanh 4 nhóm gọn gàng gắn đúng 4 bài cốt lõi của Chương 8 trước khi bấm giờ:</p>

<h4>Nhóm 1 · Bài 8.1 — Giám sát, cảnh báo &amp; Bull Board</h4>
<p><em>Liên tưởng đời thường:</em> <strong>Dead-Man's Switch</strong> (công tắc người chết) giống bác bảo vệ trực đêm phải bấm nút điểm danh mỗi 15 phút — ngừng bấm là chuông báo động tự reo ngay cả khi không có trộm nào phá cửa.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">8 trạng thái <code>getJobCounts()</code> &amp; <code>backlogTotal</code> (Tổng tồn đọng)</span><span class="v">BullMQ 5 đếm <code>waiting</code>, <code>prioritized</code>, <code>paused</code>, <code>active</code>, <code>delayed</code>, <code>completed</code>, <code>failed</code> và <code>waiting-children</code>. Lưu ý <code>paused</code> là job đang bị đóng băng (worker KHÔNG lấy chạy cho tới khi <code>queue.resume()</code>), nên phải tính riêng và cảnh báo riêng (<code>queue paused + backlog &gt; 0</code>); nhóm sẵn sàng chạy là <code>waiting + prioritized</code>, còn nếu cộng gộp cả 3 nhóm thì đặt tên là <code>backlogTotal = waiting + prioritized + paused</code> (đừng gọi là "ready") (↪ Đã học ở <a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Bài 8.1</a>).</span></div>
  <div class="kv"><span class="k"><code>job.delay</code> vs <code>job.opts.delay</code> &amp; <code>getPrioritized(0,0)</code></span><span class="v">Sau khi job <code>delayed</code> được chuyển sang <code>waiting</code> (promote), <code>job.delay</code> về <code>0</code> nên đến lúc <code>completed</code> nó vẫn bằng <code>0</code>; <code>job.opts.delay</code> giữ nguyên độ trễ gốc — hãy tính độ trễ chờ bằng <code>processedOn - (timestamp + (opts.delay ?? 0))</code>. Ngoài ra, <code>getPrioritized(0,0)</code> trả về job <em>có độ ưu tiên cao nhất</em> (tập sắp xếp theo điểm ưu tiên, KHÔNG phải job cũ nhất): muốn biết job cũ nhất trong <code>prioritized</code> phải quét hoặc lưu <code>timestamp</code> nhỏ nhất, hoặc an toàn hơn là tách hàng OTP riêng không dùng priority để <code>getWaiting(0,0)</code> luôn là job cũ nhất (còn <code>(-1,-1)</code> là job mới nhất).</span></div>
  <div class="kv"><span class="k"><code>Worker.metrics</code> &amp; Nhãn lực lượng thấp (Low-Cardinality)</span><span class="v"><code>queue.getMetrics('completed' | 'failed')</code> và <code>exportPrometheusMetrics()</code> luôn trả <code>0</code> nếu <code>Worker</code> quên bật <code>metrics: { maxDataPoints: MetricsTime.ONE_HOUR }</code>. Tuyệt đối không gắn <code>jobId</code>/<code>userId</code> (giá trị tăng vô hạn) làm nhãn Prometheus — chỉ giữ nhãn ít giá trị hữu hạn như <code>queue</code>, <code>state</code>, <code>error_class</code>.</span></div>
  <div class="kv"><span class="k">Dead-Man's Switch, Hysteresis &amp; Gia cố Bull Board</span><span class="v">Job Scheduler bị hỏng khiến <code>backlog = 0, failed = 0</code>, nên cho worker cập nhật khóa nhịp tim vào Redis sau mỗi lượt chạy và bộ giám sát ngoài băng (tuyệt đối không gửi qua chính hàng đợi đang giám sát!) báo động khi quá hạn SLA. Thay ngưỡng tĩnh ồn ào <code>waiting &gt; 100</code> bằng cửa sổ duy trì <code>for</code> + thời gian nghỉ (cooldown) + <strong>hysteresis</strong> (hai ngưỡng bật/tắt lệch nhau — vượt ngưỡng cao mới báo, tụt dưới ngưỡng thấp mới tắt — giống rơ-le tủ lạnh để tránh bật-tắt nhấp nháy). Khóa Bull Board (giao diện soi/thao tác tức thời, không phải kho chỉ số) sau Cloudflare Access / SSH tunnel + Nginx + phân quyền RBAC tách <code>readOnlyMode: true</code> khỏi <code>OPS_ADMIN</code> có nhật ký kiểm toán, và không lưu PII trong <code>job.data</code>.</span></div>
</div>

<h4>Nhóm 2 · Bài 8.2 — Chạy worker bằng Docker Compose</h4>
<p><em>Liên tưởng đời thường:</em> Như các quầy bếp tách biệt trong cùng nhà hàng — cùng một bộ đồng phục (một ảnh Docker), tách quầy pha nước nhanh khỏi lò nướng lâu (vách ngăn bulkhead), và tắt bếp êm bằng cách đợi chảo đang nấu chín hẳn rồi mới khóa ga (<code>stop_grace_period</code>).</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Một ảnh, Nhiều lệnh (One Image, Multiple Commands) &amp; <code>--scale</code></span><span class="v">Dựng một ảnh nền glibc duy nhất (vd. <code>node:22-bookworm-slim</code> + <code>USER node</code>) rồi tách các service vách ngăn (<code>api</code>, <code>worker-email</code>, <code>worker-media</code>). Bỏ <code>container_name:</code> và cổng host <code>ports:</code> để <code>docker compose up -d --scale worker-email=3</code> không đụng tên/cổng — worker BullMQ tự kéo việc từ Redis nên không cần load balancer (↪ Đã học ở <a href="/courses/background-jobs/learn?lessonSlug=job-8-2-docker">Bài 8.2</a>).</span></div>
  <div class="kv"><span class="k">PID 1 &amp; <code>stop_grace_period</code> (Thời gian ân hạn tắt)</span><span class="v">Tránh <code>CMD ["npm", "run", "worker"]</code> (npm dễ làm gãy đường truyền tín hiệu tắt <code>SIGTERM</code>); gọi thẳng Node dạng exec <code>CMD ["node", "dist/worker.js"]</code> (+ <code>init: true</code>) và đặt <code>stop_grace_period &gt; maxJobDuration + 10s</code> để Docker chờ <code>worker.close()</code> xong việc thay vì chém sớm bằng <code>SIGKILL</code>.</span></div>
  <div class="kv"><span class="k">Probe nhịp tim nguyên tử trên <code>tmpfs</code></span><span class="v"><code>pgrep node</code> vẫn báo xanh ngay cả khi event loop đóng băng hay mất Redis. Hãy ghi tệp nhịp tim trên <code>tmpfs</code> bằng cách kiểm <code>(await worker.client).ping()</code> (hoặc <code>sharedRedis.ping()</code> — ở BullMQ 5 <code>worker.client</code> là một <code>Promise</code>!) + <code>fs.renameSync()</code>, hoặc dùng endpoint HTTP chỉ-nội-bộ — lưu ý Compose KHÔNG tự restart container <code>unhealthy</code>.</span></div>
</div>

<h4>Nhóm 3 · Bài 8.3 — Mở rộng worker &amp; bảo vệ Redis</h4>
<p><em>Liên tưởng đời thường:</em> Vận hành Redis hàng đợi như nhà kho giữ kỷ luật thép — "đầy kệ thì từ chối nhận đơn mới chứ tuyệt đối không tự ý vứt hộp hàng khách đã gửi" (<code>noeviction</code>), và luôn chừa lối đi trống khi kiểm kê chụp ảnh kho (<code>fork()</code> COW).</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Định luật Little, <code>setGlobalConcurrency(N)</code> &amp; <code>IORedis</code> dùng chung</span><span class="v">Định luật Little (<code>L = λ × W</code>) nối số việc đang chạy, tốc độ đến và thời gian xử lý. <code>queue.setGlobalConcurrency(N)</code> ghi <code>HSET bull:&lt;queue&gt;:meta concurrency</code> để chốt trần số job chạy đồng thời toàn cụm mà không cần restart. Khi không chia sẻ kết nối, mỗi Worker tốn ~2 TCP socket (1 thường + 1 chặn); dùng chung 1 <code>IORedis</code> (<code>maxRetriesPerRequest: null</code>) giảm xuống còn 1 socket thường dùng chung + 1 <code>blockingConnection</code> riêng cho mỗi Worker để chạy <strong><code>BZPOPMIN</code></strong> (lệnh chờ chặn của Redis: ngồi đợi yên cho tới khi có job mới thay vì hỏi dồn dập) (↪ Đã học ở <a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Bài 8.3</a>).</span></div>
  <div class="kv"><span class="k">Giải phẫu RAM Redis, <code>:events</code> &amp; <code>fork()</code> COW (Sao-chép-khi-ghi)</span><span class="v">BullMQ ghi <code>returnvalue</code> vào CẢ Job Hash LẪN Stream <code>:events</code> (mặc định <code>streams.events.maxLen = 10000</code>; <code>trimEvents(N)</code> cắt xấp xỉ <code>~</code>). Đặt trần <code>removeOnComplete</code>/<code>removeOnFail</code> và trả kết quả gọn. Tài liệu Redis lưu ý <code>fork()</code> khi RDB/AOF có thể cần tới ~2× RAM trong trường hợp xấu nhất, mức thật phụ thuộc tốc độ ghi; theo kinh nghiệm vận hành (không phải con số cứng của Redis), nhiều đội đặt <code>maxmemory</code> khoảng 50–65% RAM container làm điểm khởi đầu rồi đo <code>INFO memory</code> / <code>used_memory_peak</code> lúc <code>BGSAVE</code> để chỉnh.</span></div>
  <div class="kv"><span class="k"><code>maxmemory-policy noeviction</code> (Cấm đẩy khóa) &amp; Boot Guard</span><span class="v"><code>allkeys-lru</code> âm thầm xóa job/Hash không báo lỗi, còn <code>volatile-lru</code> đẩy mất các khóa có TTL như <code>:lock</code>, <code>:limiter</code>, <code>:de:*</code>. Tách riêng <code>redis-queue</code> chạy <code>noeviction</code>, chặn ngay lúc khởi động bằng <code>assertNoEvictionPolicy()</code>, và cảnh báo ở 70–75% RAM (chạm 100% OOM thì ngay cả <code>moveToFinished</code> cũng cần chỗ ghi — phải dọn RAM bằng <code>UNLINK</code>).</span></div>
  <div class="kv"><span class="k">Tách theo chức năng vs Cluster <code>{hashTag}</code> &amp; lỗi <code>CROSSSLOT</code></span><span class="v">Mở rộng Redis sạch nhất bằng cách tách máy chủ theo nhóm việc (<code>redis-queue-critical</code> vs <code>redis-queue-bulk</code>). Trên Redis Cluster, lỗi <strong><code>CROSSSLOT</code></strong> xảy ra khi một script Lua đụng vào nhiều khóa nằm rải trên các mảnh (slot) khác nhau — hãy đặt hash tag RIÊNG cho từng hàng đợi (<code>prefix: '{labflow-email}'</code> vs <code>'{labflow-media}'</code>) để giữ khóa cùng hàng trên một mảnh mà không dồn mọi hàng lên một mảnh qua thẻ chung <code>'{bull}'</code>.</span></div>
</div>

<h4>Nhóm 4 · Bài 8.4 — Deploy không mất job &amp; đổi schema</h4>
<p><em>Liên tưởng đời thường:</em> Như sửa cầu mà không cấm xe — trước hết dạy trạm thu phí đọc được cả vé cũ lẫn vé mới (<code>worker-v1.5</code> song ngữ), sau đó mới phát vé mới (Producer v2), và chỉ dỡ máy đọc vé cũ khi không còn chiếc vé cũ nào đang đi trên cầu (Contract Gate 7 trạng thái).</p>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>worker.close(false)</code>, <code>worker.pause()</code> &amp; <code>maxStalledCount</code></span><span class="v"><code>worker.close(false)</code> ngừng nhận việc mới và làm nốt việc đang chạy êm ái, còn <code>close(true)</code> thoát sau 0 ms gây <code>stalled</code> chạy trùng. <code>queue.pause()</code> đóng băng MỌI worker toàn cục trên Redis (dùng <code>worker.pause()</code> để chỉ dừng cục bộ một worker). Mặc định <code>maxStalledCount = 1</code> chuyển job sang <code>failed</code> ngay ở lần stalled thứ 2 liên tiếp (↪ Đã học ở <a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Bài 8.4</a>).</span></div>
  <div class="kv"><span class="k">Expand–Migrate–Contract, Upcaster &amp; Contract Gate 7 trạng thái</span><span class="v">Deploy <code>worker-v1.5</code> song ngữ TRƯỚC với một <strong>Upcaster</strong> (hàm phiên dịch nhỏ chuyển dữ liệu job v1 cũ sang định dạng v2 ngay trong bộ nhớ trước khi xử lý) + <code>UnrecoverableError</code> cho payload hỏng, rồi mới deploy Producer v2 + nâng cấp <code>upsertJobScheduler</code> sang v2. Trước khi xóa code v1, quét phân trang ĐỦ 7 tập trạng thái (<code>waiting</code>, <code>prioritized</code>, <code>delayed</code>, <code>active</code>, <code>paused</code>, <code>waiting-children</code>, <code>failed</code>) + <code>getJobSchedulers()</code>, đối chiếu với <code>getJobCounts()</code> và <code>getJobSchedulersCount()</code>.</span></div>
  <div class="kv"><span class="k">Quay lui an toàn (Safe Rollback)</span><span class="v">Tuyệt đối không lùi worker thẳng về <code>worker-v1</code> cũ khi Redis còn job v2 (job v2 sẽ vỡ hàng loạt). Hãy lùi Producer về v1 (hoặc tắt feature flag) trong khi giữ <code>worker-v1.5</code> song ngữ (có fallback v2) chạy tiếp tới khi sạch bóng job v2.</span></div>
</div>

<h3>Tự kiểm trước khi làm</h3>
<p>Dành 30 giây rà lại năm nhóm mục tiêu ngắn dưới đây. Ý nào còn mơ hồ, mở lại đúng bài gắn link trước khi bấm giờ:</p>

<h4>1. Giám sát: độ dài hàng đợi, độ trễ, lỗi &amp; cảnh báo</h4>
<ul>
  <li>Phân tách <code>getJobCounts()</code> thành nhóm sẵn sàng chạy (<code>waiting + prioritized</code>), nhóm đóng băng <code>paused</code> (cảnh báo riêng <code>queue paused + backlog &gt; 0</code>; nếu gộp cả ba thì đặt tên là <code>backlogTotal</code>) và <code>delayed</code> hẹn giờ; tính độ trễ chờ đúng bằng <code>job.opts.delay</code> (vì <code>job.delay</code> về <code>0</code> ngay lúc promote); hiểu rõ <code>getPrioritized(0,0)</code> là ưu tiên cao nhất chứ không phải cũ nhất (phải quét <code>timestamp</code> hoặc tách hàng OTP riêng); bật <code>Worker.metrics</code> để xuất Prometheus và giữ nhãn lực lượng thấp (<a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Bài 8.1</a>).</li>
  <li>Thiết kế cảnh báo theo triệu chứng có cửa sổ duy trì <code>for</code> + cooldown/hysteresis + Dead-Man's Switch ngoài băng, và khóa Bull Board sau Access/VPN + Nginx + phân quyền RBAC (<code>readOnlyMode</code> tách khỏi <code>OPS_ADMIN</code> có audit log) (<a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Bài 8.1</a>).</li>
</ul>

<h4>2. Chạy worker bằng Docker Compose</h4>
<ul>
  <li>Tổ chức mô hình Một ảnh Nhiều lệnh trên <code>node:22-bookworm-slim</code> + <code>USER node</code>, tách vách ngăn <code>worker-email</code> với <code>worker-media</code>, bỏ <code>container_name</code> và cổng host <code>ports</code> để <code>--scale</code> kéo việc tự động, và cộng tổng ngân sách RAM cùng kết nối PostgreSQL/Redis (<a href="/courses/background-jobs/learn?lessonSlug=job-8-2-docker">Bài 8.2</a>).</li>
  <li>Đảm bảo tắt êm bằng dạng exec <code>CMD ["node", "dist/worker.js"]</code> + <code>init: true</code> + <code>worker.close()</code> + <code>stop_grace_period &gt; maxJobDuration + 10s</code>, và phát hiện event loop đơ hoặc mất Redis bằng probe nhịp tim nguyên tử trên <code>tmpfs</code> gọi <code>(await worker.client).ping()</code> (hoặc <code>sharedRedis.ping()</code>) thay cho <code>pgrep node</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-8-2-docker">Bài 8.2</a>).</li>
</ul>

<h4>3. Mở rộng worker và Redis</h4>
<ul>
  <li>Áp dụng định luật Little, chốt trần toàn cụm trực tiếp bằng <code>queue.setGlobalConcurrency(N)</code>, tiết kiệm TCP socket bằng 1 <code>IORedis</code> dùng chung (1 socket thường chung + 1 <code>blockingConnection</code> mỗi Worker, so với ~2/worker khi không chia sẻ), thu gọn RAM Job Hash + Stream <code>:events</code>, và đặt <code>maxmemory</code> khoảng 50–65% RAM làm điểm khởi đầu (theo kinh nghiệm vận hành) rồi đo <code>INFO memory</code> / <code>used_memory_peak</code> lúc <code>BGSAVE</code> cho <code>fork()</code> COW (<a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Bài 8.3</a>).</li>
  <li>Giải thích vì sao cả <code>allkeys-lru</code> lẫn <code>volatile-lru</code> đều phá hỏng BullMQ, chốt cứng <code>maxmemory-policy noeviction</code> bằng <code>assertNoEvictionPolicy()</code> lúc boot (cảnh báo từ 70–75% và giải phóng RAM bằng <code>UNLINK</code> khi kẹt), và mở rộng Redis bằng tách chức năng hoặc hash tag riêng từng hàng trên Cluster (<a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Bài 8.3</a>).</li>
</ul>

<h4>4. Deploy mà không mất job</h4>
<ul>
  <li>Phân biệt rạch ròi <code>worker.close(false)</code> vs <code>close(true)</code>, <code>worker.pause()</code> vs <code>queue.pause()</code>, và giải thích cách <code>maxStalledCount = 1</code> mặc định của BullMQ đánh trượt job ở lần stalled thứ 2 liên tiếp (<a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Bài 8.4</a>).</li>
  <li>Thực thi trọn 3 pha Expand–Migrate–Contract (Worker v1.5 TRƯỚC, Producer v2 + <code>upsertJobScheduler</code> v2 SAU, Contract Gate phân trang đủ 7 tập trạng thái + <code>getJobSchedulers()</code> CUỐI), dừng payload hỏng ngay lượt 1 bằng <code>UnrecoverableError</code> và rollback an toàn không làm vỡ job v2 (<a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Bài 8.4</a>).</li>
</ul>

<h4>5. Tổng hợp vận hành &amp; 5 điều kiện bất biến Lab 8</h4>
<ul>
  <li>Kiểm chứng trọn 5 check của ClubPulse Ops và Mốc dự án 8 — Prometheus <code>Worker.metrics</code> + Dead-Man's Switch, probe nhịp tim + tắt êm 0 stalled, <code>setGlobalConcurrency</code> + shared socket + Hash gọn, Boot Guard <code>noeviction</code> + sống sót 5/5 job VIP, và Contract Gate v1→v2 không gián đoạn (<a href="/courses/background-jobs/learn?lessonSlug=job-8-5-lab">Bài 8.5</a>).</li>
</ul>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy 1 — các bẫy "xanh giả" âm thầm trong giám sát, cảnh báo và Docker Compose (<a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Bài 8.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-8-2-docker">Bài 8.2</a>):</strong></p>
<ul>
  <li><strong>Đọc <code>job.delay</code> sau promote, tưởng nhầm <code>getPrioritized(0,0)</code> là "cũ nhất" hoặc quên bật <code>Worker.metrics</code>:</strong> sau khi job <code>delayed</code> được promote sang <code>waiting</code>, <code>job.delay</code> về <code>0</code> nên đến lúc <code>completed</code> nó vẫn bằng <code>0</code> (phải dùng <code>job.opts.delay</code>); <code>getWaiting(0,0)</code> bỏ qua job OTP có <code>priority</code> còn <code>getPrioritized(0,0)</code> trả job <em>ưu tiên cao nhất</em> chứ không phải cũ nhất (phải quét <code>timestamp</code> hoặc tách hàng OTP riêng không dùng priority); còn quên bật <code>Worker.metrics</code> khiến <code>getMetrics()</code> bằng <code>0</code> mãi mãi.</li>
  <li><strong>Cảnh báo theo <code>waiting &gt; 100</code> tĩnh thiếu Dead-Man's Switch hoặc đẩy tin báo cháy vào chính hàng đợi đó:</strong> đỉnh tải ngắn đánh thức trực ca vô ích, scheduler chết im lặng có <code>backlog=0, failed=0</code>, và cảnh báo đi qua hàng đang bị pause/OOM sẽ chết luôn cùng sự cố.</li>
  <li><strong>Dùng <code>CMD ["npm", "run", "worker"]</code>, <code>stop_grace_period</code> mặc định 10s, khóa <code>container_name</code>/cổng host <code>ports</code>, healthcheck <code>pgrep node</code> hay gọi trần <code>worker.client.ping()</code>:</strong> <code>npm</code> làm gãy đường truyền <code>SIGTERM</code>, <code>SIGKILL</code> gây <code>stalled</code> chạy trùng, cố định tên/cổng làm hỏng <code>--scale</code>, <code>pgrep node</code> vẫn báo <code>healthy</code> dù event loop treo hoặc mất Redis (Compose không tự restart container <code>unhealthy</code>), và ở BullMQ 5 <code>worker.client</code> là <code>Promise</code> nên gọi <code>worker.client.ping()</code> không có <code>await</code> sẽ ném <code>TypeError</code>.</li>
</ul>
</div>

<pre><code class="language-javascript"><span class="tok-comment">// Mẫu minh họa (đã kiểm chứng chạy thật ở Bài 8.1, 8.2, Lab 8.5 và mục kiểm nhanh bên dưới)</span>
<span class="tok-comment">// 1) Tính độ trễ chờ đúng (dùng opts.delay) + tách hàng OTP riêng không dùng priority + Worker.metrics</span>
const worker = new Worker('labflow-email', processor, {
  connection: sharedRedis,
  metrics: { maxDataPoints: MetricsTime.ONE_HOUR },
});
worker.on('completed', (job) =&gt; {
  const scheduledAt = job.timestamp + (job.opts.delay ?? 0); <span class="tok-comment">// KHÔNG dùng job.delay (= 0 sau promote)</span>
  const queueWaitMs = Math.max(0, job.processedOn - scheduledAt);
  recordQueueWaitHistogram(queueWaitMs);
});
<span class="tok-comment">// Cách an toàn nhất: tách OTP sang hàng đợi riêng không priority để getWaiting(0, 0) luôn là cũ nhất</span>
const [oldestOtp] = await otpQueue.getWaiting(0, 0);

<span class="tok-comment">// 2) Ping kiểm nhịp tim (await worker.client, hoặc sharedRedis.ping()) + bắt SIGTERM tắt êm</span>
const pong = await (await worker.client).ping(); <span class="tok-comment">// worker.client là Promise trong BullMQ 5</span>
process.on('SIGTERM', async () =&gt; {
  await worker.close(); <span class="tok-comment">// force=false: ngừng nhận job mới, làm nốt job active</span>
  await sharedRedis.quit();
  process.exit(0);
});</code></pre>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy 2 — các bẫy mất dữ liệu âm thầm khi mở rộng Redis và deploy (<a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Bài 8.3</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Bài 8.4</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-8-5-lab">Bài 8.5</a>):</strong></p>
<ul>
  <li><strong>Tưởng <code>volatile-lru</code> an toàn cho BullMQ hoặc đặt <code>maxmemory</code> sát 100% RAM container:</strong> <code>allkeys-lru</code> âm thầm xóa job đang chờ, còn <code>volatile-lru</code> xóa các khóa có TTL như <code>:lock</code>, <code>:limiter</code>, <code>:de:*</code>; đặt <code>maxmemory</code> quá sát không chừa đệm Copy-on-Write cho <code>fork()</code> RDB/AOF (Redis lưu ý trường hợp xấu nhất có thể tốn tới ~2× RAM tùy tốc độ ghi — nhiều đội đặt ~50–65% làm điểm khởi đầu rồi đo <code>INFO memory</code> / <code>used_memory_peak</code> lúc <code>BGSAVE</code> để tránh Linux OOM <code>exit 137</code>).</li>
  <li><strong>Dùng chung thẻ băm <code>prefix: '{bull}'</code> trên Redis Cluster hoặc trả <code>returnvalue</code> phình to:</strong> chung thẻ băm dồn mọi hàng đợi vào đúng một shard nóng, còn trả về object 4 KB làm phình cả Job Hash lẫn Stream <code>:events</code> (mặc định <code>maxLen = 10000</code>).</li>
  <li><strong>Gọi <code>worker.close(true)</code> / <code>queue.pause()</code> lúc deploy, chỉ kiểm <code>getWaiting()</code> trước Contract hoặc lùi thẳng về <code>worker-v1</code>:</strong> <code>close(true)</code> gây <code>stalled</code> (lần 2 dính <code>maxStalledCount = 1</code> → <code>failed</code>), <code>queue.pause()</code> khóa luôn <code>workerNew</code> toàn cục, chỉ kiểm <code>getWaiting()</code> bỏ sót nhắc lịch 24h ở <code>delayed</code> và Job Scheduler v1, còn lùi thẳng về <code>worker-v1</code> làm vỡ mọi job v2 đang trong Redis.</li>
</ul>
</div>

<pre><code class="language-javascript"><span class="tok-comment">// Mẫu minh họa (đã kiểm chứng chạy thật ở Bài 8.3, 8.4 và Lab 8.5)</span>
<span class="tok-comment">// 1) Chốt kiểm noeviction lúc boot + đặt trần song song toàn cụm</span>
const [, policy] = await sharedRedis.config('GET', 'maxmemory-policy');
if (policy !== 'noeviction') {
  throw new Error('FATAL: Redis queue requires maxmemory-policy noeviction, got ' + policy);
}
await queue.setGlobalConcurrency(5); <span class="tok-comment">// HSET bull:&lt;queue&gt;:meta concurrency 5</span>

<span class="tok-comment">// 2) Upcaster Expand-Migrate-Contract + UnrecoverableError cho payload hỏng</span>
function normalizeNotifyPayload(raw) {
  if (raw &amp;&amp; raw.schemaVersion === 2 &amp;&amp; raw.bookingId &amp;&amp; raw.recipient?.email) return raw;
  if (raw &amp;&amp; raw.bookingId &amp;&amp; raw.email &amp;&amp; raw.slot) {
    return { schemaVersion: 2, bookingId: raw.bookingId, recipient: { email: raw.email }, window: parseSlot(raw.slot) };
  }
  throw new UnrecoverableError('INVALID_V2_PAYLOAD: missing required fields');
}</code></pre>

<h3>Chạy kiểm nhanh 5 cơ chế ngay trên BullMQ 5 + Redis</h3>
<p>Trước khi làm bài kiểm tra, xem một script ngắn chạy thật trên BullMQ 5.81.6 + Redis 8.2.2 (<code>chay/job-8-6-quiz/01-kiem-nhanh-chuong-8.mjs</code>) chứng minh cùng lúc 5 chi tiết rất dễ nhầm: <code>maxmemory-policy noeviction</code>, <code>getPrioritized(0,0)</code> trả về job ưu tiên cao nhất chứ không phải cũ nhất, tách <code>paused</code> khỏi số job sẵn sàng chạy, <code>worker.client</code> là một <code>Promise</code>, và <code>job.delay === 0</code> sau khi promote trong khi <code>job.opts.delay</code> giữ nguyên. (Mọi số đo lớn hơn trích trong phần giải thích đáp án — như <code>2,98×</code>, <code>798ms</code>, <code>4,2×</code>, <code>evicted_keys=337</code> — đều lấy trực tiếp từ output chạy thật của Bài 8.1–8.5.)</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-8-6-quiz/01-kiem-nhanh-chuong-8.mjs (các kiểm chứng cốt lõi chạy thật)</span>
const [, policy] = await sharedRedis.config('GET', 'maxmemory-policy');
console.log('[1] maxmemory-policy = ' + policy + ' | bootGuard = ' + (policy === 'noeviction' ? 'PASS' : 'FAIL'));

await queue.add('prio-old-low', { tag: 'old-low' }, { priority: 5 });
await new Promise((res) =&gt; setTimeout(res, 15));
await queue.add('prio-new-high', { tag: 'new-high' }, { priority: 1 });
const [topPrio] = await queue.getPrioritized(0, 0);
const allPrio = await queue.getPrioritized(0, -1);
const oldestPrio = allPrio.reduce((a, b) =&gt; (a.timestamp &lt;= b.timestamp ? a : b));

await queue.pause();
await queue.add('paused-job', { tag: 'frozen' });
await queue.add('delayed-job', { tag: 'delayed' }, { delay: 120 });
const counts = await queue.getJobCounts('waiting', 'prioritized', 'paused', 'delayed', 'active', 'completed', 'failed', 'waiting-children');

const isPromise = typeof worker.client?.then === 'function';
const pingRes = await (await worker.client).ping(); <span class="tok-comment">// bắt buộc await worker.client</span></code></pre>

<div class="out">[1] maxmemory-policy = noeviction | bootGuard = PASS
[2] getPrioritized(0,0) = prio-new-high (priority=1) | trueOldest = prio-old-low (priority=5)
[3] counts: waiting=0 prioritized=2 paused=1 delayed=1 | runnable=2 backlogTotal=3
[4] worker.client isPromise=true | (await worker.client).ping() = PONG
[5] delayed completed: job.delay=0 | job.opts.delay=120 | wrongWait&gt;=120ms=true | trueWait&lt;120ms=true</div>

<h3>Ôn nhanh mạch Chương 8 trong một dòng chảy</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · 8.1</span><span class="lz-t">Thấy trước khi khách kêu</span><span class="lz-d">Theo dõi 8 trạng thái (tách riêng <code>paused</code>), đo <code>p95</code>/<code>p99</code> chờ bằng <code>opts.delay</code>, xuất Prometheus qua <code>Worker.metrics</code>, khóa Bull Board và đặt Dead-Man's Switch.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · 8.2</span><span class="lz-t">Đóng gói &amp; cô lập trong Compose</span><span class="lz-d">Dùng Một ảnh Nhiều lệnh tách vách ngăn service, <code>--scale</code> kéo việc tự động, PID 1 dạng exec + <code>stop_grace_period</code> và probe nhịp tim <code>tmpfs</code> gọi <code>(await worker.client).ping()</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · 8.3</span><span class="lz-t">Mở rộng worker &amp; bảo vệ Redis</span><span class="lz-d">Chốt trần tải bằng <code>setGlobalConcurrency</code>, gom socket <code>IORedis</code>, làm gọn RAM Hash/<code>:events</code>, đo đệm <code>fork()</code> COW, khóa cứng <code>noeviction</code> và tách shard sạch.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · 8.4</span><span class="lz-t">Deploy &amp; đổi schema không rơi việc</span><span class="lz-d">Bàn giao bằng <code>worker.close(false)</code>, deploy Worker v1.5 trước Producer v2 + <code>upsertJobScheduler</code> v2, chốt Contract Gate 7 trạng thái và giữ rollback song ngữ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 · 8.5</span><span class="lz-t">Chứng minh đủ 5 bất biến ở Lab 8</span><span class="lz-d">Đưa ClubPulse Ops từ 0/5 lên 5/5 PASS trên BullMQ + Redis thật và đóng gói Mốc dự án 8 gồm Compose production, boot guard, telemetry và runbook.</span></div>
</div>

<h4>Chồng 4 tầng vận hành BullMQ trên production</h4>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Quan sát &amp; Cửa biên</span><span class="lz-v">Prometheus quét <code>/metrics</code> từng tiến trình (nhãn lực lượng thấp + <code>Worker.metrics</code>); Alertmanager ngoài băng chạy quy tắc theo triệu chứng + Dead-Man's Switch; Bull Board khóa sau Cloudflare Access/VPN + Nginx + RBAC (<code>readOnlyMode</code> tách khỏi <code>OPS_ADMIN</code> có audit log).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Đội container Worker</span><span class="lz-v">Một ảnh glibc (<code>node:22-bookworm-slim</code>, <code>USER node</code>) tách thành hai vách ngăn <code>worker-email</code> và <code>worker-media</code>; không <code>container_name</code>/cổng host <code>ports</code>; PID 1 dạng exec + <code>stop_grace_period &gt; maxJobDuration + 10s</code> + nhịp tim nguyên tử trên <code>tmpfs</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Redis Hàng đợi riêng biệt</span><span class="lz-v">Tách riêng <code>redis-queue</code> (không dùng chung cache LRU), chốt <code>maxmemory-policy noeviction</code> qua <code>assertNoEvictionPolicy()</code> lúc boot, đặt <code>maxmemory</code> khởi đầu ~50–65% RAM rồi tinh chỉnh theo <code>INFO memory</code> / <code>used_memory_peak</code> lúc <code>BGSAVE</code>, giới hạn <code>removeOnComplete</code>/<code>:events</code>, tách theo chức năng hoặc dùng hash tag riêng trên Cluster.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Phát hành &amp; Hợp đồng Schema</span><span class="lz-v">Ảnh bất biến chốt theo SHA dựng ngoài VPS, bàn giao êm qua <code>worker.close(false)</code> (tránh <code>close(true)</code> và <code>queue.pause()</code> toàn cục), 3 pha Expand–Migrate–Contract (Worker TRƯỚC, <code>UnrecoverableError</code>, Contract Gate 7 trạng thái + <code>getJobSchedulers()</code>) và rollback song ngữ.</span></div>
</div>

<h3>Ở công ty làm thế nào</h3>
<div class="note-ct">
<p><strong>Các sự cố thật trên <code>cuongthai.com</code> (một VPS 6 GB RAM: Cloudflare → Nginx → Docker Compose) và trong ngành — tách rõ Sự cố ⇒ Nguyên nhân ⇒ Cách phòng:</strong></p>
<table>
  <thead>
    <tr><th>Sự cố</th><th>Nguyên nhân</th><th>Cách phòng</th></tr>
  </thead>
  <tbody>
    <tr>
      <td><strong><code>cuongthai.com</code> OOM &amp; đầy đĩa VPS</strong> — build Docker song song bị hệ điều hành giết do hết RAM (<code>exit 137</code>), cache build phình tới <code>7,6 GB</code> trên đĩa PostgreSQL, và ngày <code>18/08/2026</code> đĩa trống tụt còn <code>1,8 GB</code> (<code>no space left on device</code>).</td>
      <td>Build ảnh Docker trực tiếp trên VPS production nhỏ 6 GB RAM dùng chung với PostgreSQL, chưa tách máy build và chưa có lịch dọn đĩa.</td>
      <td>Chuyển việc build sang máy nhà 12 nhân / 31 GB rồi đẩy registry để VPS chỉ kéo ảnh và tráo container, đặt trần RAM từng container và chạy cron dọn đĩa hằng tuần.</td>
    </tr>
    <tr>
      <td><strong><code>cuongthai.com</code> <code>18/08/2026</code> API chết <code>502</code> ~7 phút</strong> — ảnh backend build xanh, đẩy xanh, tráo xanh rồi khởi động lại vô tận.</td>
      <td>Dựng ảnh bằng nhầm Dockerfile nền Alpine/musl trong khi engine Prisma cần thư viện glibc.</td>
      <td>Thống nhất một ảnh nền glibc (vd. <code>node:22-bookworm-slim</code> + <code>USER node</code>) và đặt cửa kiểm khởi động/smoke-test trước khi tráo lưu lượng thật.</td>
    </tr>
    <tr>
      <td><strong><code>cuongthai.com</code> deploy đua nhau &amp; lệch SHA</strong> — <code>03/07/2026</code> (500 do lệch schema), <code>06/07/2026</code> (<code>Exited (137)</code> + container mồ côi) và <code>23/09/2026</code> (đẩy lọt 26 commit chưa deploy lên GitHub).</td>
      <td>Hai luồng tự deploy khi push đua nhau, còn script đẩy <code>HEAD</code> hiện tại thay vì đúng SHA đã deploy.</td>
      <td>Chuyển sang một script deploy tuần tự duy nhất, chốt cứng mã SHA ngay lúc bắt đầu và bàn giao worker bằng <code>worker.close(false)</code>.</td>
    </tr>
    <tr>
      <td><strong><code>cuongthai.com</code> <code>10/10/2026</code> lọt môi trường thật</strong> — 98 tệp rác test nằm trên bucket R2 production và email báo cáo thật gửi tới địa chỉ giả.</td>
      <td>Chạy test/dev trên máy cá nhân với khóa R2 và email thật mà chưa bật hộp cát theo môi trường.</td>
      <td>Tách tuyệt đối Redis, Bull Board, lưu trữ và email giữa dev với prod, tự động bật hộp cát ngoài production.</td>
    </tr>
    <tr>
      <td><strong>GitLab.com <code>31/01/2017</code></strong> (postmortem chính thức <code>10/02/2017</code>) — sao lưu cron <code>pg_dump</code> định kỳ hỏng âm thầm trước sự cố cơ sở dữ liệu.</td>
      <td>Lệch phiên bản làm hỏng cron sao lưu còn email báo lỗi bị DMARC từ chối.</td>
      <td>Đặt Dead-Man's Switch ngoài băng (như bộ quét lease + heartbeat 60 giây của CT Work) để sự im lặng tự báo động; kết hợp idempotency key của Stripe (2017) cho mọi lượt chạy lại sau sập nguồn.</td>
    </tr>
  </tbody>
</table>
<p><strong>Các bài liên quan đã xuất bản trên web để đối chiếu thêm:</strong> xem <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-5-worker-chet-va-van-hanh">Node.js 13.5 (Khi worker chết &amp; vận hành)</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-15-4-metrics-prometheus">Node.js 15.4 (Metric Prometheus)</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-17-3-pid-1-tat-em">Node.js 17.3 (PID 1 tắt êm)</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-17-5-deploy-khong-gian-doan">Node.js 17.5 (Deploy không gián đoạn)</a>, <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Redis 9.2 (maxmemory &amp; đẩy khóa)</a>, <a href="/courses/redis/learn?lessonSlug=rd-12-4-giam-sat">Redis 12.4 (Giám sát Redis)</a>, <a href="/courses/docker/learn?lessonSlug=dk-1-3-vong-doi">Docker 1.3 (PID 1)</a>, <a href="/courses/docker/learn?lessonSlug=dk-9-3-thu-tu-khoi-dong">Docker 9.3 (Healthcheck)</a>, <a href="/courses/docker/learn?lessonSlug=dk-10-3-api-migration">Docker 10.3 (Compose API &amp; Worker)</a>, <a href="/courses/docker/learn?lessonSlug=dk-11-2-han-muc-137">Docker 11.2 (OOM Exit 137)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability 4.2 (Phân vị)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-1-loi-hua-danh-thuc">Observability 9.1 (Cảnh báo)</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-5-2-mo-rong-thu-hep">Deploy VPS 5.2 (Mở rộng &amp; Thu hẹp)</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-1-compose-tren-vps">Deploy VPS 13.1 (Compose trên VPS)</a>.</p>
</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Bốn câu hỏi phỏng vấn backend phân cấp gắn trực tiếp với Chương 8 — hãy tập trả lời ngắn gọn, chỉ rõ đánh đổi kỹ thuật:</p>
<ul>
  <li><strong>Thực tập / Fresher — "Vì sao BullMQ bắt buộc chạy trên một Redis riêng với <code>maxmemory-policy noeviction</code> thay vì dùng chung Redis cache chạy <code>allkeys-lru</code> hay <code>volatile-lru</code>?"</strong> — Vì BullMQ lưu mỗi job qua nhiều khóa liên đới (<code>:wait</code>, Job Hash, <code>:id</code>, <code>:meta</code>, <code>:lock</code>, <code>:limiter</code>). Dưới <code>allkeys-lru</code>, Redis âm thầm xóa job mà không báo lỗi cho producer; dưới <code>volatile-lru</code>, Redis đẩy mất các khóa có TTL như <code>:lock</code> và <code>:limiter</code>, gây chạy trùng stalled và phá vỡ rate limit. Tách riêng <code>redis-queue</code> + <code>noeviction</code> + chốt kiểm lúc boot + cảnh báo ở 70–75% RAM mới bảo vệ được mọi job.</li>
  <li><strong>Junior (1–2 năm) — "Worker Docker nhà mình dùng <code>CMD ["npm", "run", "worker"]</code>, <code>stop_grace_period</code> mặc định 10s và <code>HEALTHCHECK pgrep node</code>. Vì sao deploy bị gửi trùng email và Docker không bắt được lúc worker bị đơ?"</strong> — <code>npm</code> làm PID 1 làm gãy chuyển tiếp <code>SIGTERM</code>, còn <code>SIGKILL</code> sau 10s chém ngang job đang chạy khiến job kẹt ở <code>active</code> tới khi hết lock rồi chạy lại <code>stalled</code> (lần 2 chạm <code>maxStalledCount = 1</code> chuyển <code>failed</code>). Trong khi đó, <code>pgrep node</code> vẫn xanh dù event loop đóng băng hay Redis chết. Sửa bằng dạng exec <code>CMD ["node", "dist/worker.js"]</code> (+ <code>init: true</code>), <code>worker.close(false)</code>, <code>stop_grace_period &gt; maxJobDuration + 10s</code>, và probe nhịp tim nguyên tử trên <code>tmpfs</code> có kiểm <code>(await worker.client).ping()</code> (hoặc <code>sharedRedis.ping()</code>).</li>
  <li><strong>Mid-level (2–3 năm) — "Hàng đợi BullMQ báo <code>waiting = 0</code> và <code>failed = 0</code>, nhưng RAM Redis cứ tăng dần còn báo cáo đêm đã ngừng chạy 5 ngày rồi. Bạn điều tra từ đâu?"</strong> — Với RAM tăng khi <code>waiting = 0</code>, soi số lượng <code>completed</code>/<code>failed</code>/<code>delayed</code>/<code>waiting-children</code>, <code>returnvalue</code> quá to bị ghi vào cả Job Hash lẫn Stream <code>:events</code> (mặc định <code>maxLen = 10000</code>), và thiếu trần <code>removeOnComplete</code>/<code>removeOnFail</code> — khắc phục bằng trả kết quả gọn, giới hạn lưu giữ và <code>trimEvents()</code>. Với báo cáo đêm mất tích, Job Scheduler bị xóa hay lỗi khiến <code>backlog = 0, failed = 0</code>; phải đặt Dead-Man's Switch ngoài băng báo động khi khóa nhịp tim của worker quá hạn SLA.</li>
  <li><strong>Senior (3+ năm) — "Hãy mô tả quy trình đổi schema payload job BullMQ từ v1 sang v2 không gián đoạn khi Redis đang có nhắc lịch <code>delayed</code> 24 giờ và Job Scheduler đang chạy — và cách rollback an toàn?"</strong> — Chạy Expand–Migrate–Contract 3 pha: (1) deploy <code>worker-v1.5</code> song ngữ TRƯỚC với Upcaster (hỗ trợ cả v1 và v2, ném <code>UnrecoverableError</code> cho payload hỏng); (2) deploy Producer v2 VÀ gọi <code>upsertJobScheduler</code> cập nhật mẫu lặp sang v2; (3) chạy Contract Gate phân trang quét đủ 7 tập trạng thái (<code>waiting</code>, <code>prioritized</code>, <code>delayed</code>, <code>active</code>, <code>paused</code>, <code>waiting-children</code>, <code>failed</code>) cộng <code>getJobSchedulers()</code>, đối chiếu <code>getJobCounts()</code> / <code>getJobSchedulersCount()</code> rồi mới xóa code v1. Khi rollback an toàn, chỉ lùi Producer còn giữ <code>worker-v1.5</code> song ngữ (có fallback v2) chạy tiếp tới khi hết job v2 — tuyệt đối không lùi thẳng về <code>worker-v1</code>.</li>
</ul>

<p>Khi đã đạt tối thiểu 7/8 và đọc kỹ giải thích cho từng câu làm bạn phân vân, hãy bước sang Chương 9 bắt đầu với Bài 9.1 — Test job và worker để biết cách test và gỡ lỗi hệ thống hàng đợi bất đồng bộ một cách bài bản.</p>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ</span><span class="lc-sub">Tài liệu gốc về Worker metrics, xuất Prometheus, global concurrency, tắt êm, stalled jobs, UnrecoverableError, Job Scheduler và yêu cầu Redis noeviction.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Kho mã nguồn taskforcesh/bullmq</span><span class="lc-sub">Đối chiếu trực tiếp mã nguồn BullMQ 5.x: worker.close(force), worker.client Promise, maxStalledCount=1, streams.events.maxLen=10000, setGlobalConcurrency và cảnh báo eviction.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Tra cứu chính thức về maxmemory-policy (noeviction vs LRU), MEMORY USAGE, INFO memory, cơ chế fork() Copy-on-Write, XTRIM Streams và hash tag Redis Cluster.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức Node.js</span><span class="lc-sub">Tra cứu về xử lý tín hiệu tiến trình (SIGTERM), AbortController/AbortSignal, ghi tệp nguyên tử fs.renameSync và chẩn đoán event loop.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Postmortem GitLab.com — Sự cố cơ sở dữ liệu ngày 31/01/2017</span><span class="lc-sub">Báo cáo sự cố chính thức cho thấy sao lưu cron pg_dump có thể hỏng âm thầm khi email báo lỗi bị chặn — bài học gốc cho mẫu Dead-Man's Switch.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering (2017) — Thiết kế API ổn định và dự đoán được với Idempotency</span><span class="lc-sub">Bài viết kỹ thuật chính thức về Idempotency-Key giúp bảo vệ worker mỗi khi sập máy chủ hay SIGKILL kích hoạt chạy lại stalled.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A developer builds a Prometheus /metrics exporter for LabFlow's BullMQ 5 queue and hits three bugs: (1) queue.getMetrics('completed').meta.count stays 0 because Worker omits metrics: { maxDataPoints }; (2) inside 'completed', queue wait for a 24-hour delayed reminder is computed as job.processedOn - (job.timestamp + job.delay), showing a fake ~24-hour wait spike; and (3) oldest_waiting_seconds calls ONLY queue.getWaiting(0, 0) while VIP OTP jobs use priority: 1. Which option fixes all three bugs accurately?|||Một lập trình viên dựng endpoint /metrics Prometheus cho hàng đợi BullMQ 5 của LabFlow và gặp ba lỗi: (1) queue.getMetrics('completed').meta.count luôn bằng 0 vì Worker quên bật metrics: { maxDataPoints }; (2) trong sự kiện 'completed', độ trễ chờ của job nhắc lịch 24 giờ tính bằng job.processedOn - (job.timestamp + job.delay) làm vọt giả ~24 giờ; và (3) oldest_waiting_seconds CHỈ gọi queue.getWaiting(0, 0) dù job OTP dùng priority: 1. Phương án nào sửa đúng cả ba lỗi?",
            "options": [
              "Skip Worker metrics (Queue records getMetrics() automatically), subtract (job.opts.delay ?? 0) for queue wait, and isolate VIP OTP jobs onto their own dedicated non-prioritized queue so getWaiting(0, 0) always returns the oldest OTP job.|||Bỏ qua cấu hình metrics trên Worker (vì Queue tự ghi getMetrics()), trừ (job.opts.delay ?? 0) khi tính độ trễ chờ, và tách job OTP sang một hàng đợi riêng không dùng priority để getWaiting(0, 0) luôn trả về job OTP cũ nhất.",
              "Enable Worker metrics: { maxDataPoints: MetricsTime.ONE_HOUR }, keep job.delay in the wait formula (it preserves the original delay at completed), and isolate VIP OTP jobs onto their own dedicated non-prioritized queue.|||Bật Worker metrics: { maxDataPoints: MetricsTime.ONE_HOUR }, giữ nguyên job.delay trong công thức chờ (vì nó giữ nguyên độ trễ gốc lúc completed), và tách job OTP sang một hàng đợi riêng không dùng priority.",
              "Enable Worker metrics: { maxDataPoints: MetricsTime.ONE_HOUR }, subtract (job.opts.delay ?? 0) (job.delay becomes 0 on promotion), and isolate OTP on a dedicated non-prioritized queue (or scan prioritized timestamps — getPrioritized(0, 0) is highest-priority, not oldest).|||Bật Worker metrics: { maxDataPoints: MetricsTime.ONE_HOUR }, trừ (job.opts.delay ?? 0) (job.delay về 0 khi promote), và tách OTP sang hàng đợi riêng không dùng priority (hoặc quét timestamp trong prioritized — getPrioritized(0, 0) là ưu tiên cao nhất, không phải cũ nhất).",
              "Enable Worker metrics: { maxDataPoints: MetricsTime.ONE_HOUR }, subtract (job.opts.delay ?? 0) for queue wait, and take min(getWaiting(-1, -1), getPrioritized(0, 0)) assuming both calls return the oldest queued job in each set.|||Bật Worker metrics: { maxDataPoints: MetricsTime.ONE_HOUR }, trừ (job.opts.delay ?? 0) khi tính độ trễ chờ, và lấy min(getWaiting(-1, -1), getPrioritized(0, 0)) vì cho rằng cả hai lệnh đều trả về job cũ nhất của mỗi tập."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right. Notice each wrong option fails on ONE clear claim (numbers cited from Lesson 8.1 Demos 1–2 and Lab 8.5 live outputs, plus verified in the Quiz 8.6 sanity check): (1) Why A is wrong — BullMQ's built-in metrics (queue.getMetrics('completed' | 'failed') and exportPrometheusMetrics()) stay at 0 unless the Worker explicitly passes metrics: { maxDataPoints: MetricsTime.ONE_HOUR } (or TWO_WEEKS); Queue alone does not record them; (2) Why B is wrong — after a delayed job is promoted from delayed to waiting, BullMQ sets job.delay to 0, so by the time 'completed' fires job.delay is still 0 while job.opts.delay preserves the original delay (Lesson 8.1 Demo 1: job.delay=0 | job.opts.delay=140, wrong 175ms vs true 35ms; Lab 8.5: 275ms vs 75ms) — always compute processedOn - (timestamp + (opts.delay ?? 0)); (3) Why D is wrong — queue.getWaiting(-1, -1) returns the NEWEST waiting job (not oldest; (0, 0) is oldest), AND queue.getPrioritized(0, 0) returns the highest-priority job in the sorted set (ordered by priority score, NOT timestamp!), so taking min of those two heads misreports oldest when prioritized has multiple jobs. Either scan/track the minimum timestamp across prioritized jobs, or — the safer production design — split OTP onto its own non-prioritized queue so getWaiting(0, 0) is always truly oldest. Also remember to keep Prometheus labels low-cardinality (queue, state, error_class — never jobId/userId) and track p95/p99 histograms instead of averages (Lesson 8.1 Demo 1: avg=34ms vs p95=183ms, p99=222ms).|||C đúng. Mỗi phương án sai chỉ sai ở ĐÚNG MỘT khẳng định rõ ràng (số liệu trích từ output chạy thật Bài 8.1 Demo 1–2, Lab 8.5 và kiểm chứng ở script kiểm nhanh Bài 8.6): (1) Vì sao A sai — chỉ số tích hợp của BullMQ (queue.getMetrics('completed' | 'failed') và exportPrometheusMetrics()) luôn bằng 0 nếu Worker không bật rõ metrics: { maxDataPoints: MetricsTime.ONE_HOUR } (hoặc TWO_WEEKS); riêng Queue không tự ghi; (2) Vì sao B sai — sau khi job delayed được promote sang waiting, BullMQ đưa job.delay về 0 nên đến lúc 'completed' nó vẫn bằng 0, còn độ trễ gốc nằm ở job.opts.delay (Demo 1 Bài 8.1: job.delay=0 | job.opts.delay=140, sai 175ms so với đúng 35ms; Lab 8.5: 275ms so với 75ms) — bắt buộc dùng processedOn - (timestamp + (opts.delay ?? 0)); (3) Vì sao D sai — queue.getWaiting(-1, -1) là job MỚI nhất (không phải cũ nhất; (0, 0) mới là cũ nhất), VÀ queue.getPrioritized(0, 0) trả về job có độ ưu tiên cao nhất (zset theo điểm ưu tiên, KHÔNG phải theo timestamp cũ nhất), nên lấy min hai đầu sẽ cho kết quả sai khi tập prioritized có nhiều job. Phải quét/lưu timestamp nhỏ nhất trong prioritized, hoặc an toàn hơn là tách hàng OTP riêng không dùng priority để getWaiting(0, 0) luôn là cũ nhất. Nhớ kèm hai kỷ luật Prometheus khác: chỉ dùng nhãn lực lượng thấp (queue, state, error_class — cấm jobId/userId) và đo p95/p99 thay vì trung bình (Demo 1 Bài 8.1: avg=34ms nhưng p95=183ms, p99=222ms)."
          },
          {
            "question": "An on-call team gets paged 12 times overnight by a static alert 'waiting > 100' during 10-second burst spikes that clear by themselves. Meanwhile, their nightly-report Job Scheduler was accidentally removed two weeks ago and nobody noticed because backlogTotal = 0 and failed = 0. Worse, Bull Board is exposed publicly at /admin/queues with full Retry/Clean buttons, and ops alert emails are dispatched through the SAME email-notify BullMQ queue being monitored. How do you redesign alerting and Bull Board hardening?|||Một đội trực ca bị gọi dậy 12 lần trong đêm bởi quy tắc tĩnh 'waiting > 100' mỗi khi có đỉnh tải 10 giây tự xả hết. Trong khi đó, Job Scheduler báo cáo đêm bị gỡ nhầm suốt hai tuần mà không ai hay vì backlogTotal = 0 và failed = 0. Tệ hơn, Bull Board mở công khai tại /admin/queues với đủ nút Retry/Clean, còn email cảnh báo vận hành lại đi qua CHÍNH hàng đợi email-notify đang được giám sát. Bạn thiết kế lại hệ cảnh báo và khóa Bull Board như thế nào?",
            "options": [
              "Alert on oldest_waiting_seconds (plus separate paused+backlog alert) with a sustained 'for' window + cooldown/hysteresis, add an out-of-band Dead-Man's Switch heartbeat, isolate alerts outside the monitored queue, and lock Bull Board behind VPN/Access + RBAC.|||Cảnh báo theo oldest_waiting_seconds (kèm cảnh báo riêng khi queue paused có tồn đọng) với cửa sổ 'for' + cooldown/hysteresis, thêm Dead-Man's Switch ngoài băng, tách kênh cảnh báo khỏi hàng đợi đang giám sát, và khóa Bull Board sau VPN/Access + RBAC.",
              "Lower the static alert threshold from 'waiting > 100' to 'waiting > 20' so bursts trigger faster, send alerts through a high-priority job on the same email-notify queue, and rely on HTTP Basic Auth over plain HTTP for Bull Board's Clean/Pause buttons.|||Hạ ngưỡng tĩnh từ 'waiting > 100' xuống 'waiting > 20' để bắt đỉnh tải sớm hơn, đẩy cảnh báo bằng job ưu tiên cao vào chính hàng email-notify, và chỉ cần gắn HTTP Basic Auth qua HTTP thường cho các nút Clean/Pause của Bull Board.",
              "Alert on queue.getJobCounts().delayed > 0 to catch missing nightly reports, disable hysteresis so resolved alerts re-fire on every scrape, and keep full customer PII inside job.data so engineers can debug faster on Bull Board.|||Cảnh báo khi queue.getJobCounts().delayed > 0 để bắt báo cáo đêm ngừng chạy, tắt hysteresis để cảnh báo bắn lại ở mỗi nhịp quét, và lưu trọn PII khách hàng trong job.data để kỹ sư gỡ lỗi nhanh hơn ngay trên Bull Board.",
              "Replace Prometheus completely with Bull Board polling every 1 second because Bull Board stores multi-week p95/p99 histograms and automatically fires Dead-Man's Switch alerts whenever a Job Scheduler stops enqueueing jobs.|||Thay hoàn toàn Prometheus bằng cách tải lại Bull Board mỗi 1 giây vì Bull Board tự lưu histogram p95/p99 nhiều tuần và tự bắn cảnh báo Dead-Man's Switch mỗi khi một Job Scheduler ngừng đẩy job."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right. Scenarios and results cited from Lesson 8.1 (Sections 4–6 & Demo 3 live output), Lab 8.5 (Check 1 live output), and the GitLab.com 31/01/2017 postmortem (10/02/2017): (1) Static 'waiting > 100' without a duration window wakes engineers on healthy short bursts — alert on symptom metrics like oldest_waiting_seconds (and track frozen 'paused' jobs separately with a dedicated 'queue paused + backlog > 0' alert!) combined with a sustained 'for' window, cooldown, and hysteresis (separate high trip / low clear thresholds so alerts do not flap around one boundary; Lesson 8.1 Demo 3 Scenario A filtered 100% of short bursts while Scenarios B/C fired, cooled down, and resolved cleanly); (2) A removed/broken scheduler leaves backlogTotal=0 and failed=0, so only a Dead-Man's Switch (worker updates a Redis heartbeat timestamp on each run; an external evaluator alerts when age > SLA — proven in Lesson 8.1 Demo 3 Scenario D and Lab 8.5 Check 1) catches silent death — echoing GitLab.com's 31/01/2017 incident where cron pg_dump failed silently while DMARC blocked alert emails; (3) NEVER route alert notifications through the same BullMQ queue you are monitoring (if that queue is paused, OOM, or stalled, the alarm dies inside the outage — use out-of-band Alertmanager/webhook); (4) Bull Board is an interactive inspection UI (not a metric store or alert engine) with destructive Retry/Pause/Clean controls — lock it behind Cloudflare Access or SSH tunnel + Nginx + RBAC splitting readOnlyMode: true for developers from audited OPS_ADMIN, and keep PII out of job.data. The most tempting wrong option is B: pushing an alert with priority: 1 into the same queue still fails completely if the queue is paused, workers are dead, or Redis is OOM.|||A đúng. Kịch bản và số liệu trích từ output chạy thật Bài 8.1 (Mục 4–6 & Demo 3), Lab 8.5 (Check 1) cùng postmortem sự cố GitLab.com 31/01/2017 (công bố 10/02/2017): (1) Quy tắc tĩnh 'waiting > 100' thiếu cửa sổ duy trì đánh thức trực ca vì những đợt tải ngắn vô hại — hãy cảnh báo theo triệu chứng như oldest_waiting_seconds (đồng thời tách riêng trạng thái 'paused' đang đóng băng để cảnh báo riêng 'queue paused + backlog > 0') kết hợp cửa sổ duy trì 'for', cooldown và hysteresis (hai ngưỡng bật/tắt lệch nhau để tránh cảnh báo nhấp nháy; Demo 3 Bài 8.1 Kịch bản A lọc gọn 100% đỉnh ngắn còn Kịch bản B/C bắn đúng -> cooldown -> resolved); (2) Scheduler bị gỡ/hỏng khiến backlogTotal=0 và failed=0, nên chỉ có Dead-Man's Switch (worker ghi mốc nhịp tim vào Redis sau mỗi lượt chạy; bộ giám sát bên ngoài báo động khi quá SLA — chứng minh ở Demo 3 Kịch bản D Bài 8.1 và Check 1 Lab 8.5) mới bắt được sự im lặng — đúng bài học GitLab.com 31/01/2017 khi cron pg_dump hỏng âm thầm còn email báo lỗi bị DMARC chặn; (3) TUYỆT ĐỐI không gửi cảnh báo đi qua chính hàng đợi BullMQ đang được giám sát (hàng đợi bị pause, chết worker hay OOM là tin báo cháy chết theo luôn — phải đi kênh ngoài băng như Alertmanager/webhook); (4) Bull Board là công cụ soi/thao tác tức thời (không lưu histogram dài ngày hay tự báo động) có nút Retry/Pause/Clean nguy hiểm — khóa sau Cloudflare Access hoặc SSH tunnel + Nginx + RBAC tách readOnlyMode: true cho dev khỏi OPS_ADMIN có audit log, và không nhét PII vào job.data. Phương án hấp dẫn nhất là B: đẩy tin cảnh báo với priority: 1 vào chính hàng đợi đó vẫn chết hẳn nếu hàng bị pause, worker sập hay Redis OOM."
          },
          {
            "question": "On a single 6 GB RAM VPS (like cuongthai.com), a developer adds worker-email to compose.yaml intending to run 'docker compose up -d --scale worker-email=3'. They set container_name: labflow-worker-email, bind host ports: ['9100:9100'] for metrics, combine fast email jobs and heavy FFmpeg/Sharp media jobs inside that single service, build from an Alpine/musl base image while Prisma's engine expects glibc, and keep default PostgreSQL pool sizes without budgeting total connections. What breaks and what is the right Compose design?|||Trên một VPS 6 GB RAM (giống cuongthai.com), một lập trình viên thêm service worker-email vào compose.yaml để chạy 'docker compose up -d --scale worker-email=3'. Họ đặt container_name: labflow-worker-email, gắn cổng host ports: ['9100:9100'] cho metrics, nhét chung cả việc gửi email nhanh lẫn xử lý ảnh/video FFmpeg/Sharp nặng vào cùng một service, dựng từ ảnh nền Alpine/musl trong khi engine Prisma cần glibc, và để mặc định bể kết nối PostgreSQL không cộng tổng. Những gì sẽ hỏng và thiết kế Compose đúng là gì?",
            "options": [
              "Only ports: ['9100:9100'] fails when scaling; container_name automatically appends '-1/-2/-3' during --scale, combining fast email and heavy media in one service improves bulkhead isolation, and placing Nginx in front of BullMQ workers balances jobs evenly.|||Chỉ ports: ['9100:9100'] gây lỗi khi scale; container_name tự nối thêm '-1/-2/-3' lúc chạy --scale, gom chung email nhanh và media nặng trong một service giúp cô lập tốt hơn, và đặt Nginx trước các BullMQ worker giúp chia đều job.",
              "Alpine/musl always runs glibc Prisma engines cleanly once multi-stage builds are enabled, and scaling BullMQ workers to 3 replicas does not raise PostgreSQL or Redis connection totals because Docker Compose shares TCP pools across containers automatically.|||Ảnh Alpine/musl luôn chạy mượt engine Prisma bản glibc hễ dùng multi-stage build, và mở rộng BullMQ worker lên 3 replica không làm tăng tổng kết nối PostgreSQL hay Redis vì Docker Compose tự chia sẻ bể TCP giữa các container.",
              "Write three separate Dockerfiles for api, worker-email, and worker-media, build every image directly on the 6 GB RAM VPS during deploy, run workers as root so Sharp/FFmpeg run faster, and bind Redis port 6379 publicly so every replica can connect.|||Viết ba Dockerfile riêng cho api, worker-email và worker-media, build thẳng mọi ảnh trên VPS 6 GB RAM lúc deploy, chạy worker bằng quyền root để Sharp/FFmpeg nhanh hơn, và mở công khai cổng Redis 6379 cho mọi replica kết nối.",
              "Drop container_name and host ports so pull-based --scale avoids collisions (no load balancer needed), use One Image Multiple Commands on node:22-bookworm-slim (glibc + USER node), split email vs media bulkheads, and budget RAM/Postgres/Redis totals.|||Bỏ container_name và cổng host để --scale kéo việc không đụng tên/cổng (không cần load balancer), dùng Một ảnh Nhiều lệnh trên node:22-bookworm-slim (glibc + USER node), tách vách ngăn email với media và cộng tổng RAM/Postgres/Redis."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right. Numbers cited from Lesson 8.2 (Sections 1–2, 5–6 & Demo 1 live output): (1) container_name locks a service to one fixed name and host ports: ['9100:9100'] binds one host TCP port — both break --scale worker-email=3 immediately. Remove container_name and keep metrics/health endpoints on the private Docker network; because BullMQ workers pull jobs from Redis via BZPOPMIN, scaling 1 -> 3 needs zero load balancer (Lesson 8.2 Demo 1 sped up 2.98x, 737ms -> 247ms, 4/4/4 split, 0 duplicates); (2) Use One Image, Multiple Commands on a glibc base like node:22-bookworm-slim with non-root USER node (and build images off-VPS — see the dedicated cuongthai.com Incident -> Root cause -> Prevention table in 'How companies handle this in production' for both the 18/08/2026 Alpine/musl ~7-minute 502 outage and the VPS OOM exit 137 / 7.6 GB build cache incidents); (3) Split worker-email and worker-media into separate Compose services (bulkhead isolation) with explicit memory limits so heavy FFmpeg/Sharp jobs cannot starve fast OTP/email workers; (4) Docker Compose does NOT share TCP pools across containers — budget total PostgreSQL connections (sum of api + worker replicas * connection_limit < max_connections) and Redis sockets (~2 TCP connections per Worker when each Queue/Worker opens its own unshared connection; sharing one IORedis cuts a process to 1 shared non-blocking socket + 1 blocking connection per Worker), and never expose Redis 6379 on 0.0.0.0. The most tempting wrong option is A: many beginners assume Docker auto-suffixes container_name or that workers need an Nginx load balancer like HTTP API containers.|||D đúng. Số liệu trích từ output chạy thật Bài 8.2 (Mục 1–2, 5–6 & Demo 1): (1) container_name khóa cứng một tên duy nhất còn cổng host ports: ['9100:9100'] chiếm đúng một cổng TCP trên máy chủ — cả hai đều làm --scale worker-email=3 lỗi ngay. Hãy bỏ container_name và giữ endpoint metrics/health trong mạng nội bộ Docker; vì worker BullMQ tự kéo việc từ Redis qua BZPOPMIN, mở rộng 1 -> 3 không cần load balancer (Demo 1 Bài 8.2 tăng tốc 2,98× từ 737ms xuống 247ms, chia đều 4/4/4, 0 trùng); (2) Dùng mô hình Một ảnh Nhiều lệnh trên nền glibc như node:22-bookworm-slim kèm USER node không phải root, và build ảnh ngoài VPS (xem bảng Sự cố -> Nguyên nhân -> Cách phòng riêng cho cuongthai.com ở mục 'Ở công ty làm thế nào' cho cả sự cố nhầm Alpine/musl gây 502 ~7 phút ngày 18/08/2026 lẫn sự cố OOM exit 137 / cache 7,6 GB); (3) Tách worker-email và worker-media thành hai service riêng (vách ngăn bulkhead) có trần RAM riêng để tác vụ FFmpeg/Sharp nặng không bóp chết email/OTP; (4) Docker Compose KHÔNG tự chia sẻ bể TCP giữa các container — phải cộng tổng ngân sách kết nối PostgreSQL (tổng api + các replica worker * connection_limit < max_connections) và socket Redis (~2 kết nối TCP/worker khi mỗi Queue/Worker tự tạo connection riêng không share; nếu dùng chung 1 IORedis thì còn 1 socket thường chung + 1 blockingConnection/worker), và tuyệt đối không phơi Redis 6379 ra 0.0.0.0. Phương án hấp dẫn nhất là A: người mới hay tưởng Docker tự thêm hậu tố cho container_name hoặc tưởng worker cũng cần Nginx load balancer như API HTTP."
          },
          {
            "question": "A worker-media container runs jobs up to 60 seconds long. Its Dockerfile ends with CMD ['npm', 'run', 'worker'], compose.yaml leaves stop_grace_period unset (default 10s), and HEALTHCHECK runs 'pgrep node'. During deploys, active jobs repeatedly become 'stalled' and run twice; meanwhile, when a buggy image loop freezes the Node.js event loop or Redis drops, Docker still reports the container as 'healthy'. Why do both failures happen, and what fixes them?|||Một container worker-media chạy các job dài tới 60 giây. Dockerfile của nó kết thúc bằng CMD ['npm', 'run', 'worker'], compose.yaml không đặt stop_grace_period (mặc định 10s), và HEALTHCHECK chạy 'pgrep node'. Mỗi lần deploy, các job đang chạy liên tục bị 'stalled' rồi chạy lại lần hai; trong khi đó, lúc một vòng lặp lỗi làm đơ event loop Node.js hoặc mất kết nối Redis, Docker vẫn báo container 'healthy'. Vì sao cả hai lỗi đều xảy ra và sửa thế nào?",
            "options": [
              "Lower stop_grace_period to 5s so Docker reclaims stuck containers faster, switch HEALTHCHECK to 'kill -0 1' for lower CPU overhead, and rely on Docker's restart: unless-stopped policy to automatically restart containers the instant HEALTHCHECK turns unhealthy.|||Hạ stop_grace_period xuống 5s để Docker dọn container kẹt nhanh hơn, đổi HEALTHCHECK sang 'kill -0 1' cho nhẹ CPU, và dựa vào restart: unless-stopped của Docker để tự động khởi động lại container ngay khi HEALTHCHECK chuyển unhealthy.",
              "Use exec-form CMD ['node', 'dist/worker.js'] (+ init: true), handle SIGTERM via worker.close() with stop_grace_period > maxJobDuration + 10s (e.g. 90s), and use a tmpfs atomic heartbeat ((await worker.client).ping() + renameSync) — noting Compose won't auto-restart unhealthy.|||Dùng dạng exec CMD ['node', 'dist/worker.js'] (+ init: true), bắt SIGTERM bằng worker.close() kèm stop_grace_period > maxJobDuration + 10s (vd. 90s), và dùng nhịp tim nguyên tử trên tmpfs ((await worker.client).ping() + renameSync) — lưu ý Compose không tự restart unhealthy.",
              "Wrapping with CMD ['npm', 'run', 'worker'] guarantees clean SIGTERM forwarding to Node.js and automatically extends stop_grace_period to match BullMQ's lockDuration, so adding depends_on: redis fixes both issues without replacing the pgrep HEALTHCHECK.|||Bọc bằng CMD ['npm', 'run', 'worker'] đảm bảo chuyển tiếp SIGTERM gọn gàng tới Node.js và tự kéo dài stop_grace_period khớp lockDuration của BullMQ, nên chỉ cần thêm depends_on: redis là sửa cả hai mà không cần đổi lệnh HEALTHCHECK pgrep.",
              "Replace worker.close() on SIGTERM with process.exit(0) so the container exits inside the 10-second default grace window without triggering stalled jobs, and set maxRetriesPerRequest: 3 on the worker Redis connection so HEALTHCHECK responds quickly.|||Thay worker.close() khi nhận SIGTERM bằng process.exit(0) để container thoát gọn trong 10 giây mặc định mà không gây stalled, và đặt maxRetriesPerRequest: 3 trên kết nối Redis của worker để HEALTHCHECK phản hồi nhanh."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right. Numbers cited from Lesson 8.2 (Demos 2 & 3 live outputs), Lab 8.5 (Check 2 live output), and verified in the Quiz 8.6 sanity check: (1) Shutdown & SIGKILL: CMD ['npm', 'run', 'worker'] puts npm as PID 1 (which can swallow or mishandle SIGTERM), and the default 10-second stop_grace_period sends SIGKILL long before a 60s job can finish — leaving the job stranded in Redis 'active' until lockDuration expires, causing stalled recovery and duplicate execution (Lesson 8.2 Demo 2 Scenarios A & B: SIGKILL -> active=1, stalledEvents=1 vs Scenario C: exec-form + sufficient grace -> exitCode=0, stalledEvents=0, waiting jobs preserved cleanly). Fix: invoke Node directly via CMD ['node', 'dist/worker.js'] (plus init: true), register SIGTERM -> worker.close() (with optional cancelAllJobs() + AbortSignal deadline), and set stop_grace_period > maxJobDuration + 10s (e.g. 90s for a 60s job); (2) Fake healthcheck: pgrep node (or kill -0 1) ONLY checks whether the PID exists — when the event loop is blocked or Redis dies, pidAlive is still true! Replace it with a heartbeat file on tmpfs written atomically via (await worker.client).ping() (or sharedRedis.ping() — in BullMQ 5 worker.client is a Promise, so calling worker.client.ping() without await throws TypeError, proven in Quiz 8.6 sanity check!) + fs.renameSync() and checked for age (Lesson 8.2 Demo 3 caught STALE_HEARTBEAT 798ms > 450ms and REDIS_PING_FAILED with exit=1 while pidAlive=true), or an internal-only HTTP health probe. Crucially, Docker Compose does NOT auto-restart an unhealthy container (restart: unless-stopped only fires when the process exits), so pair unhealthy status with alerting/autoheal or controlled self-exit on prolonged Redis failure, and always keep maxRetriesPerRequest: null on Worker Redis connections. The most tempting wrong option is A: many engineers mistakenly think restart: unless-stopped restarts unhealthy containers or that kill -0 1 detects a frozen Node event loop.|||B đúng. Số liệu trích từ output chạy thật Bài 8.2 (Demo 2 & 3), Lab 8.5 (Check 2) và kiểm chứng ở script kiểm nhanh Bài 8.6: (1) Tắt êm & SIGKILL: CMD ['npm', 'run', 'worker'] đặt npm làm PID 1 (dễ nuốt hoặc xử lý lệch SIGTERM), còn stop_grace_period mặc định 10 giây sẽ bắn SIGKILL trước khi job 60 giây kịp xong — để job mắc kẹt ở trạng thái active trong Redis tới khi hết lockDuration, gây stalled và chạy trùng (Demo 2 Bài 8.2 Kịch bản A & B: SIGKILL -> active=1, stalledEvents=1 so với Kịch bản C: exec-form + grace đủ dài -> exitCode=0, stalledEvents=0, giữ nguyên job waiting). Cách sửa: gọi thẳng Node qua CMD ['node', 'dist/worker.js'] (kèm init: true), bắt SIGTERM gọi worker.close() (có thể ghép cancelAllJobs() + AbortSignal trước hạn chót), và đặt stop_grace_period > maxJobDuration + 10s (vd. 90s cho job 60s); (2) Healthcheck giả: pgrep node (hay kill -0 1) CHỈ kiểm tra PID còn tồn tại — khi event loop bị đóng băng hoặc mất Redis thì pidAlive vẫn là true! Hãy thay bằng tệp nhịp tim trên tmpfs ghi nguyên tử qua (await worker.client).ping() (hoặc sharedRedis.ping() — lưu ý ở BullMQ 5 worker.client là một Promise nên gọi trần worker.client.ping() sẽ ném TypeError, đã chạy kiểm ngay ở Bài 8.6!) + fs.renameSync() rồi kiểm độ tươi (Demo 3 Bài 8.2 bắt gọn STALE_HEARTBEAT 798ms > 450ms và REDIS_PING_FAILED với exit=1 dù pidAlive=true), hoặc endpoint HTTP chỉ-nội-bộ. Điểm cực kỳ dễ nhầm: Docker Compose KHÔNG tự restart container unhealthy (restart: unless-stopped chỉ chạy khi tiến trình thoát), nên cần nối cảnh báo/autoheal hoặc chủ động thoát có kiểm soát khi Redis hỏng kéo dài, và luôn giữ maxRetriesPerRequest: null cho kết nối Redis của Worker. Phương án hấp dẫn nhất là A: rất nhiều người lầm tưởng restart: unless-stopped tự khởi động lại container unhealthy hoặc tưởng kill -0 1 bắt được event loop Node bị đơ."
          },
          {
            "question": "LabFlow scales worker-email to 4 replicas x concurrency 4 (16 local slots), where each process instantiates 3 Queues and 3 Workers with plain { host, port } config objects. Almost immediately, the SMTP provider rejects connections above 5 concurrent sends, Redis connected_clients jumps sharply, and Redis used_memory bloats even with waiting = 0 because handlers return 4 KB rendered HTML in returnvalue, omit removeOnComplete, and leave streams.events.maxLen at default 10000. What is the clean BullMQ 5 fix?|||LabFlow mở rộng worker-email lên 4 replica x concurrency 4 (16 slot cục bộ), mỗi tiến trình khởi tạo 3 Queue và 3 Worker bằng object cấu hình rời { host, port }. Ngay lập tức, nhà cung cấp SMTP từ chối khi vượt 5 kết nối đồng thời, chỉ số connected_clients của Redis tăng vọt, và used_memory của Redis phình to dù waiting = 0 vì handler trả về 4 KB HTML trong returnvalue, không đặt removeOnComplete và để streams.events.maxLen mặc định 10000. Cách sửa chuẩn BullMQ 5 là gì?",
            "options": [
              "Call queue.setGlobalConcurrency(5) live, share one IORedis (maxRetriesPerRequest: null; each Worker still opens 1 blockingConnection), return tiny IDs, bound removeOnComplete/removeOnFail + streams.events.maxLen, and start maxmemory around 50–65% RAM then measure INFO memory during BGSAVE for COW.|||Gọi queue.setGlobalConcurrency(5) không cần restart, dùng chung 1 IORedis (maxRetriesPerRequest: null; mỗi Worker vẫn mở 1 blockingConnection), trả kết quả gọn, giới hạn removeOnComplete/removeOnFail + streams.events.maxLen, và đặt maxmemory khoảng 50–65% RAM làm điểm khởi đầu rồi đo INFO memory lúc BGSAVE cho COW.",
              "Set Redis maxmemory equal to 100% of container RAM to maximize space, autoscale I/O email workers purely on CPU% > 70%, keep 4 KB HTML in returnvalue since BullMQ never copies returnvalue into the :events stream, and restart all containers every time you adjust concurrency.|||Đặt Redis maxmemory bằng đúng 100% RAM container để tận dụng tối đa chỗ trống, autoscale worker gửi email I/O thuần theo CPU% > 70%, cứ giữ 4 KB HTML trong returnvalue vì BullMQ không sao chép returnvalue vào stream :events, và restart cả cụm mỗi lần đổi concurrency.",
              "Passing one shared IORedis instance eliminates every extra blockingConnection so 3 Queues + 3 Workers consume only 1 total TCP socket in Redis, and calling queue.trimEvents(50) guarantees XLEN drops to exactly 50 entries via exact '=' trimming by default.|||Truyền chung 1 IORedis sẽ triệt tiêu mọi blockingConnection nên 3 Queue + 3 Worker chỉ tốn đúng 1 TCP socket tổng cộng trên Redis, và gọi queue.trimEvents(50) đảm bảo XLEN giảm về đúng chính xác 50 mục vì mặc định dùng cắt chính xác '='.",
              "Raise Worker concurrency from 4 to 50 per replica on CPU-heavy PDF/image tasks to clear backlogs faster, remove removeOnFail so failed jobs stay forever without bounds, and share one single Queue across all microservices without prefix or memory limits.|||Tăng Worker concurrency từ 4 lên 50 trên mỗi replica cho tác vụ PDF/ảnh nặng CPU để xả hàng nhanh hơn, bỏ removeOnFail để giữ mọi job lỗi vô hạn, và dùng chung một Queue duy nhất cho mọi microservice không cần phân tách hay giới hạn bộ nhớ."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right. Numbers cited from Lesson 8.3 (Demos 1 & 2 live outputs) and Lab 8.5 (Check 3 live output): (1) queue.setGlobalConcurrency(5) writes HSET bull:<queue>:meta concurrency = 5 and dynamically caps cluster-wide active jobs across all replicas without restarting containers (Lesson 8.3 Demo 1A: peakActive dropped 12 -> 5; Lab 8.5 Check 3: 12 -> 4); (2) Socket math — unshared { host, port } configs open 3 Queues (1 socket each = 3) + 3 Workers (2 sockets each: 1 normal + 1 blocking = 6) = 9 TCP sockets per process; passing ONE shared IORedis (with maxRetriesPerRequest: null) reuses 1 shared non-blocking socket while each Worker still duplicates 1 dedicated blockingConnection for BZPOPMIN = 1 + 3 = 4 TCP sockets per process (cutting 9 -> 4 in Lesson 8.3 Demo 1B, NOT down to 1 as option C claims); (3) BullMQ stores returnvalue BOTH inside the job Hash AND serialized inside the :events Stream (default streams.events.maxLen = 10000 in bullmq@5.81.6 queue.js:76). Returning tiny metadata + setting bounded removeOnComplete/removeOnFail + capping streams.events.maxLen cut Redis RAM 4.2x in Lesson 8.3 Demo 2 (+2396.2 KB -> +571.9 KB, Hash 14.4 KB -> 1.0 KB, :events 442.6 KB -> 18.6 KB) and shrank job Hash 58x in Lab 8.5 Check 3 (21360 -> 368 bytes); (4) For fork() Copy-on-Write (COW) headroom during RDB/AOF snapshots, Redis documents that worst-case COW can take up to ~2x memory depending on write rate (not a single hard percentage); as an operational rule of thumb, many teams start maxmemory around 50–65% of container RAM and then measure INFO memory / used_memory_peak during BGSAVE to tune it safely without hitting Linux OOM exit 137. The most tempting wrong option is C: two subtle BullMQ facts trip engineers here — each Worker ALWAYS opens 1 blockingConnection (so 3Q + 3W with shared IORedis uses 1 + 3 = 4 sockets, never 1), and queue.trimEvents(50) uses approximate '~' trimming by default (cutting 301 -> 119 entries in Lesson 8.3 Demo 2, not exactly 50).|||A đúng. Số liệu trích từ output chạy thật Bài 8.3 (Demo 1 & 2) và Lab 8.5 (Check 3): (1) queue.setGlobalConcurrency(5) ghi HSET bull:<queue>:meta concurrency = 5 để chốt trần số job chạy song song toàn cụm mà không cần restart container (Demo 1A Bài 8.3: peakActive giảm 12 -> 5; Lab 8.5 Check 3: 12 -> 4); (2) Phép tính socket — cấu hình rời { host, port } mở 3 Queue (mỗi Queue 1 socket = 3) + 3 Worker (mỗi Worker 2 socket: 1 thường + 1 blocking = 6) = 9 TCP socket mỗi tiến trình; truyền chung 1 IORedis (kèm maxRetriesPerRequest: null) giữ 1 socket thường dùng chung + mỗi Worker vẫn mở 1 blockingConnection riêng cho BZPOPMIN = 1 + 3 = 4 TCP socket mỗi tiến trình (giảm 9 -> 4 ở Demo 1B Bài 8.3, KHÔNG giảm về 1 như phương án C nói); (3) BullMQ lưu returnvalue ở CẢ Job Hash LẪN chuỗi JSON trong Stream :events (mặc định streams.events.maxLen = 10000 ở bullmq@5.81.6 queue.js:76). Chỉ trả dữ liệu gọn + đặt trần removeOnComplete/removeOnFail + giới hạn streams.events.maxLen đã giảm RAM Redis 4,2 lần ở Demo 2 Bài 8.3 (+2396,2 KB -> +571,9 KB, Hash 14,4 KB -> 1,0 KB, :events 442,6 KB -> 18,6 KB) và thu gọn Hash 58 lần ở Lab 8.5 Check 3 (21360 -> 368 byte); (4) Về đệm Copy-on-Write (COW) khi Redis fork() chạy RDB/AOF, tài liệu Redis chỉ lưu ý trường hợp xấu nhất có thể cần tới ~2× RAM tùy tốc độ ghi (không có một con số phần trăm cứng nào của Redis); theo kinh nghiệm vận hành, nhiều đội đặt maxmemory khoảng 50–65% RAM container làm điểm khởi đầu, rồi đo INFO memory / used_memory_peak lúc BGSAVE để chỉnh tránh Linux OOM exit 137. Phương án hấp dẫn nhất là C: có hai tiểu tiết rất dễ sập bẫy — mỗi Worker LUÔN mở thêm 1 blockingConnection riêng (nên 3Q + 3W dùng shared IORedis tốn 1 + 3 = 4 socket chứ không phải 1), và queue.trimEvents(50) mặc định dùng XTRIM MAXLEN ~ cắt xấp xỉ theo khối (301 -> 119 mục ở Demo 2 Bài 8.3, không phải đúng 50)."
          },
          {
            "question": "A team shares one Redis instance (maxmemory-policy allkeys-lru) between API cache and BullMQ queues. When a cache spike fills maxmemory, producers see ZERO errors while VIP booking jobs silently vanish. A teammate proposes switching to volatile-lru ('only keys with TTL get evicted, so BullMQ jobs are safe'). Later, when moving to Redis Cluster, another engineer assigns the SAME hash tag prefix: '{bull}' to both the critical email queue and the heavy media queue. What goes wrong with allkeys-lru, volatile-lru, and shared prefix: '{bull}', and what is the right fix?|||Một đội dùng chung một máy chủ Redis (maxmemory-policy allkeys-lru) cho cả cache API lẫn hàng đợi BullMQ. Khi một đợt ghi cache làm đầy maxmemory, producer KHÔNG nhận lỗi nào nhưng các job đặt phòng VIP lại biến mất âm thầm. Một đồng đội đề xuất đổi sang volatile-lru ('chỉ đẩy các khóa có TTL nên job BullMQ an toàn'). Sau đó khi lên Redis Cluster, một kỹ sư khác gán chung một hash tag prefix: '{bull}' cho cả hàng đợi email quan trọng lẫn hàng đợi xử lý media nặng. Điều gì sai ở allkeys-lru, volatile-lru và prefix: '{bull}' dùng chung, và sửa thế nào?",
            "options": [
              "volatile-lru is completely safe for BullMQ because BullMQ never attaches TTLs to locks, rate-limiters, or dedup keys, and sharing prefix: '{bull}' across all queues spreads Lua scripts evenly across every shard in a Redis Cluster without CROSSSLOT errors.|||volatile-lru hoàn toàn an toàn cho BullMQ vì BullMQ không bao giờ gắn TTL lên khóa lock, rate-limiter hay chống trùng, và dùng chung prefix: '{bull}' cho mọi hàng đợi giúp phân bổ đều script Lua sang mọi shard Redis Cluster mà không bị lỗi CROSSSLOT.",
              "allkeys-lru always throws an OOM error before deleting any BullMQ job hash, and once Redis hits 100% maxmemory under noeviction, workers can always finish all queued jobs automatically without freeing any RAM because moveToFinished uses zero write memory.|||allkeys-lru luôn ném lỗi OOM trước khi xóa bất kỳ Job Hash nào của BullMQ, và khi Redis chạm 100% maxmemory dưới noeviction thì worker luôn tự hoàn tất hết job đang chờ mà không cần giải phóng RAM vì moveToFinished không tốn bộ nhớ ghi.",
              "allkeys-lru wipes jobs silently, volatile-lru evicts TTL-bearing :lock/:limiter/:de:* keys, and shared '{bull}' pins all queues onto one Cluster shard; isolate redis-queue with noeviction + boot guard (alert at 70–75%), functionally shard first, or use per-queue Cluster hash tags.|||allkeys-lru xóa job âm thầm, volatile-lru đẩy mất khóa có TTL (:lock/:limiter/:de:*), còn '{bull}' chung dồn mọi hàng lên một shard Cluster; hãy tách redis-queue chạy noeviction + boot guard (cảnh báo 70–75%), tách theo chức năng trước hoặc dùng hash tag riêng từng hàng trên Cluster.",
              "Keep API cache and BullMQ queues on one shared Redis instance with volatile-ttl, suppress BullMQ's startup eviction policy warning in logs, and jump straight to a 6-node Redis Cluster on day one instead of splitting redis-queue-critical and redis-queue-bulk.|||Cứ để chung cache API và hàng đợi BullMQ trên một máy chủ Redis dùng volatile-ttl, tắt bỏ cảnh báo chính sách eviction lúc khởi động của BullMQ, và nhảy thẳng lên cụm Redis Cluster 6 nút ngay từ ngày đầu thay vì tách redis-queue-critical với redis-queue-bulk."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right. Numbers cited from Lesson 8.3 (Demo 3 & Sections 3–4 live output), Lab 8.5 (Check 4 live output), and verified in the Quiz 8.6 boot-guard sanity check: (1) Under allkeys-lru, Redis silently deletes BullMQ's interrelated keys (:wait, Job Hash, :id, :meta) and returns success to producers — in Lesson 8.3 Demo 3, 400/400 writes succeeded with ZERO error while evicted_keys=337 wiped 5/5 VIP jobs completely (LLEN :wait=0, Hash=0/5); in Lab 8.5 Check 4, evictedKeys=168 wiped 0/5 VIPs; (2) volatile-lru is NOT a safe compromise because BullMQ attaches TTLs to :lock, :limiter, and deduplication :de:* keys — evicting locks breaks mutual exclusion (stalled duplicate runs) and evicting limiter keys lets traffic bypass rate limits. BullMQ 5 itself warns at connect time ('IMPORTANT! Eviction policy is ... It should be \"noeviction\"', classes/redis-connection.js:499-504); (3) Dedicated redis-queue with maxmemory-policy noeviction + an assertNoEvictionPolicy() fail-fast boot guard rejects overflow writes cleanly with OOM while preserving 5/5 VIP jobs (evicted_keys=0). Alert at 70–75% maxmemory because at 100% OOM even moveToFinished needs write headroom — freeing RAM via UNLINK/trimming lets workers drain all 5/5 preserved VIP jobs cleanly (Lesson 8.3 Demo 3B); (4) When scaling Redis itself, start with functional sharding (separate redis-queue-critical vs redis-queue-bulk); if you adopt Redis Cluster, a CROSSSLOT error occurs whenever one Lua script touches keys on different hash slots/shards, so give EACH queue its own hash tag like '{labflow-email}' vs '{labflow-media}' — sharing '{bull}' forces 100% of queues onto a single hot shard. The most tempting wrong option is A: developers very frequently assume BullMQ has no TTL keys and propose volatile-lru without realizing :lock and :limiter rely on TTL.|||C đúng. Số liệu trích từ output chạy thật Bài 8.3 (Demo 3 & Mục 3–4), Lab 8.5 (Check 4) và kiểm chứng ở kiểm nhanh Bài 8.6: (1) Dưới allkeys-lru, Redis âm thầm xóa các khóa liên đới của BullMQ (:wait, Job Hash, :id, :meta) và vẫn báo thành công cho producer — ở Demo 3 Bài 8.3, 400/400 lượt ghi báo thành công không một lỗi trong khi evicted_keys=337 xóa sạch 5/5 job VIP (LLEN :wait=0, Hash=0/5); ở Lab 8.5 Check 4, evictedKeys=168 xóa sạch 0/5 VIP; (2) volatile-lru KHÔNG phải phương án dung hòa an toàn vì BullMQ gắn TTL lên chính các khóa :lock, :limiter và chống trùng :de:* — đẩy mất khóa :lock làm vỡ độc quyền (stalled chạy trùng) còn đẩy mất :limiter làm vỡ giới hạn tần suất. Chính BullMQ 5 tự in cảnh báo khi kết nối ('IMPORTANT! Eviction policy is ... It should be \"noeviction\"', classes/redis-connection.js:499-504); (3) Tách riêng redis-queue với maxmemory-policy noeviction + chốt kiểm assertNoEvictionPolicy() dừng ngay lúc boot sẽ chặn lượt ghi tràn bằng lỗi OOM mà bảo toàn nguyên 5/5 job VIP (evicted_keys=0). Hãy cảnh báo từ 70–75% maxmemory vì lúc kẹt 100% OOM ngay cả lệnh moveToFinished cũng cần chỗ ghi — giải phóng RAM bằng UNLINK/dọn rác giúp worker xử lý trọn vẹn cả 5/5 job VIP được bảo toàn (Demo 3B Bài 8.3); (4) Khi mở rộng chính Redis, bước sạch nhất là phân mảnh theo chức năng (tách redis-queue-critical và redis-queue-bulk); nếu lên Redis Cluster, lỗi CROSSSLOT xảy ra khi một script Lua chạm các khóa nằm trên các mảnh (slot) khác nhau, nên hãy đặt hash tag RIÊNG cho từng hàng như '{labflow-email}' và '{labflow-media}' — dùng chung '{bull}' sẽ dồn 100% tải lên đúng một shard nóng. Phương án hấp dẫn nhất là A: rất nhiều kỹ sư tưởng BullMQ không có khóa TTL nên đề xuất volatile-lru mà quên mất :lock và :limiter đều chạy bằng TTL."
          },
          {
            "question": "During a rolling deploy of LabFlow's worker pool, examine three behaviors: (1) deploy script A calls await workerOld.close(true) so the old process exits in 0 ms; (2) deploy script B calls await queue.pause() before stopping workerOld so it stops pulling new jobs while workerNew is supposed to take over; and (3) a buggy deploy kills a long-running job mid-flight TWICE in a row under BullMQ 5's default maxStalledCount. What happens in all three cases, and what is the correct rolling handoff?|||Trong một đợt deploy cuốn chiếu đội worker của LabFlow, hãy xét ba hành vi sau: (1) script deploy A gọi await workerOld.close(true) để tiến trình cũ thoát ngay sau 0 ms; (2) script deploy B gọi await queue.pause() trước khi dừng workerOld để nó ngừng nhận việc mới còn workerNew tiếp quản; và (3) một đợt deploy lỗi cắt ngang một job chạy lâu HAI lần liên tiếp với maxStalledCount mặc định của BullMQ 5. Chuyện gì xảy ra ở cả ba tình huống và bàn giao cuốn chiếu đúng phải làm gì?",
            "options": [
              "workerOld.close(true) waits politely for all active jobs to finish before disconnecting from Redis, queue.pause() only pauses workerOld locally without affecting workerNew, and default maxStalledCount is 5 so two consecutive stalls only log a soft warning.|||workerOld.close(true) chờ lịch sự cho mọi job đang chạy hoàn tất rồi mới ngắt kết nối Redis, queue.pause() chỉ tạm dừng cục bộ workerOld mà không ảnh hưởng workerNew, và maxStalledCount mặc định là 5 nên bị stalled hai lần liên tiếp chỉ ghi một cảnh báo nhẹ.",
              "Calling queue.pause() is mandatory before every rolling deploy so workerNew starts cleanly without race conditions, while workerOld.close(false) abandons active jobs immediately in 0 ms and triggers a stalled retry only once regardless of maxStalledCount.|||Gọi queue.pause() là bắt buộc trước mọi đợt deploy cuốn chiếu để workerNew khởi động sạch không đua tranh, còn workerOld.close(false) bỏ ngang job đang chạy ngay sau 0 ms và chỉ kích hoạt thử lại stalled đúng một lần bất kể maxStalledCount.",
              "To pause only workerOld without stopping workerNew you must pass { local: true } to queue.pause(), and a second consecutive stall always puts the job back into 'waiting' indefinitely with backoff rather than ever moving it to the 'failed' set.|||Để chỉ tạm dừng workerOld mà không chặn workerNew bạn phải truyền { local: true } vào queue.pause(), và lần stalled thứ hai liên tiếp luôn trả job về 'waiting' vô thời hạn kèm backoff chứ không bao giờ chuyển nó sang tập 'failed'.",
              "close(true) exits in 0 ms stranding active jobs (stalled + duplicate), queue.pause() freezes ALL workers in Redis (use worker.pause() locally), and default maxStalledCount=1 fails the job on the 2nd stall; use workerOld.close() (force=false) for handoff.|||close(true) thoát 0 ms bỏ rơi job active (stalled + chạy trùng), queue.pause() đóng băng MỌI worker trên Redis (cục bộ dùng worker.pause()), và maxStalledCount=1 mặc định chuyển job sang failed ở lần stalled thứ 2; hãy dùng workerOld.close() (force=false)."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right. Numbers cited from Lesson 8.4 (Demo 1A, 1B1, 1B2 live outputs) and verified against bullmq@5.81.6 source code (classes/worker.js lines 35 & 817–845, moveStalledJobsToWait-9.lua line 98): (1) workerOld.close(true) passes force = true, skipping whenCurrentJobsFinished() and exiting in 0 ms — leaving active jobs stranded in Redis until lock expiry, emitting a STALLED event and causing workerNew to execute the job a second time (Lesson 8.4 Demo 1B1: active=1, stalled=1, totalHandlerStarts=2). By contrast, await workerOld.close() (default force = false) stops fetching any new waiting jobs while letting in-flight active jobs complete cleanly (Lesson 8.4 Demo 1A: worker-v1 finished BK-101 in 60ms and BK-102 in 260ms without picking up any of the 4 remaining waiting jobs, closing cleanly in 259ms with completed=8/8, stalled=0, unique=8); (2) queue.pause() sets a global pause state in Redis that freezes EVERY worker on that queue — including the brand-new workerNew (Lesson 8.4 Demo 1B2: handled=0, paused=2)! Use worker.pause() when you want to pause only one local worker instance while peers keep processing (peerHandled=1, queue.isPaused()=false); (3) BullMQ 5 defaults to maxStalledCount = 1: the first stall retries the job, and the SECOND stall moves it straight to 'failed' with exact message 'job stalled more than allowable limit' — so careless deploys can permanently kill valid jobs. The most tempting wrong option is A: engineers very commonly confuse queue.pause() with worker.pause() or forget that close(true) means force-abort rather than wait-gracefully.|||D đúng. Số liệu trích từ output chạy thật Bài 8.4 (Demo 1A, 1B1, 1B2) và đối chiếu thẳng mã nguồn bullmq@5.81.6 (classes/worker.js dòng 35 & 817–845, moveStalledJobsToWait-9.lua dòng 98): (1) workerOld.close(true) truyền force = true, bỏ qua whenCurrentJobsFinished() và thoát ngay sau 0 ms — bỏ rơi job active trong Redis tới khi hết lock, bắn sự kiện STALLED và khiến workerNew chạy trùng lần thứ hai (Demo 1B1 Bài 8.4: active=1, stalled=1, totalHandlerStarts=2). Ngược lại, await workerOld.close() (mặc định force = false) ngừng bốc thêm job mới ngay lập tức nhưng vẫn chờ làm nốt các job đang active (Demo 1A Bài 8.4: worker-v1 làm xong BK-101 sau 60ms và BK-102 sau 260ms mà không bốc thêm 4 job waiting còn lại, đóng êm sau 259ms với completed=8/8, stalled=0, unique=8); (2) queue.pause() ghi trạng thái tạm dừng toàn cục trên Redis làm đóng băng MỌI worker đọc hàng đợi đó — chặn luôn cả workerNew vừa lên (Demo 1B2 Bài 8.4: handled=0, paused=2)! Muốn chỉ tạm dừng một worker cục bộ trong khi các worker khác vẫn chạy thì dùng worker.pause() (peerHandled=1, queue.isPaused()=false); (3) BullMQ 5 mặc định maxStalledCount = 1: lần stalled đầu cho chạy lại, lần stalled THỨ HAI đẩy thẳng sang 'failed' với thông báo chính xác 'job stalled more than allowable limit' — nên deploy ẩu có thể giết vĩnh viễn job hợp lệ. Phương án hấp dẫn nhất là A: lập trình viên rất hay nhầm queue.pause() với worker.pause() hoặc nhớ ngược cờ force=true của worker.close()."
          },
          {
            "question": "LabFlow must evolve its booking-notify job payload from v1 ({ bookingId, email, slot }) to v2 ({ schemaVersion: 2, bookingId, recipient: { email }, window: { start, end } }) while Redis still contains v1 jobs across waiting, prioritized, delayed (24-hour reminders), and failed states plus an active v1 Job Scheduler. A teammate proposes: (1) deploy API/Producer v2 first, then Worker v2; (2) delete v1 support as soon as queue.getWaiting() returns 0 v1 jobs; (3) let corrupted payloads retry 3 times automatically; and (4) if v2 has a bug, immediately roll workers straight back to old worker-v1. Which plan fixes every mistake?|||LabFlow cần nâng cấp dạng dữ liệu (payload) job booking-notify từ v1 ({ bookingId, email, slot }) sang v2 ({ schemaVersion: 2, bookingId, recipient: { email }, window: { start, end } }) trong khi Redis đang chứa job v1 ở các trạng thái waiting, prioritized, delayed (nhắc lịch 24 giờ), failed cùng một Job Scheduler v1 đang hoạt động. Một đồng đội đề xuất: (1) deploy API/Producer v2 trước rồi mới tới Worker v2; (2) xóa code đọc v1 ngay khi queue.getWaiting() còn 0 job v1; (3) cứ để payload hỏng cấu trúc tự thử lại 3 lần; và (4) nếu v2 có lỗi thì rollback ngay worker thẳng về worker-v1 cũ. Kế hoạch nào sửa đúng toàn bộ các sai lầm trên?",
            "options": [
              "Deploy API v2 first so Worker v1 fails fast and exposes every old payload immediately, check only getWaiting() + getActive() before Contract, let corrupted payloads retry 3 times so BullMQ auto-heals them, and roll workers straight back to worker-v1 on error.|||Deploy API v2 trước để Worker v1 báo lỗi sớm và làm lộ hết payload cũ, chỉ cần kiểm getWaiting() + getActive() trước pha Contract, để payload hỏng thử lại 3 lần cho BullMQ tự chữa, và rollback thẳng worker về worker-v1 khi có lỗi.",
              "Deploy bilingual worker-v1.5 (Upcaster) FIRST -> Producer v2 + upsertJobScheduler v2 -> UnrecoverableError on corrupt data -> paginated Contract Gate across all 7 state sets + getJobSchedulers() -> rollback only Producer while keeping worker-v1.5 online.|||Deploy worker-v1.5 song ngữ (Upcaster) TRƯỚC -> Producer v2 + upsertJobScheduler v2 -> UnrecoverableError cho payload hỏng -> Contract Gate phân trang đủ 7 tập trạng thái + getJobSchedulers() -> rollback chỉ lùi Producer và giữ worker-v1.5 chạy tiếp.",
              "Call queue.obliterate({ force: true }) during deploy to clear all delayed 24-hour v1 reminders and Job Schedulers cleanly so you can jump straight from v1 to v2 in one Big-Bang release without writing any Upcaster, Contract Gate, or schemaVersion field.|||Gọi queue.obliterate({ force: true }) trong lúc deploy để xóa sạch mọi nhắc lịch 24 giờ delayed v1 và Job Scheduler rồi nhảy thẳng Big-Bang từ v1 sang v2 mà không cần viết Upcaster, Contract Gate hay trường schemaVersion.",
              "Deploy Worker v2 first without an Upcaster and wrap the handler in try/catch returning null on v1 jobs so they finish as completed instead of failed; then roll workers directly back to worker-v1 whenever v2 shows elevated error rates in production.|||Deploy Worker v2 trước không cần Upcaster rồi bọc try/catch trả về null khi gặp job v1 để đánh dấu completed thay vì failed; khi v2 tăng tỉ lệ lỗi trên production thì rollback thẳng worker về worker-v1."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right. Numbers cited from Lesson 8.4 (Demos 2 & 3, Sections 2–3 live outputs) and Lab 8.5 (Check 5 live output): (1) Order of rollout — Worker FIRST, Producer SECOND: deploying API/Producer v2 before Worker v2 creates forward version skew where old Worker v1 crashes on v2 jobs, and Big-Bang Worker v2 without an Upcaster broke 3/3 queued v1 jobs (attemptsMade=3 in Lesson 8.4 Demo 2A). Phase 1 (Expand) deploys bilingual worker-v1.5 with an Upcaster (a small translator function like normalizeNotifyPayload that converts old v1 payloads to v2 shape in memory) handling both v1 and v2; Phase 2 (Migrate) deploys Producer v2 AND upgrades active Job Schedulers via upsertJobScheduler() so cron does not keep spawning v1 jobs forever; (2) Permanent corrupt payloads: retrying malformed JSON/missing fields 3 times wastes worker slots — throw UnrecoverableError so BullMQ stops on attempt 1 (attemptsMade=1 in Lesson 8.4 Demo 2B and Lab 8.5 Check 5); (3) Phase 3 (Contract Gate): checking only getWaiting() misses 24-hour delayed reminders, prioritized jobs, paused/waiting-children/active/failed jobs, AND v1 Job Schedulers! The Contract Gate MUST paginate across all 7 state sets + getJobSchedulers() and cross-check total scanned counts against queue.getJobCounts() and queue.getJobSchedulersCount() before deleting v1 code (Lesson 8.4 Demo 2B & Lab 8.5 Check 5: gateBefore ready=false -> gateAfter ready=true); (4) Safe Rollback: rolling straight back to worker-v1 breaks every v2 job already sitting in Redis (Lesson 8.4 Demo 3B: completed=0, failed=2) — revert Producer to v1 (or toggle feature flag) while keeping bilingual worker-v1.5 (with v2 fallback) running until zero v2 jobs remain (completed=3/3, failed=0). The most tempting wrong option is D: swallowing v1 jobs by returning null silently drops real customer notifications while falsely reporting completed=100%!|||B đúng. Số liệu trích từ output chạy thật Bài 8.4 (Demo 2 & 3, Mục 2–3) và Lab 8.5 (Check 5): (1) Thứ tự triển khai — Worker TRƯỚC, Producer SAU: deploy API/Producer v2 trước Worker v2 gây lệch phiên bản xuôi làm Worker v1 vỡ hàng loạt, còn Big-Bang Worker v2 không Upcaster làm chết cả 3/3 job v1 đang nằm trong hàng (attemptsMade=3 ở Demo 2A Bài 8.4). Pha 1 (Expand) deploy worker-v1.5 song ngữ có Upcaster (hàm phiên dịch nhỏ như normalizeNotifyPayload chuyển dữ liệu v1 cũ sang định dạng v2 trong bộ nhớ) hiểu cả v1 lẫn v2; Pha 2 (Migrate) deploy Producer v2 VÀ nâng cấp Job Scheduler qua upsertJobScheduler() để cron không tiếp tục đẻ thêm job v1 mãi mãi; (2) Payload hỏng vĩnh viễn: để dữ liệu lỗi cấu trúc thử lại 3 lần chỉ đốt slot worker — hãy ném UnrecoverableError để BullMQ dừng ngay ở lượt 1 (attemptsMade=1 ở Demo 2B Bài 8.4 và Check 5 Lab 8.5); (3) Pha 3 (Contract Gate): chỉ kiểm getWaiting() sẽ bỏ sót nhắc lịch 24h ở delayed, job ở prioritized, paused/waiting-children/active/failed VÀ Job Scheduler v1! Contract Gate BẮT BUỘC phân trang quét đủ cả 7 tập trạng thái + getJobSchedulers() và đối chiếu tổng với queue.getJobCounts() và queue.getJobSchedulersCount() trước khi xóa code v1 (Demo 2B Bài 8.4 & Check 5 Lab 8.5: gateBefore ready=false -> gateAfter ready=true); (4) Rollback an toàn: lùi thẳng về worker-v1 sẽ làm vỡ sạch các job v2 đang chờ trong Redis (Demo 3B Bài 8.4: completed=0, failed=2) — hãy lùi Producer về v1 (hoặc tắt feature flag) trong khi giữ worker-v1.5 song ngữ (có fallback cho v2) chạy tiếp tới khi sạch bóng job v2 (completed=3/3, failed=0). Phương án hấp dẫn nhất là D: nuốt lỗi job v1 bằng cách trả về null sẽ làm mất âm thầm thông báo thật của người dùng trong khi dashboard vẫn báo completed=100%!"
          }
        ]
      },
    },
  ],
};
