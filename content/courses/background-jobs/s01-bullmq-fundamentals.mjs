/**
 * background-jobs — Chapter 1 — BullMQ fundamentals / Chương 1 — BullMQ căn bản
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-background-jobs/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-02T02:18. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 1 — BullMQ fundamentals|||Chương 1 — BullMQ căn bản",
  description: "Queue, Worker, Job và vòng đời của một job.",
  lessons: [
    {
      title: "1.1 — The life of a job|||1.1 — Vòng đời một job",
      slug: "job-1-1-vong-doi",
      type: "LESSON",
      isFreePreview: true,
      description: "Đi sâu toàn bộ 7 trạng thái chính thức của một job BullMQ 5 (waiting, delayed, prioritized, waiting-children, active, completed, failed) cùng paused/unknown, soi trực tiếp từng khoá Redis (LIST, ZSET, HASH, STRING lock, STREAM) qua từng chặng và nghe sự kiện xuyên tiến trình bằng QueueEvents.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.1 · BullMQ fundamentals</span>
<h2>The complete life of a BullMQ job: all seven states, every Redis key it touches, and cross-process QueueEvents</h2>
<p class="lead">Calling <code>queue.add()</code> does not run your task — it merely drops a numbered ticket into Redis. Between that moment and the final outcome, a BullMQ job travels through a strict state machine backed by atomic Lua scripts, Redis Lists, Sorted Sets, Hashes, lock Strings, and an event Stream. In this lesson you will map all seven official BullMQ 5 job states (plus <code>paused</code> and <code>unknown</code>), inspect the exact Redis keys at every transition on live demos for <strong>LabFlow Notify</strong>, and observe job lifecycles across separate processes with <code>QueueEvents</code>.</p>

<div class="callout ok"><p>↪ Covered in <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">Node.js — Lesson 13.2: BullMQ basics (Queue, Worker, and what a job really is in Redis)</a>: the three core objects (<code>Queue</code>, <code>Worker</code>, <code>Job</code>), an introductory look at a job hash and the <code>wait</code> list, <code>addBulk()</code> throughput, and I/O vs CPU concurrency. We will not repeat those basics here — instead, this lesson dives deep into all seven BullMQ 5 states (<code>waiting</code>, <code>delayed</code>, <code>prioritized</code>, <code>waiting-children</code>, <code>active</code>, <code>completed</code>, <code>failed</code>), exact Redis data structures and key transitions at every step, and global event tracking with <code>QueueEvents</code>.</p></div>

<h3>1. The complete state map: 7 official JobState values (plus paused and unknown)</h3>
<p>Most beginners imagine a queue as having only three buckets: "waiting", "running", and "done". That mental model breaks the moment you add scheduled reminders, VIP priority emails, parent–child workflows, retries with backoff, or a queue pause during maintenance. In <code>bullmq@5.81.6</code> (verified directly in <code>types/job-type.d.ts</code>), the <code>JobState</code> type defines <strong>seven official states</strong>, plus two operational edge states you will encounter in real apps: <code>paused</code> (when a queue stops dispatching waiting jobs) and <code>unknown</code> (when a job ID no longer exists in Redis).</p>
<p>Picture the order-processing counter of a busy campus print-and-coffee kiosk:</p>
<ul>
  <li><strong><code>waiting</code> (Redis <code>LIST :wait</code>):</strong> The standard magnetic ticket rail. Tickets enter one end and workers pull them off in FIFO order.</li>
  <li><strong><code>prioritized</code> (Redis <code>ZSET :prioritized</code>):</strong> An express VIP tray sorted by priority number (<code>1</code> is higher priority than <code>10</code>; note that normal jobs with <code>priority: 0</code> live in <code>:wait</code> and are actually picked up before prioritized jobs in BullMQ).</li>
  <li><strong><code>delayed</code> (Redis <code>ZSET :delayed</code>):</strong> A wall-clock timer board ("send LabFlow reminder at 08:00 tomorrow" or "retry failed door-lock sync in 350 ms"), sorted by target timestamp.</li>
  <li><strong><code>waiting-children</code> (Redis <code>ZSET :waiting-children</code>):</strong> A combo-meal assembly tray. The parent ticket ("send booking bundle") cannot move to the chef until every child ticket ("render lab access pass PDF") finishes first.</li>
  <li><strong><code>active</code> (Redis <code>LIST :active</code> + <code>STRING :&lt;id&gt;:lock</code>):</strong> The chef's workbench. The ticket ID sits in <code>:active</code> while a timed lease key (<code>:&lt;id&gt;:lock</code>) proves a live worker currently owns it.</li>
  <li><strong><code>completed</code> / <code>failed</code> (Redis <code>ZSET :completed</code> / <code>:failed</code>):</strong> Two archive binders sorted by finish timestamp — kept for inspection until trimmed by <code>removeOnComplete</code> / <code>removeOnFail</code> (see <a href="/courses/background-jobs/learn?lessonSlug=job-1-4-tuy-chon">Lesson 1.4</a>).</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1 · Enqueue</span><span class="lz-t">waiting / delayed / prioritized / waiting-children</span><span class="lz-d">Producer calls <code>queue.add()</code> (or <code>FlowProducer.add()</code>). Redis creates the job Hash and places its ID into the matching entry index.</span></div>
  <div class="lz-step"><span class="lz-k">2 · Claim</span><span class="lz-t">active + :&lt;id&gt;:lock</span><span class="lz-d">A Worker runs an atomic Lua script to move the ID into <code>:active</code>, set a lease lock with TTL (<code>lockDuration</code>), and stamp <code>processedOn</code>.</span></div>
  <div class="lz-step"><span class="lz-k">3a · Retry loop</span><span class="lz-t">active → delayed → waiting</span><span class="lz-d">If the handler throws and retries remain (<code>attemptsMade &lt; attempts</code>), BullMQ deletes the lock and parks the ID in <code>:delayed</code> (or back to <code>:wait</code> if no backoff).</span></div>
  <div class="lz-step"><span class="lz-k">3b · Terminal</span><span class="lz-t">completed or failed</span><span class="lz-d">On return, the ID moves to <code>:completed</code> with <code>returnvalue</code>. Once attempts run out, it moves to <code>:failed</code> with <code>failedReason</code> and <code>stacktrace</code>.</span></div>
</div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">waiting — ready right now</div><div class="lz-nsub">Stored in <code>LIST &lt;prefix&gt;:&lt;queue&gt;:wait</code>. Picked up immediately as soon as any Worker has free concurrency (see <a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">Lesson 1.2</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">delayed — waiting for its clock</div><div class="lz-nsub">Stored in <code>ZSET :delayed</code>. Used both for explicit <code>delay</code> options and for retry backoffs (see <a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">Lesson 2.1</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">prioritized — waiting in priority rank</div><div class="lz-nsub">Stored in <code>ZSET :prioritized</code> when <code>priority &gt; 0</code>. Smaller numbers run first among prioritized jobs; tie-broken by priority counter <code>:pc</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">waiting-children — waiting on sub-jobs</div><div class="lz-nsub">Stored in <code>ZSET :waiting-children</code> alongside <code>SET :&lt;parentId&gt;:dependencies</code>. Auto-promotes to <code>:wait</code> when the last child completes (see <a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">Lesson 5.1</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">active — currently executing</div><div class="lz-nsub">Stored in <code>LIST :active</code> + temporary <code>STRING :&lt;id&gt;:lock</code>. If the Worker crashes and fails to renew the lock, the stalled checker recovers it (see <a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Lesson 2.3</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">completed — finished cleanly</div><div class="lz-nsub">Stored in <code>ZSET :completed</code> (score = <code>finishedOn</code> ms). Hash retains <code>returnvalue</code> unless cleaned by <code>removeOnComplete</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">failed — exhausted all retries</div><div class="lz-nsub">Stored in <code>ZSET :failed</code> (score = <code>finishedOn</code> ms). Hash retains <code>failedReason</code> and <code>stacktrace</code> so operators can inspect and call <code>job.retry()</code>.</div></div></div>
</div>

<table>
  <thead>
    <tr>
      <th>State / Condition</th>
      <th>Redis Key Suffix</th>
      <th>Redis Type</th>
      <th>What score / value stores</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>waiting</code></td>
      <td><code>:wait</code></td>
      <td><code>LIST</code></td>
      <td>Job IDs queued for immediate pickup (<a href="/courses/redis/learn?lessonSlug=rd-4-1-list">Redis 4.1</a>)</td>
    </tr>
    <tr>
      <td><code>paused</code> (queue paused)</td>
      <td><code>:paused</code></td>
      <td><code>LIST</code></td>
      <td>BullMQ renames <code>:wait</code> → <code>:paused</code> on <code>queue.pause()</code>; even though <code>getJobCounts()</code> counts them under <code>paused</code>, <code>queue.getJobState(id)</code> still returns <code>'waiting'</code> (call <code>await queue.isPaused()</code> to check whether the queue is paused)</td>
    </tr>
    <tr>
      <td><code>delayed</code></td>
      <td><code>:delayed</code></td>
      <td><code>ZSET</code></td>
      <td>Score = <code>targetTimestampMs * 4096 + counter</code> (<a href="/courses/redis/learn?lessonSlug=rd-4-3-zset">Redis 4.3</a>)</td>
    </tr>
    <tr>
      <td><code>prioritized</code></td>
      <td><code>:prioritized</code></td>
      <td><code>ZSET</code></td>
      <td>Score combines <code>priority</code> rank + sequence counter <code>:pc</code></td>
    </tr>
    <tr>
      <td><code>waiting-children</code></td>
      <td><code>:waiting-children</code></td>
      <td><code>ZSET</code></td>
      <td>Parent job IDs; unresolved child keys sit in <code>SET :&lt;parentId&gt;:dependencies</code></td>
    </tr>
    <tr>
      <td><code>active</code></td>
      <td><code>:active</code> + <code>:&lt;id&gt;:lock</code></td>
      <td><code>LIST</code> + <code>STRING</code></td>
      <td>Active IDs + lock token with millisecond TTL (<code>PTTL</code>)</td>
    </tr>
    <tr>
      <td><code>completed</code> / <code>failed</code></td>
      <td><code>:completed</code> / <code>:failed</code></td>
      <td><code>ZSET</code></td>
      <td>Score = <code>finishedOn</code> timestamp in milliseconds</td>
    </tr>
    <tr>
      <td><code>unknown</code></td>
      <td><em>(none — deleted)</em></td>
      <td><em>none</em></td>
      <td>Returned by <code>queue.getJobState(id)</code> when job was removed or never existed</td>
    </tr>
  </tbody>
</table>

<h3>2. Inspecting every Redis key across a job's real transitions (Demo 1)</h3>
<p>Why does a job never appear in both <code>:wait</code> and <code>:active</code> at the same time — even when ten Workers pull from the same Redis? Because BullMQ does <strong>not</strong> run separate <code>LPOP</code> then <code>RPUSH</code> commands from Node.js. Every state transition executes inside a <strong>single atomic Redis Lua script</strong> (see <a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Redis — Lesson 7.3: Lua scripts</a>). In one indivisible step on Redis's single thread, the Lua script moves the job ID out of one index, inserts it into the next index, creates or deletes <code>:&lt;id&gt;:lock</code>, updates fields on the job's <code>HASH</code> (<a href="/courses/redis/learn?lessonSlug=rd-5-1-hash">Redis 5.1</a>), and appends an entry to the <code>:events</code> Stream.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 4 · Global Event Log</span><span class="lz-v"><code>STREAM &lt;prefix&gt;:&lt;queue&gt;:events</code> — records every transition (<code>added</code>, <code>waiting</code>, <code>active</code>, <code>progress</code>, <code>completed</code>, <code>failed</code>…) for cross-process <code>QueueEvents</code> listeners.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · State Indexes</span><span class="lz-v"><code>LIST</code> (<code>:wait</code>, <code>:paused</code>, <code>:active</code>) and <code>ZSET</code> (<code>:delayed</code>, <code>:prioritized</code>, <code>:waiting-children</code>, <code>:completed</code>, <code>:failed</code>) hold <strong>only job IDs</strong> — never the full payload.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Per-Job Records</span><span class="lz-v"><code>HASH :&lt;id&gt;</code> (job data, options, timestamps, <code>ats</code>/<code>atm</code>, <code>returnvalue</code>, <code>failedReason</code>), <code>STRING :&lt;id&gt;:lock</code> (active lease), <code>LIST :&lt;id&gt;:logs</code> (<code>job.log()</code> lines), and <code>SET :&lt;id&gt;:dependencies</code> (child links).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 1 · Queue Metadata</span><span class="lz-v"><code>HASH :meta</code> (BullMQ version, maxLenEvents, paused flag), <code>STRING :id</code> (auto-increment counter), <code>STRING :pc</code> (priority counter), <code>ZSET :marker</code> (wakes blocked Workers), <code>STRING :stalled-check</code>.</span></div>
</div>

<p>Two subtle internal details of <code>bullmq@5.81.6</code> trip up developers who open <code>redis-cli</code> for the first time:</p>
<ol>
  <li><strong>Compact Hash field names:</strong> In JavaScript you read <code>job.attemptsStarted</code>, <code>job.attemptsMade</code>, and <code>job.processedBy</code>, but inside Redis <code>HASH &lt;prefix&gt;:&lt;queue&gt;:&lt;id&gt;</code> BullMQ stores them under short field names — <code>ats</code>, <code>atm</code>, and <code>pb</code> — to save RAM across millions of jobs (verified in <code>classes/job.js</code> and <code>moveToFinished-14.lua</code>).</li>
  <li><strong>Bit-shifted <code>:delayed</code> scores:</strong> If you run <code>ZRANGE :delayed 0 -1 WITHSCORES</code>, you will see a huge 16-digit number like <code>7357060858023936</code> instead of a 13-digit Unix millisecond timestamp. BullMQ's <code>getDelayedScore.lua</code> encodes the score as <code>targetTimestampMs * 4096 + counter</code> (left-shifting by 12 bits) so up to 4,096 jobs scheduled for the exact same millisecond preserve strict FIFO order. Divide by <code>4096</code> (<code>Math.floor(score / 4096)</code>) to recover the exact millisecond timestamp!</li>
</ol>

<div class="note-ct"><p><strong>Real parallel on cuongthai.com:</strong> In CT Work (the project-management app inside <code>cuongthai.com</code>), AI worker agents claim tasks using a time-limited <strong>lease</strong> that must be renewed with heartbeats, while a 60-second scanner flags expired leases as Blocked. BullMQ's <code>STRING &lt;prefix&gt;:&lt;queue&gt;:&lt;id&gt;:lock</code> with millisecond <code>PTTL</code> is the exact same lease idea built right into Redis — you will watch its live countdown in Checkpoint 2 below and explore lock expiration in <a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Lesson 2.3</a>.</p></div>

<p><strong>Running the demos on your own laptop (macOS / Windows / Linux):</strong> All outputs in this lesson were measured on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — timestamps and timings on your machine will vary by run). On Node 22 LTS, run <code>.mjs</code> files directly with <code>node file.mjs</code> (if you rewrite them as <code>.ts</code> with erasable types, Node runs <code>.ts</code> natively from Node 22.18+ / 23.6+; older Node 22 needs <code>node --experimental-strip-types file.ts</code>). The helper <code>batRedisTam</code> spins up a clean temporary <code>redis-server</code> on ports <code>18631–18633</code> and shuts it down in <code>finally</code>. To point any demo at your Docker <code>redis-queue</code> container from <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">Lesson 0.2</a>, remove <code>batRedisTam</code> / <code>r.tat()</code>, use <code>{ host: '127.0.0.1', port: 6380, password: 'dev_queue_secret' }</code>, and call <code>await queue.obliterate({ force: true })</code> before re-running.</p>

<p>Let us run Demo 1 to freeze and inspect Redis at all five checkpoints of two <strong>LabFlow Notify</strong> jobs: <code>job#1</code> (succeeds cleanly) and <code>job#2</code> (fails attempt 1 → retries via <code>delayed</code> → fails permanently):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-1-1-vong-doi/01-soi-vong-doi-redis.mjs</span>
<span class="tok-comment">// Demo 1: Track ONE job through waiting -&gt; active -&gt; completed</span>
<span class="tok-comment">//         and ONE failing job with retry: waiting -&gt; active -&gt; delayed -&gt; active -&gt; failed</span>
<span class="tok-comment">//         Inspect Redis keys (LIST, ZSET, HASH, PTTL lock, logs) at every checkpoint.</span>
import { Queue, Worker } from 'bullmq';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const PORT = 18631;
const PREFIX = 'labflow';
const QUEUE_NAME = 'lf-lifecycle';

const timer = setTimeout(() =&gt; {
  console.error('TIMEOUT 18s');
  process.exit(1);
}, 18_000);
timer.unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function soiRedis(redis, queue, jobId, nhan) {
  const base = &#96;&#36;{PREFIX}:&#36;{QUEUE_NAME}&#96;;
  const state = await queue.getJobState(jobId);
  const waitIds = await redis.lrange(&#96;&#36;{base}:wait&#96;, 0, -1);
  const activeIds = await redis.lrange(&#96;&#36;{base}:active&#96;, 0, -1);
  const delayedIds = await redis.zrange(&#96;&#36;{base}:delayed&#96;, 0, -1, 'WITHSCORES');
  const completedIds = await redis.zrange(&#96;&#36;{base}:completed&#96;, 0, -1, 'WITHSCORES');
  const failedIds = await redis.zrange(&#96;&#36;{base}:failed&#96;, 0, -1, 'WITHSCORES');
  const lockTtl = await redis.pttl(&#96;&#36;{base}:&#36;{jobId}:lock&#96;);
  const logs = await redis.lrange(&#96;&#36;{base}:&#36;{jobId}:logs&#96;, 0, -1);
  const hash = await redis.hgetall(&#96;&#36;{base}:&#36;{jobId}&#96;);

  console.log(&#96;&#92;n=== &#36;{nhan} (job#&#36;{jobId}) ===&#96;);
  console.log(&#96;queue.getJobState("&#36;{jobId}") =&gt; &#36;{state}&#96;);
  console.log(&#96;  LIST  &#36;{base}:wait      = &#36;{JSON.stringify(waitIds)}&#96;);
  console.log(&#96;  LIST  &#36;{base}:active    = &#36;{JSON.stringify(activeIds)}&#96;);
  console.log(&#96;  ZSET  &#36;{base}:delayed   = &#36;{JSON.stringify(delayedIds)}&#96;);
  console.log(&#96;  ZSET  &#36;{base}:completed = &#36;{JSON.stringify(completedIds)}&#96;);
  console.log(&#96;  ZSET  &#36;{base}:failed    = &#36;{JSON.stringify(failedIds)}&#96;);
  console.log(&#96;  STR   &#36;{base}:&#36;{jobId}:lock PTTL = &#36;{lockTtl} ms (-2 = khong ton tai)&#96;);
  console.log(&#96;  LIST  &#36;{base}:&#36;{jobId}:logs = &#36;{JSON.stringify(logs)}&#96;);
  const fields = [
    'name', 'data', 'progress', 'ats', 'atm', 'pb',
    'processedOn', 'finishedOn', 'returnvalue', 'failedReason',
  ];
  console.log(&#96;  HASH  &#36;{base}:&#36;{jobId}:&#96;);
  for (const k of fields) {
    if (hash[k] !== undefined) {
      console.log(&#96;    &#36;{k.padEnd(16)} = &#36;{hash[k]}&#96;);
    }
  }
  if (delayedIds.length &gt;= 2) {
    const rawScore = Number(delayedIds[1]);
    console.log(&#96;  (Giai ma score delayed: floor(&#36;{rawScore} / 4096) = &#36;{Math.floor(rawScore / 4096)} ms)&#96;);
  }
}

const r = await batRedisTam(PORT, ['--maxmemory-policy', 'noeviction']);
const producerConn = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: 2 };
const workerConn = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
const redis = new Redis({ host: '127.0.0.1', port: r.port });

let queue;
let worker;

try {
  queue = new Queue(QUEUE_NAME, { connection: producerConn, prefix: PREFIX });
  await queue.waitUntilReady();

  <span class="tok-comment">// 1) Enqueue job#1 before starting Worker -&gt; sits idle in LIST :wait</span>
  const job1 = await queue.add('send-booking-confirm', {
    bookingId: 'BK-801',
    room: 'Lab-IoT-A2',
  });
  await soiRedis(redis, queue, job1.id, 'MOC 1: Vua queue.add() (chua bat Worker)');

  <span class="tok-comment">// 2) Start Worker with a Promise barrier to hold job#1 in ACTIVE while we inspect Redis</span>
  let baoDangChay;
  let choPhepXong;
  const dangChayPromise = new Promise((res) =&gt; (baoDangChay = res));
  const choPhepXongPromise = new Promise((res) =&gt; (choPhepXong = res));

  let job2Lan1Xong;
  let job2ThatBaiHan;
  const job2Lan1Promise = new Promise((res) =&gt; (job2Lan1Xong = res));
  const job2FailPromise = new Promise((res) =&gt; (job2ThatBaiHan = res));

  worker = new Worker(
    QUEUE_NAME,
    async (job) =&gt; {
      if (job.name === 'send-booking-confirm') {
        await job.updateProgress(50);
        await job.log('Da doc booking BK-801 va chuan bi gui mail hop cat');
        baoDangChay();
        await choPhepXongPromise;
        await job.updateProgress(100);
        await job.log('Gui mail hop cat thanh cong -&gt; MSG-801');
        return { deliveryId: 'MSG-801', accepted: true };
      }

      if (job.name === 'sync-door-pin') {
        await job.log(&#96;Thu ket noi khoa cua phong Lab-IoT-A2 (lan &#36;{job.attemptsStarted})&#96;);
        throw new Error('DOOR_GATEWAY_503: thiet bi khoa cua tam ngat ket noi');
      }
    },
    { connection: workerConn, prefix: PREFIX, concurrency: 1, lockDuration: 10_000 },
  );

  worker.on('failed', (job) =&gt; {
    if (job?.name === 'sync-door-pin') {
      if (job.attemptsMade === 1) job2Lan1Xong();
      if (job.attemptsMade &gt;= (job.opts.attempts ?? 1)) job2ThatBaiHan();
    }
  });

  await worker.waitUntilReady();
  await dangChayPromise;
  await soiRedis(redis, queue, job1.id, 'MOC 2: Worker dang xu ly (ACTIVE + co lock + log)');

  choPhepXong();
  while ((await queue.getJobState(job1.id)) !== 'completed') {
    await sleep(25);
  }
  await soiRedis(redis, queue, job1.id, 'MOC 3: Worker return xong (COMPLETED, lock da xoa)');

  <span class="tok-comment">// 3) Enqueue job#2 with attempts: 2 and 350ms fixed backoff -&gt; active -&gt; delayed -&gt; active -&gt; failed</span>
  const job2 = await queue.add(
    'sync-door-pin',
    { bookingId: 'BK-802', room: 'Lab-IoT-A2' },
    { attempts: 2, backoff: { type: 'fixed', delay: 350 } },
  );

  await job2Lan1Promise;
  await soiRedis(redis, queue, job2.id, 'MOC 4: Job#2 hong lan 1 -&gt; chuyen sang DELAYED cho retry');

  await job2FailPromise;
  await sleep(30);
  await soiRedis(redis, queue, job2.id, 'MOC 5: Job#2 hong lan 2 (het attempts) -&gt; FAILED');

  console.log('&#92;nTong hop getJobCounts():', JSON.stringify(await queue.getJobCounts()));
} finally {
  if (worker) await worker.close();
  if (queue) await queue.close();
  redis.disconnect();
  await r.tat();
}</code></pre>

<p>Real output from running <code>node chay/job-1-1-vong-doi/01-soi-vong-doi-redis.mjs</code> (single run on macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6):</p>

<div class="out">=== MOC 1: Vua queue.add() (chua bat Worker) (job#1) ===
queue.getJobState("1") =&gt; waiting
  LIST  labflow:lf-lifecycle:wait      = ["1"]
  LIST  labflow:lf-lifecycle:active    = []
  ZSET  labflow:lf-lifecycle:delayed   = []
  ZSET  labflow:lf-lifecycle:completed = []
  ZSET  labflow:lf-lifecycle:failed    = []
  STR   labflow:lf-lifecycle:1:lock PTTL = -2 ms (-2 = khong ton tai)
  LIST  labflow:lf-lifecycle:1:logs = []
  HASH  labflow:lf-lifecycle:1:
    name             = send-booking-confirm
    data             = {"bookingId":"BK-801","room":"Lab-IoT-A2"}

=== MOC 2: Worker dang xu ly (ACTIVE + co lock + log) (job#1) ===
queue.getJobState("1") =&gt; active
  LIST  labflow:lf-lifecycle:wait      = []
  LIST  labflow:lf-lifecycle:active    = ["1"]
  ZSET  labflow:lf-lifecycle:delayed   = []
  ZSET  labflow:lf-lifecycle:completed = []
  ZSET  labflow:lf-lifecycle:failed    = []
  STR   labflow:lf-lifecycle:1:lock PTTL = 9998 ms (-2 = khong ton tai)
  LIST  labflow:lf-lifecycle:1:logs = ["Da doc booking BK-801 va chuan bi gui mail hop cat"]
  HASH  labflow:lf-lifecycle:1:
    name             = send-booking-confirm
    data             = {"bookingId":"BK-801","room":"Lab-IoT-A2"}
    progress         = 50
    ats              = 1
    processedOn      = 1796157435660

=== MOC 3: Worker return xong (COMPLETED, lock da xoa) (job#1) ===
queue.getJobState("1") =&gt; completed
  LIST  labflow:lf-lifecycle:wait      = []
  LIST  labflow:lf-lifecycle:active    = []
  ZSET  labflow:lf-lifecycle:delayed   = []
  ZSET  labflow:lf-lifecycle:completed = ["1","1796157435667"]
  ZSET  labflow:lf-lifecycle:failed    = []
  STR   labflow:lf-lifecycle:1:lock PTTL = -2 ms (-2 = khong ton tai)
  LIST  labflow:lf-lifecycle:1:logs = ["Da doc booking BK-801 va chuan bi gui mail hop cat","Gui mail hop cat thanh cong -&gt; MSG-801"]
  HASH  labflow:lf-lifecycle:1:
    name             = send-booking-confirm
    data             = {"bookingId":"BK-801","room":"Lab-IoT-A2"}
    progress         = 100
    ats              = 1
    atm              = 1
    processedOn      = 1796157435660
    finishedOn       = 1796157435667
    returnvalue      = {"deliveryId":"MSG-801","accepted":true}

=== MOC 4: Job#2 hong lan 1 -&gt; chuyen sang DELAYED cho retry (job#2) ===
queue.getJobState("2") =&gt; delayed
  LIST  labflow:lf-lifecycle:wait      = []
  LIST  labflow:lf-lifecycle:active    = []
  ZSET  labflow:lf-lifecycle:delayed   = ["2","7357060858023936"]
  ZSET  labflow:lf-lifecycle:completed = ["1","1796157435667"]
  ZSET  labflow:lf-lifecycle:failed    = []
  STR   labflow:lf-lifecycle:2:lock PTTL = -2 ms (-2 = khong ton tai)
  LIST  labflow:lf-lifecycle:2:logs = ["Thu ket noi khoa cua phong Lab-IoT-A2 (lan 1)"]
  HASH  labflow:lf-lifecycle:2:
    name             = sync-door-pin
    data             = {"bookingId":"BK-802","room":"Lab-IoT-A2"}
    ats              = 1
    atm              = 1
    processedOn      = 1796157435691
    failedReason     = DOOR_GATEWAY_503: thiet bi khoa cua tam ngat ket noi
  (Giai ma score delayed: floor(7357060858023936 / 4096) = 1796157436041 ms)

=== MOC 5: Job#2 hong lan 2 (het attempts) -&gt; FAILED (job#2) ===
queue.getJobState("2") =&gt; failed
  LIST  labflow:lf-lifecycle:wait      = []
  LIST  labflow:lf-lifecycle:active    = []
  ZSET  labflow:lf-lifecycle:delayed   = []
  ZSET  labflow:lf-lifecycle:completed = ["1","1796157435667"]
  ZSET  labflow:lf-lifecycle:failed    = ["2","1796157436109"]
  STR   labflow:lf-lifecycle:2:lock PTTL = -2 ms (-2 = khong ton tai)
  LIST  labflow:lf-lifecycle:2:logs = ["Thu ket noi khoa cua phong Lab-IoT-A2 (lan 1)","Thu ket noi khoa cua phong Lab-IoT-A2 (lan 2)"]
  HASH  labflow:lf-lifecycle:2:
    name             = sync-door-pin
    data             = {"bookingId":"BK-802","room":"Lab-IoT-A2"}
    ats              = 2
    atm              = 2
    processedOn      = 1796157436108
    finishedOn       = 1796157436109
    failedReason     = DOOR_GATEWAY_503: thiet bi khoa cua tam ngat ket noi

Tong hop getJobCounts(): {"active":0,"completed":1,"delayed":0,"failed":1,"paused":0,"prioritized":0,"waiting":0,"waiting-children":0}</div>

<p>Read those five checkpoints carefully — every single piece of BullMQ's internal design is right in front of your eyes:</p>
<ul>
  <li><strong>Checkpoint 1 → 2 (<code>waiting</code> → <code>active</code>):</strong> <code>"1"</code> disappears from <code>:wait</code> and appears in <code>:active</code>, <code>:1:lock</code> springs to life with <code>PTTL = 9998 ms</code> (matching our <code>lockDuration: 10_000</code>), <code>ats</code> increments to <code>1</code>, and <code>job.log()</code> appends strings to a separate <code>LIST :1:logs</code>.</li>
  <li><strong>Checkpoint 2 → 3 (<code>active</code> → <code>completed</code>):</strong> The instant the handler returns, <code>:1:lock</code> vanishes (<code>PTTL = -2</code>), <code>"1"</code> moves to <code>ZSET :completed</code> with score <code>1796157435667</code> (the exact <code>finishedOn</code> timestamp — total run time <code>1796157435667 - 1796157435660 = 7 ms</code>), <code>atm</code> becomes <code>1</code>, and <code>returnvalue</code> is stored as JSON in the Hash (for why you should keep both <code>data</code> and <code>returnvalue</code> compact, see <a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">Lesson 1.3</a>).</li>
  <li><strong>Checkpoint 4 (<code>active</code> → <code>delayed</code> on retry #1):</strong> Notice that when attempt 1 of <code>job#2</code> threw an error with <code>attempts: 2</code> and <code>delay: 350</code>, it did <strong>not</strong> enter <code>:failed</code>! BullMQ deleted the lock, saved the error message in <code>failedReason</code>, and placed <code>"2"</code> in <code>ZSET :delayed</code> with decoded timestamp <code>1796157436041 ms</code> — computed as <code>failureTime (Date.now()) + 350 ms</code> at the moment the handler threw (it happened to match <code>processedOn (1796157435691) + 350 ms</code> here only because the handler failed in under 1 ms)!</li>
  <li><strong>Checkpoint 5 (<code>active</code> → <code>failed</code> on retry #2):</strong> After 350 ms elapsed, BullMQ promoted <code>job#2</code> back to active, ran attempt 2 (<code>ats = 2, atm = 2</code>), saw attempts exhausted, and finally parked <code>"2"</code> in <code>ZSET :failed</code> with both attempt log lines preserved in <code>:2:logs</code>.</li>
</ul>

<h3>3. Seeing all 7 states at once, <code>queue.pause()</code>, and the <code>unknown</code> trap (Demo 2)</h3>
<p>Demo 1 showed the core path. Now let us create a single snapshot in <strong>Demo 2</strong> where <strong>all seven official <code>JobState</code> values</strong> exist simultaneously in Redis — including <code>prioritized</code>, <code>delayed</code>, and a real parent–child <code>waiting-children</code> job created via <code>FlowProducer</code> — plus see two surprises that catch almost every Node.js developer off guard: what <code>queue.pause()</code> physically does to Redis keys, and what happens to <code>queue.getJobState()</code> when <code>removeOnComplete: true</code> is enabled.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-1-1-vong-doi/02-du-7-trang-thai-va-pause.mjs</span>
<span class="tok-comment">// Demo 2: Populate all 7 official BullMQ 5 JobState values simultaneously:</span>
<span class="tok-comment">//         waiting, delayed, prioritized, waiting-children, active, completed, failed</span>
<span class="tok-comment">//         + observe queue.pause() (:paused LIST) and 'unknown' when removeOnComplete: true.</span>
import { FlowProducer, Queue, Worker } from 'bullmq';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const PORT = 18632;
const PREFIX = 'labflow';
const QUEUE_NAME = 'lf-states';

const timer = setTimeout(() =&gt; {
  console.error('TIMEOUT 18s');
  process.exit(1);
}, 18_000);
timer.unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

const r = await batRedisTam(PORT, ['--maxmemory-policy', 'noeviction']);
const producerConn = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: 2 };
const workerConn = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
const redis = new Redis({ host: '127.0.0.1', port: r.port });

let queue;
let flowProducer;
let worker;

try {
  queue = new Queue(QUEUE_NAME, { connection: producerConn, prefix: PREFIX });
  flowProducer = new FlowProducer({ connection: producerConn, prefix: PREFIX });
  await queue.waitUntilReady();

  <span class="tok-comment">// Barrier to hold 1 job in ACTIVE while we snapshot all 7 states</span>
  let baoActive;
  let thaActive;
  const activeReady = new Promise((res) =&gt; (baoActive = res));
  const activeRelease = new Promise((res) =&gt; (thaActive = res));

  worker = new Worker(
    QUEUE_NAME,
    async (job) =&gt; {
      if (job.name === 'job-ok') return { ok: true };
      if (job.name === 'job-ephemeral') return { ephemeral: true };
      if (job.name === 'job-fail') throw new Error('TEMPLATE_MISSING: thieu mau email');
      if (job.name === 'job-hold-active') {
        baoActive();
        await activeRelease;
        return { held: true };
      }
      if (job.name === 'render-lab-pass') return { passUrl: 'r2://passes/BK-900.png' };
      if (job.name === 'send-booking-bundle') {
        const children = await job.getChildrenValues();
        return { bundled: Object.keys(children).length };
      }
    },
    { connection: workerConn, prefix: PREFIX, concurrency: 1 },
  );
  await worker.waitUntilReady();

  <span class="tok-comment">// 1) 1 COMPLETED, 1 FAILED, 1 removeOnComplete: true (-&gt; 'unknown')</span>
  const jDone = await queue.add('job-ok', { bookingId: 'BK-901' });
  const jFail = await queue.add('job-fail', { bookingId: 'BK-902' }, { attempts: 1 });
  const jEphemeral = await queue.add(
    'job-ephemeral',
    { bookingId: 'BK-903' },
    { removeOnComplete: true },
  );

  while ((await queue.getJobState(jDone.id)) !== 'completed') await sleep(20);
  while ((await queue.getJobState(jFail.id)) !== 'failed') await sleep(20);
  while (!['unknown', 'completed'].includes(await queue.getJobState(jEphemeral.id))) await sleep(20);

  <span class="tok-comment">// 2) Hold 1 job in ACTIVE (occupies concurrency: 1)</span>
  const jActive = await queue.add('job-hold-active', { bookingId: 'BK-904' });
  await activeReady;

  <span class="tok-comment">// 3) While Worker is busy, add waiting, prioritized, delayed, and waiting-children jobs</span>
  const jWait = await queue.add('job-ok', { bookingId: 'BK-905' });
  const jPrio = await queue.add('job-ok', { bookingId: 'BK-906' }, { priority: 2 });
  const jDelay = await queue.add('job-ok', { bookingId: 'BK-907' }, { delay: 15_000 });

  const flow = await flowProducer.add({
    name: 'send-booking-bundle',
    queueName: QUEUE_NAME,
    data: { bookingId: 'BK-900' },
    children: [
      {
        name: 'render-lab-pass',
        queueName: QUEUE_NAME,
        data: { bookingId: 'BK-900' },
      },
    ],
  });
  const parentId = flow.job.id;
  const childId = flow.children[0].job.id;

  console.log('=== ANH CHUP DU 7 TRANG THAI + UNKNOWN ===');
  const danhSach = [
    ['completed', jDone.id],
    ['failed', jFail.id],
    ['active', jActive.id],
    ['waiting', jWait.id],
    ['prioritized', jPrio.id],
    ['delayed', jDelay.id],
    ['waiting-children (parent)', parentId],
    ['waiting (child cua parent)', childId],
    ['removeOnComplete: true', jEphemeral.id],
  ];
  for (const [nhan, id] of danhSach) {
    console.log(&#96;  &#36;{nhan.padEnd(28)} job#&#36;{String(id).padEnd(3)} =&gt; &#36;{await queue.getJobState(id)}&#96;);
  }

  console.log('&#92;nqueue.getJobCounts() luc nay:');
  console.log(' ', JSON.stringify(await queue.getJobCounts()));

  <span class="tok-comment">// Inspect Redis TYPE of every BullMQ key currently alive</span>
  const base = &#96;&#36;{PREFIX}:&#36;{QUEUE_NAME}&#96;;
  const allKeys = (await redis.keys(&#96;&#36;{base}:*&#96;)).sort();
  console.log(&#96;&#92;n=== KIEU DU LIEU REDIS CUA CAC KHOA &#36;{base}:* (&#36;{allKeys.length} khoa) ===&#96;);
  for (const k of allKeys) {
    const t = await redis.type(k);
    const shortKey = k.slice(base.length + 1);
    if (/^&#92;d+&#36;/.test(shortKey)) continue;
    console.log(&#96;  &#36;{shortKey.padEnd(24)} -&gt; TYPE &#36;{t}&#96;);
  }
  const deps = await redis.smembers(&#96;&#36;{base}:&#36;{parentId}:dependencies&#96;);
  console.log(&#96;  &#36;{parentId}:dependencies (SET) = &#36;{JSON.stringify(deps)}&#96;);

  <span class="tok-comment">// 4) Pause queue while jobs are waiting -&gt; BullMQ renames :wait to :paused</span>
  await queue.pause();
  console.log('&#92;n=== SAU KHI queue.pause() ===');
  console.log(&#96;  isPaused()         = &#36;{await queue.isPaused()}&#96;);
  console.log(&#96;  TYPE :wait         = &#36;{await redis.type(&#96;&#36;{base}:wait&#96;)}&#96;);
  console.log(&#96;  TYPE :paused       = &#36;{await redis.type(&#96;&#36;{base}:paused&#96;)}&#96;);
  console.log(&#96;  LRANGE :paused     = &#36;{JSON.stringify(await redis.lrange(&#96;&#36;{base}:paused&#96;, 0, -1))}&#96;);
  console.log(&#96;  getJobState(jWait) = &#36;{await queue.getJobState(jWait.id)}&#96;);
  console.log(&#96;  getJobCounts()     = &#36;{JSON.stringify(await queue.getJobCounts())}&#96;);

  <span class="tok-comment">// 5) Resume + release active job -&gt; child completes -&gt; parent auto-promotes to completed</span>
  await queue.resume();
  thaActive();
  while ((await queue.getJobState(parentId)) !== 'completed') {
    await sleep(25);
  }
  const parentFinal = await queue.getJob(parentId);
  console.log('&#92;n=== SAU KHI RESUME + CHILD XONG ===');
  console.log(&#96;  child#&#36;{childId} state  = &#36;{await queue.getJobState(childId)}&#96;);
  console.log(&#96;  parent#&#36;{parentId} state = &#36;{await queue.getJobState(parentId)}&#96;);
  console.log(&#96;  parent returnvalue = &#36;{JSON.stringify(parentFinal.returnvalue)}&#96;);
} finally {
  if (worker) await worker.close();
  if (flowProducer) await flowProducer.close();
  if (queue) await queue.close();
  redis.disconnect();
  await r.tat();
}</code></pre>

<p>Real output from <code>node chay/job-1-1-vong-doi/02-du-7-trang-thai-va-pause.mjs</code> (single run on macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6):</p>

<div class="out">=== ANH CHUP DU 7 TRANG THAI + UNKNOWN ===
  completed                    job#1   =&gt; completed
  failed                       job#2   =&gt; failed
  active                       job#4   =&gt; active
  waiting                      job#5   =&gt; waiting
  prioritized                  job#6   =&gt; prioritized
  delayed                      job#7   =&gt; delayed
  waiting-children (parent)    job#a0bcdcf0-fb5b-4f9e-8070-66334630d8d9 =&gt; waiting-children
  waiting (child cua parent)   job#d13c27cb-1f04-4686-95a6-d80319890095 =&gt; waiting
  removeOnComplete: true       job#3   =&gt; unknown

queue.getJobCounts() luc nay:
  {"active":1,"completed":1,"delayed":1,"failed":1,"paused":0,"prioritized":1,"waiting":2,"waiting-children":1}

=== KIEU DU LIEU REDIS CUA CAC KHOA labflow:lf-states:* (23 khoa) ===
  4:lock                   -&gt; TYPE string
  a0bcdcf0-fb5b-4f9e-8070-66334630d8d9 -&gt; TYPE hash
  a0bcdcf0-fb5b-4f9e-8070-66334630d8d9:dependencies -&gt; TYPE set
  active                   -&gt; TYPE list
  completed                -&gt; TYPE zset
  d13c27cb-1f04-4686-95a6-d80319890095 -&gt; TYPE hash
  delayed                  -&gt; TYPE zset
  events                   -&gt; TYPE stream
  failed                   -&gt; TYPE zset
  id                       -&gt; TYPE string
  marker                   -&gt; TYPE zset
  meta                     -&gt; TYPE hash
  pc                       -&gt; TYPE string
  prioritized              -&gt; TYPE zset
  stalled-check            -&gt; TYPE string
  wait                     -&gt; TYPE list
  waiting-children         -&gt; TYPE zset
  a0bcdcf0-fb5b-4f9e-8070-66334630d8d9:dependencies (SET) = ["labflow:lf-states:d13c27cb-1f04-4686-95a6-d80319890095"]

=== SAU KHI queue.pause() ===
  isPaused()         = true
  TYPE :wait         = none
  TYPE :paused       = list
  LRANGE :paused     = ["d13c27cb-1f04-4686-95a6-d80319890095","5"]
  getJobState(jWait) = waiting
  getJobCounts()     = {"active":1,"completed":1,"delayed":1,"failed":1,"paused":2,"prioritized":1,"waiting":0,"waiting-children":1}

=== SAU KHI RESUME + CHILD XONG ===
  child#d13c27cb-1f04-4686-95a6-d80319890095 state  = completed
  parent#a0bcdcf0-fb5b-4f9e-8070-66334630d8d9 state = completed
  parent returnvalue = {"bundled":1}</div>

<p>Notice three concrete takeaways from that output:</p>
<ol>
  <li><strong><code>FlowProducer</code> generates UUID job IDs</strong> (unlike <code>queue.add()</code>'s sequential integers <code>1, 2, 3…</code>) and links the parent to its pending children via a Redis <code>SET</code> named <code>&lt;parentId&gt;:dependencies</code>. As soon as the child completes, BullMQ's Lua script pops that member from the SET; when the SET empties, the parent automatically moves out of <code>:waiting-children</code> into <code>:wait</code> and finishes with <code>bundled: 1</code> (we will build full multi-step flows in <a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">Lesson 5.1</a>).</li>
  <li><strong><code>queue.pause()</code> does NOT abort <code>active</code> jobs (and <code>getJobState()</code> still returns <code>'waiting'</code>):</strong> <code>job#4</code> stayed <code>active: 1</code>, while BullMQ atomically renamed <code>:wait</code> into <code>:paused</code> (<code>waiting</code> dropped from 2 to 0, <code>paused</code> jumped to 2) and marked <code>paused = 1</code> in <code>:meta</code>. Notice <code>getJobState(jWait) = waiting</code> right in the output: even when a job ID sits inside <code>LIST :paused</code>, <code>queue.getJobState(id)</code> still returns <code>'waiting'</code> — never check <code>if (state === 'paused')</code>; call <code>await queue.isPaused()</code> instead.</li>
  <li><strong><code>removeOnComplete: true</code> erased <code>job#3</code> completely:</strong> Calling <code>queue.getJobState("3")</code> returned <code>unknown</code> immediately after success!</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — Setting <code>removeOnComplete: true</code> while your frontend polls <code>GET /jobs/:id</code>.</strong> A classic SWP391 / intern bug: the developer sets <code>removeOnComplete: true</code> to "save Redis RAM", and the React frontend polls <code>GET /api/jobs/3</code> every 2 seconds to show a green check mark. Because the job finishes in 40 ms and BullMQ deletes its Hash immediately, the API calls <code>queue.getJobState("3")</code>, receives <code>"unknown"</code>, and returns <code>404 Job not found</code> — leaving the user staring at an error screen even though the task succeeded! Fix: either keep bounded retention like <code>removeOnComplete: { count: 1000, age: 3600 }</code> (covered in <a href="/courses/background-jobs/learn?lessonSlug=job-1-4-tuy-chon">Lesson 1.4</a>) <em>and/or</em> make PostgreSQL the source of truth for business status (e.g. <code>bookings.notificationStatus = 'SENT'</code>).</p></div>

<p>When debugging a live Redis instance from the terminal (for example on your local Docker <code>redis-queue</code> container), here is the safe <code>redis-cli</code> inspection cheat sheet. <em>(Illustrative bash commands — not executed inside this lesson's script runner; Demo 1 and Demo 2 above executed the exact same Redis commands via <code>ioredis</code>.)</em></p>

<pre><code class="language-bash"><span class="tok-comment"># SAFE inspection on a running BullMQ Redis (NEVER run KEYS * in production!)</span>
<span class="tok-comment"># 1) List keys incrementally without freezing Redis using --scan</span>
redis-cli -p 6380 -a dev_queue_secret --scan --pattern "labflow:lf-lifecycle:*"

<span class="tok-comment"># 2) Check queue lengths across state indexes in O(1)</span>
redis-cli -p 6380 -a dev_queue_secret LLEN labflow:lf-lifecycle:wait
redis-cli -p 6380 -a dev_queue_secret LLEN labflow:lf-lifecycle:active
redis-cli -p 6380 -a dev_queue_secret ZCARD labflow:lf-lifecycle:delayed
redis-cli -p 6380 -a dev_queue_secret ZCARD labflow:lf-lifecycle:failed

<span class="tok-comment"># 3) Inspect a specific job's hash, active lock TTL, and logs</span>
redis-cli -p 6380 -a dev_queue_secret HGETALL labflow:lf-lifecycle:1
redis-cli -p 6380 -a dev_queue_secret PTTL labflow:lf-lifecycle:1:lock
redis-cli -p 6380 -a dev_queue_secret LRANGE labflow:lf-lifecycle:1:logs 0 -1</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Running <code>KEYS bull:*</code> (or <code>redis.keys()</code>) on production Redis.</strong> In Demo 2 our temporary Redis held only 23 keys, so <code>redis.keys()</code> finished in under a millisecond. On a real VPS holding 200,000 keys, <code>KEYS *</code> blocks Redis's single thread while scanning every key in memory — freezing Producers, Workers, lock renewals, and health checks at the same time. In production, always use <code>redis-cli --scan</code> (see <a href="/courses/redis/learn?lessonSlug=rd-2-3-scan-unlink">Redis — Lesson 2.3: SCAN and UNLINK</a>) or BullMQ's built-in <code>queue.getJobCounts()</code> and <code>queue.getJobs(['failed'], 0, 19)</code>.</p></div>

<h3>4. Observing lifecycles across processes with <code>QueueEvents</code> and Redis Streams (Demo 3)</h3>
<p>Suppose your Express API server lives in Container A (Producer), your BullMQ Worker lives in Container B, and a separate notification/WebSocket service lives in Container C. How can Container A or C learn the exact instant <code>job#1</code> reaches 50% progress, completes, or exhausts its retries?</p>
<p>Think of a restaurant with a separate kitchen and dining hall:</p>
<ul>
  <li><strong><code>worker.on('completed', ...)</code> = a chef calling out inside the kitchen:</strong> Only processes inside <em>that exact Worker process</em> hear it. If you have 4 Worker replicas, each process only hears jobs it processed itself — and your Express API server hears nothing at all!</li>
  <li><strong><code>QueueEvents</code> = the digital order status board in the lobby:</strong> Every time any BullMQ Lua script changes a job's state, it runs <code>XADD</code> on a shared <strong>Redis Stream</strong> (<code>&lt;prefix&gt;:&lt;queue&gt;:events</code>, see <a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Redis — Lesson 8.2: Streams</a>). Any process can open a <code>QueueEvents</code> instance (using a blocking Redis connection with <code>maxRetriesPerRequest: null</code>) to read that stream in real time.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Mechanism</th>
      <th>Scope</th>
      <th>Extra Redis connection?</th>
      <th>Best used for</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>worker.on('completed' | 'failed')</code></td>
      <td>Local to 1 Worker process</td>
      <td>No (reuses Worker)</td>
      <td>Structured logging, per-worker Prometheus counters, local cleanup</td>
    </tr>
    <tr>
      <td><code>QueueEvents</code> (<code>events</code> Stream)</td>
      <td>Global across all processes</td>
      <td>Yes (blocking, <code>maxRetriesPerRequest: null</code>)</td>
      <td>Pushing live progress via SSE/WebSocket, cross-service triggers, metrics aggregator, <code>waitUntilFinished()</code></td>
    </tr>
    <tr>
      <td><code>queue.getJobState(id)</code> / <code>getJob(id)</code></td>
      <td>Global on-demand pull</td>
      <td>No (reuses Producer <code>Queue</code>)</td>
      <td>REST polling endpoint <code>GET /bookings/:id</code>, admin dashboards</td>
    </tr>
  </tbody>
</table>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1 · Transition</span><span class="lz-t">Lua script mutates state</span><span class="lz-d">Producer (<code>add</code>) or Worker (<code>active</code>, <code>progress</code>, <code>completed</code>, <code>failed</code>) updates Redis indexes atomically.</span></div>
  <div class="lz-step"><span class="lz-k">2 · Append</span><span class="lz-t">XADD :events (MAXLEN ~)</span><span class="lz-d">The same Lua script appends an event entry to <code>STREAM &lt;prefix&gt;:&lt;queue&gt;:events</code> and trims it near <code>maxLen</code> (default ~10,000).</span></div>
  <div class="lz-step"><span class="lz-k">3 · Consume</span><span class="lz-t">QueueEvents XREAD BLOCK</span><span class="lz-d">Any service holding a <code>QueueEvents</code> instance wakes up immediately and emits typed Node events (<code>added</code>, <code>waiting</code>, <code>active</code>, <code>progress</code>, <code>completed</code>, <code>failed</code>, <code>retries-exhausted</code>, <code>drained</code>).</span></div>
  <div class="lz-step"><span class="lz-k">4 · React</span><span class="lz-t">UI push / Alert / Await</span><span class="lz-d">Forward progress to SSE/WebSocket, page on-call on <code>retries-exhausted</code>, or resolve <code>job.waitUntilFinished(queueEvents, ttl)</code>.</span></div>
</div>

<p>Let us run Demo 3 to watch the full <code>QueueEvents</code> timeline for both a multi-step PDF certificate job and a delayed failing SMS job, test <code>job.waitUntilFinished()</code>, and then inspect the raw entries inside Redis Stream <code>labflow:lf-events:events</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-1-1-vong-doi/03-queue-events-va-stream.mjs</span>
<span class="tok-comment">// Demo 3: Observe job lifecycle across processes via QueueEvents + job.waitUntilFinished()</span>
<span class="tok-comment">//         and inspect the underlying Redis Stream &lt;prefix&gt;:&lt;queue&gt;:events via XLEN / XREVRANGE.</span>
import { Queue, QueueEvents, Worker } from 'bullmq';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const PORT = 18633;
const PREFIX = 'labflow';
const QUEUE_NAME = 'lf-events';

const timer = setTimeout(() =&gt; {
  console.error('TIMEOUT 18s');
  process.exit(1);
}, 18_000);
timer.unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

const r = await batRedisTam(PORT, ['--maxmemory-policy', 'noeviction']);
const producerConn = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: 2 };
const blockingConn = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
const redis = new Redis({ host: '127.0.0.1', port: r.port });

let queue;
let queueEvents;
let worker;

try {
  <span class="tok-comment">// streams.events.maxLen: BullMQ trims ~10,000 events by default; we cap at 1,000 here</span>
  queue = new Queue(QUEUE_NAME, {
    connection: producerConn,
    prefix: PREFIX,
    streams: { events: { maxLen: 1000 } },
  });
  queueEvents = new QueueEvents(QUEUE_NAME, {
    connection: blockingConn,
    prefix: PREFIX,
  });

  await Promise.all([queue.waitUntilReady(), queueEvents.waitUntilReady()]);

  const timeline = [];
  const t0 = Date.now();
  const ghi = (ev, detail) =&gt; {
    const dt = String(Date.now() - t0).padStart(4, ' ');
    const line = &#96;[+&#36;{dt}ms] QueueEvents.&#36;{ev.padEnd(18)} &#36;{detail}&#96;;
    timeline.push(line);
    console.log(line);
  };

  queueEvents.on('added', ({ jobId, name }) =&gt; ghi('added', &#96;job#&#36;{jobId} name=&#36;{name}&#96;));
  queueEvents.on('waiting', ({ jobId, prev }) =&gt; ghi('waiting', &#96;job#&#36;{jobId} prev=&#36;{prev ?? '-'}&#96;));
  queueEvents.on('delayed', ({ jobId, delay }) =&gt; ghi('delayed', &#96;job#&#36;{jobId} runAt=&#36;{delay}&#96;));
  queueEvents.on('active', ({ jobId, prev }) =&gt; ghi('active', &#96;job#&#36;{jobId} prev=&#36;{prev ?? '-'}&#96;));
  queueEvents.on('progress', ({ jobId, data }) =&gt; ghi('progress', &#96;job#&#36;{jobId} data=&#36;{JSON.stringify(data)}&#96;));
  queueEvents.on('completed', ({ jobId, returnvalue, prev }) =&gt;
    ghi('completed', &#96;job#&#36;{jobId} prev=&#36;{prev ?? '-'} return=&#36;{JSON.stringify(returnvalue)}&#96;),
  );
  queueEvents.on('failed', ({ jobId, failedReason, prev }) =&gt;
    ghi('failed', &#96;job#&#36;{jobId} prev=&#36;{prev ?? '-'} reason=&#36;{failedReason}&#96;),
  );
  queueEvents.on('retries-exhausted', ({ jobId, attemptsMade }) =&gt;
    ghi('retries-exhausted', &#96;job#&#36;{jobId} attemptsMade=&#36;{attemptsMade}&#96;),
  );
  queueEvents.on('drained', () =&gt; ghi('drained', 'hang doi da can (:wait, :active, :prioritized = 0)'));

  worker = new Worker(
    QUEUE_NAME,
    async (job) =&gt; {
      if (job.name === 'generate-lab-cert') {
        await job.updateProgress({ step: 'fetch-booking', pct: 30 });
        await sleep(60);
        await job.updateProgress({ step: 'render-pdf', pct: 80 });
        await sleep(60);
        await job.updateProgress({ step: 'done', pct: 100 });
        return { certKey: &#96;certs/&#36;{job.data.bookingId}.pdf&#96; };
      }
      if (job.name === 'notify-sms-otp') {
        throw new Error('SMS_PROVIDER_401: sai API key (loi vinh vien)');
      }
    },
    { connection: blockingConn, prefix: PREFIX, concurrency: 2 },
  );
  await worker.waitUntilReady();

  <span class="tok-comment">// 1) Successful job + await result across processes with waitUntilFinished()</span>
  const certJob = await queue.add('generate-lab-cert', { bookingId: 'BK-950' });
  const certResult = await certJob.waitUntilFinished(queueEvents, 5000);
  console.log('&#92;nwaitUntilFinished(certJob) tra ve:', JSON.stringify(certResult));

  <span class="tok-comment">// 2) Delayed 180ms job that fails on attempt 1</span>
  const smsJob = await queue.add(
    'notify-sms-otp',
    { bookingId: 'BK-951' },
    { delay: 180, attempts: 1 },
  );
  try {
    await smsJob.waitUntilFinished(queueEvents, 5000);
  } catch (err) {
    console.log('waitUntilFinished(smsJob) nem loi dung ky vong:', err.message);
  }

  await sleep(100);

  <span class="tok-comment">// 3) Inspect raw Redis Stream &lt;prefix&gt;:&lt;queue&gt;:events</span>
  const streamKey = &#96;&#36;{PREFIX}:&#36;{QUEUE_NAME}:events&#96;;
  const streamLen = await redis.xlen(streamKey);
  const recent = await redis.xrevrange(streamKey, '+', '-', 'COUNT', 8);

  console.log(&#96;&#92;n=== SOI REDIS STREAM &#36;{streamKey} ===&#96;);
  console.log(&#96;  TYPE = &#36;{await redis.type(streamKey)} | XLEN = &#36;{streamLen} muc&#96;);
  console.log('  8 muc moi nhat (XREVRANGE ... COUNT 8):');
  for (const [entryId, kv] of recent) {
    const obj = {};
    for (let i = 0; i &lt; kv.length; i += 2) obj[kv[i]] = kv[i + 1];
    console.log(&#96;    &#36;{entryId} -&gt; &#36;{JSON.stringify(obj)}&#96;);
  }
  console.log(&#96;&#92;nTong su kien QueueEvents da nhan: &#36;{timeline.length}&#96;);
} finally {
  if (worker) await worker.close();
  if (queueEvents) await queueEvents.close();
  if (queue) await queue.close();
  redis.disconnect();
  await r.tat();
}</code></pre>

<p>Real output from <code>node chay/job-1-1-vong-doi/03-queue-events-va-stream.mjs</code> (single run on macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6):</p>

<div class="out">[+   5ms] QueueEvents.added              job#1 name=generate-lab-cert
[+   6ms] QueueEvents.waiting            job#1 prev=-
[+   7ms] QueueEvents.active             job#1 prev=waiting
[+   7ms] QueueEvents.progress           job#1 data={"step":"fetch-booking","pct":30}
[+  71ms] QueueEvents.progress           job#1 data={"step":"render-pdf","pct":80}
[+ 139ms] QueueEvents.progress           job#1 data={"step":"done","pct":100}
[+ 141ms] QueueEvents.completed          job#1 prev=active return={"certKey":"certs/BK-950.pdf"}
[+ 141ms] QueueEvents.drained            hang doi da can (:wait, :active, :prioritized = 0)

waitUntilFinished(certJob) tra ve: {"certKey":"certs/BK-950.pdf"}
[+ 142ms] QueueEvents.added              job#2 name=notify-sms-otp
[+ 142ms] QueueEvents.delayed            job#2 runAt=1796158635951
[+ 356ms] QueueEvents.waiting            job#2 prev=delayed
[+ 356ms] QueueEvents.active             job#2 prev=waiting
[+ 358ms] QueueEvents.failed             job#2 prev=active reason=SMS_PROVIDER_401: sai API key (loi vinh vien)
[+ 359ms] QueueEvents.retries-exhausted  job#2 attemptsMade=1
[+ 359ms] QueueEvents.drained            hang doi da can (:wait, :active, :prioritized = 0)
waitUntilFinished(smsJob) nem loi dung ky vong: SMS_PROVIDER_401: sai API key (loi vinh vien)

=== SOI REDIS STREAM labflow:lf-events:events ===
  TYPE = stream | XLEN = 15 muc
  8 muc moi nhat (XREVRANGE ... COUNT 8):
    1796158635988-2 -&gt; {"event":"drained"}
    1796158635988-1 -&gt; {"event":"retries-exhausted","jobId":"2","attemptsMade":"1"}
    1796158635988-0 -&gt; {"event":"failed","jobId":"2","failedReason":"SMS_PROVIDER_401: sai API key (loi vinh vien)","prev":"active"}
    1796158635986-1 -&gt; {"event":"active","jobId":"2","prev":"waiting"}
    1796158635986-0 -&gt; {"event":"waiting","jobId":"2","prev":"delayed"}
    1796158635771-1 -&gt; {"event":"delayed","jobId":"2","delay":"1796158635951"}
    1796158635771-0 -&gt; {"event":"added","jobId":"2","name":"notify-sms-otp"}
    1796158635770-1 -&gt; {"event":"drained"}

Tong su kien QueueEvents da nhan: 15</div>

<p>Look at those raw Stream entries at the bottom: every single <code>QueueEvents</code> callback corresponds 1-to-1 with a Redis Stream entry carrying <code>event</code>, <code>jobId</code>, and <code>prev</code>! Notice also how <code>job#2</code> left a complete audit trail: <code>added</code> → <code>delayed</code> → <code>waiting (prev=delayed)</code> → <code>active (prev=waiting)</code> → <code>failed (prev=active)</code> → <code>retries-exhausted</code> → <code>drained</code>. And note one subtle detail about <code>drained</code>: with <code>QueueEvents</code> (on Stream <code>:events</code>), <code>drained</code> fires when the last running job finishes and <code>:wait</code>, <code>:active</code>, and <code>:prioritized</code> are all empty (notice it fired at <code>+141ms</code> right after <code>job#1</code> completed, not at <code>+7ms</code> when <code>:wait</code> emptied) — even if scheduled jobs remain in <code>:delayed</code> or parent jobs wait in <code>:waiting-children</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Calling <code>job.waitUntilFinished(queueEvents)</code> inside an HTTP route for slow tasks (or instantiating <code>new QueueEvents()</code> per request).</strong> Two disasters hide here: (1) Holding an HTTP request open with <code>waitUntilFinished()</code> for a 15-second or 2-minute job defeats the entire purpose of background queues — on <code>cuongthai.com</code>, Cloudflare cuts any request past ~100–125 seconds with HTTP 524, and users refresh in frustration (use <code>202 Accepted</code> + polling or SSE instead — see <a href="/courses/api-design/learn?lessonSlug=api-10-1-hang-doi">API Design — Lesson 10.1</a>). (2) Creating <code>new QueueEvents()</code> inside a route handler opens a brand-new blocking Redis TCP connection on <em>every single HTTP request</em>, exhausting Redis's connection limit in minutes. Always share <strong>one</strong> singleton <code>QueueEvents</code> per queue per service, and reserve <code>waitUntilFinished()</code> for fast sub-second RPC jobs or automated tests.</p></div>

<h3>5. Real incidents, attacker angles, and "what if…" scenarios</h3>
<p>Understanding job states is not academic trivia — missing state transitions causes real outages and security holes:</p>
<ul>
  <li><strong>Real incident #1 — cuongthai.com desktop release (19–20/08/2026):</strong> Multiple sessions triggered releases without verifying real execution state; version numbers bumped 11 times in 4.5 hours, some versions were assumed "done" when they had never actually been released, and one version ran two overlapping builds. The exact same bug appears in Express apps that show "Email sent!" right after <code>await queue.add()</code>: <code>add()</code> only proves the job entered <code>waiting</code>, <strong>never</strong> that it reached <code>completed</code>.</li>
  <li><strong>Real incident #2 — GitLab.com database outage (31/01/2017, official postmortem 10/02/2017):</strong> When operators tried to recover after an accidental deletion, they discovered that their scheduled <code>pg_dump</code> backup job had been failing silently due to a version mismatch — and its failure alert emails were being rejected (DMARC). Lesson for BullMQ: a job landing in <code>:failed</code> helps nobody if nothing subscribes to <code>failed</code> / <code>retries-exhausted</code> or alerts when <code>getFailedCount()</code> climbs above zero!</li>
</ul>

<p><strong>Attacker angle — Sequential Job IDs &amp; Redis Exposure:</strong></p>
<ul>
  <li><strong>IDOR via sequential Job IDs (<code>1, 2, 3…</code>):</strong> As you saw in Demo 1, BullMQ's default job ID comes from an auto-increment counter (<code>STRING :id</code>). If your API exposes <code>GET /api/jobs/:jobId</code> directly returning <code>job.getState()</code>, <code>job.returnvalue</code>, and <code>job.failedReason</code> without checking who owns that job, an attacker can simply loop <code>/api/jobs/1</code>, <code>/api/jobs/2</code>, <code>/api/jobs/3</code> to harvest other students' certificate URLs, emails, or raw stack traces containing internal database/API hints!</li>
  <li><strong>Unauthenticated Redis tampering &amp; ZSET flooding:</strong> If Redis is exposed without network isolation and <code>--requirepass</code>, an attacker can dump <code>HGETALL</code> across job hashes to steal payload PII, push crafted IDs directly into <code>:wait</code>, or flood an unprotected endpoint that calls <code>queue.add()</code> without <code>removeOnComplete</code>/<code>removeOnFail</code> caps until Redis hits <code>OOM</code> under <code>noeviction</code>.</li>
</ul>

<p>Always bind status checks to an authenticated business resource (like <code>bookingId</code> checked against <code>req.user.id</code>) and never expose raw <code>failedReason</code>/<code>stacktrace</code> to end users. <em>(Illustrative Express handler — not executed here because there is no PostgreSQL/Prisma instance in the authoring sandbox; the BullMQ <code>getJob</code>/<code>getState</code> calls are identical to Demos 1–2.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// Safe status polling endpoint: verify ownership first, map BullMQ state to safe UI status</span>
app.get('/api/bookings/:bookingId/notification-status', requireAuth, async (req, res) =&gt; {
  const booking = await prisma.booking.findUnique({ where: { id: req.params.bookingId } });
  if (!booking || booking.userId !== req.user.id) {
    return res.status(404).json({ error: 'Booking not found' }); <span class="tok-comment">// blocks IDOR enumeration</span>
  }
  if (!booking.notifyJobId) {
    return res.json({ status: 'not_scheduled' });
  }

  const state = await notifyQueue.getJobState(booking.notifyJobId);
  <span class="tok-comment">// If Redis trimmed an old completed job, fall back to PostgreSQL truth instead of 404</span>
  if (state === 'unknown') {
    return res.json({ status: booking.notificationStatus ?? 'archived' });
  }
  const job = await notifyQueue.getJob(booking.notifyJobId);
  return res.json({
    status: state, <span class="tok-comment">// waiting | delayed | prioritized | active | completed | failed</span>
    progress: job?.progress ?? 0,
    <span class="tok-comment">// Never send raw job.failedReason or job.stacktrace to clients</span>
    userMessage: state === 'failed' ? 'Notification delayed — support has been alerted.' : null,
  });
});</code></pre>

<p><strong>Three "what if…" scenarios to test your mental model:</strong></p>
<ol>
  <li><strong>What if a Worker process is killed (<code>SIGKILL</code> / OOM <code>Exited 137</code>) while a job is <code>active</code>?</strong> The job stays in <code>:active</code> until its <code>:&lt;id&gt;:lock</code> key's <code>PTTL</code> hits 0 (default 30 s). Then another Worker's stalled-job check detects an active job with no lock and moves it back to <code>:wait</code> (or <code>:failed</code> if <code>maxStalledCount</code> is exceeded) — full walkthrough in <a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Lesson 2.3</a>.</li>
  <li><strong>What if you call <code>queue.pause()</code> during a database migration?</strong> Currently <code>active</code> jobs finish normally; <code>waiting</code> jobs sit safely in <code>:paused</code>; standard immediate <code>queue.add()</code> calls (no <code>delay</code>, <code>priority: 0</code>) also land in <code>:paused</code>, while new jobs with <code>delay</code> or <code>priority</code> still enter <code>:delayed</code> or <code>:prioritized</code> — and Workers hold off executing any of them (thanks to <code>paused = 1</code> in <code>:meta</code>) until you run <code>queue.resume()</code>.</li>
  <li><strong>What if Producer uses <code>prefix: 'labflow'</code> but your <code>QueueEvents</code> service forgets to pass <code>prefix</code>?</strong> <code>QueueEvents</code> silently listens on <code>bull:lf-events:events</code> while Producer writes to <code>labflow:lf-events:events</code>. Zero errors are thrown — your listener simply receives zero events forever! Always share <code>prefix</code> from one central config module.</li>
</ol>

<h3>How teams do this in production</h3>
<ul>
  <li><strong>Separate execution state (Redis) from business state (PostgreSQL):</strong> Redis holds short-lived execution metadata (<code>waiting</code>, <code>active</code>, <code>progress</code>, bounded <code>completed</code>/<code>failed</code>). PostgreSQL holds permanent business truth (<code>bookings.emailSentAt</code>, <code>invoices.status</code>). That way pruning Redis jobs after 24 hours never breaks user history.</li>
  <li><strong>Track both depth and latency per state:</strong> Export <code>queue.getJobCounts()</code> (or <code>queue.exportPrometheusMetrics()</code> built into BullMQ 5!) and compute <strong>queue wait time</strong> (<code>processedOn - timestamp</code>) plus <strong>processing duration</strong> (<code>finishedOn - processedOn</code>). Rising wait time means you need more Workers; rising processing time means an external API or DB query slowed down.</li>
  <li><strong>Enforce retention caps on every queue:</strong> Never leave <code>removeOnComplete</code> / <code>removeOnFail</code> unbounded on high-traffic queues, and set <code>streams.events.maxLen</code> sensibly so the <code>:events</code> stream cannot silently grow unbounded.</li>
  <li><strong>Standard failed-job runbook:</strong> When a <code>retries-exhausted</code> alert fires, on-call engineers inspect <code>job.data</code>, <code>job.failedReason</code>, <code>job.stacktrace</code>, and <code>queue.getJobLogs(jobId)</code> — never run <code>KEYS *</code> — fix the root cause, verify the handler is idempotent ("what happens if this job runs twice?"), and only then call <code>job.retry()</code>.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / OJT] "Walk me through what happens in Redis from the moment <code>queue.add()</code> runs until a job finishes."</strong><br>
    <em>Model answer:</em> <code>queue.add()</code> runs an atomic Lua script that creates a Redis Hash (<code>&lt;prefix&gt;:&lt;queue&gt;:&lt;id&gt;</code>) and pushes the job ID into <code>:wait</code> (LIST) — or <code>:delayed</code>/<code>:prioritized</code> (ZSET) if scheduled/prioritized. A Worker atomically pops the ID into <code>:active</code> (LIST) and creates a timed <code>:&lt;id&gt;:lock</code> key (STRING with TTL). On return, BullMQ deletes the lock, saves <code>returnvalue</code> and <code>finishedOn</code> in the Hash, moves the ID to <code>:completed</code> (ZSET), and appends an event to the <code>:events</code> Stream.<br>
    <em>Follow-up "why?":</em> "Why doesn't BullMQ store the whole JSON payload inside the <code>:wait</code> List?" → Storing only the ID in Lists/ZSETs lets BullMQ move a job across states in O(1)/O(log N) without copying large JSON strings repeatedly, while keeping one single source Hash for metadata.<br>
    <em>Common mistake:</em> Saying "BullMQ uses Redis Pub/Sub to deliver jobs to workers" or thinking there is a separate BullMQ server process.</li>
  <li><strong>[Fresher / 1–2 years] "Your React app polls <code>GET /jobs/:id</code> and keeps getting <code>unknown</code> even though the Worker succeeded. Why, and how do you fix it?"</strong><br>
    <em>Model answer:</em> The job was likely configured with <code>removeOnComplete: true</code> (or an aggressive <code>count</code>/<code>age</code> cap), so BullMQ deleted the Hash and removed the ID from <code>:completed</code> right after completion; <code>queue.getJobState(id)</code> then returns <code>'unknown'</code>. Fix by keeping bounded retention (e.g. <code>removeOnComplete: { age: 3600, count: 1000 }</code>) and storing durable business status in PostgreSQL as a fallback.<br>
    <em>Follow-up "why?":</em> "Why not just disable <code>removeOnComplete</code> completely?" → Without cleanup, completed job Hashes and ZSET members accumulate forever until Redis hits <code>maxmemory</code> and throws <code>OOM</code> under <code>noeviction</code>.<br>
    <em>Common mistake:</em> Blaming Redis network latency or advising the client to keep retrying the 404.</li>
  <li><strong>[Mid / 2–3 years] "Our Express API needs to push real-time job progress to clients over SSE. Should we listen to <code>worker.on('progress')</code> or use <code>QueueEvents</code>?"</strong><br>
    <em>Model answer:</em> Use <code>QueueEvents</code> (one singleton per queue with <code>maxRetriesPerRequest: null</code>). <code>worker.on('progress')</code> only fires inside the specific Worker process running that job, whereas API servers should not run Workers and Workers scale horizontally across multiple containers. <code>QueueEvents</code> reads the shared Redis Stream <code>:events</code> across all processes.<br>
    <em>Follow-up "why?":</em> "Why does BullMQ use a Redis Stream for <code>QueueEvents</code> instead of Redis Pub/Sub?" → Pub/Sub is fire-and-forget (events vanish if a listener reconnects briefly); Streams keep a bounded log (<code>maxLen</code>) with ordered entry IDs so BullMQ can track offsets cleanly.<br>
    <em>Common mistake:</em> Putting a <code>Worker</code> inside the Express process or creating a new <code>QueueEvents</code> inside every SSE route handler (leaking Redis connections).</li>
  <li><strong>[Senior / 3+ years] "How does BullMQ guarantee FIFO ordering when 500 delayed jobs expire in the exact same millisecond, and how would you safely inspect 100k stuck jobs on a live Redis?"</strong><br>
    <em>Model answer:</em> BullMQ encodes each <code>:delayed</code> ZSET score as <code>targetTimestampMs * 4096 + counter</code> (12 lower bits as a per-millisecond tie-breaker, up to 4,096 jobs/ms), so <code>ZRANGEBYSCORE</code> pops same-millisecond jobs in enqueue order. To inspect a live 100k-key Redis safely, never use <code>KEYS *</code>; use BullMQ's paginated getters (<code>getJobCounts()</code>, <code>getJobs(['failed'], 0, 50)</code>) or <code>SCAN</code> with small <code>COUNT</code>, and offload heavy diagnostics to a replica if available.<br>
    <em>Follow-up "why?":</em> "What happens to an active job if <code>KEYS *</code> freezes Redis for 40 seconds?" → Workers cannot renew <code>:&lt;id&gt;:lock</code> (default <code>lockDuration</code> 30 s), so locks expire across the fleet and jobs falsely trigger stalled recovery — causing duplicate execution!<br>
    <em>Common mistake:</em> Assuming ZSET scores are plain Unix timestamps or suggesting <code>KEYS bull:* | xargs redis-cli del</code> in production.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/job-1-1-vong-doi/01-soi-vong-doi-redis.mjs</code> and verify all five checkpoints: confirm <code>PTTL</code> is near <code>10000 ms</code> at Checkpoint 2 and <code>-2</code> at Checkpoint 3, and verify manually that <code>Math.floor(delayedScore / 4096) - processedOn &gt;= 350</code> (roughly <code>350 ms</code> plus a few milliseconds spent inside the handler before it threw) at Checkpoint 4.</li>
    <li>Modify a copy of <code>01-soi-vong-doi-redis.mjs</code> to set <code>attempts: 3</code> with <code>backoff: { type: 'exponential', delay: 200 }</code> on <code>sync-door-pin</code>; add a second Promise resolved inside <code>worker.on('failed')</code> when <code>if (job.attemptsMade === 2)</code> so you can call <code>await soiRedis(...)</code> right after failure #2 (just like Checkpoint 4) and print the decoded delayed timestamps after failures 1 and 2 to see the interval double.</li>
    <li>Run <code>node chay/job-1-1-vong-doi/02-du-7-trang-thai-va-pause.mjs</code>, inspect the <code>getJobCounts()</code> and <code>getJobState(jWait)</code> lines before and after <code>queue.pause()</code>, and change <code>removeOnComplete: true</code> on <code>job-ephemeral</code> to <code>removeOnComplete: { count: 10 }</code> (note line 73 waits for <code>['unknown', 'completed'].includes(...)</code> so it exits cleanly instead of hanging until timeout; if your own copy still checks <code>!== 'unknown'</code>, switch it to <code>!== 'completed'</code>) — verify its state changes from <code>unknown</code> to <code>completed</code>.</li>
    <li>Run <code>node chay/job-1-1-vong-doi/03-queue-events-va-stream.mjs</code>, add an intermediate <code>updateProgress</code> step at <code>pct: 55</code> on <code>generate-lab-cert</code> and raise <code>'COUNT', 8</code> to <code>'COUNT', 16</code> in <code>redis.xrevrange(...)</code>, then confirm the extra <code>progress</code> entry appears both in the <code>QueueEvents</code> console log and in <code>XREVRANGE labflow:lf-events:events</code> (raising <code>XLEN</code> from 15 to 16).</li>
  </ol>
  <p><strong>Done when:</strong> All three scripts exit cleanly with code <code>0</code> (no hanging Redis processes), you can explain why <code>job#3</code> returned <code>unknown</code> vs <code>completed</code>, and your modified Demo 3 shows <code>XLEN = 16</code> in the Redis Stream.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">JobState</span><span class="v">The 7 official BullMQ 5 states: <code>waiting</code>, <code>delayed</code>, <code>prioritized</code>, <code>waiting-children</code>, <code>active</code>, <code>completed</code>, and <code>failed</code>.</span></div>
  <div class="kv"><span class="k">Atomic Lua script</span><span class="v">A script executed indivisibly on Redis's single thread so moving a job ID between state indexes never races or duplicates.</span></div>
  <div class="kv"><span class="k">Job Hash (:&lt;id&gt;)</span><span class="v">The Redis Hash storing one job's payload, options, timestamps, compact counters (<code>ats</code>/<code>atm</code>), <code>returnvalue</code>, and <code>failedReason</code>.</span></div>
  <div class="kv"><span class="k">Lock key (:&lt;id&gt;:lock)</span><span class="v">A temporary Redis String with millisecond TTL (<code>PTTL</code>) proving a live Worker currently owns an <code>active</code> job.</span></div>
  <div class="kv"><span class="k">waiting-children</span><span class="v">The state of a parent job in a <code>FlowProducer</code> tree waiting until its <code>:dependencies</code> Set becomes empty.</span></div>
  <div class="kv"><span class="k">QueueEvents</span><span class="v">A BullMQ class using a dedicated blocking connection to read global lifecycle events from Redis Stream <code>:events</code> across processes.</span></div>
  <div class="kv"><span class="k">waitUntilFinished()</span><span class="v">A helper method on <code>Job</code> that resolves with <code>returnvalue</code> or rejects with <code>failedReason</code> using a shared <code>QueueEvents</code> instance.</span></div>
  <div class="kv"><span class="k">unknown state</span><span class="v">Value returned by <code>queue.getJobState(id)</code> when the job never existed or was already deleted by <code>removeOnComplete</code>/<code>removeOnFail</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A BullMQ 5 job moves through <strong>7 official states</strong> (<code>waiting</code>, <code>delayed</code>, <code>prioritized</code>, <code>waiting-children</code>, <code>active</code>, <code>completed</code>, <code>failed</code>), plus <code>paused</code> when a queue is paused and <code>unknown</code> once cleaned.</li>
  <li>Redis Lists (<code>:wait</code>, <code>:paused</code>, <code>:active</code>) and Sorted Sets (<code>:delayed</code>, <code>:prioritized</code>, <code>:waiting-children</code>, <code>:completed</code>, <code>:failed</code>) store <strong>only job IDs</strong>, while all job fields live in <code>HASH :&lt;id&gt;</code> and active ownership lives in <code>STRING :&lt;id&gt;:lock</code>.</li>
  <li>Every state transition runs inside an <strong>atomic Lua script</strong>; failed jobs with remaining retries bounce <code>active → delayed</code> (with bit-shifted <code>timestamp * 4096 + counter</code> scores) and only enter <code>:failed</code> once retries are exhausted.</li>
  <li><code>removeOnComplete: true</code> immediately deletes the job Hash so <code>getJobState()</code> returns <code>unknown</code> — always pair bounded Redis retention with durable business status in PostgreSQL.</li>
  <li>Use <strong><code>QueueEvents</code></strong> (backed by Redis Stream <code>:events</code>) for cross-process lifecycle observation, never <code>worker.on()</code> inside an API server, and never run <code>KEYS *</code> on production Redis.</li>
  <li>Next up in <a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">Lesson 1.2 — Workers and concurrency</a>, we dive into the engine that pulls jobs out of <code>:wait</code>: measuring concurrency, running multiple processes, sandboxed processors, and graceful shutdown.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation</span><span class="lc-sub">Reference for job states, QueueEvents, Flows, and Queue getter APIs.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">BullMQ Source Code (taskforcesh/bullmq)</span><span class="lc-sub">Inspect the actual Lua scripts (<code>moveToFinished</code>, <code>getDelayedScore</code>) and TypeScript types behind every transition.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Command reference for Lists, Sorted Sets, Hashes, Streams (<code>XADD</code>/<code>XREVRANGE</code>), <code>PTTL</code>, and <code>SCAN</code>.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Postmortem of Database Outage (Jan 31, 2017)</span><span class="lc-sub">Official incident report illustrating why silent background job failures without working alerts are catastrophic.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.1 · BullMQ căn bản</span>
<h2>Vòng đời đầy đủ của một job trong BullMQ: cả 7 trạng thái, từng khoá trong Redis và QueueEvents xuyên tiến trình</h2>
<p class="lead">Gọi <code>queue.add()</code> không hề chạy việc của bạn ngay — nó mới chỉ thả một tấm phiếu có số thứ tự vào Redis. Từ khoảnh khắc đó tới khi xong xuôi (hoặc thất bại), một job (tác vụ nền) trong BullMQ đi qua một máy trạng thái chặt chẽ do các kịch bản Lua nguyên tử (atomic Lua script) điều khiển trên các cấu trúc Redis: List (danh sách), Sorted Set (tập có thứ tự), Hash (bảng băm), String khoá (lock) và Stream sự kiện. Trong bài này bạn sẽ nắm trọn <strong>7 trạng thái chính thức</strong> của BullMQ 5 (cùng <code>paused</code> và <code>unknown</code>), tự tay soi từng khoá Redis qua từng chặng trên dự án <strong>LabFlow Notify</strong>, và nghe sự kiện xuyên nhiều tiến trình bằng <code>QueueEvents</code>.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">Node.js — Bài 13.2: BullMQ: Queue, Worker, và một job thực chất là gì trong Redis</a>: ba đối tượng cốt lõi (<code>Queue</code>, <code>Worker</code>, <code>Job</code>), cái nhìn nhập môn về một hash job trong danh sách <code>wait</code>, tốc độ <code>addBulk()</code> và <code>concurrency</code> cho việc I/O so với CPU. Bài này không giảng lại phần nhập môn đó — mà đi thẳng vào chiều sâu: đủ 7 trạng thái (<code>waiting</code>, <code>delayed</code>, <code>prioritized</code>, <code>waiting-children</code>, <code>active</code>, <code>completed</code>, <code>failed</code>), soi từng khoá Redis và kiểu dữ liệu ở từng bước chuyển trạng thái, cùng cơ chế phát sự kiện toàn cục qua <code>QueueEvents</code>.</p></div>

<h3>1. Bản đồ 7 trạng thái chính thức của một job (cộng <code>paused</code> và <code>unknown</code>)</h3>
<p>Người mới học thường hình dung hàng đợi chỉ có 3 ngăn: "đang chờ", "đang chạy", "đã xong". Bức tranh đó lập tức vỡ ngay khi app thật có thêm việc hẹn giờ nhắc lịch, việc ưu tiên VIP, chuỗi việc cha–con, thử lại có lùi dần (retry with backoff), hoặc tạm dừng hàng đợi lúc bảo trì. Kiểm trực tiếp trong mã nguồn <code>bullmq@5.81.6</code> (tệp <code>types/job-type.d.ts</code>), kiểu <code>JobState</code> (trạng thái job) gồm đúng <strong>7 trạng thái chính thức</strong>, cộng thêm 2 trạng thái vận hành bạn chắc chắn sẽ gặp ngoài đời: <code>paused</code> (khi hàng đợi bị tạm dừng) và <code>unknown</code> (khi mã job không còn tồn tại trong Redis).</p>
<p>Hãy hình dung quầy xử lý đơn của một tiệm in ấn kết hợp cà phê đông khách ở cổng trường:</p>
<ul>
  <li><strong><code>waiting</code> — đang chờ chạy ngay (Redis <code>LIST :wait</code>):</strong> Thanh kẹp phiếu order tiêu chuẩn. Phiếu mới kẹp vào một đầu, đầu bếp rút ra theo thứ tự vào trước ra trước (FIFO — First In, First Out).</li>
  <li><strong><code>prioritized</code> — đang chờ theo độ ưu tiên (Redis <code>ZSET :prioritized</code>):</strong> Khay phiếu ưu tiên xếp theo con số (<code>priority: 1</code> cao hơn <code>10</code>; lưu ý đặc biệt trong BullMQ: job bình thường không đặt priority — tức <code>priority: 0</code> — nằm ở <code>:wait</code> và thật ra được bốc <em>trước</em> cả nhóm <code>prioritized</code>).</li>
  <li><strong><code>delayed</code> — đang hẹn giờ / chờ lùi dần (Redis <code>ZSET :delayed</code>):</strong> Bảng gắn đồng hồ hẹn giờ ("08:00 sáng mai mới gửi nhắc lịch phòng lab" hoặc "chờ 350 ms rồi thử lại lệnh đồng bộ khoá cửa"), sắp theo mốc thời gian chạy.</li>
  <li><strong><code>waiting-children</code> — đang chờ các job con xong (Redis <code>ZSET :waiting-children</code>):</strong> Khay gom phần combo. Phiếu cha ("gửi trọn bộ email + thẻ vào phòng lab") phải đứng chờ trên khay này cho tới khi mọi phiếu con ("vẽ ảnh thẻ QR vào phòng lab") làm xong hết.</li>
  <li><strong><code>active</code> — đang chạy (Redis <code>LIST :active</code> + <code>STRING :&lt;id&gt;:lock</code>):</strong> Mặt bàn của đầu bếp. Mã phiếu nằm trong <code>:active</code> kèm một thẻ giữ chỗ có đồng hồ đếm ngược (<code>:&lt;id&gt;:lock</code> — khoá thuê có hạn) chứng minh đang có một worker sống cầm phiếu này.</li>
  <li><strong><code>completed</code> / <code>failed</code> — hoàn thành / thất bại hẳn (Redis <code>ZSET :completed</code> / <code>:failed</code>):</strong> Hai cuốn sổ lưu trữ xếp theo thời điểm kết thúc — giữ lại để tra cứu tới khi bị dọn theo luật <code>removeOnComplete</code> / <code>removeOnFail</code> (xem kỹ ở <a href="/courses/background-jobs/learn?lessonSlug=job-1-4-tuy-chon">Bài 1.4</a>).</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1 · Nạp việc</span><span class="lz-t">waiting / delayed / prioritized / waiting-children</span><span class="lz-d">Producer (bên gửi việc) gọi <code>queue.add()</code> (hoặc <code>FlowProducer.add()</code>). Redis tạo Hash dữ liệu job rồi đặt ID của nó vào ngăn chỉ mục tương ứng.</span></div>
  <div class="lz-step"><span class="lz-k">2 · Nhận việc</span><span class="lz-t">active + :&lt;id&gt;:lock</span><span class="lz-d">Worker (tiến trình làm việc) chạy một kịch bản Lua nguyên tử để chuyển ID sang <code>:active</code>, tạo khoá giữ chỗ có TTL (<code>lockDuration</code>) và đóng dấu <code>processedOn</code>.</span></div>
  <div class="lz-step"><span class="lz-k">3a · Vòng thử lại</span><span class="lz-t">active → delayed → waiting</span><span class="lz-d">Nếu hàm xử lý ném lỗi mà vẫn còn lượt thử (<code>attemptsMade &lt; attempts</code>), BullMQ xoá khoá và đẩy ID sang <code>:delayed</code> (hoặc về thẳng <code>:wait</code> nếu không có backoff).</span></div>
  <div class="lz-step"><span class="lz-k">3b · Điểm cuối</span><span class="lz-t">completed hoặc failed</span><span class="lz-d">Trả kết quả thành công → ID vào <code>:completed</code> kèm <code>returnvalue</code>. Hết sạch lượt thử → ID vào <code>:failed</code> kèm <code>failedReason</code> và <code>stacktrace</code>.</span></div>
</div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">waiting — sẵn sàng chạy ngay</div><div class="lz-nsub">Nằm trong <code>LIST &lt;prefix&gt;:&lt;queue&gt;:wait</code>. Bất kỳ Worker nào còn slot đồng thời (concurrency — xem <a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">Bài 1.2</a>) sẽ bốc ngay lập tức.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">delayed — chờ tới đúng giờ</div><div class="lz-nsub">Nằm trong <code>ZSET :delayed</code>. Dùng cho cả tuỳ chọn hẹn giờ <code>delay</code> lẫn thời gian chờ lùi dần khi retry (xem <a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">Bài 2.1</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">prioritized — chờ xếp hạng ưu tiên</div><div class="lz-nsub">Nằm trong <code>ZSET :prioritized</code> khi <code>priority &gt; 0</code>. Số nhỏ chạy trước trong nhóm ưu tiên; khi trùng số sẽ phân thắng bại bằng bộ đếm <code>:pc</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">waiting-children — chờ các job con</div><div class="lz-nsub">Nằm trong <code>ZSET :waiting-children</code> cùng tập phụ thuộc <code>SET :&lt;parentId&gt;:dependencies</code>. Khi job con cuối cùng xong, job cha tự động nhảy sang <code>:wait</code> (xem <a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">Bài 5.1</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">active — đang thực thi</div><div class="lz-nsub">Nằm trong <code>LIST :active</code> kèm khoá tạm <code>STRING :&lt;id&gt;:lock</code>. Nếu Worker chết giữa chừng không gia hạn kịp khoá, bộ quét job treo (stalled checker) sẽ thu hồi việc (xem <a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Bài 2.3</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">completed — hoàn thành gọn ghẽ</div><div class="lz-nsub">Nằm trong <code>ZSET :completed</code> (điểm số score = <code>finishedOn</code> tính bằng mili-giây). Hash giữ <code>returnvalue</code> cho tới khi bị dọn theo <code>removeOnComplete</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">failed — đã cạn sạch lượt thử</div><div class="lz-nsub">Nằm trong <code>ZSET :failed</code> (điểm số score = <code>finishedOn</code> ms). Hash giữ nguyên <code>failedReason</code> và <code>stacktrace</code> để người vận hành kiểm tra rồi gọi <code>job.retry()</code>.</div></div></div>
</div>

<table>
  <thead>
    <tr>
      <th>Trạng thái / Tình huống</th>
      <th>Đuôi khoá Redis</th>
      <th>Kiểu Redis (TYPE)</th>
      <th>Điểm số (score) / Giá trị lưu gì</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>waiting</code></td>
      <td><code>:wait</code></td>
      <td><code>LIST</code></td>
      <td>Danh sách ID các job sẵn sàng bốc ngay (<a href="/courses/redis/learn?lessonSlug=rd-4-1-list">Redis 4.1</a>)</td>
    </tr>
    <tr>
      <td><code>paused</code> (hàng đợi tạm dừng)</td>
      <td><code>:paused</code></td>
      <td><code>LIST</code></td>
      <td>BullMQ đổi tên <code>:wait</code> → <code>:paused</code> khi gọi <code>queue.pause()</code>; dù <code>getJobCounts()</code> đếm vào <code>paused</code>, <code>queue.getJobState(id)</code> vẫn trả về <code>'waiting'</code> (muốn kiểm hàng đợi đang tạm dừng phải gọi <code>await queue.isPaused()</code>)</td>
    </tr>
    <tr>
      <td><code>delayed</code></td>
      <td><code>:delayed</code></td>
      <td><code>ZSET</code></td>
      <td>Score = <code>thờiĐiểmChạyMs * 4096 + bộĐếm</code> (<a href="/courses/redis/learn?lessonSlug=rd-4-3-zset">Redis 4.3</a>)</td>
    </tr>
    <tr>
      <td><code>prioritized</code></td>
      <td><code>:prioritized</code></td>
      <td><code>ZSET</code></td>
      <td>Score ghép từ mức <code>priority</code> + bộ đếm thứ tự <code>:pc</code></td>
    </tr>
    <tr>
      <td><code>waiting-children</code></td>
      <td><code>:waiting-children</code></td>
      <td><code>ZSET</code></td>
      <td>ID các job cha; danh sách job con chưa xong nằm ở <code>SET :&lt;parentId&gt;:dependencies</code></td>
    </tr>
    <tr>
      <td><code>active</code></td>
      <td><code>:active</code> + <code>:&lt;id&gt;:lock</code></td>
      <td><code>LIST</code> + <code>STRING</code></td>
      <td>ID đang chạy + mã token khoá có hạn sống mili-giây (<code>PTTL</code>)</td>
    </tr>
    <tr>
      <td><code>completed</code> / <code>failed</code></td>
      <td><code>:completed</code> / <code>:failed</code></td>
      <td><code>ZSET</code></td>
      <td>Score = mốc thời gian <code>finishedOn</code> (mili-giây)</td>
    </tr>
    <tr>
      <td><code>unknown</code></td>
      <td><em>(không có — đã bị xoá)</em></td>
      <td><em>none</em></td>
      <td>Giá trị <code>queue.getJobState(id)</code> trả về khi job đã bị dọn hoặc chưa từng tồn tại</td>
    </tr>
  </tbody>
</table>

<h3>2. Soi từng khoá Redis khi một job đi qua từng chặng (Demo 1)</h3>
<p>Vì sao một job không bao giờ xuất hiện đồng thời ở cả <code>:wait</code> lẫn <code>:active</code> — ngay cả khi có 10 Worker cùng giật việc trên một máy chủ Redis? Bởi BullMQ <strong>không</strong> chạy rời rạc lệnh <code>LPOP</code> rồi lại gửi <code>RPUSH</code> từ Node.js. Mọi bước chuyển trạng thái đều chạy gói gọn bên trong <strong>một kịch bản Lua nguyên tử trên Redis</strong> (đọc thêm ở <a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Redis — Bài 7.3: Lua</a>). Trong đúng một nhịp đơn luồng không bị chen ngang của Redis, kịch bản Lua vừa rút ID khỏi chỉ mục cũ, vừa chèn vào chỉ mục mới, vừa tạo hoặc xoá <code>:&lt;id&gt;:lock</code>, vừa cập nhật các trường trong <code>HASH</code> của job (<a href="/courses/redis/learn?lessonSlug=rd-5-1-hash">Redis 5.1</a>), và ghi luôn một dòng sự kiện vào Stream <code>:events</code>.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Nhật ký sự kiện</span><span class="lz-v"><code>STREAM &lt;prefix&gt;:&lt;queue&gt;:events</code> — ghi lại mọi lần chuyển trạng thái (<code>added</code>, <code>waiting</code>, <code>active</code>, <code>progress</code>, <code>completed</code>, <code>failed</code>…) để <code>QueueEvents</code> đọc xuyên tiến trình.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Chỉ mục trạng thái</span><span class="lz-v"><code>LIST</code> (<code>:wait</code>, <code>:paused</code>, <code>:active</code>) và <code>ZSET</code> (<code>:delayed</code>, <code>:prioritized</code>, <code>:waiting-children</code>, <code>:completed</code>, <code>:failed</code>) <strong>chỉ lưu ID của job</strong> — không bao giờ chép nguyên JSON dữ liệu.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Hồ sơ từng job</span><span class="lz-v"><code>HASH :&lt;id&gt;</code> (dữ liệu, tuỳ chọn, mốc thời gian, <code>ats</code>/<code>atm</code>, <code>returnvalue</code>, <code>failedReason</code>), <code>STRING :&lt;id&gt;:lock</code> (khoá giữ chỗ khi active), <code>LIST :&lt;id&gt;:logs</code> (nhật ký từ <code>job.log()</code>), và <code>SET :&lt;id&gt;:dependencies</code> (liên kết job con).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Siêu dữ liệu hàng đợi</span><span class="lz-v"><code>HASH :meta</code> (phiên bản BullMQ, maxLenEvents, cờ paused), <code>STRING :id</code> (bộ đếm tự tăng), <code>STRING :pc</code> (bộ đếm ưu tiên), <code>ZSET :marker</code> (đánh thức Worker đang ngủ), <code>STRING :stalled-check</code>.</span></div>
</div>

<p>Có hai chi tiết bên trong <code>bullmq@5.81.6</code> rất hay làm người mới mở <code>redis-cli</code> bối rối:</p>
<ol>
  <li><strong>Tên trường viết tắt trong Hash Redis:</strong> Ở phía JavaScript bạn đọc <code>job.attemptsStarted</code> (số lần đã bắt đầu chạy), <code>job.attemptsMade</code> (số lần đã chạy xong/thất bại) và <code>job.processedBy</code> (tên worker xử lý), nhưng bên trong <code>HASH &lt;prefix&gt;:&lt;queue&gt;:&lt;id&gt;</code>, BullMQ lưu gọn thành <code>ats</code>, <code>atm</code> và <code>pb</code> để tiết kiệm RAM khi hàng đợi có hàng trăm nghìn job (đã kiểm trực tiếp trong <code>classes/job.js</code> và <code>moveToFinished-14.lua</code>).</li>
  <li><strong>Điểm số dịch bit trong <code>:delayed</code>:</strong> Khi chạy <code>ZRANGE :delayed 0 -1 WITHSCORES</code>, bạn sẽ thấy con số khổng lồ 16 chữ số kiểu <code>7357060858023936</code> thay vì mốc thời gian Unix 13 chữ số. Lý do: kịch bản <code>getDelayedScore.lua</code> mã hoá điểm thành <code>thờiĐiểmMs * 4096 + bộĐếm</code> (dịch trái 12 bit) để tới 4.096 job hẹn cùng một mili-giây vẫn giữ đúng thứ tự vào trước chạy trước! Chỉ cần lấy <code>Math.floor(score / 4096)</code> là ra đúng mốc thời gian mili-giây ban đầu.</li>
</ol>

<div class="note-ct"><p><strong>Liên hệ thực tế trên cuongthai.com:</strong> Trong CT Work (công cụ quản lý dự án tích hợp trong <code>cuongthai.com</code>), các agent AI nhận việc theo cơ chế <strong>lease</strong> (thuê việc có thời hạn) và phải gửi nhịp tim (heartbeat) đều đặn; một bộ quét chạy mỗi 60 giây thấy lease hết hạn sẽ gắn cờ Blocked và báo người phụ trách. Khoá <code>STRING &lt;prefix&gt;:&lt;queue&gt;:&lt;id&gt;:lock</code> kèm <code>PTTL</code> đếm ngược từng mili-giây của BullMQ chính là cùng một tư duy thiết kế đó — bạn sẽ nhìn thấy đồng hồ đếm ngược thật ở MỐC 2 ngay dưới đây và học cách xử lý khi khoá hết hạn ở <a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Bài 2.3</a>.</p></div>

<p><strong>Cách chạy lại 3 demo trên máy cá nhân (macOS / Windows / Linux):</strong> Mọi output trong bài được đo thật trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — mốc thời gian và tốc độ mili-giây trên máy bạn sẽ khác nhẹ tuỳ từng lần chạy). Trên máy học dùng Node 22 LTS, tệp <code>.mjs</code> chạy thẳng bằng <code>node file.mjs</code> (nếu bạn chuyển sang <code>.ts</code> dùng cú pháp kiểu xoá được, Node chạy thẳng mặc định từ Node 22.18+ / 23.6+, còn bản 22 cũ hơn cần thêm cờ <code>--experimental-strip-types</code>). Hàm trợ giúp <code>batRedisTam</code> trong kho bài chỉ bật một <code>redis-server</code> tạm trên cổng <code>18631–18633</code> rồi tắt gọn trong <code>finally</code>. Muốn chạy thẳng vào container Docker <code>redis-queue</code> cổng <code>6380</code> bạn dựng ở <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">Bài 0.2</a>, hãy bỏ dòng <code>batRedisTam</code> / <code>r.tat()</code>, đổi kết nối thành <code>{ host: '127.0.0.1', port: 6380, password: 'dev_queue_secret' }</code>, và gọi <code>await queue.obliterate({ force: true })</code> ở đầu script trước khi chạy lại.</p>

<p>Bây giờ hãy chạy Demo 1 để "đóng băng" và soi Redis ở đủ 5 mốc của hai job thuộc <strong>LabFlow Notify</strong>: <code>job#1</code> (gửi email xác nhận thành công) và <code>job#2</code> (đồng bộ mã PIN khoá cửa lỗi lần 1 → chờ retry ở <code>delayed</code> → lỗi lần 2 sang <code>failed</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-1-1-vong-doi/01-soi-vong-doi-redis.mjs</span>
<span class="tok-comment">// Demo 1: Theo doi MOT job qua tung chang waiting -&gt; active -&gt; completed</span>
<span class="tok-comment">//         va MOT job that bai co retry: waiting -&gt; active -&gt; delayed -&gt; active -&gt; failed</span>
<span class="tok-comment">//         Soi truc tiep Redis (LIST, ZSET, HASH, PTTL lock, logs) o tung moc.</span>
import { Queue, Worker } from 'bullmq';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const PORT = 18631;
const PREFIX = 'labflow';
const QUEUE_NAME = 'lf-lifecycle';

const timer = setTimeout(() =&gt; {
  console.error('TIMEOUT 18s');
  process.exit(1);
}, 18_000);
timer.unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function soiRedis(redis, queue, jobId, nhan) {
  const base = &#96;&#36;{PREFIX}:&#36;{QUEUE_NAME}&#96;;
  const state = await queue.getJobState(jobId);
  const waitIds = await redis.lrange(&#96;&#36;{base}:wait&#96;, 0, -1);
  const activeIds = await redis.lrange(&#96;&#36;{base}:active&#96;, 0, -1);
  const delayedIds = await redis.zrange(&#96;&#36;{base}:delayed&#96;, 0, -1, 'WITHSCORES');
  const completedIds = await redis.zrange(&#96;&#36;{base}:completed&#96;, 0, -1, 'WITHSCORES');
  const failedIds = await redis.zrange(&#96;&#36;{base}:failed&#96;, 0, -1, 'WITHSCORES');
  const lockTtl = await redis.pttl(&#96;&#36;{base}:&#36;{jobId}:lock&#96;);
  const logs = await redis.lrange(&#96;&#36;{base}:&#36;{jobId}:logs&#96;, 0, -1);
  const hash = await redis.hgetall(&#96;&#36;{base}:&#36;{jobId}&#96;);

  console.log(&#96;&#92;n=== &#36;{nhan} (job#&#36;{jobId}) ===&#96;);
  console.log(&#96;queue.getJobState("&#36;{jobId}") =&gt; &#36;{state}&#96;);
  console.log(&#96;  LIST  &#36;{base}:wait      = &#36;{JSON.stringify(waitIds)}&#96;);
  console.log(&#96;  LIST  &#36;{base}:active    = &#36;{JSON.stringify(activeIds)}&#96;);
  console.log(&#96;  ZSET  &#36;{base}:delayed   = &#36;{JSON.stringify(delayedIds)}&#96;);
  console.log(&#96;  ZSET  &#36;{base}:completed = &#36;{JSON.stringify(completedIds)}&#96;);
  console.log(&#96;  ZSET  &#36;{base}:failed    = &#36;{JSON.stringify(failedIds)}&#96;);
  console.log(&#96;  STR   &#36;{base}:&#36;{jobId}:lock PTTL = &#36;{lockTtl} ms (-2 = khong ton tai)&#96;);
  console.log(&#96;  LIST  &#36;{base}:&#36;{jobId}:logs = &#36;{JSON.stringify(logs)}&#96;);
  const fields = [
    'name', 'data', 'progress', 'ats', 'atm', 'pb',
    'processedOn', 'finishedOn', 'returnvalue', 'failedReason',
  ];
  console.log(&#96;  HASH  &#36;{base}:&#36;{jobId}:&#96;);
  for (const k of fields) {
    if (hash[k] !== undefined) {
      console.log(&#96;    &#36;{k.padEnd(16)} = &#36;{hash[k]}&#96;);
    }
  }
  if (delayedIds.length &gt;= 2) {
    const rawScore = Number(delayedIds[1]);
    console.log(&#96;  (Giai ma score delayed: floor(&#36;{rawScore} / 4096) = &#36;{Math.floor(rawScore / 4096)} ms)&#96;);
  }
}

const r = await batRedisTam(PORT, ['--maxmemory-policy', 'noeviction']);
const producerConn = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: 2 };
const workerConn = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
const redis = new Redis({ host: '127.0.0.1', port: r.port });

let queue;
let worker;

try {
  queue = new Queue(QUEUE_NAME, { connection: producerConn, prefix: PREFIX });
  await queue.waitUntilReady();

  <span class="tok-comment">// 1) Them job#1 khi chua bat Worker -&gt; nam yen trong LIST :wait</span>
  const job1 = await queue.add('send-booking-confirm', {
    bookingId: 'BK-801',
    room: 'Lab-IoT-A2',
  });
  await soiRedis(redis, queue, job1.id, 'MOC 1: Vua queue.add() (chua bat Worker)');

  <span class="tok-comment">// 2) Bat Worker voi rao chan Promise de giu job#1 o trang thai ACTIVE dung luc soi Redis</span>
  let baoDangChay;
  let choPhepXong;
  const dangChayPromise = new Promise((res) =&gt; (baoDangChay = res));
  const choPhepXongPromise = new Promise((res) =&gt; (choPhepXong = res));

  let job2Lan1Xong;
  let job2ThatBaiHan;
  const job2Lan1Promise = new Promise((res) =&gt; (job2Lan1Xong = res));
  const job2FailPromise = new Promise((res) =&gt; (job2ThatBaiHan = res));

  worker = new Worker(
    QUEUE_NAME,
    async (job) =&gt; {
      if (job.name === 'send-booking-confirm') {
        await job.updateProgress(50);
        await job.log('Da doc booking BK-801 va chuan bi gui mail hop cat');
        baoDangChay();
        await choPhepXongPromise;
        await job.updateProgress(100);
        await job.log('Gui mail hop cat thanh cong -&gt; MSG-801');
        return { deliveryId: 'MSG-801', accepted: true };
      }

      if (job.name === 'sync-door-pin') {
        await job.log(&#96;Thu ket noi khoa cua phong Lab-IoT-A2 (lan &#36;{job.attemptsStarted})&#96;);
        throw new Error('DOOR_GATEWAY_503: thiet bi khoa cua tam ngat ket noi');
      }
    },
    { connection: workerConn, prefix: PREFIX, concurrency: 1, lockDuration: 10_000 },
  );

  worker.on('failed', (job) =&gt; {
    if (job?.name === 'sync-door-pin') {
      if (job.attemptsMade === 1) job2Lan1Xong();
      if (job.attemptsMade &gt;= (job.opts.attempts ?? 1)) job2ThatBaiHan();
    }
  });

  await worker.waitUntilReady();
  await dangChayPromise;
  await soiRedis(redis, queue, job1.id, 'MOC 2: Worker dang xu ly (ACTIVE + co lock + log)');

  choPhepXong();
  while ((await queue.getJobState(job1.id)) !== 'completed') {
    await sleep(25);
  }
  await soiRedis(redis, queue, job1.id, 'MOC 3: Worker return xong (COMPLETED, lock da xoa)');

  <span class="tok-comment">// 3) Them job#2 co attempts: 2 va backoff 350ms -&gt; active -&gt; delayed -&gt; active -&gt; failed</span>
  const job2 = await queue.add(
    'sync-door-pin',
    { bookingId: 'BK-802', room: 'Lab-IoT-A2' },
    { attempts: 2, backoff: { type: 'fixed', delay: 350 } },
  );

  await job2Lan1Promise;
  await soiRedis(redis, queue, job2.id, 'MOC 4: Job#2 hong lan 1 -&gt; chuyen sang DELAYED cho retry');

  await job2FailPromise;
  await sleep(30);
  await soiRedis(redis, queue, job2.id, 'MOC 5: Job#2 hong lan 2 (het attempts) -&gt; FAILED');

  console.log('&#92;nTong hop getJobCounts():', JSON.stringify(await queue.getJobCounts()));
} finally {
  if (worker) await worker.close();
  if (queue) await queue.close();
  redis.disconnect();
  await r.tat();
}</code></pre>

<p>Kết quả chạy thật lệnh <code>node chay/job-1-1-vong-doi/01-soi-vong-doi-redis.mjs</code> (một lần chạy trên máy soạn macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6):</p>

<div class="out">=== MOC 1: Vua queue.add() (chua bat Worker) (job#1) ===
queue.getJobState("1") =&gt; waiting
  LIST  labflow:lf-lifecycle:wait      = ["1"]
  LIST  labflow:lf-lifecycle:active    = []
  ZSET  labflow:lf-lifecycle:delayed   = []
  ZSET  labflow:lf-lifecycle:completed = []
  ZSET  labflow:lf-lifecycle:failed    = []
  STR   labflow:lf-lifecycle:1:lock PTTL = -2 ms (-2 = khong ton tai)
  LIST  labflow:lf-lifecycle:1:logs = []
  HASH  labflow:lf-lifecycle:1:
    name             = send-booking-confirm
    data             = {"bookingId":"BK-801","room":"Lab-IoT-A2"}

=== MOC 2: Worker dang xu ly (ACTIVE + co lock + log) (job#1) ===
queue.getJobState("1") =&gt; active
  LIST  labflow:lf-lifecycle:wait      = []
  LIST  labflow:lf-lifecycle:active    = ["1"]
  ZSET  labflow:lf-lifecycle:delayed   = []
  ZSET  labflow:lf-lifecycle:completed = []
  ZSET  labflow:lf-lifecycle:failed    = []
  STR   labflow:lf-lifecycle:1:lock PTTL = 9998 ms (-2 = khong ton tai)
  LIST  labflow:lf-lifecycle:1:logs = ["Da doc booking BK-801 va chuan bi gui mail hop cat"]
  HASH  labflow:lf-lifecycle:1:
    name             = send-booking-confirm
    data             = {"bookingId":"BK-801","room":"Lab-IoT-A2"}
    progress         = 50
    ats              = 1
    processedOn      = 1796157435660

=== MOC 3: Worker return xong (COMPLETED, lock da xoa) (job#1) ===
queue.getJobState("1") =&gt; completed
  LIST  labflow:lf-lifecycle:wait      = []
  LIST  labflow:lf-lifecycle:active    = []
  ZSET  labflow:lf-lifecycle:delayed   = []
  ZSET  labflow:lf-lifecycle:completed = ["1","1796157435667"]
  ZSET  labflow:lf-lifecycle:failed    = []
  STR   labflow:lf-lifecycle:1:lock PTTL = -2 ms (-2 = khong ton tai)
  LIST  labflow:lf-lifecycle:1:logs = ["Da doc booking BK-801 va chuan bi gui mail hop cat","Gui mail hop cat thanh cong -&gt; MSG-801"]
  HASH  labflow:lf-lifecycle:1:
    name             = send-booking-confirm
    data             = {"bookingId":"BK-801","room":"Lab-IoT-A2"}
    progress         = 100
    ats              = 1
    atm              = 1
    processedOn      = 1796157435660
    finishedOn       = 1796157435667
    returnvalue      = {"deliveryId":"MSG-801","accepted":true}

=== MOC 4: Job#2 hong lan 1 -&gt; chuyen sang DELAYED cho retry (job#2) ===
queue.getJobState("2") =&gt; delayed
  LIST  labflow:lf-lifecycle:wait      = []
  LIST  labflow:lf-lifecycle:active    = []
  ZSET  labflow:lf-lifecycle:delayed   = ["2","7357060858023936"]
  ZSET  labflow:lf-lifecycle:completed = ["1","1796157435667"]
  ZSET  labflow:lf-lifecycle:failed    = []
  STR   labflow:lf-lifecycle:2:lock PTTL = -2 ms (-2 = khong ton tai)
  LIST  labflow:lf-lifecycle:2:logs = ["Thu ket noi khoa cua phong Lab-IoT-A2 (lan 1)"]
  HASH  labflow:lf-lifecycle:2:
    name             = sync-door-pin
    data             = {"bookingId":"BK-802","room":"Lab-IoT-A2"}
    ats              = 1
    atm              = 1
    processedOn      = 1796157435691
    failedReason     = DOOR_GATEWAY_503: thiet bi khoa cua tam ngat ket noi
  (Giai ma score delayed: floor(7357060858023936 / 4096) = 1796157436041 ms)

=== MOC 5: Job#2 hong lan 2 (het attempts) -&gt; FAILED (job#2) ===
queue.getJobState("2") =&gt; failed
  LIST  labflow:lf-lifecycle:wait      = []
  LIST  labflow:lf-lifecycle:active    = []
  ZSET  labflow:lf-lifecycle:delayed   = []
  ZSET  labflow:lf-lifecycle:completed = ["1","1796157435667"]
  ZSET  labflow:lf-lifecycle:failed    = ["2","1796157436109"]
  STR   labflow:lf-lifecycle:2:lock PTTL = -2 ms (-2 = khong ton tai)
  LIST  labflow:lf-lifecycle:2:logs = ["Thu ket noi khoa cua phong Lab-IoT-A2 (lan 1)","Thu ket noi khoa cua phong Lab-IoT-A2 (lan 2)"]
  HASH  labflow:lf-lifecycle:2:
    name             = sync-door-pin
    data             = {"bookingId":"BK-802","room":"Lab-IoT-A2"}
    ats              = 2
    atm              = 2
    processedOn      = 1796157436108
    finishedOn       = 1796157436109
    failedReason     = DOOR_GATEWAY_503: thiet bi khoa cua tam ngat ket noi

Tong hop getJobCounts(): {"active":0,"completed":1,"delayed":0,"failed":1,"paused":0,"prioritized":0,"waiting":0,"waiting-children":0}</div>

<p>Hãy đọc kỹ 5 mốc vừa in ra — toàn bộ "nội tạng" của BullMQ hiện rõ trước mắt:</p>
<ul>
  <li><strong>MỐC 1 → MỐC 2 (<code>waiting</code> → <code>active</code>):</strong> Mã <code>"1"</code> biến mất khỏi <code>:wait</code> và nhảy sang <code>:active</code>; khoá <code>:1:lock</code> xuất hiện với <code>PTTL = 9998 ms</code> (khớp cấu hình <code>lockDuration: 10_000</code>); trường <code>ats</code> tăng lên <code>1</code>; và các dòng gọi <code>job.log()</code> được đẩy vào một danh sách riêng <code>LIST :1:logs</code>.</li>
  <li><strong>MỐC 2 → MỐC 3 (<code>active</code> → <code>completed</code>):</strong> Ngay khi hàm xử lý <code>return</code>, khoá <code>:1:lock</code> bị xoá sạch (<code>PTTL = -2</code>), <code>"1"</code> chuyển sang <code>ZSET :completed</code> với score <code>1796157435667</code> (chính là <code>finishedOn</code> — thời gian chạy thực tế <code>1796157435667 - 1796157435660 = 7 ms</code>), <code>atm</code> thành <code>1</code>, và <code>returnvalue</code> được lưu dạng JSON trong Hash (vì sao cần giữ cả <code>data</code> lẫn <code>returnvalue</code> thật gọn, xem <a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">Bài 1.3</a>).</li>
  <li><strong>MỐC 4 (<code>active</code> → <code>delayed</code> sau lần hỏng 1):</strong> Nhìn kỹ điểm này: dù <code>job#2</code> ném lỗi, nó <strong>chưa hề vào <code>:failed</code></strong>! Vì còn 1 lượt thử (<code>attempts: 2</code>) với <code>delay: 350</code>, BullMQ xoá lock, ghi tạm thông báo lỗi vào <code>failedReason</code>, rồi xếp <code>"2"</code> vào <code>ZSET :delayed</code> với mốc giải mã <code>1796157436041 ms</code> — được tính bằng <code>thờiĐiểmNémLỗi (Date.now()) + 350 ms</code> tại thời điểm hàm xử lý văng lỗi (ở đây trùng khớp với <code>processedOn (1796157435691) + 350 ms</code> chỉ vì job lỗi ngay trong dưới 1 ms)!</li>
  <li><strong>MỐC 5 (<code>active</code> → <code>failed</code> sau lần hỏng 2):</strong> Đủ 350 ms, BullMQ kéo <code>job#2</code> lên chạy lần 2 (<code>ats = 2, atm = 2</code>), lỗi tiếp và cạn lượt thử ⇒ lúc này <code>"2"</code> mới thực sự đậu ở <code>ZSET :failed</code>, giữ đủ cả 2 dòng nhật ký thử lại trong <code>:2:logs</code>.</li>
</ul>

<h3>3. Nhìn tận mắt đủ cả 7 trạng thái, lệnh <code>queue.pause()</code> và bẫy <code>unknown</code> (Demo 2)</h3>
<p>Demo 1 đã đi qua trục chính. Bây giờ ở <strong>Demo 2</strong>, chúng ta dựng một ảnh chụp duy nhất nơi <strong>cả 7 trạng thái <code>JobState</code> cùng tồn tại song song trong Redis</strong> — gồm cả <code>prioritized</code>, <code>delayed</code>, và một cặp job cha–con thật tạo bằng <code>FlowProducer</code> để thấy <code>waiting-children</code> — đồng thời tự mắt chứng kiến hai điều hay làm dev Node.js bất ngờ: lệnh <code>queue.pause()</code> thực sự làm gì với khoá Redis, và vì sao <code>removeOnComplete: true</code> biến <code>queue.getJobState()</code> thành <code>unknown</code>.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-1-1-vong-doi/02-du-7-trang-thai-va-pause.mjs</span>
<span class="tok-comment">// Demo 2: Tao dung 7 trang thai JobState cua BullMQ 5 trong cung mot hang doi:</span>
<span class="tok-comment">//         waiting, delayed, prioritized, waiting-children, active, completed, failed</span>
<span class="tok-comment">//         + trang thai queue bi pause (:paused) va job tra 'unknown' khi removeOnComplete: true.</span>
import { FlowProducer, Queue, Worker } from 'bullmq';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const PORT = 18632;
const PREFIX = 'labflow';
const QUEUE_NAME = 'lf-states';

const timer = setTimeout(() =&gt; {
  console.error('TIMEOUT 18s');
  process.exit(1);
}, 18_000);
timer.unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

const r = await batRedisTam(PORT, ['--maxmemory-policy', 'noeviction']);
const producerConn = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: 2 };
const workerConn = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
const redis = new Redis({ host: '127.0.0.1', port: r.port });

let queue;
let flowProducer;
let worker;

try {
  queue = new Queue(QUEUE_NAME, { connection: producerConn, prefix: PREFIX });
  flowProducer = new FlowProducer({ connection: producerConn, prefix: PREFIX });
  await queue.waitUntilReady();

  <span class="tok-comment">// Rao chan de giu 1 job o trang thai ACTIVE dung luc chup bang trang thai</span>
  let baoActive;
  let thaActive;
  const activeReady = new Promise((res) =&gt; (baoActive = res));
  const activeRelease = new Promise((res) =&gt; (thaActive = res));

  worker = new Worker(
    QUEUE_NAME,
    async (job) =&gt; {
      if (job.name === 'job-ok') return { ok: true };
      if (job.name === 'job-ephemeral') return { ephemeral: true };
      if (job.name === 'job-fail') throw new Error('TEMPLATE_MISSING: thieu mau email');
      if (job.name === 'job-hold-active') {
        baoActive();
        await activeRelease;
        return { held: true };
      }
      if (job.name === 'render-lab-pass') return { passUrl: 'r2://passes/BK-900.png' };
      if (job.name === 'send-booking-bundle') {
        const children = await job.getChildrenValues();
        return { bundled: Object.keys(children).length };
      }
    },
    { connection: workerConn, prefix: PREFIX, concurrency: 1 },
  );
  await worker.waitUntilReady();

  <span class="tok-comment">// 1) 1 job COMPLETED, 1 job FAILED, 1 job removeOnComplete: true (-&gt; 'unknown')</span>
  const jDone = await queue.add('job-ok', { bookingId: 'BK-901' });
  const jFail = await queue.add('job-fail', { bookingId: 'BK-902' }, { attempts: 1 });
  const jEphemeral = await queue.add(
    'job-ephemeral',
    { bookingId: 'BK-903' },
    { removeOnComplete: true },
  );

  while ((await queue.getJobState(jDone.id)) !== 'completed') await sleep(20);
  while ((await queue.getJobState(jFail.id)) !== 'failed') await sleep(20);
  while (!['unknown', 'completed'].includes(await queue.getJobState(jEphemeral.id))) await sleep(20);

  <span class="tok-comment">// 2) Tao 1 job nam giu ACTIVE (chiem het concurrency: 1)</span>
  const jActive = await queue.add('job-hold-active', { bookingId: 'BK-904' });
  await activeReady;

  <span class="tok-comment">// 3) Khi Worker dang ban, them cac job vao waiting, prioritized, delayed va waiting-children</span>
  const jWait = await queue.add('job-ok', { bookingId: 'BK-905' });
  const jPrio = await queue.add('job-ok', { bookingId: 'BK-906' }, { priority: 2 });
  const jDelay = await queue.add('job-ok', { bookingId: 'BK-907' }, { delay: 15_000 });

  const flow = await flowProducer.add({
    name: 'send-booking-bundle',
    queueName: QUEUE_NAME,
    data: { bookingId: 'BK-900' },
    children: [
      {
        name: 'render-lab-pass',
        queueName: QUEUE_NAME,
        data: { bookingId: 'BK-900' },
      },
    ],
  });
  const parentId = flow.job.id;
  const childId = flow.children[0].job.id;

  console.log('=== ANH CHUP DU 7 TRANG THAI + UNKNOWN ===');
  const danhSach = [
    ['completed', jDone.id],
    ['failed', jFail.id],
    ['active', jActive.id],
    ['waiting', jWait.id],
    ['prioritized', jPrio.id],
    ['delayed', jDelay.id],
    ['waiting-children (parent)', parentId],
    ['waiting (child cua parent)', childId],
    ['removeOnComplete: true', jEphemeral.id],
  ];
  for (const [nhan, id] of danhSach) {
    console.log(&#96;  &#36;{nhan.padEnd(28)} job#&#36;{String(id).padEnd(3)} =&gt; &#36;{await queue.getJobState(id)}&#96;);
  }

  console.log('&#92;nqueue.getJobCounts() luc nay:');
  console.log(' ', JSON.stringify(await queue.getJobCounts()));

  <span class="tok-comment">// Soi kieu du lieu (TYPE) cua tung khoa BullMQ dang ton tai trong Redis</span>
  const base = &#96;&#36;{PREFIX}:&#36;{QUEUE_NAME}&#96;;
  const allKeys = (await redis.keys(&#96;&#36;{base}:*&#96;)).sort();
  console.log(&#96;&#92;n=== KIEU DU LIEU REDIS CUA CAC KHOA &#36;{base}:* (&#36;{allKeys.length} khoa) ===&#96;);
  for (const k of allKeys) {
    const t = await redis.type(k);
    const shortKey = k.slice(base.length + 1);
    if (/^&#92;d+&#36;/.test(shortKey)) continue;
    console.log(&#96;  &#36;{shortKey.padEnd(24)} -&gt; TYPE &#36;{t}&#96;);
  }
  const deps = await redis.smembers(&#96;&#36;{base}:&#36;{parentId}:dependencies&#96;);
  console.log(&#96;  &#36;{parentId}:dependencies (SET) = &#36;{JSON.stringify(deps)}&#96;);

  <span class="tok-comment">// 4) Thu pause queue khi dang co job waiting -&gt; BullMQ doi ten :wait thanh :paused</span>
  await queue.pause();
  console.log('&#92;n=== SAU KHI queue.pause() ===');
  console.log(&#96;  isPaused()         = &#36;{await queue.isPaused()}&#96;);
  console.log(&#96;  TYPE :wait         = &#36;{await redis.type(&#96;&#36;{base}:wait&#96;)}&#96;);
  console.log(&#96;  TYPE :paused       = &#36;{await redis.type(&#96;&#36;{base}:paused&#96;)}&#96;);
  console.log(&#96;  LRANGE :paused     = &#36;{JSON.stringify(await redis.lrange(&#96;&#36;{base}:paused&#96;, 0, -1))}&#96;);
  console.log(&#96;  getJobState(jWait) = &#36;{await queue.getJobState(jWait.id)}&#96;);
  console.log(&#96;  getJobCounts()     = &#36;{JSON.stringify(await queue.getJobCounts())}&#96;);

  <span class="tok-comment">// 5) Resume + tha job ACTIVE -&gt; child chay xong -&gt; parent tu waiting-children tu nhay sang completed</span>
  await queue.resume();
  thaActive();
  while ((await queue.getJobState(parentId)) !== 'completed') {
    await sleep(25);
  }
  const parentFinal = await queue.getJob(parentId);
  console.log('&#92;n=== SAU KHI RESUME + CHILD XONG ===');
  console.log(&#96;  child#&#36;{childId} state  = &#36;{await queue.getJobState(childId)}&#96;);
  console.log(&#96;  parent#&#36;{parentId} state = &#36;{await queue.getJobState(parentId)}&#96;);
  console.log(&#96;  parent returnvalue = &#36;{JSON.stringify(parentFinal.returnvalue)}&#96;);
} finally {
  if (worker) await worker.close();
  if (flowProducer) await flowProducer.close();
  if (queue) await queue.close();
  redis.disconnect();
  await r.tat();
}</code></pre>

<p>Kết quả chạy thật lệnh <code>node chay/job-1-1-vong-doi/02-du-7-trang-thai-va-pause.mjs</code> (một lần chạy trên máy soạn macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6):</p>

<div class="out">=== ANH CHUP DU 7 TRANG THAI + UNKNOWN ===
  completed                    job#1   =&gt; completed
  failed                       job#2   =&gt; failed
  active                       job#4   =&gt; active
  waiting                      job#5   =&gt; waiting
  prioritized                  job#6   =&gt; prioritized
  delayed                      job#7   =&gt; delayed
  waiting-children (parent)    job#a0bcdcf0-fb5b-4f9e-8070-66334630d8d9 =&gt; waiting-children
  waiting (child cua parent)   job#d13c27cb-1f04-4686-95a6-d80319890095 =&gt; waiting
  removeOnComplete: true       job#3   =&gt; unknown

queue.getJobCounts() luc nay:
  {"active":1,"completed":1,"delayed":1,"failed":1,"paused":0,"prioritized":1,"waiting":2,"waiting-children":1}

=== KIEU DU LIEU REDIS CUA CAC KHOA labflow:lf-states:* (23 khoa) ===
  4:lock                   -&gt; TYPE string
  a0bcdcf0-fb5b-4f9e-8070-66334630d8d9 -&gt; TYPE hash
  a0bcdcf0-fb5b-4f9e-8070-66334630d8d9:dependencies -&gt; TYPE set
  active                   -&gt; TYPE list
  completed                -&gt; TYPE zset
  d13c27cb-1f04-4686-95a6-d80319890095 -&gt; TYPE hash
  delayed                  -&gt; TYPE zset
  events                   -&gt; TYPE stream
  failed                   -&gt; TYPE zset
  id                       -&gt; TYPE string
  marker                   -&gt; TYPE zset
  meta                     -&gt; TYPE hash
  pc                       -&gt; TYPE string
  prioritized              -&gt; TYPE zset
  stalled-check            -&gt; TYPE string
  wait                     -&gt; TYPE list
  waiting-children         -&gt; TYPE zset
  a0bcdcf0-fb5b-4f9e-8070-66334630d8d9:dependencies (SET) = ["labflow:lf-states:d13c27cb-1f04-4686-95a6-d80319890095"]

=== SAU KHI queue.pause() ===
  isPaused()         = true
  TYPE :wait         = none
  TYPE :paused       = list
  LRANGE :paused     = ["d13c27cb-1f04-4686-95a6-d80319890095","5"]
  getJobState(jWait) = waiting
  getJobCounts()     = {"active":1,"completed":1,"delayed":1,"failed":1,"paused":2,"prioritized":1,"waiting":0,"waiting-children":1}

=== SAU KHI RESUME + CHILD XONG ===
  child#d13c27cb-1f04-4686-95a6-d80319890095 state  = completed
  parent#a0bcdcf0-fb5b-4f9e-8070-66334630d8d9 state = completed
  parent returnvalue = {"bundled":1}</div>

<p>Ba điểm đáng nhớ bật ra ngay từ ảnh chụp thật đó:</p>
<ol>
  <li><strong><code>FlowProducer</code> sinh mã job dạng UUID</strong> (khác với số tự tăng <code>1, 2, 3…</code> của <code>queue.add()</code>) và gắn job cha với các job con bằng tập <code>SET &lt;parentId&gt;:dependencies</code>. Ngay khi job con chạy xong, kịch bản Lua của BullMQ gỡ phần tử con khỏi SET; khi SET rỗng, job cha tự động rời <code>:waiting-children</code> sang <code>:wait</code> rồi chạy xong với <code>bundled: 1</code> (bạn sẽ dựng luồng nhiều tầng hoàn chỉnh ở <a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">Bài 5.1</a>).</li>
  <li><strong><code>queue.pause()</code> KHÔNG giết job đang <code>active</code> (và <code>getJobState()</code> vẫn trả <code>'waiting'</code>):</strong> <code>job#4</code> vẫn giữ nguyên <code>active: 1</code>, còn BullMQ đổi tên nguyên tử <code>:wait</code> thành <code>:paused</code> (<code>waiting</code> tụt từ 2 về 0, <code>paused</code> nhảy lên 2) và đánh dấu <code>paused = 1</code> trong <code>:meta</code>. Để ý dòng <code>getJobState(jWait) = waiting</code> ngay trong kết quả chạy: dù ID đã chuyển sang <code>LIST :paused</code>, <code>queue.getJobState(id)</code> vẫn trả về <code>'waiting'</code> — đừng viết <code>if (state === 'paused')</code>, muốn kiểm hàng đợi đang tạm dừng phải gọi <code>await queue.isPaused()</code>.</li>
  <li><strong><code>removeOnComplete: true</code> xoá sạch <code>job#3</code> khỏi Redis:</strong> Gọi <code>queue.getJobState("3")</code> trả ngay về <code>unknown</code>!</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đặt <code>removeOnComplete: true</code> trong khi frontend gọi hỏi lại (polling) <code>GET /jobs/:id</code>.</strong> Đây là lỗi kinh điển ở đồ án SWP391 và cả dự án thực tập: dev đặt <code>removeOnComplete: true</code> để "đỡ tốn RAM Redis", còn phía React cứ 2 giây lại hỏi <code>GET /api/jobs/3</code> để bật tích xanh. Vì job chạy xong chỉ trong 40 ms và BullMQ xoá bay Hash ngay lập tức, API gọi <code>queue.getJobState("3")</code> nhận về <code>"unknown"</code> rồi trả <code>404 Không tìm thấy job</code> — người dùng nhìn thấy màn hình lỗi đỏ lòm trong khi việc đã xong thành công! Cách sửa: đặt giới hạn giữ lịch sử có trần như <code>removeOnComplete: { count: 1000, age: 3600 }</code> (học sâu ở <a href="/courses/background-jobs/learn?lessonSlug=job-1-4-tuy-chon">Bài 1.4</a>) <em>và/hoặc</em> lưu trạng thái nghiệp vụ lâu dài trong PostgreSQL (ví dụ cột <code>bookings.notificationStatus = 'SENT'</code>).</p></div>

<p>Khi cần soi nhanh Redis trên máy cá nhân (chẳng hạn container Docker <code>redis-queue</code> cổng <code>6380</code>) bằng dòng lệnh <code>redis-cli</code>, đây là bộ lệnh an toàn nên thuộc. <em>(Đoạn lệnh bash này chỉ để minh hoạ, không chạy trong bài vì môi trường soạn không có Docker; hành vi đọc các khoá tương đương đã chạy thật qua <code>ioredis</code> ở Demo 1 và Demo 2 phía trên.)</em></p>

<pre><code class="language-bash"><span class="tok-comment"># Soi AN TOAN tren Redis dang chay BullMQ (KHONG BAO GIO chay KEYS * tren production!)</span>
<span class="tok-comment"># 1) Liet ke khoa tung dot nho bang --scan de khong treo Redis</span>
redis-cli -p 6380 -a dev_queue_secret --scan --pattern "labflow:lf-lifecycle:*"

<span class="tok-comment"># 2) Dem so luong job o tung trang thai trong O(1)</span>
redis-cli -p 6380 -a dev_queue_secret LLEN labflow:lf-lifecycle:wait
redis-cli -p 6380 -a dev_queue_secret LLEN labflow:lf-lifecycle:active
redis-cli -p 6380 -a dev_queue_secret ZCARD labflow:lf-lifecycle:delayed
redis-cli -p 6380 -a dev_queue_secret ZCARD labflow:lf-lifecycle:failed

<span class="tok-comment"># 3) Soi chi tiet hash cua mot job, thoi gian song lock va nhat ky</span>
redis-cli -p 6380 -a dev_queue_secret HGETALL labflow:lf-lifecycle:1
redis-cli -p 6380 -a dev_queue_secret PTTL labflow:lf-lifecycle:1:lock
redis-cli -p 6380 -a dev_queue_secret LRANGE labflow:lf-lifecycle:1:logs 0 -1</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chạy <code>KEYS bull:*</code> (hoặc <code>redis.keys()</code>) trên Redis production.</strong> Trong Demo 2, Redis tạm chỉ có 23 khoá nên <code>redis.keys()</code> xong dưới 1 mili-giây. Nhưng trên một VPS thật đang chứa 200.000 khoá, <code>KEYS *</code> khoá cứng luồng duy nhất của Redis trong lúc quét toàn bộ bộ nhớ — làm đứng hình đồng loạt Producer, Worker, vòng gia hạn lock và cả healthcheck. Trên môi trường thật, luôn dùng <code>redis-cli --scan</code> (xem <a href="/courses/redis/learn?lessonSlug=rd-2-3-scan-unlink">Redis — Bài 2.3: SCAN và UNLINK</a>) hoặc hàm có sẵn của BullMQ như <code>queue.getJobCounts()</code> và <code>queue.getJobs(['failed'], 0, 19)</code>.</p></div>

<h3>4. Theo dõi vòng đời xuyên tiến trình bằng <code>QueueEvents</code> và Redis Stream (Demo 3)</h3>
<p>Giả sử Express API nằm ở Container A (Producer), BullMQ Worker nằm ở Container B, còn dịch vụ đẩy thông báo thời gian thực (SSE/WebSocket) nằm ở Container C. Làm sao Container A hoặc C biết ngay khoảnh khắc <code>job#1</code> chạy được 30%, 80%, xong hẳn hay cạn lượt thử?</p>
<p>Hãy liên tưởng một nhà hàng có khu bếp tách riêng khỏi phòng ăn:</p>
<ul>
  <li><strong><code>worker.on('completed', ...)</code> = tiếng đầu bếp hô trong bếp:</strong> Chỉ đúng tiến trình Worker đang nấu món đó mới nghe thấy. Nếu bạn chạy 4 bản sao Worker, mỗi Worker chỉ nghe việc chính nó làm — còn máy chủ Express ở ngoài phòng ăn hoàn toàn điếc!</li>
  <li><strong><code>QueueEvents</code> = bảng điện tử báo số món ngoài sảnh:</strong> Mỗi lần bất kỳ kịch bản Lua nào của BullMQ đổi trạng thái job, nó tự động gọi <code>XADD</code> ghi một dòng vào <strong>Redis Stream</strong> (luồng nhật ký sự kiện) tên <code>&lt;prefix&gt;:&lt;queue&gt;:events</code> (xem <a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Redis — Bài 8.2: Stream</a>). Bất kỳ tiến trình nào mở một đối tượng <code>QueueEvents</code> (dùng kết nối chặn có <code>maxRetriesPerRequest: null</code>) đều đọc được luồng sự kiện đó theo thời gian thực.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Cơ chế quan sát</th>
      <th>Phạm vi nghe</th>
      <th>Tốn thêm kết nối Redis?</th>
      <th>Dùng tốt nhất cho việc gì</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>worker.on('completed' | 'failed')</code></td>
      <td>Cục bộ trong 1 tiến trình Worker</td>
      <td>Không (dùng chung Worker)</td>
      <td>Ghi log có cấu trúc, tăng bộ đếm metric cục bộ của Worker, dọn tài nguyên tạm</td>
    </tr>
    <tr>
      <td><code>QueueEvents</code> (Stream <code>:events</code>)</td>
      <td>Toàn cục, xuyên mọi tiến trình</td>
      <td>Có (kết nối chặn, <code>maxRetriesPerRequest: null</code>)</td>
      <td>Đẩy tiến độ qua SSE/WebSocket, kích hoạt dịch vụ khác, gom cảnh báo, <code>waitUntilFinished()</code></td>
    </tr>
    <tr>
      <td><code>queue.getJobState(id)</code> / <code>getJob(id)</code></td>
      <td>Toàn cục, kéo theo nhu cầu</td>
      <td>Không (dùng chung <code>Queue</code>)</td>
      <td>Endpoint REST hỏi lại <code>GET /bookings/:id</code>, trang bảng điều khiển quản trị</td>
    </tr>
  </tbody>
</table>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1 · Chuyển trạng thái</span><span class="lz-t">Lua cập nhật chỉ mục</span><span class="lz-d">Producer (<code>add</code>) hoặc Worker (<code>active</code>, <code>progress</code>, <code>completed</code>, <code>failed</code>) cập nhật các khoá Redis nguyên tử.</span></div>
  <div class="lz-step"><span class="lz-k">2 · Ghi luồng</span><span class="lz-t">XADD :events (MAXLEN ~)</span><span class="lz-d">Chính kịch bản Lua đó ghi thêm một mục vào <code>STREAM &lt;prefix&gt;:&lt;queue&gt;:events</code> và cắt tỉa xấp xỉ ngưỡng <code>maxLen</code> (mặc định ~10.000).</span></div>
  <div class="lz-step"><span class="lz-k">3 · Đọc chặn</span><span class="lz-t">QueueEvents XREAD BLOCK</span><span class="lz-d">Mọi dịch vụ giữ đối tượng <code>QueueEvents</code> lập tức tỉnh dậy và phát sự kiện Node (<code>added</code>, <code>waiting</code>, <code>active</code>, <code>progress</code>, <code>completed</code>, <code>failed</code>, <code>retries-exhausted</code>, <code>drained</code>).</span></div>
  <div class="lz-step"><span class="lz-k">4 · Phản ứng</span><span class="lz-t">Đẩy UI / Cảnh báo / Chờ xong</span><span class="lz-d">Đẩy thanh tiến độ ra SSE/WebSocket, bắn cảnh báo trực khi có <code>retries-exhausted</code>, hoặc chờ kết quả bằng <code>job.waitUntilFinished(queueEvents, ttl)</code>.</span></div>
</div>

<p>Chạy ngay Demo 3 để theo dõi trọn vẹn dòng thời gian <code>QueueEvents</code> cho một job tạo chứng chỉ PDF nhiều bước (<code>progress</code> 30% → 80% → 100%) và một job SMS bị hẹn trễ 180 ms rồi lỗi ngay, thử <code>job.waitUntilFinished()</code>, rồi mở thẳng Redis Stream <code>labflow:lf-events:events</code> ra xem:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-1-1-vong-doi/03-queue-events-va-stream.mjs</span>
<span class="tok-comment">// Demo 3: Lang nghe vong doi xuyen tien trinh bang QueueEvents + job.waitUntilFinished()</span>
<span class="tok-comment">//         va soi truc tiep Redis Stream &lt;prefix&gt;:&lt;queue&gt;:events bang XLEN / XREVRANGE.</span>
import { Queue, QueueEvents, Worker } from 'bullmq';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const PORT = 18633;
const PREFIX = 'labflow';
const QUEUE_NAME = 'lf-events';

const timer = setTimeout(() =&gt; {
  console.error('TIMEOUT 18s');
  process.exit(1);
}, 18_000);
timer.unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

const r = await batRedisTam(PORT, ['--maxmemory-policy', 'noeviction']);
const producerConn = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: 2 };
const blockingConn = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
const redis = new Redis({ host: '127.0.0.1', port: r.port });

let queue;
let queueEvents;
let worker;

try {
  <span class="tok-comment">// streams.events.maxLen: BullMQ mac dinh cat xap xi 10.000 su kien; o day dat tran 1.000</span>
  queue = new Queue(QUEUE_NAME, {
    connection: producerConn,
    prefix: PREFIX,
    streams: { events: { maxLen: 1000 } },
  });
  queueEvents = new QueueEvents(QUEUE_NAME, {
    connection: blockingConn,
    prefix: PREFIX,
  });

  await Promise.all([queue.waitUntilReady(), queueEvents.waitUntilReady()]);

  const timeline = [];
  const t0 = Date.now();
  const ghi = (ev, detail) =&gt; {
    const dt = String(Date.now() - t0).padStart(4, ' ');
    const line = &#96;[+&#36;{dt}ms] QueueEvents.&#36;{ev.padEnd(18)} &#36;{detail}&#96;;
    timeline.push(line);
    console.log(line);
  };

  queueEvents.on('added', ({ jobId, name }) =&gt; ghi('added', &#96;job#&#36;{jobId} name=&#36;{name}&#96;));
  queueEvents.on('waiting', ({ jobId, prev }) =&gt; ghi('waiting', &#96;job#&#36;{jobId} prev=&#36;{prev ?? '-'}&#96;));
  queueEvents.on('delayed', ({ jobId, delay }) =&gt; ghi('delayed', &#96;job#&#36;{jobId} runAt=&#36;{delay}&#96;));
  queueEvents.on('active', ({ jobId, prev }) =&gt; ghi('active', &#96;job#&#36;{jobId} prev=&#36;{prev ?? '-'}&#96;));
  queueEvents.on('progress', ({ jobId, data }) =&gt; ghi('progress', &#96;job#&#36;{jobId} data=&#36;{JSON.stringify(data)}&#96;));
  queueEvents.on('completed', ({ jobId, returnvalue, prev }) =&gt;
    ghi('completed', &#96;job#&#36;{jobId} prev=&#36;{prev ?? '-'} return=&#36;{JSON.stringify(returnvalue)}&#96;),
  );
  queueEvents.on('failed', ({ jobId, failedReason, prev }) =&gt;
    ghi('failed', &#96;job#&#36;{jobId} prev=&#36;{prev ?? '-'} reason=&#36;{failedReason}&#96;),
  );
  queueEvents.on('retries-exhausted', ({ jobId, attemptsMade }) =&gt;
    ghi('retries-exhausted', &#96;job#&#36;{jobId} attemptsMade=&#36;{attemptsMade}&#96;),
  );
  queueEvents.on('drained', () =&gt; ghi('drained', 'hang doi da can (:wait, :active, :prioritized = 0)'));

  worker = new Worker(
    QUEUE_NAME,
    async (job) =&gt; {
      if (job.name === 'generate-lab-cert') {
        await job.updateProgress({ step: 'fetch-booking', pct: 30 });
        await sleep(60);
        await job.updateProgress({ step: 'render-pdf', pct: 80 });
        await sleep(60);
        await job.updateProgress({ step: 'done', pct: 100 });
        return { certKey: &#96;certs/&#36;{job.data.bookingId}.pdf&#96; };
      }
      if (job.name === 'notify-sms-otp') {
        throw new Error('SMS_PROVIDER_401: sai API key (loi vinh vien)');
      }
    },
    { connection: blockingConn, prefix: PREFIX, concurrency: 2 },
  );
  await worker.waitUntilReady();

  <span class="tok-comment">// 1) Job thanh cong + cho ket qua xuyen tien trinh bang waitUntilFinished()</span>
  const certJob = await queue.add('generate-lab-cert', { bookingId: 'BK-950' });
  const certResult = await certJob.waitUntilFinished(queueEvents, 5000);
  console.log('&#92;nwaitUntilFinished(certJob) tra ve:', JSON.stringify(certResult));

  <span class="tok-comment">// 2) Job tre 180ms roi that bai ngay o lan dau (attempts: 1)</span>
  const smsJob = await queue.add(
    'notify-sms-otp',
    { bookingId: 'BK-951' },
    { delay: 180, attempts: 1 },
  );
  try {
    await smsJob.waitUntilFinished(queueEvents, 5000);
  } catch (err) {
    console.log('waitUntilFinished(smsJob) nem loi dung ky vong:', err.message);
  }

  await sleep(100);

  <span class="tok-comment">// 3) Soi truc tiep Redis Stream &lt;prefix&gt;:&lt;queue&gt;:events</span>
  const streamKey = &#96;&#36;{PREFIX}:&#36;{QUEUE_NAME}:events&#96;;
  const streamLen = await redis.xlen(streamKey);
  const recent = await redis.xrevrange(streamKey, '+', '-', 'COUNT', 8);

  console.log(&#96;&#92;n=== SOI REDIS STREAM &#36;{streamKey} ===&#96;);
  console.log(&#96;  TYPE = &#36;{await redis.type(streamKey)} | XLEN = &#36;{streamLen} muc&#96;);
  console.log('  8 muc moi nhat (XREVRANGE ... COUNT 8):');
  for (const [entryId, kv] of recent) {
    const obj = {};
    for (let i = 0; i &lt; kv.length; i += 2) obj[kv[i]] = kv[i + 1];
    console.log(&#96;    &#36;{entryId} -&gt; &#36;{JSON.stringify(obj)}&#96;);
  }
  console.log(&#96;&#92;nTong su kien QueueEvents da nhan: &#36;{timeline.length}&#96;);
} finally {
  if (worker) await worker.close();
  if (queueEvents) await queueEvents.close();
  if (queue) await queue.close();
  redis.disconnect();
  await r.tat();
}</code></pre>

<p>Kết quả chạy thật lệnh <code>node chay/job-1-1-vong-doi/03-queue-events-va-stream.mjs</code> (một lần chạy trên máy soạn macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6):</p>

<div class="out">[+   5ms] QueueEvents.added              job#1 name=generate-lab-cert
[+   6ms] QueueEvents.waiting            job#1 prev=-
[+   7ms] QueueEvents.active             job#1 prev=waiting
[+   7ms] QueueEvents.progress           job#1 data={"step":"fetch-booking","pct":30}
[+  71ms] QueueEvents.progress           job#1 data={"step":"render-pdf","pct":80}
[+ 139ms] QueueEvents.progress           job#1 data={"step":"done","pct":100}
[+ 141ms] QueueEvents.completed          job#1 prev=active return={"certKey":"certs/BK-950.pdf"}
[+ 141ms] QueueEvents.drained            hang doi da can (:wait, :active, :prioritized = 0)

waitUntilFinished(certJob) tra ve: {"certKey":"certs/BK-950.pdf"}
[+ 142ms] QueueEvents.added              job#2 name=notify-sms-otp
[+ 142ms] QueueEvents.delayed            job#2 runAt=1796158635951
[+ 356ms] QueueEvents.waiting            job#2 prev=delayed
[+ 356ms] QueueEvents.active             job#2 prev=waiting
[+ 358ms] QueueEvents.failed             job#2 prev=active reason=SMS_PROVIDER_401: sai API key (loi vinh vien)
[+ 359ms] QueueEvents.retries-exhausted  job#2 attemptsMade=1
[+ 359ms] QueueEvents.drained            hang doi da can (:wait, :active, :prioritized = 0)
waitUntilFinished(smsJob) nem loi dung ky vong: SMS_PROVIDER_401: sai API key (loi vinh vien)

=== SOI REDIS STREAM labflow:lf-events:events ===
  TYPE = stream | XLEN = 15 muc
  8 muc moi nhat (XREVRANGE ... COUNT 8):
    1796158635988-2 -&gt; {"event":"drained"}
    1796158635988-1 -&gt; {"event":"retries-exhausted","jobId":"2","attemptsMade":"1"}
    1796158635988-0 -&gt; {"event":"failed","jobId":"2","failedReason":"SMS_PROVIDER_401: sai API key (loi vinh vien)","prev":"active"}
    1796158635986-1 -&gt; {"event":"active","jobId":"2","prev":"waiting"}
    1796158635986-0 -&gt; {"event":"waiting","jobId":"2","prev":"delayed"}
    1796158635771-1 -&gt; {"event":"delayed","jobId":"2","delay":"1796158635951"}
    1796158635771-0 -&gt; {"event":"added","jobId":"2","name":"notify-sms-otp"}
    1796158635770-1 -&gt; {"event":"drained"}

Tong su kien QueueEvents da nhan: 15</div>

<p>Nhìn phần Stream thô ở cuối output: mỗi lần gọi callback của <code>QueueEvents</code> khớp 1–1 với một dòng trong Redis Stream mang đủ <code>event</code>, <code>jobId</code> và <code>prev</code> (trạng thái trước đó)! Để ý thêm dấu vết hoàn chỉnh của <code>job#2</code>: <code>added</code> → <code>delayed</code> → <code>waiting (prev=delayed)</code> → <code>active (prev=waiting)</code> → <code>failed (prev=active)</code> → <code>retries-exhausted</code> → <code>drained</code>. Lưu ý một chi tiết tinh tế của sự kiện <code>drained</code>: với <code>QueueEvents</code> (trên Stream <code>:events</code>), <code>drained</code> chỉ bắn ra khi job đang chạy cuối cùng kết thúc và cả ba ngăn <code>:wait</code>, <code>:active</code> lẫn <code>:prioritized</code> đều trống (để ý nó bắn lúc <code>+141ms</code> ngay sau khi <code>job#1</code> hoàn thành chứ không phải lúc <code>+7ms</code> khi <code>:wait</code> vừa rỗng) — dù vẫn có thể còn job hẹn giờ nằm trong <code>:delayed</code> hoặc job cha chờ con ở <code>:waiting-children</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gọi <code>job.waitUntilFinished(queueEvents)</code> bên trong route HTTP cho việc chậm (hoặc tạo <code>new QueueEvents()</code> trong mỗi request).</strong> Có tới hai thảm hoạ ẩn trong một dòng mã tưởng vô hại này: (1) Giữ request HTTP treo chờ <code>waitUntilFinished()</code> cho một việc tốn 15 giây hay 2 phút là tự đánh mất toàn bộ lợi ích của hàng đợi — trên <code>cuongthai.com</code>, Cloudflare cắt thẳng mọi request quá ~100–125 giây bằng lỗi 524, và người dùng bực bội bấm tải lại liên tục (thay vào đó hãy trả <code>202 Accepted</code> rồi hỏi lại hoặc dùng SSE — xem <a href="/courses/api-design/learn?lessonSlug=api-10-1-hang-doi">API Design — Bài 10.1</a>). (2) Khởi tạo <code>new QueueEvents()</code> ngay bên trong hàm xử lý route sẽ mở thêm một kết nối TCP chặn mới tới Redis cho <em>mỗi request HTTP</em>, làm cạn trần kết nối Redis chỉ trong vài phút. Luôn dùng <strong>duy nhất một</strong> đối tượng <code>QueueEvents</code> dùng chung cho mỗi hàng đợi trên mỗi dịch vụ, và chỉ dùng <code>waitUntilFinished()</code> cho tác vụ RPC siêu nhanh dưới 1 giây hoặc trong bài kiểm thử tự động.</p></div>

<h3>5. Sự cố thật, góc nhìn kẻ xấu và tình huống "nếu… thì sao"</h3>
<p>Hiểu rõ vòng đời job không phải lý thuyết để thuộc lòng — bỏ qua việc theo dõi trạng thái gây ra sự cố mất dữ liệu và lỗ hổng bảo mật thật:</p>
<ul>
  <li><strong>Sự cố thật #1 — Phát hành app desktop trên cuongthai.com (19–20/08/2026):</strong> Nhiều phiên làm việc cùng kích hoạt phát hành mà không kiểm trạng thái thật; số phiên bản bị tăng tới 11 lần trong 4,5 giờ, nhiều bản tăng số xong rồi <em>không bao giờ được phát hành</em> (ai cũng tưởng đã xong), còn một phiên bản lại bị dựng chồng hai lượt. Y hệt lỗi rất hay gặp ở backend Express khi trả ngay thông báo "Đã gửi email!" ngay sau <code>await queue.add()</code>: <code>add()</code> chỉ chứng minh job mới vào tới <code>waiting</code>, <strong>không bao giờ</strong> đồng nghĩa job đã tới <code>completed</code>.</li>
  <li><strong>Sự cố thật #2 — Sự cố cơ sở dữ liệu GitLab.com (31/01/2017, theo postmortem chính thức ngày 10/02/2017):</strong> Khi đội vận hành cần khôi phục sau sự cố xoá nhầm dữ liệu, họ phát hiện tác vụ sao lưu định kỳ <code>pg_dump</code> đã hỏng âm thầm vì lệch phiên bản — còn email báo lỗi thì bị từ chối bởi chính sách DMARC. Bài học cho BullMQ: một job chuyển sang <code>:failed</code> hoàn toàn vô nghĩa nếu không có bộ giám sát nghe <code>failed</code> / <code>retries-exhausted</code> hoặc cảnh báo khi <code>getFailedCount()</code> vượt 0!</li>
</ul>

<p><strong>Góc nhìn kẻ xấu — Mã job tự tăng và Redis phơi ra ngoài:</strong></p>
<ul>
  <li><strong>Khai thác IDOR (Insecure Direct Object Reference — truy cập trực tiếp đối tượng không kiểm quyền) qua mã job tự tăng (<code>1, 2, 3…</code>):</strong> Như bạn vừa thấy ở Demo 1, mã job mặc định của BullMQ lấy từ bộ đếm tự tăng (<code>STRING :id</code>). Nếu API mở thẳng endpoint <code>GET /api/jobs/:jobId</code> trả về <code>job.getState()</code>, <code>job.returnvalue</code> và <code>job.failedReason</code> mà không kiểm ai là chủ sở hữu, kẻ xấu chỉ việc chạy vòng lặp <code>/api/jobs/1</code>, <code>/api/jobs/2</code>, <code>/api/jobs/3</code> để gom sạch đường dẫn file chứng chỉ, địa chỉ email của sinh viên khác, hoặc đọc luôn dấu vết lỗi (<code>stacktrace</code>) lộ cấu trúc nội bộ!</li>
  <li><strong>Sửa lén Redis và làm tràn ZSET gây từ chối dịch vụ (DoS):</strong> Nếu cổng Redis không tách mạng nội bộ và thiếu <code>--requirepass</code>, kẻ tấn công chạy <code>HGETALL</code> đọc trộm dữ liệu cá nhân trong các Hash, tự chèn ID giả vào <code>:wait</code>, hoặc bắn liên thanh vào một endpoint gọi <code>queue.add()</code> không đặt trần <code>removeOnComplete</code>/<code>removeOnFail</code> cho tới khi Redis đầy bộ nhớ báo lỗi <code>OOM</code> dưới chính sách <code>noeviction</code>.</li>
</ul>

<p>Cách phòng chuẩn: luôn kiểm tra trạng thái job thông qua tài nguyên nghiệp vụ đã xác thực quyền sở hữu (như <code>bookingId</code> khớp <code>req.user.id</code>) và tuyệt đối không trả nguyên văn <code>failedReason</code> hay <code>stacktrace</code> ra trình duyệt. <em>(Đoạn mã Express dưới đây chỉ để minh hoạ vì môi trường soạn không có PostgreSQL/Prisma; các lời gọi <code>getJobState</code>/<code>getJob</code> của BullMQ tương đương phần đã chạy thật ở Demo 1–2.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// Endpoint hoi trang thai AN TOAN: kiem quyen so huu truoc, an chi tiet loi noi bo</span>
app.get('/api/bookings/:bookingId/notification-status', requireAuth, async (req, res) =&gt; {
  const booking = await prisma.booking.findUnique({ where: { id: req.params.bookingId } });
  if (!booking || booking.userId !== req.user.id) {
    return res.status(404).json({ error: 'Booking not found' }); <span class="tok-comment">// chan do IDOR</span>
  }
  if (!booking.notifyJobId) {
    return res.json({ status: 'not_scheduled' });
  }

  const state = await notifyQueue.getJobState(booking.notifyJobId);
  <span class="tok-comment">// Neu Redis da don bot job completed cu, quay ve su that trong PostgreSQL thay vi tra 404</span>
  if (state === 'unknown') {
    return res.json({ status: booking.notificationStatus ?? 'archived' });
  }
  const job = await notifyQueue.getJob(booking.notifyJobId);
  return res.json({
    status: state, <span class="tok-comment">// waiting | delayed | prioritized | active | completed | failed</span>
    progress: job?.progress ?? 0,
    <span class="tok-comment">// KHONG bao gio gui job.failedReason hay job.stacktrace tho ra client</span>
    userMessage: state === 'failed' ? 'Thong bao dang bi tre — he thong da ghi nhan xu ly.' : null,
  });
});</code></pre>

<p><strong>Ba tình huống "nếu… thì sao?" để kiểm tra độ hiểu bài:</strong></p>
<ol>
  <li><strong>Nếu tiến trình Worker bị giết đột ngột (<code>SIGKILL</code> hoặc OOM <code>Exited 137</code>) đúng lúc job đang <code>active</code> thì sao?</strong> Mã job vẫn nằm trong <code>:active</code> cho tới khi <code>PTTL</code> của khoá <code>:&lt;id&gt;:lock</code> tụt về 0 (mặc định 30 giây). Lúc đó bộ quét job treo của Worker khác phát hiện job ở <code>:active</code> nhưng mất lock sẽ kéo nó về lại <code>:wait</code> (hoặc đẩy sang <code>:failed</code> nếu vượt <code>maxStalledCount</code>) — xem giải phẫu chi tiết ở <a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Bài 2.3</a>.</li>
  <li><strong>Nếu bạn gọi <code>queue.pause()</code> lúc đang chạy migration cơ sở dữ liệu thì sao?</strong> Các job đang <code>active</code> vẫn chạy tiếp cho xong gọn; các job đang <code>waiting</code> nằm yên trong <code>:paused</code>; các lệnh <code>queue.add()</code> chạy ngay thông thường (không <code>delay</code>, <code>priority: 0</code>) cũng vào <code>:paused</code>, còn job mới có <code>delay</code> hoặc <code>priority</code> vẫn vào <code>:delayed</code> hoặc <code>:prioritized</code> — nhưng tất cả đều được giữ lại không thực thi (nhờ cờ <code>paused = 1</code> trong <code>:meta</code> khiến Worker ngừng bốc) cho tới khi bạn gọi <code>queue.resume()</code>.</li>
  <li><strong>Nếu Producer đặt <code>prefix: 'labflow'</code> nhưng dịch vụ chạy <code>QueueEvents</code> quên truyền <code>prefix</code> thì sao?</strong> <code>QueueEvents</code> sẽ âm thầm nghe trên <code>bull:lf-events:events</code> trong khi Producer lại ghi vào <code>labflow:lf-events:events</code>. Không hề có lỗi nào văng ra — chỉ thấy im re không nhận được sự kiện nào! Luôn gom <code>prefix</code> về một tệp cấu hình dùng chung duy nhất.</li>
</ol>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Tách trạng thái thực thi (Redis) khỏi trạng thái nghiệp vụ (PostgreSQL):</strong> Redis giữ trạng thái thực thi ngắn hạn (<code>waiting</code>, <code>active</code>, <code>progress</code>, lịch sử <code>completed</code>/<code>failed</code> có giới hạn). PostgreSQL giữ sự thật nghiệp vụ lâu dài (<code>bookings.emailSentAt</code>, <code>invoices.status</code>). Nhờ vậy, khi Redis dọn job cũ sau 24 giờ, lịch sử đơn hàng của người dùng vẫn nguyên vẹn.</li>
  <li><strong>Giám sát song song độ dài hàng đợi và độ trễ từng chặng:</strong> Xuất <code>queue.getJobCounts()</code> (hoặc dùng ngay <code>queue.exportPrometheusMetrics()</code> tích hợp sẵn trong BullMQ 5!) và đo hai độ trễ tách biệt: <strong>thời gian chờ trong hàng</strong> (<code>processedOn - timestamp</code>) và <strong>thời gian xử lý thực</strong> (<code>finishedOn - processedOn</code>). Thời gian chờ tăng vọt ⇒ cần thêm Worker; thời gian xử lý tăng vọt ⇒ API bên ngoài hoặc câu truy vấn DB đang chậm.</li>
  <li><strong>Đặt trần lưu giữ cho mọi hàng đợi:</strong> Không bao giờ để trống trần <code>removeOnComplete</code> / <code>removeOnFail</code> trên hàng đợi lưu lượng cao, và giới hạn hợp lý <code>streams.events.maxLen</code> để Stream <code>:events</code> không phình RAM âm thầm.</li>
  <li><strong>Quy trình xử lý sự cố (runbook) chuẩn cho job chết:</strong> Khi nhận cảnh báo <code>retries-exhausted</code>, kỹ sư trực mở <code>job.data</code>, <code>job.failedReason</code>, <code>job.stacktrace</code> và <code>queue.getJobLogs(jobId)</code> (tuyệt đối không chạy <code>KEYS *</code>), sửa lỗi gốc, review câu hỏi bắt buộc <em>"job này chạy lại lần hai có gây gửi trùng / trừ tiền trùng không?"</em> rồi mới bấm <code>job.retry()</code>.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / OJT] "Em hãy mô tả chuyện gì xảy ra bên trong Redis từ lúc gọi <code>queue.add()</code> tới khi job chạy xong."</strong><br>
    <em>Trả lời mẫu:</em> <code>queue.add()</code> chạy một kịch bản Lua nguyên tử tạo một Redis Hash (<code>&lt;prefix&gt;:&lt;queue&gt;:&lt;id&gt;</code>) và đẩy ID job vào <code>:wait</code> (LIST) — hoặc <code>:delayed</code>/<code>:prioritized</code> (ZSET) nếu hẹn giờ/ưu tiên. Worker dùng Lua chuyển nguyên tử ID sang <code>:active</code> (LIST) và tạo khoá tạm <code>:&lt;id&gt;:lock</code> (STRING có TTL). Khi hàm xử lý trả về kết quả, BullMQ xoá lock, ghi <code>returnvalue</code> và <code>finishedOn</code> vào Hash, chuyển ID sang <code>:completed</code> (ZSET) và ghi sự kiện vào Stream <code>:events</code>.<br>
    <em>Câu hỏi đào sâu "vì sao":</em> "Vì sao BullMQ không nhét thẳng cả chuỗi JSON payload vào List <code>:wait</code>?" → Chỉ lưu ID trong List/ZSET giúp đổi trạng thái trong O(1)/O(log N) mà không phải chép đi chép lại chuỗi JSON lớn, đồng thời giữ duy nhất một bản ghi Hash làm nguồn dữ liệu gốc.<br>
    <em>Lỗi hay gặp:</em> Trả lời rằng BullMQ dùng Redis Pub/Sub để giao việc cho Worker, hoặc tưởng BullMQ là một tiến trình server riêng phải cài thêm bên cạnh Redis.</li>
  <li><strong>[Fresher / 1–2 năm] "Frontend React cứ hỏi <code>GET /jobs/:id</code> và nhận về <code>unknown</code> dù Worker đã chạy thành công. Nguyên nhân gì và em sửa thế nào?"</strong><br>
    <em>Trả lời mẫu:</em> Rất có thể job được cấu hình <code>removeOnComplete: true</code> (hoặc trần <code>count</code>/<code>age</code> quá nhỏ), nên BullMQ xoá Hash và gỡ ID khỏi <code>:completed</code> ngay khi xong; lúc đó <code>queue.getJobState(id)</code> trả <code>'unknown'</code>. Cách sửa là đặt trần lưu giữ có giới hạn (ví dụ <code>removeOnComplete: { age: 3600, count: 1000 }</code>) kết hợp lưu trạng thái nghiệp vụ bền vững trong PostgreSQL làm nguồn đối chiếu dự phòng.<br>
    <em>Câu hỏi đào sâu "vì sao":</em> "Sao không tắt hẳn <code>removeOnComplete</code> để giữ mãi cho tiện?" → Giữ vô hạn sẽ làm Hash và ZSET <code>:completed</code> phình mãi tới khi chạm trần <code>maxmemory</code> và Redis báo lỗi <code>OOM</code> dưới <code>noeviction</code>.<br>
    <em>Lỗi hay gặp:</em> Đổ lỗi do trễ mạng Redis hoặc bảo frontend cứ retry tiếp khi gặp 404.</li>
  <li><strong>[Mid / 2–3 năm] "API Express cần đẩy tiến độ job theo thời gian thực qua SSE cho người dùng. Nên dùng <code>worker.on('progress')</code> hay <code>QueueEvents</code>?"</strong><br>
    <em>Trả lời mẫu:</em> Bắt buộc dùng <code>QueueEvents</code> (một đối tượng dùng chung cho mỗi hàng đợi với <code>maxRetriesPerRequest: null</code>). <code>worker.on('progress')</code> chỉ bắn trong nội bộ đúng tiến trình Worker đang chạy job đó, còn máy chủ API không nên chạy chung Worker và Worker thường chạy thành nhiều container song song. <code>QueueEvents</code> đọc chung từ Redis Stream <code>:events</code> nên mọi tiến trình đều nghe được.<br>
    <em>Câu hỏi đào sâu "vì sao":</em> "Tại sao BullMQ chọn Redis Stream cho <code>QueueEvents</code> thay vì Redis Pub/Sub?" → Pub/Sub là kiểu bắn-rồi-quên (mất sạch sự kiện nếu kết nối chập chờn), còn Stream lưu một nhật ký có trần (<code>maxLen</code>) gắn mã thứ tự thời gian rõ ràng.<br>
    <em>Lỗi hay gặp:</em> Nhét luôn <code>new Worker()</code> vào tiến trình Express API hoặc tạo mới <code>new QueueEvents()</code> bên trong từng request SSE gây rò rỉ kết nối Redis.</li>
  <li><strong>[Senior / 3+ năm] "BullMQ đảm bảo thứ tự FIFO thế nào khi 500 job <code>delayed</code> cùng đến hạn trong đúng 1 mili-giây, và anh sẽ soi 100.000 job bị kẹt trên Redis production bằng cách nào?"</strong><br>
    <em>Trả lời mẫu:</em> BullMQ mã hoá score trong ZSET <code>:delayed</code> theo công thức <code>targetTimestampMs * 4096 + counter</code> (12 bit thấp làm bộ đếm phân thứ tự tới 4.096 job/ms), nhờ đó <code>ZRANGEBYSCORE</code> lấy ra đúng thứ tự nạp. Để soi Redis production 100.000 khoá an toàn, tuyệt đối không dùng <code>KEYS *</code>; hãy dùng hàm phân trang của BullMQ (<code>getJobCounts()</code>, <code>getJobs(['failed'], 0, 50)</code>) hoặc <code>SCAN</code> từng đợt nhỏ, và ưu tiên chạy chẩn đoán trên bản sao replica nếu có.<br>
    <em>Câu hỏi đào sâu "vì sao":</em> "Điều gì xảy ra với các job đang <code>active</code> nếu lệnh <code>KEYS *</code> làm Redis đứng hình 40 giây?" → Toàn bộ Worker không gia hạn kịp <code>:&lt;id&gt;:lock</code> (mặc định <code>lockDuration</code> 30 giây), khoá đồng loạt hết hạn khiến hàng loạt job bị đánh dấu treo (stalled) và chạy lại lần hai — gây thực thi trùng!<br>
    <em>Lỗi hay gặp:</em> Tưởng score của <code>:delayed</code> là timestamp Unix thường hoặc đề xuất chạy <code>KEYS bull:* | xargs redis-cli del</code> trên máy thật.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/job-1-1-vong-doi/01-soi-vong-doi-redis.mjs</code> và đối chiếu đủ 5 mốc: kiểm tra <code>PTTL</code> xấp xỉ <code>10000 ms</code> ở MỐC 2 rồi về <code>-2</code> ở MỐC 3, và tự bấm máy tính kiểm chứng <code>Math.floor(delayedScore / 4096) - processedOn &gt;= 350</code> (xấp xỉ <code>350 ms</code> cộng vài mili-giây hàm xử lý chạy trước khi ném lỗi) ở MỐC 4.</li>
    <li>Nhân bản <code>01-soi-vong-doi-redis.mjs</code> rồi đổi <code>sync-door-pin</code> sang <code>attempts: 3</code> với <code>backoff: { type: 'exponential', delay: 200 }</code>; tạo thêm một Promise mới bắt nhánh <code>if (job.attemptsMade === 2)</code> trong <code>worker.on('failed')</code> để dừng lại gọi <code>await soiRedis(...)</code> ngay sau lần hỏng 2 (tương tự MỐC 4), từ đó in mốc thời gian giải mã từ <code>:delayed</code> sau lần hỏng 1 và lần hỏng 2 để thấy khoảng chờ nhân đôi thật sự.</li>
    <li>Chạy <code>node chay/job-1-1-vong-doi/02-du-7-trang-thai-va-pause.mjs</code>, đối chiếu dòng <code>getJobCounts()</code> và <code>getJobState(jWait)</code> trước và sau <code>queue.pause()</code>, rồi sửa <code>removeOnComplete: true</code> của <code>job-ephemeral</code> thành <code>removeOnComplete: { count: 10 }</code> (chú ý dòng 73 đã chờ <code>['unknown', 'completed'].includes(...)</code> nên script thoát gọn không bị treo timeout; nếu bản bạn tự viết vẫn kiểm <code>!== 'unknown'</code> thì nhớ đổi thành <code>!== 'completed'</code>) — xác nhận trạng thái của nó đổi từ <code>unknown</code> sang <code>completed</code>.</li>
    <li>Chạy <code>node chay/job-1-1-vong-doi/03-queue-events-va-stream.mjs</code>, thêm một bước <code>updateProgress</code> trung gian ở mức <code>pct: 55</code> trong <code>generate-lab-cert</code> và tăng <code>'COUNT', 8</code> lên <code>'COUNT', 16</code> ở lệnh <code>redis.xrevrange(...)</code>, rồi xác nhận sự kiện <code>progress</code> mới xuất hiện đồng thời trên log <code>QueueEvents</code> lẫn trong <code>XREVRANGE labflow:lf-events:events</code> (tăng <code>XLEN</code> từ 15 lên 16).</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả 3 script đều chạy xong và thoát gọn với mã thoát <code>0</code> (không còn tiến trình <code>redis-server</code> treo nền), bạn giải thích trôi chảy vì sao <code>job#3</code> trả <code>unknown</code> so với <code>completed</code>, và bản sửa Demo 3 in ra đúng <code>XLEN = 16</code> trên Redis Stream.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">JobState (trạng thái job)</span><span class="v">7 trạng thái chính thức của BullMQ 5: <code>waiting</code>, <code>delayed</code>, <code>prioritized</code>, <code>waiting-children</code>, <code>active</code>, <code>completed</code> và <code>failed</code>.</span></div>
  <div class="kv"><span class="k">Atomic Lua script (kịch bản Lua nguyên tử)</span><span class="v">Đoạn mã chạy trọn một nhịp đơn luồng trên Redis để chuyển ID job giữa các trạng thái mà không bị tranh chấp hay trùng lặp.</span></div>
  <div class="kv"><span class="k">Job Hash (bảng băm hồ sơ job :&lt;id&gt;)</span><span class="v">Khoá Redis kiểu Hash chứa payload, tuỳ chọn, mốc thời gian, bộ đếm rút gọn (<code>ats</code>/<code>atm</code>), <code>returnvalue</code> và <code>failedReason</code>.</span></div>
  <div class="kv"><span class="k">Lock key (khoá giữ chỗ :&lt;id&gt;:lock)</span><span class="v">Khoá String tạm thời có hạn sống mili-giây (<code>PTTL</code>) chứng minh một Worker đang sống sở hữu job ở trạng thái <code>active</code>.</span></div>
  <div class="kv"><span class="k">waiting-children (chờ job con)</span><span class="v">Trạng thái của job cha trong cây <code>FlowProducer</code> đang chờ tới khi tập <code>:dependencies</code> (SET) rỗng hoàn toàn.</span></div>
  <div class="kv"><span class="k">QueueEvents (bộ nghe sự kiện hàng đợi)</span><span class="v">Lớp của BullMQ dùng kết nối chặn riêng để đọc sự kiện vòng đời toàn cục từ Redis Stream <code>:events</code> xuyên nhiều tiến trình.</span></div>
  <div class="kv"><span class="k">waitUntilFinished() (chờ job hoàn tất)</span><span class="v">Phương thức trên <code>Job</code> trả về <code>returnvalue</code> hoặc ném <code>failedReason</code> thông qua một đối tượng <code>QueueEvents</code> dùng chung.</span></div>
  <div class="kv"><span class="k">unknown state (trạng thái không rõ)</span><span class="v">Giá trị <code>queue.getJobState(id)</code> trả về khi job chưa từng tồn tại hoặc đã bị dọn sạch bởi <code>removeOnComplete</code>/<code>removeOnFail</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Một job BullMQ 5 đi qua <strong>7 trạng thái chính thức</strong> (<code>waiting</code>, <code>delayed</code>, <code>prioritized</code>, <code>waiting-children</code>, <code>active</code>, <code>completed</code>, <code>failed</code>), cộng thêm <code>paused</code> khi tạm dừng hàng đợi và <code>unknown</code> sau khi bị xoá.</li>
  <li>Các List (<code>:wait</code>, <code>:paused</code>, <code>:active</code>) và Sorted Set (<code>:delayed</code>, <code>:prioritized</code>, <code>:waiting-children</code>, <code>:completed</code>, <code>:failed</code>) trong Redis <strong>chỉ lưu ID job</strong>, còn toàn bộ trường dữ liệu nằm trong <code>HASH :&lt;id&gt;</code> và quyền sở hữu khi chạy nằm ở <code>STRING :&lt;id&gt;:lock</code>.</li>
  <li>Mọi bước chuyển trạng thái đều chạy bằng <strong>kịch bản Lua nguyên tử</strong>; job lỗi mà còn lượt thử sẽ nảy <code>active → delayed</code> (với score dịch bit <code>timestamp * 4096 + counter</code>) và chỉ vào <code>:failed</code> khi đã cạn lượt.</li>
  <li><code>removeOnComplete: true</code> xoá ngay Hash job khiến <code>getJobState()</code> trả về <code>unknown</code> — luôn kết hợp giới hạn dọn có trần trong Redis với trạng thái nghiệp vụ lâu dài trong PostgreSQL.</li>
  <li>Dùng <strong><code>QueueEvents</code></strong> (đọc Redis Stream <code>:events</code>) để theo dõi vòng đời xuyên tiến trình, không đặt <code>worker.on()</code> trong máy chủ API và tuyệt đối không chạy <code>KEYS *</code> trên Redis production.</li>
  <li>Sang bài kế tiếp <a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">Bài 1.2 — Worker và số việc song song</a>, ta đi sâu vào cỗ máy rút việc khỏi <code>:wait</code>: đo <code>concurrency</code>, chạy nhiều tiến trình, sandboxed processor và tắt êm (graceful shutdown).</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ (docs.bullmq.io)</span><span class="lc-sub">Tra cứu chuẩn về vòng đời job, QueueEvents, FlowProducer và các hàm đọc trạng thái của Queue.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn BullMQ (taskforcesh/bullmq trên GitHub)</span><span class="lc-sub">Đọc thẳng các kịch bản Lua (<code>moveToFinished</code>, <code>getDelayedScore</code>) và định nghĩa kiểu TypeScript của từng trạng thái.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis (redis.io/docs)</span><span class="lc-sub">Tham chiếu các kiểu List, Sorted Set, Hash, Stream (<code>XADD</code>/<code>XREVRANGE</code>), <code>PTTL</code> và lệnh quét an toàn <code>SCAN</code>.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Postmortem sự cố cơ sở dữ liệu GitLab.com (31/01/2017)</span><span class="lc-sub">Báo cáo sự cố chính thức cho thấy hậu quả khi tác vụ chạy nền thất bại âm thầm mà hệ thống cảnh báo không hoạt động.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.2 — Workers and concurrency|||1.2 — Worker và số việc song song",
      slug: "job-1-2-worker",
      type: "LESSON",
      isFreePreview: true,
      description: "Đi sâu vào kiến trúc bên trong BullMQ Worker: đo concurrency và nút cổ chai pool, mở rộng bằng nhiều tiến trình OS, tách việc nặng CPU bằng sandboxed processor, và quy trình tắt êm chuẩn production.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.2 · BullMQ fundamentals</span>
<h2>Inside a BullMQ Worker: concurrency, multi-process scaling, sandboxed processors, and rock-solid graceful shutdown</h2>
<p class="lead">In <a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">Lesson 1.1</a> you saw a job travel through Redis states; now we open the engine that actually pulls and runs it: the <code>Worker</code>. You will inspect how a single BullMQ 5 Worker manages two Redis connections and an internal <code>mainLoop</code>, prove why raising <code>concurrency</code> stalls behind a small database pool, scale CPU-heavy work across real OS processes and BullMQ's built-in <strong>sandboxed processor</strong> (<code>ChildPool</code> with <code>worker_threads</code> vs <code>child_process</code>), and build a production-grade graceful shutdown with double-signal protection and cooperative <code>AbortSignal</code> cancellation.</p>

<div class="callout ok"><p>↪ Covered in <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-5-worker-chet-va-van-hanh">Node.js — Lesson 13.5: When a worker dies (stalled jobs, deploys, and cleanup)</a> and <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">Lesson 13.2: BullMQ basics</a>: basic stalled-job recovery after <code>SIGKILL</code>, why blocking the event loop breaks lock renewal, a minimal <code>SIGTERM</code> handler with <code>worker.close()</code>, <code>removeOnComplete</code> retention, and the introductory I/O vs CPU <code>concurrency</code> contrast. We will not repeat those basics here — instead, this lesson goes deep into Worker internals, downstream pool bottlenecks, runtime concurrency tuning, multi-process OS benchmarks, BullMQ's <code>ChildPool</code> sandboxed processors, and full production graceful-shutdown engineering.</p></div>

<h3>1. Inside a BullMQ Worker: two Redis connections, mainLoop, and how concurrency really works</h3>
<p>Think of a restaurant kitchen during lunch rush. A <strong>Worker process</strong> is one chef standing at a station, and <strong><code>concurrency</code></strong> is how many burners that single chef handles at the same time. If the dishes are soups that spend most of their time simmering unattended (<strong>I/O-bound work</strong> — waiting on PostgreSQL queries, Cloudflare R2 uploads, or an SMTP email server), one chef can easily watch 10 burners at once and multiply throughput. If the dish requires chopping vegetables continuously with a knife (<strong>CPU-bound work</strong> — resizing images, hashing passwords, generating large PDFs), giving one chef 10 cutting boards does nothing because the chef still has only one pair of hands — Node.js's single JavaScript event loop.</p>
<p>Under the hood of <code>bullmq@5.81.6</code> (verified directly in <code>classes/worker.js</code>), instantiating <code>new Worker(queueName, processor, opts)</code> creates far more than a simple <code>setInterval</code> loop. Four coordinated layers work together inside every Worker instance:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 4 · Execution Surface</span><span class="lz-v">Runs either an in-process async handler <code>async (job, token, signal)</code> on the Worker's own event loop, or a <strong>Sandboxed Processor</strong> backed by <code>ChildPool</code> (separate <code>child_process</code> or <code>worker_threads</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · LockManager &amp; Stalled Checker</span><span class="lz-v">Tracks every active job ID + lock token and renews Redis locks every <code>lockRenewTime</code> (default <code>lockDuration / 2</code> = 15,000 ms). A separate timer runs <code>moveStalledJobsToWait()</code> every <code>stalledInterval</code> (default 30,000 ms; see <a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Lesson 2.3</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · mainLoop &amp; AsyncFifoQueue</span><span class="lz-v">Maintains up to <code>worker._concurrency</code> (default <code>1</code>) in-flight slots using an internal asynchronous FIFO queue (<code>AsyncFifoQueue</code>). As soon as one job completes or fails, the atomic Lua finish script can immediately fetch the next job in the same Redis round-trip when slots are available.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 1 · Dual Redis Connections</span><span class="lz-v">Every Worker opens <strong>two</strong> Redis connections: a regular <code>connection</code> for Lua scripts (<code>moveToActive</code>, <code>extendLocks</code>, <code>moveToCompleted</code>) and a dedicated <code>blockingConnection</code> that waits via <code>BZPOPMIN</code> on the <code>ZSET :marker</code> key (from Lesson 1.1) as a wake-up bell — up to <code>drainDelay</code> seconds (default <code>5</code>) when the queue is empty and no delayed jobs exist (the <code>maximumBlockTimeout = 10</code> second cap only applies when waiting for the next <code>delayed</code> job to become due) — before calling <code>moveToActive</code> to pull jobs from <code>:wait</code>/<code>:prioritized</code>. Notice the <strong>two separate reasons</strong> behind this setup: (1) BullMQ opens <strong>2 connections</strong> because <code>BZPOPMIN</code> occupies the <code>blockingConnection</code> socket exclusively, so regular Lua commands need the second connection; (2) <code>maxRetriesPerRequest: null</code> is mandatory because <code>ioredis</code>'s default limit (<code>20</code>) counts TCP reconnection attempts during a Redis outage before flushing queued commands with <code>MaxRetriesPerRequestError</code> (a healthy blocking <code>BZPOPMIN</code> does not trigger retries) — setting <code>null</code> lets the Worker wait indefinitely until Redis recovers.</span></div>
</div>

<p>Three practical details in <code>bullmq@5.81.6</code> are often missed by developers who only skim the quickstart:</p>
<ul>
  <li><strong>Named Workers (<code>opts.name</code>):</strong> Passing <code>name: 'labflow-io-c4'</code> (or <code>&#96;&#36;{os.hostname()}-&#36;{process.pid}&#96;</code> in production) stamps the Worker's name into the job's Redis Hash field <code>pb</code> (<code>job.processedBy</code>) and appends <code>:w:&lt;name&gt;</code> to the Redis client name. During an incident, you can immediately tell which container handled a failing job.</li>
  <li><strong>Live concurrency adjustment (<code>worker.concurrency = N</code>):</strong> In <code>worker.js</code>, <code>concurrency</code> is a live getter/setter (requiring a finite number <code>&gt;= 1</code>). You can raise or lower a running Worker's concurrency dynamically (for example, throttling down during a database maintenance window) without restarting the process.</li>
  <li><strong>Always attach <code>worker.on('error', ...)</code> alongside <code>worker.on('failed', ...)</code>:</strong> They handle completely different failure scopes. <code>worker.on('failed', (job, err) =&gt; ...)</code> fires when an individual job's processor throws an error; <code>worker.on('error', (err) =&gt; ...)</code> catches Worker-level infrastructure errors — Redis disconnects, <code>could not renew lock</code> from <code>LockManager</code>, or errors inside <code>mainLoop</code>/<code>close()</code>. Leaving <code>'error'</code> unhandled drops infrastructure failures to raw <code>console.error</code> outside your structured logger/alerts (or crashes the process if a shared <code>ioredis</code> client emits an unhandled <code>'error'</code> event).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — cranking concurrency to 100 without checking downstream pools makes things worse, not faster.</strong> Suppose your <strong>LabFlow Notify</strong> Worker sets <code>concurrency: 100</code>, while your Prisma PostgreSQL pool allows only <code>connection_limit = 10</code> connections (or your email provider allows only 4 parallel SMTP connections). The Worker happily pulls 100 jobs into <code>active</code>, holds all 100 payloads and locks in RAM, and then 90 of those jobs sit idle waiting for a DB connection — triggering Prisma <code>P2024</code> pool-timeout errors or risking lock expiration if they wait too long! Always size <code>concurrency</code> using the ceiling: <code>min(downstream pool or quota ÷ worker processes, RAM budget ÷ peak RAM per job)</code>.</p></div>

<p><strong>Running the demos on your own machine (macOS / Windows / Linux):</strong> All measurements in this lesson were recorded on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — numbers on your laptop will differ by CPU speed and run). On Node 22 LTS, <code>.mjs</code> runs natively (if you convert scripts to <code>.ts</code> with erasable types, Node runs <code>.ts</code> natively from Node 22.18+ / 23.6+, while older Node 22 needs <code>--experimental-strip-types</code>). Inside this lesson's script runner, <code>batRedisTam</code> spins up a clean temporary Redis on ports <code>18634–18637</code> and shuts it down in <code>finally</code>. <strong>If you are following along on the web</strong> (without the internal <code>chay/</code> folder or <code>cong-cu/redis-tam.mjs</code>), copy each demo script (or both files for Demos 2, 3, and 4) into your own project folder, remove the <code>batRedisTam</code> import/call and <code>r.tat()</code>, point <code>connection</code> to your Docker <code>redis-queue</code> container from <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">Lesson 0.2</a> (<code>{ host: '127.0.0.1', port: 6380, password: 'dev_queue_secret', maxRetriesPerRequest: null }</code> — Demos 2 and 4 automatically forward <code>connection.password</code> via <code>REDIS_PASSWORD</code> to child processes so auth succeeds), and call <code>await queue.obliterate({ force: true })</code> before re-running against persistent AOF Redis so leftover jobs (such as the 3 waiting jobs in Demo 4 Scenario A) do not accumulate across runs.</p>

<p>Let us run <strong>Demo 1</strong> to measure three things on live Redis: (A) clean I/O scaling at <code>concurrency</code> 1, 4, and 12; (B) what happens to <code>concurrency: 12</code> when a downstream DB/SMTP pool is capped at 4 connections; and (C) changing <code>worker.concurrency</code> dynamically from 1 to 6 mid-flight:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-1-2-worker/01-do-concurrency-va-pool.mjs</span>
<span class="tok-comment">// Measure I/O concurrency (LabFlow Notify), downstream DB/SMTP pool cap (4 slots),</span>
<span class="tok-comment">// live worker.concurrency change, and job.processedBy (pb field in Redis).</span>
import { Queue, Worker, QueueEvents } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const timer = setTimeout(() =&gt; process.exit(1), 20000);
timer.unref();

<span class="tok-comment">// Simulate a PostgreSQL / SMTP connection pool capped at limit concurrent operations</span>
function createSemaphore(limit) {
  let inUse = 0;
  let peak = 0;
  const waiters = [];
  return {
    get peak() { return peak; },
    async run(fn) {
      if (inUse &gt;= limit) await new Promise((res) =&gt; waiters.push(res));
      inUse++;
      if (inUse &gt; peak) peak = inUse;
      try {
        return await fn();
      } finally {
        inUse--;
        const next = waiters.shift();
        if (next) next();
      }
    },
  };
}

async function runIOBench({ connection, queueName, concurrency, jobCount, ioMs, downstreamLimit }) {
  const queue = new Queue(queueName, { connection });
  const events = new QueueEvents(queueName, { connection });
  await events.waitUntilReady();

  const pool = downstreamLimit ? createSemaphore(downstreamLimit) : null;
  let activeNow = 0;
  let peakActive = 0;
  let doneCount = 0;
  let resolveAll;
  const allDone = new Promise((res) =&gt; { resolveAll = res; });

  const worker = new Worker(
    queueName,
    async (job) =&gt; {
      activeNow++;
      if (activeNow &gt; peakActive) peakActive = activeNow;
      try {
        if (pool) {
          await pool.run(() =&gt; sleep(ioMs));
        } else {
          await sleep(ioMs);
        }
        return { bookingId: job.data.bookingId, sent: true };
      } finally {
        activeNow--;
      }
    },
    { connection, concurrency, name: &#96;labflow-io-c&#36;{concurrency}&#96; },
  );

  worker.on('completed', () =&gt; {
    doneCount++;
    if (doneCount === jobCount) resolveAll();
  });
  worker.on('error', (err) =&gt; console.error(&#96;[worker &#36;{queueName}] LỖI:&#96;, err.message));

  await worker.waitUntilReady();

  const start = performance.now();
  await queue.addBulk(
    Array.from({ length: jobCount }, (_, i) =&gt; ({
      name: 'booking-confirm',
      data: { bookingId: &#96;BK-&#36;{i + 1}&#96;, room: 'Lab-302' },
    })),
  );
  await allDone;
  const elapsedMs = Math.round(performance.now() - start);
  const throughput = ((jobCount / elapsedMs) * 1000).toFixed(1);

  const sampleJob = await queue.getJob('1');
  const processedBy = sampleJob?.processedBy ?? null;

  await worker.close();
  await events.close();
  await queue.close();

  return { elapsedMs, throughput, peakActive, peakDownstream: pool ? pool.peak : peakActive, processedBy };
}

const r = await batRedisTam(18634);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };

try {
  console.log('=== PHẦN A: 24 job I/O (120ms/job) — không có nút cổ chai phía sau ===');
  for (const c of [1, 4, 12]) {
    const res = await runIOBench({
      connection, queueName: &#96;labflow-io-c&#36;{c}&#96;, concurrency: c,
      jobCount: 24, ioMs: 120, downstreamLimit: null,
    });
    console.log(
      &#96;concurrency=&#36;{String(c).padStart(2)} | thời gian=&#36;{String(res.elapsedMs).padStart(4)}ms | tốc độ=&#36;{res.throughput.padStart(5)} job/s | peakActive=&#36;{String(res.peakActive).padStart(2)} | processedBy=&#36;{res.processedBy}&#96;,
    );
  }

  console.log('&#92;n=== PHẦN B: Cùng 24 job với concurrency=12 nhưng DB/SMTP pool chỉ có 4 kết nối ===');
  const capped = await runIOBench({
    connection, queueName: 'labflow-io-capped', concurrency: 12,
    jobCount: 24, ioMs: 120, downstreamLimit: 4,
  });
  console.log(
    &#96;concurrency=12 (pool=4) | thời gian=&#36;{String(capped.elapsedMs).padStart(4)}ms | tốc độ=&#36;{capped.throughput.padStart(5)} job/s | peakActive(worker)=&#36;{capped.peakActive} | peakInFlight(DB/SMTP)=&#36;{capped.peakDownstream}&#96;,
  );

  console.log('&#92;n=== PHẦN C: Đổi worker.concurrency động lúc đang chạy (1 -&gt; 6) ===');
  const dynQueue = new Queue('labflow-dynamic-c', { connection });
  let active = 0, maxBefore = 0, maxAfter = 0, phase = 'before', finished = 0, doneDynamic;
  const dynAllDone = new Promise((res) =&gt; { doneDynamic = res; });

  const dynWorker = new Worker(
    'labflow-dynamic-c',
    async (job) =&gt; {
      active++;
      if (phase === 'before' &amp;&amp; active &gt; maxBefore) maxBefore = active;
      if (phase === 'after' &amp;&amp; active &gt; maxAfter) maxAfter = active;
      await sleep(100);
      active--;
      return { id: job.id };
    },
    { connection, concurrency: 1, name: 'labflow-dyn' },
  );

  dynWorker.on('completed', () =&gt; {
    finished++;
    if (finished === 3) {
      phase = 'after';
      dynWorker.concurrency = 6;
      console.log(&#96;Đã đổi dynWorker.concurrency: 1 -&gt; &#36;{dynWorker.concurrency} (không khởi động lại worker)&#96;);
    }
    if (finished === 15) doneDynamic();
  });
  dynWorker.on('error', (err) =&gt; console.error('[dynWorker] LỖI:', err.message));

  await dynWorker.waitUntilReady();
  await dynQueue.addBulk(Array.from({ length: 15 }, (_, i) =&gt; ({ name: 'notify', data: { seq: i + 1 } })));
  await dynAllDone;
  console.log(&#96;Peak song song trước khi đổi=&#36;{maxBefore} | Peak song song sau khi đổi=&#36;{maxAfter} | tổng xong=&#36;{finished}&#96;);

  await dynWorker.close();
  await dynQueue.close();
} finally {
  await r.tat();
}</code></pre>

<div class="out">=== PHẦN A: 24 job I/O (120ms/job) — không có nút cổ chai phía sau ===
concurrency= 1 | thời gian=2949ms | tốc độ=  8.1 job/s | peakActive= 1 | processedBy=labflow-io-c1
concurrency= 4 | thời gian= 737ms | tốc độ= 32.6 job/s | peakActive= 4 | processedBy=labflow-io-c4
concurrency=12 | thời gian= 246ms | tốc độ= 97.6 job/s | peakActive=12 | processedBy=labflow-io-c12

=== PHẦN B: Cùng 24 job với concurrency=12 nhưng DB/SMTP pool chỉ có 4 kết nối ===
concurrency=12 (pool=4) | thời gian= 733ms | tốc độ= 32.7 job/s | peakActive(worker)=12 | peakInFlight(DB/SMTP)=4

=== PHẦN C: Đổi worker.concurrency động lúc đang chạy (1 -&gt; 6) ===
Đã đổi dynWorker.concurrency: 1 -&gt; 6 (không khởi động lại worker)
Peak song song trước khi đổi=1 | Peak song song sau khi đổi=6 | tổng xong=15</div>

<p>Read Parts A and B side by side (one measured run on the authoring machine, macOS arm64, Node v26.8.1). Without a bottleneck, raising <code>concurrency</code> from 1 to 12 cut runtime from <strong>2,949 ms to 246 ms</strong> (12× speedup). The moment we introduced a 4-connection DB/SMTP pool in Part B, <code>concurrency=12</code> finished in <strong>733 ms</strong> — virtually identical to <code>concurrency=4</code> (<strong>737 ms</strong>) — yet <code>peakActive(worker)=12</code> proved 8 extra jobs sat claimed in Worker RAM accomplishing nothing while waiting on the pool! Meanwhile, Part C proved <code>dynWorker.concurrency = 6</code> immediately expanded active slots from 1 to 6 mid-run without restarting.</p>

<h3>2. Running multiple OS Worker processes: horizontal scaling without a coordinator</h3>
<p>What if your jobs are not purely waiting on network I/O — for instance, verifying uploaded lab-equipment proof photos, hashing/signing payloads, or rendering PDF booking passes — or you simply want fault tolerance so one crashed process does not halt the entire queue? Instead of giving one chef 20 burners, you <strong>hire more chefs</strong>: start multiple independent Node.js Worker processes (or Docker containers) pointed at the exact same Redis instance and queue name.</p>
<p>Notice the beauty of BullMQ's competing-consumers design (the same fundamental pattern as Redis Streams consumer groups in <a href="/courses/redis/learn?lessonSlug=rd-8-3-consumer-group">Redis — Lesson 8.3</a>): <strong>no leader election, no load balancer, and no static partitioning</strong> are required. Every OS Worker process has its own V8 heap, its own event loop, and can be scheduled onto its own CPU core by the operating system. When a job lands in <code>:wait</code>, whichever Worker reaches Redis first runs the atomic <code>moveToActive</code> Lua script and claims exclusive ownership via <code>:&lt;id&gt;:lock</code>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Producer (API)</span><span class="lz-t">18 jobs into :wait</span><span class="lz-d">Express pushes 18 <code>proof-verify</code> tickets into Redis in milliseconds and returns HTTP 202 (see <a href="/courses/api-design/learn?lessonSlug=api-10-1-worker">API Design 10.2</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Redis Broker</span><span class="lz-t">Atomic Lua claim</span><span class="lz-d">Each <code>moveToActive</code> call pops one ID to <code>:active</code> and stamps <code>processedBy</code> — zero duplicate dispatch across processes.</span></div>
  <div class="lz-step"><span class="lz-k">3 OS Workers</span><span class="lz-t">PID A · PID B · PID C</span><span class="lz-d">Three separate Node processes (<code>concurrency: 2</code> each = 6 total slots) execute CPU hashing simultaneously on separate CPU cores.</span></div>
  <div class="lz-step"><span class="lz-k">Fault Isolation</span><span class="lz-t">Crash one, two survive</span><span class="lz-d">If PID B hits an uncaught exception or OOM, PID A and PID C keep draining the queue and recover PID B's stalled job.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Scaling Pattern</th>
      <th>Event Loops / CPU Cores</th>
      <th>RAM Overhead</th>
      <th>Best For</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1 process × high <code>concurrency</code></strong> (vertical)</td>
      <td>1 event loop (1 CPU core for JS)</td>
      <td>Lowest (1 V8 runtime)</td>
      <td>Pure I/O jobs (HTTP webhooks, SMTP emails, DB writes)</td>
    </tr>
    <tr>
      <td><strong>M processes × moderate <code>concurrency</code></strong> (horizontal)</td>
      <td>M event loops (up to M CPU cores)</td>
      <td>Medium (M × Node baseline + pools)</td>
      <td>Mixed CPU + I/O jobs, high availability, zero-downtime rolling deploys</td>
    </tr>
    <tr>
      <td><strong>Separate queue + dedicated process</strong> (bulkhead isolation)</td>
      <td>Isolated per workload class</td>
      <td>Independent per pool</td>
      <td>Preventing slow media/PDF jobs from starving urgent password-reset emails</td>
    </tr>
  </tbody>
</table>

<p>Let us prove the difference between <strong>1 process × <code>concurrency: 6</code></strong> and <strong>3 real OS processes × <code>concurrency: 2</code></strong> (identical total slot count = 6!) in <strong>Demo 2</strong>. The child worker script (<code>02-worker-con.mjs</code>) runs a real CPU hash (<code>pbkdf2Sync</code>) plus a short 30 ms async step, and the driver script (<code>02-nhieu-tien-trinh-worker.mjs</code>) forks 1 vs 3 processes via <code>node:child_process</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-1-2-worker/02-worker-con.mjs (child OS Worker process forked by Demo 2)</span>
import { pbkdf2Sync } from 'node:crypto';
import { Worker } from 'bullmq';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const port = Number(process.env.REDIS_PORT);
const password = process.env.REDIS_PASSWORD || undefined;
const queueName = process.env.QUEUE_NAME;
const workerName = process.env.WORKER_NAME;
const concurrency = Number(process.env.CONCURRENCY || 2);

const connection = {
  host: '127.0.0.1',
  port,
  ...(password ? { password } : {}),
  maxRetriesPerRequest: null,
};
let handled = 0;

const worker = new Worker(
  queueName,
  async (job) =&gt; {
    <span class="tok-comment">// Mixed workload: real CPU digest (verifying lab proof photo) + short async I/O</span>
    const digest = pbkdf2Sync(&#96;booking-&#36;{job.data.bookingId}&#96;, 'labflow-salt', 450000, 32, 'sha256')
      .toString('hex')
      .slice(0, 10);
    await sleep(30);
    handled++;
    return { pid: process.pid, workerName, digest };
  },
  { connection, concurrency, name: workerName },
);

worker.on('error', (err) =&gt; console.error(&#96;[&#36;{workerName}] LỖI:&#96;, err.message));

await worker.waitUntilReady();
process.send?.({ type: 'ready', pid: process.pid, workerName });

process.on('message', async (msg) =&gt; {
  if (msg?.type === 'stop') {
    await worker.close();
    process.send?.({ type: 'stopped', pid: process.pid, workerName, handled });
    process.exit(0);
  }
});</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-1-2-worker/02-nhieu-tien-trinh-worker.mjs (driver comparing 1 process x 6 vs 3 OS processes x 2)</span>
import { fork } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { Queue, QueueEvents } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const timer = setTimeout(() =&gt; process.exit(1), 20000);
timer.unref();

const __dirname = dirname(fileURLToPath(import.meta.url));
const workerScript = join(__dirname, '02-worker-con.mjs');

async function runMultiProcess({ connection, queueName, processCount, concurrencyPerProc, jobCount }) {
  const queue = new Queue(queueName, { connection });
  const events = new QueueEvents(queueName, { connection });
  await events.waitUntilReady();

  const children = [];
  for (let i = 1; i &lt;= processCount; i++) {
    const child = fork(workerScript, [], {
      env: {
        ...process.env,
        REDIS_PORT: String(connection.port),
        ...(connection.password ? { REDIS_PASSWORD: connection.password } : {}),
        QUEUE_NAME: queueName,
        WORKER_NAME: &#96;labflow-p&#36;{processCount}-w&#36;{i}&#96;,
        CONCURRENCY: String(concurrencyPerProc),
      },
    });
    await new Promise((res, rej) =&gt; {
      child.once('message', (m) =&gt; (m?.type === 'ready' ? res(m) : null));
      child.once('error', rej);
    });
    children.push(child);
  }

  let completed = 0;
  const seenIds = new Set();
  let duplicates = 0;
  let resolveAll;
  const allDone = new Promise((res) =&gt; { resolveAll = res; });

  events.on('completed', ({ jobId }) =&gt; {
    if (seenIds.has(jobId)) duplicates++;
    seenIds.add(jobId);
    completed++;
    if (completed === jobCount) resolveAll();
  });

  const start = performance.now();
  await queue.addBulk(
    Array.from({ length: jobCount }, (_, i) =&gt; ({
      name: 'proof-verify',
      data: { bookingId: &#96;LF-&#36;{100 + i}&#96; },
    })),
  );
  await allDone;
  const elapsedMs = Math.round(performance.now() - start);

  <span class="tok-comment">// Gracefully stop each child process and collect per-PID stats</span>
  const stats = await Promise.all(
    children.map(
      (child) =&gt;
        new Promise((res) =&gt; {
          child.once('message', (m) =&gt; res(m));
          child.send({ type: 'stop' });
        }),
    ),
  );

  <span class="tok-comment">// Inspect processedBy (pb field) on the first 3 jobs in Redis</span>
  const samples = [];
  for (const id of ['1', '2', '3']) {
    const j = await queue.getJob(id);
    samples.push(&#96;job#&#36;{id}-&gt;&#36;{j?.processedBy}&#96;);
  }

  await events.close();
  await queue.close();
  return { elapsedMs, stats, duplicates, samples };
}

const r = await batRedisTam(18635);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
try {
  console.log('=== SO SÁNH 1 TIẾN TRÌNH (concurrency=6) VS 3 TIẾN TRÌNH OS (concurrency=2 × 3 = 6 slot) ===');
  const single = await runMultiProcess({
    connection,
    queueName: 'labflow-mp-1proc',
    processCount: 1,
    concurrencyPerProc: 6,
    jobCount: 18,
  });
  console.log(
    &#96;1 tiến trình (concurrency=6) : &#36;{single.elapsedMs}ms | trùng=&#36;{single.duplicates} | phân bổ: &#36;{single.stats.map((s) =&gt; &#96;&#36;{s.workerName}(pid=&#36;{s.pid})=&#36;{s.handled}&#96;).join(', ')}&#96;,
  );

  const multi = await runMultiProcess({
    connection,
    queueName: 'labflow-mp-3proc',
    processCount: 3,
    concurrencyPerProc: 2,
    jobCount: 18,
  });
  const speedup = (single.elapsedMs / multi.elapsedMs).toFixed(2);
  console.log(
    &#96;3 tiến trình (concurrency=2) : &#36;{multi.elapsedMs}ms | trùng=&#36;{multi.duplicates} | tăng tốc=&#36;{speedup}x&#96;,
  );
  console.log(
    &#96;Phân bổ theo PID             : &#36;{multi.stats.map((s) =&gt; &#96;&#36;{s.workerName}(pid=&#36;{s.pid})=&#36;{s.handled}&#96;).join(' | ')}&#96;,
  );
  console.log(&#96;Trường processedBy (Redis)   : &#36;{multi.samples.join(', ')}&#96;);
} finally {
  await r.tat();
}</code></pre>

<div class="out">=== SO SÁNH 1 TIẾN TRÌNH (concurrency=6) VS 3 TIẾN TRÌNH OS (concurrency=2 × 3 = 6 slot) ===
1 tiến trình (concurrency=6) : 1034ms | trùng=0 | phân bổ: labflow-p1-w1(pid=47015)=18
3 tiến trình (concurrency=2) : 365ms | trùng=0 | tăng tốc=2.83x
Phân bổ theo PID             : labflow-p3-w1(pid=47019)=6 | labflow-p3-w2(pid=47020)=6 | labflow-p3-w3(pid=47023)=6
Trường processedBy (Redis)   : job#1-&gt;labflow-p3-w3, job#2-&gt;labflow-p3-w1, job#3-&gt;labflow-p3-w2</div>

<p>Look closely at that single measured run (macOS arm64, Node v26.8.1): both runs had <strong>the exact same 6 concurrency slots</strong>, yet splitting them across 3 OS processes dropped total wall-clock time from <strong>1,034 ms to 365 ms (2.83× faster)</strong>! Redis balanced the 18 jobs cleanly across the three independent PIDs (6 + 6 + 6) with <strong>0 duplicates</strong>, and reading <code>job.processedBy</code> directly from Redis immediately showed which Worker handled <code>job#1</code>, <code>job#2</code>, and <code>job#3</code>.</p>
<p>In Docker Compose, you run those separate Worker processes as dedicated services alongside your Express API (see <a href="/courses/docker/learn?lessonSlug=dk-10-3-api-migration">Docker — Lesson 10.3</a> and <a href="/courses/background-jobs/learn?lessonSlug=job-8-2-docker">Lesson 8.2</a> for full container operations; <em>this YAML snippet is not executed here because Docker is unavailable in the authoring environment — the equivalent multi-process behavior was just measured live in Demo 2 above</em>):</p>

<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.yml (illustrative — requires Docker; equivalent multi-process run is in Demo 2)</span>
services:
  api:
    image: labflow-backend:latest
    command: ["node", "dist/api.js"]
  worker-notify:
    image: labflow-backend:latest
    command: ["node", "dist/worker-notify.js"]   <span class="tok-comment"># exec form so Node receives SIGTERM as PID 1</span>
    stop_grace_period: 45s                       <span class="tok-comment"># longer than longest job + buffer</span>
    deploy:
      replicas: 3                                <span class="tok-comment"># 3 independent OS containers on the same queue</span>
    environment:
      WORKER_CONCURRENCY: "4"</code></pre>

<h3>3. Sandboxed Processors in BullMQ: offloading CPU work via child_process or worker_threads</h3>
<p>What if a queue occasionally runs heavy CPU logic (image thumbnails, PDF exports, spreadsheet parsing) and you want to protect the Worker's own event loop — so lock renewals never freeze and stall every other job in that process (remember <a href="/courses/nodejs/learn?lessonSlug=nodejs-2-4-chan-event-loop">Node.js 2.4</a> and <a href="/courses/nodejs/learn?lessonSlug=nodejs-2-5-worker-threads">2.5</a>)? BullMQ includes a built-in feature called a <strong>Sandboxed Processor</strong>: instead of passing a JavaScript function to <code>new Worker()</code>, you pass a <strong>filesystem path string or a <code>URL</code> object</strong> (such as <code>new URL('./03-cpu-processor.mjs', import.meta.url)</code> — do <em>not</em> pass a <code>'file://...'</code> string, because <code>worker.js</code> checks <code>processor instanceof URL</code>; a plain string fails that check and <code>fs.existsSync('file:///...')</code> returns <code>false</code>, throwing <code>Error: File file:///... does not exist</code>; also note that on Windows with ESM, passing a <code>new URL(...)</code> object is mandatory because <code>import()</code> in <code>child-processor.js</code> rejects raw <code>C:&#92;...</code> paths) exporting a default async function.</p>
<p>Checking <code>classes/worker.js</code>, <code>classes/sandbox.js</code>, and <code>classes/child-pool.js</code> in <code>bullmq@5.81.6</code> reveals three critical facts that many blog posts get wrong:</p>
<ol>
  <li><strong>Pooled reuse, NOT fork-per-job:</strong> BullMQ uses a <code>ChildPool</code> (<code>retain()</code> / <code>release()</code>) to keep warm child processes or worker threads alive and reuse them across jobs, scaling up to <code>concurrency</code> active children. It does <em>not</em> spawn a brand-new OS process on every job.</li>
  <li><strong>Two isolation modes (<code>useWorkerThreads</code>):</strong> By default (<code>useWorkerThreads: false</code>), BullMQ spawns OS child processes via <code>child_process.fork</code> (customizable with <code>workerForkOptions</code>) — if a child crashes or OOMs, the parent Worker survives and fails only that job. Setting <code>useWorkerThreads: true</code> uses Node's <code>worker_threads</code> (customizable with <code>workerThreadsOptions</code>; see <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-4-3-node">OS for Developers 4.3</a>) — lower RAM and faster startup, separate JS event loop on another OS thread, but shared process address space.</li>
  <li><strong><code>SandboxedJob</code> is a proxy over IPC:</strong> Inside the processor file, the <code>job</code> parameter is a serialized <code>SandboxedJob</code>, not the full Redis-connected <code>Job</code> object. Methods like <code>job.updateProgress()</code>, <code>job.log()</code>, and <code>job.updateData()</code> send IPC messages back to the parent Worker, which executes the actual Redis commands. And the sandboxed file cannot access closures or variables in the parent file!</li>
</ol>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">Inline Processor — <code>async (job) =&gt; { ... }</code></div><div class="lz-nsub">Runs on the Worker's own event loop. Zero IPC overhead and shares DB/HTTP pools directly, but any synchronous CPU work freezes <code>LockManager</code> and risks stalling active jobs. Best for I/O-bound queues.</div></div></div>
  <div class="lz-node"><span class="lz-badge">B</span><div class="lz-nbody"><div class="lz-ntitle">Sandboxed <code>worker_threads</code> — file path + <code>useWorkerThreads: true</code></div><div class="lz-nsub">Runs in a pooled OS thread inside the same PID. Keeps the main Worker's event loop lag near 0 ms while using less RAM than <code>fork</code>. Best for trusted JS/TS CPU work (hashing, JSON/CSV transforms, compression).</div></div></div>
  <div class="lz-node"><span class="lz-badge">C</span><div class="lz-nbody"><div class="lz-ntitle">Sandboxed <code>child_process</code> — file path + <code>useWorkerThreads: false</code> (default)</div><div class="lz-nsub">Runs in a pooled separate OS process (distinct PID). Full OS memory isolation: a native addon crash or child OOM kills only the child, not the parent Worker. Best for untrusted files, heavy image/PDF libraries, or leaky native modules.</div></div></div>
</div>

<p>Let us measure all three modes side by side in <strong>Demo 3</strong> on 6 CPU-heavy <strong>LabFlow Notify</strong> proof-photo jobs (<code>concurrency: 3</code>) while a 40 ms heartbeat measures the main Worker's <strong>event loop lag</strong>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-1-2-worker/03-cpu-processor.mjs (standalone processor file for sandboxed mode)</span>
import { pbkdf2Sync } from 'node:crypto';
import { threadId } from 'node:worker_threads';

export default async function (job) {
  const hash = pbkdf2Sync(&#96;photo-&#36;{job.data.photoId}&#96;, 'labflow-cpu-salt', 850000, 32, 'sha256')
    .toString('hex')
    .slice(0, 12);
  await job.updateProgress(100);
  return { photoId: job.data.photoId, hash, pid: process.pid, threadId };
}</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-1-2-worker/03-sandboxed-processor.mjs (driver comparing Inline vs worker_threads vs child_process)</span>
import { pbkdf2Sync } from 'node:crypto';
import { Queue, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const timer = setTimeout(() =&gt; process.exit(1), 20000);
timer.unref();

const processorUrl = new URL('./03-cpu-processor.mjs', import.meta.url);

async function runCase({ label, connection, queueName, processor, concurrency, useWorkerThreads, jobCount }) {
  const queue = new Queue(queueName, { connection });
  const results = [];
  let resolveAll;
  const allDone = new Promise((res) =&gt; { resolveAll = res; });

  <span class="tok-comment">// Measure main Worker event loop lag with a 40ms heartbeat</span>
  let maxLagMs = 0;
  let expectedTick = performance.now() + 40;
  const hb = setInterval(() =&gt; {
    const now = performance.now();
    const lag = Math.max(0, now - expectedTick);
    if (lag &gt; maxLagMs) maxLagMs = lag;
    expectedTick = now + 40;
  }, 40);

  const worker = new Worker(queueName, processor, { connection, concurrency, useWorkerThreads });
  worker.on('completed', (_job, returnvalue) =&gt; {
    results.push(returnvalue);
    if (results.length === jobCount) resolveAll();
  });
  worker.on('error', (err) =&gt; console.error(&#96;[&#36;{label.trim()}] LỖI:&#96;, err.message));

  await worker.waitUntilReady();
  const start = performance.now();
  await queue.addBulk(Array.from({ length: jobCount }, (_, i) =&gt; ({
    name: 'proof-resize', data: { photoId: &#96;IMG-&#36;{i + 1}&#96; },
  })));
  await allDone;
  const elapsedMs = Math.round(performance.now() - start);
  clearInterval(hb);

  const uniquePids = [...new Set(results.map((x) =&gt; x.pid))];
  const uniqueThreads = [...new Set(results.map((x) =&gt; x.threadId))];
  await worker.close();
  await queue.close();

  console.log(
    &#96;&#36;{label} | thời gian=&#36;{String(elapsedMs).padStart(4)}ms | maxEventLoopLag=&#36;{String(Math.round(maxLagMs)).padStart(3)}ms | parentPid=&#36;{process.pid} | execPids=[&#36;{uniquePids.join(',')}] | threadIds=[&#36;{uniqueThreads.join(',')}]&#96;,
  );
}

const r = await batRedisTam(18636);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
try {
  console.log('=== SO SÁNH INLINE VS SANDBOXED PROCESSOR (6 job CPU nặng, concurrency=3) ===');
  await runCase({
    label: 'A. Inline (chung event loop)   ', connection, queueName: 'labflow-sb-inline',
    processor: async (job) =&gt; {
      const hash = pbkdf2Sync(&#96;photo-&#36;{job.data.photoId}&#96;, 'labflow-cpu-salt', 850000, 32, 'sha256')
        .toString('hex').slice(0, 12);
      return { photoId: job.data.photoId, hash, pid: process.pid, threadId: 0 };
    },
    concurrency: 3, useWorkerThreads: false, jobCount: 6,
  });
  await runCase({
    label: 'B. Sandboxed worker_threads    ', connection, queueName: 'labflow-sb-threads',
    processor: processorUrl, concurrency: 3, useWorkerThreads: true, jobCount: 6,
  });
  await runCase({
    label: 'C. Sandboxed child_process     ', connection, queueName: 'labflow-sb-fork',
    processor: processorUrl, concurrency: 3, useWorkerThreads: false, jobCount: 6,
  });
} finally {
  await r.tat();
}</code></pre>

<div class="out">=== SO SÁNH INLINE VS SANDBOXED PROCESSOR (6 job CPU nặng, concurrency=3) ===
A. Inline (chung event loop)    | thời gian= 628ms | maxEventLoopLag=272ms | parentPid=48057 | execPids=[48057] | threadIds=[0]
B. Sandboxed worker_threads     | thời gian= 309ms | maxEventLoopLag=  2ms | parentPid=48057 | execPids=[48057] | threadIds=[2,3,1]
C. Sandboxed child_process      | thời gian= 275ms | maxEventLoopLag=  2ms | parentPid=48057 | execPids=[48131,48130,48132] | threadIds=[0]</div>

<p>That output tells the entire story in three lines (one measured run on macOS arm64, Node v26.8.1). Mode A (Inline) blocked the main Worker's event loop by <strong>272 ms</strong> and took <strong>628 ms</strong> because all 6 CPU jobs queued on <code>threadId=0</code>. Both sandboxed modes dropped main-loop lag to <strong>2 ms</strong> (so lock renewals and health checks stay completely responsive!) and cut wall-clock time more than in half (<strong>309 ms</strong> and <strong>275 ms</strong>). Notice also the proof of <code>ChildPool</code> reuse: 6 jobs ran across only <strong>3</strong> worker threads (<code>[2,3,1]</code>) or <strong>3</strong> child PIDs (<code>[48131,48130,48132]</code>), matching <code>concurrency: 3</code>!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — opening a Prisma / PostgreSQL pool inside a sandboxed processor with high concurrency.</strong> Remember that each pooled child process (or worker thread) executes the processor module in its own isolated JS environment. If you put <code>new PrismaClient()</code> inside a sandboxed <code>child_process</code> file with <code>concurrency: 20</code> across 2 Worker containers, you just opened <code>2 × 20 = 40</code> separate Prisma pools — easily multiplying to hundreds of PostgreSQL connections and crashing the database with <code>too many clients already</code>! Keep sandboxed processors focused on pure compute (images, PDFs, parsing) with <code>concurrency &lt;= os.availableParallelism()</code>, and do database reads/writes in the main process or cap each child's DB pool strictly.</p></div>

<h3>4. Production-grade graceful shutdown: worker.close(), teardown order, double-signal guard, and AbortSignal</h3>
<p>Every time you deploy a new image, scale down a replica, or restart your VPS, Docker or Kubernetes sends <code>SIGTERM</code> first, waits a grace period (Docker's default is <strong>10 seconds</strong>), and then sends <code>SIGKILL</code>. Closing a Worker gracefully is like closing a restaurant at 22:00 properly: you flip the door sign to "Closed" so no new guests walk in, let the chefs finish plating dishes already on the stove, warn any chef simmering a 30-minute dish when the closing deadline approaches so they can pause cleanly, turn off the gas valves in strict order, and lock the door.</p>
<p>Here is the exact sequence <code>await worker.close(force = false)</code> executes inside <code>bullmq@5.81.6/dist/esm/classes/worker.js</code> (lines 817–856):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1 · Guard &amp; Signal</span><span class="lz-t">closing = true · emit('closing')</span><span class="lz-d">If <code>close()</code> is already running, it returns the same promise. Otherwise it sets <code>this.closing</code>, emits <code>'closing'</code>, and aborts any active rate-limit delay.</span></div>
  <div class="lz-step"><span class="lz-k">2 · Drain Active Jobs</span><span class="lz-t">Unblock BZPOPMIN &amp; wait</span><span class="lz-d">Disconnects <code>blockingConnection</code> so idle waiting ends immediately, stops fetching new jobs, and waits for all currently active jobs to finish (while <code>LockManager</code> <strong>keeps renewing locks</strong>!). Passing <code>close(true)</code> skips this wait.</span></div>
  <div class="lz-step"><span class="lz-k">3 · Stop Subsystems</span><span class="lz-t">LockManager &amp; ChildPool</span><span class="lz-d">Stops the lock-renewal timer (<code>LockManager</code>) and calls <code>childPool.clean()</code>, which sends <code>SIGTERM</code> to sandboxed <code>child_process</code> children or calls <code>worker.terminate()</code> on <code>worker_threads</code> (threads do not receive OS <code>SIGTERM</code> signals).</span></div>
  <div class="lz-step"><span class="lz-k">4 · Close Redis &amp; Exit</span><span class="lz-t">Close connections · Stop stalledChecker</span><span class="lz-d">Closes both Redis connections (<code>blockingConnection</code> then <code>connection</code>), then stops <code>stalledChecker</code> (<code>stalledCheckStopper</code>), marks <code>this.closed = true</code>, and emits <code>'closed'</code> — only <strong>now</strong> may your code safely close PostgreSQL/Prisma pools and exit with code <code>0</code>.</span></div>
</div>

<p>Four details separate a toy 5-line <code>SIGTERM</code> handler from a rock-solid production shutdown:</p>
<ol>
  <li><strong>Idempotent shutdown guard (<code>if (shuttingDown) return;</code>):</strong> Orchestrators or impatient operators pressing <code>Ctrl+C</code> twice can deliver <code>SIGTERM</code>/<code>SIGINT</code> multiple times. Without a guard, your teardown logic (DB disconnect, metrics flush) runs twice concurrently and throws unhandled errors.</li>
  <li><strong>Strict teardown order (Worker FIRST, DB LAST):</strong> Never run <code>Promise.all([worker.close(), prisma.$disconnect()])</code>! If Prisma closes while an active job is still finishing its final <code>UPDATE</code>, the job crashes mid-transaction. Always <code>await worker.close()</code> first, then close <code>Queue</code>/<code>QueueEvents</code>, then disconnect PostgreSQL/HTTP pools.</li>
  <li><strong>Cooperative cancellation via <code>AbortSignal</code> + <code>WaitingError</code> (<code>worker.cancelAllJobs()</code>):</strong> What if a job takes 40 seconds, but your container's <code>stop_grace_period</code> is 30 seconds? In <code>bullmq@5.81.6</code>, an inline processor only receives the <code>signal</code> argument when <code>processor.length &gt;= 3</code> (checked in <code>worker.js</code>), so always declare all 3 parameters <code>async (job, token, signal)</code> without default values or rest parameters before <code>signal</code>. When your shutdown deadline timer fires a few seconds before <code>SIGKILL</code>, calling <code>worker.cancelAllJobs('shutdown-deadline')</code> aborts every active job's <code>signal</code>. Inside the loop, resume from <code>(job.data.lastSavedStep ?? 0) + 1</code>, and on <code>signal?.aborted</code> save the checkpoint via <code>await job.updateData(...)</code>, then use the BullMQ 5 standard requeue pattern <code>await job.moveToWait(token); throw new WaitingError();</code> — returning the job cleanly to <code>waiting</code> without marking it <code>failed</code> or burning <code>attemptsMade</code> across rolling deploys (throwing a plain <code>Error</code> instead would push the job to <code>failed</code> and lose it when <code>attempts: 1</code>; you will explore full timeout/cancellation patterns in <a href="/courses/background-jobs/learn?lessonSlug=job-2-4-timeout">Lesson 2.4</a>).</li>
  <li><strong><code>worker.pause()</code> vs <code>queue.pause()</code>:</strong> Remember from <a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">Lesson 1.1</a> that <code>queue.pause()</code> halts the entire queue in Redis for <em>all</em> Workers. By contrast, <code>await worker.pause()</code> (with default <code>doNotWaitActive = false</code>) pauses <em>only this single Worker instance</em> and waits for its active jobs to finish — ideal for draining one Worker node before maintenance while other replicas keep working!</li>
</ol>

<p>Let us test both clean draining (with duplicate <code>SIGTERM</code>) and cooperative <code>AbortSignal</code> checkpoint-and-requeue in <strong>Demo 4</strong> (both the Worker process and the driver script):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-1-2-worker/04-worker-tat-em.mjs (Worker process driven by 04-tat-em-chi-tiet.mjs)</span>
import { Worker, WaitingError } from 'bullmq';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const port = Number(process.env.REDIS_PORT);
const password = process.env.REDIS_PASSWORD || undefined;
const queueName = process.env.QUEUE_NAME;
const mode = process.env.MODE || 'clean'; <span class="tok-comment">// 'clean' | 'abort-deadline'</span>
const connection = {
  host: '127.0.0.1',
  port,
  ...(password ? { password } : {}),
  maxRetriesPerRequest: null,
};

let dbConnected = true;
let shuttingDown = false;

const worker = new Worker(
  queueName,
  <span class="tok-comment">// Must declare all 3 params (job, token, signal) so processor.length &gt;= 3 and BullMQ supplies AbortSignal</span>
  async (job, token, signal) =&gt; {
    console.log(&#96;[worker pid=&#36;{process.pid}] BẮT ĐẦU job#&#36;{job.id} (&#36;{job.data.task})&#96;);
    if (mode === 'clean') {
      await sleep(job.data.workMs);
      if (!dbConnected) throw new Error('DB_CLOSED_TOO_EARLY');
      console.log(&#96;[worker pid=&#36;{process.pid}] GHI DB &amp; HOÀN TẤT job#&#36;{job.id}&#96;);
      return { ok: true };
    }

    <span class="tok-comment">// Cooperative cancellation: resume from lastSavedStep, check signal?.aborted before each step</span>
    const startStep = (job.data.lastSavedStep ?? 0) + 1;
    for (let step = startStep; step &lt;= 10; step++) {
      if (signal?.aborted) {
        console.log(
          &#96;[worker pid=&#36;{process.pid}] NHẬN AbortSignal ở bước &#36;{step}/10 (lý do: &#36;{signal.reason}) — lưu mốc &#36;{step - 1} &amp; trả về waiting&#96;,
        );
        await job.updateData({ ...job.data, lastSavedStep: step - 1 });
        await job.moveToWait(token);
        throw new WaitingError();
      }
      await sleep(120);
    }
    return { ok: true, completedAllSteps: true };
  },
  { connection, concurrency: 2, name: 'labflow-graceful' },
);

worker.on('failed', (job, err) =&gt; console.error(&#96;[worker pid=&#36;{process.pid}] LỖI job#&#36;{job?.id}: &#36;{err.message}&#96;));
worker.on('error', (err) =&gt; console.error(&#96;[worker pid=&#36;{process.pid}] LỖI WORKER: &#36;{err.message}&#96;));
worker.on('closing', () =&gt; console.log(&#96;[worker pid=&#36;{process.pid}] sự kiện: closing (ngừng bốc job mới)&#96;));
worker.on('closed', () =&gt; console.log(&#96;[worker pid=&#36;{process.pid}] sự kiện: closed (đã đóng kết nối Redis của Worker)&#96;));

async function gracefulShutdown(sig) {
  if (shuttingDown) {
    console.log(&#96;[worker pid=&#36;{process.pid}] BỎ QUA &#36;{sig} lặp lại (đang tắt rồi)&#96;);
    return;
  }
  shuttingDown = true;
  console.log(&#96;[worker pid=&#36;{process.pid}] NHẬN &#36;{sig} — bắt đầu tắt êm&#96;);

  let deadlineTimer;
  if (mode === 'abort-deadline') {
    deadlineTimer = setTimeout(() =&gt; {
      console.log(&#96;[worker pid=&#36;{process.pid}] sắp hết hạn ân hạn -&gt; gọi worker.cancelAllJobs('shutdown-deadline')&#96;);
      worker.cancelAllJobs('shutdown-deadline');
    }, 300);
    deadlineTimer.unref();
  }

  <span class="tok-comment">// Mandatory order: close Worker (drain active jobs) BEFORE closing DB pool</span>
  await worker.close();
  if (deadlineTimer) clearTimeout(deadlineTimer);
  dbConnected = false;
  console.log(&#96;[worker pid=&#36;{process.pid}] ĐÃ ĐÓNG DB pool sau khi Worker xong — thoát mã 0&#96;);
  process.exit(0);
}

process.on('SIGTERM', () =&gt; void gracefulShutdown('SIGTERM'));
process.on('SIGINT', () =&gt; void gracefulShutdown('SIGINT'));

await worker.waitUntilReady();
process.send?.({ type: 'ready', pid: process.pid });</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-1-2-worker/04-tat-em-chi-tiet.mjs (driver running Scenario A and Scenario B)</span>
import { fork } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { Queue } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const timer = setTimeout(() =&gt; process.exit(1), 20000);
timer.unref();

const __dirname = dirname(fileURLToPath(import.meta.url));
const workerScript = join(__dirname, '04-worker-tat-em.mjs');

function spawnGracefulWorker({ connection, queueName, mode }) {
  const child = fork(workerScript, [], {
    env: {
      ...process.env,
      REDIS_PORT: String(connection.port),
      ...(connection.password ? { REDIS_PASSWORD: connection.password } : {}),
      QUEUE_NAME: queueName,
      MODE: mode,
    },
    stdio: ['ignore', 'pipe', 'pipe', 'ipc'],
  });
  child.stdout.on('data', (d) =&gt; process.stdout.write(d));
  child.stderr.on('data', (d) =&gt; process.stderr.write(d));
  return child;
}

const r = await batRedisTam(18637);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };

try {
  console.log('=== KỊCH BẢN A: Tắt êm chuẩn khi gửi SIGTERM 2 lần liên tiếp (2 active, 3 waiting) ===');
  const qA = new Queue('labflow-shutdown-a', { connection });
  await qA.addBulk([
    { name: 'email', data: { task: 'confirm-BK1', workMs: 450 } },
    { name: 'email', data: { task: 'confirm-BK2', workMs: 550 } },
    { name: 'email', data: { task: 'confirm-BK3', workMs: 400 } },
    { name: 'email', data: { task: 'confirm-BK4', workMs: 400 } },
    { name: 'email', data: { task: 'confirm-BK5', workMs: 400 } },
  ]);

  const childA = spawnGracefulWorker({ connection, queueName: 'labflow-shutdown-a', mode: 'clean' });
  await new Promise((res) =&gt; childA.once('message', (m) =&gt; m?.type === 'ready' &amp;&amp; res()));
  await sleep(150); <span class="tok-comment">// allow 2 jobs to enter active</span>

  const t0 = performance.now();
  childA.kill('SIGTERM');
  await sleep(30);
  childA.kill('SIGTERM'); <span class="tok-comment">// duplicate signal to verify shuttingDown guard</span>

  const codeA = await new Promise((res) =&gt; childA.once('exit', (code) =&gt; res(code)));
  const countsA = await qA.getJobCounts('waiting', 'active', 'completed', 'failed');
  console.log(
    &#96;Kết quả Kịch bản A: exitCode=&#36;{codeA} | thời gian tắt=&#36;{Math.round(performance.now() - t0)}ms | Redis counts=&#36;{JSON.stringify(countsA)}&#96;,
  );
  await qA.close();

  console.log('&#92;n=== KỊCH BẢN B: Job dài gặp hạn tắt -&gt; AbortSignal lưu mốc &amp; trả về waiting ===');
  const qB = new Queue('labflow-shutdown-b', { connection });
  const longJob = await qB.add('export-report', { task: 'monthly-lab-csv', lastSavedStep: 0 }, { attempts: 1 });

  const childB = spawnGracefulWorker({ connection, queueName: 'labflow-shutdown-b', mode: 'abort-deadline' });
  await new Promise((res) =&gt; childB.once('message', (m) =&gt; m?.type === 'ready' &amp;&amp; res()));
  await sleep(150);

  const t1 = performance.now();
  childB.kill('SIGTERM');
  const codeB = await new Promise((res) =&gt; childB.once('exit', (code) =&gt; res(code)));
  const savedJob = await qB.getJob(longJob.id);
  const stateB = await qB.getJobState(longJob.id);
  console.log(
    &#96;Kết quả Kịch bản B: exitCode=&#36;{codeB} | thời gian tắt=&#36;{Math.round(performance.now() - t1)}ms | state=&#36;{stateB} | lastSavedStep=&#36;{savedJob?.data?.lastSavedStep} | attemptsMade=&#36;{savedJob?.attemptsMade}&#96;,
  );
  await qB.close();
} finally {
  await r.tat();
}</code></pre>

<div class="out">=== KỊCH BẢN A: Tắt êm chuẩn khi gửi SIGTERM 2 lần liên tiếp (2 active, 3 waiting) ===
[worker pid=84118] BẮT ĐẦU job#1 (confirm-BK1)
[worker pid=84118] BẮT ĐẦU job#2 (confirm-BK2)
[worker pid=84118] NHẬN SIGTERM — bắt đầu tắt êm
[worker pid=84118] sự kiện: closing (ngừng bốc job mới)
[worker pid=84118] BỎ QUA SIGTERM lặp lại (đang tắt rồi)
[worker pid=84118] GHI DB &amp; HOÀN TẤT job#1
[worker pid=84118] GHI DB &amp; HOÀN TẤT job#2
[worker pid=84118] sự kiện: closed (đã đóng kết nối Redis của Worker)
[worker pid=84118] ĐÃ ĐÓNG DB pool sau khi Worker xong — thoát mã 0
Kết quả Kịch bản A: exitCode=0 | thời gian tắt=407ms | Redis counts={"waiting":3,"active":0,"completed":2,"failed":0,"paused":0}

=== KỊCH BẢN B: Job dài gặp hạn tắt -&gt; AbortSignal lưu mốc &amp; trả về waiting ===
[worker pid=84122] BẮT ĐẦU job#1 (monthly-lab-csv)
[worker pid=84122] NHẬN SIGTERM — bắt đầu tắt êm
[worker pid=84122] sự kiện: closing (ngừng bốc job mới)
[worker pid=84122] sắp hết hạn ân hạn -&gt; gọi worker.cancelAllJobs('shutdown-deadline')
[worker pid=84122] NHẬN AbortSignal ở bước 5/10 (lý do: shutdown-deadline) — lưu mốc 4 &amp; trả về waiting
[worker pid=84122] sự kiện: closed (đã đóng kết nối Redis của Worker)
[worker pid=84122] ĐÃ ĐÓNG DB pool sau khi Worker xong — thoát mã 0
Kết quả Kịch bản B: exitCode=0 | thời gian tắt=340ms | state=waiting | lastSavedStep=4 | attemptsMade=0</div>

<p>Look at every line of Demo 4's output. In <strong>Scenario A</strong>, the second <code>SIGTERM</code> was cleanly ignored, both active jobs finished writing to the DB, none of the 3 waiting jobs were touched, the DB closed only <em>after</em> <code>worker.close()</code> resolved, and Redis ended at <code>waiting: 3, active: 0, completed: 2, failed: 0</code> (zero stalled jobs, zero lost work). In <strong>Scenario B</strong>, when the long CSV job exceeded the shutdown budget, <code>worker.cancelAllJobs('shutdown-deadline')</code> triggered <code>signal.aborted</code> at step 5/10, saved <code>lastSavedStep=4</code> into Redis, returned the job cleanly to <code>state=waiting</code> via <code>await job.moveToWait(token); throw new WaitingError();</code> with <code>attemptsMade=0</code> (even though <code>attempts: 1</code>!), and exited with code <code>0</code> in <strong>340 ms</strong> — so the next Worker picks up right at <code>startStep = (4 ?? 0) + 1 = 5</code> instead of restarting from step 1 or falsely marking the job failed.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Docker shell-form CMD swallows SIGTERM, making your graceful shutdown code dead code.</strong> If your Dockerfile writes <code>CMD npm run start:worker</code> or <code>CMD node dist/worker.js</code> (shell form without brackets), Docker launches <code>/bin/sh -c ...</code> as PID 1. On many base images, <code>/bin/sh</code> does <em>not</em> forward <code>SIGTERM</code> to the child Node process — so your <code>process.on('SIGTERM')</code> handler never fires, Docker waits the full 10-second grace period in silence, and then kills your Worker with <code>SIGKILL</code>! Always use JSON exec form <code>CMD ["node", "dist/worker.js"]</code> (or enable <code>init: true</code> in Docker Compose) and verify your <code>closing</code> log actually prints when you run <code>docker compose stop worker</code> (see <a href="/courses/api-design/learn?lessonSlug=api-12-7-trien-khai">API Design 12.7</a> and <a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Lesson 8.4</a>).</p></div>

<h3>5. Real incidents, attacker perspective, and "what if…" scenarios</h3>

<div class="note-ct"><p><strong>Real incidents from cuongthai.com (verified operational records):</strong></p>
<ul>
  <li><strong>06/07/2026 &amp; the 6 GB RAM VPS ceiling (<code>Exited 137</code>):</strong> On <code>cuongthai.com</code>'s single 6 GB RAM VPS, racing container rebuilds caused the Linux OOM killer to terminate backend containers with <code>Exited (137)</code> (<code>128 + 9 = SIGKILL</code>) and leave orphan containers behind. The exact same failure mode strikes background Workers: spawning 6 Node Worker processes or setting <code>concurrency: 20</code> on a sandboxed <code>child_process</code> image processor on a 6 GB VPS quickly blows past RAM, triggering <code>SIGKILL</code> mid-job and causing cascading stalled-job retries on the surviving processes. Always budget RAM per process and per concurrent job before raising concurrency or replica counts.</li>
  <li><strong>10/10/2026 — Dev credentials leaking into production:</strong> Running local dev/test scripts while accidentally pointed at production R2 and email credentials created 98 test files in the production bucket and sent real automated emails that bounced on fake addresses. With BullMQ's competing-consumers model, this mistake is even more dangerous: if a local developer's Worker accidentally connects to production Redis, it silently <strong>steals real production jobs</strong> off the queue and runs them with unfinished dev code or local mock configs! Always isolate dev/staging/prod on separate Redis instances (or strict ACLs + environment-specific credentials) and enforce sandboxed storage/email adapters outside production.</li>
</ul></div>

<p><strong>How an attacker abuses Workers and concurrency (and how to defend):</strong></p>
<ul>
  <li><strong>CPU / memory exhaustion via malicious job payloads (Queue DoS amplification):</strong> Suppose an attacker uploads a crafted decompression bomb or regex-backtracking payload to LabFlow's file-processing endpoint. If your Worker runs inline with <code>concurrency: 10</code>, <em>one</em> bad job freezes the event loop past <code>lockDuration</code>, stalls all 10 jobs on that Worker, and then gets re-queued as a stalled job onto the next Worker — knocking out every replica in a domino effect. <em>Defense:</em> validate file size, dimensions, and MIME magic bytes at the API before <code>queue.add()</code>; run untrusted media/parsing in sandboxed <code>child_process</code> with strict memory limits; enforce per-job <code>AbortSignal</code> timeouts (<a href="/courses/background-jobs/learn?lessonSlug=job-2-4-timeout">Lesson 2.4</a>); and keep <code>maxStalledCount</code> small (default <code>1</code>).</li>
  <li><strong>Rogue Worker job hijacking on an exposed Redis:</strong> Because BullMQ Workers require zero central registration, anyone who can connect to an unauthenticated, internet-exposed Redis can instantiate <code>new Worker('email', ...)</code> and intercept live jobs — stealing password-reset links, user emails, or booking data before your legitimate Worker sees them. <em>Defense:</em> never bind Redis to <code>0.0.0.0</code> publicly, require strong passwords/ACLs, keep Redis on a private Docker/VPC network, and pass only record IDs rather than raw secrets in <code>job.data</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">Lesson 1.3</a>).</li>
</ul>

<p><strong>What if…</strong></p>
<ul>
  <li><strong>What if you run <code>new Worker()</code> inside the same Node.js process as Express (<code>app.listen()</code>)?</strong> A single CPU-heavy job or memory leak in a background task freezes HTTP health checks, triggers Cloudflare 524 timeouts (~100–125 s), and prevents you from scaling web and worker replicas independently. Keep API and Worker as separate entrypoints (<code>api.js</code> vs <code>worker.js</code>).</li>
  <li><strong>What if you set <code>concurrency: 50</code> on a queue calling a third-party email API capped at 10 req/s?</strong> You will burst 50 simultaneous requests and get slammed with HTTP 429 rate-limit errors. Remember: <code>concurrency</code> caps <em>in-flight parallel jobs</em>, NOT <em>requests per second</em>. For API rate quotas, combine moderate <code>concurrency</code> with BullMQ's <code>limiter</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Lesson 5.2</a>).</li>
  <li><strong>What if a job needs 25 seconds to finish when <code>SIGTERM</code> arrives, while Docker's <code>stop_grace_period</code> is still at the default 10 seconds?</strong> Docker sends <code>SIGKILL</code> at second 10, cutting the job off mid-way. The job remains stranded in <code>active</code> until its lock expires and another Worker's stalled sweep rescues it (up to <code>lockDuration + stalledInterval</code>, 60 seconds by default), and then runs a second time. Keep jobs short, raise <code>stop_grace_period</code> above your longest job + buffer, and wire <code>AbortSignal</code> for long tasks.</li>
</ul>

<h3>6. How companies run Workers in production</h3>
<ul>
  <li><strong>Separate processes &amp; workload bulkheads:</strong> Production teams split fast interactive queues (<code>email-otp</code>, <code>booking-confirm</code>) from heavy batch/media queues (<code>media-resize</code>, <code>nightly-report</code>) into separate Worker deployments so a 10,000-image backlog can never delay a login email. Every Worker sets <code>name: &#96;&#36;{os.hostname()}-&#36;{process.pid}&#96;</code> so logs and <code>job.processedBy</code> map straight to a container/pod.</li>
  <li><strong>Count and share Redis connections before scaling:</strong> Remember Layer 1 above — passing a plain config object <code>{ host, port, maxRetriesPerRequest: null }</code> to every <code>new Worker()</code> opens <strong>2 Redis connections</strong> (<code>connection</code> + <code>blockingConnection</code>). If a service instantiates 15 Workers inside one process and you scale to 10 containers, that is <code>15 × 10 × 2 = 300</code> Redis connections just for Workers! In BullMQ 5 (<code>queue-base.js</code>), passing <strong>one shared <code>IORedis</code> instance</strong> (configured with <code>maxRetriesPerRequest: null</code>) to all 15 Workers in the same process lets them share <strong>1</strong> regular command connection while BullMQ only duplicates each Worker's <code>blockingConnection</code> — cutting usage nearly in half to <code>(1 + 15) × 10 = 160</code> connections. Always budget against Redis's <code>maxclients</code> and your cloud plan's connection cap (see <a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Lesson 8.3</a>).</li>
  <li><strong>Wire <code>worker.on('error')</code> separately from <code>worker.on('failed')</code>:</strong> Attach <code>worker.on('error', err =&gt; logger.error(err))</code> on every single Worker (and on any shared <code>IORedis</code> instance) to catch Redis outages, <code>could not renew lock</code> warnings from <code>LockManager</code>, and <code>close()</code> errors in your alerting pipeline, while using <code>worker.on('failed', (job, err) =&gt; ...)</code> for per-job business/application failures.</li>
  <li><strong>Deployment &amp; graceful-shutdown runbook:</strong> Use exec-form <code>CMD ["node", "dist/worker.js"]</code>; set <code>stop_grace_period</code> (Compose) or <code>terminationGracePeriodSeconds</code> (Kubernetes) higher than your p99 job duration; call <code>await worker.close()</code> before disconnecting databases; and pair every Worker PR with a mandatory code-review question: <em>"If <code>SIGKILL</code> hits right after line X, what happens when another Worker runs this job a second time?"</em></li>
  <li><strong>Monitor saturation, not just queue length:</strong> Track <code>waiting</code> depth, <code>active / (replicas × concurrency)</code> utilization, main event-loop lag (via Node's built-in <code>monitorEventLoopDelay</code> in <code>node:perf_hooks</code>), Worker RSS memory, and <code>stalled</code> events (any non-zero stalled rate means Workers are crashing or blocking the event loop).</li>
</ul>

<h3>7. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / OJT] What is the difference between setting <code>concurrency: 10</code> on one BullMQ Worker vs running 10 Worker processes with <code>concurrency: 1</code>?</strong>
    <ul>
      <li><em>Model answer:</em> One process with <code>concurrency: 10</code> shares a single Node.js event loop and CPU core — great for I/O-bound jobs (emails, HTTP calls) with minimal RAM overhead, but useless for CPU-bound work and has a single point of failure. Ten processes with <code>concurrency: 1</code> run across multiple CPU cores with full fault isolation, at the cost of 10× Node baseline RAM and 20 Redis connections.</li>
      <li><em>Follow-up "why" probe:</em> "Why does BullMQ require <code>maxRetriesPerRequest: null</code> on a Worker's Redis connection, and why does each Worker open two connections?" (Two separate reasons: (1) each Worker opens <strong>2 connections</strong> because <code>blockingConnection</code> blocks exclusively on <code>BZPOPMIN</code> against <code>:marker</code>, so regular Lua commands like <code>moveToActive</code> and <code>extendLocks</code> must run on the second connection; (2) <code>maxRetriesPerRequest: null</code> is required so that during a temporary Redis TCP disconnect, the Worker waits indefinitely for reconnect instead of letting <code>ioredis</code> flush queued commands with <code>MaxRetriesPerRequestError</code> after 20 reconnect attempts.)</li>
      <li><em>Common mistake:</em> Claiming <code>concurrency: 10</code> spawns 10 threads in Node.js — by default an inline processor runs all 10 jobs on the single main thread.</li>
    </ul>
  </li>
  <li><strong>[Fresher · 1–2 years] We raised <code>concurrency</code> from 5 to 50 on our email Worker, and suddenly jobs started failing with database pool timeouts. Why?</strong>
    <ul>
      <li><em>Model answer:</em> Raising Worker <code>concurrency</code> increased simultaneous in-flight DB queries past the Prisma/PostgreSQL connection pool limit (e.g., 10 connections). Jobs claimed locks in Redis and then piled up waiting for DB connections until pool timeouts fired. The fix is capping <code>concurrency</code> to match downstream pool capacity (and adding read replicas or batching if higher throughput is needed).</li>
      <li><em>Follow-up "why" probe:</em> "If we also hit HTTP 429 from our email vendor, should we lower <code>concurrency</code> to 1 or use a rate limiter?" (Lower concurrency only limits simultaneous requests, not requests per second; use BullMQ's <code>limiter</code> for per-second/minute quotas.)</li>
      <li><em>Common mistake:</em> Suggesting raising PostgreSQL <code>max_connections</code> to 500 without considering DB RAM and context-switching overhead.</li>
    </ul>
  </li>
  <li><strong>[Mid · 2–3 years] When would you choose BullMQ's sandboxed processor with <code>useWorkerThreads: true</code> vs <code>useWorkerThreads: false</code> (<code>child_process</code>)?</strong>
    <ul>
      <li><em>Model answer:</em> Both move CPU-heavy code off the main Worker event loop via <code>ChildPool</code> (reusing pooled workers rather than forking per job) so <code>LockManager</code> never stalls. Choose <code>worker_threads</code> for trusted JS/TS CPU work where lower RAM and faster startup matter; choose <code>child_process</code> for untrusted media/PDF parsing or native addons where an OOM or segfault must not crash the parent Worker process.</li>
      <li><em>Follow-up "why" probe:</em> "What breaks if you import your singleton Prisma client inside a sandboxed processor?" (Each child process/thread creates its own separate pool, multiplying DB connections by <code>concurrency × replicas</code>.)</li>
      <li><em>Common mistake:</em> Thinking BullMQ forks a brand-new OS process on every single job, or assuming <code>job</code> inside a sandboxed file is a direct Redis-connected <code>Job</code> instance instead of an IPC <code>SandboxedJob</code>.</li>
    </ul>
  </li>
  <li><strong>[Senior · 3+ years] Walk me through how you deploy a BullMQ Worker running 45-second video-export jobs with zero dropped jobs and zero duplicate work.</strong>
    <ul>
      <li><em>Model answer:</em> Use exec-form <code>CMD</code> so Node receives <code>SIGTERM</code> directly; guard the shutdown handler against duplicate signals; set container <code>stop_grace_period</code> &gt; 60 s; call <code>await worker.close()</code> so the Worker stops fetching new jobs while continuing to renew locks on active ones, and only disconnect DB/storage pools afterward. For jobs that may still exceed the grace window, declare all 3 inline processor parameters <code>async (job, token, signal)</code> (since <code>worker.js</code> checks <code>processor.length &gt;= 3</code> before passing <code>AbortSignal</code>), resume work from <code>(job.data.lastSavedStep ?? 0) + 1</code>, trigger <code>worker.cancelAllJobs()</code> a few seconds before <code>SIGKILL</code>, and on <code>signal.aborted</code> save the checkpoint via <code>job.updateData()</code> followed by <code>await job.moveToWait(token); throw new WaitingError();</code> so the job returns cleanly to <code>waiting</code> without burning <code>attemptsMade</code> or triggering false <code>failed</code> alerts; finally, keep every step idempotent in case a hard crash triggers stalled recovery.</li>
      <li><em>Follow-up "why" probe:</em> "What happens if your shutdown handler calls <code>Promise.all([worker.close(), prisma.$disconnect()])</code>?" (Prisma disconnects while active jobs are still finishing writes, causing mid-flight crashes and corrupted state.)</li>
      <li><em>Common mistake:</em> Relying only on Docker's default 10-second grace period or assuming <code>worker.close()</code> cancels jobs immediately (it waits for active jobs unless <code>force = true</code> or <code>cancelAllJobs()</code> is called).</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Copy the scripts from this lesson into a local folder (removing <code>batRedisTam</code>/<code>r.tat()</code> and pointing <code>connection</code> to your Docker <code>redis-queue</code> container on port <code>6380</code> with <code>password: 'dev_queue_secret'</code>, calling <code>await queue.obliterate({ force: true })</code> before re-runs on AOF Redis) — or run directly from the course repo. Run <code>01-do-concurrency-va-pool.mjs</code>, then edit Part B to change <code>downstreamLimit</code> from <code>4</code> to <code>8</code> while keeping <code>concurrency: 12</code>, re-run, and compare elapsed time and <code>peakInFlight(DB/SMTP)</code>.</li>
    <li>Save both <code>02-worker-con.mjs</code> and <code>02-nhieu-tien-trinh-worker.mjs</code> in the same directory and run <code>02-nhieu-tien-trinh-worker.mjs</code>. Observe the speedup of 3 OS processes (<code>concurrency: 2</code> each) over 1 process (<code>concurrency: 6</code>), verify <code>trùng=0</code>, and confirm each PID's job count adds up to 18.</li>
    <li>Save both <code>03-cpu-processor.mjs</code> and <code>03-sandboxed-processor.mjs</code> and run <code>03-sandboxed-processor.mjs</code>. Note the drop in <code>maxEventLoopLag</code> from Mode A (Inline) to Modes B &amp; C (Sandboxed), and confirm <code>ChildPool</code> reused 3 threads/PIDs across all 6 jobs.</li>
    <li>Save both <code>04-worker-tat-em.mjs</code> and <code>04-tat-em-chi-tiet.mjs</code> and run <code>04-tat-em-chi-tiet.mjs</code> (confirm Scenario B ends at <code>state=waiting</code>, <code>lastSavedStep=4</code>, <code>attemptsMade=0</code>). Then open <code>04-worker-tat-em.mjs</code> and temporarily move <code>dbConnected = false</code> <em>above</em> <code>await worker.close()</code> in <code>gracefulShutdown</code> — re-run and watch <code>worker.on('failed')</code> print <code>DB_CLOSED_TOO_EARLY</code> in Scenario A, then restore the correct order!</li>
  </ol>
  <p><strong>Done when:</strong> You have reproduced all four live measurements on your machine, seen <code>DB_CLOSED_TOO_EARLY</code> logged when closing the DB pool before <code>worker.close()</code>, verified Scenario B requeues cleanly to <code>waiting</code> with <code>attemptsMade=0</code>, and can explain when to scale via <code>concurrency</code>, multiple OS processes, or sandboxed processors.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Concurrency</span><span class="v">Maximum number of jobs a single BullMQ Worker instance processes simultaneously on its event loop (or via its <code>ChildPool</code>).</span></div>
  <div class="kv"><span class="k">I/O-bound vs CPU-bound</span><span class="v">Work that mostly waits on network/disk (scales with <code>concurrency</code>) vs work that saturates the CPU (requires multiple OS processes or threads).</span></div>
  <div class="kv"><span class="k">blockingConnection</span><span class="v">The second dedicated Redis connection each Worker opens to wait on <code>BZPOPMIN</code> against <code>ZSET :marker</code> without blocking regular Lua commands (separate from <code>maxRetriesPerRequest: null</code>, which prevents <code>ioredis</code> from failing commands after 20 reconnect attempts during a Redis outage).</span></div>
  <div class="kv"><span class="k">Horizontal scaling (Multi-process)</span><span class="v">Running multiple independent OS Worker processes/containers against the same Redis queue for multi-core parallelism and fault isolation.</span></div>
  <div class="kv"><span class="k">Sandboxed processor</span><span class="v">A Worker configured with a filesystem path string or a <code>URL</code> object (not a <code>'file://...'</code> string) instead of an inline function so BullMQ executes jobs in a pooled <code>child_process</code> or <code>worker_threads</code> worker.</span></div>
  <div class="kv"><span class="k">ChildPool</span><span class="v">BullMQ's internal pool that retains and reuses warm child processes or worker threads across jobs up to <code>concurrency</code>.</span></div>
  <div class="kv"><span class="k">Graceful shutdown</span><span class="v">Handling <code>SIGTERM</code>/<code>SIGINT</code> by stopping new job fetches (<code>worker.close()</code>), finishing active jobs, and only then closing DB/Redis resources.</span></div>
  <div class="kv"><span class="k">Cooperative cancellation (<code>AbortSignal</code>)</span><span class="v">Calling <code>worker.cancelAllJobs()</code> before a hard kill deadline so long jobs (declared with 3 params <code>(job, token, signal)</code>) detect <code>signal.aborted</code>, save a checkpoint, and return to <code>waiting</code> via <code>job.moveToWait(token)</code> + <code>WaitingError</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Every BullMQ <code>Worker</code> uses <strong>two</strong> Redis connections (regular command connection — shareable via one <code>IORedis</code> instance — plus a dedicated <code>blockingConnection</code> on <code>ZSET :marker</code>), runs <code>mainLoop</code> capped at <code>worker.concurrency</code>, renews locks via <code>LockManager</code>, and must attach <code>worker.on('error')</code> alongside <code>worker.on('failed')</code>.</li>
  <li>Raising <code>concurrency</code> accelerates I/O-bound jobs only up to your narrowest downstream bottleneck (PostgreSQL pool, SMTP limit, third-party quota) — going higher just parks extra jobs in RAM.</li>
  <li>For mixed CPU+I/O workloads and fault tolerance, run <strong>multiple OS Worker processes</strong>: Redis Lua scripts distribute jobs across PIDs automatically with zero duplicates and zero coordinator overhead.</li>
  <li>For CPU-heavy jobs inside a Worker, use a <strong>sandboxed processor</strong> (<code>ChildPool</code> with <code>worker_threads</code> or <code>child_process</code>) to keep the main event loop responsive (~2 ms lag vs hundreds of ms) so lock renewals never stall.</li>
  <li>Production graceful shutdown requires an idempotent signal guard, exec-form Docker <code>CMD</code>, <code>stop_grace_period</code> longer than your jobs, closing <code>Worker</code> <em>before</em> DB pools, and <code>AbortSignal</code> checkpoints for long tasks.</li>
  <li>Now that you control how Workers execute jobs, <a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">Lesson 1.3 — Job data and results</a> shows what you should (and should never) put inside <code>job.data</code> and <code>returnvalue</code>.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation — Workers, Concurrency &amp; Sandboxed Processors</span><span class="lc-sub">Official guide covering concurrency, sandboxed processors (child_process vs worker_threads), pausing workers, and graceful shutdown.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">BullMQ Source Code on GitHub (taskforcesh/bullmq)</span><span class="lc-sub">Inspect <code>worker.ts</code>, <code>child-pool.ts</code>, and <code>sandbox.ts</code> directly to verify <code>mainLoop</code>, <code>close(force)</code>, and <code>cancelAllJobs()</code> behavior.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation — Blocking Commands &amp; Client Connections</span><span class="lc-sub">Reference for Redis <code>BZPOPMIN</code> blocking semantics, client connection naming, and <code>maxclients</code> capacity planning.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.2 · BullMQ căn bản</span>
<h2>Bên trong một Worker BullMQ: concurrency, chạy nhiều tiến trình, sandboxed processor và tắt êm đúng chuẩn</h2>
<p class="lead">Ở <a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">Bài 1.1</a>, bạn đã nhìn thấy một job (công việc) đi qua các trạng thái trong Redis; giờ ta mở hẳn "động cơ" thật sự bốc và chạy job đó: <code>Worker</code> (tiến trình xử lý việc nền). Bài này giúp bạn hiểu rõ bên trong một Worker BullMQ 5 có hai kết nối Redis và vòng lặp chính <code>mainLoop</code> vận hành ra sao, tự tay đo xem tăng <code>concurrency</code> (số việc chạy song song trên một worker) bị kẹt lại thế nào sau một connection pool nhỏ, mở rộng việc nặng CPU bằng nhiều tiến trình hệ điều hành thật và <strong>sandboxed processor</strong> (bộ xử lý chạy trong hộp cát tách biệt dùng <code>ChildPool</code> của BullMQ với <code>worker_threads</code> và <code>child_process</code>), rồi tự dựng quy trình <strong>tắt êm (graceful shutdown)</strong> chuẩn production có chống gọi trùng và huỷ hợp tác bằng <code>AbortSignal</code>.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-5-worker-chet-va-van-hanh">Node.js — Bài 13.5: Khi worker chết: job treo, deploy và dọn dẹp</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">Bài 13.2: BullMQ cơ bản</a>: cách job sống sót sau <code>SIGKILL</code> nhờ cơ chế job treo (stalled), vì sao chặn event loop làm hỏng gia hạn khoá, đoạn mã <code>SIGTERM</code> cơ bản gọi <code>worker.close()</code>, dọn lịch sử bằng <code>removeOnComplete</code>, và so sánh nhập môn <code>concurrency</code> cho việc I/O so với việc CPU. Bài này không giảng lại các phần nhập môn đó — toàn bộ dung lượng đi sâu vào cấu tạo bên trong Worker, nút cổ chai connection pool phía sau, đổi <code>concurrency</code> động lúc đang chạy, đo nhiều tiến trình OS thật, cơ chế <code>ChildPool</code> của sandboxed processor, và quy trình tắt êm đầy đủ khi deploy thật.</p></div>

<h3>1. Bên trong một Worker BullMQ: hai kết nối Redis, mainLoop và cách concurrency thật sự vận hành</h3>
<p>Hãy tưởng tượng gian bếp của một quán ăn giờ cao điểm buổi trưa. Một <strong>tiến trình Worker</strong> giống như <strong>một đầu bếp</strong> đứng ở quầy, còn <strong><code>concurrency</code> (số việc đồng thời)</strong> là <strong>số bếp gas</strong> mà một mình đầu bếp đó nấu cùng lúc. Nếu món ăn là nồi súp tốn phần lớn thời gian chờ ninh nhỏ lửa (<strong>việc nặng I/O — I/O-bound</strong>: chờ truy vấn PostgreSQL, tải ảnh lên Cloudflare R2, chờ máy chủ SMTP gửi email), một đầu bếp hoàn toàn có thể trông 10 bếp cùng lúc và năng suất tăng gấp nhiều lần. Nhưng nếu món ăn cần thái rau liên tục bằng tay (<strong>việc nặng CPU — CPU-bound</strong>: nén/thu nhỏ ảnh, băm mật khẩu, xuất file PDF lớn), đặt thêm 10 cái thớt trước mặt vẫn vô ích — vì đầu bếp chỉ có đúng một đôi tay, chính là vòng lặp sự kiện (event loop) đơn luồng của JavaScript trong Node.js.</p>
<p>Mở mã nguồn <code>bullmq@5.81.6</code> (kiểm trực tiếp trong <code>classes/worker.js</code>), khi bạn gọi <code>new Worker(queueName, processor, opts)</code>, BullMQ dựng lên bốn tầng phối hợp chặt chẽ chứ không chỉ là một vòng <code>setInterval</code> đơn giản:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Mặt bằng thực thi</span><span class="lz-v">Chạy hàm bất đồng bộ nội tiến trình <code>async (job, token, signal)</code> ngay trên event loop của Worker, HOẶC chạy <strong>Sandboxed Processor</strong> (bộ xử lý hộp cát) qua <code>ChildPool</code> (tiến trình con <code>child_process</code> hoặc luồng con <code>worker_threads</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · LockManager &amp; Stalled Checker</span><span class="lz-v">Theo dõi mọi mã job đang <code>active</code> kèm token khoá và gia hạn khoá Redis mỗi <code>lockRenewTime</code> (mặc định bằng <code>lockDuration / 2</code> = 15.000 ms). Một bộ hẹn giờ riêng quét <code>moveStalledJobsToWait()</code> mỗi <code>stalledInterval</code> (mặc định 30.000 ms; học sâu ở <a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Bài 2.3</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · mainLoop &amp; AsyncFifoQueue</span><span class="lz-v">Giữ tối đa <code>worker._concurrency</code> (mặc định <code>1</code>) khe đang chạy cùng lúc thông qua <code>AsyncFifoQueue</code> (hàng đợi bất đồng bộ vào-trước-ra-trước). Ngay khi một job xong hoặc hỏng, kịch bản Lua kết thúc nguyên tử có thể bốc luôn job kế tiếp trong cùng một lượt đi-về Redis nếu vẫn còn khe trống.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Hai kết nối Redis song hành</span><span class="lz-v">Mỗi Worker mở <strong>hai</strong> kết nối Redis: một <code>connection</code> thường cho lệnh Lua (<code>moveToActive</code>, <code>extendLocks</code>, <code>moveToCompleted</code>) và một <code>blockingConnection</code> chuyên biệt ngồi chờ bằng lệnh <code>BZPOPMIN</code> (lệnh lấy phần tử nhỏ nhất có chờ chặn) trên khoá <code>ZSET :marker</code> (đã học ở Bài 1.1) đóng vai trò "chuông đánh thức" Worker trong tối đa <code>drainDelay</code> giây (mặc định <code>5</code>) khi hàng đợi rỗng và không có job trễ — trần <code>maximumBlockTimeout = 10</code> giây chỉ áp dụng khi chờ tới hạn của job <code>delayed</code> kế tiếp — rồi mới gọi <code>moveToActive</code> để bốc job từ <code>:wait</code>/<code>:prioritized</code>. Tách rõ <strong>hai lý do độc lập</strong>: (1) mở <strong>2 kết nối</strong> vì <code>BZPOPMIN</code> chiếm độc quyền socket của <code>blockingConnection</code> nên các lệnh Lua phải đi qua <code>connection</code> thứ hai; (2) <strong>bắt buộc</strong> đặt <code>maxRetriesPerRequest: null</code> vì lệnh <code>BZPOPMIN</code> chờ trên kết nối sống không kích hoạt retry, mà <code>maxRetriesPerRequest</code> của <code>ioredis</code> (mặc định <code>20</code>) đếm số lần thử nối lại khi mất kết nối TCP tới Redis trước khi xả hàng đợi lệnh bằng <code>MaxRetriesPerRequestError</code> — đặt <code>null</code> giúp Worker chờ Redis sống lại vô hạn thay vì tự bắn lỗi sau 20 lần reconnect.</span></div>
</div>

<p>Ba chi tiết thực dụng trong <code>bullmq@5.81.6</code> thường bị bỏ sót nếu chỉ đọc nhanh ví dụ mở đầu:</p>
<ul>
  <li><strong>Đặt tên cho Worker (<code>opts.name</code>):</strong> Truyền <code>name: 'labflow-io-c4'</code> (ở công ty hay đặt dạng <code>&#96;&#36;{os.hostname()}-&#36;{process.pid}&#96;</code>) sẽ tự động ghi tên Worker vào trường <code>pb</code> trong Hash Redis của job (đọc bằng <code>job.processedBy</code>) và gắn đuôi <code>:w:&lt;name&gt;</code> vào tên kết nối Redis. Khi có sự cố, bạn biết ngay container nào đã chạm vào job lỗi.</li>
  <li><strong>Đổi <code>concurrency</code> động ngay lúc đang chạy (<code>worker.concurrency = N</code>):</strong> Trong <code>worker.js</code>, <code>concurrency</code> là một getter/setter sống (nhận số hữu hạn <code>&gt;= 1</code>). Bạn có thể tăng hoặc hạ số việc song song (ví dụ bóp xuống 1 lúc bảo trì cơ sở dữ liệu) mà không cần khởi động lại tiến trình Worker.</li>
  <li><strong>Luôn gắn <code>worker.on('error', ...)</code> bên cạnh <code>worker.on('failed', ...)</code>:</strong> Hai sự kiện này bắt hai phạm vi lỗi khác hẳn nhau. <code>worker.on('failed', (job, err) =&gt; ...)</code> bắt lỗi do mã xử lý của từng job ném ra; còn <code>worker.on('error', (err) =&gt; ...)</code> bắt lỗi hạ tầng của bản thân Worker — như rớt kết nối Redis, cảnh báo <code>could not renew lock</code> từ <code>LockManager</code>, hay lỗi phát sinh trong <code>mainLoop</code>/<code>close()</code>. Bỏ trống <code>'error'</code> sẽ khiến lỗi hạ tầng rơi thẳng ra <code>console.error</code> thô nằm ngoài hệ thống log/cảnh báo (hoặc làm sập cả tiến trình nếu bạn dùng chung một đối tượng <code>ioredis</code> không có listener <code>'error'</code>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — kéo concurrency lên 100 mà không nhìn connection pool phía sau làm hệ thống tệ đi chứ không nhanh hơn.</strong> Giả sử Worker của <strong>LabFlow Notify</strong> đặt <code>concurrency: 100</code>, trong khi pool kết nối PostgreSQL của Prisma chỉ cho tối đa <code>connection_limit = 10</code> (hoặc máy chủ gửi email SMTP chỉ chịu 4 kết nối song song). Worker vẫn vui vẻ bốc đủ 100 job sang <code>active</code>, ôm cả 100 bộ dữ liệu và 100 khoá trong RAM, rồi 90 job nằm xếp hàng chờ kết nối DB — gây lỗi hết giờ chờ pool <code>P2024</code> của Prisma hoặc hết hạn khoá nếu chờ quá lâu! Công thức chọn trần an toàn cho <code>concurrency</code>: <code>min(số kết nối pool hoặc hạn mức phía sau ÷ số tiến trình worker, ngân sách RAM ÷ RAM đỉnh mỗi job)</code>.</p></div>

<p><strong>Cách chạy lại mọi demo trên máy bạn (macOS / Windows / Linux):</strong> Mọi con số trong bài được đo trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — máy bạn sẽ cho thời gian khác tuỳ CPU và từng lần chạy). Trên Node 22 LTS, tệp <code>.mjs</code> chạy thẳng bằng <code>node &lt;ten-tep&gt;.mjs</code> (nếu tự viết lại sang tệp <code>.ts</code> dùng cú pháp kiểu xoá được, Node chạy thẳng <code>.ts</code> mặc định từ Node 22.18+ / 23.6+, bản 22 cũ hơn thêm cờ <code>--experimental-strip-types</code>). Trong bộ chạy nội bộ của bài, hàm <code>batRedisTam</code> bật Redis tạm ở cổng <code>18634–18637</code> rồi tự tắt trong <code>finally</code>. <strong>Nếu bạn đang học trên web</strong> (không có sẵn thư mục nội bộ <code>chay/</code> hay <code>cong-cu/redis-tam.mjs</code>), hãy chép các tệp demo (đủ cả cặp tệp điều khiển + tệp con với Demo 2, 3, 4) sang một thư mục riêng trên máy, bỏ dòng import/gọi <code>batRedisTam</code> và <code>r.tat()</code>, trỏ <code>connection</code> vào container Docker <code>redis-queue</code> đã dựng ở <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">Bài 0.2</a> (<code>{ host: '127.0.0.1', port: 6380, password: 'dev_queue_secret', maxRetriesPerRequest: null }</code> — Demo 2 và Demo 4 tự chuyển tiếp <code>connection.password</code> xuống tiến trình con qua <code>REDIS_PASSWORD</code> để không nổ <code>NOAUTH</code>), và gọi <code>await queue.obliterate({ force: true })</code> ở đầu script khi chạy lặp lại trên Redis bật AOF để không cộng dồn job <code>waiting</code> cũ (ví dụ 3 job chờ của Kịch bản A trong Demo 4).</p>

<p>Ta chạy <strong>Demo 1</strong> để tự mắt đo 3 tình huống trên Redis thật: (A) tăng <code>concurrency</code> từ 1 → 4 → 12 khi không có nút cổ chai; (B) giữ nguyên <code>concurrency: 12</code> nhưng đặt một DB/SMTP pool tối đa 4 khe phía sau; và (C) đổi <code>worker.concurrency</code> từ 1 lên 6 ngay giữa lúc hàng đợi đang chạy:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-1-2-worker/01-do-concurrency-va-pool.mjs</span>
<span class="tok-comment">// Đo concurrency trên job I/O (LabFlow Notify), đo nút cổ chai DB/SMTP pool (max 4 slot),</span>
<span class="tok-comment">// đổi worker.concurrency lúc đang chạy, và kiểm tra trường job.processedBy (pb trong Redis).</span>
import { Queue, Worker, QueueEvents } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const timer = setTimeout(() =&gt; process.exit(1), 20000);
timer.unref();

<span class="tok-comment">// Mô phỏng pool kết nối PostgreSQL / cổng gửi email chỉ chịu tối đa limit lượt song song</span>
function createSemaphore(limit) {
  let inUse = 0;
  let peak = 0;
  const waiters = [];
  return {
    get peak() { return peak; },
    async run(fn) {
      if (inUse &gt;= limit) await new Promise((res) =&gt; waiters.push(res));
      inUse++;
      if (inUse &gt; peak) peak = inUse;
      try {
        return await fn();
      } finally {
        inUse--;
        const next = waiters.shift();
        if (next) next();
      }
    },
  };
}

async function runIOBench({ connection, queueName, concurrency, jobCount, ioMs, downstreamLimit }) {
  const queue = new Queue(queueName, { connection });
  const events = new QueueEvents(queueName, { connection });
  await events.waitUntilReady();

  const pool = downstreamLimit ? createSemaphore(downstreamLimit) : null;
  let activeNow = 0;
  let peakActive = 0;
  let doneCount = 0;
  let resolveAll;
  const allDone = new Promise((res) =&gt; { resolveAll = res; });

  const worker = new Worker(
    queueName,
    async (job) =&gt; {
      activeNow++;
      if (activeNow &gt; peakActive) peakActive = activeNow;
      try {
        if (pool) {
          await pool.run(() =&gt; sleep(ioMs));
        } else {
          await sleep(ioMs);
        }
        return { bookingId: job.data.bookingId, sent: true };
      } finally {
        activeNow--;
      }
    },
    { connection, concurrency, name: &#96;labflow-io-c&#36;{concurrency}&#96; },
  );

  worker.on('completed', () =&gt; {
    doneCount++;
    if (doneCount === jobCount) resolveAll();
  });
  worker.on('error', (err) =&gt; console.error(&#96;[worker &#36;{queueName}] LỖI:&#96;, err.message));

  await worker.waitUntilReady();

  const start = performance.now();
  await queue.addBulk(
    Array.from({ length: jobCount }, (_, i) =&gt; ({
      name: 'booking-confirm',
      data: { bookingId: &#96;BK-&#36;{i + 1}&#96;, room: 'Lab-302' },
    })),
  );
  await allDone;
  const elapsedMs = Math.round(performance.now() - start);
  const throughput = ((jobCount / elapsedMs) * 1000).toFixed(1);

  const sampleJob = await queue.getJob('1');
  const processedBy = sampleJob?.processedBy ?? null;

  await worker.close();
  await events.close();
  await queue.close();

  return { elapsedMs, throughput, peakActive, peakDownstream: pool ? pool.peak : peakActive, processedBy };
}

const r = await batRedisTam(18634);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };

try {
  console.log('=== PHẦN A: 24 job I/O (120ms/job) — không có nút cổ chai phía sau ===');
  for (const c of [1, 4, 12]) {
    const res = await runIOBench({
      connection, queueName: &#96;labflow-io-c&#36;{c}&#96;, concurrency: c,
      jobCount: 24, ioMs: 120, downstreamLimit: null,
    });
    console.log(
      &#96;concurrency=&#36;{String(c).padStart(2)} | thời gian=&#36;{String(res.elapsedMs).padStart(4)}ms | tốc độ=&#36;{res.throughput.padStart(5)} job/s | peakActive=&#36;{String(res.peakActive).padStart(2)} | processedBy=&#36;{res.processedBy}&#96;,
    );
  }

  console.log('&#92;n=== PHẦN B: Cùng 24 job với concurrency=12 nhưng DB/SMTP pool chỉ có 4 kết nối ===');
  const capped = await runIOBench({
    connection, queueName: 'labflow-io-capped', concurrency: 12,
    jobCount: 24, ioMs: 120, downstreamLimit: 4,
  });
  console.log(
    &#96;concurrency=12 (pool=4) | thời gian=&#36;{String(capped.elapsedMs).padStart(4)}ms | tốc độ=&#36;{capped.throughput.padStart(5)} job/s | peakActive(worker)=&#36;{capped.peakActive} | peakInFlight(DB/SMTP)=&#36;{capped.peakDownstream}&#96;,
  );

  console.log('&#92;n=== PHẦN C: Đổi worker.concurrency động lúc đang chạy (1 -&gt; 6) ===');
  const dynQueue = new Queue('labflow-dynamic-c', { connection });
  let active = 0, maxBefore = 0, maxAfter = 0, phase = 'before', finished = 0, doneDynamic;
  const dynAllDone = new Promise((res) =&gt; { doneDynamic = res; });

  const dynWorker = new Worker(
    'labflow-dynamic-c',
    async (job) =&gt; {
      active++;
      if (phase === 'before' &amp;&amp; active &gt; maxBefore) maxBefore = active;
      if (phase === 'after' &amp;&amp; active &gt; maxAfter) maxAfter = active;
      await sleep(100);
      active--;
      return { id: job.id };
    },
    { connection, concurrency: 1, name: 'labflow-dyn' },
  );

  dynWorker.on('completed', () =&gt; {
    finished++;
    if (finished === 3) {
      phase = 'after';
      dynWorker.concurrency = 6;
      console.log(&#96;Đã đổi dynWorker.concurrency: 1 -&gt; &#36;{dynWorker.concurrency} (không khởi động lại worker)&#96;);
    }
    if (finished === 15) doneDynamic();
  });
  dynWorker.on('error', (err) =&gt; console.error('[dynWorker] LỖI:', err.message));

  await dynWorker.waitUntilReady();
  await dynQueue.addBulk(Array.from({ length: 15 }, (_, i) =&gt; ({ name: 'notify', data: { seq: i + 1 } })));
  await dynAllDone;
  console.log(&#96;Peak song song trước khi đổi=&#36;{maxBefore} | Peak song song sau khi đổi=&#36;{maxAfter} | tổng xong=&#36;{finished}&#96;);

  await dynWorker.close();
  await dynQueue.close();
} finally {
  await r.tat();
}</code></pre>

<div class="out">=== PHẦN A: 24 job I/O (120ms/job) — không có nút cổ chai phía sau ===
concurrency= 1 | thời gian=2949ms | tốc độ=  8.1 job/s | peakActive= 1 | processedBy=labflow-io-c1
concurrency= 4 | thời gian= 737ms | tốc độ= 32.6 job/s | peakActive= 4 | processedBy=labflow-io-c4
concurrency=12 | thời gian= 246ms | tốc độ= 97.6 job/s | peakActive=12 | processedBy=labflow-io-c12

=== PHẦN B: Cùng 24 job với concurrency=12 nhưng DB/SMTP pool chỉ có 4 kết nối ===
concurrency=12 (pool=4) | thời gian= 733ms | tốc độ= 32.7 job/s | peakActive(worker)=12 | peakInFlight(DB/SMTP)=4

=== PHẦN C: Đổi worker.concurrency động lúc đang chạy (1 -&gt; 6) ===
Đã đổi dynWorker.concurrency: 1 -&gt; 6 (không khởi động lại worker)
Peak song song trước khi đổi=1 | Peak song song sau khi đổi=6 | tổng xong=15</div>

<p>Đọc Phần A và Phần B đặt cạnh nhau (một lần chạy đo trên máy soạn: macOS arm64, Node v26.8.1). Khi không có nút cổ chai, tăng <code>concurrency</code> từ 1 lên 12 rút thời gian từ <strong>2.949 ms xuống 246 ms</strong> (nhanh gấp 12 lần). Nhưng ngay khi đặt DB/SMTP pool 4 kết nối ở Phần B, <code>concurrency=12</code> chạy hết <strong>733 ms</strong> — gần như y hệt <code>concurrency=4</code> (<strong>737 ms</strong>) — trong khi <code>peakActive(worker)=12</code> cho thấy có tới 8 job thừa đang nằm chiếm RAM trong Worker mà chẳng làm được gì ngoài chờ pool! Còn Phần C chứng minh <code>dynWorker.concurrency = 6</code> mở rộng khe chạy từ 1 lên 6 ngay tức thì mà không cần tắt bật lại Worker.</p>

<h3>2. Chạy nhiều tiến trình OS Worker (multi-process): mở rộng ngang mà không cần bộ điều phối</h3>
<p>Khi job của bạn không chỉ ngồi chờ mạng — ví dụ kiểm chữ ký/băm ảnh minh chứng thiết bị phòng lab, dựng file PDF giấy xác nhận đặt phòng — hoặc bạn muốn chịu lỗi tốt hơn để một tiến trình sập không làm tê liệt cả hàng đợi, thay vì giao 20 cái bếp cho một đầu bếp, bạn <strong>thuê thêm đầu bếp</strong>: chạy nhiều tiến trình Node.js Worker (hoặc nhiều container Docker) độc lập cùng nối vào một máy chủ Redis và cùng tên hàng đợi.</p>
<p>Điểm đẹp nhất của mô hình <strong>competing consumers (người tiêu thụ tranh việc)</strong> trong BullMQ — cùng tư tưởng với nhóm tiêu thụ ở <a href="/courses/redis/learn?lessonSlug=rd-8-3-consumer-group">Redis — Bài 8.3</a> — là <strong>không cần bầu lãnh đạo, không cần cân bằng tải, không cần chia vùng tĩnh</strong>. Mỗi tiến trình OS Worker có vùng nhớ V8 riêng, event loop riêng, và được hệ điều hành xếp lịch lên các nhân CPU khác nhau. Khi phiếu việc rơi vào <code>:wait</code>, tiến trình nào tới Redis trước sẽ chạy kịch bản Lua <code>moveToActive</code> nguyên tử và giành quyền sở hữu duy nhất qua <code>:&lt;id&gt;:lock</code>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Producer (API)</span><span class="lz-t">Đẩy 18 job vào :wait</span><span class="lz-d">Express đẩy 18 phiếu <code>proof-verify</code> vào Redis trong vài mili-giây rồi trả HTTP 202 (xem <a href="/courses/api-design/learn?lessonSlug=api-10-1-worker">API Design 10.2</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Redis Broker</span><span class="lz-t">Lua bốc việc nguyên tử</span><span class="lz-d">Mỗi lệnh <code>moveToActive</code> chuyển đúng một ID sang <code>:active</code> và đóng dấu <code>processedBy</code> — không bao giờ phát trùng cho hai tiến trình.</span></div>
  <div class="lz-step"><span class="lz-k">3 tiến trình OS</span><span class="lz-t">PID A · PID B · PID C</span><span class="lz-d">Ba tiến trình Node riêng biệt (mỗi cái <code>concurrency: 2</code> = tổng 6 khe) băm dữ liệu song song thật sự trên nhiều nhân CPU.</span></div>
  <div class="lz-step"><span class="lz-k">Cô lập lỗi</span><span class="lz-t">Chết một, hai cái còn lại gánh</span><span class="lz-d">Nếu PID B văng lỗi chưa bắt hoặc hết RAM (OOM), PID A và PID C vẫn chạy bình thường và tự cứu job bị treo của PID B.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Mô hình mở rộng</th>
      <th>Số Event Loop / Nhân CPU</th>
      <th>Chi phí RAM</th>
      <th>Hợp nhất cho loại việc nào</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1 tiến trình × <code>concurrency</code> cao</strong> (mở rộng dọc)</td>
      <td>1 event loop (1 nhân CPU cho JS)</td>
      <td>Thấp nhất (chỉ 1 runtime V8)</td>
      <td>Việc thuần I/O (gọi webhook HTTP, gửi email SMTP, ghi DB)</td>
    </tr>
    <tr>
      <td><strong>M tiến trình × <code>concurrency</code> vừa</strong> (mở rộng ngang)</td>
      <td>M event loop (tối đa M nhân CPU)</td>
      <td>Trung bình (M × RAM nền Node + pool)</td>
      <td>Việc hỗn hợp CPU + I/O, cần chịu lỗi cao và deploy cuốn chiếu không gián đoạn</td>
    </tr>
    <tr>
      <td><strong>Tách hàng đợi riêng + tiến trình riêng</strong> (vách ngăn — bulkhead)</td>
      <td>Độc lập theo nhóm công việc</td>
      <td>Tách riêng theo từng nhóm</td>
      <td>Tránh đợt nén ảnh/PDF nặng làm nghẽn email đặt lại mật khẩu khẩn cấp</td>
    </tr>
  </tbody>
</table>

<p>Ta kiểm chứng sự khác biệt giữa <strong>1 tiến trình × <code>concurrency: 6</code></strong> với <strong>3 tiến trình OS thật × <code>concurrency: 2</code></strong> (cùng tổng 6 khe chạy!) trong <strong>Demo 2</strong>. Tệp Worker con (<code>02-worker-con.mjs</code>) chạy băm CPU thật bằng <code>pbkdf2Sync</code> kèm bước chờ I/O 30 ms, còn tệp điều khiển (<code>02-nhieu-tien-trinh-worker.mjs</code>) dùng <code>node:child_process</code> <code>fork</code> để bật 1 so với 3 tiến trình độc lập:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-1-2-worker/02-worker-con.mjs (tiến trình Worker OS độc lập dùng cho Demo 2)</span>
import { pbkdf2Sync } from 'node:crypto';
import { Worker } from 'bullmq';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const port = Number(process.env.REDIS_PORT);
const password = process.env.REDIS_PASSWORD || undefined;
const queueName = process.env.QUEUE_NAME;
const workerName = process.env.WORKER_NAME;
const concurrency = Number(process.env.CONCURRENCY || 2);

const connection = {
  host: '127.0.0.1',
  port,
  ...(password ? { password } : {}),
  maxRetriesPerRequest: null,
};
let handled = 0;

const worker = new Worker(
  queueName,
  async (job) =&gt; {
    <span class="tok-comment">// Kết hợp tác vụ CPU thật (tạo mã băm / kiểm chữ ký ảnh minh chứng) + bước chờ I/O ngắn</span>
    const digest = pbkdf2Sync(&#96;booking-&#36;{job.data.bookingId}&#96;, 'labflow-salt', 450000, 32, 'sha256')
      .toString('hex')
      .slice(0, 10);
    await sleep(30);
    handled++;
    return { pid: process.pid, workerName, digest };
  },
  { connection, concurrency, name: workerName },
);

worker.on('error', (err) =&gt; console.error(&#96;[&#36;{workerName}] LỖI:&#96;, err.message));

await worker.waitUntilReady();
process.send?.({ type: 'ready', pid: process.pid, workerName });

process.on('message', async (msg) =&gt; {
  if (msg?.type === 'stop') {
    await worker.close();
    process.send?.({ type: 'stopped', pid: process.pid, workerName, handled });
    process.exit(0);
  }
});</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-1-2-worker/02-nhieu-tien-trinh-worker.mjs (tệp điều khiển so sánh 1 tiến trình x 6 vs 3 tiến trình OS x 2)</span>
import { fork } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { Queue, QueueEvents } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const timer = setTimeout(() =&gt; process.exit(1), 20000);
timer.unref();

const __dirname = dirname(fileURLToPath(import.meta.url));
const workerScript = join(__dirname, '02-worker-con.mjs');

async function runMultiProcess({ connection, queueName, processCount, concurrencyPerProc, jobCount }) {
  const queue = new Queue(queueName, { connection });
  const events = new QueueEvents(queueName, { connection });
  await events.waitUntilReady();

  const children = [];
  for (let i = 1; i &lt;= processCount; i++) {
    const child = fork(workerScript, [], {
      env: {
        ...process.env,
        REDIS_PORT: String(connection.port),
        ...(connection.password ? { REDIS_PASSWORD: connection.password } : {}),
        QUEUE_NAME: queueName,
        WORKER_NAME: &#96;labflow-p&#36;{processCount}-w&#36;{i}&#96;,
        CONCURRENCY: String(concurrencyPerProc),
      },
    });
    await new Promise((res, rej) =&gt; {
      child.once('message', (m) =&gt; (m?.type === 'ready' ? res(m) : null));
      child.once('error', rej);
    });
    children.push(child);
  }

  let completed = 0;
  const seenIds = new Set();
  let duplicates = 0;
  let resolveAll;
  const allDone = new Promise((res) =&gt; { resolveAll = res; });

  events.on('completed', ({ jobId }) =&gt; {
    if (seenIds.has(jobId)) duplicates++;
    seenIds.add(jobId);
    completed++;
    if (completed === jobCount) resolveAll();
  });

  const start = performance.now();
  await queue.addBulk(
    Array.from({ length: jobCount }, (_, i) =&gt; ({
      name: 'proof-verify',
      data: { bookingId: &#96;LF-&#36;{100 + i}&#96; },
    })),
  );
  await allDone;
  const elapsedMs = Math.round(performance.now() - start);

  <span class="tok-comment">// Dừng êm từng tiến trình con và thu số liệu phân bổ</span>
  const stats = await Promise.all(
    children.map(
      (child) =&gt;
        new Promise((res) =&gt; {
          child.once('message', (m) =&gt; res(m));
          child.send({ type: 'stop' });
        }),
    ),
  );

  <span class="tok-comment">// Kiểm tra trường processedBy (pb) trên 3 job đầu trong Redis</span>
  const samples = [];
  for (const id of ['1', '2', '3']) {
    const j = await queue.getJob(id);
    samples.push(&#96;job#&#36;{id}-&gt;&#36;{j?.processedBy}&#96;);
  }

  await events.close();
  await queue.close();
  return { elapsedMs, stats, duplicates, samples };
}

const r = await batRedisTam(18635);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
try {
  console.log('=== SO SÁNH 1 TIẾN TRÌNH (concurrency=6) VS 3 TIẾN TRÌNH OS (concurrency=2 × 3 = 6 slot) ===');
  const single = await runMultiProcess({
    connection,
    queueName: 'labflow-mp-1proc',
    processCount: 1,
    concurrencyPerProc: 6,
    jobCount: 18,
  });
  console.log(
    &#96;1 tiến trình (concurrency=6) : &#36;{single.elapsedMs}ms | trùng=&#36;{single.duplicates} | phân bổ: &#36;{single.stats.map((s) =&gt; &#96;&#36;{s.workerName}(pid=&#36;{s.pid})=&#36;{s.handled}&#96;).join(', ')}&#96;,
  );

  const multi = await runMultiProcess({
    connection,
    queueName: 'labflow-mp-3proc',
    processCount: 3,
    concurrencyPerProc: 2,
    jobCount: 18,
  });
  const speedup = (single.elapsedMs / multi.elapsedMs).toFixed(2);
  console.log(
    &#96;3 tiến trình (concurrency=2) : &#36;{multi.elapsedMs}ms | trùng=&#36;{multi.duplicates} | tăng tốc=&#36;{speedup}x&#96;,
  );
  console.log(
    &#96;Phân bổ theo PID             : &#36;{multi.stats.map((s) =&gt; &#96;&#36;{s.workerName}(pid=&#36;{s.pid})=&#36;{s.handled}&#96;).join(' | ')}&#96;,
  );
  console.log(&#96;Trường processedBy (Redis)   : &#36;{multi.samples.join(', ')}&#96;);
} finally {
  await r.tat();
}</code></pre>

<div class="out">=== SO SÁNH 1 TIẾN TRÌNH (concurrency=6) VS 3 TIẾN TRÌNH OS (concurrency=2 × 3 = 6 slot) ===
1 tiến trình (concurrency=6) : 1034ms | trùng=0 | phân bổ: labflow-p1-w1(pid=47015)=18
3 tiến trình (concurrency=2) : 365ms | trùng=0 | tăng tốc=2.83x
Phân bổ theo PID             : labflow-p3-w1(pid=47019)=6 | labflow-p3-w2(pid=47020)=6 | labflow-p3-w3(pid=47023)=6
Trường processedBy (Redis)   : job#1-&gt;labflow-p3-w3, job#2-&gt;labflow-p3-w1, job#3-&gt;labflow-p3-w2</div>

<p>Nhìn kỹ kết quả một lần chạy đo thật trên máy soạn (macOS arm64, Node v26.8.1): cả hai lần đều có <strong>đúng 6 khe concurrency</strong>, nhưng chia ra 3 tiến trình OS rút thời gian từ <strong>1.034 ms xuống 365 ms (nhanh gấp 2,83 lần)</strong>! Redis chia đều 18 job cho 3 PID độc lập (6 + 6 + 6) với <strong>0 job trùng</strong>, và đọc thẳng trường <code>job.processedBy</code> từ Redis thấy ngay Worker nào đã làm <code>job#1</code>, <code>job#2</code>, <code>job#3</code>.</p>
<p>Trên Docker Compose, bạn chạy các tiến trình Worker này thành dịch vụ riêng cạnh Express API (xem thêm <a href="/courses/docker/learn?lessonSlug=dk-10-3-api-migration">Docker — Bài 10.3</a> và <a href="/courses/background-jobs/learn?lessonSlug=job-8-2-docker">Bài 8.2</a> để vận hành trọn gói; <em>đoạn YAML dưới đây không chạy trong bài vì môi trường soạn không có Docker — hành vi chạy nhiều tiến trình tương đương vừa đo thật ở Demo 2 phía trên</em>):</p>

<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.yml (minh hoạ — cần Docker; hành vi nhiều tiến trình tương đương đã chạy ở Demo 2)</span>
services:
  api:
    image: labflow-backend:latest
    command: ["node", "dist/api.js"]
  worker-notify:
    image: labflow-backend:latest
    command: ["node", "dist/worker-notify.js"]   <span class="tok-comment"># dạng exec để Node nhận trực tiếp SIGTERM ở PID 1</span>
    stop_grace_period: 45s                       <span class="tok-comment"># dài hơn job lâu nhất + khoảng dự phòng</span>
    deploy:
      replicas: 3                                <span class="tok-comment"># 3 container OS độc lập cùng bốc từ một hàng đợi</span>
    environment:
      WORKER_CONCURRENCY: "4"</code></pre>

<h3>3. Sandboxed Processor trong BullMQ: đẩy việc nặng CPU sang child_process hoặc worker_threads</h3>
<p>Giả sử hàng đợi của bạn thỉnh thoảng phải xử lý tác vụ đốt CPU (thu nhỏ ảnh minh chứng thiết bị lab, dựng file PDF, đọc tệp CSV lớn) và bạn muốn bảo vệ event loop của tiến trình Worker chính — để bộ gia hạn khoá <code>LockManager</code> không bao giờ bị đóng băng làm treo hàng loạt job khác (nhớ lại <a href="/courses/nodejs/learn?lessonSlug=nodejs-2-4-chan-event-loop">Node.js 2.4</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-2-5-worker-threads">2.5</a>). BullMQ tích hợp sẵn tính năng <strong>Sandboxed Processor (bộ xử lý hộp cát)</strong>: thay vì truyền một hàm JS vào <code>new Worker()</code>, bạn truyền <strong>chuỗi đường dẫn tệp hệ thống hoặc một đối tượng <code>URL</code></strong> (ví dụ <code>new URL('./03-cpu-processor.mjs', import.meta.url)</code> — <em>không</em> truyền chuỗi <code>'file://...'</code>, vì <code>worker.js</code> kiểm tra <code>processor instanceof URL</code>; truyền chuỗi thường khiến <code>instanceof URL</code> bằng <code>false</code> và <code>fs.existsSync('file:///...')</code> trả <code>false</code>, ném ngay <code>Error: File file:///... does not exist</code>; đồng thời trên Windows dùng ESM bắt buộc truyền đối tượng <code>new URL(...)</code> vì lệnh <code>import()</code> trong <code>child-processor.js</code> không nhận đường dẫn dạng <code>C:&#92;...</code>) có <code>export default async function (job)</code>.</p>
<p>Đọc thẳng mã nguồn <code>classes/worker.js</code>, <code>classes/sandbox.js</code> và <code>classes/child-pool.js</code> của <code>bullmq@5.81.6</code> làm rõ ba sự thật quan trọng mà nhiều bài blog cũ nói sai:</p>
<ol>
  <li><strong>Tái sử dụng trong bể (<code>ChildPool</code>), KHÔNG phải fork mới mỗi job:</strong> BullMQ quản lý một <code>ChildPool</code> (<code>retain()</code> / <code>release()</code>) giữ sẵn các tiến trình con hoặc luồng con đã khởi động để dùng lại giữa các job, mở rộng tối đa bằng <code>concurrency</code>. Nó <em>không</em> sinh tiến trình OS mới toanh cho từng job lẻ.</li>
  <li><strong>Hai chế độ cô lập qua cờ <code>useWorkerThreads</code>:</strong> Mặc định (<code>useWorkerThreads: false</code>), BullMQ tạo tiến trình con bằng <code>child_process.fork</code> (tuỳ chỉnh qua <code>workerForkOptions</code>) — nếu tiến trình con bị lỗi bộ nhớ (OOM) hay sập thư viện C++, tiến trình Worker cha vẫn sống và chỉ đánh hỏng đúng job đó. Đặt <code>useWorkerThreads: true</code> sẽ dùng <code>worker_threads</code> của Node (tuỳ chỉnh qua <code>workerThreadsOptions</code>; xem thêm <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-4-3-node">Hệ điều hành cho Dev 4.3</a>) — ít tốn RAM hơn và bật nhanh hơn, chạy JS trên luồng OS riêng, nhưng dùng chung không gian bộ nhớ của tiến trình cha.</li>
  <li><strong><code>SandboxedJob</code> là bản đại diện giao tiếp qua IPC (liên lạc liên tiến trình):</strong> Trong tệp xử lý hộp cát, tham số <code>job</code> là đối tượng <code>SandboxedJob</code> đã tuần tự hoá chứ không phải đối tượng <code>Job</code> nối thẳng Redis. Các hàm <code>job.updateProgress()</code>, <code>job.log()</code>, <code>job.updateData()</code> gửi thông điệp IPC về cho Worker cha để cha chạy lệnh Redis hộ. Và tệp hộp cát không chạm được vào biến cục bộ hay closure của tệp cha!</li>
</ol>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">Inline Processor — hàm <code>async (job) =&gt; { ... }</code></div><div class="lz-nsub">Chạy ngay trên event loop của Worker. Không tốn chi phí IPC và dùng chung pool DB/HTTP trực tiếp, nhưng mọi đoạn CPU đồng bộ sẽ làm đơ <code>LockManager</code> và dễ gây job treo (stalled). Hợp cho hàng đợi thuần I/O.</div></div></div>
  <div class="lz-node"><span class="lz-badge">B</span><div class="lz-nbody"><div class="lz-ntitle">Sandboxed <code>worker_threads</code> — đường dẫn tệp + <code>useWorkerThreads: true</code></div><div class="lz-nsub">Chạy trong luồng OS lấy từ <code>ChildPool</code> thuộc cùng PID. Giữ độ trễ event loop chính sát 0 ms mà tốn ít RAM hơn <code>fork</code>. Hợp cho việc tính toán JS/TS đáng tin cậy (băm, xử lý JSON/CSV, nén).</div></div></div>
  <div class="lz-node"><span class="lz-badge">C</span><div class="lz-nbody"><div class="lz-ntitle">Sandboxed <code>child_process</code> — đường dẫn tệp + <code>useWorkerThreads: false</code> (mặc định)</div><div class="lz-nsub">Chạy trong tiến trình OS riêng (PID khác hẳn cha). Cô lập bộ nhớ tuyệt đối: sập thư viện native hay OOM chỉ giết đúng tiến trình con, Worker cha vẫn sống. Hợp cho tệp người dùng tải lên, xử lý ảnh/PDF nặng hoặc thư viện native dễ rò RAM.</div></div></div>
</div>

<p>Ta đo trực tiếp cả ba chế độ trong <strong>Demo 3</strong> với 6 job nặng CPU của <strong>LabFlow Notify</strong> (<code>concurrency: 3</code>), đồng thời đặt một nhịp tim 40 ms đo <strong>độ trễ event loop (event loop lag)</strong> của tiến trình Worker chính:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-1-2-worker/03-cpu-processor.mjs (tệp xử lý độc lập cho chế độ sandboxed)</span>
import { pbkdf2Sync } from 'node:crypto';
import { threadId } from 'node:worker_threads';

export default async function (job) {
  const hash = pbkdf2Sync(&#96;photo-&#36;{job.data.photoId}&#96;, 'labflow-cpu-salt', 850000, 32, 'sha256')
    .toString('hex')
    .slice(0, 12);
  await job.updateProgress(100);
  return { photoId: job.data.photoId, hash, pid: process.pid, threadId };
}</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-1-2-worker/03-sandboxed-processor.mjs (so sánh Inline vs worker_threads vs child_process)</span>
import { pbkdf2Sync } from 'node:crypto';
import { Queue, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const timer = setTimeout(() =&gt; process.exit(1), 20000);
timer.unref();

const processorUrl = new URL('./03-cpu-processor.mjs', import.meta.url);

async function runCase({ label, connection, queueName, processor, concurrency, useWorkerThreads, jobCount }) {
  const queue = new Queue(queueName, { connection });
  const results = [];
  let resolveAll;
  const allDone = new Promise((res) =&gt; { resolveAll = res; });

  <span class="tok-comment">// Đo độ trễ event loop của tiến trình Worker chính bằng nhịp tim 40ms</span>
  let maxLagMs = 0;
  let expectedTick = performance.now() + 40;
  const hb = setInterval(() =&gt; {
    const now = performance.now();
    const lag = Math.max(0, now - expectedTick);
    if (lag &gt; maxLagMs) maxLagMs = lag;
    expectedTick = now + 40;
  }, 40);

  const worker = new Worker(queueName, processor, { connection, concurrency, useWorkerThreads });
  worker.on('completed', (_job, returnvalue) =&gt; {
    results.push(returnvalue);
    if (results.length === jobCount) resolveAll();
  });
  worker.on('error', (err) =&gt; console.error(&#96;[&#36;{label.trim()}] LỖI:&#96;, err.message));

  await worker.waitUntilReady();
  const start = performance.now();
  await queue.addBulk(Array.from({ length: jobCount }, (_, i) =&gt; ({
    name: 'proof-resize', data: { photoId: &#96;IMG-&#36;{i + 1}&#96; },
  })));
  await allDone;
  const elapsedMs = Math.round(performance.now() - start);
  clearInterval(hb);

  const uniquePids = [...new Set(results.map((x) =&gt; x.pid))];
  const uniqueThreads = [...new Set(results.map((x) =&gt; x.threadId))];
  await worker.close();
  await queue.close();

  console.log(
    &#96;&#36;{label} | thời gian=&#36;{String(elapsedMs).padStart(4)}ms | maxEventLoopLag=&#36;{String(Math.round(maxLagMs)).padStart(3)}ms | parentPid=&#36;{process.pid} | execPids=[&#36;{uniquePids.join(',')}] | threadIds=[&#36;{uniqueThreads.join(',')}]&#96;,
  );
}

const r = await batRedisTam(18636);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
try {
  console.log('=== SO SÁNH INLINE VS SANDBOXED PROCESSOR (6 job CPU nặng, concurrency=3) ===');
  await runCase({
    label: 'A. Inline (chung event loop)   ', connection, queueName: 'labflow-sb-inline',
    processor: async (job) =&gt; {
      const hash = pbkdf2Sync(&#96;photo-&#36;{job.data.photoId}&#96;, 'labflow-cpu-salt', 850000, 32, 'sha256')
        .toString('hex').slice(0, 12);
      return { photoId: job.data.photoId, hash, pid: process.pid, threadId: 0 };
    },
    concurrency: 3, useWorkerThreads: false, jobCount: 6,
  });
  await runCase({
    label: 'B. Sandboxed worker_threads    ', connection, queueName: 'labflow-sb-threads',
    processor: processorUrl, concurrency: 3, useWorkerThreads: true, jobCount: 6,
  });
  await runCase({
    label: 'C. Sandboxed child_process     ', connection, queueName: 'labflow-sb-fork',
    processor: processorUrl, concurrency: 3, useWorkerThreads: false, jobCount: 6,
  });
} finally {
  await r.tat();
}</code></pre>

<div class="out">=== SO SÁNH INLINE VS SANDBOXED PROCESSOR (6 job CPU nặng, concurrency=3) ===
A. Inline (chung event loop)    | thời gian= 628ms | maxEventLoopLag=272ms | parentPid=48057 | execPids=[48057] | threadIds=[0]
B. Sandboxed worker_threads     | thời gian= 309ms | maxEventLoopLag=  2ms | parentPid=48057 | execPids=[48057] | threadIds=[2,3,1]
C. Sandboxed child_process      | thời gian= 275ms | maxEventLoopLag=  2ms | parentPid=48057 | execPids=[48131,48130,48132] | threadIds=[0]</div>

<p>Ba dòng kết quả nói lên toàn bộ bản chất (một lần chạy trên máy soạn: macOS arm64, Node v26.8.1). Chế độ A (Inline) làm đơ event loop chính tới <strong>272 ms</strong> và tốn <strong>628 ms</strong> vì cả 6 job CPU phải xếp hàng trên <code>threadId=0</code>. Cả hai chế độ sandboxed kéo độ trễ event loop chính xuống chỉ còn <strong>2 ms</strong> (bộ gia hạn khoá và health check mượt như không có tải!) và giảm thời gian chạy xuống chưa tới một nửa (<strong>309 ms</strong> và <strong>275 ms</strong>). Nhìn thêm bằng chứng tái sử dụng của <code>ChildPool</code>: 6 job chỉ dùng đúng <strong>3</strong> luồng con (<code>[2,3,1]</code>) hoặc <strong>3</strong> PID con (<code>[48131,48130,48132]</code>), khớp y hệt <code>concurrency: 3</code>!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — mở pool Prisma / PostgreSQL bên trong tệp sandboxed processor với concurrency cao.</strong> Nhớ rằng mỗi tiến trình con (hoặc luồng con) trong <code>ChildPool</code> nạp tệp processor trong một môi trường JS tách biệt hoàn toàn. Nếu bạn khởi tạo <code>new PrismaClient()</code> ngay bên trong tệp sandboxed <code>child_process</code> rồi đặt <code>concurrency: 20</code> trên 2 container Worker, bạn vừa âm thầm mở <code>2 × 20 = 40</code> pool Prisma riêng biệt — nhân lên thành hàng trăm kết nối PostgreSQL và đánh sập CSDL bằng lỗi <code>too many clients already</code>! Hãy giữ tệp sandboxed làm thuần tính toán (ảnh, PDF, băm, phân tích dữ liệu) với <code>concurrency &lt;= os.availableParallelism()</code>, hoặc ghìm cực chặt số kết nối DB cho từng tiến trình con.</p></div>

<h3>4. Tắt êm (Graceful Shutdown) chi tiết: worker.close(), thứ tự đóng, chống gọi trùng và AbortSignal</h3>
<p>Mỗi khi bạn deploy ảnh Docker mới, giảm số bản sao container hay khởi động lại VPS, Docker hoặc Kubernetes gửi tín hiệu <code>SIGTERM</code> trước, chờ một khoảng ân hạn (mặc định của Docker là <strong>10 giây</strong>), rồi mới bắn <code>SIGKILL</code> giết thẳng. Tắt êm một Worker giống như đóng cửa quán ăn lúc 22:00 đúng bài: lật biển "Đóng cửa" để không nhận khách mới, chờ đầu bếp ra nốt các món đang đặt trên bếp, nhắc đầu bếp nào đang hầm nồi súp 30 phút dừng tạm có mốc trước giờ tắt đèn, khoá van gas theo đúng thứ tự, rồi mới khoá cửa ra về.</p>
<p>Dưới đây là chính xác 4 bước mà <code>await worker.close(force = false)</code> thực thi bên trong <code>bullmq@5.81.6/dist/esm/classes/worker.js</code> (dòng 817–856):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1 · Chặn trùng &amp; Báo đóng</span><span class="lz-t">closing = true · emit('closing')</span><span class="lz-d">Nếu <code>close()</code> đã được gọi trước đó, nó trả lại đúng Promise cũ. Ngược lại, nó đặt cờ <code>this.closing</code>, phát sự kiện <code>'closing'</code> và huỷ mọi bộ đếm chờ rate limit.</span></div>
  <div class="lz-step"><span class="lz-k">2 · Làm nốt việc đang chạy</span><span class="lz-t">Gỡ BZPOPMIN &amp; chờ job active</span><span class="lz-d">Ngắt <code>blockingConnection</code> để thoát lệnh chờ rỗng ngay lập tức, ngừng bốc job mới, và chờ toàn bộ job đang <code>active</code> chạy xong (trong lúc chờ, <code>LockManager</code> <strong>vẫn tiếp tục gia hạn khoá</strong>!). Truyền <code>close(true)</code> sẽ bỏ qua bước chờ này.</span></div>
  <div class="lz-step"><span class="lz-k">3 · Dọn các bộ phận phụ</span><span class="lz-t">LockManager &amp; ChildPool</span><span class="lz-d">Tắt bộ gia hạn khoá (<code>LockManager</code>) và gọi <code>childPool.clean()</code> — gửi <code>SIGTERM</code> cho tiến trình con <code>child_process</code> hoặc gọi <code>worker.terminate()</code> với luồng con <code>worker_threads</code> (luồng không nhận tín hiệu OS <code>SIGTERM</code>).</span></div>
  <div class="lz-step"><span class="lz-k">4 · Đóng Redis &amp; Thoát</span><span class="lz-t">Đóng kết nối · Tắt stalledChecker</span><span class="lz-d">Đóng cả hai kết nối Redis (<code>blockingConnection</code> rồi <code>connection</code>), sau đó mới tắt <code>stalledChecker</code> (<code>stalledCheckStopper</code>), đặt <code>this.closed = true</code> và phát sự kiện <code>'closed'</code> — <strong>tới đúng lúc này</strong> mã của bạn mới được phép đóng pool PostgreSQL/Prisma rồi thoát với mã <code>0</code>.</span></div>
</div>

<p>Bốn chi tiết phân biệt một đoạn <code>SIGTERM</code> 5 dòng kiểu ví dụ với bộ tắt êm thật sự chịu được production:</p>
<ol>
  <li><strong>Cờ chống gọi trùng (<code>if (shuttingDown) return;</code>):</strong> Bộ điều phối hoặc người vận hành nhấn <code>Ctrl+C</code> hai lần có thể bắn <code>SIGTERM</code>/<code>SIGINT</code> liên tiếp. Thiếu cờ chặn, khối đóng DB và đẩy log sẽ chạy đè lên nhau hai lần gây lỗi vỡ luồng.</li>
  <li><strong>Thứ tự đóng bắt buộc (Worker TRƯỚC, DB SAU):</strong> Tuyệt đối không viết <code>Promise.all([worker.close(), prisma.$disconnect()])</code>! Nếu Prisma đóng kết nối trong lúc job đang <code>active</code> chuẩn bị ghi lệnh <code>UPDATE</code> cuối cùng, job sập ngay giữa giao dịch. Luôn <code>await worker.close()</code> xong hẳn rồi mới đóng <code>Queue</code>/<code>QueueEvents</code> và cuối cùng mới ngắt PostgreSQL/pool bên ngoài.</li>
  <li><strong>Huỷ hợp tác bằng <code>AbortSignal</code> + <code>WaitingError</code> (<code>worker.cancelAllJobs()</code>):</strong> Điều gì xảy ra nếu một job cần 40 giây nhưng <code>stop_grace_period</code> của container chỉ có 30 giây? Trong <code>bullmq@5.81.6</code>, <code>worker.js</code> chỉ truyền <code>signal</code> cho hàm xử lý inline khi <code>processor.length &gt;= 3</code>, nên bắt buộc khai báo đủ 3 tham số <code>async (job, token, signal)</code> (không dùng giá trị mặc định hay tham số rest đứng trước <code>signal</code>). Khi hẹn giờ trước hạn <code>SIGKILL</code> nổ, gọi <code>worker.cancelAllJobs('shutdown-deadline')</code> bật <code>signal.aborted = true</code> cho mọi job đang chạy. Trong vòng lặp, đọc tiếp từ <code>(job.data.lastSavedStep ?? 0) + 1</code>, và khi <code>signal?.aborted</code> thì lưu mốc qua <code>await job.updateData(...)</code> rồi dùng mẫu chuẩn của BullMQ 5 <code>await job.moveToWait(token); throw new WaitingError();</code> để trả job về lại <code>waiting</code> mà không đánh <code>failed</code> giả và không đốt lượt <code>attemptsMade</code> qua mỗi lần deploy cuốn chiếu (ném <code>new Error(...)</code> thường sẽ đẩy job sang <code>failed</code> và mất luôn job nếu <code>attempts: 1</code>; bạn sẽ đào sâu mẫu timeout và huỷ job ở <a href="/courses/background-jobs/learn?lessonSlug=job-2-4-timeout">Bài 2.4</a>).</li>
  <li><strong>Phân biệt <code>worker.pause()</code> với <code>queue.pause()</code>:</strong> Nhớ ở <a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">Bài 1.1</a>, <code>queue.pause()</code> tạm dừng cả hàng đợi trong Redis đối với <em>tất cả</em> Worker. Ngược lại, <code>await worker.pause()</code> (mặc định <code>doNotWaitActive = false</code>) chỉ tạm dừng <em>duy nhất Worker hiện tại</em> và chờ job đang chạy trên nó xong — cực tiện khi muốn rút tải một máy chủ để bảo trì trong khi các Worker khác vẫn chạy bình thường!</li>
</ol>

<p>Ta diễn tập cả hai kịch bản — nhận <code>SIGTERM</code> hai lần liên tiếp và huỷ hợp tác lưu mốc trả về <code>waiting</code> bằng <code>AbortSignal</code> + <code>WaitingError</code> — trong <strong>Demo 4</strong> (đầy đủ cả tệp Worker con lẫn tệp điều khiển):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-1-2-worker/04-worker-tat-em.mjs (tiến trình Worker được điều khiển bởi 04-tat-em-chi-tiet.mjs)</span>
import { Worker, WaitingError } from 'bullmq';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const port = Number(process.env.REDIS_PORT);
const password = process.env.REDIS_PASSWORD || undefined;
const queueName = process.env.QUEUE_NAME;
const mode = process.env.MODE || 'clean'; <span class="tok-comment">// 'clean' | 'abort-deadline'</span>
const connection = {
  host: '127.0.0.1',
  port,
  ...(password ? { password } : {}),
  maxRetriesPerRequest: null,
};

let dbConnected = true;
let shuttingDown = false;

const worker = new Worker(
  queueName,
  <span class="tok-comment">// Bắt buộc khai báo đủ 3 tham số (job, token, signal) để processor.length &gt;= 3 — BullMQ mới truyền AbortSignal</span>
  async (job, token, signal) =&gt; {
    console.log(&#96;[worker pid=&#36;{process.pid}] BẮT ĐẦU job#&#36;{job.id} (&#36;{job.data.task})&#96;);
    if (mode === 'clean') {
      await sleep(job.data.workMs);
      if (!dbConnected) throw new Error('DB_CLOSED_TOO_EARLY');
      console.log(&#96;[worker pid=&#36;{process.pid}] GHI DB &amp; HOÀN TẤT job#&#36;{job.id}&#96;);
      return { ok: true };
    }

    <span class="tok-comment">// Huỷ hợp tác: đọc tiếp từ mốc lastSavedStep, kiểm signal?.aborted trước mỗi bước</span>
    const startStep = (job.data.lastSavedStep ?? 0) + 1;
    for (let step = startStep; step &lt;= 10; step++) {
      if (signal?.aborted) {
        console.log(
          &#96;[worker pid=&#36;{process.pid}] NHẬN AbortSignal ở bước &#36;{step}/10 (lý do: &#36;{signal.reason}) — lưu mốc &#36;{step - 1} &amp; trả về waiting&#96;,
        );
        await job.updateData({ ...job.data, lastSavedStep: step - 1 });
        await job.moveToWait(token);
        throw new WaitingError();
      }
      await sleep(120);
    }
    return { ok: true, completedAllSteps: true };
  },
  { connection, concurrency: 2, name: 'labflow-graceful' },
);

worker.on('failed', (job, err) =&gt; console.error(&#96;[worker pid=&#36;{process.pid}] LỖI job#&#36;{job?.id}: &#36;{err.message}&#96;));
worker.on('error', (err) =&gt; console.error(&#96;[worker pid=&#36;{process.pid}] LỖI WORKER: &#36;{err.message}&#96;));
worker.on('closing', () =&gt; console.log(&#96;[worker pid=&#36;{process.pid}] sự kiện: closing (ngừng bốc job mới)&#96;));
worker.on('closed', () =&gt; console.log(&#96;[worker pid=&#36;{process.pid}] sự kiện: closed (đã đóng kết nối Redis của Worker)&#96;));

async function gracefulShutdown(sig) {
  if (shuttingDown) {
    console.log(&#96;[worker pid=&#36;{process.pid}] BỎ QUA &#36;{sig} lặp lại (đang tắt rồi)&#96;);
    return;
  }
  shuttingDown = true;
  console.log(&#96;[worker pid=&#36;{process.pid}] NHẬN &#36;{sig} — bắt đầu tắt êm&#96;);

  let deadlineTimer;
  if (mode === 'abort-deadline') {
    deadlineTimer = setTimeout(() =&gt; {
      console.log(&#96;[worker pid=&#36;{process.pid}] sắp hết hạn ân hạn -&gt; gọi worker.cancelAllJobs('shutdown-deadline')&#96;);
      worker.cancelAllJobs('shutdown-deadline');
    }, 300);
    deadlineTimer.unref();
  }

  <span class="tok-comment">// Thứ tự BẮT BUỘC: đóng Worker (chờ job đang chạy xong) TRƯỚC khi đóng DB pool</span>
  await worker.close();
  if (deadlineTimer) clearTimeout(deadlineTimer);
  dbConnected = false;
  console.log(&#96;[worker pid=&#36;{process.pid}] ĐÃ ĐÓNG DB pool sau khi Worker xong — thoát mã 0&#96;);
  process.exit(0);
}

process.on('SIGTERM', () =&gt; void gracefulShutdown('SIGTERM'));
process.on('SIGINT', () =&gt; void gracefulShutdown('SIGINT'));

await worker.waitUntilReady();
process.send?.({ type: 'ready', pid: process.pid });</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-1-2-worker/04-tat-em-chi-tiet.mjs (tệp điều khiển chạy Kịch bản A và Kịch bản B)</span>
import { fork } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { Queue } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const timer = setTimeout(() =&gt; process.exit(1), 20000);
timer.unref();

const __dirname = dirname(fileURLToPath(import.meta.url));
const workerScript = join(__dirname, '04-worker-tat-em.mjs');

function spawnGracefulWorker({ connection, queueName, mode }) {
  const child = fork(workerScript, [], {
    env: {
      ...process.env,
      REDIS_PORT: String(connection.port),
      ...(connection.password ? { REDIS_PASSWORD: connection.password } : {}),
      QUEUE_NAME: queueName,
      MODE: mode,
    },
    stdio: ['ignore', 'pipe', 'pipe', 'ipc'],
  });
  child.stdout.on('data', (d) =&gt; process.stdout.write(d));
  child.stderr.on('data', (d) =&gt; process.stderr.write(d));
  return child;
}

const r = await batRedisTam(18637);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };

try {
  console.log('=== KỊCH BẢN A: Tắt êm chuẩn khi gửi SIGTERM 2 lần liên tiếp (2 active, 3 waiting) ===');
  const qA = new Queue('labflow-shutdown-a', { connection });
  await qA.addBulk([
    { name: 'email', data: { task: 'confirm-BK1', workMs: 450 } },
    { name: 'email', data: { task: 'confirm-BK2', workMs: 550 } },
    { name: 'email', data: { task: 'confirm-BK3', workMs: 400 } },
    { name: 'email', data: { task: 'confirm-BK4', workMs: 400 } },
    { name: 'email', data: { task: 'confirm-BK5', workMs: 400 } },
  ]);

  const childA = spawnGracefulWorker({ connection, queueName: 'labflow-shutdown-a', mode: 'clean' });
  await new Promise((res) =&gt; childA.once('message', (m) =&gt; m?.type === 'ready' &amp;&amp; res()));
  await sleep(150); <span class="tok-comment">// để 2 job kịp vào active</span>

  const t0 = performance.now();
  childA.kill('SIGTERM');
  await sleep(30);
  childA.kill('SIGTERM'); <span class="tok-comment">// gửi trùng để kiểm chứng cờ shuttingDown</span>

  const codeA = await new Promise((res) =&gt; childA.once('exit', (code) =&gt; res(code)));
  const countsA = await qA.getJobCounts('waiting', 'active', 'completed', 'failed');
  console.log(
    &#96;Kết quả Kịch bản A: exitCode=&#36;{codeA} | thời gian tắt=&#36;{Math.round(performance.now() - t0)}ms | Redis counts=&#36;{JSON.stringify(countsA)}&#96;,
  );
  await qA.close();

  console.log('&#92;n=== KỊCH BẢN B: Job dài gặp hạn tắt -&gt; AbortSignal lưu mốc &amp; trả về waiting ===');
  const qB = new Queue('labflow-shutdown-b', { connection });
  const longJob = await qB.add('export-report', { task: 'monthly-lab-csv', lastSavedStep: 0 }, { attempts: 1 });

  const childB = spawnGracefulWorker({ connection, queueName: 'labflow-shutdown-b', mode: 'abort-deadline' });
  await new Promise((res) =&gt; childB.once('message', (m) =&gt; m?.type === 'ready' &amp;&amp; res()));
  await sleep(150);

  const t1 = performance.now();
  childB.kill('SIGTERM');
  const codeB = await new Promise((res) =&gt; childB.once('exit', (code) =&gt; res(code)));
  const savedJob = await qB.getJob(longJob.id);
  const stateB = await qB.getJobState(longJob.id);
  console.log(
    &#96;Kết quả Kịch bản B: exitCode=&#36;{codeB} | thời gian tắt=&#36;{Math.round(performance.now() - t1)}ms | state=&#36;{stateB} | lastSavedStep=&#36;{savedJob?.data?.lastSavedStep} | attemptsMade=&#36;{savedJob?.attemptsMade}&#96;,
  );
  await qB.close();
} finally {
  await r.tat();
}</code></pre>

<div class="out">=== KỊCH BẢN A: Tắt êm chuẩn khi gửi SIGTERM 2 lần liên tiếp (2 active, 3 waiting) ===
[worker pid=84118] BẮT ĐẦU job#1 (confirm-BK1)
[worker pid=84118] BẮT ĐẦU job#2 (confirm-BK2)
[worker pid=84118] NHẬN SIGTERM — bắt đầu tắt êm
[worker pid=84118] sự kiện: closing (ngừng bốc job mới)
[worker pid=84118] BỎ QUA SIGTERM lặp lại (đang tắt rồi)
[worker pid=84118] GHI DB &amp; HOÀN TẤT job#1
[worker pid=84118] GHI DB &amp; HOÀN TẤT job#2
[worker pid=84118] sự kiện: closed (đã đóng kết nối Redis của Worker)
[worker pid=84118] ĐÃ ĐÓNG DB pool sau khi Worker xong — thoát mã 0
Kết quả Kịch bản A: exitCode=0 | thời gian tắt=407ms | Redis counts={"waiting":3,"active":0,"completed":2,"failed":0,"paused":0}

=== KỊCH BẢN B: Job dài gặp hạn tắt -&gt; AbortSignal lưu mốc &amp; trả về waiting ===
[worker pid=84122] BẮT ĐẦU job#1 (monthly-lab-csv)
[worker pid=84122] NHẬN SIGTERM — bắt đầu tắt êm
[worker pid=84122] sự kiện: closing (ngừng bốc job mới)
[worker pid=84122] sắp hết hạn ân hạn -&gt; gọi worker.cancelAllJobs('shutdown-deadline')
[worker pid=84122] NHẬN AbortSignal ở bước 5/10 (lý do: shutdown-deadline) — lưu mốc 4 &amp; trả về waiting
[worker pid=84122] sự kiện: closed (đã đóng kết nối Redis của Worker)
[worker pid=84122] ĐÃ ĐÓNG DB pool sau khi Worker xong — thoát mã 0
Kết quả Kịch bản B: exitCode=0 | thời gian tắt=340ms | state=waiting | lastSavedStep=4 | attemptsMade=0</div>

<p>Đọc từng dòng output của Demo 4. Ở <strong>Kịch bản A</strong>, tín hiệu <code>SIGTERM</code> thứ hai bị bỏ qua gọn gàng, cả hai job đang chạy đều kịp ghi DB và hoàn tất, 3 job đang chờ hoàn toàn không bị đụng tới, DB chỉ đóng <em>sau khi</em> <code>worker.close()</code> xong, và Redis dừng đẹp ở <code>waiting: 3, active: 0, completed: 2, failed: 0</code> (0 job treo, 0 mất việc). Ở <strong>Kịch bản B</strong>, khi job xuất CSV vượt quá hạn tắt, <code>worker.cancelAllJobs('shutdown-deadline')</code> kích hoạt <code>signal.aborted</code> ở bước 5/10, kịp lưu mốc <code>lastSavedStep=4</code> vào Redis, trả job về gọn gàng ở <code>state=waiting</code> bằng <code>await job.moveToWait(token); throw new WaitingError();</code> với <code>attemptsMade=0</code> (dù đặt <code>attempts: 1</code>!), rồi thoát sạch mã <code>0</code> trong <strong>340 ms</strong> — nên Worker kế tiếp chỉ việc đọc <code>startStep = (4 ?? 0) + 1 = 5</code> để chạy nối tiếp từ bước 5 thay vì làm lại từ đầu hay đánh <code>failed</code> giả.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết CMD dạng shell trong Dockerfile làm nuốt mất SIGTERM, biến toàn bộ code tắt êm thành code chết.</strong> Nếu Dockerfile viết <code>CMD npm run start:worker</code> hoặc <code>CMD node dist/worker.js</code> (dạng shell không có ngoặc vuông), Docker sẽ chạy <code>/bin/sh -c ...</code> làm tiến trình PID 1. Trên nhiều ảnh nền Linux, <code>/bin/sh</code> <em>không</em> chuyển tiếp <code>SIGTERM</code> xuống tiến trình Node con — thế là hàm <code>process.on('SIGTERM')</code> của bạn không bao giờ được gọi, Docker ngồi im hết 10 giây rồi giết thẳng bằng <code>SIGKILL</code>! Luôn viết dạng mảng JSON exec <code>CMD ["node", "dist/worker.js"]</code> (hoặc bật <code>init: true</code> trong Docker Compose) và tự kiểm xem dòng log <code>closing</code> có thật sự hiện ra khi gõ <code>docker compose stop worker</code> hay không (xem <a href="/courses/api-design/learn?lessonSlug=api-12-7-trien-khai">API Design 12.7</a> và <a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Bài 8.4</a>).</p></div>

<h3>5. Sự cố thật, góc nhìn kẻ xấu và tình huống "nếu… thì sao"</h3>

<div class="note-ct"><p><strong>Sự cố thật từ chính cuongthai.com (ghi chép vận hành có thật):</strong></p>
<ul>
  <li><strong>06/07/2026 &amp; trần 6 GB RAM của VPS (<code>Exited 137</code>):</strong> Trên VPS duy nhất 6 GB RAM của <code>cuongthai.com</code>, việc dựng/tráo container chạy chồng lên nhau từng khiến bộ OOM killer của Linux giết container backend bằng mã <code>Exited (137)</code> (<code>128 + 9 = SIGKILL</code>) và để lại container mồ côi. Đúng kịch bản đó sẽ lặp lại với Worker chạy nền: nếu bạn bật 6 tiến trình Node Worker hoặc đặt <code>concurrency: 20</code> cho sandboxed <code>child_process</code> xử lý ảnh trên VPS 6 GB RAM, tiến trình chạm trần bộ nhớ sẽ ăn <code>SIGKILL</code> giữa chừng, kéo theo hàng loạt job bị treo (stalled) dồn sang các Worker còn lại gây sập dây chuyền. Luôn tính ngân sách RAM theo từng tiến trình và từng job song song trước khi nâng <code>concurrency</code> hay số bản sao.</li>
  <li><strong>10/10/2026 — Khoá môi trường production lọt vào máy dev:</strong> Chạy thử/dev ở máy cá nhân khi còn trỏ nhầm vào khoá R2 và email production từng tạo 98 tệp rác trên bucket thật và gửi hàng chục email báo cáo thật bị trả về tới địa chỉ giả. Với mô hình competing consumers của BullMQ, sơ suất này còn nguy hiểm gấp đôi: một tiến trình Worker chạy trên laptop dev mà vô tình nối vào Redis production sẽ <strong>âm thầm giật mất job thật của khách hàng</strong> rồi chạy bằng mã dev dở dang hoặc cấu hình giả! Luôn tách hẳn Redis giữa dev/staging/prod (khác instance hoặc ACL/mật khẩu riêng) và bật sẵn hộp cát lưu trữ/email ngoài môi trường production.</li>
</ul></div>

<p><strong>Góc kẻ xấu: kẻ tấn công lợi dụng Worker &amp; concurrency thế nào (và cách phòng):</strong></p>
<ul>
  <li><strong>Đánh sập toàn bộ cụm Worker bằng payload đốt CPU / nổ RAM (khuếch đại DoS qua hàng đợi):</strong> Giả sử kẻ xấu tải lên LabFlow một tệp nén/ảnh dị dạng (zip bomb) hoặc chuỗi gây lặp regex vô tận (ReDoS). Nếu Worker chạy hàm inline với <code>concurrency: 10</code>, chỉ <em>một</em> job độc hại làm đơ event loop quá <code>lockDuration</code>, kéo cả 10 job trên Worker đó rơi vào trạng thái treo (stalled), rồi chính job độc hại ấy lại được trả về hàng đợi cho Worker kế tiếp bốc phải — hạ gục lần lượt từng bản sao theo hiệu ứng domino. <em>Cách phòng:</em> kiểm kích thước tệp, độ phân giải và chữ ký byte đầu (magic bytes) ngay tại API trước khi gọi <code>queue.add()</code>; cô lập bước giải mã tệp không tin cậy trong sandboxed <code>child_process</code> có giới hạn RAM; đặt giới hạn thời gian bằng <code>AbortSignal</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-2-4-timeout">Bài 2.4</a>); và giữ <code>maxStalledCount</code> nhỏ (mặc định <code>1</code>).</li>
  <li><strong>Gắn Worker giả (Rogue Worker) cướp job trên Redis hở mạng:</strong> Vì Worker BullMQ không cần bước đăng ký trung tâm nào, bất kỳ ai nối được tới một Redis mở công khai không mật khẩu đều có thể chạy <code>new Worker('email', ...)</code> để đón lõng và đọc trộm job — cướp liên kết đặt lại mật khẩu, email người dùng hay dữ liệu đặt lịch trước khi Worker thật kịp bốc. <em>Cách phòng:</em> không bao giờ mở Redis ra <code>0.0.0.0</code> trên Internet, đặt mật khẩu mạnh/ACL, giữ Redis trong mạng nội bộ Docker/VPC, và chỉ nhét ID bản ghi thay vì dữ liệu nhạy cảm thô vào <code>job.data</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">Bài 1.3</a>).</li>
</ul>

<p><strong>Tình huống "nếu… thì sao":</strong></p>
<ul>
  <li><strong>Nếu đặt <code>new Worker()</code> chạy chung tiến trình Node.js với Express (<code>app.listen()</code>) thì sao?</strong> Một cú đốt CPU hay rò bộ nhớ trong job nền sẽ làm đơ luôn endpoint health check HTTP, kéo request người dùng dính lỗi Cloudflare 524 (~100–125 giây), và bạn không thể co giãn riêng 2 bản web với 6 bản worker. Hãy tách hẳn hai điểm vào <code>api.js</code> và <code>worker.js</code>.</li>
  <li><strong>Nếu đặt <code>concurrency: 50</code> cho hàng đợi gọi API gửi email bên thứ ba chỉ cho phép 10 request/giây thì sao?</strong> Worker sẽ bắn dồn 50 request cùng lúc và ăn ngay loạt lỗi HTTP 429 (quá tần suất). Nhớ kỹ: <code>concurrency</code> giới hạn <em>số việc chạy đồng thời</em>, KHÔNG phải <em>tốc độ request mỗi giây</em>. Với hạn mức API bên ngoài, hãy kết hợp <code>concurrency</code> vừa phải với <code>limiter</code> của BullMQ (<a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Bài 5.2</a>).</li>
  <li><strong>Nếu job cần 25 giây để xong khi <code>SIGTERM</code> tới, mà <code>stop_grace_period</code> của Docker vẫn để mặc định 10 giây thì sao?</strong> Docker bắn <code>SIGKILL</code> ở giây thứ 10, chặt ngang job đang chạy. Job kẹt ở <code>active</code> cho tới khi khoá hết hạn và Worker khác quét treo cứu lại (tối đa <code>lockDuration + stalledInterval</code>, mặc định 60 giây), rồi chạy lại từ đầu lần thứ hai. Cách chuẩn: giữ mỗi job ngắn, nâng <code>stop_grace_period</code> lớn hơn job dài nhất + khoảng đệm, và nối <code>AbortSignal</code> cho job dài.</li>
</ul>

<h3>6. Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Tách tiến trình và dựng vách ngăn theo loại việc (bulkhead):</strong> Các đội backend tách riêng dịch vụ Worker cho việc nhanh cần phản hồi ngay (<code>email-otp</code>, <code>booking-confirm</code>) khỏi Worker cho việc lô/xử lý tệp nặng (<code>media-resize</code>, <code>nightly-report</code>) để 10.000 job nén ảnh không bao giờ làm chậm email đăng nhập. Mọi Worker đều đặt <code>name: &#96;&#36;{os.hostname()}-&#36;{process.pid}&#96;</code> để tra <code>job.processedBy</code> ra đúng container/pod trong vài giây.</li>
  <li><strong>Tính trước và dùng chung kết nối Redis trước khi nhân bản Worker:</strong> Nhớ Tầng 1 ở trên — nếu truyền object cấu hình thuần <code>{ host, port, maxRetriesPerRequest: null }</code> vào từng <code>new Worker()</code>, mỗi đối tượng mở <strong>2 kết nối Redis</strong> (<code>connection</code> + <code>blockingConnection</code>). Một tiến trình tạo 15 Worker cho 15 hàng đợi rồi kéo lên 10 container sẽ ngốn <code>15 × 10 × 2 = 300</code> kết nối Redis! Cách giảm chuẩn của BullMQ 5 (<code>queue-base.js</code>): truyền chung <strong>một instance <code>IORedis</code> duy nhất</strong> (đặt sẵn <code>maxRetriesPerRequest: null</code>) cho cả 15 Worker trong cùng tiến trình — khi đó cả 15 Worker dùng chung <strong>1</strong> kết nối lệnh thường và BullMQ chỉ nhân bản <code>blockingConnection</code> cho từng Worker, rút gần một nửa xuống còn <code>(1 + 15) × 10 = 160</code> kết nối. Luôn đối chiếu với <code>maxclients</code> của Redis và trần gói cloud đang thuê (xem <a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Bài 8.3</a>).</li>
  <li><strong>Gắn tách biệt <code>worker.on('error')</code> với <code>worker.on('failed')</code>:</strong> Mọi Worker (và cả instance <code>IORedis</code> dùng chung) đều phải gắn <code>worker.on('error', err =&gt; logger.error(err))</code> để bắt lỗi rớt Redis, cảnh báo <code>could not renew lock</code> từ <code>LockManager</code> và lỗi trong <code>close()</code> đưa vào hệ thống cảnh báo, tách bạch với <code>worker.on('failed', (job, err) =&gt; ...)</code> dùng cho lỗi nghiệp vụ của từng job.</li>
  <li><strong>Runbook deploy và tắt êm không mất job:</strong> Luôn dùng <code>CMD ["node", "dist/worker.js"]</code> dạng exec; đặt <code>stop_grace_period</code> (Docker Compose) hoặc <code>terminationGracePeriodSeconds</code> (Kubernetes) lớn hơn thời gian chạy <code>p99</code> (phân vị thứ 99 — 99% số job chạy nhanh hơn mức này); đóng <code>await worker.close()</code> trước khi ngắt CSDL; và trong mọi buổi review PR của job mới đều hỏi một câu cố định: <em>"Nếu <code>SIGKILL</code> rơi đúng sau dòng X thì khi Worker khác chạy lại lần hai sẽ xảy ra chuyện gì?"</em></li>
  <li><strong>Giám sát độ bão hoà Worker, không chỉ đếm độ dài hàng đợi:</strong> Theo dõi độ sâu <code>waiting</code>, tỉ lệ lấp đầy <code>active / (số bản sao × concurrency)</code>, độ trễ event loop chính (dùng sẵn <code>monitorEventLoopDelay</code> trong <code>node:perf_hooks</code>), bộ nhớ <code>RSS</code> (Resident Set Size — lượng RAM vật lý tiến trình đang chiếm) của Worker, và số sự kiện <code>stalled</code> (chỉ cần lớn hơn 0 là dấu hiệu Worker đang chết hoặc đang bị chặn event loop).</li>
</ul>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / OJT] Đặt <code>concurrency: 10</code> trên 1 tiến trình BullMQ Worker khác gì với chạy 10 tiến trình Worker có <code>concurrency: 1</code>?</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Một tiến trình <code>concurrency: 10</code> dùng chung một event loop Node.js và một nhân CPU — rất tiết kiệm RAM và cực hợp cho việc chờ I/O (gửi mail, gọi API), nhưng không tăng tốc được việc nặng CPU và sập là mất hết. Mười tiến trình <code>concurrency: 1</code> tận dụng được nhiều nhân CPU và cô lập lỗi tốt, nhưng tốn RAM nền Node gấp 10 lần và mở 20 kết nối Redis.</li>
      <li><em>Câu đào sâu "vì sao":</em> "Vì sao BullMQ bắt buộc đặt <code>maxRetriesPerRequest: null</code> cho kết nối Worker và vì sao mỗi Worker mở tới 2 kết nối Redis?" (Hai lý do tách biệt: (1) mỗi Worker mở <strong>2 kết nối</strong> vì <code>blockingConnection</code> bị chiếm độc quyền bởi lệnh <code>BZPOPMIN</code> chờ trên <code>:marker</code> nên các lệnh Lua thường như <code>moveToActive</code>, <code>extendLocks</code> phải đi qua kết nối thứ hai; (2) bắt buộc đặt <code>maxRetriesPerRequest: null</code> để khi mất kết nối TCP tới Redis tạm thời, Worker chờ kết nối sống lại vô hạn thay vì bị <code>ioredis</code> xả hàng đợi lệnh với <code>MaxRetriesPerRequestError</code> sau 20 lần thử nối lại.)</li>
      <li><em>Lỗi hay gặp:</em> Tưởng nhầm <code>concurrency: 10</code> tự tạo ra 10 thread trong Node.js — mặc định hàm inline chạy cả 10 job trên duy nhất luồng chính.</li>
    </ul>
  </li>
  <li><strong>[Fresher · 1–2 năm] Đội mình tăng <code>concurrency</code> của Worker gửi email từ 5 lên 50 thì đột nhiên job rớt hàng loạt vì lỗi hết giờ chờ kết nối DB. Tại sao?</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Tăng <code>concurrency</code> khiến số truy vấn DB đồng thời vượt quá trần connection pool của Prisma/PostgreSQL (ví dụ 10 kết nối). Worker bốc 50 job sang <code>active</code> nhưng phần lớn phải đứng chờ kết nối DB tới lúc nổ pool timeout. Cách sửa là ghìm <code>concurrency</code> vừa khít trần pool phía sau (hoặc gom lô / thêm read replica nếu thật sự cần thông lượng cao hơn).</li>
      <li><em>Câu đào sâu "vì sao":</em> "Nếu nhà cung cấp email còn trả thêm lỗi HTTP 429 thì hạ <code>concurrency</code> xuống 1 hay dùng rate limiter?" (Hạ <code>concurrency</code> chỉ giới hạn số lượt đang chạy đồng thời chứ không giới hạn số lượt mỗi giây; muốn đúng hạn mức theo giây/phút phải dùng <code>limiter</code> của BullMQ.)</li>
      <li><em>Lỗi hay gặp:</em> Đề xuất nâng bừa <code>max_connections</code> của PostgreSQL lên 500 mà không tính tới RAM CSDL và chi phí chuyển ngữ cảnh.</li>
    </ul>
  </li>
  <li><strong>[Mid · 2–3 năm] Khi nào bạn chọn sandboxed processor của BullMQ với <code>useWorkerThreads: true</code> thay vì mặc định <code>useWorkerThreads: false</code> (<code>child_process</code>)?</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Cả hai đều đẩy code nặng CPU ra khỏi event loop chính thông qua <code>ChildPool</code> (tái sử dụng tiến trình/luồng con thay vì fork mới từng job) để <code>LockManager</code> không bị treo. Chọn <code>worker_threads</code> cho tính toán JS/TS đáng tin cậy cần nhẹ RAM và khởi động nhanh; chọn <code>child_process</code> cho xử lý tệp người dùng/ảnh/PDF hoặc thư viện native có nguy cơ OOM hoặc <code>segfault</code> (lỗi truy cập vùng nhớ trái phép làm sập tiến trình ngay lập tức) để tiến trình con sập không kéo chết Worker cha.</li>
      <li><em>Câu đào sâu "vì sao":</em> "Điều gì hỏng nếu bạn import thẳng singleton <code>PrismaClient</code> vào tệp sandboxed processor?" (Mỗi tiến trình/luồng con tạo ra một pool DB độc lập, nhân tổng số kết nối lên <code>concurrency × số container</code>.)</li>
      <li><em>Lỗi hay gặp:</em> Nghĩ rằng BullMQ fork tiến trình OS mới cho mỗi job, hoặc tưởng <code>job</code> trong tệp sandboxed nối thẳng Redis thay vì là <code>SandboxedJob</code> chạy qua IPC.</li>
    </ul>
  </li>
  <li><strong>[Senior · 3+ năm] Hãy mô tả cách bạn deploy một BullMQ Worker đang chạy job xuất video 45 giây sao cho không mất job và không sinh việc trùng.</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Dùng <code>CMD</code> dạng exec để Node nhận trực tiếp <code>SIGTERM</code>; đặt cờ chống chạy trùng khi nhận nhiều tín hiệu; nâng <code>stop_grace_period</code> &gt; 60 giây; gọi <code>await worker.close()</code> để Worker ngừng nhận job mới trong khi vẫn tiếp tục gia hạn khoá cho job đang chạy, rồi mới đóng DB/storage sau cùng. Với job có nguy cơ vượt hạn ân hạn, khai báo đủ 3 tham số <code>async (job, token, signal)</code> cho hàm inline (vì <code>worker.js</code> kiểm <code>processor.length &gt;= 3</code> mới truyền <code>AbortSignal</code>), chạy nối tiếp từ <code>(job.data.lastSavedStep ?? 0) + 1</code>, gọi <code>worker.cancelAllJobs()</code> trước hạn <code>SIGKILL</code> vài giây để lưu mốc qua <code>job.updateData()</code> rồi trả job sạch về <code>waiting</code> bằng <code>await job.moveToWait(token); throw new WaitingError();</code> (không đốt <code>attemptsMade</code> và không báo <code>failed</code> giả), đồng thời viết từng bước idempotent đề phòng trường hợp sập cứng kích hoạt chạy lại.</li>
      <li><em>Câu đào sâu "vì sao":</em> "Chuyện gì xảy ra nếu hàm tắt êm gọi <code>Promise.all([worker.close(), prisma.$disconnect()])</code>?" (Prisma bị ngắt ngay trong lúc job đang chạy cố ghi kết quả cuối cùng, làm job chết giữa chừng.)</li>
      <li><em>Lỗi hay gặp:</em> Quên sửa thời gian ân hạn mặc định 10 giây của Docker, hoặc nghĩ <code>worker.close()</code> tự huỷ ngay job đang chạy (thật ra nó chờ job xong trừ khi truyền <code>force = true</code> hoặc gọi <code>cancelAllJobs()</code>).</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chép các tệp demo trong bài sang thư mục riêng trên máy (bỏ <code>batRedisTam</code>/<code>r.tat()</code>, trỏ <code>connection</code> sang container Docker <code>redis-queue</code> cổng <code>6380</code> có <code>password: 'dev_queue_secret'</code>, và nhớ gọi <code>await queue.obliterate({ force: true })</code> trước mỗi lần chạy lặp trên Redis bật AOF) — hoặc chạy thẳng trong kho bài. Chạy <code>01-do-concurrency-va-pool.mjs</code>, sau đó sửa <code>downstreamLimit</code> ở Phần B từ <code>4</code> lên <code>8</code> (giữ nguyên <code>concurrency: 12</code>), chạy lại và so thời gian chạy cùng chỉ số <code>peakInFlight(DB/SMTP)</code>.</li>
    <li>Lưu đủ cặp tệp <code>02-worker-con.mjs</code> và <code>02-nhieu-tien-trinh-worker.mjs</code> trong cùng thư mục rồi chạy <code>02-nhieu-tien-trinh-worker.mjs</code>. Quan sát mức tăng tốc của 3 tiến trình OS (mỗi cái <code>concurrency: 2</code>) so với 1 tiến trình (<code>concurrency: 6</code>), kiểm tra <code>trùng=0</code> và tổng số job của 3 PID cộng lại đúng bằng 18.</li>
    <li>Lưu đủ cặp tệp <code>03-cpu-processor.mjs</code> và <code>03-sandboxed-processor.mjs</code> rồi chạy <code>03-sandboxed-processor.mjs</code>. Ghi nhận độ trễ <code>maxEventLoopLag</code> tụt mạnh từ Chế độ A (Inline) sang Chế độ B và C (Sandboxed), đồng thời xác nhận <code>ChildPool</code> chỉ dùng lại đúng 3 luồng/PID cho cả 6 job.</li>
    <li>Lưu đủ cặp tệp <code>04-worker-tat-em.mjs</code> và <code>04-tat-em-chi-tiet.mjs</code> rồi chạy <code>04-tat-em-chi-tiet.mjs</code> (xác nhận Kịch bản B dừng ở <code>state=waiting</code>, <code>lastSavedStep=4</code>, <code>attemptsMade=0</code>). Sau đó mở <code>04-worker-tat-em.mjs</code>, tạm dời dòng <code>dbConnected = false</code> lên <em>trước</em> <code>await worker.close()</code> trong hàm <code>gracefulShutdown</code> — chạy lại để thấy <code>worker.on('failed')</code> in rõ lỗi <code>DB_CLOSED_TOO_EARLY</code> ở Kịch bản A, rồi trả lại đúng thứ tự!</li>
  </ol>
  <p><strong>Đạt khi:</strong> Bạn tái hiện đủ cả 4 phép đo thật trên máy mình, tự mắt thấy dòng lỗi <code>DB_CLOSED_TOO_EARLY</code> hiện ra khi đóng pool DB trước <code>worker.close()</code>, xác nhận Kịch bản B trả job sạch về <code>waiting</code> với <code>attemptsMade=0</code>, và giải thích rành mạch khi nào tăng <code>concurrency</code>, khi nào chạy nhiều tiến trình OS, và khi nào dùng sandboxed processor.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Concurrency (số việc song song)</span><span class="v">Số job tối đa mà một đối tượng BullMQ Worker xử lý đồng thời trên event loop (hoặc qua <code>ChildPool</code> của nó).</span></div>
  <div class="kv"><span class="k">I/O-bound vs CPU-bound (nặng chờ vào/ra vs nặng tính toán)</span><span class="v">Việc chủ yếu chờ mạng/đĩa (tăng tốc tốt khi nâng <code>concurrency</code>) so với việc đốt nhân CPU (cần nhiều tiến trình hoặc luồng OS).</span></div>
  <div class="kv"><span class="k">blockingConnection (kết nối chờ chặn)</span><span class="v">Kết nối Redis thứ hai mà mỗi Worker mở riêng để chờ lệnh <code>BZPOPMIN</code> trên <code>ZSET :marker</code> mà không chặn các lệnh Lua thường (tách biệt với <code>maxRetriesPerRequest: null</code> giúp <code>ioredis</code> không tự bắn lỗi sau 20 lần reconnect khi Redis mất mạng tạm thời).</span></div>
  <div class="kv"><span class="k">Horizontal scaling / Multi-process (mở rộng ngang / nhiều tiến trình)</span><span class="v">Chạy nhiều tiến trình hoặc container Worker độc lập cùng nối vào một hàng đợi Redis để chạy song song nhiều nhân CPU và cô lập lỗi.</span></div>
  <div class="kv"><span class="k">Sandboxed processor (bộ xử lý hộp cát)</span><span class="v">Cấu hình Worker bằng chuỗi đường dẫn tệp hệ thống hoặc đối tượng <code>URL</code> (không truyền chuỗi <code>'file://...'</code>) thay cho hàm inline để BullMQ chạy job trong tiến trình con (<code>child_process</code>) hoặc luồng con (<code>worker_threads</code>).</span></div>
  <div class="kv"><span class="k">ChildPool (bể tiến trình/luồng con)</span><span class="v">Bể nội bộ của BullMQ giữ sẵn và tái sử dụng các tiến trình/luồng con giữa các job, tối đa bằng <code>concurrency</code>.</span></div>
  <div class="kv"><span class="k">Graceful shutdown (tắt êm)</span><span class="v">Xử lý <code>SIGTERM</code>/<code>SIGINT</code> bằng cách ngừng nhận job mới (<code>worker.close()</code>), làm nốt job đang chạy, rồi mới đóng DB và kết nối Redis.</span></div>
  <div class="kv"><span class="k">Cooperative cancellation / AbortSignal (huỷ hợp tác)</span><span class="v">Gọi <code>worker.cancelAllJobs()</code> trước hạn <code>SIGKILL</code> để job dài (khai báo đủ 3 tham số <code>(job, token, signal)</code>) đọc <code>signal.aborted</code>, lưu mốc tiến độ và trả sạch về <code>waiting</code> qua <code>job.moveToWait(token)</code> + <code>WaitingError</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Mỗi BullMQ <code>Worker</code> dùng <strong>hai</strong> kết nối Redis (kết nối lệnh thường — dùng chung được qua một instance <code>IORedis</code> — và <code>blockingConnection</code> chuyên chờ trên <code>ZSET :marker</code>), chạy <code>mainLoop</code> giới hạn bởi <code>worker.concurrency</code>, gia hạn khoá bằng <code>LockManager</code>, và luôn phải gắn <code>worker.on('error')</code> bên cạnh <code>worker.on('failed')</code>.</li>
  <li>Tăng <code>concurrency</code> chỉ tăng tốc việc nặng I/O tới đúng nút cổ chai hẹp nhất phía sau (pool PostgreSQL, giới hạn SMTP, hạn mức API) — kéo cao hơn chỉ làm tồn thêm job trong RAM.</li>
  <li>Với việc hỗn hợp CPU+I/O và yêu cầu chịu lỗi, hãy chạy <strong>nhiều tiến trình OS Worker</strong>: kịch bản Lua của Redis tự chia đều job giữa các PID với 0 trùng lặp và không cần bộ điều phối.</li>
  <li>Khi cần chạy việc nặng CPU trong Worker, dùng <strong>sandboxed processor</strong> (<code>ChildPool</code> với <code>worker_threads</code> hoặc <code>child_process</code>) để giữ độ trễ event loop chính chỉ ~2 ms (so với hàng trăm ms), bảo vệ nhịp gia hạn khoá.</li>
  <li>Tắt êm chuẩn production cần đủ 5 mảnh: cờ chống nhận tín hiệu trùng, Docker <code>CMD</code> dạng exec, <code>stop_grace_period</code> dài hơn job, đóng <code>Worker</code> <em>trước</em> pool DB, và <code>AbortSignal</code> lưu mốc cho job dài.</li>
  <li>Đã làm chủ cách Worker chạy việc, <a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">Bài 1.3 — Dữ liệu và kết quả của job</a> sẽ chỉ rõ nên (và tuyệt đối không nên) nhét gì vào <code>job.data</code> và <code>returnvalue</code>.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ — Workers, Concurrency &amp; Sandboxed Processors</span><span class="lc-sub">Hướng dẫn chính thức về concurrency, sandboxed processor (child_process vs worker_threads), tạm dừng worker và tắt êm.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn BullMQ trên GitHub (taskforcesh/bullmq)</span><span class="lc-sub">Đọc trực tiếp <code>worker.ts</code>, <code>child-pool.ts</code> và <code>sandbox.ts</code> để kiểm chứng cơ chế <code>mainLoop</code>, <code>close(force)</code> và <code>cancelAllJobs()</code>.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis — Lệnh chờ chặn &amp; Kết nối Client</span><span class="lc-sub">Tài liệu về cơ chế chặn <code>BZPOPMIN</code>, đặt tên kết nối client và tính trần <code>maxclients</code> khi nhân bản Worker.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.3 — Job data and results|||1.3 — Dữ liệu và kết quả của job",
      slug: "job-1-3-du-lieu",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế payload mỏng chỉ gửi ID và mẫu Claim Check, kiểm soát kích thước job (RAM Redis, sizeLimit, bẫy JSON.stringify), và lưu/đọc kết quả trả về (returnvalue, updateProgress, updateData, bẫy Stream :events) trong BullMQ.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.3 · BullMQ fundamentals</span>
<h2>Job data and results: send IDs instead of objects, guard payload sizes, and handle return values safely</h2>
<p class="lead">You know how a job moves through Redis states (<a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">Lesson 1.1</a>) and how a Worker pulls and executes it (<a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">Lesson 1.2</a>). Now we answer the question that quietly decides whether your Redis stays under 50 MB or crashes with out-of-memory at 2 AM: <strong>what should you actually put inside <code>job.data</code>, how big is too big, and where should a job's output live?</strong> By the end of this lesson you will design thin ID-based payloads and <strong>Claim Check</strong> pointers, measure real Redis RAM bloat and <code>JSON.stringify</code> traps, enforce <code>opts.sizeLimit</code>, and avoid the hidden <code>:events</code> stream leak when returning values.</p>

<div class="callout ok"><p>↪ Covered in <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">Node.js — Lesson 13.2: BullMQ basics</a> and <a href="/courses/api-design/learn?lessonSlug=api-10-2-su-kien">API Design — Lesson 10.3: Event contracts (thin vs fat events)</a>: the basic rule not to dump secrets or big objects into <code>job.data</code>, a brief mention that returning a value writes to <code>job.returnvalue</code>, and the thin-vs-fat tradeoff for pub/sub domain events. We will not repeat those examples here — instead, this lesson goes deep into BullMQ command-job payload design, the <strong>Claim Check</strong> pattern with object storage, live <code>JSON.stringify</code> &amp; <code>Buffer</code> traps, real Redis <code>MEMORY USAGE</code> measurements, BullMQ 5's <code>opts.sizeLimit</code> (plus its <code>updateData()</code> blind spot), and the complete lifecycle of <code>returnvalue</code>, <code>updateProgress</code>, <code>job.log</code>, and the hidden <code>:events</code> stream trap.</p></div>

<h3>1. Send IDs, not whole objects: stale data, privacy, and the Claim Check pattern</h3>
<p>Think of the numbered order ticket clipped to a restaurant kitchen rail — or the luggage claim tag you get at an airport check-in counter. You never stuff a 20 kg suitcase into your shirt pocket, and a waiter never tapes raw ingredients onto the order slip. The ticket carries only a short <strong>reference number</strong> (the ID); when the chef is ready to cook, the kitchen looks up the latest order details and fetches fresh ingredients from the fridge.</p>
<p>Every BullMQ job starts life with <code>queue.add(name, data, opts)</code>. Because <code>data</code> looks like an ordinary JavaScript object, it is tempting to drop the entire Prisma record — user profile, email, booking details, or even a base64-encoded photo — straight into <code>job.data</code>. That shortcut creates <strong>four concrete bugs</strong> in production:</p>
<ul>
  <li><strong>Stale data (outdated snapshot):</strong> A job can wait in <code>:wait</code> or <code>:delayed</code> for seconds, minutes, or hours (for example, a LabFlow 24-hour reminder or a queue backed up during an outage). If the user changes their email or cancels the booking in PostgreSQL before the Worker runs, a fat <code>job.data</code> object still holds the <em>old</em> state and cheerfully sends a confirmation email to the wrong address — or confirms a cancelled booking!</li>
  <li><strong>Plaintext PII and secrets in Redis:</strong> Everything in <code>job.data</code> sits as readable JSON inside Redis Hash <code>bull:&lt;queue&gt;:&lt;id&gt;</code>, inside Redis AOF/RDB disk backups, and on screen inside Bull Board. Putting passwords, access tokens, reset tokens, phone numbers, or full customer profiles in <code>job.data</code> widens your leak surface dramatically.</li>
  <li><strong>Redis RAM explosion:</strong> Redis stores everything in RAM. Unlike PostgreSQL (which keeps cold rows on SSD) or Cloudflare R2 (cheap object storage), every extra kilobyte in <code>job.data</code> competes directly with active queues under <code>maxmemory-policy noeviction</code> (see <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Redis Lesson 9.2</a>).</li>
  <li><strong>Painful schema migrations during deploy:</strong> The more nested fields you copy into <code>job.data</code>, the harder it is to rename or reshape models without breaking jobs that are already sitting in Redis during a rolling deploy (we return to this in <a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Lesson 8.4</a>).</li>
</ul>

<p><strong>Thin ID vs Explicit Snapshot — when DO you copy a value?</strong> Notice an important nuance that bridges <a href="/courses/api-design/learn?lessonSlug=api-10-2-su-kien">API Design Lesson 10.3</a> and background jobs. A <em>domain event</em> broadcast to external subscribers often carries a fat snapshot of "what happened at that moment". A <em>BullMQ command job</em> ("send confirmation for booking BK-101") usually wants the <strong>current truth</strong> from your own database, so you pass only the ID. What about fields that <em>must</em> freeze at the moment of action — such as the room fee quoted when the student booked (even if an admin later raises the catalog price from 50,000 to 75,000 VND)? Store that frozen value in the <strong>database row itself</strong> (<code>bookings.quoted_fee_vnd</code>) and let the Worker read it via <code>bookingId</code>! You only add small immutable metadata directly to <code>job.data</code> when it does not belong in a table — such as <code>schemaVersion</code>, <code>correlationId</code> (for tracing, <a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Lesson 9.2</a>), or <code>trigger</code> (<code>'created' | 'rescheduled'</code>).</p>

<table>
  <thead>
    <tr>
      <th>Payload style</th>
      <th>Example <code>job.data</code></th>
      <th>Best used for</th>
      <th>Main risk</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Thin ID (default)</strong></td>
      <td><code>{ schemaVersion: 1, bookingId: 'BK-101' }</code></td>
      <td>Emails, notifications, invoicing, DB syncs where Worker reads PostgreSQL</td>
      <td>Extra DB query per job; must handle deleted/cancelled rows cleanly</td>
    </tr>
    <tr>
      <td><strong>Claim Check (object pointer)</strong></td>
      <td><code>{ schemaVersion: 1, bookingId: 'BK-101', objectKey: 'evidence/bk-101.jpg' }</code></td>
      <td>Images, PDFs, videos, CSV imports/exports stored in Cloudflare R2 / S3</td>
      <td>Must ensure object exists before enqueuing and clean up orphan files if job fails</td>
    </tr>
    <tr>
      <td><strong>Minimal immutable snapshot</strong></td>
      <td><code>{ schemaVersion: 1, bookingId: 'BK-101', correlationId: 'req_9f2a', requestedBy: 'U-42' }</code></td>
      <td>Audit trail, request tracing, immutable intent metadata not stored in the main row</td>
      <td>Do not let this creep into copying mutable fields like <code>email</code> or <code>status</code></td>
    </tr>
    <tr>
      <td><strong>Fat object / raw file (anti-pattern)</strong></td>
      <td><code>{ user: {...}, booking: {...}, imageBase64: '/9j/4AAQ...' }</code></td>
      <td>Almost never in BullMQ (except tiny pure-compute jobs with zero DB)</td>
      <td>Stale state, PII leaks in Redis/Bull Board, OOM crashes</td>
    </tr>
  </tbody>
</table>

<p>For files and large blobs (such as LabFlow student lab-equipment photos, PDFs, or bulk CSV imports), the industry-standard design is the <strong>Claim Check pattern</strong> (named by Gregor Hohpe &amp; Bobby Woolf in <em>Enterprise Integration Patterns</em> after airport baggage claim tags). Instead of shoving file bytes through Redis, you put the file into object storage (Cloudflare R2 or S3) first and send only the tiny <code>objectKey</code> ticket through BullMQ:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Upload to R2 / Storage</span><span class="lz-d">Browser (via presigned URL, <a href="/courses/nodejs/learn?lessonSlug=nodejs-10-2-object-storage-presigned">Node.js 10.2</a>) or API writes the 256 KB–50 MB file to Cloudflare R2 and receives an <code>objectKey</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Enqueue tiny ticket</span><span class="lz-d">Producer calls <code>queue.add('resize-evidence', { schemaVersion: 1, bookingId, objectKey })</code> — ~130 bytes in Redis instead of hundreds of KB.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Worker redeems ticket</span><span class="lz-d">Worker pulls the job, streams the original bytes from R2 using <code>objectKey</code>, resizes/processes them, and uploads the thumbnail back to R2.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Record pointer &amp; finish</span><span class="lz-d">Worker updates PostgreSQL with <code>thumbKey</code> and returns a compact pointer object in <code>returnvalue</code>.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — stuffing <code>req.body</code> or a Prisma <code>include</code> result directly into <code>queue.add()</code>.</strong> It takes one lazy line — <code>await emailQueue.add('confirm', { booking, user })</code> — to ship a user's hashed password, phone number, and mutable email address into Redis. Worse, when a user hits "Cancel booking" two seconds after booking while your Worker is busy, the fat job still reads <code>status: 'CONFIRMED'</code> from Redis and emails them a fake confirmation! Always pass the ID, re-query the latest row inside the Worker, and exit cleanly if the row was deleted or its state changed.</p></div>

<p><strong>Running the demos on your own machine (macOS / Windows / Linux):</strong> All measurements in this lesson were recorded on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — numbers on your machine will vary slightly by OS and allocator). All three scripts are standard <code>.mjs</code> files using Node's built-in <code>node:sqlite</code> (available without flags from Node 22.13+ / 23.4+; if you rewrite them in <code>.ts</code> with erasable types, Node runs <code>.ts</code> natively from Node 22.18+ / 23.6+, while older Node 22 needs <code>--experimental-strip-types</code>). If you are running on your own project outside this repo, remove <code>batRedisTam</code> and <code>r.tat()</code>, point <code>connection</code> to your Docker <code>redis-queue</code> on port <code>6380</code> (from <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">Lesson 0.2</a>) with <code>password: 'dev_queue_secret'</code> (matching <code>--requirepass dev_queue_secret</code> — pass the same <code>password</code> to any direct <code>new Redis(...)</code> client such as <code>raw</code> in Demos 2 and 3, or Redis rejects commands with <code>NOAUTH Authentication required</code>), and call <code>await queue.obliterate({ force: true })</code> between runs.</p>

<p>Let us run <strong>Demo 1</strong> on live Redis + SQLite: we enqueue two LabFlow bookings (<code>BK-101</code> and <code>BK-102</code>) into a fat-object queue and a thin-ID queue, mutate the database before the Workers start (user updates email, cancels <code>BK-102</code>, admin raises catalog fee), and finish with a 256 KB Claim Check comparison:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-1-3-du-lieu/01-id-vs-object-va-du-lieu-cu.mjs</span>
<span class="tok-comment">// Demo 1: Compare fat object vs thin ID payload (stale data) + Claim Check pattern</span>
<span class="tok-comment">// Runs against live BullMQ 5 + temporary Redis (port 18638) + node:sqlite.</span>
import { DatabaseSync } from 'node:sqlite';
import { createHash } from 'node:crypto';
import { Queue, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const PORT = 18638;
const timer = setTimeout(() =&gt; process.exit(1), 20000);
timer.unref();

<span class="tok-comment">// In-memory SQLite simulating LabFlow's PostgreSQL tables</span>
const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE users (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL,
    full_name TEXT NOT NULL
  );
  CREATE TABLE bookings (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    room TEXT NOT NULL,
    status TEXT NOT NULL,
    quoted_fee_vnd INTEGER NOT NULL
  );
  CREATE TABLE room_catalog (
    room TEXT PRIMARY KEY,
    current_fee_vnd INTEGER NOT NULL
  );
&#96;);

db.prepare('INSERT INTO users VALUES (?, ?, ?)').run('U-42', 'cuong.old@fpt.edu.vn', 'Nguyễn Cường');
db.prepare('INSERT INTO room_catalog VALUES (?, ?)').run('Lab-302', 50000);
db.prepare('INSERT INTO bookings VALUES (?, ?, ?, ?, ?)').run('BK-101', 'U-42', 'Lab-302', 'CONFIRMED', 50000);
db.prepare('INSERT INTO bookings VALUES (?, ?, ?, ?, ?)').run('BK-102', 'U-42', 'Lab-302', 'CONFIRMED', 50000);

<span class="tok-comment">// Simulated Cloudflare R2 bucket (key -&gt; Buffer) for the Claim Check demo</span>
const fakeR2Bucket = new Map();

function getBookingDetail(bookingId) {
  return db
    .prepare(&#96;
      SELECT b.id, b.room, b.status, b.quoted_fee_vnd, u.email, u.full_name
      FROM bookings b
      JOIN users u ON u.id = b.user_id
      WHERE b.id = ?
    &#96;)
    .get(bookingId);
}

const r = await batRedisTam(PORT, ['--maxmemory-policy', 'noeviction']);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };

const qFat = new Queue('labflow-fat-obj', { connection });
const qThin = new Queue('labflow-thin-id', { connection });
const qClaim = new Queue('labflow-claim-check', { connection });
let wFat;
let wThin;
let wClaim;

try {
  <span class="tok-comment">// PART A: Producer enqueues at T=0 (both CONFIRMED, old email)</span>
  const snap101 = getBookingDetail('BK-101');
  const snap102 = getBookingDetail('BK-102');

  await qFat.add('send-confirm', { booking: snap101 });
  await qFat.add('send-confirm', { booking: snap102 });

  await qThin.add('send-confirm', { schemaVersion: 1, bookingId: 'BK-101' });
  await qThin.add('send-confirm', { schemaVersion: 1, bookingId: 'BK-102' });

  console.log('=== T=0: Producer đã đẩy BK-101 và BK-102 vào hai hàng đợi ===');
  console.log('Dữ liệu lúc đẩy -&gt; email:', snap101.email, '| BK-101:', snap101.status, '| BK-102:', snap102.status, '| phí phòng:', snap101.quoted_fee_vnd);

  <span class="tok-comment">// T=1: Database changes while jobs are waiting in Redis</span>
  db.prepare('UPDATE users SET email = ? WHERE id = ?').run('cuong.new@fpt.edu.vn', 'U-42');
  db.prepare('UPDATE bookings SET status = ? WHERE id = ?').run('CANCELLED', 'BK-102');
  db.prepare('UPDATE room_catalog SET current_fee_vnd = ? WHERE room = ?').run(75000, 'Lab-302');

  console.log('&#92;n=== T=1: Trước khi Worker kịp chạy, CSDL đã đổi ===');
  console.log('Users đổi email -&gt; cuong.new@fpt.edu.vn | BK-102 -&gt; CANCELLED | Giá niêm yết Lab-302 -&gt; 75000 VND');

  <span class="tok-comment">// T=2: Workers process both queues</span>
  const fatDone = new Promise((resolve) =&gt; {
    let n = 0;
    wFat = new Worker(
      'labflow-fat-obj',
      async (job) =&gt; {
        const b = job.data.booking;
        console.log(&#96;[FAT  Worker] Gửi email XÁC NHẬN &#36;{b.id} tới &#36;{b.email} | trạng thái=&#36;{b.status} | phí=&#36;{b.quoted_fee_vnd} VND&#96;);
        return { sentTo: b.email, bookingId: b.id };
      },
      { connection },
    );
    wFat.on('error', (err) =&gt; console.error('[wFat] LỖI:', err.message));
    wFat.on('completed', () =&gt; {
      if (++n === 2) resolve();
    });
  });

  console.log('&#92;n--- Cách 1 (SAI): Nhét cả object vào job.data ---');
  await fatDone;

  const thinDone = new Promise((resolve) =&gt; {
    let n = 0;
    wThin = new Worker(
      'labflow-thin-id',
      async (job) =&gt; {
        const fresh = getBookingDetail(job.data.bookingId);
        if (!fresh) {
          console.log(&#96;[THIN Worker] Bỏ qua &#36;{job.data.bookingId}: bản ghi không còn tồn tại trong CSDL&#96;);
          return { skipped: true, reason: 'not_found' };
        }
        if (fresh.status !== 'CONFIRMED') {
          console.log(&#96;[THIN Worker] Bỏ qua &#36;{fresh.id}: trạng thái mới nhất là &#36;{fresh.status} (KHÔNG gửi email xác nhận nhầm)&#96;);
          return { skipped: true, reason: fresh.status };
        }
        console.log(&#96;[THIN Worker] Gửi email XÁC NHẬN &#36;{fresh.id} tới &#36;{fresh.email} | trạng thái=&#36;{fresh.status} | phí chốt đơn=&#36;{fresh.quoted_fee_vnd} VND&#96;);
        return { sentTo: fresh.email, bookingId: fresh.id, feeVnd: fresh.quoted_fee_vnd };
      },
      { connection },
    );
    wThin.on('error', (err) =&gt; console.error('[wThin] LỖI:', err.message));
    wThin.on('completed', () =&gt; {
      if (++n === 2) resolve();
    });
  });

  console.log('&#92;n--- Cách 2 (ĐÚNG): Chỉ gửi ID, Worker đọc lại CSDL (vẫn giữ phí chốt đơn trong bảng bookings) ---');
  await thinDone;

  <span class="tok-comment">// PART B: Claim Check for a 256 KB lab evidence photo</span>
  console.log('&#92;n=== PHẦN B: Mẫu Claim Check cho ảnh minh chứng 256 KB ===');
  const rawImage = Buffer.alloc(256 * 1024, 0xab);
  const objectKey = 'evidence/2026/bk-101-lab302.jpg';
  fakeR2Bucket.set(objectKey, rawImage);

  const claimPayload = {
    schemaVersion: 1,
    bookingId: 'BK-101',
    objectKey,
    contentType: 'image/jpeg',
    byteSize: rawImage.length,
  };
  const claimJobBytes = Buffer.byteLength(JSON.stringify(claimPayload), 'utf8');
  const base64Bytes = Buffer.byteLength(JSON.stringify({ imageBase64: rawImage.toString('base64') }), 'utf8');
  console.log(&#96;Kích thước payload Redis: Claim Check = &#36;{claimJobBytes} byte vs nhét base64 = &#36;{base64Bytes} byte (nhỏ hơn &#36;{(base64Bytes / claimJobBytes).toFixed(0)} lần)&#96;);

  const claimDone = new Promise((resolve) =&gt; {
    wClaim = new Worker(
      'labflow-claim-check',
      async (job) =&gt; {
        const bytes = fakeR2Bucket.get(job.data.objectKey);
        if (!bytes) throw new Error(&#96;Không thấy object &#36;{job.data.objectKey} trên R2&#96;);
        const sha256 = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
        const thumbKey = job.data.objectKey.replace('.jpg', '-thumb.webp');
        fakeR2Bucket.set(thumbKey, bytes.subarray(0, 4096));
        console.log(&#96;[CLAIM Worker] Đọc &#36;{bytes.length} byte từ R2 (&#36;{job.data.objectKey}) -&gt; lưu thumbnail &#36;{thumbKey} (sha256=&#36;{sha256}...)&#96;);
        return { thumbKey, originalBytes: bytes.length, thumbBytes: 4096 };
      },
      { connection },
    );
    wClaim.on('error', (err) =&gt; console.error('[wClaim] LỖI:', err.message));
    wClaim.on('completed', (job, result) =&gt; {
      console.log('[CLAIM Worker] Kết quả gọn trong returnvalue:', JSON.stringify(result));
      resolve();
    });
  });

  await qClaim.add('resize-evidence', claimPayload);
  await claimDone;
} finally {
  if (wFat) await wFat.close();
  if (wThin) await wThin.close();
  if (wClaim) await wClaim.close();
  await qFat.close();
  await qThin.close();
  await qClaim.close();
  db.close();
  await r.tat();
}</code></pre>

<div class="out">=== T=0: Producer đã đẩy BK-101 và BK-102 vào hai hàng đợi ===
Dữ liệu lúc đẩy -&gt; email: cuong.old@fpt.edu.vn | BK-101: CONFIRMED | BK-102: CONFIRMED | phí phòng: 50000

=== T=1: Trước khi Worker kịp chạy, CSDL đã đổi ===
Users đổi email -&gt; cuong.new@fpt.edu.vn | BK-102 -&gt; CANCELLED | Giá niêm yết Lab-302 -&gt; 75000 VND

--- Cách 1 (SAI): Nhét cả object vào job.data ---
[FAT  Worker] Gửi email XÁC NHẬN BK-101 tới cuong.old@fpt.edu.vn | trạng thái=CONFIRMED | phí=50000 VND
[FAT  Worker] Gửi email XÁC NHẬN BK-102 tới cuong.old@fpt.edu.vn | trạng thái=CONFIRMED | phí=50000 VND

--- Cách 2 (ĐÚNG): Chỉ gửi ID, Worker đọc lại CSDL (vẫn giữ phí chốt đơn trong bảng bookings) ---
[THIN Worker] Gửi email XÁC NHẬN BK-101 tới cuong.new@fpt.edu.vn | trạng thái=CONFIRMED | phí chốt đơn=50000 VND
[THIN Worker] Bỏ qua BK-102: trạng thái mới nhất là CANCELLED (KHÔNG gửi email xác nhận nhầm)

=== PHẦN B: Mẫu Claim Check cho ảnh minh chứng 256 KB ===
Kích thước payload Redis: Claim Check = 131 byte vs nhét base64 = 349546 byte (nhỏ hơn 2668 lần)
[CLAIM Worker] Đọc 262144 byte từ R2 (evidence/2026/bk-101-lab302.jpg) -&gt; lưu thumbnail evidence/2026/bk-101-lab302-thumb.webp (sha256=c6a68609e7e9...)
[CLAIM Worker] Kết quả gọn trong returnvalue: {"thumbKey":"evidence/2026/bk-101-lab302-thumb.webp","originalBytes":262144,"thumbBytes":4096}</div>

<p>Look closely at both halves of that real run:</p>
<ol>
  <li><strong>Freshness + frozen fee at the same time:</strong> The thin Worker sent <code>BK-101</code> to <code>cuong.new@fpt.edu.vn</code>, skipped the cancelled <code>BK-102</code> cleanly, and <em>still</em> printed the original 50,000 VND fee (not the new 75,000 VND catalog price) because <code>quoted_fee_vnd</code> lives in the <code>bookings</code> table! You get freshness where you need it and immutability where you need it, without bloating Redis.</li>
  <li><strong>2,668× smaller in Redis:</strong> Even a modest 256 KB evidence photo turns into 349,546 bytes as base64 JSON, whereas the Claim Check ticket is just <strong>131 bytes</strong>. On a 5 MB smartphone photo, base64 would bloat to ~6.7 MB per job — 100 concurrent uploads would swallow 670 MB of Redis RAM!</li>
</ol>

<p>In a real LabFlow Express + Prisma + Cloudflare R2 codebase (using <code>@aws-sdk/client-s3</code> and Sharp — see <a href="/courses/object-storage/learn?lessonSlug=os-4-1-vi-sao">Object Storage Lesson 4.1</a> and <a href="/courses/media-processing/learn?lessonSlug=mp-5-3-jobs">Media Processing Lesson 5.3</a>), the Claim Check producer and worker look like this <em>(this snippet is not run in this lesson — it requires live PostgreSQL and Cloudflare R2 credentials; the identical Claim Check flow ran in Demo 1 above)</em>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Illustrative only (not run here — requires live Prisma/PostgreSQL + Cloudflare R2)</span>
<span class="tok-comment">// Producer: browser already uploaded directly to R2 via presigned URL</span>
interface ResizeEvidencePayload {
  schemaVersion: 1;
  evidenceId: string;
  objectKey: string;
  correlationId: string;
}

await mediaQueue.add('resize-evidence', {
  schemaVersion: 1,
  evidenceId: evidence.id,
  objectKey: evidence.r2Key, // e.g. "evidence/2026/bk-101-raw.jpg"
  correlationId: req.id,
} satisfies ResizeEvidencePayload);

<span class="tok-comment">// Worker: downloads from R2 by objectKey, resizes, uploads thumbnail, updates DB</span>
new Worker&lt;ResizeEvidencePayload&gt;('media', async (job) =&gt; {
  const row = await prisma.evidence.findUnique({ where: { id: job.data.evidenceId } });
  if (!row || row.deletedAt) return { skipped: true, reason: 'deleted' };

  const rawBytes = await r2GetBuffer(job.data.objectKey);
  const thumbBytes = await sharp(rawBytes).resize(480).webp({ quality: 80 }).toBuffer();
  const thumbKey = &#96;evidence/thumbs/&#36;{row.id}.webp&#96;;
  await r2PutBuffer(thumbKey, thumbBytes, 'image/webp');

  await prisma.evidence.update({
    where: { id: row.id },
    data: { thumbKey, status: 'READY' },
  });
  return { thumbKey, thumbBytes: thumbBytes.length };
}, { connection });</code></pre>

<div class="note-ct"><strong>Real context on cuongthai.com:</strong> On cuongthai.com, images and videos are stored on Cloudflare R2 while the VPS has 6 GB RAM shared across Next.js, Express, PostgreSQL, and Redis — and even in its AI PDF pipeline, the backend extracts plain text instead of passing raw PDF binaries around. Keeping binary media strictly on R2 and passing only R2 keys through background queues follows the exact same discipline.</div>

<h3>2. Size limits, Redis RAM, and hidden JSON.stringify traps</h3>
<p>Before BullMQ sends your <code>job.data</code> to Redis, <code>Job#asJSON()</code> (verified in <code>node_modules/bullmq/dist/esm/classes/job.js</code>) runs <code>JSON.stringify(typeof this.data === 'undefined' ? {} : this.data)</code>, and when the Worker reads it back, <code>Job.fromJSON()</code> runs <code>JSON.parse()</code>. That single round-trip has two major consequences: <strong>types silently mutate</strong> and <strong>every byte lands in Redis RAM across multiple structures</strong>.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1 · Job Hash (<code>bull:&lt;q&gt;:&lt;id&gt;</code>)</span><span class="lz-v">Holds <code>data</code> (JSON string), <code>opts</code>, <code>name</code>, timestamps, <code>progress</code>, and later <code>returnvalue</code> or <code>failedReason</code>/<code>stacktrace</code>. Stays in RAM until <code>removeOnComplete</code>/<code>removeOnFail</code> deletes it.</span></div>
  <div class="lz-layer"><span class="lz-k">2 · State lists/sets</span><span class="lz-v">Only store the small <code>jobId</code> (<code>:wait</code> LIST, <code>:active</code> LIST, <code>:delayed</code> / <code>:completed</code> / <code>:failed</code> ZSET). Tiny per job, unless millions pile up.</span></div>
  <div class="lz-layer"><span class="lz-k">3 · Job Logs (<code>bull:&lt;q&gt;:&lt;id&gt;:logs</code>)</span><span class="lz-v">Every <code>job.log(line)</code> pushes a string to a Redis LIST. Without <code>opts.keepLogs</code>, a chatty loop can grow this LIST without bound.</span></div>
  <div class="lz-layer"><span class="lz-k">4 · Event Stream (<code>bull:&lt;q&gt;:events</code>)</span><span class="lz-v">Redis Stream recording <code>added</code>, <code>progress</code> (copies full progress JSON!), <code>completed</code> (copies full <code>returnvalue</code> JSON!), and <code>failed</code> (default target <code>maxLenEvents = 10,000</code>).</span></div>
</div>

<p><strong>What is the hard size limit vs the sane limit?</strong> Redis itself allows a single String or Hash field value up to <strong>512 MB</strong> — which is a terrible trap if you treat it as permission. Sending even a 5 MB job payload blocks the single-threaded Redis server while it parses the TCP bulk buffer and copies memory, causes huge Node.js V8 GC pauses during <code>JSON.stringify</code>/<code>JSON.parse</code>, and rapidly fills Redis <code>maxmemory</code>. In practice, keep normal <code>job.data</code> payloads <strong>under 1–4 KB</strong> (an ID plus a few metadata fields is ~80–250 bytes), and set a hard ceiling with BullMQ 5's built-in <code>sizeLimit</code> option.</p>

<p>In <code>bullmq@5.81.6</code> (verified in <code>classes/job.js</code> lines 1051–1055 and <code>utils/index.js</code> line 24), <code>opts.sizeLimit</code> (set per job or globally in <code>defaultJobOptions</code>) checks <code>Buffer.byteLength(jobData.data, 'utf8') &gt; this.opts.sizeLimit</code> on the <strong>Producer side before sending anything to Redis</strong>. If exceeded, <code>queue.add()</code> throws immediately: <code>Error: The size of job &lt;name&gt; exceeds the limit &lt;N&gt; bytes</code>. Watch two subtle details verified directly from the source code:</p>
<ul>
  <li><strong>It counts UTF-8 bytes, not JavaScript string characters:</strong> Vietnamese accented characters take 2–3 UTF-8 bytes each (for example, <code>'ệ'</code> is 1 character in <code>.length</code> but 3 bytes in UTF-8). A Vietnamese payload with <code>.length = 3,650</code> can easily exceed a <code>4096</code>-byte <code>sizeLimit</code>!</li>
  <li><strong><code>job.updateData()</code> does NOT check <code>sizeLimit</code>:</strong> Verified in <code>classes/scripts.js</code> lines 452–464 and <code>commands/updateData-1.lua</code> — calling <code>job.updateData(newData)</code> runs <code>JSON.stringify(data)</code> and writes straight to <code>HSET &lt;jobKey&gt; data</code> without calling <code>validateOptions()</code>. You must enforce your own byte cap if you use <code>updateData()</code>.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>JavaScript value in Producer</th>
      <th>What Worker receives after Redis</th>
      <th>What breaks &amp; how to do it right</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>new Date('2026-12-05T08:00:00Z')</code></td>
      <td><code>"2026-12-05T08:00:00.000Z"</code> (<code>string</code>)</td>
      <td>Calling <code>job.data.startAt.getTime()</code> crashes with <code>TypeError</code>. Send ISO-8601 string or epoch ms explicitly (see <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-3-du-lieu">Debugging 6.3</a>).</td>
    </tr>
    <tr>
      <td><code>{ note: undefined }</code></td>
      <td><code>{}</code> (key disappears)</td>
      <td>Use <code>null</code> if an explicit empty value matters.</td>
    </tr>
    <tr>
      <td><code>101n</code> (<code>BigInt</code>)</td>
      <td>Throws <code>TypeError</code> at <code>queue.add()</code></td>
      <td>Convert Prisma <code>BigInt</code> IDs with <code>id.toString()</code> before enqueuing.</td>
    </tr>
    <tr>
      <td><code>new Set(['a'])</code> / <code>new Map([['k', 1]])</code></td>
      <td><code>{}</code> (data silently lost!)</td>
      <td>Convert with <code>[...set]</code> or <code>Object.fromEntries(map)</code>.</td>
    </tr>
    <tr>
      <td><code>new BookingTicket(...)</code> (class instance)</td>
      <td>Plain object <code>{ id, room }</code> (no prototype)</td>
      <td>All methods/getters disappear (explicitly documented in <code>job.js</code>). Pass plain DTOs only.</td>
    </tr>
    <tr>
      <td><code>Buffer.alloc(10240, 65)</code> (10 KB)</td>
      <td><code>{ type: 'Buffer', data: [65, 65, ...] }</code></td>
      <td><code>Buffer.isBuffer()</code> is <code>false</code> AND JSON explodes <strong>3×–4× in size</strong> (each byte becomes <code>"65,"</code> or <code>"255,"</code>!). Never put Buffers in Redis — use Claim Check.</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — assuming <code>Buffer</code> or <code>Date</code> survives BullMQ intact, or trusting <code>sizeLimit</code> to guard <code>job.updateData()</code>.</strong> Passing a <code>Buffer</code> into <code>job.data</code> does not just lose <code>Buffer.isBuffer()</code> on the Worker side — <code>JSON.stringify</code> serializes every single byte as a decimal integer separated by a comma, inflating a 10 KB buffer to over 30 KB (and up to ~40 KB for byte values 100–255)! Meanwhile, passing a <code>Date</code> silently turns it into a string, and passing a <code>Set</code> or <code>Map</code> silently erases all its entries into <code>{}</code>. Finally, remember that <code>opts.sizeLimit</code> guards <code>add()</code>/<code>addBulk()</code>, NOT <code>job.updateData()</code>.</p></div>

<p>Let us prove all of these live in <strong>Demo 2</strong>: inspect every JSON mutation, measure real Redis <code>MEMORY USAGE ... SAMPLES 0</code> and <code>INFO memory</code> for 200 thin jobs vs 200 fat 20 KiB jobs, trigger <code>sizeLimit</code> with a Vietnamese UTF-8 string, and test <code>job.updateData()</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-1-3-du-lieu/02-kich-thuoc-size-limit-va-json.mjs</span>
<span class="tok-comment">// Demo 2: JSON.stringify traps on job.data, real Redis RAM (thin vs fat),</span>
<span class="tok-comment">// opts.sizeLimit (UTF-8 bytes) + job.updateData() blind spot.</span>
import Redis from 'ioredis';
import { Queue, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const PORT = 18639;
const timer = setTimeout(() =&gt; process.exit(1), 20000);
timer.unref();

class BookingTicket {
  constructor(id, room) {
    this.id = id;
    this.room = room;
  }
  label() {
    return &#96;&#36;{this.id}@&#36;{this.room}&#96;;
  }
}

async function usedMemoryBytes(redis) {
  const info = await redis.info('memory');
  const m = info.match(/used_memory:(&#92;d+)/);
  return m ? Number(m[1]) : 0;
}

const r = await batRedisTam(PORT, ['--maxmemory-policy', 'noeviction']);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
const raw = new Redis({ host: '127.0.0.1', port: r.port });

const qJson = new Queue('labflow-json-traps', { connection });
const qThin = new Queue('labflow-mem-thin', { connection });
const qFat = new Queue('labflow-mem-fat', { connection });
const qLimit = new Queue('labflow-size-limit', {
  connection,
  defaultJobOptions: { sizeLimit: 4096 }, <span class="tok-comment">// max 4,096 UTF-8 bytes</span>
});
let wJson;

try {
  <span class="tok-comment">// PART A: JSON.stringify / JSON.parse traps on job.data</span>
  console.log('=== PHẦN A: Chuyện gì xảy ra khi job.data đi qua JSON.stringify vào Redis ===');

  try {
    await qJson.add('bigint-test', { bookingId: 101n });
  } catch (err) {
    console.log('[BigInt] queue.add() ném lỗi ngay:', err.name, '-', err.message);
  }

  const rawBuf = Buffer.alloc(10240, 65); <span class="tok-comment">// 10 KB of ASCII 'A' (65)</span>
  const jsonDone = new Promise((resolve) =&gt; {
    wJson = new Worker(
      'labflow-json-traps',
      async (job) =&gt; {
        const d = job.data;
        console.log('[Date]      typeof startAt =', typeof d.startAt, '| instanceof Date =', d.startAt instanceof Date, '| giá trị =', d.startAt);
        console.log('[undefined] "note" in data =', 'note' in d);
        console.log('[Map/Set]   tags =', JSON.stringify(d.tags), '| meta =', JSON.stringify(d.meta));
        console.log('[Class]     typeof ticket.label =', typeof d.ticket.label, '| ticket =', JSON.stringify(d.ticket));
        console.log('[Buffer]    Buffer.isBuffer(preview) =', Buffer.isBuffer(d.preview), '| preview.type =', d.preview?.type, '| data.length =', d.preview?.data?.length);
        resolve();
        return { ok: true };
      },
      { connection },
    );
    wJson.on('error', (err) =&gt; console.error('[wJson] LỖI:', err.message));
  });

  const jTrap = await qJson.add('inspect-types', {
    startAt: new Date('2026-12-05T08:00:00.000Z'),
    note: undefined,
    tags: new Set(['urgent', 'lab-302']),
    meta: new Map([['floor', 3]]),
    ticket: new BookingTicket('BK-201', 'Lab-302'),
    preview: rawBuf,
  });

  const storedDataLen = await raw.hstrlen(&#96;bull:labflow-json-traps:&#36;{jTrap.id}&#96;, 'data');
  console.log(&#96;[Buffer phình] Buffer gốc = &#36;{rawBuf.length} byte -&gt; trường data trong Redis Hash = &#36;{storedDataLen} byte (phình &#36;{(storedDataLen / rawBuf.length).toFixed(2)} lần!)&#96;);
  await jsonDone;

  <span class="tok-comment">// PART B: Real Redis RAM measurement — 200 thin ID jobs vs 200 fat 20 KiB jobs</span>
  console.log('&#92;n=== PHẦN B: Đo RAM Redis thật (200 job mỏng vs 200 job dày 20 KiB) ===');
  const memBeforeThin = await usedMemoryBytes(raw);
  await qThin.addBulk(
    Array.from({ length: 200 }, (_, i) =&gt; ({
      name: 'notify',
      data: { schemaVersion: 1, bookingId: &#96;BK-&#36;{1000 + i}&#96;, trigger: 'created' },
    })),
  );
  const memAfterThin = await usedMemoryBytes(raw);
  const thinSampleMem = await raw.call('MEMORY', 'USAGE', 'bull:labflow-mem-thin:1', 'SAMPLES', 0);

  const fatBlob = 'x'.repeat(20 * 1024); <span class="tok-comment">// simulates a 20 KiB embedded profile/HTML blob</span>
  const memBeforeFat = await usedMemoryBytes(raw);
  await qFat.addBulk(
    Array.from({ length: 200 }, (_, i) =&gt; ({
      name: 'notify',
      data: { schemaVersion: 1, bookingId: &#96;BK-&#36;{2000 + i}&#96;, embeddedHtmlOrProfile: fatBlob },
    })),
  );
  const memAfterFat = await usedMemoryBytes(raw);
  const fatSampleMem = await raw.call('MEMORY', 'USAGE', 'bull:labflow-mem-fat:1', 'SAMPLES', 0);

  const thinDelta = memAfterThin - memBeforeThin;
  const fatDelta = memAfterFat - memBeforeFat;
  console.log(&#96;200 job MỎNG (ID):    MEMORY USAGE (SAMPLES 0) 1 Hash = &#36;{thinSampleMem} B | tổng RAM tăng = &#36;{(thinDelta / 1024).toFixed(1)} KiB (~&#36;{Math.round(thinDelta / 200)} B/job)&#96;);
  console.log(&#96;200 job DÀY (20 KiB): MEMORY USAGE (SAMPLES 0) 1 Hash = &#36;{fatSampleMem} B | tổng RAM tăng = &#36;{(fatDelta / (1024 * 1024)).toFixed(2)} MiB (~&#36;{Math.round(fatDelta / 200)} B/job)&#96;);
  console.log(&#96;Chênh lệch RAM Redis: cách nhét object tốn gấp &#36;{(fatDelta / thinDelta).toFixed(1)} lần!&#96;);

  <span class="tok-comment">// PART C: opts.sizeLimit (UTF-8 bytes) and job.updateData() caveat</span>
  console.log('&#92;n=== PHẦN C: Bảo vệ bằng defaultJobOptions.sizeLimit = 4096 byte ===');
  const okJob = await qLimit.add('small-ok', { schemaVersion: 1, bookingId: 'BK-301' });
  console.log(&#96;[OK]   Job nhỏ (id=&#36;{okJob.id}) được chấp nhận.&#96;);

  const vnText = 'Phòng lab đặt thành công! '.repeat(140);
  const jsChars = JSON.stringify({ msg: vnText }).length;
  const utf8Bytes = Buffer.byteLength(JSON.stringify({ msg: vnText }), 'utf8');
  console.log(&#96;[UTF-8] Chuỗi tiếng Việt: JS .length = &#36;{jsChars} ký tự (&lt; 4096), nhưng UTF-8 = &#36;{utf8Bytes} byte (&gt; 4096)&#96;);

  try {
    await qLimit.add('vn-too-big', { msg: vnText });
  } catch (err) {
    console.log(&#96;[CHẶN] queue.add() từ chối trước khi gửi Redis: &#36;{err.message}&#96;);
  }

  const bigUpdate = { schemaVersion: 1, bookingId: 'BK-301', extra: 'A'.repeat(6000) };
  await okJob.updateData(bigUpdate);
  const updatedLen = await raw.hstrlen(&#96;bull:labflow-size-limit:&#36;{okJob.id}&#96;, 'data');
  console.log(&#96;[LƯU Ý] job.updateData() ghi đè thành công &#36;{updatedLen} byte dù sizeLimit=4096 (updateData không kiểm sizeLimit!)&#96;);
} finally {
  if (wJson) await wJson.close();
  await qJson.close();
  await qThin.close();
  await qFat.close();
  await qLimit.close();
  await raw.quit();
  await r.tat();
}</code></pre>

<div class="out">=== PHẦN A: Chuyện gì xảy ra khi job.data đi qua JSON.stringify vào Redis ===
[BigInt] queue.add() ném lỗi ngay: TypeError - Do not know how to serialize a BigInt
[Buffer phình] Buffer gốc = 10240 byte -&gt; trường data trong Redis Hash = 30857 byte (phình 3.01 lần!)
[Date]      typeof startAt = string | instanceof Date = false | giá trị = 2026-12-05T08:00:00.000Z
[undefined] "note" in data = false
[Map/Set]   tags = {} | meta = {}
[Class]     typeof ticket.label = undefined | ticket = {"id":"BK-201","room":"Lab-302"}
[Buffer]    Buffer.isBuffer(preview) = false | preview.type = Buffer | data.length = 10240

=== PHẦN B: Đo RAM Redis thật (200 job mỏng vs 200 job dày 20 KiB) ===
200 job MỎNG (ID):    MEMORY USAGE (SAMPLES 0) 1 Hash = 208 B | tổng RAM tăng = 502.3 KiB (~2572 B/job)
200 job DÀY (20 KiB): MEMORY USAGE (SAMPLES 0) 1 Hash = 25096 B | tổng RAM tăng = 4.90 MiB (~25665 B/job)
Chênh lệch RAM Redis: cách nhét object tốn gấp 10.0 lần!

=== PHẦN C: Bảo vệ bằng defaultJobOptions.sizeLimit = 4096 byte ===
[OK]   Job nhỏ (id=1) được chấp nhận.
[UTF-8] Chuỗi tiếng Việt: JS .length = 3650 ký tự (&lt; 4096), nhưng UTF-8 = 4490 byte (&gt; 4096)
[CHẶN] queue.add() từ chối trước khi gửi Redis: The size of job vn-too-big exceeds the limit 4096 bytes
[LƯU Ý] job.updateData() ghi đè thành công 6051 byte dù sizeLimit=4096 (updateData không kiểm sizeLimit!)</div>

<p>Read Part B with an engineer's eye: a single thin Hash takes only <strong>208 bytes</strong> (<code>MEMORY USAGE ... SAMPLES 0</code>), while a single 20 KiB (20,480-byte) fat Hash takes <strong>25,096 bytes</strong> — <strong>121× larger per Hash</strong>. Why does a ~20.07 KiB (20,548-byte) JSON string take 25,096 bytes? Because those 68 bytes of JSON wrapper plus Redis's internal SDS (Simple Dynamic String) header push the string just past the <strong>20 KiB (20,480-byte)</strong> size class, so its <code>jemalloc</code> memory allocator rounds the allocation up to the next size class — <strong>24 KiB (24,576 bytes)</strong> — plus ~520 bytes of Hash table overhead and sibling fields. (Notice also why we passed <code>'SAMPLES', 0</code>: by default <code>MEMORY USAGE</code> uses <code>SAMPLES 5</code>, which samples 5 of the 6 fields on a <code>hashtable</code> Hash and extrapolates by <code>6/5</code> to ~30,008 B — overstating single-Hash memory above the real per-job average!) Including the new queue's <code>:events</code> stream and <code>:wait</code> list, 200 fat jobs ate <strong>4.90 MiB vs 502.3 KiB (10.0× total RAM, ~25,665 B/job)</strong>. Now do the back-of-the-envelope math in consistent binary units (matching Lesson 0.2's <code>--maxmemory 256mb</code> = <strong>256 MiB = 268,435,456 B</strong>): if an email provider goes down and 10,000 fat 20 KiB jobs pile up at ~25,665 B/job, they already consume <strong>~245 MiB</strong> (244.8 MiB — right up against the 256 MiB ceiling once Redis baseline overhead is counted), and by <strong>12,000 jobs (~294 MiB)</strong> they blow straight past a <code>256mb</code> queue container! Meanwhile 10,000–12,000 thin ID payloads (~208 B/Hash) take only a few MiB.</p>

<h3>3. Return values (<code>returnvalue</code>), progress, logs, and the hidden <code>:events</code> Stream trap</h3>
<p>When your Worker processor returns a value (for example, <code>return { reportKey, rowCount }</code>), BullMQ calls <code>job.moveToCompleted(returnValue, token)</code>. Think of <code>returnvalue</code> as a <strong>compact receipt slip</strong> pinned to the pickup counter ("Your report is ready at shelf B4, 1,420 rows") — NOT the entire 500-page binder stapled onto the public bulletin board.</p>
<p>Here is what <code>bullmq@5.81.6</code> actually does inside <code>classes/job.js</code> (lines 481–499) and <code>commands/moveToFinished-14.lua</code> (lines 169–198):</p>
<ol>
  <li><strong>Serializes with <code>JSON.stringify(returnValue)</code>:</strong> If your processor accidentally returns an unserializable value — such as a circular reference (e.g., returning a raw Axios HTTP response or Node socket!) or a <code>BigInt</code> — <code>JSON.stringify</code> throws inside <code>handleCompleted()</code>. In <code>worker.js</code> (lines 645–655), BullMQ emits <code>worker.on('error')</code> AND routes the job into <code>handleFailed()</code>, marking an <strong>already-executed job as FAILED</strong> (and triggering retries if <code>attempts &gt; 1</code>!).</li>
  <li><strong>Writes to TWO places in Redis:</strong>
    <ul>
      <li>If <code>removeOnComplete</code> is NOT <code>true</code> (i.e. <code>maxCount !== 0</code>), Lua writes <code>HSET bull:&lt;q&gt;:&lt;id&gt; returnvalue &lt;json&gt;</code> and adds the ID to ZSET <code>:completed</code>. Later callers can read <code>(await queue.getJob(id)).returnvalue</code>.</li>
      <li><strong>Unconditionally (line 198 of <code>moveToFinished-14.lua</code>)</strong>, Lua executes <code>XADD bull:&lt;q&gt;:events * event completed jobId &lt;id&gt; returnvalue &lt;json&gt; prev active</code> — <strong>even when <code>removeOnComplete: true</code> just deleted the job Hash!</strong></li>
    </ul>
  </li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — returning a huge payload and thinking <code>removeOnComplete: true</code> protects Redis RAM.</strong> Look at line 198 of <code>moveToFinished-14.lua</code>: deleting the job Hash does <em>not</em> stop BullMQ from copying the entire serialized <code>returnvalue</code> into the Redis Stream <code>bull:&lt;queue&gt;:events</code>! By default <code>opts.streams.events.maxLen</code> is ~10,000 entries (and because Redis Streams use approximate <code>MAXLEN ~</code> listpack trimming, actual length can exceed <code>maxLen</code>). Returning a 30 KB CSV report directly × 10,000 completions silently pins ~300 MB in <code>:events</code> alone even though <code>queue.getJob(id)</code> returns <code>undefined</code>! Always write large results to PostgreSQL or R2 and return only a tiny pointer (<code>{ reportKey, rowCount }</code>).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — returning a raw HTTP client / ORM response causes a completed job to FAIL and RETRY.</strong> If your processor ends with <code>return await axios.post(...)</code> (which contains circular socket references) or returns a Prisma object containing a <code>BigInt</code> column, your side effect (sending the email or charging the card) ALREADY happened — and then <code>moveToCompleted()</code> crashes on <code>JSON.stringify</code>, marks the job <code>failed</code>, and BullMQ retries the whole job! Always explicitly construct and return a tiny plain object (or <code>return { ok: true }</code> / <code>return</code> nothing).</p></div>

<p>Besides <code>returnvalue</code>, BullMQ gives you three sibling channels for reporting state while a job runs. Picking the right channel for the right purpose keeps your queue architecture clean and predictable:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Small completion summary -&gt; <code>returnvalue</code> (Redis Hash + <code>:events</code>)</div><div class="lz-nsub">Keep under ~1 KB (e.g. <code>{ reportKey, rowCount, durationMs }</code>). Ideal for short-lived <code>job.waitUntilFinished(queueEvents, ttl)</code>, Bull Board inspection, and passing outputs from child to parent jobs in <code>FlowProducer</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">Lesson 5.1</a>). Remember: volatile once <code>removeOnComplete</code> evicts the job!</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Durable business results -&gt; PostgreSQL + Cloudflare R2</div><div class="lz-nsub">Reports, thumbnails, invoices, email delivery receipts, or anything users view tomorrow MUST be written to PostgreSQL / R2. Redis is a transient transport, never your system of record.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Live progress bar -&gt; <code>job.updateProgress(number | smallObject)</code></div><div class="lz-nsub">Updates the Hash <code>progress</code> field and publishes a <code>progress</code> event to <code>:events</code> for <code>QueueEvents</code> / SSE (Server-Sent Events) / WebSocket UIs. Throttle updates (e.g., every 5–10% or every 1 second), never inside a 10,000-iteration tight loop!</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Human debug trace &amp; retry checkpoints -&gt; <code>job.log()</code> (with <code>keepLogs</code>) &amp; <code>job.updateData()</code></div><div class="lz-nsub"><code>job.log(str)</code> appends to <code>bull:&lt;q&gt;:&lt;id&gt;:logs</code> (always set <code>keepLogs</code>, e.g. <code>20</code>, so logs cannot grow forever). <code>job.updateData()</code> overwrites <code>data</code> in Redis — great for saving a small resume cursor (<code>lastSavedBatch: 2</code>) before a retry!</div></div></div>
</div>

<p>Let us run <strong>Demo 3</strong> to see all four mechanics live: (A) <code>returnvalue</code> + <code>updateProgress</code> + <code>keepLogs: 3</code> + <code>waitUntilFinished()</code>, (B) proving the <code>removeOnComplete: true</code> vs <code>:events</code> RAM leak on 20 jobs (544.1 KB vs 9.6 KB — <strong>56.6× less RAM</strong>!), and (C) witnessing a circular <code>returnvalue</code> fail a job plus resuming cleanly from a <code>job.updateData()</code> checkpoint:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-1-3-du-lieu/03-ket-qua-returnvalue-va-stream.mjs</span>
<span class="tok-comment">// Demo 3: returnvalue, updateProgress, job.log(keepLogs), waitUntilFinished(),</span>
<span class="tok-comment">// removeOnComplete: true vs :events Stream RAM leak, circular returnvalue failure,</span>
<span class="tok-comment">// and retry checkpointing via job.updateData().</span>
import Redis from 'ioredis';
import { Queue, Worker, QueueEvents } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const PORT = 18640;
const timer = setTimeout(() =&gt; process.exit(1), 20000);
timer.unref();

const r = await batRedisTam(PORT, ['--maxmemory-policy', 'noeviction']);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
const raw = new Redis({ host: '127.0.0.1', port: r.port });

const qReport = new Queue('labflow-report', { connection });
const qeReport = new QueueEvents('labflow-report', { connection });

const qLeak = new Queue('labflow-ret-leak', { connection });
const qSlim = new Queue('labflow-ret-slim', {
  connection,
  streams: { events: { maxLen: 20 } },
});

const qEdge = new Queue('labflow-ret-edge', { connection });

let wReport;
let wLeak;
let wSlim;
let wEdge;

try {
  await qeReport.waitUntilReady();

  <span class="tok-comment">// PART A: compact returnvalue + updateProgress + keepLogs + waitUntilFinished</span>
  console.log('=== PHẦN A: returnvalue, updateProgress, keepLogs và waitUntilFinished() ===');
  const progressLog = [];
  qeReport.on('progress', ({ jobId, data }) =&gt; {
    progressLog.push(&#96;job#&#36;{jobId}:&#36;{JSON.stringify(data)}&#96;);
  });

  wReport = new Worker(
    'labflow-report',
    async (job) =&gt; {
      for (let step = 1; step &lt;= 5; step++) {
        await job.log(&#96;Bước &#36;{step}/5: tổng hợp dữ liệu phòng Lab-30&#36;{step}&#96;);
        if (step &lt;= 3) {
          await job.updateProgress({ step, percent: Math.round((step / 3) * 100) });
        }
      }
      <span class="tok-comment">// Compact pointer to CSV stored in R2 — NOT the CSV content itself</span>
      return {
        reportKey: &#96;reports/&#36;{job.data.month}/lab-usage.csv&#96;,
        rowCount: 1420,
        byteSize: 184320,
      };
    },
    { connection },
  );
  wReport.on('error', (err) =&gt; console.error('[wReport] LỖI:', err.message));
  await wReport.waitUntilReady();

  const job = await qReport.add(
    'monthly-csv',
    { schemaVersion: 1, month: '2026-12' },
    { keepLogs: 3 },
  );
  const result = await job.waitUntilFinished(qeReport, 5000);
  const freshJob = await qReport.getJob(job.id);
  const rawHashRet = await raw.hget(&#96;bull:labflow-report:&#36;{job.id}&#96;, 'returnvalue');
  const logs = await qReport.getJobLogs(job.id);

  console.log('waitUntilFinished() nhận về:', JSON.stringify(result));
  console.log('freshJob.returnvalue:', JSON.stringify(freshJob.returnvalue));
  console.log('Redis HGET returnvalue:', rawHashRet);
  console.log('Tiến độ qua QueueEvents:', progressLog.join(' -&gt; '));
  console.log(&#96;job.log() ghi 5 dòng nhưng keepLogs=3 chỉ giữ &#36;{logs.count} dòng:&#96;, JSON.stringify(logs.logs));

  <span class="tok-comment">// PART B: Hidden trap — removeOnComplete: true deletes Hash, but :events Stream STILL keeps returnvalue!</span>
  console.log('&#92;n=== PHẦN B: Bẫy ngầm removeOnComplete: true vs Redis Stream :events ===');
  const bigReportBody = 'row,room,hours&#92;n'.repeat(2000); <span class="tok-comment">// ~30 KB per report</span>

  let leakDoneCount = 0;
  const leakAllDone = new Promise((resolve) =&gt; {
    wLeak = new Worker(
      'labflow-ret-leak',
      async (j) =&gt; ({ jobId: j.id, csvBody: bigReportBody }), <span class="tok-comment">// WRONG: returns 30 KB directly</span>
      { connection },
    );
    wLeak.on('error', (err) =&gt; console.error('[wLeak] LỖI:', err.message));
    wLeak.on('completed', () =&gt; {
      if (++leakDoneCount === 20) resolve();
    });
  });

  let slimDoneCount = 0;
  const slimAllDone = new Promise((resolve) =&gt; {
    wSlim = new Worker(
      'labflow-ret-slim',
      async (j) =&gt; ({ jobId: j.id, reportKey: &#96;reports/r-&#36;{j.id}.csv&#96;, bytes: bigReportBody.length }), <span class="tok-comment">// RIGHT: returns pointer only</span>
      { connection },
    );
    wSlim.on('error', (err) =&gt; console.error('[wSlim] LỖI:', err.message));
    wSlim.on('completed', () =&gt; {
      if (++slimDoneCount === 20) resolve();
    });
  });

  await wLeak.waitUntilReady();
  await wSlim.waitUntilReady();

  await qLeak.addBulk(
    Array.from({ length: 20 }, (_, i) =&gt; ({
      name: 'export',
      data: { reportId: i + 1 },
      opts: { removeOnComplete: true },
    })),
  );
  await qSlim.addBulk(
    Array.from({ length: 20 }, (_, i) =&gt; ({
      name: 'export',
      data: { reportId: i + 1 },
      opts: { removeOnComplete: true },
    })),
  );

  await Promise.all([leakAllDone, slimAllDone]);

  const leakHashAfter = await qLeak.getJob('1');
  const leakEventsLen = await raw.xlen('bull:labflow-ret-leak:events');
  const leakEventsMem = await raw.call('MEMORY', 'USAGE', 'bull:labflow-ret-leak:events');
  const slimEventsLen = await raw.xlen('bull:labflow-ret-slim:events');
  const slimEventsMem = await raw.call('MEMORY', 'USAGE', 'bull:labflow-ret-slim:events');

  console.log(&#96;[TRẢ THẲNG 30 KB + removeOnComplete: true] getJob('1') = &#36;{String(leakHashAfter)} (Hash đã xoá!)&#96;);
  console.log(&#96;  nhưng bull:labflow-ret-leak:events có &#36;{leakEventsLen} mục, chiếm &#36;{(leakEventsMem / 1024).toFixed(1)} KB RAM!&#96;);
  console.log(&#96;[CHỈ TRẢ CON TRỎ + removeOnComplete: true] bull:labflow-ret-slim:events có &#36;{slimEventsLen} mục, chỉ chiếm &#36;{(slimEventsMem / 1024).toFixed(1)} KB RAM (nhỏ hơn &#36;{(leakEventsMem / slimEventsMem).toFixed(1)} lần)!&#96;);

  <span class="tok-comment">// PART C: Circular returnvalue failure &amp; retry checkpoint with job.updateData()</span>
  console.log('&#92;n=== PHẦN C: Lỗi returnvalue vòng tròn &amp; lưu mốc bằng job.updateData() ===');
  let edgeFinished = 0;
  const edgeAllDone = new Promise((resolve) =&gt; {
    wEdge = new Worker(
      'labflow-ret-edge',
      async (j) =&gt; {
        if (j.name === 'circular-return') {
          const cyclic = { ok: true };
          cyclic.self = cyclic; <span class="tok-comment">// circular ref -&gt; JSON.stringify crashes in moveToCompleted!</span>
          return cyclic;
        }
        if (j.name === 'checkpoint-job') {
          const startFrom = (j.data.lastSavedBatch ?? 0) + 1;
          console.log(&#96;[checkpoint] Lần thử #&#36;{j.attemptsMade + 1}: chạy từ lô &#36;{startFrom} (data=&#36;{JSON.stringify(j.data)})&#96;);
          if (startFrom === 1) {
            await j.updateData({ ...j.data, lastSavedBatch: 2 });
            throw new Error('Mất mạng tạm ở lô 3');
          }
          return { completedFromBatch: startFrom, totalBatches: 4 };
        }
      },
      { connection },
    );
    wEdge.on('error', (err) =&gt; console.error('[wEdge] LỖI:', err.message));
    wEdge.on('failed', (j, err) =&gt; {
      console.log(&#96;[failed]    job=&#36;{j.name} (attemptsMade=&#36;{j.attemptsMade}/&#36;{j.opts.attempts}) lý do: &#36;{err.message}&#96;);
      if (j.attemptsMade &gt;= (j.opts.attempts ?? 1) &amp;&amp; ++edgeFinished === 2) resolve();
    });
    wEdge.on('completed', (j, res) =&gt; {
      console.log(&#96;[completed] job=&#36;{j.name} returnvalue=&#36;{JSON.stringify(res)}&#96;);
      if (++edgeFinished === 2) resolve();
    });
  });

  await wEdge.waitUntilReady();
  await qEdge.add('circular-return', { id: 1 }, { attempts: 1 });
  await qEdge.add('checkpoint-job', { reportId: 'R-99' }, { attempts: 2, backoff: { type: 'fixed', delay: 100 } });
  await edgeAllDone;
} finally {
  if (wReport) await wReport.close();
  if (wLeak) await wLeak.close();
  if (wSlim) await wSlim.close();
  if (wEdge) await wEdge.close();
  await qeReport.close();
  await qReport.close();
  await qLeak.close();
  await qSlim.close();
  await qEdge.close();
  await raw.quit();
  await r.tat();
}</code></pre>

<div class="out">=== PHẦN A: returnvalue, updateProgress, keepLogs và waitUntilFinished() ===
waitUntilFinished() nhận về: {"reportKey":"reports/2026-12/lab-usage.csv","rowCount":1420,"byteSize":184320}
freshJob.returnvalue: {"reportKey":"reports/2026-12/lab-usage.csv","rowCount":1420,"byteSize":184320}
Redis HGET returnvalue: {"reportKey":"reports/2026-12/lab-usage.csv","rowCount":1420,"byteSize":184320}
Tiến độ qua QueueEvents: job#1:{"step":1,"percent":33} -&gt; job#1:{"step":2,"percent":67} -&gt; job#1:{"step":3,"percent":100}
job.log() ghi 5 dòng nhưng keepLogs=3 chỉ giữ 3 dòng: ["Bước 3/5: tổng hợp dữ liệu phòng Lab-303","Bước 4/5: tổng hợp dữ liệu phòng Lab-304","Bước 5/5: tổng hợp dữ liệu phòng Lab-305"]

=== PHẦN B: Bẫy ngầm removeOnComplete: true vs Redis Stream :events ===
[TRẢ THẲNG 30 KB + removeOnComplete: true] getJob('1') = undefined (Hash đã xoá!)
  nhưng bull:labflow-ret-leak:events có 81 mục, chiếm 544.1 KB RAM!
[CHỈ TRẢ CON TRỎ + removeOnComplete: true] bull:labflow-ret-slim:events có 81 mục, chỉ chiếm 9.6 KB RAM (nhỏ hơn 56.6 lần)!

=== PHẦN C: Lỗi returnvalue vòng tròn &amp; lưu mốc bằng job.updateData() ===
[wEdge] LỖI: Converting circular structure to JSON
    --&gt; starting at object with constructor 'Object'
    --- property 'self' closes the circle
[failed]    job=circular-return (attemptsMade=1/1) lý do: Converting circular structure to JSON
    --&gt; starting at object with constructor 'Object'
    --- property 'self' closes the circle
[checkpoint] Lần thử #1: chạy từ lô 1 (data={"reportId":"R-99"})
[failed]    job=checkpoint-job (attemptsMade=1/2) lý do: Mất mạng tạm ở lô 3
[checkpoint] Lần thử #2: chạy từ lô 3 (data={"reportId":"R-99","lastSavedBatch":2})
[completed] job=checkpoint-job returnvalue={"completedFromBatch":3,"totalBatches":4}</div>

<p>Notice two subtle facts confirmed by Demo 3's output:</p>
<ul>
  <li><strong>Why did <code>labflow-ret-slim:events</code> still hold 81 entries even with <code>streams.events.maxLen: 20</code>?</strong> Because Redis Streams execute approximate trimming (<code>MAXLEN ~</code>), which only drops whole internal listpack macro-nodes once enough entries accumulate (verified in <code>interfaces/queue-meta.d.ts</code>: <em>"maxLenEvents is not a guaranteed upper bound"</em>). And yet, across the exact same 81 stream entries, returning a compact pointer dropped stream RAM from <strong>544.1 KB down to 9.6 KB (56.6× smaller)</strong>! Note that BullMQ's manual helper <code>await queue.trimEvents(maxLength)</code> also passes <code>{ approximate: true }</code> (<code>XTRIM ... MAXLEN ~ maxLength</code>, verified in <code>classes/queue.js</code> lines 644–654 and <code>ioredis-client.js</code> lines 170–181), so it still trims approximately by listpack macro-nodes (only <code>trimEvents(0)</code> empties all nodes). If you truly need an exact trim down to <code>maxLength</code> entries, call Redis's <code>XTRIM</code> directly without <code>~</code> — for example, <code>await raw.xtrim('bull:&lt;queue&gt;:events', 'MAXLEN', maxLength)</code>.</li>
  <li><strong>How frontend clients read job results safely:</strong> Recall from <a href="/courses/api-design/learn?lessonSlug=api-10-1-hang-doi">API Design Lesson 10.1</a> and <a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">Lesson 1.1</a> that you should NOT hold an HTTP request open with <code>waitUntilFinished()</code> for slow jobs (Cloudflare cuts requests around ~100–125 s with error 524). Instead, write the business result into PostgreSQL (e.g., <code>report_jobs</code> table) and expose a polling/SSE endpoint that checks ownership first, or read <code>job.progress</code>/<code>job.returnvalue</code> only when retention (<code>removeOnComplete: { count, age }</code>, covered next in <a href="/courses/background-jobs/learn?lessonSlug=job-1-4-tuy-chon">Lesson 1.4</a>) is configured!</li>
</ul>

<p>Below is a production-style TypeScript pattern for validating <code>job.data</code> at Worker entry (runtime safety even when an older Producer enqueued a stale shape) and reading results cleanly from PostgreSQL + BullMQ progress. Notice <code>UnrecoverableError</code>: unlike a regular <code>Error</code> (which causes BullMQ to retry the job up to <code>attempts</code>), throwing <code>UnrecoverableError</code> tells BullMQ to stop immediately and move the job straight to <code>failed</code> with zero further retries — we cover retries vs permanent errors in depth in <a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">Lesson 2.1</a> <em>(illustrative only — not run here, requires Express, Prisma, and Zod; the underlying BullMQ behaviors ran in Demos 1–3 above)</em>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Illustrative only (not run here — requires Express, Prisma, and Zod)</span>
import { z } from 'zod';
import { UnrecoverableError } from 'bullmq';

const ReportJobSchema = z.object({
  schemaVersion: z.literal(1),
  reportJobId: z.string().uuid(),
  correlationId: z.string().min(1).optional(),
  lastSavedBatch: z.number().int().nonnegative().optional(),
});

<span class="tok-comment">// Inside Worker processor: fail fast on corrupt payload instead of wasting retries</span>
const parsed = ReportJobSchema.safeParse(job.data);
if (!parsed.success) {
  throw new UnrecoverableError(&#96;Invalid job.data: &#36;{parsed.error.message}&#96;);
}

<span class="tok-comment">// Safe HTTP polling endpoint: reads durable result from PostgreSQL, live progress from BullMQ</span>
app.get('/api/v1/reports/:reportJobId', requireAuth, async (req, res) =&gt; {
  const row = await prisma.reportJob.findFirst({
    where: { id: req.params.reportJobId, userId: req.user.id }, // blocks IDOR!
  });
  if (!row) return res.status(404).json({ error: 'Not found' });

  const bullJob = row.status === 'RUNNING' ? await reportQueue.getJob(row.bullJobId) : null;
  return res.json({
    status: row.status,
    progress: bullJob?.progress ?? (row.status === 'READY' ? 100 : 0),
    downloadUrl: row.r2Key ? await createPresignedDownloadUrl(row.r2Key) : null,
  });
});</code></pre>

<h3>4. Real incidents, attacker perspective, and "what if" scenarios</h3>
<p><strong>Two real incidents from cuongthai.com (documented in internal operations notes):</strong></p>
<ul>
  <li><strong>cuongthai.com (23/09/2026) — mutable reference vs pinned snapshot:</strong> A deploy script pushed Git <code>HEAD</code> <em>at push time</em> instead of the exact commit SHA frozen when the build began, leaking 26 undeployed commits onto GitHub. The fix was pinning the exact commit SHA up front. This teaches the exact boundary of our lesson's first rule: use a <strong>live ID lookup</strong> for mutable state you WANT fresh (<code>user.email</code>, <code>booking.status</code>), and explicitly <strong>pin an immutable value</strong> (in the DB row or tiny job metadata) when you MUST preserve what existed at trigger time (<code>commitSha</code>, <code>quotedFeeVnd</code>).</li>
  <li><strong>cuongthai.com (10/10/2026) — dev/test credentials pointing at production storage &amp; email:</strong> Running local tests with real production R2 and email credentials left 98 junk test files on the production bucket and sent real report emails that bounced to fake addresses. Now imagine if your queues stored raw customer emails, API keys, or R2 tokens inside <code>job.data</code> — any misconfigured dev Worker or shared Redis snapshot immediately exposes real customer PII and live credentials! Lesson: store only opaque IDs in <code>job.data</code>, never embed credentials or secrets in payloads, and isolate dev/staging Redis completely.</li>
</ul>

<p><strong>Two attacker perspectives (how an adversary abuses job data and results):</strong></p>
<ul>
  <li><strong>Memory-exhaustion DoS via unbounded job payload:</strong> Suppose your LabFlow Express route accepts <code>POST /api/v1/bookings</code> and forwards <code>req.body.notes</code> straight into <code>notifyQueue.add('confirm', req.body)</code> without a payload cap. An attacker sends 500 requests carrying a 1 MB <code>notes</code> string each. Even if PostgreSQL accepts or truncates it, 500 × 1 MB = 500 MB instantly fills a Redis queue container running <code>maxmemory-policy noeviction</code>, causing Redis to reject EVERY new job across the entire app with <code>OOM command not allowed</code>! <em>Defense:</em> (1) cap Express body size (<code>express.json({ limit: '100kb' })</code>), (2) never pass raw <code>req.body</code> to <code>queue.add()</code> — pass only <code>{ schemaVersion: 1, bookingId }</code>, and (3) enforce <code>defaultJobOptions: { sizeLimit: 4096 }</code> on every <code>Queue</code>.</li>
  <li><strong>PII / token harvesting from Redis, Bull Board, or <code>:events</code> Stream:</strong> If a team puts <code>{ email, resetToken, jwt }</code> into <code>job.data</code> or dumps full user rows into <code>returnvalue</code> or <code>job.log()</code>, anyone who gains read-only access to Bull Board, Redis metrics, or an RDB backup harvests live reset tokens and customer PII — even after <code>removeOnComplete: true</code> if the sensitive fields were placed in <code>returnvalue</code> (because they survive in <code>bull:&lt;q&gt;:events</code>!). <em>Defense:</em> store only opaque IDs in <code>job.data</code>; for password resets, never one-way hash the token before the email Worker needs the plaintext link (<code>SHA-256</code> is one-way, so a Worker given only a <code>resetRequestId</code> pointing to a hash cannot recover <code>rawToken</code>!). Instead, either (1) pass <code>{ userId, resetRequestId }</code> and let the <strong>Worker itself</strong> generate <code>rawToken</code>, save <code>SHA-256(rawToken)</code> with an expiry in PostgreSQL, and email <code>rawToken</code> in the same step, or (2) if the Producer must generate <code>rawToken</code> up front, save <code>SHA-256(rawToken)</code> for verification and pass a short-TTL two-way encrypted envelope (e.g., AES-256-GCM using a key from environment variables/KMS, deleted right after sending); and never put PII or tokens in <code>returnvalue</code> or <code>job.log()</code>.</li>
</ul>

<p><strong>Three "what if" scenarios to think through before shipping:</strong></p>
<ul>
  <li><strong>What if the Producer calls <code>queue.add({ bookingId })</code> BEFORE <code>prisma.$transaction</code> commits?</strong> Your thin Worker is so fast that it runs <code>SELECT * FROM bookings WHERE id = ?</code> 2 milliseconds later — before PostgreSQL commits — gets <code>null</code>, and either silently skips the email or throws an error! Never enqueue inside an uncommitted DB transaction; enqueue <em>after</em> commit, or use the <strong>Transactional Outbox</strong> pattern (we build this in <a href="/courses/background-jobs/learn?lessonSlug=job-6-1-dual-write">Lesson 6.1</a> and <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Lesson 6.2</a>).</li>
  <li><strong>What if a user deletes their account between enqueue and execution?</strong> With a thin ID payload, <code>findUnique({ where: { id } })</code> returns <code>null</code>. Treat "record gone or already cancelled" as a <strong>graceful no-op</strong> (<code>return { skipped: true }</code>), NOT an unhandled crash that wastes 5 retries and triggers an on-call alert!</li>
  <li><strong>What if you rename <code>bookingId</code> to <code>reservationId</code> during a deploy while 300 old jobs are still in <code>:wait</code> or <code>:delayed</code>?</strong> New Workers expecting <code>reservationId</code> immediately crash on all 300 old jobs. Always keep <code>schemaVersion</code> in <code>job.data</code> and make Workers <strong>tolerant readers</strong> supporting both old and new fields across deploy windows (full playbook in <a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Lesson 8.4</a>).</li>
</ul>

<h3>5. How teams handle this in production</h3>
<p>When you join a Node.js backend team (or work on your OJT project), job data and results follow strict team conventions rather than ad-hoc objects:</p>
<ul>
  <li><strong>Typed contract + runtime Zod guard:</strong> Define a shared discriminated union or per-queue TypeScript interface (<code>EmailJobData</code>, <code>MediaJobData</code>) in one folder (e.g., <code>src/queues/contracts.ts</code>) that ALWAYS includes <code>schemaVersion: number</code> and <code>correlationId: string</code>. Validate at the top of every Worker with Zod — if <code>job.data</code> fails validation, throw <code>UnrecoverableError</code> immediately so BullMQ stops without retrying (<a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">Lesson 2.1</a>; retrying malformed JSON 5 times fixes nothing!).</li>
  <li><strong>Global <code>sizeLimit</code> + <code>keepLogs</code> defaults on every <code>Queue</code>:</strong> Configure <code>defaultJobOptions: { sizeLimit: 8192, keepLogs: 25, removeOnComplete: { count: 1000, age: 86400 }, removeOnFail: { count: 5000 } }</code> in one central Queue factory so no developer can accidentally push a 2 MB payload or infinite logs.</li>
  <li><strong>Never treat Redis <code>returnvalue</code> as your database:</strong> Business outputs go to PostgreSQL (structured status + metadata) and Cloudflare R2 / S3 (files, exports, images). <code>returnvalue</code> is restricted to a tiny JSON receipt (&lt; 1 KB) used for observability, <code>FlowProducer</code> parent-child chaining (<a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">Lesson 5.1</a>), or short-lived RPC tests.</li>
  <li><strong>Code-review checklist for every new job PR:</strong> Reviewers explicitly ask four questions: (1) Are any mutable DB fields, PII, or secrets copied into <code>job.data</code>? (2) What happens if the DB row is missing or cancelled when the Worker runs? (3) Could a file or array make <code>job.data</code> or <code>returnvalue</code> grow linearly with user input? (4) If this job runs twice, is it safe? (Deep dive in Chapter 3.)</li>
  <li><strong>Monitoring Redis memory per queue:</strong> Alert on Redis <code>used_memory / maxmemory</code> (e.g., warning at 70%, critical at 85%). When RAM climbs unexpectedly while queue depth looks small, run <code>redis-cli --bigkeys</code> or inspect <code>MEMORY USAGE bull:&lt;q&gt;:events</code> — a bloated <code>returnvalue</code> or forgotten <code>keepLogs</code> is one of the top culprits.</li>
</ul>

<h3>6. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / OJT] Why should you pass <code>{ bookingId }</code> instead of the entire <code>booking</code> and <code>user</code> object into a BullMQ job?</strong>
    <p><em>Model answer:</em> Passing only the ID avoids <strong>stale data</strong> (if the user updates their email or cancels the booking before the Worker runs, the Worker reads the latest truth from PostgreSQL), prevents leaking plaintext <strong>PII/secrets</strong> into Redis and Bull Board, keeps <strong>Redis RAM</strong> tiny (hundreds of bytes instead of tens of kilobytes), and makes schema changes during deploys much safer.</p>
    <p><em>Follow-up "why":</em> "What if the user's booking price must stay at 50,000 VND even if the room price later rises to 75,000 VND?" -&gt; Store <code>quoted_fee_vnd</code> on the <code>bookings</code> row in PostgreSQL when the booking is created, so reading by <code>bookingId</code> still gets the frozen price AND the fresh user email.</p>
    <p><em>Common mistake:</em> Saying only "to save RAM" and forgetting stale data and security/PII exposure.</p>
  </li>
  <li><strong>[Fresher · 1–2 years] A user uploads a 15 MB video/image to be processed in the background. How do you pass it to a BullMQ Worker?</strong>
    <p><em>Model answer:</em> Use the <strong>Claim Check pattern</strong>. Upload the file straight to object storage (Cloudflare R2 / S3, ideally via a presigned URL so the API server does not buffer 15 MB in RAM), save a DB record, and enqueue only a tiny JSON ticket <code>{ mediaId, objectKey }</code> in BullMQ. The Worker streams the file from R2 by <code>objectKey</code>, processes it, uploads the output back to R2, and updates PostgreSQL.</p>
    <p><em>Follow-up "why":</em> "Why not just pass a Node.js <code>Buffer</code> or base64 string into <code>job.data</code> for a smaller 200 KB image?" -&gt; BullMQ runs <code>JSON.stringify</code> on <code>job.data</code>: a raw <code>Buffer</code> expands 3×–4× into an integer array (<code>[65,65,...]</code>) and base64 expands ~33% (plus loses <code>Buffer</code> type). Multiply by thousands of queued jobs and Redis hits OOM and stalls single-threaded network I/O.</p>
    <p><em>Common mistake:</em> Suggesting writing the file to local disk <code>/tmp</code> on the API container — which breaks immediately as soon as the Worker runs in a separate container or server!</p>
  </li>
  <li><strong>[Mid · 2–3 years] Our Worker sets <code>removeOnComplete: true</code>, yet Redis RAM still climbs by hundreds of megabytes every day while completed jobs are 0. What could cause this?</strong>
    <p><em>Model answer:</em> Check <code>bull:&lt;queue&gt;:events</code> (Redis Stream) and <code>job.returnvalue</code>! In BullMQ, <code>removeOnComplete: true</code> deletes the job Hash immediately, <em>but</em> the finish Lua script still executes <code>XADD</code> with the full serialized <code>returnvalue</code> into the <code>:events</code> stream (which defaults to ~10,000 entries). If the Worker returns large JSON reports or payloads, 10,000 entries in <code>:events</code> silently consume hundreds of MB. Also check unbounded <code>job.log()</code> without <code>keepLogs</code> and retained <code>:failed</code> jobs without <code>removeOnFail</code>.</p>
    <p><em>Follow-up "why":</em> "Why didn't <code>opts.sizeLimit</code> catch that?" -&gt; Two reasons: <code>sizeLimit</code> only validates <code>job.data</code> at <code>add()</code>/<code>addBulk()</code> time — it does NOT validate <code>returnvalue</code> (nor <code>job.updateData()</code>).</p>
    <p><em>Common mistake:</em> Blaming Redis memory fragmentation without checking <code>MEMORY USAGE</code> on <code>:events</code> and <code>:failed</code>.</p>
  </li>
  <li><strong>[Senior · 3+ years] A Worker successfully calls an external payment/email API, then BullMQ marks the job FAILED with <code>Converting circular structure to JSON</code> and retries it — charging/emailing the user twice. Explain what happened and how to prevent it.</strong>
    <p><em>Model answer:</em> The processor returned a non-JSON-serializable value (for instance, returning an Axios response object containing circular socket references, or an object with a <code>BigInt</code>). After the processor resolved, BullMQ called <code>job.moveToCompleted(result)</code> which threw during <code>JSON.stringify(result)</code>. BullMQ's Worker caught that error, emitted <code>'error'</code>, moved the job to <code>failed</code>, and scheduled a retry — even though the external API call had already succeeded! Prevention: (1) always return an explicit, minimal plain object (never return raw SDK/HTTP client responses), (2) type the Worker's return type strictly in TypeScript, and (3) make every side-effect job idempotent (Chapter 3) so even an unexpected retry cannot double-charge or double-email.</p>
    <p><em>Follow-up "why":</em> "What about a thin-ID job that runs 2 ms after enqueue and gets <code>null</code> from PostgreSQL?" -&gt; Race between enqueue and DB transaction commit: never enqueue before <code>COMMIT</code>, or use the Transactional Outbox pattern (Chapter 6).</p>
    <p><em>Common mistake:</em> Trying to wrap the processor in a <code>try/catch</code> — that will NOT catch a <code>JSON.stringify</code> crash happening <em>after</em> the processor returns inside BullMQ's <code>moveToCompleted()</code>!</p>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/job-1-3-du-lieu/01-id-vs-object-va-du-lieu-cu.mjs</code> and verify that <code>[FAT Worker]</code> emails the old address and confirms the cancelled <code>BK-102</code>, while <code>[THIN Worker]</code> sends to <code>cuong.new@fpt.edu.vn</code> and skips <code>BK-102</code>. Now insert a third booking <code>BK-103</code>, enqueue it into <code>qThin</code>, and <code>DELETE</code> it from SQLite before Workers start; also change <code>wThin</code>'s completion condition from <code>if (++n === 2) resolve();</code> to <code>3</code> (otherwise <code>thinDone</code> resolves right after <code>BK-102</code> before <code>BK-103</code> finishes — and update <code>wFat</code> to <code>3</code> as well if you also enqueue <code>BK-103</code> into <code>qFat</code>) and log <code>result</code> inside <code>wThin.on('completed', (job, result) =&gt; { console.log('[THIN completed]', job.data.bookingId, result); ... })</code> so you can confirm <code>{ skipped: true, reason: 'not_found' }</code> on screen instead of crashing.</li>
    <li>Run <code>node chay/job-1-3-du-lieu/02-kich-thuoc-size-limit-va-json.mjs</code>. Observe the 3.01× <code>Buffer</code> inflation, the 10× RAM jump, and how <code>vnText</code> fails <code>sizeLimit: 4096</code> despite having only 3,650 JS characters. Next, change <code>rawBuf</code> fill byte from <code>65</code> (2 digits) to <code>255</code> (3 digits) and measure how much higher the <code>Buffer</code> JSON inflation jumps (hint: close to 4×!).</li>
    <li>Write a tiny helper <code>safeUpdateData(job, data, maxBytes = 4096)</code> in a copy of <code>02-kich-thuoc-size-limit-va-json.mjs</code> that checks <code>Buffer.byteLength(JSON.stringify(data), 'utf8') &gt; maxBytes</code> before calling <code>job.updateData(data)</code>, and verify that <code>bigUpdate</code> (6,051 bytes) is now blocked cleanly.</li>
    <li>Run <code>node chay/job-1-3-du-lieu/03-ket-qua-returnvalue-va-stream.mjs</code>. Verify that <code>bull:labflow-ret-leak:events</code> consumes 544.1 KB even though <code>getJob('1')</code> is <code>undefined</code>. Then change <code>circular-return</code> to return <code>{ ok: true, id: j.data.id }</code> and confirm the job completes with zero errors.</li>
  </ol>
  <p><strong>Done when:</strong> All 3 demo scripts run cleanly with exit code 0, your deleted-booking test skips without crashing, your <code>safeUpdateData</code> helper rejects the 6,051-byte update before hitting Redis, and you can explain in one sentence why <code>removeOnComplete: true</code> does not protect Redis from a giant <code>returnvalue</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Thin payload (ID-only)</span><span class="v">A minimal <code>job.data</code> holding only primary keys and tiny metadata so the Worker fetches fresh state from the database.</span></div>
  <div class="kv"><span class="k">Stale data</span><span class="v">Outdated fields copied into a queued job that no longer match the database by the time the Worker runs.</span></div>
  <div class="kv"><span class="k">Claim Check pattern</span><span class="v">Storing large files/blobs in object storage (Cloudflare R2/S3) and passing only the small <code>objectKey</code> ticket through the queue.</span></div>
  <div class="kv"><span class="k"><code>opts.sizeLimit</code></span><span class="v">BullMQ 5 producer-side guard rejecting any job whose UTF-8 JSON <code>data</code> exceeds the byte cap (does not guard <code>updateData()</code> or <code>returnvalue</code>).</span></div>
  <div class="kv"><span class="k"><code>job.returnvalue</code></span><span class="v">JSON-serialized value returned by a Worker processor; stored in the job Hash (if retained) AND always written to the <code>:events</code> Redis Stream.</span></div>
  <div class="kv"><span class="k"><code>job.updateProgress()</code></span><span class="v">Reports a live number or small JSON object for progress bars via Redis Hash + <code>:events</code> stream.</span></div>
  <div class="kv"><span class="k"><code>job.log()</code> &amp; <code>keepLogs</code></span><span class="v">Per-job debug log entries stored in Redis LIST <code>:logs</code>; always cap with <code>keepLogs</code> to prevent unbounded RAM growth.</span></div>
  <div class="kv"><span class="k"><code>job.updateData()</code></span><span class="v">Replaces a job's <code>data</code> JSON in Redis mid-run — useful for tiny retry checkpoints, but bypasses <code>sizeLimit</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Pass IDs, not mutable objects:</strong> Re-read the latest truth from PostgreSQL inside the Worker so updated emails and cancelled bookings are handled accurately, and keep PII/secrets out of Redis and Bull Board.</li>
  <li><strong>Use Claim Check for files and large blobs:</strong> Upload media/CSV/PDF to Cloudflare R2 first and pass only a ~130-byte <code>objectKey</code> ticket through BullMQ (2,668× smaller than base64 on a 256 KB image in Demo 1).</li>
  <li><strong>Respect <code>JSON.stringify</code> and Redis RAM:</strong> <code>Date</code> becomes a string, <code>Map</code>/<code>Set</code> become <code>{}</code>, class methods vanish, <code>BigInt</code> throws, and raw <code>Buffer</code> inflates 3×–4×; set <code>defaultJobOptions.sizeLimit</code> (counted in UTF-8 bytes) and guard <code>job.updateData()</code> yourself.</li>
  <li><strong>Keep <code>returnvalue</code> tiny and plain:</strong> Even with <code>removeOnComplete: true</code>, BullMQ still copies the full <code>returnvalue</code> into the <code>:events</code> Redis Stream (544.1 KB vs 9.6 KB across 20 jobs in Demo 3), and returning a circular/non-JSON value makes a completed job fail and retry.</li>
  <li><strong>Redis is transport, not your database:</strong> Write durable results to PostgreSQL/R2, throttle <code>updateProgress()</code>, cap <code>job.log()</code> with <code>keepLogs</code>, and validate <code>job.data</code> with Zod + <code>schemaVersion</code>.</li>
  <li><strong>Up next (<a href="/courses/background-jobs/learn?lessonSlug=job-1-4-tuy-chon">Lesson 1.4</a>):</strong> Now that your payload and result are lean, we tune job timing, ordering, cleanup, and identity with <code>delay</code>, <code>priority</code>, <code>removeOnComplete</code>/<code>removeOnFail</code>, and custom <code>jobId</code>.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation</span><span class="lc-sub">Reference for job options (sizeLimit, keepLogs, removeOnComplete), returning values, progress updates, and WaitUntilFinished.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">BullMQ Source Code (taskforcesh/bullmq on GitHub)</span><span class="lc-sub">Read classes/job.js, classes/worker.js, and commands/moveToFinished-14.lua directly to verify serialization, sizeLimit, and :events stream behavior.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Reference for MEMORY USAGE, Redis Hash/Stream memory layout, approximate MAXLEN trimming, and maxmemory-policy noeviction.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.3 · BullMQ căn bản</span>
<h2>Dữ liệu và kết quả của job: chỉ gửi ID, chặn phình kích thước và xử lý kết quả trả về an toàn</h2>
<p class="lead">Bạn đã biết một job đi qua các trạng thái trong Redis thế nào (<a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">Bài 1.1</a>) và Worker kéo việc ra chạy song song ra sao (<a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">Bài 1.2</a>). Giờ ta trả lời câu hỏi âm thầm quyết định Redis của bạn đứng gọn dưới 50 MB hay sập vì tràn bộ nhớ (out-of-memory — OOM) lúc 2 giờ sáng: <strong>nên bỏ gì vào <code>job.data</code> (dữ liệu đầu vào của job), bao nhiêu byte là quá lớn, và kết quả của job nên nằm ở đâu?</strong> Học xong bài này bạn sẽ biết thiết kế payload (gói dữ liệu gửi kèm) mỏng bằng ID và mẫu <strong>Claim Check (thẻ ký gửi)</strong>, đo tận tay độ phình RAM Redis và các bẫy của <code>JSON.stringify</code>, dựng rào <code>opts.sizeLimit</code>, và tránh bẫy rò rỉ bộ nhớ ngầm trên Stream <code>:events</code> khi trả <code>returnvalue</code> (giá trị trả về).</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">Node.js — Bài 13.2: BullMQ căn bản</a> và <a href="/courses/api-design/learn?lessonSlug=api-10-2-su-kien">Thiết kế API — Bài 10.3: Hợp đồng sự kiện (sự kiện mỏng vs dày)</a>: nguyên tắc nhập môn không nhét dữ liệu lớn hay bí mật vào <code>job.data</code>, một dòng nhắc <code>return</code> ghi vào <code>job.returnvalue</code>, và đánh đổi giữa sự kiện mỏng và dày cho mô hình pub/sub. Bài này không lặp lại các ví dụ đó — mà đi sâu trọn vẹn vào thiết kế dữ liệu cho job mệnh lệnh của BullMQ, mẫu <strong>Claim Check</strong> với kho lưu trữ đối tượng (object storage), loạt bẫy <code>JSON.stringify</code> &amp; <code>Buffer</code> đo thật, đo RAM Redis bằng <code>MEMORY USAGE</code>, tuỳ chọn <code>opts.sizeLimit</code> của BullMQ 5 (cùng điểm mù của <code>updateData()</code>), và toàn bộ đường đi của <code>returnvalue</code>, <code>updateProgress</code>, <code>job.log</code> cũng như bẫy ngầm ở Stream <code>:events</code>.</p></div>

<h3>1. Chỉ gửi ID không gửi cả object: dữ liệu cũ, quyền riêng tư và mẫu Claim Check</h3>
<p>Hãy nghĩ tới <strong>tờ phiếu order kẹp trên thanh bếp nhà hàng</strong> — hoặc <strong>thẻ ký gửi hành lý</strong> khi bạn làm thủ tục ở sân bay. Bạn không bao giờ nhét cả chiếc vali 20 kg vào túi áo mang lên khoang, và nhân viên phục vụ cũng không dán nguyên tô nguyên liệu sống lên tờ phiếu kẹp bếp. Tờ phiếu chỉ ghi một <strong>mã số ngắn gọn</strong> (ID); đến lúc đầu bếp bắt tay nấu, bếp mới tra sổ đơn mới nhất và lấy nguyên liệu tươi trong tủ lạnh ra làm.</p>
<p>Mọi job BullMQ bắt đầu bằng lệnh <code>queue.add(name, data, opts)</code>. Vì <code>data</code> trông giống hệt một object JavaScript bình thường, người mới rất hay tiện tay đẩy nguyên bản ghi Prisma — cả hồ sơ người dùng, địa chỉ email, chi tiết lượt đặt phòng, thậm chí cả ảnh mã hoá base64 — thẳng vào <code>job.data</code>. Thói quen "tiện tay" đó tạo ra <strong>4 lỗi rất thật</strong> khi chạy trên production (môi trường thật):</p>
<ul>
  <li><strong>Dữ liệu cũ (stale data — ảnh chụp đã lỗi thời):</strong> Một job có thể nằm chờ trong <code>:wait</code> hoặc <code>:delayed</code> vài giây, vài phút, thậm chí hàng giờ (ví dụ job nhắc lịch trước 24h của LabFlow, hoặc hàng đợi bị ùn lúc dịch vụ mail gặp sự cố). Nếu trong lúc đó người dùng đổi địa chỉ email hoặc bấm huỷ lượt đặt phòng trong PostgreSQL, một <code>job.data</code> "dày" vẫn ôm khư khư trạng thái <em>cũ</em> và hồn nhiên gửi email xác nhận tới địa chỉ cũ — hoặc gửi mail "đặt phòng thành công" cho đơn đã bị huỷ!</li>
  <li><strong>Lộ thông tin cá nhân (PII — Personally Identifiable Information) và bí mật dạng văn bản trần trong Redis:</strong> Mọi thứ trong <code>job.data</code> đều nằm dạng chuỗi JSON đọc được bằng mắt thường trong Redis Hash <code>bull:&lt;queue&gt;:&lt;id&gt;</code>, trong tệp sao lưu đĩa AOF/RDB của Redis, và hiện rõ trên giao diện quản trị Bull Board. Nhét mật khẩu, access token, token đặt lại mật khẩu, số điện thoại hay hồ sơ khách hàng vào <code>job.data</code> làm phình to bề mặt rò rỉ dữ liệu.</li>
  <li><strong>Phình RAM Redis:</strong> Redis giữ toàn bộ dữ liệu trên RAM. Khác với PostgreSQL (đẩy dữ liệu lạnh xuống ổ SSD) hay Cloudflare R2 (kho lưu tệp giá rất rẻ), mỗi kilobyte thừa trong <code>job.data</code> đều giành trực tiếp RAM với các hàng đợi đang sống dưới chính sách <code>maxmemory-policy noeviction</code> (xem <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Redis Bài 9.2</a>).</li>
  <li><strong>Đau đầu khi đổi cấu trúc dữ liệu (schema migration) lúc deploy:</strong> Bạn sao chép càng nhiều trường lồng nhau vào <code>job.data</code> thì khi đổi tên cột hay cấu trúc bảng trong lần deploy không gián đoạn (rolling deploy), càng dễ làm vỡ các job cũ đang nằm chờ trong Redis (ta sẽ xử lý kỹ ở <a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Bài 8.4</a>).</li>
</ul>

<p><strong>Gửi ID mỏng vs Chụp cố định (explicit snapshot) — khi nào MỚI nên chép giá trị vào?</strong> Đây là ranh giới tinh tế nối giữa <a href="/courses/api-design/learn?lessonSlug=api-10-2-su-kien">Thiết kế API Bài 10.3</a> và hàng đợi việc nền. Một <em>sự kiện miền (domain event)</em> phát rộng cho nhiều dịch vụ ngoài thường cần gói dày mô tả "lúc đó đã xảy ra chuyện gì". Ngược lại, một <em>job mệnh lệnh BullMQ (command job)</em> kiểu "hãy gửi email xác nhận cho đơn <code>BK-101</code>" hầu như luôn cần <strong>sự thật mới nhất</strong> trong CSDL của chính bạn, nên chỉ cần gửi ID. Còn những trường <em>bắt buộc phải đóng băng</em> tại thời điểm đặt — ví dụ mức phí phòng 50.000 VND đã báo lúc sinh viên chốt đơn (dù sau đó quản trị tăng bảng giá phòng lên 75.000 VND) thì sao? Hãy lưu giá trị đóng băng đó <strong>ngay trong dòng dữ liệu của CSDL</strong> (cột <code>bookings.quoted_fee_vnd</code>) rồi để Worker đọc qua <code>bookingId</code>! Bạn chỉ nên đưa thêm các siêu dữ liệu nhỏ bất biến (immutable metadata) vào <code>job.data</code> khi nó không thuộc bảng nghiệp vụ — chẳng hạn <code>schemaVersion</code> (phiên bản định dạng), <code>correlationId</code> (mã lần vết xuyên yêu cầu, <a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Bài 9.2</a>), hay <code>trigger</code> (<code>'created' | 'rescheduled'</code>).</p>

<table>
  <thead>
    <tr>
      <th>Kiểu payload</th>
      <th>Ví dụ <code>job.data</code></th>
      <th>Phù hợp nhất khi</th>
      <th>Rủi ro chính cần lưu ý</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>ID mỏng (mặc định nên dùng)</strong></td>
      <td><code>{ schemaVersion: 1, bookingId: 'BK-101' }</code></td>
      <td>Gửi email, thông báo, xuất hoá đơn, đồng bộ khi Worker truy cập được PostgreSQL</td>
      <td>Thêm 1 truy vấn CSDL mỗi job; phải xử lý êm nếu dòng đã bị xoá/huỷ</td>
    </tr>
    <tr>
      <td><strong>Claim Check (con trỏ tệp)</strong></td>
      <td><code>{ schemaVersion: 1, bookingId: 'BK-101', objectKey: 'evidence/bk-101.jpg' }</code></td>
      <td>Ảnh, PDF, video, tệp CSV nhập/xuất lưu trên Cloudflare R2 / S3</td>
      <td>Phải đẩy tệp lên R2 trước khi đẩy job và có cơ chế dọn tệp mồ côi khi lỗi</td>
    </tr>
    <tr>
      <td><strong>Siêu dữ liệu bất biến nhỏ</strong></td>
      <td><code>{ schemaVersion: 1, bookingId: 'BK-101', correlationId: 'req_9f2a', requestedBy: 'U-42' }</code></td>
      <td>Nhật ký kiểm toán (audit), lần vết request, ngữ cảnh kích hoạt không nằm trong bảng chính</td>
      <td>Không được để phình dần rồi chép cả trường hay đổi như <code>email</code>, <code>status</code></td>
    </tr>
    <tr>
      <td><strong>Nhét cả object / tệp thô (phản mẫu — anti-pattern)</strong></td>
      <td><code>{ user: {...}, booking: {...}, imageBase64: '/9j/4AAQ...' }</code></td>
      <td>Hầu như không bao giờ trong BullMQ (trừ job thuần tính toán siêu nhỏ không dùng CSDL)</td>
      <td>Dữ liệu cũ, lộ PII trên Redis/Bull Board, sập Redis do tràn RAM (OOM)</td>
    </tr>
  </tbody>
</table>

<p>Với tệp và dữ liệu nhị phân lớn (như ảnh minh chứng trả phòng lab của LabFlow, tệp PDF hay tệp CSV hàng nghìn dòng), mẫu thiết kế chuẩn trong ngành gọi là <strong>mẫu Claim Check (thẻ ký gửi)</strong> — được Gregor Hohpe &amp; Bobby Woolf đặt tên trong cuốn <em>Enterprise Integration Patterns</em> theo đúng chiếc thẻ gửi hành lý sân bay. Thay vì đẩy hàng trăm KB hay hàng chục MB dữ liệu tệp qua Redis, bạn cất tệp vào kho lưu trữ đối tượng (Cloudflare R2 hoặc AWS S3) trước rồi chỉ gửi chiếc "vé" <code>objectKey</code> nhỏ xíu qua BullMQ:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đẩy tệp lên R2 / kho lưu trữ</span><span class="lz-d">Trình duyệt (qua URL ký sẵn — presigned URL, <a href="/courses/nodejs/learn?lessonSlug=nodejs-10-2-object-storage-presigned">Node.js 10.2</a>) hoặc API đẩy tệp 256 KB–50 MB lên Cloudflare R2 và nhận về một <code>objectKey</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đẩy "thẻ ký gửi" vào hàng đợi</span><span class="lz-d">Producer gọi <code>queue.add('resize-evidence', { schemaVersion: 1, bookingId, objectKey })</code> — chỉ tốn ~130 byte trong Redis thay vì hàng trăm KB.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Worker đổi thẻ lấy tệp</span><span class="lz-d">Worker bốc job, tải dòng byte gốc từ R2 theo <code>objectKey</code>, thu nhỏ/xử lý ảnh rồi đẩy ảnh thu nhỏ (thumbnail) ngược lại lên R2.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Lưu con trỏ &amp; kết thúc</span><span class="lz-d">Worker cập nhật cột <code>thumbKey</code> trong PostgreSQL và chỉ trả một object con trỏ nhỏ gọn trong <code>returnvalue</code>.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đổ thẳng <code>req.body</code> hoặc kết quả Prisma <code>include</code> vào <code>queue.add()</code>.</strong> Chỉ cần một dòng lười tay — <code>await emailQueue.add('confirm', { booking, user })</code> — là bạn đã gửi luôn chuỗi băm mật khẩu, số điện thoại và email có thể đổi của người dùng vào Redis. Tệ hơn, khi sinh viên vừa đặt phòng xong bấm "Huỷ lịch" 2 giây sau trong lúc Worker đang bận, job "dày" vẫn đọc <code>status: 'CONFIRMED'</code> từ Redis và gửi email báo "đặt phòng thành công" cho một đơn đã huỷ! Luôn chỉ gửi ID, đọc lại bản ghi mới nhất trong Worker, và thoát êm nếu bản ghi đã bị xoá hoặc đổi trạng thái.</p></div>

<p><strong>Cách tự chạy demo trên máy của bạn (macOS / Windows / Linux):</strong> Mọi con số trong bài được đo trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — máy bạn có thể lệch nhẹ theo hệ điều hành và bộ cấp phát bộ nhớ). Cả 3 script đều là tệp <code>.mjs</code> dùng <code>node:sqlite</code> có sẵn trong Node (chạy không cần cờ từ Node 22.13+ / 23.4+; nếu bạn viết lại sang <code>.ts</code> dùng cú pháp kiểu xoá được, Node chạy thẳng <code>.ts</code> từ bản 22.18+ / 23.6+, còn Node 22 cũ hơn thêm cờ <code>--experimental-strip-types</code>). Nếu bạn tự gõ chạy ở dự án riêng ngoài thư mục bài này, hãy bỏ <code>batRedisTam</code> và <code>r.tat()</code>, trỏ <code>connection</code> tới container Docker <code>redis-queue</code> cổng <code>6380</code> (đã dựng ở <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">Bài 0.2</a>) kèm <code>password: 'dev_queue_secret'</code> (khớp cờ <code>--requirepass dev_queue_secret</code> — nhớ truyền cùng <code>password</code> đó cho cả kết nối <code>new Redis(...)</code> trực tiếp như biến <code>raw</code> ở Demo 2 và Demo 3, nếu không Redis sẽ từ chối với lỗi <code>NOAUTH Authentication required</code>), và gọi <code>await queue.obliterate({ force: true })</code> giữa các lần chạy lại.</p>

<p>Giờ ta chạy thật <strong>Demo 1</strong> trên Redis + SQLite: đẩy hai lượt đặt phòng LabFlow (<code>BK-101</code> và <code>BK-102</code>) vào hai hàng đợi (một hàng đợi nhét cả object, một hàng đợi chỉ gửi ID), cho CSDL thay đổi trước khi Worker chạy (người dùng đổi email, huỷ <code>BK-102</code>, quản trị tăng bảng giá phòng), rồi so luôn mẫu Claim Check cho ảnh minh chứng 256 KB:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-1-3-du-lieu/01-id-vs-object-va-du-lieu-cu.mjs</span>
<span class="tok-comment">// Demo 1: So sánh nhét cả object (fat payload) vs chỉ gửi ID (thin payload) + mẫu Claim Check</span>
<span class="tok-comment">// Chạy thật với BullMQ 5 + Redis tạm (cổng 18638) + node:sqlite (CSDL LabFlow trong RAM).</span>
import { DatabaseSync } from 'node:sqlite';
import { createHash } from 'node:crypto';
import { Queue, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const PORT = 18638;
const timer = setTimeout(() =&gt; process.exit(1), 20000);
timer.unref();

<span class="tok-comment">// --- CSDL LabFlow (SQLite trong RAM, mô phỏng PostgreSQL) ---</span>
const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE users (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL,
    full_name TEXT NOT NULL
  );
  CREATE TABLE bookings (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    room TEXT NOT NULL,
    status TEXT NOT NULL,
    quoted_fee_vnd INTEGER NOT NULL
  );
  CREATE TABLE room_catalog (
    room TEXT PRIMARY KEY,
    current_fee_vnd INTEGER NOT NULL
  );
&#96;);

db.prepare('INSERT INTO users VALUES (?, ?, ?)').run('U-42', 'cuong.old@fpt.edu.vn', 'Nguyễn Cường');
db.prepare('INSERT INTO room_catalog VALUES (?, ?)').run('Lab-302', 50000);
db.prepare('INSERT INTO bookings VALUES (?, ?, ?, ?, ?)').run('BK-101', 'U-42', 'Lab-302', 'CONFIRMED', 50000);
db.prepare('INSERT INTO bookings VALUES (?, ?, ?, ?, ?)').run('BK-102', 'U-42', 'Lab-302', 'CONFIRMED', 50000);

<span class="tok-comment">// Mô phỏng Cloudflare R2 (object storage theo key) cho mẫu Claim Check</span>
const fakeR2Bucket = new Map();

function getBookingDetail(bookingId) {
  return db
    .prepare(&#96;
      SELECT b.id, b.room, b.status, b.quoted_fee_vnd, u.email, u.full_name
      FROM bookings b
      JOIN users u ON u.id = b.user_id
      WHERE b.id = ?
    &#96;)
    .get(bookingId);
}

const r = await batRedisTam(PORT, ['--maxmemory-policy', 'noeviction']);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };

const qFat = new Queue('labflow-fat-obj', { connection });
const qThin = new Queue('labflow-thin-id', { connection });
const qClaim = new Queue('labflow-claim-check', { connection });
let wFat;
let wThin;
let wClaim;

try {
  <span class="tok-comment">// === PHẦN A: Producer đẩy job lúc T=0 (cả 2 booking đều CONFIRMED, email cũ) ===</span>
  const snap101 = getBookingDetail('BK-101');
  const snap102 = getBookingDetail('BK-102');

  await qFat.add('send-confirm', { booking: snap101 });
  await qFat.add('send-confirm', { booking: snap102 });

  await qThin.add('send-confirm', { schemaVersion: 1, bookingId: 'BK-101' });
  await qThin.add('send-confirm', { schemaVersion: 1, bookingId: 'BK-102' });

  console.log('=== T=0: Producer đã đẩy BK-101 và BK-102 vào hai hàng đợi ===');
  console.log('Dữ liệu lúc đẩy -&gt; email:', snap101.email, '| BK-101:', snap101.status, '| BK-102:', snap102.status, '| phí phòng:', snap101.quoted_fee_vnd);

  <span class="tok-comment">// === T=1: Trong lúc job đang nằm chờ, dữ liệu trong CSDL thay đổi ===</span>
  db.prepare('UPDATE users SET email = ? WHERE id = ?').run('cuong.new@fpt.edu.vn', 'U-42');
  db.prepare('UPDATE bookings SET status = ? WHERE id = ?').run('CANCELLED', 'BK-102');
  db.prepare('UPDATE room_catalog SET current_fee_vnd = ? WHERE room = ?').run(75000, 'Lab-302');

  console.log('&#92;n=== T=1: Trước khi Worker kịp chạy, CSDL đã đổi ===');
  console.log('Users đổi email -&gt; cuong.new@fpt.edu.vn | BK-102 -&gt; CANCELLED | Giá niêm yết Lab-302 -&gt; 75000 VND');

  <span class="tok-comment">// === T=2: Hai Worker lần lượt xử lý ===</span>
  const fatDone = new Promise((resolve) =&gt; {
    let n = 0;
    wFat = new Worker(
      'labflow-fat-obj',
      async (job) =&gt; {
        const b = job.data.booking;
        console.log(&#96;[FAT  Worker] Gửi email XÁC NHẬN &#36;{b.id} tới &#36;{b.email} | trạng thái=&#36;{b.status} | phí=&#36;{b.quoted_fee_vnd} VND&#96;);
        return { sentTo: b.email, bookingId: b.id };
      },
      { connection },
    );
    wFat.on('error', (err) =&gt; console.error('[wFat] LỖI:', err.message));
    wFat.on('completed', () =&gt; {
      if (++n === 2) resolve();
    });
  });

  console.log('&#92;n--- Cách 1 (SAI): Nhét cả object vào job.data ---');
  await fatDone;

  const thinDone = new Promise((resolve) =&gt; {
    let n = 0;
    wThin = new Worker(
      'labflow-thin-id',
      async (job) =&gt; {
        const fresh = getBookingDetail(job.data.bookingId);
        if (!fresh) {
          console.log(&#96;[THIN Worker] Bỏ qua &#36;{job.data.bookingId}: bản ghi không còn tồn tại trong CSDL&#96;);
          return { skipped: true, reason: 'not_found' };
        }
        if (fresh.status !== 'CONFIRMED') {
          console.log(&#96;[THIN Worker] Bỏ qua &#36;{fresh.id}: trạng thái mới nhất là &#36;{fresh.status} (KHÔNG gửi email xác nhận nhầm)&#96;);
          return { skipped: true, reason: fresh.status };
        }
        console.log(&#96;[THIN Worker] Gửi email XÁC NHẬN &#36;{fresh.id} tới &#36;{fresh.email} | trạng thái=&#36;{fresh.status} | phí chốt đơn=&#36;{fresh.quoted_fee_vnd} VND&#96;);
        return { sentTo: fresh.email, bookingId: fresh.id, feeVnd: fresh.quoted_fee_vnd };
      },
      { connection },
    );
    wThin.on('error', (err) =&gt; console.error('[wThin] LỖI:', err.message));
    wThin.on('completed', () =&gt; {
      if (++n === 2) resolve();
    });
  });

  console.log('&#92;n--- Cách 2 (ĐÚNG): Chỉ gửi ID, Worker đọc lại CSDL (vẫn giữ phí chốt đơn trong bảng bookings) ---');
  await thinDone;

  <span class="tok-comment">// === PHẦN B: Mẫu Claim Check cho tệp ảnh minh chứng 256 KB ===</span>
  console.log('&#92;n=== PHẦN B: Mẫu Claim Check cho ảnh minh chứng 256 KB ===');
  const rawImage = Buffer.alloc(256 * 1024, 0xab); <span class="tok-comment">// 262.144 byte ảnh minh chứng</span>
  const objectKey = 'evidence/2026/bk-101-lab302.jpg';
  fakeR2Bucket.set(objectKey, rawImage); <span class="tok-comment">// Producer (hoặc trình duyệt qua presigned URL) đẩy lên R2 trước</span>

  const claimPayload = {
    schemaVersion: 1,
    bookingId: 'BK-101',
    objectKey,
    contentType: 'image/jpeg',
    byteSize: rawImage.length,
  };
  const claimJobBytes = Buffer.byteLength(JSON.stringify(claimPayload), 'utf8');
  const base64Bytes = Buffer.byteLength(JSON.stringify({ imageBase64: rawImage.toString('base64') }), 'utf8');
  console.log(&#96;Kích thước payload Redis: Claim Check = &#36;{claimJobBytes} byte vs nhét base64 = &#36;{base64Bytes} byte (nhỏ hơn &#36;{(base64Bytes / claimJobBytes).toFixed(0)} lần)&#96;);

  const claimDone = new Promise((resolve) =&gt; {
    wClaim = new Worker(
      'labflow-claim-check',
      async (job) =&gt; {
        const bytes = fakeR2Bucket.get(job.data.objectKey);
        if (!bytes) throw new Error(&#96;Không thấy object &#36;{job.data.objectKey} trên R2&#96;);
        const sha256 = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
        const thumbKey = job.data.objectKey.replace('.jpg', '-thumb.webp');
        fakeR2Bucket.set(thumbKey, bytes.subarray(0, 4096)); <span class="tok-comment">// mô phỏng lưu thumbnail 4 KB lên R2</span>
        console.log(&#96;[CLAIM Worker] Đọc &#36;{bytes.length} byte từ R2 (&#36;{job.data.objectKey}) -&gt; lưu thumbnail &#36;{thumbKey} (sha256=&#36;{sha256}...)&#96;);
        return { thumbKey, originalBytes: bytes.length, thumbBytes: 4096 };
      },
      { connection },
    );
    wClaim.on('error', (err) =&gt; console.error('[wClaim] LỖI:', err.message));
    wClaim.on('completed', (job, result) =&gt; {
      console.log('[CLAIM Worker] Kết quả gọn trong returnvalue:', JSON.stringify(result));
      resolve();
    });
  });

  await qClaim.add('resize-evidence', claimPayload);
  await claimDone;
} finally {
  if (wFat) await wFat.close();
  if (wThin) await wThin.close();
  if (wClaim) await wClaim.close();
  await qFat.close();
  await qThin.close();
  await qClaim.close();
  db.close();
  await r.tat();
}</code></pre>

<div class="out">=== T=0: Producer đã đẩy BK-101 và BK-102 vào hai hàng đợi ===
Dữ liệu lúc đẩy -&gt; email: cuong.old@fpt.edu.vn | BK-101: CONFIRMED | BK-102: CONFIRMED | phí phòng: 50000

=== T=1: Trước khi Worker kịp chạy, CSDL đã đổi ===
Users đổi email -&gt; cuong.new@fpt.edu.vn | BK-102 -&gt; CANCELLED | Giá niêm yết Lab-302 -&gt; 75000 VND

--- Cách 1 (SAI): Nhét cả object vào job.data ---
[FAT  Worker] Gửi email XÁC NHẬN BK-101 tới cuong.old@fpt.edu.vn | trạng thái=CONFIRMED | phí=50000 VND
[FAT  Worker] Gửi email XÁC NHẬN BK-102 tới cuong.old@fpt.edu.vn | trạng thái=CONFIRMED | phí=50000 VND

--- Cách 2 (ĐÚNG): Chỉ gửi ID, Worker đọc lại CSDL (vẫn giữ phí chốt đơn trong bảng bookings) ---
[THIN Worker] Gửi email XÁC NHẬN BK-101 tới cuong.new@fpt.edu.vn | trạng thái=CONFIRMED | phí chốt đơn=50000 VND
[THIN Worker] Bỏ qua BK-102: trạng thái mới nhất là CANCELLED (KHÔNG gửi email xác nhận nhầm)

=== PHẦN B: Mẫu Claim Check cho ảnh minh chứng 256 KB ===
Kích thước payload Redis: Claim Check = 131 byte vs nhét base64 = 349546 byte (nhỏ hơn 2668 lần)
[CLAIM Worker] Đọc 262144 byte từ R2 (evidence/2026/bk-101-lab302.jpg) -&gt; lưu thumbnail evidence/2026/bk-101-lab302-thumb.webp (sha256=c6a68609e7e9...)
[CLAIM Worker] Kết quả gọn trong returnvalue: {"thumbKey":"evidence/2026/bk-101-lab302-thumb.webp","originalBytes":262144,"thumbBytes":4096}</div>

<p>Nhìn kỹ cả hai nửa kết quả chạy thật ở trên:</p>
<ol>
  <li><strong>Vừa tươi mới vừa giữ đúng giá chốt đơn:</strong> Worker dùng ID mỏng đã gửi <code>BK-101</code> đúng tới <code>cuong.new@fpt.edu.vn</code>, bỏ qua gọn đơn <code>BK-102</code> đã bị huỷ, mà <em>vẫn</em> in đúng phí chốt đơn 50.000 VND (không bị nhảy theo bảng giá mới 75.000 VND) nhờ cột <code>quoted_fee_vnd</code> nằm trong bảng <code>bookings</code>! Bạn có dữ liệu tươi ở chỗ cần tươi và bất biến ở chỗ cần đóng băng mà không làm phình Redis.</li>
  <li><strong>Nhỏ hơn 2.668 lần trong Redis:</strong> Chỉ một tấm ảnh minh chứng 256 KB khi mã hoá base64 thành JSON đã thành 349.546 byte, trong khi thẻ Claim Check chỉ tốn đúng <strong>131 byte</strong>. Với một ảnh chụp điện thoại 5 MB, base64 sẽ phình lên ~6,7 MB mỗi job — chỉ cần 100 sinh viên nộp ảnh cùng lúc là bay ngay ~670 MB RAM Redis!</li>
</ol>

<p>Trong mã nguồn thật của LabFlow dùng Express + Prisma + Cloudflare R2 (với <code>@aws-sdk/client-s3</code> và Sharp — xem <a href="/courses/object-storage/learn?lessonSlug=os-4-1-vi-sao">Object Storage Bài 4.1</a> và <a href="/courses/media-processing/learn?lessonSlug=mp-5-3-jobs">Media Processing Bài 5.3</a>), Producer và Worker theo mẫu Claim Check sẽ trông như sau <em>(đoạn này không chạy trong bài — cần PostgreSQL và khoá Cloudflare R2 thật; hành vi Claim Check tương đương đã chạy thật ở Demo 1 phía trên)</em>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Chỉ minh hoạ (không chạy trong bài — cần Prisma/PostgreSQL + Cloudflare R2 thật)</span>
<span class="tok-comment">// Producer: trình duyệt đã đẩy ảnh thẳng lên R2 qua presigned URL</span>
interface ResizeEvidencePayload {
  schemaVersion: 1;
  evidenceId: string;
  objectKey: string;
  correlationId: string;
}

await mediaQueue.add('resize-evidence', {
  schemaVersion: 1,
  evidenceId: evidence.id,
  objectKey: evidence.r2Key, <span class="tok-comment">// vd: "evidence/2026/bk-101-raw.jpg"</span>
  correlationId: req.id,
} satisfies ResizeEvidencePayload);

<span class="tok-comment">// Worker: tải byte từ R2 theo objectKey, thu nhỏ, đẩy thumbnail lên R2, cập nhật CSDL</span>
new Worker&lt;ResizeEvidencePayload&gt;('media', async (job) =&gt; {
  const row = await prisma.evidence.findUnique({ where: { id: job.data.evidenceId } });
  if (!row || row.deletedAt) return { skipped: true, reason: 'deleted' };

  const rawBytes = await r2GetBuffer(job.data.objectKey);
  const thumbBytes = await sharp(rawBytes).resize(480).webp({ quality: 80 }).toBuffer();
  const thumbKey = &#96;evidence/thumbs/&#36;{row.id}.webp&#96;;
  await r2PutBuffer(thumbKey, thumbBytes, 'image/webp');

  await prisma.evidence.update({
    where: { id: row.id },
    data: { thumbKey, status: 'READY' },
  });
  return { thumbKey, thumbBytes: thumbBytes.length };
}, { connection });</code></pre>

<div class="note-ct"><strong>Thực tế trên cuongthai.com:</strong> Trên cuongthai.com, toàn bộ ảnh và video nằm trên Cloudflare R2 còn VPS chỉ có 6 GB RAM chia chung cho Next.js, Express, PostgreSQL và Redis — ngay cả luồng AI đọc PDF cũng rút văn bản thuần chứ không truyền tệp PDF nhị phân thô đi lòng vòng. Giữ tệp nhị phân trên R2 và chỉ đẩy khoá R2 qua hàng đợi tuân thủ đúng kỷ luật đó.</div>

<h3>2. Giới hạn kích thước, RAM Redis và những cái bẫy ngầm của JSON.stringify</h3>
<p>Trước khi BullMQ gửi <code>job.data</code> sang Redis, hàm <code>Job#asJSON()</code> (kiểm trực tiếp trong <code>node_modules/bullmq/dist/esm/classes/job.js</code>) chạy <code>JSON.stringify(typeof this.data === 'undefined' ? {} : this.data)</code>, còn khi Worker nhận về thì <code>Job.fromJSON()</code> chạy <code>JSON.parse()</code>. Một vòng tuần tự hoá (serialization — chuyển đổi object thành chuỗi để lưu/truyền) tưởng đơn giản đó tạo ra hai hệ quả lớn: <strong>kiểu dữ liệu âm thầm biến dạng</strong> và <strong>từng byte đều chiếm RAM Redis qua nhiều cấu trúc khác nhau</strong>.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1 · Job Hash (<code>bull:&lt;q&gt;:&lt;id&gt;</code>)</span><span class="lz-v">Chứa <code>data</code> (chuỗi JSON), <code>opts</code>, <code>name</code>, mốc thời gian, <code>progress</code>, và sau này là <code>returnvalue</code> hoặc <code>failedReason</code>/<code>stacktrace</code>. Nằm mãi trên RAM cho tới khi <code>removeOnComplete</code>/<code>removeOnFail</code> dọn đi.</span></div>
  <div class="lz-layer"><span class="lz-k">2 · Danh sách / tập trạng thái</span><span class="lz-v">Chỉ lưu mỗi <code>jobId</code> nhỏ gọn (LIST <code>:wait</code>, <code>:active</code>; ZSET <code>:delayed</code>, <code>:completed</code>, <code>:failed</code>). Nhỏ theo từng job, trừ khi dồn hàng triệu job.</span></div>
  <div class="lz-layer"><span class="lz-k">3 · Nhật ký job (<code>bull:&lt;q&gt;:&lt;id&gt;:logs</code>)</span><span class="lz-v">Mỗi lệnh <code>job.log(line)</code> đẩy thêm một chuỗi vào Redis LIST. Quên đặt <code>opts.keepLogs</code> thì một vòng lặp ghi log nhiều có thể phình vô hạn.</span></div>
  <div class="lz-layer"><span class="lz-k">4 · Luồng sự kiện (<code>bull:&lt;q&gt;:events</code>)</span><span class="lz-v">Redis Stream ghi <code>added</code>, <code>progress</code> (chép nguyên JSON tiến độ!), <code>completed</code> (chép nguyên JSON <code>returnvalue</code>!) và <code>failed</code> (mục tiêu mặc định <code>maxLenEvents = 10.000</code>).</span></div>
</div>

<p><strong>Giới hạn cứng là bao nhiêu, còn mức lành mạnh là bao nhiêu?</strong> Bản thân Redis cho phép một giá trị String hoặc một trường trong Hash lớn tới <strong>512 MB</strong> — nhưng đừng bao giờ coi con số đó là giấy phép! Đẩy một payload cỡ 5 MB đã đủ làm Redis đơn luồng khựng lại lúc đọc gói TCP và sao chép bộ nhớ, làm V8 của Node.js giật khi dọn rác (GC pause) lúc <code>JSON.stringify</code>/<code>JSON.parse</code>, và nhanh chóng đụng trần <code>maxmemory</code>. Trong thực tế, hãy giữ <code>job.data</code> thông thường <strong>dưới 1–4 KB</strong> (một ID kèm vài trường siêu dữ liệu chỉ ~80–250 byte), và đặt hàng rào cứng bằng tuỳ chọn <code>sizeLimit</code> có sẵn trong BullMQ 5.</p>

<p>Trong <code>bullmq@5.81.6</code> (kiểm trong <code>classes/job.js</code> dòng 1051–1055 và <code>utils/index.js</code> dòng 24), <code>opts.sizeLimit</code> (đặt cho từng job hoặc đặt chung trong <code>defaultJobOptions</code> của <code>Queue</code>) kiểm tra <code>Buffer.byteLength(jobData.data, 'utf8') &gt; this.opts.sizeLimit</code> ngay <strong>phía Producer trước khi gửi bất kỳ byte nào sang Redis</strong>. Nếu vượt trần, <code>queue.add()</code> ném lỗi ngay lập tức: <code>Error: The size of job &lt;name&gt; exceeds the limit &lt;N&gt; bytes</code>. Có hai chi tiết rất hay bị bỏ sót (đã kiểm trực tiếp từ mã nguồn):</p>
<ul>
  <li><strong>Đếm theo byte UTF-8, KHÔNG đếm theo số ký tự JavaScript (<code>.length</code>):</strong> Chữ tiếng Việt có dấu tốn 2–3 byte UTF-8 mỗi ký tự (ví dụ <code>'ệ'</code> có <code>.length = 1</code> nhưng chiếm 3 byte UTF-8). Một chuỗi tiếng Việt chỉ dài 3.650 ký tự vẫn vượt trần <code>sizeLimit: 4096</code> byte!</li>
  <li><strong><code>job.updateData()</code> KHÔNG kiểm <code>sizeLimit</code>:</strong> Kiểm trong <code>classes/scripts.js</code> dòng 452–464 và <code>commands/updateData-1.lua</code> — khi bạn gọi <code>job.updateData(newData)</code>, BullMQ chỉ <code>JSON.stringify(data)</code> rồi chạy thẳng <code>HSET &lt;jobKey&gt; data</code> mà không gọi lại <code>validateOptions()</code>. Nếu dùng <code>updateData()</code>, bạn phải tự kiểm kích thước trước.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Giá trị JavaScript ở Producer</th>
      <th>Thứ Worker nhận về sau khi qua Redis</th>
      <th>Cái gì hỏng &amp; cách làm đúng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>new Date('2026-12-05T08:00:00Z')</code></td>
      <td><code>"2026-12-05T08:00:00.000Z"</code> (kiểu <code>string</code>)</td>
      <td>Gọi <code>job.data.startAt.getTime()</code> vỡ ngay với <code>TypeError</code>. Hãy gửi rõ chuỗi ISO-8601 hoặc số epoch ms (xem <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-3-du-lieu">Gỡ lỗi có phương pháp 6.3</a>).</td>
    </tr>
    <tr>
      <td><code>{ note: undefined }</code></td>
      <td><code>{}</code> (mất hẳn khoá <code>note</code>)</td>
      <td>Dùng <code>null</code> nếu cần biểu thị rõ "có trường này nhưng trống".</td>
    </tr>
    <tr>
      <td><code>101n</code> (<code>BigInt</code>)</td>
      <td>Ném <code>TypeError</code> ngay lúc gọi <code>queue.add()</code></td>
      <td>Đổi khoá chính <code>BigInt</code> của Prisma bằng <code>id.toString()</code> trước khi đẩy job.</td>
    </tr>
    <tr>
      <td><code>new Set(['a'])</code> / <code>new Map([['k', 1]])</code></td>
      <td><code>{}</code> (mất sạch dữ liệu trong im lặng!)</td>
      <td>Chuyển sang mảng <code>[...set]</code> hoặc object <code>Object.fromEntries(map)</code>.</td>
    </tr>
    <tr>
      <td><code>new BookingTicket(...)</code> (thể hiện class)</td>
      <td>Object trần <code>{ id, room }</code> (mất prototype)</td>
      <td>Mọi phương thức/getter biến mất (được ghi chú rõ trong <code>job.js</code>). Chỉ truyền DTO (object dữ liệu thuần).</td>
    </tr>
    <tr>
      <td><code>Buffer.alloc(10240, 65)</code> (10 KB)</td>
      <td><code>{ type: 'Buffer', data: [65, 65, ...] }</code></td>
      <td><code>Buffer.isBuffer()</code> thành <code>false</code> VÀ kích thước JSON phình <strong>gấp 3–4 lần</strong> (mỗi byte biến thành chuỗi <code>"65,"</code> hoặc <code>"255,"</code>!). Cấm đưa <code>Buffer</code> vào Redis — dùng Claim Check.</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng <code>Buffer</code> hay <code>Date</code> đi qua BullMQ vẫn nguyên vẹn, hoặc tin rằng <code>sizeLimit</code> chặn được cả <code>job.updateData()</code>.</strong> Đẩy một <code>Buffer</code> vào <code>job.data</code> không chỉ làm mất kiểu <code>Buffer</code> bên Worker — mà <code>JSON.stringify</code> còn biến từng byte nhị phân thành số thập phân cách nhau bằng dấu phẩy, làm một Buffer 10 KB phình lên hơn 30 KB (và tới gần 40 KB nếu byte có 3 chữ số 100–255)! Trong khi đó <code>Date</code> âm thầm biến thành chuỗi, còn <code>Set</code>/<code>Map</code> âm thầm hoá thành <code>{}</code> rỗng tuếch. Và nhớ: <code>opts.sizeLimit</code> chỉ canh ở cửa <code>add()</code>/<code>addBulk()</code>, KHÔNG canh <code>job.updateData()</code>.</p></div>

<p>Cùng chạy <strong>Demo 2</strong> để thấy tận mắt trên Redis thật: mọi pha biến hình của JSON, phép đo <code>MEMORY USAGE ... SAMPLES 0</code> và <code>INFO memory</code> giữa 200 job ID mỏng và 200 job dày 20 KiB, pha chặn <code>sizeLimit</code> bằng chuỗi tiếng Việt UTF-8, và ngoại lệ của <code>job.updateData()</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-1-3-du-lieu/02-kich-thuoc-size-limit-va-json.mjs</span>
<span class="tok-comment">// Demo 2: Bẫy JSON.stringify trên job.data, đo RAM Redis thật (thin ID vs fat object),</span>
<span class="tok-comment">// và kiểm tra opts.sizeLimit (UTF-8 bytes) + ngoại lệ của job.updateData().</span>
import Redis from 'ioredis';
import { Queue, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const PORT = 18639;
const timer = setTimeout(() =&gt; process.exit(1), 20000);
timer.unref();

class BookingTicket {
  constructor(id, room) {
    this.id = id;
    this.room = room;
  }
  label() {
    return &#96;&#36;{this.id}@&#36;{this.room}&#96;;
  }
}

async function usedMemoryBytes(redis) {
  const info = await redis.info('memory');
  const m = info.match(/used_memory:(&#92;d+)/);
  return m ? Number(m[1]) : 0;
}

const r = await batRedisTam(PORT, ['--maxmemory-policy', 'noeviction']);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
const raw = new Redis({ host: '127.0.0.1', port: r.port });

const qJson = new Queue('labflow-json-traps', { connection });
const qThin = new Queue('labflow-mem-thin', { connection });
const qFat = new Queue('labflow-mem-fat', { connection });
const qLimit = new Queue('labflow-size-limit', {
  connection,
  defaultJobOptions: { sizeLimit: 4096 }, <span class="tok-comment">// tối đa 4.096 byte UTF-8</span>
});
let wJson;

try {
  <span class="tok-comment">// === PHẦN A: Bẫy JSON.stringify / JSON.parse trên job.data ===</span>
  console.log('=== PHẦN A: Chuyện gì xảy ra khi job.data đi qua JSON.stringify vào Redis ===');

  <span class="tok-comment">// 1. BigInt nổ ngay lúc queue.add()</span>
  try {
    await qJson.add('bigint-test', { bookingId: 101n });
  } catch (err) {
    console.log('[BigInt] queue.add() ném lỗi ngay:', err.name, '-', err.message);
  }

  <span class="tok-comment">// 2. Date, undefined, Map, Set, Class instance, Buffer</span>
  const rawBuf = Buffer.alloc(10240, 65); <span class="tok-comment">// 10 KB chữ 'A' (mã ASCII 65)</span>
  const jsonDone = new Promise((resolve) =&gt; {
    wJson = new Worker(
      'labflow-json-traps',
      async (job) =&gt; {
        const d = job.data;
        console.log('[Date]      typeof startAt =', typeof d.startAt, '| instanceof Date =', d.startAt instanceof Date, '| giá trị =', d.startAt);
        console.log('[undefined] "note" in data =', 'note' in d);
        console.log('[Map/Set]   tags =', JSON.stringify(d.tags), '| meta =', JSON.stringify(d.meta));
        console.log('[Class]     typeof ticket.label =', typeof d.ticket.label, '| ticket =', JSON.stringify(d.ticket));
        console.log('[Buffer]    Buffer.isBuffer(preview) =', Buffer.isBuffer(d.preview), '| preview.type =', d.preview?.type, '| data.length =', d.preview?.data?.length);
        resolve();
        return { ok: true };
      },
      { connection },
    );
    wJson.on('error', (err) =&gt; console.error('[wJson] LỖI:', err.message));
  });

  const jTrap = await qJson.add('inspect-types', {
    startAt: new Date('2026-12-05T08:00:00.000Z'),
    note: undefined,
    tags: new Set(['urgent', 'lab-302']),
    meta: new Map([['floor', 3]]),
    ticket: new BookingTicket('BK-201', 'Lab-302'),
    preview: rawBuf,
  });

  const storedDataLen = await raw.hstrlen(&#96;bull:labflow-json-traps:&#36;{jTrap.id}&#96;, 'data');
  console.log(&#96;[Buffer phình] Buffer gốc = &#36;{rawBuf.length} byte -&gt; trường data trong Redis Hash = &#36;{storedDataLen} byte (phình &#36;{(storedDataLen / rawBuf.length).toFixed(2)} lần!)&#96;);
  await jsonDone;

  <span class="tok-comment">// === PHẦN B: Đo RAM Redis thật — 200 job ID mỏng vs 200 job object 20 KiB ===</span>
  console.log('&#92;n=== PHẦN B: Đo RAM Redis thật (200 job mỏng vs 200 job dày 20 KiB) ===');
  const memBeforeThin = await usedMemoryBytes(raw);
  await qThin.addBulk(
    Array.from({ length: 200 }, (_, i) =&gt; ({
      name: 'notify',
      data: { schemaVersion: 1, bookingId: &#96;BK-&#36;{1000 + i}&#96;, trigger: 'created' },
    })),
  );
  const memAfterThin = await usedMemoryBytes(raw);
  const thinSampleMem = await raw.call('MEMORY', 'USAGE', 'bull:labflow-mem-thin:1', 'SAMPLES', 0);

  const fatBlob = 'x'.repeat(20 * 1024); <span class="tok-comment">// mô phỏng hồ sơ + ảnh/HTML 20 KiB nhét thẳng vào job</span>
  const memBeforeFat = await usedMemoryBytes(raw);
  await qFat.addBulk(
    Array.from({ length: 200 }, (_, i) =&gt; ({
      name: 'notify',
      data: { schemaVersion: 1, bookingId: &#96;BK-&#36;{2000 + i}&#96;, embeddedHtmlOrProfile: fatBlob },
    })),
  );
  const memAfterFat = await usedMemoryBytes(raw);
  const fatSampleMem = await raw.call('MEMORY', 'USAGE', 'bull:labflow-mem-fat:1', 'SAMPLES', 0);

  const thinDelta = memAfterThin - memBeforeThin;
  const fatDelta = memAfterFat - memBeforeFat;
  console.log(&#96;200 job MỎNG (ID):    MEMORY USAGE (SAMPLES 0) 1 Hash = &#36;{thinSampleMem} B | tổng RAM tăng = &#36;{(thinDelta / 1024).toFixed(1)} KiB (~&#36;{Math.round(thinDelta / 200)} B/job)&#96;);
  console.log(&#96;200 job DÀY (20 KiB): MEMORY USAGE (SAMPLES 0) 1 Hash = &#36;{fatSampleMem} B | tổng RAM tăng = &#36;{(fatDelta / (1024 * 1024)).toFixed(2)} MiB (~&#36;{Math.round(fatDelta / 200)} B/job)&#96;);
  console.log(&#96;Chênh lệch RAM Redis: cách nhét object tốn gấp &#36;{(fatDelta / thinDelta).toFixed(1)} lần!&#96;);

  <span class="tok-comment">// === PHẦN C: Trần opts.sizeLimit (đếm byte UTF-8) và ngoại lệ của job.updateData() ===</span>
  console.log('&#92;n=== PHẦN C: Bảo vệ bằng defaultJobOptions.sizeLimit = 4096 byte ===');
  const okJob = await qLimit.add('small-ok', { schemaVersion: 1, bookingId: 'BK-301' });
  console.log(&#96;[OK]   Job nhỏ (id=&#36;{okJob.id}) được chấp nhận.&#96;);

  <span class="tok-comment">// Chuỗi tiếng Việt: số ký tự JS nhỏ hơn 4096 nhưng số byte UTF-8 vượt 4096!</span>
  const vnText = 'Phòng lab đặt thành công! '.repeat(140);
  const jsChars = JSON.stringify({ msg: vnText }).length;
  const utf8Bytes = Buffer.byteLength(JSON.stringify({ msg: vnText }), 'utf8');
  console.log(&#96;[UTF-8] Chuỗi tiếng Việt: JS .length = &#36;{jsChars} ký tự (&lt; 4096), nhưng UTF-8 = &#36;{utf8Bytes} byte (&gt; 4096)&#96;);

  try {
    await qLimit.add('vn-too-big', { msg: vnText });
  } catch (err) {
    console.log(&#96;[CHẶN] queue.add() từ chối trước khi gửi Redis: &#36;{err.message}&#96;);
  }

  <span class="tok-comment">// Kiểm chứng: job.updateData() trong bullmq@5.81.6 KHÔNG kiểm sizeLimit</span>
  const bigUpdate = { schemaVersion: 1, bookingId: 'BK-301', extra: 'A'.repeat(6000) };
  await okJob.updateData(bigUpdate);
  const updatedLen = await raw.hstrlen(&#96;bull:labflow-size-limit:&#36;{okJob.id}&#96;, 'data');
  console.log(&#96;[LƯU Ý] job.updateData() ghi đè thành công &#36;{updatedLen} byte dù sizeLimit=4096 (updateData không kiểm sizeLimit!)&#96;);
} finally {
  if (wJson) await wJson.close();
  await qJson.close();
  await qThin.close();
  await qFat.close();
  await qLimit.close();
  await raw.quit();
  await r.tat();
}</code></pre>

<div class="out">=== PHẦN A: Chuyện gì xảy ra khi job.data đi qua JSON.stringify vào Redis ===
[BigInt] queue.add() ném lỗi ngay: TypeError - Do not know how to serialize a BigInt
[Buffer phình] Buffer gốc = 10240 byte -&gt; trường data trong Redis Hash = 30857 byte (phình 3.01 lần!)
[Date]      typeof startAt = string | instanceof Date = false | giá trị = 2026-12-05T08:00:00.000Z
[undefined] "note" in data = false
[Map/Set]   tags = {} | meta = {}
[Class]     typeof ticket.label = undefined | ticket = {"id":"BK-201","room":"Lab-302"}
[Buffer]    Buffer.isBuffer(preview) = false | preview.type = Buffer | data.length = 10240

=== PHẦN B: Đo RAM Redis thật (200 job mỏng vs 200 job dày 20 KiB) ===
200 job MỎNG (ID):    MEMORY USAGE (SAMPLES 0) 1 Hash = 208 B | tổng RAM tăng = 502.3 KiB (~2572 B/job)
200 job DÀY (20 KiB): MEMORY USAGE (SAMPLES 0) 1 Hash = 25096 B | tổng RAM tăng = 4.90 MiB (~25665 B/job)
Chênh lệch RAM Redis: cách nhét object tốn gấp 10.0 lần!

=== PHẦN C: Bảo vệ bằng defaultJobOptions.sizeLimit = 4096 byte ===
[OK]   Job nhỏ (id=1) được chấp nhận.
[UTF-8] Chuỗi tiếng Việt: JS .length = 3650 ký tự (&lt; 4096), nhưng UTF-8 = 4490 byte (&gt; 4096)
[CHẶN] queue.add() từ chối trước khi gửi Redis: The size of job vn-too-big exceeds the limit 4096 bytes
[LƯU Ý] job.updateData() ghi đè thành công 6051 byte dù sizeLimit=4096 (updateData không kiểm sizeLimit!)</div>

<p>Đọc Phần B bằng con mắt kỹ sư: một Hash job mỏng chỉ chiếm <strong>208 byte</strong> (<code>MEMORY USAGE ... SAMPLES 0</code>), còn một Hash job dày 20 KiB (20.480 byte) chiếm tới <strong>25.096 byte</strong> — <strong>lớn gấp 121 lần trên từng Hash</strong>. Vì sao chuỗi JSON ~20,07 KiB (20.548 byte) lại tốn 25.096 byte? Bởi 68 byte vỏ JSON cùng phần đầu <code>SDS</code> (Simple Dynamic String — chuỗi động nội bộ của Redis) đẩy chuỗi vượt nhẹ ngưỡng khung <strong>20 KiB (20.480 byte)</strong>, khiến <code>jemalloc</code> (bộ cấp phát bộ nhớ của Redis) đẩy thẳng lên khung cấp phát kế tiếp là <strong>24 KiB (24.576 byte)</strong>, cộng thêm ~520 byte siêu dữ liệu của bảng băm Hash và các trường phụ. (Cũng để ý vì sao Demo 2 truyền thêm <code>'SAMPLES', 0</code>: mặc định <code>MEMORY USAGE</code> dùng <code>SAMPLES 5</code>, chỉ lấy mẫu 5/6 trường trên <code>hashtable</code> rồi nhân ngoại suy <code>6/5</code> thành ~30.008 B — cao hơn cả mức RAM thực trung bình mỗi job!) Tính cả chi phí cố định của hàng đợi mới tạo (Stream <code>:events</code>, LIST <code>:wait</code>), 200 job dày ngốn <strong>4,90 MiB so với 502,3 KiB (gấp 10,0 lần tổng RAM, ~25.665 B/job)</strong>. Làm phép ước lượng theo cùng đơn vị nhị phân (khớp trần <code>--maxmemory 256mb</code> = <strong>256 MiB = 268.435.456 B</strong> ở Bài 0.2): nếu máy gửi email chết tạm thời làm ùn 10.000 job dày 20 KiB ở mức ~25.665 B/job, riêng đám job này đã chiếm <strong>~245 MiB</strong> (244,8 MiB — sát trần 256 MiB ngay khi cộng thêm RAM nền của Redis), và chỉ cần tới mốc <strong>12.000 job (~294 MiB)</strong> là vượt thẳng trần container <code>256mb</code>! Trong khi đó, 10.000–12.000 payload ID mỏng (~208 B/Hash) chỉ tốn vài MiB.</p>

<h3>3. Kết quả trả về (<code>returnvalue</code>), tiến độ, log và bẫy ngầm ở Stream <code>:events</code></h3>
<p>Khi hàm xử lý (processor) của Worker <code>return</code> một giá trị (ví dụ <code>return { reportKey, rowCount }</code>), BullMQ gọi <code>job.moveToCompleted(returnValue, token)</code>. Hãy liên tưởng <code>returnvalue</code> như <strong>tờ giấy biên nhận nhỏ</strong> dán ở quầy trả đồ ("Báo cáo của bạn đã để ở kệ B4, gồm 1.420 dòng") — KHÔNG phải kẹp nguyên tập hồ sơ 500 trang lên bảng tin công cộng.</p>
<p>Đây là đúng những gì <code>bullmq@5.81.6</code> làm bên trong <code>classes/job.js</code> (dòng 481–499) và <code>commands/moveToFinished-14.lua</code> (dòng 169–198):</p>
<ol>
  <li><strong>Chạy <code>JSON.stringify(returnValue)</code>:</strong> Nếu hàm xử lý lỡ <code>return</code> thứ không thể chuyển sang JSON — như một object có tham chiếu vòng tròn (circular reference — ví dụ trả thẳng response của Axios hay socket Node!) hoặc chứa <code>BigInt</code> — <code>JSON.stringify</code> ném lỗi ngay trong <code>handleCompleted()</code>. Ở <code>worker.js</code> (dòng 645–655), BullMQ bắn sự kiện <code>worker.on('error')</code> VÀ đẩy job sang <code>handleFailed()</code>, biến một <strong>job đã làm xong nghiệp vụ thành FAILED</strong> (và tự chạy lại nếu <code>attempts &gt; 1</code>!).</li>
  <li><strong>Ghi vào HAI chỗ trong Redis:</strong>
    <ul>
      <li>Nếu <code>removeOnComplete</code> KHÔNG phải <code>true</code> (tức <code>maxCount !== 0</code>), Lua chạy <code>HSET bull:&lt;q&gt;:&lt;id&gt; returnvalue &lt;json&gt;</code> và thêm ID vào ZSET <code>:completed</code>. Bên khác có thể đọc lại qua <code>(await queue.getJob(id)).returnvalue</code>.</li>
      <li><strong>Vô điều kiện (dòng 198 của <code>moveToFinished-14.lua</code>)</strong>, Lua vẫn chạy <code>XADD bull:&lt;q&gt;:events * event completed jobId &lt;id&gt; returnvalue &lt;json&gt; prev active</code> — <strong>ngay cả khi <code>removeOnComplete: true</code> vừa xoá sạch Job Hash!</strong></li>
    </ul>
  </li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — trả về một khối dữ liệu khổng lồ và đinh ninh <code>removeOnComplete: true</code> đã bảo vệ RAM Redis.</strong> Dòng 198 của <code>moveToFinished-14.lua</code> không hề bỏ qua bước ghi vào Stream: xoá Job Hash không ngăn BullMQ chép nguyên bản JSON <code>returnvalue</code> vào Redis Stream <code>bull:&lt;queue&gt;:events</code>! Mặc định <code>opts.streams.events.maxLen</code> là ~10.000 mục (và vì Redis Stream cắt gần đúng bằng <code>MAXLEN ~</code> theo từng khối <code>listpack</code> — khối danh sách nén liền kề trong RAM — nên độ dài thực có thể cao hơn <code>maxLen</code>). Trả thẳng báo cáo CSV 30 KB × 10.000 lần hoàn thành sẽ âm thầm ghim ~300 MB ngay trong <code>:events</code> dù <code>queue.getJob(id)</code> trả <code>undefined</code>! Luôn ghi kết quả lớn ra PostgreSQL hoặc R2 rồi chỉ trả về con trỏ nhỏ (<code>{ reportKey, rowCount }</code>).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — trả thẳng response của thư viện HTTP / ORM khiến job đã chạy xong bị đánh dấu FAILED và RETRY.</strong> Nếu cuối hàm Worker bạn viết <code>return await axios.post(...)</code> (chứa tham chiếu vòng tròn tới socket) hoặc trả bản ghi Prisma có cột <code>BigInt</code>, tác dụng phụ (gửi email hay trừ tiền) ĐÃ xảy ra rồi — sau đó <code>moveToCompleted()</code> nổ lỗi <code>JSON.stringify</code>, đánh dấu job <code>failed</code>, và BullMQ cho chạy lại từ đầu! Hãy luôn tự tạo rõ một object phẳng nhỏ gọn để trả về (hoặc <code>return { ok: true }</code> / không <code>return</code> gì).</p></div>

<p>Ngoài <code>returnvalue</code>, BullMQ còn có ba kênh anh em để cập nhật trạng thái khi job đang chạy. Chọn đúng kênh cho đúng mục đích giúp kiến trúc hàng đợi sạch và gọn hơn hẳn:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tóm tắt ngắn khi xong -&gt; <code>returnvalue</code> (Redis Hash + <code>:events</code>)</div><div class="lz-nsub">Giữ dưới ~1 KB (vd <code>{ reportKey, rowCount, durationMs }</code>). Hợp cho <code>job.waitUntilFinished(queueEvents, ttl)</code> ngắn hạn, soi nhanh trên Bull Board, và truyền kết quả từ job con lên job cha trong <code>FlowProducer</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">Bài 5.1</a>). Nhớ: dữ liệu này sẽ mất ngay khi <code>removeOnComplete</code> dọn job!</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Kết quả nghiệp vụ bền vững -&gt; PostgreSQL + Cloudflare R2</div><div class="lz-nsub">Báo cáo, ảnh thu nhỏ, hoá đơn, biên nhận gửi email, hay bất cứ thứ gì người dùng mở lại ngày mai BẮT BUỘC phải lưu ở PostgreSQL / R2. Redis là đường vận chuyển tạm, tuyệt đối không phải kho lưu trữ chính (system of record).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Thanh tiến độ trực tiếp -&gt; <code>job.updateProgress(số | object nhỏ)</code></div><div class="lz-nsub">Cập nhật trường <code>progress</code> trong Hash và phát sự kiện <code>progress</code> lên <code>:events</code> cho giao diện <code>QueueEvents</code> / SSE (Server-Sent Events — luồng đẩy sự kiện một chiều qua HTTP) / WebSocket. Luôn tiết chế tần suất gọi (vd mỗi 5–10% hoặc mỗi 1 giây), không gọi trong vòng lặp 10.000 lượt liên tiếp!</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nhật ký gỡ lỗi &amp; lưu mốc chạy lại -&gt; <code>job.log()</code> (kèm <code>keepLogs</code>) &amp; <code>job.updateData()</code></div><div class="lz-nsub"><code>job.log(str)</code> ghi vào LIST <code>bull:&lt;q&gt;:&lt;id&gt;:logs</code> (luôn đặt <code>keepLogs</code>, vd <code>20</code>, để log không phình mãi). <code>job.updateData()</code> ghi đè trường <code>data</code> trong Redis — rất hợp để lưu một con trỏ mốc nhỏ (<code>lastSavedBatch: 2</code>) trước khi thử lại!</div></div></div>
</div>

<p>Chạy thật <strong>Demo 3</strong> để kiểm chứng đủ 4 cơ chế trên Redis: (A) <code>returnvalue</code> + <code>updateProgress</code> + <code>keepLogs: 3</code> + <code>waitUntilFinished()</code>, (B) chứng minh bẫy rò RAM giữa <code>removeOnComplete: true</code> và Stream <code>:events</code> trên 20 job (544,1 KB so với 9,6 KB — <strong>nhỏ hơn 56,6 lần</strong>!), và (C) xem tận mắt <code>returnvalue</code> vòng tròn làm job chết cộng cách lưu mốc chạy tiếp bằng <code>job.updateData()</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-1-3-du-lieu/03-ket-qua-returnvalue-va-stream.mjs</span>
<span class="tok-comment">// Demo 3: Kết quả trả về (returnvalue), updateProgress, job.log(keepLogs), waitUntilFinished(),</span>
<span class="tok-comment">// bẫy ngầm removeOnComplete: true vẫn ghi returnvalue vào Stream :events, và lỗi return không serialize được.</span>
import Redis from 'ioredis';
import { Queue, Worker, QueueEvents } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const PORT = 18640;
const timer = setTimeout(() =&gt; process.exit(1), 20000);
timer.unref();

const r = await batRedisTam(PORT, ['--maxmemory-policy', 'noeviction']);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
const raw = new Redis({ host: '127.0.0.1', port: r.port });

const qReport = new Queue('labflow-report', { connection });
const qeReport = new QueueEvents('labflow-report', { connection });

const qLeak = new Queue('labflow-ret-leak', { connection });
const qSlim = new Queue('labflow-ret-slim', {
  connection,
  streams: { events: { maxLen: 20 } },
});

const qEdge = new Queue('labflow-ret-edge', { connection });

let wReport;
let wLeak;
let wSlim;
let wEdge;

try {
  await qeReport.waitUntilReady();

  <span class="tok-comment">// === PHẦN A: returnvalue gọn + updateProgress + job.log (keepLogs) + waitUntilFinished ===</span>
  console.log('=== PHẦN A: returnvalue, updateProgress, keepLogs và waitUntilFinished() ===');
  const progressLog = [];
  qeReport.on('progress', ({ jobId, data }) =&gt; {
    progressLog.push(&#96;job#&#36;{jobId}:&#36;{JSON.stringify(data)}&#96;);
  });

  wReport = new Worker(
    'labflow-report',
    async (job) =&gt; {
      for (let step = 1; step &lt;= 5; step++) {
        await job.log(&#96;Bước &#36;{step}/5: tổng hợp dữ liệu phòng Lab-30&#36;{step}&#96;);
        if (step &lt;= 3) {
          await job.updateProgress({ step, percent: Math.round((step / 3) * 100) });
        }
      }
      <span class="tok-comment">// Kết quả gọn: chỉ trả con trỏ tới tệp CSV đã đẩy lên R2, KHÔNG trả cả nội dung CSV</span>
      return {
        reportKey: &#96;reports/&#36;{job.data.month}/lab-usage.csv&#96;,
        rowCount: 1420,
        byteSize: 184320,
      };
    },
    { connection },
  );
  wReport.on('error', (err) =&gt; console.error('[wReport] LỖI:', err.message));
  await wReport.waitUntilReady();

  const job = await qReport.add(
    'monthly-csv',
    { schemaVersion: 1, month: '2026-12' },
    { keepLogs: 3 }, <span class="tok-comment">// chỉ giữ 3 dòng log mới nhất trong :logs</span>
  );
  const result = await job.waitUntilFinished(qeReport, 5000);
  const freshJob = await qReport.getJob(job.id);
  const rawHashRet = await raw.hget(&#96;bull:labflow-report:&#36;{job.id}&#96;, 'returnvalue');
  const logs = await qReport.getJobLogs(job.id);

  console.log('waitUntilFinished() nhận về:', JSON.stringify(result));
  console.log('freshJob.returnvalue:', JSON.stringify(freshJob.returnvalue));
  console.log('Redis HGET returnvalue:', rawHashRet);
  console.log('Tiến độ qua QueueEvents:', progressLog.join(' -&gt; '));
  console.log(&#96;job.log() ghi 5 dòng nhưng keepLogs=3 chỉ giữ &#36;{logs.count} dòng:&#96;, JSON.stringify(logs.logs));

  <span class="tok-comment">// === PHẦN B: Bẫy ngầm — removeOnComplete: true xoá Hash nhưng :events Stream VẪN GIỮ returnvalue! ===</span>
  console.log('&#92;n=== PHẦN B: Bẫy ngầm removeOnComplete: true vs Redis Stream :events ===');
  const bigReportBody = 'row,room,hours&#92;n'.repeat(2000); <span class="tok-comment">// ~30 KB mỗi báo cáo</span>

  let leakDoneCount = 0;
  const leakAllDone = new Promise((resolve) =&gt; {
    wLeak = new Worker(
      'labflow-ret-leak',
      async (j) =&gt; ({ jobId: j.id, csvBody: bigReportBody }), <span class="tok-comment">// SAI: trả thẳng 30 KB</span>
      { connection },
    );
    wLeak.on('error', (err) =&gt; console.error('[wLeak] LỖI:', err.message));
    wLeak.on('completed', () =&gt; {
      if (++leakDoneCount === 20) resolve();
    });
  });

  let slimDoneCount = 0;
  const slimAllDone = new Promise((resolve) =&gt; {
    wSlim = new Worker(
      'labflow-ret-slim',
      async (j) =&gt; ({ jobId: j.id, reportKey: &#96;reports/r-&#36;{j.id}.csv&#96;, bytes: bigReportBody.length }), <span class="tok-comment">// ĐÚNG: chỉ trả con trỏ</span>
      { connection },
    );
    wSlim.on('error', (err) =&gt; console.error('[wSlim] LỖI:', err.message));
    wSlim.on('completed', () =&gt; {
      if (++slimDoneCount === 20) resolve();
    });
  });

  await wLeak.waitUntilReady();
  await wSlim.waitUntilReady();

  await qLeak.addBulk(
    Array.from({ length: 20 }, (_, i) =&gt; ({
      name: 'export',
      data: { reportId: i + 1 },
      opts: { removeOnComplete: true },
    })),
  );
  await qSlim.addBulk(
    Array.from({ length: 20 }, (_, i) =&gt; ({
      name: 'export',
      data: { reportId: i + 1 },
      opts: { removeOnComplete: true },
    })),
  );

  await Promise.all([leakAllDone, slimAllDone]);

  const leakHashAfter = await qLeak.getJob('1');
  const leakEventsLen = await raw.xlen('bull:labflow-ret-leak:events');
  const leakEventsMem = await raw.call('MEMORY', 'USAGE', 'bull:labflow-ret-leak:events');
  const slimEventsLen = await raw.xlen('bull:labflow-ret-slim:events');
  const slimEventsMem = await raw.call('MEMORY', 'USAGE', 'bull:labflow-ret-slim:events');

  console.log(&#96;[TRẢ THẲNG 30 KB + removeOnComplete: true] getJob('1') = &#36;{String(leakHashAfter)} (Hash đã xoá!)&#96;);
  console.log(&#96;  nhưng bull:labflow-ret-leak:events có &#36;{leakEventsLen} mục, chiếm &#36;{(leakEventsMem / 1024).toFixed(1)} KB RAM!&#96;);
  console.log(&#96;[CHỈ TRẢ CON TRỎ + removeOnComplete: true] bull:labflow-ret-slim:events có &#36;{slimEventsLen} mục, chỉ chiếm &#36;{(slimEventsMem / 1024).toFixed(1)} KB RAM (nhỏ hơn &#36;{(leakEventsMem / slimEventsMem).toFixed(1)} lần)!&#96;);

  <span class="tok-comment">// === PHẦN C: Lỗi return không JSON.stringify được + lưu mốc bằng job.updateData() ===</span>
  console.log('&#92;n=== PHẦN C: Lỗi returnvalue vòng tròn &amp; lưu mốc bằng job.updateData() ===');
  let edgeFinished = 0;
  const edgeAllDone = new Promise((resolve) =&gt; {
    wEdge = new Worker(
      'labflow-ret-edge',
      async (j) =&gt; {
        if (j.name === 'circular-return') {
          const cyclic = { ok: true };
          cyclic.self = cyclic; <span class="tok-comment">// tham chiếu vòng tròn -&gt; JSON.stringify sẽ nổ ở moveToCompleted!</span>
          return cyclic;
        }
        if (j.name === 'checkpoint-job') {
          const startFrom = (j.data.lastSavedBatch ?? 0) + 1;
          console.log(&#96;[checkpoint] Lần thử #&#36;{j.attemptsMade + 1}: chạy từ lô &#36;{startFrom} (data=&#36;{JSON.stringify(j.data)})&#96;);
          if (startFrom === 1) {
            await j.updateData({ ...j.data, lastSavedBatch: 2 });
            throw new Error('Mất mạng tạm ở lô 3');
          }
          return { completedFromBatch: startFrom, totalBatches: 4 };
        }
      },
      { connection },
    );
    wEdge.on('error', (err) =&gt; console.error('[wEdge] LỖI:', err.message));
    wEdge.on('failed', (j, err) =&gt; {
      console.log(&#96;[failed]    job=&#36;{j.name} (attemptsMade=&#36;{j.attemptsMade}/&#36;{j.opts.attempts}) lý do: &#36;{err.message}&#96;);
      if (j.attemptsMade &gt;= (j.opts.attempts ?? 1) &amp;&amp; ++edgeFinished === 2) resolve();
    });
    wEdge.on('completed', (j, res) =&gt; {
      console.log(&#96;[completed] job=&#36;{j.name} returnvalue=&#36;{JSON.stringify(res)}&#96;);
      if (++edgeFinished === 2) resolve();
    });
  });

  await wEdge.waitUntilReady();
  await qEdge.add('circular-return', { id: 1 }, { attempts: 1 });
  await qEdge.add('checkpoint-job', { reportId: 'R-99' }, { attempts: 2, backoff: { type: 'fixed', delay: 100 } });
  await edgeAllDone;
} finally {
  if (wReport) await wReport.close();
  if (wLeak) await wLeak.close();
  if (wSlim) await wSlim.close();
  if (wEdge) await wEdge.close();
  await qeReport.close();
  await qReport.close();
  await qLeak.close();
  await qSlim.close();
  await qEdge.close();
  await raw.quit();
  await r.tat();
}</code></pre>

<div class="out">=== PHẦN A: returnvalue, updateProgress, keepLogs và waitUntilFinished() ===
waitUntilFinished() nhận về: {"reportKey":"reports/2026-12/lab-usage.csv","rowCount":1420,"byteSize":184320}
freshJob.returnvalue: {"reportKey":"reports/2026-12/lab-usage.csv","rowCount":1420,"byteSize":184320}
Redis HGET returnvalue: {"reportKey":"reports/2026-12/lab-usage.csv","rowCount":1420,"byteSize":184320}
Tiến độ qua QueueEvents: job#1:{"step":1,"percent":33} -&gt; job#1:{"step":2,"percent":67} -&gt; job#1:{"step":3,"percent":100}
job.log() ghi 5 dòng nhưng keepLogs=3 chỉ giữ 3 dòng: ["Bước 3/5: tổng hợp dữ liệu phòng Lab-303","Bước 4/5: tổng hợp dữ liệu phòng Lab-304","Bước 5/5: tổng hợp dữ liệu phòng Lab-305"]

=== PHẦN B: Bẫy ngầm removeOnComplete: true vs Redis Stream :events ===
[TRẢ THẲNG 30 KB + removeOnComplete: true] getJob('1') = undefined (Hash đã xoá!)
  nhưng bull:labflow-ret-leak:events có 81 mục, chiếm 544.1 KB RAM!
[CHỈ TRẢ CON TRỎ + removeOnComplete: true] bull:labflow-ret-slim:events có 81 mục, chỉ chiếm 9.6 KB RAM (nhỏ hơn 56.6 lần)!

=== PHẦN C: Lỗi returnvalue vòng tròn &amp; lưu mốc bằng job.updateData() ===
[wEdge] LỖI: Converting circular structure to JSON
    --&gt; starting at object with constructor 'Object'
    --- property 'self' closes the circle
[failed]    job=circular-return (attemptsMade=1/1) lý do: Converting circular structure to JSON
    --&gt; starting at object with constructor 'Object'
    --- property 'self' closes the circle
[checkpoint] Lần thử #1: chạy từ lô 1 (data={"reportId":"R-99"})
[failed]    job=checkpoint-job (attemptsMade=1/2) lý do: Mất mạng tạm ở lô 3
[checkpoint] Lần thử #2: chạy từ lô 3 (data={"reportId":"R-99","lastSavedBatch":2})
[completed] job=checkpoint-job returnvalue={"completedFromBatch":3,"totalBatches":4}</div>

<p>Để ý hai chi tiết tinh tế được output Demo 3 chứng minh trực tiếp:</p>
<ul>
  <li><strong>Vì sao <code>labflow-ret-slim:events</code> vẫn còn 81 mục dù ta đặt <code>streams.events.maxLen: 20</code>?</strong> Vì Redis Stream dùng lệnh cắt gần đúng (<code>MAXLEN ~</code>), chỉ bỏ đi nguyên một khối bộ nhớ <code>listpack</code> bên trong khi đã gom đủ nhiều mục (xác nhận ngay trong <code>interfaces/queue-meta.d.ts</code>: <em>"maxLenEvents is not a guaranteed upper bound"</em>). Vậy mà trên đúng cùng 81 mục đó, việc chỉ trả con trỏ đã hạ RAM của Stream từ <strong>544,1 KB xuống còn 9,6 KB (nhỏ hơn 56,6 lần)</strong>! Lưu ý rằng hàm <code>await queue.trimEvents(maxLength)</code> của BullMQ cũng vẫn truyền <code>{ approximate: true }</code> (tức <code>XTRIM ... MAXLEN ~ maxLength</code>, kiểm trong <code>classes/queue.js</code> dòng 644–654 và <code>ioredis-client.js</code> dòng 170–181), nên vẫn cắt xấp xỉ theo khối <code>listpack</code> (chỉ <code>trimEvents(0)</code> mới xoá sạch các khối); muốn cắt cứng đúng <code>maxLength</code> mục phải gọi thẳng lệnh Redis <code>XTRIM</code> không có <code>~</code> (vd <code>await raw.xtrim('bull:&lt;queue&gt;:events', 'MAXLEN', maxLength)</code>).</li>
  <li><strong>Frontend đọc kết quả job thế nào cho an toàn?</strong> Nhớ lại <a href="/courses/api-design/learn?lessonSlug=api-10-1-hang-doi">Thiết kế API Bài 10.1</a> và <a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">Bài 1.1</a>: KHÔNG giữ một request HTTP chờ bằng <code>waitUntilFinished()</code> cho việc chậm (Cloudflare cắt request quanh ~100–125 giây bằng lỗi 524). Thay vào đó, ghi kết quả nghiệp vụ vào PostgreSQL (vd bảng <code>report_jobs</code>) và mở một endpoint hỏi lại (polling) / SSE có kiểm tra quyền sở hữu trước, chỉ đọc thêm <code>job.progress</code>/<code>job.returnvalue</code> khi có chính sách lưu giữ rõ ràng (<code>removeOnComplete: { count, age }</code>, ta sẽ học chi tiết ở <a href="/courses/background-jobs/learn?lessonSlug=job-1-4-tuy-chon">Bài 1.4</a>)!</li>
</ul>

<p>Dưới đây là mẫu TypeScript thực chiến kiểm tra hợp đồng <code>job.data</code> ngay cửa Worker (an toàn lúc chạy kể cả khi Producer bản cũ gửi hình dạng lệch) và endpoint đọc kết quả sạch sẽ từ PostgreSQL + tiến độ BullMQ. Để ý lớp <code>UnrecoverableError</code>: khác với ném <code>Error</code> thường (khiến BullMQ thử chạy lại job theo cấu hình <code>attempts</code>), ném <code>UnrecoverableError</code> báo thẳng cho BullMQ dừng hẳn và chuyển job sang <code>failed</code> mà không retry thêm lần nào nữa — ta sẽ học sâu về lỗi tạm thời vs lỗi vĩnh viễn ở <a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">Bài 2.1</a> <em>(đoạn này không chạy trong bài — cần Express, Prisma và Zod; hành vi BullMQ tương ứng đã chạy thật ở các Demo 1–3 phía trên)</em>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Chỉ minh hoạ (không chạy trong bài — cần Express, Prisma và Zod)</span>
import { z } from 'zod';
import { UnrecoverableError } from 'bullmq';

const ReportJobSchema = z.object({
  schemaVersion: z.literal(1),
  reportJobId: z.string().uuid(),
  correlationId: z.string().min(1).optional(),
  lastSavedBatch: z.number().int().nonnegative().optional(),
});

<span class="tok-comment">// Trong hàm Worker: chặn ngay payload hỏng thay vì phí 5 lần thử lại</span>
const parsed = ReportJobSchema.safeParse(job.data);
if (!parsed.success) {
  throw new UnrecoverableError(&#96;Dữ liệu job.data sai định dạng: &#36;{parsed.error.message}&#96;);
}

<span class="tok-comment">// Endpoint HTTP polling an toàn: đọc kết quả bền từ PostgreSQL, tiến độ nóng từ BullMQ</span>
app.get('/api/v1/reports/:reportJobId', requireAuth, async (req, res) =&gt; {
  const row = await prisma.reportJob.findFirst({
    where: { id: req.params.reportJobId, userId: req.user.id }, <span class="tok-comment">// chặn IDOR!</span>
  });
  if (!row) return res.status(404).json({ error: 'Not found' });

  const bullJob = row.status === 'RUNNING' ? await reportQueue.getJob(row.bullJobId) : null;
  return res.json({
    status: row.status,
    progress: bullJob?.progress ?? (row.status === 'READY' ? 100 : 0),
    downloadUrl: row.r2Key ? await createPresignedDownloadUrl(row.r2Key) : null,
  });
});</code></pre>

<h3>4. Sự cố thật, góc nhìn kẻ xấu và tình huống "nếu… thì sao"</h3>
<p><strong>Hai sự cố thật từ nhật ký vận hành của chính cuongthai.com:</strong></p>
<ul>
  <li><strong>cuongthai.com (23/09/2026) — tham chiếu động vs chốt mốc bất biến:</strong> Script deploy đã đẩy <code>HEAD</code> <em>tại thời điểm đẩy</em> thay vì mã commit (SHA) chốt lúc bắt đầu dựng, làm 26 commit chưa deploy lọt lên GitHub. Cách sửa là chốt đúng mã SHA ngay lúc bắt đầu. Chuyện này minh hoạ đúng ranh giới quy tắc đầu bài của ta: dùng <strong>tra cứu lại theo ID</strong> cho dữ liệu bạn MUỐN luôn mới nhất (<code>user.email</code>, <code>booking.status</code>), và chủ động <strong>chốt giá trị bất biến</strong> (trong bảng CSDL hoặc trường siêu dữ liệu nhỏ) cho thứ BẮT BUỘC giữ nguyên từ lúc bấm nút (<code>commitSha</code>, <code>quotedFeeVnd</code>).</li>
  <li><strong>cuongthai.com (10/10/2026) — khoá lưu trữ và email production bị lộ sang môi trường test/dev:</strong> Chạy test trên máy cá nhân với khoá R2 và email thật làm rơi 98 tệp rác vào bucket production và gửi email báo cáo thật tới địa chỉ giả gây hàng chục thư bị trả về. Hãy thử tưởng tượng nếu hàng đợi lại cất sẵn email khách, khoá API hay token R2 trong <code>job.data</code> — chỉ cần một Worker dev nối nhầm Redis hay một ảnh chụp Redis bị xem là lộ sạch dữ liệu thật lẫn khoá thật! Bài học: chỉ đưa ID mờ vào <code>job.data</code>, tuyệt đối không nhét bí mật/khoá vào payload, và tách biệt hoàn toàn Redis dev/staging với production.</li>
</ul>

<p><strong>Hai góc nhìn kẻ xấu (kẻ tấn công lợi dụng dữ liệu và kết quả job thế nào):</strong></p>
<ul>
  <li><strong>Tấn công cạn kiệt bộ nhớ (Memory-exhaustion DoS) qua payload không giới hạn:</strong> Giả sử route Express <code>POST /api/v1/bookings</code> của LabFlow nhét thẳng <code>req.body</code> (kèm trường <code>notes</code> người dùng nhập) vào <code>notifyQueue.add('confirm', req.body)</code> mà không chặn kích thước. Kẻ xấu gửi 500 request, mỗi request kèm chuỗi <code>notes</code> dài 1 MB. Dù PostgreSQL có nhận hay cắt ngắn, 500 × 1 MB = 500 MB lập tức làm đầy container Redis chạy <code>maxmemory-policy noeviction</code>, khiến Redis từ chối MỌI job mới của toàn ứng dụng với lỗi <code>OOM command not allowed</code>! <em>Cách phòng:</em> (1) chặn kích thước body ở Express (<code>express.json({ limit: '100kb' })</code>), (2) không bao giờ đẩy trần <code>req.body</code> vào <code>queue.add()</code> — chỉ truyền <code>{ schemaVersion: 1, bookingId }</code>, và (3) đặt <code>defaultJobOptions: { sizeLimit: 4096 }</code> trên mọi <code>Queue</code>.</li>
  <li><strong>Thu hoạch thông tin cá nhân (PII) / token từ Redis, Bull Board hoặc Stream <code>:events</code>:</strong> Nếu nhóm bạn bỏ <code>{ email, resetToken, jwt }</code> vào <code>job.data</code> hoặc đổ nguyên dòng <code>user</code> vào <code>returnvalue</code> / <code>job.log()</code>, bất kỳ ai có quyền xem Bull Board, truy cập Redis chỉ-đọc hay lấy được tệp sao lưu RDB đều thu được token đặt lại mật khẩu và PII khách hàng — ngay cả khi đã bật <code>removeOnComplete: true</code> nếu trường nhạy cảm nằm trong <code>returnvalue</code> (vì nó vẫn còn trong <code>bull:&lt;q&gt;:events</code>!). <em>Cách phòng:</em> chỉ truyền ID mờ trong <code>job.data</code>; với đặt lại mật khẩu, đừng băm token một chiều trước khi Worker gửi mail cần tạo đường dẫn gốc (vì <code>SHA-256</code> là hàm một chiều — nếu Producer chỉ lưu mã băm rồi truyền <code>resetRequestId</code>, Worker sẽ không thể khôi phục <code>rawToken</code> để gắn vào email!). Thay vào đó, chọn một trong hai cách đúng: (1) truyền <code>{ userId, resetRequestId }</code> rồi để chính <strong>Worker</strong> sinh <code>rawToken</code>, lưu <code>SHA-256(rawToken)</code> kèm hạn dùng vào PostgreSQL và gửi <code>rawToken</code> qua email trong cùng bước, hoặc (2) nếu Producer bắt buộc sinh <code>rawToken</code> trước thì lưu <code>SHA-256(rawToken)</code> để đối chiếu còn gói truyền sang Worker phải mã hoá hai chiều (vd AES-256-GCM bằng khoá ở biến môi trường/KMS, sống ngắn và xoá ngay sau khi gửi); đồng thời không bao giờ đưa PII hay token vào <code>returnvalue</code> hay <code>job.log()</code>.</li>
</ul>

<p><strong>Ba tình huống "nếu… thì sao" phải nghĩ trước khi lên production:</strong></p>
<ul>
  <li><strong>Nếu Producer gọi <code>queue.add({ bookingId })</code> TRƯỚC khi <code>prisma.$transaction</code> kịp <code>COMMIT</code> thì sao?</strong> Worker dùng ID mỏng chạy nhanh tới mức chỉ 2 mili-giây sau nó đã gọi <code>SELECT * FROM bookings WHERE id = ?</code> — lúc PostgreSQL chưa commit — nhận về <code>null</code> rồi bỏ qua luôn email hoặc văng lỗi! Tuyệt đối không đẩy job bên trong giao dịch CSDL chưa commit; hãy đẩy <em>sau khi</em> commit xong, hoặc dùng mẫu <strong>Transactional Outbox (hộp thư đi cùng giao dịch)</strong> (ta sẽ tự xây ở <a href="/courses/background-jobs/learn?lessonSlug=job-6-1-dual-write">Bài 6.1</a> và <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Bài 6.2</a>).</li>
  <li><strong>Nếu người dùng xoá tài khoản trong khoảng giữa lúc đẩy job và lúc Worker chạy thì sao?</strong> Với payload chỉ có ID, <code>findUnique({ where: { id } })</code> trả về <code>null</code>. Hãy coi "bản ghi không còn hoặc đã huỷ" là một pha <strong>bỏ qua êm (graceful no-op)</strong> (<code>return { skipped: true }</code>), ĐỪNG ném lỗi làm phí 5 lượt retry và bắn cảnh báo giả nửa đêm!</li>
  <li><strong>Nếu bạn đổi tên trường <code>bookingId</code> thành <code>reservationId</code> lúc deploy khi vẫn còn 300 job cũ nằm trong <code>:wait</code> hoặc <code>:delayed</code> thì sao?</strong> Worker mới chỉ đọc <code>reservationId</code> sẽ lập tức sập trên cả 300 job cũ. Luôn gắn <code>schemaVersion</code> trong <code>job.data</code> và viết Worker theo kiểu <strong>người đọc dễ tính (tolerant reader)</strong> hỗ trợ song song cả trường cũ lẫn mới qua cửa sổ deploy (quy trình đầy đủ ở <a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Bài 8.4</a>).</li>
</ul>

<h3>5. Ở công ty làm thế nào</h3>
<p>Khi đi thực tập (OJT) hoặc vào đội backend Node.js thực thụ, dữ liệu đầu vào và kết quả của job đều đi theo quy ước cứng của cả nhóm chứ không ai tự tiện đẩy object tuỳ hứng:</p>
<ul>
  <li><strong>Hợp đồng kiểu tĩnh (TypeScript) + chốt kiểm lúc chạy (Zod):</strong> Gom toàn bộ định nghĩa payload của từng hàng đợi (<code>EmailJobData</code>, <code>MediaJobData</code>) vào một tệp chung (vd <code>src/queues/contracts.ts</code>), bắt buộc luôn có <code>schemaVersion: number</code> và <code>correlationId: string</code>. Ngay đầu mỗi hàm Worker đều chạy <code>schema.safeParse(job.data)</code> — sai định dạng thì ném ngay <code>UnrecoverableError</code> để BullMQ dừng hẳn không retry tiếp (<a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">Bài 2.1</a>; thử lại 5 lần một gói JSON sai khuôn không bao giờ tự khỏi!).</li>
  <li><strong>Đặt mặc định <code>sizeLimit</code> + <code>keepLogs</code> tại một xưởng tạo Queue duy nhất:</strong> Cấu hình sẵn <code>defaultJobOptions: { sizeLimit: 8192, keepLogs: 25, removeOnComplete: { count: 1000, age: 86400 }, removeOnFail: { count: 5000 } }</code> trong một hàm factory chung để không thành viên nào lỡ tay đẩy payload 2 MB hay ghi log vô tận.</li>
  <li><strong>Tuyệt đối không dùng <code>returnvalue</code> của Redis làm CSDL:</strong> Kết quả nghiệp vụ luôn ghi vào PostgreSQL (trạng thái + siêu dữ liệu có cấu trúc) và Cloudflare R2 / S3 (tệp, báo cáo, ảnh). <code>returnvalue</code> chỉ giới hạn trong biên nhận JSON bé (&lt; 1 KB) phục vụ quan sát, nối cha–con bằng <code>FlowProducer</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">Bài 5.1</a>), hoặc bài test ngắn.</li>
  <li><strong>Bảng kiểm duyệt mã (code review checklist) cho mọi PR thêm job mới:</strong> Người review luôn soi 4 câu: (1) Có chép trường CSDL hay đổi, PII hay bí mật nào vào <code>job.data</code> không? (2) Nếu bản ghi đã bị xoá hoặc huỷ lúc Worker chạy thì sao? (3) Có tệp hay mảng nào làm <code>job.data</code> hoặc <code>returnvalue</code> phình tuyến tính theo đầu vào người dùng không? (4) Nếu job này chạy lại hai lần thì có an toàn không? (Đi sâu ở Chương 3.)</li>
  <li><strong>Giám sát bộ nhớ Redis theo hàng đợi:</strong> Đặt cảnh báo trên tỉ lệ <code>used_memory / maxmemory</code> (vd cảnh báo ở 70%, báo động ở 85%). Khi thấy RAM Redis leo thang dù số job đang chờ rất ít, chạy <code>redis-cli --bigkeys</code> hoặc soi <code>MEMORY USAGE bull:&lt;q&gt;:events</code> — thủ phạm hàng đầu thường là <code>returnvalue</code> quá to hoặc quên đặt <code>keepLogs</code>.</li>
</ul>

<h3>6. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / OJT] Vì sao nên truyền <code>{ bookingId }</code> thay vì đẩy cả object <code>booking</code> và <code>user</code> vào job BullMQ?</strong>
    <p><em>Câu trả lời mẫu:</em> Chỉ gửi ID giúp tránh <strong>dữ liệu cũ (stale data)</strong> — nếu người dùng đổi email hoặc huỷ lịch trước khi Worker kịp chạy, Worker đọc lại từ PostgreSQL sẽ thấy trạng thái mới nhất; tránh lộ <strong>PII / bí mật</strong> dạng văn bản trần trên Redis và Bull Board; tiết kiệm mạnh <strong>RAM Redis</strong> (vài trăm byte thay vì hàng chục KB); và giúp đổi schema lúc deploy nhẹ nhàng hơn nhiều.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Nếu phí phòng lúc sinh viên đặt là 50.000 VND, sau đó quản trị tăng lên 75.000 VND mà hoá đơn vẫn phải giữ 50.000 VND thì gửi mỗi <code>bookingId</code> có bị sai giá không?" -&gt; Không, vì phí chốt đơn (<code>quoted_fee_vnd</code>) phải được lưu ngay trên dòng <code>bookings</code> trong PostgreSQL lúc tạo đơn; Worker đọc theo <code>bookingId</code> sẽ lấy được ĐỒNG THỜI phí đã chốt 50.000 VND lẫn email mới nhất của sinh viên.</p>
    <p><em>Lỗi trả lời hay gặp:</em> Chỉ trả lời mỗi ý "cho nhẹ RAM", quên mất hai ý quan trọng hơn là dữ liệu cũ và bảo mật/lộ PII.</p>
  </li>
  <li><strong>[Fresher · 1–2 năm] Người dùng tải lên một video hoặc ảnh 15 MB cần xử lý nền. Bạn đưa tệp đó tới Worker BullMQ bằng cách nào?</strong>
    <p><em>Câu trả lời mẫu:</em> Dùng <strong>mẫu Claim Check (thẻ ký gửi)</strong>. Đẩy tệp thẳng lên kho lưu trữ đối tượng (Cloudflare R2 / AWS S3, tốt nhất là trình duyệt đẩy trực tiếp qua presigned URL để API không phải ôm 15 MB trên RAM), lưu một dòng bản ghi trong CSDL, rồi chỉ đẩy vé JSON nhỏ <code>{ mediaId, objectKey }</code> vào BullMQ. Worker đọc dòng byte từ R2 theo <code>objectKey</code>, xử lý, đẩy sản phẩm ngược lên R2 rồi cập nhật PostgreSQL.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Thế với ảnh nhỏ hơn cỡ 200 KB thì nhét thẳng <code>Buffer</code> hay base64 vào <code>job.data</code> có sao không?" -&gt; Có: BullMQ chạy <code>JSON.stringify</code> trên <code>job.data</code>, làm <code>Buffer</code> phình gấp 3–4 lần thành mảng số nguyên (<code>[65,65,...]</code>) còn base64 phình ~33% (và mất kiểu <code>Buffer</code>). Nhân lên vài nghìn job đang chờ là Redis dễ chạm OOM và bị nghẽn luồng mạng đơn luồng.</p>
    <p><em>Lỗi trả lời hay gặp:</em> Đề xuất lưu tệp vào thư mục <code>/tmp</code> cục bộ trên container API — cách này vỡ ngay khi Worker chạy ở container hoặc máy chủ khác!</p>
  </li>
  <li><strong>[Mid · 2–3 năm] Worker của hệ thống đã đặt <code>removeOnComplete: true</code>, số job completed bằng 0, nhưng RAM Redis vẫn tăng hàng trăm MB mỗi ngày. Bạn nghi ngờ nguyên nhân nào đầu tiên?</strong>
    <p><em>Câu trả lời mẫu:</em> Soi ngay <code>bull:&lt;queue&gt;:events</code> (Redis Stream) và <code>job.returnvalue</code>! Trong BullMQ, <code>removeOnComplete: true</code> xoá Job Hash ngay khi xong, <em>nhưng</em> script Lua hoàn tất vẫn chạy <code>XADD</code> đẩy nguyên chuỗi JSON <code>returnvalue</code> vào Stream <code>:events</code> (mặc định giữ tới ~10.000 mục). Nếu Worker trả về nguyên báo cáo JSON hoặc dữ liệu lớn, 10.000 mục trong <code>:events</code> âm thầm nuốt hàng trăm MB RAM. Đồng thời kiểm tra <code>job.log()</code> không có <code>keepLogs</code> và các job <code>:failed</code> không đặt <code>removeOnFail</code>.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao đã đặt <code>opts.sizeLimit</code> rồi mà vẫn không chặn được?" -&gt; Vì <code>sizeLimit</code> chỉ kiểm <code>job.data</code> lúc gọi <code>add()</code>/<code>addBulk()</code> — nó KHÔNG kiểm <code>returnvalue</code> (và cũng không kiểm <code>job.updateData()</code>).</p>
    <p><em>Lỗi trả lời hay gặp:</em> Đổ lỗi chung chung cho phân mảnh bộ nhớ Redis mà không biết kiểm <code>MEMORY USAGE</code> trên khoá <code>:events</code> và <code>:failed</code>.</p>
  </li>
  <li><strong>[Senior · 3+ năm] Một Worker gọi API thanh toán/gửi mail thành công, nhưng ngay sau đó BullMQ báo job FAILED với lỗi <code>Converting circular structure to JSON</code> rồi tự retry — làm trừ tiền hoặc gửi mail hai lần. Giải thích chuyện gì vừa xảy ra và cách phòng dứt điểm.</strong>
    <p><em>Câu trả lời mẫu:</em> Hàm xử lý đã <code>return</code> một giá trị không thể <code>JSON.stringify</code> (chẳng hạn trả thẳng object response của Axios có tham chiếu vòng tròn tới socket, hoặc object có trường <code>BigInt</code>). Sau khi hàm xử lý chạy xong, BullMQ gọi <code>job.moveToCompleted(result)</code> và vỡ lỗi ngay lúc <code>JSON.stringify(result)</code>. Worker của BullMQ bắt lỗi đó, phát <code>'error'</code>, chuyển job sang <code>failed</code> và lên lịch retry — dù cuộc gọi API ra ngoài đã thành công rồi! Cách phòng: (1) luôn tạo và trả về một object phẳng nhỏ gọn do mình kiểm soát (tuyệt đối không <code>return</code> trần response từ SDK/HTTP client), (2) khóa chặt kiểu trả về của Worker bằng TypeScript, và (3) thiết kế mọi job có tác dụng phụ đều phải idempotent (Chương 3) để dù có bị retry bất ngờ cũng không gây tác dụng hai lần.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> "Còn trường hợp job chỉ gửi ID chạy quá nhanh (2 ms sau khi đẩy) nên đọc từ PostgreSQL bị <code>null</code> thì sao?" -&gt; Lỗi đua (race condition) giữa lệnh đẩy hàng đợi và lệnh <code>COMMIT</code> giao dịch CSDL: chỉ đẩy job sau khi <code>COMMIT</code> xong, hoặc dùng mẫu Transactional Outbox (Chương 6).</p>
    <p><em>Lỗi trả lời hay gặp:</em> Nghĩ rằng bọc <code>try/catch</code> bên trong hàm processor là bắt được — thực tế lỗi <code>JSON.stringify</code> xảy ra <em>sau khi</em> hàm processor đã <code>return</code>, bên trong <code>moveToCompleted()</code> của BullMQ!</p>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/job-1-3-du-lieu/01-id-vs-object-va-du-lieu-cu.mjs</code> và kiểm chứng: <code>[FAT Worker]</code> gửi nhầm về email cũ và xác nhận luôn đơn <code>BK-102</code> đã huỷ, trong khi <code>[THIN Worker]</code> gửi đúng tới <code>cuong.new@fpt.edu.vn</code> và bỏ qua <code>BK-102</code>. Tiếp theo, thêm đơn thứ ba <code>BK-103</code> vào SQLite, đẩy nó vào <code>qThin</code> rồi chạy lệnh <code>DELETE</code> xoá hẳn <code>BK-103</code> khỏi SQLite trước khi Worker chạy; nhớ đổi điều kiện kết thúc của <code>wThin</code> từ <code>if (++n === 2) resolve();</code> thành <code>3</code> (nếu không <code>thinDone</code> sẽ kết thúc ngay sau <code>BK-102</code> trước khi <code>BK-103</code> chạy xong — và đổi <code>wFat</code> sang <code>3</code> tương tự nếu bạn đẩy <code>BK-103</code> vào cả <code>qFat</code>) đồng thời thêm <code>console.log('[THIN completed]', job.data.bookingId, result)</code> trong <code>wThin.on('completed', (job, result) =&gt; ...)</code> để nhìn tận mắt <code>{ skipped: true, reason: 'not_found' }</code> êm đẹp thay vì văng lỗi.</li>
    <li>Chạy <code>node chay/job-1-3-du-lieu/02-kich-thuoc-size-limit-va-json.mjs</code>. Quan sát độ phình 3,01 lần của <code>Buffer</code>, mức RAM gấp 10 lần, và cách <code>vnText</code> bị <code>sizeLimit: 4096</code> chặn dù chỉ có 3.650 ký tự JS. Thử sửa byte lấp đầy của <code>rawBuf</code> từ <code>65</code> (2 chữ số) sang <code>255</code> (3 chữ số) rồi đo xem độ phình JSON của <code>Buffer</code> nhảy lên bao nhiêu lần (gợi ý: sát 4 lần!).</li>
    <li>Tạo một bản sao của <code>02-kich-thuoc-size-limit-va-json.mjs</code> và viết thêm hàm bọc <code>safeUpdateData(job, data, maxBytes = 4096)</code> kiểm <code>Buffer.byteLength(JSON.stringify(data), 'utf8') &gt; maxBytes</code> trước khi gọi <code>job.updateData(data)</code>, rồi chứng minh <code>bigUpdate</code> (6.051 byte) đã bị chặn sạch trước khi chạm Redis.</li>
    <li>Chạy <code>node chay/job-1-3-du-lieu/03-ket-qua-returnvalue-va-stream.mjs</code>. Xác nhận <code>bull:labflow-ret-leak:events</code> vẫn chiếm 544,1 KB dù <code>getJob('1')</code> trả <code>undefined</code>. Sau đó sửa <code>circular-return</code> để trả <code>{ ok: true, id: j.data.id }</code> và xác nhận job hoàn thành sạch không còn lỗi.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả 3 script demo chạy thành công với mã thoát 0, ca thử xoá đơn <code>BK-103</code> bỏ qua êm không văng ngoại lệ, hàm <code>safeUpdateData</code> chặn được gói cập nhật 6.051 byte trước khi gửi Redis, và bạn giải thích được trong một câu vì sao <code>removeOnComplete: true</code> không cứu nổi Redis khỏi một <code>returnvalue</code> khổng lồ.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Thin payload (payload mỏng chỉ gửi ID)</span><span class="v">Gói <code>job.data</code> tối giản chỉ chứa khoá chính và siêu dữ liệu nhỏ để Worker tự đọc trạng thái mới nhất từ CSDL.</span></div>
  <div class="kv"><span class="k">Stale data (dữ liệu cũ)</span><span class="v">Các trường bị sao chép vào job từ trước nên không còn khớp với CSDL tại thời điểm Worker thật sự chạy.</span></div>
  <div class="kv"><span class="k">Claim Check pattern (mẫu thẻ ký gửi)</span><span class="v">Cất tệp/khối dữ liệu lớn lên kho lưu trữ đối tượng (Cloudflare R2/S3) và chỉ đẩy chiếc vé <code>objectKey</code> nhỏ qua hàng đợi.</span></div>
  <div class="kv"><span class="k"><code>opts.sizeLimit</code> (giới hạn kích thước payload)</span><span class="v">Rào chắn phía Producer của BullMQ 5 từ chối job khi chuỗi JSON <code>data</code> vượt quá số byte UTF-8 cho phép (không kiểm <code>updateData()</code> và <code>returnvalue</code>).</span></div>
  <div class="kv"><span class="k"><code>job.returnvalue</code> (giá trị trả về của job)</span><span class="v">Giá trị JSON mà hàm Worker trả về; lưu trong Job Hash (nếu còn giữ) VÀ luôn được ghi vào Redis Stream <code>:events</code>.</span></div>
  <div class="kv"><span class="k"><code>job.updateProgress()</code> (cập nhật tiến độ)</span><span class="v">Báo một con số hoặc object nhỏ về tiến độ chạy qua Job Hash và Stream <code>:events</code> cho giao diện theo dõi.</span></div>
  <div class="kv"><span class="k"><code>job.log()</code> &amp; <code>keepLogs</code> (nhật ký từng job)</span><span class="v">Các dòng log gỡ lỗi lưu trong Redis LIST <code>:logs</code>; luôn đặt trần <code>keepLogs</code> để tránh phình RAM vô hạn.</span></div>
  <div class="kv"><span class="k"><code>job.updateData()</code> (cập nhật dữ liệu job)</span><span class="v">Ghi đè chuỗi JSON <code>data</code> của job đang có trong Redis — hữu ích để lưu mốc chạy tiếp (checkpoint) nhỏ, nhưng không qua kiểm tra <code>sizeLimit</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Chỉ gửi ID, không gửi object hay đổi:</strong> Để Worker đọc lại sự thật mới nhất từ PostgreSQL nhằm xử lý đúng việc đổi email/huỷ lịch, đồng thời giữ PII và bí mật ngoài Redis lẫn Bull Board.</li>
  <li><strong>Dùng mẫu Claim Check cho tệp và dữ liệu lớn:</strong> Đẩy ảnh/CSV/PDF lên Cloudflare R2 trước rồi chỉ gửi vé <code>objectKey</code> ~130 byte qua BullMQ (nhỏ hơn 2.668 lần so với base64 trên ảnh 256 KB ở Demo 1).</li>
  <li><strong>Cẩn thận bẫy <code>JSON.stringify</code> và RAM Redis:</strong> <code>Date</code> hoá chuỗi, <code>Map</code>/<code>Set</code> hoá <code>{}</code>, phương thức class biến mất, <code>BigInt</code> văng lỗi, <code>Buffer</code> phình 3–4 lần; luôn đặt <code>defaultJobOptions.sizeLimit</code> (tính theo byte UTF-8) và tự bọc kiểm tra cho <code>job.updateData()</code>.</li>
  <li><strong>Giữ <code>returnvalue</code> siêu gọn và phẳng:</strong> Dù bật <code>removeOnComplete: true</code>, BullMQ vẫn chép nguyên <code>returnvalue</code> vào Redis Stream <code>:events</code> (544,1 KB so với 9,6 KB trên 20 job ở Demo 3), còn trả về object vòng tròn/không serialize được sẽ làm job đã chạy xong bị đánh lỗi và chạy lại.</li>
  <li><strong>Redis là đường vận chuyển, không phải CSDL:</strong> Lưu kết quả bền vào PostgreSQL/R2, tiết chế <code>updateProgress()</code>, đặt trần <code>keepLogs</code> cho <code>job.log()</code>, và kiểm <code>job.data</code> bằng Zod + <code>schemaVersion</code>.</li>
  <li><strong>Tiếp theo (<a href="/courses/background-jobs/learn?lessonSlug=job-1-4-tuy-chon">Bài 1.4</a>):</strong> Khi dữ liệu và kết quả job đã gọn gàng, ta sẽ điều khiển thời điểm chạy, thứ tự ưu tiên, chính sách dọn rác và định danh job qua <code>delay</code>, <code>priority</code>, <code>removeOnComplete</code>/<code>removeOnFail</code> và <code>jobId</code> tự đặt.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ (docs.bullmq.io)</span><span class="lc-sub">Tra cứu chi tiết tuỳ chọn job (sizeLimit, keepLogs, removeOnComplete), cơ chế trả kết quả, cập nhật tiến độ và waitUntilFinished.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn BullMQ (taskforcesh/bullmq trên GitHub)</span><span class="lc-sub">Đọc thẳng classes/job.js, classes/worker.js và commands/moveToFinished-14.lua để kiểm chứng JSON.stringify, sizeLimit và hành vi Stream :events.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis (redis.io/docs)</span><span class="lc-sub">Tra cứu lệnh MEMORY USAGE, cấu trúc bộ nhớ Hash/Stream, cơ chế cắt gần đúng MAXLEN ~ và chính sách maxmemory-policy noeviction.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.4 — Delays, priorities and job options|||1.4 — Trễ, ưu tiên và tuỳ chọn job",
      slug: "job-1-4-tuy-chon",
      type: "LESSON",
      isFreePreview: true,
      description: "Đi sâu vào bốn tuỳ chọn cốt lõi của job trong BullMQ 5: delay (đổi lịch, promote, huỷ), priority và cái bẫy priority 0 chạy trước priority 1, removeOnComplete/removeOnFail cùng cái giá RAM Redis, và jobId tự đặt chống trùng.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.4 · BullMQ fundamentals</span>
<h2>Delays, priorities and job options: controlling when a job runs, who goes first, how long history stays in Redis, and how custom jobIds prevent duplicates</h2>
<p class="lead">You can now trace a job across every Redis state (<a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">Lesson 1.1</a>), scale and shut down Workers cleanly (<a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">Lesson 1.2</a>), and keep payloads thin and safe (<a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">Lesson 1.3</a>). The fourth pillar of BullMQ fundamentals is the third argument of <code>queue.add(name, data, opts)</code> — the <strong>job options</strong>. Four options decide whether your background system behaves predictably or fails silently at scale: <code>delay</code>, <code>priority</code>, <code>removeOnComplete</code>/<code>removeOnFail</code>, and custom <code>jobId</code>. By the end of this lesson you will reschedule and cancel delayed jobs live, avoid BullMQ 5's surprising <code>priority: 0</code> trap, measure the real Redis RAM cost of job retention, and understand exactly when a custom <code>jobId</code> blocks duplicates — and when it stops working.</p>

<div class="callout ok"><p>↪ Covered in <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-4-lich-trinh">Node.js — Lesson 13.4: Scheduling</a> and <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-5-worker-chet-va-van-hanh">Node.js — Lesson 13.5: Crashed workers and operations</a>: the introductory facts that <code>delay</code> means "not earlier than" via the <code>:delayed</code> Sorted Set, that smaller <code>priority</code> numbers run earlier, and that forgetting <code>removeOnComplete</code> lets finished jobs pile up in Redis. We will not repeat those basic examples here — instead, this lesson goes deep into BullMQ 5's Lua internals for all four job options: dynamic <code>changeDelay()</code> / <code>promote()</code> / <code>remove()</code> on delayed jobs, the hidden <code>priority: 0</code> vs <code>priority: 1</code> ordering trap and <code>lifo</code>, lazy eviction and Job-vs-Worker precedence for <code>removeOnComplete</code>/<code>removeOnFail</code>, and the strict rules and retention interaction of custom <code>jobId</code>.</p></div>
<p><em>Scope note:</em> queue rate limiters (<code>limiter</code>) will be covered in depth in <a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Lesson 5.2</a>, and recurring cron schedulers (<code>upsertJobScheduler</code>) in <a href="/courses/background-jobs/learn?lessonSlug=job-4-1-cron">Lessons 4.1</a>–<a href="/courses/background-jobs/learn?lessonSlug=job-4-2-lap-lich">4.2</a>.</p>

<h3>1. Delay in depth: rescheduling, promoting, cancelling, and clock skew</h3>
<p>Think of a delayed job like a sticky note placed on a kitchen's timed-order board: "Start baking table 7's birthday cake at 20:00 — not before." In a real booking app like <strong>LabFlow Notify</strong>, students book a lab room two days ahead, then change the time slot an hour later, or cancel the booking altogether — or a lecturer clicks "Send reminder now." Scheduling the delay once is only half the story; managing a job <em>while it is sitting in <code>:delayed</code></em> is what makes reminders actually work.</p>
<p>Under the hood in BullMQ 5 (verified in <code>commands/includes/getDelayedScore.lua</code> and <code>promoteDelayedJobs.lua</code>), every delayed job is stored in the Redis Sorted Set <code>bull:&lt;queue&gt;:delayed</code> (<a href="/courses/redis/learn?lessonSlug=rd-4-3-zset">Redis Lesson 4.3</a>) with a bit-shifted score:</p>
<p><code>score = delayedTimestampMs * 4096 + counter</code></p>
<p>Why multiply by <code>4096</code> (<code>0x1000</code>)? Because two jobs scheduled for the exact same millisecond still need a deterministic FIFO tie-breaker (up to 4,096 jobs per millisecond). Workers do not waste CPU polling in a tight loop: they block on <code>BZPOPMIN</code> against the <code>:marker</code> Sorted Set until the earliest due timestamp arrives, then atomically promote up to 1,000 due jobs per Lua call into <code>:wait</code> (if <code>priority === 0</code>) or <code>:prioritized</code> (if <code>priority &gt; 0</code>).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Enqueue with delay</span><span class="lz-d"><code>queue.add(..., { delay: ms, jobId })</code> writes the Hash and adds <code>jobId</code> to <code>ZSET :delayed</code> with score <code>(Date.now() + delay) * 4096 + counter</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Reschedule / Promote / Cancel</span><span class="lz-d">While waiting in <code>:delayed</code>, your API can call <code>job.changeDelay(newMs)</code>, <code>job.promote()</code> (run immediately), or <code>job.remove()</code> (cancel).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Due time arrives</span><span class="lz-d">Worker wakes via <code>:marker</code> and runs <code>promoteDelayedJobs</code>: if <code>priority === 0</code> it pushes to <code>LIST :wait</code>; if <code>priority &gt; 0</code> it adds to <code>ZSET :prioritized</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Worker executes</span><span class="lz-d">Once promoted, the job competes for a free Worker slot like any normal job — remember that <code>delay</code> is a lower bound ("not earlier than"), never a hard wall-clock alarm.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Operation on a delayed job</th>
      <th>What it does in Redis</th>
      <th>LabFlow use case</th>
      <th>Important caveat</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>queue.add(name, data, { delay })</code></td>
      <td>Inserts into <code>ZSET :delayed</code> using Producer's <code>Date.now() + delay</code></td>
      <td>Schedule 24-hour reminder when booking is created</td>
      <td>Cannot be combined with legacy <code>repeat</code> without <code>repeat.count</code></td>
    </tr>
    <tr>
      <td><code>await job.changeDelay(ms)</code></td>
      <td><code>ZREM</code> + <code>ZADD :delayed</code> with score from <strong>current</strong> <code>Date.now() + ms</code></td>
      <td>Student moves lab slot to a different day/hour</td>
      <td>Throws if the job already left <code>delayed</code> (e.g., <code>active</code> or <code>completed</code>)</td>
    </tr>
    <tr>
      <td><code>await job.promote()</code></td>
      <td>Removes from <code>:delayed</code>, sets <code>delay = 0</code>, pushes to <code>:wait</code> or <code>:prioritized</code></td>
      <td>Admin clicks "Send reminder immediately"</td>
      <td>Honours the job's <code>priority</code> field; throws if not in <code>:delayed</code></td>
    </tr>
    <tr>
      <td><code>await job.remove()</code> / <code>queue.remove(id)</code></td>
      <td>Deletes job from <code>:delayed</code> and removes its Hash key</td>
      <td>Student cancels booking before the reminder fires</td>
      <td>Refuses to delete a locked (<code>active</code>) job mid-flight</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — assuming <code>changeDelay()</code> adds to the old delay, or ignoring clock skew between servers.</strong> Two bugs catch teams off guard with <code>delay</code>. First, <code>job.changeDelay(300)</code> always schedules the job 300 ms <strong>from right now</strong> (<code>Date.now()</code>), completely replacing the previous remaining delay — verified in <code>commands/changeDelay-4.lua</code>. Second, BullMQ calculates <code>timestamp = Date.now()</code> on the <em>Producer</em> machine and compares due times using <code>Date.now()</code> on the <em>Worker</em> machine (not Redis's internal clock). If your API container and Worker host drift apart by 90 seconds because NTP is out of sync, every delayed job fires 90 seconds early or late. Keep NTP synchronized across all hosts.</p></div>

<p><strong>Running the demos on your own machine (macOS / Windows / Linux):</strong> All outputs in this lesson were recorded on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — timings and RAM figures on your machine will vary slightly by OS and memory allocator). Each script is a standalone <code>.mjs</code> file (if you port them to <code>.ts</code> with erasable types, Node runs <code>.ts</code> directly from Node 22.18+ / 23.6+, while earlier Node 22 releases need <code>--experimental-strip-types</code>). To run them in your own project outside this repo, drop <code>batRedisTam</code> and <code>r.tat()</code>, point <code>connection</code> (and the direct <code>new Redis(...)</code> client <code>raw</code>) to your Docker <code>redis-queue</code> on port <code>6380</code> with <code>password: 'dev_queue_secret'</code> (from <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">Lesson 0.2</a>), and clean the test queue with <code>await queue.obliterate({ force: true })</code> between runs.</p>

<p>Let us run <strong>Demo 1</strong> against live Redis to watch all four operations on delayed LabFlow reminder jobs — including decoding the exact <code>targetMs * 4096 + counter</code> score in <code>:delayed</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-1-4-tuy-chon/01-delay-doi-lich-va-promote.mjs</span>
<span class="tok-comment">// Demo 1: Delayed job lifecycle, decoding :delayed ZSET score, changeDelay(),</span>
<span class="tok-comment">// promote(), remove(), and combining delay + priority.</span>
import { Queue, Worker } from 'bullmq';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const PORT = 18641;
const timer = setTimeout(() =&gt; process.exit(1), 20000);
timer.unref();

const r = await batRedisTam(PORT, ['--maxmemory-policy', 'noeviction']);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
const raw = new Redis({ host: '127.0.0.1', port: r.port });
const queue = new Queue('labflow-reminders', { connection });
let worker;

try {
  const t0 = Date.now();
  const rel = () =&gt; &#96;+&#36;{String(Date.now() - t0).padStart(4, ' ')}ms&#96;;

  <span class="tok-comment">// Enqueue 4 booking reminder jobs with different delays</span>
  const jKeep = await queue.add(
    'send-reminder',
    { bookingId: 'BK-201', note: 'nhắc bình thường' },
    { jobId: 'remind-BK-201', delay: 650 },
  );
  const jResched = await queue.add(
    'send-reminder',
    { bookingId: 'BK-202', note: 'sẽ dời sớm hơn' },
    { jobId: 'remind-BK-202', delay: 4000 },
  );
  const jPromote = await queue.add(
    'send-reminder',
    { bookingId: 'BK-203', note: 'admin bấm gửi ngay' },
    { jobId: 'remind-BK-203', delay: 5000, priority: 2 },
  );
  const jCancel = await queue.add(
    'send-reminder',
    { bookingId: 'BK-204', note: 'sinh viên huỷ phòng' },
    { jobId: 'remind-BK-204', delay: 5000 },
  );

  console.log('=== T=0: Đã xếp 4 job vào ZSET :delayed ===');
  const delayedRaw = await raw.zrange('bull:labflow-reminders:delayed', 0, -1, 'WITHSCORES');
  for (let i = 0; i &lt; delayedRaw.length; i += 2) {
    const id = delayedRaw[i];
    const score = Number(delayedRaw[i + 1]);
    const targetMs = Math.floor(score / 4096);
    const counter = score % 4096;
    console.log(&#96;  &#36;{id} | score=&#36;{score} | dự kiến chạy sau ~&#36;{targetMs - t0}ms (counter=&#36;{counter})&#96;);
  }

  <span class="tok-comment">// Start Worker to execute due jobs</span>
  const executed = [];
  const allExpectedDone = new Promise((resolve) =&gt; {
    worker = new Worker(
      'labflow-reminders',
      async (job) =&gt; {
        const line = &#96;&#36;{rel()} | [Worker] Chạy &#36;{job.id} (&#36;{job.data.note}) | priority=&#36;{job.opts.priority ?? 0}&#96;;
        console.log(line);
        executed.push(job.id);
        return { remindedAt: Date.now() };
      },
      { connection, concurrency: 2 },
    );
    worker.on('error', (err) =&gt; console.error('[Worker] LỖI:', err.message));
    worker.on('completed', () =&gt; {
      if (executed.length === 3) resolve();
    });
  });

  <span class="tok-comment">// After 150ms: apply 3 business mutations while jobs are still delayed</span>
  await new Promise((res) =&gt; setTimeout(res, 150));
  console.log(&#96;&#92;n=== &#36;{rel()}: Sinh viên đổi lịch / huỷ phòng &amp; Admin bấm gửi ngay ===&#96;);

  <span class="tok-comment">// 1) Admin clicks "Send now" for BK-203 (originally 5000ms delay, priority=2)</span>
  await jPromote.promote();
  console.log(&#96;  promote(&#36;{jPromote.id}) -&gt; chuyển ngay khỏi :delayed (delay=&#36;{jPromote.delay})&#96;);

  <span class="tok-comment">// 2) Student reschedules BK-202 earlier -&gt; 250ms from NOW (not added to 4000ms)</span>
  await jResched.changeDelay(250);
  console.log(&#96;  changeDelay(&#36;{jResched.id}, 250) -&gt; dời lịch chạy sau 250ms tính từ hiện tại&#96;);

  <span class="tok-comment">// 3) Student cancels BK-204 -&gt; remove from :delayed completely</span>
  await jCancel.remove();
  console.log(&#96;  remove(&#36;{jCancel.id}) -&gt; huỷ job, trạng thái mới=&#36;{await queue.getJobState(jCancel.id)}&#96;);

  await allExpectedDone;

  <span class="tok-comment">// Verify: calling changeDelay() on an already completed job throws</span>
  console.log('&#92;n=== Kiểm chứng sau khi chạy xong ===');
  console.log('Danh sách job thực sự đã chạy:', executed.join(' -&gt; '));
  console.log('Số job còn trong :delayed =', await raw.zcard('bull:labflow-reminders:delayed'));
  try {
    await jKeep.changeDelay(1000);
  } catch (err) {
    console.log('Gọi changeDelay() sau khi job đã xong -&gt; LỖI:', err.message);
  }
} finally {
  if (worker) await worker.close();
  await queue.close();
  await raw.quit();
  await r.tat();
}</code></pre>

<div class="out">=== T=0: Đã xếp 4 job vào ZSET :delayed ===
  remind-BK-201 | score=7357090020507648 | dự kiến chạy sau ~656ms (counter=0)
  remind-BK-202 | score=7357090034237440 | dự kiến chạy sau ~4008ms (counter=0)
  remind-BK-203 | score=7357090038333440 | dự kiến chạy sau ~5008ms (counter=0)
  remind-BK-204 | score=7357090038333441 | dự kiến chạy sau ~5008ms (counter=1)

=== + 162ms: Sinh viên đổi lịch / huỷ phòng &amp; Admin bấm gửi ngay ===
  promote(remind-BK-203) -&gt; chuyển ngay khỏi :delayed (delay=0)
  changeDelay(remind-BK-202, 250) -&gt; dời lịch chạy sau 250ms tính từ hiện tại
+ 163ms | [Worker] Chạy remind-BK-203 (admin bấm gửi ngay) | priority=2
  remove(remind-BK-204) -&gt; huỷ job, trạng thái mới=unknown
+ 464ms | [Worker] Chạy remind-BK-202 (sẽ dời sớm hơn) | priority=0
+ 666ms | [Worker] Chạy remind-BK-201 (nhắc bình thường) | priority=0

=== Kiểm chứng sau khi chạy xong ===
Danh sách job thực sự đã chạy: remind-BK-203 -&gt; remind-BK-202 -&gt; remind-BK-201
Số job còn trong :delayed = 0
Gọi changeDelay() sau khi job đã xong -&gt; LỖI: Job remind-BK-201 is not in the delayed state. changeDelay</div>

<p>Look closely at two details in that real run (measured on macOS arm64, Node v26.8.1 — one run): first, <code>remind-BK-203</code> and <code>remind-BK-204</code> landed on the exact same target millisecond (<code>~5008ms</code>), and BullMQ's bit-shifted score incremented the low bits from <code>counter=0</code> to <code>counter=1</code> (<code>...3440</code> vs <code>...3441</code>) to preserve arrival order. Second, <code>promote()</code> moved <code>remind-BK-203</code> out of <code>:delayed</code> so it executed 1 ms later (<code>+163ms</code>), <code>changeDelay(250)</code> fired <code>remind-BK-202</code> at <code>+464ms</code> (overtaking <code>remind-BK-201</code> at <code>+666ms</code>), and <code>remove()</code> cancelled <code>remind-BK-204</code> cleanly. We build full 24-hour booking reminders and reschedule flows on top of this in <a href="/courses/background-jobs/learn?lessonSlug=job-4-3-nhac-lich">Lesson 4.3</a>.</p>

<h3>2. Priority and LIFO in depth: the hidden <code>priority: 0</code> trap, 53-bit scores, and starvation</h3>
<p>Think of hospital triage versus a single waiting line. In BullMQ 5, priority accepts an integer from <code>0</code> to <code>2,097,151</code> (<code>2 ** 21 - 1</code>, exported as <code>PRIORITY_LIMIT</code> in <code>classes/job.js</code>). Why does <code>PRIORITY_LIMIT</code> stop at 21 bits? Because Redis Sorted Sets store scores as IEEE 754 <code>double</code> floating-point numbers, which represent integers exactly only up to <strong>53 bits</strong> (<code>2^53 - 1</code>, JavaScript's <code>Number.MAX_SAFE_INTEGER</code>); BullMQ packs <strong>21 bits</strong> of <code>priority</code> above <strong>32 bits</strong> of the FIFO counter <code>:pc</code> (<code>21 + 32 = 53 bits</code>) so scores never lose precision. Passing a decimal like <code>1.5</code> or an integer above <code>2,097,151</code> throws immediately on the Producer side before touching Redis. Among prioritized jobs (<code>1</code> to <code>2,097,151</code>), <strong>smaller numbers run first</strong> (<code>1</code> beats <code>2</code>, which beats <code>10</code>).</p>
<p>Here is the internal mechanism that surprises even experienced Node.js engineers. Look at <code>commands/includes/fetchNextJob.lua</code> (lines 59–86) in BullMQ 5.81.6: BullMQ does <em>not</em> put unprioritized jobs and prioritized jobs into the same data structure!</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. LIST <code>:wait</code> (priority = 0 / omitted)</span><span class="lz-v">Jobs added <em>without</em> <code>priority</code> (or with <code>priority: 0</code>) go into a plain Redis <code>LIST</code> (<code>O(1)</code> push/pop). <code>fetchNextJob.lua</code> calls <code>RPOPLPUSH :wait :active</code> <strong>FIRST</strong>.</span></div>
  <div class="lz-layer"><span class="lz-k">2. ZSET <code>:prioritized</code> (priority = 1..2,097,151)</span><span class="lz-v">Jobs with <code>priority &gt;= 1</code> go into a Redis Sorted Set (<code>O(log N)</code>) with score <code>priority * 2^32 + INCR(:pc) % 2^32</code> (preserving FIFO among equal priorities). The Worker pulls from <code>:prioritized</code> <strong>ONLY AFTER <code>:wait</code> IS EMPTY</strong>.</span></div>
  <div class="lz-layer"><span class="lz-k">3. LIST <code>:wait</code> with <code>lifo: true</code></span><span class="lz-v">Instead of <code>LPUSH</code> (back of line), BullMQ uses <code>RPUSH</code> (front of line, next to be popped by <code>RPOPLPUSH</code>), so the newest unprioritized job runs first. Note: at <code>queue.add()</code> time, <code>lifo: true</code> applies <strong>only when <code>priority = 0</code></strong> (in <code>LIST :wait</code>) and is ignored if the job enters <code>ZSET :prioritized</code> via <code>priority &gt; 0</code> — including from <code>defaultJobOptions</code> (unless you explicitly call <code>job.changePriority({ priority, lifo: true })</code>).</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting to set <code>priority</code> on low-priority jobs makes them CUT IN FRONT OF <code>priority: 1</code>!</strong> Suppose your LabFlow email queue handles both daily newsletter digests and urgent lab-access OTP codes. A developer leaves the digest code untouched (<code>queue.add('digest', data)</code> → default <code>priority: 0</code> → goes to <code>LIST :wait</code>) and adds <code>{ priority: 1 }</code> to the urgent OTP job (→ goes to <code>ZSET :prioritized</code>). Because <code>fetchNextJob.lua</code> drains <code>:wait</code> completely before ever touching <code>:prioritized</code>, <strong>every single digest runs BEFORE the urgent OTP</strong>! Rule: if a queue uses priorities at all, assign an explicit positive priority (for example, <code>1</code> = urgent, <code>5</code> = normal, <code>10</code> = bulk) to <em>every</em> job in that queue — or put <code>priority: 5</code> in <code>defaultJobOptions</code>.</p></div>

<p>Two more subtle facts worth seeing live before you ship priorities to production:</p>
<ul>
  <li><strong><code>job.changePriority({ priority, lifo })</code> updates <code>job.priority</code>, NOT <code>job.opts.priority</code>:</strong> As verified in <code>commands/changePriority-7.lua</code> (line 63), BullMQ moves the job inside <code>:prioritized</code> (or between <code>:wait</code> and <code>:prioritized</code>) and runs <code>HSET jobKey "priority" newPriority</code>. The original <code>opts</code> JSON field stays unchanged — so inside your Worker, always read <code>job.priority</code> if you need the live effective priority.</li>
  <li><strong>Performance cost and starvation:</strong> Using <code>:prioritized</code> turns <code>O(1)</code> list operations into <code>O(log N)</code> Sorted Set operations plus an extra <code>INCR</code> on <code>:pc</code>. More importantly, priority alone can cause <strong>starvation</strong> (a constant flood of <code>priority: 1</code> jobs prevents <code>priority: 10</code> jobs from ever starting) and cannot interrupt an already-running <code>active</code> job. When urgent and bulk traffic need hard isolation, split them into separate queues with dedicated Workers (we cover fairness and queue isolation in <a href="/courses/background-jobs/learn?lessonSlug=job-5-3-uu-tien">Lesson 5.3</a>).</li>
</ul>

<p>Let us prove the <code>priority: 0</code> trap, the fix with <code>changePriority()</code>, the validation errors, and <code>lifo: true</code> in <strong>Demo 2</strong>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-1-4-tuy-chon/02-priority-bay-0-va-lifo.mjs</span>
<span class="tok-comment">// Demo 2: The priority=0 trap running BEFORE priority=1 in BullMQ 5,</span>
<span class="tok-comment">// explicit priority + dynamic changePriority(), priority bounds, and lifo: true.</span>
import { Queue, Worker } from 'bullmq';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const PORT = 18642;
const timer = setTimeout(() =&gt; process.exit(1), 20000);
timer.unref();

const r = await batRedisTam(PORT, ['--maxmemory-policy', 'noeviction']);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
const raw = new Redis({ host: '127.0.0.1', port: r.port });

const qTrap = new Queue('labflow-prio-trap', { connection });
const qFixed = new Queue('labflow-prio-fixed', { connection });
const qLifo = new Queue('labflow-lifo-preview', { connection });
let wTrap;
let wFixed;
let wLifo;

function drainWithSingleWorker(queueName, expectedCount) {
  const order = [];
  let workerRef;
  const done = new Promise((resolve) =&gt; {
    workerRef = new Worker(
      queueName,
      async (job) =&gt; {
        const initP = job.opts.priority ?? 0;
        const tag = job.priority !== initP ? &#96;p=&#36;{job.priority}, opts=&#36;{initP}&#96; : &#96;p=&#36;{job.priority}&#96;;
        order.push(&#96;&#36;{job.id}(&#36;{tag})&#96;);
        return { ok: true };
      },
      { connection, concurrency: 1 },
    );
    workerRef.on('error', (err) =&gt; console.error(&#96;[&#36;{queueName}] LỖI:&#96;, err.message));
    workerRef.on('completed', () =&gt; {
      if (order.length === expectedCount) resolve();
    });
  });
  return {
    done,
    order,
    close: () =&gt; workerRef.close(),
  };
}

try {
  <span class="tok-comment">// PART A: TRAP — omitted priority (0) runs BEFORE priority: 1</span>
  console.log('=== PHẦN A: Bẫy priority=0 (không đặt) chen TRƯỚC priority=1 ===');
  await qTrap.add('digest', { kind: 'digest' }, { jobId: 'digest-1' });
  await qTrap.add('digest', { kind: 'digest' }, { jobId: 'digest-2' });
  await qTrap.add('otp', { kind: 'otp' }, { jobId: 'urgent-otp-1', priority: 1 });
  await qTrap.add('otp', { kind: 'otp' }, { jobId: 'urgent-otp-2', priority: 1 });

  console.log('Trong Redis trước khi Worker chạy:');
  console.log('  LIST :wait        =', await raw.lrange('bull:labflow-prio-trap:wait', 0, -1));
  console.log('  ZSET :prioritized =', await raw.zrange('bull:labflow-prio-trap:prioritized', 0, -1, 'WITHSCORES'));

  wTrap = drainWithSingleWorker('labflow-prio-trap', 4);
  await wTrap.done;
  console.log('Thứ tự chạy thực tế:', wTrap.order.join(' -&gt; '));

  <span class="tok-comment">// PART B: Explicit priority (1..10) on every job + dynamic changePriority()</span>
  console.log('&#92;n=== PHẦN B: Gán priority tường minh (1..10) + changePriority() động ===');
  const jReport = await qFixed.add('report', {}, { jobId: 'report-low', priority: 10 });
  await qFixed.add('notify', {}, { jobId: 'notify-norm-1', priority: 5 });
  await qFixed.add('notify', {}, { jobId: 'notify-norm-2', priority: 5 });
  await qFixed.add('alert', {}, { jobId: 'alert-vip', priority: 1 });

  <span class="tok-comment">// Upgrade report-low dynamically from priority 10 to 2 before Worker starts</span>
  await jReport.changePriority({ priority: 2 });
  console.log('Đã gọi changePriority({ priority: 2 }) cho report-low');

  const prioScores = await raw.zrange('bull:labflow-prio-fixed:prioritized', 0, -1, 'WITHSCORES');
  for (let i = 0; i &lt; prioScores.length; i += 2) {
    const id = prioScores[i];
    const score = Number(prioScores[i + 1]);
    const prio = Math.floor(score / 4294967296);
    const seq = score % 4294967296;
    console.log(&#96;  ZSET :prioritized -&gt; &#36;{id.padEnd(14)} | priority=&#36;{prio} | counter=&#36;{seq}&#96;);
  }

  wFixed = drainWithSingleWorker('labflow-prio-fixed', 4);
  await wFixed.done;
  console.log('Thứ tự chạy thực tế:', wFixed.order.join(' -&gt; '));

  console.log('&#92;n=== Kiểm tra miền giá trị priority hợp lệ (0..2097151) ===');
  for (const badPrio of [1.5, 2097152]) {
    try {
      await qFixed.add('bad', {}, { priority: badPrio });
    } catch (err) {
      console.log(&#96;  priority=&#36;{badPrio} -&gt; LỖI: &#36;{err.message}&#96;);
    }
  }

  <span class="tok-comment">// PART C: lifo: true (Last-In, First-Out — newest job runs first)</span>
  console.log('&#92;n=== PHẦN C: lifo: true (vào sau ra trước) ===');
  await qLifo.add('preview', { ver: 1 }, { jobId: 'preview-v1', lifo: true });
  await qLifo.add('preview', { ver: 2 }, { jobId: 'preview-v2', lifo: true });
  await qLifo.add('preview', { ver: 3 }, { jobId: 'preview-v3', lifo: true });

  wLifo = drainWithSingleWorker('labflow-lifo-preview', 3);
  await wLifo.done;
  console.log('Thứ tự chạy LIFO:', wLifo.order.join(' -&gt; '));
} finally {
  if (wTrap) await wTrap.close();
  if (wFixed) await wFixed.close();
  if (wLifo) await wLifo.close();
  await qTrap.close();
  await qFixed.close();
  await qLifo.close();
  await raw.quit();
  await r.tat();
}</code></pre>

<div class="out">=== PHẦN A: Bẫy priority=0 (không đặt) chen TRƯỚC priority=1 ===
Trong Redis trước khi Worker chạy:
  LIST :wait        = [ 'digest-2', 'digest-1' ]
  ZSET :prioritized = [ 'urgent-otp-1', '4294967297', 'urgent-otp-2', '4294967298' ]
Thứ tự chạy thực tế: digest-1(p=0) -&gt; digest-2(p=0) -&gt; urgent-otp-1(p=1) -&gt; urgent-otp-2(p=1)

=== PHẦN B: Gán priority tường minh (1..10) + changePriority() động ===
Đã gọi changePriority({ priority: 2 }) cho report-low
  ZSET :prioritized -&gt; alert-vip      | priority=1 | counter=4
  ZSET :prioritized -&gt; report-low     | priority=2 | counter=5
  ZSET :prioritized -&gt; notify-norm-1  | priority=5 | counter=2
  ZSET :prioritized -&gt; notify-norm-2  | priority=5 | counter=3
Thứ tự chạy thực tế: alert-vip(p=1) -&gt; report-low(p=2, opts=10) -&gt; notify-norm-1(p=5) -&gt; notify-norm-2(p=5)

=== Kiểm tra miền giá trị priority hợp lệ (0..2097151) ===
  priority=1.5 -&gt; LỖI: Priority should not be float
  priority=2097152 -&gt; LỖI: Priority should be between 0 and 2097151

=== PHẦN C: lifo: true (vào sau ra trước) ===
Thứ tự chạy LIFO: preview-v3(p=0) -&gt; preview-v2(p=0) -&gt; preview-v1(p=0)</div>

<p>Notice every proof in that output: in Part A, <code>digest-1</code> and <code>digest-2</code> ran ahead of <code>urgent-otp-1</code> because they sat in <code>LIST :wait</code> while the OTPs sat in <code>ZSET :prioritized</code> (notice score <code>4294967297 = 1 * 2^32 + 1</code>). In Part B, once every job had a positive priority, <code>report-low</code> jumped to second place after <code>changePriority({ priority: 2 })</code> — and printed <code>p=2, opts=10</code>, proving that <code>job.priority</code> reflects the updated value while <code>job.opts.priority</code> remains the original snapshot! Meanwhile <code>notify-norm-1</code> and <code>notify-norm-2</code> (both <code>priority: 5</code>) kept strict FIFO order thanks to <code>counter=2</code> vs <code>counter=3</code>.</p>

<h3>3. <code>removeOnComplete</code>, <code>removeOnFail</code>, and the real Redis RAM price</h3>
<p>Think of finished job records like printed kitchen receipts piling up on a counter. Keeping the last hour of receipts helps you answer "did table 4 get their order?" Keeping three years of receipts on the same small counter buries the kitchen. By default in BullMQ, both <code>removeOnComplete</code> and <code>removeOnFail</code> are <code>false</code> — meaning <strong>every single job Hash and Sorted Set entry stays in Redis RAM forever</strong> until Redis hits <code>maxmemory</code> and refuses every new write under <code>noeviction</code> (<a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Redis Lesson 9.2</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Lesson 8.3</a>).</p>
<p>BullMQ 5 gives you four shapes for <code>removeOnComplete</code> / <code>removeOnFail</code> at the Job / <code>defaultJobOptions</code> level (verified in <code>interfaces/base-job-options.d.ts</code> and <code>types/keep-jobs.d.ts</code>):</p>
<ul>
  <li><code>false</code> (default): keep forever. Dangerous in production on busy queues.</li>
  <li><code>true</code>: delete the job Hash and finished-set entry immediately upon finishing (equivalent to <code>{ count: 0 }</code>). Caution: breaks frontend status polling (<code>getJobState()</code> returns <code>'unknown'</code>, <a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">Lesson 1.1</a>), still writes to the <code>:events</code> Stream (<a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">Lesson 1.3</a>), and removes custom-<code>jobId</code> dedup protection (Section 4 below).</li>
  <li><code>number</code> (e.g. <code>1000</code>): shorthand for <code>{ count: 1000 }</code> — keep at most the newest 1,000 jobs.</li>
  <li><code>KeepJobs</code> object <code>{ age?, count?, limit? }</code>: the production workhorse. <strong><code>age</code> is in SECONDS</strong> (not milliseconds! Writing <code>3600000</code> keeps jobs for 41 days instead of 1 hour). When you pass <strong>both</strong> <code>age</code> and <code>count</code> (e.g. <code>{ age: 3600, count: 1000 }</code>), <code>moveToFinished-14.lua</code> runs <code>removeJobsByMaxAge</code> <em>and then</em> <code>removeJobsByMaxCount</code> — so a job is kept only if it satisfies <strong>BOTH</strong> limits (it is deleted once it is older than 1 hour <em>or</em> outside the newest 1,000). The optional <code>limit</code> (default <code>1000</code>) caps how many expired jobs one Lua call deletes so a sudden cleanup burst never stalls Redis.</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Highest precedence: per-job <code>queue.add(name, data, opts)</code></div><div class="lz-nsub">Explicit <code>removeOnComplete</code>/<code>removeOnFail</code> on a specific job overrides both Queue defaults and Worker settings (verified in <code>scripts.js:getKeepJobs</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Middle layer: <code>new Queue(name, { defaultJobOptions })</code></div><div class="lz-nsub">Merged into each job's <code>opts</code> at enqueue time. Best place for team-wide retention defaults — note that changing it later only affects <em>newly added</em> jobs.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Fallback layer: <code>new Worker(name, fn, { removeOnComplete, removeOnFail })</code></div><div class="lz-nsub">Accepts only a <code>KeepJobs</code> object (e.g. <code>{ age: 3600, count: 500 }</code>) and applies <em>only</em> when the job itself left the option <code>undefined</code>. Useful to tighten retention across workers without touching producers, provided producers omit it.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Manual sweep: <code>queue.clean(graceMs, limit, 'completed' | 'failed')</code></div><div class="lz-nsub">Needed on low-traffic queues because BullMQ has no background TTL timer — notice <code>graceMs</code> here is in <strong>milliseconds</strong>, opposite of <code>KeepJobs.age</code> in seconds!</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — believing <code>removeOnComplete: { age: 3600 }</code> sets a Redis TTL timer, or mixing up seconds vs milliseconds.</strong> BullMQ does <strong>not</strong> attach Redis <code>EXPIRE</code> to job Hashes and does <strong>not</strong> run a background cleanup timer. Cleanup runs <em>lazily</em> inside <code>moveToFinished-14.lua</code> only when another job of the same outcome (<code>completed</code> or <code>failed</code>) finishes later. If an invoice queue finishes 500 jobs on Friday and stays silent all weekend, all 500 stay in RAM until Monday's first completed job arrives — unless you run <code>queue.clean()</code> on a maintenance schedule. Also double-check units: <code>KeepJobs.age</code> is in <strong>seconds</strong> (<code>3600</code> = 1 hour), whereas <code>delay</code> and <code>queue.clean(grace)</code> are in <strong>milliseconds</strong> (<code>3_600_000</code> = 1 hour).</p></div>

<h3>4. Custom <code>jobId</code>: business lookup, strict naming rules, and the two duplicate traps</h3>
<p>By default BullMQ assigns auto-incrementing integer IDs (<code>1</code>, <code>2</code>, <code>3</code>…) using <code>INCR bull:&lt;queue&gt;:id</code>. Passing your own <code>{ jobId: 'remind-BK-201-24h' }</code> unlocks two big wins at once:</p>
<ol>
  <li><strong>Direct O(1) lookup without an extra database column:</strong> When a student reschedules or cancels booking <code>BK-201</code>, your API computes <code>'remind-BK-201-24h'</code> deterministically and calls <code>await queue.getJob('remind-BK-201-24h')</code> to reschedule (<code>changeDelay</code>) or cancel (<code>remove</code>).</li>
  <li><strong>Atomic in-Redis duplicate suppression:</strong> Inside <code>addStandardJob-9.lua</code> and <code>addDelayedJob-6.lua</code>, before creating a job BullMQ checks <code>if redis.call("EXISTS", jobIdKey) == 1</code>. If that Hash key already exists in Redis — in <em>any</em> state (<code>waiting</code>, <code>delayed</code>, <code>active</code>, <code>completed</code>, or <code>failed</code>) — BullMQ calls <code>handleDuplicatedJob.lua</code>: it <strong>does not overwrite <code>job.data</code></strong>, <strong>does not enqueue a second copy</strong>, emits a <code>'duplicated'</code> event on <code>:events</code>, and quietly returns a <code>Job</code> object with that existing ID.</li>
</ol>
<p>BullMQ 5 enforces <strong>two strict validation rules</strong> on custom <code>jobId</code> (verified in <code>classes/job.js</code> lines 1064–1074):</p>
<ul>
  <li><strong>No pure integer strings</strong> (<code>'123'</code>, <code>'42'</code>) → throws <code>Error: Custom Id cannot be integers</code>, preventing collisions with BullMQ's auto-increment counter.</li>
  <li><strong>No colons <code>:</code></strong> (<code>'booking:BK-301'</code>) → throws <code>Error: Custom Id cannot contain :</code>, because BullMQ uses <code>:</code> as the Redis key delimiter (BullMQ 5.81.6 still temporarily allows 3-part <code>a:b:c</code> strings only for legacy repeatable-job compatibility with a <code>TODO</code> to remove in the next breaking release — never rely on colons in your own IDs; use hyphens <code>-</code> or underscores <code>_</code>).</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Case A</span><span class="lz-t">Key still in Redis</span><span class="lz-d"><code>EXISTS bull:q:confirm-BK-301 == 1</code> (waiting / delayed / active / completed / failed) → <code>handleDuplicatedJob</code> ignores the new call, emits <code>duplicated</code>, returns old ID.</span></div>
  <div class="lz-step"><span class="lz-k">Case B</span><span class="lz-t">Deleted by <code>removeOnComplete: true</code></span><span class="lz-d">Hash key was deleted as soon as the job completed → <code>EXISTS == 0</code> → a second <code>queue.add()</code> with the same <code>jobId</code> <strong>creates and runs a second job!</strong></span></div>
  <div class="lz-step"><span class="lz-k">Case C</span><span class="lz-t">Stuck in <code>:failed</code></span><span class="lz-d">With <code>removeOnFail: false</code>, the failed Hash still exists → calling <code>queue.add()</code> again with the same <code>jobId</code> is <strong>silently swallowed</strong>; you must call <code>job.retry()</code> or <code>job.remove()</code> first.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — combining custom <code>jobId</code> with <code>removeOnComplete: true</code> (losing dedup) or with <code>removeOnFail: false</code> (blocking re-enqueue).</strong> These two traps are mirror images of the exact same rule (<code>EXISTS jobIdKey == 1</code>). If you rely on <code>jobId: 'confirm-BK-302'</code> to stop duplicate confirmation emails AND set <code>removeOnComplete: true</code> to save RAM, the guard evaporates the millisecond the first job finishes — any delayed webhook retry or double-click after completion sends a second email! Conversely, if <code>invoice-BK-303</code> fails and stays in <code>:failed</code>, your admin endpoint calling <code>queue.add(..., { jobId: 'invoice-BK-303' })</code> returns normally with zero error while doing <em>nothing</em>. Keep finished jobs for a bounded window (e.g. <code>removeOnComplete: { age: 3600, count: 5000 }</code>) if you need short-term <code>jobId</code> dedup, use BullMQ 5's dedicated <code>opts.deduplication</code> for TTL/debounce windows (<a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">Lesson 3.3</a>), and always enforce true idempotency in PostgreSQL (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Lesson 3.2</a>).</p></div>

<p>Let us run <strong>Demo 3</strong> to measure all of Section 3 and Section 4 live on Redis: real RAM usage across 600 jobs under three <code>removeOnComplete</code> policies, lazy eviction with <code>age: 1</code>, Job-over-Worker precedence, <code>jobId</code> validation errors, <code>duplicated</code> events, and both traps:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-1-4-tuy-chon/03-remove-on-complete-ram-va-jobid.mjs</span>
<span class="tok-comment">// Demo 3: Real Redis RAM across 3 removeOnComplete policies (false / count:50 / true),</span>
<span class="tok-comment">// lazy eviction with age, Job &gt; Worker precedence, and custom jobId rules &amp; traps.</span>
import { Queue, QueueEvents, Worker } from 'bullmq';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const PORT = 18643;
const timer = setTimeout(() =&gt; process.exit(1), 20000);
timer.unref();

async function getUsedMemory(client) {
  const info = await client.info('memory');
  const m = info.match(/used_memory:(&#92;d+)/);
  return m ? Number(m[1]) : 0;
}

async function runMemoryScenario(raw, connection, queueName, removeOnComplete, totalJobs) {
  await raw.flushdb();
  const memBefore = await getUsedMemory(raw);
  const queue = new Queue(queueName, {
    connection,
    defaultJobOptions: { removeOnComplete },
  });
  let worker;
  try {
    let doneCount = 0;
    const finished = new Promise((resolve) =&gt; {
      worker = new Worker(
        queueName,
        async (job) =&gt; ({ sentTo: &#96;sv&#36;{job.data.seq}@fpt.edu.vn&#96;, ok: true }),
        { connection, concurrency: 20 },
      );
      worker.on('error', (err) =&gt; console.error(&#96;[&#36;{queueName}] LỖI:&#96;, err.message));
      worker.on('completed', () =&gt; {
        if (++doneCount === totalJobs) resolve();
      });
    });

    const batch = [];
    for (let i = 1; i &lt;= totalJobs; i++) {
      batch.push({
        name: 'lab-confirm',
        data: {
          schemaVersion: 1,
          bookingId: &#96;BK-&#36;{1000 + i}&#96;,
          seq: i,
          room: 'Lab-302',
          slot: '2026-12-03T07:30:00+07:00',
          note: 'Xác nhận đặt phòng thực hành LabFlow Notify cho sinh viên FPTU',
        },
      });
    }
    await queue.addBulk(batch);
    await finished;

    const memAfter = await getUsedMemory(raw);
    const dbSize = await raw.dbsize();
    const completedCount = await queue.getCompletedCount();
    const eventsLen = await raw.xlen(&#96;bull:&#36;{queueName}:events&#96;);
    return {
      deltaKB: ((memAfter - memBefore) / 1024).toFixed(1),
      dbSize,
      completedCount,
      eventsLen,
    };
  } finally {
    if (worker) await worker.close();
    await queue.close();
  }
}

const r = await batRedisTam(PORT, ['--maxmemory-policy', 'noeviction']);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
const raw = new Redis({ host: '127.0.0.1', port: r.port });

let qAge;
let wAge;
let qId;
let wId;
let qEvents;

try {
  <span class="tok-comment">// PART A: Measure real Redis RAM after 600 completed LabFlow jobs</span>
  console.log('=== PHẦN A: Đo RAM Redis thật sau 600 job LabFlow (một lần chạy) ===');
  const sFalse = await runMemoryScenario(raw, connection, 'mem-keep-all', false, 600);
  const sCount = await runMemoryScenario(raw, connection, 'mem-keep-50', { count: 50 }, 600);
  const sTrue = await runMemoryScenario(raw, connection, 'mem-remove-all', true, 600);

  console.log(&#96;  removeOnComplete: false       | RAM +&#36;{sFalse.deltaKB.padStart(6)} KB | DBSIZE=&#36;{String(sFalse.dbSize).padStart(3)} | completed=&#36;{sFalse.completedCount} | :events=&#36;{sFalse.eventsLen}&#96;);
  console.log(&#96;  removeOnComplete: {count: 50} | RAM +&#36;{sCount.deltaKB.padStart(6)} KB | DBSIZE=&#36;{String(sCount.dbSize).padStart(3)} | completed=&#36;{sCount.completedCount} | :events=&#36;{sCount.eventsLen}&#96;);
  console.log(&#96;  removeOnComplete: true        | RAM +&#36;{sTrue.deltaKB.padStart(6)} KB | DBSIZE=&#36;{String(sTrue.dbSize).padStart(3)} | completed=&#36;{sTrue.completedCount} | :events=&#36;{sTrue.eventsLen}&#96;);

  <span class="tok-comment">// PART B: Prove lazy eviction for age + Job overrides Worker</span>
  await raw.flushdb();
  console.log('&#92;n=== PHẦN B: removeOnComplete: { age: 1 } là dọn LƯỜI &amp; cấp Job thắng Worker ===');
  qAge = new Queue('labflow-age-demo', { connection });
  let completedTotal = 0;
  let waitNext;
  wAge = new Worker(
    'labflow-age-demo',
    async () =&gt; ({ ok: true }),
    { connection, removeOnComplete: { count: 1 } },
  );
  wAge.on('error', (err) =&gt; console.error('[wAge] LỖI:', err.message));
  wAge.on('completed', () =&gt; {
    completedTotal++;
    if (waitNext) waitNext();
  });

  const waitUntil = (target) =&gt;
    new Promise((resolve) =&gt; {
      if (completedTotal &gt;= target) return resolve();
      waitNext = () =&gt; {
        if (completedTotal &gt;= target) {
          waitNext = null;
          resolve();
        }
      };
    });

  <span class="tok-comment">// Push 3 jobs with age: 1 second (overrides Worker's { count: 1 })</span>
  await qAge.add('t', { n: 1 }, { removeOnComplete: { age: 1 } });
  await qAge.add('t', { n: 2 }, { removeOnComplete: { age: 1 } });
  await qAge.add('t', { n: 3 }, { removeOnComplete: { age: 1 } });
  await waitUntil(3);
  console.log('  Ngay sau khi 3 job xong: completed =', await qAge.getCompletedCount());

  await new Promise((res) =&gt; setTimeout(res, 1250));
  console.log('  Sau 1.25s im ắng (đã quá age=1s!): completed =', await qAge.getCompletedCount(), '(KHÔNG tự xoá vì không có timer nền)');

  <span class="tok-comment">// Completing a 4th job triggers lazy cleanup of the 3 expired jobs</span>
  await qAge.add('t', { n: 4 }, { removeOnComplete: { age: 1 } });
  await waitUntil(4);
  console.log('  Sau khi job thứ 4 hoàn thành: completed =', await qAge.getCompletedCount(), '(3 job quá tuổi vừa bị quét sạch)');

  <span class="tok-comment">// Job-level removeOnComplete: false overrides Worker-level { count: 1 }</span>
  await qAge.add('keep', { n: 5 }, { removeOnComplete: false });
  await qAge.add('keep', { n: 6 }, { removeOnComplete: false });
  await waitUntil(6);
  console.log('  Đẩy thêm 2 job có opts.removeOnComplete=false (dù Worker đặt count:1): completed =', await qAge.getCompletedCount());

  <span class="tok-comment">// PART C: Custom jobId validation rules, dedup, and both traps</span>
  await raw.flushdb();
  console.log('&#92;n=== PHẦN C: jobId tự đặt, quy tắc cấm và hai cái bẫy hay gặp ===');
  qId = new Queue('labflow-jobid-demo', { connection });
  qEvents = new QueueEvents('labflow-jobid-demo', { connection });
  const dupLog = [];
  qEvents.on('duplicated', ({ jobId }) =&gt; dupLog.push(jobId));
  await qEvents.waitUntilReady();

  for (const badId of ['123', 'booking:BK-301']) {
    try {
      await qId.add('confirm', { bookingId: 'BK-301' }, { jobId: badId });
    } catch (err) {
      console.log(&#96;  jobId="&#36;{badId}" -&gt; LỖI: &#36;{err.message}&#96;);
    }
  }

  const runLog = [];
  let finishedSignals = 0;
  let signalDone;
  const waitSignals = (target) =&gt;
    new Promise((resolve) =&gt; {
      if (finishedSignals &gt;= target) return resolve();
      signalDone = () =&gt; {
        if (finishedSignals &gt;= target) {
          signalDone = null;
          resolve();
        }
      };
    });

  wId = new Worker(
    'labflow-jobid-demo',
    async (job) =&gt; {
      runLog.push(&#96;&#36;{job.id}[v=&#36;{job.data.ver}]&#96;);
      if (job.data.shouldFail) throw new Error('SMTP_550_REJECTED');
      return { ok: true };
    },
    { connection, concurrency: 1 },
  );
  wId.on('error', (err) =&gt; console.error('[wId] LỖI:', err.message));
  wId.on('completed', () =&gt; {
    finishedSignals++;
    if (signalDone) signalDone();
  });
  wId.on('failed', () =&gt; {
    finishedSignals++;
    if (signalDone) signalDone();
  });

  <span class="tok-comment">// 1) Kept in completed set -&gt; duplicate add is blocked</span>
  await qId.add('confirm', { ver: 1 }, { jobId: 'confirm-BK-301', removeOnComplete: { count: 100 } });
  await qId.add('confirm', { ver: 2 }, { jobId: 'confirm-BK-301', removeOnComplete: { count: 100 } });
  await waitSignals(1);
  await qId.add('confirm', { ver: 3 }, { jobId: 'confirm-BK-301', removeOnComplete: { count: 100 } });
  await new Promise((res) =&gt; setTimeout(res, 150));

  <span class="tok-comment">// 2) TRAP 1: removeOnComplete: true deletes Hash -&gt; second add runs again!</span>
  await qId.add('confirm', { ver: 1 }, { jobId: 'confirm-BK-302', removeOnComplete: true });
  await waitSignals(2);
  await qId.add('confirm', { ver: 2 }, { jobId: 'confirm-BK-302', removeOnComplete: true });
  await waitSignals(3);

  <span class="tok-comment">// 3) TRAP 2: failed job kept in :failed blocks subsequent queue.add() silently</span>
  await qId.add('invoice', { ver: 1, shouldFail: true }, { jobId: 'invoice-BK-303', attempts: 1, removeOnFail: false });
  await waitSignals(4);
  const dupRetryAttempt = await qId.add('invoice', { ver: 2, shouldFail: false }, { jobId: 'invoice-BK-303', attempts: 1, removeOnFail: false });
  await new Promise((res) =&gt; setTimeout(res, 150));

  console.log('  Các lượt Worker thật sự đã chạy:', runLog.join(' | '));
  console.log('  Sự kiện QueueEvents "duplicated" bắt được:', dupLog.join(', '));
  console.log('  invoice-BK-303 sau khi gọi lại queue.add(): id trả về=', dupRetryAttempt.id, '| state vẫn là:', await qId.getJobState('invoice-BK-303'));
} finally {
  if (wAge) await wAge.close();
  if (wId) await wId.close();
  if (qEvents) await qEvents.close();
  if (qAge) await qAge.close();
  if (qId) await qId.close();
  await raw.quit();
  await r.tat();
}</code></pre>

<div class="out">=== PHẦN A: Đo RAM Redis thật sau 600 job LabFlow (một lần chạy) ===
  removeOnComplete: false       | RAM +1937.7 KB | DBSIZE=605 | completed=600 | :events=2401
  removeOnComplete: {count: 50} | RAM + 430.6 KB | DBSIZE= 55 | completed=50 | :events=2401
  removeOnComplete: true        | RAM + 311.5 KB | DBSIZE=  4 | completed=0 | :events=2401

=== PHẦN B: removeOnComplete: { age: 1 } là dọn LƯỜI &amp; cấp Job thắng Worker ===
  Ngay sau khi 3 job xong: completed = 3
  Sau 1.25s im ắng (đã quá age=1s!): completed = 3 (KHÔNG tự xoá vì không có timer nền)
  Sau khi job thứ 4 hoàn thành: completed = 1 (3 job quá tuổi vừa bị quét sạch)
  Đẩy thêm 2 job có opts.removeOnComplete=false (dù Worker đặt count:1): completed = 3

=== PHẦN C: jobId tự đặt, quy tắc cấm và hai cái bẫy hay gặp ===
  jobId="123" -&gt; LỖI: Custom Id cannot be integers
  jobId="booking:BK-301" -&gt; LỖI: Custom Id cannot contain :
  Các lượt Worker thật sự đã chạy: confirm-BK-301[v=1] | confirm-BK-302[v=1] | confirm-BK-302[v=2] | invoice-BK-303[v=1]
  Sự kiện QueueEvents "duplicated" bắt được: confirm-BK-301, confirm-BK-301, invoice-BK-303
  invoice-BK-303 sau khi gọi lại queue.add(): id trả về= invoice-BK-303 | state vẫn là: failed</div>

<p>Read Part A's RAM numbers carefully (measured on macOS arm64, Node v26.8.1, Redis 8.2.2 — one run): keeping all 600 tiny jobs (<code>false</code>) consumed <strong>1,937.7 KB</strong> and left <strong>605 keys</strong> in Redis (~3.2 KB per job including overhead and <code>:events</code>; keeping the <code>:events</code> baseline of 311.5 KB aside, the 600 job Hashes + ZSET entries alone added ~1,626 KB, roughly ~2.7 KB per job). Capping history with <code>{ count: 50 }</code> dropped total growth to <strong>430.6 KB</strong> (<strong>4.5× smaller</strong>). Even with <code>removeOnComplete: true</code>, RAM still rose by <strong>311.5 KB</strong> because <code>:events</code> still recorded 2,401 Stream entries (4 events × 600 jobs + 1 <code>drained</code>) — exactly the hidden Stream cost you learned in <a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">Lesson 1.3</a>! Extrapolate with a quick back-of-the-envelope check (assuming ~2.7 KB per completed job Hash + ZSET entry as measured here): 100,000 finished jobs left with <code>removeOnComplete: false</code> consume roughly <code>100,000 × 2.7 KB ≈ 270 MB</code> — enough to fill a 256 MB Redis instance all by itself.</p>

<p>Here is how a clean TypeScript service in <strong>LabFlow Notify</strong> combines <code>defaultJobOptions</code>, explicit priorities, bounded retention, and deterministic <code>jobId</code> when creating, rescheduling, or cancelling a booking reminder (illustrative TypeScript — not executed in this lesson because it expects an Express/Prisma app; the underlying BullMQ behaviors were all verified in Demos 1–3 above):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Illustrative TypeScript (not executed here — requires LabFlow's Express + Redis setup)</span>
import { Queue } from 'bullmq';

export const JOB_PRIORITY = {
  URGENT_OTP: 1,
  BOOKING_CONFIRM: 3,
  BOOKING_REMINDER: 5,
  NIGHTLY_DIGEST: 10,
} as const;

export const notifyQueue = new Queue('labflow-notify', {
  <span class="tok-comment">// Producer (Express API): fail fast if Redis drops (only Worker/QueueEvents use maxRetriesPerRequest: null)</span>
  connection: {
    host: '127.0.0.1',
    port: 6380,
    password: process.env.REDIS_PASSWORD ?? 'dev_queue_secret',
    maxRetriesPerRequest: 2,
  },
  defaultJobOptions: {
    priority: JOB_PRIORITY.BOOKING_REMINDER,           <span class="tok-comment">// Never leave at 0 if this queue uses priorities!</span>
    attempts: 4,
    backoff: { type: 'exponential', delay: 2000 },
    removeOnComplete: { age: 3600, count: 2000 },      <span class="tok-comment">// Keep at most 1 hour AND newest 2,000</span>
    removeOnFail: { age: 7 * 24 * 3600, count: 5000 }, <span class="tok-comment">// Keep failed jobs 7 days for forensics</span>
    sizeLimit: 4096,
    keepLogs: 20,
  },
});

export function reminderJobId(bookingId: string) {
  return &#96;remind-&#36;{bookingId}-24h&#96;; <span class="tok-comment">// Safe: no colons, never a pure integer</span>
}

export async function scheduleOrRescheduleReminder(bookingId: string, startsAtMs: number) {
  const delay = Math.max(0, startsAtMs - 24 * 3600 * 1000 - Date.now());
  const id = reminderJobId(bookingId);
  const existing = await notifyQueue.getJob(id);

  if (existing) {
    try {
      await existing.changeDelay(delay); <span class="tok-comment">// Atomic reschedule in :delayed (avoids getState() -&gt; changeDelay() TOCTOU race)</span>
      return existing;
    } catch {
      <span class="tok-comment">// Job already left :delayed (waiting/prioritized/completed/failed): remove old key before re-adding</span>
      const removed = await notifyQueue.remove(id);
      if (removed === 0) {
        <span class="tok-comment">// Job is locked (currently active in a Worker): schedule with a versioned jobId instead</span>
        const versionedId = &#96;remind-&#36;{bookingId}-&#36;{startsAtMs}&#96;;
        return notifyQueue.add(
          'booking-reminder',
          { schemaVersion: 1, bookingId, startsAtMs },
          { jobId: versionedId, delay, priority: JOB_PRIORITY.BOOKING_REMINDER },
        );
      }
    }
  }
  return notifyQueue.add(
    'booking-reminder',
    { schemaVersion: 1, bookingId, startsAtMs },
    { jobId: id, delay, priority: JOB_PRIORITY.BOOKING_REMINDER },
  );
}</code></pre>

<h3>5. Real incidents, the attacker's angle, and "what if…" scenarios</h3>
<p>Job options look like harmless configuration flags until real traffic, impatient users, or attackers test every edge case:</p>
<ul>
  <li><strong>Real incident — cuongthai.com desktop app release race (19–20/08/2026):</strong> Multiple sessions triggered release builds in parallel, producing 11 version bumps in 4.5 hours; several bumped versions were never published (everyone assumed they finished), and one version was built <em>twice</em> on top of the same release. Why? GitHub Actions' <code>concurrency:</code> only <em>queues</em> duplicate runs instead of <em>blocking</em> them. The fix was a single release script checking "no build in progress" and "version not yet published" plus a second guard inside the workflow blocking overwrite of an already-published release. That is the exact mental model behind custom <code>jobId</code> (like <code>release-v1-4-2</code>) paired with a database state check — queuing a second copy is not deduplication!</li>
  <li><strong>Real principle — Stripe's Idempotency Keys (official Stripe engineering blog, 2017):</strong> Stripe documented why every retryable mutation needs a client/business-derived idempotency key rather than an auto-generated ID per attempt. In BullMQ, deriving <code>jobId</code> from the business entity (e.g. <code>confirm-&#36;{bookingId}</code>) applies the same principle at the queue entry gate — while remembering that Redis retention is bounded, so your database remains the permanent source of truth (<a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">API Design Lesson 5.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Lesson 3.2</a>).</li>
</ul>

<div class="note-ct"><strong>Real connection to cuongthai.com (single 6 GB RAM VPS):</strong> On a single 6 GB VPS running Next.js, Express, PostgreSQL, and Redis side by side (and remembering the 18/08/2026 deploy outage when disk dropped to 1.8 GB before weekly cleanup jobs were added), every megabyte of RAM matters. Leaving <code>removeOnComplete: false</code> on high-volume queues is the Redis equivalent of never pruning Docker build cache: it works quietly for weeks until Redis hits <code>maxmemory</code> under <code>noeviction</code> and rejects every new job across the site.</div>

<p><strong>The attacker's angle (and how to defend):</strong></p>
<ul>
  <li><strong>Attack 1 — Priority spoofing &amp; starvation DoS:</strong> If an API carelessly accepts <code>priority</code> from the request body (or leaves a public low-value endpoint at default <code>priority: 0</code> while urgent system jobs use <code>priority: 1</code>), an attacker can flood the queue with bulk jobs that jump ahead of every OTP and payment notification, or inflate <code>ZSET :prioritized</code> where every insert costs <code>O(log N)</code>. <em>Defense:</em> never accept <code>priority</code> from untrusted clients; hardcode priority constants on the server per job type, assign explicit positive priorities across any prioritized queue, and separate critical OTP/payment queues from public bulk queues.</li>
  <li><strong>Attack 2 — <code>jobId</code> injection, collision, and history exhaustion:</strong> Passing raw user input into <code>jobId</code> lets an attacker send <code>"123"</code> or <code>"a:b"</code> to trigger unhandled 500 validation crashes, or — worse — if your template is too broad (like <code>remind-&#36;{roomId}</code> without <code>bookingId</code>), an attacker can pre-occupy a <code>jobId</code> so a legitimate user's notification is silently dropped as <code>duplicated</code>! And spamming requests against a queue with <code>removeOnComplete: false</code> exhausts Redis RAM. <em>Defense:</em> build <code>jobId</code> strictly from server-generated UUIDs/primary keys with a fixed prefix (<code>confirm-&#36;{bookingId}</code>), sanitize/validate characters (never allow <code>:</code>), and enforce bounded <code>removeOnComplete</code>/<code>removeOnFail</code> in <code>defaultJobOptions</code>.</li>
</ul>

<p><strong>Three "what if…" scenarios you will hit in projects:</strong></p>
<ol>
  <li><strong>What if a student reschedules the same booking 3 times in 5 minutes?</strong> With deterministic <code>jobId = remind-&#36;{bookingId}-24h</code>, each reschedule calls <code>job.changeDelay(newDelay)</code> on the existing delayed job — so there is always at most <strong>one</strong> reminder in <code>:delayed</code>, never three stale emails firing on the old dates.</li>
  <li><strong>What if a delayed urgent job (<code>delay: 10_000, priority: 1</code>) becomes due while 50,000 unprioritized jobs (<code>priority: 0</code>) sit in <code>:wait</code>?</strong> When <code>promoteDelayedJobs</code> moves it, it goes into <code>:prioritized</code> — and must wait behind all 50,000 jobs in <code>:wait</code>! Fix: either give every job in that queue a positive priority, or put urgent jobs on their own queue.</li>
  <li><strong>What if you deploy Workers with <code>removeOnComplete: { count: 100 }</code> while an older Producer still sets <code>removeOnComplete: false</code> in <code>defaultJobOptions</code>?</strong> Because per-job options (baked into Redis at <code>queue.add()</code> time) override Worker options in <code>getKeepJobs()</code>, the old Producer's jobs still accumulate forever until you update the Producer (or run <code>queue.clean()</code>).</li>
</ol>

<h3>6. How companies do this in production</h3>
<ul>
  <li><strong>Queue factory with mandatory retention &amp; priority map:</strong> Teams wrap <code>new Queue(...)</code> in a central factory that always sets <code>removeOnComplete</code> (e.g. <code>{ age: 3600, count: 1000 }</code>), <code>removeOnFail</code> (longer retention, e.g. 7 days / 5,000 jobs for incident forensics), <code>attempts</code>, <code>backoff</code>, and <code>sizeLimit</code>. A queue without retention fails PR review automatically.</li>
  <li><strong>Prefer separate queues over deep priority ladders:</strong> Most production teams keep 2–3 separate queues (<code>critical-mail</code>, <code>standard-notify</code>, <code>bulk-reports</code>) instead of cramming 20 priority levels into one queue. Separate queues give independent concurrency, zero starvation, cleaner metrics, and simpler scaling. Use <code>priority</code> only inside a single queue where a small number of tiers share the same rate limit or concurrency pool.</li>
  <li><strong>Naming convention for custom <code>jobId</code>:</strong> Document a strict pattern per job type (e.g. <code>&lt;action&gt;-&lt;entityId&gt;-&lt;scope&gt;</code>, lowercase ASCII, hyphens only, never colons or pure digits) and log the <code>duplicated</code> event count in metrics — a sudden spike in <code>duplicated</code> often reveals a misbehaving retry loop on the frontend or webhook sender.</li>
  <li><strong>Scheduled <code>queue.clean()</code> + Redis memory alerts:</strong> Because <code>KeepJobs.age</code> is lazy, run a lightweight daily maintenance job calling <code>queue.clean()</code> on low-traffic queues, and monitor <code>used_memory</code>, <code>completed</code>/<code>failed</code> counts, and <code>delayed</code> depth (<a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Lesson 8.1</a>).</li>
  <li><strong>PR review checklist for job options:</strong> (1) Are <code>removeOnComplete</code> and <code>removeOnFail</code> bounded? (2) If any job in this queue sets <code>priority &gt; 0</code>, do <em>all</em> jobs in the queue set <code>priority &gt; 0</code>? (3) If a custom <code>jobId</code> is used, what happens when the job completes and gets pruned — is the Worker still idempotent? (4) What happens when a job fails and stays in <code>:failed</code> — how do operators retry it?</li>
</ul>

<h3>7. What interviewers will ask</h3>
<ol>
  <li><strong>Intern / Fresher — "In BullMQ, how does <code>delay</code> work, and can you guarantee a delayed job runs at the exact millisecond requested?"</strong>
    <ul>
      <li><em>Model answer:</em> BullMQ puts delayed jobs into a Redis Sorted Set (<code>:delayed</code>) scored by target timestamp (bit-shifted with a tie-breaker counter). Workers block until the earliest score is due and then promote due jobs into <code>:wait</code> or <code>:prioritized</code>. Therefore <code>delay</code> guarantees <strong>not earlier than</strong>, never exact wall-clock execution — busy Workers, event-loop lag, or clock skew between Producer and Worker can add extra delay.</li>
      <li><em>Follow-up "why":</em> "How would you handle a user changing their appointment time after the 24-hour reminder job was already scheduled?" → Give the reminder a deterministic <code>jobId</code> (like <code>remind-&#36;{bookingId}-24h</code>), fetch it with <code>queue.getJob(id)</code>, and call <code>job.changeDelay(newDelayMs)</code> directly inside a <code>try/catch</code> (avoiding a <code>getState()</code> → <code>changeDelay()</code> TOCTOU race). If <code>changeDelay()</code> throws because the job already left <code>delayed</code> (moved to <code>waiting</code>/<code>prioritized</code>, <code>completed</code>, or <code>failed</code>), call <code>await queue.remove(id)</code> first to delete the old key before re-adding with <code>queue.add()</code> — otherwise <code>EXISTS == 1</code> silently swallows the new reminder as <code>duplicated</code> (and if <code>remove()</code> returns <code>0</code> because the job is currently <code>active</code>/locked, handle the conflict or append a schedule-version suffix to <code>jobId</code>). On cancellation, call <code>queue.remove(id)</code>.</li>
      <li><em>Common mistake:</em> Saying BullMQ uses <code>setTimeout</code> inside Node.js (which would die on restart and duplicate across instances) or assuming <code>changeDelay(5000)</code> adds 5 seconds onto the previous delay instead of 5 seconds from <code>Date.now()</code>.</li>
    </ul>
  </li>
  <li><strong>1–2 years (Junior/Mid) — "We added <code>{ priority: 1 }</code> to urgent OTP jobs in our email queue, yet bulk digests with no <code>priority</code> option still run first. Why?"</strong>
    <ul>
      <li><em>Model answer:</em> In BullMQ 5, jobs without <code>priority</code> (or <code>priority: 0</code>) go into <code>LIST :wait</code>, while jobs with <code>priority &gt;= 1</code> go into <code>ZSET :prioritized</code>. In <code>fetchNextJob.lua</code>, the Worker pops from <code>:wait</code> first and only reads <code>:prioritized</code> when <code>:wait</code> is empty. So unprioritized jobs always preempt prioritized jobs. Fix: set an explicit positive priority on every job in that queue (e.g. <code>defaultJobOptions: { priority: 10 }</code> for digests, <code>priority: 1</code> for OTP) — or better yet, split OTP into its own dedicated queue.</li>
      <li><em>Follow-up "why":</em> "Why did BullMQ design it that way instead of putting everything in one Sorted Set?" → Putting unprioritized jobs in a Redis <code>LIST</code> keeps the common case <code>O(1)</code> and lighter on RAM, avoiding <code>O(log N)</code> Sorted Set overhead when queues do not need priorities.</li>
      <li><em>Common mistake:</em> Guessing that "higher number means higher priority" (backwards — in BullMQ, <code>1</code> beats <code>10</code>!) or blaming Worker <code>concurrency</code> without checking Redis <code>:wait</code> vs <code>:prioritized</code>.</li>
    </ul>
  </li>
  <li><strong>2–3 years (Mid) — "We configured <code>removeOnComplete: { age: 3600 }</code> on a queue that runs 500 jobs every Friday night, yet Redis still holds all 500 jobs on Sunday. Why?"</strong>
    <ul>
      <li><em>Model answer:</em> BullMQ does not set Redis TTLs or run a background expiration timer for <code>KeepJobs.age</code>. Eviction is evaluated lazily inside <code>moveToFinished-14.lua</code> only when another job of the same outcome completes. With zero weekend traffic, nothing triggers the sweep until Monday's first completed job (or an explicit <code>queue.clean()</code> call).</li>
      <li><em>Follow-up "why":</em> "If we pass both <code>age: 3600</code> and <code>count: 1000</code>, which rule wins?" → Both apply (intersection to keep): BullMQ deletes jobs older than 3,600 seconds AND trims the remainder down to the newest 1,000, so a job is kept only while it meets both limits.</li>
      <li><em>Common mistake:</em> Passing <code>age: 3600000</code> thinking it is milliseconds (making retention 41.6 days!) or assuming Redis automatically expires job Hashes via <code>EXPIRE</code>.</li>
    </ul>
  </li>
  <li><strong>3+ years (Senior) — "Can you rely on BullMQ's custom <code>jobId</code> alone to guarantee an email or payment runs exactly once?"</strong>
    <ul>
      <li><em>Model answer:</em> No. Custom <code>jobId</code> only blocks duplicates while that job's Hash key still exists in Redis (<code>EXISTS jobIdKey == 1</code>). If <code>removeOnComplete: true</code> deletes the key immediately (or <code>age</code>/<code>count</code> evicts it later), a subsequent <code>queue.add()</code> with the same <code>jobId</code> creates and runs a brand-new job. Even while the key exists, a crashed Worker mid-execution can stall and re-run the same job (<a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Lesson 2.3</a>). Furthermore, if the job fails and stays in <code>:failed</code>, calling <code>queue.add()</code> again is silently ignored. Production systems treat custom <code>jobId</code> (or <code>opts.deduplication</code>) as a cheap front-door filter, while enforcing true idempotency in PostgreSQL (unique constraint / processed-jobs table) and downstream idempotency keys.</li>
      <li><em>Follow-up "why":</em> "What is the operational trade-off between keeping <code>jobId</code> forever in Redis vs moving idempotency to Postgres?" → Keeping every historical ID in Redis burns expensive RAM linearly forever and risks OOM under <code>noeviction</code>; PostgreSQL stores historical rows cheaply on SSD inside the same ACID transaction as the business write.</li>
      <li><em>Common mistake:</em> Answering "yes, just set a unique <code>jobId</code> and <code>removeOnComplete: true</code>" — the exact combination that silently breaks deduplication the instant a job finishes.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run <code>node chay/job-1-4-tuy-chon/01-delay-doi-lich-va-promote.mjs</code> (or port it to your local Docker Redis on port <code>6380</code>). Then modify the script to call <code>await jResched.changeDelay(900)</code> instead of <code>250</code> and predict whether <code>remind-BK-201</code> or <code>remind-BK-202</code> finishes first before running it to verify.</li>
  <li>Run <code>node chay/job-1-4-tuy-chon/02-priority-bay-0-va-lifo.mjs</code> and observe Part A's <code>priority: 0</code> trap. Fix Part A by passing <code>defaultJobOptions: { priority: 10 }</code> when constructing <code>qTrap</code> (without changing the <code>qTrap.add('digest', ...)</code> lines) and confirm <code>urgent-otp-1</code> and <code>urgent-otp-2</code> now run first.</li>
  <li>Run <code>node chay/job-1-4-tuy-chon/03-remove-on-complete-ram-va-jobid.mjs</code>. In Part B, after the 1.25-second idle wait (while <code>completed = 3</code>), call <code>await qAge.clean(1000, 100, 'completed')</code> and print <code>await qAge.getCompletedCount()</code> to verify manual cleanup works even with zero new jobs.</li>
  <li>In Part C of <code>03-remove-on-complete-ram-va-jobid.mjs</code>, resolve the stuck failed job <code>invoice-BK-303</code> cleanly at the end of the <code>try</code> block: fetch it with <code>const f = await qId.getJob('invoice-BK-303')</code>, update <code>shouldFail: false</code> via <code>await f.updateData({ ver: 2, shouldFail: false })</code>, call <code>await f.retry('failed')</code> (which only moves the job from <code>:failed</code> back to <code>:wait</code> and returns immediately), then call <code>await waitSignals(5)</code> (the helper already defined in Part C) to wait for <code>wId</code> to finish this 5th run before verifying that <code>await qId.getJobState('invoice-BK-303')</code> transitions to <code>'completed'</code>.</li>
</ol>
<p><strong>Done when:</strong> you can explain why <code>priority: 0</code> beat <code>priority: 1</code> and fix it via <code>defaultJobOptions</code>, prove <code>queue.clean(1000, 100, 'completed')</code> drops the idle <code>completed</code> count from <code>3</code> to <code>0</code>, and successfully retry <code>invoice-BK-303</code> from <code>failed</code> to <code>completed</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">delay</span><span class="v">Minimum wait time in milliseconds before a job leaves <code>ZSET :delayed</code> and becomes eligible to run ("not earlier than").</span></div>
  <div class="kv"><span class="k">changeDelay / promote</span><span class="v">Methods to reschedule a <code>delayed</code> job from <code>Date.now()</code> or move it immediately to <code>:wait</code> / <code>:prioritized</code>.</span></div>
  <div class="kv"><span class="k">priority (0..2,097,151)</span><span class="v">Execution order hint where <code>0</code> (<code>:wait</code>) runs first, and among <code>1..2,097,151</code> (<code>:prioritized</code>) smaller numbers run earlier.</span></div>
  <div class="kv"><span class="k">LIFO (Last-In, First-Out)</span><span class="v">Option <code>lifo: true</code> pushing new jobs to the front of <code>:wait</code> so the latest job is processed before older ones.</span></div>
  <div class="kv"><span class="k">Starvation</span><span class="v">Condition where a continuous stream of high-priority jobs prevents low-priority jobs in the same queue from ever running.</span></div>
  <div class="kv"><span class="k">removeOnComplete / removeOnFail</span><span class="v">Retention policies (<code>boolean</code>, <code>number</code>, or <code>KeepJobs</code> <code>{ age, count, limit }</code>) capping how long finished jobs stay in Redis RAM.</span></div>
  <div class="kv"><span class="k">Lazy eviction</span><span class="v">BullMQ's cleanup behavior where expired jobs under <code>KeepJobs.age</code> are pruned only when another job of the same state finishes.</span></div>
  <div class="kv"><span class="k">Custom jobId</span><span class="v">Caller-supplied non-integer, colon-free identifier enabling O(1) lookup and duplicate suppression while the job key exists in Redis.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><code>delay</code> stores jobs in <code>ZSET :delayed</code> with bit-shifted score <code>targetMs * 4096 + counter</code>; while waiting, you can dynamically reschedule (<code>changeDelay</code> from <code>Date.now()</code>), run immediately (<code>promote</code>), or cancel (<code>remove</code>).</li>
  <li>In BullMQ 5, omitted <code>priority</code> (<code>0</code>) lives in <code>LIST :wait</code> and is always popped <strong>before</strong> <code>ZSET :prioritized</code> (<code>1..2,097,151</code>); set an explicit positive priority on every job in a prioritized queue, or split urgent work into a separate queue.</li>
  <li>Default retention is <code>false</code> (keep forever), which silently drains Redis RAM; always configure bounded <code>removeOnComplete</code> and longer <code>removeOnFail</code> in <code>defaultJobOptions</code>, remembering <code>KeepJobs.age</code> is in <strong>seconds</strong> and runs lazily.</li>
  <li>Job-level retention options override Worker-level retention options, and passing both <code>age</code> and <code>count</code> keeps only jobs satisfying <strong>both</strong> limits.</li>
  <li>Custom <code>jobId</code> must never be a pure integer or contain <code>:</code>; it blocks duplicates only while the Hash key still exists in Redis — so <code>removeOnComplete: true</code> disables post-completion dedup while <code>removeOnFail: false</code> blocks re-adding until you call <code>retry()</code> or <code>remove()</code>.</li>
  <li>Next up: put all four lessons of Chapter 1 together in <a href="/courses/background-jobs/learn?lessonSlug=job-1-5-lab">Lesson 1.5 — Chapter 1 Lab &amp; Project Milestone 1</a> to build the first working worker pipeline for <strong>LabFlow Notify</strong>.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation</span><span class="lc-sub">Reference guides for delayed jobs, prioritized jobs, auto-removal (removeOnComplete/removeOnFail), LIFO, and custom job IDs.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">taskforcesh/bullmq on GitHub</span><span class="lc-sub">Source code for fetchNextJob.lua, getPriorityScore.lua, moveToFinished-14.lua, and Job.validateOptions verified in this lesson.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🧠</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Lists, Sorted Sets (ZSET), memory management, and eviction policies that directly shape BullMQ's delay, priority, and retention behavior.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing robust and predictable APIs with idempotency (2017)</span><span class="lc-sub">Classic production write-up on business-derived idempotency keys and why retry safety cannot rely on ephemeral state alone.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.4 · BullMQ căn bản</span>
<h2>Trễ, ưu tiên và tuỳ chọn job: kiểm soát khi nào job chạy, việc nào chen trước, lịch sử ở lại Redis bao lâu và jobId tự đặt chặn trùng ra sao</h2>
<p class="lead">Bạn đã soi được vòng đời job qua từng khoá Redis (<a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">Bài 1.1</a>), mở rộng và tắt êm Worker (<a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">Bài 1.2</a>), cũng như giữ dữ liệu job mỏng và an toàn (<a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">Bài 1.3</a>). Mảnh ghép thứ tư của BullMQ căn bản nằm ở tham số thứ ba của <code>queue.add(name, data, opts)</code> — bộ <strong>tuỳ chọn job (job options)</strong>. Có bốn tuỳ chọn quyết định hệ thống chạy nền của bạn hoạt động đúng như dự đoán hay âm thầm sập khi có tải thật: <code>delay</code> (trì hoãn), <code>priority</code> (mức ưu tiên), <code>removeOnComplete</code>/<code>removeOnFail</code> (tự dọn sau khi xong/hỏng), và <code>jobId</code> tự đặt. Học xong bài này bạn sẽ tự tay đổi lịch và huỷ job đang chờ trễ, né được cái bẫy chết người <code>priority: 0</code> chạy trước <code>priority: 1</code> của BullMQ 5, đo được cái giá RAM Redis thật của việc giữ lịch sử job, và biết chính xác khi nào <code>jobId</code> tự đặt chặn được trùng — và khi nào nó mất tác dụng.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-4-lich-trinh">Node.js — Bài 13.4: Lịch trình</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-5-worker-chet-va-van-hanh">Node.js — Bài 13.5: Khi worker chết và vận hành</a>: ý nhập môn rằng <code>delay</code> là "không sớm hơn" nằm trong Sorted Set <code>:delayed</code>, số <code>priority</code> nhỏ chạy trước, và quên đặt <code>removeOnComplete</code> sẽ khiến job hoàn thành chất đống làm đầy RAM Redis. Bài này KHÔNG lặp lại các ví dụ cơ bản đó — thay vào đó, ta đi sâu tận kịch bản Lua của BullMQ 5 cho cả bốn tuỳ chọn: thao tác động <code>changeDelay()</code> / <code>promote()</code> / <code>remove()</code> trên job trễ, cái bẫy <code>priority: 0</code> chen trước <code>priority: 1</code> cùng <code>lifo</code>, cơ chế dọn lười (lazy eviction) và thứ tự ưu tiên cấp Job thắng cấp Worker của <code>removeOnComplete</code>/<code>removeOnFail</code>, và luật nghiêm ngặt cùng bẫy tương tác giữa <code>jobId</code> với <code>removeOnComplete</code>.</p></div>
<p><em>Phạm vi bài:</em> bộ bóp tốc độ <code>limiter</code> sẽ học kỹ ở <a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Bài 5.2</a>, còn lịch lặp định kỳ <code>upsertJobScheduler</code> sẽ học kỹ ở <a href="/courses/background-jobs/learn?lessonSlug=job-4-1-cron">Bài 4.1</a>–<a href="/courses/background-jobs/learn?lessonSlug=job-4-2-lap-lich">4.2</a>.</p>

<h3>1. Trì hoãn (<code>delay</code>) chuyên sâu: đổi lịch, đẩy chạy ngay, huỷ nhắc và lệch đồng hồ</h3>
<p>Hãy tưởng tượng một job có <code>delay</code> giống như tờ giấy nhớ dán lên bảng hẹn giờ trong bếp nhà hàng: "Đúng 20:00 mới bắt đầu nướng bánh sinh nhật cho bàn 7 — không được nướng sớm hơn." Trong ứng dụng đặt lịch thật như <strong>LabFlow Notify</strong>, sinh viên đặt phòng lab trước 2 ngày, một tiếng sau lại đổi sang ca chiều, hoặc huỷ phòng luôn — hoặc giảng viên bấm nút "Gửi nhắc ngay bây giờ". Đặt <code>delay</code> lúc tạo đơn chỉ mới là một nửa câu chuyện; biết cách điều khiển job <em>trong lúc nó đang nằm chờ trong <code>:delayed</code></em> mới là thứ giúp tính năng nhắc lịch chạy thật ngoài đời.</p>
<p>Bên dưới BullMQ 5 (kiểm trực tiếp từ <code>commands/includes/getDelayedScore.lua</code> và <code>promoteDelayedJobs.lua</code>), mọi job trễ đều được xếp vào Redis Sorted Set (tập hợp có thứ tự, <a href="/courses/redis/learn?lessonSlug=rd-4-3-zset">Redis Bài 4.3</a>) mang tên <code>bull:&lt;queue&gt;:delayed</code> với điểm số (score) dịch bit:</p>
<p><code>score = targetTimestampMs * 4096 + counter</code></p>
<p>Vì sao phải nhân <code>4096</code> (<code>0x1000</code>)? Vì nếu có nhiều job cùng rơi đúng vào một mili-giây, 12 bit thấp (<code>counter</code> từ 0 đến 4.095) sẽ phân định thứ tự đến trước chạy trước (FIFO — vào trước ra trước). Worker không hề đốt CPU bằng vòng lặp hỏi liên tục: nó ngủ trên lệnh <code>BZPOPMIN</code> của <code>ZSET :marker</code> chờ đúng mốc thời gian sớm nhất rồi mới tỉnh dậy, chạy kịch bản Lua <code>promoteDelayedJobs</code> (mỗi lượt tối đa 1.000 job tới hạn) đẩy sang <code>LIST :wait</code> (nếu <code>priority === 0</code>) hoặc <code>ZSET :prioritized</code> (nếu <code>priority &gt; 0</code>).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đẩy job có delay</span><span class="lz-d"><code>queue.add(..., { delay: ms, jobId })</code> ghi Hash job và thêm <code>jobId</code> vào <code>ZSET :delayed</code> với score <code>(Date.now() + delay) * 4096 + counter</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đổi lịch / Đẩy ngay / Huỷ</span><span class="lz-d">Khi job còn nằm ở <code>:delayed</code>, API có thể gọi <code>job.changeDelay(newMs)</code>, <code>job.promote()</code> (chạy ngay), hoặc <code>job.remove()</code> (huỷ bỏ).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Tới hạn thời gian</span><span class="lz-d">Worker tỉnh dậy qua <code>:marker</code> và chạy <code>promoteDelayedJobs</code>: nếu <code>priority === 0</code> thì đẩy vào <code>LIST :wait</code>; nếu <code>priority &gt; 0</code> thì đẩy vào <code>ZSET :prioritized</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Worker bốc chạy</span><span class="lz-d">Sau khi rời <code>:delayed</code>, job xếp hàng chờ Worker rảnh như job thường — luôn nhớ <code>delay</code> chỉ là cận dưới ("không sớm hơn"), không phải đồng hồ báo thức chính xác từng mili-giây.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Thao tác trên job trễ</th>
      <th>BullMQ làm gì trong Redis</th>
      <th>Tình huống trong LabFlow</th>
      <th>Lưu ý quan trọng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>queue.add(name, data, { delay })</code></td>
      <td>Thêm vào <code>ZSET :delayed</code> theo <code>Date.now() + delay</code> của máy Producer</td>
      <td>Hẹn nhắc lịch 24 giờ trước giờ học khi vừa tạo đơn</td>
      <td>Không dùng chung với <code>repeat</code> kiểu cũ nếu thiếu <code>repeat.count</code></td>
    </tr>
    <tr>
      <td><code>await job.changeDelay(ms)</code></td>
      <td><code>ZREM</code> + <code>ZADD :delayed</code> với mốc tính từ <code>Date.now()</code> <strong>hiện tại</strong> + <code>ms</code></td>
      <td>Sinh viên đổi giờ học sang ca/ngày khác</td>
      <td>Ném lỗi nếu job đã rời trạng thái <code>delayed</code> (đang <code>active</code> hoặc đã <code>completed</code>)</td>
    </tr>
    <tr>
      <td><code>await job.promote()</code></td>
      <td>Gỡ khỏi <code>:delayed</code>, đặt <code>delay = 0</code>, đẩy vào <code>:wait</code> hoặc <code>:prioritized</code></td>
      <td>Giảng viên/Admin bấm "Gửi nhắc ngay bây giờ"</td>
      <td>Giữ nguyên mức <code>priority</code> của job; ném lỗi nếu không còn ở <code>:delayed</code></td>
    </tr>
    <tr>
      <td><code>await job.remove()</code> / <code>queue.remove(id)</code></td>
      <td>Xoá khỏi <code>:delayed</code> và xoá sạch khoá Hash của job</td>
      <td>Sinh viên huỷ đặt phòng trước giờ nhắc</td>
      <td>Từ chối xoá nếu job đang bị khoá (<code>active</code>) giữa lúc chạy</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng <code>changeDelay()</code> cộng dồn vào delay cũ, hoặc quên lệch đồng hồ giữa các máy chủ (clock skew).</strong> Có hai lỗi rất hay gặp với <code>delay</code>. Thứ nhất, <code>job.changeDelay(300)</code> luôn đặt mốc chạy sau 300 ms tính từ <strong>thời điểm hiện tại</strong> (<code>Date.now()</code>), thay thế hoàn toàn phần delay còn lại trước đó — đã kiểm chứng trong <code>commands/changeDelay-4.lua</code>. Thứ hai, BullMQ lấy <code>timestamp = Date.now()</code> ở máy <em>Producer</em> (Node.js) và so mốc tới hạn bằng <code>Date.now()</code> ở máy <em>Worker</em> (không dùng đồng hồ nội bộ của Redis). Nếu container API và máy chạy Worker bị lệch giờ hệ thống 90 giây do không đồng bộ NTP (Network Time Protocol — giao thức đồng bộ giờ mạng), mọi job hẹn giờ sẽ nổ sớm hoặc muộn đúng 90 giây. Luôn bật đồng bộ NTP trên mọi máy chủ.</p></div>

<p><strong>Chạy thử trên máy của bạn (macOS / Windows / Linux):</strong> Mọi con số đo thời gian và RAM trong bài đều lấy từ máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — trên máy bạn sẽ chênh nhẹ tuỳ hệ điều hành và trình cấp phát bộ nhớ). Cả ba kịch bản là tệp <code>.mjs</code> tiêu chuẩn (nếu bạn tự viết lại bằng <code>.ts</code> chỉ dùng cú pháp kiểu xoá được, Node chạy thẳng <code>.ts</code> từ bản 22.18+ / 23.6+, còn bản 22 cũ hơn cần thêm cờ <code>--experimental-strip-types</code>). Khi đem sang dự án riêng ngoài thư mục này, bạn bỏ <code>batRedisTam</code> và <code>r.tat()</code>, trỏ <code>connection</code> (và cả client <code>new Redis(...)</code> tên <code>raw</code>) vào Redis Docker <code>redis-queue</code> cổng <code>6380</code> kèm <code>password: 'dev_queue_secret'</code> (từ <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">Bài 0.2</a>), và gọi <code>await queue.obliterate({ force: true })</code> giữa các lần chạy.</p>

<p>Hãy chạy thật <strong>Demo 1</strong> trên Redis sống để tận mắt thấy cả bốn thao tác trên job nhắc lịch LabFlow — kể cả việc giải mã score dịch bit <code>targetMs * 4096 + counter</code> trong <code>:delayed</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-1-4-tuy-chon/01-delay-doi-lich-va-promote.mjs</span>
<span class="tok-comment">// Demo 1: Vòng đời job trễ (delay), giải mã score ZSET :delayed, đổi lịch bằng changeDelay(),</span>
<span class="tok-comment">// đẩy chạy ngay bằng promote(), huỷ nhắc bằng remove(), và kết hợp delay + priority.</span>
import { Queue, Worker } from 'bullmq';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const PORT = 18641;
const timer = setTimeout(() =&gt; process.exit(1), 20000);
timer.unref();

const r = await batRedisTam(PORT, ['--maxmemory-policy', 'noeviction']);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
const raw = new Redis({ host: '127.0.0.1', port: r.port });
const queue = new Queue('labflow-reminders', { connection });
let worker;

try {
  const t0 = Date.now();
  const rel = () =&gt; &#96;+&#36;{String(Date.now() - t0).padStart(4, ' ')}ms&#96;;

  <span class="tok-comment">// Đẩy 4 job nhắc lịch đặt phòng với các mốc delay khác nhau</span>
  const jKeep = await queue.add(
    'send-reminder',
    { bookingId: 'BK-201', note: 'nhắc bình thường' },
    { jobId: 'remind-BK-201', delay: 650 },
  );
  const jResched = await queue.add(
    'send-reminder',
    { bookingId: 'BK-202', note: 'sẽ dời sớm hơn' },
    { jobId: 'remind-BK-202', delay: 4000 },
  );
  const jPromote = await queue.add(
    'send-reminder',
    { bookingId: 'BK-203', note: 'admin bấm gửi ngay' },
    { jobId: 'remind-BK-203', delay: 5000, priority: 2 },
  );
  const jCancel = await queue.add(
    'send-reminder',
    { bookingId: 'BK-204', note: 'sinh viên huỷ phòng' },
    { jobId: 'remind-BK-204', delay: 5000 },
  );

  console.log('=== T=0: Đã xếp 4 job vào ZSET :delayed ===');
  const delayedRaw = await raw.zrange('bull:labflow-reminders:delayed', 0, -1, 'WITHSCORES');
  for (let i = 0; i &lt; delayedRaw.length; i += 2) {
    const id = delayedRaw[i];
    const score = Number(delayedRaw[i + 1]);
    const targetMs = Math.floor(score / 4096);
    const counter = score % 4096;
    console.log(&#96;  &#36;{id} | score=&#36;{score} | dự kiến chạy sau ~&#36;{targetMs - t0}ms (counter=&#36;{counter})&#96;);
  }

  <span class="tok-comment">// Mở Worker xử lý các job tới hạn</span>
  const executed = [];
  const allExpectedDone = new Promise((resolve) =&gt; {
    worker = new Worker(
      'labflow-reminders',
      async (job) =&gt; {
        const line = &#96;&#36;{rel()} | [Worker] Chạy &#36;{job.id} (&#36;{job.data.note}) | priority=&#36;{job.opts.priority ?? 0}&#96;;
        console.log(line);
        executed.push(job.id);
        return { remindedAt: Date.now() };
      },
      { connection, concurrency: 2 },
    );
    worker.on('error', (err) =&gt; console.error('[Worker] LỖI:', err.message));
    worker.on('completed', () =&gt; {
      if (executed.length === 3) resolve();
    });
  });

  <span class="tok-comment">// Sau 150ms: thực hiện 3 thao tác nghiệp vụ lên 3 job đang chờ trong :delayed</span>
  await new Promise((res) =&gt; setTimeout(res, 150));
  console.log(&#96;&#92;n=== &#36;{rel()}: Sinh viên đổi lịch / huỷ phòng &amp; Admin bấm gửi ngay ===&#96;);

  <span class="tok-comment">// 1) Admin bấm "Nhắc ngay" cho BK-203 (đang delay 5000ms, có priority=2)</span>
  await jPromote.promote();
  console.log(&#96;  promote(&#36;{jPromote.id}) -&gt; chuyển ngay khỏi :delayed (delay=&#36;{jPromote.delay})&#96;);

  <span class="tok-comment">// 2) Sinh viên đổi lịch BK-202 sớm hơn -&gt; đặt lại delay=250ms tính từ LÚC NÀY (không cộng vào 4000ms)</span>
  await jResched.changeDelay(250);
  console.log(&#96;  changeDelay(&#36;{jResched.id}, 250) -&gt; dời lịch chạy sau 250ms tính từ hiện tại&#96;);

  <span class="tok-comment">// 3) Sinh viên huỷ phòng BK-204 -&gt; xoá hẳn khỏi :delayed</span>
  await jCancel.remove();
  console.log(&#96;  remove(&#36;{jCancel.id}) -&gt; huỷ job, trạng thái mới=&#36;{await queue.getJobState(jCancel.id)}&#96;);

  await allExpectedDone;

  <span class="tok-comment">// Kiểm chứng: gọi changeDelay() trên job đã completed sẽ báo lỗi</span>
  console.log('&#92;n=== Kiểm chứng sau khi chạy xong ===');
  console.log('Danh sách job thực sự đã chạy:', executed.join(' -&gt; '));
  console.log('Số job còn trong :delayed =', await raw.zcard('bull:labflow-reminders:delayed'));
  try {
    await jKeep.changeDelay(1000);
  } catch (err) {
    console.log('Gọi changeDelay() sau khi job đã xong -&gt; LỖI:', err.message);
  }
} finally {
  if (worker) await worker.close();
  await queue.close();
  await raw.quit();
  await r.tat();
}</code></pre>

<div class="out">=== T=0: Đã xếp 4 job vào ZSET :delayed ===
  remind-BK-201 | score=7357090020507648 | dự kiến chạy sau ~656ms (counter=0)
  remind-BK-202 | score=7357090034237440 | dự kiến chạy sau ~4008ms (counter=0)
  remind-BK-203 | score=7357090038333440 | dự kiến chạy sau ~5008ms (counter=0)
  remind-BK-204 | score=7357090038333441 | dự kiến chạy sau ~5008ms (counter=1)

=== + 162ms: Sinh viên đổi lịch / huỷ phòng &amp; Admin bấm gửi ngay ===
  promote(remind-BK-203) -&gt; chuyển ngay khỏi :delayed (delay=0)
  changeDelay(remind-BK-202, 250) -&gt; dời lịch chạy sau 250ms tính từ hiện tại
+ 163ms | [Worker] Chạy remind-BK-203 (admin bấm gửi ngay) | priority=2
  remove(remind-BK-204) -&gt; huỷ job, trạng thái mới=unknown
+ 464ms | [Worker] Chạy remind-BK-202 (sẽ dời sớm hơn) | priority=0
+ 666ms | [Worker] Chạy remind-BK-201 (nhắc bình thường) | priority=0

=== Kiểm chứng sau khi chạy xong ===
Danh sách job thực sự đã chạy: remind-BK-203 -&gt; remind-BK-202 -&gt; remind-BK-201
Số job còn trong :delayed = 0
Gọi changeDelay() sau khi job đã xong -&gt; LỖI: Job remind-BK-201 is not in the delayed state. changeDelay</div>

<p>Nhìn kỹ hai chi tiết cực hay trong lần chạy thật này (đo trên máy soạn macOS arm64, Node v26.8.1 — một lần chạy): thứ nhất, <code>remind-BK-203</code> và <code>remind-BK-204</code> rơi trúng vào cùng một mili-giây (<code>~5008ms</code>), nên công thức dịch bit tự tăng phần đuôi từ <code>counter=0</code> lên <code>counter=1</code> (<code>...3440</code> vs <code>...3441</code>) để giữ nguyên thứ tự thêm vào. Thứ hai, <code>promote()</code> kéo <code>remind-BK-203</code> ra khỏi <code>:delayed</code> để chạy ngay sau đúng 1 ms (<code>+163ms</code>), <code>changeDelay(250)</code> giúp <code>remind-BK-202</code> nổ lúc <code>+464ms</code> (vượt lên trước <code>remind-BK-201</code> lúc <code>+666ms</code> dù ban đầu bị hẹn tới 4.000 ms), còn <code>remove()</code> huỷ sạch <code>remind-BK-204</code> không chạy. Ta sẽ ghép phần này thành luồng nhắc lịch 24 giờ đầy đủ ở <a href="/courses/background-jobs/learn?lessonSlug=job-4-3-nhac-lich">Bài 4.3</a>.</p>

<h3>2. Ưu tiên (<code>priority</code>) và <code>lifo</code> chuyên sâu: cái bẫy <code>priority: 0</code> chen trước <code>priority: 1</code>, điểm số 53-bit và nạn bỏ đói</h3>
<p>Hãy liên tưởng tới phòng cấp cứu bệnh viện so với hàng chờ khám thường. Trong BullMQ 5, <code>priority</code> nhận số nguyên từ <code>0</code> đến <code>2.097.151</code> (<code>2 ** 21 - 1</code>, hằng số <code>PRIORITY_LIMIT</code> trong <code>classes/job.js</code>). Vì sao <code>PRIORITY_LIMIT</code> dừng đúng ở 21 bit? Bởi Redis Sorted Set lưu score bằng số thực dấu phẩy động IEEE 754 <code>double</code>, chỉ biểu diễn chính xác số nguyên tới <strong>53 bit</strong> (<code>2^53 - 1</code>, tương ứng <code>Number.MAX_SAFE_INTEGER</code> trong JavaScript); BullMQ ghép đúng <strong>21 bit</strong> cho <code>priority</code> ở phía trên và <strong>32 bit</strong> cho bộ đếm FIFO <code>:pc</code> ở phía dưới (<code>21 + 32 = 53 bit</code>) để score không bị làm tròn mất chính xác. Truyền số thập phân như <code>1.5</code> hoặc số vượt quá <code>2.097.151</code> sẽ văng lỗi ngay phía Producer trước khi chạm tới Redis. Trong nhóm job có đặt ưu tiên (<code>1</code> đến <code>2.097.151</code>), <strong>số nhỏ hơn chạy trước</strong> (<code>1</code> thắng <code>2</code>, và <code>2</code> thắng <code>10</code>).</p>
<p>Và đây là cơ chế bên trong làm cả nhiều lập trình viên Node.js đi làm lâu năm cũng bất ngờ. Mở tệp <code>commands/includes/fetchNextJob.lua</code> (dòng 59–86) của BullMQ 5.81.6: BullMQ <em>không</em> để job không có ưu tiên và job có ưu tiên chung một cấu trúc dữ liệu!</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. LIST <code>:wait</code> (priority = 0 / bỏ trống)</span><span class="lz-v">Job thêm <em>không truyền</em> <code>priority</code> (hoặc đặt <code>priority: 0</code>) đi vào một Redis <code>LIST</code> thường (đẩy/lấy <code>O(1)</code>). Kịch bản <code>fetchNextJob.lua</code> gọi <code>RPOPLPUSH :wait :active</code> <strong>TRƯỚC TIÊN</strong>.</span></div>
  <div class="lz-layer"><span class="lz-k">2. ZSET <code>:prioritized</code> (priority = 1..2.097.151)</span><span class="lz-v">Job có <code>priority &gt;= 1</code> đi vào Redis Sorted Set (<code>O(log N)</code>) với score <code>priority * 2^32 + INCR(:pc) % 2^32</code> (nhờ bộ đếm <code>:pc</code> ở 32 bit thấp nên các job cùng mức ưu tiên vẫn chạy đúng thứ tự FIFO). Worker chỉ lấy từ <code>:prioritized</code> <strong>SAU KHI <code>:wait</code> ĐÃ RỖNG</strong>.</span></div>
  <div class="lz-layer"><span class="lz-k">3. LIST <code>:wait</code> với <code>lifo: true</code></span><span class="lz-v">Thay vì <code>LPUSH</code> (xếp cuối hàng), BullMQ gọi <code>RPUSH</code> (đặt ngay đầu ra của <code>RPOPLPUSH</code>), biến hàng đợi thành vào sau ra trước (LIFO — Last-In, First-Out), hữu ích khi người dùng chỉ cần ảnh xem trước bản mới nhất. Lưu ý: lúc <code>queue.add()</code>, <code>lifo: true</code> <strong>chỉ có tác dụng khi <code>priority = 0</code></strong> (nằm ở <code>LIST :wait</code>) và bị bỏ qua hoàn toàn nếu job đi vào <code>ZSET :prioritized</code> do có <code>priority &gt; 0</code> — kể cả từ <code>defaultJobOptions</code> (trừ khi bạn gọi <code>job.changePriority({ priority, lifo: true })</code>).</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên đặt <code>priority</code> cho việc thường khiến việc thường CHEN LÊN TRƯỚC cả <code>priority: 1</code>!</strong> Giả sử hàng đợi email của LabFlow vừa gửi bản tin tổng hợp (digest) vừa gửi mã OTP mở phòng lab khẩn cấp. Lập trình viên để nguyên code cũ của bản tin (<code>queue.add('digest', data)</code> → mặc định <code>priority: 0</code> → chui vào <code>LIST :wait</code>), rồi chỉ thêm <code>{ priority: 1 }</code> cho job OTP khẩn (→ chui vào <code>ZSET :prioritized</code>). Vì <code>fetchNextJob.lua</code> rút cạn <code>:wait</code> trước rồi mới nhìn sang <code>:prioritized</code>, <strong>toàn bộ đống bản tin sẽ chạy TRƯỚC mã OTP khẩn!</strong> Quy tắc vàng: một khi hàng đợi đã dùng <code>priority</code>, MỌI job trong hàng đợi đó đều phải có số <code>priority &gt;= 1</code> tường minh (vd <code>1</code> = khẩn, <code>5</code> = bình thường, <code>10</code> = hàng loạt) — cách an toàn nhất là đặt sẵn <code>priority: 5</code> trong <code>defaultJobOptions</code> của <code>Queue</code>.</p></div>

<p>Hai chi tiết thực chiến nữa bạn nên nắm rõ trước khi dùng <code>priority</code> trên production:</p>
<ul>
  <li><strong><code>job.changePriority({ priority, lifo })</code> cập nhật <code>job.priority</code>, KHÔNG sửa <code>job.opts.priority</code>:</strong> Kiểm từ <code>commands/changePriority-7.lua</code> (dòng 63), BullMQ chuyển vị trí job trong <code>:prioritized</code> (hoặc giữa <code>:wait</code> và <code>:prioritized</code>) rồi chạy <code>HSET jobKey "priority" newPriority</code>. Trường JSON <code>opts</code> ban đầu giữ nguyên — nên trong Worker, luôn đọc <code>job.priority</code> nếu bạn cần mức ưu tiên hiện hành.</li>
  <li><strong>Cái giá hiệu năng và nạn bỏ đói (starvation):</strong> Dùng <code>:prioritized</code> biến thao tác <code>O(1)</code> của <code>LIST</code> thành <code>O(log N)</code> của Sorted Set kèm thêm lệnh <code>INCR :pc</code>. Quan trọng hơn, chỉ dùng <code>priority</code> có thể gây <strong>bỏ đói (starvation)</strong> — nếu dòng job <code>priority: 1</code> đổ vào không ngừng, job <code>priority: 10</code> có thể đợi mãi không tới lượt — và ưu tiên cũng không bao giờ cắt ngang một job đang <code>active</code>. Khi việc khẩn và việc hàng loạt cần tách biệt cứng, hãy chia thành hai hàng đợi với hai Worker riêng (ta sẽ học kỹ về công bằng và phân làn ở <a href="/courses/background-jobs/learn?lessonSlug=job-5-3-uu-tien">Bài 5.3</a>).</li>
</ul>

<p>Chạy thật <strong>Demo 2</strong> để chứng kiến tận mắt cái bẫy <code>priority: 0</code>, cách sửa kèm <code>changePriority()</code> động, hai lỗi vượt miền giá trị và chế độ <code>lifo: true</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-1-4-tuy-chon/02-priority-bay-0-va-lifo.mjs</span>
<span class="tok-comment">// Demo 2: Bẫy priority=0 (không đặt) chạy TRƯỚC priority=1 trong BullMQ 5,</span>
<span class="tok-comment">// cách gán priority đúng + changePriority() động, giới hạn priority, và lifo: true.</span>
import { Queue, Worker } from 'bullmq';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const PORT = 18642;
const timer = setTimeout(() =&gt; process.exit(1), 20000);
timer.unref();

const r = await batRedisTam(PORT, ['--maxmemory-policy', 'noeviction']);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
const raw = new Redis({ host: '127.0.0.1', port: r.port });

const qTrap = new Queue('labflow-prio-trap', { connection });
const qFixed = new Queue('labflow-prio-fixed', { connection });
const qLifo = new Queue('labflow-lifo-preview', { connection });
let wTrap;
let wFixed;
let wLifo;

function drainWithSingleWorker(queueName, expectedCount) {
  const order = [];
  let workerRef;
  const done = new Promise((resolve) =&gt; {
    workerRef = new Worker(
      queueName,
      async (job) =&gt; {
        const initP = job.opts.priority ?? 0;
        const tag = job.priority !== initP ? &#96;p=&#36;{job.priority}, opts=&#36;{initP}&#96; : &#96;p=&#36;{job.priority}&#96;;
        order.push(&#96;&#36;{job.id}(&#36;{tag})&#96;);
        return { ok: true };
      },
      { connection, concurrency: 1 },
    );
    workerRef.on('error', (err) =&gt; console.error(&#96;[&#36;{queueName}] LỖI:&#96;, err.message));
    workerRef.on('completed', () =&gt; {
      if (order.length === expectedCount) resolve();
    });
  });
  return {
    done,
    order,
    close: () =&gt; workerRef.close(),
  };
}

try {
  <span class="tok-comment">// PHẦN A: BẪY priority mặc định (0) chạy TRƯỚC priority: 1</span>
  console.log('=== PHẦN A: Bẫy priority=0 (không đặt) chen TRƯỚC priority=1 ===');
  await qTrap.add('digest', { kind: 'digest' }, { jobId: 'digest-1' });
  await qTrap.add('digest', { kind: 'digest' }, { jobId: 'digest-2' });
  await qTrap.add('otp', { kind: 'otp' }, { jobId: 'urgent-otp-1', priority: 1 });
  await qTrap.add('otp', { kind: 'otp' }, { jobId: 'urgent-otp-2', priority: 1 });

  console.log('Trong Redis trước khi Worker chạy:');
  console.log('  LIST :wait        =', await raw.lrange('bull:labflow-prio-trap:wait', 0, -1));
  console.log('  ZSET :prioritized =', await raw.zrange('bull:labflow-prio-trap:prioritized', 0, -1, 'WITHSCORES'));

  wTrap = drainWithSingleWorker('labflow-prio-trap', 4);
  await wTrap.done;
  console.log('Thứ tự chạy thực tế:', wTrap.order.join(' -&gt; '));

  <span class="tok-comment">// PHẦN B: Đặt priority tường minh cho MỌI job + changePriority() động + lỗi validate</span>
  console.log('&#92;n=== PHẦN B: Gán priority tường minh (1..10) + changePriority() động ===');
  const jReport = await qFixed.add('report', {}, { jobId: 'report-low', priority: 10 });
  await qFixed.add('notify', {}, { jobId: 'notify-norm-1', priority: 5 });
  await qFixed.add('notify', {}, { jobId: 'notify-norm-2', priority: 5 });
  await qFixed.add('alert', {}, { jobId: 'alert-vip', priority: 1 });

  <span class="tok-comment">// Nâng độ ưu tiên của report-low từ 10 lên 2 trước khi Worker bốc</span>
  await jReport.changePriority({ priority: 2 });
  console.log('Đã gọi changePriority({ priority: 2 }) cho report-low');

  const prioScores = await raw.zrange('bull:labflow-prio-fixed:prioritized', 0, -1, 'WITHSCORES');
  for (let i = 0; i &lt; prioScores.length; i += 2) {
    const id = prioScores[i];
    const score = Number(prioScores[i + 1]);
    const prio = Math.floor(score / 4294967296);
    const seq = score % 4294967296;
    console.log(&#96;  ZSET :prioritized -&gt; &#36;{id.padEnd(14)} | priority=&#36;{prio} | counter=&#36;{seq}&#96;);
  }

  wFixed = drainWithSingleWorker('labflow-prio-fixed', 4);
  await wFixed.done;
  console.log('Thứ tự chạy thực tế:', wFixed.order.join(' -&gt; '));

  console.log('&#92;n=== Kiểm tra miền giá trị priority hợp lệ (0..2097151) ===');
  for (const badPrio of [1.5, 2097152]) {
    try {
      await qFixed.add('bad', {}, { priority: badPrio });
    } catch (err) {
      console.log(&#96;  priority=&#36;{badPrio} -&gt; LỖI: &#36;{err.message}&#96;);
    }
  }

  <span class="tok-comment">// PHẦN C: lifo: true (Last-In, First-Out — bản mới nhất xử lý trước)</span>
  console.log('&#92;n=== PHẦN C: lifo: true (vào sau ra trước) ===');
  await qLifo.add('preview', { ver: 1 }, { jobId: 'preview-v1', lifo: true });
  await qLifo.add('preview', { ver: 2 }, { jobId: 'preview-v2', lifo: true });
  await qLifo.add('preview', { ver: 3 }, { jobId: 'preview-v3', lifo: true });

  wLifo = drainWithSingleWorker('labflow-lifo-preview', 3);
  await wLifo.done;
  console.log('Thứ tự chạy LIFO:', wLifo.order.join(' -&gt; '));
} finally {
  if (wTrap) await wTrap.close();
  if (wFixed) await wFixed.close();
  if (wLifo) await wLifo.close();
  await qTrap.close();
  await qFixed.close();
  await qLifo.close();
  await raw.quit();
  await r.tat();
}</code></pre>

<div class="out">=== PHẦN A: Bẫy priority=0 (không đặt) chen TRƯỚC priority=1 ===
Trong Redis trước khi Worker chạy:
  LIST :wait        = [ 'digest-2', 'digest-1' ]
  ZSET :prioritized = [ 'urgent-otp-1', '4294967297', 'urgent-otp-2', '4294967298' ]
Thứ tự chạy thực tế: digest-1(p=0) -&gt; digest-2(p=0) -&gt; urgent-otp-1(p=1) -&gt; urgent-otp-2(p=1)

=== PHẦN B: Gán priority tường minh (1..10) + changePriority() động ===
Đã gọi changePriority({ priority: 2 }) cho report-low
  ZSET :prioritized -&gt; alert-vip      | priority=1 | counter=4
  ZSET :prioritized -&gt; report-low     | priority=2 | counter=5
  ZSET :prioritized -&gt; notify-norm-1  | priority=5 | counter=2
  ZSET :prioritized -&gt; notify-norm-2  | priority=5 | counter=3
Thứ tự chạy thực tế: alert-vip(p=1) -&gt; report-low(p=2, opts=10) -&gt; notify-norm-1(p=5) -&gt; notify-norm-2(p=5)

=== Kiểm tra miền giá trị priority hợp lệ (0..2097151) ===
  priority=1.5 -&gt; LỖI: Priority should not be float
  priority=2097152 -&gt; LỖI: Priority should be between 0 and 2097151

=== PHẦN C: lifo: true (vào sau ra trước) ===
Thứ tự chạy LIFO: preview-v3(p=0) -&gt; preview-v2(p=0) -&gt; preview-v1(p=0)</div>

<p>Từng dòng output đều tự nói lên tất cả: ở Phần A, <code>digest-1</code> và <code>digest-2</code> chạy sạch trước cả <code>urgent-otp-1</code> vì chúng nằm trong <code>LIST :wait</code> còn OTP nằm trong <code>ZSET :prioritized</code> (để ý score <code>4294967297 = 1 * 2^32 + 1</code>). Ở Phần B, khi mọi job đều có số ưu tiên dương, <code>report-low</code> nhảy lên vị trí thứ 2 ngay sau <code>changePriority({ priority: 2 })</code> — và in ra <code>p=2, opts=10</code>, chứng minh trực tiếp rằng <code>job.priority</code> phản ánh mức ưu tiên mới còn <code>job.opts.priority</code> giữ nguyên bản chụp lúc thêm job! Trong khi đó <code>notify-norm-1</code> và <code>notify-norm-2</code> (cùng <code>priority: 5</code>) vẫn chạy đúng thứ tự FIFO nhờ <code>counter=2</code> và <code>counter=3</code>.</p>

<h3>3. <code>removeOnComplete</code>, <code>removeOnFail</code> và cái giá bộ nhớ RAM trong Redis</h3>
<p>Hãy tưởng tượng lịch sử job đã chạy xong giống như xấp phiếu order in giấy chất trên quầy bếp. Giữ lại phiếu của một giờ gần nhất giúp bạn tra nhanh "bàn 4 nhận món chưa?"; nhưng giữ lại phiếu của cả ba năm trên đúng cái bàn nhỏ đó sẽ chôn vùi cả gian bếp. Mặc định trong BullMQ, cả <code>removeOnComplete</code> lẫn <code>removeOnFail</code> đều là <code>false</code> — nghĩa là <strong>mọi Hash job và mục trong tập <code>:completed</code>/<code>:failed</code> nằm lại trong RAM Redis mãi mãi</strong> cho đến ngày Redis đụng trần <code>maxmemory</code> và từ chối mọi lệnh ghi dưới chính sách <code>noeviction</code> (<a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Redis Bài 9.2</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Bài 8.3</a>).</p>
<p>BullMQ 5 cung cấp bốn dạng cấu hình cho <code>removeOnComplete</code> / <code>removeOnFail</code> ở cấp từng job hoặc <code>defaultJobOptions</code> (kiểm từ <code>interfaces/base-job-options.d.ts</code> và <code>types/keep-jobs.d.ts</code>):</p>
<ul>
  <li><code>false</code> (mặc định): giữ vĩnh viễn. Rất nguy hiểm trên hàng đợi bận ở production.</li>
  <li><code>true</code>: xoá sạch Hash job và mục trong <code>:completed</code> ngay khoảnh khắc job kết thúc (tương đương <code>{ count: 0 }</code>). Cẩn thận: làm gãy cơ chế frontend hỏi trạng thái (<code>getJobState()</code> trả <code>'unknown'</code>, <a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">Bài 1.1</a>), vẫn ghi <code>returnvalue</code> vào Stream <code>:events</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">Bài 1.3</a>), và làm mất lớp chặn trùng bằng <code>jobId</code> (Mục 4 dưới đây).</li>
  <li><code>number</code> (vd <code>1000</code>): cách viết gọn của <code>{ count: 1000 }</code> — chỉ giữ tối đa 1.000 job mới nhất.</li>
  <li>Object <code>KeepJobs</code> dạng <code>{ age?, count?, limit? }</code>: lựa chọn tiêu chuẩn cho production. <strong><code>age</code> tính bằng GIÂY</strong> (KHÔNG phải mili-giây! Gõ nhầm <code>3600000</code> là bạn đang giữ job suốt 41 ngày thay vì 1 giờ). Khi đặt <strong>cả</strong> <code>age</code> lẫn <code>count</code> (vd <code>{ age: 3600, count: 1000 }</code>), kịch bản <code>moveToFinished-14.lua</code> chạy <code>removeJobsByMaxAge</code> <em>rồi chạy tiếp</em> <code>removeJobsByMaxCount</code> — nghĩa là một job chỉ được giữ lại khi thoả <strong>CẢ HAI</strong> điều kiện (bị xoá ngay khi quá 1 giờ <em>hoặc</em> lọt ra ngoài top 1.000 mới nhất). Tham số <code>limit</code> (mặc định <code>1000</code>) chặn số job xoá tối đa trong một lượt Lua để đợt dọn lớn không làm đứng hình Redis.</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Ưu tiên cao nhất: cấp từng job <code>queue.add(name, data, opts)</code></div><div class="lz-nsub">Đặt <code>removeOnComplete</code>/<code>removeOnFail</code> ngay lúc thêm job sẽ ghi đè cả mặc định của Queue lẫn cấu hình của Worker (kiểm từ <code>scripts.js:getKeepJobs</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tầng giữa: <code>new Queue(name, { defaultJobOptions })</code></div><div class="lz-nsub">Được gộp sẵn vào <code>opts</code> của mỗi job lúc đẩy vào hàng đợi. Đây là nơi chuẩn nhất để đặt quy chuẩn giữ lịch sử cho cả đội — lưu ý đổi sau này chỉ áp cho <em>job thêm mới</em>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tầng dự phòng: <code>new Worker(name, fn, { removeOnComplete, removeOnFail })</code></div><div class="lz-nsub">Chỉ nhận object <code>KeepJobs</code> (vd <code>{ age: 3600, count: 500 }</code>) và chỉ có tác dụng khi job đó để <code>undefined</code>. Hữu ích để siết bộ nhớ phía Worker mà không phải sửa Producer, miễn Producer không ghi cứng <code>false</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Quét dọn chủ động: <code>queue.clean(graceMs, limit, 'completed' | 'failed')</code></div><div class="lz-nsub">Cần dùng cho các hàng đợi ít chạy vì BullMQ không có bộ hẹn giờ chạy nền — chú ý tham số <code>graceMs</code> ở đây tính bằng <strong>mili-giây</strong>, ngược đơn vị với <code>KeepJobs.age</code> tính bằng giây!</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng <code>removeOnComplete: { age: 3600 }</code> là đặt TTL tự xoá của Redis, hoặc nhầm giây với mili-giây.</strong> BullMQ <strong>KHÔNG</strong> gắn lệnh <code>EXPIRE</code> của Redis lên Hash job và <strong>KHÔNG</strong> có đồng hồ chạy nền đi dọn job quá tuổi. Việc dọn diễn ra theo kiểu <em>lười (lazy eviction)</em> bên trong <code>moveToFinished-14.lua</code>, chỉ chạy mỗi khi có một job khác cùng kết cục (<code>completed</code> hoặc <code>failed</code>) vừa kết thúc. Nếu hàng đợi xuất hoá đơn chạy xong 500 job tối thứ Sáu rồi im ắng suốt cuối tuần, cả 500 job vẫn nằm nguyên trong RAM tới sáng thứ Hai khi có job mới chạy xong — trừ khi bạn tự gọi <code>queue.clean()</code> theo lịch bảo trì. Và nhớ soi kỹ đơn vị: <code>KeepJobs.age</code> tính bằng <strong>giây</strong> (<code>3600</code> = 1 giờ), còn <code>delay</code> và <code>queue.clean(grace)</code> tính bằng <strong>mili-giây</strong> (<code>3_600_000</code> = 1 giờ).</p></div>

<h3>4. <code>jobId</code> tự đặt: tra cứu theo ID nghiệp vụ, quy tắc cấm và hai cái bẫy chống trùng</h3>
<p>Mặc định BullMQ tự sinh ID dạng số nguyên tăng dần (<code>1</code>, <code>2</code>, <code>3</code>…) bằng <code>INCR bull:&lt;queue&gt;:id</code>. Khi bạn chủ động truyền <code>{ jobId: 'remind-BK-201-24h' }</code>, bạn nhận được ngay hai lợi thế lớn:</p>
<ol>
  <li><strong>Tra cứu O(1) trực tiếp mà không cần thêm cột trong CSDL:</strong> Khi sinh viên đổi lịch hoặc huỷ đơn <code>BK-201</code>, API tự ghép lại đúng chuỗi <code>'remind-BK-201-24h'</code> rồi gọi <code>await queue.getJob('remind-BK-201-24h')</code> để dời giờ (<code>changeDelay</code>) hoặc huỷ (<code>remove</code>).</li>
  <li><strong>Chặn trùng nguyên tử ngay trong Redis:</strong> Bên trong <code>addStandardJob-9.lua</code> và <code>addDelayedJob-6.lua</code>, trước khi tạo job mới BullMQ kiểm tra <code>if redis.call("EXISTS", jobIdKey) == 1</code>. Nếu khoá Hash đó đang tồn tại trong Redis — ở <em>bất kỳ</em> trạng thái nào (<code>waiting</code>, <code>delayed</code>, <code>active</code>, <code>completed</code> hay <code>failed</code>) — BullMQ chạy <code>handleDuplicatedJob.lua</code>: <strong>không ghi đè <code>job.data</code></strong>, <strong>không thêm bản thứ hai</strong>, bắn sự kiện <code>'duplicated'</code> lên Stream <code>:events</code>, và lặng lẽ trả về đối tượng <code>Job</code> mang chính ID cũ đó.</li>
</ol>
<p>BullMQ 5 siết <strong>hai quy tắc đặt tên bắt buộc</strong> cho <code>jobId</code> tự đặt (kiểm trực tiếp tại <code>classes/job.js</code> dòng 1064–1074):</p>
<ul>
  <li><strong>Cấm chuỗi thuần số nguyên</strong> (<code>'123'</code>, <code>'42'</code>) → ném <code>Error: Custom Id cannot be integers</code>, tránh đụng trực tiếp với bộ đếm tự tăng <code>:id</code> của BullMQ.</li>
  <li><strong>Cấm dấu hai chấm <code>:</code></strong> (<code>'booking:BK-301'</code>) → ném <code>Error: Custom Id cannot contain :</code>, vì BullMQ dùng <code>:</code> để phân tách các khoá Redis (bản 5.81.6 còn tạm chừa ngoại lệ chuỗi đúng 3 đoạn <code>a:b:c</code> cho tương thích ngược với repeatable job đời cũ kèm chú thích <code>TODO</code> sẽ bỏ ở bản phá vỡ kế tiếp — tuyệt đối đừng dùng <code>:</code> trong ID của bạn; hãy dùng dấu gạch nối <code>-</code> hoặc gạch dưới <code>_</code>).</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Trường hợp A</span><span class="lz-t">Khoá còn trong Redis</span><span class="lz-d"><code>EXISTS bull:q:confirm-BK-301 == 1</code> (waiting / delayed / active / completed / failed) → <code>handleDuplicatedJob</code> bỏ qua lượt gọi mới, phát sự kiện <code>duplicated</code>, trả về ID cũ.</span></div>
  <div class="lz-step"><span class="lz-k">Trường hợp B</span><span class="lz-t">Đã bị <code>removeOnComplete: true</code> xoá</span><span class="lz-d">Hash bị xoá ngay lúc job chạy xong → <code>EXISTS == 0</code> → gọi <code>queue.add()</code> lần hai cùng <code>jobId</code> sẽ <strong>tạo mới và CHẠY LẠI LẦN HAI!</strong></span></div>
  <div class="lz-step"><span class="lz-k">Trường hợp C</span><span class="lz-t">Đang kẹt ở <code>:failed</code></span><span class="lz-d">Với <code>removeOnFail: false</code>, Hash job lỗi vẫn còn trong Redis → gọi lại <code>queue.add()</code> cùng <code>jobId</code> bị <strong>nuốt im lặng</strong>; muốn chạy lại phải gọi <code>job.retry()</code> hoặc <code>job.remove()</code> trước.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — ghép <code>jobId</code> tự đặt với <code>removeOnComplete: true</code> (mất chống trùng) hoặc với <code>removeOnFail: false</code> (khoá cứng không cho thêm lại).</strong> Hai cái bẫy này là hai mặt của đúng một dòng kiểm tra <code>EXISTS jobIdKey == 1</code>. Nếu bạn dựa vào <code>jobId: 'confirm-BK-302'</code> để chặn gửi trùng email xác nhận MÀ LẠI đặt <code>removeOnComplete: true</code> cho đỡ tốn RAM, lá chắn biến mất ngay mili-giây job đầu chạy xong — webhook gửi lại hoặc người dùng bấm đúp sau đó sẽ bắn thêm email thứ hai! Ngược lại, nếu <code>invoice-BK-303</code> bị lỗi và nằm lại ở <code>:failed</code>, nút "Gửi lại" ở trang admin gọi <code>queue.add(..., { jobId: 'invoice-BK-303' })</code> sẽ trả về bình thường không báo lỗi gì mà thực chất <em>chẳng chạy gì cả</em>. Hãy giữ lịch sử trong một cửa sổ có trần (vd <code>removeOnComplete: { age: 3600, count: 5000 }</code>) nếu cần chặn trùng ngắn hạn bằng <code>jobId</code>, dùng tuỳ chọn <code>opts.deduplication</code> chuyên dụng của BullMQ 5 khi cần cửa sổ TTL/debounce (gộp các lượt gọi dồn dập liên tiếp để chỉ chạy một lượt sau khoảng lặng) độc lập (<a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">Bài 3.3</a>), và luôn chốt idempotency thật sự bằng ràng buộc trong PostgreSQL (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Bài 3.2</a>).</p></div>

<p>Hãy chạy thật <strong>Demo 3</strong> để đo toàn bộ Mục 3 và Mục 4 trên Redis sống: lượng RAM thật của 600 job dưới ba chế độ <code>removeOnComplete</code>, chứng minh dọn lười với <code>age: 1</code>, thứ tự ưu tiên Job thắng Worker, lỗi đặt tên <code>jobId</code>, sự kiện <code>duplicated</code> và cả hai cái bẫy:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-1-4-tuy-chon/03-remove-on-complete-ram-va-jobid.mjs</span>
<span class="tok-comment">// Demo 3: Đo RAM Redis giữa 3 chính sách removeOnComplete (false / count:50 / true),</span>
<span class="tok-comment">// chứng minh dọn lười (lazy eviction) với age, thứ tự ưu tiên Job &gt; Worker,</span>
<span class="tok-comment">// và hành vi jobId tự đặt (quy tắc cấm, chặn trùng, bẫy removeOnComplete:true &amp; failed).</span>
import { Queue, QueueEvents, Worker } from 'bullmq';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const PORT = 18643;
const timer = setTimeout(() =&gt; process.exit(1), 20000);
timer.unref();

async function getUsedMemory(client) {
  const info = await client.info('memory');
  const m = info.match(/used_memory:(&#92;d+)/);
  return m ? Number(m[1]) : 0;
}

async function runMemoryScenario(raw, connection, queueName, removeOnComplete, totalJobs) {
  await raw.flushdb();
  const memBefore = await getUsedMemory(raw);
  const queue = new Queue(queueName, {
    connection,
    defaultJobOptions: { removeOnComplete },
  });
  let worker;
  try {
    let doneCount = 0;
    const finished = new Promise((resolve) =&gt; {
      worker = new Worker(
        queueName,
        async (job) =&gt; ({ sentTo: &#96;sv&#36;{job.data.seq}@fpt.edu.vn&#96;, ok: true }),
        { connection, concurrency: 20 },
      );
      worker.on('error', (err) =&gt; console.error(&#96;[&#36;{queueName}] LỖI:&#96;, err.message));
      worker.on('completed', () =&gt; {
        if (++doneCount === totalJobs) resolve();
      });
    });

    const batch = [];
    for (let i = 1; i &lt;= totalJobs; i++) {
      batch.push({
        name: 'lab-confirm',
        data: {
          schemaVersion: 1,
          bookingId: &#96;BK-&#36;{1000 + i}&#96;,
          seq: i,
          room: 'Lab-302',
          slot: '2026-12-03T07:30:00+07:00',
          note: 'Xác nhận đặt phòng thực hành LabFlow Notify cho sinh viên FPTU',
        },
      });
    }
    await queue.addBulk(batch);
    await finished;

    const memAfter = await getUsedMemory(raw);
    const dbSize = await raw.dbsize();
    const completedCount = await queue.getCompletedCount();
    const eventsLen = await raw.xlen(&#96;bull:&#36;{queueName}:events&#96;);
    return {
      deltaKB: ((memAfter - memBefore) / 1024).toFixed(1),
      dbSize,
      completedCount,
      eventsLen,
    };
  } finally {
    if (worker) await worker.close();
    await queue.close();
  }
}

const r = await batRedisTam(PORT, ['--maxmemory-policy', 'noeviction']);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
const raw = new Redis({ host: '127.0.0.1', port: r.port });

let qAge;
let wAge;
let qId;
let wId;
let qEvents;

try {
  <span class="tok-comment">// PHẦN A: Đo RAM thật trên 600 job</span>
  console.log('=== PHẦN A: Đo RAM Redis thật sau 600 job LabFlow (một lần chạy) ===');
  const sFalse = await runMemoryScenario(raw, connection, 'mem-keep-all', false, 600);
  const sCount = await runMemoryScenario(raw, connection, 'mem-keep-50', { count: 50 }, 600);
  const sTrue = await runMemoryScenario(raw, connection, 'mem-remove-all', true, 600);

  console.log(&#96;  removeOnComplete: false       | RAM +&#36;{sFalse.deltaKB.padStart(6)} KB | DBSIZE=&#36;{String(sFalse.dbSize).padStart(3)} | completed=&#36;{sFalse.completedCount} | :events=&#36;{sFalse.eventsLen}&#96;);
  console.log(&#96;  removeOnComplete: {count: 50} | RAM +&#36;{sCount.deltaKB.padStart(6)} KB | DBSIZE=&#36;{String(sCount.dbSize).padStart(3)} | completed=&#36;{sCount.completedCount} | :events=&#36;{sCount.eventsLen}&#96;);
  console.log(&#96;  removeOnComplete: true        | RAM +&#36;{sTrue.deltaKB.padStart(6)} KB | DBSIZE=&#36;{String(sTrue.dbSize).padStart(3)} | completed=&#36;{sTrue.completedCount} | :events=&#36;{sTrue.eventsLen}&#96;);

  <span class="tok-comment">// PHẦN B: Chứng minh dọn lười (lazy eviction) theo age + Job thắng Worker</span>
  await raw.flushdb();
  console.log('&#92;n=== PHẦN B: removeOnComplete: { age: 1 } là dọn LƯỜI &amp; cấp Job thắng Worker ===');
  qAge = new Queue('labflow-age-demo', { connection });
  let completedTotal = 0;
  let waitNext;
  wAge = new Worker(
    'labflow-age-demo',
    async () =&gt; ({ ok: true }),
    { connection, removeOnComplete: { count: 1 } },
  );
  wAge.on('error', (err) =&gt; console.error('[wAge] LỖI:', err.message));
  wAge.on('completed', () =&gt; {
    completedTotal++;
    if (waitNext) waitNext();
  });

  const waitUntil = (target) =&gt;
    new Promise((resolve) =&gt; {
      if (completedTotal &gt;= target) return resolve();
      waitNext = () =&gt; {
        if (completedTotal &gt;= target) {
          waitNext = null;
          resolve();
        }
      };
    });

  <span class="tok-comment">// Đẩy 3 job dùng age: 1 (1 giây — ghi đè removeOnComplete: { count: 1 } của Worker)</span>
  await qAge.add('t', { n: 1 }, { removeOnComplete: { age: 1 } });
  await qAge.add('t', { n: 2 }, { removeOnComplete: { age: 1 } });
  await qAge.add('t', { n: 3 }, { removeOnComplete: { age: 1 } });
  await waitUntil(3);
  console.log('  Ngay sau khi 3 job xong: completed =', await qAge.getCompletedCount());

  await new Promise((res) =&gt; setTimeout(res, 1250));
  console.log('  Sau 1.25s im ắng (đã quá age=1s!): completed =', await qAge.getCompletedCount(), '(KHÔNG tự xoá vì không có timer nền)');

  <span class="tok-comment">// Khi có job thứ 4 xong, 3 job cũ mới bị quét dọn</span>
  await qAge.add('t', { n: 4 }, { removeOnComplete: { age: 1 } });
  await waitUntil(4);
  console.log('  Sau khi job thứ 4 hoàn thành: completed =', await qAge.getCompletedCount(), '(3 job quá tuổi vừa bị quét sạch)');

  <span class="tok-comment">// Chứng minh cấp Job (removeOnComplete: false) thắng cấp Worker ({ count: 1 })</span>
  await qAge.add('keep', { n: 5 }, { removeOnComplete: false });
  await qAge.add('keep', { n: 6 }, { removeOnComplete: false });
  await waitUntil(6);
  console.log('  Đẩy thêm 2 job có opts.removeOnComplete=false (dù Worker đặt count:1): completed =', await qAge.getCompletedCount());

  <span class="tok-comment">// PHẦN C: jobId tự đặt — quy tắc cấm, chặn trùng, bẫy removeOnComplete: true &amp; failed</span>
  await raw.flushdb();
  console.log('&#92;n=== PHẦN C: jobId tự đặt, quy tắc cấm và hai cái bẫy hay gặp ===');
  qId = new Queue('labflow-jobid-demo', { connection });
  qEvents = new QueueEvents('labflow-jobid-demo', { connection });
  const dupLog = [];
  qEvents.on('duplicated', ({ jobId }) =&gt; dupLog.push(jobId));
  await qEvents.waitUntilReady();

  for (const badId of ['123', 'booking:BK-301']) {
    try {
      await qId.add('confirm', { bookingId: 'BK-301' }, { jobId: badId });
    } catch (err) {
      console.log(&#96;  jobId="&#36;{badId}" -&gt; LỖI: &#36;{err.message}&#96;);
    }
  }

  const runLog = [];
  let finishedSignals = 0;
  let signalDone;
  const waitSignals = (target) =&gt;
    new Promise((resolve) =&gt; {
      if (finishedSignals &gt;= target) return resolve();
      signalDone = () =&gt; {
        if (finishedSignals &gt;= target) {
          signalDone = null;
          resolve();
        }
      };
    });

  wId = new Worker(
    'labflow-jobid-demo',
    async (job) =&gt; {
      runLog.push(&#96;&#36;{job.id}[v=&#36;{job.data.ver}]&#96;);
      if (job.data.shouldFail) throw new Error('SMTP_550_REJECTED');
      return { ok: true };
    },
    { connection, concurrency: 1 },
  );
  wId.on('error', (err) =&gt; console.error('[wId] LỖI:', err.message));
  wId.on('completed', () =&gt; {
    finishedSignals++;
    if (signalDone) signalDone();
  });
  wId.on('failed', () =&gt; {
    finishedSignals++;
    if (signalDone) signalDone();
  });

  <span class="tok-comment">// 1) Giữ lại trong completed -&gt; gọi add lần 2 cùng jobId bị chặn</span>
  await qId.add('confirm', { ver: 1 }, { jobId: 'confirm-BK-301', removeOnComplete: { count: 100 } });
  await qId.add('confirm', { ver: 2 }, { jobId: 'confirm-BK-301', removeOnComplete: { count: 100 } });
  await waitSignals(1);
  await qId.add('confirm', { ver: 3 }, { jobId: 'confirm-BK-301', removeOnComplete: { count: 100 } });
  await new Promise((res) =&gt; setTimeout(res, 150));

  <span class="tok-comment">// 2) BẪY 1: removeOnComplete: true xoá Hash -&gt; lần add sau cùng jobId CHẠY LẠI LẦN HAI</span>
  await qId.add('confirm', { ver: 1 }, { jobId: 'confirm-BK-302', removeOnComplete: true });
  await waitSignals(2);
  await qId.add('confirm', { ver: 2 }, { jobId: 'confirm-BK-302', removeOnComplete: true });
  await waitSignals(3);

  <span class="tok-comment">// 3) BẪY 2: job đang nằm ở :failed -&gt; gọi queue.add cùng jobId bị nuốt im lặng</span>
  await qId.add('invoice', { ver: 1, shouldFail: true }, { jobId: 'invoice-BK-303', attempts: 1, removeOnFail: false });
  await waitSignals(4);
  const dupRetryAttempt = await qId.add('invoice', { ver: 2, shouldFail: false }, { jobId: 'invoice-BK-303', attempts: 1, removeOnFail: false });
  await new Promise((res) =&gt; setTimeout(res, 150));

  console.log('  Các lượt Worker thật sự đã chạy:', runLog.join(' | '));
  console.log('  Sự kiện QueueEvents "duplicated" bắt được:', dupLog.join(', '));
  console.log('  invoice-BK-303 sau khi gọi lại queue.add(): id trả về=', dupRetryAttempt.id, '| state vẫn là:', await qId.getJobState('invoice-BK-303'));
} finally {
  if (wAge) await wAge.close();
  if (wId) await wId.close();
  if (qEvents) await qEvents.close();
  if (qAge) await qAge.close();
  if (qId) await qId.close();
  await raw.quit();
  await r.tat();
}</code></pre>

<div class="out">=== PHẦN A: Đo RAM Redis thật sau 600 job LabFlow (một lần chạy) ===
  removeOnComplete: false       | RAM +1937.7 KB | DBSIZE=605 | completed=600 | :events=2401
  removeOnComplete: {count: 50} | RAM + 430.6 KB | DBSIZE= 55 | completed=50 | :events=2401
  removeOnComplete: true        | RAM + 311.5 KB | DBSIZE=  4 | completed=0 | :events=2401

=== PHẦN B: removeOnComplete: { age: 1 } là dọn LƯỜI &amp; cấp Job thắng Worker ===
  Ngay sau khi 3 job xong: completed = 3
  Sau 1.25s im ắng (đã quá age=1s!): completed = 3 (KHÔNG tự xoá vì không có timer nền)
  Sau khi job thứ 4 hoàn thành: completed = 1 (3 job quá tuổi vừa bị quét sạch)
  Đẩy thêm 2 job có opts.removeOnComplete=false (dù Worker đặt count:1): completed = 3

=== PHẦN C: jobId tự đặt, quy tắc cấm và hai cái bẫy hay gặp ===
  jobId="123" -&gt; LỖI: Custom Id cannot be integers
  jobId="booking:BK-301" -&gt; LỖI: Custom Id cannot contain :
  Các lượt Worker thật sự đã chạy: confirm-BK-301[v=1] | confirm-BK-302[v=1] | confirm-BK-302[v=2] | invoice-BK-303[v=1]
  Sự kiện QueueEvents "duplicated" bắt được: confirm-BK-301, confirm-BK-301, invoice-BK-303
  invoice-BK-303 sau khi gọi lại queue.add(): id trả về= invoice-BK-303 | state vẫn là: failed</div>

<p>Đọc kỹ bảng số đo RAM ở Phần A (đo trên máy soạn macOS arm64, Node v26.8.1, Redis 8.2.2 — một lần chạy): giữ hết 600 job nhỏ (<code>false</code>) ngốn <strong>1.937,7 KB</strong> và để lại <strong>605 khoá</strong> trong Redis (tách riêng phần nền 311,5 KB của Stream <code>:events</code>, riêng 600 Hash + mục ZSET chiếm khoảng ~1.626 KB, tức xấp xỉ ~2,7 KB mỗi job). Đặt trần <code>{ count: 50 }</code> kéo mức tăng RAM xuống còn <strong>430,6 KB</strong> (<strong>nhẹ hơn 4,5 lần</strong>). Kể cả với <code>removeOnComplete: true</code>, RAM vẫn tăng <strong>311,5 KB</strong> vì Stream <code>:events</code> vẫn ghi đủ 2.401 mục (4 sự kiện × 600 job + 1 <code>drained</code>) — khớp hoàn toàn với phần rò Stream bạn vừa học ở <a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">Bài 1.3</a>! Thử làm phép tính ước lượng nhanh (giả định ~2,7 KB mỗi job đã hoàn thành như vừa đo): 100.000 job để mặc định <code>removeOnComplete: false</code> sẽ chiếm <code>100.000 × 2,7 KB ≈ 270 MB</code> — đủ lấp đầy một phiên bản Redis 256 MB chỉ bằng lịch sử cũ.</p>

<p>Dưới đây là cách một service TypeScript gọn gàng trong <strong>LabFlow Notify</strong> ghép cả <code>defaultJobOptions</code>, mức <code>priority</code> tường minh, giới hạn giữ lịch sử và <code>jobId</code> cố định cho luồng tạo / đổi lịch / huỷ nhắc phòng (đoạn này không chạy trong bài — cần ứng dụng Express + Redis của LabFlow; mọi hành vi BullMQ bên dưới đã chạy kiểm chứng ở Demo 1–3 phía trên):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Minh hoạ TypeScript (không chạy trong bài — cần Express + Redis của LabFlow)</span>
import { Queue } from 'bullmq';

export const JOB_PRIORITY = {
  URGENT_OTP: 1,
  BOOKING_CONFIRM: 3,
  BOOKING_REMINDER: 5,
  NIGHTLY_DIGEST: 10,
} as const;

export const notifyQueue = new Queue('labflow-notify', {
  <span class="tok-comment">// Producer (Express API): fail-fast khi Redis mất kết nối (chỉ Worker/QueueEvents mới dùng maxRetriesPerRequest: null)</span>
  connection: {
    host: '127.0.0.1',
    port: 6380,
    password: process.env.REDIS_PASSWORD ?? 'dev_queue_secret',
    maxRetriesPerRequest: 2,
  },
  defaultJobOptions: {
    priority: JOB_PRIORITY.BOOKING_REMINDER,           <span class="tok-comment">// KHÔNG để mặc định 0 nếu hàng đợi có dùng priority!</span>
    attempts: 4,
    backoff: { type: 'exponential', delay: 2000 },
    removeOnComplete: { age: 3600, count: 2000 },      <span class="tok-comment">// Giữ tối đa 1 giờ VÀ 2.000 job mới nhất</span>
    removeOnFail: { age: 7 * 24 * 3600, count: 5000 }, <span class="tok-comment">// Giữ job lỗi 7 ngày để điều tra</span>
    sizeLimit: 4096,
    keepLogs: 20,
  },
});

export function reminderJobId(bookingId: string) {
  return &#96;remind-&#36;{bookingId}-24h&#96;; <span class="tok-comment">// An toàn: không có dấu ':', không bao giờ là số nguyên thuần</span>
}

export async function scheduleOrRescheduleReminder(bookingId: string, startsAtMs: number) {
  const delay = Math.max(0, startsAtMs - 24 * 3600 * 1000 - Date.now());
  const id = reminderJobId(bookingId);
  const existing = await notifyQueue.getJob(id);

  if (existing) {
    try {
      await existing.changeDelay(delay); <span class="tok-comment">// Dời lịch nguyên tử trong :delayed (tránh lỗi tranh chấp TOCTOU getState() -&gt; changeDelay())</span>
      return existing;
    } catch {
      <span class="tok-comment">// Job đã rời :delayed (waiting/prioritized/completed/failed): xoá khoá cũ trước khi add() lại</span>
      const removed = await notifyQueue.remove(id);
      if (removed === 0) {
        <span class="tok-comment">// Job đang active bị Worker khoá: gắn hậu tố phiên bản lịch vào jobId để tạo lịch nhắc mới</span>
        const versionedId = &#96;remind-&#36;{bookingId}-&#36;{startsAtMs}&#96;;
        return notifyQueue.add(
          'booking-reminder',
          { schemaVersion: 1, bookingId, startsAtMs },
          { jobId: versionedId, delay, priority: JOB_PRIORITY.BOOKING_REMINDER },
        );
      }
    }
  }
  return notifyQueue.add(
    'booking-reminder',
    { schemaVersion: 1, bookingId, startsAtMs },
    { jobId: id, delay, priority: JOB_PRIORITY.BOOKING_REMINDER },
  );
}</code></pre>

<h3>5. Sự cố thật, góc nhìn kẻ xấu và tình huống "nếu… thì sao"</h3>
<p>Các tuỳ chọn job nhìn bề ngoài giống vài dòng cấu hình vô hại, nhưng chỉ cần gặp tải thật, người dùng bấm liên tục hoặc kẻ xấu thử phá là mọi kẽ hở đều lộ ra:</p>
<ul>
  <li><strong>Sự cố thật — phát hành app desktop của cuongthai.com (19–20/08/2026):</strong> Nhiều phiên làm việc cùng bấm phát hành khiến số phiên bản bị tăng tới 11 lần trong 4,5 giờ; một số phiên bản tăng rồi không bao giờ được phát hành (ai cũng tưởng đã xong), và một phiên bản bị dựng <em>hai lượt</em> chồng lên cùng một bản phát hành. Nguyên nhân là cờ <code>concurrency:</code> của GitHub Actions chỉ <em>xếp hàng</em> chứ không <em>chặn trùng</em>. Cách khắc phục là gom về một script duy nhất kiểm "không có lượt dựng nào đang chạy", "số phiên bản chưa từng công bố", kèm chốt chặn thứ hai ngay trong workflow cấm dựng đè bản đã công bố. Đó cũng chính là tư duy phía sau <code>jobId</code> tự đặt (kiểu <code>release-v1-4-2</code>) kết hợp kiểm tra trạng thái CSDL: xếp hàng bản thứ hai hoàn toàn không phải là chống trùng!</li>
  <li><strong>Nguyên tắc thực chiến — Khoá idempotency của Stripe (blog kỹ thuật chính thức, 2017):</strong> Stripe phân tích lý do mọi thao tác có thể thử lại đều phải mang một khoá idempotency (tính luỹ đẳng — làm lại nhiều lần vẫn một kết quả) bắt nguồn từ định danh nghiệp vụ chứ không sinh ID ngẫu nhiên mỗi lượt gọi. Trong BullMQ, suy ra <code>jobId</code> từ mã nghiệp vụ (vd <code>confirm-&#36;{bookingId}</code>) là áp đúng nguyên tắc đó ở cửa vào hàng đợi — đồng thời luôn nhớ Redis chỉ giữ lịch sử có hạn nên CSDL vẫn phải là chốt chặn vĩnh viễn (<a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">API Design Bài 5.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Bài 3.2</a>).</li>
</ul>

<div class="note-ct"><strong>Liên hệ thật với cuongthai.com (một VPS 6 GB RAM):</strong> Trên một VPS 6 GB RAM chạy chung Next.js, Express, PostgreSQL và Redis (và nhớ lại sự cố ngày 18/08/2026 khi đĩa VPS tụt còn 1,8 GB phải bổ sung lịch dọn đĩa hằng tuần), từng megabyte tài nguyên đều đáng giá. Để mặc định <code>removeOnComplete: false</code> trên các hàng đợi chạy nhiều chính là phiên bản RAM của việc không bao giờ dọn cache build Docker: hệ thống chạy êm ru vài tuần cho tới ngày Redis đụng trần <code>maxmemory</code> dưới <code>noeviction</code> và từ chối mọi lệnh đẩy job trên toàn trang.</div>

<p><strong>Góc nhìn kẻ xấu (và cách phòng thủ):</strong></p>
<ul>
  <li><strong>Kịch bản 1 — Giả mạo ưu tiên &amp; tấn công bỏ đói (Priority Spoofing / Starvation DoS):</strong> Nếu API vô ý đọc trường <code>priority</code> từ body client gửi lên (hoặc để endpoint công cộng dùng mặc định <code>priority: 0</code> trong khi việc hệ thống khẩn dùng <code>priority: 1</code>), kẻ xấu có thể xả hàng loạt job rác chen lên trước toàn bộ OTP và thông báo thanh toán, hoặc nhồi phình <code>ZSET :prioritized</code> nơi mỗi lượt chèn tốn <code>O(log N)</code>. <em>Cách phòng:</em> tuyệt đối không nhận <code>priority</code> từ client; gán cứng hằng số ưu tiên phía server theo loại nghiệp vụ, đảm bảo mọi job trong hàng đợi có ưu tiên đều mang số dương, và tách hàng đợi khẩn (OTP/thanh toán) ra khỏi hàng đợi hàng loạt.</li>
  <li><strong>Kịch bản 2 — Tiêm <code>jobId</code> lỗi, chiếm chỗ ID và làm tràn lịch sử:</strong> Đưa thẳng dữ liệu người dùng chưa lọc vào <code>jobId</code> cho phép kẻ xấu gửi <code>"123"</code> hoặc <code>"a:b"</code> để đánh sập API bằng lỗi 500 chưa bắt, hoặc tệ hơn — nếu mẫu <code>jobId</code> đặt quá rộng (như <code>remind-&#36;{roomId}</code> thiếu <code>bookingId</code>), kẻ xấu có thể đăng ký trước đúng <code>jobId</code> đó để thông báo của người dùng thật bị BullMQ âm thầm loại vì <code>duplicated</code>! Và spam request lên hàng đợi đặt <code>removeOnComplete: false</code> sẽ nhanh chóng làm cạn RAM Redis. <em>Cách phòng:</em> luôn dựng <code>jobId</code> từ khoá chính/UUID phía server với tiền tố cố định (<code>confirm-&#36;{bookingId}</code>), lọc sạch ký tự cấm (không bao giờ chứa <code>:</code>), và đặt trần <code>removeOnComplete</code>/<code>removeOnFail</code> trong <code>defaultJobOptions</code>.</li>
</ul>

<p><strong>Ba tình huống "nếu… thì sao" hay gặp trong đồ án và thực tập:</strong></p>
<ol>
  <li><strong>Nếu sinh viên đổi giờ đặt phòng 3 lần liên tiếp trong 5 phút thì sao?</strong> Nhờ đặt <code>jobId = remind-&#36;{bookingId}-24h</code> cố định, mỗi lần đổi giờ chỉ gọi <code>job.changeDelay(newDelay)</code> trên đúng job đang ở <code>:delayed</code> — nên luôn chỉ tồn tại tối đa <strong>một</strong> lịch nhắc, không bao giờ xảy ra chuyện bắn 3 email nhắc cho 2 giờ cũ đã huỷ.</li>
  <li><strong>Nếu một job khẩn bị hẹn trễ (<code>delay: 10_000, priority: 1</code>) tới hạn đúng lúc đang có 50.000 job thường (<code>priority: 0</code>) trong <code>:wait</code> thì sao?</strong> Lúc <code>promoteDelayedJobs</code> chuyển nó đi, nó vào <code>:prioritized</code> — và sẽ phải đứng chờ sau cả 50.000 job trong <code>:wait</code>! Cách giải quyết: gán số <code>priority &gt;= 1</code> cho mọi job trong hàng đợi đó, hoặc tách việc khẩn sang hàng đợi riêng.</li>
  <li><strong>Nếu bạn deploy Worker mới có <code>removeOnComplete: { count: 100 }</code> nhưng Producer cũ vẫn đặt <code>removeOnComplete: false</code> trong <code>defaultJobOptions</code> thì sao?</strong> Vì cấu hình cấp Job (đã ghi vào Redis lúc <code>queue.add()</code>) luôn thắng cấp Worker trong <code>getKeepJobs()</code>, job do Producer cũ đẩy vẫn nằm lại mãi mãi cho tới khi bạn nâng cấp Producer (hoặc gọi <code>queue.clean()</code>).</li>
</ol>

<h3>6. Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Hàm dựng Queue trung tâm bắt buộc đặt giới hạn giữ lịch sử và bảng hằng số ưu tiên:</strong> Các đội backend không gọi trần <code>new Queue(...)</code> rải rác khắp dự án, mà bọc trong một hàm tạo chung luôn gán sẵn <code>removeOnComplete</code> (vd <code>{ age: 3600, count: 1000 }</code>), <code>removeOnFail</code> (giữ lâu hơn, vd 7 ngày / 5.000 job để điều tra sự cố), <code>attempts</code>, <code>backoff</code> và <code>sizeLimit</code>. Hàng đợi nào thiếu trần giữ lịch sử sẽ bị chặn ngay ở bước review PR.</li>
  <li><strong>Ưu tiên tách hàng đợi riêng hơn là chia 20 bậc <code>priority</code>:</strong> Phần lớn hệ thống production giữ 2–3 hàng đợi tách bạch (<code>critical-mail</code>, <code>standard-notify</code>, <code>bulk-reports</code>) thay vì dồn mọi thứ vào một hàng đợi rồi chia bậc ưu tiên phức tạp. Tách hàng đợi giúp chỉnh <code>concurrency</code> độc lập, triệt tiêu nạn bỏ đói, dễ vẽ biểu đồ giám sát và dễ mở rộng riêng từng nhóm. Chỉ dùng <code>priority</code> khi vài mức việc thật sự phải dùng chung một giới hạn tốc độ (rate limit) hoặc chung một nhóm Worker.</li>
  <li><strong>Quy ước đặt tên <code>jobId</code> tự đặt:</strong> Ghi rõ công thức cho từng loại job (vd <code>&lt;hành-động&gt;-&lt;id-nghiệp-vụ&gt;-&lt;phạm-vi&gt;</code>, chữ thường ASCII, chỉ dùng gạch nối, cấm dấu <code>:</code> và số nguyên thuần) và theo dõi số lượng sự kiện <code>duplicated</code> trên dashboard — đường <code>duplicated</code> bỗng tăng vọt thường là dấu hiệu frontend bấm gửi lặp hoặc bên gửi webhook đang retry bất thường.</li>
  <li><strong>Chạy lịch <code>queue.clean()</code> + cảnh báo RAM Redis:</strong> Vì <code>KeepJobs.age</code> dọn lười, hãy có một tác vụ bảo trì hằng ngày gọi <code>queue.clean()</code> cho các hàng đợi ít chạy, kết hợp theo dõi <code>used_memory</code>, số lượng <code>completed</code>/<code>failed</code> và độ dài <code>delayed</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Bài 8.1</a>).</li>
  <li><strong>Checklist review PR khi đụng tuỳ chọn job:</strong> (1) <code>removeOnComplete</code> và <code>removeOnFail</code> đã có trần chưa? (2) Nếu có bất kỳ job nào trong hàng đợi dùng <code>priority &gt; 0</code>, đã bảo đảm <em>mọi</em> job khác cũng có <code>priority &gt; 0</code> chưa? (3) Nếu dùng <code>jobId</code> tự đặt, khi job chạy xong và bị dọn mất thì Worker còn idempotent không? (4) Khi job đó lỗi và nằm ở <code>:failed</code>, vận hành sẽ chạy lại bằng cách nào?</li>
</ul>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / Fresher — "Trong BullMQ, <code>delay</code> hoạt động thế nào và có bảo đảm job chạy đúng chính xác tới từng mili-giây không?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> BullMQ lưu job trễ vào một Redis Sorted Set (<code>:delayed</code>) với điểm số tính từ mốc thời gian chạy (có dịch bit cộng bộ đếm phân định FIFO). Worker chặn chờ tới mốc sớm nhất rồi chuyển job tới hạn sang <code>:wait</code> hoặc <code>:prioritized</code>. Do đó <code>delay</code> chỉ bảo đảm <strong>không chạy sớm hơn</strong>, không hứa chạy đúng từng mili-giây — Worker đang bận, độ trễ event loop hoặc lệch đồng hồ giữa Producer và Worker đều có thể làm job chạy trễ thêm.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Nếu người dùng đổi giờ hẹn sau khi đã tạo job nhắc lịch 24 giờ trước thì em xử lý sao?" → Đặt <code>jobId</code> tính được từ mã đơn (vd <code>remind-&#36;{bookingId}-24h</code>), lấy lại bằng <code>queue.getJob(id)</code> rồi gọi thẳng <code>job.changeDelay(newDelayMs)</code> trong <code>try/catch</code> (tránh lỗi tranh chấp TOCTOU giữa <code>getState()</code> và <code>changeDelay()</code>). Nếu <code>changeDelay()</code> ném lỗi do job đã rời <code>delayed</code> (sang <code>waiting</code>/<code>prioritized</code>, <code>completed</code> hoặc <code>failed</code>), phải gọi <code>await queue.remove(id)</code> để xoá khoá cũ trước khi gọi <code>queue.add()</code> tạo lịch mới — nếu không xoá, <code>EXISTS == 1</code> sẽ nuốt im lặng thành <code>duplicated</code> (còn nếu <code>remove()</code> trả về <code>0</code> vì job đang <code>active</code> bị khoá thì xử lý xung đột hoặc gắn hậu tố phiên bản lịch vào <code>jobId</code>). Khi huỷ đơn thì gọi <code>queue.remove(id)</code>.</li>
      <li><em>Lỗi hay gặp:</em> Nói BullMQ dùng <code>setTimeout</code> trong bộ nhớ Node.js (mất sạch khi restart và nhân đôi khi chạy nhiều máy) hoặc hiểu nhầm <code>changeDelay(5000)</code> là cộng thêm 5 giây vào delay cũ thay vì tính 5 giây từ <code>Date.now()</code> hiện tại.</li>
    </ul>
  </li>
  <li><strong>1–2 năm (Junior/Mid) — "Team anh vừa thêm <code>{ priority: 1 }</code> cho job gửi OTP khẩn trong hàng đợi email, nhưng đống email bản tin không truyền <code>priority</code> vẫn chạy trước OTP. Vì sao lại thế?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Trong BullMQ 5, job không đặt <code>priority</code> (mặc định <code>0</code>) nằm trong <code>LIST :wait</code>, còn job có <code>priority &gt;= 1</code> nằm trong <code>ZSET :prioritized</code>. Ở kịch bản <code>fetchNextJob.lua</code>, Worker luôn rút từ <code>:wait</code> trước và chỉ chạm tới <code>:prioritized</code> khi <code>:wait</code> đã rỗng. Vì vậy job không đặt ưu tiên lại chạy trước job <code>priority: 1</code>. Cách sửa: đặt số ưu tiên dương cho mọi job trong hàng đợi đó (vd <code>defaultJobOptions: { priority: 10 }</code> cho bản tin, <code>priority: 1</code> cho OTP) — hoặc tốt hơn nữa là tách OTP ra hàng đợi riêng.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Tại sao tác giả BullMQ lại thiết kế tách hai cấu trúc như vậy thay vì nhét hết vào một Sorted Set?" → Để giữ thao tác đẩy/lấy cho hàng đợi thường không cần ưu tiên đạt độ phức tạp <code>O(1)</code> trên <code>LIST</code> và tiết kiệm RAM, tránh trả phí <code>O(log N)</code> của Sorted Set khi không dùng.</li>
      <li><em>Lỗi hay gặp:</em> Đoán ngược rằng "số lớn ưu tiên cao hơn" (trong BullMQ số <code>1</code> thắng <code>10</code>!) hoặc đổ tại <code>concurrency</code> mà không kiểm tra <code>:wait</code> và <code>:prioritized</code> trong Redis.</li>
    </ul>
  </li>
  <li><strong>2–3 năm (Mid) — "Hệ thống đã đặt <code>removeOnComplete: { age: 3600 }</code> cho hàng đợi chạy 500 job mỗi tối thứ Sáu, vậy mà Chủ nhật soi Redis vẫn thấy đủ 500 job. Lý do là gì?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> BullMQ không gắn TTL tự hết hạn của Redis và không có tiến trình hẹn giờ chạy nền cho <code>KeepJobs.age</code>. Cơ chế dọn chạy theo kiểu lười (lazy eviction) bên trong <code>moveToFinished-14.lua</code>, chỉ kích hoạt mỗi khi có một job khác cùng kết cục hoàn thành. Cuối tuần không có job mới nào chạy nên 500 job cũ vẫn nằm nguyên cho tới sáng thứ Hai (hoặc tới khi gọi <code>queue.clean()</code>).</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Nếu cấu hình đồng thời cả <code>age: 3600</code> và <code>count: 1000</code> thì quy tắc nào thắng?" → Cả hai cùng áp dụng (phép giao để giữ lại): BullMQ xoá các job quá 3.600 giây rồi cắt phần còn lại xuống tối đa 1.000 job mới nhất, nên job chỉ được giữ khi thoả cả hai điều kiện.</li>
      <li><em>Lỗi hay gặp:</em> Truyền <code>age: 3600000</code> do nhầm đơn vị mili-giây (thành giữ 41,6 ngày!) hoặc khẳng định Redis tự xoá bằng <code>EXPIRE</code>.</li>
    </ul>
  </li>
  <li><strong>3+ năm (Senior) — "Có thể chỉ dựa vào <code>jobId</code> tự đặt của BullMQ để bảo đảm một email hoặc lệnh thanh toán chạy đúng một lần (exactly-once) không?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Không. <code>jobId</code> tự đặt chỉ chặn được lượt thêm trùng chừng nào khoá Hash của job vẫn còn nằm trong Redis (<code>EXISTS jobIdKey == 1</code>). Nếu đặt <code>removeOnComplete: true</code> (hoặc job bị dọn theo <code>age</code>/<code>count</code>), lần gọi <code>queue.add()</code> sau đó với cùng <code>jobId</code> sẽ tạo và chạy một job hoàn toàn mới. Kể cả lúc khoá còn tồn tại, Worker chết giữa chừng vẫn có thể khiến job bị coi là treo (stalled) và chạy lại lần hai (<a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Bài 2.3</a>). Ngoài ra, nếu job bị lỗi và giữ ở <code>:failed</code>, gọi <code>queue.add()</code> lại cùng <code>jobId</code> sẽ bị nuốt im lặng. Trong production, <code>jobId</code> (hoặc <code>opts.deduplication</code>) chỉ là lớp lọc rẻ ở cửa vào, còn chống chạy trùng thật sự phải dựa vào ràng buộc duy nhất (UNIQUE constraint) / bảng đánh dấu trong PostgreSQL và idempotency key ở hệ thống đích.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Đánh đổi vận hành giữa việc giữ <code>jobId</code> mãi mãi trong Redis so với đẩy idempotency xuống PostgreSQL là gì?" → Giữ toàn bộ lịch sử ID trong Redis làm RAM tăng tuyến tính mãi mãi và dễ chạm OOM dưới <code>noeviction</code>; còn PostgreSQL lưu lịch sử rẻ trên SSD và ghi được trong cùng giao dịch ACID với dữ liệu nghiệp vụ.</li>
      <li><em>Lỗi hay gặp:</em> Trả lời "có, chỉ cần đặt <code>jobId</code> duy nhất kèm <code>removeOnComplete: true</code>" — đúng cặp cấu hình tự phá hủy cơ chế chống trùng ngay lúc job hoàn thành.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy <code>node chay/job-1-4-tuy-chon/01-delay-doi-lich-va-promote.mjs</code> (hoặc đưa sang Redis Docker cổng <code>6380</code> trên máy bạn). Sau đó sửa dòng <code>jResched.changeDelay(250)</code> thành <code>jResched.changeDelay(900)</code>, đoán trước xem <code>remind-BK-201</code> hay <code>remind-BK-202</code> chạy trước rồi chạy lại để kiểm chứng.</li>
  <li>Chạy <code>node chay/job-1-4-tuy-chon/02-priority-bay-0-va-lifo.mjs</code> và quan sát cái bẫy <code>priority: 0</code> ở Phần A. Sửa Phần A bằng cách thêm <code>defaultJobOptions: { priority: 10 }</code> lúc khởi tạo <code>qTrap</code> (không đụng vào hai dòng <code>qTrap.add('digest', ...)</code>) rồi chạy lại xác nhận <code>urgent-otp-1</code> và <code>urgent-otp-2</code> đã chạy trước.</li>
  <li>Chạy <code>node chay/job-1-4-tuy-chon/03-remove-on-complete-ram-va-jobid.mjs</code>. Ở Phần B, ngay sau bước chờ im ắng 1,25 giây (lúc <code>completed = 3</code>), thêm dòng gọi <code>await qAge.clean(1000, 100, 'completed')</code> rồi in lại <code>await qAge.getCompletedCount()</code> để kiểm chứng dọn chủ động hoạt động ngay cả khi không có job mới.</li>
  <li>Ở Phần C của <code>03-remove-on-complete-ram-va-jobid.mjs</code>, xử lý gọn job đang lỗi <code>invoice-BK-303</code> ngay cuối khối <code>try</code>: lấy job bằng <code>const f = await qId.getJob('invoice-BK-303')</code>, cập nhật <code>shouldFail: false</code> qua <code>await f.updateData({ ver: 2, shouldFail: false })</code>, gọi <code>await f.retry('failed')</code> (lệnh này chỉ đẩy job từ <code>:failed</code> về <code>:wait</code> rồi trả về ngay chứ chưa đợi Worker chạy xong), tiếp theo gọi <code>await waitSignals(5)</code> (hàm chờ đã có sẵn ở Phần C) để đợi <code>wId</code> xử lý xong lượt thứ 5 rồi mới kiểm tra <code>await qId.getJobState('invoice-BK-303')</code> chuyển sang <code>'completed'</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn giải thích được vì sao <code>priority: 0</code> thắng <code>priority: 1</code> và sửa được bằng <code>defaultJobOptions</code>, chứng minh được <code>queue.clean(1000, 100, 'completed')</code> đưa số <code>completed</code> đang đứng yên từ <code>3</code> về <code>0</code>, và cho <code>invoice-BK-303</code> chạy lại thành công từ <code>failed</code> sang <code>completed</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">delay (độ trễ hẹn giờ)</span><span class="v">Thời gian chờ tối thiểu (tính bằng mili-giây) trước khi job rời <code>ZSET :delayed</code> để đủ điều kiện chạy ("không sớm hơn").</span></div>
  <div class="kv"><span class="k">changeDelay / promote (đổi lịch / đẩy chạy ngay)</span><span class="v">Hai phương thức trên job đang <code>delayed</code> để đặt lại độ trễ tính từ <code>Date.now()</code> hoặc đưa ngay sang <code>:wait</code> / <code>:prioritized</code>.</span></div>
  <div class="kv"><span class="k">priority (mức ưu tiên, 0..2.097.151)</span><span class="v">Thứ tự chạy job: <code>0</code> (<code>:wait</code>) luôn được lấy trước, còn trong <code>1..2.097.151</code> (<code>:prioritized</code>) thì số nhỏ hơn chạy trước.</span></div>
  <div class="kv"><span class="k">LIFO (vào sau ra trước)</span><span class="v">Tuỳ chọn <code>lifo: true</code> đẩy job mới lên đầu ra của <code>:wait</code> để job mới nhất được xử lý trước các job cũ hơn.</span></div>
  <div class="kv"><span class="k">Starvation (bỏ đói job)</span><span class="v">Tình trạng dòng job ưu tiên cao đổ vào liên tục khiến job ưu tiên thấp trong cùng hàng đợi chờ mãi không được chạy.</span></div>
  <div class="kv"><span class="k">removeOnComplete / removeOnFail (tự dọn job xong/lỗi)</span><span class="v">Chính sách giữ lịch sử (<code>boolean</code>, <code>number</code>, hoặc <code>KeepJobs</code> <code>{ age, count, limit }</code>) giới hạn thời gian/số lượng job nằm lại trong RAM Redis.</span></div>
  <div class="kv"><span class="k">Lazy eviction (dọn lười)</span><span class="v">Cơ chế BullMQ chỉ quét các job quá <code>KeepJobs.age</code> khi có một job khác cùng kết cục kết thúc, không dùng timer chạy nền.</span></div>
  <div class="kv"><span class="k">Custom jobId (mã job tự đặt)</span><span class="v">Mã định danh không phải số nguyên thuần và không chứa <code>:</code> do ứng dụng đặt, giúp tra cứu O(1) và chặn trùng khi khoá còn trong Redis.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><code>delay</code> đưa job vào <code>ZSET :delayed</code> với điểm dịch bit <code>targetMs * 4096 + counter</code>; trong lúc chờ bạn có thể đổi lịch (<code>changeDelay</code> tính từ <code>Date.now()</code>), đẩy chạy ngay (<code>promote</code>), hoặc huỷ hẳn (<code>remove</code>).</li>
  <li>Trong BullMQ 5, job bỏ trống <code>priority</code> (mặc định <code>0</code>) nằm ở <code>LIST :wait</code> và luôn được Worker lấy <strong>trước</strong> <code>ZSET :prioritized</code> (<code>1..2.097.151</code>); hãy đặt số ưu tiên dương cho mọi job nếu hàng đợi dùng ưu tiên, hoặc tách hàng đợi riêng cho việc khẩn.</li>
  <li>Mặc định BullMQ giữ lịch sử vĩnh viễn (<code>false</code>) khiến RAM Redis phình không ngừng; luôn đặt trần <code>removeOnComplete</code> và giữ <code>removeOnFail</code> lâu hơn trong <code>defaultJobOptions</code>, nhớ rằng <code>KeepJobs.age</code> tính bằng <strong>giây</strong> và dọn theo kiểu lười.</li>
  <li>Cấu hình dọn ở cấp Job luôn thắng cấp Worker, và khi truyền cả <code>age</code> lẫn <code>count</code> thì chỉ những job thoả <strong>cả hai</strong> điều kiện mới được giữ lại.</li>
  <li><code>jobId</code> tự đặt cấm chuỗi thuần số nguyên và cấm dấu <code>:</code>; nó chỉ chặn trùng khi khoá Hash vẫn còn tồn tại trong Redis — vì thế <code>removeOnComplete: true</code> làm mất chống trùng sau khi chạy xong, còn <code>removeOnFail: false</code> sẽ chặn mọi lần <code>queue.add()</code> lại cho tới khi bạn gọi <code>retry()</code> hoặc <code>remove()</code>.</li>
  <li>Bài kế tiếp: ghép trọn bốn bài Chương 1 trong <a href="/courses/background-jobs/learn?lessonSlug=job-1-5-lab">Bài 1.5 — 🧪 Lab chương 1 + 🛠 Mốc dự án 1</a> để dựng đường ống Worker hoạt động thật đầu tiên cho <strong>LabFlow Notify</strong>.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ</span><span class="lc-sub">Hướng dẫn chi tiết về delayed jobs, prioritized jobs, tự dọn lịch sử (removeOnComplete/removeOnFail), LIFO và custom job IDs.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn taskforcesh/bullmq trên GitHub</span><span class="lc-sub">Đọc thẳng fetchNextJob.lua, getPriorityScore.lua, moveToFinished-14.lua và Job.validateOptions đã kiểm chứng trong bài.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🧠</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">List, Sorted Set (ZSET), quản lý bộ nhớ và chính sách đẩy khoá quyết định trực tiếp hành vi delay, priority và retention của BullMQ.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Thiết kế API bền vững với idempotency (2017)</span><span class="lc-sub">Bài viết kinh điển về khoá idempotency sinh từ mã nghiệp vụ và vì sao an toàn khi thử lại không thể chỉ dựa vào trạng thái tạm.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.5 — 🧪 Lab 1: Fix UniPrint Hub with BullMQ & Milestone 1|||1.5 — 🧪 Lab 1: Giải cứu UniPrint Hub bằng BullMQ & Mốc dự án 1",
      slug: "job-1-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài lab thực chiến tổng hợp Chương 1 (vòng đời QueueEvents, Sandboxed CPU Worker, tắt êm đúng thứ tự, payload mỏng + sizeLimit, bẫy priority: 0, jobId + changeDelay/remove) và Mốc dự án 1 cho đề tài xuyên suốt khoá.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.5 · 🧪 Chapter 1 Lab + 🛠 Project Milestone 1</span>
<h2>Fix five Chapter 1 BullMQ flaws in UniPrint Hub and ship Capstone Milestone 1</h2>
<p class="lead">Knowing BullMQ lifecycle states, sandboxed workers, thin payloads, priorities, and custom <code>jobId</code>s on paper is one thing — debugging all five failing together under deadline traffic is where engineering instinct forms. In this lab you diagnose and repair five classic Chapter 1 bugs in <strong>UniPrint Hub</strong>, grade your work against a 10-point rubric, and upgrade your course-long capstone repository to <strong>Milestone 1</strong>.</p>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">Node.js 13.2 — BullMQ basics</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-4-lich-trinh">Node.js 13.4 — Scheduling, priority &amp; limits</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-5-worker-chet-va-van-hanh">Node.js 13.5 — Crashed workers &amp; cleanup</a>, and <a href="/courses/api-design/learn?lessonSlug=api-10-2-su-kien">API Design 10.3 — Event contracts</a>: basic <code>Queue</code>/<code>Worker</code> syntax, introductory <code>delay</code>/<code>priority</code>, basic cleanup, and why event payloads have contracts.</p></div>
<p>This lab does not repeat those basics; it synthesizes every deep technique from Chapter 1 (<a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">1.1 — Job lifecycle &amp; QueueEvents</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">1.2 — Workers, concurrency, sandboxed processors &amp; graceful shutdown</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">1.3 — Thin ID payloads, sizeLimit &amp; lean returnvalue</a>, and <a href="/courses/background-jobs/learn?lessonSlug=job-1-4-tuy-chon">1.4 — delay, priority: 0 trap, retention &amp; custom jobId</a>) into one production rescue drill plus your next capstone milestone.</p>

<h3>1. Context and brief: rescuing UniPrint Hub during capstone submission week</h3>
<p>Imagine you just inherited <strong>UniPrint Hub</strong> — a campus PDF watermarking, thesis printing, and pickup-reminder backend built for students during capstone submission week. The previous developer already set up Redis with <code>noeviction</code> and split Producer/Worker connections (your Section 0 baseline), yet during stress testing the BullMQ pipeline still fails in <strong>five compounding ways</strong>:</p>
<ul>
  <li><strong>Fat, stale payloads &amp; leaking <code>returnvalue</code> (Lesson 1.3):</strong> The Producer dumps the student email, order status, and a 16 KB base64 PDF blob straight into <code>job.data</code> with <strong>no <code>sizeLimit</code></strong>. While jobs wait in Redis, student <code>ORD-301</code> updates their email and <code>ORD-302</code> cancels their order — yet the Worker blindly trusts <code>job.data</code>, emails the old address, prints the cancelled order, and returns a 20 KB preview blob in <code>returnvalue</code> that balloons Redis Stream <code>:events</code> even though <code>removeOnComplete: true</code> deleted the job Hash!</li>
  <li><strong>The <code>priority: 0</code> trap (Lesson 1.4):</strong> Regular <code>BULK</code> orders are enqueued without a <code>priority</code> option (default <code>priority: 0</code> → <code>LIST :wait</code>), while urgent <code>EXPRESS</code> orders are enqueued with <code>priority: 1</code> (<code>ZSET :prioritized</code>). Because BullMQ drains <code>LIST :wait</code> <em>before</em> touching <code>ZSET :prioritized</code>, every slow Bulk job jumps ahead of every Express thesis order.</li>
  <li><strong>Broken polling, duplicate clicks &amp; duplicate reminders (Lessons 1.1 &amp; 1.4):</strong> Setting <code>removeOnComplete: true</code> makes <code>queue.getJobState('print-ORD-301')</code> immediately return <code>'unknown'</code> (breaking frontend status checks) AND erases the <code>jobId</code> key so a student double-clicking prints <code>ORD-301</code> a second time with zero <code>duplicated</code> events. Meanwhile, delayed pickup reminders have no deterministic <code>jobId</code>, so rescheduling creates a second duplicate delayed job and cancelling an order leaves an orphan reminder in <code>:delayed</code>.</li>
  <li><strong>Inline CPU watermarking freezing the event loop (Lesson 1.2):</strong> Six CPU-heavy PDF watermarking jobs run synchronously right inside the main Worker thread, pushing main-thread event loop lag past <strong>200 ms</strong> — starving health checks and risking lock-renewal delays under load.</li>
  <li><strong>Wrong shutdown order corrupting active work (Lesson 1.2):</strong> During deploy/restart, the shutdown routine closes SQLite (<code>db.close()</code>) <em>before</em> awaiting <code>worker.close()</code>, causing active job <code>ORD-399</code> to crash mid-flight with <code>database is not open</code>.</li>
</ul>

<p>Think of it like a busy campus copy shop during finals week: the counter clerk staples an entire 500-page draft onto every tiny order slip (fat payload) and never checks the cancellation board before printing; regular folders without a ticket number sneak through the side door ahead of paying Express students (<code>priority: 0</code>); finished slips get shredded instantly so nobody can check whether their order is ready or stop a duplicate reprint (<code>removeOnComplete: true</code>); the cashier personally runs the heavy binding press while customers wait at the counter (inline CPU blocking); and at closing time someone flips the main power breaker before the last printer finishes its page (closing DB before <code>worker.close()</code>).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Thin Producer</span><span class="lz-t">IDs + <code>sizeLimit: 2048</code></span><span class="lz-d">Send only <code>schemaVersion</code> + <code>orderId</code> (Claim Check pointer), explicit positive <code>priority</code>, valid custom <code>jobId</code>, and bounded retention.</span></div>
  <div class="lz-step"><span class="lz-k">2. Priority &amp; Delay</span><span class="lz-t"><code>EXPRESS=1</code> &lt; <code>BULK=10</code></span><span class="lz-d">Keep all shared-queue jobs at positive priority so Express beats Bulk; reschedule/cancel reminders in place via <code>changeDelay()</code> and <code>remove()</code>.</span></div>
  <div class="lz-step"><span class="lz-k">3. Live Consumer</span><span class="lz-t">DB Truth + Lean Return</span><span class="lz-d">Query live SQLite state (new email, skip <code>CANCELLED</code>), save heavy output to sandbox storage, bound logs (<code>keepLogs: 5</code>), and return a tiny pointer.</span></div>
  <div class="lz-step"><span class="lz-k">4. CPU Isolation</span><span class="lz-t">Sandboxed <code>worker_threads</code></span><span class="lz-d">Offload PDF watermarking to <code>02-watermark-processor.mjs</code> with <code>useWorkerThreads: true</code> and <code>name</code> so main-thread lag stays near zero.</span></div>
  <div class="lz-step"><span class="lz-k">5. Lifecycle &amp; Close</span><span class="lz-t"><code>QueueEvents</code> + Drain First</span><span class="lz-d">Track <code>added</code>/<code>active</code>/<code>progress</code>/<code>completed</code>/<code>duplicated</code> on one <code>QueueEvents</code>; await <code>worker.close()</code> BEFORE closing DB &amp; Redis.</span></div>
</div>

<div class="note-ct"><strong>Why these exact failures happen in real systems (including <code>cuongthai.com</code> and GitLab):</strong> On <code>cuongthai.com</code>, the <code>19–20/08/2026</code> desktop release incident proved that queuing alone does not deduplicate work (11 version bumps in 4.5 hours and overlapping builds for the same release); the <code>23/09/2026</code> deploy incident (pushing live <code>HEAD</code> instead of the pinned SHA) mirrors the exact boundary between live DB lookup and explicit immutable snapshot from Lesson 1.3; the <code>06/07/2026</code> container OOM (<code>Exited 137</code>) on a 6 GB VPS shows why unbounded payloads, logs, and <code>:events</code> streams are lethal under <code>noeviction</code>; and the <code>10/10/2026</code> incident (dev hitting prod R2 &amp; email) is why every storage/mail adapter in this lab stays strictly sandboxed. Globally, the official <a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">GitLab.com 31/01/2017 postmortem</a> showed how silent background job failures combined with unmonitored alerts can hide broken pipelines until disaster strikes.</div>

<p><strong>Attacker perspective &amp; "what if…?" scenarios:</strong> What if an attacker uploads a 10 MB JSON body to your print endpoint and your Producer has no <code>sizeLimit</code>? Under <code>maxmemory-policy noeviction</code>, a handful of fat jobs fills Redis RAM and halts every queue on the server (Memory-exhaustion DoS). What if an attacker passes <code>priority: 0</code> in the request body? Their free spam jobs jump into <code>LIST :wait</code> ahead of paying Express users (Priority Spoofing / Starvation). What if someone guesses numeric auto-increment job IDs (<code>1, 2, 3…</code>) on a status endpoint without checking ownership? They can read another student's order state (IDOR — verify session user owns <code>orderId</code> in your database before querying BullMQ, and never expose raw <code>stacktrace</code> to clients).</p>

<h3>2. Five mandatory requirements and automated self-check</h3>
<p>Copy <code>chay/job-1-5-lab/01-khoi-dau-hong.mjs</code> to your own workspace and repair every flaw until <strong>all 5 automated scorecard lines print <code>PASS</code></strong> and the script shuts down with zero errors or lingering processes:</p>
<ol>
  <li><strong>Thin payload, <code>sizeLimit</code>, live DB truth &amp; lean <code>returnvalue</code> (Lesson 1.3):</strong> Configure <code>sizeLimit: 2048</code> (UTF-8 bytes) and <code>keepLogs: 5</code> on <code>uniprint-orders</code> so oversized base64 payloads throw <code>exceeds the limit 2048 bytes</code> before touching Redis. Enqueue only <code>{ schemaVersion: 1, orderId }</code>; query live SQLite inside the Worker so <code>ORD-301</code> mails <code>new-301@fpt.edu.vn</code> and cancelled <code>ORD-302</code> is skipped. Store heavy output in sandbox storage (Claim Check) and return only a small pointer so <code>MEMORY USAGE ...:events SAMPLES 0</code> stays under <code>32 KB</code> (and <code>getJobLogs('print-ORD-301')</code> keeps exactly 5/7 lines).</li>
  <li><strong>Escape the <code>priority: 0</code> trap (Lesson 1.4):</strong> Define explicit positive priority tiers (<code>PRIORITY = { EXPRESS: 1, STANDARD: 5, BULK: 10 }</code>) and pass <code>priority</code> on <strong>every</strong> job in the shared queue — never leave Bulk jobs at default <code>priority: 0</code>. Even when cancelled <code>ORD-302</code> is skipped after querying SQLite, still record its dequeue position in <code>execOrder</code> (e.g., <code>ORD-302(EXPRESS:SKIPPED)</code>) before returning so all 4 print orders are counted and the log proves both <code>EXPRESS</code> orders are picked ahead of both <code>BULK</code> orders.</li>
  <li><strong>Custom <code>jobId</code>, balanced retention &amp; dynamic <code>delay</code> operations (Lessons 1.1 &amp; 1.4):</strong> Replace <code>removeOnComplete: true</code> / <code>removeOnFail: false</code> with bounded <code>KeepJobs</code> (<code>removeOnComplete: { count: 100, age: 3600 }</code>, <code>removeOnFail: { count: 200, age: 86400 }</code>) and valid custom <code>jobId</code>s (<code>print-ORD-301</code>, <code>pickup-ORD-301</code> — no <code>:</code>, not pure integers). Verify <code>getJobState('print-ORD-301') === 'completed'</code>, re-adding <code>print-ORD-301</code> prints only once and fires <code>duplicated &gt;= 1</code>, <code>pickup-ORD-301</code> reschedules cleanly via <code>job.changeDelay(250)</code> and completes with <code>remindedEmail: 'new-301@fpt.edu.vn'</code>, and cancelled <code>pickup-ORD-302</code> is removed via <code>job.remove()</code> (state <code>'unknown'</code>).</li>
  <li><strong>Sandboxed CPU Worker &amp; low event loop lag (Lesson 1.2):</strong> Move CPU-intensive PDF watermarking into a dedicated processor module (<code>02-watermark-processor.mjs</code>) passed via <code>new URL('./02-watermark-processor.mjs', import.meta.url)</code> with <code>useWorkerThreads: true</code>, <code>concurrency: 3</code>, <code>name: 'uniprint-wm-worker'</code>, and <code>worker.on('error')</code>. Verify main-thread <code>maxEventLoopLag &lt; 40ms</code>, all jobs run on worker threads (<code>threadId &gt; 0</code>), and <code>job.processedBy === 'uniprint-wm-worker'</code>.</li>
  <li><strong><code>QueueEvents</code> lifecycle visibility &amp; ordered graceful shutdown (Lessons 1.1 &amp; 1.2):</strong> Attach a single shared <code>QueueEvents</code> listener (with <code>lastEventId: '0-0'</code> so fast local smoke scripts never miss the first <code>added</code> event) tracking <code>added</code>, <code>active</code>, <code>progress</code>, <code>completed</code>, and <code>duplicated</code>. While active job <code>ORD-399</code> is running, call <code>await ordersWorker.close()</code> <em>before</em> closing <code>QueueEvents</code>, <code>Queue</code>, Redis, and SQLite — confirming <code>ORD-399</code> finishes cleanly with <code>state === 'completed'</code> and zero <code>database is not open</code> errors.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — The double-whammy of <code>priority: 0</code> and <code>removeOnComplete: true</code>.</strong> Two innocent-looking defaults wreck Chapter 1 systems in silence: (1) omitting <code>priority</code> gives a job <code>priority: 0</code> in <code>LIST :wait</code>, which BullMQ's <code>fetchNextJob.lua</code> drains <em>before</em> any <code>priority: 1</code> job in <code>ZSET :prioritized</code>; (2) setting <code>removeOnComplete: true</code> deletes the job Hash the millisecond it finishes, breaking both <code>getJobState()</code> (returns <code>'unknown'</code>) and <code>jobId</code> deduplication — yet <code>moveToFinished-14.lua</code> STILL writes the entire <code>returnvalue</code> into Redis Stream <code>:events</code>! Always use explicit positive priorities on shared queues, bounded <code>KeepJobs</code> objects, and pointer-only <code>returnvalue</code>s.</p></div>

<h3>3. Starter code (intentionally broken) — run it to see all 5 failures</h3>
<p>Run the starter script first to watch all five Chapter 1 failures happen live on your machine. It uses Node's built-in <code>node:sqlite</code> (no flags needed from Node 22.13 / 23.4; if you rewrite in TypeScript <code>.ts</code>, Node 22.18+ and 23.6+ run <code>node file.ts</code> natively while older Node 22 releases need <code>--experimental-strip-types</code>) and the course helper <code>cong-cu/redis-tam.mjs</code>. If you run outside this repo against Docker <code>redis-queue</code> on port <code>6380</code> from <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">Lesson 0.2</a>, replace the connection options with <code>{ host: '127.0.0.1', port: 6380, password: 'dev_queue_secret' }</code>, remove <code>batRedisTam</code> and <code>await r.tat()</code>, and call <code>await ordersQueue.obliterate({ force: true })</code> / <code>await wmQueue.obliterate({ force: true })</code> at startup to clear leftover AOF data.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-1-5-lab/01-khoi-dau-hong.mjs</span>
<span class="tok-comment">// STARTER CODE (INTENTIONALLY BROKEN) for Chapter 1 Lab — UniPrint Hub (PDF watermarking &amp; pickup reminders).</span>
<span class="tok-comment">// Run this first to see 5 classic Chapter 1 failures live:</span>
<span class="tok-comment">//   1. Fat payload (base64 + stale email) with no sizeLimit, no live DB lookup, 20 KB returnvalue leaking into :events</span>
<span class="tok-comment">//   2. priority: 0 trap (Bulk jobs without priority cut ahead of Express jobs with priority: 1)</span>
<span class="tok-comment">//   3. removeOnComplete: true turns getJobState -&gt; 'unknown', double-click prints twice, reschedule duplicates delayed jobs</span>
<span class="tok-comment">//   4. CPU-heavy PDF watermarking runs inline on the main Worker event loop -&gt; high event loop lag</span>
<span class="tok-comment">//   5. Unsafe shutdown order: closing SQLite BEFORE worker.close() while a job is active -&gt; mid-flight crash</span>

import { pbkdf2Sync } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import Redis from 'ioredis';
import { Queue, Worker, QueueEvents } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const REDIS_PORT = 18644;
const PREFIX = 'uniprint-broken';
const ORDERS_QUEUE = 'uniprint-orders';
const WATERMARK_QUEUE = 'uniprint-watermark';

<span class="tok-comment">// Safety timer: never hang longer than 18 seconds</span>
const guard = setTimeout(() =&gt; {
  console.error('[TIMEOUT] Script quá 18 giây — ép thoát');
  process.exit(1);
}, 18000);
guard.unref();

const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE print_orders (
    order_id TEXT PRIMARY KEY,
    student_email TEXT NOT NULL,
    status TEXT NOT NULL,
    tier TEXT NOT NULL,
    pages INTEGER NOT NULL
  );
&#96;);

const insertOrder = db.prepare(
  'INSERT INTO print_orders (order_id, student_email, status, tier, pages) VALUES (?, ?, ?, ?, ?)'
);
insertOrder.run('ORD-301', 'old-301@fpt.edu.vn', 'PAID', 'EXPRESS', 42);
insertOrder.run('ORD-302', 'sv-302@fpt.edu.vn', 'PAID', 'EXPRESS', 18);
insertOrder.run('ORD-303', 'sv-303@fpt.edu.vn', 'PAID', 'BULK', 12);
insertOrder.run('ORD-304', 'sv-304@fpt.edu.vn', 'PAID', 'BULK', 15);
insertOrder.run('ORD-399', 'sv-399@fpt.edu.vn', 'PAID', 'EXPRESS', 24);

const r = await batRedisTam(REDIS_PORT, ['--maxmemory', '32mb', '--maxmemory-policy', 'noeviction']);
const redis = new Redis({ host: '127.0.0.1', port: REDIS_PORT });
const producerConn = { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: 2 };
const workerConn = { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: null };

let ordersQueue;
let wmQueue;
let ordersWorker;
let wmWorker;
let ordersEvents;
let dbClosed = false;

try {
  console.log('=== HIỆN TRẠNG MÃ KHỞI ĐẦU HỎNG (UNIPRINT HUB — LAB CHƯƠNG 1) ===');

  <span class="tok-comment">// BUG 1 &amp; 3: No sizeLimit/keepLogs; removeOnComplete: true breaks status polling &amp; jobId deduplication</span>
  ordersQueue = new Queue(ORDERS_QUEUE, {
    connection: producerConn,
    prefix: PREFIX,
    defaultJobOptions: {
      removeOnComplete: true,
      removeOnFail: false,
    },
  });
  wmQueue = new Queue(WATERMARK_QUEUE, {
    connection: producerConn,
    prefix: PREFIX,
    defaultJobOptions: { removeOnComplete: { count: 50 } },
  });

  <span class="tok-comment">// Single shared QueueEvents (lastEventId: '0-0' prevents missing the first added event)</span>
  ordersEvents = new QueueEvents(ORDERS_QUEUE, {
    connection: workerConn,
    prefix: PREFIX,
    lastEventId: '0-0',
  });
  const lifecycleCounts = { added: 0, active: 0, progress: 0, completed: 0, duplicated: 0 };
  ordersEvents.on('added', () =&gt; lifecycleCounts.added++);
  ordersEvents.on('active', () =&gt; lifecycleCounts.active++);
  ordersEvents.on('progress', () =&gt; lifecycleCounts.progress++);
  ordersEvents.on('completed', () =&gt; lifecycleCounts.completed++);
  ordersEvents.on('duplicated', () =&gt; lifecycleCounts.duplicated++);
  await ordersEvents.waitUntilReady();

  <span class="tok-comment">// --- Phase A: Probe oversized payload rejection (isolated from the 4 real orders so the scorecard works after your fix) ---</span>
  const fakePdfBase64 = 'A'.repeat(16384);
  let oversizedRejected = false;
  try {
    const badJob = await ordersQueue.add('print-order', {
      schemaVersion: 1,
      orderId: 'ORD-BAD',
      pdfBase64: 'A'.repeat(4096),
    });
    <span class="tok-comment">// Clean up probe job if sizeLimit did not reject it so it does not interfere with the 4 real orders below</span>
    await badJob.remove();
  } catch {
    oversizedRejected = true;
  }

  <span class="tok-comment">// Enqueue 4 print orders (2 Bulk without priority -&gt; 0; 2 Express with priority: 1)</span>
  <span class="tok-comment">// BUG 1: Dumping full object + 16 KB base64 blob into job.data with no sizeLimit</span>
  await ordersQueue.add(
    'print-order',
    { orderId: 'ORD-303', studentEmail: 'sv-303@fpt.edu.vn', status: 'PAID', tier: 'BULK', pdfBase64: fakePdfBase64 },
    { jobId: 'print-ORD-303' } <span class="tok-comment">// BUG 2: omitted priority =&gt; priority: 0 (enters LIST :wait!)</span>
  );
  await ordersQueue.add(
    'print-order',
    { orderId: 'ORD-304', studentEmail: 'sv-304@fpt.edu.vn', status: 'PAID', tier: 'BULK', pdfBase64: fakePdfBase64 },
    { jobId: 'print-ORD-304' } <span class="tok-comment">// priority: 0</span>
  );
  await ordersQueue.add(
    'print-order',
    { orderId: 'ORD-301', studentEmail: 'old-301@fpt.edu.vn', status: 'PAID', tier: 'EXPRESS', pdfBase64: fakePdfBase64 },
    { jobId: 'print-ORD-301', priority: 1 } <span class="tok-comment">// ZSET :prioritized — runs AFTER :wait!</span>
  );
  await ordersQueue.add(
    'print-order',
    { orderId: 'ORD-302', studentEmail: 'sv-302@fpt.edu.vn', status: 'PAID', tier: 'EXPRESS', pdfBase64: fakePdfBase64 },
    { jobId: 'print-ORD-302', priority: 1 }
  );

  <span class="tok-comment">// BUG 3: Pickup reminders lack deterministic jobId -&gt; rescheduling enqueues a second duplicate job!</span>
  await ordersQueue.add('pickup-reminder', { orderId: 'ORD-301' }, { delay: 1500 });
  await ordersQueue.add('pickup-reminder', { orderId: 'ORD-301', rescheduled: true }, { delay: 800 });
  await ordersQueue.add('pickup-reminder', { orderId: 'ORD-302' }, { delay: 1500 });

  <span class="tok-comment">// While jobs wait: ORD-301 updates email, ORD-302 cancels in SQLite</span>
  db.prepare('UPDATE print_orders SET student_email = ? WHERE order_id = ?').run('new-301@fpt.edu.vn', 'ORD-301');
  db.prepare('UPDATE print_orders SET status = ? WHERE order_id = ?').run('CANCELLED', 'ORD-302');

  const execOrder = [];
  const deliveredLog = [];
  let ord301PrintCount = 0;
  let shutdownJobError = null;
  let active399Started;
  const on399Started = new Promise((res) =&gt; { active399Started = res; });

  ordersWorker = new Worker(
    ORDERS_QUEUE,
    async (job) =&gt; {
      if (job.name === 'pickup-reminder') {
        <span class="tok-comment">// When fixing Req 1 &amp; 3: query live SQLite and return { orderId, remindedEmail: row.student_email }</span>
        return { reminded: job.data.orderId };
      }
      if (job.data.orderId === 'ORD-399') {
        active399Started();
        await new Promise((res) =&gt; setTimeout(res, 180));
        <span class="tok-comment">// Reads SQLite at the end -&gt; crashes if DB closed before worker.close()!</span>
        const row = db.prepare('SELECT student_email FROM print_orders WHERE order_id = ?').get('ORD-399');
        return { orderId: 'ORD-399', email: row.student_email };
      }
      await new Promise((res) =&gt; setTimeout(res, 25));
      <span class="tok-comment">// When fixing: query SQLite first and still push execOrder.push(&#96;&#36;{row.order_id}(&#36;{row.tier}:SKIPPED)&#96;) when CANCELLED</span>
      execOrder.push(&#96;&#36;{job.data.orderId}(&#36;{job.data.tier})&#96;);
      <span class="tok-comment">// BUG 1: Blindly trusting stale job.data instead of querying SQLite</span>
      deliveredLog.push({ orderId: job.data.orderId, email: job.data.studentEmail, statusSeen: job.data.status });
      if (job.data.orderId === 'ORD-301') ord301PrintCount++;
      <span class="tok-comment">// BUG 1: Returning a 20 KB blob in returnvalue -&gt; leaks into Stream :events even with removeOnComplete: true!</span>
      return { orderId: job.data.orderId, renderedPreview: 'X'.repeat(20480) };
    },
    { connection: workerConn, prefix: PREFIX, concurrency: 1 }
  );
  ordersWorker.on('failed', (job, err) =&gt; {
    if (job?.data?.orderId === 'ORD-399') shutdownJobError = err.message;
  });
  ordersWorker.on('error', () =&gt; {});
  await ordersWorker.waitUntilReady();

  <span class="tok-comment">// Wait for the 4 initial print orders; if deterministic jobId 'pickup-ORD-301' exists, wait for it to complete after changeDelay(250)</span>
  while (execOrder.length &lt; 4) {
    await new Promise((res) =&gt; setTimeout(res, 25));
  }
  if ((await ordersQueue.getJobState('pickup-ORD-301')) !== 'unknown') {
    while ((await ordersQueue.getJobState('pickup-ORD-301')) !== 'completed') {
      await new Promise((res) =&gt; setTimeout(res, 25));
    }
  }
  await new Promise((res) =&gt; setTimeout(res, 60));

  <span class="tok-comment">// Inspect state, log count (keepLogs: 5) + simulate student double-clicking print-ORD-301</span>
  const stateOrd301 = await ordersQueue.getJobState('print-ORD-301');
  const job301Logs = await ordersQueue.getJobLogs('print-ORD-301');
  await ordersQueue.add(
    'print-order',
    { orderId: 'ORD-301', studentEmail: 'old-301@fpt.edu.vn', status: 'PAID', tier: 'EXPRESS', pdfBase64: fakePdfBase64 },
    { jobId: 'print-ORD-301', priority: 1 }
  );
  await new Promise((res) =&gt; setTimeout(res, 140));

  const delayedJobs = await ordersQueue.getDelayed();
  const delayedFor301 = delayedJobs.filter((j) =&gt; j.data.orderId === 'ORD-301').length;
  const delayedFor302 = delayedJobs.filter((j) =&gt; j.data.orderId === 'ORD-302').length;
  const pickup301Final = await ordersQueue.getJob('pickup-ORD-301');
  const statePickup301 = await ordersQueue.getJobState('pickup-ORD-301');
  const statePickup302 = await ordersQueue.getJobState('pickup-ORD-302');
  const eventsMemBytes = (await redis.memory('USAGE', &#96;&#36;{PREFIX}:&#36;{ORDERS_QUEUE}:events&#96;, 'SAMPLES', '0')) ?? 0;

  const ord301Sent = deliveredLog.find((x) =&gt; x.orderId === 'ORD-301');
  const ord302Printed = deliveredLog.some((x) =&gt; x.orderId === 'ORD-302');

  console.log(&#96;[PHA A · DỮ LIỆU] oversized bị chặn=&#36;{oversizedRejected} | ORD-301 gửi tới=&#36;{ord301Sent?.email} | ORD-302 (đã huỷ) vẫn bị in=&#36;{ord302Printed} | keepLogs=&#36;{job301Logs.logs.length}&#96;);
  console.log(&#96;[PHA A · STREAM] MEMORY USAGE :events = &#36;{(eventsMemBytes / 1024).toFixed(1)} KB (do returnvalue 20 KB rò vào Stream!)&#96;);
  console.log(&#96;[PHA B · ƯU TIÊN] Thứ tự chạy thật = &#36;{execOrder.join(' -&gt; ')}&#96;);
  console.log(&#96;[PHA C · TRẠNG THÁI &amp; TRỄ] getJobState('print-ORD-301')=&#36;{stateOrd301} | số lần in ORD-301 sau bấm đúp=&#36;{ord301PrintCount} | duplicated=&#36;{lifecycleCounts.duplicated} | state(pickup-ORD-301)=&#36;{statePickup301} | delayed ORD-301=&#36;{delayedFor301} | delayed ORD-302=&#36;{delayedFor302}&#96;);

  <span class="tok-comment">// --- Phase D: 6 CPU-heavy PDF watermarking jobs running INLINE on main event loop ---</span>
  let maxLagMs = 0;
  let expectedTick = performance.now() + 30;
  const hb = setInterval(() =&gt; {
    const now = performance.now();
    const lag = Math.max(0, now - expectedTick);
    if (lag &gt; maxLagMs) maxLagMs = lag;
    expectedTick = now + 30;
  }, 30);

  const wmResults = [];
  wmWorker = new Worker(
    WATERMARK_QUEUE,
    async (job) =&gt; {
      <span class="tok-comment">// BUG 4: Synchronous CPU-bound hashing directly on the Worker's main event loop</span>
      const sig = pbkdf2Sync(&#96;pdf-&#36;{job.data.orderId}&#96;, 'uniprint-salt', 700000, 32, 'sha256').toString('hex').slice(0, 12);
      return { orderId: job.data.orderId, sig, threadId: 0 };
    },
    { connection: workerConn, prefix: PREFIX, concurrency: 3 }
  );
  wmWorker.on('completed', (job, returnvalue) =&gt; {
    wmResults.push({ ...returnvalue, processedBy: job.processedBy });
  });
  wmWorker.on('error', () =&gt; {});
  await wmWorker.waitUntilReady();

  const wmStart = performance.now();
  await wmQueue.addBulk(
    Array.from({ length: 6 }, (_, i) =&gt; ({ name: 'watermark-pdf', data: { orderId: &#96;WM-&#36;{i + 1}&#96; } }))
  );
  while (wmResults.length &lt; 6) {
    await new Promise((res) =&gt; setTimeout(res, 20));
  }
  const wmElapsed = Math.round(performance.now() - wmStart);
  clearInterval(hb);
  const uniqueThreads = [...new Set(wmResults.map((x) =&gt; x.threadId))].sort((a, b) =&gt; a - b);
  const processedBySample = wmResults[0]?.processedBy ?? 'unset';
  console.log(&#96;[PHA D · CPU INLINE] 6 job đóng dấu PDF xong trong &#36;{wmElapsed}ms | maxEventLoopLag=&#36;{Math.round(maxLagMs)}ms | threadIds=[&#36;{uniqueThreads.join(',')}] | processedBy=&#36;{processedBySample}&#96;);

  <span class="tok-comment">// --- Phase E: Unsafe shutdown order (closing SQLite BEFORE worker.close() while ORD-399 is active) ---</span>
  await ordersQueue.add('print-order', { orderId: 'ORD-399' }, { jobId: 'print-ORD-399', priority: 1 });
  await on399Started;
  <span class="tok-comment">// BUG 5: Closing DB before awaiting worker.close()!</span>
  db.close();
  dbClosed = true;
  await ordersWorker.close();
  ordersWorker = null;
  const state399 = await ordersQueue.getJobState('print-ORD-399');
  console.log(&#96;[PHA E · TẮT SAI THỨ TỰ] ORD-399 state=&#36;{state399} | lỗi: &#36;{shutdownJobError ?? 'không có'} | QueueEvents=&#36;{JSON.stringify(lifecycleCounts)}&#96;);

  <span class="tok-comment">// 5-point scorecard for Chapter 1 Lab (aligned 1-to-1 with Requirements 1–5 and 02-loi-giai-chuan.mjs)</span>
  const check1 =
    oversizedRejected &amp;&amp;
    ord301Sent?.email === 'new-301@fpt.edu.vn' &amp;&amp;
    !ord302Printed &amp;&amp;
    job301Logs.logs.length === 5 &amp;&amp;
    eventsMemBytes &lt; 32 * 1024;
  const check2 = execOrder[0]?.includes('EXPRESS') &amp;&amp; execOrder[1]?.includes('EXPRESS') &amp;&amp; execOrder[2]?.includes('BULK');
  const check3 =
    stateOrd301 === 'completed' &amp;&amp;
    ord301PrintCount === 1 &amp;&amp;
    lifecycleCounts.duplicated &gt;= 1 &amp;&amp;
    statePickup301 === 'completed' &amp;&amp;
    pickup301Final?.returnvalue?.remindedEmail === 'new-301@fpt.edu.vn' &amp;&amp;
    statePickup302 === 'unknown' &amp;&amp;
    delayedFor301 === 0 &amp;&amp;
    delayedFor302 === 0;
  const check4 = maxLagMs &lt; 40 &amp;&amp; uniqueThreads.length &gt; 0 &amp;&amp; uniqueThreads.every((id) =&gt; id &gt; 0) &amp;&amp; processedBySample === 'uniprint-wm-worker';
  const check5 =
    shutdownJobError === null &amp;&amp;
    state399 === 'completed' &amp;&amp;
    lifecycleCounts.progress &gt; 0 &amp;&amp;
    lifecycleCounts.completed &gt;= 6;

  console.log('&#92;n--- BẢNG KIỂM TRA 5 TIÊU CHÍ LAB CHƯƠNG 1 (MÃ KHỞI ĐẦU) ---');
  console.log(&#96;1. Payload mỏng + sizeLimit + đọc DB + :events nhỏ : &#36;{check1 ? 'PASS' : 'FAIL'}&#96;);
  console.log(&#96;2. Thứ tự ưu tiên Express trước Bulk (thoát bẫy 0) : &#36;{check2 ? 'PASS' : 'FAIL'}&#96;);
  console.log(&#96;3. jobId + retention + changeDelay/remove job trễ  : &#36;{check3 ? 'PASS' : 'FAIL'}&#96;);
  console.log(&#96;4. Sandboxed CPU Worker (maxEventLoopLag &lt; 40ms)   : &#36;{check4 ? 'PASS' : &#96;FAIL (&#36;{Math.round(maxLagMs)}ms)&#96;}&#96;);
  console.log(&#96;5. QueueEvents + tắt êm Worker trước DB (0 lỗi)    : &#36;{check5 ? 'PASS' : 'FAIL'}&#96;);
} finally {
  if (wmWorker) await wmWorker.close();
  if (ordersWorker) await ordersWorker.close();
  if (ordersEvents) await ordersEvents.close();
  if (wmQueue) await wmQueue.close();
  if (ordersQueue) await ordersQueue.close();
  await redis.quit();
  await r.tat();
  if (!dbClosed) db.close();
}</code></pre>

<p>Real output measured in a single run on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — timings and lag will vary by CPU):</p>
<div class="out">=== HIỆN TRẠNG MÃ KHỞI ĐẦU HỎNG (UNIPRINT HUB — LAB CHƯƠNG 1) ===
[PHA A · DỮ LIỆU] oversized bị chặn=false | ORD-301 gửi tới=old-301@fpt.edu.vn | ORD-302 (đã huỷ) vẫn bị in=true | keepLogs=0
[PHA A · STREAM] MEMORY USAGE :events = 127.3 KB (do returnvalue 20 KB rò vào Stream!)
[PHA B · ƯU TIÊN] Thứ tự chạy thật = ORD-303(BULK) -&gt; ORD-304(BULK) -&gt; ORD-301(EXPRESS) -&gt; ORD-302(EXPRESS) -&gt; ORD-301(EXPRESS)
[PHA C · TRẠNG THÁI &amp; TRỄ] getJobState('print-ORD-301')=unknown | số lần in ORD-301 sau bấm đúp=2 | duplicated=0 | state(pickup-ORD-301)=unknown | delayed ORD-301=2 | delayed ORD-302=1
[PHA D · CPU INLINE] 6 job đóng dấu PDF xong trong 516ms | maxEventLoopLag=216ms | threadIds=[0] | processedBy=unset
[PHA E · TẮT SAI THỨ TỰ] ORD-399 state=failed | lỗi: database is not open | QueueEvents={"added":10,"active":7,"progress":0,"completed":6,"duplicated":0}

--- BẢNG KIỂM TRA 5 TIÊU CHÍ LAB CHƯƠNG 1 (MÃ KHỞI ĐẦU) ---
1. Payload mỏng + sizeLimit + đọc DB + :events nhỏ : FAIL
2. Thứ tự ưu tiên Express trước Bulk (thoát bẫy 0) : FAIL
3. jobId + retention + changeDelay/remove job trễ  : FAIL
4. Sandboxed CPU Worker (maxEventLoopLag &lt; 40ms)   : FAIL (216ms)
5. QueueEvents + tắt êm Worker trước DB (0 lỗi)    : FAIL</div>

<p>Every single symptom jumps off the screen: <code>ORD-303</code> and <code>ORD-304</code> (Bulk) ran <strong>before</strong> Express orders; <code>ORD-301</code> emailed the stale address, and because <code>removeOnComplete: true</code> deleted the job Hash the instant it completed, it simultaneously caused two independent failures — <code>getJobState()</code> returned <code>'unknown'</code> AND the <code>jobId</code> key vanished so the double-click printed <code>ORD-301</code> a second time; cancelled <code>ORD-302</code> still printed AND kept an orphan reminder; Stream <code>:events</code> swelled to <strong>127.3 KB</strong> from just 5 jobs; inline CPU watermarking froze the main loop for <strong>216 ms</strong> (<code>threadIds=[0]</code>, <code>processedBy=unset</code>); and premature <code>db.close()</code> killed active job <code>ORD-399</code> with <code>database is not open</code>.</p>

<h3>4. Three-tier hints — read one tier at a time only when stuck</h3>
<p>Try fixing all five issues on your own first. Only step down to the next tier when stuck for more than 10 minutes:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tier 1 — Direction &amp; architecture (no API spoilers)</div><div class="lz-nsub">Fix the five faults independently: (a) shrink <code>job.data</code> to IDs + enforce a byte limit on Producer, query SQLite inside the Worker, store large output in a Claim Check map, and return only a small key; (b) assign explicit positive priority numbers to every tier so nothing falls into <code>priority: 0</code>; (c) keep a bounded window of finished jobs so polling and <code>jobId</code> deduplication both work, and mutate delayed reminders by deterministic ID instead of enqueuing extras; (d) move <code>pbkdf2Sync</code> into a separate Sandboxed Processor file running in worker threads; (e) drain all Workers before touching SQLite or Redis.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tier 2 — Exact BullMQ 5 options &amp; methods</div><div class="lz-nsub">On <code>ordersQueue</code> set <code>defaultJobOptions: { sizeLimit: 2048, keepLogs: 5, removeOnComplete: { count: 100, age: 3600 }, removeOnFail: { count: 200, age: 86400 } }</code>. Use <code>PRIORITY = { EXPRESS: 1, STANDARD: 5, BULK: 10 }</code>. Enqueue reminders with <code>jobId: 'pickup-ORD-301'</code> / <code>'pickup-ORD-302'</code>, then call <code>await (await ordersQueue.getJob('pickup-ORD-301')).changeDelay(250)</code> and <code>await (await ordersQueue.getJob('pickup-ORD-302')).remove()</code>. For the CPU queue, pass <code>new URL('./02-watermark-processor.mjs', import.meta.url)</code> to <code>new Worker(WATERMARK_QUEUE, processorUrl, { ..., concurrency: 3, useWorkerThreads: true, name: 'uniprint-wm-worker' })</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tier 3 — Wiring details, Sandboxed file &amp; shutdown sequence</div><div class="lz-nsub">In <code>02-watermark-processor.mjs</code>, export <code>export default async function (job)</code>, import <code>threadId</code> from <code>node:worker_threads</code>, call <code>await job.updateProgress(100)</code>, and return a small <code>{ orderId, watermarkedKey, threadId }</code> object. In <code>ordersWorker</code>, query SQLite first, call <code>await job.updateProgress(...)</code> and <code>await job.log(...)</code>; when <code>row.status === 'CANCELLED'</code>, push <code>&#96;&#36;{row.order_id}(&#36;{row.tier}:SKIPPED)&#96;</code> into <code>execOrder</code> before returning early (so <code>while (execOrder.length &lt; 4)</code> never hangs and <code>check2</code> sees both Express orders first); for <code>pickup-reminder</code>, return <code>{ orderId: row.order_id, remindedEmail: row.student_email }</code>; and attach <code>worker.on('error', ...)</code> on both workers. Configure the single <code>ordersEvents</code> instance with <code>lastEventId: '0-0'</code>. In Phase E, await <code>on399Started</code>, then call <code>await ordersWorker.close()</code> and <code>await wmWorker.close()</code> <em>while SQLite and Redis remain open</em>, verify <code>getJobState('print-ORD-399') === 'completed'</code>, and close <code>QueueEvents</code> → <code>Queue</code> → <code>redis.quit()</code> → <code>r.tat()</code> → <code>db.close()</code> inside <code>finally</code>.</div></div></div>
</div>

<h3>5. Grading rubric (10 points total)</h3>
<p>Grade your solution strictly against this 10-point table (passing bar for Chapter 1: <strong>at least 8.0 / 10</strong>, with no criterion scoring 0):</p>
<table>
  <thead>
    <tr><th>Criterion</th><th>Weight</th><th>Full marks (2.0 pts)</th><th>Zero marks (0 pts)</th></tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Thin payload, <code>sizeLimit</code>, live DB &amp; lean <code>returnvalue</code> (1.3)</strong></td>
      <td>2.0</td>
      <td><code>sizeLimit: 2048</code> rejects oversized payloads before Redis; Worker reads live SQLite (emails <code>new-301@fpt.edu.vn</code>, skips cancelled <code>ORD-302</code>); <code>keepLogs: 5</code> caps logs at 5/7; pointer-only <code>returnvalue</code> keeps <code>:events</code> under <code>32 KB</code>.</td>
      <td>Sends base64/email in <code>job.data</code>, skips DB lookup, prints cancelled order, or leaks 20 KB blobs into <code>:events</code>.</td>
    </tr>
    <tr>
      <td><strong>2. Priority ordering without the <code>priority: 0</code> trap (1.4)</strong></td>
      <td>2.0</td>
      <td>All jobs on the shared queue have explicit positive priorities (<code>EXPRESS = 1</code>, <code>BULK = 10</code>); execution log proves Express orders run strictly ahead of Bulk orders.</td>
      <td>Leaves Bulk jobs at default <code>priority: 0</code> so they cut ahead of <code>priority: 1</code> Express jobs.</td>
    </tr>
    <tr>
      <td><strong>3. Custom <code>jobId</code>, bounded retention &amp; <code>changeDelay</code>/<code>remove</code> (1.1 &amp; 1.4)</strong></td>
      <td>2.0</td>
      <td>Bounded <code>KeepJobs</code> (<code>count</code> + <code>age</code> in seconds); <code>getJobState('print-ORD-301') === 'completed'</code>; double-click triggers <code>duplicated &gt;= 1</code> (1 print); <code>pickup-ORD-301</code> rescheduled via <code>changeDelay()</code>; <code>pickup-ORD-302</code> removed via <code>remove()</code> (<code>unknown</code>).</td>
      <td>Keeps <code>removeOnComplete: true</code> (returns <code>unknown</code> &amp; prints twice), uses invalid <code>jobId</code> (<code>:</code> or pure integer), or duplicates delayed reminders.</td>
    </tr>
    <tr>
      <td><strong>4. Sandboxed CPU Worker &amp; event loop lag (1.2)</strong></td>
      <td>2.0</td>
      <td>Separate processor loaded via <code>new URL(...)</code> with <code>useWorkerThreads: true</code>, <code>concurrency: 3</code>, <code>name</code>, and <code>worker.on('error')</code>; main-thread <code>maxEventLoopLag &lt; 40ms</code>, <code>threadId &gt; 0</code>, and <code>job.processedBy</code> matches worker name.</td>
      <td>Runs <code>pbkdf2Sync</code> inline on main thread (<code>maxEventLoopLag &gt;= 40ms</code>), passes invalid path string, or omits error handler.</td>
    </tr>
    <tr>
      <td><strong>5. <code>QueueEvents</code> lifecycle &amp; ordered graceful shutdown (1.1 &amp; 1.2)</strong></td>
      <td>2.0</td>
      <td>Single <code>QueueEvents</code> observes <code>added</code>/<code>active</code>/<code>progress</code>/<code>completed</code>/<code>duplicated</code>; awaits <code>worker.close()</code> BEFORE closing SQLite/Redis so active <code>ORD-399</code> finishes <code>completed</code> with 0 errors and clean exit.</td>
      <td>Closes SQLite/Redis before <code>worker.close()</code>, crashes active job <code>ORD-399</code>, or leaks background Redis/worker handles.</td>
    </tr>
  </tbody>
</table>

<h3>✅ Reference solution (read only after finishing)</h3>
<p>Compare your solution against the two reference files below only after running your own implementation. First, the dedicated Sandboxed Processor for CPU-heavy PDF watermarking:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-1-5-lab/02-watermark-processor.mjs</span>
<span class="tok-comment">// Sandboxed Processor running inside worker_threads (useWorkerThreads: true) for CPU-heavy PDF watermarking.</span>
import { pbkdf2Sync } from 'node:crypto';
import { threadId } from 'node:worker_threads';

export default async function (job) {
  await job.updateProgress(25);
  <span class="tok-comment">// Simulate synchronous CPU watermarking &amp; PDF integrity hash off the main event loop</span>
  const digest = pbkdf2Sync(
    &#96;pdf-&#36;{job.data.orderId}-&#36;{job.data.artifactKey}&#96;,
    'uniprint-salt',
    700000,
    32,
    'sha256'
  )
    .toString('hex')
    .slice(0, 12);
  await job.updateProgress(100);
  <span class="tok-comment">// Return only a tiny Claim Check pointer (keeps Redis Stream :events lean)</span>
  return {
    orderId: job.data.orderId,
    watermarkedKey: &#96;r2://uniprint-sandbox/out/&#36;{job.data.orderId}-&#36;{digest}.pdf&#96;,
    threadId,
  };
}</code></pre>

<p>Second, the complete 10/10 reference script uniting all four lessons of Chapter 1:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-1-5-lab/02-loi-giai-chuan.mjs</span>
<span class="tok-comment">// 10/10 REFERENCE SOLUTION for Chapter 1 Lab — UniPrint Hub (synthesizes Lessons 1.1 -&gt; 1.4).</span>
<span class="tok-comment">// Fixes all 5 flaws:</span>
<span class="tok-comment">//   1. Thin ID + Claim Check payload + sizeLimit: 2048 + live SQLite lookup + lean returnvalue + keepLogs: 5</span>
<span class="tok-comment">//   2. Explicit positive priorities (EXPRESS=1, BULK=10) escaping the priority: 0 (LIST :wait) trap</span>
<span class="tok-comment">//   3. Valid custom jobIds + bounded removeOnComplete/removeOnFail + changeDelay() &amp; remove() on delayed reminders</span>
<span class="tok-comment">//   4. Sandboxed Processor (useWorkerThreads: true) keeping maxEventLoopLag low + opts.name + worker.on('error')</span>
<span class="tok-comment">//   5. QueueEvents lifecycle visibility + ordered graceful shutdown (Workers -&gt; QueueEvents -&gt; Queue -&gt; Redis -&gt; SQLite)</span>

import { DatabaseSync } from 'node:sqlite';
import Redis from 'ioredis';
import { Queue, Worker, QueueEvents } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const REDIS_PORT = 18645;
const PREFIX = 'uniprint-prod';
const ORDERS_QUEUE = 'uniprint-orders';
const WATERMARK_QUEUE = 'uniprint-watermark';
const PRIORITY = { EXPRESS: 1, STANDARD: 5, BULK: 10 };

const guard = setTimeout(() =&gt; {
  console.error('[TIMEOUT] Script quá 18 giây — ép thoát');
  process.exit(1);
}, 18000);
guard.unref();

const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE print_orders (
    order_id TEXT PRIMARY KEY,
    student_email TEXT NOT NULL,
    status TEXT NOT NULL,
    tier TEXT NOT NULL,
    pages INTEGER NOT NULL,
    artifact_key TEXT NOT NULL
  );
&#96;);

const insertOrder = db.prepare(
  'INSERT INTO print_orders (order_id, student_email, status, tier, pages, artifact_key) VALUES (?, ?, ?, ?, ?, ?)'
);
insertOrder.run('ORD-301', 'old-301@fpt.edu.vn', 'PAID', 'EXPRESS', 42, 'r2://uniprint-sandbox/raw/ORD-301.pdf');
insertOrder.run('ORD-302', 'sv-302@fpt.edu.vn', 'PAID', 'EXPRESS', 18, 'r2://uniprint-sandbox/raw/ORD-302.pdf');
insertOrder.run('ORD-303', 'sv-303@fpt.edu.vn', 'PAID', 'BULK', 12, 'r2://uniprint-sandbox/raw/ORD-303.pdf');
insertOrder.run('ORD-304', 'sv-304@fpt.edu.vn', 'PAID', 'BULK', 15, 'r2://uniprint-sandbox/raw/ORD-304.pdf');
insertOrder.run('ORD-399', 'sv-399@fpt.edu.vn', 'PAID', 'EXPRESS', 24, 'r2://uniprint-sandbox/raw/ORD-399.pdf');

<span class="tok-comment">// In-memory sandbox simulating Cloudflare R2 object storage (Claim Check)</span>
const sandboxStorage = new Map();

const r = await batRedisTam(REDIS_PORT, ['--maxmemory', '32mb', '--maxmemory-policy', 'noeviction']);
const redis = new Redis({ host: '127.0.0.1', port: REDIS_PORT });
const producerConn = { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: 2 };
const workerConn = { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: null };

let ordersQueue;
let wmQueue;
let ordersWorker;
let wmWorker;
let ordersEvents;

try {
  console.log('=== LỜI GIẢI CHUẨN LAB CHƯƠNG 1 (UNIPRINT HUB) ===');

  const [, policy] = await redis.config('GET', 'maxmemory-policy');
  if (policy !== 'noeviction') throw new Error(&#96;Sai Redis policy: &#36;{policy}&#96;);

  <span class="tok-comment">// 1. Queue configuration: sizeLimit 2048 B, keepLogs: 5, bounded KeepJobs (neither true nor false)</span>
  ordersQueue = new Queue(ORDERS_QUEUE, {
    connection: producerConn,
    prefix: PREFIX,
    defaultJobOptions: {
      sizeLimit: 2048,
      keepLogs: 5,
      removeOnComplete: { count: 100, age: 3600 },
      removeOnFail: { count: 200, age: 86400 },
    },
  });

  wmQueue = new Queue(WATERMARK_QUEUE, {
    connection: producerConn,
    prefix: PREFIX,
    defaultJobOptions: {
      sizeLimit: 1024,
      removeOnComplete: { count: 100, age: 3600 },
      removeOnFail: { count: 100, age: 86400 },
    },
  });

  <span class="tok-comment">// 2. Single shared QueueEvents observing the full job lifecycle (Lesson 1.1), with lastEventId: '0-0' so no early events are missed</span>
  ordersEvents = new QueueEvents(ORDERS_QUEUE, {
    connection: workerConn,
    prefix: PREFIX,
    lastEventId: '0-0',
  });
  const lifecycleCounts = { added: 0, active: 0, progress: 0, completed: 0, duplicated: 0 };
  ordersEvents.on('added', () =&gt; lifecycleCounts.added++);
  ordersEvents.on('active', () =&gt; lifecycleCounts.active++);
  ordersEvents.on('progress', () =&gt; lifecycleCounts.progress++);
  ordersEvents.on('completed', () =&gt; lifecycleCounts.completed++);
  ordersEvents.on('duplicated', () =&gt; lifecycleCounts.duplicated++);
  await ordersEvents.waitUntilReady();

  <span class="tok-comment">// --- Phase A: Verify sizeLimit blocks fat base64 payload before Redis ---</span>
  let oversizedError = '';
  try {
    await ordersQueue.add('print-order', {
      schemaVersion: 1,
      orderId: 'ORD-BAD',
      pdfBase64: 'A'.repeat(4096),
    });
  } catch (err) {
    oversizedError = err.message;
  }

  <span class="tok-comment">// Enqueue 4 thin ID-only orders with explicit positive priorities (escaping the priority: 0 trap!)</span>
  await ordersQueue.add(
    'print-order',
    { schemaVersion: 1, orderId: 'ORD-303' },
    { jobId: 'print-ORD-303', priority: PRIORITY.BULK }
  );
  await ordersQueue.add(
    'print-order',
    { schemaVersion: 1, orderId: 'ORD-304' },
    { jobId: 'print-ORD-304', priority: PRIORITY.BULK }
  );
  await ordersQueue.add(
    'print-order',
    { schemaVersion: 1, orderId: 'ORD-301' },
    { jobId: 'print-ORD-301', priority: PRIORITY.EXPRESS }
  );
  await ordersQueue.add(
    'print-order',
    { schemaVersion: 1, orderId: 'ORD-302' },
    { jobId: 'print-ORD-302', priority: PRIORITY.EXPRESS }
  );

  <span class="tok-comment">// Enqueue 2 delayed pickup reminders with valid deterministic jobIds (no ':', not pure integers)</span>
  await ordersQueue.add(
    'pickup-reminder',
    { schemaVersion: 1, orderId: 'ORD-301' },
    { jobId: 'pickup-ORD-301', delay: 2000, priority: PRIORITY.STANDARD }
  );
  await ordersQueue.add(
    'pickup-reminder',
    { schemaVersion: 1, orderId: 'ORD-302' },
    { jobId: 'pickup-ORD-302', delay: 2000, priority: PRIORITY.STANDARD }
  );

  <span class="tok-comment">// While waiting: ORD-301 changes email &amp; reschedules pickup; ORD-302 cancels &amp; removes reminder</span>
  db.prepare('UPDATE print_orders SET student_email = ? WHERE order_id = ?').run('new-301@fpt.edu.vn', 'ORD-301');
  db.prepare('UPDATE print_orders SET status = ? WHERE order_id = ?').run('CANCELLED', 'ORD-302');

  const pickup301 = await ordersQueue.getJob('pickup-ORD-301');
  await pickup301.changeDelay(250);
  const pickup302 = await ordersQueue.getJob('pickup-ORD-302');
  await pickup302.remove();
  const statePickup302 = await ordersQueue.getJobState('pickup-ORD-302');

  const execOrder = [];
  const deliveredLog = [];
  let ord301PrintCount = 0;
  let ord399Result = null;
  let active399Started;
  const on399Started = new Promise((res) =&gt; { active399Started = res; });

  <span class="tok-comment">// 3. Orders Worker: always queries live SQLite truth and returns a lean pointer</span>
  ordersWorker = new Worker(
    ORDERS_QUEUE,
    async (job) =&gt; {
      await job.updateProgress(20);
      const row = db
        .prepare('SELECT order_id, student_email, status, tier, pages, artifact_key FROM print_orders WHERE order_id = ?')
        .get(job.data.orderId);

      if (!row || row.status === 'CANCELLED') {
        await job.log(&#96;Bỏ qua đơn &#36;{job.data.orderId} vì trạng thái=&#36;{row?.status ?? 'MISSING'}&#96;);
        execOrder.push(&#96;&#36;{job.data.orderId}(&#36;{row?.tier ?? 'NA'}:SKIPPED)&#96;);
        await job.updateProgress(100);
        return { orderId: job.data.orderId, skipped: true, reason: row?.status ?? 'MISSING' };
      }

      if (job.name === 'pickup-reminder') {
        await job.log(&#96;Nhắc lấy tài liệu tới &#36;{row.student_email}&#96;);
        await job.updateProgress(100);
        return { orderId: row.order_id, remindedEmail: row.student_email };
      }

      if (row.order_id === 'ORD-399') {
        active399Started();
        await new Promise((res) =&gt; setTimeout(res, 180));
        <span class="tok-comment">// Verify SQLite is still open right up to completion while worker.close() drains cleanly</span>
        const latest = db.prepare('SELECT student_email FROM print_orders WHERE order_id = ?').get('ORD-399');
        await job.updateProgress(100);
        ord399Result = { orderId: 'ORD-399', email: latest.student_email };
        return ord399Result;
      }

      await new Promise((res) =&gt; setTimeout(res, 25));
      execOrder.push(&#96;&#36;{row.order_id}(&#36;{row.tier})&#96;);
      deliveredLog.push({ orderId: row.order_id, email: row.student_email, statusSeen: row.status });
      if (row.order_id === 'ORD-301') ord301PrintCount++;

      <span class="tok-comment">// Save heavy rendered blob to sandbox storage (Claim Check), return only the pointer</span>
      const receiptKey = &#96;r2://uniprint-sandbox/receipts/&#36;{row.order_id}.pdf&#96;;
      sandboxStorage.set(receiptKey, 'X'.repeat(20480));
      for (let step = 1; step &lt;= 7; step++) {
        await job.log(&#96;Bước xử lý #&#36;{step} cho &#36;{row.order_id}&#96;);
      }
      await job.updateProgress(100);
      return { orderId: row.order_id, receiptKey, pages: row.pages };
    },
    {
      connection: workerConn,
      prefix: PREFIX,
      concurrency: 1,
      name: 'uniprint-orders-w1',
    }
  );
  ordersWorker.on('error', (err) =&gt; console.error('[ORDERS WORKER ERR]', err.message));
  await ordersWorker.waitUntilReady();

  while (execOrder.length &lt; 4 || (await ordersQueue.getJobState('pickup-ORD-301')) !== 'completed') {
    await new Promise((res) =&gt; setTimeout(res, 25));
  }

  <span class="tok-comment">// Inspect state, bounded log count (keepLogs: 5), and double-click deduplication on print-ORD-301</span>
  const stateOrd301 = await ordersQueue.getJobState('print-ORD-301');
  const job301Logs = await ordersQueue.getJobLogs('print-ORD-301');
  await ordersQueue.add(
    'print-order',
    { schemaVersion: 1, orderId: 'ORD-301' },
    { jobId: 'print-ORD-301', priority: PRIORITY.EXPRESS }
  );
  await new Promise((res) =&gt; setTimeout(res, 100));

  const pickup301Final = await ordersQueue.getJob('pickup-ORD-301');
  const eventsMemBytes = (await redis.memory('USAGE', &#96;&#36;{PREFIX}:&#36;{ORDERS_QUEUE}:events&#96;, 'SAMPLES', '0')) ?? 0;

  const ord301Sent = deliveredLog.find((x) =&gt; x.orderId === 'ORD-301');
  const ord302Printed = deliveredLog.some((x) =&gt; x.orderId === 'ORD-302');

  console.log(&#96;[PHA A · DỮ LIỆU] sizeLimit chặn="&#36;{oversizedError}" | ORD-301 gửi tới=&#36;{ord301Sent?.email} | ORD-302 bị in=&#36;{ord302Printed} | keepLogs giữ=&#36;{job301Logs.logs.length}/7&#96;);
  console.log(&#96;[PHA A · STREAM] MEMORY USAGE :events = &#36;{(eventsMemBytes / 1024).toFixed(1)} KB (gọn nhờ returnvalue chỉ chứa con trỏ)&#96;);
  console.log(&#96;[PHA B · ƯU TIÊN] Thứ tự chạy thật = &#36;{execOrder.join(' -&gt; ')}&#96;);
  console.log(&#96;[PHA C · TRẠNG THÁI &amp; TRỄ] state(print-ORD-301)=&#36;{stateOrd301} | số lần in ORD-301=&#36;{ord301PrintCount} | duplicated=&#36;{lifecycleCounts.duplicated} | pickup-ORD-301=&#36;{JSON.stringify(pickup301Final?.returnvalue)} | state(pickup-ORD-302)=&#36;{statePickup302}&#96;);

  <span class="tok-comment">// --- Phase D: Sandboxed Processor (useWorkerThreads: true) for 6 CPU-heavy watermarking jobs ---</span>
  let maxLagMs = 0;
  let expectedTick = performance.now() + 30;
  const hb = setInterval(() =&gt; {
    const now = performance.now();
    const lag = Math.max(0, now - expectedTick);
    if (lag &gt; maxLagMs) maxLagMs = lag;
    expectedTick = now + 30;
  }, 30);

  const processorUrl = new URL('./02-watermark-processor.mjs', import.meta.url);
  const wmResults = [];
  wmWorker = new Worker(WATERMARK_QUEUE, processorUrl, {
    connection: workerConn,
    prefix: PREFIX,
    concurrency: 3,
    useWorkerThreads: true,
    name: 'uniprint-wm-worker',
  });
  wmWorker.on('completed', (job, returnvalue) =&gt; {
    wmResults.push({ ...returnvalue, processedBy: job.processedBy });
  });
  wmWorker.on('error', (err) =&gt; console.error('[WM WORKER ERR]', err.message));
  await wmWorker.waitUntilReady();

  const wmStart = performance.now();
  await wmQueue.addBulk(
    Array.from({ length: 6 }, (_, i) =&gt; ({
      name: 'watermark-pdf',
      data: { schemaVersion: 1, orderId: &#96;WM-&#36;{i + 1}&#96;, artifactKey: &#96;r2://uniprint-sandbox/raw/WM-&#36;{i + 1}.pdf&#96; },
    }))
  );
  while (wmResults.length &lt; 6) {
    await new Promise((res) =&gt; setTimeout(res, 20));
  }
  const wmElapsed = Math.round(performance.now() - wmStart);
  clearInterval(hb);

  const uniqueThreads = [...new Set(wmResults.map((x) =&gt; x.threadId))].sort((a, b) =&gt; a - b);
  const processedBySample = wmResults[0]?.processedBy;
  console.log(
    &#96;[PHA D · SANDBOXED CPU] 6 job xong trong &#36;{wmElapsed}ms | maxEventLoopLag=&#36;{Math.round(maxLagMs)}ms | threadIds=[&#36;{uniqueThreads.join(',')}] | processedBy=&#36;{processedBySample}&#96;
  );

  <span class="tok-comment">// --- Phase E: Ordered graceful shutdown while ORD-399 is active ---</span>
  await ordersQueue.add('print-order', { schemaVersion: 1, orderId: 'ORD-399' }, { jobId: 'print-ORD-399', priority: PRIORITY.EXPRESS });
  await on399Started;

  <span class="tok-comment">// Close Workers FIRST (draining active ORD-399 while SQLite &amp; Redis stay open!)</span>
  await ordersWorker.close();
  ordersWorker = null;
  await wmWorker.close();
  wmWorker = null;

  const state399 = await ordersQueue.getJobState('print-ORD-399');
  console.log(
    &#96;[PHA E · TẮT ÊM &amp; LIFECYCLE] ORD-399 state=&#36;{state399} result=&#36;{JSON.stringify(ord399Result)} | QueueEvents=&#36;{JSON.stringify(lifecycleCounts)}&#96;
  );

  const check1 =
    oversizedError.includes('exceeds the limit') &amp;&amp;
    ord301Sent?.email === 'new-301@fpt.edu.vn' &amp;&amp;
    !ord302Printed &amp;&amp;
    job301Logs.logs.length === 5 &amp;&amp;
    eventsMemBytes &lt; 32 * 1024;
  const check2 = execOrder[0]?.includes('EXPRESS') &amp;&amp; execOrder[1]?.includes('EXPRESS') &amp;&amp; execOrder[2]?.includes('BULK');
  const check3 =
    stateOrd301 === 'completed' &amp;&amp;
    ord301PrintCount === 1 &amp;&amp;
    lifecycleCounts.duplicated &gt;= 1 &amp;&amp;
    pickup301Final?.returnvalue?.remindedEmail === 'new-301@fpt.edu.vn' &amp;&amp;
    statePickup302 === 'unknown';
  const check4 = maxLagMs &lt; 40 &amp;&amp; uniqueThreads.every((id) =&gt; id &gt; 0) &amp;&amp; processedBySample === 'uniprint-wm-worker';
  const check5 = state399 === 'completed' &amp;&amp; ord399Result?.orderId === 'ORD-399' &amp;&amp; lifecycleCounts.progress &gt; 0 &amp;&amp; lifecycleCounts.completed &gt;= 6;

  console.log('&#92;n--- BẢNG KIỂM TRA 5 TIÊU CHÍ LAB CHƯƠNG 1 (LỜI GIẢI CHUẨN) ---');
  console.log(&#96;1. Payload mỏng + sizeLimit + đọc DB + :events nhỏ : &#36;{check1 ? 'PASS' : 'FAIL'}&#96;);
  console.log(&#96;2. Thứ tự ưu tiên Express trước Bulk (thoát bẫy 0) : &#36;{check2 ? 'PASS' : 'FAIL'}&#96;);
  console.log(&#96;3. jobId + retention + changeDelay/remove job trễ  : &#36;{check3 ? 'PASS' : 'FAIL'}&#96;);
  console.log(&#96;4. Sandboxed CPU Worker (maxEventLoopLag &lt; 40ms)   : &#36;{check4 ? 'PASS' : &#96;FAIL (&#36;{Math.round(maxLagMs)}ms)&#96;}&#96;);
  console.log(&#96;5. QueueEvents + tắt êm Worker trước DB (0 lỗi)    : &#36;{check5 ? 'PASS' : 'FAIL'}&#96;);
} finally {
  if (wmWorker) await wmWorker.close();
  if (ordersWorker) await ordersWorker.close();
  if (ordersEvents) await ordersEvents.close();
  if (wmQueue) await wmQueue.close();
  if (ordersQueue) await ordersQueue.close();
  await redis.quit();
  await r.tat();
  db.close();
  console.log('[SHUTDOWN] Đã đóng sạch Worker -&gt; QueueEvents -&gt; Queue -&gt; Redis -&gt; SQLite.');
}</code></pre>

<p>Real output measured in a single run on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — timings will vary on your machine):</p>
<div class="out">=== LỜI GIẢI CHUẨN LAB CHƯƠNG 1 (UNIPRINT HUB) ===
[PHA A · DỮ LIỆU] sizeLimit chặn="The size of job print-order exceeds the limit 2048 bytes" | ORD-301 gửi tới=new-301@fpt.edu.vn | ORD-302 bị in=false | keepLogs giữ=5/7
[PHA A · STREAM] MEMORY USAGE :events = 4.7 KB (gọn nhờ returnvalue chỉ chứa con trỏ)
[PHA B · ƯU TIÊN] Thứ tự chạy thật = ORD-301(EXPRESS) -&gt; ORD-302(EXPRESS:SKIPPED) -&gt; ORD-303(BULK) -&gt; ORD-304(BULK)
[PHA C · TRẠNG THÁI &amp; TRỄ] state(print-ORD-301)=completed | số lần in ORD-301=1 | duplicated=1 | pickup-ORD-301={"orderId":"ORD-301","remindedEmail":"new-301@fpt.edu.vn"} | state(pickup-ORD-302)=unknown
[PHA D · SANDBOXED CPU] 6 job xong trong 251ms | maxEventLoopLag=2ms | threadIds=[1,2,3] | processedBy=uniprint-wm-worker
[PHA E · TẮT ÊM &amp; LIFECYCLE] ORD-399 state=completed result={"orderId":"ORD-399","email":"sv-399@fpt.edu.vn"} | QueueEvents={"added":7,"active":6,"progress":12,"completed":6,"duplicated":1}

--- BẢNG KIỂM TRA 5 TIÊU CHÍ LAB CHƯƠNG 1 (LỜI GIẢI CHUẨN) ---
1. Payload mỏng + sizeLimit + đọc DB + :events nhỏ : PASS
2. Thứ tự ưu tiên Express trước Bulk (thoát bẫy 0) : PASS
3. jobId + retention + changeDelay/remove job trễ  : PASS
4. Sandboxed CPU Worker (maxEventLoopLag &lt; 40ms)   : PASS
5. QueueEvents + tắt êm Worker trước DB (0 lỗi)    : PASS
[SHUTDOWN] Đã đóng sạch Worker -&gt; QueueEvents -&gt; Queue -&gt; Redis -&gt; SQLite.</div>

<p>Compare the measured results side by side: Redis Stream <code>:events</code> shrank from <strong>127.3 KB down to 4.7 KB</strong> (27× smaller), Express orders ran strictly ahead of Bulk orders, <code>ORD-301</code> reached the updated email once while double-click emitted <code>duplicated=1</code>, cancelled <code>ORD-302</code> was skipped cleanly and its reminder deleted, CPU watermarking dropped from <strong>516 ms / 216 ms lag</strong> down to <strong>251 ms / 2 ms lag</strong> across 3 reused worker threads (<code>[1,2,3]</code>), and active job <code>ORD-399</code> drained cleanly to <code>completed</code> before SQLite closed.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Data Contract</span><span class="lz-v">ID-only payload + <code>sizeLimit: 2048</code> + live SQLite query + Claim Check pointer keep Redis RAM tiny and eliminate stale-data bugs.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Scheduling &amp; Priority</span><span class="lz-v">Explicit positive priority tiers (<code>1 / 5 / 10</code>) escape the <code>priority: 0</code> trap; <code>changeDelay()</code> &amp; <code>remove()</code> control delayed jobs cleanly.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Retention &amp; Dedup</span><span class="lz-v">Bounded <code>KeepJobs</code> (<code>count</code> + <code>age</code> in seconds) preserves status polling AND custom <code>jobId</code> deduplication without unbounded RAM growth.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · CPU Isolation</span><span class="lz-v">Sandboxed Processor (<code>useWorkerThreads: true</code> via <code>new URL(...)</code>) keeps main-thread event loop lag at ~2 ms while reusing threads via <code>ChildPool</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 5 · Lifecycle &amp; Shutdown</span><span class="lz-v">Shared <code>QueueEvents</code> tracks every state transition; closing Workers BEFORE DB/Redis prevents half-finished active jobs from crashing.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Passing a <code>'file://...'</code> string to a Sandboxed Processor, or forgetting the <code>removeOnFail: false</code> dedup trap.</strong> First, BullMQ's sandbox loader checks <code>processor instanceof URL</code> (Lesson <a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">1.2</a>) — passing a raw <code>'file://...'</code> string instead of <code>new URL('./file.mjs', import.meta.url)</code> fails on ESM loaders, especially on Windows. Second, remember from Lesson <a href="/courses/background-jobs/learn?lessonSlug=job-1-4-tuy-chon">1.4</a> that if a custom <code>jobId</code> fails and sits in <code>:failed</code> under <code>removeOnFail: false</code>, calling <code>queue.add()</code> again with the same <code>jobId</code> is silently ignored as a duplicate — you must either call <code>job.retry()</code> or remove the failed job first.</p></div>

<h3>🚀 Stretch challenges (for going further)</h3>
<p>Scored 10/10 and want to stress-test your Chapter 1 mastery? Try three focused experiments on a copy of <code>02-loi-giai-chuan.mjs</code>:</p>
<ol>
  <li><strong>Expedite, reprioritize, and probe invalid <code>jobId</code> rules:</strong> Add a <code>BULK</code> job with <code>priority: 10</code>, boost it to <code>priority: 2</code> using <code>await job.changePriority({ priority: 2 })</code>, and expedite a delayed reminder immediately with <code>await pickup301.promote()</code>. Also try enqueuing <code>jobId: '123'</code> and <code>jobId: 'print:ORD-301'</code> to verify BullMQ throws validation errors for pure integers and colons.</li>
  <li><strong>Checkpoint a long active job with <code>AbortSignal</code> during shutdown:</strong> Following <a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">Lesson 1.2</a>, import <code>WaitingError</code> from <code>'bullmq'</code>, give <code>ordersWorker</code> a 3-argument processor <code>async (job, token, signal)</code>, and run a 10-step loop on <code>ORD-399</code>. During shutdown, start <code>const closing = ordersWorker.close();</code> <em>before/alongside</em> calling <code>ordersWorker.cancelAllJobs('deploy-timeout');</code> and then <code>await closing;</code> (if you call <code>cancelAllJobs()</code> before <code>ordersWorker.close()</code> sets <code>closing</code>, the worker will immediately pull <code>ORD-399</code> right back into <code>active</code>). When <code>signal?.aborted</code> triggers, preserve existing fields with <code>await job.updateData({ ...job.data, lastSavedStep })</code> (since <code>updateData()</code> overwrites all of <code>job.data</code>), then run <code>await job.moveToWait(token); throw new WaitingError();</code>. Verify <code>await ordersQueue.getJobState('print-ORD-399') === 'prioritized'</code> — not <code>'waiting'</code> — because <code>print-ORD-399</code> carries <code>priority: PRIORITY.EXPRESS</code> (<code>1 &gt; 0</code>), so <code>moveToWait(token)</code> places it back in <code>ZSET :prioritized</code> (update your copy's <code>check5</code> assertion accordingly).</li>
  <li><strong>Trigger the circular <code>returnvalue</code> failure &amp; preview Chapter 2:</strong> Temporarily make a job return a self-referencing object (<code>const obj = {}; obj.self = obj; return obj;</code>) and watch <code>moveToCompleted()</code> reject it into <code>failed</code> even after the business logic already ran — setting the stage for retries, backoff, and dead-letter handling in <a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">Chapter 2</a>.</li>
</ol>

<h3>🛠 Course project · Milestone 1 — Upgrading lifecycle, thin payloads, priorities &amp; shutdown in your capstone</h3>
<p>Now upgrade the repository you tagged <code>milestone-0</code> in <a href="/courses/background-jobs/learn?lessonSlug=job-0-3-lab">Lesson 0.3</a> with everything from Chapter 1. Notice how Milestone 0 passed <code>memberEmail</code> and <code>court</code> straight inside <code>job.data</code> — Milestone 1 replaces that prototype habit with production-grade contracts:</p>

<table>
  <thead>
    <tr><th>Capstone topic (from Lesson 0.8)</th><th>What you upgrade in Milestone 1</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow Notify (Recommended)</strong></td><td>Switch <code>booking-confirmed</code> &amp; <code>reminder-24h</code> to thin <code>{ schemaVersion: 1, bookingId }</code> + <code>sizeLimit: 2048</code> reading live DB; explicit priorities (<code>CONFIRM=1, REMINDER=3, DIGEST=10</code>); reschedule/cancel 24h reminder via <code>changeDelay()</code>/<code>remove()</code>; offload evidence image hashing/resizing to a Sandboxed Processor (<code>useWorkerThreads: true</code>).</td></tr>
    <tr><td><strong>2. ClinicRemind</strong></td><td>Thin <code>appointmentId</code> payloads + live cancellation check; <code>URGENT_LAB=1, REMINDER=3, SURVEY=10</code>; reschedule/cancel patient reminder via deterministic <code>jobId</code> + <code>changeDelay()</code>/<code>remove()</code>; Sandboxed PDF lab-report generator.</td></tr>
    <tr><td><strong>3. ShopPulse</strong></td><td>Thin <code>orderId</code> payloads + Claim Check pointer for invoice PDFs; <code>PAYMENT_RECEIPT=1, SHIPPING=4, PROMO=10</code>; bounded <code>KeepJobs</code> + <code>QueueEvents</code> order-status tracker + ordered Worker-before-DB shutdown.</td></tr>
    <tr><td><strong>4. CourseMail</strong></td><td>Thin <code>enrolmentId</code> payloads + live email lookup; <code>OTP_ACCESS=1, WELCOME=3, WEEKLY_DIGEST=10</code>; deterministic <code>jobId</code> stopping double welcome emails; Sandboxed certificate PDF stamping.</td></tr>
    <tr><td><strong>5. DevDeploy Notifier</strong></td><td>Thin <code>buildId</code> payloads + Claim Check pointer for build logs (never paste 50 KB logs into <code>job.data</code>); <code>PROD_ALERT=1, STAGING=5, STALE_PR=10</code>; cancel stale-PR delayed job via <code>remove()</code> when PR merges.</td></tr>
    <tr><td><strong>6. Custom topic</strong></td><td>Apply all 4 mandatory Milestone 1 upgrades below to your chosen domain and document the priority tiers, <code>jobId</code> naming convention, and payload contract in <code>docs/chapter-1-contracts.md</code>.</td></tr>
  </tbody>
</table>

<h4>Mandatory requirements for Milestone 1</h4>
<ol>
  <li><strong>Thin payloads, <code>sizeLimit</code> &amp; live DB truth:</strong> Remove mutable user fields (email, status) and raw blobs from every <code>queue.add()</code> call. Enforce <code>sizeLimit</code> and <code>keepLogs</code> in <code>defaultJobOptions</code>, read live state from SQLite/PostgreSQL inside the Worker, and keep <code>returnvalue</code> to a compact status/pointer object.</li>
  <li><strong>Explicit priority tiers &amp; deterministic delayed lifecycle:</strong> Export a shared <code>PRIORITY</code> map (all values <code>&gt;= 1</code>, zero jobs left at default <code>0</code>). Give every job a valid deterministic <code>jobId</code> (no <code>:</code>, not pure integer), configure bounded <code>removeOnComplete</code>/<code>removeOnFail</code>, and prove both <code>changeDelay()</code> (reschedule) and <code>remove()</code> (cancel) work on your delayed reminder job.</li>
  <li><strong>Named Worker, Sandboxed CPU job (if applicable) &amp; <code>QueueEvents</code> telemetry:</strong> Set <code>name</code> and attach <code>worker.on('error')</code> on every Worker; if your capstone has a CPU-heavy job (image/PDF/export), run it via a Sandboxed Processor (<code>new URL(...)</code> + <code>useWorkerThreads: true</code>); add a shared <code>QueueEvents</code> observer printing lifecycle counts and verifying <code>MEMORY USAGE ...:events</code> stays lean.</li>
  <li><strong>Verified ordered graceful shutdown:</strong> Drain <code>await worker.close()</code> <em>before</em> closing <code>QueueEvents</code>, <code>Queue</code>, Redis, and your database, and document your contracts in <code>docs/chapter-1-contracts.md</code>.</li>
</ol>

<h4>▶️ Minimal working example — continuing “CourtSlot Notify” (Milestone 1)</h4>
<div class="note-ct">Continuing the exact same off-list sample topic from Milestone 0 (<strong>CourtSlot Notify</strong> — badminton court booking) so you can see how Milestone 1 builds directly on Milestone 0 without giving away your own capstone code. Ran for real on macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6; output pasted verbatim.</div>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-1-5-lab/03-moc-du-an-1-mau.mjs</span>
<span class="tok-comment">// MINIMAL WORKING EXAMPLE for 🛠 Milestone 1 — Sample topic: "CourtSlot Notify" (Badminton court booking).</span>
<span class="tok-comment">// Builds directly on Milestone 0 (chay/job-0-3-lab/03-moc-du-an-0-mau.mjs) using Chapter 1 techniques:</span>
<span class="tok-comment">//   - Thin ID-only payload + sizeLimit: 2048 + live SQLite lookup (email update &amp; cancelled court)</span>
<span class="tok-comment">//   - Explicit positive priorities (CONFIRM=1, REMINDER=3, DIGEST=10 — no priority: 0 trap)</span>
<span class="tok-comment">//   - Valid custom jobIds + bounded retention + reschedule via changeDelay() &amp; cancel via remove()</span>
<span class="tok-comment">//   - QueueEvents lifecycle visibility + named Worker + ordered shutdown (Worker before SQLite/Redis)</span>

import { DatabaseSync } from 'node:sqlite';
import Redis from 'ioredis';
import { Queue, Worker, QueueEvents } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const REDIS_PORT = 18646;
const PREFIX = 'courtslot-dev';
const QUEUE_NAME = 'court-notify';
const PRIORITY = { CONFIRM: 1, REMINDER: 3, DIGEST: 10 };

const guard = setTimeout(() =&gt; {
  console.error('[TIMEOUT] Script quá 14 giây — ép thoát');
  process.exit(1);
}, 14000);
guard.unref();

const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE bookings (
    booking_id TEXT PRIMARY KEY,
    court_name TEXT NOT NULL,
    member_email TEXT NOT NULL,
    status TEXT NOT NULL
  );
&#96;);
const addBooking = db.prepare('INSERT INTO bookings (booking_id, court_name, member_email, status) VALUES (?, ?, ?, ?)');
addBooking.run('CS-501', 'Sân 2', 'old-member@sandbox.local', 'CONFIRMED');
addBooking.run('CS-502', 'Sân 4', 'cancel-member@sandbox.local', 'CONFIRMED');

const r = await batRedisTam(REDIS_PORT, ['--maxmemory', '16mb', '--maxmemory-policy', 'noeviction']);
const redis = new Redis({ host: '127.0.0.1', port: REDIS_PORT });
const producerConn = { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: 2 };
const workerConn = { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: null };

let queue;
let worker;
let queueEvents;

try {
  const [, policy] = await redis.config('GET', 'maxmemory-policy');
  if (policy !== 'noeviction') throw new Error(&#96;Sai policy: &#36;{policy}&#96;);
  console.log(&#96;[MỐC 1 · COURTSLOT] Redis policy = &#36;{policy} | prefix = &#36;{PREFIX}&#96;);

  queue = new Queue(QUEUE_NAME, {
    connection: producerConn,
    prefix: PREFIX,
    defaultJobOptions: {
      sizeLimit: 2048,
      keepLogs: 5,
      removeOnComplete: { count: 100, age: 3600 },
      removeOnFail: { count: 200, age: 86400 },
    },
  });

  queueEvents = new QueueEvents(QUEUE_NAME, { connection: workerConn, prefix: PREFIX });
  const eventsSeen = { added: 0, delayed: 0, active: 0, completed: 0, duplicated: 0 };
  queueEvents.on('added', () =&gt; eventsSeen.added++);
  queueEvents.on('delayed', () =&gt; eventsSeen.delayed++);
  queueEvents.on('active', () =&gt; eventsSeen.active++);
  queueEvents.on('completed', () =&gt; eventsSeen.completed++);
  queueEvents.on('duplicated', () =&gt; eventsSeen.duplicated++);
  await queueEvents.waitUntilReady();
  await new Promise((res) =&gt; setTimeout(res, 40));

  <span class="tok-comment">// 1. Enqueue low-priority digest (10) FIRST, then high-priority confirmation (1) SECOND</span>
  await queue.add(
    'daily-digest',
    { schemaVersion: 1, date: '2026-12-02' },
    { jobId: 'digest-2026-12-02', priority: PRIORITY.DIGEST }
  );
  await queue.add(
    'booking-confirmed',
    { schemaVersion: 1, bookingId: 'CS-501' },
    { jobId: 'confirm-CS-501', priority: PRIORITY.CONFIRM }
  );
  await queue.add(
    'booking-confirmed',
    { schemaVersion: 1, bookingId: 'CS-502' },
    { jobId: 'confirm-CS-502', priority: PRIORITY.CONFIRM }
  );
  <span class="tok-comment">// Enqueue 2 delayed match reminders for CS-501 and CS-502</span>
  await queue.add(
    'match-reminder',
    { schemaVersion: 1, bookingId: 'CS-501' },
    { jobId: 'remind-CS-501', delay: 2000, priority: PRIORITY.REMINDER }
  );
  await queue.add(
    'match-reminder',
    { schemaVersion: 1, bookingId: 'CS-502' },
    { jobId: 'remind-CS-502', delay: 2000, priority: PRIORITY.REMINDER }
  );

  <span class="tok-comment">// 2. CS-501 updates email &amp; reschedules; CS-502 cancels court &amp; removes reminder</span>
  db.prepare('UPDATE bookings SET member_email = ? WHERE booking_id = ?').run('updated-501@sandbox.local', 'CS-501');
  db.prepare('UPDATE bookings SET status = ? WHERE booking_id = ?').run('CANCELLED', 'CS-502');
  await (await queue.getJob('remind-CS-501')).changeDelay(220);
  await (await queue.getJob('remind-CS-502')).remove();

  const orderRan = [];
  worker = new Worker(
    QUEUE_NAME,
    async (job) =&gt; {
      if (job.name === 'daily-digest') {
        orderRan.push(&#96;&#36;{job.id}(p=&#36;{job.priority})&#96;);
        await job.log('Gửi bản tin tổng hợp cuối ngày');
        await job.updateProgress(100);
        return { kind: 'digest', sent: true };
      }
      const row = db
        .prepare('SELECT booking_id, court_name, member_email, status FROM bookings WHERE booking_id = ?')
        .get(job.data.bookingId);
      if (!row || row.status === 'CANCELLED') {
        orderRan.push(&#96;&#36;{job.id}(p=&#36;{job.priority})-&gt;SKIPPED(&#36;{row?.status ?? 'MISSING'})&#96;);
        await job.log(&#96;Bỏ qua &#36;{job.id} vì trạng thái=&#36;{row?.status ?? 'MISSING'}&#96;);
        await job.updateProgress(100);
        return { bookingId: job.data.bookingId, skipped: true, reason: row?.status ?? 'MISSING' };
      }
      orderRan.push(&#96;&#36;{job.id}(p=&#36;{job.priority})-&gt;&#36;{row.member_email}&#96;);
      await job.log(&#96;Đã gửi &#36;{job.name} tới &#36;{row.member_email}&#96;);
      await job.updateProgress(100);
      return { bookingId: row.booking_id, deliveredTo: row.member_email };
    },
    { connection: workerConn, prefix: PREFIX, concurrency: 1, name: 'courtslot-worker-1' }
  );
  worker.on('error', (err) =&gt; console.error('[WORKER ERR]', err.message));
  await worker.waitUntilReady();

  while (orderRan.length &lt; 4) {
    await new Promise((res) =&gt; setTimeout(res, 25));
  }

  <span class="tok-comment">// 3. Simulate double-click on confirm-CS-501 -&gt; deduplicated by jobId, emits duplicated</span>
  await queue.add(
    'booking-confirmed',
    { schemaVersion: 1, bookingId: 'CS-501' },
    { jobId: 'confirm-CS-501', priority: PRIORITY.CONFIRM }
  );
  await new Promise((res) =&gt; setTimeout(res, 80));

  const confirmJob = await queue.getJob('confirm-CS-501');
  const state502 = await queue.getJobState('remind-CS-502');
  const eventsMem = (await redis.memory('USAGE', &#96;&#36;{PREFIX}:&#36;{QUEUE_NAME}:events&#96;, 'SAMPLES', '0')) ?? 0;

  console.log(&#96;[THỨ TỰ &amp; ĐỌC DB MỚI NHẤT] &#36;{orderRan.join(' | ')}&#96;);
  console.log(&#96;[KIỂM CHỨNG CHƯƠNG 1] processedBy=&#36;{confirmJob?.processedBy} | state(remind-CS-502)=&#36;{state502} | eventsMem=&#36;{(eventsMem / 1024).toFixed(1)} KB&#96;);
  console.log(&#96;[QUEUE EVENTS] &#36;{JSON.stringify(eventsSeen)}&#96;);
} finally {
  if (worker) await worker.close();
  if (queueEvents) await queueEvents.close();
  if (queue) await queue.close();
  await redis.quit();
  await r.tat();
  db.close();
  console.log('[MỐC 1 · COURTSLOT] Tắt êm đúng thứ tự Worker -&gt; QueueEvents -&gt; Queue -&gt; Redis -&gt; SQLite.');
}</code></pre>

<div class="out">[MỐC 1 · COURTSLOT] Redis policy = noeviction | prefix = courtslot-dev
[THỨ TỰ &amp; ĐỌC DB MỚI NHẤT] confirm-CS-501(p=1)-&gt;updated-501@sandbox.local | confirm-CS-502(p=1)-&gt;SKIPPED(CANCELLED) | digest-2026-12-02(p=10) | remind-CS-501(p=3)-&gt;updated-501@sandbox.local
[KIỂM CHỨNG CHƯƠNG 1] processedBy=courtslot-worker-1 | state(remind-CS-502)=unknown | eventsMem=4.7 KB
[QUEUE EVENTS] {"added":5,"delayed":3,"active":4,"completed":4,"duplicated":1}
[MỐC 1 · COURTSLOT] Tắt êm đúng thứ tự Worker -&gt; QueueEvents -&gt; Queue -&gt; Redis -&gt; SQLite.</div>

<p>Notice a neat BullMQ detail in that output: <code>"delayed": 3</code> even though only 2 reminders were added — because calling <code>changeDelay(220)</code> on <code>remind-CS-501</code> emits a third <code>delayed</code> event on Stream <code>:events</code> when updating its timestamp! And notice the small <code>40ms</code> pause after <code>queueEvents.waitUntilReady()</code>: because <code>QueueEvents</code> starts reading from stream tail <code>$</code> asynchronously, waiting briefly ensures the first <code>added</code> event is never missed in fast local smoke scripts.</p>

<p>Updated repository layout after Milestone 1 (illustrative structure — add <code>.ts</code> if using native TypeScript on Node 22.18+ / 23.6+):</p>
<pre><code class="language-text">my-capstone-notify/
├── README.md
├── docs/
│   └── chapter-1-contracts.md      # Priority tiers, jobId rules, thin payload schema, shutdown order
├── docker-compose.yml              # Dedicated redis-queue (noeviction + AOF) from Milestone 0
└── src/
    ├── db.mjs                      # Live source of truth (SQLite / Prisma)
    ├── shared/
    │   ├── connection.mjs          # Split Producer vs Worker connections + noeviction boot guard
    │   ├── priorities.mjs          # Explicit positive PRIORITY constants (no priority: 0!)
    │   └── queues.mjs              # sizeLimit, keepLogs, bounded KeepJobs
    ├── processors/
    │   └── heavy-cpu.mjs           # Sandboxed Processor (useWorkerThreads: true) for PDF/image work
    ├── producer.mjs                # Thin ID-only enqueue + reschedule (changeDelay) + cancel (remove)
    └── worker.mjs                  # Named Worker, QueueEvents observer, Worker-before-DB shutdown</code></pre>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Milestone 0</span><span class="lz-t">Foundation (Done)</span><span class="lz-d"><code>noeviction</code> Redis, split Producer/Worker, prefix isolation, 2 sandbox jobs running.</span></div>
  <div class="lz-step"><span class="lz-k">Milestone 1</span><span class="lz-t">Contracts &amp; Workers (Today)</span><span class="lz-d">Thin IDs + <code>sizeLimit</code>, explicit priorities, custom <code>jobId</code> + <code>changeDelay</code>/<code>remove</code>, Sandboxed CPU, ordered shutdown.</span></div>
  <div class="lz-step"><span class="lz-k">Milestones 2–3</span><span class="lz-t">Failures &amp; Idempotency</span><span class="lz-d">Retries/backoff, poison DLQ, stalled recovery, timeouts, and bulletproof idempotent consumers.</span></div>
  <div class="lz-step"><span class="lz-k">Milestones 4–9 &amp; Ch. 10</span><span class="lz-t">Cron, Outbox &amp; Ops</span><span class="lz-d">Job schedulers, flows, rate limits, Postgres outbox, multi-broker choices, Docker ops, and capstone defense.</span></div>
</div>

<div class="callout ok">
  <p><strong>🎯 Done when (Milestone 1):</strong></p>
  <ul>
    <li>Every <code>queue.add()</code> sends thin IDs only with <code>sizeLimit</code> enforced, and the Worker proves live DB lookup (updated email + skipped cancelled record) with <code>:events</code> staying lean.</li>
    <li>Explicit positive priorities run high-priority jobs ahead of low-priority jobs, deterministic <code>jobId</code> blocks double-clicks (<code>duplicated &gt;= 1</code>), and delayed reminders support both <code>changeDelay()</code> and <code>remove()</code>.</li>
    <li>Named Worker(s) attach <code>worker.on('error')</code>, CPU-heavy work (if in your topic) uses a Sandboxed Processor, and shutdown drains <code>worker.close()</code> before closing DB/Redis cleanly.</li>
  </ul>
  <p><strong>📤 Deliverables to submit for Milestone 1:</strong> repository URL + commit/tag <code>milestone-1</code> + <code>docs/chapter-1-contracts.md</code> + terminal log proving priority order, live DB lookup, <code>duplicated: 1</code>, <code>eventsMem</code>, and clean shutdown.</p>
</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/job-1-5-lab/01-khoi-dau-hong.mjs</code> and record all 5 <code>FAIL</code> metrics (<code>127.3 KB</code> on <code>:events</code>, Bulk ahead of Express, <code>unknown</code> + 2 prints, <code>216 ms</code> event loop lag, and <code>database is not open</code>).</li>
    <li>Build your own fix based on the 5 requirements and rubric — only inspect <code>chay/job-1-5-lab/02-watermark-processor.mjs</code> and run <code>node chay/job-1-5-lab/02-loi-giai-chuan.mjs</code> afterward to verify 5/5 <code>PASS</code>.</li>
    <li>Run <code>node chay/job-1-5-lab/03-moc-du-an-1-mau.mjs</code> to observe the Milestone 1 upgrade on CourtSlot Notify (<code>confirm-CS-501(p=1)</code> running before <code>digest-2026-12-02(p=10)</code>, live email update, cancelled <code>confirm-CS-502</code> skipped via live DB lookup, <code>remind-CS-502</code> removed, and <code>duplicated: 1</code>).</li>
    <li>Upgrade your own capstone repository from <code>milestone-0</code> to <code>milestone-1</code> (adding <code>docs/chapter-1-contracts.md</code>, thin IDs + <code>sizeLimit</code>, explicit positive priorities, <code>changeDelay()</code>/<code>remove()</code>, and ordered shutdown), run it end to end, and tag commit <code>milestone-1</code>.</li>
  </ol>
  <p><strong>Done when:</strong> Your repaired UniPrint Hub script prints 5/5 <code>PASS</code> with <code>maxEventLoopLag &lt; 40ms</code> and clean shutdown, AND your capstone repository has a tagged <code>milestone-1</code> commit passing all Milestone 1 checks.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Claim Check Pattern</span><span class="v">Storing large files/blobs in object storage (like Cloudflare R2) and passing only a lightweight pointer key inside <code>job.data</code> or <code>returnvalue</code>.</span></div>
  <div class="kv"><span class="k">Priority 0 Trap</span><span class="v">Omitting <code>priority</code> places a job into <code>LIST :wait</code> (<code>priority: 0</code>), which BullMQ drains before any <code>priority: 1</code> job sitting in <code>ZSET :prioritized</code>.</span></div>
  <div class="kv"><span class="k">KeepJobs (Bounded Retention)</span><span class="v">Configuring <code>removeOnComplete</code>/<code>removeOnFail</code> with <code>{ count, age }</code> (<code>age</code> in seconds) to cap Redis RAM while preserving status polling and <code>jobId</code> deduplication.</span></div>
  <div class="kv"><span class="k">Sandboxed Processor</span><span class="v">Running a Worker's processor file inside <code>worker_threads</code> or <code>child_process</code> via <code>ChildPool</code> so CPU-heavy jobs never stall the main event loop.</span></div>
  <div class="kv"><span class="k">Event Loop Lag</span><span class="v">Delay between when a timer/callback is scheduled to fire and when Node.js actually executes it — spikes indicate synchronous CPU blocking.</span></div>
  <div class="kv"><span class="k">QueueEvents</span><span class="v">A dedicated cross-process BullMQ listener reading Redis Stream <code>:events</code> (<code>added</code>, <code>active</code>, <code>progress</code>, <code>completed</code>, <code>failed</code>, <code>duplicated</code>).</span></div>
  <div class="kv"><span class="k">Dynamic Delay Control</span><span class="v">Mutating an existing delayed job in place by deterministic <code>jobId</code> using <code>job.changeDelay()</code>, <code>job.promote()</code>, or <code>job.remove()</code> instead of creating duplicates.</span></div>
  <div class="kv"><span class="k">Ordered Graceful Shutdown</span><span class="v">Awaiting <code>worker.close()</code> to drain active jobs while DB and Redis remain open, then closing <code>QueueEvents</code>, <code>Queue</code>, Redis, and SQLite/PostgreSQL in sequence.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Chapter 1's four pillars work as one system: thin ID payloads with <code>sizeLimit</code> and lean <code>returnvalue</code>s protect Redis RAM and prevent stale-data bugs; explicit positive priorities prevent Bulk jobs from cutting ahead of Express jobs.</li>
  <li>Bounded retention (<code>KeepJobs</code> with <code>count</code> and <code>age</code> in seconds) is the sweet spot between unbounded memory leaks (<code>false</code>) and broken polling/deduplication (<code>true</code>).</li>
  <li>Deterministic custom <code>jobId</code>s (no pure integers, no <code>:</code>) let you block duplicate submissions atomically AND cleanly reschedule (<code>changeDelay</code>), expedite (<code>promote</code>), or cancel (<code>remove</code>) delayed reminders.</li>
  <li>Offloading synchronous CPU work to a Sandboxed Processor (<code>new URL(...)</code> + <code>useWorkerThreads: true</code>) cut main-thread event loop lag from <code>216 ms</code> down to <code>2 ms</code> in our real run.</li>
  <li>Always drain <code>await worker.close()</code> <em>before</em> closing your database or Redis so in-flight jobs never crash mid-execution during deploys.</li>
  <li>With <strong>Milestone 1</strong> tagged in your repository, test your recall in <a href="/courses/background-jobs/learn?lessonSlug=job-1-6-quiz">Lesson 1.6 — Chapter 1 Quiz</a> before tackling retries, backoff, and dead-letter queues in <a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">Lesson 2.1 — Retries and backoff</a>.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation</span><span class="lc-sub">Reference for Job states, QueueEvents, Sandboxed Processors, priority queues, delayed jobs, KeepJobs retention, and Worker shutdown.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">BullMQ Source Code on GitHub (taskforcesh/bullmq)</span><span class="lc-sub">Inspect fetchNextJob.lua, moveToFinished-14.lua, job.ts validation rules, and Worker.close() internals.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Reference for Streams (:events), Sorted Sets (:prioritized / :delayed), Lists (:wait), and MEMORY USAGE inspection.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Postmortem of Database Outage (31 Jan 2017)</span><span class="lc-sub">Official incident report illustrating why silent background job failures and unmonitored alerts become catastrophic.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.5 · 🧪 Lab chương 1 + 🛠 Mốc dự án 1</span>
<h2>Sửa năm lỗi BullMQ Chương 1 trên UniPrint Hub và hoàn thành Mốc dự án 1</h2>
<p class="lead">Đọc thuộc vòng đời job, sandboxed worker, payload mỏng, độ ưu tiên và <code>jobId</code> tự đặt trên giấy là một chuyện — tự tay gỡ cả năm thứ cùng hỏng trong tuần nộp đồ án mới tạo ra phản xạ nghề thật sự. Trong bài lab này, bạn sẽ chẩn đoán và sửa trọn vẹn năm lỗi kinh điển của Chương 1 trên <strong>UniPrint Hub</strong>, tự chấm theo bảng tiêu chí chấm (rubric) 10 điểm, rồi nâng cấp dự án xuyên suốt khoá lên <strong>Mốc dự án 1</strong>.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">Node.js 13.2 — BullMQ cơ bản</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-4-lich-trinh">Node.js 13.4 — Lịch trình, ưu tiên &amp; giới hạn</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-5-worker-chet-va-van-hanh">Node.js 13.5 — Worker chết &amp; dọn dẹp</a> và <a href="/courses/api-design/learn?lessonSlug=api-10-2-su-kien">API Design 10.3 — Hợp đồng sự kiện</a>: cú pháp <code>Queue</code>/<code>Worker</code> nhập môn, khái niệm cơ bản về <code>delay</code>/<code>priority</code>, dọn lịch sử cơ bản và hợp đồng dữ liệu.</p></div>
<p>Bài lab này không giảng lại phần nhập môn đó mà gom toàn bộ kỹ thuật chuyên sâu của bốn bài Chương 1 (<a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">1.1 — Vòng đời job &amp; QueueEvents</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">1.2 — Worker, concurrency, sandboxed processor &amp; tắt êm</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">1.3 — Payload mỏng chỉ gửi ID, sizeLimit &amp; returnvalue gọn</a>, và <a href="/courses/background-jobs/learn?lessonSlug=job-1-4-tuy-chon">1.4 — delay, bẫy priority: 0, retention &amp; jobId tự đặt</a>) vào một ca cứu hệ thống trọn vẹn kèm mốc dự án tiếp theo.</p>

<h3>1. Bối cảnh và đề bài: giải cứu UniPrint Hub giữa tuần nộp đồ án</h3>
<p>Hình dung bạn vừa nhận bàn giao <strong>UniPrint Hub</strong> — dịch vụ đóng dấu chìm PDF (watermarking), in quyển đồ án và gửi thông báo nhắc lấy tài liệu cho sinh viên trong tuần cao điểm nộp đồ án tốt nghiệp. Người viết trước đã làm đúng nền móng Mục 0 (bật Redis <code>noeviction</code>, tách kết nối Producer/Worker), nhưng khi chạy thử tải thật thì đường ống BullMQ vẫn vỡ cùng lúc ở <strong>năm chỗ chồng lên nhau</strong>:</p>
<ul>
  <li><strong>Dữ liệu gói việc dày, cũ (stale data — dữ liệu đã lỗi thời) và rò <code>returnvalue</code> (giá trị trả về) (Bài 1.3):</strong> Producer (bên đẩy việc) nhét thẳng email sinh viên, trạng thái đơn và cả chuỗi tệp PDF mã hoá base64 nặng 16 KB vào <code>job.data</code> mà <strong>không đặt <code>sizeLimit</code> (giới hạn kích thước)</strong>. Trong lúc job còn xếp hàng trong Redis, sinh viên <code>ORD-301</code> đổi email còn <code>ORD-302</code> bấm huỷ đơn — nhưng Worker (bên xử lý) cứ tin mù quáng vào <code>job.data</code> nên gửi thư về email cũ, in luôn đơn đã huỷ, rồi còn trả về một mảng xem trước nặng 20 KB trong <code>returnvalue</code> khiến Redis Stream (luồng sự kiện) <code>:events</code> phình to dù đã bật <code>removeOnComplete: true</code>!</li>
  <li><strong>Cái bẫy <code>priority: 0</code> (độ ưu tiên bằng 0) (Bài 1.4):</strong> Các đơn in gom thường (<code>BULK</code>) được đẩy vào mà bỏ trống tuỳ chọn <code>priority</code> (mặc định <code>priority: 0</code> → đi vào <code>LIST :wait</code>), trong khi các đơn in hoả tốc (<code>EXPRESS</code>) lại đặt <code>priority: 1</code> (đi vào <code>ZSET :prioritized</code>). Vì BullMQ rút sạch <code>LIST :wait</code> <em>trước khi</em> đụng tới <code>ZSET :prioritized</code>, toàn bộ đơn thường lại chen lên chạy trước mọi đơn hoả tốc.</li>
  <li><strong>Vỡ kiểm tra trạng thái (polling), bấm đúp in hai lần &amp; nhắc hẹn bị trùng (Bài 1.1 &amp; 1.4):</strong> Đặt <code>removeOnComplete: true</code> (xoá ngay khi xong) làm <code>queue.getJobState('print-ORD-301')</code> lập tức trả <code>'unknown'</code> (không rõ — làm giao diện hỏi trạng thái bị lỗi) ĐỒNG THỜI xoá luôn khoá <code>jobId</code> khiến sinh viên bấm đúp sẽ in <code>ORD-301</code> thêm một lần nữa với 0 sự kiện <code>duplicated</code> (trùng lặp). Còn các job nhắc lấy tài liệu trễ lại không có <code>jobId</code> cố định theo mã đơn, nên mỗi lần đổi giờ hẹn là đẩy thêm một job mới thành 2 job trùng, và khi huỷ đơn thì job nhắc cũ vẫn nằm vất vưởng trong <code>:delayed</code>.</li>
  <li><strong>Đóng dấu PDF nặng CPU chạy trực tiếp (inline) làm đơ vòng lặp sự kiện (event loop) (Bài 1.2):</strong> Sáu job đóng dấu PDF nặng CPU chạy đồng bộ ngay trên luồng chính của Worker, đẩy độ trễ vòng lặp sự kiện (<code>event loop lag</code>) vượt mốc <strong>200 ms</strong> — bóp nghẹt mọi ping kiểm tra sức khoẻ và dễ làm trễ nhịp gia hạn khoá job khi tải cao.</li>
  <li><strong>Tắt ngược thứ tự làm sập job đang chạy (Bài 1.2):</strong> Lúc deploy/khởi động lại, đoạn code tắt hệ thống đóng SQLite (<code>db.close()</code>) <em>trước khi</em> chờ <code>worker.close()</code> rút hết việc, khiến job <code>ORD-399</code> đang chạy dở nổ lỗi <code>database is not open</code>.</li>
</ul>

<p>Liên tưởng đời thường: hệ thống đang giống hệt một tiệm in cổng trường giữa mùa nộp khoá luận — nhân viên nhận đơn kẹp nguyên tập bản thảo 500 trang vào tờ phiếu kẹp bếp (payload dày) rồi không thèm nhìn bảng báo huỷ đơn trước khi bấm in; khách in gom không lấy số thứ tự lại đi cửa hông chen trước sinh viên trả phí in hoả tốc (<code>priority: 0</code>); phiếu vừa in xong bị xé vụn ngay nên khách hỏi tiến độ cũng mù tịt mà gửi lại phiếu trùng cũng in luôn hai cuốn (<code>removeOnComplete: true</code>); thu ngân tự tay quay máy đóng gáy nặng trịch khiến cả quầy đứng chờ (chặn event loop); tới giờ đóng cửa có người gạt cầu dao điện trước khi máy in kịp chạy hết trang cuối (đóng DB trước <code>worker.close()</code>).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Producer mỏng</span><span class="lz-t">Chỉ ID + <code>sizeLimit: 2048</code></span><span class="lz-d">Chỉ gửi <code>schemaVersion</code> + <code>orderId</code> (con trỏ Claim Check), đặt <code>priority</code> dương tường minh, <code>jobId</code> hợp lệ và trần lưu lịch sử.</span></div>
  <div class="lz-step"><span class="lz-k">2. Ưu tiên &amp; Trễ</span><span class="lz-t"><code>EXPRESS=1</code> &lt; <code>BULK=10</code></span><span class="lz-d">Mọi job dùng chung hàng đợi đều có priority dương để Express chạy trước Bulk; dời/huỷ nhắc hẹn tại chỗ bằng <code>changeDelay()</code> và <code>remove()</code>.</span></div>
  <div class="lz-step"><span class="lz-k">3. Worker đọc DB thật</span><span class="lz-t">Sự thật mới + trả con trỏ</span><span class="lz-d">Truy vấn SQLite mới nhất (email mới, bỏ qua <code>CANCELLED</code>), ghi tệp lớn ra hộp cát lưu trữ, chốt <code>keepLogs: 5</code>, chỉ trả con trỏ gọn.</span></div>
  <div class="lz-step"><span class="lz-k">4. Tách việc nặng CPU</span><span class="lz-t">Sandboxed <code>worker_threads</code></span><span class="lz-d">Đẩy việc đóng dấu PDF sang tệp <code>02-watermark-processor.mjs</code> với <code>useWorkerThreads: true</code> và <code>name</code> để lag luồng chính gần bằng 0.</span></div>
  <div class="lz-step"><span class="lz-k">5. Vòng đời &amp; Tắt êm</span><span class="lz-t"><code>QueueEvents</code> + Rút việc trước</span><span class="lz-d">Đếm đủ <code>added</code>/<code>active</code>/<code>progress</code>/<code>completed</code>/<code>duplicated</code> trên một <code>QueueEvents</code>; luôn chờ <code>worker.close()</code> TRƯỚC khi đóng DB &amp; Redis.</span></div>
</div>

<div class="note-ct"><strong>Vì sao đúng năm lỗi này hay cắn đau trên hệ thống thật (kể cả <code>cuongthai.com</code> và GitLab):</strong> Trên <code>cuongthai.com</code>, sự cố phát hành app desktop ngày <code>19–20/08/2026</code> cho thấy chỉ xếp hàng (<code>concurrency:</code>) KHÔNG tự chống trùng (11 lần tăng phiên bản trong 4,5 giờ và dựng chồng hai lượt lên cùng một bản); sự cố deploy ngày <code>23/09/2026</code> (đẩy <code>HEAD</code> lúc đẩy thay vì đúng mã commit SHA đã chốt) chính là ranh giới giữa đọc dữ liệu mới nhất vs chốt bản chụp bất biến ở Bài 1.3; sự cố container chết OOM <code>Exited (137)</code> ngày <code>06/07/2026</code> trên VPS 6 GB RAM nhắc vì sao payload, log và Stream <code>:events</code> không có trần cực kỳ nguy hiểm dưới <code>noeviction</code>; còn sự cố ngày <code>10/10/2026</code> (dev chạy dính khoá R2 và email production thật) giải thích vì sao toàn bộ lưu trữ/mail trong bài lab này đều chạy trong hộp cát nội bộ. Ở tầm quốc tế, <a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">báo cáo hậu sự cố chính thức của GitLab.com (31/01/2017)</a> cho thấy việc nền hỏng âm thầm kèm cảnh báo không được theo dõi có thể che giấu lỗi cho tới khi xảy ra thảm hoạ.</div>

<p><strong>Góc nhìn kẻ xấu &amp; tình huống "nếu… thì sao":</strong> Nếu kẻ xấu gửi một thân request JSON nặng 10 MB vào API in ấn mà Producer không bật <code>sizeLimit</code> thì sao? Dưới chính sách <code>maxmemory-policy noeviction</code> (không đẩy khoá khi đầy bộ nhớ), chỉ vài chục job béo là lấp đầy RAM Redis và làm đóng băng toàn bộ hàng đợi trên máy chủ (tấn công từ chối dịch vụ cạn bộ nhớ — Memory-exhaustion DoS). Nếu kẻ xấu chèn thẳng <code>priority: 0</code> trong body request thì sao? Đơn rác miễn phí sẽ nhảy vào <code>LIST :wait</code> chen trước toàn bộ đơn Express trả phí (giả mạo độ ưu tiên / bỏ đói — Priority Spoofing &amp; Starvation). Còn nếu ai đó dò mã job tự tăng <code>1, 2, 3…</code> trên endpoint hỏi trạng thái mà API không kiểm quyền sở hữu thì sao? Họ đọc trộm được trạng thái đơn của sinh viên khác (lỗ hổng IDOR — Insecure Direct Object Reference: luôn kiểm người dùng đang đăng nhập có sở hữu <code>orderId</code> trong CSDL trước khi hỏi BullMQ, và tuyệt đối không trả <code>stacktrace</code> lỗi thô ra client).</p>

<h3>2. Năm yêu cầu bắt buộc và cấu trúc chấm tự động</h3>
<p>Chép tệp <code>chay/job-1-5-lab/01-khoi-dau-hong.mjs</code> ra bản làm việc của bạn và sửa toàn bộ năm lỗi cho tới khi <strong>cả 5 dòng kiểm tra tự động in ra <code>PASS</code></strong> và tiến trình thoát sạch không treo:</p>
<ol>
  <li><strong>Payload mỏng, <code>sizeLimit</code>, đọc DB mới nhất &amp; <code>returnvalue</code> gọn (Bài 1.3):</strong> Đặt <code>sizeLimit: 2048</code> (tính theo byte UTF-8) và <code>keepLogs: 5</code> (giữ tối đa 5 dòng log) trên <code>uniprint-orders</code> để payload béo chứa base64 bị ném lỗi <code>exceeds the limit 2048 bytes</code> ngay trước khi gửi Redis. Chỉ đẩy <code>{ schemaVersion: 1, orderId }</code>; trong Worker phải truy vấn SQLite mới nhất để <code>ORD-301</code> gửi tới <code>new-301@fpt.edu.vn</code> và đơn <code>ORD-302</code> đã huỷ (<code>CANCELLED</code>) bị bỏ qua. Đẩy tệp đầu ra lớn sang kho lưu trữ hộp cát (mẫu Claim Check — gửi giữ hành lý) và chỉ trả con trỏ nhỏ sao cho <code>MEMORY USAGE ...:events SAMPLES 0</code> nhỏ hơn <code>32 KB</code> (và <code>getJobLogs('print-ORD-301')</code> chỉ giữ đúng 5/7 dòng).</li>
  <li><strong>Thoát cái bẫy <code>priority: 0</code> (Bài 1.4):</strong> Định nghĩa bảng hằng số ưu tiên dương tường minh (<code>PRIORITY = { EXPRESS: 1, STANDARD: 5, BULK: 10 }</code>) và truyền <code>priority</code> cho <strong>mọi</strong> job dùng chung hàng đợi — tuyệt đối không bỏ trống <code>priority</code> ở đơn Bulk. Ngay cả khi bỏ qua đơn <code>ORD-302</code> đã huỷ (<code>CANCELLED</code>) sau khi đọc SQLite, vẫn ghi nhận thứ tự rút khỏi hàng đợi của nó vào <code>execOrder</code> (dạng <code>ORD-302(EXPRESS:SKIPPED)</code>) trước khi <code>return</code> để khung tự chấm đếm đủ 4 đơn in và chứng minh cả hai đơn <code>EXPRESS</code> chạy trước cả hai đơn <code>BULK</code>.</li>
  <li><strong><code>jobId</code> tự đặt, trần giữ lịch sử (retention) &amp; thao tác động trên job trễ (Bài 1.1 &amp; 1.4):</strong> Thay <code>removeOnComplete: true</code> / <code>removeOnFail: false</code> bằng đối tượng <code>KeepJobs</code> có trần (<code>removeOnComplete: { count: 100, age: 3600 }</code>, <code>removeOnFail: { count: 200, age: 86400 }</code> — lưu ý <code>age</code> tính bằng <strong>giây</strong>) cùng <code>jobId</code> nghiệp vụ hợp lệ (<code>print-ORD-301</code>, <code>pickup-ORD-301</code> — không chứa dấu <code>:</code>, không phải chuỗi thuần số nguyên). Xác nhận <code>getJobState('print-ORD-301') === 'completed'</code>, bấm đúp <code>print-ORD-301</code> vẫn chỉ in 1 lần và phát <code>duplicated &gt;= 1</code>, <code>pickup-ORD-301</code> đổi lịch gọn bằng <code>job.changeDelay(250)</code> rồi chạy xong trả <code>remindedEmail: 'new-301@fpt.edu.vn'</code>, còn <code>pickup-ORD-302</code> bị xoá sạch bằng <code>job.remove()</code> (trạng thái <code>'unknown'</code>).</li>
  <li><strong>Sandboxed CPU Worker &amp; giữ event loop mượt (Bài 1.2):</strong> Tách phần đóng dấu PDF nặng CPU ra tệp xử lý riêng (<code>02-watermark-processor.mjs</code>), nạp vào <code>Worker</code> bằng <code>new URL('./02-watermark-processor.mjs', import.meta.url)</code> với <code>useWorkerThreads: true</code>, <code>concurrency: 3</code>, <code>name: 'uniprint-wm-worker'</code> và gắn <code>worker.on('error')</code>. Xác nhận <code>maxEventLoopLag &lt; 40ms</code> trên luồng chính, mọi job chạy trên luồng phụ (<code>threadId &gt; 0</code>), và <code>job.processedBy === 'uniprint-wm-worker'</code>.</li>
  <li><strong>Theo dõi vòng đời qua <code>QueueEvents</code> &amp; tắt êm đúng thứ tự (Bài 1.1 &amp; 1.2):</strong> Dùng một thể hiện <code>QueueEvents</code> duy nhất (truyền <code>lastEventId: '0-0'</code> để script chạy nhanh cục bộ không bao giờ hụt sự kiện <code>added</code> đầu tiên) ghi nhận đủ <code>added</code>, <code>active</code>, <code>progress</code>, <code>completed</code> và <code>duplicated</code>. Trong lúc job <code>ORD-399</code> đang chạy (<code>active</code>), gọi <code>await ordersWorker.close()</code> <em>trước khi</em> đóng <code>QueueEvents</code>, <code>Queue</code>, Redis và SQLite — xác nhận <code>ORD-399</code> về đích <code>completed</code> sạch sẽ với 0 lỗi <code>database is not open</code>.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Cú đúp chết người của <code>priority: 0</code> và <code>removeOnComplete: true</code>.</strong> Hai tuỳ chọn nhìn vô hại này phá ngầm rất nhiều hệ thống Chương 1: (1) bỏ trống <code>priority</code> đẩy job vào <code>LIST :wait</code> (<code>priority: 0</code>), mà kịch bản Lua <code>fetchNextJob.lua</code> của BullMQ luôn hút sạch <code>:wait</code> <em>trước khi</em> bốc job <code>priority: 1</code> trong <code>ZSET :prioritized</code>; (2) đặt <code>removeOnComplete: true</code> xoá bay Hash job ngay khoảnh khắc xong nên vừa làm <code>getJobState()</code> trả <code>'unknown'</code> vừa phá luôn cơ chế chống trùng <code>jobId</code> — thế nhưng <code>moveToFinished-14.lua</code> VẪN ghi nguyên <code>returnvalue</code> vào Redis Stream <code>:events</code>! Luôn đặt priority dương tường minh trên hàng đợi dùng chung, dùng <code>KeepJobs</code> có trần và chỉ trả con trỏ nhỏ trong <code>returnvalue</code>.</p></div>

<h3>3. Mã khởi đầu cố tình hỏng — chạy để tự thấy 5 lỗi</h3>
<p>Hãy chạy tệp khởi đầu trước khi sửa bất kỳ dòng nào để nhìn tận mắt cả năm lỗi xảy ra trên máy mình. Script dùng <code>node:sqlite</code> có sẵn của Node (không cần cờ từ Node 22.13 / 23.4; nếu bạn muốn viết bằng TypeScript <code>.ts</code>, Node 22.18+ và 23.6+ chạy thẳng <code>node file.ts</code> mặc định, còn Node 22 bản cũ hơn cần thêm cờ <code>--experimental-strip-types</code>) và tiện ích <code>cong-cu/redis-tam.mjs</code> của khoá. Nếu bạn chạy độc lập bên ngoài repo này với Docker <code>redis-queue</code> cổng <code>6380</code> từ <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">Bài 0.2</a>, hãy đổi cấu hình kết nối sang <code>{ host: '127.0.0.1', port: 6380, password: 'dev_queue_secret' }</code>, bỏ <code>batRedisTam</code> cùng <code>await r.tat()</code>, và gọi <code>await ordersQueue.obliterate({ force: true })</code> / <code>await wmQueue.obliterate({ force: true })</code> ở đầu để xoá dữ liệu AOF cũ của lần chạy trước.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-1-5-lab/01-khoi-dau-hong.mjs</span>
<span class="tok-comment">// MÃ KHỞI ĐẦU (CỐ TÌNH HỎNG) cho Lab Chương 1 — UniPrint Hub (dịch vụ đóng dấu PDF &amp; nhắc lấy tài liệu).</span>
<span class="tok-comment">// Chạy thử trước để thấy tận mắt 5 lỗi kinh điển của Chương 1:</span>
<span class="tok-comment">//   1. Payload dày (base64 + email cũ) không có sizeLimit, không đọc lại DB, returnvalue 20 KB rò vào :events</span>
<span class="tok-comment">//   2. Bẫy priority: 0 (job Bulk không đặt priority chen trước job Express priority: 1)</span>
<span class="tok-comment">//   3. removeOnComplete: true làm getJobState -&gt; 'unknown', bấm đúp chạy trùng, đổi lịch tạo thêm job trễ trùng</span>
<span class="tok-comment">//   4. Chạy đóng dấu PDF nặng CPU trực tiếp (inline) trên event loop Worker chính -&gt; lag cao</span>
<span class="tok-comment">//   5. Tắt không đúng thứ tự: đóng SQLite TRƯỚC worker.close() khi job đang chạy -&gt; nổ lỗi dở dang</span>

import { pbkdf2Sync } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import Redis from 'ioredis';
import { Queue, Worker, QueueEvents } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const REDIS_PORT = 18644;
const PREFIX = 'uniprint-broken';
const ORDERS_QUEUE = 'uniprint-orders';
const WATERMARK_QUEUE = 'uniprint-watermark';

<span class="tok-comment">// Hẹn giờ an toàn: không treo quá 18 giây</span>
const guard = setTimeout(() =&gt; {
  console.error('[TIMEOUT] Script quá 18 giây — ép thoát');
  process.exit(1);
}, 18000);
guard.unref();

const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE print_orders (
    order_id TEXT PRIMARY KEY,
    student_email TEXT NOT NULL,
    status TEXT NOT NULL,
    tier TEXT NOT NULL,
    pages INTEGER NOT NULL
  );
&#96;);

const insertOrder = db.prepare(
  'INSERT INTO print_orders (order_id, student_email, status, tier, pages) VALUES (?, ?, ?, ?, ?)'
);
insertOrder.run('ORD-301', 'old-301@fpt.edu.vn', 'PAID', 'EXPRESS', 42);
insertOrder.run('ORD-302', 'sv-302@fpt.edu.vn', 'PAID', 'EXPRESS', 18);
insertOrder.run('ORD-303', 'sv-303@fpt.edu.vn', 'PAID', 'BULK', 12);
insertOrder.run('ORD-304', 'sv-304@fpt.edu.vn', 'PAID', 'BULK', 15);
insertOrder.run('ORD-399', 'sv-399@fpt.edu.vn', 'PAID', 'EXPRESS', 24);

const r = await batRedisTam(REDIS_PORT, ['--maxmemory', '32mb', '--maxmemory-policy', 'noeviction']);
const redis = new Redis({ host: '127.0.0.1', port: REDIS_PORT });
const producerConn = { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: 2 };
const workerConn = { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: null };

let ordersQueue;
let wmQueue;
let ordersWorker;
let wmWorker;
let ordersEvents;
let dbClosed = false;

try {
  console.log('=== HIỆN TRẠNG MÃ KHỞI ĐẦU HỎNG (UNIPRINT HUB — LAB CHƯƠNG 1) ===');

  <span class="tok-comment">// LỖI 1 &amp; 3: Không đặt sizeLimit/keepLogs; đặt removeOnComplete: true làm mất tra cứu trạng thái &amp; mất chống trùng jobId</span>
  ordersQueue = new Queue(ORDERS_QUEUE, {
    connection: producerConn,
    prefix: PREFIX,
    defaultJobOptions: {
      removeOnComplete: true,
      removeOnFail: false,
    },
  });
  wmQueue = new Queue(WATERMARK_QUEUE, {
    connection: producerConn,
    prefix: PREFIX,
    defaultJobOptions: { removeOnComplete: { count: 50 } },
  });

  <span class="tok-comment">// Một QueueEvents duy nhất (đặt lastEventId: '0-0' để không hụt sự kiện added đầu tiên)</span>
  ordersEvents = new QueueEvents(ORDERS_QUEUE, {
    connection: workerConn,
    prefix: PREFIX,
    lastEventId: '0-0',
  });
  const lifecycleCounts = { added: 0, active: 0, progress: 0, completed: 0, duplicated: 0 };
  ordersEvents.on('added', () =&gt; lifecycleCounts.added++);
  ordersEvents.on('active', () =&gt; lifecycleCounts.active++);
  ordersEvents.on('progress', () =&gt; lifecycleCounts.progress++);
  ordersEvents.on('completed', () =&gt; lifecycleCounts.completed++);
  ordersEvents.on('duplicated', () =&gt; lifecycleCounts.duplicated++);
  await ordersEvents.waitUntilReady();

  <span class="tok-comment">// --- Pha A: Kiểm chứng chặn payload béo (tách riêng khỏi 4 đơn thật để khung tự chấm hoạt động sau khi bạn sửa) ---</span>
  const fakePdfBase64 = 'A'.repeat(16384);
  let oversizedRejected = false;
  try {
    const badJob = await ordersQueue.add('print-order', {
      schemaVersion: 1,
      orderId: 'ORD-BAD',
      pdfBase64: 'A'.repeat(4096),
    });
    <span class="tok-comment">// Xoá bản thử nếu không bị sizeLimit chặn để không làm nhiễu 4 đơn thật bên dưới</span>
    await badJob.remove();
  } catch {
    oversizedRejected = true;
  }

  <span class="tok-comment">// Đẩy 4 đơn in (2 Bulk không đặt priority -&gt; priority: 0; 2 Express priority: 1)</span>
  <span class="tok-comment">// LỖI 1: Nhét nguyên object + blob base64 16 KB vào job.data (không kiểm sizeLimit)</span>
  await ordersQueue.add(
    'print-order',
    { orderId: 'ORD-303', studentEmail: 'sv-303@fpt.edu.vn', status: 'PAID', tier: 'BULK', pdfBase64: fakePdfBase64 },
    { jobId: 'print-ORD-303' } <span class="tok-comment">// LỖI 2: bỏ trống priority =&gt; priority: 0 (vào LIST :wait!)</span>
  );
  await ordersQueue.add(
    'print-order',
    { orderId: 'ORD-304', studentEmail: 'sv-304@fpt.edu.vn', status: 'PAID', tier: 'BULK', pdfBase64: fakePdfBase64 },
    { jobId: 'print-ORD-304' } <span class="tok-comment">// priority: 0</span>
  );
  await ordersQueue.add(
    'print-order',
    { orderId: 'ORD-301', studentEmail: 'old-301@fpt.edu.vn', status: 'PAID', tier: 'EXPRESS', pdfBase64: fakePdfBase64 },
    { jobId: 'print-ORD-301', priority: 1 } <span class="tok-comment">// ZSET :prioritized — lại bị chạy SAU :wait!</span>
  );
  await ordersQueue.add(
    'print-order',
    { orderId: 'ORD-302', studentEmail: 'sv-302@fpt.edu.vn', status: 'PAID', tier: 'EXPRESS', pdfBase64: fakePdfBase64 },
    { jobId: 'print-ORD-302', priority: 1 }
  );

  <span class="tok-comment">// LỖI 3: Nhắc lấy tài liệu không đặt jobId cố định -&gt; đổi lịch bằng cách đẩy thêm job mới (tạo 2 job trùng!)</span>
  await ordersQueue.add('pickup-reminder', { orderId: 'ORD-301' }, { delay: 1500 });
  await ordersQueue.add('pickup-reminder', { orderId: 'ORD-301', rescheduled: true }, { delay: 800 });
  await ordersQueue.add('pickup-reminder', { orderId: 'ORD-302' }, { delay: 1500 });

  <span class="tok-comment">// Trong lúc job còn xếp hàng: sinh viên ORD-301 đổi email, ORD-302 huỷ đơn trong SQLite</span>
  db.prepare('UPDATE print_orders SET student_email = ? WHERE order_id = ?').run('new-301@fpt.edu.vn', 'ORD-301');
  db.prepare('UPDATE print_orders SET status = ? WHERE order_id = ?').run('CANCELLED', 'ORD-302');

  const execOrder = [];
  const deliveredLog = [];
  let ord301PrintCount = 0;
  let shutdownJobError = null;
  let active399Started;
  const on399Started = new Promise((res) =&gt; { active399Started = res; });

  ordersWorker = new Worker(
    ORDERS_QUEUE,
    async (job) =&gt; {
      if (job.name === 'pickup-reminder') {
        <span class="tok-comment">// Khi sửa Yêu cầu 1 &amp; 3: truy vấn SQLite mới nhất và trả về { orderId, remindedEmail: row.student_email }</span>
        return { reminded: job.data.orderId };
      }
      if (job.data.orderId === 'ORD-399') {
        active399Started();
        await new Promise((res) =&gt; setTimeout(res, 180));
        <span class="tok-comment">// Đọc SQLite ở cuối job -&gt; nếu DB đã bị đóng trước worker.close() sẽ nổ lỗi!</span>
        const row = db.prepare('SELECT student_email FROM print_orders WHERE order_id = ?').get('ORD-399');
        return { orderId: 'ORD-399', email: row.student_email };
      }
      await new Promise((res) =&gt; setTimeout(res, 25));
      <span class="tok-comment">// Khi sửa: đọc SQLite trước rồi đẩy execOrder.push(&#96;&#36;{row.order_id}(&#36;{row.tier}:SKIPPED)&#96;) ngay cả khi CANCELLED</span>
      execOrder.push(&#96;&#36;{job.data.orderId}(&#36;{job.data.tier})&#96;);
      <span class="tok-comment">// LỖI 1: Tin mù quáng vào job.data cũ, không truy vấn SQLite -&gt; gửi nhầm email cũ &amp; in cả đơn đã huỷ</span>
      deliveredLog.push({ orderId: job.data.orderId, email: job.data.studentEmail, statusSeen: job.data.status });
      if (job.data.orderId === 'ORD-301') ord301PrintCount++;
      <span class="tok-comment">// LỖI 1: Trả về 20 KB dữ liệu trong returnvalue -&gt; dù removeOnComplete: true vẫn rò vào Stream :events!</span>
      return { orderId: job.data.orderId, renderedPreview: 'X'.repeat(20480) };
    },
    { connection: workerConn, prefix: PREFIX, concurrency: 1 }
  );
  ordersWorker.on('failed', (job, err) =&gt; {
    if (job?.data?.orderId === 'ORD-399') shutdownJobError = err.message;
  });
  ordersWorker.on('error', () =&gt; {});
  await ordersWorker.waitUntilReady();

  <span class="tok-comment">// Chờ 4 đơn đầu chạy xong; nếu đã đặt jobId 'pickup-ORD-301' thì chờ nó chạy xong sau changeDelay(250)</span>
  while (execOrder.length &lt; 4) {
    await new Promise((res) =&gt; setTimeout(res, 25));
  }
  if ((await ordersQueue.getJobState('pickup-ORD-301')) !== 'unknown') {
    while ((await ordersQueue.getJobState('pickup-ORD-301')) !== 'completed') {
      await new Promise((res) =&gt; setTimeout(res, 25));
    }
  }
  await new Promise((res) =&gt; setTimeout(res, 60));

  <span class="tok-comment">// Kiểm tra trạng thái, số dòng log (keepLogs: 5) + thử bấm đúp print-ORD-301</span>
  const stateOrd301 = await ordersQueue.getJobState('print-ORD-301');
  const job301Logs = await ordersQueue.getJobLogs('print-ORD-301');
  await ordersQueue.add(
    'print-order',
    { orderId: 'ORD-301', studentEmail: 'old-301@fpt.edu.vn', status: 'PAID', tier: 'EXPRESS', pdfBase64: fakePdfBase64 },
    { jobId: 'print-ORD-301', priority: 1 }
  );
  await new Promise((res) =&gt; setTimeout(res, 140));

  const delayedJobs = await ordersQueue.getDelayed();
  const delayedFor301 = delayedJobs.filter((j) =&gt; j.data.orderId === 'ORD-301').length;
  const delayedFor302 = delayedJobs.filter((j) =&gt; j.data.orderId === 'ORD-302').length;
  const pickup301Final = await ordersQueue.getJob('pickup-ORD-301');
  const statePickup301 = await ordersQueue.getJobState('pickup-ORD-301');
  const statePickup302 = await ordersQueue.getJobState('pickup-ORD-302');
  const eventsMemBytes = (await redis.memory('USAGE', &#96;&#36;{PREFIX}:&#36;{ORDERS_QUEUE}:events&#96;, 'SAMPLES', '0')) ?? 0;

  const ord301Sent = deliveredLog.find((x) =&gt; x.orderId === 'ORD-301');
  const ord302Printed = deliveredLog.some((x) =&gt; x.orderId === 'ORD-302');

  console.log(&#96;[PHA A · DỮ LIỆU] oversized bị chặn=&#36;{oversizedRejected} | ORD-301 gửi tới=&#36;{ord301Sent?.email} | ORD-302 (đã huỷ) vẫn bị in=&#36;{ord302Printed} | keepLogs=&#36;{job301Logs.logs.length}&#96;);
  console.log(&#96;[PHA A · STREAM] MEMORY USAGE :events = &#36;{(eventsMemBytes / 1024).toFixed(1)} KB (do returnvalue 20 KB rò vào Stream!)&#96;);
  console.log(&#96;[PHA B · ƯU TIÊN] Thứ tự chạy thật = &#36;{execOrder.join(' -&gt; ')}&#96;);
  console.log(&#96;[PHA C · TRẠNG THÁI &amp; TRỄ] getJobState('print-ORD-301')=&#36;{stateOrd301} | số lần in ORD-301 sau bấm đúp=&#36;{ord301PrintCount} | duplicated=&#36;{lifecycleCounts.duplicated} | state(pickup-ORD-301)=&#36;{statePickup301} | delayed ORD-301=&#36;{delayedFor301} | delayed ORD-302=&#36;{delayedFor302}&#96;);

  <span class="tok-comment">// --- Pha D: 6 job đóng dấu PDF nặng CPU chạy INLINE trên event loop chính ---</span>
  let maxLagMs = 0;
  let expectedTick = performance.now() + 30;
  const hb = setInterval(() =&gt; {
    const now = performance.now();
    const lag = Math.max(0, now - expectedTick);
    if (lag &gt; maxLagMs) maxLagMs = lag;
    expectedTick = now + 30;
  }, 30);

  const wmResults = [];
  wmWorker = new Worker(
    WATERMARK_QUEUE,
    async (job) =&gt; {
      <span class="tok-comment">// LỖI 4: Tính toán nặng CPU đồng bộ ngay trên event loop chính của Worker</span>
      const sig = pbkdf2Sync(&#96;pdf-&#36;{job.data.orderId}&#96;, 'uniprint-salt', 700000, 32, 'sha256').toString('hex').slice(0, 12);
      return { orderId: job.data.orderId, sig, threadId: 0 };
    },
    { connection: workerConn, prefix: PREFIX, concurrency: 3 }
  );
  wmWorker.on('completed', (job, returnvalue) =&gt; {
    wmResults.push({ ...returnvalue, processedBy: job.processedBy });
  });
  wmWorker.on('error', () =&gt; {});
  await wmWorker.waitUntilReady();

  const wmStart = performance.now();
  await wmQueue.addBulk(
    Array.from({ length: 6 }, (_, i) =&gt; ({ name: 'watermark-pdf', data: { orderId: &#96;WM-&#36;{i + 1}&#96; } }))
  );
  while (wmResults.length &lt; 6) {
    await new Promise((res) =&gt; setTimeout(res, 20));
  }
  const wmElapsed = Math.round(performance.now() - wmStart);
  clearInterval(hb);
  const uniqueThreads = [...new Set(wmResults.map((x) =&gt; x.threadId))].sort((a, b) =&gt; a - b);
  const processedBySample = wmResults[0]?.processedBy ?? 'unset';
  console.log(&#96;[PHA D · CPU INLINE] 6 job đóng dấu PDF xong trong &#36;{wmElapsed}ms | maxEventLoopLag=&#36;{Math.round(maxLagMs)}ms | threadIds=[&#36;{uniqueThreads.join(',')}] | processedBy=&#36;{processedBySample}&#96;);

  <span class="tok-comment">// --- Pha E: Tắt sai thứ tự (đóng SQLite TRƯỚC worker.close() khi ORD-399 đang active) ---</span>
  await ordersQueue.add('print-order', { orderId: 'ORD-399' }, { jobId: 'print-ORD-399', priority: 1 });
  await on399Started;
  <span class="tok-comment">// LỖI 5: Đóng DB trước khi chờ worker.close() rút xong job đang chạy!</span>
  db.close();
  dbClosed = true;
  await ordersWorker.close();
  ordersWorker = null;
  const state399 = await ordersQueue.getJobState('print-ORD-399');
  console.log(&#96;[PHA E · TẮT SAI THỨ TỰ] ORD-399 state=&#36;{state399} | lỗi: &#36;{shutdownJobError ?? 'không có'} | QueueEvents=&#36;{JSON.stringify(lifecycleCounts)}&#96;);

  <span class="tok-comment">// Bảng điểm 5 tiêu chí Chương 1 (đồng bộ 1-1 với Yêu cầu 1–5 và 02-loi-giai-chuan.mjs)</span>
  const check1 =
    oversizedRejected &amp;&amp;
    ord301Sent?.email === 'new-301@fpt.edu.vn' &amp;&amp;
    !ord302Printed &amp;&amp;
    job301Logs.logs.length === 5 &amp;&amp;
    eventsMemBytes &lt; 32 * 1024;
  const check2 = execOrder[0]?.includes('EXPRESS') &amp;&amp; execOrder[1]?.includes('EXPRESS') &amp;&amp; execOrder[2]?.includes('BULK');
  const check3 =
    stateOrd301 === 'completed' &amp;&amp;
    ord301PrintCount === 1 &amp;&amp;
    lifecycleCounts.duplicated &gt;= 1 &amp;&amp;
    statePickup301 === 'completed' &amp;&amp;
    pickup301Final?.returnvalue?.remindedEmail === 'new-301@fpt.edu.vn' &amp;&amp;
    statePickup302 === 'unknown' &amp;&amp;
    delayedFor301 === 0 &amp;&amp;
    delayedFor302 === 0;
  const check4 = maxLagMs &lt; 40 &amp;&amp; uniqueThreads.length &gt; 0 &amp;&amp; uniqueThreads.every((id) =&gt; id &gt; 0) &amp;&amp; processedBySample === 'uniprint-wm-worker';
  const check5 =
    shutdownJobError === null &amp;&amp;
    state399 === 'completed' &amp;&amp;
    lifecycleCounts.progress &gt; 0 &amp;&amp;
    lifecycleCounts.completed &gt;= 6;

  console.log('&#92;n--- BẢNG KIỂM TRA 5 TIÊU CHÍ LAB CHƯƠNG 1 (MÃ KHỞI ĐẦU) ---');
  console.log(&#96;1. Payload mỏng + sizeLimit + đọc DB + :events nhỏ : &#36;{check1 ? 'PASS' : 'FAIL'}&#96;);
  console.log(&#96;2. Thứ tự ưu tiên Express trước Bulk (thoát bẫy 0) : &#36;{check2 ? 'PASS' : 'FAIL'}&#96;);
  console.log(&#96;3. jobId + retention + changeDelay/remove job trễ  : &#36;{check3 ? 'PASS' : 'FAIL'}&#96;);
  console.log(&#96;4. Sandboxed CPU Worker (maxEventLoopLag &lt; 40ms)   : &#36;{check4 ? 'PASS' : &#96;FAIL (&#36;{Math.round(maxLagMs)}ms)&#96;}&#96;);
  console.log(&#96;5. QueueEvents + tắt êm Worker trước DB (0 lỗi)    : &#36;{check5 ? 'PASS' : 'FAIL'}&#96;);
} finally {
  if (wmWorker) await wmWorker.close();
  if (ordersWorker) await ordersWorker.close();
  if (ordersEvents) await ordersEvents.close();
  if (wmQueue) await wmQueue.close();
  if (ordersQueue) await ordersQueue.close();
  await redis.quit();
  await r.tat();
  if (!dbClosed) db.close();
}</code></pre>

<p>Output đo thật trong một lần chạy trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — thời gian và độ trễ trên máy bạn sẽ chênh lệch nhẹ theo CPU):</p>
<div class="out">=== HIỆN TRẠNG MÃ KHỞI ĐẦU HỎNG (UNIPRINT HUB — LAB CHƯƠNG 1) ===
[PHA A · DỮ LIỆU] oversized bị chặn=false | ORD-301 gửi tới=old-301@fpt.edu.vn | ORD-302 (đã huỷ) vẫn bị in=true | keepLogs=0
[PHA A · STREAM] MEMORY USAGE :events = 127.3 KB (do returnvalue 20 KB rò vào Stream!)
[PHA B · ƯU TIÊN] Thứ tự chạy thật = ORD-303(BULK) -&gt; ORD-304(BULK) -&gt; ORD-301(EXPRESS) -&gt; ORD-302(EXPRESS) -&gt; ORD-301(EXPRESS)
[PHA C · TRẠNG THÁI &amp; TRỄ] getJobState('print-ORD-301')=unknown | số lần in ORD-301 sau bấm đúp=2 | duplicated=0 | state(pickup-ORD-301)=unknown | delayed ORD-301=2 | delayed ORD-302=1
[PHA D · CPU INLINE] 6 job đóng dấu PDF xong trong 516ms | maxEventLoopLag=216ms | threadIds=[0] | processedBy=unset
[PHA E · TẮT SAI THỨ TỰ] ORD-399 state=failed | lỗi: database is not open | QueueEvents={"added":10,"active":7,"progress":0,"completed":6,"duplicated":0}

--- BẢNG KIỂM TRA 5 TIÊU CHÍ LAB CHƯƠNG 1 (MÃ KHỞI ĐẦU) ---
1. Payload mỏng + sizeLimit + đọc DB + :events nhỏ : FAIL
2. Thứ tự ưu tiên Express trước Bulk (thoát bẫy 0) : FAIL
3. jobId + retention + changeDelay/remove job trễ  : FAIL
4. Sandboxed CPU Worker (maxEventLoopLag &lt; 40ms)   : FAIL (216ms)
5. QueueEvents + tắt êm Worker trước DB (0 lỗi)    : FAIL</div>

<p>Mọi triệu chứng hiện ra rõ mồn một: <code>ORD-303</code> và <code>ORD-304</code> (Bulk) chạy <strong>trước</strong> cả hai đơn Express; <code>ORD-301</code> gửi nhầm email cũ, đồng thời vì <code>removeOnComplete: true</code> xoá ngay Hash job khi vừa hoàn tất nên cùng lúc gây ra hai hậu quả độc lập là <code>getJobState()</code> trả <code>'unknown'</code> VÀ mất khoá <code>jobId</code> khiến cú bấm đúp in <code>ORD-301</code> lần thứ hai; đơn <code>ORD-302</code> đã huỷ vẫn bị in và vẫn còn 1 job nhắc mồ côi; Stream <code>:events</code> phình lên <strong>127,3 KB</strong> chỉ sau 5 job; 6 job đóng dấu PDF inline làm đơ event loop tới <strong>216 ms</strong> (<code>threadIds=[0]</code>, <code>processedBy=unset</code>); và lệnh <code>db.close()</code> quá sớm đánh sập job <code>ORD-399</code> đang chạy với lỗi <code>database is not open</code>.</p>

<h3>4. Gợi ý 3 bậc — chỉ đọc từng bậc khi thật sự kẹt</h3>
<p>Hãy tự sửa toàn bộ trước. Kẹt quá 10 phút mới mở dần từng bậc:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 1 — Hướng tư duy kiến trúc (chưa lộ mã)</div><div class="lz-nsub">Tách năm lỗi để sửa dứt điểm từng món: (a) thu gọn <code>job.data</code> còn đúng ID + đặt trần byte phía Producer, truy vấn SQLite trong Worker, cất tệp đầu ra lớn sang kho hộp cát Claim Check và chỉ trả con trỏ; (b) đặt số ưu tiên dương rõ ràng cho mọi hạng đơn để không có job nào rơi vào <code>priority: 0</code>; (c) giữ lại một cửa sổ lịch sử có trần để cả hỏi trạng thái lẫn chống trùng <code>jobId</code> đều sống, và sửa/xoá job nhắc trễ theo đúng ID thay vì đẩy thêm; (d) tách <code>pbkdf2Sync</code> sang tệp Sandboxed Processor chạy trên worker threads; (e) rút sạch Worker trước khi đóng SQLite và Redis.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 2 — Đúng tên tuỳ chọn &amp; hàm BullMQ 5</div><div class="lz-nsub">Trên <code>ordersQueue</code> đặt <code>defaultJobOptions: { sizeLimit: 2048, keepLogs: 5, removeOnComplete: { count: 100, age: 3600 }, removeOnFail: { count: 200, age: 86400 } }</code>. Dùng <code>PRIORITY = { EXPRESS: 1, STANDARD: 5, BULK: 10 }</code>. Đẩy job nhắc kèm <code>jobId: 'pickup-ORD-301'</code> / <code>'pickup-ORD-302'</code>, rồi gọi <code>await (await ordersQueue.getJob('pickup-ORD-301')).changeDelay(250)</code> và <code>await (await ordersQueue.getJob('pickup-ORD-302')).remove()</code>. Với hàng đợi nặng CPU, truyền <code>new URL('./02-watermark-processor.mjs', import.meta.url)</code> vào <code>new Worker(WATERMARK_QUEUE, processorUrl, { ..., concurrency: 3, useWorkerThreads: true, name: 'uniprint-wm-worker' })</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 3 — Chi tiết đấu nối, tệp Sandboxed &amp; thứ tự tắt</div><div class="lz-nsub">Trong <code>02-watermark-processor.mjs</code>, xuất hàm <code>export default async function (job)</code>, import <code>threadId</code> từ <code>node:worker_threads</code>, gọi <code>await job.updateProgress(100)</code> và chỉ trả về object gọn <code>{ orderId, watermarkedKey, threadId }</code>. Trong <code>ordersWorker</code>, truy vấn SQLite trước, gọi <code>await job.updateProgress(...)</code> và <code>await job.log(...)</code>; khi <code>row.status === 'CANCELLED'</code> vẫn đẩy <code>&#96;&#36;{row.order_id}(&#36;{row.tier}:SKIPPED)&#96;</code> vào <code>execOrder</code> trước khi <code>return</code> sớm (để <code>while (execOrder.length &lt; 4)</code> không treo và <code>check2</code> thấy đủ hai đơn Express đứng đầu); với <code>pickup-reminder</code> thì trả <code>{ orderId: row.order_id, remindedEmail: row.student_email }</code>; và gắn <code>worker.on('error', ...)</code> cho cả hai Worker. Truyền <code>lastEventId: '0-0'</code> cho đối tượng <code>ordersEvents</code> duy nhất. Ở Pha E, chờ <code>on399Started</code>, sau đó gọi <code>await ordersWorker.close()</code> và <code>await wmWorker.close()</code> <em>khi SQLite và Redis vẫn đang mở</em>, kiểm tra <code>getJobState('print-ORD-399') === 'completed'</code>, rồi mới đóng <code>QueueEvents</code> → <code>Queue</code> → <code>redis.quit()</code> → <code>r.tat()</code> → <code>db.close()</code> trong <code>finally</code>.</div></div></div>
</div>

<h3>5. Bảng tiêu chí chấm điểm (Rubric — tổng 10 điểm)</h3>
<p>Tự chấm nghiêm ngặt bài làm của bạn theo bảng 10 điểm sau (ngưỡng đạt Chương 1: <strong>tối thiểu 8,0 / 10</strong>, không tiêu chí nào bị 0 điểm):</p>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm</th><th>Đạt tối đa (2,0 điểm)</th><th>0 điểm</th></tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Payload mỏng, <code>sizeLimit</code>, đọc DB thật &amp; <code>returnvalue</code> gọn (1.3)</strong></td>
      <td>2,0</td>
      <td><code>sizeLimit: 2048</code> chặn payload béo trước Redis; Worker đọc SQLite mới nhất (gửi tới <code>new-301@fpt.edu.vn</code>, bỏ qua <code>ORD-302</code> đã huỷ); <code>keepLogs: 5</code> giữ đúng 5/7 dòng; <code>returnvalue</code> chỉ trả con trỏ giữ <code>:events</code> dưới <code>32 KB</code>.</td>
      <td>Vẫn gửi base64/email trong <code>job.data</code>, không truy vấn DB, vẫn in đơn đã huỷ, hoặc rò mảng 20 KB vào <code>:events</code>.</td>
    </tr>
    <tr>
      <td><strong>2. Thứ tự ưu tiên đúng, thoát bẫy <code>priority: 0</code> (1.4)</strong></td>
      <td>2,0</td>
      <td>Mọi job trên hàng đợi dùng chung đều có <code>priority</code> dương tường minh (<code>EXPRESS = 1</code>, <code>BULK = 10</code>); log chạy thật chứng minh cả hai đơn Express chạy trước hai đơn Bulk.</td>
      <td>Để trống <code>priority</code> ở đơn Bulk làm chúng rơi vào <code>priority: 0</code> chen trước đơn Express.</td>
    </tr>
    <tr>
      <td><strong>3. <code>jobId</code> tự đặt, retention có trần &amp; <code>changeDelay</code>/<code>remove</code> (1.1 &amp; 1.4)</strong></td>
      <td>2,0</td>
      <td>Đặt <code>KeepJobs</code> có trần (<code>count</code> + <code>age</code> theo giây); <code>getJobState('print-ORD-301') === 'completed'</code>; bấm đúp kích hoạt <code>duplicated &gt;= 1</code> (chỉ in 1 lần); <code>pickup-ORD-301</code> đổi lịch bằng <code>changeDelay()</code>; <code>pickup-ORD-302</code> xoá bằng <code>remove()</code> (<code>unknown</code>).</td>
      <td>Giữ <code>removeOnComplete: true</code> (trả <code>unknown</code> &amp; in 2 lần), đặt <code>jobId</code> sai luật (<code>:</code> hoặc thuần số), hoặc đẩy thêm job nhắc trùng.</td>
    </tr>
    <tr>
      <td><strong>4. Sandboxed CPU Worker &amp; event loop mượt (1.2)</strong></td>
      <td>2,0</td>
      <td>Tách tệp processor nạp bằng <code>new URL(...)</code> với <code>useWorkerThreads: true</code>, <code>concurrency: 3</code>, <code>name</code> và <code>worker.on('error')</code>; luồng chính giữ <code>maxEventLoopLag &lt; 40ms</code>, <code>threadId &gt; 0</code>, và <code>job.processedBy</code> đúng tên Worker.</td>
      <td>Chạy <code>pbkdf2Sync</code> inline trên luồng chính (<code>maxEventLoopLag &gt;= 40ms</code>), truyền chuỗi đường dẫn sai, hoặc thiếu bắt lỗi <code>error</code>.</td>
    </tr>
    <tr>
      <td><strong>5. Vòng đời <code>QueueEvents</code> &amp; tắt êm đúng thứ tự (1.1 &amp; 1.2)</strong></td>
      <td>2,0</td>
      <td>Một <code>QueueEvents</code> đếm đủ <code>added</code>/<code>active</code>/<code>progress</code>/<code>completed</code>/<code>duplicated</code>; chờ <code>worker.close()</code> TRƯỚC khi đóng SQLite/Redis để job đang chạy <code>ORD-399</code> về đích <code>completed</code> với 0 lỗi và thoát sạch.</td>
      <td>Đóng SQLite/Redis trước <code>worker.close()</code>, làm nổ job <code>ORD-399</code>, hoặc để rò tiến trình Redis/Worker chạy ngầm.</td>
    </tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Chỉ đối chiếu với hai tệp lời giải dưới đây sau khi bạn đã tự sửa và chạy bản của mình. Trước hết là tệp Sandboxed Processor riêng cho tác vụ đóng dấu PDF nặng CPU:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-1-5-lab/02-watermark-processor.mjs</span>
<span class="tok-comment">// Sandboxed Processor chạy trong worker_threads (useWorkerThreads: true) cho tác vụ đóng dấu PDF nặng CPU.</span>
import { pbkdf2Sync } from 'node:crypto';
import { threadId } from 'node:worker_threads';

export default async function (job) {
  await job.updateProgress(25);
  <span class="tok-comment">// Mô phỏng đóng dấu chìm &amp; ký băm tệp PDF (tác vụ CPU đồng bộ) ngoài luồng chính</span>
  const digest = pbkdf2Sync(
    &#96;pdf-&#36;{job.data.orderId}-&#36;{job.data.artifactKey}&#96;,
    'uniprint-salt',
    700000,
    32,
    'sha256'
  )
    .toString('hex')
    .slice(0, 12);
  await job.updateProgress(100);
  <span class="tok-comment">// Chỉ trả về con trỏ gọn nhẹ (tránh phình :events Stream)</span>
  return {
    orderId: job.data.orderId,
    watermarkedKey: &#96;r2://uniprint-sandbox/out/&#36;{job.data.orderId}-&#36;{digest}.pdf&#96;,
    threadId,
  };
}</code></pre>

<p>Tiếp theo là script lời giải chuẩn 10/10 ghép trọn vẹn kiến thức cả bốn bài Chương 1:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-1-5-lab/02-loi-giai-chuan.mjs</span>
<span class="tok-comment">// LỜI GIẢI CHUẨN 10/10 cho Lab Chương 1 — UniPrint Hub (tổng hợp Bài 1.1 -&gt; 1.4).</span>
<span class="tok-comment">// Khắc phục trọn vẹn 5 lỗi:</span>
<span class="tok-comment">//   1. Payload mỏng ID + Claim Check + sizeLimit: 2048 + đọc sự thật mới nhất từ SQLite + returnvalue gọn + keepLogs: 5</span>
<span class="tok-comment">//   2. Đặt priority tường minh dương (EXPRESS=1, BULK=10) để thoát bẫy priority: 0 (LIST :wait)</span>
<span class="tok-comment">//   3. jobId nghiệp vụ hợp lệ + removeOnComplete/removeOnFail có trần + changeDelay() &amp; remove() job trễ</span>
<span class="tok-comment">//   4. Sandboxed Processor (useWorkerThreads: true) giữ maxEventLoopLag thấp + opts.name + worker.on('error')</span>
<span class="tok-comment">//   5. Theo dõi vòng đời qua QueueEvents + tắt êm đúng thứ tự (Worker trước -&gt; QueueEvents -&gt; Queue -&gt; Redis -&gt; DB)</span>

import { DatabaseSync } from 'node:sqlite';
import Redis from 'ioredis';
import { Queue, Worker, QueueEvents } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const REDIS_PORT = 18645;
const PREFIX = 'uniprint-prod';
const ORDERS_QUEUE = 'uniprint-orders';
const WATERMARK_QUEUE = 'uniprint-watermark';
const PRIORITY = { EXPRESS: 1, STANDARD: 5, BULK: 10 };

const guard = setTimeout(() =&gt; {
  console.error('[TIMEOUT] Script quá 18 giây — ép thoát');
  process.exit(1);
}, 18000);
guard.unref();

const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE print_orders (
    order_id TEXT PRIMARY KEY,
    student_email TEXT NOT NULL,
    status TEXT NOT NULL,
    tier TEXT NOT NULL,
    pages INTEGER NOT NULL,
    artifact_key TEXT NOT NULL
  );
&#96;);

const insertOrder = db.prepare(
  'INSERT INTO print_orders (order_id, student_email, status, tier, pages, artifact_key) VALUES (?, ?, ?, ?, ?, ?)'
);
insertOrder.run('ORD-301', 'old-301@fpt.edu.vn', 'PAID', 'EXPRESS', 42, 'r2://uniprint-sandbox/raw/ORD-301.pdf');
insertOrder.run('ORD-302', 'sv-302@fpt.edu.vn', 'PAID', 'EXPRESS', 18, 'r2://uniprint-sandbox/raw/ORD-302.pdf');
insertOrder.run('ORD-303', 'sv-303@fpt.edu.vn', 'PAID', 'BULK', 12, 'r2://uniprint-sandbox/raw/ORD-303.pdf');
insertOrder.run('ORD-304', 'sv-304@fpt.edu.vn', 'PAID', 'BULK', 15, 'r2://uniprint-sandbox/raw/ORD-304.pdf');
insertOrder.run('ORD-399', 'sv-399@fpt.edu.vn', 'PAID', 'EXPRESS', 24, 'r2://uniprint-sandbox/raw/ORD-399.pdf');

<span class="tok-comment">// Bộ lưu trữ hộp cát mô phỏng Cloudflare R2 cho tệp đầu ra (Claim Check)</span>
const sandboxStorage = new Map();

const r = await batRedisTam(REDIS_PORT, ['--maxmemory', '32mb', '--maxmemory-policy', 'noeviction']);
const redis = new Redis({ host: '127.0.0.1', port: REDIS_PORT });
const producerConn = { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: 2 };
const workerConn = { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: null };

let ordersQueue;
let wmQueue;
let ordersWorker;
let wmWorker;
let ordersEvents;

try {
  console.log('=== LỜI GIẢI CHUẨN LAB CHƯƠNG 1 (UNIPRINT HUB) ===');

  const [, policy] = await redis.config('GET', 'maxmemory-policy');
  if (policy !== 'noeviction') throw new Error(&#96;Sai Redis policy: &#36;{policy}&#96;);

  <span class="tok-comment">// 1. Cấu hình Queue chuẩn: sizeLimit 2048 B, keepLogs: 5, retention có trần (không dùng true hay false)</span>
  ordersQueue = new Queue(ORDERS_QUEUE, {
    connection: producerConn,
    prefix: PREFIX,
    defaultJobOptions: {
      sizeLimit: 2048,
      keepLogs: 5,
      removeOnComplete: { count: 100, age: 3600 },
      removeOnFail: { count: 200, age: 86400 },
    },
  });

  wmQueue = new Queue(WATERMARK_QUEUE, {
    connection: producerConn,
    prefix: PREFIX,
    defaultJobOptions: {
      sizeLimit: 1024,
      removeOnComplete: { count: 100, age: 3600 },
      removeOnFail: { count: 100, age: 86400 },
    },
  });

  <span class="tok-comment">// 2. Một QueueEvents duy nhất theo dõi toàn bộ vòng đời (1.1), đặt lastEventId: '0-0' để không hụt sự kiện đầu tiên</span>
  ordersEvents = new QueueEvents(ORDERS_QUEUE, {
    connection: workerConn,
    prefix: PREFIX,
    lastEventId: '0-0',
  });
  const lifecycleCounts = { added: 0, active: 0, progress: 0, completed: 0, duplicated: 0 };
  ordersEvents.on('added', () =&gt; lifecycleCounts.added++);
  ordersEvents.on('active', () =&gt; lifecycleCounts.active++);
  ordersEvents.on('progress', () =&gt; lifecycleCounts.progress++);
  ordersEvents.on('completed', () =&gt; lifecycleCounts.completed++);
  ordersEvents.on('duplicated', () =&gt; lifecycleCounts.duplicated++);
  await ordersEvents.waitUntilReady();

  <span class="tok-comment">// --- Pha A: Kiểm chứng sizeLimit chặn payload dày chứa base64 ---</span>
  let oversizedError = '';
  try {
    await ordersQueue.add('print-order', {
      schemaVersion: 1,
      orderId: 'ORD-BAD',
      pdfBase64: 'A'.repeat(4096),
    });
  } catch (err) {
    oversizedError = err.message;
  }

  <span class="tok-comment">// Đẩy 4 đơn chỉ mang ID + Claim Check, với priority dương tường minh (thoát bẫy priority: 0!)</span>
  await ordersQueue.add(
    'print-order',
    { schemaVersion: 1, orderId: 'ORD-303' },
    { jobId: 'print-ORD-303', priority: PRIORITY.BULK }
  );
  await ordersQueue.add(
    'print-order',
    { schemaVersion: 1, orderId: 'ORD-304' },
    { jobId: 'print-ORD-304', priority: PRIORITY.BULK }
  );
  await ordersQueue.add(
    'print-order',
    { schemaVersion: 1, orderId: 'ORD-301' },
    { jobId: 'print-ORD-301', priority: PRIORITY.EXPRESS }
  );
  await ordersQueue.add(
    'print-order',
    { schemaVersion: 1, orderId: 'ORD-302' },
    { jobId: 'print-ORD-302', priority: PRIORITY.EXPRESS }
  );

  <span class="tok-comment">// Đẩy 2 job nhắc lấy tài liệu trễ với jobId nghiệp vụ hợp lệ (không chứa ':', không thuần số)</span>
  await ordersQueue.add(
    'pickup-reminder',
    { schemaVersion: 1, orderId: 'ORD-301' },
    { jobId: 'pickup-ORD-301', delay: 2000, priority: PRIORITY.STANDARD }
  );
  await ordersQueue.add(
    'pickup-reminder',
    { schemaVersion: 1, orderId: 'ORD-302' },
    { jobId: 'pickup-ORD-302', delay: 2000, priority: PRIORITY.STANDARD }
  );

  <span class="tok-comment">// Trong lúc job còn xếp hàng: ORD-301 đổi email + dời giờ nhắc; ORD-302 huỷ đơn + xoá nhắc hẹn</span>
  db.prepare('UPDATE print_orders SET student_email = ? WHERE order_id = ?').run('new-301@fpt.edu.vn', 'ORD-301');
  db.prepare('UPDATE print_orders SET status = ? WHERE order_id = ?').run('CANCELLED', 'ORD-302');

  const pickup301 = await ordersQueue.getJob('pickup-ORD-301');
  await pickup301.changeDelay(250);
  const pickup302 = await ordersQueue.getJob('pickup-ORD-302');
  await pickup302.remove();
  const statePickup302 = await ordersQueue.getJobState('pickup-ORD-302');

  const execOrder = [];
  const deliveredLog = [];
  let ord301PrintCount = 0;
  let ord399Result = null;
  let active399Started;
  const on399Started = new Promise((res) =&gt; { active399Started = res; });

  <span class="tok-comment">// 3. Worker xử lý đơn in: luôn đọc sự thật mới nhất từ SQLite, trả returnvalue gọn</span>
  ordersWorker = new Worker(
    ORDERS_QUEUE,
    async (job) =&gt; {
      await job.updateProgress(20);
      const row = db
        .prepare('SELECT order_id, student_email, status, tier, pages, artifact_key FROM print_orders WHERE order_id = ?')
        .get(job.data.orderId);

      if (!row || row.status === 'CANCELLED') {
        await job.log(&#96;Bỏ qua đơn &#36;{job.data.orderId} vì trạng thái=&#36;{row?.status ?? 'MISSING'}&#96;);
        execOrder.push(&#96;&#36;{job.data.orderId}(&#36;{row?.tier ?? 'NA'}:SKIPPED)&#96;);
        await job.updateProgress(100);
        return { orderId: job.data.orderId, skipped: true, reason: row?.status ?? 'MISSING' };
      }

      if (job.name === 'pickup-reminder') {
        await job.log(&#96;Nhắc lấy tài liệu tới &#36;{row.student_email}&#96;);
        await job.updateProgress(100);
        return { orderId: row.order_id, remindedEmail: row.student_email };
      }

      if (row.order_id === 'ORD-399') {
        active399Started();
        await new Promise((res) =&gt; setTimeout(res, 180));
        <span class="tok-comment">// Kiểm tra lại SQLite ngay trước khi kết thúc -&gt; chứng minh DB vẫn mở khi worker.close() đang rút việc</span>
        const latest = db.prepare('SELECT student_email FROM print_orders WHERE order_id = ?').get('ORD-399');
        await job.updateProgress(100);
        ord399Result = { orderId: 'ORD-399', email: latest.student_email };
        return ord399Result;
      }

      await new Promise((res) =&gt; setTimeout(res, 25));
      execOrder.push(&#96;&#36;{row.order_id}(&#36;{row.tier})&#96;);
      deliveredLog.push({ orderId: row.order_id, email: row.student_email, statusSeen: row.status });
      if (row.order_id === 'ORD-301') ord301PrintCount++;

      <span class="tok-comment">// Ghi tệp đầu ra sang hộp cát R2 (Claim Check), chỉ trả về con trỏ nhỏ trong returnvalue</span>
      const receiptKey = &#96;r2://uniprint-sandbox/receipts/&#36;{row.order_id}.pdf&#96;;
      sandboxStorage.set(receiptKey, 'X'.repeat(20480));
      for (let step = 1; step &lt;= 7; step++) {
        await job.log(&#96;Bước xử lý #&#36;{step} cho &#36;{row.order_id}&#96;);
      }
      await job.updateProgress(100);
      return { orderId: row.order_id, receiptKey, pages: row.pages };
    },
    {
      connection: workerConn,
      prefix: PREFIX,
      concurrency: 1,
      name: 'uniprint-orders-w1',
    }
  );
  ordersWorker.on('error', (err) =&gt; console.error('[ORDERS WORKER ERR]', err.message));
  await ordersWorker.waitUntilReady();

  while (execOrder.length &lt; 4 || (await ordersQueue.getJobState('pickup-ORD-301')) !== 'completed') {
    await new Promise((res) =&gt; setTimeout(res, 25));
  }

  <span class="tok-comment">// Kiểm tra trạng thái, số dòng log (keepLogs: 5) và bấm đúp print-ORD-301</span>
  const stateOrd301 = await ordersQueue.getJobState('print-ORD-301');
  const job301Logs = await ordersQueue.getJobLogs('print-ORD-301');
  await ordersQueue.add(
    'print-order',
    { schemaVersion: 1, orderId: 'ORD-301' },
    { jobId: 'print-ORD-301', priority: PRIORITY.EXPRESS }
  );
  await new Promise((res) =&gt; setTimeout(res, 100));

  const pickup301Final = await ordersQueue.getJob('pickup-ORD-301');
  const eventsMemBytes = (await redis.memory('USAGE', &#96;&#36;{PREFIX}:&#36;{ORDERS_QUEUE}:events&#96;, 'SAMPLES', '0')) ?? 0;

  const ord301Sent = deliveredLog.find((x) =&gt; x.orderId === 'ORD-301');
  const ord302Printed = deliveredLog.some((x) =&gt; x.orderId === 'ORD-302');

  console.log(&#96;[PHA A · DỮ LIỆU] sizeLimit chặn="&#36;{oversizedError}" | ORD-301 gửi tới=&#36;{ord301Sent?.email} | ORD-302 bị in=&#36;{ord302Printed} | keepLogs giữ=&#36;{job301Logs.logs.length}/7&#96;);
  console.log(&#96;[PHA A · STREAM] MEMORY USAGE :events = &#36;{(eventsMemBytes / 1024).toFixed(1)} KB (gọn nhờ returnvalue chỉ chứa con trỏ)&#96;);
  console.log(&#96;[PHA B · ƯU TIÊN] Thứ tự chạy thật = &#36;{execOrder.join(' -&gt; ')}&#96;);
  console.log(&#96;[PHA C · TRẠNG THÁI &amp; TRỄ] state(print-ORD-301)=&#36;{stateOrd301} | số lần in ORD-301=&#36;{ord301PrintCount} | duplicated=&#36;{lifecycleCounts.duplicated} | pickup-ORD-301=&#36;{JSON.stringify(pickup301Final?.returnvalue)} | state(pickup-ORD-302)=&#36;{statePickup302}&#96;);

  <span class="tok-comment">// --- Pha D: Sandboxed Processor (useWorkerThreads: true) cho 6 job đóng dấu PDF nặng CPU ---</span>
  let maxLagMs = 0;
  let expectedTick = performance.now() + 30;
  const hb = setInterval(() =&gt; {
    const now = performance.now();
    const lag = Math.max(0, now - expectedTick);
    if (lag &gt; maxLagMs) maxLagMs = lag;
    expectedTick = now + 30;
  }, 30);

  const processorUrl = new URL('./02-watermark-processor.mjs', import.meta.url);
  const wmResults = [];
  wmWorker = new Worker(WATERMARK_QUEUE, processorUrl, {
    connection: workerConn,
    prefix: PREFIX,
    concurrency: 3,
    useWorkerThreads: true,
    name: 'uniprint-wm-worker',
  });
  wmWorker.on('completed', (job, returnvalue) =&gt; {
    wmResults.push({ ...returnvalue, processedBy: job.processedBy });
  });
  wmWorker.on('error', (err) =&gt; console.error('[WM WORKER ERR]', err.message));
  await wmWorker.waitUntilReady();

  const wmStart = performance.now();
  await wmQueue.addBulk(
    Array.from({ length: 6 }, (_, i) =&gt; ({
      name: 'watermark-pdf',
      data: { schemaVersion: 1, orderId: &#96;WM-&#36;{i + 1}&#96;, artifactKey: &#96;r2://uniprint-sandbox/raw/WM-&#36;{i + 1}.pdf&#96; },
    }))
  );
  while (wmResults.length &lt; 6) {
    await new Promise((res) =&gt; setTimeout(res, 20));
  }
  const wmElapsed = Math.round(performance.now() - wmStart);
  clearInterval(hb);

  const uniqueThreads = [...new Set(wmResults.map((x) =&gt; x.threadId))].sort((a, b) =&gt; a - b);
  const processedBySample = wmResults[0]?.processedBy;
  console.log(
    &#96;[PHA D · SANDBOXED CPU] 6 job xong trong &#36;{wmElapsed}ms | maxEventLoopLag=&#36;{Math.round(maxLagMs)}ms | threadIds=[&#36;{uniqueThreads.join(',')}] | processedBy=&#36;{processedBySample}&#96;
  );

  <span class="tok-comment">// --- Pha E: Tắt êm ĐÚNG THỨ TỰ trong khi ORD-399 đang active ---</span>
  await ordersQueue.add('print-order', { schemaVersion: 1, orderId: 'ORD-399' }, { jobId: 'print-ORD-399', priority: PRIORITY.EXPRESS });
  await on399Started;

  <span class="tok-comment">// Đóng Worker TRƯỚC (chờ rút xong ORD-399 khi SQLite &amp; Redis vẫn mở!)</span>
  await ordersWorker.close();
  ordersWorker = null;
  await wmWorker.close();
  wmWorker = null;

  const state399 = await ordersQueue.getJobState('print-ORD-399');
  console.log(
    &#96;[PHA E · TẮT ÊM &amp; LIFECYCLE] ORD-399 state=&#36;{state399} result=&#36;{JSON.stringify(ord399Result)} | QueueEvents=&#36;{JSON.stringify(lifecycleCounts)}&#96;
  );

  const check1 =
    oversizedError.includes('exceeds the limit') &amp;&amp;
    ord301Sent?.email === 'new-301@fpt.edu.vn' &amp;&amp;
    !ord302Printed &amp;&amp;
    job301Logs.logs.length === 5 &amp;&amp;
    eventsMemBytes &lt; 32 * 1024;
  const check2 = execOrder[0]?.includes('EXPRESS') &amp;&amp; execOrder[1]?.includes('EXPRESS') &amp;&amp; execOrder[2]?.includes('BULK');
  const check3 =
    stateOrd301 === 'completed' &amp;&amp;
    ord301PrintCount === 1 &amp;&amp;
    lifecycleCounts.duplicated &gt;= 1 &amp;&amp;
    pickup301Final?.returnvalue?.remindedEmail === 'new-301@fpt.edu.vn' &amp;&amp;
    statePickup302 === 'unknown';
  const check4 = maxLagMs &lt; 40 &amp;&amp; uniqueThreads.every((id) =&gt; id &gt; 0) &amp;&amp; processedBySample === 'uniprint-wm-worker';
  const check5 = state399 === 'completed' &amp;&amp; ord399Result?.orderId === 'ORD-399' &amp;&amp; lifecycleCounts.progress &gt; 0 &amp;&amp; lifecycleCounts.completed &gt;= 6;

  console.log('&#92;n--- BẢNG KIỂM TRA 5 TIÊU CHÍ LAB CHƯƠNG 1 (LỜI GIẢI CHUẨN) ---');
  console.log(&#96;1. Payload mỏng + sizeLimit + đọc DB + :events nhỏ : &#36;{check1 ? 'PASS' : 'FAIL'}&#96;);
  console.log(&#96;2. Thứ tự ưu tiên Express trước Bulk (thoát bẫy 0) : &#36;{check2 ? 'PASS' : 'FAIL'}&#96;);
  console.log(&#96;3. jobId + retention + changeDelay/remove job trễ  : &#36;{check3 ? 'PASS' : 'FAIL'}&#96;);
  console.log(&#96;4. Sandboxed CPU Worker (maxEventLoopLag &lt; 40ms)   : &#36;{check4 ? 'PASS' : &#96;FAIL (&#36;{Math.round(maxLagMs)}ms)&#96;}&#96;);
  console.log(&#96;5. QueueEvents + tắt êm Worker trước DB (0 lỗi)    : &#36;{check5 ? 'PASS' : 'FAIL'}&#96;);
} finally {
  if (wmWorker) await wmWorker.close();
  if (ordersWorker) await ordersWorker.close();
  if (ordersEvents) await ordersEvents.close();
  if (wmQueue) await wmQueue.close();
  if (ordersQueue) await ordersQueue.close();
  await redis.quit();
  await r.tat();
  db.close();
  console.log('[SHUTDOWN] Đã đóng sạch Worker -&gt; QueueEvents -&gt; Queue -&gt; Redis -&gt; SQLite.');
}</code></pre>

<p>Output đo thật trong một lần chạy trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — máy bạn sẽ có chênh lệch nhẹ về mili-giây):</p>
<div class="out">=== LỜI GIẢI CHUẨN LAB CHƯƠNG 1 (UNIPRINT HUB) ===
[PHA A · DỮ LIỆU] sizeLimit chặn="The size of job print-order exceeds the limit 2048 bytes" | ORD-301 gửi tới=new-301@fpt.edu.vn | ORD-302 bị in=false | keepLogs giữ=5/7
[PHA A · STREAM] MEMORY USAGE :events = 4.7 KB (gọn nhờ returnvalue chỉ chứa con trỏ)
[PHA B · ƯU TIÊN] Thứ tự chạy thật = ORD-301(EXPRESS) -&gt; ORD-302(EXPRESS:SKIPPED) -&gt; ORD-303(BULK) -&gt; ORD-304(BULK)
[PHA C · TRẠNG THÁI &amp; TRỄ] state(print-ORD-301)=completed | số lần in ORD-301=1 | duplicated=1 | pickup-ORD-301={"orderId":"ORD-301","remindedEmail":"new-301@fpt.edu.vn"} | state(pickup-ORD-302)=unknown
[PHA D · SANDBOXED CPU] 6 job xong trong 251ms | maxEventLoopLag=2ms | threadIds=[1,2,3] | processedBy=uniprint-wm-worker
[PHA E · TẮT ÊM &amp; LIFECYCLE] ORD-399 state=completed result={"orderId":"ORD-399","email":"sv-399@fpt.edu.vn"} | QueueEvents={"added":7,"active":6,"progress":12,"completed":6,"duplicated":1}

--- BẢNG KIỂM TRA 5 TIÊU CHÍ LAB CHƯƠNG 1 (LỜI GIẢI CHUẨN) ---
1. Payload mỏng + sizeLimit + đọc DB + :events nhỏ : PASS
2. Thứ tự ưu tiên Express trước Bulk (thoát bẫy 0) : PASS
3. jobId + retention + changeDelay/remove job trễ  : PASS
4. Sandboxed CPU Worker (maxEventLoopLag &lt; 40ms)   : PASS
5. QueueEvents + tắt êm Worker trước DB (0 lỗi)    : PASS
[SHUTDOWN] Đã đóng sạch Worker -&gt; QueueEvents -&gt; Queue -&gt; Redis -&gt; SQLite.</div>

<p>Đặt hai bảng số đo cạnh nhau là thấy ngay khác biệt: Redis Stream <code>:events</code> tụt từ <strong>127,3 KB xuống còn 4,7 KB</strong> (nhỏ hơn 27 lần), cả hai đơn Express chạy trọn trước hai đơn Bulk, <code>ORD-301</code> gửi đúng email mới một lần duy nhất còn cú bấm đúp bắn <code>duplicated=1</code>, đơn <code>ORD-302</code> đã huỷ được bỏ qua gọn và nhắc hẹn cũ bị xoá sạch, 6 job đóng dấu PDF nặng CPU tụt từ <strong>516 ms / lag 216 ms</strong> xuống còn <strong>251 ms / lag 2 ms</strong> trên 3 luồng tái sử dụng (<code>[1,2,3]</code>), và job đang chạy <code>ORD-399</code> rút sạch về <code>completed</code> trước khi SQLite đóng.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Hợp đồng dữ liệu</span><span class="lz-v">Payload chỉ ID + <code>sizeLimit: 2048</code> + đọc SQLite mới nhất + con trỏ Claim Check giữ RAM Redis gọn và triệt tiêu dữ liệu cũ.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Lập lịch &amp; Ưu tiên</span><span class="lz-v">Hạng ưu tiên dương tường minh (<code>1 / 5 / 10</code>) thoát bẫy <code>priority: 0</code>; <code>changeDelay()</code> &amp; <code>remove()</code> điều khiển job trễ tại chỗ.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Retention &amp; Chống trùng</span><span class="lz-v"><code>KeepJobs</code> có trần (<code>count</code> + <code>age</code> tính bằng giây) giữ được cả tra cứu trạng thái lẫn chống trùng <code>jobId</code> mà không phình RAM.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Cô lập việc nặng CPU</span><span class="lz-v">Sandboxed Processor (<code>useWorkerThreads: true</code> qua <code>new URL(...)</code>) giữ lag luồng chính quanh 2 ms và tái sử dụng luồng qua <code>ChildPool</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 5 · Vòng đời &amp; Tắt êm</span><span class="lz-v">Một <code>QueueEvents</code> bám sát mọi chuyển trạng thái; đóng Worker TRƯỚC DB/Redis chặn sập job đang chạy giữa chừng.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Truyền chuỗi <code>'file://...'</code> cho Sandboxed Processor, hoặc quên bẫy chống trùng của <code>removeOnFail: false</code>.</strong> Thứ nhất, bộ nạp sandbox của BullMQ kiểm <code>processor instanceof URL</code> (Bài <a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">1.2</a>) — truyền chuỗi <code>'file://...'</code> thô thay vì đối tượng <code>new URL('./file.mjs', import.meta.url)</code> sẽ lỗi trên bộ nạp ESM, đặc biệt trên Windows. Thứ hai, nhớ lại Bài <a href="/courses/background-jobs/learn?lessonSlug=job-1-4-tuy-chon">1.4</a>: nếu một <code>jobId</code> tự đặt bị lỗi và nằm lại trong <code>:failed</code> dưới <code>removeOnFail: false</code>, gọi <code>queue.add()</code> lại với cùng <code>jobId</code> đó sẽ bị BullMQ bỏ qua im lặng như bản trùng — bạn phải gọi <code>job.retry()</code> hoặc xoá bản lỗi cũ trước.</p></div>

<h3>🚀 Thử thách thêm (cho người muốn đào sâu)</h3>
<p>Đã đạt 10/10 và muốn thử sức sâu hơn với Chương 1? Hãy làm thêm ba thí nghiệm nhỏ trên bản sao <code>02-loi-giai-chuan.mjs</code>:</p>
<ol>
  <li><strong>Đẩy ưu tiên nóng, chạy sớm job trễ và thử các <code>jobId</code> cấm:</strong> Thêm một job <code>BULK</code> có <code>priority: 10</code>, nâng cấp nó lên <code>priority: 2</code> bằng <code>await job.changePriority({ priority: 2 })</code>, và kích chạy ngay một job nhắc trễ bằng <code>await pickup301.promote()</code>. Sau đó thử đẩy <code>jobId: '123'</code> và <code>jobId: 'print:ORD-301'</code> để thấy BullMQ ném lỗi xác thực vì cấm thuần số nguyên và dấu hai chấm.</li>
  <li><strong>Lưu mốc (checkpoint) job đang chạy bằng <code>AbortSignal</code> khi tắt êm:</strong> Dựa theo <a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">Bài 1.2</a>, import <code>WaitingError</code> từ <code>'bullmq'</code>, đổi hàm xử lý của <code>ordersWorker</code> thành đủ 3 tham số <code>async (job, token, signal)</code> và cho <code>ORD-399</code> chạy vòng lặp 10 bước. Lúc tắt êm, khởi phát <code>const closing = ordersWorker.close();</code> <em>trước/cùng lúc</em> gọi <code>ordersWorker.cancelAllJobs('deploy-timeout');</code> rồi mới <code>await closing;</code> (nếu gọi <code>cancelAllJobs()</code> trước khi <code>ordersWorker.close()</code> bật cờ đóng <code>closing</code>, Worker sẽ lập tức bốc lại chính <code>ORD-399</code> vào <code>active</code>). Khi <code>signal?.aborted</code> bật lên, giữ nguyên dữ liệu gốc bằng <code>await job.updateData({ ...job.data, lastSavedStep })</code> (vì <code>updateData()</code> ghi đè toàn bộ <code>job.data</code>), rồi chạy <code>await job.moveToWait(token); throw new WaitingError();</code>. Cuối cùng kiểm tra <code>await ordersQueue.getJobState('print-ORD-399') === 'prioritized'</code> — KHÔNG phải <code>'waiting'</code> — vì <code>print-ORD-399</code> có <code>priority: PRIORITY.EXPRESS</code> (<code>1 &gt; 0</code>) nên <code>moveToWait(token)</code> trả job về <code>ZSET :prioritized</code> (cập nhật điều kiện <code>check5</code> trên bản sao của bạn tương ứng).</li>
  <li><strong>Cố tình trả <code>returnvalue</code> tham chiếu vòng tròn &amp; mở lối sang Chương 2:</strong> Tạm sửa một job trả về đối tượng tự trỏ chính mình (<code>const obj = {}; obj.self = obj; return obj;</code>) để tận mắt thấy <code>moveToCompleted()</code> đánh dấu <code>failed</code> dù logic nghiệp vụ đã chạy xong — mở màn cho câu chuyện thử lại, backoff và hàng đợi thư chết ở <a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">Chương 2</a>.</li>
</ol>

<h3>🛠 Mốc dự án 1 — Nâng cấp vòng đời, payload mỏng, ưu tiên và tắt êm cho dự án xuyên suốt</h3>
<p>Giờ hãy nâng cấp chính kho mã nguồn (repository) bạn đã gắn thẻ <code>milestone-0</code> ở <a href="/courses/background-jobs/learn?lessonSlug=job-0-3-lab">Bài 0.3</a> bằng toàn bộ kỹ thuật Chương 1. Hãy để ý: ở Mốc 0 chúng ta từng gửi thẳng <code>memberEmail</code> và <code>court</code> trong <code>job.data</code> — sang Mốc 1, bạn thay thói quen nháp đó bằng hợp đồng chuẩn production:</p>

<table>
  <thead>
    <tr><th>Đề tài dự án xuyên suốt (từ Bài 0.8)</th><th>Phần bạn nâng cấp ở Mốc 1</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow Notify (Khuyên chọn)</strong></td><td>Đổi <code>booking-confirmed</code> &amp; <code>reminder-24h</code> sang payload mỏng <code>{ schemaVersion: 1, bookingId }</code> + <code>sizeLimit: 2048</code> đọc DB mới nhất; phân tầng ưu tiên dương (<code>CONFIRM=1, REMINDER=3, DIGEST=10</code>); dời/huỷ nhắc 24h bằng <code>changeDelay()</code>/<code>remove()</code>; tách băm/nén ảnh minh chứng sang Sandboxed Processor (<code>useWorkerThreads: true</code>).</td></tr>
    <tr><td><strong>2. ClinicRemind</strong></td><td>Payload chỉ gửi <code>appointmentId</code> + kiểm huỷ lịch mới nhất trong DB; <code>URGENT_LAB=1, REMINDER=3, SURVEY=10</code>; dời/huỷ nhắc khám bằng <code>jobId</code> cố định + <code>changeDelay()</code>/<code>remove()</code>; Sandboxed Processor tạo phiếu kết quả PDF.</td></tr>
    <tr><td><strong>3. ShopPulse</strong></td><td>Payload chỉ gửi <code>orderId</code> + con trỏ Claim Check cho hoá đơn PDF; <code>PAYMENT_RECEIPT=1, SHIPPING=4, PROMO=10</code>; <code>KeepJobs</code> có trần + <code>QueueEvents</code> theo dõi đơn + tắt êm Worker trước DB.</td></tr>
    <tr><td><strong>4. CourseMail</strong></td><td>Payload chỉ gửi <code>enrolmentId</code> + đọc email mới nhất; <code>OTP_ACCESS=1, WELCOME=3, WEEKLY_DIGEST=10</code>; <code>jobId</code> cố định chặn gửi trùng email chào mừng; Sandboxed Processor đóng dấu chứng chỉ PDF.</td></tr>
    <tr><td><strong>5. DevDeploy Notifier</strong></td><td>Payload chỉ gửi <code>buildId</code> + con trỏ Claim Check cho nhật ký build (tuyệt đối không nhét log 50 KB vào <code>job.data</code>); <code>PROD_ALERT=1, STAGING=5, STALE_PR=10</code>; huỷ job nhắc PR cũ bằng <code>remove()</code> khi PR được merge.</td></tr>
    <tr><td><strong>6. Đề tài tự chọn</strong></td><td>Áp đủ 4 yêu cầu bắt buộc Mốc 1 bên dưới vào miền bài của bạn và ghi rõ bảng tầng ưu tiên, quy ước đặt tên <code>jobId</code> cùng hợp đồng payload trong tệp <code>docs/chapter-1-contracts.md</code>.</td></tr>
  </tbody>
</table>

<h4>Yêu cầu bắt buộc cho Mốc dự án 1</h4>
<ol>
  <li><strong>Payload mỏng, <code>sizeLimit</code> &amp; đọc DB mới nhất:</strong> Bỏ sạch các trường hay đổi (email, trạng thái) và tệp thô khỏi mọi lệnh <code>queue.add()</code>. Bật <code>sizeLimit</code> cùng <code>keepLogs</code> trong <code>defaultJobOptions</code>, truy vấn SQLite/PostgreSQL trong Worker để đọc trạng thái mới nhất, và giữ <code>returnvalue</code> chỉ là một con trỏ/trạng thái gọn nhẹ.</li>
  <li><strong>Phân tầng ưu tiên dương &amp; điều khiển job trễ bằng <code>jobId</code> cố định:</strong> Xuất một bảng hằng số <code>PRIORITY</code> dùng chung (mọi giá trị <code>&gt;= 1</code>, không để job nào mặc định <code>0</code>). Đặt <code>jobId</code> nghiệp vụ hợp lệ cho mọi job (không dấu <code>:</code>, không thuần số), đặt <code>removeOnComplete</code>/<code>removeOnFail</code> có trần, và chứng minh cả <code>changeDelay()</code> (dời lịch) lẫn <code>remove()</code> (huỷ lịch) hoạt động trên job nhắc hẹn.</li>
  <li><strong>Đặt tên Worker, tách việc nặng CPU (nếu có) &amp; đo bằng <code>QueueEvents</code>:</strong> Đặt <code>name</code> và gắn <code>worker.on('error')</code> trên mọi Worker; nếu đề tài của bạn có tác vụ nặng CPU (ảnh/PDF/xuất báo cáo), chạy nó qua Sandboxed Processor (<code>new URL(...)</code> + <code>useWorkerThreads: true</code>); thêm bộ theo dõi <code>QueueEvents</code> in số đếm vòng đời và kiểm <code>MEMORY USAGE ...:events</code> luôn gọn.</li>
  <li><strong>Tắt êm đúng thứ tự đã kiểm chứng:</strong> Chờ <code>await worker.close()</code> rút xong job đang chạy <em>trước khi</em> đóng <code>QueueEvents</code>, <code>Queue</code>, Redis và cơ sở dữ liệu, rồi chốt tài liệu thiết kế vào <code>docs/chapter-1-contracts.md</code>.</li>
</ol>

<h4>▶️ Ví dụ tối thiểu chạy được — tiếp nối đề tài mẫu “CourtSlot Notify” (Mốc 1)</h4>
<div class="note-ct">Tiếp nối đúng đề tài mẫu ngoài danh sách từ Mốc 0 (<strong>CourtSlot Notify</strong> — đặt sân cầu lông) để bạn nhìn rõ Mốc 1 nâng cấp trực tiếp từ Mốc 0 ra sao mà không lộ lời giải cho đề tài của chính bạn. Đoạn mã chạy THẬT trên macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6; output dán nguyên văn.</div>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-1-5-lab/03-moc-du-an-1-mau.mjs</span>
<span class="tok-comment">// VÍ DỤ TỐI THIỂU CHẠY THẬT cho 🛠 Mốc dự án 1 — Đề tài mẫu: "CourtSlot Notify" (Đặt sân cầu lông).</span>
<span class="tok-comment">// Tiếp nối trực tiếp Mốc 0 (chay/job-0-3-lab/03-moc-du-an-0-mau.mjs) bằng các kỹ thuật Chương 1:</span>
<span class="tok-comment">//   - Payload mỏng chỉ chứa ID + sizeLimit: 2048 + đọc sự thật mới nhất từ SQLite (đổi email &amp; huỷ sân)</span>
<span class="tok-comment">//   - Phân tầng ưu tiên dương tường minh (CONFIRM=1, REMINDER=3, DIGEST=10 — không dính bẫy priority: 0)</span>
<span class="tok-comment">//   - jobId nghiệp vụ + retention có trần + đổi lịch bằng changeDelay() &amp; huỷ bằng remove()</span>
<span class="tok-comment">//   - Theo dõi vòng đời qua QueueEvents + đặt tên Worker + tắt êm Worker trước SQLite/Redis</span>

import { DatabaseSync } from 'node:sqlite';
import Redis from 'ioredis';
import { Queue, Worker, QueueEvents } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const REDIS_PORT = 18646;
const PREFIX = 'courtslot-dev';
const QUEUE_NAME = 'court-notify';
const PRIORITY = { CONFIRM: 1, REMINDER: 3, DIGEST: 10 };

const guard = setTimeout(() =&gt; {
  console.error('[TIMEOUT] Script quá 14 giây — ép thoát');
  process.exit(1);
}, 14000);
guard.unref();

const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE bookings (
    booking_id TEXT PRIMARY KEY,
    court_name TEXT NOT NULL,
    member_email TEXT NOT NULL,
    status TEXT NOT NULL
  );
&#96;);
const addBooking = db.prepare('INSERT INTO bookings (booking_id, court_name, member_email, status) VALUES (?, ?, ?, ?)');
addBooking.run('CS-501', 'Sân 2', 'old-member@sandbox.local', 'CONFIRMED');
addBooking.run('CS-502', 'Sân 4', 'cancel-member@sandbox.local', 'CONFIRMED');

const r = await batRedisTam(REDIS_PORT, ['--maxmemory', '16mb', '--maxmemory-policy', 'noeviction']);
const redis = new Redis({ host: '127.0.0.1', port: REDIS_PORT });
const producerConn = { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: 2 };
const workerConn = { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: null };

let queue;
let worker;
let queueEvents;

try {
  const [, policy] = await redis.config('GET', 'maxmemory-policy');
  if (policy !== 'noeviction') throw new Error(&#96;Sai policy: &#36;{policy}&#96;);
  console.log(&#96;[MỐC 1 · COURTSLOT] Redis policy = &#36;{policy} | prefix = &#36;{PREFIX}&#96;);

  queue = new Queue(QUEUE_NAME, {
    connection: producerConn,
    prefix: PREFIX,
    defaultJobOptions: {
      sizeLimit: 2048,
      keepLogs: 5,
      removeOnComplete: { count: 100, age: 3600 },
      removeOnFail: { count: 200, age: 86400 },
    },
  });

  queueEvents = new QueueEvents(QUEUE_NAME, { connection: workerConn, prefix: PREFIX });
  const eventsSeen = { added: 0, delayed: 0, active: 0, completed: 0, duplicated: 0 };
  queueEvents.on('added', () =&gt; eventsSeen.added++);
  queueEvents.on('delayed', () =&gt; eventsSeen.delayed++);
  queueEvents.on('active', () =&gt; eventsSeen.active++);
  queueEvents.on('completed', () =&gt; eventsSeen.completed++);
  queueEvents.on('duplicated', () =&gt; eventsSeen.duplicated++);
  await queueEvents.waitUntilReady();
  await new Promise((res) =&gt; setTimeout(res, 40));

  <span class="tok-comment">// 1. Đẩy bản tin tổng hợp (ưu tiên thấp = 10) TRƯỚC, rồi đẩy xác nhận đặt sân (ưu tiên cao = 1) SAU</span>
  await queue.add(
    'daily-digest',
    { schemaVersion: 1, date: '2026-12-02' },
    { jobId: 'digest-2026-12-02', priority: PRIORITY.DIGEST }
  );
  await queue.add(
    'booking-confirmed',
    { schemaVersion: 1, bookingId: 'CS-501' },
    { jobId: 'confirm-CS-501', priority: PRIORITY.CONFIRM }
  );
  await queue.add(
    'booking-confirmed',
    { schemaVersion: 1, bookingId: 'CS-502' },
    { jobId: 'confirm-CS-502', priority: PRIORITY.CONFIRM }
  );
  <span class="tok-comment">// Đẩy 2 nhắc lịch trễ cho CS-501 và CS-502</span>
  await queue.add(
    'match-reminder',
    { schemaVersion: 1, bookingId: 'CS-501' },
    { jobId: 'remind-CS-501', delay: 2000, priority: PRIORITY.REMINDER }
  );
  await queue.add(
    'match-reminder',
    { schemaVersion: 1, bookingId: 'CS-502' },
    { jobId: 'remind-CS-502', delay: 2000, priority: PRIORITY.REMINDER }
  );

  <span class="tok-comment">// 2. Khách CS-501 đổi email + đổi giờ chơi; khách CS-502 huỷ sân</span>
  db.prepare('UPDATE bookings SET member_email = ? WHERE booking_id = ?').run('updated-501@sandbox.local', 'CS-501');
  db.prepare('UPDATE bookings SET status = ? WHERE booking_id = ?').run('CANCELLED', 'CS-502');
  await (await queue.getJob('remind-CS-501')).changeDelay(220);
  await (await queue.getJob('remind-CS-502')).remove();

  const orderRan = [];
  worker = new Worker(
    QUEUE_NAME,
    async (job) =&gt; {
      if (job.name === 'daily-digest') {
        orderRan.push(&#96;&#36;{job.id}(p=&#36;{job.priority})&#96;);
        await job.log('Gửi bản tin tổng hợp cuối ngày');
        await job.updateProgress(100);
        return { kind: 'digest', sent: true };
      }
      const row = db
        .prepare('SELECT booking_id, court_name, member_email, status FROM bookings WHERE booking_id = ?')
        .get(job.data.bookingId);
      if (!row || row.status === 'CANCELLED') {
        orderRan.push(&#96;&#36;{job.id}(p=&#36;{job.priority})-&gt;SKIPPED(&#36;{row?.status ?? 'MISSING'})&#96;);
        await job.log(&#96;Bỏ qua &#36;{job.id} vì trạng thái=&#36;{row?.status ?? 'MISSING'}&#96;);
        await job.updateProgress(100);
        return { bookingId: job.data.bookingId, skipped: true, reason: row?.status ?? 'MISSING' };
      }
      orderRan.push(&#96;&#36;{job.id}(p=&#36;{job.priority})-&gt;&#36;{row.member_email}&#96;);
      await job.log(&#96;Đã gửi &#36;{job.name} tới &#36;{row.member_email}&#96;);
      await job.updateProgress(100);
      return { bookingId: row.booking_id, deliveredTo: row.member_email };
    },
    { connection: workerConn, prefix: PREFIX, concurrency: 1, name: 'courtslot-worker-1' }
  );
  worker.on('error', (err) =&gt; console.error('[WORKER ERR]', err.message));
  await worker.waitUntilReady();

  while (orderRan.length &lt; 4) {
    await new Promise((res) =&gt; setTimeout(res, 25));
  }

  <span class="tok-comment">// 3. Thử bấm đúp xác nhận CS-501 -&gt; bị jobId chặn &amp; bắn sự kiện duplicated</span>
  await queue.add(
    'booking-confirmed',
    { schemaVersion: 1, bookingId: 'CS-501' },
    { jobId: 'confirm-CS-501', priority: PRIORITY.CONFIRM }
  );
  await new Promise((res) =&gt; setTimeout(res, 80));

  const confirmJob = await queue.getJob('confirm-CS-501');
  const state502 = await queue.getJobState('remind-CS-502');
  const eventsMem = (await redis.memory('USAGE', &#96;&#36;{PREFIX}:&#36;{QUEUE_NAME}:events&#96;, 'SAMPLES', '0')) ?? 0;

  console.log(&#96;[THỨ TỰ &amp; ĐỌC DB MỚI NHẤT] &#36;{orderRan.join(' | ')}&#96;);
  console.log(&#96;[KIỂM CHỨNG CHƯƠNG 1] processedBy=&#36;{confirmJob?.processedBy} | state(remind-CS-502)=&#36;{state502} | eventsMem=&#36;{(eventsMem / 1024).toFixed(1)} KB&#96;);
  console.log(&#96;[QUEUE EVENTS] &#36;{JSON.stringify(eventsSeen)}&#96;);
} finally {
  if (worker) await worker.close();
  if (queueEvents) await queueEvents.close();
  if (queue) await queue.close();
  await redis.quit();
  await r.tat();
  db.close();
  console.log('[MỐC 1 · COURTSLOT] Tắt êm đúng thứ tự Worker -&gt; QueueEvents -&gt; Queue -&gt; Redis -&gt; SQLite.');
}</code></pre>

<div class="out">[MỐC 1 · COURTSLOT] Redis policy = noeviction | prefix = courtslot-dev
[THỨ TỰ &amp; ĐỌC DB MỚI NHẤT] confirm-CS-501(p=1)-&gt;updated-501@sandbox.local | confirm-CS-502(p=1)-&gt;SKIPPED(CANCELLED) | digest-2026-12-02(p=10) | remind-CS-501(p=3)-&gt;updated-501@sandbox.local
[KIỂM CHỨNG CHƯƠNG 1] processedBy=courtslot-worker-1 | state(remind-CS-502)=unknown | eventsMem=4.7 KB
[QUEUE EVENTS] {"added":5,"delayed":3,"active":4,"completed":4,"duplicated":1}
[MỐC 1 · COURTSLOT] Tắt êm đúng thứ tự Worker -&gt; QueueEvents -&gt; Queue -&gt; Redis -&gt; SQLite.</div>

<p>Để ý một chi tiết thú vị trong output thật trên: <code>"delayed": 3</code> dù chỉ đẩy 2 job nhắc hẹn — vì gọi <code>changeDelay(220)</code> lên <code>remind-CS-501</code> sẽ phát thêm sự kiện <code>delayed</code> thứ ba lên Stream <code>:events</code> khi cập nhật mốc giờ mới! Đồng thời, đoạn nghỉ ngắn <code>40ms</code> sau <code>queueEvents.waitUntilReady()</code> đảm bảo lệnh đọc luồng <code>XREAD</code> đã sẵn sàng lắng nghe từ đuôi <code>$</code> trước khi đẩy job đầu tiên trong script chạy nhanh trên máy cục bộ.</p>

<p>Cấu trúc thư mục gợi ý sau khi nâng cấp xong Mốc 1 (sơ đồ minh hoạ — đổi đuôi sang <code>.ts</code> nếu bạn chạy TypeScript trực tiếp trên Node 22.18+ / 23.6+):</p>
<pre><code class="language-text">my-capstone-notify/
├── README.md
├── docs/
│   └── chapter-1-contracts.md      # Tầng ưu tiên, quy ước jobId, payload mỏng, thứ tự tắt êm
├── docker-compose.yml              # Dịch vụ redis-queue riêng (noeviction + AOF) từ Mốc 0
└── src/
    ├── db.mjs                      # Nguồn sự thật mới nhất (SQLite / Prisma)
    ├── shared/
    │   ├── connection.mjs          # Tách kết nối Producer vs Worker + chốt kiểm noeviction
    │   ├── priorities.mjs          # Hằng số PRIORITY dương tường minh (không priority: 0!)
    │   └── queues.mjs              # sizeLimit, keepLogs, KeepJobs có trần
    ├── processors/
    │   └── heavy-cpu.mjs           # Sandboxed Processor (useWorkerThreads: true) cho việc PDF/ảnh
    ├── producer.mjs                # Đẩy ID mỏng + dời lịch (changeDelay) + huỷ (remove)
    └── worker.mjs                  # Worker có tên, QueueEvents, tắt Worker trước khi đóng DB</code></pre>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Mốc 0</span><span class="lz-t">Dựng móng (Đã xong)</span><span class="lz-d">Redis <code>noeviction</code>, tách Producer/Worker, cô lập prefix, 2 job hộp cát chạy thông.</span></div>
  <div class="lz-step"><span class="lz-k">Mốc 1</span><span class="lz-t">Hợp đồng &amp; Worker (Hôm nay)</span><span class="lz-d">ID mỏng + <code>sizeLimit</code>, ưu tiên dương, <code>jobId</code> + <code>changeDelay</code>/<code>remove</code>, Sandboxed CPU, tắt êm đúng thứ tự.</span></div>
  <div class="lz-step"><span class="lz-k">Mốc 2–3</span><span class="lz-t">Lỗi &amp; Idempotency</span><span class="lz-d">Thử lại/backoff, hàng đợi thư chết (DLQ), cứu job treo, timeout và consumer chịu trùng.</span></div>
  <div class="lz-step"><span class="lz-k">Mốc 4–9 &amp; Ch. 10</span><span class="lz-t">Lịch, Outbox &amp; Vận hành</span><span class="lz-d">Job scheduler, luồng cha–con, giới hạn tần suất, Postgres outbox, so broker, Docker &amp; bảo vệ đồ án.</span></div>
</div>

<div class="callout ok">
  <p><strong>🎯 Đạt khi (Mốc 1):</strong></p>
  <ul>
    <li>Mọi lệnh <code>queue.add()</code> chỉ gửi ID mỏng có <code>sizeLimit</code>, và Worker chứng minh đọc DB mới nhất (email mới + bỏ qua bản ghi đã huỷ) trong khi <code>:events</code> luôn gọn.</li>
    <li>Hạng ưu tiên dương giúp việc gấp chạy trước việc thường, <code>jobId</code> cố định chặn được bấm đúp (<code>duplicated &gt;= 1</code>), và job nhắc hẹn trễ hỗ trợ đủ cả <code>changeDelay()</code> lẫn <code>remove()</code>.</li>
    <li>Mọi Worker đều đặt <code>name</code> và gắn <code>worker.on('error')</code>, việc nặng CPU (nếu có trong đề tài) chạy bằng Sandboxed Processor, và đoạn tắt êm luôn chờ <code>worker.close()</code> trước khi đóng DB/Redis.</li>
  </ul>
  <p><strong>📤 Đầu ra nộp Mốc 1:</strong> link repository + commit/tag <code>milestone-1</code> + tệp <code>docs/chapter-1-contracts.md</code> + log terminal chứng minh thứ tự ưu tiên, đọc DB mới nhất, <code>duplicated: 1</code>, <code>eventsMem</code> và tắt êm sạch.</p>
</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/job-1-5-lab/01-khoi-dau-hong.mjs</code> và ghi lại đủ 5 chỉ số <code>FAIL</code> (<code>127.3 KB</code> trên <code>:events</code>, Bulk chạy trước Express, <code>unknown</code> + in 2 lần, lag event loop <code>216 ms</code>, và lỗi <code>database is not open</code>).</li>
    <li>Tự sửa bài theo 5 yêu cầu và bảng chấm điểm — chỉ xem <code>chay/job-1-5-lab/02-watermark-processor.mjs</code> và chạy <code>node chay/job-1-5-lab/02-loi-giai-chuan.mjs</code> sau khi làm xong để đối chiếu 5/5 <code>PASS</code>.</li>
    <li>Chạy <code>node chay/job-1-5-lab/03-moc-du-an-1-mau.mjs</code> để quan sát bản nâng cấp Mốc 1 trên CourtSlot Notify (<code>confirm-CS-501(p=1)</code> chạy trước <code>digest-2026-12-02(p=10)</code>, nhận email mới nhất, bỏ qua đơn đã huỷ <code>confirm-CS-502</code> nhờ đọc DB mới nhất, xoá sạch <code>remind-CS-502</code> và bắn <code>duplicated: 1</code>).</li>
    <li>Nâng cấp kho mã dự án xuyên suốt của riêng bạn từ <code>milestone-0</code> lên <code>milestone-1</code> (thêm <code>docs/chapter-1-contracts.md</code>, ID mỏng + <code>sizeLimit</code>, bảng ưu tiên dương, <code>changeDelay()</code>/<code>remove()</code> và tắt êm đúng thứ tự), chạy kiểm chứng từ đầu tới cuối rồi gắn tag <code>milestone-1</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Bản UniPrint Hub bạn tự sửa in ra 5/5 <code>PASS</code> với <code>maxEventLoopLag &lt; 40ms</code> và tắt êm sạch, ĐỒNG THỜI kho dự án xuyên suốt của bạn có commit gắn tag <code>milestone-1</code> vượt qua đủ các tiêu chí Mốc 1.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Claim Check Pattern (mẫu gửi giữ hành lý)</span><span class="v">Lưu tệp/dữ liệu lớn ở kho đối tượng (như Cloudflare R2) và chỉ truyền một con trỏ nhẹ trong <code>job.data</code> hoặc <code>returnvalue</code>.</span></div>
  <div class="kv"><span class="k">Priority 0 Trap (bẫy ưu tiên 0)</span><span class="v">Bỏ trống <code>priority</code> khiến job vào <code>LIST :wait</code> (<code>priority: 0</code>), bị BullMQ bốc chạy trước cả job <code>priority: 1</code> trong <code>ZSET :prioritized</code>.</span></div>
  <div class="kv"><span class="k">KeepJobs (trần giữ lịch sử)</span><span class="v">Cấu hình <code>removeOnComplete</code>/<code>removeOnFail</code> bằng <code>{ count, age }</code> (<code>age</code> tính bằng giây) để chặn phình RAM mà vẫn giữ tra cứu trạng thái và chống trùng <code>jobId</code>.</span></div>
  <div class="kv"><span class="k">Sandboxed Processor (bộ xử lý hộp cát)</span><span class="v">Chạy tệp xử lý của Worker trong <code>worker_threads</code> hoặc <code>child_process</code> qua <code>ChildPool</code> để việc nặng CPU không làm đơ event loop chính.</span></div>
  <div class="kv"><span class="k">Event Loop Lag (độ trễ vòng lặp sự kiện)</span><span class="v">Khoảng chậm giữa lúc hẹn giờ lẽ ra phải chạy và lúc Node.js thực sự chạy nó — vọt cao là dấu hiệu mã đồng bộ đang chặn CPU.</span></div>
  <div class="kv"><span class="k">QueueEvents (bộ nghe sự kiện hàng đợi)</span><span class="v">Đối tượng BullMQ đọc Redis Stream <code>:events</code> xuyên tiến trình (<code>added</code>, <code>active</code>, <code>progress</code>, <code>completed</code>, <code>failed</code>, <code>duplicated</code>).</span></div>
  <div class="kv"><span class="k">Dynamic Delay Control (điều khiển job trễ động)</span><span class="v">Sửa hoặc xoá job trễ tại chỗ theo <code>jobId</code> cố định bằng <code>job.changeDelay()</code>, <code>job.promote()</code> hoặc <code>job.remove()</code> thay vì đẩy trùng.</span></div>
  <div class="kv"><span class="k">Ordered Graceful Shutdown (tắt êm đúng thứ tự)</span><span class="v">Chờ <code>worker.close()</code> rút xong job đang chạy khi DB và Redis còn mở, rồi mới lần lượt đóng <code>QueueEvents</code>, <code>Queue</code>, Redis và SQLite/PostgreSQL.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Bốn trụ cột Chương 1 khoá chặt vào nhau: payload chỉ chứa ID có <code>sizeLimit</code> cùng <code>returnvalue</code> gọn bảo vệ RAM Redis và chặn dữ liệu cũ; bảng <code>priority</code> dương tường minh ngăn đơn Bulk chen trước đơn Express.</li>
  <li>Trần giữ lịch sử <code>KeepJobs</code> (<code>count</code> và <code>age</code> tính bằng giây) là điểm cân bằng chuẩn giữa hai thái cực: rò RAM không đáy (<code>false</code>) và làm vỡ tra cứu trạng thái lẫn chống trùng <code>jobId</code> (<code>true</code>).</li>
  <li><code>jobId</code> nghiệp vụ hợp lệ (không thuần số nguyên, không chứa <code>:</code>) vừa chặn bấm đúp nguyên tử vừa giúp bạn dời lịch (<code>changeDelay</code>), đẩy chạy sớm (<code>promote</code>) hoặc huỷ nhắc hẹn (<code>remove</code>) sạch sẽ.</li>
  <li>Tách việc nặng CPU sang Sandboxed Processor (<code>new URL(...)</code> + <code>useWorkerThreads: true</code>) kéo độ trễ event loop luồng chính từ <code>216 ms</code> xuống còn <code>2 ms</code> trong phép đo thật.</li>
  <li>Luôn chờ <code>await worker.close()</code> rút hết job đang chạy <em>trước khi</em> đóng cơ sở dữ liệu hay Redis để deploy không bao giờ làm vỡ công việc dở dang.</li>
  <li>Sau khi gắn tag <strong>Milestone 1</strong>, hãy chốt trí nhớ bằng <a href="/courses/background-jobs/learn?lessonSlug=job-1-6-quiz">Bài 1.6 — Kiểm tra chương 1</a> rồi bước sang thử lại, backoff và hàng đợi thư chết ở <a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">Bài 2.1 — Thử lại và lùi dần</a>.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ (docs.bullmq.io)</span><span class="lc-sub">Tra cứu vòng đời Job, QueueEvents, Sandboxed Processors, hàng đợi ưu tiên, job trễ, KeepJobs và tắt êm Worker.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn BullMQ trên GitHub (taskforcesh/bullmq)</span><span class="lc-sub">Đọc thẳng fetchNextJob.lua, moveToFinished-14.lua, quy tắc kiểm tra jobId trong job.ts và cách Worker.close() vận hành.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis (redis.io/docs)</span><span class="lc-sub">Tham chiếu cấu trúc Streams (:events), Sorted Sets (:prioritized / :delayed), Lists (:wait) và lệnh soi RAM MEMORY USAGE.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Hậu sự cố cơ sở dữ liệu GitLab.com (31/01/2017)</span><span class="lc-sub">Báo cáo chính thức cho thấy việc nền hỏng âm thầm và email cảnh báo bị chặn có thể dẫn tới sự cố nghiêm trọng ra sao.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.6 — Chapter 1 quiz|||1.6 — Kiểm tra Chương 1",
      slug: "job-1-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 1: vòng đời job và khoá Redis, QueueEvents, Worker concurrency và Sandboxed Processor, tắt êm, payload mỏng và Claim Check, bẫy returnvalue ở Stream :events, bẫy priority: 0 cùng đổi lịch/huỷ job trễ (delay), KeepJobs và jobId.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.6 · Quiz</span>
<h2>Check whether BullMQ fundamentals really stuck before tackling retries and failures</h2>
<p class="lead">Eight realistic production scenarios covering everything in Chapter 1 — from the seven BullMQ job states, Redis keys, and cross-process <code>QueueEvents</code> to Worker concurrency, Sandboxed Processors, graceful shutdown, thin payloads with Claim Check, <code>returnvalue</code> leaks in <code>:events</code>, the <code>priority: 0</code> trap, <code>KeepJobs</code>, and custom <code>jobId</code> rules. Reason from how BullMQ 5 actually executes in Redis and Node.js rather than guessing from names.</p>

<div class="callout ok">
<p><strong>Target score: 7/8 (12 minutes).</strong> Questions follow the exact order of Chapter 1 lessons. The two production habits that prevent the nastiest bugs on a real VPS or during an internship code review are: (1) never mixing omitted <code>priority</code> (<code>0</code> in <code>LIST :wait</code>) with positive priorities (<code>ZSET :prioritized</code>) on the same queue, and (2) never treating <code>removeOnComplete: true</code> as a free RAM reset — it breaks <code>getJobState()</code> and post-completion <code>jobId</code> deduplication while still writing <code>returnvalue</code> into the <code>:events</code> Stream.</p>
</div>

<h3>Self-check before you start</h3>
<p>Spend 30 seconds scanning these six checkpoints. If any item feels shaky, revisit the linked lesson and skim its diagrams before starting the quiz:</p>
<ul>
  <li>I can trace all seven official BullMQ job states (<code>waiting</code>, <code>delayed</code>, <code>prioritized</code>, <code>waiting-children</code>, <code>active</code>, <code>completed</code>, <code>failed</code>) plus <code>paused</code> and <code>unknown</code>, explain what <code>queue.pause()</code> does to active jobs, and explain why <code>removeOnComplete: true</code> turns <code>getJobState()</code> into <code>unknown</code> from <a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">Lesson 1.1 (The life of a job)</a>.</li>
  <li>I know when to use cross-process <code>QueueEvents</code> (reading Redis Stream <code>:events</code>) instead of process-local <code>worker.on()</code>, why <code>waitUntilFinished()</code> fails for slow jobs behind HTTP proxies, and why production Redis inspection must use <code>SCAN</code> instead of <code>KEYS *</code> from <a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">Lesson 1.1</a>.</li>
  <li>I can explain why raising inline <code>concurrency</code> stalls synchronous CPU work and starves <code>LockManager</code> renewals, and when to reach for a Sandboxed Processor (<code>worker_threads</code> or <code>child_process</code>) or multiple OS Worker processes from <a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">Lesson 1.2 (Workers and concurrency)</a>.</li>
  <li>I can wire production graceful shutdown: JSON exec-form Docker <code>CMD</code> so <code>SIGTERM</code> reaches Node.js, guard against duplicate signals, and await <code>worker.close()</code> before closing database pools or Redis connections from <a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">Lesson 1.2</a> and <a href="/courses/background-jobs/learn?lessonSlug=job-1-5-lab">Lesson 1.5 (Lab &amp; Milestone 1)</a>.</li>
  <li>I can design thin ID-only payloads with Claim Check (Cloudflare R2 keys) to avoid stale data and <code>JSON.stringify</code> bloat on <code>Date</code>/<code>Buffer</code>, enforce UTF-8 <code>sizeLimit</code>, keep <code>returnvalue</code> tiny so <code>:events</code> does not leak RAM, and avoid returning circular objects from <a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">Lesson 1.3 (Job data and results)</a>.</li>
  <li>I can handle dynamic delays (<code>changeDelay</code>, <code>promote</code>, <code>remove</code>), avoid the <code>priority: 0</code> queue-jumping trap, configure <code>KeepJobs</code> (<code>age</code> in seconds, lazy eviction, Job &gt; Queue &gt; Worker precedence), and respect custom <code>jobId</code> bans and <code>removeOnFail: false</code> interactions from <a href="/courses/background-jobs/learn?lessonSlug=job-1-4-tuy-chon">Lesson 1.4 (Delays, priorities and job options)</a>.</li>
</ul>

<div class="pitfall co-tieu-de">
<p><strong>Trap — the two mistakes learners miss most often in this quiz.</strong> First, many developers assume omitting <code>priority</code> puts normal jobs behind <code>priority: 1</code> urgent jobs. In BullMQ 5, the opposite happens: jobs with default <code>priority: 0</code> sit in <code>LIST :wait</code>, and <code>fetchNextJob.lua</code> drains <code>LIST :wait</code> completely before pulling a single job from <code>ZSET :prioritized</code> (<code>priority</code> 1..2,097,151). Second, setting <code>removeOnComplete: true</code> both deletes the job Hash (losing <code>getJob()</code> and post-completion <code>jobId</code> deduplication) and skips writing <code>jobId</code> into <code>ZSET :completed</code> after removing it from <code>:active</code>; because <code>getJobState()</code> only checks the 8 state sets/lists (never reading the job Hash or the <code>:events</code> Stream), it returns <code>unknown</code> — yet <code>moveToFinished-14.lua</code> STILL appends <code>returnvalue</code> to the <code>:events</code> Stream. Meanwhile, <code>removeOnFail: false</code> keeps failed Hashes around so calling <code>queue.add()</code> again with the same <code>jobId</code> is silently deduplicated until you fetch the job and call <code>job.retry()</code> or <code>job.remove()</code>.</p>
</div>

<h3>Chapter 1 recap in one flow</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · 1.1</span><span class="lz-t">Map states &amp; events</span><span class="lz-d">Track jobs across Redis Lists, Sorted Sets, Hashes, locks, and cross-process QueueEvents over Stream :events.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · 1.2</span><span class="lz-t">Scale &amp; shut down Workers</span><span class="lz-d">Match concurrency to bottlenecks, isolate CPU work in Sandboxed Processors or OS processes, and await worker.close() before closing the DB.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · 1.3</span><span class="lz-t">Keep data &amp; results thin</span><span class="lz-d">Send IDs plus R2 Claim Check keys, cap sizeLimit, guard against JSON.stringify surprises, and return tiny serializable pointers.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · 1.4</span><span class="lz-t">Control timing &amp; retention</span><span class="lz-d">Manage delays dynamically, set explicit positive priorities, bound KeepJobs (age in seconds), and use valid business jobIds.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 · 1.5</span><span class="lz-t">Combine into Milestone 1</span><span class="lz-d">Verify all five defenses together in automated tests and ship Milestone 1 of your course project.</span></div>
</div>

<p>Once you hit at least 7/8 and review the explanation for every question that made you pause, move on to Chapter 2 starting with <a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">Lesson 2.1 — Retries and backoff</a> to learn how to handle transient failures cleanly without hammering downstream services.</p>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation</span><span class="lc-sub">Authoritative reference for job states, QueueEvents, Sandboxed Processors, job options (delay, priority, removeOnComplete, jobId), and graceful shutdown.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">BullMQ Source Repository (taskforcesh/bullmq)</span><span class="lc-sub">Inspect the actual Lua scripts (fetchNextJob.lua, moveToFinished-14.lua, getPriorityScore.lua) and TypeScript Worker/Job classes behind BullMQ 5.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Reference for Redis Lists, Sorted Sets, Hashes, Streams (XADD/XTRIM), MEMORY USAGE, and non-blocking SCAN key iteration.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.6 · Kiểm tra</span>
<h2>Kiểm tra xem nền tảng BullMQ Chương 1 đã thật sự chắc trước khi sang xử lý lỗi</h2>
<p class="lead">Tám câu hỏi tình huống sát thực tế tổng hợp toàn bộ Chương 1 — từ 7 trạng thái job, cấu trúc khoá Redis và <code>QueueEvents</code> xuyên tiến trình, tới <code>concurrency</code> (số việc chạy đồng thời), Sandboxed Processor (hàm xử lý tách hộp cát), tắt êm (graceful shutdown), payload (gói dữ liệu) mỏng kèm Claim Check (thẻ ký gửi dữ liệu), rò RAM ở Stream <code>:events</code>, bẫy <code>priority: 0</code>, chính sách dọn <code>KeepJobs</code> và quy tắc <code>jobId</code> tự đặt. Hãy suy luận từ cơ chế chạy thật của BullMQ 5 trong Redis và Node.js thay vì đoán theo tên gọi.</p>

<div class="callout ok">
<p><strong>Mục tiêu: đạt từ 7/8 câu (12 phút).</strong> Các câu hỏi đi đúng thứ tự bài trong Chương 1. Hai phản xạ thực chiến giúp bạn tránh những lỗi khó chịu nhất trên VPS lẫn khi bị review code lúc thực tập OJT là: (1) tuyệt đối không trộn job bỏ trống <code>priority</code> (mặc định <code>0</code> nằm ở <code>LIST :wait</code>) với job đặt ưu tiên dương (<code>ZSET :prioritized</code>) trên cùng một hàng đợi, và (2) không coi <code>removeOnComplete: true</code> là nút giải phóng RAM miễn phí — nó làm vỡ <code>getJobState()</code> lẫn chống trùng <code>jobId</code> sau khi xong trong khi vẫn ghi nguyên <code>returnvalue</code> (kết quả trả về) vào Stream <code>:events</code>.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<p>Dành 30 giây rà nhanh 6 mục dưới đây. Mục nào còn lờ mờ thì mở lại đúng bài xem sơ đồ trước khi bắt đầu tính giờ:</p>
<ul>
  <li>Tôi lần theo được đủ 7 trạng thái chính thức của một job BullMQ (<code>waiting</code>, <code>delayed</code>, <code>prioritized</code>, <code>waiting-children</code>, <code>active</code>, <code>completed</code>, <code>failed</code>) cộng <code>paused</code> và <code>unknown</code>, biết <code>queue.pause()</code> tác động gì lên job đang <code>active</code>, và hiểu vì sao <code>removeOnComplete: true</code> làm <code>getJobState()</code> trả về <code>unknown</code> từ <a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">Bài 1.1 (Vòng đời một job)</a>.</li>
  <li>Tôi phân biệt được khi nào dùng <code>QueueEvents</code> xuyên tiến trình (đọc Redis Stream <code>:events</code>) thay cho <code>worker.on()</code> nội bộ, vì sao cấm gọi <code>waitUntilFinished()</code> cho việc chậm sau proxy HTTP, và vì sao soi Redis production phải dùng <code>SCAN</code> thay vì <code>KEYS *</code> từ <a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">Bài 1.1</a>.</li>
  <li>Tôi giải thích được vì sao tăng <code>concurrency</code> trên hàm inline (chạy trực tiếp trên luồng chính) cho việc nặng CPU đồng bộ sẽ làm tắc event loop (vòng lặp sự kiện) lẫn chết nhịp gia hạn khoá của <code>LockManager</code>, và khi nào cần dùng Sandboxed Processor (<code>worker_threads</code> hoặc <code>child_process</code>) hay nhiều tiến trình OS Worker từ <a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">Bài 1.2 (Worker và số việc song song)</a>.</li>
  <li>Tôi dựng được quy trình tắt êm chuẩn production: dùng Docker <code>CMD</code> dạng mảng JSON (exec form — khởi chạy trực tiếp không qua shell) để <code>SIGTERM</code> (tín hiệu yêu cầu dừng êm) truyền tới Node.js, chặn nhận tín hiệu trùng, và chờ <code>await worker.close()</code> xong trước khi đóng pool CSDL hay kết nối Redis từ <a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">Bài 1.2</a> và <a href="/courses/background-jobs/learn?lessonSlug=job-1-5-lab">Bài 1.5 (Lab &amp; Mốc dự án 1)</a>.</li>
  <li>Tôi thiết kế được payload mỏng chỉ gửi ID kèm Claim Check (khoá đối tượng trên Cloudflare R2) để tránh stale data (dữ liệu cũ) và bẫy phình dữ liệu của <code>JSON.stringify</code> với <code>Date</code>/<code>Buffer</code>, chặn kích thước bằng <code>sizeLimit</code> theo byte UTF-8, giữ <code>returnvalue</code> thật gọn để không rò RAM qua <code>:events</code>, và không trả object tham chiếu vòng tròn từ <a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">Bài 1.3 (Dữ liệu và kết quả của job)</a>.</li>
  <li>Tôi thao tác được job trễ động (<code>changeDelay</code>, <code>promote</code>, <code>remove</code>), tránh bẫy <code>priority: 0</code> chen hàng, cấu hình đúng <code>KeepJobs</code> (<code>age</code> tính bằng giây, dọn lười — lazy eviction, thứ tự ưu tiên Job &gt; Queue &gt; Worker), và nắm chắc các luật cấm của <code>jobId</code> tự đặt cùng bẫy <code>removeOnFail: false</code> từ <a href="/courses/background-jobs/learn?lessonSlug=job-1-4-tuy-chon">Bài 1.4 (Trễ, ưu tiên và tuỳ chọn job)</a>.</li>
</ul>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy — hai câu dễ mất điểm nhất trong bài kiểm tra này.</strong> Thứ nhất, rất nhiều bạn tưởng bỏ trống <code>priority</code> thì việc thường sẽ xếp sau việc gấp <code>priority: 1</code>. Trong BullMQ 5, điều ngược lại xảy ra: job có mặc định <code>priority: 0</code> nằm trong <code>LIST :wait</code>, và kịch bản <code>fetchNextJob.lua</code> rút sạch <code>LIST :wait</code> trước khi chạm tới một job nào trong <code>ZSET :prioritized</code> (<code>priority</code> từ 1 tới 2.097.151). Thứ hai, đặt <code>removeOnComplete: true</code> vừa xoá ngay Hash job (mất <code>getJob()</code> và chốt chặn trùng <code>jobId</code> sau khi xong) vừa bỏ qua bước ghi <code>jobId</code> vào <code>ZSET :completed</code> sau khi gỡ khỏi <code>:active</code>; vì <code>getJobState()</code> chỉ tra 8 tập/danh sách trạng thái (không đọc Hash job hay Stream <code>:events</code>) nên trả về <code>unknown</code> — nhưng <code>moveToFinished-14.lua</code> VẪN ghi nguyên <code>returnvalue</code> vào Stream <code>:events</code>. Ngược lại, <code>removeOnFail: false</code> giữ nguyên Hash job lỗi nên mọi lệnh <code>queue.add()</code> lại cùng <code>jobId</code> đều bị chặn trùng âm thầm cho tới khi bạn lấy job hiện có và gọi <code>job.retry()</code> hoặc <code>job.remove()</code>.</p>
</div>

<h3>Ôn nhanh mạch Chương 1 trong một dòng chảy</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · 1.1</span><span class="lz-t">Nắm trạng thái &amp; sự kiện</span><span class="lz-d">Theo dõi job qua List, Sorted Set, Hash, khoá lock trong Redis và bắt sự kiện xuyên tiến trình bằng QueueEvents trên Stream :events.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · 1.2</span><span class="lz-t">Mở rộng &amp; tắt êm Worker</span><span class="lz-d">Chỉnh concurrency theo nút cổ chai, tách việc CPU sang Sandboxed Processor hoặc nhiều tiến trình OS, và chờ worker.close() trước khi đóng CSDL.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · 1.3</span><span class="lz-t">Giữ dữ liệu &amp; kết quả mỏng</span><span class="lz-d">Chỉ gửi ID kèm khoá Claim Check trên R2, siết sizeLimit, tránh bẫy JSON.stringify và chỉ trả về con trỏ gọn tuần tự hoá được.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · 1.4</span><span class="lz-t">Kiểm soát lịch, ưu tiên &amp; RAM</span><span class="lz-d">Đổi lịch trễ động, đặt priority dương tường minh, đặt trần KeepJobs (age tính bằng giây) và dùng jobId nghiệp vụ hợp lệ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 · 1.5</span><span class="lz-t">Hợp nhất vào Mốc dự án 1</span><span class="lz-d">Kiểm chứng đồng thời 5 lớp phòng thủ bằng bài test tự chấm và hoàn thiện Mốc 1 cho dự án xuyên suốt khoá.</span></div>
</div>

<p>Khi đã đạt tối thiểu 7/8 và đọc kỹ giải thích ở những câu còn phân vân, bạn đã sẵn sàng bước sang Chương 2 với <a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">Bài 2.1 — Thử lại và lùi dần</a> để học cách xử lý lỗi tạm thời gọn gàng mà không đánh sập dịch vụ đích.</p>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ (docs.bullmq.io)</span><span class="lc-sub">Tra cứu nhanh vòng đời job, QueueEvents, Sandboxed Processor, các tuỳ chọn delay, priority, removeOnComplete, jobId và tắt êm.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn chính thức BullMQ (taskforcesh/bullmq)</span><span class="lc-sub">Đọc trực tiếp các kịch bản Lua (fetchNextJob.lua, moveToFinished-14.lua, getPriorityScore.lua) và mã lớp Worker/Job của BullMQ 5.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis (redis.io)</span><span class="lc-sub">Tra cứu cấu trúc List, Sorted Set, Hash, Stream (XADD/XTRIM), lệnh MEMORY USAGE và cách quét khoá không chặn bằng SCAN.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "In LabFlow Notify, GET /api/bookings/status/:jobId calls await notifyQueue.getJobState(jobId). After a teammate adds { removeOnComplete: true } to save Redis RAM, finished jobs suddenly return 'unknown' and the UI shows 'Not found' even though the emails arrived. Separately, when ops runs await notifyQueue.pause() before a schema migration, what happens to a job already in active?|||Trong LabFlow Notify, route GET /api/bookings/status/:jobId gọi await notifyQueue.getJobState(jobId). Sau khi một thành viên thêm { removeOnComplete: true } để tiết kiệm RAM Redis, các job đã xong bất ngờ trả về 'unknown' khiến giao diện báo 'Không tìm thấy' dù email đã gửi thành công. Ở một tình huống khác, khi nhóm vận hành chạy await notifyQueue.pause() trước lúc chạy migration (cập nhật lược đồ) CSDL, chuyện gì xảy ra với job đang ở trạng thái active?",
            "options": [
              "getJobState() still returns 'completed' by reading the :events Stream, and queue.pause() immediately aborts every active job and moves its ID back into :paused.|||getJobState() vẫn trả về 'completed' nhờ đọc từ Stream :events, còn queue.pause() lập tức ngắt ngang mọi job đang active rồi đẩy ID của nó trở về :paused.",
              "removeOnComplete: true deletes the Hash (losing getJob() and jobId dedup) and skips ZSET :completed so getJobState() returns 'unknown'; queue.pause() stops picking new jobs without killing active ones.|||removeOnComplete: true vừa xoá Hash (mất getJob() và chặn trùng jobId) vừa bỏ qua ZSET :completed nên getJobState() trả 'unknown'; queue.pause() chỉ ngừng bốc job mới, không giết job đang active.",
              "getJobState() returns 'unknown' because Redis Lists expire completed IDs after 60 seconds, while queue.pause() deletes all waiting and delayed jobs inside Redis.|||getJobState() trả về 'unknown' vì Redis List tự xoá hết ID đã xong sau 60 giây, còn queue.pause() sẽ xoá sạch toàn bộ job đang waiting và delayed trong Redis.",
              "removeOnComplete: true moves the job Hash into a hidden :archived Sorted Set that getJobState() ignores, and queue.pause() disconnects every Worker until queue.resume() runs.|||removeOnComplete: true dời Hash job sang một Sorted Set ẩn tên :archived mà getJobState() bỏ qua, còn queue.pause() ngắt kết nối mọi Worker cho tới khi gọi queue.resume()."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: with removeOnComplete: true (maxCount == 0 in moveToFinished-14.lua), BullMQ removes the job ID from :active, skips ZADD into ZSET :completed, and deletes the job Hash via removeJobKeys (losing getJob() and post-completion jobId deduplication). Because getJobState() (getStateV2-8.lua) only checks the 8 state sets/lists (:completed, :failed, :delayed, :prioritized, :active, :wait, :paused, :waiting-children) and never reads the job Hash or the :events Stream, it returns 'unknown' (keep bounded history like { count, age } and store business status in PostgreSQL); meanwhile queue.pause() moves :wait to :paused and sets the paused flag in :meta so Workers stop pulling new jobs while letting in-flight active jobs finish (Lesson 1.1). The most tempting wrong option is A: getJobState() checks only those 8 state sets/lists — never the job Hash or :events Stream — and queue.pause() never kills active jobs.|||B đúng: khi đặt removeOnComplete: true (maxCount == 0 trong moveToFinished-14.lua), BullMQ gỡ ID khỏi :active, bỏ qua bước ZADD vào ZSET :completed và xoá Hash job qua removeJobKeys (làm mất getJob() lẫn chốt chặn trùng jobId sau khi xong). Do getJobState() (getStateV2-8.lua) chỉ kiểm tra 8 tập/danh sách trạng thái (:completed, :failed, :delayed, :prioritized, :active, :wait, :paused, :waiting-children) chứ không đọc Hash job hay Stream :events, nên nó trả về 'unknown' (cần đặt trần giữ lịch sử như { count, age } và lưu trạng thái nghiệp vụ trong PostgreSQL); còn queue.pause() đổi :wait thành :paused và bật cờ paused trong :meta để Worker ngừng bốc việc mới nhưng vẫn cho các job đang active chạy nốt (Bài 1.1). Phương án hấp dẫn nhất là A: getJobState() chỉ tra 8 tập/danh sách trạng thái chứ không đọc Hash job hay Stream :events, và queue.pause() không bao giờ giết job đang chạy."
          },
          {
            "question": "Your Express API and BullMQ Worker run in two separate Docker containers on your VPS. A teammate needs real-time job progress and completion updates inside Express to push over WebSocket, and also wants an admin endpoint to list keys in production Redis. Which approach is safe and actually works?|||Express API và BullMQ Worker của bạn chạy ở hai container Docker tách biệt trên VPS. Một thành viên cần nhận tiến độ và thông báo xong việc theo thời gian thực ngay trong Express để đẩy qua WebSocket, đồng thời muốn có route quản trị liệt kê khoá trong Redis production. Cách làm nào vừa chạy được vừa an toàn?",
            "options": [
              "Attach worker.on('completed', ...) inside the Express API container using the same queue name, and run redis-cli KEYS 'bull:notify:*' whenever the admin page loads.|||Gắn worker.on('completed', ...) ngay trong container Express API với cùng tên hàng đợi, và gọi lệnh redis-cli KEYS 'bull:notify:*' mỗi lần trang quản trị tải lên.",
              "Instantiate a brand-new new QueueEvents('notify') inside every incoming HTTP request, await job.waitUntilFinished(qe) for a 150-second export, and inspect keys with KEYS *.|||Khởi tạo một new QueueEvents('notify') mới trong từng HTTP request đến, gọi await job.waitUntilFinished(qe) cho tác vụ xuất 150 giây, và soi khoá bằng lệnh KEYS *.",
              "Poll queue.getJobState(id) inside Express in a tight while (true) loop every 5 ms with no delay, and run KEYS * because Redis executes single-threaded scans asynchronously.|||Gọi queue.getJobState(id) trong vòng lặp while (true) liên tục mỗi 5 ms ngay trong Express, và chạy KEYS * vì Redis đơn luồng tự xử lý quét khoá theo kiểu bất đồng bộ.",
              "Reuse one shared QueueEvents instance in Express (reading Redis Stream :events across processes), avoid waitUntilFinished() for slow HTTP tasks, and use SCAN instead of KEYS *.|||Dùng chung một đối tượng QueueEvents duy nhất trong Express (đọc Redis Stream :events xuyên tiến trình), tránh waitUntilFinished() cho việc chậm trên HTTP, và dùng SCAN thay KEYS *."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: worker.on() is a process-local EventEmitter and never fires in a separate Express container; QueueEvents subscribes to the Redis Stream :events across processes and must be shared as a singleton instead of created per request. Also avoid waitUntilFinished() on long jobs behind proxies like Cloudflare (~100–125s 524 timeout), and use incremental SCAN instead of blocking KEYS * on production Redis (Lesson 1.1). The most tempting wrong option is B: creating QueueEvents per request leaks blocking Redis connections, and blocking an HTTP request for 150s triggers proxy timeouts.|||D đúng: worker.on() chỉ là EventEmitter (bộ phát sự kiện cục bộ) trong đúng tiến trình chạy Worker nên không bao giờ nổ ở container Express riêng; muốn nghe xuyên tiến trình phải dùng chung một thực thể QueueEvents đọc Redis Stream :events thay vì tạo mới mỗi request. Đồng thời không dùng waitUntilFinished() cho việc chạy lâu sau proxy như Cloudflare (cắt lỗi 524 quanh ~100–125 giây) và phải dùng SCAN từng lô thay vì KEYS * làm treo Redis đơn luồng (Bài 1.1). Phương án hấp dẫn nhất là B: tạo QueueEvents trong từng request gây rò kết nối chặn tới Redis, còn giữ HTTP 150 giây sẽ dính timeout proxy."
          },
          {
            "question": "A single Node.js Worker process runs synchronous CPU-heavy watermarking on 200-page thesis PDFs (~3.5 seconds per file) with the default 30,000 ms lockDuration. When you raise concurrency from 1 to 12 on the inline processor function, throughput barely moves, monitorEventLoopDelay spikes into the seconds, and BullMQ logs 'Missing lock' / stalled-job warnings. Why does this happen, and what is the real fix?|||Một tiến trình Worker Node.js duy nhất chạy tác vụ đóng dấu chìm tệp PDF đồ án 200 trang nặng CPU đồng bộ (~3,5 giây mỗi tệp) với lockDuration mặc định 30.000 ms. Khi bạn tăng concurrency (số việc đồng thời) từ 1 lên 12 trên hàm xử lý inline (chạy trực tiếp trên luồng chính), thông lượng gần như đứng yên, monitorEventLoopDelay (độ trễ vòng lặp sự kiện) vọt lên hàng giây, và BullMQ in cảnh báo 'Missing lock' (mất khoá) / job treo. Vì sao và cách sửa đúng là gì?",
            "options": [
              "Synchronous CPU code blocks Node.js's single event loop (~42 s for 12 files > 30 s lockDuration), starving other slots and LockManager renewals; move it to a Sandboxed Processor (worker_threads/child_process) or multiple OS processes.|||Mã CPU đồng bộ chặn vòng lặp sự kiện đơn luồng của Node.js (~42 giây cho 12 tệp > 30 giây lockDuration), làm đói các slot (ô xử lý) khác và nhịp gia hạn LockManager; hãy dùng Sandboxed Processor (worker_threads/child_process) hoặc nhiều tiến trình OS.",
              "BullMQ hard-caps inline concurrency at 4 per queue regardless of the configured number; raise concurrency to 100 on the same inline function so AsyncFifoQueue spawns extra V8 threads automatically.|||BullMQ khoá cứng concurrency inline ở mức 4 cho mỗi hàng đợi bất kể bạn cấu hình bao nhiêu; hãy nâng concurrency lên 100 trên cùng hàm inline để AsyncFifoQueue tự mở thêm luồng V8.",
              "Setting concurrency: 12 opens 12 separate blockingConnection sockets that contend on BZPOPMIN; lower lockDuration from 30,000 ms to 1,000 ms so Redis renews locks more aggressively between PDFs.|||Đặt concurrency: 12 làm mở 12 kết nối blockingConnection tranh nhau lệnh BZPOPMIN; hãy hạ lockDuration từ 30.000 ms xuống 1.000 ms để Redis gia hạn khoá nhanh hơn giữa các tệp PDF.",
              "Missing lock warnings only appear when Redis approaches its maxmemory ceiling; raising Redis RAM while keeping the same inline CPU processor at concurrency: 12 eliminates both event-loop lag and stalled jobs.|||Cảnh báo Missing lock chỉ xuất hiện khi Redis chạm maxmemory (trần bộ nhớ tối đa); chỉ cần tăng RAM cho Redis mà giữ nguyên hàm CPU inline ở concurrency: 12 là hết cả nghẽn event loop lẫn job treo."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: raising concurrency only speeds up I/O-bound work (up to the narrowest downstream bottleneck like DB/SMTP pool); synchronous CPU code runs on the single main JS thread, so 12 queued PDFs at ~3.5 s each block the event loop for ~42 s — exceeding the default 30,000 ms lockDuration and preventing LockManager from sending lock renewals in time. Moving CPU work to a Sandboxed Processor (ChildPool reusing worker_threads or child_process — measured around ~2 ms main event-loop lag in the Lesson 1.2 / Lab 1 demo on the authoring machine) or running multiple OS Worker processes fixes both throughput and lock renewals (Lessons 1.2 and 1.5). The most tempting wrong option is C: each Worker uses only 2 Redis connections regardless of concurrency, and shrinking lockDuration makes locks expire even sooner.|||A đúng: tăng concurrency chỉ tăng tốc việc nặng I/O (tới đúng nút cổ chai hẹp nhất như pool DB/SMTP); mã CPU đồng bộ chiếm trọn luồng JS chính duy nhất nên 12 tệp PDF × ~3,5 giây ≈ 42 giây sẽ chặn event loop vượt quá lockDuration mặc định 30.000 ms, khiến LockManager không kịp gia hạn khoá. Chuyển việc nặng CPU sang Sandboxed Processor (ChildPool — bể tiến trình/luồng con tái sử dụng worker_threads hoặc child_process, đạt độ trễ event loop chính chỉ quanh ~2 ms theo số đo demo Bài 1.2 / Lab 1 trên máy soạn) hoặc chạy nhiều tiến trình OS Worker giải quyết triệt để cả tốc độ lẫn gia hạn khoá (Bài 1.2 và 1.5). Phương án hấp dẫn nhất là C: mỗi Worker chỉ dùng 2 kết nối Redis bất kể concurrency là bao nhiêu, còn hạ lockDuration chỉ khiến khoá càng nhanh hết hạn hơn."
          },
          {
            "question": "Review this Dockerfile line and Worker shutdown handler on your VPS: Dockerfile has CMD node dist/worker.js and worker.ts has process.on('SIGTERM', async () => { await db.close(); await worker.close(); process.exit(0); });. During a deploy while a 4-second job is active, the job crashes with 'database is not open' or Docker waits 10 seconds and force-kills the container. What are the two bugs?|||Hãy rà soát dòng Dockerfile và đoạn xử lý tắt Worker trên VPS sau: Dockerfile viết CMD node dist/worker.js và worker.ts viết process.on('SIGTERM', async () => { await db.close(); await worker.close(); process.exit(0); });. Khi deploy trong lúc một job 4 giây đang active, job nổ lỗi 'database is not open' hoặc Docker chờ 10 giây rồi giết cưỡng bức container. Hai lỗi nằm ở đâu?",
            "options": [
              "You must pass force=true via worker.close(true) so active jobs abort immediately during deploys, and SIGTERM is ignored by Node.js unless queue.pause() is called beforehand.|||Bạn phải truyền force=true qua worker.close(true) để huỷ ngang job đang chạy khi deploy, và Node.js bỏ qua SIGTERM (tín hiệu yêu cầu dừng êm) trừ khi gọi trước queue.pause() trên hàng đợi.",
              "Node.js executes process.exit(0) synchronously before the first await inside an async signal handler, and Docker only delivers SIGTERM when containers run in host network mode.|||Node.js chạy process.exit(0) đồng bộ trước lệnh await đầu tiên trong hàm xử lý tín hiệu async, và Docker chỉ gửi SIGTERM khi container chạy ở chế độ mạng host.",
              "Shell-form CMD wraps Node in /bin/sh which can swallow SIGTERM (use exec form CMD [\"node\", \"dist/worker.js\"]), and db.close() runs before await worker.close(), breaking in-flight jobs.|||CMD dạng shell bọc Node trong /bin/sh nên dễ nuốt mất SIGTERM (phải dùng dạng mảng exec — khởi chạy trực tiếp không qua shell — CMD [\"node\", \"dist/worker.js\"]), và db.close() chạy trước await worker.close() làm sập job đang dở.",
              "db.close() must always run first so open database transactions flush cleanly before Redis disconnects, and the real bug is listening for SIGTERM instead of catching SIGKILL in process.on().|||db.close() luôn phải chạy trước để ghi nốt các giao dịch CSDL trước khi ngắt Redis, còn lỗi thật là lắng nghe SIGTERM thay vì bắt tín hiệu SIGKILL trong process.on()."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: shell-form CMD spawns /bin/sh -c, which on many Linux images does not forward SIGTERM to child Node processes — always use JSON exec form CMD [\"node\", \"dist/worker.js\"] (or init: true). Inside the handler, always await worker.close() FIRST (with a duplicate-signal guard) so active jobs finish and send their completion ack to Redis, and ONLY THEN close database pools and Redis connections (Lessons 1.2 and 1.5). The most tempting wrong option is D: closing the DB while jobs are still active causes 'database is not open' errors, and SIGKILL cannot be caught by any user-space process.|||C đúng: CMD dạng shell sinh ra /bin/sh -c nên trên nhiều ảnh nền Linux không chuyển tiếp SIGTERM xuống tiến trình con Node — bắt buộc dùng dạng mảng JSON exec CMD [\"node\", \"dist/worker.js\"] (hoặc init: true). Trong hàm tắt êm, luôn phải chờ await worker.close() TRƯỚC (kèm cờ chống tín hiệu trùng) để job đang chạy hoàn tất và gửi xác nhận về Redis, SAU ĐÓ mới đóng pool CSDL và kết nối Redis (Bài 1.2 và 1.5). Phương án hấp dẫn nhất là D: đóng CSDL khi job còn chạy dở gây ngay lỗi 'database is not open', và SIGKILL là tín hiệu hệ điều hành cưỡng bức không tiến trình nào bắt được."
          },
          {
            "question": "When a student books a lab room, Express enqueues a delayed job with the full object: { bookingId, email, status: 'CONFIRMED', createdAt: new Date(), rawPhoto: Buffer.from(...) }. Ten minutes later the student updates their email and cancels the booking. When the Worker runs, what goes wrong — and how should job.data be redesigned?|||Khi sinh viên đặt phòng lab, Express đẩy một job trễ chứa cả object đầy đủ: { bookingId, email, status: 'CONFIRMED', createdAt: new Date(), rawPhoto: Buffer.from(...) }. Mười phút sau sinh viên đổi địa chỉ email và huỷ lịch đặt. Khi Worker chạy tới lượt, điều gì bị hỏng — và job.data nên thiết kế lại thế nào?",
            "options": [
              "BullMQ automatically refreshes job.data from PostgreSQL right before running the Worker, so only rawPhoto fails because Redis rejects any Buffer field larger than 4 KB.|||BullMQ tự động đồng bộ lại job.data từ PostgreSQL ngay trước khi gọi Worker, nên chỉ có rawPhoto bị lỗi vì Redis từ chối mọi trường Buffer vượt quá 4 KB.",
              "The Worker uses stale email/status (emailing a cancelled booking), Date becomes a string and Buffer bloats ~3x in JSON; send only { bookingId } plus an R2 object key (Claim Check) and load fresh DB state.|||Worker xử lý trên email/status cũ (gửi mail cho đơn đã huỷ), Date biến thành chuỗi và Buffer phình ~3 lần qua JSON; chỉ gửi { bookingId } kèm khoá tệp R2 (Claim Check) rồi đọc CSDL mới nhất.",
              "BullMQ 5 natively preserves Date and Buffer prototypes through JSON serialization, so only stale status matters; fix it by calling job.updateData() from Express with sizeLimit guarding the update.|||BullMQ 5 tự bảo toàn kiểu Date và Buffer qua bước tuần tự hoá JSON, nên chỉ có trạng thái cũ là vấn đề; hãy sửa bằng cách gọi job.updateData() từ Express có sizeLimit chặn trần.",
              "Putting full user records and raw photos in Redis is best practice so Workers never query PostgreSQL; simply enable removeOnComplete: true and raise sizeLimit to 10 MB to prevent stale emails.|||Nhét đủ bản ghi người dùng và ảnh thô vào Redis là chuẩn tối ưu để Worker không cần hỏi PostgreSQL; chỉ cần bật removeOnComplete: true và nâng sizeLimit lên 10 MB là hết gửi nhầm email cũ."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: fat payloads go stale while waiting in Redis (sending to the old email for a cancelled booking) and waste Redis RAM under noeviction; moreover JSON.stringify converts Date to an ISO string and expands a Buffer into a JSON byte array ~3x larger (measured 3.01x in Lesson 1.3). Use thin ID payloads plus the Claim Check pattern (store files in R2 and pass the key), enforce UTF-8 sizeLimit, and query current DB truth in the Worker (Lesson 1.3). The most tempting wrong option is C: BullMQ uses plain JSON.stringify/JSON.parse (losing Date/Buffer types) AND job.updateData() bypasses sizeLimit in BullMQ 5.81.6.|||B đúng: payload dày bị cũ (stale data) trong lúc chờ trên Redis (gửi về email cũ cho đơn đã huỷ) và đốt RAM Redis dưới chính sách noeviction (không tự xoá khoá khi đầy RAM); hơn nữa JSON.stringify biến Date thành chuỗi ISO và làm Buffer phình ~3 lần thành mảng số JSON (đo thật 3,01 lần ở Bài 1.3). Hãy gửi payload mỏng chỉ chứa ID kèm mẫu Claim Check (lưu tệp trên R2 rồi truyền khoá tệp), siết sizeLimit theo byte UTF-8 và đọc sự thật mới nhất từ CSDL trong Worker (Bài 1.3). Phương án hấp dẫn nhất là C: BullMQ dùng JSON.stringify/JSON.parse thuần (mất kiểu Date/Buffer) VÀ hàm job.updateData() bỏ qua kiểm tra sizeLimit trong BullMQ 5.81.6."
          },
          {
            "question": "A receipt Worker runs with removeOnComplete: true and returns { ok: true, renderedHtml: fiftyKbString } (~50 KB) — and on one code path accidentally returns a raw HTTP client response containing circular references. Why does Redis RAM still grow quickly even though queue.getJob(id) returns undefined, and what happens to the job with the circular return value?|||Một Worker tạo biên lai chạy với removeOnComplete: true và trả về { ok: true, renderedHtml: fiftyKbString } (~50 KB) — đồng thời ở một nhánh mã lại vô tình trả về nguyên đối tượng phản hồi HTTP có tham chiếu vòng tròn (circular reference). Vì sao RAM Redis vẫn tăng nhanh dù queue.getJob(id) trả về undefined, và chuyện gì xảy ra với job trả về đối tượng vòng tròn đó?",
            "options": [
              "moveToFinished still XADDs returnvalue into Stream :events (~10,000 entries); a circular returnvalue throws in moveToCompleted() and enters the failure path (retries if attempts > 1, else failed).|||moveToFinished vẫn XADD (ghi thêm mục vào Stream) returnvalue vào Stream :events (~10.000 mục); returnvalue vòng tròn ném lỗi ở moveToCompleted(), vào nhánh thất bại (chạy lại nếu attempts > 1, không thì failed).",
              "removeOnComplete: true defers deleting completed Job Hashes for 24 hours by default, while BullMQ silently replaces any circular returnvalue with null so the job still completes normally without retrying.|||removeOnComplete: true mặc định hoãn xoá Hash job hoàn tất suốt 24 giờ, còn BullMQ âm thầm thay mọi returnvalue vòng tròn bằng null nên job vẫn hoàn tất bình thường mà không kích hoạt retry.",
              "When removeOnComplete: true is enabled, returnvalue stays only in Node.js V8 heap and never enters Redis; the RAM growth comes strictly from job.log() ignoring the keepLogs cap.|||Khi bật removeOnComplete: true, returnvalue chỉ nằm trên heap V8 (vùng nhớ heap của V8 trong Node.js) chứ không hề ghi lên Redis; mức tăng RAM hoàn toàn đến từ việc job.log() bỏ qua giới hạn keepLogs.",
              "Calling queue.trimEvents(0) once at boot permanently turns off the :events Stream in BullMQ 5, and circular return values are serialized safely via Node.js structuredClone before Redis writes.|||Gọi queue.trimEvents(0) một lần lúc khởi động sẽ tắt vĩnh viễn Stream :events trong BullMQ 5, còn giá trị trả về vòng tròn được tuần tự hoá an toàn bằng structuredClone của Node.js trước khi ghi lên Redis."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: verified directly in moveToFinished-14.lua and Lesson 1.3 Demo 3, removeOnComplete: true deletes the Job Hash (so getJob() returns undefined) yet STILL unconditionally writes returnvalue into the :events Stream (which uses approximate MAXLEN ~ 10,000 trimming), leaking hundreds of MB if you return large HTML/JSON blobs; always store heavy output in PostgreSQL/R2 and return only a tiny pointer. Worse, moveToCompleted() runs JSON.stringify(returnValue), so a circular object throws AFTER your side effects succeeded and enters handleFailed() / moveToFailed(): if attempts > 1 with attempts remaining, BullMQ moves the job back to delayed (with backoff) or waiting/prioritized to re-run the already-finished work instead of entering failed yet, and moves it to failed immediately at the default attempts: 1 (or once all attempts are exhausted). The most tempting wrong option is B: BullMQ neither delays removeOnComplete: true deletion by 24 hours nor swallows circular JSON errors.|||A đúng: đã kiểm chứng trực tiếp trong moveToFinished-14.lua và Demo 3 Bài 1.3, removeOnComplete: true xoá Hash job (nên getJob() trả về undefined) nhưng VẪN vô điều kiện ghi nguyên returnvalue vào Stream :events (cắt gần đúng MAXLEN ~ 10.000 mục), gây rò hàng trăm MB RAM nếu trả về chuỗi HTML/JSON lớn; hãy lưu kết quả nặng vào PostgreSQL/R2 và chỉ trả con trỏ nhỏ. Tệ hơn, moveToCompleted() chạy JSON.stringify(returnValue), nên object vòng tròn sẽ ném lỗi SAU KHI tác dụng phụ đã làm xong và rơi vào nhánh xử lý thất bại handleFailed() / moveToFailed(): nếu attempts > 1 và còn lượt thử thì BullMQ đưa job về delayed (khi có backoff) hoặc waiting/prioritized để chạy lại ngay việc đã xong chứ chưa vào ZSET :failed, và chỉ đẩy job vào failed ngay ở mặc định attempts: 1 (hoặc sau khi cạn sạch lượt thử). Phương án hấp dẫn nhất là B: BullMQ không hoãn xoá 24 giờ khi đặt removeOnComplete: true và cũng không nuốt lỗi JSON vòng tròn."
          },
          {
            "question": "In UniPrint Hub, 5 Express print orders are enqueued on 'print-orders' with { priority: 1 } while 500 Bulk orders are enqueued WITHOUT a priority option (defaulting to 0). Separately, when a student postpones or cancels their pickup slot, the API needs to reschedule or cancel a delayed 'pickup-reminder' job previously added with a fixed jobId ('pickup-reminder-ORD-42'). Which print orders run FIRST, and how should the API update or cancel the delayed reminder?|||Trong UniPrint Hub, 5 đơn in hoả tốc Express được đẩy vào hàng đợi 'print-orders' với { priority: 1 }, còn 500 đơn thường Bulk được đẩy KHÔNG truyền tuỳ chọn priority (mặc định là 0). Ở một luồng khác, khi sinh viên dời giờ hẹn hoặc huỷ lịch lấy tài liệu, API cần đổi lịch hoặc huỷ một job delayed (trễ) tên 'pickup-reminder' đã đẩy trước đó với jobId cố định ('pickup-reminder-ORD-42'). Nhóm đơn in nào chạy TRƯỚC, và API phải đổi lịch hay huỷ lời nhắc trễ đó thế nào?",
            "options": [
              "The 5 Express orders (priority: 1) always run first because omitted priority defaults to 2,097,151 at the tail of ZSET :prioritized; to reschedule the reminder, call queue.add() again with the new delay so BullMQ replaces the old timer.|||5 đơn Express (priority: 1) luôn chạy trước vì bỏ trống priority sẽ tự gán 2.097.151 ở cuối ZSET :prioritized; để đổi lịch nhắc, chỉ cần gọi lại queue.add() với delay mới để BullMQ tự ghi đè lịch cũ.",
              "Express and Bulk orders alternate 1-to-1 between LIST :wait and ZSET :prioritized; to reschedule or cancel the delayed reminder, call job.changeDelay(extraMs) to add onto the remaining delay or queue.pause() to remove that single job.|||Đơn Express và đơn Bulk chạy xen kẽ 1-đổi-1 giữa LIST :wait và ZSET :prioritized; để đổi lịch hoặc huỷ lời nhắc trễ, gọi job.changeDelay(extraMs) để cộng dồn vào delay còn lại hoặc gọi queue.pause() để xoá riêng job đó.",
              "Both groups enter ZSET :prioritized and passing { priority: 1, lifo: true } to queue.add() lets Express jump ahead of all 500 Bulk orders; to cancel a delayed reminder, call queue.add() again with { delay: 0 } and a fresh jobId.|||Cả hai nhóm cùng vào ZSET :prioritized và truyền { priority: 1, lifo: true } (vào sau ra trước) vào queue.add() sẽ giúp Express vượt lên trước cả 500 đơn Bulk; để huỷ lời nhắc trễ, gọi thêm queue.add() với { delay: 0 } và jobId mới.",
              "All 500 Bulk orders run FIRST because priority: 0 enters LIST :wait (drained before ZSET :prioritized); for the reminder, fetch the fixed jobId via queue.getJob() and call job.changeDelay(msFromNow) or job.remove().|||Cả 500 đơn Bulk chạy TRƯỚC vì priority: 0 vào LIST :wait (bị rút cạn trước ZSET :prioritized); còn lời nhắc trễ thì lấy theo jobId cố định qua queue.getJob() rồi gọi job.changeDelay(msFromNow) hoặc job.remove()."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: verified in fetchNextJob.lua, Lesson 1.4 Demos 1–2, and Lab 1, BullMQ puts priority: 0 (omitted) jobs into LIST :wait and positive-priority jobs (1..2,097,151) into ZSET :prioritized, and Workers ALWAYS drain LIST :wait before touching ZSET :prioritized — assign an explicit positive priority to every job (e.g., Express=1, Bulk=10) or split queues. Also note lifo: true passed to queue.add() is ignored when priority > 0 (though job.changePriority({ priority: 1, lifo: true }) honors it inside ZSET :prioritized), and even at the head of ZSET :prioritized a positive-priority job NEVER jumps ahead of LIST :wait. For the delayed 'pickup-reminder', look up the deterministic jobId with queue.getJob('pickup-reminder-ORD-42') and call job.changeDelay(msFromNow) (recalculating from Date.now(), not adding onto the old delay) or job.remove() (or job.promote() to run now) — calling queue.add(..., { delay }) a second time either duplicates reminders (new ID) or gets deduplicated without updating the schedule (same ID). The most tempting wrong option is A: intuition assumes omitted priority means low priority and re-adding overwrites a delayed job.|||D đúng: đã kiểm chứng trong fetchNextJob.lua, Demo 1–2 Bài 1.4 và Lab 1, BullMQ đưa job priority: 0 (bỏ trống) vào LIST :wait còn job ưu tiên dương (1..2.097.151) vào ZSET :prioritized, và Worker LUÔN rút sạch LIST :wait trước khi chạm tới ZSET :prioritized — hãy gán số ưu tiên dương tường minh cho mọi job (vd Express=1, Bulk=10) hoặc tách hàng đợi riêng. Lưu ý thêm là lifo: true (vào sau ra trước) truyền vào queue.add() bị bỏ qua khi priority > 0 (dù job.changePriority({ priority: 1, lifo: true }) vẫn tôn trọng trong ZSET :prioritized), và ngay cả khi đứng đầu ZSET :prioritized thì job ưu tiên dương vẫn không bao giờ vượt trước LIST :wait. Với lời nhắc trễ 'pickup-reminder', hãy lấy job theo jobId cố định qua queue.getJob('pickup-reminder-ORD-42') rồi gọi job.changeDelay(msFromNow) (tính từ Date.now(), thay thế delay cũ chứ không cộng dồn) hoặc job.remove() (hoặc job.promote() để chạy ngay) — gọi queue.add(..., { delay }) lần hai sẽ nhân đôi lịch nhắc (nếu ID mới) hoặc bị chặn trùng mà không đổi giờ (nếu cùng ID). Phương án hấp dẫn nhất là A: trực giác hay tưởng bỏ trống priority nghĩa là ưu tiên thấp và gọi lại queue.add() sẽ ghi đè job trễ cũ."
          },
          {
            "question": "You set defaultJobOptions: { removeOnComplete: { age: 3600, count: 1000 }, removeOnFail: false } and enqueue a job with jobId: 'confirm-BK-303'. Later, 'confirm-BK-303' exhausts all attempts and lands in failed. After fixing the bug, your API calls queue.add('confirm', data, { jobId: 'confirm-BK-303' }) again — yet nothing runs. Meanwhile, in a test with { age: 1 }, three completed jobs are still present after 2 idle seconds. What explains BOTH behaviors?|||Bạn đặt defaultJobOptions: { removeOnComplete: { age: 3600, count: 1000 }, removeOnFail: false } và đẩy một job với jobId: 'confirm-BK-303'. Sau đó 'confirm-BK-303' cạn lượt thử và rơi vào failed. Sửa xong lỗi, API gọi lại queue.add('confirm', data, { jobId: 'confirm-BK-303' }) — nhưng không có gì chạy cả. Cùng lúc đó, trong bài test đặt { age: 1 }, có 3 job hoàn tất vẫn còn nguyên sau 2 giây im ắng. Điều gì giải thích ĐÚNG cả hai hiện tượng?",
            "options": [
              "KeepJobs.age is measured in milliseconds (so 3600 equals 3.6 seconds), and 'confirm-BK-303' is rejected at enqueue time because BullMQ 5 only allows pure numeric integer strings for custom jobId.|||KeepJobs.age tính bằng mili-giây (nên 3600 chỉ là 3,6 giây), và 'confirm-BK-303' bị từ chối ngay lúc đẩy vì BullMQ 5 chỉ cho phép chuỗi thuần số nguyên làm jobId tự đặt.",
              "removeOnFail: false schedules an automatic background retry every 60 seconds, and Redis EXPIRE cleans up aged completed jobs only once per minute during AOF file compaction.|||removeOnFail: false tự động lên lịch thử lại ngầm mỗi 60 giây, còn lệnh EXPIRE của Redis chỉ dọn các job hoàn tất quá tuổi một lần mỗi phút trong lúc nén tệp AOF (nhật ký ghi nối thêm).",
              "removeOnFail: false keeps the failed Hash so re-adding that jobId is deduplicated until you call job.retry() or job.remove(); KeepJobs.age (seconds) uses lazy eviction when another job finishes.|||removeOnFail: false giữ Hash lỗi nên queue.add() cùng jobId bị chặn trùng tới khi gọi job.retry() hoặc job.remove(); KeepJobs.age (giây) dọn lười khi có job khác hoàn tất.",
              "WorkerOptions.removeOnComplete always overrides job.opts.removeOnComplete, so setting { count: 100 } on the Worker automatically purges the failed 'confirm-BK-303' Hash and lets queue.add() run immediately.|||WorkerOptions.removeOnComplete luôn ghi đè job.opts.removeOnComplete, nên đặt { count: 100 } trên Worker sẽ tự động xoá Hash lỗi 'confirm-BK-303' và cho queue.add() chạy lại ngay lập tức."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: verified in Lesson 1.4 Demo 3 and BullMQ's Job.create() / handleDuplicatedJob.lua, custom jobId deduplication checks whether the Job Hash key still exists in Redis (EXISTS jobIdKey == 1) — since removeOnFail: false keeps the old failed Hash in Redis, calling queue.add() with 'confirm-BK-303' leaves that failed Hash untouched, emits 'duplicated', and returns a newly created in-memory Job instance carrying that jobId without overwriting or re-queueing it; fetch the existing job via queue.getJob('confirm-BK-303') and call job.retry() or job.remove() first. Likewise, KeepJobs.age is in SECONDS (unlike delay in ms) and uses lazy eviction when a subsequent job of the same outcome completes (no Redis EXPIRE or background timer). The most tempting wrong option is A (and D): BullMQ 5 actually FORBIDS purely numeric integer strings and colons in custom jobId, KeepJobs.age is in seconds not ms, and precedence is Job > Queue defaultJobOptions > WorkerOptions.|||C đúng: đã kiểm chứng ở Demo 3 Bài 1.4 và mã Job.create() / handleDuplicatedJob.lua, chống trùng bằng jobId tự đặt chỉ kiểm tra khoá Hash của job có còn tồn tại trong Redis hay không (EXISTS jobIdKey == 1) — vì removeOnFail: false giữ nguyên Hash lỗi cũ trong Redis nên gọi queue.add() với 'confirm-BK-303' sẽ giữ nguyên Hash lỗi cũ, phát sự kiện 'duplicated' (bị trùng) và trả về đối tượng Job mang jobId đó mà không ghi đè hay xếp hàng chạy lại; bạn phải lấy job hiện có qua queue.getJob('confirm-BK-303') rồi gọi job.retry() hoặc job.remove(). Tương tự, KeepJobs.age tính bằng GIÂY (khác với delay tính bằng mili-giây) và dọn theo kiểu lười (lazy eviction) khi có job cùng loại kế tiếp kết thúc (không dùng Redis EXPIRE hay timer nền). Phương án hấp dẫn nhất là A (và D): BullMQ 5 thực tế CẤM chuỗi thuần số nguyên và dấu ':' trong jobId tự đặt, KeepJobs.age tính bằng giây chứ không phải ms, và thứ tự ưu tiên là Job > Queue defaultJobOptions > WorkerOptions."
          }
        ]
      },
    },
  ],
};
