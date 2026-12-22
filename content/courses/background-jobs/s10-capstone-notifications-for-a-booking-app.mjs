/**
 * background-jobs — Chapter 10 — Capstone: notifications for a booking app / Chương 10 — Dự án cuối khoá: thông báo cho app đặt lịch
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-background-jobs/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-07T03:56. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 10 — Capstone: notifications for a booking app|||Chương 10 — Dự án cuối khoá: thông báo cho app đặt lịch",
  description: "Email xác nhận, nhắc lịch, xử lý ảnh và báo cáo đêm.",
  lessons: [
    {
      title: "10.1 — Designing the queues|||10.1 — Thiết kế các hàng đợi",
      slug: "job-10-1-thiet-ke",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế bản đồ 4+1 hàng đợi cho dự án cuối khoá LabFlow Notify: phân làn theo đặc tính tải, hệ thống ưu tiên tránh bẫy priority 0, ma trận retry/DLQ riêng từng hàng đợi và kiểm định cấu hình tự động trên BullMQ 5.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.1 · Capstone — Queue Architecture</span>
<h2>Design the queues before writing a single worker</h2>
<p class="lead">Across Chapters 1 through 9, you mastered every building block of BullMQ and Redis in isolation. Now we assemble the capstone — <strong>LabFlow Notify</strong>, the background-work engine for a lab-room booking app — starting with the most consequential step: deciding which job goes into which queue, how priorities behave without hidden traps, and why each queue demands its own retry and dead-letter contract.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-4-lich-trinh">Node.js 13.4 — Scheduling, priorities, rate limits</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-3-thu-lai-va-idempotent">Node.js 13.3 — Retries, backoff, and idempotency</a>, and <a href="/courses/api-design/learn?lessonSlug=api-11-4-dat-lich">API Design 11.6 — Booking system API design</a>: introductory <code>delay</code>, <code>priority</code>, <code>limiter</code>, basic fixed/exponential backoff, and synchronous booking APIs.</p></div>
<p>Within this course, <a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">Lesson 2.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-4-3-nhac-lich">Lesson 4.3</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-5-3-uu-tien">Lesson 5.3</a>, and <a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Lesson 8.3</a> already examined each primitive in depth. This capstone lesson does not repeat those basics; it focuses on <strong>system-level queue architecture</strong> — turning business requirements into an executable, auditable queue topology before writing Mailpit, Sharp, and Outbox code in <a href="/courses/background-jobs/learn?lessonSlug=job-10-2-xay-dung">Lesson 10.2</a>.</p>

<h3>1. Workload inventory of LabFlow Notify — and the hospital triage model</h3>
<p>Imagine walking into a busy general hospital. You never see heart-attack patients standing in the same single line as people waiting for a routine X-ray or clerks filing nightly medical statistics. A hospital separates <strong>departments</strong> (Emergency Room, Radiology, Nightly Records) because each department uses completely different equipment, speed, and staffing. Inside the Emergency Room itself, nurses still attach <strong>triage color tags</strong> (Red, Yellow, Green) so a cardiac arrest jumps ahead of a sprained ankle — while sharing the same emergency doctors.</p>
<p>Designing background queues follows the exact same two-level logic. Before you type <code>new Queue(...)</code>, list every background task your booking app produces and score it across <strong>five engineering axes</strong>: (1) latency expectation (SLA), (2) resource bottleneck (fast network I/O vs heavy CPU/RAM), (3) external rate limits (e.g., SMTP quota), (4) failure behavior (can it be retried, and for how long?), and (5) idempotency key. Here is the complete workload map for <strong>LabFlow Notify</strong>:</p>

<table>
  <thead>
    <tr>
      <th>Job name</th>
      <th>Trigger &amp; SLA</th>
      <th>Resource profile</th>
      <th>External limit</th>
      <th>Failure &amp; deadline nature</th>
      <th>Deterministic key / payload</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>email.checkin-otp</code></td>
      <td>Student opens lab door / checks in; must arrive in seconds</td>
      <td>Light network I/O</td>
      <td>Shared SMTP / mail API quota</td>
      <td>Transient 421/timeout retries fast; expires in minutes; 550 bounce stops immediately</td>
      <td><code>otp-&lt;bookingId&gt;-&lt;nonce&gt;</code>; IDs only</td>
    </tr>
    <tr>
      <td><code>email.booking-confirm</code></td>
      <td>Booking created / cancelled / rescheduled (via Outbox — writing a job row in the same DB transaction as the booking so no event is lost); target &lt; 10s</td>
      <td>Light network I/O</td>
      <td>Shared SMTP quota</td>
      <td>Transient errors retry with capped backoff; SMTP 550 hard bounce → DLQ (Dead-Letter Queue — dedicated holding queue for permanently failed jobs)</td>
      <td><code>confirm-&lt;bookingId&gt;-v&lt;ver&gt;</code>; IDs only</td>
    </tr>
    <tr>
      <td><code>email.waitlist-open</code></td>
      <td>Slot freed when another student cancels; target &lt; 1 min</td>
      <td>Light network I/O</td>
      <td>Shared SMTP quota</td>
      <td>Lower urgency than OTP/confirm; retry capped; stale slot skipped in worker</td>
      <td><code>waitlist-&lt;slotId&gt;-&lt;userId&gt;</code></td>
    </tr>
    <tr>
      <td><code>reminder.24h</code> / <code>reminder.2h</code></td>
      <td>Delayed timer job before lab start; cancelled if rescheduled</td>
      <td>Light DB freshness check + enqueue into <code>lf-email-tx</code></td>
      <td>None directly — dispatches <code>email.reminder</code> into <code>lf-email-tx</code> so all outbound mail shares one SMTP <code>limiter</code></td>
      <td><strong>Hard deadline:</strong> skip immediately at handler entry if <code>now &gt;= bookingStartAt</code>; never retry once <code>now + nextDelay &gt;= bookingStartAt</code></td>
      <td><code>rem-&lt;bookingId&gt;-v&lt;ver&gt;-24h</code></td>
    </tr>
    <tr>
      <td><code>media.resize</code></td>
      <td>Student uploads proof photo of lab setup / ID card; target &lt; 30s</td>
      <td><strong>Heavy CPU &amp; RAM</strong> (Sharp decode/resize)</td>
      <td>Cloudflare R2 upload (generous)</td>
      <td>R2 503/network resets retry; corrupt JPEG / invalid MIME fails immediately</td>
      <td><code>media-&lt;bookingId&gt;-v&lt;ver&gt;</code>; R2 object key only</td>
    </tr>
    <tr>
      <td><code>report.nightly</code></td>
      <td>02:00 daily via <code>upsertJobScheduler</code>; target &lt; 10 min</td>
      <td>Slow DB aggregation &amp; CSV/summary write</td>
      <td>PostgreSQL read load</td>
      <td>Tolerates minutes of backoff; must be idempotent per <code>reportDate</code></td>
      <td><code>report-&lt;YYYY-MM-DD&gt;</code></td>
    </tr>
  </tbody>
</table>

<p>If you picked one of the four alternative capstone tracks from <a href="/courses/background-jobs/learn?lessonSlug=job-0-8-bat-dau-tai-day">Lesson 0.8</a> (<strong>ClinicRemind</strong>, <strong>ShopPulse</strong>, <strong>CourseMail</strong>, or <strong>DevDeploy Notifier</strong>), notice that the exact same four archetypes appear: (1) urgent transactional notifications, (2) delayed/scheduled reminders, (3) CPU/RAM-heavy file or media rendering, and (4) slow batch/nightly maintenance jobs.</p>

<h3>2. Which job goes into which queue? Avoiding the 1-queue monolith and 20-queue sprawl</h3>
<p>Beginners almost always fall into one of two traps. The first is the <strong>1-queue monolith</strong>: pushing emails, image resizing, reminders, and nightly reports into one giant <code>default</code> queue. The second is <strong>queue sprawl</strong>: creating 18 tiny queues named after every Express controller (<code>users-queue</code>, <code>rooms-queue</code>, <code>devices-queue</code>, <code>otp-queue</code>, <code>cancel-queue</code>…). Both hurt on a real server — especially on a single 6 GB VPS running Next.js, Express, PostgreSQL, and Redis together.</p>
<p>Use a clean <strong>5-rule split test</strong>. Place two job types in <em>separate queues</em> when they differ on at least one of these engineering boundaries:</p>
<ol>
  <li><strong>CPU-bound vs I/O-bound execution:</strong> Sharp executes native <code>libvips</code> image decoding outside the main JavaScript event loop on Node's <code>libuv</code> threadpool (4 threads by default), so unlike heavy synchronous JavaScript (e.g., parsing huge JSON blobs or pure-JS PDF rendering) it does not directly freeze the JS event loop. However, sharing a queue or worker process with transactional emails still causes Sharp to compete for <strong>CPU cores, RAM buffers</strong> (a spike can trigger an OOM kill that crashes the entire worker process, taking email jobs down with it), <strong>shared worker concurrency slots</strong>, and the <strong>4-thread <code>libuv</code> threadpool</strong> (which DNS lookups and file I/O also rely on).</li>
  <li><strong>External rate-limit blast radius:</strong> In BullMQ, a worker <code>limiter</code> (a per-queue rate cap, e.g., max 20 jobs/second — <a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Lesson 5.2</a>) or a <code>429</code> pause throttles the <em>entire queue</em>. If mail throttling shares a queue with R2 image uploads, an SMTP limit accidentally freezes image processing too. Conversely, because BullMQ's <code>limiter</code> only applies within <em>one</em> queue, every job type that calls the same SMTP provider (including reminders once their timer fires) should funnel through <code>lf-email-tx</code> — otherwise two separate queues cannot share a single BullMQ rate limit unless you add a cross-queue Redis limiter in the mail adapter.</li>
  <li><strong>Concurrency and memory ceiling:</strong> An email worker can safely hold <code>concurrency: 5–10</code> waiting on network sockets, whereas a Sharp image worker on a 6 GB VPS should stay at <code>concurrency: 2</code> to avoid OOM crashes.</li>
  <li><strong>Latency SLA — Bulkhead isolation against Head-of-Line Blocking:</strong> Head-of-Line Blocking (short urgent jobs stuck waiting behind slow jobs at the front of the queue) means urgent user-facing confirmations must never queue behind a 20-second nightly report or a morning rush of 40 proof photos.</li>
  <li><strong>Lock duration and retention profile:</strong> A nightly report needs a longer <code>lockDuration</code> (how long a worker holds an exclusive lease on a job before BullMQ assumes the worker died — e.g., 120s) than a 300ms confirmation email (30s) so slow queries are not falsely marked <code>stalled</code> (a job whose lock expired mid-run, prompting BullMQ to re-queue it for another worker).</li>
</ol>

<p>Applying those five rules to LabFlow Notify produces a disciplined <strong>4 + 1 queue topology</strong> — four operational lanes plus one explicit Dead-Letter Queue (DLQ):</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">lf-email-tx</span><span class="lz-v"><strong>Lane 1 — All outbound transactional &amp; reminder emails:</strong> Check-in OTP (P1), booking confirm/cancel (P2), dispatched <code>email.reminder</code> (P4), waitlist notice (P5), weekly digest (P10). Fast network I/O, single shared SMTP <code>limiter</code>, <code>concurrency: 5</code>, custom capped exponential backoff with jitter.</span></div>
  <div class="lz-layer"><span class="lz-k">lf-reminders</span><span class="lz-v"><strong>Lane 2 — Delayed reminder timer &amp; freshness gate:</strong> 24h and 2h timers stored in Redis <code>:delayed</code> ZSET with versioned <code>jobId</code> (for safe cancel on reschedule). When due, the worker verifies the booking is still active and before <code>bookingStartAtMs</code>, then enqueues <code>email.reminder</code> (P4) into <code>lf-email-tx</code> so every SMTP send obeys the single <code>limiter</code>. Uses minute-scale <strong>deadline-aware backoff</strong> if the DB/dispatch step fails.</span></div>
  <div class="lz-layer"><span class="lz-k">lf-media-cpu</span><span class="lz-v"><strong>Lane 3 — Heavy media processing:</strong> Proof-photo validation, Sharp resize, and R2 upload (see <a href="/courses/media-processing/learn?lessonSlug=mp-5-3-jobs">Media Processing 5.3</a>). Low <code>concurrency: 2</code>, <code>lockDuration: 60s</code>, separate worker process in production.</span></div>
  <div class="lz-layer"><span class="lz-k">lf-reports-batch</span><span class="lz-v"><strong>Lane 4 — Nightly &amp; maintenance batch:</strong> Registered via <code>upsertJobScheduler</code> (02:00 <code>Asia/Ho_Chi_Minh</code>). <code>concurrency: 1</code>, <code>lockDuration: 120s</code>, slow DB aggregation isolated from all student-facing traffic.</span></div>
  <div class="lz-layer"><span class="lz-k">lf-dead-letter</span><span class="lz-v"><strong>Lane 5 — Dead-letter inspection queue:</strong> Receives structured terminal failures (<code>originalQueue</code>, <code>originalJobId</code>, <code>errorCategory</code>, <code>correlationId</code>) for triage and controlled replay without polluting active lanes.</span></div>
</div>

<p>Let us prove the latency impact — and the honest trade-offs — on real BullMQ 5.81.6 and Redis 8.2.2. In Demo 1 below, a morning rush arrives: 4 heavy <code>media.resize</code> jobs (180ms each) and 2 <code>report.nightly</code> jobs (220ms each) hit right before 4 urgent <code>email.confirm</code> jobs (15ms) and 2 <code>reminder.2h</code> jobs (15ms). To keep the experiment scientifically fair, <strong>both runs use the exact same total concurrency budget of 4</strong> (1 queue with <code>concurrency: 4</code> vs 4 queues with <code>concurrency: 1</code> each).</p>
<p><em>Note on running the demos locally:</em> Scripts in <code>chay/job-10-1-thiet-ke/</code> use Node 22+ ESM (<code>.mjs</code>; if you adapt them to <code>.ts</code>, Node 22.18+/23.6+ runs erasable TypeScript directly while older Node 22 needs <code>--experimental-strip-types</code>) and the course helper <code>cong-cu/redis-tam.mjs</code> (requires <code>redis-server</code> on <code>PATH</code>). Outside this repo, replace <code>batRedisTam</code> with a running local Redis on port <code>6379</code> and pass <code>maxRetriesPerRequest: null</code> for Workers.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Core excerpt from chay/job-10-1-thiet-ke/01-mot-hang-doi-vs-bon-hang-doi.mjs</span>
<span class="tok-comment">// Part A: 1 shared queue (concurrency = 4)</span>
const w = new Worker('lf10-monolith', async (job) =&gt; {
  const waitMs = Date.now() - job.data.enqueuedAt;
  waitByType[job.name].push(waitMs);
  await sleep(WORKLOAD[job.name]);
}, { connection, concurrency: 4 });

<span class="tok-comment">// Part B: 4 isolated queues with the EXACT SAME total concurrency = 4 (1 + 1 + 1 + 1)</span>
const names = {
  email: 'lf10-email-tx',
  reminder: 'lf10-reminders',
  media: 'lf10-media-cpu',
  report: 'lf10-reports-batch',
};
const workers = Object.values(names).map((qName) =&gt; new Worker(qName, async (job) =&gt; {
  const waitMs = Date.now() - job.data.enqueuedAt;
  waitByType[job.name].push(waitMs);
  await sleep(WORKLOAD[job.name]);
}, { connection, concurrency: 1 }));</code></pre>
<div class="out">=== PHAN A: 1 HANG DOI DUNG CHUNG (lf10-monolith, concurrency=4) ===
  media.resize    -&gt; wait: avg=11ms max=11ms
  report.nightly  -&gt; wait: avg=196ms max=196ms
  email.confirm   -&gt; wait: avg=205ms max=213ms
  reminder.2h     -&gt; wait: avg=229ms max=229ms
  tong thoi gian xong 12 job: 417ms

=== PHAN B: 4 HANG DOI TACH LAN (1+1+1+1 = 4 concurrency) ===
  media.resize    -&gt; wait: avg=296ms max=572ms
  report.nightly  -&gt; wait: avg=133ms max=245ms
  email.confirm   -&gt; wait: avg=45ms max=71ms
  reminder.2h     -&gt; wait: avg=29ms max=37ms
  tong thoi gian xong 12 job: 753ms
  so ket noi Redis cua 4 Queue + 4 Worker (chua dung chung Queue conn): 12</div>

<p>Read those real measurements carefully (measured on the authoring machine: macOS arm64, Node v26.8.1, Redis 8.2.2, single run — exact milliseconds vary on your machine, but the ratio holds):</p>
<ul>
  <li><strong>Urgent wait latency drops dramatically:</strong> <code>email.confirm</code> wait fell from <strong>avg 205ms (max 213ms)</strong> down to <strong>avg 45ms (max 71ms)</strong> — roughly 4.5× faster — and <code>reminder.2h</code> fell from <strong>229ms</strong> down to <strong>29ms</strong>. In production where 4 image resizes take 6 seconds instead of 180ms, that is the difference between a student receiving their booking confirmation immediately vs staring at an empty inbox.</li>
  <li><strong>Honest engineering trade-off:</strong> Notice that <code>media.resize</code> wait rose from <code>11ms</code> to <code>296ms</code> and total makespan (total wall-clock time from start until the very last job in the batch finishes) for all 12 jobs rose from <code>417ms</code> to <code>753ms</code>. Why? Because in Part A all 4 slots ran images in parallel, while Part B reserved 3 slots for emails, reminders, and reports. <strong>Bulkhead isolation intentionally trades peak batch throughput for predictable user-facing latency.</strong></li>
  <li><strong>Connection cost is real:</strong> Creating 4 independent <code>Queue</code> objects plus 4 <code>Worker</code> objects opened <strong>12 Redis connections</strong> (1 per Queue + 2 per Worker: one normal command client and one <code>bclient</code> — a dedicated blocking Redis socket that stays parked on commands like <code>BZPOPMIN</code> waiting for the next job). Multiply that by 20 unnecessary queues across 3 backend replicas and you burn hundreds of idle blocking sockets! We will optimize connection sharing in Demo 4.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Splitting queues by Express controller name instead of workload profile (Queue Sprawl).</strong> Many teams create <code>bookings-queue</code>, <code>students-queue</code>, <code>rooms-queue</code>, and <code>admin-queue</code>. That solves nothing: <code>bookings-queue</code> still mixes 15ms confirmation emails with 4-second proof-photo resizes, while multiplying Redis blocking connections and operational dashboards. Split queues by <em>resource &amp; SLA class</em> (fast I/O, delayed reminders, heavy CPU, nightly batch), and use <code>job.name</code> inside each queue to distinguish business events (<code>email.booking-confirm</code>, <code>email.booking-cancel</code>).</p></div>

<h3>3. Designing priorities inside a queue — and surviving the <code>priority: 0</code> trap</h3>
<p>Once you have four separate lanes, when should you still use BullMQ's <code>priority</code> option? Use <code>priority</code> <strong>inside a single queue when multiple job kinds share the same resource pool and external rate limit, yet differ in business urgency</strong>. In LabFlow Notify, <code>lf-email-tx</code> is the textbook case: check-in OTPs (P1), booking confirmations (P2), dispatched <code>email.reminder</code> jobs from <code>lf-reminders</code> (P4), waitlist alerts (P5), and weekly digests (P10) all talk to the same SMTP provider under the same rate limiter. Splitting them into separate SMTP-calling queues would prevent BullMQ's per-queue <code>limiter</code> from enforcing one shared SMTP cap; funneling all outbound mail through <code>lf-email-tx</code> with explicit priority tiers solves both quota protection and urgency cleanly (alternatively, if another queue calls SMTP directly, you must enforce a cross-queue Redis rate limiter inside the mail adapter).</p>
<p>However, BullMQ 5 has a subtle internal rule documented directly in <code>BaseJobOptions</code> (<code>interfaces/base-job-options.d.ts</code>): <strong><code>priority: 0</code> (the default when you omit <code>priority</code>) does NOT mean "lowest priority" — it means "unprioritized", and BullMQ places those jobs in the standard <code>:wait</code> (or <code>:paused</code>) Redis <code>LIST</code>, which Workers ALWAYS drain BEFORE touching the <code>:prioritized</code> <code>ZSET</code>!</strong></p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Rule 1</span><span class="lz-t">Omitted priority (= 0)</span><span class="lz-d">Stored in Redis <code>LIST</code> (<code>:wait</code> / <code>:paused</code>). Drained <strong>FIRST</strong> by the worker before any prioritized job.</span></div>
  <div class="lz-step"><span class="lz-k">Rule 2</span><span class="lz-t">Explicit priority (1..2,097,151)</span><span class="lz-d">Stored in Redis <code>ZSET</code> (<code>:prioritized</code>). Smaller integer runs first (<code>1</code> beats <code>2</code> beats <code>5</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Rule 3</span><span class="lz-t">The bug when mixed</span><span class="lz-d">One developer forgets <code>priority</code> on a low-value digest → it lands in <code>:wait</code> and cuts ahead of <code>priority: 1</code> OTPs!</span></div>
  <div class="lz-step"><span class="lz-k">Rule 4</span><span class="lz-t">The clean contract</span><span class="lz-d">Set <code>defaultJobOptions: { priority: 10 }</code> on the queue AND route every <code>add()</code> through a typed <code>enqueueEmail()</code> map.</span></div>
</div>

<p>Watch this exact bug happen — and disappear — on real BullMQ 5.81.6 in Demo 2:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Core excerpt from chay/job-10-1-thiet-ke/02-uu-tien-va-bay-priority-0.mjs</span>
const EMAIL_PRIORITY = Object.freeze({
  'email.checkin-otp': 1,
  'email.booking-confirm': 2,
  'email.waitlist-open': 5,
  'email.weekly-digest': 10,
});

async function enqueueEmail(queue, kind, payload) {
  const priority = EMAIL_PRIORITY[kind];
  if (!Number.isInteger(priority) || priority &lt; 1) {
    throw new Error('Unsupported email job kind: ' + kind);
  }
  return queue.add(kind, payload, { priority });
}

<span class="tok-comment">// Queue configured with a safe fallback priority so no job ever leaks into :wait (priority 0)</span>
const q = new Queue('lf10-prio-clean', {
  connection,
  defaultJobOptions: { priority: 10 },
});</code></pre>
<div class="out">=== PHAN A: BAY QUEN PRIORITY (mac dinh 0 nhay coc len truoc OTP p=1) ===
  getCountsPerPriority([0,1,2,5,10]) = {"0":1,"1":2,"2":2,"5":2,"10":0}
  Redis TYPE :paused=list | :prioritized=zset
  thu tu thuc thi: digest-QUEN-PRIO(p=0) -&gt; otp-1(p=1) -&gt; otp-2(p=1) -&gt; confirm-1(p=2) -&gt; confirm-2(p=2) -&gt; waitlist-1(p=5) -&gt; waitlist-2(p=5)

=== PHAN B: HOP DONG UU TIEN SACH (priority &gt;= 1 + defaultJobOptions=10) ===
  getCountsPerPriority([0,1,2,5,10]) = {"0":0,"1":2,"2":2,"5":2,"10":1}
  Redis TYPE :paused=none | :prioritized=zset
  thu tu thuc thi: otp-1(p=1) -&gt; otp-2(p=1) -&gt; confirm-1(p=2) -&gt; confirm-2(p=2) -&gt; waitlist-1(p=5) -&gt; waitlist-2(p=5) -&gt; digest-1(p=10)</div>

<p>Look at the Redis key inspection in Part A vs Part B: when even a single developer omits <code>priority</code> on <code>digest-QUEN-PRIO</code>, Redis creates <code>:paused</code> as a <code>list</code> (<code>"0": 1</code>), and <code>digest-QUEN-PRIO(p=0)</code> executes <strong>before</strong> both <code>otp-1(p=1)</code> and <code>otp-2(p=1)</code>! In Part B, <code>defaultJobOptions: { priority: 10 }</code> combined with <code>enqueueEmail()</code> keeps <code>"0": 0</code> and <code>:paused=none</code>, guaranteeing strict <code>P1 → P2 → P5 → P10</code> order.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Passing float priorities or non-contiguous magic numbers from client requests.</strong> BullMQ 5.81.6 explicitly rejects floating-point priorities with <code>Error: Priority should not be float</code> (verified in <code>classes/job.js</code>), and accepts integers from <code>0</code> to <code>2,097,151</code>. Keep a tiny, documented integer ladder (<code>1, 2, 5, 10</code> — leaving gaps like 3, 4, 6–9 so future features can slot in without renumbering existing jobs), and <strong>never</strong> accept a <code>priority</code> field from an HTTP request body.</p></div>

<h3>4. Designing a tailored Retry, Backoff, and Dead-Letter matrix per queue</h3>
<p>The single most common mistake in student projects is pasting one global <code>defaultJobOptions: { attempts: 5, backoff: { type: 'exponential', delay: 2000 } }</code> onto every queue. Why is that broken? Because <strong>each failure mode has a completely different shelf life and blast radius</strong>:</p>
<ul>
  <li><strong>Transactional email (<code>lf-email-tx</code>):</strong> A temporary <code>SMTP 421</code> throttle or network blip should retry quickly with custom <strong>capped exponential backoff + jitter</strong> (<code>backoff: { type: 'capped-exp' }</code> with <code>baseMs: 2000, capMs: 15_000, jitter: 0.5</code> → delays <code>2s → 4s → 8s → 15s</code>; note that BullMQ's built-in <code>type: 'exponential'</code> has <em>no upper cap</em>, so a real cap requires a custom <code>settings.backoffStrategy</code>). By contrast, an <code>SMTP 550 User unknown</code> (hard bounce) will <em>never</em> succeed on retry — throw <code>UnrecoverableError</code> immediately. <strong>Crucial idempotency note:</strong> BullMQ delivers jobs <em>at-least-once</em>, and sending email is <em>not</em> naturally idempotent: <code>jobId</code> only blocks duplicate enqueues, not duplicate sends when a worker retries after an SMTP read timeout or when a job becomes <code>stalled</code>. Record and check a PostgreSQL <code>notification_log</code> row with a <code>UNIQUE (booking_id, kind, version)</code> constraint before sending — or pass a provider <code>Idempotency-Key</code> header if your mail API supports it (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Lesson 3.2</a>). For dispatched <code>email.reminder</code> jobs, also check <code>Date.now() &gt;= job.data.bookingStartAtMs</code> before calling SMTP.</li>
  <li><strong>Booking reminders (<code>lf-reminders</code>):</strong> Reminders have a <strong>business deadline</strong>. Suppose PostgreSQL or the mail/dispatch path suffers a 2-hour outage before a 14:00 lab session, or the worker/Redis restarts at 16:10 after the lab already ended. Retrying with a 2-second backoff would exhaust 4 attempts in ~30 seconds — long before a 2-hour outage ends! Instead, configure <strong>minute-scale retries</strong> (<code>attempts: 7</code>, steps <code>1m → 5m → 15m → 30m → 45m → 60m</code>, spanning ~2.6 hours) paired with two deadline guards: (1) a <strong>handler-entry check</strong> (<code>if (Date.now() &gt;= job.data.bookingStartAtMs) return { skipped: 'past-deadline' }</code>) to catch jobs waking up late after worker/Redis downtime or DLQ replay, and (2) a <strong>deadline-aware <code>backoffStrategy</code></strong> returning <code>-1</code> whenever <code>Date.now() + nextDelay &gt;= job.data.bookingStartAtMs</code> so BullMQ stops retrying immediately.</li>
  <li><strong>Media resizing (<code>lf-media-cpu</code>):</strong> An R2 <code>503</code> or socket reset deserves 2–3 retries. A corrupt JPEG, wrong MIME magic bytes, or oversized pixel bomb must throw <code>UnrecoverableError</code> on attempt 1 so it stops burning VPS CPU immediately.</li>
  <li><strong>Nightly reports (<code>lf-reports-batch</code>):</strong> Nobody is staring at a loading spinner at 02:00 AM. It can retry calmly over minutes if PostgreSQL is briefly restarting, as long as writing the report row for <code>reportDate</code> is idempotent (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Lesson 3.2</a>).</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Queue</th>
      <th><code>attempts</code></th>
      <th>Backoff strategy</th>
      <th>Retry (Transient)</th>
      <th>Stop immediately (<code>UnrecoverableError</code> / <code>-1</code>)</th>
      <th>Retention &amp; DLQ</th>
      <th>Idempotency key</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>lf-email-tx</code></td>
      <td><code>5</code></td>
      <td>Custom <code>capped-exp</code> + jitter (<code>2s → 4s → 8s → 15s</code> cap)</td>
      <td>SMTP 421/450, <code>429</code>, <code>ETIMEDOUT</code>, <code>ECONNRESET</code></td>
      <td>SMTP 5xx (550/553 hard bounce), malformed email, missing template, expired <code>email.reminder</code></td>
      <td><code>removeOnComplete: { age: 86400, count: 2000 }</code>; terminal fails → <code>lf-dead-letter</code></td>
      <td><code>otp-&lt;id&gt;-&lt;nonce&gt;</code>, <code>confirm-&lt;id&gt;-v&lt;ver&gt;</code>, <code>rem-email-&lt;id&gt;-v&lt;ver&gt;-&lt;24h|2h&gt;</code> + DB unique <code>notification_log</code></td>
    </tr>
    <tr>
      <td><code>lf-reminders</code></td>
      <td><code>7</code></td>
      <td><strong>Minute-scale deadline-aware</strong> (<code>1m→5m→15m→30m→45m→60m</code>; returns <code>-1</code> past <code>bookingStartAtMs</code>)</td>
      <td>Transient DB freshness-check timeout or Redis dispatch glitch</td>
      <td>Handler-entry <code>now &gt;= bookingStartAtMs</code>, <code>now + delay &gt;= bookingStartAtMs</code>, booking cancelled/stale version (skip gracefully)</td>
      <td>Same retention; expired/failed reminders logged to <code>lf-dead-letter</code> for audit</td>
      <td><code>rem-&lt;bookingId&gt;-v&lt;ver&gt;-24h</code> / <code>-2h</code></td>
    </tr>
    <tr>
      <td><code>lf-media-cpu</code></td>
      <td><code>3</code></td>
      <td>Built-in <code>exponential</code> + jitter (<code>2s → 4s</code>)</td>
      <td>R2 <code>503</code>/<code>500</code>, transient upload reset</td>
      <td>Corrupt JPEG/PNG, invalid magic bytes, missing source key (404), dimension limit</td>
      <td><code>removeOnComplete: { age: 43200, count: 1000 }</code>; terminal fails → <code>lf-dead-letter</code></td>
      <td><code>media-&lt;bookingId&gt;-v&lt;ver&gt;</code> (deterministic R2 output key)</td>
    </tr>
    <tr>
      <td><code>lf-reports-batch</code></td>
      <td><code>4</code></td>
      <td>Built-in <code>exponential</code> + jitter (<code>1m → 2m → 4m</code>)</td>
      <td>DB connection pool busy, temporary failover</td>
      <td>Invalid date argument, schema contract violation</td>
      <td><code>removeOnComplete: { age: 604800, count: 200 }</code>; failure triggers alert!</td>
      <td><code>report-&lt;YYYY-MM-DD&gt;</code> (DB upsert by <code>report_date</code>)</td>
    </tr>
    <tr>
      <td><code>lf-dead-letter</code></td>
      <td><code>1</code></td>
      <td>None (manual triage / controlled replay)</td>
      <td>—</td>
      <td>Stores structured context (<code>originalQueue</code>, <code>errorCategory</code>, <code>correlationId</code>)</td>
      <td>Keep 30 days / max 1,000 entries for incident postmortems</td>
      <td><code>dlq-&lt;originalQueue&gt;-&lt;originalJobId&gt;</code></td>
    </tr>
  </tbody>
</table>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Transient error before deadline</div><div class="lz-nsub">Throw normal <code>Error</code> → Worker's <code>backoffStrategy</code> computes jittered delay → job moves to <code>:delayed</code> ZSET and self-heals.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Reminder past business deadline</div><div class="lz-nsub">At handler entry, <code>Date.now() &gt;= bookingStartAtMs</code> skips immediately (catching worker/Redis downtime). During retry, <code>backoffStrategy</code> returns <code>-1</code> whenever <code>Date.now() + delay &gt;= bookingStartAtMs</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Permanent / poison error</div><div class="lz-nsub">Worker throws <code>UnrecoverableError</code> (SMTP 550, corrupt JPEG) → stops on attempt 1 with zero wasted retries.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Terminal failure (<code>Boolean(job.finishedOn)</code>) → DLQ (best-effort)</div><div class="lz-nsub"><code>worker.on('failed')</code> checks <code>job.finishedOn</code> and forwards a structured record into <code>lf-dead-letter</code>. Because this event callback is <em>not atomic</em> (a mid-handler crash drops the forward), crash-proof production setups also run a periodic <code>queue.getFailed()</code> reconciler or a DB Outbox.</div></div></div>
</div>

<p>Demo 3 runs all seven failure, recovery, and late-wakeup cases simultaneously across three queues with three different retry policies (including real jitter on <code>capped-exp</code> and both deadline guards on <code>lf10-reminders</code>), then inspects the resulting records in <code>lf10-dead-letter</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Core excerpt from chay/job-10-1-thiet-ke/03-chinh-sach-retry-theo-hang-doi.mjs</span>
function createCappedExpBackoff({ baseMs, capMs, jitter = 0.5 }) {
  return (attemptsMade) =&gt; {
    const capped = Math.min(capMs, baseMs * 2 ** (attemptsMade - 1));
    const minDelay = capped * (1 - jitter);
    return Math.floor(minDelay + Math.random() * capped * jitter);
  };
}

<span class="tok-comment">// Reminder worker (timer + DB freshness gate -&gt; dispatches email.reminder into lf-email-tx):</span>
<span class="tok-comment">// Guard 1 (handler entry) catches late wakeups after worker/Redis downtime; Guard 2 (-1) stops late retries</span>
const wRem = new Worker('lf10-reminders', async (job) =&gt; {
  const n = (remAttempts.get(job.id) ?? 0) + 1;
  remAttempts.set(job.id, n);
  if (job.data.bookingStartAtMs &amp;&amp; Date.now() &gt;= job.data.bookingStartAtMs) {
    return { skipped: 'past-deadline', attempt: n };
  }
  if (n === 1) throw new Error('DB_FRESHNESS_TIMEOUT');
  return { dispatchedToEmailTx: true, attempt: n };
}, {
  connection,
  concurrency: 2,
  settings: {
    backoffStrategy: (attemptsMade, _type, _err, job) =&gt; {
      const delayMs = DEMO_REMINDER_STEPS_MS[Math.min(attemptsMade - 1, DEMO_REMINDER_STEPS_MS.length - 1)];
      if (job?.data?.bookingStartAtMs &amp;&amp; Date.now() + delayMs &gt;= job.data.bookingStartAtMs) {
        return -1; <span class="tok-comment">// Past lab start time -&gt; STOP RETRY IMMEDIATELY</span>
      }
      return delayMs;
    },
  },
});

<span class="tok-comment">// Only forward to DLQ on TERMINAL failure (job.finishedOn is truthy)</span>
wEmail.on('failed', async (job, err) =&gt; {
  if (!job || !job.finishedOn) return;
  await forwardToDlq(qDlq, 'lf10-email-tx', job, err, 'PERMANENT_HARD_BOUNCE');
});</code></pre>
<div class="out">=== CHAY 7 JOB QUA 3 CHINH SACH RETRY KHAC NHAU ===
[email-tx]   DEAD email-bk-302 | attemptsMade=1/5 | reason="SMTP 550 5.1.1 User unknown (hard bounce)"
[reminders]  STOP rem-bk-303-v1 | attemptsMade=1/7 | bo retry (-1) vi qua han gio lab
[media-cpu]  DEAD media-bk-305 | attemptsMade=1/3 | reason="CORRUPT_JPEG: invalid SOI magic bytes"
[reminders]  SKIP rem-bk-307-late | attempt=1/7 | bo qua ngay dau handler (da qua gio lab)
[reminders]  OK   rem-bk-304-v1 | attempt=2/7 (con kip truoc gio lab -&gt; day lf-email-tx)
[media-cpu]  OK   media-bk-306 | attempt=2/3
[email-tx]   OK   email-bk-301 | attempt=3/5

=== SO LUONG VA CAU TRUC TRONG lf10-dead-letter (waiting=3) ===
  dlq-lf10-email-tx-email-bk-302 | from=lf10-email-tx | cat=PERMANENT_HARD_BOUNCE | attempts=1 | corr=req-e2
  dlq-lf10-reminders-rem-bk-303-v1 | from=lf10-reminders | cat=EXPIRED_BEFORE_NEXT_RETRY | attempts=1 | corr=req-r1
  dlq-lf10-media-cpu-media-bk-305 | from=lf10-media-cpu | cat=CORRUPT_MEDIA_PAYLOAD | attempts=1 | corr=req-m1</div>

<p>Notice three crucial details in that live output (one run on macOS arm64, Node v26.8.1). First, all three transient failures (<code>media-bk-306</code>, <code>rem-bk-304-v1</code>, <code>email-bk-301</code>) healed automatically and never touched the DLQ, while <code>rem-bk-307-late</code> (whose lab already started before the worker woke up) was skipped cleanly right at handler entry. Second, all three hopeless jobs stopped at <code>attemptsMade=1</code> — saving <strong>12 wasted retry attempts</strong> — and landed in <code>lf10-dead-letter</code> tagged with <code>from</code>, <code>cat</code> (error category), and <code>corr</code> (correlation ID from <a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Lesson 9.2</a>). Third, remember the architectural boundary of <code>worker.on('failed')</code>: forwarding inside an in-process event callback is <strong>not atomic</strong> — if the worker crashes right after BullMQ marks a job failed, the forward never runs. To make DLQ capture crash-proof in production, back it up with a periodic reconciler calling <code>queue.getFailed()</code> (using the idempotent key <code>dlq-&lt;queue&gt;-&lt;jobId&gt;</code>) or persist terminal failures through an Outbox table.</p>

<h3>5. Locking the design into a validated Topology Contract &amp; VPS capacity budget</h3>
<p>A design that lives only in a diagram drifts within two weeks: one developer writes <code>lf:email</code> (crashing BullMQ because queue names cannot contain <code>:</code> — verified in <code>classes/queue-base.js</code>), another sets <code>removeOnComplete: true</code> (silently destroying <code>jobId</code> deduplication right after completion, as you saw in <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Lesson 6.2</a>), and someone forgets <code>maxmemory-policy noeviction</code> on Redis (see <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">the Redis course, Lesson 9.2 — maxmemory</a>, and <a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Lesson 8.3 of this course</a>).</p>
<p>The professional fix is to encode your entire queue design into <strong>one shared module (<code>LABFLOW_TOPOLOGY</code>) plus a boot-time <code>validateTopology()</code> gate</strong> — including <code>defaultJobOptions.priority: 10</code> (the lowest tier) and custom <code>backoff: { type: 'capped-exp' }</code> with <code>backoffConfig.capMs: 15_000</code> on <code>lf-email-tx</code>, plus minute-scale <code>attempts: 7</code> deadline-aware retries on <code>lf-reminders</code>. Both producers and workers import the exact same contract, and the process refuses to boot if any design invariant is violated. Demo 4 runs that validator against both a broken config and the real 5-queue LabFlow Notify blueprint, then measures the real Redis 8.2.2 <code>MEMORY USAGE</code> of thin ID-only payloads and proves that 5 <code>Queue</code> producers can share a single <code>IORedis</code> connection:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Core excerpt from chay/job-10-1-thiet-ke/04-kiem-dinh-ban-thiet-ke-topology.mjs</span>
function validateTopology(topology, redisEvictionPolicy) {
  const errors = [];
  const seenNames = new Set();
  if (redisEvictionPolicy !== 'noeviction') {
    errors.push('REDIS_POLICY: dang la "' + redisEvictionPolicy + '", bat buoc "noeviction"');
  }
  for (const [key, cfg] of Object.entries(topology)) {
    if (!cfg.name || cfg.name.includes(':')) {
      errors.push(key + ': ten hang doi "' + cfg.name + '" khong hop le (cam dau ":")');
    }
    if (seenNames.has(cfg.name)) errors.push(key + ': trung ten hang doi "' + cfg.name + '"');
    seenNames.add(cfg.name);
    const opts = cfg.defaultJobOptions ?? {};
    if (cfg.usesPriority &amp;&amp; (!Number.isInteger(opts.priority) || opts.priority &lt; 1)) {
      errors.push(key + ': bat usesPriority nhung defaultJobOptions.priority=' + opts.priority + ' (dinh bay priority 0)');
    }
    if (opts.backoff?.type === 'capped-exp' &amp;&amp; !(cfg.backoffConfig?.capMs &gt; 0)) {
      errors.push(key + ': dung capped-exp nhung thieu backoffConfig.capMs &gt; 0');
    }
    if (cfg.usesJobIdDedup &amp;&amp; opts.removeOnComplete === true) {
      errors.push(key + ': removeOnComplete=true se xoa mat khoa jobId dedup ngay khi xong');
    }
    if (!opts.removeOnComplete || !opts.removeOnFail) {
      errors.push(key + ': thieu tran luu giu removeOnComplete/removeOnFail -&gt; ro RAM Redis');
    }
  }
  return errors;
}</code></pre>
<div class="out">=== PHAN A: KIEM DINH CAU HINH LOI CO TINH (phai bi chan) ===
  [BLOCKED] REDIS_POLICY: dang la "allkeys-lru", bat buoc "noeviction"
  [BLOCKED] badQueue: ten hang doi "lf:email" khong hop le (cam dau ":")
  [BLOCKED] badQueue: bat usesPriority nhung defaultJobOptions.priority=undefined (dinh bay priority 0)
  [BLOCKED] badQueue: removeOnComplete=true se xoa mat khoa jobId dedup ngay khi xong
  [BLOCKED] badQueue: thieu tran luu giu removeOnComplete/removeOnFail -&gt; ro RAM Redis

=== PHAN B: KIEM DINH BAN THIET KE LABFLOW NOTIFY (5 HANG DOI) ===
  redis maxmemory-policy = noeviction | loi thiet ke = 0

=== PHAN C: DO KICH THUOC PAYLOAD MONG TREN REDIS 8.2.2 ===
  bull:lf-email-tx:confirm-BK-901-v1   -&gt; 788 bytes
  bull:lf-reminders:rem-BK-901-v1-24h  -&gt; 808 bytes
  bull:lf-media-cpu:media-BK-901-v1    -&gt; 827 bytes
  lf-reports-batch schedulers = 1 (key=nightly-lab-usage, pattern="0 2 * * *", tz=Asia/Ho_Chi_Minh)
  so ket noi Redis cho 5 Queue dung chung 1 sharedConn = 1</div>

<p>Now do a quick <strong>back-of-the-envelope capacity check</strong> using those real numbers (explicit assumptions — recalculate for your own app!):</p>
<ul>
  <li><strong>Redis RAM budget:</strong> Each thin job hash measured <strong>~790–830 bytes</strong> on Redis 8.2.2. Adding BullMQ index entries (<code>:completed</code>, <code>:failed</code>, <code>:events</code> stream) brings realistic overhead to roughly <strong>~1.2–1.5 KB/job</strong>. Summing every retention cap in <code>LABFLOW_TOPOLOGY</code> gives: email (<code>2,000 + 1,000 = 3,000</code>) + reminders (<code>2,000 + 1,000 = 3,000</code>) + media (<code>1,000 + 500 = 1,500</code>) + reports (<code>200 + 200 = 400</code>) + DLQ (<code>1,000 + 1,000 = 2,000</code>) = <strong>9,900 (~10,000) retained jobs × 1.5 KB ≈ 15 MB</strong>. Do <em>not</em> forget active and <code>delayed</code> jobs (which retention caps never trim): for example, <code>2,000</code> upcoming bookings × 2 delayed reminders (<code>24h</code> + <code>2h</code>) adds <code>4,000 × 1.5 KB ≈ 6 MB</code>, bringing total estimated working memory to <strong>~21 MB</strong> — tiny inside a 256 MB Redis container on a 6 GB VPS! By contrast, stuffing a 1.5 MB base64 proof photo inside <code>job.data</code> would blow 1.5 GB of RAM in just 1,000 jobs (<a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">Lesson 1.3</a>).</li>
  <li><strong>Redis connection budget (producer measured; worker side estimated):</strong> Sharing one <code>IORedis</code> instance across all 5 <code>Queue</code> producers costs <strong>1 connection</strong> (measured in Demo 4 above). On the Worker side (4 active Workers, not opened in Demo 4), connection count depends on how you pass <code>connection</code>:
    <ul>
      <li><em>Case A — Passing a shared <code>IORedis</code> instance to Workers:</em> BullMQ reuses it for normal commands and calls <code>.duplicate()</code> once per Worker for its blocking <code>bclient</code> (verified in <code>classes/worker.js</code>). That totals <strong>estimated 1 + 4 = 5 connections</strong> in a single combined process, or <strong>estimated 6 connections</strong> when API (1 shared) and Worker (1 shared + 4 blocking) run in separate containers.</li>
      <li><em>Case B — Passing plain options <code>{ host, port, maxRetriesPerRequest: null }</code> to each Worker:</em> Each Worker opens 2 connections (1 command + 1 blocking <code>bclient</code>), so 4 Workers use <strong>estimated 8 connections</strong> (+ 1 shared producer = <strong>estimated 9 connections</strong>).</li>
    </ul>
  </li>
</ul>

<p>In <a href="/courses/background-jobs/learn?lessonSlug=job-10-2-xay-dung">Lesson 10.2</a>, you will place this exact TypeScript contract in <code>src/queues/topology.ts</code> so Express, the Outbox Relay, Mailpit worker, and Sharp worker all stay in lockstep <em>(illustrative TypeScript contract below — not executed standalone here; runtime validation and Redis measurement already ran in Demo 4 above)</em>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// src/queues/topology.ts — single source of truth imported by Lesson 10.2 producers &amp; workers</span>
export const QUEUE_NAMES = {
  EMAIL_TX: 'lf-email-tx',
  REMINDERS: 'lf-reminders',
  MEDIA_CPU: 'lf-media-cpu',
  REPORTS_BATCH: 'lf-reports-batch',
  DEAD_LETTER: 'lf-dead-letter',
} as const;

export const EMAIL_PRIORITY = {
  'email.checkin-otp': 1,
  'email.booking-confirm': 2,
  'email.booking-cancel': 2,
  'email.reminder': 4, <span class="tok-comment">// Dispatched by lf-reminders after DB freshness check</span>
  'email.waitlist-open': 5,
  'email.weekly-digest': 10, <span class="tok-comment">// Also defaultJobOptions.priority (lowest tier)</span>
} as const;

export type EmailJobKind = keyof typeof EMAIL_PRIORITY;

export interface BookingEmailPayload {
  v: 1;
  bookingId: string;
  bookingVersion: number;
  bookingStartAtMs?: number; <span class="tok-comment">// Required for email.reminder deadline guard</span>
  correlationId: string;
}

export interface MediaResizePayload {
  v: 1;
  bookingId: string;
  objectKey: string; <span class="tok-comment">// R2 key only — never base64 bytes!</span>
  correlationId: string;
}</code></pre>

<h3>6. "What if…" scenarios, real production lessons, and the attacker's perspective</h3>
<p>Before finalizing any architecture, stress-test it with four sharp <strong>"what if…"</strong> questions:</p>
<ul>
  <li><strong>What if 30 students upload 8 MB proof photos at 07:59 AM right before lab check-in?</strong> All 30 land in <code>lf-media-cpu</code> (<code>concurrency: 2</code>). Exact drain time depends on your VPS CPU, disk, and R2 upload latency (measure on the real host in Lesson 10.2 — for instance, <em>assuming</em> 1–2s per 8 MB image, 30 photos drain in roughly <code>15 × (1–2s) ≈ 15–30s</code> without spiking RAM). Meanwhile, <code>lf-email-tx</code> runs in its own queue and concurrency slots, so check-in OTPs (P1) and booking confirmations (P2) do not wait behind the photo backlog; their latency stays bounded by the SMTP round-trip itself rather than the image queue.</li>
  <li><strong>What if a teammate adds a new monthly promo email to <code>lf-email-tx</code> and forgets to pass <code>priority</code>?</strong> Because <code>LABFLOW_TOPOLOGY.emailTx</code> enforces <code>defaultJobOptions.priority: 10</code> (the lowest tier, equal to <code>email.weekly-digest</code>) and producers use <code>enqueueEmail()</code>, it can never fall into <code>priority: 0</code> (<code>:wait</code>) and cut ahead of OTPs, confirmations, reminders, or waitlist alerts.</li>
  <li><strong>What if the mail server goes down for 3 hours and recovers after a lab session has already ended?</strong> Be honest about the <strong>trade-off</strong> here: with <code>lf-email-tx</code> set to <code>attempts: 5</code> and custom <code>capped-exp</code> (<code>2s → 4s → 8s → 15s</code>, <code>jitter: 0.5</code>), the 4 backoff waits sum to <strong>~14.5–29 seconds</strong> (plus per-attempt SMTP timeout time, so every confirmation exhausts all 5 retries in roughly half a minute to a minute) and floods <code>lf-dead-letter</code> during a 3-hour outage. You have two clean operational choices: (a) keep fast backoff for quick failure visibility, fire an automated <strong>DLQ-spike alert</strong>, and run a controlled <strong>DLQ batch replay script</strong> once SMTP recovers (replaying only transient SMTP failures and relying on <code>notification_log</code> so nothing sends twice); or (b) stretch non-OTP confirmation retries across minutes (e.g., <code>attempts: 8</code> spanning tens of minutes) while keeping OTPs short-lived. As for reminders, <code>lf-reminders</code> uses minute-scale deadline-aware retries (<code>1m→5m→15m→30m→45m→60m</code>, returning <code>-1</code> past <code>bookingStartAtMs</code>), and <em>both</em> <code>lf-reminders</code> and <code>email.reminder</code> inside <code>lf-email-tx</code> check <code>Date.now() &gt;= bookingStartAtMs</code> right at handler entry — so even after a 3-hour outage or a late DLQ replay, no past-due reminder is ever sent.</li>
  <li><strong>What if a booking is cancelled 5 seconds after creation?</strong> Because <code>lf-reminders</code> uses deterministic versioned <code>jobId</code> (<code>rem-&lt;bookingId&gt;-v&lt;ver&gt;-24h</code>) and the worker re-checks the current booking status in PostgreSQL before dispatching <code>email.reminder</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-4-3-nhac-lich">Lesson 4.3</a>), stale reminders are cancelled cleanly — even during an active race.</li>
</ul>

<div class="note-ct"><p><strong>Real-world design parallels from cuongthai.com:</strong> Every rule in this blueprint mirrors hard-won lessons from running a real production stack on one <strong>6 GB VPS</strong> (Cloudflare → Nginx → Docker Compose with Next.js, Express, PostgreSQL, and Redis): (1) Cloudflare cuts HTTP requests after <strong>~100–125 seconds (524)</strong>, forcing slow media and report work onto queues; (2) cuongthai.com assigns AI models <strong>by task class, not by module</strong>, and uses a two-tier daily budget cap (soft cap cuts background jobs first, hard cap cuts everything) — the exact same bulkhead philosophy as splitting <code>lf-email-tx</code> from <code>lf-reports-batch</code>; (3) during the <strong>10/10/2026</strong> dev/test leak, unguarded test runs left 98 garbage files on production R2 and sent real report emails to fake addresses causing dozens of bounces — which is why our design classifies SMTP 5xx as <code>UnrecoverableError</code> and isolates Mailpit/R2 sandboxes from Day 1; and (4) during the <strong>19–20/08/2026</strong> desktop-release race (11 version bumps in 4.5 hours and a duplicate build because GitHub Actions <code>concurrency:</code> only queues rather than deduplicating), we learned that every queue contract must declare its deterministic <code>jobId</code> and DB idempotency rule upfront.</p></div>

<p>Two landmark public engineering references reinforce why queue design must include alerting and idempotency from day one. In the <strong>GitLab.com database outage of January 31, 2017</strong> (official postmortem published February 10, 2017 on <code>about.gitlab.com</code>), periodic <code>pg_dump</code> backup jobs failed silently due to a version mismatch while notification emails were rejected by DMARC — proving that a nightly lane like <code>lf-reports-batch</code> is dangerous unless terminal failures trigger an independent alert rather than sitting unread in <code>failed</code>. And in <strong>Stripe's 2017 engineering post on idempotency</strong> (<code>stripe.com/blog/idempotency</code>), Stripe demonstrated that retries are only safe when every retriable side effect carries an idempotency key — which is why the final column of our retry matrix in Section 4 pairs every <code>attempts &gt; 1</code> queue with a concrete idempotency key (backed by DB unique constraints like <code>notification_log</code> for non-idempotent side effects).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap (Attacker angle) — Cross-queue Poison-Image DoS &amp; Priority Spoofing.</strong> An attacker with a student account can upload 50 corrupted or decompression-bomb images (a tiny compressed file that expands to hundreds of megabytes in RAM) to exhaust worker memory, or tamper with JSON fields trying to inject <code>"priority": 1</code> or flood fake recipient emails to trigger retry amplification against your SMTP quota. <strong>Defenses baked into this design:</strong> (1) isolate media in <code>lf-media-cpu</code> with low <code>concurrency: 2</code> and pre-validate file size/magic bytes before enqueuing; (2) throw <code>UnrecoverableError</code> on corrupt media and SMTP 5xx hard bounces so bad payloads die on attempt 1; (3) map <code>jobName → priority</code> strictly on the server (never read priority from user input); and (4) enforce inbound API rate limits per user/IP at Express/Nginx before jobs ever reach Redis.</p></div>

<h3>7. 🏢 How companies do this in production</h3>
<ul>
  <li><strong>1-page Queue Design ADR before writing code:</strong> Before opening a PR with new queues, backend engineers write a short Architecture Decision Record containing the exact table from Sections 1 and 4: queue name, expected volume, SLA, concurrency, retry policy, DLQ owner, and Redis memory ceiling.</li>
  <li><strong>Strict naming &amp; payload versioning:</strong> Use lowercase kebab-case <code>&lt;service&gt;-&lt;workload-class&gt;</code> (never <code>:</code>), include <code>v: 1</code> inside every payload for safe rolling deploys (<a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Lesson 8.4</a>), and pass only entity IDs + <code>correlationId</code>.</li>
  <li><strong>Shared topology package + boot guard:</strong> Export queue names, <code>defaultJobOptions</code>, and typed enqueue helpers from one internal module, and run <code>validateTopology()</code> on startup (failing fast if Redis is not <code>noeviction</code> or if a queue violates retention rules).</li>
  <li><strong>Separate worker deployments for CPU vs I/O:</strong> Even if you start with one worker container in Docker Compose during development (<a href="/courses/background-jobs/learn?lessonSlug=job-10-3-van-hanh">Lesson 10.3</a>), keeping <code>lf-media-cpu</code> in its own queue lets you move it into a separate CPU/RAM-capped container later — protecting email workers from CPU contention, <code>libuv</code> threadpool saturation, and OOM-kill blast radius (as well as any heavy synchronous JS) — without changing a single line of producer code.</li>
  <li><strong>Mandatory PR review question:</strong> For every new job added to a queue, reviewers ask three things: <em>(a) What happens if this job runs twice? (b) What happens if it fails 5 times? (c) Could a burst of 1,000 of these block our most urgent user-facing job?</em></li>
</ul>

<h3>8. 🎯 What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher — OJT] "Why not put all background jobs of a booking app into one BullMQ queue and just increase concurrency?"</strong>
    <p><em>Model answer:</em> One shared queue causes Head-of-Line Blocking and couples unrelated failure modes: a burst of heavy Sharp image resizes or a slow nightly report fills all concurrency slots and delays urgent OTP/confirmation emails, and a third-party SMTP <code>429</code> rate limit pauses image processing too. Splitting into 4 workload-based queues (<code>email-tx</code>, <code>reminders</code>, <code>media-cpu</code>, <code>reports-batch</code>) isolates latency, concurrency, and retry rules.</p>
    <p><em>Follow-up "Why?":</em> "Then why not make 20 separate queues, one per API endpoint?" — Because each BullMQ <code>Worker</code> opens dedicated blocking Redis connections and adds operational overhead; grouping by resource/SLA class keeps connections small while preserving isolation.</p>
    <p><em>Common mistake:</em> Saying "more queues always make the app faster" — in Demo 1, total makespan actually increased from <code>417ms</code> to <code>753ms</code>; bulkhead improves <em>urgent tail latency</em>, not peak batch throughput.</p>
  </li>
  <li><strong>[Junior — 1–2 years] "Inside our email queue we gave OTP <code>priority: 1</code> and confirmations <code>priority: 2</code>, yet a new digest job ran BEFORE OTPs. Why?"</strong>
    <p><em>Model answer:</em> In BullMQ 5, omitting <code>priority</code> defaults to <code>priority: 0</code>, which puts the job in the standard <code>:wait</code> Redis list instead of the <code>:prioritized</code> sorted set — and BullMQ drains <code>:wait</code> before <code>:prioritized</code>. Fix it by setting <code>defaultJobOptions: { priority: 10 }</code> on the queue and routing every enqueue through a typed helper that requires an integer priority <code>&gt;= 1</code>.</p>
    <p><em>Follow-up "Why?":</em> "When should you use <code>priority</code> inside one queue versus creating a second queue?" — Use <code>priority</code> when jobs share the same resource profile and external rate limit (like OTP vs confirmation sharing one SMTP quota); create a separate queue when jobs differ in CPU/RAM weight, concurrency limits, or lock duration.</p>
    <p><em>Common mistake:</em> Thinking <code>priority: 0</code> is the lowest priority, or thinking high priority preempts a currently running slow job (BullMQ priority is non-preemptive).</p>
  </li>
  <li><strong>[Mid — 2–3 years] "How would you design retry policies differently for booking confirmations, 2-hour reminders, and proof-photo resizing?"</strong>
    <p><em>Model answer:</em> Confirmations get custom <code>capped-exp</code> backoff with jitter (e.g., 5 attempts, <code>2s → 4s → 8s → 15s</code> cap, because built-in <code>exponential</code> has no cap), guard against duplicate sends with a DB <code>notification_log</code> unique key, and throw <code>UnrecoverableError</code> on SMTP 5xx hard bounces. Reminders use minute-scale retries (<code>attempts: 7</code>, <code>1m→5m→15m→30m→45m→60m</code>), check <code>Date.now() &gt;= bookingStartAtMs</code> right at handler entry (for worker/Redis downtime), and use a custom deadline-aware <code>backoffStrategy</code> returning <code>-1</code> whenever <code>Date.now() + nextDelay &gt;= bookingStartAtMs</code> before dispatching <code>email.reminder</code> into <code>lf-email-tx</code>. Photo resizing gets fewer attempts (3), retries only R2 network/503 errors, and throws <code>UnrecoverableError</code> immediately on corrupt image buffers. Terminal failures (checked via <code>job.finishedOn</code>) route to a structured DLQ, backed by periodic <code>getFailed()</code> reconciliation for crash safety.</p>
    <p><em>Follow-up "Why?":</em> "Why check <code>job.finishedOn</code> in <code>worker.on('failed')</code>?" — Because BullMQ emits <code>failed</code> on <em>every</em> failed attempt, not only the final one; without checking <code>finishedOn</code>, a job with 5 attempts would duplicate 5 DLQ records and 5 pager alerts.</p>
    <p><em>Common mistake:</em> Applying the same global exponential backoff to all queues, or forgetting that <code>removeOnComplete: true</code> immediately erases <code>jobId</code> deduplication.</p>
  </li>
  <li><strong>[Senior — 3+ years] "How do you prevent queue configuration drift and Redis OOM on a constrained VPS as the team grows?"</strong>
    <p><em>Model answer:</em> Centralize queue definitions in a typed topology registry with a boot-time validator that enforces naming rules (no <code>:</code>), non-zero default priority on prioritized queues, bounded <code>removeOnComplete</code>/<code>removeOnFail</code> (never <code>true</code> when relying on <code>jobId</code> dedup), thin ID-only payloads (~1 KB/job), shared <code>IORedis</code> across producers, and live verification that Redis runs <code>maxmemory-policy noeviction</code>. Back it with capacity math (retained jobs × ~1.5 KB) and queue-depth/DLQ alerts.</p>
    <p><em>Follow-up "Why?":</em> "Why not use <code>allkeys-lru</code> on Redis so it never hits OOM?" — Under <code>allkeys-lru</code>, Redis silently evicts BullMQ lock keys, job hashes, or rate-limiter keys, causing stalled jobs, duplicate side effects, and vanished work; <code>noeviction</code> fails loudly so backpressure and monitoring catch it.</p>
    <p><em>Common mistake:</em> Treating Redis for BullMQ like an ephemeral cache and leaving default eviction or unbounded completed-job retention.</p>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
  <li>Run <code>node chay/job-10-1-thiet-ke/01-mot-hang-doi-vs-bon-hang-doi.mjs</code>. Double the <code>media.resize</code> duration in a local copy from <code>180</code> to <code>360</code> ms and re-run — compare how much <code>email.confirm</code> wait grows in Part A (1 queue) vs Part B (4 queues).</li>
  <li>Run <code>node chay/job-10-1-thiet-ke/02-uu-tien-va-bay-priority-0.mjs</code>. Add <code>'email.booking-cancel': 2</code> to <code>EMAIL_PRIORITY</code> <em>and</em> add <code>await enqueueEmail(q, 'email.booking-cancel', { tag: 'cancel-1' });</code> inside Part B, then re-run — verify the execution order follows <code>otp → confirm/cancel → waitlist → digest</code> (<code>otp-1 → otp-2 → confirm-1 → confirm-2 → cancel-1 → waitlist-1 → waitlist-2 → digest-1</code>) while <code>getCountsPerPriority</code> still reports <code>"0": 0</code> and <code>"2": 3</code>.</li>
  <li>Run <code>node chay/job-10-1-thiet-ke/03-chinh-sach-retry-theo-hang-doi.mjs</code>. Inspect why <code>rem-bk-307-late</code> was skipped at handler entry (<code>SKIP</code>), why <code>rem-bk-303-v1</code> stopped at <code>attemptsMade=1/7</code> (<code>-1</code>), and why <code>rem-bk-304-v1</code> succeeded on <code>2/7</code>. Try changing <code>rem-bk-303-v1</code>'s deadline from <code>now + 90</code> to <code>now + 600</code> and verify it self-heals instead of landing in <code>lf10-dead-letter</code>.</li>
  <li>Run <code>node chay/job-10-1-thiet-ke/04-kiem-dinh-ban-thiet-ke-topology.mjs</code>, then draft your own <code>docs/queue-design.md</code> for your chosen capstone project (LabFlow Notify or one of the 4 alternatives): list your 4+1 queues, priority table, retry/DLQ matrix, and a 5-line Redis RAM estimate ready to implement in <a href="/courses/background-jobs/learn?lessonSlug=job-10-2-xay-dung">Lesson 10.2</a>.</li>
</ol>
<p><strong>Done when:</strong> all four scripts exit with code <code>0</code> on your machine, you have reproduced the <code>priority: 0</code> jump and the deadline-aware <code>-1</code> stop, and your capstone <code>docs/queue-design.md</code> defines queue names (no <code>:</code>), priorities, retry/UnrecoverableError rules, and retention bounds.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Queue Topology</span><span class="v">The complete map of which queues exist, which jobs enter each queue, and how workers attach to them.</span></div>
  <div class="kv"><span class="k">Bulkhead Isolation</span><span class="v">Separating workloads into independent queues/workers so a flood or crash in one lane cannot sink another.</span></div>
  <div class="kv"><span class="k">Queue Sprawl</span><span class="v">Creating too many granular queues (e.g., per controller), multiplying Redis blocking connections and operational complexity without real isolation gains.</span></div>
  <div class="kv"><span class="k">Priority 0 Trap</span><span class="v">BullMQ's rule that jobs without an explicit priority (<code>0</code>) live in <code>:wait</code> and are always drained before <code>:prioritized</code> jobs (<code>priority &gt;= 1</code>).</span></div>
  <div class="kv"><span class="k">Deadline-Aware Backoff</span><span class="v">A custom <code>backoffStrategy</code> returning <code>-1</code> to cancel further retries when the next attempt would occur past a business cutoff (such as lab start time).</span></div>
  <div class="kv"><span class="k">UnrecoverableError</span><span class="v">BullMQ error class signaling a permanent failure (SMTP 550, corrupt image) that must skip remaining retries immediately.</span></div>
  <div class="kv"><span class="k">Dead-Letter Queue (DLQ)</span><span class="v">A dedicated queue holding structured terminal failure records (source queue, category, correlation ID) for safe inspection and manual replay.</span></div>
  <div class="kv"><span class="k">Topology Contract</span><span class="v">A single shared config module plus boot-time validator that prevents naming, priority, retention, and <code>noeviction</code> drift between producers and workers.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Design queues around <strong>resource profile, rate-limit scope, concurrency ceiling, and latency SLA</strong> — never around Express controller names.</li>
  <li><strong>LabFlow Notify's 4 + 1 topology</strong> (<code>lf-email-tx</code>, <code>lf-reminders</code>, <code>lf-media-cpu</code>, <code>lf-reports-batch</code>, <code>lf-dead-letter</code>) slashes urgent email wait latency (~4.5× in Demo 1) while keeping Redis connections low (1 measured shared producer connection + estimated 4–5 worker connections when sharing an <code>IORedis</code> instance, or estimated 8 worker connections with per-worker plain options).</li>
  <li>Use <strong>bulkhead queues</strong> between different resource classes, and <strong>integer priorities (<code>&gt;= 1</code>)</strong> inside one queue when jobs share the same external rate limit (funneling dispatched <code>email.reminder</code> jobs into <code>lf-email-tx</code>); always set <code>defaultJobOptions.priority: 10</code> (the lowest tier) to eliminate the <code>priority: 0</code> trap.</li>
  <li>Tailor <strong>retry and backoff per queue</strong>: custom <code>capped-exp</code> + jitter (plus <code>notification_log</code> dedup) for transactional email, minute-scale deadline-aware retries + handler-entry deadline check for reminders, fast <code>UnrecoverableError</code> for corrupt media and SMTP 5xx hard bounces, and structured DLQ forwarding when <code>Boolean(job.finishedOn)</code> is true (backed by <code>getFailed()</code> reconciliation for crash safety).</li>
  <li>Enforce the blueprint in code with a <strong>boot-time topology validator</strong> checking <code>noeviction</code>, valid queue names (no <code>:</code>), bounded retention (never <code>removeOnComplete: true</code> with <code>jobId</code> dedup), and thin ~1 KB payloads.</li>
  <li>Next up: in <a href="/courses/background-jobs/learn?lessonSlug=job-10-2-xay-dung">Lesson 10.2</a> you will build the real producers, Mailpit email worker, Sharp resize worker, and PostgreSQL Outbox relay directly on top of this blueprint — then package and chaos-drill it in <a href="/courses/background-jobs/learn?lessonSlug=job-10-3-van-hanh">Lesson 10.3</a> and prepare your interview story in <a href="/courses/background-jobs/learn?lessonSlug=job-10-4-tong-ket">Lesson 10.4</a>.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation</span><span class="lc-sub">Reference for queue options, prioritized jobs, custom backoff strategies, rate limiters, and job schedulers in BullMQ 5.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">taskforcesh/bullmq Source Repository</span><span class="lc-sub">Inspect the exact TypeScript interfaces and Lua scripts behind priority routing, queue name validation, and retry transitions.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Authoritative reference for <code>maxmemory-policy noeviction</code>, <code>MEMORY USAGE</code>, <code>CLIENT LIST</code>, Lists, and Sorted Sets.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing robust and predictable APIs with idempotency (2017)</span><span class="lc-sub">Primary engineering guide explaining why every retry policy must be paired with deterministic idempotency keys.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Postmortem of Database Outage (Jan 31, 2017)</span><span class="lc-sub">Official incident report showing how silent scheduled-job failures and blocked alert emails compound into data loss.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.1 · Dự án cuối khoá — Thiết kế hàng đợi</span>
<h2>Thiết kế xong bản đồ hàng đợi trước khi gõ dòng Worker đầu tiên</h2>
<p class="lead">Suốt từ Chương 1 tới Chương 9, bạn đã làm chủ từng mảnh ghép của BullMQ và Redis một cách rời rạc. Bây giờ chúng ta lắp ghép dự án cuối khoá — <strong>LabFlow Notify</strong>, hệ thống việc chạy nền cho ứng dụng đặt lịch phòng lab — bắt đầu bằng bước quan trọng nhất: quyết định việc nào vào hàng đợi nào, thiết kế tầng ưu tiên không dính bẫy ngầm, và đặt chính sách retry cùng hàng đợi thư chết riêng cho từng làn việc.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-4-lich-trinh">Node.js 13.4 — Lịch trình: hẹn giờ, ưu tiên, bóp tốc độ và job định kỳ</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-3-thu-lai-va-idempotent">Node.js 13.3 — Thất bại: thử lại, backoff và idempotent</a> và <a href="/courses/api-design/learn?lessonSlug=api-11-4-dat-lich">API Design 11.6 — Phỏng vấn: thiết kế API cho hệ thống đặt lịch</a>: phần nhập môn về <code>delay</code>, <code>priority</code>, <code>limiter</code>, backoff cố định/luỹ thừa cơ bản và API đặt lịch đồng bộ.</p></div>
<p>Trong chính khoá này, <a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">Bài 2.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-4-3-nhac-lich">Bài 4.3</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-5-3-uu-tien">Bài 5.3</a> và <a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Bài 8.3</a> cũng đã đào sâu từng cơ chế riêng lẻ. Bài 10.1 không giảng lại phần nhập môn đó mà đi thẳng vào <strong>thiết kế kiến trúc hàng đợi ở tầm hệ thống</strong> — biến yêu cầu nghiệp vụ thành một bản đồ hàng đợi (queue topology) kiểm chứng được trước khi bạn lập trình Mailpit, Sharp và Outbox ở <a href="/courses/background-jobs/learn?lessonSlug=job-10-2-xay-dung">Bài 10.2</a>.</p>

<h3>1. Bảng kiểm kê việc nền của LabFlow Notify — và hình ảnh bệnh viện phân luồng khoa khám</h3>
<p>Hãy tưởng tượng bạn bước vào một bệnh viện đa khoa đông người. Bạn sẽ không bao giờ thấy bệnh nhân nhồi máu cơ tim phải xếp chung một hàng duy nhất với 20 người chờ chụp X-quang định kỳ hay nhân viên kế toán tổng kết sổ sách cuối ngày. Bệnh viện tách <strong>khoa phòng</strong> (Khoa Cấp cứu, Phòng Chụp X-quang, Phòng Thống kê hồ sơ đêm) vì mỗi nơi dùng thiết bị, tốc độ xử lý và biên chế hoàn toàn khác nhau. Riêng bên trong Khoa Cấp cứu, y tá vẫn dán thêm <strong>thẻ phân loại ưu tiên</strong> (Đỏ, Vàng, Xanh) để ca nguy kịch đi trước ca bong gân — dù họ dùng chung đội ngũ bác sĩ cấp cứu.</p>
<p>Thiết kế hàng đợi cho ứng dụng thật đi theo đúng tư duy hai tầng đó. Trước khi gõ một dòng <code>new Queue(...)</code> nào, hãy liệt kê mọi việc chạy nền mà app đặt phòng lab sinh ra và chấm điểm theo <strong>năm trục kỹ thuật</strong>: (1) độ nhạy trễ — SLA (Service Level Agreement, cam kết tốc độ phản hồi), (2) điểm nghẽn tài nguyên (chờ mạng I/O nhẹ hay ngốn CPU/RAM nặng), (3) hạn mức bên ngoài (như hạn mức gửi SMTP), (4) đặc tính lỗi và hạn chót nghiệp vụ (có retry được không, retry tới lúc nào), và (5) khoá chống trùng (idempotency key). Đây là bảng kiểm kê đầy đủ của <strong>LabFlow Notify</strong>:</p>

<table>
  <thead>
    <tr>
      <th>Tên việc (<code>job.name</code>)</th>
      <th>Ngữ cảnh &amp; SLA kỳ vọng</th>
      <th>Đặc tính tài nguyên</th>
      <th>Giới hạn bên ngoài</th>
      <th>Bản chất lỗi &amp; hạn chót</th>
      <th>Khoá tất định / payload</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>email.checkin-otp</code></td>
      <td>Sinh viên đứng trước cửa phòng lab lấy mã check-in; cần tới trong vài giây</td>
      <td>I/O mạng nhẹ</td>
      <td>Dùng chung hạn mức SMTP / mail API</td>
      <td>Lỗi tạm 421/timeout retry nhanh; mã hết hạn sau vài phút; 550 bounce dừng ngay</td>
      <td><code>otp-&lt;bookingId&gt;-&lt;nonce&gt;</code>; chỉ truyền ID</td>
    </tr>
    <tr>
      <td><code>email.booking-confirm</code></td>
      <td>Đặt phòng / huỷ / đổi lịch xong (qua Outbox — ghi dòng việc vào CSDL trong cùng giao dịch đặt phòng để không mất sự kiện); mục tiêu &lt; 10 giây</td>
      <td>I/O mạng nhẹ</td>
      <td>Dùng chung hạn mức SMTP</td>
      <td>Lỗi tạm retry có trần backoff; SMTP 550 (địa chỉ không tồn tại) → chuyển DLQ (Dead-Letter Queue — hàng đợi thư chết giữ các job hỏng hẳn để kiểm tra/chạy lại)</td>
      <td><code>confirm-&lt;bookingId&gt;-v&lt;ver&gt;</code>; chỉ truyền ID</td>
    </tr>
    <tr>
      <td><code>email.waitlist-open</code></td>
      <td>Báo phòng vừa trống khi người khác huỷ lịch; mục tiêu &lt; 1 phút</td>
      <td>I/O mạng nhẹ</td>
      <td>Dùng chung hạn mức SMTP</td>
      <td>Kém gấp hơn OTP/xác nhận; retry có trần; worker kiểm tra lại slot còn trống không</td>
      <td><code>waitlist-&lt;slotId&gt;-&lt;userId&gt;</code></td>
    </tr>
    <tr>
      <td><code>reminder.24h</code> / <code>reminder.2h</code></td>
      <td>Job hẹn giờ trước ca lab; huỷ nếu sinh viên đổi lịch</td>
      <td>Đọc CSDL kiểm trạng thái mới nhất + đẩy việc vào <code>lf-email-tx</code></td>
      <td>Không gọi SMTP trực tiếp — đến hạn thì đẩy <code>email.reminder</code> sang <code>lf-email-tx</code> để mọi thư đi ra dùng chung một <code>limiter</code> SMTP</td>
      <td><strong>Có hạn chót cứng:</strong> bỏ qua ngay lúc vào handler nếu <code>now &gt;= bookingStartAt</code>; tuyệt đối không retry nếu <code>now + nextDelay &gt;= bookingStartAt</code></td>
      <td><code>rem-&lt;bookingId&gt;-v&lt;ver&gt;-24h</code></td>
    </tr>
    <tr>
      <td><code>media.resize</code></td>
      <td>Sinh viên tải ảnh minh chứng nhận/trả phòng lab; mục tiêu &lt; 30 giây</td>
      <td><strong>Nặng CPU &amp; RAM</strong> (Sharp giải mã/thu nhỏ ảnh)</td>
      <td>Tải lên Cloudflare R2 (hạn mức rộng)</td>
      <td>R2 trả 503/đứt mạng thì retry; ảnh JPEG hỏng / sai MIME dừng ngay ở lần 1</td>
      <td><code>media-&lt;bookingId&gt;-v&lt;ver&gt;</code>; chỉ truyền object key R2</td>
    </tr>
    <tr>
      <td><code>report.nightly</code></td>
      <td>02:00 sáng hằng ngày qua <code>upsertJobScheduler</code>; mục tiêu &lt; 10 phút</td>
      <td>Truy vấn tổng hợp CSDL chậm &amp; xuất báo cáo</td>
      <td>Tải đọc PostgreSQL</td>
      <td>Chịu được backoff vài phút; phải idempotent theo ngày <code>reportDate</code></td>
      <td><code>report-&lt;YYYY-MM-DD&gt;</code></td>
    </tr>
  </tbody>
</table>

<p>Nếu ở <a href="/courses/background-jobs/learn?lessonSlug=job-0-8-bat-dau-tai-day">Bài 0.8</a> bạn đã chọn một trong 4 biến thể đề tài khác (<strong>ClinicRemind</strong>, <strong>ShopPulse</strong>, <strong>CourseMail</strong>, hay <strong>DevDeploy Notifier</strong>), bạn sẽ thấy đúng 4 nhóm việc cốt lõi này lặp lại y hệt: (1) thông báo giao dịch khẩn, (2) nhắc lịch hẹn giờ, (3) xử lý tệp/ảnh ngốn CPU &amp; RAM, và (4) báo cáo/dọn dẹp định kỳ ban đêm.</p>

<h3>2. Việc nào vào hàng đợi nào? Tránh hai thái cực: 1 hàng đợi ôm tất vs 20 hàng đợi vụn</h3>
<p>Người mới làm dự án thực tế gần như luôn rơi vào một trong hai thái cực. Thái cực thứ nhất là <strong>1 hàng đợi ôm tất (1-queue monolith)</strong>: tống hết email, resize ảnh, nhắc lịch và báo cáo đêm vào một hàng đợi <code>default</code> duy nhất. Thái cực thứ hai là <strong>đẻ tràn lan hàng đợi (queue sprawl)</strong>: mỗi controller Express tạo một hàng đợi riêng (<code>users-queue</code>, <code>rooms-queue</code>, <code>devices-queue</code>, <code>otp-queue</code>, <code>cancel-queue</code>…). Cả hai đều làm hệ thống khổ sở — nhất là trên một VPS 6 GB RAM chạy chung Next.js, Express, PostgreSQL và Redis.</p>
<p>Hãy dùng <strong>bộ 5 phép thử tách hàng đợi</strong>. Chỉ tách hai loại việc sang <em>hai hàng đợi riêng</em> khi chúng khác nhau ở ít nhất một trong năm ranh giới kỹ thuật sau:</p>
<ol>
  <li><strong>Nặng CPU (CPU-bound) vs chờ mạng (I/O-bound):</strong> Sharp chạy mã gốc <code>libvips</code> ngoài vòng lặp sự kiện JS (event loop) trên <code>libuv</code> threadpool của Node (mặc định 4 luồng), nên không trực tiếp đóng băng event loop giống các đoạn JavaScript đồng bộ nặng (như giải mã chuỗi JSON hàng chục MB hay dựng PDF thuần JS). Tuy vậy, nhốt chung hàng đợi hoặc chung tiến trình worker với email giao dịch vẫn khiến Sharp tranh <strong>nhân CPU, bộ đệm RAM</strong> (dễ bị hệ điều hành giết tiến trình vì hết RAM — OOM — kéo chết cả luồng gửi mail), chiếm hết <strong>suất đồng thời (concurrency)</strong> của worker và làm nghẽn <strong><code>libuv</code> threadpool 4 luồng</strong> (vốn phục vụ cả tra cứu DNS và I/O tệp).</li>
  <li><strong>Phạm vi bóp tốc độ bên ngoài (rate-limit blast radius):</strong> Trong BullMQ, <code>limiter</code> (bộ giới hạn tốc độ xử lý theo hàng đợi, ví dụ tối đa 20 job/giây — <a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Bài 5.2</a>) hay lệnh tạm dừng khi gặp <code>429</code> áp lên <em>toàn bộ hàng đợi đó</em>. Nếu email bị bóp tốc độ mà nằm chung hàng đợi với tải ảnh R2, toàn bộ việc xử lý ảnh cũng bị đóng băng theo. Ngược lại, vì <code>limiter</code> của BullMQ chỉ có hiệu lực trong <em>một</em> hàng đợi, mọi việc gửi qua cùng máy chủ SMTP (kể cả nhắc lịch khi tới hạn) nên đổ về <code>lf-email-tx</code> — nếu hai hàng đợi tự gọi SMTP riêng thì không hề có giới hạn chung nào, trừ khi bạn chặn thêm một lớp rate-limit dùng chung bằng Redis ở tầng gửi mail.</li>
  <li><strong>Trần đồng thời (concurrency) và trần RAM khác nhau:</strong> Worker gửi email có thể giữ <code>concurrency: 5–10</code> vì chủ yếu ngồi chờ socket mạng, còn worker resize ảnh trên VPS 6 GB chỉ nên giữ <code>concurrency: 2</code> để tránh hết RAM (OOM).</li>
  <li><strong>Cam kết độ trễ — Cô lập khoang tàu (Bulkhead Isolation) chống nghẽn đầu hàng:</strong> Nghẽn đầu hàng (Head-of-Line Blocking — việc nhanh, khẩn bị kẹt chờ sau các việc chậm đứng đầu hàng) khiến email xác nhận đặt phòng của sinh viên không bao giờ được xếp sau một báo cáo đêm chạy 20 giây hay cơn bão 40 ảnh minh chứng lúc 07:59 sáng.</li>
  <li><strong>Thời hạn khoá (<code>lockDuration</code>) và chu kỳ lưu giữ khác nhau:</strong> Báo cáo đêm cần <code>lockDuration</code> (thời hạn thuê khoá độc quyền mà Worker giữ job trước khi BullMQ coi Worker đã chết — ví dụ 120 giây) dài hơn email giao dịch 300ms (30 giây) để tránh bị đánh dấu <code>stalled</code> (job hết hạn khoá giữa chừng nên BullMQ coi là treo và giao lại cho Worker khác).</li>
</ol>

<p>Áp đúng 5 phép thử đó lên LabFlow Notify, ta chốt được <strong>bản đồ 4 + 1 hàng đợi</strong> gọn gàng — 4 làn tác nghiệp cộng 1 hàng đợi thư chết (Dead-Letter Queue — DLQ):</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">lf-email-tx</span><span class="lz-v"><strong>Làn 1 — Toàn bộ email giao dịch &amp; nhắc lịch gửi ra:</strong> OTP check-in (P1), xác nhận/huỷ đặt phòng (P2), <code>email.reminder</code> do làn nhắc lịch đẩy sang (P4), báo trống danh sách chờ (P5), bản tin tuần (P10). I/O mạng nhanh, giữ một <code>limiter</code> SMTP duy nhất, <code>concurrency: 5</code>, backoff luỹ thừa có trần tự viết + jitter.</span></div>
  <div class="lz-layer"><span class="lz-k">lf-reminders</span><span class="lz-v"><strong>Làn 2 — Bộ hẹn giờ nhắc lịch &amp; cổng kiểm độ mới:</strong> Hẹn giờ 24h và 2h trước ca lab trong Redis <code>:delayed</code> ZSET với <code>jobId</code> gắn phiên bản (huỷ êm khi đổi lịch). Tới hạn, worker kiểm tra ca lab chưa bắt đầu và lịch còn hiệu lực trong PostgreSQL rồi đẩy <code>email.reminder</code> (P4) sang <code>lf-email-tx</code> để tuân theo cùng một <code>limiter</code> SMTP. Dùng <strong>backoff nhận biết hạn chót tính bằng phút</strong> nếu bước đọc CSDL/đẩy job lỗi tạm.</span></div>
  <div class="lz-layer"><span class="lz-k">lf-media-cpu</span><span class="lz-v"><strong>Làn 3 — Xử lý ảnh nặng CPU:</strong> Kiểm tra ảnh minh chứng, thu nhỏ bằng Sharp, đẩy lên R2 (đọc thêm <a href="/courses/media-processing/learn?lessonSlug=mp-5-3-jobs">Media Processing 5.3</a>). <code>concurrency: 2</code>, <code>lockDuration: 60s</code>, dễ tách ra container riêng trên production.</span></div>
  <div class="lz-layer"><span class="lz-k">lf-reports-batch</span><span class="lz-v"><strong>Làn 4 — Báo cáo đêm &amp; bảo trì theo lô:</strong> Đăng ký bằng <code>upsertJobScheduler</code> (02:00 giờ <code>Asia/Ho_Chi_Minh</code>). <code>concurrency: 1</code>, <code>lockDuration: 120s</code>, tách biệt hoàn toàn khỏi luồng người dùng ban ngày.</span></div>
  <div class="lz-layer"><span class="lz-k">lf-dead-letter</span><span class="lz-v"><strong>Làn 5 — Hàng đợi thư chết (DLQ):</strong> Tiếp nhận các lỗi kết thúc đã có cấu trúc (<code>originalQueue</code>, <code>originalJobId</code>, <code>errorCategory</code>, <code>correlationId</code>) để kỹ sư soi nguyên nhân và chạy lại có kiểm soát.</span></div>
</div>

<p>Hãy chứng minh sự khác biệt về độ trễ — cùng cái giá đánh đổi rất thật — bằng BullMQ 5.81.6 và Redis 8.2.2 chạy thật. Ở Demo 1 bên dưới, ta mô phỏng cao điểm 07:59 sáng: 4 job <code>media.resize</code> nặng (180ms/job) và 2 job <code>report.nightly</code> (220ms/job) ập vào ngay trước 4 job <code>email.confirm</code> khẩn (15ms) và 2 job <code>reminder.2h</code> (15ms). Để so sánh công bằng tuyệt đối, <strong>cả hai phần dùng đúng tổng ngân sách <code>concurrency = 4</code></strong> (1 hàng đợi <code>concurrency: 4</code> so với 4 hàng đợi mỗi làn <code>concurrency: 1</code>).</p>
<p><em>Lưu ý khi tự chạy trên máy bạn:</em> Các script trong <code>chay/job-10-1-thiet-ke/</code> viết bằng ESM (<code>.mjs</code>) chạy thẳng trên Node 22+ (nếu bạn viết lại thành <code>.ts</code>, Node 22.18+/23.6+ chạy trực tiếp cú pháp kiểu xoá được còn Node 22 cũ hơn cần cờ <code>--experimental-strip-types</code>) và dùng tiện ích <code>cong-cu/redis-tam.mjs</code> (cần <code>redis-server</code> trên <code>PATH</code>). Nếu chạy ở dự án riêng ngoài thư mục khoá học, hãy bỏ <code>batRedisTam</code>, bật Redis cục bộ ở cổng <code>6379</code> và giữ <code>maxRetriesPerRequest: null</code> cho Worker.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích đoạn cốt lõi từ chay/job-10-1-thiet-ke/01-mot-hang-doi-vs-bon-hang-doi.mjs</span>
<span class="tok-comment">// Phần A: 1 hàng đợi dùng chung (concurrency = 4)</span>
const w = new Worker('lf10-monolith', async (job) =&gt; {
  const waitMs = Date.now() - job.data.enqueuedAt;
  waitByType[job.name].push(waitMs);
  await sleep(WORKLOAD[job.name]);
}, { connection, concurrency: 4 });

<span class="tok-comment">// Phần B: 4 hàng đợi tách làn với CÙNG tổng concurrency = 4 (1 + 1 + 1 + 1)</span>
const names = {
  email: 'lf10-email-tx',
  reminder: 'lf10-reminders',
  media: 'lf10-media-cpu',
  report: 'lf10-reports-batch',
};
const workers = Object.values(names).map((qName) =&gt; new Worker(qName, async (job) =&gt; {
  const waitMs = Date.now() - job.data.enqueuedAt;
  waitByType[job.name].push(waitMs);
  await sleep(WORKLOAD[job.name]);
}, { connection, concurrency: 1 }));</code></pre>
<div class="out">=== PHAN A: 1 HANG DOI DUNG CHUNG (lf10-monolith, concurrency=4) ===
  media.resize    -&gt; wait: avg=11ms max=11ms
  report.nightly  -&gt; wait: avg=196ms max=196ms
  email.confirm   -&gt; wait: avg=205ms max=213ms
  reminder.2h     -&gt; wait: avg=229ms max=229ms
  tong thoi gian xong 12 job: 417ms

=== PHAN B: 4 HANG DOI TACH LAN (1+1+1+1 = 4 concurrency) ===
  media.resize    -&gt; wait: avg=296ms max=572ms
  report.nightly  -&gt; wait: avg=133ms max=245ms
  email.confirm   -&gt; wait: avg=45ms max=71ms
  reminder.2h     -&gt; wait: avg=29ms max=37ms
  tong thoi gian xong 12 job: 753ms
  so ket noi Redis cua 4 Queue + 4 Worker (chua dung chung Queue conn): 12</div>

<p>Đọc kỹ bảng số đo thật đó (đo trên máy soạn: macOS arm64, Node v26.8.1, Redis 8.2.2 — một lần chạy; máy bạn sẽ lệch vài mili-giây nhưng tỉ lệ giữ nguyên):</p>
<ul>
  <li><strong>Độ trễ chờ của việc khẩn giảm mạnh:</strong> thời gian chờ của <code>email.confirm</code> tụt từ <strong>TB 205ms (max 213ms)</strong> xuống còn <strong>TB 45ms (max 71ms)</strong> — nhanh hơn ~4,5 lần — còn <code>reminder.2h</code> tụt từ <strong>229ms</strong> xuống <strong>29ms</strong>. Đưa lên môi trường thật nơi 4 lượt resize ảnh mất 6 giây thay vì 180ms, đó là khác biệt giữa việc sinh viên nhận email xác nhận tức thì hay phải ngồi F5 hộp thư trong lo lắng.</li>
  <li><strong>Cái giá đánh đổi rất trung thực:</strong> hãy chú ý <code>media.resize</code> tăng thời gian chờ từ <code>11ms</code> lên <code>296ms</code> và tổng thời gian hoàn tất lô — makespan (thời gian từ lúc bắt đầu cho tới khi job cuối cùng trong lô xong) của cả 12 job tăng từ <code>417ms</code> lên <code>753ms</code>. Vì sao? Ở Phần A cả 4 suất đồng thời lao vào xử lý ảnh, còn Phần B giữ riêng 3 suất cho email, nhắc lịch và báo cáo. <strong>Cô lập khoang tàu (bulkhead) chủ động đánh đổi thông lượng đỉnh của việc lô để bảo vệ độ trễ ổn định cho việc mặt tiền.</strong></li>
  <li><strong>Cái giá về kết nối Redis là có thật:</strong> chỉ riêng 4 đối tượng <code>Queue</code> và 4 <code>Worker</code> độc lập đã mở <strong>12 kết nối Redis</strong> (mỗi <code>Queue</code> 1 kết nối + mỗi <code>Worker</code> 2 kết nối: 1 kết nối lệnh thường và 1 <code>bclient</code> — kết nối Redis chuyên dùng để đứng chờ chặn trên các lệnh như <code>BZPOPMIN</code> đón job mới). Nếu bạn đẻ 20 hàng đợi vụn rồi chạy 3 container backend, số kết nối rỗi sẽ phình lên hàng trăm! Ở Demo 4 chúng ta sẽ tối ưu việc dùng chung kết nối.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chia hàng đợi theo tên Controller/tính năng thay vì đặc tính tải (Queue Sprawl).</strong> Nhiều nhóm đồ án tạo <code>bookings-queue</code>, <code>students-queue</code>, <code>rooms-queue</code>, <code>admin-queue</code>. Cách chia này không giải quyết được vấn đề gì: <code>bookings-queue</code> vẫn nhốt chung email xác nhận 15ms với lượt resize ảnh 4 giây, đồng thời nhân bản kết nối Redis và bảng giám sát. Hãy tách hàng đợi theo <em>lớp tài nguyên &amp; SLA</em> (I/O nhanh, hẹn giờ, CPU nặng, lô ban đêm), còn bên trong mỗi hàng đợi thì phân biệt nghiệp vụ bằng <code>job.name</code> (<code>email.booking-confirm</code>, <code>email.booking-cancel</code>).</p></div>

<h3>3. Thiết kế hệ thống ưu tiên (Priority) bên trong một hàng đợi — và vượt qua bẫy <code>priority: 0</code></h3>
<p>Khi đã có 4 làn tách biệt, lúc nào bạn vẫn nên dùng tuỳ chọn <code>priority</code> của BullMQ? Dùng <code>priority</code> <strong>bên trong CÙNG một hàng đợi khi nhiều loại việc dùng chung một nhóm tài nguyên và chung hạn mức bên ngoài, nhưng độ gấp nghiệp vụ khác nhau</strong>. Ở LabFlow Notify, làn <code>lf-email-tx</code> là ví dụ sách giáo khoa: mã OTP check-in (P1), email xác nhận/huỷ phòng (P2), job <code>email.reminder</code> do <code>lf-reminders</code> đẩy sang khi đến giờ (P4), thông báo mở danh sách chờ (P5) và bản tin tuần (P10) đều đi qua cùng một máy chủ SMTP và dùng chung một hạn mức gửi/giây. Nếu tách chúng thành nhiều hàng đợi tự gọi SMTP riêng thì <code>limiter</code> theo hàng đợi của BullMQ không thể giữ chung một trần SMTP; gom toàn bộ thư gửi ra vào <code>lf-email-tx</code> rồi phân tầng <code>priority</code> giải quyết gọn cả bảo vệ hạn mức lẫn thứ tự ưu tiên (còn nếu hàng đợi khác vẫn gọi SMTP trực tiếp, bạn phải chặn hạn mức SMTP ở tầng khác bằng bộ rate-limit dùng chung trên Redis).</p>
<p>Tuy nhiên, BullMQ 5 có một quy tắc nội bộ rất dễ vấp (đã kiểm chứng trực tiếp trong <code>interfaces/base-job-options.d.ts</code> của BullMQ 5.81.6): <strong><code>priority: 0</code> (giá trị mặc định khi bạn KHÔNG truyền <code>priority</code>) KHÔNG phải là "ưu tiên thấp nhất" — nó nghĩa là "không gắn ưu tiên", và BullMQ xếp các job đó vào danh sách <code>:wait</code> (hoặc <code>:paused</code>) kiểu <code>LIST</code>, nơi Worker LUÔN rút việc TRƯỚC khi đụng tới tập <code>:prioritized</code> kiểu <code>ZSET</code>!</strong></p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Quy tắc 1</span><span class="lz-t">Quên truyền priority (= 0)</span><span class="lz-d">Nằm trong Redis <code>LIST</code> (<code>:wait</code> / <code>:paused</code>). Được Worker rút chạy <strong>TRƯỚC TIÊN</strong>, vượt mặt mọi job có priority.</span></div>
  <div class="lz-step"><span class="lz-k">Quy tắc 2</span><span class="lz-t">Truyền priority rõ (1..2.097.151)</span><span class="lz-d">Nằm trong Redis <code>ZSET</code> (<code>:prioritized</code>). Số nguyên nhỏ chạy trước (<code>1</code> thắng <code>2</code> thắng <code>5</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Quy tắc 3</span><span class="lz-t">Con bug khi trộn lẫn</span><span class="lz-d">Chỉ cần một thành viên quên ghi <code>priority</code> cho bản tin tuần → nó chui vào <code>:wait</code> và nhảy lên trước cả OTP <code>priority: 1</code>!</span></div>
  <div class="lz-step"><span class="lz-k">Quy tắc 4</span><span class="lz-t">Hợp đồng sạch</span><span class="lz-d">Đặt <code>defaultJobOptions: { priority: 10 }</code> trên Queue VÀ buộc mọi lệnh <code>add()</code> đi qua hàm bọc <code>enqueueEmail()</code>.</span></div>
</div>

<p>Hãy nhìn tận mắt bẫy đó nổ ra — rồi biến mất — trên BullMQ 5.81.6 ở Demo 2:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Trích đoạn cốt lõi từ chay/job-10-1-thiet-ke/02-uu-tien-va-bay-priority-0.mjs</span>
const EMAIL_PRIORITY = Object.freeze({
  'email.checkin-otp': 1,
  'email.booking-confirm': 2,
  'email.waitlist-open': 5,
  'email.weekly-digest': 10,
});

async function enqueueEmail(queue, kind, payload) {
  const priority = EMAIL_PRIORITY[kind];
  if (!Number.isInteger(priority) || priority &lt; 1) {
    throw new Error('Unsupported email job kind: ' + kind);
  }
  return queue.add(kind, payload, { priority });
}

<span class="tok-comment">// Gắn priority mặc định &gt;= 1 cho Queue để không job nào lọt sang :wait (priority 0)</span>
const q = new Queue('lf10-prio-clean', {
  connection,
  defaultJobOptions: { priority: 10 },
});</code></pre>
<div class="out">=== PHAN A: BAY QUEN PRIORITY (mac dinh 0 nhay coc len truoc OTP p=1) ===
  getCountsPerPriority([0,1,2,5,10]) = {"0":1,"1":2,"2":2,"5":2,"10":0}
  Redis TYPE :paused=list | :prioritized=zset
  thu tu thuc thi: digest-QUEN-PRIO(p=0) -&gt; otp-1(p=1) -&gt; otp-2(p=1) -&gt; confirm-1(p=2) -&gt; confirm-2(p=2) -&gt; waitlist-1(p=5) -&gt; waitlist-2(p=5)

=== PHAN B: HOP DONG UU TIEN SACH (priority &gt;= 1 + defaultJobOptions=10) ===
  getCountsPerPriority([0,1,2,5,10]) = {"0":0,"1":2,"2":2,"5":2,"10":1}
  Redis TYPE :paused=none | :prioritized=zset
  thu tu thuc thi: otp-1(p=1) -&gt; otp-2(p=1) -&gt; confirm-1(p=2) -&gt; confirm-2(p=2) -&gt; waitlist-1(p=5) -&gt; waitlist-2(p=5) -&gt; digest-1(p=10)</div>

<p>Nhìn kỹ kết quả soi Redis giữa Phần A và Phần B: chỉ cần quên truyền <code>priority</code> cho đúng một job <code>digest-QUEN-PRIO</code>, Redis lập tức tạo khoá <code>:paused</code> kiểu <code>list</code> (<code>"0": 1</code>), và <code>digest-QUEN-PRIO(p=0)</code> nhảy lên chạy <strong>trước</strong> cả <code>otp-1(p=1)</code> lẫn <code>otp-2(p=1)</code>! Sang Phần B, <code>defaultJobOptions: { priority: 10 }</code> đi kèm hàm bọc <code>enqueueEmail()</code> giữ <code>"0": 0</code> và <code>:paused=none</code>, đảm bảo thứ tự chuẩn xác <code>P1 → P2 → P5 → P10</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Truyền số thập phân cho <code>priority</code> hoặc đọc mức ưu tiên từ request của client.</strong> BullMQ 5.81.6 chặn ngay số thực bằng lỗi <code>Error: Priority should not be float</code> (kiểm trực tiếp trong <code>classes/job.js</code>), chỉ nhận số nguyên từ <code>0</code> đến <code>2.097.151</code>. Hãy thiết kế bậc thang số nguyên gọn và có khoảng trống (<code>1, 2, 5, 10</code> — chừa sẵn 3, 4, 6–9 để sau này chèn thêm tính năng mà không phải đánh số lại), và <strong>tuyệt đối không</strong> đọc trường <code>priority</code> từ thân request HTTP do người dùng gửi lên.</p></div>

<h3>4. Thiết kế ma trận Retry, Backoff và Dead-Letter riêng cho từng hàng đợi</h3>
<p>Sai lầm phổ biến nhất trong đồ án sinh viên là dán một dòng <code>defaultJobOptions: { attempts: 5, backoff: { type: 'exponential', delay: 2000 } }</code> dùng chung cho tất cả mọi hàng đợi. Vì sao cách đó hỏng về mặt thiết kế? Bởi <strong>mỗi loại lỗi có hạn sử dụng và độ tốn tài nguyên khác hẳn nhau</strong>:</p>
<ul>
  <li><strong>Email giao dịch (<code>lf-email-tx</code>):</strong> Lỗi tạm như <code>SMTP 421</code> hay rớt mạng cần thử lại nhanh bằng chiến lược tự viết <strong>exponential có trần + jitter</strong> (<code>backoff: { type: 'capped-exp' }</code> với <code>baseMs: 2000, capMs: 15_000, jitter: 0.5</code> → độ trễ <code>2s → 4s → 8s → 15s</code>; lưu ý loại <code>type: 'exponential'</code> có sẵn của BullMQ <em>không có trần</em>, nên muốn chặn trần 15s bắt buộc tự viết <code>settings.backoffStrategy</code>). Ngược lại, mã <code>SMTP 550 User unknown</code> (hard bounce — hộp thư không tồn tại) thử lại 5 lần vẫn hỏng y nguyên ⇒ ném <code>UnrecoverableError</code> dừng ngay ở lần 1. <strong>Lưu ý sống còn về chống gửi trùng:</strong> BullMQ giao việc theo chuẩn <em>at-least-once</em> (ít nhất một lần), mà gửi email vốn <em>không</em> idempotent: <code>jobId</code> chỉ chặn đẩy trùng vào Redis, không chặn gửi trùng khi worker retry sau timeout đọc SMTP hay khi job bị <code>stalled</code>. Trước khi gửi, hãy kiểm tra và ghi một dòng vào bảng PostgreSQL <code>notification_log</code> có khoá duy nhất <code>UNIQUE (booking_id, kind, version)</code> — hoặc gửi kèm header <code>Idempotency-Key</code> nếu nhà cung cấp mail hỗ trợ (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Bài 3.2</a>). Với job <code>email.reminder</code> nhận từ làn nhắc lịch, nhớ kiểm tra thêm <code>Date.now() &gt;= job.data.bookingStartAtMs</code> trước khi gọi SMTP.</li>
  <li><strong>Nhắc lịch hẹn giờ (<code>lf-reminders</code>):</strong> Job nhắc lịch có <strong>hạn chót nghiệp vụ</strong>. Giả sử PostgreSQL hoặc đường dẫn gửi/điều phối thư gặp sự cố 2 tiếng trước ca lab 14:00, hoặc worker/Redis chết tới 16:10 mới chạy lại. Nếu để backoff gốc 2 giây với 4 lần thử, job đã chạy hết trong vài chục giây và rơi vào DLQ từ lâu — cơ chế trả <code>-1</code> không có đất phát huy! Vì thế, cần đặt <strong>backoff tính bằng phút</strong> (<code>attempts: 7</code>, các mốc <code>1m → 5m → 15m → 30m → 45m → 60m</code>, phủ ~2,6 giờ) kết hợp hai lớp bảo vệ hạn chót: (1) <strong>kiểm tra ngay đầu handler</strong> (<code>if (Date.now() &gt;= job.data.bookingStartAtMs) return { skipped: 'past-deadline' }</code>) để bắt các job chạy trễ do Redis/worker sập hoặc replay DLQ, và (2) <strong><code>backoffStrategy</code> nhận biết hạn chót</strong> trả về <code>-1</code> hễ <code>Date.now() + nextDelay &gt;= job.data.bookingStartAtMs</code> để BullMQ ngừng retry ngay lập tức.</li>
  <li><strong>Xử lý ảnh (<code>lf-media-cpu</code>):</strong> Lỗi <code>503</code> hay đứt kết nối lúc đẩy lên R2 rất đáng thử lại 2–3 lần. Nhưng tệp JPEG hỏng cấu trúc, sai magic bytes (byte nhận diện định dạng tệp) hay ảnh vượt trần kích thước phải ném <code>UnrecoverableError</code> ngay lần đầu để không đốt CPU VPS vô ích.</li>
  <li><strong>Báo cáo đêm (<code>lf-reports-batch</code>):</strong> Lúc 02:00 sáng chẳng có người dùng nào ngồi chờ xoay vòng. Làn này có thể retry thư thả cách nhau nhiều phút nếu PostgreSQL đang bảo trì ngắn, miễn là bước ghi kết quả cho ngày <code>reportDate</code> có tính idempotent (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Bài 3.2</a>).</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Hàng đợi</th>
      <th><code>attempts</code></th>
      <th>Chiến lược backoff</th>
      <th>Lỗi tạm (Cho retry)</th>
      <th>Lỗi dừng ngay (<code>UnrecoverableError</code> / <code>-1</code>)</th>
      <th>Lưu giữ &amp; DLQ</th>
      <th>Khoá idempotency</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>lf-email-tx</code></td>
      <td><code>5</code></td>
      <td>Tự viết <code>capped-exp</code> + jitter (<code>2s → 4s → 8s → trần 15s</code>)</td>
      <td>SMTP 421/450, <code>429</code>, <code>ETIMEDOUT</code>, <code>ECONNRESET</code></td>
      <td>SMTP 5xx (550/553 hard bounce), địa chỉ sai cú pháp, thiếu mẫu thư, <code>email.reminder</code> quá hạn</td>
      <td><code>removeOnComplete: { age: 86400, count: 2000 }</code>; lỗi cuối → <code>lf-dead-letter</code></td>
      <td><code>otp-&lt;id&gt;-&lt;nonce&gt;</code>, <code>confirm-&lt;id&gt;-v&lt;ver&gt;</code>, <code>rem-email-&lt;id&gt;-v&lt;ver&gt;-&lt;24h|2h&gt;</code> + khoá duy nhất <code>notification_log</code></td>
    </tr>
    <tr>
      <td><code>lf-reminders</code></td>
      <td><code>7</code></td>
      <td><strong>Deadline-aware tính bằng phút</strong> (<code>1m→5m→15m→30m→45m→60m</code>; trả <code>-1</code> quá <code>bookingStartAtMs</code>)</td>
      <td>Timeout đọc CSDL kiểm độ mới, lỗi tạm khi đẩy job sang <code>lf-email-tx</code></td>
      <td>Kiểm đầu handler <code>now &gt;= bookingStartAtMs</code>, <code>now + delay &gt;= bookingStartAtMs</code>, lịch đã huỷ/lệch version (bỏ qua êm)</td>
      <td>Cùng mức lưu giữ; ca quá hạn/hỏng đẩy sang <code>lf-dead-letter</code> để đối soát</td>
      <td><code>rem-&lt;bookingId&gt;-v&lt;ver&gt;-24h</code> / <code>-2h</code></td>
    </tr>
    <tr>
      <td><code>lf-media-cpu</code></td>
      <td><code>3</code></td>
      <td>Có sẵn <code>exponential</code> + jitter (<code>2s → 4s</code>)</td>
      <td>R2 <code>503</code>/<code>500</code>, đứt kết nối tải lên</td>
      <td>Ảnh JPEG/PNG hỏng, sai magic bytes, mất tệp gốc (404), vượt giới hạn pixel</td>
      <td><code>removeOnComplete: { age: 43200, count: 1000 }</code>; lỗi cuối → <code>lf-dead-letter</code></td>
      <td><code>media-&lt;bookingId&gt;-v&lt;ver&gt;</code> (object key R2 tất định)</td>
    </tr>
    <tr>
      <td><code>lf-reports-batch</code></td>
      <td><code>4</code></td>
      <td>Có sẵn <code>exponential</code> + jitter (<code>1m → 2m → 4m</code>)</td>
      <td>Hết kết nối CSDL tạm, DB khởi động lại</td>
      <td>Tham số ngày sai định dạng, lệch lược đồ dữ liệu</td>
      <td><code>removeOnComplete: { age: 604800, count: 200 }</code>; hỏng cuối phải bắn cảnh báo!</td>
      <td><code>report-&lt;YYYY-MM-DD&gt;</code> (upsert CSDL theo <code>report_date</code>)</td>
    </tr>
    <tr>
      <td><code>lf-dead-letter</code></td>
      <td><code>1</code></td>
      <td>Không tự retry (chờ kiểm tra &amp; chạy lại tay)</td>
      <td>—</td>
      <td>Lưu đủ ngữ cảnh có cấu trúc (<code>originalQueue</code>, <code>errorCategory</code>, <code>correlationId</code>)</td>
      <td>Giữ 30 ngày / tối đa 1.000 mục phục vụ phân tích sự cố</td>
      <td><code>dlq-&lt;originalQueue&gt;-&lt;originalJobId&gt;</code></td>
    </tr>
  </tbody>
</table>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Lỗi tạm thời và còn hạn</div><div class="lz-nsub">Ném <code>Error</code> thường → <code>backoffStrategy</code> của Worker tính độ trễ có jitter → job sang <code>:delayed</code> ZSET và tự lành.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Job nhắc lịch vượt hạn chót ca lab</div><div class="lz-nsub">Ngay đầu handler, <code>Date.now() &gt;= bookingStartAtMs</code> bỏ qua lập tức (bắt ca worker/Redis sập dậy trễ). Lúc retry, <code>backoffStrategy</code> trả <code>-1</code> khi <code>Date.now() + delay &gt;= bookingStartAtMs</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Lỗi vĩnh viễn / dữ liệu độc</div><div class="lz-nsub">Worker ném <code>UnrecoverableError</code> (SMTP 550, ảnh JPEG hỏng) → dừng ngay ở lần thử 1, không lãng phí lượt nào.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Lỗi kết thúc (<code>Boolean(job.finishedOn)</code>) → DLQ (không nguyên tử)</div><div class="lz-nsub">Sự kiện <code>worker.on('failed')</code> kiểm <code>job.finishedOn</code> rồi chuyển bản ghi có cấu trúc vào <code>lf-dead-letter</code>. Vì callback này <em>không nguyên tử</em> (worker chết giữa chừng sẽ sót không đẩy sang DLQ), hệ thống thật cần đối soát định kỳ bằng <code>queue.getFailed()</code> hoặc lưu qua bảng Outbox.</div></div></div>
</div>

<p>Demo 3 chạy đồng thời cả 7 tình huống hỏng, tự lành và dậy trễ đi qua 3 chính sách retry khác nhau (có jitter thật ở <code>capped-exp</code> và đủ 2 lớp chặn hạn chót ở <code>lf10-reminders</code>), rồi kiểm tra cấu trúc các bản ghi đã rơi vào <code>lf10-dead-letter</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Trích đoạn cốt lõi từ chay/job-10-1-thiet-ke/03-chinh-sach-retry-theo-hang-doi.mjs</span>
function createCappedExpBackoff({ baseMs, capMs, jitter = 0.5 }) {
  return (attemptsMade) =&gt; {
    const capped = Math.min(capMs, baseMs * 2 ** (attemptsMade - 1));
    const minDelay = capped * (1 - jitter);
    return Math.floor(minDelay + Math.random() * capped * jitter);
  };
}

<span class="tok-comment">// Worker nhắc lịch (hẹn giờ + kiểm CSDL rồi đẩy email.reminder sang lf-email-tx):</span>
<span class="tok-comment">// Lớp 1 (đầu handler) bắt ca dậy trễ sau khi worker/Redis sập; Lớp 2 (-1) chặn retry quá giờ</span>
const wRem = new Worker('lf10-reminders', async (job) =&gt; {
  const n = (remAttempts.get(job.id) ?? 0) + 1;
  remAttempts.set(job.id, n);
  if (job.data.bookingStartAtMs &amp;&amp; Date.now() &gt;= job.data.bookingStartAtMs) {
    return { skipped: 'past-deadline', attempt: n };
  }
  if (n === 1) throw new Error('DB_FRESHNESS_TIMEOUT');
  return { dispatchedToEmailTx: true, attempt: n };
}, {
  connection,
  concurrency: 2,
  settings: {
    backoffStrategy: (attemptsMade, _type, _err, job) =&gt; {
      const delayMs = DEMO_REMINDER_STEPS_MS[Math.min(attemptsMade - 1, DEMO_REMINDER_STEPS_MS.length - 1)];
      if (job?.data?.bookingStartAtMs &amp;&amp; Date.now() + delayMs &gt;= job.data.bookingStartAtMs) {
        return -1; <span class="tok-comment">// Đã quá giờ bắt đầu ca lab -&gt; DỪNG RETRY NGAY</span>
      }
      return delayMs;
    },
  },
});

<span class="tok-comment">// Chỉ chuyển sang DLQ khi là LỖI KẾT THÚC (job.finishedOn có giá trị)</span>
wEmail.on('failed', async (job, err) =&gt; {
  if (!job || !job.finishedOn) return;
  await forwardToDlq(qDlq, 'lf10-email-tx', job, err, 'PERMANENT_HARD_BOUNCE');
});</code></pre>
<div class="out">=== CHAY 7 JOB QUA 3 CHINH SACH RETRY KHAC NHAU ===
[email-tx]   DEAD email-bk-302 | attemptsMade=1/5 | reason="SMTP 550 5.1.1 User unknown (hard bounce)"
[reminders]  STOP rem-bk-303-v1 | attemptsMade=1/7 | bo retry (-1) vi qua han gio lab
[media-cpu]  DEAD media-bk-305 | attemptsMade=1/3 | reason="CORRUPT_JPEG: invalid SOI magic bytes"
[reminders]  SKIP rem-bk-307-late | attempt=1/7 | bo qua ngay dau handler (da qua gio lab)
[reminders]  OK   rem-bk-304-v1 | attempt=2/7 (con kip truoc gio lab -&gt; day lf-email-tx)
[media-cpu]  OK   media-bk-306 | attempt=2/3
[email-tx]   OK   email-bk-301 | attempt=3/5

=== SO LUONG VA CAU TRUC TRONG lf10-dead-letter (waiting=3) ===
  dlq-lf10-email-tx-email-bk-302 | from=lf10-email-tx | cat=PERMANENT_HARD_BOUNCE | attempts=1 | corr=req-e2
  dlq-lf10-reminders-rem-bk-303-v1 | from=lf10-reminders | cat=EXPIRED_BEFORE_NEXT_RETRY | attempts=1 | corr=req-r1
  dlq-lf10-media-cpu-media-bk-305 | from=lf10-media-cpu | cat=CORRUPT_MEDIA_PAYLOAD | attempts=1 | corr=req-m1</div>

<p>Hãy để ý ba điểm cực đắt trong output thật đó (một lần chạy trên máy soạn macOS arm64, Node v26.8.1). Thứ nhất, cả ba lỗi tạm thời (<code>media-bk-306</code>, <code>rem-bk-304-v1</code>, <code>email-bk-301</code>) đều tự hồi phục êm ái mà không làm bẩn DLQ, còn <code>rem-bk-307-late</code> (ca lab đã qua trước khi worker kịp thức dậy) bị bỏ qua sạch sẽ ngay đầu handler. Thứ hai, cả ba job vô vọng đều dừng gọn ở <code>attemptsMade=1</code> — tiết kiệm được <strong>12 lượt retry vô nghĩa</strong> — rồi đi vào <code>lf10-dead-letter</code> kèm đủ nhãn <code>from</code> (hàng đợi gốc), <code>cat</code> (nhóm lỗi) và <code>corr</code> (mã truy vết từ <a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Bài 9.2</a>). Thứ ba, hãy nhớ rõ giới hạn của <code>worker.on('failed')</code>: bước đẩy sang DLQ nằm trong sự kiện tiến trình nên <strong>không nguyên tử</strong> — nếu worker sập ngay sau khi BullMQ đánh dấu job lỗi, bản ghi sẽ nằm ở <code>:failed</code> mà chưa sang DLQ. Để DLQ chắc ăn trên production, cần chạy kèm tác vụ đối soát định kỳ đọc <code>queue.getFailed()</code> (chống trùng nhờ khoá <code>dlq-&lt;queue&gt;-&lt;jobId&gt;</code>) hoặc ghi lỗi kết thúc qua bảng Outbox.</p>

<h3>5. Khoá bản thiết kế thành hợp đồng có kiểm định tự động &amp; tính ngân sách VPS</h3>
<p>Một bản thiết kế chỉ nằm trên giấy hay file slide sẽ bị lệch sau hai tuần code: bạn A đặt tên hàng đợi <code>lf:email</code> (làm BullMQ nổ lỗi vì cấm dấu <code>:</code> trong tên hàng đợi — đã kiểm trong <code>classes/queue-base.js</code>), bạn B đặt <code>removeOnComplete: true</code> (âm thầm xoá mất khoá chống trùng <code>jobId</code> ngay khi job xong, như đã thấy ở <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Bài 6.2</a>), còn Redis thì quên đặt <code>maxmemory-policy noeviction</code> (xem <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">khoá Redis, Bài 9.2 — maxmemory</a>, và <a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Bài 8.3 của khoá này</a>).</p>
<p>Cách làm bài bản là mã hoá toàn bộ bản thiết kế thành <strong>một bảng cấu hình nguồn sự thật duy nhất (<code>LABFLOW_TOPOLOGY</code>) đi kèm cổng kiểm định lúc khởi động (<code>validateTopology()</code>)</strong> — chốt thống nhất <code>defaultJobOptions.priority: 10</code> (mặc định = mức thấp nhất) và chiến lược tự viết <code>backoff: { type: 'capped-exp' }</code> kèm <code>backoffConfig.capMs: 15_000</code> cho <code>lf-email-tx</code>, cùng <code>attempts: 7</code> với các mốc retry theo phút cho <code>lf-reminders</code>. Producer và Worker cùng import đúng bảng đó, và tiến trình sẽ từ chối khởi động nếu có bất kỳ cấu hình nào phạm luật. Demo 4 chạy cổng kiểm định lên cả một cấu hình cố tình sai lẫn bản thiết kế 5 hàng đợi của LabFlow Notify, sau đó đo dung lượng thật trên Redis 8.2.2 bằng <code>MEMORY USAGE</code> và chứng minh 5 <code>Queue</code> producer dùng chung đúng 1 kết nối <code>IORedis</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích đoạn cốt lõi từ chay/job-10-1-thiet-ke/04-kiem-dinh-ban-thiet-ke-topology.mjs</span>
function validateTopology(topology, redisEvictionPolicy) {
  const errors = [];
  const seenNames = new Set();
  if (redisEvictionPolicy !== 'noeviction') {
    errors.push('REDIS_POLICY: dang la "' + redisEvictionPolicy + '", bat buoc "noeviction"');
  }
  for (const [key, cfg] of Object.entries(topology)) {
    if (!cfg.name || cfg.name.includes(':')) {
      errors.push(key + ': ten hang doi "' + cfg.name + '" khong hop le (cam dau ":")');
    }
    if (seenNames.has(cfg.name)) errors.push(key + ': trung ten hang doi "' + cfg.name + '"');
    seenNames.add(cfg.name);
    const opts = cfg.defaultJobOptions ?? {};
    if (cfg.usesPriority &amp;&amp; (!Number.isInteger(opts.priority) || opts.priority &lt; 1)) {
      errors.push(key + ': bat usesPriority nhung defaultJobOptions.priority=' + opts.priority + ' (dinh bay priority 0)');
    }
    if (opts.backoff?.type === 'capped-exp' &amp;&amp; !(cfg.backoffConfig?.capMs &gt; 0)) {
      errors.push(key + ': dung capped-exp nhung thieu backoffConfig.capMs &gt; 0');
    }
    if (cfg.usesJobIdDedup &amp;&amp; opts.removeOnComplete === true) {
      errors.push(key + ': removeOnComplete=true se xoa mat khoa jobId dedup ngay khi xong');
    }
    if (!opts.removeOnComplete || !opts.removeOnFail) {
      errors.push(key + ': thieu tran luu giu removeOnComplete/removeOnFail -&gt; ro RAM Redis');
    }
  }
  return errors;
}</code></pre>
<div class="out">=== PHAN A: KIEM DINH CAU HINH LOI CO TINH (phai bi chan) ===
  [BLOCKED] REDIS_POLICY: dang la "allkeys-lru", bat buoc "noeviction"
  [BLOCKED] badQueue: ten hang doi "lf:email" khong hop le (cam dau ":")
  [BLOCKED] badQueue: bat usesPriority nhung defaultJobOptions.priority=undefined (dinh bay priority 0)
  [BLOCKED] badQueue: removeOnComplete=true se xoa mat khoa jobId dedup ngay khi xong
  [BLOCKED] badQueue: thieu tran luu giu removeOnComplete/removeOnFail -&gt; ro RAM Redis

=== PHAN B: KIEM DINH BAN THIET KE LABFLOW NOTIFY (5 HANG DOI) ===
  redis maxmemory-policy = noeviction | loi thiet ke = 0

=== PHAN C: DO KICH THUOC PAYLOAD MONG TREN REDIS 8.2.2 ===
  bull:lf-email-tx:confirm-BK-901-v1   -&gt; 788 bytes
  bull:lf-reminders:rem-BK-901-v1-24h  -&gt; 808 bytes
  bull:lf-media-cpu:media-BK-901-v1    -&gt; 827 bytes
  lf-reports-batch schedulers = 1 (key=nightly-lab-usage, pattern="0 2 * * *", tz=Asia/Ho_Chi_Minh)
  so ket noi Redis cho 5 Queue dung chung 1 sharedConn = 1</div>

<p>Bây giờ hãy làm một phép <strong>ước lượng sức chứa nhanh (back-of-the-envelope)</strong> từ đúng con số vừa đo (ghi rõ giả định để bạn tự tính lại cho app của mình!):</p>
<ul>
  <li><strong>Ngân sách RAM Redis:</strong> Mỗi job hash payload mỏng đo thật trên Redis 8.2.2 tốn <strong>~790–830 byte</strong>. Cộng thêm chi phí các tập chỉ mục (<code>:completed</code>, <code>:failed</code>, luồng <code>:events</code>), mỗi job tiêu khoảng <strong>~1,2–1,5 KB</strong>. Cộng đúng mọi trần lưu giữ trong <code>LABFLOW_TOPOLOGY</code>: email (<code>2.000 + 1.000 = 3.000</code>) + nhắc lịch (<code>2.000 + 1.000 = 3.000</code>) + ảnh (<code>1.000 + 500 = 1.500</code>) + báo cáo (<code>200 + 200 = 400</code>) + DLQ (<code>1.000 + 1.000 = 2.000</code>) = <strong>9.900 (~10.000) job lưu giữ × 1,5 KB ≈ 15 MB</strong>. Ngoài ra <em>phải cộng thêm</em> phần job đang chờ và <code>delayed</code> (không bị trần lưu giữ cắt): ví dụ có <code>2.000</code> lịch đặt phòng sắp tới, mỗi lịch có 2 job nhắc <code>24h</code>/<code>2h</code> trong <code>:delayed</code>, sẽ thêm <code>4.000 × 1,5 KB ≈ 6 MB</code> → tổng ước lượng khoảng <strong>~21 MB</strong>, vẫn rất gọn trong container Redis 256 MB trên VPS 6 GB! Ngược lại, nếu bạn nhét ảnh minh chứng 1,5 MB dạng base64 vào <code>job.data</code>, chỉ 1.000 job đã đốt 1,5 GB RAM (<a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">Bài 1.3</a>).</li>
  <li><strong>Ngân sách kết nối Redis (phía producer đã đo; phía worker là ước tính):</strong> Cho cả 5 <code>Queue</code> producer dùng chung một đối tượng <code>IORedis</code> tốn đúng <strong>1 kết nối</strong> (đo thật ở Demo 4). Phía Worker (4 Worker hoạt động, chưa mở trong Demo 4) có hai trường hợp rất khác nhau tuỳ cách truyền <code>connection</code>:
    <ul>
      <li><em>Trường hợp A — Truyền instance <code>IORedis</code> dùng chung cho các Worker:</em> BullMQ tái dùng kết nối đó cho lệnh thường và chỉ gọi <code>.duplicate()</code> thêm 1 kết nối chặn <code>bclient</code> cho mỗi Worker (kiểm trong <code>classes/worker.js</code>). Tổng <strong>ước tính = 1 + 4 = 5 kết nối</strong> nếu chạy chung 1 tiến trình, hoặc <strong>ước tính = 6 kết nối</strong> nếu tách container API (1 kết nối dùng chung) và container Worker (1 lệnh dùng chung + 4 <code>bclient</code>).</li>
      <li><em>Trường hợp B — Truyền object options <code>{ host, port, maxRetriesPerRequest: null }</code> riêng cho từng Worker:</em> Mỗi Worker tự mở 2 kết nối (1 lệnh + 1 <code>bclient</code>), nên 4 Worker tốn <strong>ước tính 8 kết nối</strong> (+ 1 kết nối producer dùng chung = <strong>ước tính 9 kết nối</strong>).</li>
    </ul>
  </li>
</ul>

<p>Ở <a href="/courses/background-jobs/learn?lessonSlug=job-10-2-xay-dung">Bài 10.2</a>, bạn sẽ đặt đúng hợp đồng TypeScript dưới đây vào tệp <code>src/queues/topology.ts</code> để Express, Outbox Relay, Worker Mailpit và Worker Sharp dùng chung một chuẩn <em>(đoạn TypeScript minh hoạ cấu trúc tệp — không chạy độc lập ở bài này; phần kiểm định cấu hình và đo Redis tương đương đã chạy thật ở Demo 4 phía trên)</em>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// src/queues/topology.ts — nguồn sự thật duy nhất cho producer &amp; worker ở Bài 10.2</span>
export const QUEUE_NAMES = {
  EMAIL_TX: 'lf-email-tx',
  REMINDERS: 'lf-reminders',
  MEDIA_CPU: 'lf-media-cpu',
  REPORTS_BATCH: 'lf-reports-batch',
  DEAD_LETTER: 'lf-dead-letter',
} as const;

export const EMAIL_PRIORITY = {
  'email.checkin-otp': 1,
  'email.booking-confirm': 2,
  'email.booking-cancel': 2,
  'email.reminder': 4, <span class="tok-comment">// Do lf-reminders đẩy sang sau khi kiểm độ mới CSDL</span>
  'email.waitlist-open': 5,
  'email.weekly-digest': 10, <span class="tok-comment">// Trùng defaultJobOptions.priority (mức thấp nhất)</span>
} as const;

export type EmailJobKind = keyof typeof EMAIL_PRIORITY;

export interface BookingEmailPayload {
  v: 1;
  bookingId: string;
  bookingVersion: number;
  bookingStartAtMs?: number; <span class="tok-comment">// Bắt buộc cho email.reminder để chặn gửi quá giờ</span>
  correlationId: string;
}

export interface MediaResizePayload {
  v: 1;
  bookingId: string;
  objectKey: string; <span class="tok-comment">// Chỉ truyền khoá R2 — tuyệt đối không nhét chuỗi base64!</span>
  correlationId: string;
}</code></pre>

<h3>6. Tình huống "nếu… thì sao", thực tế tại cuongthai.com, sự cố thật và góc nhìn kẻ xấu</h3>
<p>Trước khi chốt bất kỳ bản thiết kế nào, hãy tự tra hỏi nó bằng 4 câu <strong>"nếu… thì sao"</strong> sát thực tế:</p>
<ul>
  <li><strong>Nếu lúc 07:59 sáng trước giờ mở lab có 30 sinh viên cùng tải ảnh minh chứng 8 MB lên thì sao?</strong> Cả 30 job rơi vào <code>lf-media-cpu</code> (<code>concurrency: 2</code>). Thời gian xả hết còn tuỳ CPU VPS, ổ đĩa và tốc độ đẩy R2 (chưa chắc trước khi đo thật trên máy chủ ở Bài 10.2 — ví dụ <em>nếu giả định</em> mỗi ảnh 8 MB mất 1–2 giây thì 30 ảnh ở <code>concurrency: 2</code> cần khoảng <code>15 × (1–2s) ≈ 15–30 giây</code> mà không làm bùng RAM). Trong lúc đó, <code>lf-email-tx</code> chạy ở hàng đợi và suất concurrency riêng nên <code>email.checkin-otp</code> (P1) và <code>email.booking-confirm</code> (P2) không phải xếp sau hàng ảnh; tốc độ gửi chỉ còn phụ thuộc độ trễ vòng gửi SMTP.</li>
  <li><strong>Nếu một thành viên thêm job gửi bản tin tháng mới vào <code>lf-email-tx</code> mà quên truyền <code>priority</code> thì sao?</strong> Nhờ <code>LABFLOW_TOPOLOGY.emailTx</code> đã khoá thống nhất <code>defaultJobOptions.priority: 10</code> (mặc định = mức thấp nhất, ngang <code>email.weekly-digest</code>) và producer đi qua hàm <code>enqueueEmail()</code>, job đó không bao giờ rớt vào <code>priority: 0</code> (<code>:wait</code>) để nhảy mặt OTP, xác nhận, nhắc lịch hay danh sách chờ.</li>
  <li><strong>Nếu máy chủ gửi mail sập suốt 3 tiếng, tới lúc sống lại thì ca lab đã kết thúc rồi thì sao?</strong> Hãy nhìn thẳng vào <strong>đánh đổi</strong> của cấu hình nhanh: với <code>lf-email-tx</code> đặt <code>attempts: 5</code> và <code>capped-exp</code> (<code>2s → 4s → 8s → 15s</code>, <code>jitter: 0.5</code>), tổng 4 khoảng nghỉ chỉ vào khoảng <strong>~14,5–29 giây</strong> (cộng thời gian timeout của 5 lần kết nối SMTP, nên tổng thời gian hết 5 lượt chỉ quanh nửa phút tới một phút). Nghĩa là khi SMTP sập 3 giờ, toàn bộ email xác nhận sẽ đổ dồn vào <code>lf-dead-letter</code> sau chưa đầy 1 phút! Bạn có hai phương án vận hành rõ ràng: (a) giữ backoff ngắn để phát hiện lỗi nhanh, gắn <strong>cảnh báo khi DLQ tăng đột biến</strong> và chạy <strong>script replay DLQ hàng loạt</strong> sau khi SMTP hồi phục (chỉ chạy lại nhóm lỗi SMTP tạm, có <code>notification_log</code> chặn gửi trùng); hoặc (b) nới backoff cho email xác nhận (không phải OTP) lên vài chục phút (ví dụ <code>attempts: 8</code> trải dài theo phút) trong khi vẫn giữ OTP ngắn hạn. Còn với nhắc lịch, <code>lf-reminders</code> dùng backoff theo phút (<code>1m→5m→15m→30m→45m→60m</code>, trả <code>-1</code> khi quá <code>bookingStartAtMs</code>), và <em>cả</em> <code>lf-reminders</code> lẫn <code>email.reminder</code> trong <code>lf-email-tx</code> đều kiểm tra <code>Date.now() &gt;= bookingStartAtMs</code> ngay đầu handler — nên dù sập 3 tiếng hay replay DLQ trễ, thư nhắc quá giờ vẫn tuyệt đối bị bỏ qua.</li>
  <li><strong>Nếu sinh viên huỷ lịch đặt phòng chỉ 5 giây sau khi vừa bấm đặt thì sao?</strong> Vì <code>lf-reminders</code> dùng <code>jobId</code> gắn phiên bản (<code>rem-&lt;bookingId&gt;-v&lt;ver&gt;-24h</code>) và Worker đọc lại trạng thái lịch mới nhất từ PostgreSQL trước khi đẩy <code>email.reminder</code> sang <code>lf-email-tx</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-4-3-nhac-lich">Bài 4.3</a>), lời nhắc cũ bị loại sạch — ngay cả khi đang rơi vào cửa sổ đua (active race).</li>
</ul>

<div class="note-ct"><p><strong>Liên hệ trực tiếp với thực tế vận hành cuongthai.com:</strong> Mọi quy tắc trong bản thiết kế này đều xuất phát từ những bài học thật trên một <strong>VPS 6 GB RAM</strong> duy nhất (Cloudflare → Nginx → Docker Compose chạy Next.js, Express, PostgreSQL và Redis): (1) Cloudflare cắt request HTTP sau <strong>~100–125 giây (lỗi 524)</strong> nên xử lý ảnh và báo cáo bắt buộc rời khỏi request; (2) tính năng AI trên <code>cuongthai.com</code> phân model <strong>theo loại VIỆC chứ không theo module</strong>, và đặt trần tiền ngày hai mức (mức mềm cắt việc chạy nền trước, mức cứng mới cắt tất cả) — đúng tinh thần cô lập khoang tàu giữa <code>lf-email-tx</code> và <code>lf-reports-batch</code>; (3) sự cố ngày <strong>10/10/2026</strong> khi chạy dev/test với khoá thật để lại 98 tệp rác trên bucket R2 production và bắn email báo cáo thật ra địa chỉ giả gây hàng chục thư trả về — nhắc ta ngay từ bản vẽ phải phân loại SMTP 5xx thành <code>UnrecoverableError</code> và tách hộp cát Mailpit/R2 cho môi trường dev/test; và (4) sự cố phát hành app desktop ngày <strong>19–20/08/2026</strong> (tăng 11 số phiên bản trong 4,5 giờ và dựng trùng vì <code>concurrency:</code> của GitHub Actions chỉ xếp hàng chứ không chặn trùng) khẳng định mọi hàng đợi phải chốt sẵn quy ước <code>jobId</code> tất định và lớp idempotency CSDL ngay trong hợp đồng thiết kế.</p></div>

<p>Hai tài liệu kỹ thuật kinh điển từ các đội ngũ lớn càng củng cố lý do ta phải thiết kế sẵn cảnh báo và idempotency ngay từ bước này. Trong <strong>sự cố cơ sở dữ liệu GitLab.com ngày 31/01/2017</strong> (postmortem chính thức công bố ngày 10/02/2017 trên <code>about.gitlab.com</code>), tác vụ sao lưu định kỳ <code>pg_dump</code> đã hỏng âm thầm do lệch phiên bản trong khi email báo lỗi bị chặn bởi DMARC — chứng minh rằng một làn chạy đêm như <code>lf-reports-batch</code> rất nguy hiểm nếu lỗi kết thúc chỉ nằm im trong tập <code>failed</code> mà không có kênh báo động độc lập. Và trong <strong>bài blog kỹ thuật năm 2017 của Stripe về idempotency</strong> (<code>stripe.com/blog/idempotency</code>), Stripe chỉ rõ mọi chính sách retry chỉ an toàn khi đi kèm khoá idempotency — đó là lý do cột cuối ("Khoá idempotency") của ma trận thiết kế ở Mục 4 luôn gắn liền mỗi hàng đợi <code>attempts &gt; 1</code> với một khoá chống trùng rõ ràng (cộng thêm ràng buộc duy nhất như <code>notification_log</code> cho các tác dụng phụ không tự idempotent).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy (Góc nhìn kẻ xấu) — Tấn công làm kiệt CPU bằng ảnh độc (Poison-Image DoS) &amp; Giả mạo ưu tiên (Priority Spoofing).</strong> Một kẻ xấu có tài khoản sinh viên có thể gửi liên tiếp 50 ảnh cố tình bị hỏng hoặc "bom giải nén" (decompression bomb — tệp nén vài chục KB nhưng giải nén ra hàng trăm MB RAM) để làm sập worker, hoặc chèn <code>"priority": 1</code> vào JSON gửi lên, hay đăng ký hàng loạt địa chỉ email giả để khuếch đại bão retry đốt hạn mức SMTP. <strong>Cách phòng ngay từ tầng thiết kế:</strong> (1) nhốt xử lý ảnh trong <code>lf-media-cpu</code> với <code>concurrency: 2</code> và kiểm dung lượng + magic bytes trước khi đẩy hàng đợi; (2) ném <code>UnrecoverableError</code> cho ảnh hỏng và SMTP 5xx để payload độc chết ngay lần 1; (3) ánh xạ <code>jobName → priority</code> hoàn toàn phía server (không tin bất kỳ trường ưu tiên nào từ client); và (4) chặn tần suất theo người dùng/IP ngay ở cửa API trước khi job kịp chạm tới Redis.</p></div>

<h3>7. 🏢 Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Viết ADR thiết kế hàng đợi 1 trang trước khi code:</strong> Trước khi mở PR tạo hàng đợi mới, kỹ sư backend viết một bản Architecture Decision Record (ghi chép quyết định kiến trúc) chứa đúng hai bảng ở Mục 1 và Mục 4: tên hàng đợi, lưu lượng dự kiến, SLA, concurrency, chính sách retry, ai trực DLQ và trần RAM Redis.</li>
  <li><strong>Quy ước đặt tên &amp; đánh phiên bản payload chặt chẽ:</strong> Dùng chữ thường nối gạch ngang <code>&lt;dịch-vụ&gt;-&lt;lớp-tải&gt;</code> (tuyệt đối cấm dấu <code>:</code>), đặt sẵn trường <code>v: 1</code> trong mọi payload để đổi cấu trúc dữ liệu không sập lúc deploy (<a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Bài 8.4</a>), và chỉ truyền ID thực thể + <code>correlationId</code>.</li>
  <li><strong>Tập trung cấu hình vào một module + chốt kiểm lúc khởi động:</strong> Xuất tên hàng đợi, <code>defaultJobOptions</code> và các hàm bọc đẩy job từ một tệp duy nhất, đồng thời chạy <code>validateTopology()</code> ngay lúc bật server (báo lỗi và dừng ngay nếu Redis không phải <code>noeviction</code> hoặc thiếu trần <code>removeOnComplete</code>/<code>removeOnFail</code>).</li>
  <li><strong>Tách tiến trình/container Worker CPU khỏi Worker I/O:</strong> Dù lúc lập trình trên máy cá nhân bạn có thể gom chung trong Docker Compose (<a href="/courses/background-jobs/learn?lessonSlug=job-10-3-van-hanh">Bài 10.3</a>), việc tách sẵn <code>lf-media-cpu</code> thành hàng đợi riêng giúp sau này bạn đẩy nó sang một container giới hạn CPU/RAM riêng — bảo vệ worker email khỏi tranh CPU, nghẽn <code>libuv</code> threadpool và nguy cơ OOM kéo sập cả tiến trình (cũng như mọi tác vụ JS đồng bộ nặng nếu có) — mà không phải sửa một dòng code nào ở phía Express producer.</li>
  <li><strong>Ba câu hỏi bắt buộc khi review PR thêm job mới:</strong> <em>(a) Job này chạy hai lần thì có hậu quả gì không? (b) Job này hỏng 5 lần liên tiếp thì rơi đi đâu và ai biết? (c) Nếu có 1.000 job loại này ập tới cùng lúc, nó có chặn việc mặt tiền khẩn cấp nhất không?</em></li>
</ul>

<h3>8. 🎯 Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Thực tập / Fresher — OJT] "Sao không đẩy tất cả việc chạy nền của app đặt phòng vào chung một hàng đợi BullMQ rồi tăng <code>concurrency</code> lên cho gọn?"</strong>
    <p><em>Trả lời mẫu:</em> Nhồi chung một hàng đợi gây nghẽn đầu hàng (Head-of-Line Blocking) và dính chùm lỗi: một đợt tải ảnh minh chứng nặng CPU hay báo cáo đêm chạy chậm sẽ chiếm hết suất concurrency làm chậm email OTP/xác nhận, còn khi SMTP trả <code>429</code> bóp tốc độ hàng đợi thì xử lý ảnh cũng bị treo lây. Tách thành 4 hàng đợi theo đặc tính tải (<code>email-tx</code>, <code>reminders</code>, <code>media-cpu</code>, <code>reports-batch</code>) giúp cô lập độ trễ, concurrency và chính sách retry.</p>
    <p><em>Câu hỏi đào sâu "Vì sao?":</em> "Vậy sao không tạo hẳn 20 hàng đợi, mỗi API một hàng đợi cho tách bạch hẳn?" — Vì mỗi <code>Worker</code> của BullMQ mở thêm kết nối Redis chặn chờ riêng và tăng chi phí vận hành/giám sát; gom theo lớp tài nguyên &amp; SLA giữ số kết nối gọn mà vẫn đảm bảo cô lập.</p>
    <p><em>Lỗi hay gặp:</em> Trả lời "chia nhiều hàng đợi lúc nào cũng chạy nhanh hơn" — thực tế Demo 1 cho thấy tổng thời gian xong 12 job tăng từ <code>417ms</code> lên <code>753ms</code>; cô lập khoang tàu đánh đổi tốc độ lô để bảo vệ <em>độ trễ của việc khẩn</em>.</p>
  </li>
  <li><strong>[Junior — 1–2 năm] "Trong hàng đợi email của nhóm em, OTP đặt <code>priority: 1</code>, xác nhận đặt <code>priority: 2</code>, thế mà một job bản tin mới thêm lại chạy TRƯỚC cả OTP. Tại sao?"</strong>
    <p><em>Trả lời mẫu:</em> Trong BullMQ 5, không truyền <code>priority</code> đồng nghĩa mặc định <code>priority: 0</code> — job đi vào danh sách <code>:wait</code> kiểu <code>LIST</code> thay vì tập <code>:prioritized</code> kiểu <code>ZSET</code>, và Worker luôn rút sạch <code>:wait</code> trước khi đọc <code>:prioritized</code>. Cách trị dứt điểm là đặt <code>defaultJobOptions: { priority: 10 }</code> trên hàng đợi và ép mọi nơi gọi qua hàm bọc bắt buộc số nguyên <code>priority &gt;= 1</code>.</p>
    <p><em>Câu hỏi đào sâu "Vì sao?":</em> "Khi nào dùng <code>priority</code> trong cùng một hàng đợi, khi nào phải tách hàng đợi riêng?" — Dùng <code>priority</code> khi các việc dùng chung lớp tài nguyên và chung hạn mức bên ngoài (như OTP và email xác nhận cùng chia sẻ hạn mức SMTP); tách hàng đợi riêng khi khác nhau về CPU/RAM, trần concurrency hoặc <code>lockDuration</code>.</p>
    <p><em>Lỗi hay gặp:</em> Tưởng <code>priority: 0</code> là ưu tiên thấp nhất, hoặc tưởng job ưu tiên cao sẽ ngắt ngang (preempt) một job chậm đang chạy dở (ưu tiên trong BullMQ chỉ quyết định thứ tự <em>lấy ra</em>, không ngắt ngang job đang chạy).</p>
  </li>
  <li><strong>[Mid — 2–3 năm] "Bạn thiết kế chính sách retry khác nhau thế nào cho email xác nhận, nhắc lịch trước 2 giờ và resize ảnh minh chứng?"</strong>
    <p><em>Trả lời mẫu:</em> Email xác nhận dùng <code>capped-exp</code> tự viết + jitter (ví dụ 5 lần, <code>2s → 4s → 8s → trần 15s</code> vì <code>exponential</code> có sẵn không có trần), chặn gửi trùng bằng khoá duy nhất trên bảng <code>notification_log</code> và ném <code>UnrecoverableError</code> cho SMTP 5xx hard bounce. Nhắc lịch dùng retry tính bằng phút (<code>attempts: 7</code>, <code>1m→5m→15m→30m→45m→60m</code>), kiểm tra <code>Date.now() &gt;= bookingStartAtMs</code> ngay đầu handler (bắt ca worker/Redis sập dậy trễ) và dùng <code>backoffStrategy</code> nhận biết hạn chót trả <code>-1</code> nếu <code>Date.now() + nextDelay &gt;= bookingStartAtMs</code> trước khi đẩy <code>email.reminder</code> sang <code>lf-email-tx</code>. Resize ảnh giới hạn 3 lượt, chỉ retry lỗi mạng/503 từ R2 và ném <code>UnrecoverableError</code> ngay cho tệp ảnh hỏng. Lỗi kết thúc (kiểm bằng <code>job.finishedOn</code>) chuyển sang DLQ kèm đối soát định kỳ bằng <code>getFailed()</code> để chống sót khi worker chết giữa chừng.</p>
    <p><em>Câu hỏi đào sâu "Vì sao?":</em> "Vì sao phải kiểm <code>job.finishedOn</code> trong <code>worker.on('failed')</code>?" — Vì BullMQ bắn sự kiện <code>failed</code> ở <em>mọi</em> lần thử hỏng chứ không chỉ lần cuối; nếu bỏ qua kiểm tra này, một job thử 5 lần sẽ đẻ ra 5 bản ghi DLQ trùng và 5 lần hú còi cảnh báo.</p>
    <p><em>Lỗi hay gặp:</em> Dùng chung một cấu hình exponential backoff cho mọi hàng đợi, hoặc quên rằng <code>removeOnComplete: true</code> sẽ xoá luôn khoá chống trùng <code>jobId</code> ngay khi job vừa hoàn tất.</p>
  </li>
  <li><strong>[Senior — 3+ năm] "Khi nhóm đông người lên, làm sao ngăn cấu hình hàng đợi bị trôi lệch và tránh Redis tràn RAM trên một VPS hạn chế?"</strong>
    <p><em>Trả lời mẫu:</em> Tập trung toàn bộ định nghĩa hàng đợi vào một module topology duy nhất kèm hàm kiểm định lúc khởi động (boot validator) chặn tên chứa <code>:</code>, chặn <code>priority: 0</code> ở làn ưu tiên, bắt buộc có trần <code>removeOnComplete</code>/<code>removeOnFail</code> (cấm <code>true</code> khi dùng <code>jobId</code> dedup), giữ payload mỏng chỉ chứa ID (~1 KB/job), dùng chung 1 kết nối <code>IORedis</code> cho các producer và kiểm tra trực tiếp <code>CONFIG GET maxmemory-policy</code> phải là <code>noeviction</code>. Đi kèm tính nhẩm dung lượng (số job giữ lại × ~1,5 KB) và cảnh báo độ dài hàng đợi/DLQ.</p>
    <p><em>Câu hỏi đào sâu "Vì sao?":</em> "Sao không bật <code>allkeys-lru</code> cho Redis để khỏi lo lỗi hết bộ nhớ?" — Với <code>allkeys-lru</code>, Redis sẽ âm thầm xoá khoá lock, hash dữ liệu job hoặc bộ đếm limiter của BullMQ, gây job treo, chạy trùng tác dụng phụ và mất việc không dấu vết; <code>noeviction</code> báo lỗi rõ ràng để cơ chế chống quá tải và giám sát bắt được.</p>
    <p><em>Lỗi hay gặp:</em> Đối xử với Redis chạy BullMQ giống Redis cache tạm và để mặc định chính sách đuổi khoá hoặc không giới hạn số job hoàn tất lưu lại.</p>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
  <li>Chạy <code>node chay/job-10-1-thiet-ke/01-mot-hang-doi-vs-bon-hang-doi.mjs</code>. Tạo một bản sao, tăng thời gian mô phỏng của <code>media.resize</code> từ <code>180</code> lên <code>360</code> ms rồi chạy lại — so sánh mức tăng thời gian chờ của <code>email.confirm</code> giữa Phần A (1 hàng đợi) và Phần B (4 hàng đợi).</li>
  <li>Chạy <code>node chay/job-10-1-thiet-ke/02-uu-tien-va-bay-priority-0.mjs</code>. Thêm <code>'email.booking-cancel': 2</code> vào <code>EMAIL_PRIORITY</code> <em>và</em> thêm dòng <code>await enqueueEmail(q, 'email.booking-cancel', { tag: 'cancel-1' });</code> vào Phần B rồi chạy lại — kiểm chứng thứ tự thực thi đúng là <code>otp → confirm/cancel → waitlist → digest</code> (<code>otp-1 → otp-2 → confirm-1 → confirm-2 → cancel-1 → waitlist-1 → waitlist-2 → digest-1</code>), trong khi <code>getCountsPerPriority</code> vẫn giữ <code>"0": 0</code> và <code>"2": 3</code>.</li>
  <li>Chạy <code>node chay/job-10-1-thiet-ke/03-chinh-sach-retry-theo-hang-doi.mjs</code>. Quan sát vì sao <code>rem-bk-307-late</code> bị bỏ qua ngay đầu handler (<code>SKIP</code>), vì sao <code>rem-bk-303-v1</code> dừng ngay ở <code>attemptsMade=1/7</code> (<code>-1</code>), còn <code>rem-bk-304-v1</code> thành công ở <code>2/7</code>. Thử nới hạn chót của <code>rem-bk-303-v1</code> từ <code>now + 90</code> lên <code>now + 600</code> và xác nhận job đó tự lành thay vì rơi sang <code>lf10-dead-letter</code>.</li>
  <li>Chạy <code>node chay/job-10-1-thiet-ke/04-kiem-dinh-ban-thiet-ke-topology.mjs</code>, sau đó tự viết tệp <code>docs/queue-design.md</code> cho đề tài dự án cuối khoá bạn đã chọn (LabFlow Notify hoặc 1 trong 4 biến thể): ghi đủ 4+1 hàng đợi, bảng ưu tiên, ma trận retry/DLQ và 5 dòng ước lượng RAM Redis để sẵn sàng lập trình ở <a href="/courses/background-jobs/learn?lessonSlug=job-10-2-xay-dung">Bài 10.2</a>.</li>
</ol>
<p><strong>Đạt khi:</strong> cả 4 script thoát sạch với mã <code>0</code> trên máy bạn, bạn tự tái hiện được cú nhảy cóc của <code>priority: 0</code> lẫn cú dừng <code>-1</code> quá hạn chót, và tệp <code>docs/queue-design.md</code> chốt rõ tên hàng đợi (không dấu <code>:</code>), tầng ưu tiên, quy tắc retry/<code>UnrecoverableError</code> cùng trần lưu giữ.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Queue Topology (Bản đồ hàng đợi)</span><span class="v">Bức tranh tổng thể quy định có bao nhiêu hàng đợi, loại việc nào đi vào đâu và Worker gắn vào làn nào.</span></div>
  <div class="kv"><span class="k">Bulkhead Isolation (Cô lập khoang tàu)</span><span class="v">Tách các nhóm việc sang hàng đợi/worker độc lập để cơn bão tải hoặc lỗi ở một làn không đánh chìm làn khác.</span></div>
  <div class="kv"><span class="k">Queue Sprawl (Đẻ tràn lan hàng đợi)</span><span class="v">Tạo quá nhiều hàng đợi vụn (ví dụ mỗi controller một cái), làm phình kết nối Redis chặn chờ và gánh nặng vận hành mà không cô lập đúng chỗ.</span></div>
  <div class="kv"><span class="k">Priority 0 Trap (Bẫy ưu tiên bằng 0)</span><span class="v">Quy tắc của BullMQ: job không ghi ưu tiên (<code>0</code>) nằm ở <code>:wait</code> và luôn được rút chạy TRƯỚC mọi job trong <code>:prioritized</code> (<code>priority &gt;= 1</code>).</span></div>
  <div class="kv"><span class="k">Deadline-Aware Backoff (Lùi dần nhận biết hạn chót)</span><span class="v">Hàm <code>backoffStrategy</code> tuỳ biến trả về <code>-1</code> để ngừng retry ngay khi lần thử kế vượt quá mốc giờ nghiệp vụ (như giờ bắt đầu ca lab).</span></div>
  <div class="kv"><span class="k">UnrecoverableError (Lỗi không thể phục hồi)</span><span class="v">Lớp lỗi của BullMQ báo hiệu lỗi vĩnh viễn (SMTP 550, ảnh hỏng) để bỏ qua toàn bộ lượt thử lại còn dư ngay lập tức.</span></div>
  <div class="kv"><span class="k">Dead-Letter Queue — DLQ (Hàng đợi thư chết)</span><span class="v">Hàng đợi chuyên giữ các bản ghi lỗi kết thúc có cấu trúc (hàng đợi gốc, nhóm lỗi, mã truy vết) để soi nguyên nhân và chạy lại an toàn.</span></div>
  <div class="kv"><span class="k">Topology Contract (Hợp đồng bản đồ hàng đợi)</span><span class="v">Module cấu hình nguồn sự thật duy nhất đi kèm bộ kiểm định lúc khởi động, ngăn lệch tên hàng đợi, ưu tiên, trần lưu giữ và <code>noeviction</code> giữa producer và worker.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Tách hàng đợi theo <strong>đặc tính tài nguyên, phạm vi rate limit, trần concurrency và độ nhạy trễ (SLA)</strong> — tuyệt đối không tách theo tên controller Express.</li>
  <li><strong>Bản đồ 4 + 1 của LabFlow Notify</strong> (<code>lf-email-tx</code>, <code>lf-reminders</code>, <code>lf-media-cpu</code>, <code>lf-reports-batch</code>, <code>lf-dead-letter</code>) giảm ~4,5 lần độ trễ chờ của email xác nhận trong Demo 1 mà vẫn giữ gọn kết nối Redis (1 kết nối producer dùng chung đã đo + ước tính 4–5 kết nối worker nếu dùng chung instance <code>IORedis</code>, hoặc ước tính 8 kết nối worker nếu mỗi worker tự mở bằng options).</li>
  <li>Dùng <strong>tách hàng đợi (bulkhead)</strong> giữa các lớp tài nguyên khác nhau, và dùng <strong>ưu tiên số nguyên (<code>&gt;= 1</code>)</strong> bên trong cùng một hàng đợi khi các việc dùng chung hạn mức bên ngoài (gom cả <code>email.reminder</code> vào <code>lf-email-tx</code>); luôn đặt <code>defaultJobOptions.priority: 10</code> (mức thấp nhất) để triệt tiêu bẫy <code>priority: 0</code>.</li>
  <li>May đo <strong>retry và backoff riêng từng làn</strong>: <code>capped-exp</code> tự viết + jitter (kèm bảng <code>notification_log</code> chống gửi trùng) cho email giao dịch, backoff theo phút + kiểm hạn chót đầu handler cho nhắc lịch, ném <code>UnrecoverableError</code> cho ảnh hỏng và SMTP 5xx hard bounce, và đẩy DLQ khi <code>Boolean(job.finishedOn)</code> đúng (kèm đối soát <code>getFailed()</code> để chống sót).</li>
  <li>Khoá bản thiết kế bằng <strong>bộ kiểm định cấu hình lúc khởi động</strong> kiểm tra <code>noeviction</code>, tên hàng đợi không chứa <code>:</code>, trần lưu giữ có giới hạn (không đặt <code>removeOnComplete: true</code> khi dùng <code>jobId</code> dedup), và payload mỏng ~1 KB.</li>
  <li>Bước tiếp theo: sang <a href="/courses/background-jobs/learn?lessonSlug=job-10-2-xay-dung">Bài 10.2</a> bạn sẽ dựng thật producer, worker gửi email qua Mailpit, worker resize ảnh và Outbox relay dựa trên đúng bản thiết kế này — rồi đóng gói Docker Compose &amp; diễn tập sự cố ở <a href="/courses/background-jobs/learn?lessonSlug=job-10-3-van-hanh">Bài 10.3</a> và tổng kết câu chuyện phỏng vấn ở <a href="/courses/background-jobs/learn?lessonSlug=job-10-4-tong-ket">Bài 10.4</a>.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ</span><span class="lc-sub">Tra cứu tuỳ chọn hàng đợi, hàng đợi ưu tiên, chiến lược backoff tuỳ biến, bộ giới hạn tần suất và job scheduler trong BullMQ 5.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn taskforcesh/bullmq trên GitHub</span><span class="lc-sub">Đọc thẳng giao diện TypeScript và script Lua đứng sau cơ chế điều tuyến priority, kiểm tra tên hàng đợi và chuyển trạng thái retry.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Tham khảo chuẩn về <code>maxmemory-policy noeviction</code>, lệnh <code>MEMORY USAGE</code>, <code>CLIENT LIST</code>, List và Sorted Set.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Thiết kế API bền vững với idempotency (2017)</span><span class="lc-sub">Bài viết kỹ thuật gốc giải thích vì sao mọi chính sách retry đều phải đi đôi với khoá idempotency tất định.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Báo cáo sự cố cơ sở dữ liệu GitLab.com (31/01/2017)</span><span class="lc-sub">Postmortem chính thức cho thấy việc định kỳ hỏng âm thầm cộng email cảnh báo bị chặn có thể dẫn tới hậu quả nghiêm trọng ra sao.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.2 — Building producers and workers|||10.2 — Dựng producer và worker",
      slug: "job-10-2-xay-dung",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiện thực đầy đủ LabFlow Notify từ bản thiết kế 4+1 hàng đợi: Producer ghi nguyên tử bằng Outbox và Relay, Email Worker nối Mailpit có chốt an toàn chống gửi nhầm và chống trùng 2 lớp, Media Resize Worker kiểm magic bytes chống bom ảnh và ghi key R2 tất định, cùng tiến trình Worker tắt êm.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.2 · Capstone — Producers, Outbox, Mailpit &amp; Media Workers</span>
<h2>Turn the queue blueprint into real producers, Outbox Relay, Mailpit email, and image-resize workers</h2>
<p class="lead">In <a href="/courses/background-jobs/learn?lessonSlug=job-10-1-thiet-ke">Lesson 10.1</a>, you locked down the 4+1 queue topology for <strong>LabFlow Notify</strong>. Now we write the actual code that makes it run: a transactional Outbox Producer and Relay that never lose or duplicate booking events, an Email Worker wired safely to Mailpit with two-layer deduplication, a Sharp + Cloudflare R2 Media Resize Worker that rejects corrupt payloads before decoding, and a unified worker runtime with clean graceful shutdown.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">Node.js 13.2 — BullMQ basics (Queue, Worker, Job)</a>, <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">API Design 12.5 — Cache, transactional outbox, and notification queue</a>, <a href="/courses/media-processing/learn?lessonSlug=mp-1-3-resize">Media Processing 1.3 — Sharp resize() and fit modes</a>, and <a href="/courses/media-processing/learn?lessonSlug=mp-5-3-jobs">Media Processing 5.3 — Background media jobs and orphan files</a>: introductory BullMQ classes, conceptual outbox flow, Sharp fit parameters, and general background-media states.</p></div>
<p>Within this course, <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Lesson 6.2</a> already proved PostgreSQL/Prisma Outbox internals, and <a href="/courses/background-jobs/learn?lessonSlug=job-10-1-thiet-ke">Lesson 10.1</a> defined <code>src/queues/topology.ts</code>. Here we wire all of those contracts into <strong>one cohesive, runnable LabFlow Notify codebase</strong> — ready to package into Docker Compose, monitor, and chaos-test in <a href="/courses/background-jobs/learn?lessonSlug=job-10-3-van-hanh">Lesson 10.3</a>.</p>

<h3>1. Codebase architecture of LabFlow Notify — clean boundaries between Producer, Relay, and Workers</h3>
<p>Think of LabFlow Notify like a <strong>photo-printing studio paired with an in-house post room</strong>:</p>
<ul>
  <li><strong>Producer + Outbox (the two-copy receipt desk):</strong> Whenever a student books a lab room, the desk stamps the booking ledger and the dispatch slip in <em>one single stroke</em> (one database transaction). You can never have a confirmed booking with a missing dispatch slip, nor a cancelled booking that accidentally leaves a slip behind.</li>
  <li><strong>Mailpit (the glass training mailbox):</strong> While developing and testing, the mail carrier (your Email Worker) still speaks genuine SMTP protocol — validating headers, recipients, and HTML templates — but every envelope drops safely inside a local glass box on your laptop instead of flying out to 500 real student inboxes.</li>
  <li><strong>Media Resize Worker (the darkroom with a door inspector):</strong> Before feeding film into the expensive cutting machine (Sharp CPU &amp; RAM), an inspector at the door checks the raw strip's signature (magic bytes) and dimensions, rejects fake or booby-trapped files on attempt 1, and stores finished prints in deterministically labeled slots so retries overwrite cleanly with zero orphan files.</li>
</ul>

<p>Here is how every piece from <code>src/queues/topology.ts</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-10-1-thiet-ke">Lesson 10.1</a>) maps cleanly onto files in your Node.js/TypeScript repository:</p>
<table>
  <thead>
    <tr>
      <th>Module path</th>
      <th>Role</th>
      <th>Depends on</th>
      <th>Key invariant</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>src/queues/topology.ts</code></td>
      <td>Single source of truth for 4+1 queue names, priority tiers, payloads, and boot validator</td>
      <td><code>bullmq</code>, <code>ioredis</code></td>
      <td>No <code>:</code> in queue names; <code>defaultJobOptions.priority: 10</code> on <code>lf-email-tx</code>; Redis <code>noeviction</code></td>
    </tr>
    <tr>
      <td><code>src/producers/booking.service.ts</code></td>
      <td>Writes <code>bookings</code> + <code>outbox_events</code> inside one DB transaction</td>
      <td>Prisma / PostgreSQL</td>
      <td><strong>Never</strong> calls <code>queue.add()</code> directly inside an HTTP handler or DB transaction</td>
    </tr>
    <tr>
      <td><code>src/relay/outbox-relay.ts</code></td>
      <td>Polls/claims <code>outbox_events</code>, cancels stale reminders on reschedule, pushes to BullMQ</td>
      <td>DB + shared <code>Queue</code> conn</td>
      <td>Deterministic versioned <code>jobId</code> (<code>confirm-&lt;id&gt;-v&lt;ver&gt;</code>, <code>rem-&lt;id&gt;-v&lt;ver&gt;-24h</code>)</td>
    </tr>
    <tr>
      <td><code>src/workers/email.worker.ts</code></td>
      <td>Consumes <code>lf-email-tx</code>, checks <code>notification_log</code>, sends via Mailpit (dev) or SMTP API (prod)</td>
      <td>DB + Nodemailer/Adapter</td>
      <td><code>assertSafeMailConfig()</code> blocks external SMTP in non-prod; 5xx → <code>UnrecoverableError</code></td>
    </tr>
    <tr>
      <td><code>src/workers/reminder.worker.ts</code></td>
      <td>Consumes <code>lf-reminders</code>, verifies DB freshness &amp; deadline, dispatches <code>email.reminder</code> (P4)</td>
      <td>DB + <code>qEmail</code></td>
      <td>Skips cancelled/stale/past-deadline bookings; funnels mail through <code>lf-email-tx</code> limiter</td>
    </tr>
    <tr>
      <td><code>src/workers/media.worker.ts</code></td>
      <td>Consumes <code>lf-media-cpu</code>, checks magic bytes + pixel limit, resizes via Sharp, writes R2</td>
      <td>DB + Sharp + R2 S3 SDK</td>
      <td><code>concurrency: 2</code>; deterministic R2 keys; invalid/bomb images die on attempt 1</td>
    </tr>
    <tr>
      <td><code>src/workers/index.ts</code></td>
      <td>Bootstraps guards, shares Redis connections, and orchestrates <code>SIGTERM</code> graceful shutdown</td>
      <td>All workers + Relay</td>
      <td>Stops Relay first → awaits <code>worker.close()</code> on all workers → closes Redis/DB</td>
    </tr>
  </tbody>
</table>

<p>Trace the complete journey of one student booking plus proof-photo upload across all five hops before writing code:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Hop 1</span><span class="lz-t">Express Producer (SQL TX)</span><span class="lz-d"><code>POST /bookings</code> inserts into <code>bookings</code> + <code>outbox_events</code> atomically and returns <code>201 Created</code> in milliseconds — zero Redis wait.</span></div>
  <div class="lz-step"><span class="lz-k">Hop 2</span><span class="lz-t">Outbox Relay → BullMQ</span><span class="lz-d">Relay claims pending rows, cancels stale <code>v1</code> reminders if rescheduled, and pushes thin ID-only jobs into <code>lf-email-tx</code>, <code>lf-reminders</code>, and <code>lf-media-cpu</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Hop 3</span><span class="lz-t">Reminder Freshness Gate</span><span class="lz-d">When a delayed reminder wakes up, <code>lf-reminders</code> re-reads PostgreSQL and dispatches <code>email.reminder</code> (P4) into <code>lf-email-tx</code> only if still active and before lab start.</span></div>
  <div class="lz-step"><span class="lz-k">Hop 4</span><span class="lz-t">Email Worker → Mailpit / SMTP</span><span class="lz-d">Checks <code>notification_log</code> unique key, calls Mailpit (dev) or SMTP provider (prod) under one shared <code>limiter</code>, and routes 5xx hard bounces to <code>lf-dead-letter</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Hop 5</span><span class="lz-t">Media Worker → Sharp + R2</span><span class="lz-d">Validates magic bytes and pixel budget, resizes to <code>1280px</code> + <code>320px</code> WebP, writes deterministic R2 keys, and marks <code>booking_media = READY</code>.</span></div>
</div>

<h3>2. Building the Producer &amp; Outbox Relay — atomic bookings, reschedules, and stale-reminder cleanup</h3>
<p>In a booking app, the hardest producer bug is not creating a booking — it is <strong>rescheduling or rolling back cleanly</strong>. Suppose Minh books <code>LAB-IOT-02</code> (slot <code>2026-12-10-S1</code>) and 10 seconds later Lan submits the exact same room and slot. PostgreSQL rejects Lan's transaction with a <code>UNIQUE (room_code, slot_key)</code> violation. Because the Producer writes to <code>outbox_events</code> <em>inside the exact same transaction</em>, Lan's rollback leaves <strong>zero</strong> orphan outbox rows and zero phantom confirmation emails.</p>
<p>Now suppose Minh reschedules <code>BK-501</code> from <code>v1</code> to <code>v2</code> (a day later). The Producer increments <code>version = 2</code> and inserts a <code>booking.rescheduled</code> outbox event carrying both <code>previousVersion: 1</code> and <code>bookingVersion: 2</code>. When the Outbox Relay processes that event, it removes the old delayed jobs <code>rem-BK-501-v1-24h</code> and <code>rem-BK-501-v1-2h</code> via <code>queue.getJob(id)?.remove()</code>, then schedules fresh <code>v2</code> reminders and a <code>confirm-BK-501-v2</code> confirmation email.</p>

<p>In production PostgreSQL with Prisma, the Producer and Relay follow the exact three-phase claim-lease pattern from <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Lesson 6.2</a> <em>(illustrative TypeScript/Prisma snippet below — not executed standalone here because this authoring environment has no PostgreSQL instance; the exact transactional rollback, reschedule cleanup, and BullMQ enqueue behavior runs live in Demo 1 right beneath it)</em>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// src/producers/booking.service.ts (illustrative Prisma + PostgreSQL)</span>
export async function createBooking(prisma: PrismaClient, input: CreateBookingInput) {
  return prisma.$transaction(async (tx) =&gt; {
    const booking = await tx.booking.create({
      data: {
        id: input.id,
        studentEmail: input.studentEmail,
        roomCode: input.roomCode,
        slotKey: input.slotKey,
        startAt: new Date(input.startAtMs),
        version: 1,
        status: 'CONFIRMED',
      },
    });
    await tx.outboxEvent.create({
      data: {
        aggregateId: booking.id,
        eventType: 'booking.created',
        payload: {
          v: 1,
          bookingId: booking.id,
          bookingVersion: 1,
          bookingStartAtMs: input.startAtMs,
          correlationId: input.correlationId,
        },
      },
    });
    return booking;
  });
}
<span class="tok-comment">// In src/relay/outbox-relay.ts, claim rows in a short TX using PostgreSQL:</span>
<span class="tok-comment">// SELECT id, event_type, payload FROM outbox_events</span>
<span class="tok-comment">// WHERE status = 'pending' AND available_at &lt;= now()</span>
<span class="tok-comment">// ORDER BY id ASC LIMIT 50 FOR UPDATE SKIP LOCKED</span></code></pre>

<p>Now let us run this entire Producer → Outbox → Relay → BullMQ pipeline live on <strong>Node's built-in <code>node:sqlite</code></strong> + <strong>real BullMQ 5.81.6</strong> + <strong>Redis 8.2.2</strong> in Demo 1. Watch all three scenarios execute: (1) valid booking <code>BK-501</code>, (2) conflicting duplicate booking <code>BK-502</code> rolling back cleanly, and (3) rescheduling <code>BK-501</code> from <code>v1</code> to <code>v2</code> while canceling stale <code>v1</code> reminders in Redis.</p>
<p><em>Note for running locally:</em> All four demos in <code>chay/job-10-2-xay-dung/</code> use ESM (<code>.mjs</code>) and run directly on Node 22.13+ (<code>node:sqlite</code> needs no flag from Node 22.13 / 23.4; if you convert them to erasable <code>.ts</code>, Node 22.18+ / 23.6+ runs <code>node file.ts</code> directly while older Node 22 needs <code>--experimental-strip-types</code>). Outside this repo, replace <code>batRedisTam</code> with your local Redis on port <code>6379</code>.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Core excerpt from chay/job-10-2-xay-dung/01-producer-va-outbox-labflow.mjs</span>
async function cancelStaleReminders(qReminders, bookingId, oldVersion) {
  const removed = [];
  for (const kind of ['24h', '2h']) {
    const jobId = 'rem-' + bookingId + '-v' + oldVersion + '-' + kind;
    const job = await qReminders.getJob(jobId);
    if (!job) continue;
    try {
      await job.remove();
      removed.push(jobId);
    } catch (err) {
      <span class="tok-comment">// Already active (locked by a worker): do not abort the Relay batch;</span>
      <span class="tok-comment">// the Reminder Worker's DB version check will drop the stale reminder.</span>
      console.warn('  [RELAY-WARN] Could not remove ' + jobId + ': ' + err.message);
    }
  }
  return removed;
}

<span class="tok-comment">// Inside runOutboxRelayBatch(): cancel v1 reminders if rescheduled, then push deterministic v2 jobs</span>
if (row.event_type === 'booking.rescheduled') {
  removedOld = await cancelStaleReminders(qReminders, p.bookingId, p.previousVersion);
}
await qEmail.add('email.booking-confirm',
  { v: 1, bookingId: p.bookingId, bookingVersion: p.bookingVersion, correlationId: p.correlationId },
  { jobId: 'confirm-' + p.bookingId + '-v' + p.bookingVersion, priority: EMAIL_PRIORITY['email.booking-confirm'] }
);
await qReminders.addBulk([
  { name: 'reminder.24h', data: { v: 1, bookingId: p.bookingId, bookingVersion: p.bookingVersion, bookingStartAtMs: p.bookingStartAtMs, kind: '24h', correlationId: p.correlationId }, opts: { jobId: rem24Id, delay: delay24h } },
  { name: 'reminder.2h',  data: { v: 1, bookingId: p.bookingId, bookingVersion: p.bookingVersion, bookingStartAtMs: p.bookingStartAtMs, kind: '2h',  correlationId: p.correlationId }, opts: { jobId: rem2Id,  delay: delay2h } },
]);</code></pre>
<div class="out">=== BUOC 1: PRODUCER GHI CSDL + OUTBOX (KHONG GOI REDIS TRONG TX) ===
  BK-501 create: {"ok":true,"bookingId":"BK-501","version":1}
  BK-502 create (trung phong+ca): ROLLBACK (UNIQUE constraint failed: bookings.room_code, bookings.slot_key)
  Tong dong outbox_events sau 2 request (BK-502 rollback sach): 1

=== BUOC 2: OUTBOX RELAY DAY DOT 1 SANG BULLMQ ===
  [RELAY] outbox#1 booking.created -&gt; email=confirm-BK-501-v1 | reminders=[rem-BK-501-v1-24h, rem-BK-501-v1-2h]
  Queue counts dot 1: email-prioritized=1 | reminders-delayed=2

=== BUOC 3: SINH VIEN DOI LICH BK-501 (v1 -&gt; v2) &amp; RELAY HUY NHAC CU ===
  BK-501 reschedule: {"ok":true,"bookingId":"BK-501","previousVersion":1,"version":2}
  [RELAY] outbox#2 booking.rescheduled -&gt; huy cu=[rem-BK-501-v1-24h, rem-BK-501-v1-2h] | moi=[confirm-BK-501-v2, rem-BK-501-v2-24h, rem-BK-501-v2-2h]

=== KET QUA KIEM CHUNG TRONG REDIS &amp; SQLITE ===
  lf102-email-tx jobs: confirm-BK-501-v1(p=2), confirm-BK-501-v2(p=2)
  lf102-reminders delayed IDs: rem-BK-501-v2-24h, rem-BK-501-v2-2h
  outbox_events rows: #1:booking.created=published | #2:booking.rescheduled=published</div>

<p>Read the final Redis verification carefully (measured on the authoring machine: macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6): <code>BK-502</code> left <strong>0</strong> rows in <code>outbox_events</code> after its conflict rollback, and after Minh rescheduled <code>BK-501</code> to <code>v2</code>, <code>lf102-reminders</code> contains <strong>only</strong> <code>rem-BK-501-v2-24h</code> and <code>rem-BK-501-v2-2h</code> — both stale <code>v1</code> timers are completely gone. What if a <code>v1</code> reminder had already transitioned to <code>active</code> (locked by a worker) right before the reschedule ran? In BullMQ, calling <code>job.remove()</code> on a locked job <strong>throws an error</strong> instead of removing it. Wrapping <code>job.remove()</code> in <code>try/catch</code> inside <code>cancelStaleReminders()</code> keeps that error from aborting the entire Relay batch — treating the job as already handed off to a worker, where the Reminder Worker's database check (<code>booking.version !== bookingVersion</code>) in Section 3 blocks the stale email as the second line of defense.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Calling <code>queue.add()</code> directly in Express alongside Outbox, or reusing an unversioned <code>jobId</code> like <code>rem-BK-501-24h</code>.</strong> First, if one route uses Outbox while another route calls <code>qEmail.add()</code> directly inside Express, a Redis blip causes silent lost emails on the shortcut route. Second, if you omit <code>-v&lt;version&gt;</code> from reminder <code>jobId</code>s, trying to schedule the new 24h reminder while the old <code>rem-BK-501-24h</code> is still sitting in <code>:completed</code> or <code>:delayed</code> gets silently deduplicated by BullMQ — leaving the student with <em>no</em> reminder for their new lab time! Always include <code>v&lt;version&gt;</code> in the <code>jobId</code> and cancel <code>v&lt;version - 1&gt;</code> explicitly.</p></div>

<h3>3. Building the Email Worker &amp; Mailpit integration — glass-box SMTP testing and 2-layer deduplication</h3>
<p>Never point a development or staging worker at a real SMTP provider (SendGrid, Resend, Amazon SES, or your personal Gmail). One stray loop or test fixture will blast real emails to fake addresses, trigger hard bounces, and ruin your domain's sender reputation (you will study SPF, DKIM, DMARC, and bounce handling in depth in the <a href="/courses/email-infrastructure">Email Infrastructure &amp; Deliverability</a> course). Instead, local and CI environments use <strong>Mailpit</strong> — a fast, zero-config local SMTP capture server that listens for SMTP on port <code>1025</code> and exposes a web inbox and JSON API on port <code>8025</code> (we will wire the Mailpit container into Docker Compose in <a href="/courses/background-jobs/learn?lessonSlug=job-10-3-van-hanh">Lesson 10.3</a>).</p>

<div class="callout ok"><p><strong>Try Mailpit live on your own machine (1 command):</strong> Even before Lesson 10.3's full Docker Compose stack, launch a standalone Mailpit container right now so you can send real Nodemailer emails to <code>127.0.0.1:1025</code> and inspect them visually at <code>http://localhost:8025</code>:</p></div>
<pre><code class="language-bash"><span class="tok-comment"># Start Mailpit locally: SMTP on :1025, Web UI &amp; REST API on :8025</span>
docker run --rm --name labflow-mailpit -p 127.0.0.1:1025:1025 -p 127.0.0.1:8025:8025 axllent/mailpit

<span class="tok-comment"># In another terminal, check captured emails via REST API (or open http://localhost:8025)</span>
curl -s http://127.0.0.1:8025/api/v1/messages</code></pre>

<p>With Mailpit running, your Email Worker connects via standard <strong>Nodemailer</strong> and wraps startup with a mandatory <code>assertSafeMailConfig()</code> boot guard so a forgotten <code>.env</code> key can never leak dev traffic to production SMTP. Pay close attention to Nodemailer's <code>secure</code> flag: <code>secure: true</code> means <strong>implicit TLS on port <code>465</code></strong>, whereas port <code>587</code> starts plain and upgrades via <code>STARTTLS</code>, so port <code>587</code> <em>must</em> use <code>secure: false</code> (setting <code>secure: true</code> on port 587 causes a TLS handshake error in production!) <em>(illustrative TypeScript adapter below — not executed here because Nodemailer and Mailpit are not installed in this sandbox; Demo 2 right below runs the exact boot guard, retry/DLQ logic, Reminder dispatch, and atomic DB deduplication using a local mock Mailpit inbox)</em>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// src/adapters/mail.adapter.ts (illustrative Nodemailer + Mailpit config for your machine)</span>
import nodemailer from 'nodemailer';

export function assertSafeMailConfig(env: NodeJS.ProcessEnv) {
  const nodeEnv = env.NODE_ENV ?? 'development';
  const host = env.SMTP_HOST ?? '127.0.0.1';
  const port = Number(env.SMTP_PORT ?? 1025);
  const safeLocalHosts = new Set(['127.0.0.1', 'localhost', 'mailpit']);
  if (nodeEnv !== 'production' &amp;&amp; !safeLocalHosts.has(host)) {
    throw new Error('BLOCKED_UNSAFE_SMTP: non-prod must target Mailpit, got ' + host);
  }
  return { host, port, secure: port === 465, isProd: nodeEnv === 'production' };
}

export function createMailTransporter(env: NodeJS.ProcessEnv) {
  const cfg = assertSafeMailConfig(env);
  return nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure, <span class="tok-comment">// true ONLY for implicit TLS (:465); false for STARTTLS (:587) &amp; Mailpit (:1025)</span>
    requireTLS: cfg.isProd &amp;&amp; !cfg.secure, <span class="tok-comment">// require STARTTLS upgrade on prod :587</span>
    auth: cfg.isProd ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
    connectionTimeout: 5_000,
    socketTimeout: 10_000,
  });
}</code></pre>

<p>Now look at the <strong>two-layer email protection</strong> inside <code>lf-email-tx</code>:</p>
<ol>
  <li><strong>Layer 1 — BullMQ <code>jobId</code> deduplication:</strong> Blocks duplicate enqueues from the Outbox Relay (<code>confirm-BK-601-v1</code>).</li>
  <li><strong>Layer 2 — Atomic <code>SENDING</code> reservation in <code>notification_log</code> with <code>UNIQUE (booking_id, kind, version)</code>:</strong> Remember from <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Lesson 3.2</a> that <code>jobId</code> does <em>not</em> protect against an SMTP retry, a stalled-job redelivery, or an operator replaying a DLQ record under a new <code>jobId</code>. Crucially, doing a <code>SELECT</code> first and only calling <code>INSERT</code> <em>after</em> SMTP fails under <code>concurrency: 2</code>: two duplicate jobs can both pass <code>SELECT</code> simultaneously and both fire SMTP — the <code>UNIQUE</code> constraint would only stop the second DB row, not the duplicate email! Instead, the worker atomically reserves the key <strong>before</strong> calling SMTP via <code>INSERT … status = 'SENDING' ON CONFLICT DO NOTHING</code> and checks <code>changes</code>. Only the winner (or a retry atomically reclaiming a transient <code>FAILED_TEMP</code> row) calls SMTP, then <code>UPDATE</code>s the row to <code>SENT</code>. Be honest about the remaining narrow gap: if a worker crashes mid-send while the row is stuck in <code>SENDING</code> (never reaching <code>SENT</code>), concurrent duplicates are blocked, but resolving whether SMTP actually delivered that ambiguous <code>SENDING</code> row requires provider webhook/API reconciliation or an HTTP mail API <code>Idempotency-Key</code>.</li>
  <li><strong>Shared SMTP <code>limiter</code> + Reminder Funnel:</strong> Notice how <code>lf-reminders</code> never calls SMTP itself. When <code>rem-BK-603-v1-2h</code> wakes up, it checks PostgreSQL (is <code>BK-603</code> still <code>CONFIRMED</code> and matching <code>version</code>?) and enqueues <code>email.reminder</code> at <code>priority: 4</code> into <code>lf-email-tx</code> — so every outbound message obeys the single SMTP <code>limiter</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Lesson 5.2</a>).</li>
</ol>

<p>Demo 2 executes all five live email and reminder cases on real BullMQ 5.81.6 + <code>node:sqlite</code> (with <code>sendViaMailpitMock()</code> simulating the Mailpit capture inbox in memory + console since Mailpit is not installed on the authoring host):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Core excerpt from chay/job-10-2-xay-dung/02-email-worker-va-mailpit-sandbox.mjs</span>
wEmail = new Worker('lf102-email-tx-d2', async (job) =&gt; {
  const { bookingId, bookingVersion, bookingStartAtMs, correlationId } = job.data;
  if (job.name === 'email.reminder' &amp;&amp; bookingStartAtMs &amp;&amp; Date.now() &gt;= bookingStartAtMs) {
    return { skipped: 'past-deadline' };
  }
  const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId);
  if (!booking) throw new UnrecoverableError('BOOKING_NOT_FOUND:' + bookingId);

  <span class="tok-comment">// Atomic reservation BEFORE calling SMTP (blocks concurrent duplicates under concurrency: 2)</span>
  const claim = db.prepare(
    'INSERT INTO notification_log (booking_id, kind, version, recipient, status, created_at_ms) ' +
    "VALUES (?, ?, ?, ?, 'SENDING', ?) ON CONFLICT(booking_id, kind, version) DO NOTHING"
  ).run(bookingId, job.name, bookingVersion, booking.student_email, Date.now());

  if (claim.changes === 0) {
    const existing = db.prepare(
      'SELECT provider_msg_id, status FROM notification_log WHERE booking_id = ? AND kind = ? AND version = ?'
    ).get(bookingId, job.name, bookingVersion);
    if (existing &amp;&amp; existing.status === 'SENT') {
      return { skipped: 'already-sent', providerMsgId: existing.provider_msg_id };
    }
    if (existing &amp;&amp; existing.status === 'SENDING') {
      return { skipped: 'in-flight-or-ambiguous' };
    }
    const reclaim = db.prepare(
      "UPDATE notification_log SET status = 'SENDING' WHERE booking_id = ? AND kind = ? AND version = ? AND status = 'FAILED_TEMP'"
    ).run(bookingId, job.name, bookingVersion);
    if (reclaim.changes === 0) return { skipped: 'already-claimed-or-failed' };
  }

  try {
    const res = await sendViaMailpitMock({
      to: booking.student_email,
      subject: '[LabFlow] ' + job.name + ' - ' + booking.room_code,
      correlationId,
      idempotencyKey: bookingId + ':' + job.name + ':v' + bookingVersion,
    });
    db.prepare(
      "UPDATE notification_log SET status = 'SENT', provider_msg_id = ? WHERE booking_id = ? AND kind = ? AND version = ?"
    ).run(res.messageId, bookingId, job.name, bookingVersion);
    return { sent: true, msgId: res.messageId };
  } catch (err) {
    if (err.responseCode &gt;= 500 &amp;&amp; err.responseCode &lt; 600) {
      db.prepare("UPDATE notification_log SET status = 'FAILED' WHERE booking_id = ? AND kind = ? AND version = ?").run(bookingId, job.name, bookingVersion);
      throw new UnrecoverableError(err.message);
    }
    db.prepare("UPDATE notification_log SET status = 'FAILED_TEMP' WHERE booking_id = ? AND kind = ? AND version = ?").run(bookingId, job.name, bookingVersion);
    throw err; <span class="tok-comment">// Transient 421/429/timeout -&gt; BullMQ capped-exp retry</span>
  }
}, {
  connection: conn,
  concurrency: 2,
  limiter: { max: 3, duration: 200 },
  settings: { backoffStrategy: createCappedExpBackoff({ baseMs: 80, capMs: 250, jitter: 0.2 }) },
});</code></pre>
<div class="out">=== BUOC 1: KIEM TRA CHOT AN TOAN MAILPIT LUC KHOI DONG ===
  [BLOCKED] BLOCKED_UNSAFE_SMTP: NODE_ENV=development cam ket noi "smtp.sendgrid.net:587" — hay tro ve Mailpit (127.0.0.1:1025)
  [OK] Cau hinh dev hop le: {"ok":true,"mode":"MAILPIT_SANDBOX"}

=== BUOC 2: CHAY EMAIL + REMINDER WORKER TREN BULLMQ 5 ===
  [EMAIL-RETRY] confirm-BK-601-v1 (attempt=1) loi tam: SMTP 421 4.7.0 Temporary rate limit, try again
  [EMAIL-DLQ] confirm-BK-602-v1 dung sau attempt=1 -&gt; lf102-dead-letter (SMTP 550 5.1.1 User unknown (hard bounce))
  [REMINDER-SKIP] rem-BK-604-v1-2h bo qua vi status=CANCELLED
  [REMINDER-DISPATCH] rem-BK-603-v1-2h -&gt; day rem-email-BK-603-v1-2h (p=4) sang lf102-email-tx
  [MAILPIT-SENT] rem-email-BK-603-v1-2h (attempt=1) -&gt; hoa.se18@fpt.edu.vn | msgId=mailpit-1
  [MAILPIT-SENT] confirm-BK-601-v1 (attempt=2) -&gt; flaky.nam@fpt.edu.vn | msgId=mailpit-2

=== BUOC 3: THU REPLAY TRUNG BK-601 (KIEM CHUNG LOP CHONG TRUNG DB) ===
  [EMAIL-SKIP] confirm-BK-601-v1-replay da gui truoc do (mailpit-2) -&gt; 0 gui trung!

=== TONG KET HOP THU MAILPIT MO PHONG &amp; DB ===
  So thu trong Mailpit mock: 2 (BK-601 chi 1 thu, BK-603 1 thu nhac, BK-602/604 = 0)
    - mailpit-1 | to=hoa.se18@fpt.edu.vn | subj="[LabFlow] email.reminder - LAB-AI-01" | corr=req-603
    - mailpit-2 | to=flaky.nam@fpt.edu.vn | subj="[LabFlow] email.booking-confirm - LAB-SE-01" | corr=req-601
  notification_log: SENT=2, FAILED=1 | lf102-dead-letter waiting=1</div>

<p>Look at every invariant confirmed in that single run (macOS arm64, Node v26.8.1, Redis 8.2.2 — exact log order between concurrent jobs may vary, but all final counts are deterministic): (1) the boot guard blocked <code>smtp.sendgrid.net:587</code> in development mode before a single job ran; (2) <code>BK-601</code> healed automatically after a transient <code>SMTP 421</code> on attempt 1; (3) <code>BK-602</code>'s <code>SMTP 550</code> died on attempt 1 and landed in <code>lf102-dead-letter</code>; (4) <code>BK-604</code> (cancelled) skipped silently while <code>BK-603</code> (confirmed) dispatched <code>email.reminder</code> (P4) into <code>lf102-email-tx</code>; and (5) when Step 3 forcefully replayed <code>BK-601</code> under a brand-new <code>jobId</code> (<code>confirm-BK-601-v1-replay</code>), <code>notification_log</code> caught it and kept the Mailpit inbox at exactly <strong>2 emails</strong>.</p>

<h3>4. Building the Media Resize Worker (Sharp + R2) — magic-byte gate, OOM defense, and deterministic keys</h3>
<p>In LabFlow, students upload a proof photo when checking in or returning lab equipment. The browser uploads raw bytes directly to Cloudflare R2 via a presigned URL (covered in the <a href="/courses/object-storage/learn?lessonSlug=os-1-2-ops">Object Storage 1.2</a> course), and the API writes a <code>media.uploaded</code> Outbox event with only the <strong>object key</strong> (never raw base64 bytes — <a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">Lesson 1.3</a>). Now our <code>lf-media-cpu</code> worker must turn that untrusted raw upload into two clean WebP outputs (<code>1280px</code> display + <code>320px</code> thumbnail) without ever crashing our 6 GB VPS.</p>

<p>Build <code>lf-media-cpu</code> as a strict <strong>5-layer defensive pipeline</strong>:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 — Safe Key</span><span class="lz-v">Validate <code>objectKey</code> against a strict allowlist regex (<code>^uploads/raw/[A-Za-z0-9_-]+/[A-Za-z0-9._-]+$</code>, no <code>..</code>) and verify the DB row exists before touching R2.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 — Header Gate</span><span class="lz-v">Inspect raw <strong>magic bytes</strong> (never trust file extensions or HTTP <code>Content-Type</code>!) and read image dimensions <em>before</em> decoding pixels (see <a href="/courses/media-processing/learn?lessonSlug=mp-1-2-metadata">Media Processing 1.2</a>). Reject HTML/SVG fakes and pixel bombs (<code>&gt; 25 MP</code>) with <code>UnrecoverableError</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 — Bounded Sharp</span><span class="lz-v">Decode with <code>limitInputPixels: 25_000_000</code>, auto-orient EXIF via <code>.rotate()</code>, resize with <code>fit: 'inside', withoutEnlargement: true</code>, emit <code>job.updateProgress()</code>, and keep <code>concurrency: 2</code> + <code>lockDuration: 60_000</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 — Deterministic R2</span><span class="lz-v">Upload outputs to <code>uploads/processed/&lt;bookingId&gt;/v&lt;ver&gt;-1280.webp</code> and <code>v&lt;ver&gt;-320.webp</code>. Retrying an R2 <code>503</code> overwrites the exact same keys — <strong>zero orphan files</strong>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 5 — Status Commit</span><span class="lz-v">Update <code>booking_media</code> to <code>READY</code> (with dimensions and keys) or <code>FAILED</code> (on terminal failure) so the Next.js frontend can show clear status instead of an infinite spinner.</span></div>
</div>

<p>Here is the production-ready TypeScript Sharp + Cloudflare R2 handler for your repository. Notice two critical details: (1) we run an explicit <code>detectImageMagicBytes()</code> check (PNG, JPEG, WebP) <em>before</em> handing bytes to Sharp; and (2) we wrap <code>sharp(...).metadata()</code> and the Sharp resize calls inside <code>try/catch</code> to convert Sharp's plain <code>Error</code>s (such as <code>"exceeds pixel limit"</code> or unrecognized format) into <code>UnrecoverableError</code> — while keeping R2 <code>GetObject</code>/<code>PutObject</code> calls <em>outside</em> that catch so transient R2 <code>503</code>/network errors still retry cleanly <em>(illustrative snippet — not executed standalone here because <code>sharp</code> and R2 credentials are not installed in this authoring sandbox; Demo 3 immediately below executes magic-byte checking for PNG/JPEG/WebP, PNG header dimension parsing, 25 MP pixel-bomb rejection, <code>fit: 'inside'</code> + <code>withoutEnlargement</code> math, R2 <code>503</code> retry with zero orphan files, and BullMQ <code>QueueEvents</code> progress tracking on real BullMQ 5.81.6)</em>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// src/workers/media.worker.ts (illustrative Sharp + Cloudflare R2 S3 SDK v3)</span>
import sharp from 'sharp';
import { GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';
import { UnrecoverableError } from 'bullmq';

const MAX_PIXELS = 25_000_000; <span class="tok-comment">// 25 MP (~100 MB raw RGBA cap)</span>

function detectImageMagicBytes(buf: Buffer): 'png' | 'jpeg' | 'webp' | null {
  if (buf.length &lt; 12) return null;
  if (buf[0] === 0x89 &amp;&amp; buf[1] === 0x50 &amp;&amp; buf[2] === 0x4e &amp;&amp; buf[3] === 0x47
    &amp;&amp; buf[4] === 0x0d &amp;&amp; buf[5] === 0x0a &amp;&amp; buf[6] === 0x1a &amp;&amp; buf[7] === 0x0a) return 'png';
  if (buf[0] === 0xff &amp;&amp; buf[1] === 0xd8 &amp;&amp; buf[2] === 0xff) return 'jpeg';
  if (buf.subarray(0, 4).toString('ascii') === 'RIFF' &amp;&amp; buf.subarray(8, 12).toString('ascii') === 'WEBP') return 'webp';
  return null;
}

export async function processMediaJob(job: Job&lt;MediaResizePayload&gt;, s3: S3Client, bucket: string) {
  const { bookingId, bookingVersion, objectKey } = job.data;
  if (!/^uploads&#92;/raw&#92;/[A-Za-z0-9_-]+&#92;/[A-Za-z0-9._-]+$/.test(objectKey) || objectKey.includes('..')) {
    throw new UnrecoverableError('UNSAFE_OBJECT_KEY');
  }
  await job.updateProgress({ step: 'fetch', pct: 15 });
  <span class="tok-comment">// R2 fetch stays outside Sharp try/catch: transient 503/network errors retry; NoSuchKey stops</span>
  let rawBuf: Buffer;
  try {
    const rawObj = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: objectKey }));
    rawBuf = Buffer.from(await rawObj.Body!.transformToByteArray());
  } catch (err: any) {
    if (err?.name === 'NoSuchKey') throw new UnrecoverableError('SOURCE_NOT_FOUND: ' + objectKey);
    throw err;
  }

  await job.updateProgress({ step: 'inspect', pct: 35 });
  const magic = detectImageMagicBytes(rawBuf);
  if (!magic) throw new UnrecoverableError('INVALID_MAGIC_BYTES');

  <span class="tok-comment">// Wrap ALL Sharp calls: metadata()/resize() throw plain Error on corrupt files or pixel-limit exceeded!</span>
  let fullBuf: Buffer;
  let thumbBuf: Buffer;
  try {
    const meta = await sharp(rawBuf, { limitInputPixels: MAX_PIXELS }).metadata();
    if (!meta.format || !['jpeg', 'png', 'webp'].includes(meta.format)) {
      throw new UnrecoverableError('UNSUPPORTED_IMAGE_FORMAT: ' + meta.format);
    }
    if (!meta.width || !meta.height || meta.width * meta.height &gt; MAX_PIXELS) {
      throw new UnrecoverableError('PIXEL_BOMB_BLOCKED');
    }
    await job.updateProgress({ step: 'resize', pct: 70 });
    [fullBuf, thumbBuf] = await Promise.all([
      sharp(rawBuf, { limitInputPixels: MAX_PIXELS }).rotate().resize(1280, 1280, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toBuffer(),
      sharp(rawBuf, { limitInputPixels: MAX_PIXELS }).rotate().resize(320, 320, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 75 }).toBuffer(),
    ]);
  } catch (err) {
    if (err instanceof UnrecoverableError) throw err;
    throw new UnrecoverableError('SHARP_DECODE_OR_LIMIT_ERROR: ' + (err as Error).message);
  }

  <span class="tok-comment">// R2 upload stays outside Sharp try/catch: R2 503 retries cleanly and overwrites deterministic keys</span>
  const fullKey = 'uploads/processed/' + bookingId + '/v' + bookingVersion + '-1280.webp';
  const thumbKey = 'uploads/processed/' + bookingId + '/v' + bookingVersion + '-320.webp';
  await Promise.all([
    s3.send(new PutObjectCommand({ Bucket: bucket, Key: fullKey, Body: fullBuf, ContentType: 'image/webp' })),
    s3.send(new PutObjectCommand({ Bucket: bucket, Key: thumbKey, Body: thumbBuf, ContentType: 'image/webp' })),
  ]);
  await job.updateProgress({ step: 'ready', pct: 100 });
  return { fullKey, thumbKey };
}</code></pre>

<p>Now run Demo 3 to watch 4 real test uploads flow through <code>lf102-media-cpu</code> (checking PNG/JPEG/WebP magic bytes in pure Node, then parsing PNG <code>IHDR</code> dimensions for our mock fixtures + a temporary directory simulating an R2 bucket; production handles JPEG/WebP dimensions via Sharp): a <code>2400×1600</code> proof photo that hits a transient <code>R2_503</code> on attempt 1 and self-heals on attempt 2, an XSS <code>&lt;svg&gt;</code> payload disguised as <code>.jpg</code>, a <code>12000×10000</code> (<code>120 MP</code>) pixel bomb, and a small <code>640×480</code> photo protected by <code>withoutEnlargement</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Core excerpt from chay/job-10-2-xay-dung/03-media-resize-worker-va-kiem-anh.mjs</span>
function detectMagicFormat(buf) {
  if (buf.length &lt; 12) return null;
  if (buf[0] === 0x89 &amp;&amp; buf[1] === 0x50 &amp;&amp; buf[2] === 0x4e &amp;&amp; buf[3] === 0x47
    &amp;&amp; buf[4] === 0x0d &amp;&amp; buf[5] === 0x0a &amp;&amp; buf[6] === 0x1a &amp;&amp; buf[7] === 0x0a) return 'png';
  if (buf[0] === 0xff &amp;&amp; buf[1] === 0xd8 &amp;&amp; buf[2] === 0xff) return 'jpeg';
  if (buf.subarray(0, 4).toString('ascii') === 'RIFF' &amp;&amp; buf.subarray(8, 12).toString('ascii') === 'WEBP') return 'webp';
  return null;
}

function inspectImageHeader(buf) {
  if (buf.length &lt; 24) throw new UnrecoverableError('CORRUPT_IMAGE: file qua ngan (&lt;24 bytes)');
  const format = detectMagicFormat(buf);
  if (!format) {
    const preview = buf.subarray(0, 16).toString('utf8').replace(/&#92;s+/g, ' ');
    throw new UnrecoverableError('INVALID_MAGIC_BYTES: khong phai PNG/JPEG/WebP hop le (dau file="' + preview + '")');
  }
  if (format !== 'png') throw new UnrecoverableError('DEMO_PNG_ONLY: pure-Node mock parses PNG headers only');
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  if (width * height &gt; MAX_INPUT_PIXELS) {
    throw new UnrecoverableError('PIXEL_BOMB_BLOCKED: ' + width + 'x' + height + ' (' + (width * height / 1e6).toFixed(1) + ' MP &gt; 25.0 MP)');
  }
  return { format, width, height };
}</code></pre>
<div class="out">=== CHAY 4 JOB ANH QUA lf102-media-cpu (concurrency=2) ===
  [MEDIA-RETRY] media-BK-701-v1 (attempt=1) loi tam R2_503 -&gt; BullMQ backoff &amp; thu lai
  [MEDIA-DEAD] media-BK-702-v1 dung ngay o attempt=1 -&gt; INVALID_MAGIC_BYTES: khong phai PNG/JPEG/WebP hop le (dau file="&lt;svg onload="ale")
  [MEDIA-OK] media-BK-704-v1 (attempt=1) 640x480 -&gt; full=640x480, thumb=320x240 | corr=req-m4
  [MEDIA-DEAD] media-BK-703-v1 dung ngay o attempt=1 -&gt; PIXEL_BOMB_BLOCKED: 12000x10000 (120.0 MP &gt; 25.0 MP)
  [MEDIA-OK] media-BK-701-v1 (attempt=2) 2400x1600 -&gt; full=1280x853, thumb=320x213 | corr=req-m1

=== KET QUA DB, TIEN DO VA KHO R2 GIA LAP ===
  Progress events cua BK-701: fetch:15% -&gt; inspect:35% -&gt; resize:70% -&gt; fetch:15% -&gt; inspect:35% -&gt; resize:70% -&gt; ready:100%
  Tep trong uploads/processed (0 file mo coi): uploads/processed/BK-701/v1-1280.webp | uploads/processed/BK-701/v1-320.webp | uploads/processed/BK-704/v1-1280.webp | uploads/processed/BK-704/v1-320.webp
  DB BK-701: status=READY | size=1280x853 | err=none
  DB BK-702: status=FAILED | size=-x- | err=INVALID_MAGIC_BYTES: khong phai PNG/JPEG/WebP hop le (dau file="&lt;svg onload="ale")
  DB BK-703: status=FAILED | size=-x- | err=PIXEL_BOMB_BLOCKED: 12000x10000 (120.0 MP &gt; 25.0 MP)
  DB BK-704: status=READY | size=640x480 | err=none
  lf102-media-dlq waiting: 2</div>

<p>Inspect that <code>QueueEvents</code> progress trace for <code>BK-701</code>: <code>fetch:15% -&gt; inspect:35% -&gt; resize:70% -&gt; fetch:15% -&gt; inspect:35% -&gt; resize:70% -&gt; ready:100%</code>. You can literally see attempt 1 climb to <code>70%</code>, hit <code>R2_503</code>, back off, and succeed cleanly on attempt 2 — while <code>uploads/processed</code> holds <strong>exactly 4 files</strong> (2 for <code>BK-701</code>, 2 for <code>BK-704</code>) with <strong>0 orphan files</strong>. Meanwhile both malicious uploads (<code>BK-702</code> fake SVG and <code>BK-703</code> 120 MP bomb) died on attempt 1 without allocating pixel buffers or wasting retries.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Generating random output keys (<code>Date.now()</code> / <code>randomUUID()</code>) inside a retryable worker, or trusting browser <code>Content-Type</code> headers.</strong> If your worker writes <code>processed/BK-701-1733551234.webp</code>, then fails when writing the thumbnail or updating PostgreSQL, the next retry writes <code>processed/BK-701-1733551239.webp</code> — leaking an unreferenced orphan file on R2 forever. Likewise, browsers let anyone rename an HTML/SVG script to <code>proof.jpg</code> and send <code>Content-Type: image/jpeg</code>. Always inspect binary magic bytes + dimensions before decoding, and always derive output R2 keys deterministically from <code>(bookingId, version, variant)</code>.</p></div>

<h3>5. Wiring the unified Worker runtime — connection sharing and Graceful Shutdown</h3>
<p>Every individual component now works, so let us connect them into a single disciplined worker runtime (<code>src/workers/index.ts</code>) that deploys safely without dropping in-flight work (<a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">Lesson 1.2</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Lesson 8.4</a>). Two rules govern startup and shutdown:</p>
<ol>
  <li><strong>Share Redis connections intentionally:</strong> Give all <code>Queue</code> producers one shared <code>IORedis</code> connection (<code>producerConn</code>), and pass one shared <code>workerConn</code> (with <code>maxRetriesPerRequest: null</code>) into your Workers. Why does BullMQ still open extra connections? Because Redis blocking commands (such as <code>BZPOPMIN</code> / <code>BRPOPLPUSH</code> / <code>BLMOVE</code>) <strong>monopolize a TCP connection</strong> while waiting for the next job — no other command can share that socket until it unblocks. So BullMQ reuses <code>workerConn</code> for regular state updates and lock renewals, and duplicates 1 dedicated blocking client (<code>bclient</code>) per Worker. Setting <code>maxRetriesPerRequest: null</code> tells <code>ioredis</code> never to throw <code>MaxRetriesPerRequestError</code> while a blocking Worker waits through a brief Redis reconnect (BullMQ requires this on Worker connections). Here is why Demo 4 measures exactly <code>1 + 1 + 3 = 5</code> Redis connections:
<table>
  <thead>
    <tr>
      <th>Connection handle</th>
      <th>Used by</th>
      <th>Command type</th>
      <th>Count</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>producerConn</code></td>
      <td>Shared by all 3 <code>Queue</code>s (<code>qEmail</code>, <code>qRem</code>, <code>qMedia</code>)</td>
      <td>Regular non-blocking commands (<code>add</code>, counts)</td>
      <td><strong>1</strong></td>
    </tr>
    <tr>
      <td><code>workerConn</code></td>
      <td>Shared by all 3 <code>Worker</code>s (<code>wEmail</code>, <code>wRem</code>, <code>wMedia</code>)</td>
      <td>Regular commands (lock renewal, complete/fail)</td>
      <td><strong>1</strong></td>
    </tr>
    <tr>
      <td><code>bclient</code> (auto-duplicated)</td>
      <td>1 dedicated blocking socket per <code>Worker</code></td>
      <td>Blocking wait commands (occupies the socket)</td>
      <td><strong>3</strong></td>
    </tr>
    <tr>
      <td colspan="3"><strong>Total active Redis connections in Demo 4 (<code>1 + 1 + 3</code>)</strong></td>
      <td><strong>5</strong></td>
    </tr>
  </tbody>
</table>
<div class="callout warn"><p><strong>Watch out when adding <code>QueueEvents</code>:</strong> Do not assume that <code>5</code> covers <code>QueueEvents</code> too! Each <code>QueueEvents</code> listener runs a blocking Redis Stream <code>XREAD</code> command, so it <strong>cannot</strong> share <code>producerConn</code> or <code>workerConn</code> — every <code>QueueEvents</code> instance adds <code>+1</code> dedicated connection (notice how Demo 3 explicitly created <code>eventsConn = conn.duplicate()</code> for <code>QueueEvents</code>).</p></div>
  </li>
  <li><strong>Reverse-order Graceful Shutdown on <code>SIGTERM</code> / <code>SIGINT</code>:</strong> When Docker sends <code>SIGTERM</code> during a deploy, never call <code>process.exit(0)</code> immediately (that kills active Sharp resizes mid-upload and forces <code>stalled</code> retries 30–60 seconds later!). Follow the exact 4-step shutdown ladder below:</li>
</ol>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Stop the Outbox Relay loop first</div><div class="lz-nsub">Clear the polling timer / stop claiming new <code>outbox_events</code> rows so no new work enters while draining.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Await <code>worker.close()</code> on every Worker</div><div class="lz-nsub">Without <code>force: true</code>, BullMQ immediately stops picking up new jobs and waits cleanly until all currently active jobs finish and commit their final state.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Close <code>Queue</code> and <code>QueueEvents</code> handles</div><div class="lz-nsub">Release producer handles and event listeners cleanly once no Worker is enqueuing follow-up jobs (e.g., <code>lf-reminders → lf-email-tx</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Quit <code>IORedis</code> &amp; disconnect DB pool</div><div class="lz-nsub">Call <code>conn.quit()</code> and <code>prisma.$disconnect()</code>, guarded by a <code>25s</code> hard timeout. <strong>Important:</strong> Docker's default <code>stop_grace_period</code> is only <strong>10 seconds</strong> — you <em>must</em> explicitly set <code>stop_grace_period: 30s</code> in <code>docker-compose.yml</code> (covered in <a href="/courses/background-jobs/learn?lessonSlug=job-10-3-van-hanh">Lesson 10.3</a>), or Docker will <code>SIGKILL</code> the container at second 10 before your <code>25s</code> timer ever fires!</div></div></div>
</div>

<p>Here is the production bootstrap &amp; shutdown pattern for <code>src/workers/index.ts</code> <em>(illustrative TypeScript entrypoint — not executed standalone; Demo 4 right below executes the full Outbox → Relay → 3 Workers → mid-flight <code>worker.close()</code> shutdown live on BullMQ 5.81.6)</em>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// src/workers/index.ts (illustrative unified worker process bootstrap + SIGTERM handler)</span>
let shuttingDown = false;

async function shutdown(signal: string) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log('[SHUTDOWN] Received ' + signal + ' — draining in-flight jobs...');
  <span class="tok-comment">// Requires stop_grace_period: 30s in docker-compose.yml (Docker default is only 10s!)</span>
  const hardExit = setTimeout(() =&gt; process.exit(1), 25_000).unref();
  try {
    relay.stop(); <span class="tok-comment">// 1. Stop polling outbox_events</span>
    await Promise.all([wEmail.close(), wRem.close(), wMedia.close()]); <span class="tok-comment">// 2. Wait for active jobs</span>
    await Promise.all([qEmail.close(), qRem.close(), qMedia.close(), qDlq.close()]); <span class="tok-comment">// 3. Close queues</span>
    await Promise.all([producerConn.quit(), workerConn.quit(), prisma.$disconnect()]); <span class="tok-comment">// 4. Close sockets</span>
    clearTimeout(hardExit);
    process.exit(0);
  } catch (err) {
    console.error('[SHUTDOWN] Error during drain:', err);
    process.exit(1);
  }
}

process.once('SIGTERM', () =&gt; void shutdown('SIGTERM'));
process.once('SIGINT', () =&gt; void shutdown('SIGINT'));</code></pre>

<p>Demo 4 wires the entire LabFlow Notify pipeline together (Outbox → Relay → Email + Reminder + Media Workers) and deliberately triggers graceful shutdown <strong>while <code>media-BK-801-v1</code> is actively running</strong>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Core excerpt from chay/job-10-2-xay-dung/04-end-to-end-labflow-va-tat-em.mjs</span>
<span class="tok-comment">// Wait until media job is mid-flight (active) and both emails finished, then simulate SIGTERM</span>
await mediaStarted;
await emailsDone;

const clientList = await producerConn.client('LIST');
const connCount = clientList.trim().split('&#92;n').filter(Boolean).length;

const t0 = Date.now();
relayStopped = true;
await Promise.all([wEmail.close(), wRem.close(), wMedia.close()]);
const closeMs = Date.now() - t0;</code></pre>
<div class="out">=== BUOC 1: RELAY DOC OUTBOX VA DAY VIEC VAO 3 HANG DOI ===
  [RELAY] published outbox#1 (booking.created)
  [WORKER email] xong email.booking-confirm (confirm-BK-801-v1) | corr=req-e2e-801
  [RELAY] published outbox#2 (media.uploaded)
  [WORKER media] BAT DAU resize media-BK-801-v1 (ton ~300ms) | corr=req-e2e-801
  [WORKER rem]   den han rem-BK-801-v1-2h -&gt; day email.reminder sang lf102-e2e-email
  [WORKER email] xong email.reminder (rem-email-BK-801-v1) | corr=req-e2e-801

=== BUOC 2: MO PHONG SIGTERM KHI MEDIA JOB DANG CHAY DO (GRACEFUL SHUTDOWN) ===
  [SHUTDOWN] 1. Da dung Outbox Relay -&gt; 2. Goi worker.close() cho job dang chay xong...
  [WORKER media] HOAN TAT resize media-BK-801-v1 -&gt; uploads/processed/BK-801/v1-1280.webp
  [SHUTDOWN] 3. Tat ca 3 Worker da dong em sau 158ms (khong co job nao bi cat ngang!)

=== BUOC 3: KIEM CHUNG TRANG THAI CUOI ===
  Tong ket noi Redis luc hoat dong (1 producerConn + 1 workerConn + 3 bclient): 5
  Sau shutdown: media active=0 | media failed=0
  DB outbox published=2/2 | notification_log=email.booking-confirm:SENT, email.reminder:SENT
  DB booking_media BK-801: status=READY | out_key=uploads/processed/BK-801/v1-1280.webp</div>

<p>Look at those real measurements (one run on macOS arm64, Node v26.8.1, Redis 8.2.2 — exact milliseconds will vary on your machine): instead of slicing <code>media-BK-801-v1</code> in half, <code>Promise.all([wEmail.close(), wRem.close(), wMedia.close()])</code> patiently waited <strong>158ms</strong> for the active resize to finish and write <code>status=READY</code>, leaving <code>media active=0</code> and <code>media failed=0</code>. And sharing <code>producerConn</code> + <code>workerConn</code> kept all 3 Queues + 3 Workers down to just <strong>5 Redis connections</strong> total!</p>

<h3>6. "What if…" scenarios, real lessons from cuongthai.com, public incidents, and the attacker's angle</h3>
<p>Test your finished implementation against four real-world <strong>"what if…"</strong> edge cases:</p>
<ul>
  <li><strong>What if the Outbox Relay crashes right after <code>queue.addBulk()</code> succeeds, before <code>UPDATE outbox_events SET status='published'</code> commits?</strong> When the next Relay wakes up (after the claim lease expires), it re-reads that row and calls <code>queue.add()</code> again with the exact same deterministic <code>jobId</code> (<code>confirm-BK-501-v1</code>). BullMQ ignores the duplicate (as long as <code>removeOnComplete</code> keeps a bounded window instead of <code>true</code>), and even if the retention window already rolled over, <code>notification_log</code> blocks any duplicate SMTP send.</li>
  <li><strong>What if Mailpit is stopped on your laptop while you test the booking flow?</strong> Your Express <code>POST /bookings</code> endpoint still returns <code>201 Created</code> in milliseconds because it only writes to PostgreSQL! Meanwhile <code>lf-email-tx</code> catches <code>ECONNREFUSED 127.0.0.1:1025</code>, retries with <code>capped-exp</code> backoff, and logs a clear error pointing straight to the missing Mailpit container.</li>
  <li><strong>What if a student with flaky campus Wi-Fi taps "Upload proof photo" three times?</strong> Because the Producer uses deterministic <code>jobId: media-&lt;bookingId&gt;-v&lt;ver&gt;</code> and the Media Worker writes to deterministic R2 keys (<code>v&lt;ver&gt;-1280.webp</code>, <code>v&lt;ver&gt;-320.webp</code>), duplicate taps neither triple VPS CPU usage nor leave 6 orphan files in R2.</li>
  <li><strong>What if the worker crashes (or the SMTP socket drops right before <code>250 OK</code>) while <code>notification_log</code> is in <code>SENDING</code>?</strong> Be honest about this narrow distributed-systems gap: our atomic <code>INSERT … 'SENDING'</code> reservation prevents a concurrent worker from blindly firing a second email, but if the process dies mid-call, the row remains stuck in <code>SENDING</code> without ever reaching <code>SENT</code>. You do not know for certain whether SMTP accepted the message — resolving stuck <code>SENDING</code> rows safely requires either (a) reconciling with your provider's webhook/delivery API after a timeout, or (b) using a modern HTTP mail API (like Resend/Postmark) that accepts an <code>Idempotency-Key</code> header so retrying is safe end-to-end.</li>
</ul>

<div class="note-ct"><p><strong>Real production lessons from cuongthai.com connected to Capstone 10.2 &amp; 10.3:</strong> (1) On <strong>10/10/2026</strong>, running dev/test locally with production R2 credentials left <strong>98 garbage test files</strong> in the production bucket, and an automated run sent <strong>real report emails</strong> to fake addresses causing dozens of bounces — directly motivating this lesson's <code>assertSafeMailConfig()</code> + Mailpit dev sandbox and an R2 sandbox bucket guard; (2) on <strong>18/08/2026</strong>, the VPS disk had only <strong>1.8 GB</strong> free while building Next.js (<code>no space left on device</code>), and a wrong Alpine/musl Dockerfile broke Prisma's glibc engine causing <strong>~7 minutes of 502 downtime</strong> — a <em>build &amp; pre-deploy</em> lesson (free-disk checks + matching Debian/glibc base images for native binaries like Prisma and Sharp) that we turn into concrete pre-deploy checklists in <a href="/courses/background-jobs/learn?lessonSlug=job-10-3-van-hanh">Lesson 10.3</a>; and (3) CT Work's AI agents claim tasks using an expiring <strong>lease + 60-second scanner</strong> — the exact same crash-recovery principle powering our Outbox Relay.</p></div>

<p>Two classic public engineering sources reinforce these architecture choices. <strong>Stripe Engineering's 2017 post on idempotency</strong> (<code>stripe.com/blog/idempotency</code>) explains why recording side-effect state atomically alongside an idempotency key is the only way retries stay safe — the exact design behind our <code>notification_log</code> reservation and deterministic R2 keys. And the <strong>GitLab.com January 31, 2017 database outage postmortem</strong> (published February 10, 2017 on <code>about.gitlab.com</code>) — triggered when an engineer accidentally deleted the primary PostgreSQL data directory — revealed that nightly <code>pg_dump</code> backups had been failing unnoticed because <code>pg_dump</code> 9.2 was running against PostgreSQL 9.6, and the alert emails were rejected by DMARC. Nobody knew the backups were broken until disaster struck. The lesson here is about <strong>active monitoring and verifying alert delivery</strong> (never assume a quiet inbox means background jobs are healthy — which is why we wire metrics, health alerts, and dashboards in <a href="/courses/background-jobs/learn?lessonSlug=job-10-3-van-hanh">Lesson 10.3</a> and study DMARC/email auth in the <a href="/courses/email-infrastructure">Email Infrastructure</a> course).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap (Attacker angle) — Image Pixel Bombs, Polyglot/SVG XSS, Path Traversal in <code>objectKey</code>, and Email Header Injection.</strong> A malicious user can (1) upload a tiny 40 KB PNG whose <code>IHDR</code> header declares <code>12000×10000</code> pixels, blowing ~480 MB of raw RGBA RAM inside Sharp to OOM-kill your container; (2) upload an <code>&lt;svg onload="..."&gt;</code> disguised as <code>proof.jpg</code> hoping your app serves it back with an unsafe MIME type; (3) tamper with <code>objectKey</code> to <code>../../secrets/backup.sql</code> (Path Traversal); or (4) inject <code>&#92;r&#92;nBcc: victim@example.com</code> into a booking title used in an email <code>Subject</code> header. <strong>Our 4-layer defense:</strong> check binary magic bytes + <code>limitInputPixels: 25_000_000</code> before decode, re-encode to WebP (stripping executable payloads), enforce a strict regex on <code>objectKey</code> forbidding <code>..</code>, and strip <code>&#92;r</code>/<code>&#92;n</code> from all email header fields.</p></div>

<h3>7. 🏢 How companies do this in production</h3>
<ul>
  <li><strong>One repository, separate process entrypoints:</strong> Teams keep <code>src/api.ts</code>, <code>src/relay.ts</code>, <code>src/workers/io-worker.ts</code> (<code>lf-email-tx</code> + <code>lf-reminders</code>), and <code>src/workers/media-worker.ts</code> (<code>lf-media-cpu</code>) in one codebase so Docker/Kubernetes can scale or cap RAM on image workers independently from HTTP and email traffic.</li>
  <li><strong>Adapter pattern for external side effects:</strong> Email and object storage live behind thin interfaces (<code>MailAdapter</code>: <code>MailpitAdapter</code> in dev/CI vs <code>SesAdapter</code>/<code>ResendAdapter</code> in prod; <code>StorageAdapter</code>: local/MinIO vs Cloudflare R2). Business logic never imports Nodemailer or S3 directly.</li>
  <li><strong>Fail-fast boot guards:</strong> Every worker entrypoint runs <code>validateTopology()</code> + <code>assertSafeMailConfig()</code> + <code>assertSafeStorageConfig()</code> before opening a single BullMQ <code>Worker</code>, so misconfigured credentials crash immediately in CI rather than leaking into production.</li>
  <li><strong>Structured logs with <code>correlationId</code>:</strong> Every worker logs <code>{ correlationId, queue, jobId, bookingId, attempt, durationMs, outcome }</code> in JSON so engineers can trace one student's booking from Nginx → Express → Outbox → Redis → Mailpit/Sharp (<a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Lesson 9.2</a>).</li>
  <li><strong>Worker PR review checklist:</strong> Before merging any new worker, reviewers ask four questions: <em>(1) What happens if this job runs twice? (2) What happens if <code>SIGTERM</code> arrives halfway through? (3) What happens if the input file is 100 MB or malformed? (4) What stops dev/CI from hitting real external users?</em></li>
</ul>

<h3>8. 🎯 What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher — OJT] "Why bother running Mailpit locally instead of just writing <code>console.log(email)</code> in dev or using a Gmail account?"</strong>
    <p><em>Model answer:</em> <code>console.log</code> skips the real SMTP serialization, connection timeouts, MIME encoding, and HTML rendering path, so bugs only appear in production. A real Gmail account risks hitting rate limits or emailing real users from test fixtures (causing hard bounces). Mailpit runs a genuine local SMTP server on port <code>1025</code> with a web inbox on <code>8025</code> — exercising real Nodemailer code with zero external blast radius.</p>
    <p><em>Follow-up "Why?":</em> "How do you guarantee a developer doesn't accidentally copy a production SMTP key into <code>.env</code>?" — Add a startup boot guard (<code>assertSafeMailConfig</code>) that refuses to boot when <code>NODE_ENV !== 'production'</code> and <code>SMTP_HOST</code> is not a local/Mailpit host.</p>
    <p><em>Common mistake:</em> Saying "just be careful with <code>.env</code> files" — human discipline fails; automated boot guards catch mistakes every time.</p>
  </li>
  <li><strong>[Junior — 1–2 years] "Walk me through how your Email Worker prevents duplicate confirmation emails when the Outbox Relay crashes or BullMQ retries."</strong>
    <p><em>Model answer:</em> Two independent layers work together. Layer 1 uses a deterministic versioned BullMQ <code>jobId</code> (<code>confirm-&lt;bookingId&gt;-v&lt;ver&gt;</code>) with bounded <code>removeOnComplete: { age, count }</code> (never <code>true</code>) so Relay re-pushes are deduplicated in Redis. Layer 2 atomically reserves a PostgreSQL <code>notification_log</code> row with <code>UNIQUE (booking_id, kind, version)</code> <em>before</em> calling SMTP — using <code>INSERT … status='SENDING' ON CONFLICT DO NOTHING</code> and checking affected row count (<code>changes</code>) — then <code>UPDATE</code>s it to <code>SENT</code> after success (or <code>FAILED_TEMP</code> on transient errors so retries can reclaim). That prevents two concurrent workers from both passing a naive <code>SELECT</code> and double-sending.</p>
    <p><em>Follow-up "Why?":</em> "What if the worker dies mid-SMTP call after inserting <code>SENDING</code>?" — That leaves an ambiguous <code>SENDING</code> row (never marked <code>SENT</code>). It safely stops blind duplicate sends, and you resolve stuck <code>SENDING</code> rows via provider webhook/API reconciliation or by passing an HTTP mail API <code>Idempotency-Key</code> header.</p>
    <p><em>Common mistake:</em> Doing a plain <code>SELECT</code> before SMTP and only inserting <code>SENT</code> afterward — under <code>concurrency &gt;= 2</code>, two copies both pass <code>SELECT</code> and both send emails.</p>
  </li>
  <li><strong>[Mid — 2–3 years] "A student uploads a 150 KB file named <code>proof.jpg</code> and your image worker container crashes with OOM (Exit 137). What happened and how do you fix it?"</strong>
    <p><em>Model answer:</em> It is likely a decompression / pixel bomb (a tiny compressed PNG/JPEG that expands to huge dimensions like <code>12000×10000</code> = 120 MP ≈ 480 MB raw RGBA in memory, multiplied across concurrent jobs). Fix it in four steps: (1) validate binary magic bytes and header dimensions <em>before</em> decoding; (2) pass <code>limitInputPixels: 25_000_000</code> to Sharp and throw <code>UnrecoverableError</code> when exceeded so it never retries; (3) cap media worker <code>concurrency: 2</code> in its own queue/container; and (4) write deterministic output keys so valid transient retries create zero orphan files.</p>
    <p><em>Follow-up "Why?":</em> "Why throw <code>UnrecoverableError</code> instead of a normal error?" — A normal error causes BullMQ to retry the exact same bomb 3–5 times, repeatedly OOM-killing every healthy worker replica in a crash loop.</p>
    <p><em>Common mistake:</em> Only checking HTTP file size (e.g., <code>&lt; 5 MB</code>) — a 50 KB solid-color PNG can easily unpack to hundreds of megabytes in RAM.</p>
  </li>
  <li><strong>[Senior — 3+ years] "What happens step-by-step when you deploy a new version of LabFlow workers while 15 emails and 2 Sharp image resizes are actively running?"</strong>
    <p><em>Model answer:</em> Docker sends <code>SIGTERM</code> to the old worker container. Our shutdown handler immediately (1) stops the Outbox Relay from claiming new rows, (2) calls <code>await Promise.all(workers.map(w =&gt; w.close()))</code> without <code>force</code> so BullMQ stops pulling new jobs while letting the 15 active emails and 2 active Sharp jobs finish and commit their DB/R2 state, (3) closes <code>Queue</code>/<code>QueueEvents</code> handles, and (4) quits <code>IORedis</code> and disconnects Prisma — guarded by a <code>25s</code> hard timeout. Crucially, because Docker's <strong>default <code>stop_grace_period</code> is only 10 seconds</strong>, we explicitly set <code>stop_grace_period: 30s</code> in <code>docker-compose.yml</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-10-3-van-hanh">Lesson 10.3</a>); otherwise Docker would send <code>SIGKILL</code> at second 10 before the 25s timer ever runs. Zero stalled jobs, zero lost emails, and zero half-written files.</p>
    <p><em>Follow-up "Why?":</em> "What if one rogue Sharp job hangs for 40 seconds and exceeds your 25-second shutdown timeout?" — The hard shutdown timer exits the process before Docker's 30s <code>SIGKILL</code>, and once the job's Redis lock expires after <code>lockDuration</code>, another worker recovers it as a stalled job and retries safely thanks to deterministic R2 keys and idempotent DB updates.</p>
    <p><em>Common mistake:</em> Calling <code>process.exit(0)</code> directly inside <code>SIGTERM</code>, closing <code>IORedis</code> before <code>worker.close()</code> completes, or assuming Docker gives 30 seconds by default without raising <code>stop_grace_period</code> above 10s.</p>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
  <li>Run <code>node chay/job-10-2-xay-dung/01-producer-va-outbox-labflow.mjs</code>. In a local copy, add a third action cancelling <code>BK-501</code> (<code>v2 -&gt; v3</code>, <code>event_type = 'booking.cancelled'</code>). You do <em>not</em> need to alter the SQLite schema (<code>outbox_events.event_type</code> is free <code>TEXT</code>); make two targeted edits: (a) add a helper <code>cancelBookingWithOutbox(db, { id, correlationId })</code> right below <code>rescheduleBookingWithOutbox()</code> that updates <code>bookings SET status = 'CANCELLED', version = cur.version + 1</code> and inserts <code>'booking.cancelled'</code>; (b) inside <code>runOutboxRelayBatch()</code>, add an <code>if (row.event_type === 'booking.cancelled')</code> branch before <code>email.booking-confirm</code> using this 4-line skeleton:
<pre><code class="language-javascript">if (row.event_type === 'booking.cancelled') {
  const removedOld = await cancelStaleReminders(qReminders, p.bookingId, p.previousVersion);
  await qEmail.add('email.booking-cancel', p, { jobId: 'cancel-' + p.bookingId + '-v' + p.bookingVersion, priority: EMAIL_PRIORITY['email.booking-cancel'] });
  db.prepare("UPDATE outbox_events SET status = 'published', published_at_ms = ? WHERE id = ?").run(Date.now(), row.id);
  summary.push({ outboxId: row.id, eventType: row.event_type, emailJobId: 'cancel-' + p.bookingId + '-v' + p.bookingVersion, removedOld }); continue;
}</code></pre>
  <strong>Expected answer:</strong> <code>outbox_events</code> has <strong>3</strong> published rows (<code>#1:booking.created=published | #2:booking.rescheduled=published | #3:booking.cancelled=published</code>); <code>lf102-email-tx jobs</code> contains <code>cancel-BK-501-v3(p=2), confirm-BK-501-v1(p=2), confirm-BK-501-v2(p=2)</code>; and <code>lf102-reminders delayed IDs</code> is completely empty.</li>
  <li>Run <code>node chay/job-10-2-xay-dung/02-email-worker-va-mailpit-sandbox.mjs</code>. First test <code>assertSafeMailConfig({ nodeEnv: 'staging', smtpHost: 'smtp.resend.com', smtpPort: 587 })</code> to confirm <code>BLOCKED_UNSAFE_SMTP</code> and trace why <code>confirm-BK-601-v1-replay</code> hits <code>claim.changes === 0</code> and logs <code>[EMAIL-SKIP]</code>. Then start real Mailpit (<code>docker run --rm -p 127.0.0.1:1025:1025 -p 127.0.0.1:8025:8025 axllent/mailpit</code>), send one real test message via Nodemailer (<code>host: '127.0.0.1', port: 1025, secure: false</code>), and open <code>http://localhost:8025</code> in your browser to see the captured email in Mailpit's inbox!</li>
  <li>Run <code>node chay/job-10-2-xay-dung/03-media-resize-worker-va-kiem-anh.mjs</code>. Add a fifth fixture <code>uploads/raw/BK-705/../../secret.png</code> (path traversal attempt) and verify the worker rejects it on attempt 1 with <code>UNSAFE_OBJECT_KEY</code> without reading any file outside the mock R2 directory.</li>
  <li>Run <code>node chay/job-10-2-xay-dung/04-end-to-end-labflow-va-tat-em.mjs</code>. Change the simulated resize duration from <code>300</code> ms to <code>600</code> ms and confirm <code>worker.close()</code> automatically waits longer so <code>media-BK-801-v1</code> still finishes cleanly with <code>media active=0 | media failed=0</code>.</li>
</ol>
<p><strong>Done when:</strong> all four scripts exit with code <code>0</code> on your machine, you see a real Nodemailer email inside Mailpit at <code>http://localhost:8025</code>, you verify <code>0</code> orphan files after an R2 retry, <code>0</code> duplicate emails on replay, and <code>0</code> active/failed jobs after mid-flight graceful shutdown — ready for Docker Compose, monitoring, and incident drills in <a href="/courses/background-jobs/learn?lessonSlug=job-10-3-van-hanh">Lesson 10.3</a>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Mailpit</span><span class="v">A lightweight local SMTP capture server (SMTP :1025, Web UI/API :8025) that tests real email sending without ever emailing external addresses.</span></div>
  <div class="kv"><span class="k">Outbox Relay</span><span class="v">A background process that reads committed rows from <code>outbox_events</code>, pushes deterministic jobs to BullMQ, and marks rows published.</span></div>
  <div class="kv"><span class="k">Environment Sandbox Guard</span><span class="v">A boot-time check (e.g., <code>assertSafeMailConfig</code>) that crashes non-production workers if pointed at real external SMTP or production R2 buckets.</span></div>
  <div class="kv"><span class="k">Magic Bytes</span><span class="v">The fixed signature bytes at the start of a binary file (e.g., <code>89 50 4E 47</code> for PNG) used to verify true file type instead of trusting extensions.</span></div>
  <div class="kv"><span class="k">Decompression / Pixel Bomb</span><span class="v">A tiny compressed image declaring huge pixel dimensions (e.g., 12,000×10,000) that expands to hundreds of megabytes of RAM and OOM-kills workers.</span></div>
  <div class="kv"><span class="k">Deterministic Output Key</span><span class="v">A predictable object-storage path derived from entity ID + version (<code>uploads/processed/&lt;id&gt;/v&lt;ver&gt;-1280.webp</code>) so retries overwrite cleanly with zero orphan files.</span></div>
  <div class="kv"><span class="k">Graceful Shutdown</span><span class="v">Stopping new job intake on <code>SIGTERM</code> and awaiting <code>worker.close()</code> so in-flight jobs finish cleanly before sockets and DB pools close.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>One atomic write in the Producer:</strong> Express writes <code>bookings</code> and <code>outbox_events</code> inside a single DB transaction (never calling Redis inside the TX), guaranteeing zero orphan events on rollback and clean stale-reminder cleanup when rescheduling <code>v1 → v2</code>.</li>
  <li><strong>Mailpit + Boot Guard protect real users:</strong> Non-production workers run against Mailpit (<code>:1025</code>/<code>:8025</code>) and refuse to boot if pointed at external SMTP — directly preventing real-world bounce leaks like the 10/10/2026 incident.</li>
  <li><strong>Two layers beat duplicate emails:</strong> Deterministic versioned BullMQ <code>jobId</code> blocks duplicate Relay pushes, while atomic <code>INSERT … 'SENDING' ON CONFLICT DO NOTHING</code> + <code>changes</code> check in PostgreSQL <code>notification_log</code> (<code>UNIQUE (booking_id, kind, version)</code>) reserves the send slot <em>before</em> SMTP and updates to <code>SENT</code> afterward — blocking concurrent duplicates, retries, and DLQ replays (leaving only the narrow mid-send crash gap in <code>SENDING</code> for webhook/API reconciliation).</li>
  <li><strong>Validate images before decoding:</strong> Check strict <code>objectKey</code> regex, binary magic bytes, and <code>limitInputPixels: 25_000_000</code> before Sharp runs, throw <code>UnrecoverableError</code> on invalid/bomb files, and write deterministic R2 output keys for zero orphan files.</li>
  <li><strong>Share connections, shut down in reverse order:</strong> Reusing <code>producerConn</code> and <code>workerConn</code> kept 3 Queues + 3 Workers to just <strong>5 Redis connections</strong>; on <code>SIGTERM</code>, stop Relay → <code>await worker.close()</code> → close Queues → quit Redis/DB.</li>
  <li><strong>Next step:</strong> In <a href="/courses/background-jobs/learn?lessonSlug=job-10-3-van-hanh">Lesson 10.3 — Operating it</a>, you will containerize this exact codebase with Docker Compose + Mailpit + Bull Board and run live failure drills, before wrapping up your interview story in <a href="/courses/background-jobs/learn?lessonSlug=job-10-4-tong-ket">Lesson 10.4</a>.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation</span><span class="lc-sub">Reference for Worker graceful shutdown (<code>close()</code>), <code>QueueEvents</code> progress tracking, <code>limiter</code>, and <code>UnrecoverableError</code>.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Transactional Outbox Pattern (Microservices.io)</span><span class="lc-sub">Canonical explanation of atomic database-and-outbox writes paired with an asynchronous message relay.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Official reference for built-in <code>node:sqlite</code> (<code>DatabaseSync</code>), <code>Buffer</code> binary inspection, and POSIX signal handling (<code>SIGTERM</code>).</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing Robust and Predictable APIs with Idempotency (2017)</span><span class="lc-sub">Industry blueprint for pairing idempotency keys with persistent database records so retries never duplicate external side effects.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Postmortem of Database Outage (Jan 31, 2017)</span><span class="lc-sub">Official postmortem showing how broken <code>pg_dump</code> backups went unnoticed because DMARC rejected alert emails — a key lesson on active monitoring and verified alerting.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.2 · Dự án cuối khoá — Dựng Producer, Outbox, Mailpit &amp; Media Worker</span>
<h2>Biến bản thiết kế hàng đợi thành Producer, Outbox Relay, Email Mailpit và Worker resize ảnh chạy thật</h2>
<p class="lead">Ở <a href="/courses/background-jobs/learn?lessonSlug=job-10-1-thiet-ke">Bài 10.1</a>, bạn đã chốt bản đồ 4+1 hàng đợi cho dự án cuối khoá <strong>LabFlow Notify</strong>. Bây giờ chúng ta viết phần mã thật giúp cả dây chuyền chạy lên: Producer ghi nguyên tử cùng Outbox Relay không mất hay lặp sự kiện đặt phòng, Email Worker nối hộp thư kính Mailpit có chống gửi trùng 2 lớp, Media Resize Worker dùng Sharp + Cloudflare R2 chặn ảnh hỏng trước khi giải nén, và tiến trình Worker thống nhất tắt êm khi deploy.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">Node.js 13.2 — BullMQ cơ bản (Queue, Worker, Job)</a>, <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">API Design 12.5 — Cache, transactional outbox và hàng đợi thông báo</a>, <a href="/courses/media-processing/learn?lessonSlug=mp-1-3-resize">Media Processing 1.3 — Sharp resize() và fit mode</a> và <a href="/courses/media-processing/learn?lessonSlug=mp-5-3-jobs">Media Processing 5.3 — Job nền xử lý media và tệp mồ côi</a>: ba đối tượng nhập môn của BullMQ, ý tưởng outbox, tuỳ chọn <code>fit</code> của Sharp và trạng thái xử lý ảnh chạy nền.</p></div>
<p>Trong chính khoá này, <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Bài 6.2</a> đã đào sâu cơ chế Outbox trên PostgreSQL/Prisma, còn <a href="/courses/background-jobs/learn?lessonSlug=job-10-1-thiet-ke">Bài 10.1</a> đã khoá hợp đồng <code>src/queues/topology.ts</code>. Bài 10.2 không lặp lại phần nền đó mà lắp ráp toàn bộ thành <strong>một bộ mã LabFlow Notify liền mạch, chạy được từng bước</strong> — sẵn sàng đóng gói Docker Compose, gắn giám sát và diễn tập sự cố ở <a href="/courses/background-jobs/learn?lessonSlug=job-10-3-van-hanh">Bài 10.3</a>.</p>

<h3>1. Kiến trúc mã nguồn LabFlow Notify — ranh giới sạch giữa Producer, Relay và Worker</h3>
<p>Hãy hình dung LabFlow Notify giống như một <strong>xưởng tráng rửa ảnh đi kèm phòng bưu cục khép kín</strong>:</p>
<ul>
  <li><strong>Producer + Outbox (quầy nhận đơn giấy biên nhận hai liên):</strong> Mỗi khi sinh viên đặt phòng lab, nhân viên đóng dấu lên sổ đặt lịch và liên xuất kho trong <em>cùng một nhát búa</em> (một giao dịch CSDL). Không bao giờ có chuyện đặt phòng thành công mà quên gửi thư, cũng không có chuyện đặt trùng bị huỷ mà kho vẫn lỡ gửi giấy xác nhận.</li>
  <li><strong>Mailpit (hộp thư kính trong phòng tập lái của bưu tá):</strong> Khi lập trình và chạy test, anh bưu tá (Email Worker) vẫn giao thư qua đúng giao thức SMTP thật — vẫn kiểm tiêu đề, người nhận, định dạng HTML — nhưng mọi phong bì rơi gọn vào chiếc hộp kính trên máy tính của bạn thay vì bay ra hòm thư thật của 500 sinh viên.</li>
  <li><strong>Media Resize Worker (phòng cắt ảnh có thợ soi kính ở cửa):</strong> Trước khi cho cuộn phim vào cỗ máy cắt đắt đỏ (CPU và RAM của Sharp), người gác cửa soi ngay đầu tệp (magic bytes — chuỗi byte nhận diện định dạng thật của tệp) và kích thước ảnh để loại tệp giả mạo hay bom kích thước ngay từ lần đầu, rồi cất ảnh thành phẩm vào ngăn tủ có tên cố định (key tất định) để nếu phải làm lại thì ghi đè sạch, không sinh rác mồ côi.</li>
</ul>

<p>Đây là bản đồ ánh xạ hợp đồng <code>src/queues/topology.ts</code> từ <a href="/courses/background-jobs/learn?lessonSlug=job-10-1-thiet-ke">Bài 10.1</a> sang cấu trúc thư mục thực tế trong dự án Node.js/TypeScript của bạn:</p>
<table>
  <thead>
    <tr>
      <th>Đường dẫn module</th>
      <th>Vai trò</th>
      <th>Phụ thuộc</th>
      <th>Bất biến bắt buộc (Invariant)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>src/queues/topology.ts</code></td>
      <td>Nguồn chân lý duy nhất cho tên 4+1 hàng đợi, mức ưu tiên, payload và bộ kiểm lúc khởi động</td>
      <td><code>bullmq</code>, <code>ioredis</code></td>
      <td>Cấm dấu <code>:</code> trong tên queue; <code>defaultJobOptions.priority: 10</code> trên <code>lf-email-tx</code>; Redis <code>noeviction</code></td>
    </tr>
    <tr>
      <td><code>src/producers/booking.service.ts</code></td>
      <td>Ghi <code>bookings</code> + <code>outbox_events</code> trong cùng một giao dịch CSDL</td>
      <td>Prisma / PostgreSQL</td>
      <td><strong>Tuyệt đối không</strong> gọi <code>queue.add()</code> trực tiếp trong route Express hay trong TX</td>
    </tr>
    <tr>
      <td><code>src/relay/outbox-relay.ts</code></td>
      <td>Đọc/giữ dòng <code>outbox_events</code>, huỷ nhắc lịch cũ khi đổi lịch, đẩy việc sang BullMQ</td>
      <td>CSDL + <code>Queue</code> dùng chung kết nối</td>
      <td><code>jobId</code> tất định có gắn phiên bản (<code>confirm-&lt;id&gt;-v&lt;ver&gt;</code>, <code>rem-&lt;id&gt;-v&lt;ver&gt;-24h</code>)</td>
    </tr>
    <tr>
      <td><code>src/workers/email.worker.ts</code></td>
      <td>Xử lý <code>lf-email-tx</code>, kiểm tra <code>notification_log</code>, gửi qua Mailpit (dev) hoặc SMTP API (prod)</td>
      <td>CSDL + Nodemailer/Adapter</td>
      <td><code>assertSafeMailConfig()</code> chặn SMTP ngoài ở non-prod; lỗi 5xx → <code>UnrecoverableError</code></td>
    </tr>
    <tr>
      <td><code>src/workers/reminder.worker.ts</code></td>
      <td>Xử lý <code>lf-reminders</code>, kiểm độ mới &amp; hạn chót trong CSDL, đẩy <code>email.reminder</code> (P4)</td>
      <td>CSDL + <code>qEmail</code></td>
      <td>Bỏ qua lịch đã huỷ/cũ phiên bản/quá giờ; dồn mọi thư về <code>lf-email-tx</code> dùng chung <code>limiter</code></td>
    </tr>
    <tr>
      <td><code>src/workers/media.worker.ts</code></td>
      <td>Xử lý <code>lf-media-cpu</code>, kiểm magic bytes + trần pixel, thu nhỏ bằng Sharp, ghi R2</td>
      <td>CSDL + Sharp + R2 S3 SDK</td>
      <td><code>concurrency: 2</code>; key R2 tất định; ảnh hỏng/bom pixel dừng ngay ở lần 1</td>
    </tr>
    <tr>
      <td><code>src/workers/index.ts</code></td>
      <td>Chạy các chốt kiểm lúc khởi động, chia sẻ kết nối Redis và điều phối tắt êm <code>SIGTERM</code></td>
      <td>Mọi Worker + Relay</td>
      <td>Dừng Relay trước → chờ <code>worker.close()</code> xong hết job đang chạy → đóng Redis/CSDL</td>
    </tr>
  </tbody>
</table>

<p>Hãy nhìn trọn vẹn 5 chặng đi của một lượt sinh viên đặt phòng kèm tải ảnh minh chứng trước khi viết dòng mã đầu tiên:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chặng 1</span><span class="lz-t">Express Producer (SQL TX)</span><span class="lz-d"><code>POST /bookings</code> ghi đồng thời <code>bookings</code> + <code>outbox_events</code> rồi trả <code>201 Created</code> trong vài mili-giây — không chờ Redis.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 2</span><span class="lz-t">Outbox Relay → BullMQ</span><span class="lz-d">Relay lấy dòng chờ, huỷ nhắc lịch <code>v1</code> nếu là đổi lịch, rồi đẩy job payload mỏng (chỉ ID) vào <code>lf-email-tx</code>, <code>lf-reminders</code> và <code>lf-media-cpu</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 3</span><span class="lz-t">Cổng kiểm nhắc lịch</span><span class="lz-d">Khi job hẹn giờ tới hạn, <code>lf-reminders</code> đọc lại PostgreSQL và chỉ đẩy <code>email.reminder</code> (P4) sang <code>lf-email-tx</code> nếu lịch còn hiệu lực và chưa tới giờ lab.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 4</span><span class="lz-t">Email Worker → Mailpit / SMTP</span><span class="lz-d">Kiểm khoá duy nhất <code>notification_log</code>, gọi Mailpit (dev) hoặc SMTP thật (prod) dưới một <code>limiter</code> chung, đẩy lỗi 5xx cứng sang <code>lf-dead-letter</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 5</span><span class="lz-t">Media Worker → Sharp + R2</span><span class="lz-d">Soi magic bytes và trần pixel, thu nhỏ ra <code>1280px</code> + <code>320px</code> WebP, ghi lên key R2 tất định và cập nhật <code>booking_media = READY</code>.</span></div>
</div>

<h3>2. Dựng Producer &amp; Outbox Relay — đặt phòng nguyên tử, đổi lịch và dọn nhắc hẹn cũ</h3>
<p>Trong ứng dụng đặt lịch, lỗi khó nhằn nhất ở phía Producer không nằm ở bước tạo mới — mà ở <strong>khi giao dịch rollback hoặc khi sinh viên đổi lịch</strong>. Giả sử Minh đặt phòng <code>LAB-IOT-02</code> (ca <code>2026-12-10-S1</code>) và 10 giây sau Lan bấm đặt đúng phòng và ca đó. PostgreSQL lập tức từ chối giao dịch của Lan vì vi phạm ràng buộc <code>UNIQUE (room_code, slot_key)</code>. Nhờ Producer ghi bảng <code>outbox_events</code> <em>trong cùng giao dịch</em>, cú rollback của Lan không để lại một dòng outbox rác nào và không bao giờ gửi nhầm email xác nhận.</p>
<p>Bây giờ giả sử Minh đổi lịch <code>BK-501</code> từ phiên bản <code>v1</code> sang <code>v2</code> (sang ngày hôm sau). Producer tăng <code>version = 2</code> và chèn sự kiện <code>booking.rescheduled</code> mang cả <code>previousVersion: 1</code> lẫn <code>bookingVersion: 2</code>. Khi Outbox Relay xử lý dòng này, nó gỡ hai job hẹn giờ cũ <code>rem-BK-501-v1-24h</code> và <code>rem-BK-501-v1-2h</code> bằng <code>queue.getJob(id)?.remove()</code>, sau đó lên lịch nhắc mới cho <code>v2</code> kèm email xác nhận <code>confirm-BK-501-v2</code>.</p>

<p>Trên PostgreSQL + Prisma thật, Producer và Relay áp dụng đúng mô hình 3 pha claim-lease đã học ở <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Bài 6.2</a> <em>(đoạn TypeScript/Prisma dưới đây để minh hoạ cấu trúc thật, không chạy độc lập trong bài vì máy soạn không bật PostgreSQL; toàn bộ hành vi rollback, huỷ nhắc lịch cũ và đẩy BullMQ chạy thật ở Demo 1 ngay bên dưới)</em>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// src/producers/booking.service.ts (minh hoa Prisma + PostgreSQL)</span>
export async function createBooking(prisma: PrismaClient, input: CreateBookingInput) {
  return prisma.$transaction(async (tx) =&gt; {
    const booking = await tx.booking.create({
      data: {
        id: input.id,
        studentEmail: input.studentEmail,
        roomCode: input.roomCode,
        slotKey: input.slotKey,
        startAt: new Date(input.startAtMs),
        version: 1,
        status: 'CONFIRMED',
      },
    });
    await tx.outboxEvent.create({
      data: {
        aggregateId: booking.id,
        eventType: 'booking.created',
        payload: {
          v: 1,
          bookingId: booking.id,
          bookingVersion: 1,
          bookingStartAtMs: input.startAtMs,
          correlationId: input.correlationId,
        },
      },
    });
    return booking;
  });
}
<span class="tok-comment">// Trong src/relay/outbox-relay.ts, lay lo dong bang TX ngan tren PostgreSQL:</span>
<span class="tok-comment">// SELECT id, event_type, payload FROM outbox_events</span>
<span class="tok-comment">// WHERE status = 'pending' AND available_at &lt;= now()</span>
<span class="tok-comment">// ORDER BY id ASC LIMIT 50 FOR UPDATE SKIP LOCKED</span></code></pre>

<p>Giờ hãy chạy thật trọn bộ dây chuyền Producer → Outbox → Relay → BullMQ bằng <strong><code>node:sqlite</code> có sẵn trong Node</strong> + <strong>BullMQ 5.81.6</strong> + <strong>Redis 8.2.2</strong> ở Demo 1. Quan sát cả 3 tình huống: (1) đặt phòng hợp lệ <code>BK-501</code>, (2) đặt trùng phòng+ca <code>BK-502</code> rollback sạch 0 dòng outbox, và (3) đổi lịch <code>BK-501</code> từ <code>v1</code> sang <code>v2</code> kèm gỡ sạch hai nhắc lịch cũ trong Redis.</p>
<p><em>Lưu ý khi tự gõ chạy trên máy bạn:</em> Cả 4 demo trong <code>chay/job-10-2-xay-dung/</code> viết bằng ESM (<code>.mjs</code>), chạy thẳng trên Node 22.13+ (<code>node:sqlite</code> không cần cờ từ Node 22.13 / 23.4; nếu bạn đổi sang tệp <code>.ts</code> cú pháp kiểu xoá được, Node 22.18+ / 23.6+ chạy thẳng <code>node file.ts</code> còn Node 22 cũ hơn cần thêm cờ <code>--experimental-strip-types</code>). Ngoài thư mục khoá học, hãy thay <code>batRedisTam</code> bằng Redis cục bộ cổng <code>6379</code>.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trich doan cot loi tu chay/job-10-2-xay-dung/01-producer-va-outbox-labflow.mjs</span>
async function cancelStaleReminders(qReminders, bookingId, oldVersion) {
  const removed = [];
  for (const kind of ['24h', '2h']) {
    const jobId = 'rem-' + bookingId + '-v' + oldVersion + '-' + kind;
    const job = await qReminders.getJob(jobId);
    if (!job) continue;
    try {
      await job.remove();
      removed.push(jobId);
    } catch (err) {
      <span class="tok-comment">// Job da chuyen sang active (dang giu khoa boi Worker) nen remove() nem loi:</span>
      <span class="tok-comment">// bat loi de khong lam hong ca lo Relay — lop kiem version o Reminder Worker se chan lai.</span>
      console.warn('  [RELAY-WARN] Khong go duoc ' + jobId + ': ' + err.message);
    }
  }
  return removed;
}

<span class="tok-comment">// Trong runOutboxRelayBatch(): huy nhac lich v1 neu doi lich, roi day job v2 tat dinh</span>
if (row.event_type === 'booking.rescheduled') {
  removedOld = await cancelStaleReminders(qReminders, p.bookingId, p.previousVersion);
}
await qEmail.add('email.booking-confirm',
  { v: 1, bookingId: p.bookingId, bookingVersion: p.bookingVersion, correlationId: p.correlationId },
  { jobId: 'confirm-' + p.bookingId + '-v' + p.bookingVersion, priority: EMAIL_PRIORITY['email.booking-confirm'] }
);
await qReminders.addBulk([
  { name: 'reminder.24h', data: { v: 1, bookingId: p.bookingId, bookingVersion: p.bookingVersion, bookingStartAtMs: p.bookingStartAtMs, kind: '24h', correlationId: p.correlationId }, opts: { jobId: rem24Id, delay: delay24h } },
  { name: 'reminder.2h',  data: { v: 1, bookingId: p.bookingId, bookingVersion: p.bookingVersion, bookingStartAtMs: p.bookingStartAtMs, kind: '2h',  correlationId: p.correlationId }, opts: { jobId: rem2Id,  delay: delay2h } },
]);</code></pre>
<div class="out">=== BUOC 1: PRODUCER GHI CSDL + OUTBOX (KHONG GOI REDIS TRONG TX) ===
  BK-501 create: {"ok":true,"bookingId":"BK-501","version":1}
  BK-502 create (trung phong+ca): ROLLBACK (UNIQUE constraint failed: bookings.room_code, bookings.slot_key)
  Tong dong outbox_events sau 2 request (BK-502 rollback sach): 1

=== BUOC 2: OUTBOX RELAY DAY DOT 1 SANG BULLMQ ===
  [RELAY] outbox#1 booking.created -&gt; email=confirm-BK-501-v1 | reminders=[rem-BK-501-v1-24h, rem-BK-501-v1-2h]
  Queue counts dot 1: email-prioritized=1 | reminders-delayed=2

=== BUOC 3: SINH VIEN DOI LICH BK-501 (v1 -&gt; v2) &amp; RELAY HUY NHAC CU ===
  BK-501 reschedule: {"ok":true,"bookingId":"BK-501","previousVersion":1,"version":2}
  [RELAY] outbox#2 booking.rescheduled -&gt; huy cu=[rem-BK-501-v1-24h, rem-BK-501-v1-2h] | moi=[confirm-BK-501-v2, rem-BK-501-v2-24h, rem-BK-501-v2-2h]

=== KET QUA KIEM CHUNG TRONG REDIS &amp; SQLITE ===
  lf102-email-tx jobs: confirm-BK-501-v1(p=2), confirm-BK-501-v2(p=2)
  lf102-reminders delayed IDs: rem-BK-501-v2-24h, rem-BK-501-v2-2h
  outbox_events rows: #1:booking.created=published | #2:booking.rescheduled=published</div>

<p>Nhìn kỹ kết quả kiểm chứng thật trong Redis (đo trên máy soạn macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6): cú đặt trùng <code>BK-502</code> để lại đúng <strong>0</strong> dòng rác trong <code>outbox_events</code>, và sau khi Minh đổi lịch sang <code>v2</code>, tập <code>delayed</code> của <code>lf102-reminders</code> chỉ còn <strong>duy nhất</strong> <code>rem-BK-501-v2-24h</code> và <code>rem-BK-501-v2-2h</code> — hai job nhắc lịch cũ <code>v1</code> đã được dọn sạch. Vậy nếu một nhắc lịch <code>v1</code> đã lỡ chuyển sang trạng thái <code>active</code> (đang bị Worker giữ khoá) ngay trước lúc đổi lịch thì sao? Trong BullMQ, gọi <code>job.remove()</code> trên job đang giữ khoá sẽ <strong>ném lỗi</strong> chứ không gỡ được. Vì thế <code>cancelStaleReminders()</code> bắt buộc bọc <code>job.remove()</code> trong <code>try/catch</code> để không làm hỏng cả lô Outbox Relay — coi như job cũ đã giao cho Worker và để lớp kiểm <code>booking.version !== bookingVersion</code> trong Reminder Worker (Mục 3) chặn lại như tuyến phòng thủ thứ hai.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gọi <code>queue.add()</code> trực tiếp trong Express song song với Outbox, hoặc quên gắn <code>-v&lt;version&gt;</code> vào <code>jobId</code> nhắc lịch.</strong> Thứ nhất, nếu route này đi qua Outbox còn route kia lại gọi tắt <code>qEmail.add()</code> thẳng trong Express, chỉ một cú chập chờn Redis là mất âm thầm email ở route đi tắt. Thứ hai, nếu bạn đặt <code>jobId</code> trần là <code>rem-BK-501-24h</code> không có phiên bản, khi đổi lịch mà job cũ vẫn còn nằm trong <code>:completed</code> hoặc <code>:delayed</code>, BullMQ sẽ âm thầm bỏ qua job nhắc lịch mới vì tưởng bị trùng — sinh viên mất luôn lời nhắc ca mới! Luôn gắn <code>v&lt;version&gt;</code> vào <code>jobId</code> và chủ động gỡ <code>v&lt;version - 1&gt;</code>.</p></div>

<h3>3. Dựng Email Worker &amp; tích hợp Mailpit — hộp thư kính an toàn và chống gửi trùng 2 lớp</h3>
<p>Tuyệt đối không trỏ Worker ở môi trường lập trình (dev) hay kiểm thử (staging/CI) vào nhà cung cấp SMTP thật (SendGrid, Resend, Amazon SES hay Gmail cá nhân). Chỉ một vòng lặp chạy test nhầm là hàng loạt thư thật bay tới các địa chỉ giả, gây trả thư cứng (hard bounce — hộp thư đích không tồn tại) và phá hỏng uy tín tên miền gửi thư (bạn sẽ học kỹ về SPF, DKIM, DMARC và uy tín gửi thư ở khoá <a href="/courses/email-infrastructure">Email Infrastructure &amp; Deliverability</a>). Thay vào đó, môi trường dev/CI dùng <strong>Mailpit</strong> — máy chủ hứng SMTP cục bộ siêu nhẹ, mở cổng SMTP <code>1025</code> để nhận thư và giao diện web/REST API ở cổng <code>8025</code> để bạn xem từng lá thư ngay trên trình duyệt (chúng ta sẽ nối container Mailpit vào Docker Compose ở <a href="/courses/background-jobs/learn?lessonSlug=job-10-3-van-hanh">Bài 10.3</a>).</p>

<div class="callout ok"><p><strong>Tự chạy Mailpit thật ngay trên máy bạn (1 lệnh duy nhất):</strong> Chưa cần chờ tới Docker Compose ở Bài 10.3, bạn có thể dựng ngay container Mailpit độc lập để gửi thư thật từ Nodemailer vào <code>127.0.0.1:1025</code> rồi mở trình duyệt <code>http://localhost:8025</code> xem tận mắt lá thư rơi vào hộp kính:</p></div>
<pre><code class="language-bash"><span class="tok-comment"># Dung Mailpit cuc bo: SMTP cong :1025, giao dien Web &amp; REST API cong :8025</span>
docker run --rm --name labflow-mailpit -p 127.0.0.1:1025:1025 -p 127.0.0.1:8025:8025 axllent/mailpit

<span class="tok-comment"># Mo terminal khac kiem tra thu qua API (hoac mo http://localhost:8025 tren trinh duyet)</span>
curl -s http://127.0.0.1:8025/api/v1/messages</code></pre>

<p>Khi Mailpit đã chạy, Email Worker nối vào bằng <strong>Nodemailer</strong> chuẩn, bọc thêm chốt kiểm lúc khởi động <code>assertSafeMailConfig()</code> để dù có copy nhầm tệp <code>.env</code> production về máy cũng không bao giờ gửi lọt thư ra ngoài. Chú ý kỹ cờ <code>secure</code> của Nodemailer: <code>secure: true</code> là <strong>TLS ngầm cho cổng <code>465</code></strong>, còn cổng <code>587</code> kết nối thường trước rồi tự nâng cấp bằng <code>STARTTLS</code> nên bắt buộc đặt <code>secure: false</code> (đặt <code>secure: true</code> ở cổng 587 sẽ nổ lỗi TLS handshake ngay trên production!) <em>(đoạn TypeScript adapter bên dưới để minh hoạ cho máy bạn — không chạy ở đây vì máy soạn không cài Nodemailer và Mailpit; Demo 2 ngay phía dưới chạy thật toàn bộ chốt an toàn, retry/DLQ, Reminder dispatch và lớp đặt chỗ chống trùng CSDL với hàm mô phỏng hộp thư Mailpit)</em>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// src/adapters/mail.adapter.ts (minh hoa Nodemailer + Mailpit tren may ban)</span>
import nodemailer from 'nodemailer';

export function assertSafeMailConfig(env: NodeJS.ProcessEnv) {
  const nodeEnv = env.NODE_ENV ?? 'development';
  const host = env.SMTP_HOST ?? '127.0.0.1';
  const port = Number(env.SMTP_PORT ?? 1025);
  const safeLocalHosts = new Set(['127.0.0.1', 'localhost', 'mailpit']);
  if (nodeEnv !== 'production' &amp;&amp; !safeLocalHosts.has(host)) {
    throw new Error('BLOCKED_UNSAFE_SMTP: moi truong non-prod bat buoc tro ve Mailpit, nhan duoc ' + host);
  }
  return { host, port, secure: port === 465, isProd: nodeEnv === 'production' };
}

export function createMailTransporter(env: NodeJS.ProcessEnv) {
  const cfg = assertSafeMailConfig(env);
  return nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure, <span class="tok-comment">// chi true voi TLS ngam (:465); false cho STARTTLS (:587) va Mailpit (:1025)</span>
    requireTLS: cfg.isProd &amp;&amp; !cfg.secure, <span class="tok-comment">// bat buoc nang cap STARTTLS tren SMTP prod :587</span>
    auth: cfg.isProd ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
    connectionTimeout: 5_000,
    socketTimeout: 10_000,
  });
}</code></pre>

<p>Hãy xem <strong>hàng rào chống gửi trùng 2 lớp</strong> bên trong <code>lf-email-tx</code>:</p>
<ol>
  <li><strong>Lớp 1 — Chống trùng bằng <code>jobId</code> của BullMQ:</strong> Chặn Outbox Relay đẩy trùng cùng một job vào Redis (<code>confirm-BK-601-v1</code>).</li>
  <li><strong>Lớp 2 — Đặt chỗ nguyên tử <code>SENDING</code> trong <code>notification_log</code> với <code>UNIQUE (booking_id, kind, version)</code>:</strong> Nhớ lại <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Bài 3.2</a>: <code>jobId</code> <em>không</em> ngăn được việc gửi lần hai khi job bị retry sau lỗi mạng, bị giao lại vì <code>stalled</code> (treo hết hạn khoá), hay khi kỹ sư chạy lại job từ DLQ với một <code>jobId</code> mới. Quan trọng hơn: nếu bạn chỉ <code>SELECT</code> trước rồi gọi SMTP xong mới <code>INSERT</code>, thì khi <code>concurrency: 2</code> hai bản trùng có thể cùng đi qua <code>SELECT</code> và <strong>cùng gọi SMTP</strong> — lúc đó ràng buộc <code>UNIQUE</code> chỉ ngăn trùng dòng trong CSDL chứ không ngăn gửi trùng thư! Vì vậy Worker phải đặt chỗ nguyên tử <strong>trước khi</strong> gọi SMTP bằng <code>INSERT … status = 'SENDING' ON CONFLICT DO NOTHING</code> rồi kiểm tra số dòng chèn được (<code>changes</code>): chỉ gửi khi chèn mới thành công (hoặc giành lại thành công dòng <code>FAILED_TEMP</code> từ lần lỗi tạm trước), gửi xong thì <code>UPDATE</code> sang <code>SENT</code>. Cũng cần thẳng thắn về khe hở còn lại: nếu Worker chết đột ngột đúng giữa lúc đang gửi khiến dòng kẹt ở <code>SENDING</code> mà chưa kịp sang <code>SENT</code>, cơ chế này chặn được việc gửi trùng mù quáng, nhưng để biết chắc SMTP đã gửi hay chưa bạn cần đối soát qua webhook/API nhà cung cấp hoặc dùng HTTP mail API hỗ trợ <code>Idempotency-Key</code>.</li>
  <li><strong>Gom mọi thư qua một <code>limiter</code> SMTP duy nhất:</strong> Chú ý cách <code>lf-reminders</code> không tự gọi SMTP. Khi <code>rem-BK-603-v1-2h</code> tới hạn, nó kiểm lại PostgreSQL (<code>BK-603</code> còn <code>CONFIRMED</code> và đúng <code>version</code> không?) rồi đẩy <code>email.reminder</code> mức <code>priority: 4</code> sang <code>lf-email-tx</code> — nhờ đó mọi thư đi ra đều đi qua đúng một van bóp tốc độ SMTP (<a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Bài 5.2</a>).</li>
</ol>

<p>Demo 2 chạy thật cả 5 kịch bản email và nhắc lịch trên BullMQ 5.81.6 + <code>node:sqlite</code> (mô phỏng máy gửi mail Mailpit bằng hàm <code>sendViaMailpitMock()</code> ghi vào mảng hộp thư + log console vì máy soạn không cài Mailpit):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Trich doan cot loi tu chay/job-10-2-xay-dung/02-email-worker-va-mailpit-sandbox.mjs</span>
wEmail = new Worker('lf102-email-tx-d2', async (job) =&gt; {
  const { bookingId, bookingVersion, bookingStartAtMs, correlationId } = job.data;
  if (job.name === 'email.reminder' &amp;&amp; bookingStartAtMs &amp;&amp; Date.now() &gt;= bookingStartAtMs) {
    return { skipped: 'past-deadline' };
  }
  const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId);
  if (!booking) throw new UnrecoverableError('BOOKING_NOT_FOUND:' + bookingId);

  <span class="tok-comment">// Dat cho nguyen tu TRUOC khi goi SMTP (chan gui trung ca khi concurrency: 2)</span>
  const claim = db.prepare(
    'INSERT INTO notification_log (booking_id, kind, version, recipient, status, created_at_ms) ' +
    "VALUES (?, ?, ?, ?, 'SENDING', ?) ON CONFLICT(booking_id, kind, version) DO NOTHING"
  ).run(bookingId, job.name, bookingVersion, booking.student_email, Date.now());

  if (claim.changes === 0) {
    const existing = db.prepare(
      'SELECT provider_msg_id, status FROM notification_log WHERE booking_id = ? AND kind = ? AND version = ?'
    ).get(bookingId, job.name, bookingVersion);
    if (existing &amp;&amp; existing.status === 'SENT') {
      return { skipped: 'already-sent', providerMsgId: existing.provider_msg_id };
    }
    if (existing &amp;&amp; existing.status === 'SENDING') {
      return { skipped: 'in-flight-or-ambiguous' };
    }
    const reclaim = db.prepare(
      "UPDATE notification_log SET status = 'SENDING' WHERE booking_id = ? AND kind = ? AND version = ? AND status = 'FAILED_TEMP'"
    ).run(bookingId, job.name, bookingVersion);
    if (reclaim.changes === 0) return { skipped: 'already-claimed-or-failed' };
  }

  try {
    const res = await sendViaMailpitMock({
      to: booking.student_email,
      subject: '[LabFlow] ' + job.name + ' - ' + booking.room_code,
      correlationId,
      idempotencyKey: bookingId + ':' + job.name + ':v' + bookingVersion,
    });
    db.prepare(
      "UPDATE notification_log SET status = 'SENT', provider_msg_id = ? WHERE booking_id = ? AND kind = ? AND version = ?"
    ).run(res.messageId, bookingId, job.name, bookingVersion);
    return { sent: true, msgId: res.messageId };
  } catch (err) {
    if (err.responseCode &gt;= 500 &amp;&amp; err.responseCode &lt; 600) {
      db.prepare("UPDATE notification_log SET status = 'FAILED' WHERE booking_id = ? AND kind = ? AND version = ?").run(bookingId, job.name, bookingVersion);
      throw new UnrecoverableError(err.message);
    }
    db.prepare("UPDATE notification_log SET status = 'FAILED_TEMP' WHERE booking_id = ? AND kind = ? AND version = ?").run(bookingId, job.name, bookingVersion);
    throw err; <span class="tok-comment">// Loi tam 421/429/timeout -&gt; BullMQ tu retry theo capped-exp</span>
  }
}, {
  connection: conn,
  concurrency: 2,
  limiter: { max: 3, duration: 200 },
  settings: { backoffStrategy: createCappedExpBackoff({ baseMs: 80, capMs: 250, jitter: 0.2 }) },
});</code></pre>
<div class="out">=== BUOC 1: KIEM TRA CHOT AN TOAN MAILPIT LUC KHOI DONG ===
  [BLOCKED] BLOCKED_UNSAFE_SMTP: NODE_ENV=development cam ket noi "smtp.sendgrid.net:587" — hay tro ve Mailpit (127.0.0.1:1025)
  [OK] Cau hinh dev hop le: {"ok":true,"mode":"MAILPIT_SANDBOX"}

=== BUOC 2: CHAY EMAIL + REMINDER WORKER TREN BULLMQ 5 ===
  [EMAIL-RETRY] confirm-BK-601-v1 (attempt=1) loi tam: SMTP 421 4.7.0 Temporary rate limit, try again
  [EMAIL-DLQ] confirm-BK-602-v1 dung sau attempt=1 -&gt; lf102-dead-letter (SMTP 550 5.1.1 User unknown (hard bounce))
  [REMINDER-SKIP] rem-BK-604-v1-2h bo qua vi status=CANCELLED
  [REMINDER-DISPATCH] rem-BK-603-v1-2h -&gt; day rem-email-BK-603-v1-2h (p=4) sang lf102-email-tx
  [MAILPIT-SENT] rem-email-BK-603-v1-2h (attempt=1) -&gt; hoa.se18@fpt.edu.vn | msgId=mailpit-1
  [MAILPIT-SENT] confirm-BK-601-v1 (attempt=2) -&gt; flaky.nam@fpt.edu.vn | msgId=mailpit-2

=== BUOC 3: THU REPLAY TRUNG BK-601 (KIEM CHUNG LOP CHONG TRUNG DB) ===
  [EMAIL-SKIP] confirm-BK-601-v1-replay da gui truoc do (mailpit-2) -&gt; 0 gui trung!

=== TONG KET HOP THU MAILPIT MO PHONG &amp; DB ===
  So thu trong Mailpit mock: 2 (BK-601 chi 1 thu, BK-603 1 thu nhac, BK-602/604 = 0)
    - mailpit-1 | to=hoa.se18@fpt.edu.vn | subj="[LabFlow] email.reminder - LAB-AI-01" | corr=req-603
    - mailpit-2 | to=flaky.nam@fpt.edu.vn | subj="[LabFlow] email.booking-confirm - LAB-SE-01" | corr=req-601
  notification_log: SENT=2, FAILED=1 | lf102-dead-letter waiting=1</div>

<p>Mọi bất biến đều đã chứng minh ngay trên lần chạy thật (macOS arm64, Node v26.8.1, Redis 8.2.2 — thứ tự in log giữa các job chạy song song có thể đổi nhẹ giữa các lần chạy nhưng tổng kết luôn giữ nguyên): (1) chốt khởi động chặn ngay <code>smtp.sendgrid.net:587</code> ở chế độ <code>development</code>; (2) <code>BK-601</code> tự lành sau lỗi tạm <code>SMTP 421</code> ở lần 1; (3) <code>BK-602</code> gặp <code>SMTP 550</code> dừng ngay ở lần 1 và rơi vào <code>lf102-dead-letter</code>; (4) <code>BK-604</code> đã huỷ nên nhắc lịch tự bỏ qua, còn <code>BK-603</code> đẩy <code>email.reminder</code> (P4) sang <code>lf102-email-tx</code>; và (5) khi Bước 3 cố tình replay <code>BK-601</code> bằng một <code>jobId</code> hoàn toàn mới (<code>confirm-BK-601-v1-replay</code>), bảng <code>notification_log</code> chặn đứng — hộp thư Mailpit mô phỏng giữ đúng <strong>2 lá thư</strong>.</p>

<h3>4. Dựng Media Resize Worker (Sharp + R2) — cổng kiểm magic bytes, chống OOM và key tất định</h3>
<p>Trong LabFlow, sinh viên chụp ảnh minh chứng lúc nhận hoặc bàn giao thiết bị phòng lab. Trình duyệt tải ảnh gốc trực tiếp lên Cloudflare R2 qua presigned URL (xem thêm khoá <a href="/courses/object-storage/learn?lessonSlug=os-1-2-ops">Object Storage 1.2</a>), rồi API ghi một sự kiện Outbox <code>media.uploaded</code> chỉ chứa <strong>object key</strong> (tuyệt đối không nhét chuỗi base64 vào Redis — <a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">Bài 1.3</a>). Nhiệm vụ của worker <code>lf-media-cpu</code> là biến tệp thô chưa đáng tin đó thành hai bản WebP gọn nhẹ (<code>1280px</code> để xem + <code>320px</code> ảnh thu nhỏ) mà không bao giờ làm nổ RAM trên VPS 6 GB.</p>

<p>Hãy dựng <code>lf-media-cpu</code> theo đúng <strong>đường ống phòng thủ 5 lớp</strong>:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Lớp 1 — Khoá an toàn</span><span class="lz-v">Kiểm <code>objectKey</code> bằng biểu thức chính quy chặt (<code>^uploads/raw/[A-Za-z0-9_-]+/[A-Za-z0-9._-]+$</code>, cấm <code>..</code>) và xác nhận bản ghi CSDL tồn tại trước khi đọc R2.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 2 — Soi đầu tệp</span><span class="lz-v">Kiểm <strong>magic bytes</strong> thật của tệp (không bao giờ tin đuôi <code>.jpg</code> hay header <code>Content-Type</code> từ trình duyệt!) và đọc kích thước ảnh <em>trước khi</em> giải nén pixel (xem <a href="/courses/media-processing/learn?lessonSlug=mp-1-2-metadata">Media Processing 1.2</a>). Gặp tệp HTML/SVG giả hay bom pixel (<code>&gt; 25 MP</code>) thì ném <code>UnrecoverableError</code> ngay.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 3 — Sharp có trần</span><span class="lz-v">Gọi Sharp với <code>limitInputPixels: 25_000_000</code>, tự xoay đúng hướng EXIF bằng <code>.rotate()</code>, thu nhỏ với <code>fit: 'inside', withoutEnlargement: true</code>, báo tiến độ qua <code>job.updateProgress()</code>, giữ <code>concurrency: 2</code> + <code>lockDuration: 60_000</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 4 — Key R2 tất định</span><span class="lz-v">Ghi kết quả vào <code>uploads/processed/&lt;bookingId&gt;/v&lt;ver&gt;-1280.webp</code> và <code>v&lt;ver&gt;-320.webp</code>. Nếu gặp <code>R2 503</code> phải retry thì lần sau ghi đè đúng hai key cũ — <strong>0 tệp mồ côi</strong>.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 5 — Chốt trạng thái</span><span class="lz-v">Cập nhật bảng <code>booking_media</code> sang <code>READY</code> (kèm kích thước và key) hoặc <code>FAILED</code> (khi hỏng hẳn) để frontend Next.js hiển thị rõ thay vì xoay loading vô tận.</span></div>
</div>

<p>Đây là hàm xử lý TypeScript dùng Sharp + Cloudflare R2 SDK chuẩn cho dự án thật của bạn. Chú ý hai chi tiết sống còn: (1) ta chạy hàm đọc magic bytes <code>detectImageMagicBytes()</code> (nhận diện PNG/JPEG/WebP) <em>trước khi</em> đưa dữ liệu cho Sharp; và (2) ta bọc cả <code>sharp(...).metadata()</code> lẫn lệnh resize Sharp trong <code>try/catch</code> để chuyển mọi <code>Error</code> thường mà Sharp ném ra (như <code>"exceeds pixel limit"</code> hoặc định dạng không nhận ra) thành <code>UnrecoverableError</code> — tách bạch hoàn toàn với lỗi gọi R2 (<code>GetObject</code>/<code>PutObject</code>) đặt ngoài khối <code>catch</code> đó để lỗi mạng/<code>503</code> R2 vẫn được BullMQ retry sạch <em>(đoạn mã minh hoạ — không chạy độc lập ở đây vì máy soạn không cài gói <code>sharp</code> và không có khoá R2; Demo 3 ngay bên dưới chạy thật bước kiểm magic bytes PNG/JPEG/WebP, đọc header PNG thuần Node, chặn bom ảnh 25 MP, tính toán <code>fit: 'inside'</code> + <code>withoutEnlargement</code>, retry lỗi <code>R2 503</code> không sinh tệp mồ côi và theo dõi tiến độ qua <code>QueueEvents</code> trên BullMQ 5.81.6)</em>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// src/workers/media.worker.ts (minh hoa Sharp + Cloudflare R2 S3 SDK v3)</span>
import sharp from 'sharp';
import { GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';
import { UnrecoverableError } from 'bullmq';

const MAX_PIXELS = 25_000_000; <span class="tok-comment">// Tran 25 MP (~100 MB bo dem RGBA tho)</span>

function detectImageMagicBytes(buf: Buffer): 'png' | 'jpeg' | 'webp' | null {
  if (buf.length &lt; 12) return null;
  if (buf[0] === 0x89 &amp;&amp; buf[1] === 0x50 &amp;&amp; buf[2] === 0x4e &amp;&amp; buf[3] === 0x47
    &amp;&amp; buf[4] === 0x0d &amp;&amp; buf[5] === 0x0a &amp;&amp; buf[6] === 0x1a &amp;&amp; buf[7] === 0x0a) return 'png';
  if (buf[0] === 0xff &amp;&amp; buf[1] === 0xd8 &amp;&amp; buf[2] === 0xff) return 'jpeg';
  if (buf.subarray(0, 4).toString('ascii') === 'RIFF' &amp;&amp; buf.subarray(8, 12).toString('ascii') === 'WEBP') return 'webp';
  return null;
}

export async function processMediaJob(job: Job&lt;MediaResizePayload&gt;, s3: S3Client, bucket: string) {
  const { bookingId, bookingVersion, objectKey } = job.data;
  if (!/^uploads&#92;/raw&#92;/[A-Za-z0-9_-]+&#92;/[A-Za-z0-9._-]+$/.test(objectKey) || objectKey.includes('..')) {
    throw new UnrecoverableError('UNSAFE_OBJECT_KEY');
  }
  await job.updateProgress({ step: 'fetch', pct: 15 });
  <span class="tok-comment">// Loi R2 dat ngoai try/catch Sharp: 503/mang se retry; chi NoSuchKey moi dung han</span>
  let rawBuf: Buffer;
  try {
    const rawObj = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: objectKey }));
    rawBuf = Buffer.from(await rawObj.Body!.transformToByteArray());
  } catch (err: any) {
    if (err?.name === 'NoSuchKey') throw new UnrecoverableError('SOURCE_NOT_FOUND: ' + objectKey);
    throw err;
  }

  await job.updateProgress({ step: 'inspect', pct: 35 });
  const magic = detectImageMagicBytes(rawBuf);
  if (!magic) throw new UnrecoverableError('INVALID_MAGIC_BYTES');

  <span class="tok-comment">// Boc TOAN BO lenh Sharp: metadata()/resize() nem Error thuong khi vuot pixel limit hay anh hong!</span>
  let fullBuf: Buffer;
  let thumbBuf: Buffer;
  try {
    const meta = await sharp(rawBuf, { limitInputPixels: MAX_PIXELS }).metadata();
    if (!meta.format || !['jpeg', 'png', 'webp'].includes(meta.format)) {
      throw new UnrecoverableError('UNSUPPORTED_IMAGE_FORMAT: ' + meta.format);
    }
    if (!meta.width || !meta.height || meta.width * meta.height &gt; MAX_PIXELS) {
      throw new UnrecoverableError('PIXEL_BOMB_BLOCKED');
    }
    await job.updateProgress({ step: 'resize', pct: 70 });
    [fullBuf, thumbBuf] = await Promise.all([
      sharp(rawBuf, { limitInputPixels: MAX_PIXELS }).rotate().resize(1280, 1280, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toBuffer(),
      sharp(rawBuf, { limitInputPixels: MAX_PIXELS }).rotate().resize(320, 320, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 75 }).toBuffer(),
    ]);
  } catch (err) {
    if (err instanceof UnrecoverableError) throw err;
    throw new UnrecoverableError('SHARP_DECODE_OR_LIMIT_ERROR: ' + (err as Error).message);
  }

  <span class="tok-comment">// Upload R2 nam ngoai try/catch Sharp: R2 503 duoc retry va ghi de sach key tat dinh</span>
  const fullKey = 'uploads/processed/' + bookingId + '/v' + bookingVersion + '-1280.webp';
  const thumbKey = 'uploads/processed/' + bookingId + '/v' + bookingVersion + '-320.webp';
  await Promise.all([
    s3.send(new PutObjectCommand({ Bucket: bucket, Key: fullKey, Body: fullBuf, ContentType: 'image/webp' })),
    s3.send(new PutObjectCommand({ Bucket: bucket, Key: thumbKey, Body: thumbBuf, ContentType: 'image/webp' })),
  ]);
  await job.updateProgress({ step: 'ready', pct: 100 });
  return { fullKey, thumbKey };
}</code></pre>

<p>Bây giờ chạy Demo 3 để nhìn tận mắt 4 tệp ảnh đi qua <code>lf102-media-cpu</code> (kiểm magic bytes cho cả PNG/JPEG/WebP bằng Node thuần, rồi đọc kích thước từ header <code>IHDR</code> của PNG cho bộ mẫu mô phỏng + thư mục tạm giả lập bucket R2; trên production, Sharp đọc kích thước cả JPEG và WebP): một ảnh <code>2400×1600</code> hợp lệ gặp lỗi tạm <code>R2_503</code> ở lần 1 rồi tự lành ở lần 2, một mã độc <code>&lt;svg&gt;</code> giả danh <code>.jpg</code>, một quả bom pixel <code>12000×10000</code> (<code>120 MP</code>), và một ảnh nhỏ <code>640×480</code> được cờ <code>withoutEnlargement</code> giữ nguyên kích thước không phóng vỡ nét:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Trich doan cot loi tu chay/job-10-2-xay-dung/03-media-resize-worker-va-kiem-anh.mjs</span>
function detectMagicFormat(buf) {
  if (buf.length &lt; 12) return null;
  if (buf[0] === 0x89 &amp;&amp; buf[1] === 0x50 &amp;&amp; buf[2] === 0x4e &amp;&amp; buf[3] === 0x47
    &amp;&amp; buf[4] === 0x0d &amp;&amp; buf[5] === 0x0a &amp;&amp; buf[6] === 0x1a &amp;&amp; buf[7] === 0x0a) return 'png';
  if (buf[0] === 0xff &amp;&amp; buf[1] === 0xd8 &amp;&amp; buf[2] === 0xff) return 'jpeg';
  if (buf.subarray(0, 4).toString('ascii') === 'RIFF' &amp;&amp; buf.subarray(8, 12).toString('ascii') === 'WEBP') return 'webp';
  return null;
}

function inspectImageHeader(buf) {
  if (buf.length &lt; 24) throw new UnrecoverableError('CORRUPT_IMAGE: file qua ngan (&lt;24 bytes)');
  const format = detectMagicFormat(buf);
  if (!format) {
    const preview = buf.subarray(0, 16).toString('utf8').replace(/&#92;s+/g, ' ');
    throw new UnrecoverableError('INVALID_MAGIC_BYTES: khong phai PNG/JPEG/WebP hop le (dau file="' + preview + '")');
  }
  if (format !== 'png') throw new UnrecoverableError('DEMO_PNG_ONLY: ban mo phong thuan Node chi doc header PNG');
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  if (width * height &gt; MAX_INPUT_PIXELS) {
    throw new UnrecoverableError('PIXEL_BOMB_BLOCKED: ' + width + 'x' + height + ' (' + (width * height / 1e6).toFixed(1) + ' MP &gt; 25.0 MP)');
  }
  return { format, width, height };
}</code></pre>
<div class="out">=== CHAY 4 JOB ANH QUA lf102-media-cpu (concurrency=2) ===
  [MEDIA-RETRY] media-BK-701-v1 (attempt=1) loi tam R2_503 -&gt; BullMQ backoff &amp; thu lai
  [MEDIA-DEAD] media-BK-702-v1 dung ngay o attempt=1 -&gt; INVALID_MAGIC_BYTES: khong phai PNG/JPEG/WebP hop le (dau file="&lt;svg onload="ale")
  [MEDIA-OK] media-BK-704-v1 (attempt=1) 640x480 -&gt; full=640x480, thumb=320x240 | corr=req-m4
  [MEDIA-DEAD] media-BK-703-v1 dung ngay o attempt=1 -&gt; PIXEL_BOMB_BLOCKED: 12000x10000 (120.0 MP &gt; 25.0 MP)
  [MEDIA-OK] media-BK-701-v1 (attempt=2) 2400x1600 -&gt; full=1280x853, thumb=320x213 | corr=req-m1

=== KET QUA DB, TIEN DO VA KHO R2 GIA LAP ===
  Progress events cua BK-701: fetch:15% -&gt; inspect:35% -&gt; resize:70% -&gt; fetch:15% -&gt; inspect:35% -&gt; resize:70% -&gt; ready:100%
  Tep trong uploads/processed (0 file mo coi): uploads/processed/BK-701/v1-1280.webp | uploads/processed/BK-701/v1-320.webp | uploads/processed/BK-704/v1-1280.webp | uploads/processed/BK-704/v1-320.webp
  DB BK-701: status=READY | size=1280x853 | err=none
  DB BK-702: status=FAILED | size=-x- | err=INVALID_MAGIC_BYTES: khong phai PNG/JPEG/WebP hop le (dau file="&lt;svg onload="ale")
  DB BK-703: status=FAILED | size=-x- | err=PIXEL_BOMB_BLOCKED: 12000x10000 (120.0 MP &gt; 25.0 MP)
  DB BK-704: status=READY | size=640x480 | err=none
  lf102-media-dlq waiting: 2</div>

<p>Hãy nhìn dòng sự kiện tiến độ <code>QueueEvents</code> của <code>BK-701</code>: <code>fetch:15% -&gt; inspect:35% -&gt; resize:70% -&gt; fetch:15% -&gt; inspect:35% -&gt; resize:70% -&gt; ready:100%</code>. Bạn thấy rõ lần 1 leo tới <code>70%</code> thì dính <code>R2_503</code>, lùi chờ rồi chạy lại mượt ở lần 2 tới <code>100%</code> — và thư mục <code>uploads/processed</code> chỉ có <strong>đúng 4 tệp</strong> (2 của <code>BK-701</code>, 2 của <code>BK-704</code>), <strong>0 tệp mồ côi</strong>. Cùng lúc đó, hai tệp độc hại (<code>BK-702</code> giả SVG và <code>BK-703</code> bom 120 MP) đều dừng ngay ở lần 1 mà không tốn một byte bộ đệm giải nén hay lượt retry nào.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đặt tên file đầu ra trên R2 bằng <code>Date.now()</code> / <code>randomUUID()</code>, hoặc tin vào header <code>Content-Type</code> của trình duyệt.</strong> Nếu Worker lưu <code>processed/BK-701-1733551234.webp</code> rồi gặp lỗi ở bước ghi thumbnail hay cập nhật PostgreSQL, lần retry kế tiếp sẽ sinh thêm <code>processed/BK-701-1733551239.webp</code> — để lại tệp mồ côi nằm vĩnh viễn tốn dung lượng R2. Tương tự, bất kỳ ai cũng có thể đổi đuôi tệp HTML/SVG chứa script thành <code>proof.jpg</code> kèm <code>Content-Type: image/jpeg</code>. Luôn soi magic bytes + kích thước thật trước khi giải nén, và luôn tạo key R2 đầu ra tất định theo <code>(bookingId, version, variant)</code>.</p></div>

<h3>5. Nối toàn bộ dây chuyền thành tiến trình Worker thống nhất — chia sẻ kết nối và tắt êm (Graceful Shutdown)</h3>
<p>Từng mảnh ghép đã chạy ngon; giờ ta nối chúng thành tiến trình Worker hoàn chỉnh (<code>src/workers/index.ts</code>) để mỗi lần deploy không làm rơi hay treo job đang chạy dở (<a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">Bài 1.2</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Bài 8.4</a>). Có hai kỷ luật sống còn lúc khởi động và lúc tắt:</p>
<ol>
  <li><strong>Chia sẻ kết nối Redis có chủ đích:</strong> Cấp một kết nối <code>IORedis</code> dùng chung cho tất cả <code>Queue</code> producer (<code>producerConn</code>), và một kết nối <code>workerConn</code> dùng chung (bắt buộc <code>maxRetriesPerRequest: null</code>) cho các Worker. Vì sao Worker vẫn cần thêm kết nối riêng? Bởi các lệnh chặn của Redis (như <code>BZPOPMIN</code> / <code>BRPOPLPUSH</code> / <code>BLMOVE</code>) <strong>chiếm trọn kết nối TCP</strong> trong lúc ngồi chờ job mới — không lệnh nào khác chạy chung trên socket đó được cho tới khi hết chờ. Do đó BullMQ tái dùng <code>workerConn</code> cho các lệnh thường (cập nhật trạng thái, gia hạn khoá) và tự nhân bản thêm 1 kết nối chặn riêng (<code>bclient</code>) cho mỗi Worker. Còn <code>maxRetriesPerRequest: null</code> báo cho <code>ioredis</code> không tự ném lỗi <code>MaxRetriesPerRequestError</code> khi Worker đang chờ chặn gặp cú rớt mạng Redis ngắn (BullMQ bắt buộc tuỳ chọn này cho kết nối Worker). Bảng dưới đây giải thích vì sao Demo 4 đo đúng <code>1 + 1 + 3 = 5</code> kết nối Redis:
<table>
  <thead>
    <tr>
      <th>Kết nối</th>
      <th>Dùng cho</th>
      <th>Loại lệnh Redis</th>
      <th>Số lượng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>producerConn</code></td>
      <td>Dùng chung cho cả 3 <code>Queue</code> (<code>qEmail</code>, <code>qRem</code>, <code>qMedia</code>)</td>
      <td>Lệnh thường không chặn (<code>add</code>, đếm job)</td>
      <td><strong>1</strong></td>
    </tr>
    <tr>
      <td><code>workerConn</code></td>
      <td>Dùng chung cho cả 3 <code>Worker</code> (<code>wEmail</code>, <code>wRem</code>, <code>wMedia</code>)</td>
      <td>Lệnh thường (gia hạn khoá, chốt hoàn tất/lỗi)</td>
      <td><strong>1</strong></td>
    </tr>
    <tr>
      <td><code>bclient</code> (tự nhân bản)</td>
      <td>Mỗi <code>Worker</code> mở thêm 1 kết nối chặn riêng</td>
      <td>Lệnh chặn chờ việc (chiếm riêng socket)</td>
      <td><strong>3</strong></td>
    </tr>
    <tr>
      <td colspan="3"><strong>Tổng kết nối Redis đang hoạt động ở Demo 4 (<code>1 + 1 + 3</code>)</strong></td>
      <td><strong>5</strong></td>
    </tr>
  </tbody>
</table>
<div class="callout warn"><p><strong>Cảnh báo khi thêm <code>QueueEvents</code>:</strong> Đừng tự cộng con số <code>5</code> rồi quên <code>QueueEvents</code>! Mỗi bộ nghe <code>QueueEvents</code> chạy lệnh chặn <code>XREAD</code> trên Redis Stream nên <strong>không thể</strong> dùng chung <code>producerConn</code> hay <code>workerConn</code> — mỗi instance <code>QueueEvents</code> tốn thêm <code>+1</code> kết nối riêng (như ở Demo 3 phải gọi <code>eventsConn = conn.duplicate()</code> cho <code>QueueEvents</code>).</p></div>
  </li>
  <li><strong>Tắt êm theo thứ tự ngược khi nhận <code>SIGTERM</code> / <code>SIGINT</code>:</strong> Khi Docker gửi tín hiệu <code>SIGTERM</code> lúc cập nhật container mới, tuyệt đối không gọi <code>process.exit(0)</code> ngay lập tức (làm cắt ngang ảnh Sharp đang upload dở và gây job <code>stalled</code> 30–60 giây sau!). Hãy đi đúng bậc thang 4 bước sau:</li>
</ol>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Dừng vòng lặp Outbox Relay trước</div><div class="lz-nsub">Huỷ bộ hẹn giờ quét <code>outbox_events</code> để không rút thêm dòng mới vào hàng đợi trong lúc đang xả việc dở.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chờ <code>worker.close()</code> trên mọi Worker</div><div class="lz-nsub">Không truyền <code>force: true</code>: BullMQ lập tức ngừng nhận job mới và kiên nhẫn chờ toàn bộ job đang ở trạng thái <code>active</code> chạy xong và chốt trạng thái cuối.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đóng các tay cầm <code>Queue</code> và <code>QueueEvents</code></div><div class="lz-nsub">Giải phóng các hàng đợi đầu ra sau khi chắc chắn không còn Worker nào đẩy thêm job nối tiếp (như <code>lf-reminders → lf-email-tx</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đóng <code>IORedis</code> và kết nối CSDL</div><div class="lz-nsub">Gọi <code>conn.quit()</code> và <code>prisma.$disconnect()</code>, kèm bộ hẹn giờ cứng <code>25s</code>. <strong>Lưu ý quan trọng:</strong> <code>stop_grace_period</code> mặc định của Docker chỉ là <strong>10 giây</strong> — bạn <em>bắt buộc</em> phải khai báo <code>stop_grace_period: 30s</code> trong <code>docker-compose.yml</code> (sẽ cấu hình ở <a href="/courses/background-jobs/learn?lessonSlug=job-10-3-van-hanh">Bài 10.3</a>), nếu không container sẽ bị <code>SIGKILL</code> ngay ở giây 10 và bộ đếm <code>hardExit</code> 25s không bao giờ kịp chạy!</div></div></div>
</div>

<p>Dưới đây là khung khởi động và tắt êm chuẩn production cho <code>src/workers/index.ts</code> <em>(mã TypeScript minh hoạ — không chạy độc lập; Demo 4 ngay phía dưới chạy thật toàn tuyến Outbox → Relay → 3 Worker → kích hoạt <code>worker.close()</code> ngay khi job ảnh đang chạy dở trên BullMQ 5.81.6)</em>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// src/workers/index.ts (minh hoa tien trinh Worker thong nhat + xu ly SIGTERM)</span>
let shuttingDown = false;

async function shutdown(signal: string) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log('[SHUTDOWN] Nhan ' + signal + ' — dang cho job active hoan tat...');
  <span class="tok-comment">// Bat buoc dat stop_grace_period: 30s trong docker-compose.yml (mac dinh Docker chi la 10s!)</span>
  const hardExit = setTimeout(() =&gt; process.exit(1), 25_000).unref();
  try {
    relay.stop(); <span class="tok-comment">// 1. Ngung quet bang outbox_events</span>
    await Promise.all([wEmail.close(), wRem.close(), wMedia.close()]); <span class="tok-comment">// 2. Cho job dang chay xong</span>
    await Promise.all([qEmail.close(), qRem.close(), qMedia.close(), qDlq.close()]); <span class="tok-comment">// 3. Dong Queue</span>
    await Promise.all([producerConn.quit(), workerConn.quit(), prisma.$disconnect()]); <span class="tok-comment">// 4. Dong ket noi</span>
    clearTimeout(hardExit);
    process.exit(0);
  } catch (err) {
    console.error('[SHUTDOWN] Loi khi tat em:', err);
    process.exit(1);
  }
}

process.once('SIGTERM', () =&gt; void shutdown('SIGTERM'));
process.once('SIGINT', () =&gt; void shutdown('SIGINT'));</code></pre>

<p>Demo 4 nối toàn bộ LabFlow Notify (Outbox → Relay → Email + Reminder + Media Worker) rồi cố tình kích hoạt tắt êm <strong>ngay lúc <code>media-BK-801-v1</code> đang chạy dở giữa chừng</strong>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Trich doan cot loi tu chay/job-10-2-xay-dung/04-end-to-end-labflow-va-tat-em.mjs</span>
<span class="tok-comment">// Cho job media dang chay do (active) va 2 email xong, sau do mo phong SIGTERM</span>
await mediaStarted;
await emailsDone;

const clientList = await producerConn.client('LIST');
const connCount = clientList.trim().split('&#92;n').filter(Boolean).length;

const t0 = Date.now();
relayStopped = true;
await Promise.all([wEmail.close(), wRem.close(), wMedia.close()]);
const closeMs = Date.now() - t0;</code></pre>
<div class="out">=== BUOC 1: RELAY DOC OUTBOX VA DAY VIEC VAO 3 HANG DOI ===
  [RELAY] published outbox#1 (booking.created)
  [WORKER email] xong email.booking-confirm (confirm-BK-801-v1) | corr=req-e2e-801
  [RELAY] published outbox#2 (media.uploaded)
  [WORKER media] BAT DAU resize media-BK-801-v1 (ton ~300ms) | corr=req-e2e-801
  [WORKER rem]   den han rem-BK-801-v1-2h -&gt; day email.reminder sang lf102-e2e-email
  [WORKER email] xong email.reminder (rem-email-BK-801-v1) | corr=req-e2e-801

=== BUOC 2: MO PHONG SIGTERM KHI MEDIA JOB DANG CHAY DO (GRACEFUL SHUTDOWN) ===
  [SHUTDOWN] 1. Da dung Outbox Relay -&gt; 2. Goi worker.close() cho job dang chay xong...
  [WORKER media] HOAN TAT resize media-BK-801-v1 -&gt; uploads/processed/BK-801/v1-1280.webp
  [SHUTDOWN] 3. Tat ca 3 Worker da dong em sau 158ms (khong co job nao bi cat ngang!)

=== BUOC 3: KIEM CHUNG TRANG THAI CUOI ===
  Tong ket noi Redis luc hoat dong (1 producerConn + 1 workerConn + 3 bclient): 5
  Sau shutdown: media active=0 | media failed=0
  DB outbox published=2/2 | notification_log=email.booking-confirm:SENT, email.reminder:SENT
  DB booking_media BK-801: status=READY | out_key=uploads/processed/BK-801/v1-1280.webp</div>

<p>Đọc kỹ các con số đo thật đó (một lần chạy trên máy soạn macOS arm64, Node v26.8.1, Redis 8.2.2 — mili-giây trên máy bạn sẽ xê dịch nhẹ): thay vì cắt ngang <code>media-BK-801-v1</code>, lệnh <code>Promise.all([wEmail.close(), wRem.close(), wMedia.close()])</code> đã kiên nhẫn chờ <strong>158ms</strong> để job ảnh chạy hết và ghi <code>status=READY</code>, kết quả <code>media active=0</code> và <code>media failed=0</code>. Đồng thời việc chia sẻ <code>producerConn</code> + <code>workerConn</code> giữ cả 3 Queue + 3 Worker ở mức đúng <strong>5 kết nối Redis</strong>!</p>

<h3>6. Tình huống "nếu… thì sao", thực tế tại cuongthai.com, sự cố thật và góc nhìn kẻ xấu</h3>
<p>Hãy thử thách hệ thống vừa dựng bằng bốn câu hỏi <strong>"nếu… thì sao"</strong> sắc bén:</p>
<ul>
  <li><strong>Nếu Outbox Relay sập đúng sau khi <code>queue.addBulk()</code> thành công nhưng trước khi kịp <code>UPDATE outbox_events SET status='published'</code> thì sao?</strong> Khi Relay khác thức dậy (sau khi hết hạn thuê dòng — claim lease), nó đọc lại dòng đó và gọi <code>queue.add()</code> lần nữa với cùng <code>jobId</code> tất định (<code>confirm-BK-501-v1</code>). BullMQ tự bỏ qua bản trùng (miễn <code>removeOnComplete</code> giữ cửa sổ hợp lý thay vì <code>true</code>), và kể cả khi cửa sổ giữ đã trôi qua, bảng <code>notification_log</code> vẫn chặn không cho gọi SMTP lần hai.</li>
  <li><strong>Nếu container Mailpit đang tắt trên máy bạn khi bạn bấm thử luồng đặt phòng thì sao?</strong> Route <code>POST /bookings</code> của Express vẫn trả <code>201 Created</code> trong vài mili-giây vì chỉ cần ghi PostgreSQL! Ở phía sau, <code>lf-email-tx</code> bắt lỗi <code>ECONNREFUSED 127.0.0.1:1025</code>, lùi dần retry theo <code>capped-exp</code> và in rõ log báo chưa bật Mailpit.</li>
  <li><strong>Nếu sinh viên đứng ở hành lang Wi-Fi yếu bấm "Gửi ảnh minh chứng" 3 lần liên tiếp thì sao?</strong> Nhờ Producer gắn <code>jobId</code> tất định <code>media-&lt;bookingId&gt;-v&lt;ver&gt;</code> và Media Worker ghi đè đúng key R2 <code>v&lt;ver&gt;-1280.webp</code>, <code>v&lt;ver&gt;-320.webp</code>, thao tác bấm lặp không làm CPU VPS chạy gấp 3 và không đẻ ra 6 tệp rác trên R2.</li>
  <li><strong>Nếu Worker chết đột ngột (hoặc máy chủ SMTP đứt socket TCP đúng trước <code>250 OK</code>) khi dòng <code>notification_log</code> đang ở <code>SENDING</code> thì sao?</strong> Hãy trung thực về khe hở hẹp này của hệ phân tán: lệnh đặt chỗ nguyên tử <code>INSERT … 'SENDING'</code> chặn được Worker khác gửi trùng mù quáng, nhưng nếu tiến trình chết giữa chừng thì dòng bị kẹt ở trạng thái <code>SENDING</code> mà chưa sang <code>SENT</code>. Lúc này hệ thống không biết chắc SMTP đã giao thư hay chưa — để xử lý an toàn các dòng kẹt <code>SENDING</code> cần (a) đối soát lại qua webhook/API trạng thái của nhà cung cấp sau một ngưỡng chờ, hoặc (b) dùng HTTP mail API hỗ trợ header <code>Idempotency-Key</code> (như Resend/Postmark) để gửi lại vẫn an toàn đầu-cuối.</li>
</ul>

<div class="note-ct"><p><strong>Bài học thật từ cuongthai.com nối thẳng vào Dự án 10.2 &amp; 10.3:</strong> (1) Ngày <strong>10/10/2026</strong>, việc chạy dev/test ở máy cá nhân với khoá R2 thật đã để lại <strong>98 tệp rác</strong> trên bucket production, và một lượt chạy tự động đã gửi <strong>email báo cáo thật</strong> ra ngoài gây hàng chục thư trả về tới địa chỉ giả — đó chính là lý do Bài 10.2 bắt buộc cài chốt <code>assertSafeMailConfig()</code> + Mailpit ở môi trường dev và chốt bucket R2 hộp cát; (2) ngày <strong>18/08/2026</strong>, đĩa VPS chỉ còn <strong>1,8 GB</strong> trống khi build Next.js (<code>no space left on device</code>), cùng một lần dùng nhầm Dockerfile Alpine/musl lệch engine Prisma bản glibc gây <strong>API chết 502 khoảng 7 phút</strong> — đây là bài học về <em>chốt kiểm trước khi build/deploy</em> (kiểm dung lượng đĩa trống và chọn đúng base image Debian/glibc cho các thư viện native như Prisma, Sharp) mà ta sẽ đưa vào quy trình deploy ở <a href="/courses/background-jobs/learn?lessonSlug=job-10-3-van-hanh">Bài 10.3</a>; và (3) trong CT Work, các agent AI nhận việc theo cơ chế <strong>thuê việc có hạn (lease) + bộ quét 60 giây</strong> — đúng nguyên lý thu hồi việc treo của Outbox Relay.</p></div>

<p>Hai nguồn kỹ thuật công khai kinh điển cũng củng cố trực tiếp các quyết định này. Bài blog chính thức năm <strong>2017 của Stripe Engineering về idempotency</strong> (<code>stripe.com/blog/idempotency</code>) chỉ ra rằng retry chỉ an toàn khi trạng thái tác động phụ được ghi nhận bền vững gắn với khoá idempotency — đúng thiết kế đặt chỗ <code>notification_log</code> và key R2 tất định của ta. Còn báo cáo sự cố chính thức của <strong>GitLab.com ngày 31/01/2017</strong> (công bố 10/02/2017 trên <code>about.gitlab.com</code>) — bắt nguồn từ việc một kỹ sư xoá nhầm thư mục dữ liệu PostgreSQL trên máy chủ chính — phơi bày một thực tế đau đớn: tác vụ sao lưu <code>pg_dump</code> định kỳ đã hỏng từ trước (do bản <code>pg_dump</code> 9.2 chạy với DB 9.6) nhưng <strong>không ai biết</strong> vì email cảnh báo bị DMARC từ chối. Đây là bài học kinh điển về <strong>giám sát chủ động và kiểm chứng kênh cảnh báo</strong> (đừng bao giờ tưởng hộp thư yên ắng nghĩa là hệ thống chạy nền ổn — phần giám sát và cảnh báo này ta sẽ dựng ở <a href="/courses/background-jobs/learn?lessonSlug=job-10-3-van-hanh">Bài 10.3</a>, còn cấu hình xác thực DMARC sẽ học ở khoá <a href="/courses/email-infrastructure">Email Infrastructure</a>).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy (Góc kẻ xấu) — Bom pixel (Pixel Bomb), giả mạo SVG/XSS, leo thư mục (Path Traversal) trong <code>objectKey</code> và chèn header email.</strong> Kẻ xấu có thể: (1) tải lên tệp PNG chỉ 40 KB nhưng header <code>IHDR</code> khai báo <code>12000×10000</code> pixel, bung ra ~480 MB mảng RGBA trong RAM làm hệ điều hành giết chết container Worker (OOM); (2) đổi tên mã độc <code>&lt;svg onload="..."&gt;</code> thành <code>proof.jpg</code> chờ web trả lại đúng tệp gốc; (3) sửa <code>objectKey</code> thành <code>../../secrets/backup.sql</code> để đọc tệp ngoài thư mục cho phép; hoặc (4) chèn ký tự xuống dòng <code>&#92;r&#92;nBcc: nan-nhan@example.com</code> vào tiêu đề đặt phòng được ghép vào header <code>Subject</code> của email. <strong>4 lớp phòng thủ đã cài trong bài:</strong> kiểm magic bytes + trần <code>limitInputPixels: 25_000_000</code> trước giải nén, mã hoá lại sang WebP (loại sạch mã nhúng), ép regex chặt cho <code>objectKey</code> cấm <code>..</code>, và lọc sạch <code>&#92;r</code>/<code>&#92;n</code> khỏi mọi trường tiêu đề email.</p></div>

<h3>7. 🏢 Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Một kho mã, nhiều điểm vào tiến trình (entrypoint) riêng:</strong> Đội backend giữ <code>src/api.ts</code>, <code>src/relay.ts</code>, <code>src/workers/io-worker.ts</code> (<code>lf-email-tx</code> + <code>lf-reminders</code>) và <code>src/workers/media-worker.ts</code> (<code>lf-media-cpu</code>) trong cùng repo để Docker/Kubernetes dễ tăng giảm bản sao hoặc giới hạn RAM riêng cho nhóm xử lý ảnh mà không ảnh hưởng API và email.</li>
  <li><strong>Mẫu bộ chuyển đổi (Adapter Pattern) cho mọi tác động bên ngoài:</strong> Gửi thư và lưu trữ tệp đều đứng sau giao diện mỏng (<code>MailAdapter</code>: <code>MailpitAdapter</code> ở dev/CI vs <code>SesAdapter</code>/<code>ResendAdapter</code> ở prod; <code>StorageAdapter</code>: thư mục cục bộ/MinIO vs Cloudflare R2). Mã nghiệp vụ không bao giờ import trực tiếp Nodemailer hay S3 SDK.</li>
  <li><strong>Chốt chặn lỗi ngay lúc khởi động (Fail-fast Boot Guards):</strong> Mọi tiến trình Worker đều chạy <code>validateTopology()</code> + <code>assertSafeMailConfig()</code> + <code>assertSafeStorageConfig()</code> trước khi mở bất kỳ <code>new Worker()</code> nào, giúp phát hiện cấu hình sai ngay ở CI thay vì để rò ra production.</li>
  <li><strong>Log JSON có cấu trúc mang theo <code>correlationId</code>:</strong> Mỗi job ghi rõ <code>{ correlationId, queue, jobId, bookingId, attempt, durationMs, outcome }</code> để kỹ sư lần trọn một lượt đặt phòng từ Nginx → Express → Outbox → Redis → Mailpit/Sharp (<a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Bài 9.2</a>).</li>
  <li><strong>Danh sách 4 câu kiểm khi review PR Worker mới:</strong> <em>(1) Job này chạy hai lần thì sao? (2) <code>SIGTERM</code> rơi xuống giữa lúc đang chạy thì sao? (3) Tệp đầu vào nặng 100 MB hoặc bị giả định dạng thì sao? (4) Có chốt nào chặn dev/CI đụng vào người dùng thật không?</em></li>
</ul>

<h3>8. 🎯 Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher — Thực tập OJT] "Tại sao khi dev lại phải mất công dựng Mailpit thay vì chỉ <code>console.log(email)</code> hoặc dùng luôn tài khoản Gmail cá nhân?"</strong>
    <p><em>Câu trả lời mẫu:</em> <code>console.log</code> bỏ qua toàn bộ bước đóng gói giao thức SMTP, timeout kết nối, mã hoá MIME và hiển thị HTML — nên lỗi chỉ nổ lúc lên production. Còn dùng Gmail thật dễ dính giới hạn gửi hoặc lỡ gửi thư từ dữ liệu test ra địa chỉ thật gây bounce. Mailpit dựng một máy chủ SMTP cục bộ thật trên cổng <code>1025</code> kèm hộp thư web cổng <code>8025</code> — chạy đúng mã Nodemailer thật mà phạm vi ảnh hưởng ra ngoài bằng 0.</p>
    <p><em>Câu hỏi đào sâu "Vì sao?":</em> "Làm sao đảm bảo một bạn mới trong nhóm không lỡ copy khoá SMTP production vào tệp <code>.env</code>?" — Cài chốt kiểm lúc khởi động (<code>assertSafeMailConfig</code>) từ chối bật tiến trình nếu <code>NODE_ENV !== 'production'</code> mà <code>SMTP_HOST</code> không nằm trong danh sách cục bộ/Mailpit.</p>
    <p><em>Lỗi hay gặp:</em> Trả lời "chỉ cần dặn nhau cẩn thận tệp <code>.env</code>" — kỷ luật con người luôn có lúc sơ suất; chốt chặn tự động bằng mã mới bảo vệ được hệ thống.</p>
  </li>
  <li><strong>[Junior — 1–2 năm] "Hãy mô tả cách Email Worker của bạn ngăn gửi trùng email xác nhận khi Outbox Relay sập hoặc BullMQ thử lại."</strong>
    <p><em>Câu trả lời mẫu:</em> Phối hợp hai lớp độc lập. Lớp 1 dùng <code>jobId</code> tất định gắn phiên bản của BullMQ (<code>confirm-&lt;bookingId&gt;-v&lt;ver&gt;</code>) kết hợp <code>removeOnComplete: { age, count }</code> (tuyệt đối không đặt <code>true</code>) để chặn Relay đẩy trùng vào Redis. Lớp 2 đặt chỗ nguyên tử trong bảng <code>notification_log</code> trên PostgreSQL có ràng buộc <code>UNIQUE (booking_id, kind, version)</code> <em>trước khi</em> gọi SMTP — bằng <code>INSERT … status='SENDING' ON CONFLICT DO NOTHING</code> rồi kiểm tra số dòng chèn được (<code>changes</code>) — gửi thành công thì <code>UPDATE</code> sang <code>SENT</code> (lỗi tạm thì chuyển <code>FAILED_TEMP</code> để lần retry giành lại). Cách này chặn gửi trùng ngay cả khi 2 bản trùng chạy song song với <code>concurrency: 2</code>.</p>
    <p><em>Câu hỏi đào sâu "Vì sao?":</em> "Nếu Worker chết đúng lúc đang gọi SMTP sau khi đã chèn <code>SENDING</code> thì sao?" — Dòng sẽ nằm ở trạng thái lửng <code>SENDING</code> mà chưa sang <code>SENT</code>: cơ chế này chặn được gửi trùng mù quáng, và ta xử lý khe hở này bằng cách đối soát qua webhook/API nhà cung cấp hoặc truyền header <code>Idempotency-Key</code> của HTTP mail API.</p>
    <p><em>Lỗi hay gặp:</em> Chỉ <code>SELECT</code> kiểm tra trước khi gọi SMTP rồi mới <code>INSERT</code> bản ghi <code>SENT</code> sau — khi <code>concurrency &gt;= 2</code>, hai job trùng cùng đi qua <code>SELECT</code> và cùng gọi SMTP.</p>
  </li>
  <li><strong>[Mid — 2–3 năm] "Sinh viên tải lên tệp <code>proof.jpg</code> nặng có 150 KB mà container xử lý ảnh của bạn chết OOM (Exit 137). Chuyện gì đã xảy ra và bạn sửa thế nào?"</strong>
    <p><em>Câu trả lời mẫu:</em> Rất có thể là bom giải nén / bom pixel (tệp PNG/JPEG nén rất nhỏ nhưng header khai kích thước khổng lồ như <code>12000×10000</code> = 120 MP ≈ 480 MB mảng RGBA trong RAM, nhân với số job chạy song song). Sửa theo 4 bước: (1) kiểm magic bytes nhị phân và kích thước ở header <em>trước khi</em> giải nén; (2) đặt <code>limitInputPixels: 25_000_000</code> cho Sharp và ném <code>UnrecoverableError</code> khi vượt ngưỡng để không retry; (3) giới hạn <code>concurrency: 2</code> trong hàng đợi/container riêng; và (4) dùng key R2 đầu ra tất định để các lần retry lỗi mạng hợp lệ không sinh tệp mồ côi.</p>
    <p><em>Câu hỏi đào sâu "Vì sao?":</em> "Vì sao phải ném <code>UnrecoverableError</code> thay vì lỗi thường?" — Ném lỗi thường khiến BullMQ thử lại đúng quả bom đó 3–5 lần, lần lượt giết OOM toàn bộ các container Worker khoẻ mạnh trong vòng lặp sập.</p>
    <p><em>Lỗi hay gặp:</em> Chỉ kiểm tra dung lượng tệp HTTP (ví dụ <code>&lt; 5 MB</code>) — một tệp PNG đơn sắc chỉ 50 KB vẫn có thể bung ra hàng trăm MB trong RAM.</p>
  </li>
  <li><strong>[Senior — 3+ năm] "Mô tả từng bước chuyện gì xảy ra khi bạn deploy bản mới của các Worker LabFlow trong lúc đang có 15 email và 2 ảnh Sharp chạy dở."</strong>
    <p><em>Câu trả lời mẫu:</em> Docker gửi tín hiệu <code>SIGTERM</code> tới container Worker cũ. Bộ xử lý tắt êm lập tức: (1) dừng Outbox Relay không lấy thêm dòng mới, (2) gọi <code>await Promise.all(workers.map(w =&gt; w.close()))</code> không có <code>force</code> để BullMQ ngừng nhận job mới nhưng chờ trọn 15 email và 2 ảnh Sharp đang <code>active</code> chạy xong và chốt trạng thái CSDL/R2, (3) đóng các tay cầm <code>Queue</code>/<code>QueueEvents</code>, và (4) gọi <code>quit()</code> cho <code>IORedis</code> và ngắt kết nối Prisma — bọc dưới bộ hẹn giờ cứng <code>25s</code>. Điểm mấu chốt: <code>stop_grace_period</code> <strong>mặc định của Docker chỉ là 10 giây</strong>, nên ta bắt buộc phải cấu hình <code>stop_grace_period: 30s</code> trong <code>docker-compose.yml</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-10-3-van-hanh">Bài 10.3</a>); nếu quên đặt, Docker sẽ gửi <code>SIGKILL</code> ở giây 10 trước khi <code>hardExit</code> 25s kịp chạy. Kết quả: 0 job treo, 0 email mất, 0 tệp ghi dở.</p>
    <p><em>Câu hỏi đào sâu "Vì sao?":</em> "Nếu có một job Sharp bị treo hẳn 40 giây vượt quá ngưỡng chờ 25 giây thì sao?" — Hẹn giờ cứng 25s thoát tiến trình trước mốc <code>SIGKILL</code> 30s của Docker để không kẹt deploy, và khi khoá Redis của job đó hết hạn <code>lockDuration</code>, Worker mới thu hồi nó như một job <code>stalled</code> rồi chạy lại an toàn nhờ key R2 tất định và cập nhật CSDL idempotent.</p>
    <p><em>Lỗi hay gặp:</em> Gọi thẳng <code>process.exit(0)</code> trong hàm bắt <code>SIGTERM</code>, đóng kết nối <code>IORedis</code> trước khi <code>worker.close()</code> xong, hoặc tưởng Docker mặc định chờ 30 giây mà quên nâng <code>stop_grace_period</code> khỏi mức 10s.</p>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
  <li>Chạy <code>node chay/job-10-2-xay-dung/01-producer-va-outbox-labflow.mjs</code>. Trên bản sao cục bộ, thêm bước thứ ba huỷ lịch <code>BK-501</code> (<code>v2 -&gt; v3</code>, <code>event_type = 'booking.cancelled'</code>). Bạn <em>không</em> cần sửa schema SQLite (cột <code>outbox_events.event_type</code> đã là <code>TEXT</code> tự do); chỉ sửa đúng hai chỗ: (a) thêm hàm <code>cancelBookingWithOutbox(db, { id, correlationId })</code> ngay dưới <code>rescheduleBookingWithOutbox()</code> để cập nhật <code>bookings SET status = 'CANCELLED', version = cur.version + 1</code> và chèn dòng <code>'booking.cancelled'</code>; (b) trong <code>runOutboxRelayBatch()</code>, thêm nhánh <code>if (row.event_type === 'booking.cancelled')</code> trước đoạn đẩy <code>email.booking-confirm</code> theo khung 4 dòng sau:
<pre><code class="language-javascript">if (row.event_type === 'booking.cancelled') {
  const removedOld = await cancelStaleReminders(qReminders, p.bookingId, p.previousVersion);
  await qEmail.add('email.booking-cancel', p, { jobId: 'cancel-' + p.bookingId + '-v' + p.bookingVersion, priority: EMAIL_PRIORITY['email.booking-cancel'] });
  db.prepare("UPDATE outbox_events SET status = 'published', published_at_ms = ? WHERE id = ?").run(Date.now(), row.id);
  summary.push({ outboxId: row.id, eventType: row.event_type, emailJobId: 'cancel-' + p.bookingId + '-v' + p.bookingVersion, removedOld }); continue;
}</code></pre>
  <strong>Đáp án mong đợi:</strong> <code>outbox_events</code> có đúng <strong>3</strong> dòng đã phát hành (<code>#1:booking.created=published | #2:booking.rescheduled=published | #3:booking.cancelled=published</code>); <code>lf102-email-tx jobs</code> gồm <code>cancel-BK-501-v3(p=2), confirm-BK-501-v1(p=2), confirm-BK-501-v2(p=2)</code>; và <code>lf102-reminders delayed IDs</code> rỗng hoàn toàn.</li>
  <li>Chạy <code>node chay/job-10-2-xay-dung/02-email-worker-va-mailpit-sandbox.mjs</code>. Trước hết truyền <code>nodeEnv: 'staging', smtpHost: 'smtp.resend.com', smtpPort: 587</code> vào <code>assertSafeMailConfig()</code> để thấy chốt chặn ném <code>BLOCKED_UNSAFE_SMTP</code> và đối chiếu lý do <code>confirm-BK-601-v1-replay</code> rơi vào <code>claim.changes === 0</code> rồi in <code>[EMAIL-SKIP]</code>. Sau đó bật Mailpit thật (<code>docker run --rm -p 127.0.0.1:1025:1025 -p 127.0.0.1:8025:8025 axllent/mailpit</code>), viết một đoạn ngắn dùng Nodemailer (<code>host: '127.0.0.1', port: 1025, secure: false</code>) gửi một lá thư thật vào <code>:1025</code> rồi mở <code>http://localhost:8025</code> trên trình duyệt xem tận mắt thư hiển thị trong giao diện Mailpit!</li>
  <li>Chạy <code>node chay/job-10-2-xay-dung/03-media-resize-worker-va-kiem-anh.mjs</code>. Thêm mẫu thử thứ năm có <code>objectKey</code> là <code>uploads/raw/BK-705/../../secret.png</code> (tấn công leo thư mục) và xác nhận Worker chặn ngay ở lần 1 với lỗi <code>UNSAFE_OBJECT_KEY</code> mà không đọc tệp nào ngoài thư mục R2 giả lập.</li>
  <li>Chạy <code>node chay/job-10-2-xay-dung/04-end-to-end-labflow-va-tat-em.mjs</code>. Tăng thời gian mô phỏng resize từ <code>300</code> ms lên <code>600</code> ms và kiểm chứng <code>worker.close()</code> tự động chờ lâu hơn để <code>media-BK-801-v1</code> vẫn hoàn tất sạch với <code>media active=0 | media failed=0</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> cả 4 kịch bản thoát với mã <code>0</code> trên máy bạn, bạn thấy tận mắt ít nhất 1 email gửi từ Nodemailer trong giao diện Mailpit <code>http://localhost:8025</code>, chứng kiến <code>0</code> tệp mồ côi sau retry R2, <code>0</code> email trùng khi replay và <code>0</code> job treo/hỏng sau cú tắt êm giữa chừng — sẵn sàng đóng gói Docker Compose, gắn giám sát và diễn tập sự cố ở <a href="/courses/background-jobs/learn?lessonSlug=job-10-3-van-hanh">Bài 10.3</a>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Mailpit (hộp thư hứng SMTP cục bộ)</span><span class="v">Máy chủ SMTP nhẹ cho môi trường dev/CI (SMTP cổng 1025, giao diện web/API cổng 8025) giúp kiểm thử gửi mail thật mà không bao giờ gửi ra ngoài.</span></div>
  <div class="kv"><span class="k">Outbox Relay (bộ chuyển tiếp sổ giao ca)</span><span class="v">Tiến trình nền đọc các dòng đã commit trong bảng <code>outbox_events</code>, đẩy job tất định sang BullMQ rồi đánh dấu đã phát hành.</span></div>
  <div class="kv"><span class="k">Environment Sandbox Guard (chốt an toàn môi trường)</span><span class="v">Hàm kiểm tra lúc khởi động (như <code>assertSafeMailConfig</code>) chặn bật tiến trình non-prod nếu trỏ nhầm vào SMTP hay bucket R2 production.</span></div>
  <div class="kv"><span class="k">Magic Bytes (byte nhận diện định dạng)</span><span class="v">Chuỗi byte cố định nằm ở đầu tệp nhị phân (như <code>89 50 4E 47</code> của PNG) dùng để xác minh loại tệp thật thay vì tin đuôi tên tệp.</span></div>
  <div class="kv"><span class="k">Pixel Bomb (bom kích thước ảnh)</span><span class="v">Tệp ảnh nén rất nhẹ nhưng khai kích thước hàng chục nghìn pixel, khi giải nén sẽ bung hàng trăm MB RAM làm sập OOM container Worker.</span></div>
  <div class="kv"><span class="k">Deterministic Output Key (khoá lưu trữ tất định)</span><span class="v">Đường dẫn tệp R2 tính trực tiếp từ ID và phiên bản (<code>uploads/processed/&lt;id&gt;/v&lt;ver&gt;-1280.webp</code>) để retry ghi đè sạch, không sinh tệp mồ côi.</span></div>
  <div class="kv"><span class="k">Graceful Shutdown (tắt êm)</span><span class="v">Quy trình ngừng nhận việc mới khi gặp <code>SIGTERM</code> và chờ <code>worker.close()</code> chạy hết các job đang dở trước khi đóng Redis và CSDL.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Một giao dịch nguyên tử phía Producer:</strong> Express ghi <code>bookings</code> và <code>outbox_events</code> trong cùng một SQL transaction (không gọi Redis trong TX), đảm bảo rollback sạch 0 dòng rác và đổi lịch <code>v1 → v2</code> tự dọn sạch nhắc lịch cũ.</li>
  <li><strong>Mailpit + chốt khởi động bảo vệ người dùng thật:</strong> Worker ở môi trường non-prod gửi vào Mailpit (<code>:1025</code>/<code>:8025</code>) và từ chối chạy nếu trỏ ra SMTP ngoài — bịt kín nguy cơ sự cố gửi mail nhầm kiểu 10/10/2026.</li>
  <li><strong>Hai lớp chống gửi trùng email:</strong> <code>jobId</code> tất định gắn phiên bản của BullMQ chặn Relay đẩy trùng, còn lệnh đặt chỗ nguyên tử <code>INSERT … 'SENDING' ON CONFLICT DO NOTHING</code> + kiểm tra <code>changes</code> trong bảng <code>notification_log</code> (<code>UNIQUE (booking_id, kind, version)</code>) giữ quyền gửi <em>trước khi</em> gọi SMTP rồi <code>UPDATE</code> sang <code>SENT</code> — chặn gửi lặp cả khi chạy song song, retry hay replay từ DLQ (chỉ còn khe hở hẹp <code>SENDING</code> khi Worker chết giữa chừng cần đối soát webhook/API).</li>
  <li><strong>Soi ảnh trước khi giải nén:</strong> Kiểm regex chặt cho <code>objectKey</code>, kiểm magic bytes và trần <code>limitInputPixels: 25_000_000</code> trước khi gọi Sharp, ném <code>UnrecoverableError</code> cho ảnh hỏng/bom pixel và ghi key R2 tất định để không sinh tệp mồ côi.</li>
  <li><strong>Dùng chung kết nối và tắt êm ngược thứ tự:</strong> Chia sẻ <code>producerConn</code> và <code>workerConn</code> giữ 3 Queue + 3 Worker ở đúng <strong>5 kết nối Redis</strong>; khi nhận <code>SIGTERM</code>, dừng Relay → <code>await worker.close()</code> → đóng Queue → đóng Redis/CSDL.</li>
  <li><strong>Bước tiếp theo:</strong> Ở <a href="/courses/background-jobs/learn?lessonSlug=job-10-3-van-hanh">Bài 10.3 — Vận hành</a>, bạn sẽ đóng gói trọn bộ mã này vào Docker Compose kèm Mailpit + Bull Board và chạy diễn tập sự cố, rồi tổng kết câu chuyện phỏng vấn ở <a href="/courses/background-jobs/learn?lessonSlug=job-10-4-tong-ket">Bài 10.4</a>.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ</span><span class="lc-sub">Tra cứu cơ chế tắt êm <code>worker.close()</code>, theo dõi tiến độ <code>QueueEvents</code>, <code>limiter</code> và <code>UnrecoverableError</code>.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Transactional Outbox Pattern (Microservices.io)</span><span class="lc-sub">Tài liệu chuẩn về mẫu ghi nguyên tử nghiệp vụ + bảng outbox đi kèm tiến trình Relay bất đồng bộ.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức Node.js</span><span class="lc-sub">Tra cứu <code>node:sqlite</code> (<code>DatabaseSync</code>), đọc nhị phân <code>Buffer</code> và bắt tín hiệu hệ điều hành (<code>SIGTERM</code>).</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Thiết kế API vững chắc với Idempotency (2017)</span><span class="lc-sub">Bài viết kinh điển giải thích vì sao retry chỉ an toàn khi gắn khoá idempotency với bản ghi trạng thái trong CSDL.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Báo cáo sự cố cơ sở dữ liệu GitLab.com (31/01/2017)</span><span class="lc-sub">Postmortem chính thức cho thấy hậu quả khi sao lưu <code>pg_dump</code> hỏng mà không ai hay biết do email cảnh báo bị DMARC từ chối — bài học cốt lõi về giám sát và kiểm chứng kênh cảnh báo.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.3 — Operating it|||10.3 — Vận hành",
      slug: "job-10-3-van-hanh",
      type: "LESSON",
      isFreePreview: true,
      description: "Đóng gói LabFlow Notify bằng Docker Compose tách khoang an toàn với cửa kiểm smoke-test, nối giám sát hợp nhất BullMQ + Outbox + Redis, và chạy diễn tập sự cố Game Day (SIGKILL, bão lỗi SMTP/DLQ, Redis OOM) chứng minh 0 mất đơn và 0 gửi trùng.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.3 · Capstone — Operating LabFlow Notify</span>
<h2>Package, monitor, and fire-drill LabFlow Notify before real traffic hits</h2>
<p class="lead">Code that works on your laptop is only half the system. In <a href="/courses/background-jobs/learn?lessonSlug=job-10-1-thiet-ke">Lesson 10.1</a> you designed the 4+1 queue topology, and in <a href="/courses/background-jobs/learn?lessonSlug=job-10-2-xay-dung">Lesson 10.2</a> you built the Outbox Producer, Relay, Mailpit Email Worker, and Sharp Media Worker. Now you take <strong>LabFlow Notify</strong> through sea trials: packaging watertight Docker Compose services, wiring unified monitoring across BullMQ + Outbox + Redis, and executing live incident drills (Game Day) to prove zero lost bookings and zero duplicate emails under failure.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/docker/learn?lessonSlug=dk-10-3-api-migration">Docker 10.3 — API, worker, and migrations</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-1-compose-tren-vps">Deploy VPS 13.1 — Compose on a VPS</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-5-worker-chet-va-van-hanh">Node.js 13.5 — Crashed workers, stalled jobs, and cleanup</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-15-6-health-check-canh-bao">Node.js 15.6 — Health checks and alerting</a>, and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3 — Tracing across boundaries</a>: general Compose syntax, single-worker SIGTERM basics, and cross-service correlation fundamentals.</p></div>
<p>Within this course, <a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Lesson 8.1</a> introduced Prometheus/Bull Board concepts, <a href="/courses/background-jobs/learn?lessonSlug=job-8-2-docker">Lesson 8.2</a> covered Docker worker patterns, and <a href="/courses/background-jobs/learn?lessonSlug=job-9-3-su-co">Lesson 9.3</a> taught incident diagnostics. Here we assemble all of those pieces into <strong>one concrete operating manual for LabFlow Notify</strong> — and deliberately break our running system in three controlled drills before you prepare your final interview story in <a href="/courses/background-jobs/learn?lessonSlug=job-10-4-tong-ket">Lesson 10.4</a>.</p>

<h3>1. Sea trials for LabFlow Notify — why you never ship an untested operations plan</h3>
<p>Think of launching LabFlow Notify like taking a newly built <strong>cargo ship on sea trials inside a sheltered bay</strong> before crossing open ocean:</p>
<ul>
  <li><strong>Docker Compose with watertight compartments (<code>compose.yaml</code> + <code>compose.prod.yaml</code>):</strong> Even if the heavy engine room floods (<code>worker-media</code> hits an image bomb and OOMs), the watertight bulkhead keeps the fast communication room (<code>worker-io</code> for OTP and confirmation emails) completely dry and running. And the training simulator (<code>mailpit</code>) is locked behind <code>profiles: ["dev"]</code> so it can never accidentally sail into production.</li>
  <li><strong>Bridge instrument panel (Health + <code>/metrics</code> + Guarded Ops + Smoke-test):</strong> You do not wait for angry students to message your group chat saying "I never got my lab confirmation." Your bridge panel shows fuel level (Redis <code>used_memory / maxmemory</code>), queue backlog per lane, Outbox pending rows in SQLite/PostgreSQL, and runs an automated post-deploy smoke test right after every container swap.</li>
  <li><strong>Live fire drill (Incident Game Day):</strong> A rescue manual sitting unread in a folder is wishful thinking. Before going live, you intentionally pull the plug on <code>worker-media</code> with <code>SIGKILL</code>, break SMTP with <code>421</code> + <code>550</code> errors, and drive Redis <code>noeviction</code> straight into <code>OOM</code> while measuring <strong>MTTD</strong> (Mean Time To Detect), <strong>MTTR</strong> (Mean Time To Recover), and hard business invariants: <em>zero lost bookings, zero duplicate emails, zero orphan files</em>.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Edge tier (Public)</span><span class="lz-v">Cloudflare (DNS + proxy) &rarr; Nginx reverse proxy. Only exposes HTTP/HTTPS <code>80/443</code>. Protects <code>/ops/queues/*</code> and Bull Board behind VPN/SSH tunnel or Cloudflare Access + RBAC.</span></div>
  <div class="lz-layer"><span class="lz-k">App &amp; Relay tier</span><span class="lz-v"><code>api</code> (Express + Prisma, writes <code>bookings</code> + <code>outbox_events</code> atomically) and <code>outbox-relay</code> (polls pending rows, cancels stale reminders on reschedule, pushes to BullMQ).</span></div>
  <div class="lz-layer"><span class="lz-k">Bulkhead Worker tier</span><span class="lz-v"><code>worker-io</code> (<code>lf-email-tx</code> + <code>lf-reminders</code>, <code>stop_grace_period: 30s</code>, scalable) isolated from <code>worker-media</code> (<code>lf-media-cpu</code> + <code>lf-reports-batch</code>, <code>stop_grace_period: 90s</code>, strict RAM cap).</span></div>
  <div class="lz-layer"><span class="lz-k">Stateful tier (Internal)</span><span class="lz-v"><code>postgres</code> (persistent volume) + <code>redis-queue</code> (<code>--appendonly yes --maxmemory-policy noeviction</code>, <strong>zero host ports exposed</strong>) + <code>mailpit</code> (gated behind <code>profiles: ["dev"]</code> only).</span></div>
</div>

<h3>2. Packaging LabFlow Notify with Docker Compose and a pre/post-deploy gate</h3>
<p>In <a href="/courses/background-jobs/learn?lessonSlug=job-10-2-xay-dung">Lesson 10.2</a>, you built one unified codebase where environment variables pick which role boots. Now look at how the complete <code>compose.yaml</code> wires all services together on a single 6 GB VPS (like <code>cuongthai.com</code>), using YAML anchors and strict operational guardrails. <em>(The YAML below is an illustrative production template — Docker Engine is not installed in the lesson authoring sandbox; the exact validation and smoke-test behavior runs live in Demo 1 right below.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># compose.yaml — LabFlow Notify production-ready layout (illustrative; no Docker in authoring env)</span>
x-node-runtime: &amp;node-runtime
  image: ghcr.io/your-org/labflow-notify:&#36;{IMAGE_TAG:?set IMAGE_TAG to commit SHA}
  init: true
  restart: unless-stopped
  env_file:
    - .env.production
  depends_on:
    postgres:
      condition: service_healthy
    redis-queue:
      condition: service_healthy
  logging:
    driver: json-file
    options:
      max-size: "10m"
      max-file: "3"

services:
  postgres:
    image: postgres:16-bookworm
    restart: unless-stopped
    volumes:
      - pg_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U labflow -d labflow"]
      interval: 10s
      timeout: 5s
      retries: 5

  redis-queue:
    image: redis:8-alpine
    restart: unless-stopped
    environment:
      REDISCLI_AUTH: &#36;{REDIS_PASSWORD:?required}
    command: &gt;
      redis-server
      --appendonly yes
      --appendfsync everysec
      --maxmemory 512mb
      --maxmemory-policy noeviction
      --requirepass &#36;{REDIS_PASSWORD:?required}
    volumes:
      - redis_queue_data:/data
    <span class="tok-comment"># CRITICAL: NO ports: ["6379:6379"] — stays strictly inside Compose internal network</span>
    healthcheck:
      test: ["CMD-SHELL", "redis-cli ping | grep PONG"]
      interval: 10s
      timeout: 3s
      retries: 5

  api:
    &lt;&lt;: *node-runtime
    command: ["node", "dist/server.js"]
    stop_grace_period: 20s
    ports:
      - "127.0.0.1:4000:4000"
    mem_limit: 512m

  outbox-relay:
    &lt;&lt;: *node-runtime
    command: ["node", "dist/relay/outbox-relay.js"]
    stop_grace_period: 20s
    mem_limit: 256m

  worker-io:
    &lt;&lt;: *node-runtime
    command: ["node", "dist/workers/index.js"]
    environment:
      WORKER_ROLE: "io"
      WORKER_CONCURRENCY: "4"
      HEARTBEAT_FILE: "/tmp/worker-io.hb"
    stop_grace_period: 30s
    mem_limit: 384m
    tmpfs:
      - /tmp:size=32m
    healthcheck:
      test: ["CMD", "node", "dist/workers/healthcheck.js"]
      interval: 15s
      timeout: 5s
      retries: 3

  worker-media:
    &lt;&lt;: *node-runtime
    command: ["node", "dist/workers/index.js"]
    environment:
      WORKER_ROLE: "media"
      WORKER_CONCURRENCY: "1"
      HEARTBEAT_FILE: "/tmp/worker-media.hb"
    stop_grace_period: 90s
    mem_limit: 768m
    tmpfs:
      - /tmp:size=128m
    healthcheck:
      test: ["CMD", "node", "dist/workers/healthcheck.js"]
      interval: 15s
      timeout: 5s
      retries: 3

  mailpit:
    image: axllent/mailpit:v1.21
    profiles: ["dev"]
    ports:
      - "127.0.0.1:1025:1025"
      - "127.0.0.1:8025:8025"

volumes:
  pg_data:
  redis_queue_data:</code></pre>

<div class="callout warn"><p><strong>Compose variable interpolation &amp; Redis healthcheck note:</strong> Docker Compose resolves <code>&#36;{REDIS_PASSWORD:?required}</code> and <code>&#36;{IMAGE_TAG:?...}</code> from your host shell or a <code>.env</code> file sitting next to <code>compose.yaml</code> — it does <strong>not</strong> read service-level <code>env_file: .env.production</code> for YAML substitution. Put <code>REDIS_PASSWORD</code> in <code>.env</code> beside <code>compose.yaml</code> or pass <code>docker compose --env-file .env.production up -d</code>, otherwise Compose aborts with <code>required variable is missing</code>. Also notice why the healthcheck uses <code>REDISCLI_AUTH</code> in <code>environment</code> rather than <code>redis-cli -a &#36;REDIS_PASSWORD</code>: passing <code>-a</code> on the command line exposes the password in <code>ps</code> process listings and prints a CLI warning.</p></div>

<p>Notice five operational choices baked directly into that file:</p>
<ol>
  <li><strong>Pinned immutable image tag (<code>IMAGE_TAG</code> = commit SHA):</strong> Never deploy <code>:latest</code>. Pinning the exact SHA lets you roll back in seconds and ensures <code>api</code>, <code>outbox-relay</code>, <code>worker-io</code>, and <code>worker-media</code> always speak the same job payload schema (see <a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Lesson 8.4</a>).</li>
  <li><strong>Zero <code>container_name</code> and zero host <code>ports</code> on workers:</strong> That guarantees <code>docker compose up -d --scale worker-io=2 --no-recreate</code> works immediately during exam-registration spikes without port collisions.</li>
  <li><strong>Per-compartment <code>stop_grace_period</code>:</strong> <code>worker-io</code> gets <code>30s</code> (fast SMTP calls), while <code>worker-media</code> gets <code>90s</code> (Sharp resize + R2 upload). Both exceed Docker's dangerous <code>10s</code> default so <code>worker.close()</code> finishes in-flight jobs cleanly instead of getting chopped by <code>SIGKILL</code>.</li>
  <li><strong><code>init: true</code> + exec-form <code>CMD</code>:</strong> Guarantees PID 1 forwards <code>SIGTERM</code> cleanly to Node.js and reaps zombie child processes.</li>
  <li><strong><code>mailpit</code> gated behind <code>profiles: ["dev"]</code>:</strong> Running <code>docker compose up -d</code> on production never boots Mailpit; locally you run <code>docker compose --profile dev up -d</code>.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Build &amp; verify off-VPS</span><span class="lz-d">Build Docker image on your laptop/CI with pinned commit SHA; run container startup self-test before pushing to registry.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Static Compose gate</span><span class="lz-d">Run pre-deploy linter checking <code>noeviction</code>, <code>appendonly yes</code>, <code>stop_grace_period</code>, no exposed Redis <code>6379</code>, and <code>mailpit</code> profile.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Pull &amp; graceful swap</span><span class="lz-d">Run single deploy script on VPS: apply Prisma migration, pull SHA image, recreate services one by one honoring <code>stop_grace_period</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Live smoke-test</span><span class="lz-d">Probe <code>/health/queues</code>, confirm core routes never return <code>404</code>, and enqueue 1 <code>smoke.canary</code> job verifying end-to-end completion.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Go / Rollback</span><span class="lz-d">Any gate fails &rarr; stop immediately and redeploy the previous known-good SHA tag before traffic notices.</span></div>
</div>

<p><strong>Live Demo 1 — Pre-deploy Compose linter + post-deploy live smoke-test:</strong> Run <code>node chay/job-10-3-van-hanh/01-kiem-dinh-compose-va-smoke-test.mjs</code> (Node 22+, real BullMQ <code>5.81.6</code> + temporary Redis <code>8.2.2</code> on port <code>18631</code> + local HTTP health server on <code>18632</code>). First it catches 9 real misconfigurations on a sloppy Compose spec, then it boots real BullMQ queues/workers and executes the post-deploy smoke-test gate including a live <code>smoke.canary</code> job:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/job-10-3-van-hanh/01-kiem-dinh-compose-va-smoke-test.mjs</span>
function auditComposeConfig(spec) {
  const errors = [];
  const rq = spec.services['redis-queue'];
  const cmd = (rq.command || []).join(' ');
  if (!cmd.includes('--maxmemory-policy noeviction')) errors.push('missing noeviction');
  if (!cmd.includes('--appendonly yes')) errors.push('missing appendonly yes');
  if ((rq.ports || []).some((p) =&gt; !String(p).startsWith('127.0.0.1:'))) errors.push('public 6379');
  for (const [name, minGrace] of [['worker-io', 30], ['worker-media', 90]]) {
    const svc = spec.services[name];
    if (svc.container_name) errors.push(name + ' hardcodes container_name');
    if ((svc.ports || []).length &gt; 0) errors.push(name + ' opens host ports');
    if (Number(String(svc.stop_grace_period || '10s').replace('s', '')) &lt; minGrace) {
      errors.push(name + ' stop_grace_period too short');
    }
    if (!svc.init) errors.push(name + ' missing init: true');
  }
  return errors;
}

<span class="tok-comment">// Live post-deploy canary probe through real BullMQ queue</span>
const canaryJob = await queues['lf103-email-tx'].add(
  'smoke.canary',
  { v: 1, probeId: 'deploy-sha-7c91a' },
  { jobId: 'smoke-deploy-sha-7c91a', priority: 1, removeOnComplete: 20 }
);</code></pre>

<div class="out">=== PHAN 1: KIEM DINH TINH CAU HINH COMPOSE (PRE-DEPLOY GATE) ===
Cau hinh LOI: phat hien 9 vi pham (chan deploy):
  [FAIL] redis-queue thiếu --maxmemory-policy noeviction (nguy cơ mất job âm thầm)
  [FAIL] redis-queue thiếu --appendonly yes (mất hàng đợi khi VPS khởi động lại)
  [FAIL] redis-queue phơi cổng 6379 ra 0.0.0.0 — bắt buộc bỏ ports hoặc chỉ bind nội bộ
  [FAIL] worker-io đặt cứng container_name="labflow-worker-io" → gãy khi --scale
  [FAIL] worker-io stop_grace_period=10s &lt; chuẩn tối thiểu 30s
  [FAIL] worker-io thiếu init: true để chuyển tiếp SIGTERM và dọn tiến trình zombie
  [FAIL] worker-media mở host ports → đụng cổng khi --scale &gt; 1
  [FAIL] worker-media stop_grace_period=20s &lt; chuẩn tối thiểu 90s
  [FAIL] mailpit thiếu profiles: ["dev"] → dễ bật nhầm trên production
Cau hinh CHUAN LabFlow Notify: 0 vi pham -&gt; PASS

=== PHAN 2: CUA KIEM SAU DEPLOY (LIVE SMOKE-TEST VOI REDIS + BULLMQ) ===
GET /health/queues -&gt; HTTP 200 | {"status":"ok","redisPolicy":"noeviction","workers":{"emailTx":1,"mediaCpu":1},"dlqWaiting":0}
GET /api/v1/bookings/smoke-missing -&gt; HTTP 404 (neu route cot loi tra 404 -&gt; dung deploy)
Canary job smoke-deploy-sha-7c91a -&gt; state=completed trong 29ms | result={"ok":true,"probeId":"deploy-sha-7c91a","worker":"worker-io-1"}
SMOKE-TEST KET LUAN: PASS (Redis noeviction, du worker 2 khoang, canary xanh)</div>

<p><em>Measured on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6) — a single run; <code>29ms</code> will vary slightly on your laptop, while all 9 lint catches and the canary invariant stay identical.</em> Notice why the canary job matters so much: checking <code>HTTP 200</code> on Express only proves Express booted. Pushing a real <code>smoke.canary</code> job and seeing <code>worker-io-1</code> finish it in 29 ms proves end-to-end Redis auth, Lua script execution, worker connectivity, and queue routing in one shot.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Exposing <code>ports: ["6379:6379"]</code> on a VPS or hardcoding <code>container_name</code> on workers.</strong> On Linux servers using Docker, publishing <code>6379:6379</code> inserts iptables rules that bypass <code>ufw</code> firewall rules, exposing your Redis queue directly to internet scanners. Meanwhile, hardcoding <code>container_name</code> or host <code>ports</code> on a worker service breaks <code>docker compose up -d --scale worker-io=2</code> the very moment you try to absorb a traffic spike. Keep <code>redis-queue</code> port-free on the internal Compose network, and leave workers nameless and host-port-free.</p></div>

<h3>3. Unified monitoring for LabFlow Notify — BullMQ + Outbox + Redis on one screen</h3>
<p>Monitoring only BullMQ queues leaves a huge blind spot in LabFlow Notify: what if <code>outbox-relay</code> crashed? In that case every BullMQ queue shows <code>waiting = 0</code>, <code>failed = 0</code>, and <code>oldestWait = 0ms</code> — everything looks peacefully green while hundreds of confirmed lab bookings pile up inside PostgreSQL's <code>outbox_events</code> table with zero emails sent! Conversely, what if <code>lf-dead-letter</code> has <code>workers = 0</code>? That is normal by design — a Dead-Letter Queue intentionally has no consumer; you want an alert when <code>dlq.readyBacklog &gt; 0</code>, <em>not</em> a noisy false alarm saying <code>NO_WORKERS</code>.</p>

<p>That is why LabFlow Notify's operational dashboard unifies <strong>three data sources</strong> into one collector:</p>
<table>
  <thead>
    <tr>
      <th>Signal source</th>
      <th>Exact metric / query</th>
      <th>Healthy state</th>
      <th>Alert condition &amp; first action</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Outbox table (DB)</strong></td>
      <td><code>SELECT COUNT(*), MIN(created_at) FROM outbox_events WHERE status='PENDING'</code></td>
      <td><code>pending = 0</code> (or brief &lt; 5s burst)</td>
      <td><code>oldestAge &gt; 30s</code> &rarr; check <code>outbox-relay</code> logs &amp; Redis connectivity</td>
    </tr>
    <tr>
      <td><strong>BullMQ 4 active queues — Backlog &amp; workers</strong></td>
      <td><code>readyBacklog</code> = sum of <code>waiting + prioritized + paused</code> from <code>getJobCounts('waiting', 'prioritized', 'paused')</code> (jobs in <code>delayed</code> are scheduled for the future and are <strong>not</strong> counted in backlog); <code>getWorkersCount()</code>; <code>exportPrometheusMetrics()</code></td>
      <td><code>workers &ge; 1</code>; <code>readyBacklog</code> draining</td>
      <td><code>readyBacklog &gt; 0 &amp;&amp; workers == 0</code> &rarr; Page immediately (<code>worker-io</code> or <code>worker-media</code> down)</td>
    </tr>
    <tr>
      <td><strong>BullMQ 4 active queues — Wait age (<code>oldestWait</code>)</strong></td>
      <td><code>oldestWait</code> = <code>Date.now()</code> minus the smaller <code>timestamp</code> of the head job from <code>getWaiting(0, 0)</code> and <code>getPrioritized(0, 0)</code> (<code>0ms</code> if both are empty; <code>delayed</code> jobs excluded)</td>
      <td><code>oldestWait</code> within SLA</td>
      <td><code>oldestWait</code> exceeds SLA &rarr; Workers saturated or stuck; inspect active jobs &amp; scale workers</td>
    </tr>
    <tr>
      <td><strong>Dead-Letter Queue (<code>lf-dead-letter</code>)</strong></td>
      <td><code>getWaitingCount()</code> (exclude from <code>NO_WORKERS</code> rule)</td>
      <td><code>0</code></td>
      <td><code>&gt; 0</code> &rarr; Triage permanent vs transient errors; never click blind "Retry All"</td>
    </tr>
    <tr>
      <td><strong>Redis Queue RAM</strong></td>
      <td><code>INFO memory</code> &rarr; <code>used_memory / maxmemory</code> + <code>CONFIG GET maxmemory-policy</code></td>
      <td>Ratio &lt; <code>0.70</code>; policy = <code>noeviction</code></td>
      <td>Ratio &ge; <code>0.80</code> &rarr; Inspect bloated <code>completed</code>/<code>:events</code>/<code>failed</code> before hitting OOM</td>
    </tr>
    <tr>
      <td><strong>Nightly report (Cron)</strong></td>
      <td>Dead-Man's Switch heartbeat key written on completion (<code>SET labflow:hb:nightly</code>)</td>
      <td>Age &lt; 25 hours</td>
      <td>Missing or stale &rarr; Scheduler stopped silently; inspect <code>getJobSchedulers()</code></td>
    </tr>
  </tbody>
</table>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Collect</span><span class="lz-t">3 telemetry feeds</span><span class="lz-d">BullMQ <code>Worker.metrics</code> + <code>getJobCounts()</code>, SQLite/Postgres <code>outbox_events</code>, and Redis <code>INFO memory</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Expose</span><span class="lz-t">2 secured endpoints</span><span class="lz-d"><code>/metrics</code> (internal network for Prometheus scrape) and <code>/ops/queues/summary</code> + Bull Board (strict RBAC: <code>401</code>/<code>403</code> enforced).</span></div>
  <div class="lz-step"><span class="lz-k">Alert</span><span class="lz-t">Smart queue-aware rules</span><span class="lz-d">Separate <code>NO_WORKERS</code> (active queues) from <code>DLQ_NON_EMPTY</code> (dead-letter) and Outbox lag — sent via an out-of-band channel, never through BullMQ itself.</span></div>
  <div class="lz-step"><span class="lz-k">Act</span><span class="lz-t">Read-only triage first</span><span class="lz-d">Follow <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-1-nguyen-tac">Debugging 10.1</a>: inspect metrics and logs before mutating or replaying any jobs.</span></div>
</div>

<p><strong>Live Demo 2 — Unified LabFlow Notify Collector (<code>/ops/queues/summary</code> + Prometheus <code>/metrics</code>):</strong> Run <code>node chay/job-10-3-van-hanh/02-bang-dieu-khien-giam-sat-labflow.mjs</code> (Redis <code>18633</code>, HTTP <code>18634</code>, <code>node:sqlite</code>). It creates realistic multi-queue traffic (4 completed emails, 1 failed email, 2 delayed reminders, 2 unworked media jobs with no media worker running, 1 DLQ record, and 2 pending SQLite Outbox rows), tests RBAC (<code>401</code> without token, <code>403</code> for <code>STUDENT</code>, <code>200</code> for <code>OPS_READONLY</code>), distinguishes <code>[ALERT: NO_WORKERS]</code> on <code>lf103-media-cpu</code> from <code>[ALERT: DLQ_NON_EMPTY]</code> on <code>lf103-dead-letter</code>, and scrapes real BullMQ <code>exportPrometheusMetrics()</code> output:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/job-10-3-van-hanh/02-bang-dieu-khien-giam-sat-labflow.mjs</span>
const bullProm = await queues['lf103-email-tx'].exportPrometheusMetrics({
  app: 'labflow_notify',
});
const customLines = [
  '# HELP labflow_outbox_pending Pending rows in outbox_events table',
  '# TYPE labflow_outbox_pending gauge',
  'labflow_outbox_pending ' + snap.outboxPending,
  '# HELP labflow_redis_memory_ratio Redis used_memory / maxmemory',
  '# TYPE labflow_redis_memory_ratio gauge',
  'labflow_redis_memory_ratio ' + snap.redisMemoryRatio,
];</code></pre>

<div class="out">=== PHAN 1: KIEM TRA PHAN QUYEN CONG OPS (/ops/queues/summary) ===
Khong token -&gt; HTTP 401 {"error":"UNAUTHORIZED"}
Token STUDENT -&gt; HTTP 403 {"error":"FORBIDDEN_ROLE","role":"STUDENT"}
Token OPS_READONLY -&gt; HTTP 200
Redis RAM: 1873.3 KB / 32768 KB (ratio=0.0572) | Outbox pending=2 (oldest=194ms)
  lf103-email-tx     ready=0 active=0 delayed=0 completed=4 failed=1 workers=1 oldestWait=0ms
  lf103-reminders    ready=0 active=0 delayed=2 completed=0 failed=0 workers=0 oldestWait=0ms
  lf103-media-cpu    ready=2 active=0 delayed=0 completed=0 failed=0 workers=0 oldestWait=75ms [ALERT: NO_WORKERS]
  lf103-dead-letter  ready=1 active=0 delayed=0 completed=0 failed=0 workers=0 oldestWait=74ms [ALERT: DLQ_NON_EMPTY]

=== PHAN 2: TRICH XUAT PROMETHEUS (/metrics) ===
bullmq_job_count{queue="lf103-email-tx", state="active", app="labflow_notify"} 0
bullmq_job_count{queue="lf103-email-tx", state="completed", app="labflow_notify"} 4
bullmq_job_count{queue="lf103-email-tx", state="delayed", app="labflow_notify"} 0
bullmq_job_count{queue="lf103-email-tx", state="failed", app="labflow_notify"} 1
bullmq_job_count{queue="lf103-email-tx", state="paused", app="labflow_notify"} 0
bullmq_job_count{queue="lf103-email-tx", state="prioritized", app="labflow_notify"} 0
bullmq_job_count{queue="lf103-email-tx", state="waiting", app="labflow_notify"} 0
bullmq_job_count{queue="lf103-email-tx", state="waiting-children", app="labflow_notify"} 0
labflow_outbox_pending 2
labflow_redis_memory_ratio 0.0588
labflow_queue_workers_connected{queue="lf103-email-tx"} 1
labflow_queue_ready_backlog{queue="lf103-email-tx"} 0
labflow_queue_workers_connected{queue="lf103-reminders"} 0
labflow_queue_ready_backlog{queue="lf103-reminders"} 0
labflow_queue_workers_connected{queue="lf103-media-cpu"} 0
labflow_queue_ready_backlog{queue="lf103-media-cpu"} 2
labflow_queue_workers_connected{queue="lf103-dead-letter"} 0
labflow_queue_ready_backlog{queue="lf103-dead-letter"} 1</div>

<p><em>Measured on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6) — single run.</em> Look closely at three details in that output: (1) <code>lf103-reminders</code> has <code>delayed=2</code> and <code>ready=0</code>, so <code>oldestWait</code> is <code>0ms</code> — scheduled reminders waiting for tomorrow are <em>not</em> a backlog; (2) <code>lf103-media-cpu</code> immediately fires <code>[ALERT: NO_WORKERS]</code> because 2 jobs are ready with 0 workers, whereas <code>lf103-dead-letter</code> fires <code>[ALERT: DLQ_NON_EMPTY]</code> instead of a bogus <code>NO_WORKERS</code> page; (3) <code>ratio=0.0572</code> in the summary differs slightly from <code>labflow_redis_memory_ratio 0.0588</code> in Prometheus right below because <code>/ops/queues/summary</code> and <code>/metrics</code> are two separate HTTP requests that each run <code>INFO memory</code> at slightly different instants (Redis output buffers and Lua/metrics state fluctuate slightly between scrapes).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Sending monitoring alerts through the same queue you are monitoring, or applying <code>NO_WORKERS</code> to your Dead-Letter Queue.</strong> If your alert script pushes Slack/email alerts into <code>lf-email-tx</code>, then the exact moment Redis fills up or <code>worker-io</code> crashes, your alert sits trapped behind the outage — total silence. Always send alerts directly via an independent out-of-band webhook (or Alertmanager), and never include <code>lf-dead-letter</code> in your <code>workers == 0</code> alert rule.</p></div>

<h3>4. Incident Drill 1 (Game Day): Killing <code>worker-media</code> with <code>SIGKILL</code> + SMTP outage &amp; safe DLQ replay</h3>
<p>Before LabFlow Notify handles real student bookings, you run a structured <strong>Game Day</strong> (incident fire drill). You will explore chaos engineering and on-call drills even deeper in <a href="/courses/incident-response">/courses/incident-response</a>; here we run two concrete drills directly on LabFlow Notify's BullMQ + SQLite stack.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">State your hypothesis &amp; invariants</div><div class="lz-nsub">Write down what MUST remain true before breaking anything: e.g., "After <code>SIGKILL</code> on <code>worker-media-1</code>, standby recovers the job with <code>0</code> orphan files; after SMTP outage + replay, <code>0</code> duplicate emails and <code>0</code> replayed <code>550</code> poison jobs."</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Inject ONE controlled fault</div><div class="lz-nsub">Never break three things at once on your first drill. Start in local/staging with a timer running and clear abort command.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Measure MTTD, MTTR &amp; verify invariants</div><div class="lz-nsub">Record how long detection took (MTTD), how long full recovery took (MTTR), and verify every database row and output artifact.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Patch gaps &amp; update the Runbook</div><div class="lz-nsub">Every surprise you hit during a drill (for example, forgetting that <code>job.retry()</code> clears <code>job.failedReason</code> in-memory!) becomes a permanent fix in code and in your written runbook.</div></div></div>
</div>

<p><strong>Live Demo 3 — Game Day Part 1 (<code>SIGKILL</code> child process + SMTP 421/550 DLQ runbook):</strong> Run <code>node chay/job-10-3-van-hanh/03-dien-tap-1-giet-worker-va-bao-loi-dlq.mjs</code> (uses companion child worker <code>chay/job-10-3-van-hanh/worker-media-con.mjs</code>, Redis <code>18635</code>, <code>node:sqlite</code>). Notice we shorten <code>lockDuration: 700</code> and <code>stalledInterval: 300</code> purely so the drill completes in under 2 seconds (in production BullMQ defaults to <code>30000ms</code> / <code>30000ms</code>):</p>
<ul>
  <li><strong>Drill 1A (<code>SIGKILL</code> mid-resize):</strong> Spawns a real child Node process (<code>worker-media-1</code>), waits until it picks up <code>media-BK-DRILL-90-v1</code> and writes a partial file, then terminates it brutally with <code>child.kill('SIGKILL')</code>. We measure <strong>MTTD</strong> from <code>SIGKILL</code> until <code>QueueEvents</code> emits <code>'stalled'</code>, and <strong>MTTR</strong> until standby <code>worker-media-2</code> re-runs the resize and overwrites the <strong>deterministic R2 key</strong> (<code>proof-BK-DRILL-90-thumb.webp</code>) cleanly — leaving exactly 1 valid file and <code>0</code> orphan files.</li>
  <li><strong>Drill 1B (SMTP outage + selective DLQ replay):</strong> SMTP fails with <code>421</code> for <code>BK-DRILL-101</code> and <code>BK-DRILL-102</code> (exhausting retries), while <code>BK-DRILL-103</code> hits permanent <code>SMTP_550_USER_UNKNOWN</code> (<code>UnrecoverableError</code>). All 3 land in <code>failed</code> + <code>lf103-drill-dlq</code> (recording <strong>MTTD</strong> on the first <code>[ALERT: DLQ_NON_EMPTY]</code> event). Once SMTP recovers, the runbook script reads <code>const reason = fj.failedReason</code> <em>before</em> calling <code>await fj.retry()</code>, skips <code>SMTP_550</code>, replays only the 2 transient jobs (recording <strong>MTTR</strong>), and then intentionally injects an accidental duplicate replay (<code>c-101-accidental-replay</code>) to prove <code>notification_log</code> blocks duplicate delivery (<code>guiTrung=0</code>).</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/job-10-3-van-hanh/03-dien-tap-1-giet-worker-va-bao-loi-dlq.mjs</span>
<span class="tok-comment">// Runbook Step 2: inspect failedReason BEFORE calling fj.retry() (retry() clears it in-place)</span>
const failedJobs = await qEmail.getFailed(0, 50);
for (const fj of failedJobs) {
  const reason = fj.failedReason || 'UNKNOWN';
  if (reason.startsWith('SMTP_550')) {
    quarantined++;
    console.log('  [RUNBOOK SKIP] ' + fj.id + ' ly do=' + reason + ' -&gt; giu cach ly, KHONG replay');
  } else {
    await fj.retry();
    replayed++;
    console.log('  [RUNBOOK REPLAY] ' + fj.id + ' ly do=' + reason + ' -&gt; dua lai hang cho');
  }
}</code></pre>

<div class="out">=== DIEN TAP 1A: SIGKILL WORKER-MEDIA GIUA JOB (STALLED + KEY R2 TAT DINH) ===
  Da ban SIGKILL worker-media-1 (pid=50088) | active=1
  [QueueEvents] phat hien job bi treo (stalled): jobId=media-BK-DRILL-90-v1 | MTTD=908ms
  Ket qua phuc hoi: state=completed | by=worker-media-2 | stalledEvents=1 | MTTD=908ms | MTTR=932ms
  Kiem kho R2 gia lap: so tep=1 (proof-BK-DRILL-90-thumb.webp) | noi dung="resized-final-by-standby:media-BK-DRILL-90-v1" -&gt; 0 tep mo coi

=== DIEN TAP 1B: BAO LOI SMTP 421 + 550 VA RUNBOOK REPLAY DLQ CO KIEM SOAT ===
  [ALERT: DLQ_NON_EMPTY] phat hien job dau tien roi DLQ (c-103, SMTP_550_USER_UNKNOWN) | MTTD=3ms
  Khi SMTP sap: failed=3 | dlqWaiting=3 | inboxSent=0
  [RUNBOOK REPLAY] c-102 ly do=SMTP_421_SERVICE_UNAVAILABLE -&gt; dua lai hang cho
  [RUNBOOK REPLAY] c-101 ly do=SMTP_421_SERVICE_UNAVAILABLE -&gt; dua lai hang cho
  [RUNBOOK SKIP] c-103 ly do=SMTP_550_USER_UNKNOWN -&gt; giu cach ly, KHONG replay
  Ket qua Runbook: replayed=2 | quarantined=1 | inboxSent=2 (BK-DRILL-102, BK-DRILL-101) | MTTD=3ms | MTTR=119ms | guiTrung=0</div>

<p><em>Measured on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6) — single run.</em> Notice a subtle real-world discovery we caught while running this exact drill: in BullMQ <code>5.81.6</code>, calling <code>await fj.retry()</code> resets <code>fj.failedReason</code> to <code>null</code> on the in-memory <code>Job</code> instance! If your runbook logs <code>fj.failedReason</code> <em>after</em> calling <code>fj.retry()</code>, your audit log prints <code>null</code> instead of why you replayed it. Always read and record <code>failedReason</code> <em>before</em> mutating the job.</p>

<h3>5. Incident Drill 2 (Game Day): Driving Redis <code>noeviction</code> to OOM — and proving Outbox keeps bookings alive</h3>
<p>Here is the ultimate stress test that ties together Chapters 6, 8, 9, and 10. Suppose someone forgot <code>removeOnComplete</code> on a noisy batch queue, and at 08:30 AM — right during lab registration rush — Redis hits its <code>maxmemory</code> ceiling under <code>noeviction</code>. Every <code>queue.add()</code> now fails with <code>OOM command not allowed when used memory &gt; 'maxmemory'</code>.</p>
<p>What happens to students trying to book lab rooms? If your Express route called <code>queue.add()</code> directly, <strong>every booking returns HTTP 500</strong> — a Redis cache/queue outage just killed your core business! Because LabFlow Notify uses the <strong>Transactional Outbox</strong> from <a href="/courses/background-jobs/learn?lessonSlug=job-10-2-xay-dung">Lesson 10.2</a>:</p>
<ol>
  <li><code>POST /api/v1/bookings</code> writes only to PostgreSQL/SQLite (<code>bookings</code> + <code>outbox_events</code>) and returns <strong>HTTP 201 Created</strong> with zero 500 errors.</li>
  <li><code>outbox-relay</code> tries to push to Redis, catches the OOM error gracefully, leaves the rows safely marked <code>PENDING</code>, and raises an Outbox lag alert.</li>
  <li>The on-call operator runs the safe cleanup runbook (<code>queue.clean(0, 500, 'completed')</code> + <code>queue.trimEvents(20)</code> — never <code>FLUSHDB</code>!), dropping Redis RAM below ceiling.</li>
  <li>On its very next tick, <code>outbox-relay</code> flushes all 3 buffered bookings into BullMQ and <code>worker-io</code> delivers every confirmation email: <strong>0 lost bookings, 0 duplicate emails</strong>.</li>
</ol>

<p><strong>Crucial nuance — Outbox alone is not enough for "0 duplicates":</strong> Transactional Outbox protects only the <em>producer</em> side (keeping <code>POST /api/v1/bookings</code> alive and buffering events in SQL). On the <em>worker</em> side, while Redis is full under <code>noeviction</code>, Redis also rejects worker write commands — including lock renewals and <code>moveToCompleted</code> / <code>moveToFailed</code> transitions. Any <code>active</code> job already running when OOM hits cannot finish recording its state in Redis, so once RAM is freed BullMQ flags it as <code>stalled</code> and runs it again (classic <strong>at-least-once</strong> delivery). Zero duplicate emails holds <em>only</em> because we pair Outbox (producer safety) with an idempotent worker guarded by the unique <code>dedup_key</code> in <code>notification_log</code> (consumer safety).</p>

<p><strong>Live Demo 4 — Game Day Part 2 (Redis OOM + Outbox survival + Runbook recovery):</strong> Run <code>node chay/job-10-3-van-hanh/04-dien-tap-2-redis-oom-va-outbox-cuu-ho.mjs</code> (Redis <code>18636</code> capped at <code>--maxmemory 3584kb --maxmemory-policy noeviction</code> + <code>node:sqlite</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/job-10-3-van-hanh/04-dien-tap-2-redis-oom-va-outbox-cuu-ho.mjs</span>
<span class="tok-comment">// Step 2: While Redis rejects writes with OOM, bookings still succeed atomically in SQLite</span>
const b1 = createBookingWithOutbox('BK-OOM-201', 'an@fpt.edu.vn', 'LAB-A101');
const b2 = createBookingWithOutbox('BK-OOM-202', 'binh@fpt.edu.vn', 'LAB-A102');
const b3 = createBookingWithOutbox('BK-OOM-203', 'chi@fpt.edu.vn', 'LAB-A103');

<span class="tok-comment">// Step 3: Safe runbook cleanup frees bloated completed history + event stream (never FLUSHDB)</span>
const cleanedCompleted = await qBloat.clean(0, 500, 'completed');
const cleanedWait = await qBloat.clean(0, 500, 'wait');
const trimmedEvents = await qBloat.trimEvents(20);
const relayAfterFix = await runOutboxRelayOnce();</code></pre>

<div class="out">=== BUOC 1: GAY TRAN RAM REDIS (NOEVICTION 3584 KB) BANG LICH SU COMPLETED KHONG DON ===
  Cham tran OOM sau 61 job | Redis RAM=3568.5 KB / 3584 KB
  Loi tu Redis: OOM command not allowed when used memory &gt; 'maxmemory'. script: 808626431266f2e834f108cac6b35ce556927132, on @user_script:507.

=== BUOC 2: TRONG LUC REDIS OOM, SINH VIEN VAN DAT 3 PHONG QUA OUTBOX ===
  API dat phong: BK-OOM-201(HTTP 201), BK-OOM-202(HTTP 201), BK-OOM-203(HTTP 201) -&gt; 0 loi 500!
  Outbox Relay chay thu luc OOM: pushed=0/3 | blocked="OOM command not allowed when used memory &gt; 'maxmemory'. script: 7bd0d7e618ce59960988976ec6d8488190bfa1bf, on @user_script:504."
  [ALERT: OUTBOX_RELAY_BLOCKED] Phat hien Redis OOM chan Relay | MTTD=1ms
  Kiem tra bang outbox_events: van giu nguyen 3 dong PENDING (0 su kien bi mat)

=== BUOC 3: OPERATOR CHAY RUNBOOK DON RAC + XA BU OUTBOX ===
  Runbook da don: completed=61, wait=0, trimEvents=179 | Redis RAM con 1835.4 KB / 3584 KB
  Outbox Relay xa bu: pushed=3/3 | outboxPendingConLai=0
  Email Worker (idempotent qua notification_log) da gui du: 3/3 (BK-OOM-201, BK-OOM-202, BK-OOM-203) | MTTD=1ms | MTTR=32ms -&gt; 0 mat don, 0 gui trung!</div>

<p><em>Measured on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6) — single run; exact KB and job count (<code>61</code>) depend slightly on jemalloc overhead, while the survival and zero-loss recovery invariants hold on every run.</em> Also notice one critical detail in Demo 4's source code: we attached <code>wBloat.on('error', () =&gt; {})</code> on the worker. Without an <code>'error'</code> listener on BullMQ <code>Worker</code> and <code>IORedis</code>, Redis OOM or transient disconnects emit unhandled error spam (or crash Node depending on the emitter).</p>

<p>Here is the <strong>LabFlow Notify Game Day Scorecard</strong> you should complete and commit to your repo (<code>docs/game-day-report.md</code>) before your capstone demo:</p>
<table>
  <thead>
    <tr>
      <th>Drill</th>
      <th>Injected fault</th>
      <th>Measured recovery</th>
      <th>Invariant checked</th>
      <th>Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>0 — Deploy Gate</strong></td>
      <td>Bad Compose spec (9 errors) + missing route <code>404</code></td>
      <td>Blocked pre-deploy; canary <code>29ms</code></td>
      <td><code>noeviction</code>, 2 worker pools online, canary green</td>
      <td>PASS</td>
    </tr>
    <tr>
      <td><strong>1A — Worker Crash</strong></td>
      <td><code>SIGKILL</code> on <code>worker-media-1</code> mid-resize</td>
      <td><code>MTTD = 908ms</code> / <code>MTTR = 932ms</code> (short demo lock)</td>
      <td><code>stalledEvents=1</code>, <code>completed=1</code>, <code>0</code> orphan R2 files</td>
      <td>PASS</td>
    </tr>
    <tr>
      <td><strong>1B — SMTP Outage</strong></td>
      <td><code>SMTP 421</code> + permanent <code>SMTP 550</code> + accidental replay</td>
      <td><code>MTTD = 3ms</code> / <code>MTTR = 119ms</code>; replay 2/3, quarantine 1/3</td>
      <td><code>inboxSent=2</code>, <code>0</code> duplicates, <code>550</code> never replayed</td>
      <td>PASS</td>
    </tr>
    <tr>
      <td><strong>2 — Redis OOM</strong></td>
      <td>Redis <code>3584 KB</code> <code>noeviction</code> full (<code>3568.5 KB</code>)</td>
      <td><code>MTTD = 1ms</code> / <code>MTTR = 32ms</code>; RAM <code>3568.5 &rarr; 1835.4 KB</code></td>
      <td>3/3 HTTP <code>201</code> during OOM; 3/3 flushed post-fix via idempotent worker; <code>0</code> lost</td>
      <td>PASS</td>
    </tr>
  </tbody>
</table>

<h3>6. "What if…?" scenarios, real production lessons from <code>cuongthai.com</code>, official postmortems &amp; attacker view</h3>
<p>Walk through four operational "what if…?" edge cases before they surprise you at 2 AM:</p>
<ul>
  <li><strong>What if the VPS reboots suddenly (power cut or kernel update)?</strong> Because <code>redis-queue</code> runs <code>--appendonly yes --appendfsync everysec</code> on a named Docker volume (<code>redis_queue_data</code>), queued jobs survive the reboot (at most ~1 second of uncommitted Redis writes could be lost, and anything still in PostgreSQL's <code>outbox_events</code> replays safely). Without <code>--appendonly yes</code> or without a volume, every scheduled reminder vanishes on reboot.</li>
  <li><strong>What if two teammates press deploy at the same time?</strong> Two concurrent <code>docker compose up</code> runs race on container recreation and Prisma migrations, causing <code>Exited (137)</code> and orphan containers. Always serialize deploys through one locked script or CI concurrency lock, and never run migrations blindly from two containers at once.</li>
  <li><strong>What if Redis RAM hits 100% so tightly that even <code>queue.clean()</code> Lua scripts get rejected with OOM?</strong> First verify the VPS still has enough free OS RAM (so raising the cap does not trigger Linux's OOM-killer on Redis or PostgreSQL), then temporarily raise <code>CONFIG SET maxmemory</code> by a small safety margin (e.g., +64 MB), run BullMQ's own <code>queue.clean()</code> and <code>queue.trimEvents()</code>, restore <code>maxmemory</code> back to its normal limit, and fix the missing <code>removeOnComplete</code>/<code>removeOnFail</code> option in code. <strong>Never</strong> manually <code>DEL</code> or <code>UNLINK</code> internal BullMQ keys (such as job hashes): deleting a job hash while its ID remains inside the <code>completed</code> or <code>failed</code> sorted set corrupts queue consistency and breaks later <code>clean()</code>/<code>getJobs()</code> calls — only delete <em>non-BullMQ</em> keys manually if any share the instance. Also remember that any in-flight <code>active</code> jobs whose lock renewal or <code>moveToCompleted</code> was rejected during OOM may become <code>stalled</code> and re-run once memory recovers, so safe recovery relies on your worker's <code>notification_log</code> idempotency key (Outbox protects only the producer side).</li>
  <li><strong>What if <code>worker-media</code> becomes <code>unhealthy</code> in Docker healthcheck?</strong> Remember from <a href="/courses/background-jobs/learn?lessonSlug=job-8-2-docker">Lesson 8.2</a>: Docker Compose marks the container <code>unhealthy</code>, but <code>restart: unless-stopped</code> does <strong>not</strong> automatically restart an unhealthy container whose process is still alive! You must either alert on Docker health status, run an auto-healer, or let the worker exit cleanly (<code>process.exit(1)</code>) after sustained unrecoverable disconnect so Compose restarts it.</li>
</ul>

<div class="note-ct"><p><strong>Real production lessons from <code>cuongthai.com</code> (single 6 GB RAM VPS):</strong> Almost every guardrail in this lesson came straight from painful real incidents documented in <code>cuongthai.com</code>'s own operations log:</p>
<ul>
  <li><strong>Build off-VPS + disk discipline (<code>18/08/2026</code>):</strong> Building Docker images directly on the 6 GB RAM VPS triggered OS OOM kills (<code>exit 137</code>) and let build cache bloat to <code>7.6 GB</code> on the same disk as PostgreSQL; another deploy died mid-flight with <code>no space left on device</code> when free space dropped to <code>1.8 GB</code>. Today images are built on a home machine (12 cores / 31 GB RAM), pushed to a registry, and pulled cleanly by the VPS — backed by a weekly GitHub Actions disk-cleanup cron.</li>
  <li><strong>Pre-push verification + post-deploy smoke-test (<code>02/07/2026</code> &amp; <code>18/08/2026</code>):</strong> On <code>02/07/2026</code>, a stale partial build went live missing <code>/api/v1/gifs</code> (returning <code>404</code>), leading to the mandatory post-deploy smoke test blocking any <code>404</code> on core routes. On <code>18/08/2026</code>, the wrong Dockerfile (Alpine/musl paired with a glibc Prisma engine) passed build, push, and swap — then crash-looped into <strong>~7 minutes of 502 downtime</strong>, proving that "green build &ne; runnable image."</li>
  <li><strong>Serialized single-script deploy + pinned commit SHA (<code>03/07/2026</code>, <code>06/07/2026</code>, <code>23/09/2026</code>):</strong> Racing push-triggered deploys caused 500 errors (DB schema behind new image) and <code>Exited (137)</code> orphan containers, so auto-deploy-on-push was replaced with one manual fixed-order deploy script. Later on <code>23/09/2026</code>, pushing current <code>HEAD</code> instead of the deployed commit leaked 26 undeployed commits — solved by locking the exact SHA at the start of the script.</li>
  <li><strong>Dev/test sandbox isolation (<code>10/10/2026</code>):</strong> Running local dev/tests with production R2 and email credentials left 98 test files on the production R2 bucket and sent real report emails causing dozens of bounces — the exact reason LabFlow Notify enforces <code>profiles: ["dev"]</code> for Mailpit and <code>assertSafeMailConfig()</code> in <a href="/courses/background-jobs/learn?lessonSlug=job-10-2-xay-dung">Lesson 10.2</a>.</li>
</ul></div>

<p><strong>Real external postmortems worth remembering:</strong></p>
<ul>
  <li><strong>GitLab.com database outage (31 January 2017, official postmortem 10 February 2017):</strong> After an engineer accidentally deleted the primary database directory, the team discovered their scheduled <code>pg_dump</code> backups had been failing silently due to a version mismatch, and the failure alert emails were silently rejected by DMARC. <strong>Lesson for LabFlow Notify:</strong> An untested backup, untested alert channel, or untested recovery runbook does not exist. Regular Game Day drills (like Demos 3 and 4) prove your recovery works <em>before</em> an emergency.</li>
  <li><strong>Stripe Engineering on Idempotency (2017):</strong> Stripe documented why network retries and operator replays are unavoidable in distributed systems, and why idempotency keys make safe recovery possible. <strong>Lesson for LabFlow Notify:</strong> Our Drill 1B runbook could safely replay failed jobs — and even survive an operator replaying <code>BK-DRILL-101</code> twice — only because <code>notification_log</code> enforced idempotency.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap (Attacker &amp; insider-mistake view) — Unprotected operational endpoints (<code>/metrics</code>, Bull Board, exposed Redis <code>6379</code>) and Alert-Flooding DoS.</strong> Attackers actively scan VPS IP ranges for open port <code>6379</code> (to wipe queues, inject malicious jobs, or pivot into the host) and public <code>/metrics</code> or <code>/admin/queues</code> panels (which leak queue volumes, internal job payloads, or let outsiders trigger massive replay storms — amplifying load on Redis and SMTP). Even without unauthorized access, an attacker who submits thousands of invalid images or fake signups can flood your Slack/Telegram alert channel so real OOM alerts get buried. <strong>Four defenses:</strong> (1) bind Redis strictly to the internal Compose network with <code>--requirepass</code>; (2) put Bull Board and <code>/ops/*</code> behind VPN/Cloudflare Access + separate <code>OPS_READONLY</code> vs <code>OPS_ADMIN</code> RBAC + audit logs; (3) never expose <code>/metrics</code> through public Nginx; (4) use sustained-window alerts with cooldown/hysteresis and reject malformed inputs at the API edge before they enter Redis.</p></div>

<h3>7. 🏢 How companies operate queues in production</h3>
<p>When you join a backend engineering team (such as your upcoming OJT at FPT Software or a product startup), you will rarely be praised for writing clever retry loops if nobody can operate them at 3 AM. Mature teams enforce five operational habits:</p>
<ol>
  <li><strong>Single-command reproducible deploy + smoke test:</strong> Every release runs through one deterministic script pinned to a commit SHA: pre-deploy config check &rarr; DB migration &rarr; pull image &rarr; graceful container swap &rarr; automated smoke-test (HTTP routes + live canary job). See <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-2-registry-build-o-may-khac">Deploy VPS 13.2</a> and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-4-khong-rot-request-voi-container">Deploy VPS 13.4</a>.</li>
  <li><strong>Runbook linked inside every alert:</strong> An alert message never just says <code>"Queue high!"</code>. It prints the queue name, current metric, dashboard link, and the exact 3-step runbook URL (1. Check read-only status &rarr; 2. Identify root cause &rarr; 3. Execute approved mitigation).</li>
  <li><strong>Read-only default for operations UI:</strong> Every developer gets <code>OPS_READONLY</code> access to Bull Board / <code>/ops/queues/summary</code> for debugging; destructive actions (<code>retry</code>, <code>clean</code>, <code>pause</code>) require <code>OPS_ADMIN</code> elevation and write an audit log (who, when, jobId, reason).</li>
  <li><strong>Quarterly Game Day drills:</strong> Teams schedule 1-hour drills in staging to kill workers, throttle downstream APIs, and simulate Redis memory pressure — updating runbooks whenever a step is outdated.</li>
  <li><strong>Reviewing operational readiness in PRs:</strong> Before merging any new queue or worker, reviewers check five boxes: (a) <code>removeOnComplete</code>/<code>removeOnFail</code> set? (b) <code>stop_grace_period</code> &gt; max job duration? (c) Prometheus/health registry updated? (d) idempotent on replay? (e) safe rollback if new code reverts to old image?</li>
</ol>

<p>Here is a compact operations cheat-sheet for Docker Compose on your VPS <em>(illustrative CLI commands — Docker is not installed in the authoring sandbox)</em>:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Deploy pinned SHA without rebuilding on VPS (pass --env-file if REDIS_PASSWORD lives in .env.production)</span>
IMAGE_TAG=7c91a4e docker compose --env-file .env.production pull
IMAGE_TAG=7c91a4e docker compose --env-file .env.production up -d --remove-orphans

<span class="tok-comment"># 2. Scale I/O workers horizontally during registration rush (without touching API/Redis)</span>
IMAGE_TAG=7c91a4e docker compose --env-file .env.production up -d --scale worker-io=3 --no-recreate worker-io

<span class="tok-comment"># 3. Inspect health, RAM limits, and live logs (read-only first!)</span>
docker compose ps
docker stats --no-stream
docker compose logs -f --tail=100 worker-io worker-media outbox-relay

<span class="tok-comment"># 4. Controlled Game Day crash test on staging</span>
docker compose kill -s SIGKILL worker-media</code></pre>

<h3>8. 🎯 What interviewers will ask</h3>
<p>Operations questions separate candidates who only ran <code>npm run dev</code> from engineers ready to own production systems. Practice answering these four leveled questions cleanly:</p>

<ol>
  <li><strong>Intern / OJT level:</strong> <em>"Your Docker Compose file runs <code>api</code>, <code>worker</code>, and <code>redis</code> on one VPS. What three settings would you check first before putting BullMQ into production?"</em>
    <ul>
      <li><strong>Model answer:</strong> First, verify Redis runs <code>--maxmemory-policy noeviction</code> and <code>--appendonly yes</code> on a persistent volume with port <code>6379</code> not published publicly. Second, ensure worker containers use exec-form <code>CMD ["node", ...]</code> with <code>init: true</code> and a <code>stop_grace_period</code> longer than the longest job so deploys trigger graceful <code>worker.close()</code> instead of <code>SIGKILL</code>. Third, set bounded <code>removeOnComplete</code>/<code>removeOnFail</code> retention and verify a basic <code>/health/queues</code> + canary check.</li>
      <li><strong>Follow-up "Why?":</strong> <em>"Why is Docker's default 10-second stop grace period dangerous for a media-resize worker?"</em> Because a 25-second resize job gets killed by <code>SIGKILL</code> after 10 seconds, stays stuck <code>active</code> until <code>lockDuration + stalledInterval</code> expires, then runs a second time (wasting CPU and risking orphan files or duplicate side effects).</li>
      <li><strong>Common mistake:</strong> Answering only "set <code>restart: always</code>" while ignoring <code>noeviction</code>, graceful shutdown, and Redis port exposure.</li>
    </ul>
  </li>
  <li><strong>Junior (1–2 years):</strong> <em>"BullMQ shows <code>waiting = 0</code> and <code>failed = 0</code> across all queues, yet students report receiving zero booking confirmation emails for 20 minutes. How do you diagnose this?"</em>
    <ul>
      <li><strong>Model answer:</strong> Check upstream of Redis first — specifically the <code>outbox_events</code> table (<code>COUNT(*)</code> and oldest <code>PENDING</code> age) and <code>outbox-relay</code> logs, because a dead relay leaves BullMQ empty while bookings silently pile up in Postgres. Also check whether <code>email</code> jobs actually completed in <code>notification_log</code> (meaning the issue is downstream at SMTP delivery, spam filtering, or bounces) or whether the queue was paused.</li>
      <li><strong>Follow-up "Why?":</strong> <em>"Why shouldn't we send the alert for <code>outbox_pending &gt; 50</code> through our BullMQ email queue?"</em> Because if Redis or <code>outbox-relay</code> is broken, the alert itself never leaves the system — alerting must use an independent out-of-band path.</li>
      <li><strong>Common mistake:</strong> Assuming <code>waiting = 0</code> proves the notification pipeline is healthy, or immediately restarting containers before reading <code>outbox_events</code> and logs.</li>
    </ul>
  </li>
  <li><strong>Mid-level (2–3 years):</strong> <em>"SMTP went down for 15 minutes and 300 jobs landed in <code>failed</code> and your DLQ. Walk me through your safe replay runbook."</em>
    <ul>
      <li><strong>Model answer:</strong> First, confirm SMTP is genuinely healthy via a single canary test before replaying anything. Second, inspect failure reasons (reading <code>failedReason</code> <em>before</em> calling <code>retry()</code>) and filter out permanent errors like <code>SMTP 550</code> (invalid address) or validation errors so we keep them quarantined. Third, verify the worker is idempotent (e.g., <code>notification_log</code> unique key) so accidental double-replays never spam users. Fourth, replay transient errors in throttled batches while watching queue latency and SMTP rate limits to avoid a thundering herd.</li>
      <li><strong>Follow-up "Why?":</strong> <em>"Why not just click 'Retry All' in Bull Board?"</em> Because replaying permanent errors pollutes your sender reputation with repeat bounces, and dumping 300 jobs at once can immediately trigger SMTP <code>429</code> rate limits and re-fail the batch.</li>
      <li><strong>Common mistake:</strong> Calling <code>queue.retryJobs()</code> indiscriminately without filtering permanent failures or checking rate limits.</li>
    </ul>
  </li>
  <li><strong>Senior (3+ years):</strong> <em>"How do you prove to stakeholders before launch that a Redis OOM failure will not lose customer bookings or corrupt billing?"</em>
    <ul>
      <li><strong>Model answer:</strong> Combine architecture with a recorded Game Day drill. Architecturally, decouple core writes from Redis using the Transactional Outbox in PostgreSQL (so HTTP booking writes return <code>201</code> even when Redis refuses commands with OOM) and enforce <code>noeviction</code> so Redis fails loudly instead of silently evicting active locks or jobs. Then run a staging Game Day drill (mirroring Demo 4): fill Redis to <code>maxmemory</code>, submit live bookings, prove HTTP stays <code>201</code> and rows remain <code>PENDING</code> in <code>outbox_events</code>, execute the documented <code>clean()</code> + <code>trimEvents()</code> runbook, and verify 100% of buffered bookings flush cleanly with zero duplicates.</li>
      <li><strong>Follow-up "Why?":</strong> <em>"What is the blast radius if <code>outbox_events</code> grows during a 2-hour Redis outage?"</em> Postgres table size and relay catch-up burst — so the relay must claim rows in bounded batches with backpressure (checking queue depth/rate limits) when Redis returns, and Postgres needs an index on <code>(status, created_at)</code>.</li>
      <li><strong>Common mistake:</strong> Claiming "Redis has enough RAM so OOM won't happen" instead of designing graceful degradation and testing the recovery procedure.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Run all four live operational scripts</strong> from your workspace root (Node 22+ and local <code>redis-server</code> installed):
      <code>node chay/job-10-3-van-hanh/01-kiem-dinh-compose-va-smoke-test.mjs</code>,
      <code>node chay/job-10-3-van-hanh/02-bang-dieu-khien-giam-sat-labflow.mjs</code>,
      <code>node chay/job-10-3-van-hanh/03-dien-tap-1-giet-worker-va-bao-loi-dlq.mjs</code>, and
      <code>node chay/job-10-3-van-hanh/04-dien-tap-2-redis-oom-va-outbox-cuu-ho.mjs</code>.</li>
    <li><strong>Extend the pre-deploy Compose linter (<code>01-kiem-dinh-compose-va-smoke-test.mjs</code>):</strong> Add a new rule inside <code>auditComposeConfig(spec)</code> checking that every worker service defines a numeric <code>mem_limit</code> (for example, rejecting a worker with no memory cap), add a test case in <code>badCompose</code>, and confirm the violation count increases from <code>9</code> to <code>11</code> while <code>hardenedCompose</code> still passes with <code>0</code> violations.</li>
    <li><strong>Add an Outbox lag alert to the collector (<code>02-bang-dieu-khien-giam-sat-labflow.mjs</code>):</strong> In the summary printer, flag <code>[ALERT: OUTBOX_LAG]</code> whenever <code>snap.outboxOldestAgeMs &gt; 100</code>, and expose a new Prometheus metric line <code>labflow_outbox_oldest_age_ms</code> inside <code>/metrics</code>. Verify it appears when you re-run the script.</li>
    <li><strong>Write your own Game Day report (<code>docs/game-day-report.md</code>):</strong> Fill in the 4-row scorecard from Section 5 using the exact numbers measured on <em>your</em> laptop (canary latency, <code>MTTD</code>/<code>MTTR</code> for <code>SIGKILL</code>, SMTP/DLQ, and Redis OOM, plus Redis RAM before/after cleanup) and add one concrete action item you discovered.</li>
  </ol>
  <p><strong>Done when:</strong> All four scripts exit with code <code>0</code>, your modified <code>01-kiem-dinh-compose-va-smoke-test.mjs</code> catches missing <code>mem_limit</code>, <code>02-bang-dieu-khien-giam-sat-labflow.mjs</code> prints <code>[ALERT: OUTBOX_LAG]</code> + <code>labflow_outbox_oldest_age_ms</code>, and your <code>docs/game-day-report.md</code> records your laptop's real MTTD/MTTR numbers and verified zero-loss / zero-duplicate invariants.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Game Day (Incident Drill)</span><span class="v">A planned, controlled failure simulation (such as killing a worker or filling Redis RAM) used to verify monitoring, runbooks, and recovery invariants before real outages happen.</span></div>
  <div class="kv"><span class="k">MTTD / MTTR</span><span class="v">Mean Time To Detect (how fast monitoring catches a failure) and Mean Time To Recover (how fast the system returns to normal service).</span></div>
  <div class="kv"><span class="k">Smoke-test (Post-deploy gate)</span><span class="v">A fast automated check right after deploying (checking <code>/health/queues</code>, core routes for 404s, and a live canary job) that halts rollout if the new build is broken.</span></div>
  <div class="kv"><span class="k">Canary job</span><span class="v">A lightweight synthetic test job pushed through a real queue after deployment to confirm Redis auth, routing, and workers are functioning end-to-end.</span></div>
  <div class="kv"><span class="k">Compose Profile</span><span class="v">A Docker Compose tag (such as <code>profiles: ["dev"]</code>) that keeps local-only tools like Mailpit turned off by default in production.</span></div>
  <div class="kv"><span class="k">Runbook</span><span class="v">A step-by-step operational checklist attached to an alert telling the on-call engineer what to inspect first and how to mitigate safely without guessing.</span></div>
  <div class="kv"><span class="k">Out-of-band alerting</span><span class="v">Delivering incident alerts through an independent path outside the monitored queue so an outage in Redis or workers cannot silence its own alarm.</span></div>
  <div class="kv"><span class="k">Selective DLQ replay</span><span class="v">Re-queuing only transient failures (such as <code>SMTP 421</code>) after a provider recovers while keeping permanent failures (such as <code>SMTP 550</code>) quarantined.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Package <strong>LabFlow Notify</strong> with watertight Compose compartments: pinned SHA image tags, isolated <code>worker-io</code> (<code>stop_grace_period: 30s</code>) and <code>worker-media</code> (<code>90s</code>), <code>init: true</code>, port-free internal <code>redis-queue</code> (<code>noeviction</code> + <code>appendonly yes</code>), and <code>mailpit</code> locked behind <code>profiles: ["dev"]</code>.</li>
  <li>Gate every deploy twice: a static pre-deploy Compose linter plus a live post-deploy smoke test that checks <code>/health/queues</code>, guards against missing <code>404</code> routes, and runs a real <code>smoke.canary</code> job through BullMQ.</li>
  <li>Monitor the <em>entire</em> pipeline on one dashboard — BullMQ queues (<code>exportPrometheusMetrics</code>, <code>oldestWait</code>, <code>workersConnected</code>), PostgreSQL/SQLite <code>outbox_events</code> lag, and Redis RAM ratio — behind strict RBAC and without triggering false <code>NO_WORKERS</code> alerts on <code>lf-dead-letter</code>.</li>
  <li>Run live Game Day drills before launch: prove <code>SIGKILL</code> recovery leaves zero orphan files, prove selective DLQ replay skips <code>SMTP_550</code> with zero duplicate emails, and prove Transactional Outbox keeps bookings returning HTTP <code>201</code> even during a full Redis OOM.</li>
  <li>Treat every surprise caught in a drill (such as <code>job.retry()</code> clearing <code>failedReason</code> in memory or missing <code>worker.on('error')</code>) as permanent code and runbook hardening.</li>
  <li>Next, in <a href="/courses/background-jobs/learn?lessonSlug=job-10-4-tong-ket">Lesson 10.4 — Review and interview story</a>, you will walk through the full-course checklist and turn LabFlow Notify into a sharp, metrics-backed project story for interviews.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation</span><span class="lc-sub">Reference for going to production, graceful shutdown, metrics, stalled jobs, and Redis persistence settings.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">BullMQ Source Code (taskforcesh/bullmq)</span><span class="lc-sub">Inspect the exact TypeScript implementation of <code>exportPrometheusMetrics</code>, <code>job.retry()</code>, and Lua cleanup scripts.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Official guide on AOF persistence (<code>appendonly yes</code>), <code>maxmemory-policy noeviction</code>, and <code>INFO memory</code> diagnostics.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Database Outage Postmortem (31 Jan 2017)</span><span class="lc-sub">Real-world proof of why untested backups and unverified alert delivery fail silently until disaster strikes.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing Robust APIs with Idempotency (2017)</span><span class="lc-sub">Foundational guide on why idempotency keys are what make automated retries and manual incident replays safe.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.3 · Dự án cuối khoá — Vận hành LabFlow Notify</span>
<h2>Đóng gói Compose, giám sát hợp nhất và diễn tập sự cố cho LabFlow Notify trước khi đón tải thật</h2>
<p class="lead">Code chạy mượt trên máy cá nhân mới là một nửa hệ thống. Ở <a href="/courses/background-jobs/learn?lessonSlug=job-10-1-thiet-ke">Bài 10.1</a> bạn đã khoá bản đồ 4+1 hàng đợi, và ở <a href="/courses/background-jobs/learn?lessonSlug=job-10-2-xay-dung">Bài 10.2</a> bạn đã dựng xong Producer dùng Outbox, Outbox Relay, Email Worker nối Mailpit và Media Worker dùng Sharp. Bài này đưa <strong>LabFlow Notify</strong> vào giai đoạn chạy thử biển: đóng gói Docker Compose tách khoang kín nước, nối giám sát hợp nhất cả BullMQ + Outbox + Redis, rồi tự tay diễn tập sự cố thật (Game Day — ngày diễn tập sự cố) để chứng minh hệ thống không mất đơn đặt phòng và không gửi trùng email ngay cả khi có sự cố nổ ra.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-10-3-api-migration">Docker 10.3 — API, worker, và migration</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-1-compose-tren-vps">Deploy VPS 13.1 — Compose trên VPS</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-5-worker-chet-va-van-hanh">Node.js 13.5 — Khi worker chết: job treo, deploy và dọn dẹp</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-15-6-health-check-canh-bao">Node.js 15.6 — Health check, cảnh báo, và chuyện bị gọi dậy lúc 3 giờ sáng</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3 — Đi qua ranh giới: proxy, cơ sở dữ liệu, hàng đợi, worker</a>: cú pháp Compose cơ bản, cơ chế SIGTERM nhập môn cho một worker đơn lẻ và cách nối ngữ cảnh qua ranh giới dịch vụ.</p></div>
<p>Trong chính khoá này, <a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Bài 8.1</a> đã dạy khái niệm Prometheus/Bull Board, <a href="/courses/background-jobs/learn?lessonSlug=job-8-2-docker">Bài 8.2</a> dạy mẫu chạy worker trong Docker, và <a href="/courses/background-jobs/learn?lessonSlug=job-9-3-su-co">Bài 9.3</a> dạy chẩn đoán 3 sự cố kinh điển. Ở đây, ta lắp toàn bộ những mảnh ghép đó thành <strong>một sổ tay vận hành hoàn chỉnh cho riêng LabFlow Notify</strong> — rồi cố tình đánh sập hệ thống đang chạy qua ba kịch bản diễn tập có kiểm soát trước khi tổng kết và kể câu chuyện phỏng vấn ở <a href="/courses/background-jobs/learn?lessonSlug=job-10-4-tong-ket">Bài 10.4</a>.</p>

<h3>1. Giai đoạn chạy thử biển cho LabFlow Notify — vì sao không bao giờ đưa quy trình vận hành chưa thử ra production</h3>
<p>Hãy hình dung việc đưa <strong>LabFlow Notify</strong> lên máy chủ thật giống như mang một <strong>con tàu chở hàng mới đóng ra vịnh kín để chạy thử biển (sea trials) và diễn tập cứu hoả</strong> trước khi ra khơi:</p>
<ul>
  <li><strong>Docker Compose chia khoang kín nước (<code>compose.yaml</code> + <code>compose.prod.yaml</code>):</strong> Dù khoang động cơ nặng bị ngập nước (<code>worker-media</code> đụng ảnh lỗi hoặc cạn RAM — OOM, Out of Memory, hết bộ nhớ), vách ngăn kín nước (bulkhead — vách ngăn cách ly sự cố) vẫn giữ khoang liên lạc nhanh (<code>worker-io</code> gửi OTP và email xác nhận) khô ráo và chạy bình thường. Còn buồng tập lái (<code>mailpit</code>) được khoá sau <code>profiles: ["dev"]</code> (hồ sơ môi trường phát triển) để tuyệt đối không bao giờ lọt lên production.</li>
  <li><strong>Bảng đồng hồ buồng lái (Health + <code>/metrics</code> + Cổng Ops khoá quyền + Smoke-test):</strong> Bạn không ngồi chờ sinh viên nhắn tin vào nhóm lớp "sao đặt phòng xong không thấy mail xác nhận". Bảng điều khiển cho thấy mức nhiên liệu (tỉ lệ RAM Redis <code>used_memory / maxmemory</code>), độ sâu tồn đọng từng làn, số dòng chờ trong bảng Outbox của PostgreSQL/SQLite, và tự chạy cửa kiểm sau deploy (smoke-test — kiểm thử khói nhanh ngay sau triển khai) mỗi lần tráo container.</li>
  <li><strong>Diễn tập báo cháy thật (Incident Game Day — ngày diễn tập sự cố):</strong> Một tài liệu cứu hộ nằm im trong thư mục chưa chạy thử bao giờ chỉ là niềm tin suông. Trước khi mở cho người dùng thật, bạn cố tình rút phích <code>worker-media</code> bằng <code>SIGKILL</code> (tín hiệu giết tiến trình ngay lập tức), làm hỏng cổng SMTP với lỗi <code>421</code> + <code>550</code>, và ép Redis <code>noeviction</code> chạm trần <code>OOM</code> trong khi bấm giờ đo <strong>MTTD</strong> (Mean Time To Detect — thời gian trung bình để phát hiện sự cố), <strong>MTTR</strong> (Mean Time To Recover — thời gian trung bình để khôi phục) và kiểm chứng bất biến nghiệp vụ: <em>0 mất đơn đặt phòng, 0 gửi trùng email, 0 tệp rác mồ côi</em>.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng biên (Công khai)</span><span class="lz-v">Cloudflare (DNS + proxy) &rarr; Nginx reverse proxy. Chỉ mở HTTP/HTTPS <code>80/443</code>. Che <code>/ops/queues/*</code> và Bull Board sau VPN/SSH tunnel hoặc Cloudflare Access + phân quyền RBAC.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng App &amp; Relay</span><span class="lz-v"><code>api</code> (Express + Prisma, ghi <code>bookings</code> + <code>outbox_events</code> trong 1 transaction nguyên tử) và <code>outbox-relay</code> (quét dòng chờ, gỡ nhắc hẹn cũ khi đổi lịch, đẩy vào BullMQ).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng Worker vách ngăn</span><span class="lz-v"><code>worker-io</code> (<code>lf-email-tx</code> + <code>lf-reminders</code>, <code>stop_grace_period: 30s</code>, mở rộng ngang được) tách hẳn khỏi <code>worker-media</code> (<code>lf-media-cpu</code> + <code>lf-reports-batch</code>, <code>stop_grace_period: 90s</code>, khoá trần RAM chặt).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng Trạng thái (Nội bộ)</span><span class="lz-v"><code>postgres</code> (volume lưu đĩa) + <code>redis-queue</code> (<code>--appendonly yes --maxmemory-policy noeviction</code>, <strong>tuyệt đối không mở cổng host</strong>) + <code>mailpit</code> (chỉ bật khi chạy <code>profiles: ["dev"]</code>).</span></div>
</div>

<h3>2. Đóng gói LabFlow Notify bằng Docker Compose và cửa kiểm trước/sau deploy</h3>
<p>Ở <a href="/courses/background-jobs/learn?lessonSlug=job-10-2-xay-dung">Bài 10.2</a>, bạn đã gom toàn bộ mã nguồn về một dự án thống nhất nơi biến môi trường quyết định tiến trình chạy vai trò nào. Giờ hãy xem tệp <code>compose.yaml</code> hoàn chỉnh ghép mọi dịch vụ lên một VPS 6 GB RAM (y hệt kiến trúc của <code>cuongthai.com</code>), dùng mỏ neo YAML (anchor) và các chốt an toàn vận hành. <em>(Đoạn YAML dưới đây là khung cấu hình minh hoạ cho production — máy soạn không cài Docker Engine; phần kiểm định cấu hình và smoke-test thật chạy ngay ở Demo 1 phía dưới.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># compose.yaml — Bố cục production cho LabFlow Notify (minh hoạ; không có Docker trên máy soạn)</span>
x-node-runtime: &amp;node-runtime
  image: ghcr.io/your-org/labflow-notify:&#36;{IMAGE_TAG:?set IMAGE_TAG to commit SHA}
  init: true
  restart: unless-stopped
  env_file:
    - .env.production
  depends_on:
    postgres:
      condition: service_healthy
    redis-queue:
      condition: service_healthy
  logging:
    driver: json-file
    options:
      max-size: "10m"
      max-file: "3"

services:
  postgres:
    image: postgres:16-bookworm
    restart: unless-stopped
    volumes:
      - pg_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U labflow -d labflow"]
      interval: 10s
      timeout: 5s
      retries: 5

  redis-queue:
    image: redis:8-alpine
    restart: unless-stopped
    environment:
      REDISCLI_AUTH: &#36;{REDIS_PASSWORD:?required}
    command: &gt;
      redis-server
      --appendonly yes
      --appendfsync everysec
      --maxmemory 512mb
      --maxmemory-policy noeviction
      --requirepass &#36;{REDIS_PASSWORD:?required}
    volumes:
      - redis_queue_data:/data
    <span class="tok-comment"># BẮT BUỘC: KHÔNG ghi ports: ["6379:6379"] — giữ Redis hoàn toàn trong mạng nội bộ Compose</span>
    healthcheck:
      test: ["CMD-SHELL", "redis-cli ping | grep PONG"]
      interval: 10s
      timeout: 3s
      retries: 5

  api:
    &lt;&lt;: *node-runtime
    command: ["node", "dist/server.js"]
    stop_grace_period: 20s
    ports:
      - "127.0.0.1:4000:4000"
    mem_limit: 512m

  outbox-relay:
    &lt;&lt;: *node-runtime
    command: ["node", "dist/relay/outbox-relay.js"]
    stop_grace_period: 20s
    mem_limit: 256m

  worker-io:
    &lt;&lt;: *node-runtime
    command: ["node", "dist/workers/index.js"]
    environment:
      WORKER_ROLE: "io"
      WORKER_CONCURRENCY: "4"
      HEARTBEAT_FILE: "/tmp/worker-io.hb"
    stop_grace_period: 30s
    mem_limit: 384m
    tmpfs:
      - /tmp:size=32m
    healthcheck:
      test: ["CMD", "node", "dist/workers/healthcheck.js"]
      interval: 15s
      timeout: 5s
      retries: 3

  worker-media:
    &lt;&lt;: *node-runtime
    command: ["node", "dist/workers/index.js"]
    environment:
      WORKER_ROLE: "media"
      WORKER_CONCURRENCY: "1"
      HEARTBEAT_FILE: "/tmp/worker-media.hb"
    stop_grace_period: 90s
    mem_limit: 768m
    tmpfs:
      - /tmp:size=128m
    healthcheck:
      test: ["CMD", "node", "dist/workers/healthcheck.js"]
      interval: 15s
      timeout: 5s
      retries: 3

  mailpit:
    image: axllent/mailpit:v1.21
    profiles: ["dev"]
    ports:
      - "127.0.0.1:1025:1025"
      - "127.0.0.1:8025:8025"

volumes:
  pg_data:
  redis_queue_data:</code></pre>

<div class="callout warn"><p><strong>Lưu ý về nội suy biến trong Compose &amp; healthcheck Redis:</strong> Docker Compose chỉ nội suy <code>&#36;{REDIS_PASSWORD:?required}</code> và <code>&#36;{IMAGE_TAG:?...}</code> từ biến môi trường của shell hoặc tệp <code>.env</code> nằm cạnh <code>compose.yaml</code> — nó <strong>không</strong> đọc mục <code>env_file: .env.production</code> của service để thay thế vào YAML. Vì vậy bạn phải đặt <code>REDIS_PASSWORD</code> trong tệp <code>.env</code> cạnh <code>compose.yaml</code> hoặc truyền <code>docker compose --env-file .env.production up -d</code>, nếu không Compose sẽ dừng ngay với lỗi <code>required variable is missing</code>. Ngoài ra, hãy chú ý healthcheck dùng biến <code>REDISCLI_AUTH</code> trong <code>environment</code> thay vì <code>redis-cli -a &#36;REDIS_PASSWORD</code>: truyền mật khẩu bằng cờ <code>-a</code> sẽ làm lộ mật khẩu trong lệnh <code>ps</code> của tiến trình healthcheck và bị <code>redis-cli</code> cảnh báo.</p></div>

<p>Hãy để ý năm quyết định vận hành được khoá chặt ngay trong tệp Compose trên:</p>
<ol>
  <li><strong>Ghim thẻ ảnh bất biến theo mã commit (<code>IMAGE_TAG</code> = commit SHA):</strong> Tuyệt đối không deploy thẻ <code>:latest</code>. Ghim đúng SHA giúp bạn quay lui (rollback) trong vài giây và đảm bảo <code>api</code>, <code>outbox-relay</code>, <code>worker-io</code> và <code>worker-media</code> luôn hiểu cùng một cấu trúc dữ liệu job (xem <a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Bài 8.4</a>).</li>
  <li><strong>Không đặt <code>container_name</code> và không mở <code>ports</code> host trên worker:</strong> Nhờ vậy khi tới mùa đăng ký phòng lab cao điểm, bạn gõ <code>docker compose up -d --scale worker-io=2 --no-recreate</code> là nhân bản ngay lập tức mà không đụng tên hay đụng cổng.</li>
  <li><strong>Đặt <code>stop_grace_period</code> (thời gian ân hạn trước khi bị giết) riêng cho từng khoang:</strong> <code>worker-io</code> cần <code>30s</code> (gọi SMTP nhanh), còn <code>worker-media</code> cần <code>90s</code> (resize Sharp + tải lên R2). Cả hai đều lớn hơn mức mặc định nguy hiểm <code>10s</code> của Docker để <code>worker.close()</code> kịp hoàn tất job đang chạy thay vì bị chặt ngang bằng <code>SIGKILL</code>.</li>
  <li><strong><code>init: true</code> + <code>CMD</code> dạng mảng (exec form):</strong> Đảm bảo PID 1 chuyển tiếp <code>SIGTERM</code> sạch sẽ vào Node.js và dọn tiến trình con zombie.</li>
  <li><strong>Khoá <code>mailpit</code> sau <code>profiles: ["dev"]</code>:</strong> Lệnh <code>docker compose up -d</code> trên production không bao giờ bật nhầm Mailpit; ở máy cá nhân bạn mới chạy <code>docker compose --profile dev up -d</code>.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Build &amp; kiểm ngoài VPS</span><span class="lz-d">Build ảnh Docker trên máy nhà/CI gắn đúng commit SHA; chạy tự kiểm khởi động container trước khi đẩy lên registry.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kiểm định tĩnh Compose</span><span class="lz-d">Chạy bộ soát cấu hình trước deploy: bắt buộc <code>noeviction</code>, <code>appendonly yes</code>, đủ <code>stop_grace_period</code>, cấm phơi cổng <code>6379</code>, khoá profile <code>mailpit</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Kéo ảnh &amp; tráo êm</span><span class="lz-d">Chạy một script deploy duy nhất trên VPS: chạy migration Prisma, kéo đúng ảnh SHA, tráo container tôn trọng <code>stop_grace_period</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Smoke-test trực tiếp</span><span class="lz-d">Gọi <code>/health/queues</code>, kiểm các route cốt lõi không trả <code>404</code>, và đẩy 1 job chim hoàng yến (<code>smoke.canary</code>) xác nhận chạy xong trọn vẹn.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Thông qua / Rollback</span><span class="lz-d">Bất kỳ chốt nào đỏ &rarr; dừng ngay và tráo lại thẻ SHA ổn định trước đó trước khi người dùng nhận ra.</span></div>
</div>

<p><strong>Chạy thử thật — Demo 1 (Kiểm định tĩnh Compose + cửa kiểm smoke-test sống với BullMQ):</strong> Chạy lệnh <code>node chay/job-10-3-van-hanh/01-kiem-dinh-compose-va-smoke-test.mjs</code> (Node 22+, chạy BullMQ <code>5.81.6</code> thật trên Redis <code>8.2.2</code> tạm cổng <code>18631</code> + HTTP <code>/health/queues</code> cổng <code>18632</code>). Phần 1 bắt trọn 9 lỗi cấu hình hay gặp trên một bản Compose làm ẩu; Phần 2 khởi chạy 2 khoang worker thật và thử nghiệm cửa kiểm sau deploy kèm job <code>smoke.canary</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/job-10-3-van-hanh/01-kiem-dinh-compose-va-smoke-test.mjs</span>
function auditComposeConfig(spec) {
  const errors = [];
  const rq = spec.services['redis-queue'];
  const cmd = (rq.command || []).join(' ');
  if (!cmd.includes('--maxmemory-policy noeviction')) errors.push('thiếu noeviction');
  if (!cmd.includes('--appendonly yes')) errors.push('thiếu appendonly yes');
  if ((rq.ports || []).some((p) =&gt; !String(p).startsWith('127.0.0.1:'))) errors.push('phơi 6379');
  for (const [name, minGrace] of [['worker-io', 30], ['worker-media', 90]]) {
    const svc = spec.services[name];
    if (svc.container_name) errors.push(name + ' đặt cứng container_name');
    if ((svc.ports || []).length &gt; 0) errors.push(name + ' mở host ports');
    if (Number(String(svc.stop_grace_period || '10s').replace('s', '')) &lt; minGrace) {
      errors.push(name + ' stop_grace_period quá ngắn');
    }
    if (!svc.init) errors.push(name + ' thiếu init: true');
  }
  return errors;
}

<span class="tok-comment">// Đẩy 1 job chim hoàng yến (canary) đi xuyên qua BullMQ thật sau deploy</span>
const canaryJob = await queues['lf103-email-tx'].add(
  'smoke.canary',
  { v: 1, probeId: 'deploy-sha-7c91a' },
  { jobId: 'smoke-deploy-sha-7c91a', priority: 1, removeOnComplete: 20 }
);</code></pre>

<div class="out">=== PHAN 1: KIEM DINH TINH CAU HINH COMPOSE (PRE-DEPLOY GATE) ===
Cau hinh LOI: phat hien 9 vi pham (chan deploy):
  [FAIL] redis-queue thiếu --maxmemory-policy noeviction (nguy cơ mất job âm thầm)
  [FAIL] redis-queue thiếu --appendonly yes (mất hàng đợi khi VPS khởi động lại)
  [FAIL] redis-queue phơi cổng 6379 ra 0.0.0.0 — bắt buộc bỏ ports hoặc chỉ bind nội bộ
  [FAIL] worker-io đặt cứng container_name="labflow-worker-io" → gãy khi --scale
  [FAIL] worker-io stop_grace_period=10s &lt; chuẩn tối thiểu 30s
  [FAIL] worker-io thiếu init: true để chuyển tiếp SIGTERM và dọn tiến trình zombie
  [FAIL] worker-media mở host ports → đụng cổng khi --scale &gt; 1
  [FAIL] worker-media stop_grace_period=20s &lt; chuẩn tối thiểu 90s
  [FAIL] mailpit thiếu profiles: ["dev"] → dễ bật nhầm trên production
Cau hinh CHUAN LabFlow Notify: 0 vi pham -&gt; PASS

=== PHAN 2: CUA KIEM SAU DEPLOY (LIVE SMOKE-TEST VOI REDIS + BULLMQ) ===
GET /health/queues -&gt; HTTP 200 | {"status":"ok","redisPolicy":"noeviction","workers":{"emailTx":1,"mediaCpu":1},"dlqWaiting":0}
GET /api/v1/bookings/smoke-missing -&gt; HTTP 404 (neu route cot loi tra 404 -&gt; dung deploy)
Canary job smoke-deploy-sha-7c91a -&gt; state=completed trong 29ms | result={"ok":true,"probeId":"deploy-sha-7c91a","worker":"worker-io-1"}
SMOKE-TEST KET LUAN: PASS (Redis noeviction, du worker 2 khoang, canary xanh)</div>

<p><em>Đo trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6) — kết quả một lần chạy; trên máy bạn con số <code>29ms</code> sẽ xê dịch nhẹ nhưng cả 9 lỗi bị chặn và kết quả canary luôn giữ nguyên.</em> Hãy để ý vì sao job <code>smoke.canary</code> cực kỳ đáng giá: gọi <code>HTTP 200</code> vào Express mới chỉ chứng minh web server đã bật. Việc đẩy một job thật xuyên qua hàng đợi và thấy <code>worker-io-1</code> xử lý xong trong 29 ms kiểm chứng đồng thời mật khẩu Redis, script Lua BullMQ, kết nối worker và đường định tuyến chỉ trong một phép thử.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Phơi <code>ports: ["6379:6379"]</code> trên VPS hoặc đặt cứng <code>container_name</code> cho worker.</strong> Trên máy chủ Linux chạy Docker, khai báo <code>6379:6379</code> tự chèn luật iptables đi vòng qua tường lửa <code>ufw</code>, biến hàng đợi Redis của bạn thành mục tiêu quét công khai trên internet. Trong khi đó, đặt cứng <code>container_name</code> hoặc mở cổng host trên service worker sẽ làm lệnh <code>docker compose up -d --scale worker-io=2</code> nổ lỗi ngay lúc bạn cần thêm worker để gánh tải. Luôn giữ <code>redis-queue</code> chỉ nằm trong mạng nội bộ Compose, và để worker không tên cứng, không cổng host.</p></div>

<h3>3. Giám sát hợp nhất cho LabFlow Notify — gom BullMQ + Outbox + Redis về một màn hình</h3>
<p>Nếu chỉ giám sát các hàng đợi BullMQ, LabFlow Notify vẫn còn một điểm mù rất lớn: điều gì xảy ra khi <code>outbox-relay</code> bị sập? Lúc đó mọi hàng đợi BullMQ đều báo <code>waiting = 0</code>, <code>failed = 0</code>, <code>oldestWait = 0ms</code> — màn hình xanh mướt tưởng như yên bình, trong khi hàng trăm đơn đặt phòng đã xác nhận nằm dồn cục trong bảng <code>outbox_events</code> của PostgreSQL mà không một email nào được gửi đi! Ngược lại, nếu bạn đặt luật báo động chung <code>workers == 0</code> cho mọi hàng đợi thì chính <code>lf-dead-letter</code> (hàng đợi thư chết — vốn <em>cố ý</em> không gắn worker chạy tự động) sẽ reo chuông báo giả <code>NO_WORKERS</code> lúc 3 giờ sáng. Với <code>lf-dead-letter</code>, thứ cần báo động là <code>readyBacklog &gt; 0</code> (<code>DLQ_NON_EMPTY</code>).</p>

<p>Vì vậy, bộ thu thập giám sát của LabFlow Notify gộp <strong>ba nguồn tín hiệu</strong> về chung một chỗ:</p>
<table>
  <thead>
    <tr>
      <th>Nguồn tín hiệu</th>
      <th>Chỉ số / câu lệnh cụ thể</th>
      <th>Trạng thái khoẻ</th>
      <th>Điều kiện cảnh báo &amp; bước kiểm đầu tiên</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Bảng Outbox (CSDL)</strong></td>
      <td><code>SELECT COUNT(*), MIN(created_at) FROM outbox_events WHERE status='PENDING'</code></td>
      <td><code>pending = 0</code> (hoặc nhấp nhô &lt; 5s)</td>
      <td><code>oldestAge &gt; 30s</code> &rarr; kiểm log <code>outbox-relay</code> và kết nối Redis</td>
    </tr>
    <tr>
      <td><strong>4 hàng đợi hoạt động BullMQ — Backlog &amp; worker</strong></td>
      <td><code>readyBacklog</code> = tổng <code>waiting + prioritized + paused</code> từ <code>getJobCounts('waiting', 'prioritized', 'paused')</code> (job ở trạng thái <code>delayed</code> hẹn cho tương lai <strong>không</strong> tính vào backlog); <code>getWorkersCount()</code>; <code>exportPrometheusMetrics()</code></td>
      <td><code>workers &ge; 1</code>; <code>readyBacklog</code> rút đều</td>
      <td><code>readyBacklog &gt; 0 &amp;&amp; workers == 0</code> &rarr; báo động ngay (<code>worker-io</code> hoặc <code>worker-media</code> đã chết)</td>
    </tr>
    <tr>
      <td><strong>4 hàng đợi hoạt động BullMQ — Độ trễ chờ (<code>oldestWait</code>)</strong></td>
      <td><code>oldestWait</code> = <code>Date.now()</code> trừ <code>timestamp</code> nhỏ nhất của job đầu ở <code>getWaiting(0, 0)</code> và <code>getPrioritized(0, 0)</code> (<code>0ms</code> nếu cả hai rỗng; không tính job <code>delayed</code>)</td>
      <td><code>oldestWait</code> nằm trong SLA</td>
      <td><code>oldestWait</code> vượt SLA &rarr; worker quá tải hoặc bị kẹt; soi job <code>active</code> và cân nhắc mở rộng worker</td>
    </tr>
    <tr>
      <td><strong>Hàng đợi thư chết (<code>lf-dead-letter</code>)</strong></td>
      <td><code>getWaitingCount()</code> (loại trừ khỏi luật <code>NO_WORKERS</code>)</td>
      <td><code>0</code></td>
      <td><code>&gt; 0</code> &rarr; phân loại lỗi tạm vs lỗi vĩnh viễn; cấm bấm "Retry All" mù quáng</td>
    </tr>
    <tr>
      <td><strong>RAM của Redis Queue</strong></td>
      <td><code>INFO memory</code> &rarr; <code>used_memory / maxmemory</code> + <code>CONFIG GET maxmemory-policy</code></td>
      <td>Tỉ lệ &lt; <code>0.70</code>; chính sách = <code>noeviction</code></td>
      <td>Tỉ lệ &ge; <code>0.80</code> &rarr; soi <code>completed</code>/<code>:events</code>/<code>failed</code> phình trước khi chạm OOM</td>
    </tr>
    <tr>
      <td><strong>Báo cáo đêm (Cron)</strong></td>
      <td>Khoá nhịp tim Dead-Man's Switch (công tắc người chết — báo động khi im lặng) ghi sau khi chạy xong (<code>SET labflow:hb:nightly</code>)</td>
      <td>Tuổi khoá &lt; 25 giờ</td>
      <td>Mất khoá hoặc quá hạn &rarr; lịch đã ngừng chạy âm thầm; kiểm <code>getJobSchedulers()</code></td>
    </tr>
  </tbody>
</table>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Thu thập</span><span class="lz-t">3 luồng số đo</span><span class="lz-d">BullMQ <code>Worker.metrics</code> + <code>getJobCounts()</code>, bảng <code>outbox_events</code> (SQLite/Postgres) và Redis <code>INFO memory</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Cung cấp</span><span class="lz-t">2 cổng đã khoá</span><span class="lz-d"><code>/metrics</code> (mạng nội bộ cho Prometheus kéo định kỳ) và <code>/ops/queues/summary</code> + Bull Board (bắt buộc phân quyền RBAC: chặn <code>401</code>/<code>403</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Cảnh báo</span><span class="lz-t">Luật tách biệt rõ</span><span class="lz-d">Tách <code>NO_WORKERS</code> (hàng đợi hoạt động) khỏi <code>DLQ_NON_EMPTY</code> (thư chết) và độ trễ Outbox — gửi bằng kênh ngoài băng, không gửi qua chính BullMQ.</span></div>
  <div class="lz-step"><span class="lz-k">Hành động</span><span class="lz-t">Chỉ đọc trước</span><span class="lz-d">Tuân thủ <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-1-nguyen-tac">Debugging 10.1</a>: đọc chỉ số và log xác định nguyên nhân gốc trước khi sửa hay chạy lại job.</span></div>
</div>

<p><strong>Chạy thử thật — Demo 2 (Bộ thu thập giám sát hợp nhất <code>/ops/queues/summary</code> + Prometheus <code>/metrics</code>):</strong> Chạy <code>node chay/job-10-3-van-hanh/02-bang-dieu-khien-giam-sat-labflow.mjs</code> (Redis <code>18633</code>, HTTP <code>18634</code>, <code>node:sqlite</code>). Script tạo tải thật đa hàng đợi (4 email xong, 1 email lỗi, 2 nhắc lịch đang hẹn <code>delayed</code>, 2 job ảnh chờ nhưng chưa bật Media Worker, 1 bản ghi DLQ, và 2 dòng Outbox đang <code>PENDING</code>), kiểm tra phân quyền cổng Ops (không token &rarr; <code>401</code>, quyền <code>STUDENT</code> &rarr; <code>403</code>, quyền <code>OPS_READONLY</code> &rarr; <code>200</code>), phân biệt chuẩn <code>[ALERT: NO_WORKERS]</code> với <code>[ALERT: DLQ_NON_EMPTY]</code> và xuất chuẩn Prometheus thật từ <code>exportPrometheusMetrics()</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/job-10-3-van-hanh/02-bang-dieu-khien-giam-sat-labflow.mjs</span>
const bullProm = await queues['lf103-email-tx'].exportPrometheusMetrics({
  app: 'labflow_notify',
});
const customLines = [
  '# HELP labflow_outbox_pending Pending rows in outbox_events table',
  '# TYPE labflow_outbox_pending gauge',
  'labflow_outbox_pending ' + snap.outboxPending,
  '# HELP labflow_redis_memory_ratio Redis used_memory / maxmemory',
  '# TYPE labflow_redis_memory_ratio gauge',
  'labflow_redis_memory_ratio ' + snap.redisMemoryRatio,
];</code></pre>

<div class="out">=== PHAN 1: KIEM TRA PHAN QUYEN CONG OPS (/ops/queues/summary) ===
Khong token -&gt; HTTP 401 {"error":"UNAUTHORIZED"}
Token STUDENT -&gt; HTTP 403 {"error":"FORBIDDEN_ROLE","role":"STUDENT"}
Token OPS_READONLY -&gt; HTTP 200
Redis RAM: 1873.3 KB / 32768 KB (ratio=0.0572) | Outbox pending=2 (oldest=194ms)
  lf103-email-tx     ready=0 active=0 delayed=0 completed=4 failed=1 workers=1 oldestWait=0ms
  lf103-reminders    ready=0 active=0 delayed=2 completed=0 failed=0 workers=0 oldestWait=0ms
  lf103-media-cpu    ready=2 active=0 delayed=0 completed=0 failed=0 workers=0 oldestWait=75ms [ALERT: NO_WORKERS]
  lf103-dead-letter  ready=1 active=0 delayed=0 completed=0 failed=0 workers=0 oldestWait=74ms [ALERT: DLQ_NON_EMPTY]

=== PHAN 2: TRICH XUAT PROMETHEUS (/metrics) ===
bullmq_job_count{queue="lf103-email-tx", state="active", app="labflow_notify"} 0
bullmq_job_count{queue="lf103-email-tx", state="completed", app="labflow_notify"} 4
bullmq_job_count{queue="lf103-email-tx", state="delayed", app="labflow_notify"} 0
bullmq_job_count{queue="lf103-email-tx", state="failed", app="labflow_notify"} 1
bullmq_job_count{queue="lf103-email-tx", state="paused", app="labflow_notify"} 0
bullmq_job_count{queue="lf103-email-tx", state="prioritized", app="labflow_notify"} 0
bullmq_job_count{queue="lf103-email-tx", state="waiting", app="labflow_notify"} 0
bullmq_job_count{queue="lf103-email-tx", state="waiting-children", app="labflow_notify"} 0
labflow_outbox_pending 2
labflow_redis_memory_ratio 0.0588
labflow_queue_workers_connected{queue="lf103-email-tx"} 1
labflow_queue_ready_backlog{queue="lf103-email-tx"} 0
labflow_queue_workers_connected{queue="lf103-reminders"} 0
labflow_queue_ready_backlog{queue="lf103-reminders"} 0
labflow_queue_workers_connected{queue="lf103-media-cpu"} 0
labflow_queue_ready_backlog{queue="lf103-media-cpu"} 2
labflow_queue_workers_connected{queue="lf103-dead-letter"} 0
labflow_queue_ready_backlog{queue="lf103-dead-letter"} 1</div>

<p><em>Đo trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6) — kết quả một lần chạy.</em> Hãy soi kỹ ba chi tiết cực đắt giá trong output trên: (1) <code>lf103-reminders</code> đang có <code>delayed=2</code> nhưng <code>ready=0</code> nên <code>oldestWait=0ms</code> — nhắc hẹn chờ tới ngày mai <em>không</em> phải tắc nghẽn; (2) <code>lf103-media-cpu</code> bật ngay <code>[ALERT: NO_WORKERS]</code> vì có 2 việc sẵn sàng mà 0 worker, trong khi <code>lf103-dead-letter</code> bật đúng <code>[ALERT: DLQ_NON_EMPTY]</code> thay vì báo giả thiếu worker; (3) con số <code>ratio=0.0572</code> ở bản tóm tắt lệch nhẹ so với <code>labflow_redis_memory_ratio 0.0588</code> ở Prometheus ngay bên dưới vì <code>/ops/queues/summary</code> và <code>/metrics</code> là hai request HTTP riêng biệt, mỗi lần tự gọi <code>INFO memory</code> ở hai thời điểm khác nhau (bộ đệm kết nối và các truy vấn BullMQ xen giữa làm <code>used_memory</code> nhích nhẹ).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gửi thông báo cảnh báo đi qua chính hàng đợi đang giám sát, hoặc gán luật <code>NO_WORKERS</code> cho hàng đợi thư chết.</strong> Nếu script cảnh báo của bạn đẩy email/Slack báo sự cố vào <code>lf-email-tx</code>, thì đúng lúc Redis đầy hoặc <code>worker-io</code> sập, chính lá thư kêu cứu cũng kẹt cứng bên trong hàng đợi — hệ thống chết trong im lặng tuyệt đối. Luôn gửi cảnh báo qua một đường độc lập ngoài băng (out-of-band webhook hoặc Alertmanager), và luôn loại trừ <code>lf-dead-letter</code> khỏi luật <code>workers == 0</code>.</p></div>

<h3>4. Diễn tập sự cố 1 (Game Day): Giết <code>worker-media</code> bằng <code>SIGKILL</code> + bão lỗi SMTP &amp; replay DLQ an toàn</h3>
<p>Trước khi cho LabFlow Notify phục vụ sinh viên thật, bạn tổ chức một buổi <strong>Game Day</strong> (diễn tập sự cố có kịch bản). Bạn sẽ học kỹ hơn về kỹ thuật hỗn loạn (chaos engineering) và diễn tập trực ca ở khoá <a href="/courses/incident-response">/courses/incident-response</a>; ngay lúc này ta thực hành trực tiếp trên bộ máy BullMQ + SQLite của LabFlow Notify theo đúng quy trình 4 bước:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chốt giả thuyết &amp; bất biến cần giữ</div><div class="lz-nsub">Viết rõ điều BẮT BUỘC phải đúng trước khi phá: ví dụ "Bắn <code>SIGKILL</code> vào <code>worker-media-1</code> thì bản dự phòng cứu job thành công với <code>0</code> tệp rác; sau bão lỗi SMTP + replay thì <code>0</code> gửi trùng email và <code>0</code> replay lỗi <code>550</code>."</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tiêm ĐÚNG MỘT lỗi có kiểm soát</div><div class="lz-nsub">Lần diễn tập đầu đừng phá ba thứ cùng lúc. Chạy trên máy cục bộ hoặc staging, bật đồng hồ đo giờ và có sẵn lệnh dừng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đo MTTD, MTTR &amp; kiểm tra dữ liệu</div><div class="lz-nsub">Ghi lại thời gian phát hiện (MTTD), thời gian phục hồi hoàn toàn (MTTR), rồi soi từng dòng CSDL và tệp kết quả.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Vá lỗ hổng &amp; cập nhật Runbook</div><div class="lz-nsub">Mọi bất ngờ gặp lúc diễn tập (ví dụ quên rằng <code>job.retry()</code> xoá rỗng <code>job.failedReason</code> ngay trong RAM!) đều trở thành bản vá vĩnh viễn cho code và sổ tay ứng cứu (runbook).</div></div></div>
</div>

<p><strong>Chạy thử thật — Demo 3 (Game Day Phần 1: bắn <code>SIGKILL</code> tiến trình con + Runbook replay DLQ có chọn lọc):</strong> Chạy <code>node chay/job-10-3-van-hanh/03-dien-tap-1-giet-worker-va-bao-loi-dlq.mjs</code> (gọi tiến trình con thật <code>chay/job-10-3-van-hanh/worker-media-con.mjs</code>, Redis <code>18635</code>, <code>node:sqlite</code>). Lưu ý ta rút ngắn <code>lockDuration: 700</code> và <code>stalledInterval: 300</code> chỉ để bài diễn tập xong trong chưa tới 2 giây (production mặc định của BullMQ là <code>30000ms</code> / <code>30000ms</code>):</p>
<ul>
  <li><strong>Diễn tập 1A (Bắn <code>SIGKILL</code> giữa lúc đang resize ảnh):</strong> Bật tiến trình Node con <code>worker-media-1</code>, đợi nó nhận job <code>media-BK-DRILL-90-v1</code> và ghi dở tệp, rồi giết thẳng tay bằng <code>child.kill('SIGKILL')</code>. Ta đo <strong>MTTD</strong> từ lúc bắn <code>SIGKILL</code> tới khi <code>QueueEvents</code> báo sự kiện <code>'stalled'</code>, và <strong>MTTR</strong> tới khi worker dự phòng <code>worker-media-2</code> chạy lại và ghi đè lên đúng <strong>key R2 tất định</strong> (<code>proof-BK-DRILL-90-thumb.webp</code>) — kết thúc với đúng 1 tệp hợp lệ và <code>0</code> tệp rác mồ côi.</li>
  <li><strong>Diễn tập 1B (Sập SMTP 421 + lỗi vĩnh viễn 550 &amp; Runbook replay có kiểm soát):</strong> SMTP trả <code>421</code> làm <code>BK-DRILL-101</code> và <code>BK-DRILL-102</code> cạn lượt thử, còn <code>BK-DRILL-103</code> gặp <code>SMTP_550_USER_UNKNOWN</code> (<code>UnrecoverableError</code>). Cả 3 rơi vào <code>failed</code> và <code>lf103-drill-dlq</code> (ghi nhận <strong>MTTD</strong> ngay ở sự kiện <code>[ALERT: DLQ_NON_EMPTY]</code> đầu tiên). Khi SMTP sống lại, script Runbook đọc <code>const reason = fj.failedReason</code> <em>trước</em> khi gọi <code>await fj.retry()</code>, bỏ qua <code>SMTP_550</code>, chỉ chạy lại 2 ca lỗi tạm (đo <strong>MTTR</strong>), rồi cố tình bấm chạy lại nhầm thêm lần nữa cho <code>BK-DRILL-101</code> (<code>c-101-accidental-replay</code>) để chứng minh bảng <code>notification_log</code> chặn sạch gửi trùng (<code>guiTrung=0</code>).</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/job-10-3-van-hanh/03-dien-tap-1-giet-worker-va-bao-loi-dlq.mjs</span>
<span class="tok-comment">// Runbook Bước 2: PHẢI lưu failedReason TRƯỚC khi gọi fj.retry() vì retry() tự xoá nó về null</span>
const failedJobs = await qEmail.getFailed(0, 50);
for (const fj of failedJobs) {
  const reason = fj.failedReason || 'UNKNOWN';
  if (reason.startsWith('SMTP_550')) {
    quarantined++;
    console.log('  [RUNBOOK SKIP] ' + fj.id + ' ly do=' + reason + ' -&gt; giu cach ly, KHONG replay');
  } else {
    await fj.retry();
    replayed++;
    console.log('  [RUNBOOK REPLAY] ' + fj.id + ' ly do=' + reason + ' -&gt; dua lai hang cho');
  }
}</code></pre>

<div class="out">=== DIEN TAP 1A: SIGKILL WORKER-MEDIA GIUA JOB (STALLED + KEY R2 TAT DINH) ===
  Da ban SIGKILL worker-media-1 (pid=50088) | active=1
  [QueueEvents] phat hien job bi treo (stalled): jobId=media-BK-DRILL-90-v1 | MTTD=908ms
  Ket qua phuc hoi: state=completed | by=worker-media-2 | stalledEvents=1 | MTTD=908ms | MTTR=932ms
  Kiem kho R2 gia lap: so tep=1 (proof-BK-DRILL-90-thumb.webp) | noi dung="resized-final-by-standby:media-BK-DRILL-90-v1" -&gt; 0 tep mo coi

=== DIEN TAP 1B: BAO LOI SMTP 421 + 550 VA RUNBOOK REPLAY DLQ CO KIEM SOAT ===
  [ALERT: DLQ_NON_EMPTY] phat hien job dau tien roi DLQ (c-103, SMTP_550_USER_UNKNOWN) | MTTD=3ms
  Khi SMTP sap: failed=3 | dlqWaiting=3 | inboxSent=0
  [RUNBOOK REPLAY] c-102 ly do=SMTP_421_SERVICE_UNAVAILABLE -&gt; dua lai hang cho
  [RUNBOOK REPLAY] c-101 ly do=SMTP_421_SERVICE_UNAVAILABLE -&gt; dua lai hang cho
  [RUNBOOK SKIP] c-103 ly do=SMTP_550_USER_UNKNOWN -&gt; giu cach ly, KHONG replay
  Ket qua Runbook: replayed=2 | quarantined=1 | inboxSent=2 (BK-DRILL-102, BK-DRILL-101) | MTTD=3ms | MTTR=119ms | guiTrung=0</div>

<p><em>Đo trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6) — kết quả một lần chạy.</em> Hãy để ý một phát hiện rất tinh tế mà chính buổi diễn tập này giúp ta bắt ra: trong BullMQ <code>5.81.6</code>, khi bạn gọi <code>await fj.retry()</code>, đối tượng <code>fj</code> trên RAM lập tức đặt lại <code>fj.failedReason = null</code>! Nếu script Runbook in nhật ký <code>fj.failedReason</code> <em>sau</em> dòng <code>await fj.retry()</code>, log kiểm toán sẽ in toàn <code>null</code> thay vì lý do bạn quyết định replay. Luôn chụp <code>failedReason</code> vào biến riêng trước khi tác động lên job.</p>

<h3>5. Diễn tập sự cố 2 (Game Day): Ép Redis <code>noeviction</code> chạm trần OOM — chứng minh Outbox giữ sống luồng đặt phòng</h3>
<p>Đây là bài thử khắc nghiệt nhất, ghép trọn kiến thức Chương 6, 8, 9 và 10 vào một tình huống duy nhất. Giả sử ai đó quên đặt <code>removeOnComplete</code> trên một hàng đợi báo cáo lớn, và đúng 08:30 sáng giờ cao điểm đăng ký phòng lab, Redis chạm trần <code>maxmemory</code> dưới chính sách <code>noeviction</code>. Mọi lệnh <code>queue.add()</code> lúc này đều bị Redis từ chối thẳng mặt: <code>OOM command not allowed when used memory &gt; 'maxmemory'</code>.</p>
<p>Chuyện gì xảy ra với sinh viên đang bấm nút "Đặt phòng"? Nếu route Express gọi thẳng <code>queue.add()</code>, <strong>mọi lượt đặt phòng đều văng lỗi HTTP 500</strong> — một sự cố của hàng đợi thông báo kéo sập luôn nghiệp vụ cốt lõi! Nhờ kiến trúc <strong>Transactional Outbox</strong> bạn dựng ở <a href="/courses/background-jobs/learn?lessonSlug=job-10-2-xay-dung">Bài 10.2</a>:</p>
<ol>
  <li><code>POST /api/v1/bookings</code> chỉ ghi vào PostgreSQL/SQLite (<code>bookings</code> + <code>outbox_events</code>) và trả về <strong>HTTP 201 Created</strong> êm ru, không một lỗi 500 nào.</li>
  <li><code>outbox-relay</code> thử đẩy sang Redis, bắt gọn lỗi OOM, giữ nguyên 3 dòng ở trạng thái <code>PENDING</code> trong CSDL và bật cảnh báo độ trễ Outbox.</li>
  <li>Kỹ sư trực ca chạy Runbook dọn rác an toàn (<code>queue.clean(0, 500, 'completed')</code> + <code>queue.trimEvents(20)</code> — tuyệt đối không <code>FLUSHDB</code>!), kéo RAM Redis tụt xuống dưới ngưỡng an toàn.</li>
  <li>Ngay chu kỳ kế tiếp, <code>outbox-relay</code> tự xả bù toàn bộ 3 đơn đã đệm sang BullMQ và <code>worker-io</code> gửi đủ 3 email xác nhận: <strong>0 mất đơn, 0 gửi trùng</strong>.</li>
</ol>

<p><strong>Chi tiết cốt lõi — chỉ có Outbox là CHƯA đủ để đạt "0 gửi trùng":</strong> Transactional Outbox chỉ bảo vệ <em>chiều producer</em> (giúp <code>POST /api/v1/bookings</code> vẫn ghi DB thành công và giữ sự kiện lại khi Redis từ chối lệnh). Ở <em>chiều worker</em>, khi Redis chạm trần <code>noeviction</code>, mọi lệnh ghi của worker — kể cả gia hạn khoá và chuyển trạng thái <code>moveToCompleted</code>/<code>moveToFailed</code> — cũng bị Redis từ chối. Vì vậy một job <code>active</code> đang chạy dở lúc nổ OOM có thể rơi vào <code>stalled</code> và chạy lại lần hai khi Redis hồi phục (đúng bản chất <strong>at-least-once</strong>). Bất biến "0 gửi trùng" chỉ đúng khi bạn ghép Outbox (bảo vệ đầu vào) với khoá idempotent <code>dedup_key</code> trong bảng <code>notification_log</code> ở phía worker (bảo vệ đầu ra).</p>

<p><strong>Chạy thử thật — Demo 4 (Game Day Phần 2: Redis OOM + Outbox sống sót + Runbook xả bù):</strong> Chạy <code>node chay/job-10-3-van-hanh/04-dien-tap-2-redis-oom-va-outbox-cuu-ho.mjs</code> (Redis <code>18636</code> ép trần <code>--maxmemory 3584kb --maxmemory-policy noeviction</code> + <code>node:sqlite</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/job-10-3-van-hanh/04-dien-tap-2-redis-oom-va-outbox-cuu-ho.mjs</span>
<span class="tok-comment">// Bước 2: Trong lúc Redis đang OOM từ chối ghi, API đặt phòng vẫn ghi nguyên tử vào SQLite</span>
const b1 = createBookingWithOutbox('BK-OOM-201', 'an@fpt.edu.vn', 'LAB-A101');
const b2 = createBookingWithOutbox('BK-OOM-202', 'binh@fpt.edu.vn', 'LAB-A102');
const b3 = createBookingWithOutbox('BK-OOM-203', 'chi@fpt.edu.vn', 'LAB-A103');

<span class="tok-comment">// Bước 3: Runbook dọn rác lịch sử completed + cắt stream events (tuyệt đối không FLUSHDB)</span>
const cleanedCompleted = await qBloat.clean(0, 500, 'completed');
const cleanedWait = await qBloat.clean(0, 500, 'wait');
const trimmedEvents = await qBloat.trimEvents(20);
const relayAfterFix = await runOutboxRelayOnce();</code></pre>

<div class="out">=== BUOC 1: GAY TRAN RAM REDIS (NOEVICTION 3584 KB) BANG LICH SU COMPLETED KHONG DON ===
  Cham tran OOM sau 61 job | Redis RAM=3568.5 KB / 3584 KB
  Loi tu Redis: OOM command not allowed when used memory &gt; 'maxmemory'. script: 808626431266f2e834f108cac6b35ce556927132, on @user_script:507.

=== BUOC 2: TRONG LUC REDIS OOM, SINH VIEN VAN DAT 3 PHONG QUA OUTBOX ===
  API dat phong: BK-OOM-201(HTTP 201), BK-OOM-202(HTTP 201), BK-OOM-203(HTTP 201) -&gt; 0 loi 500!
  Outbox Relay chay thu luc OOM: pushed=0/3 | blocked="OOM command not allowed when used memory &gt; 'maxmemory'. script: 7bd0d7e618ce59960988976ec6d8488190bfa1bf, on @user_script:504."
  [ALERT: OUTBOX_RELAY_BLOCKED] Phat hien Redis OOM chan Relay | MTTD=1ms
  Kiem tra bang outbox_events: van giu nguyen 3 dong PENDING (0 su kien bi mat)

=== BUOC 3: OPERATOR CHAY RUNBOOK DON RAC + XA BU OUTBOX ===
  Runbook da don: completed=61, wait=0, trimEvents=179 | Redis RAM con 1835.4 KB / 3584 KB
  Outbox Relay xa bu: pushed=3/3 | outboxPendingConLai=0
  Email Worker (idempotent qua notification_log) da gui du: 3/3 (BK-OOM-201, BK-OOM-202, BK-OOM-203) | MTTD=1ms | MTTR=32ms -&gt; 0 mat don, 0 gui trung!</div>

<p><em>Đo trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6) — kết quả một lần chạy; số KB và số job chạm trần (<code>61</code>) sẽ xê dịch nhẹ theo bộ cấp phát bộ nhớ jemalloc, còn bất biến sống sót HTTP 201 và xả bù đủ 3/3 luôn giữ vững.</em> Đồng thời hãy chú ý một chi tiết thực chiến trong mã Demo 4: ta gắn <code>wBloat.on('error', () =&gt; {})</code> lên worker. Nếu quên bắt sự kiện <code>'error'</code> trên BullMQ <code>Worker</code> và <code>IORedis</code>, khi Redis nổ OOM hoặc mất mạng tạm thời, tiến trình Node sẽ phun hàng loạt vết lỗi chưa bắt (thậm chí tự sập).</p>

<p>Dưới đây là <strong>Bảng chấm điểm Game Day của LabFlow Notify</strong> mà bạn nên chạy thật và lưu vào kho mã nguồn (<code>docs/game-day-report.md</code>) trước buổi bảo vệ đồ án:</p>
<table>
  <thead>
    <tr>
      <th>Bài diễn tập</th>
      <th>Lỗi cố tình tiêm vào</th>
      <th>Kết quả phục hồi đo thật</th>
      <th>Bất biến kiểm chứng</th>
      <th>Đạt</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>0 — Cửa kiểm Deploy</strong></td>
      <td>Bản Compose sai (9 lỗi) + route trả <code>404</code></td>
      <td>Chặn trước deploy; job canary <code>29ms</code></td>
      <td><code>noeviction</code>, đủ 2 khoang worker, canary xanh</td>
      <td>ĐẠT</td>
    </tr>
    <tr>
      <td><strong>1A — Giết Worker</strong></td>
      <td>Bắn <code>SIGKILL</code> vào <code>worker-media-1</code> giữa lúc resize</td>
      <td><code>MTTD = 908ms</code> / <code>MTTR = 932ms</code> (lock demo rút ngắn)</td>
      <td><code>stalledEvents=1</code>, <code>completed=1</code>, <code>0</code> tệp R2 mồ côi</td>
      <td>ĐẠT</td>
    </tr>
    <tr>
      <td><strong>1B — Sập SMTP</strong></td>
      <td><code>SMTP 421</code> + lỗi vĩnh viễn <code>SMTP 550</code> + replay nhầm</td>
      <td><code>MTTD = 3ms</code> / <code>MTTR = 119ms</code>; replay 2/3, cách ly 1/3</td>
      <td><code>inboxSent=2</code>, <code>0</code> gửi trùng, <code>550</code> không bị replay</td>
      <td>ĐẠT</td>
    </tr>
    <tr>
      <td><strong>2 — Redis OOM</strong></td>
      <td>Ép Redis <code>3584 KB</code> <code>noeviction</code> đầy (<code>3568.5 KB</code>)</td>
      <td><code>MTTD = 1ms</code> / <code>MTTR = 32ms</code>; RAM tụt <code>3568.5 &rarr; 1835.4 KB</code></td>
      <td>3/3 HTTP <code>201</code> lúc OOM; xả bù 3/3 qua worker idempotent; <code>0</code> mất đơn</td>
      <td>ĐẠT</td>
    </tr>
  </tbody>
</table>

<h3>6. Tình huống "Nếu… thì sao?", bài học thật từ <code>cuongthai.com</code>, sự cố có nguồn &amp; góc kẻ xấu</h3>
<p>Hãy soát qua bốn tình huống "nếu… thì sao?" hay khiến người trực ca lúng túng lúc 2 giờ sáng:</p>
<ul>
  <li><strong>Nếu VPS đột ngột khởi động lại (mất điện hoặc cập nhật kernel)?</strong> Vì <code>redis-queue</code> bật <code>--appendonly yes --appendfsync everysec</code> gắn vào volume Docker (<code>redis_queue_data</code>), các job đang chờ và lịch nhắc sẽ sống sót sau khi máy bật lại (tối đa mất khoảng 1 giây ghi chưa kịp đẩy xuống đĩa, và mọi đơn chưa kịp relay vẫn nằm yên trong bảng <code>outbox_events</code> của PostgreSQL để đẩy lại). Nếu quên <code>--appendonly yes</code> hoặc quên volume, toàn bộ lịch nhắc bay sạch sau một cú reboot.</li>
  <li><strong>Nếu hai thành viên cùng bấm deploy một lúc?</strong> Hai tiến trình <code>docker compose up</code> đua nhau tạo lại container và chạy migration Prisma sẽ gây <code>Exited (137)</code> và để lại container mồ côi. Luôn ép mọi lượt deploy đi qua một script duy nhất có khoá tuần tự (hoặc khoá đồng thời trên CI), tuyệt đối không chạy migration song song.</li>
  <li><strong>Nếu RAM Redis đầy khít 100% tới mức ngay cả script Lua của <code>queue.clean()</code> cũng bị từ chối vì OOM?</strong> Trước tiên kiểm tra VPS còn đủ RAM hệ điều hành trống hay không (tránh nâng trần làm Linux OOM-killer giết Redis hoặc PostgreSQL), sau đó tạm nâng <code>CONFIG SET maxmemory</code> thêm một khoảng đệm nhỏ (ví dụ +64 MB), chạy <code>queue.clean()</code> và <code>queue.trimEvents()</code> của chính BullMQ để giải phóng đúng cấu trúc, rồi hạ <code>maxmemory</code> về mức cũ và vá code bổ sung <code>removeOnComplete</code>/<code>removeOnFail</code>. <strong>Tuyệt đối không</strong> tự tay chạy <code>DEL</code> hay <code>UNLINK</code> lên các khoá nội bộ của BullMQ (như hash chứa dữ liệu job): xoá hash trong khi ID job vẫn nằm trong zset <code>completed</code>/<code>failed</code> sẽ làm hỏng tính nhất quán dữ liệu và gây lỗi hoặc để rác về sau khi gọi <code>clean()</code>/<code>getJobs()</code> — nếu buộc phải xoá tay, chỉ được xoá các khoá <em>không thuộc BullMQ</em> (nếu dùng chung Redis). Đồng thời nhớ rằng các job <code>active</code> bị từ chối gia hạn khoá hoặc <code>moveToCompleted</code> trong lúc OOM có thể rơi vào <code>stalled</code> và chạy lại sau khi hạ RAM, nên an toàn không gửi trùng phụ thuộc vào khoá idempotent <code>notification_log</code> ở worker (Outbox chỉ bảo vệ chiều producer).</li>
  <li><strong>Nếu container <code>worker-media</code> chuyển sang trạng thái <code>unhealthy</code>?</strong> Nhớ bài học ở <a href="/courses/background-jobs/learn?lessonSlug=job-8-2-docker">Bài 8.2</a>: Docker Compose chỉ gắn nhãn <code>unhealthy</code> chứ <code>restart: unless-stopped</code> <strong>không</strong> tự khởi động lại container chừng nào tiến trình Node vẫn còn sống! Bạn cần vừa cảnh báo theo trạng thái health, vừa có cơ chế tự thoát (<code>process.exit(1)</code>) khi mất kết nối kéo dài không hồi phục để Compose tự dựng lại.</li>
</ul>

<div class="note-ct"><p><strong>Bài học vận hành thật từ <code>cuongthai.com</code> (chạy trên một VPS 6 GB RAM):</strong> Gần như mọi chốt chặn trong bài này đều được rút ra trực tiếp từ nhật ký sự cố thật của <code>cuongthai.com</code>:</p>
<ul>
  <li><strong>Build ngoài VPS + kỷ luật ổ đĩa (<code>18/08/2026</code>):</strong> Trước đây build Docker ngay trên VPS 6 GB RAM từng bị hệ điều hành giết vì hết RAM (<code>exit 137</code>) và cache build phình tới <code>7,6 GB</code> trên cùng đĩa chứa PostgreSQL; một lần deploy ngày <code>18/08/2026</code> chết giữa chừng vì <code>no space left on device</code> khi đĩa trống tụt còn <code>1,8 GB</code>. Giải pháp: build ảnh ở máy nhà (12 nhân / 31 GB RAM), đẩy lên registry, VPS chỉ kéo về và tráo — kèm job GitHub Actions cron dọn đĩa hằng tuần.</li>
  <li><strong>Kiểm trước khi đẩy + smoke-test chặn 404 sau deploy (<code>02/07/2026</code> &amp; <code>18/08/2026</code>):</strong> Ngày <code>02/07/2026</code>, một bản build cũ dựng dở không gắn route <code>/api/v1/gifs</code> lọt lên production trả <code>404</code>, dẫn tới cửa kiểm smoke-test bắt buộc sau deploy. Ngày <code>18/08/2026</code>, dựng nhầm Dockerfile nền Alpine/musl cho engine Prisma bản glibc khiến build xanh, đẩy xanh, tráo xanh rồi backend khởi động lại vô tận, <strong>API chết 502 khoảng bảy phút</strong> — bài học đắt giá: "build xanh không đồng nghĩa ảnh chạy được".</li>
  <li><strong>Deploy tuần tự một script + chốt cứng mã commit SHA (<code>03/07/2026</code>, <code>06/07/2026</code>, <code>23/09/2026</code>):</strong> Hai lượt deploy tự chạy khi push lên <code>main</code> đua nhau gây lỗi 500 (schema CSDL đi sau ảnh mới) và <code>Exited (137)</code> + container mồ côi, buộc phải bỏ auto-deploy-khi-push sang một script chạy tay trình tự cố định. Tới <code>23/09/2026</code>, script đẩy <code>HEAD</code> lúc đẩy thay vì đúng commit đã deploy làm lọt 26 commit chưa deploy lên GitHub — cách sửa: chốt cứng mã SHA ngay từ đầu script.</li>
  <li><strong>Hộp cát môi trường dev/test (<code>10/10/2026</code>):</strong> Chạy test/dev ở máy cá nhân bằng khoá thật để lại 98 tệp rác trên bucket R2 production và gửi email báo cáo thật gây hàng chục thư bị trả về tới địa chỉ giả — chính là lý do LabFlow Notify khoá Mailpit bằng <code>profiles: ["dev"]</code> và giữ chốt <code>assertSafeMailConfig()</code> từ <a href="/courses/background-jobs/learn?lessonSlug=job-10-2-xay-dung">Bài 10.2</a>.</li>
</ul></div>

<p><strong>Hai sự cố &amp; tài liệu chính thống quốc tế cần khắc cốt ghi tâm:</strong></p>
<ul>
  <li><strong>Sự cố cơ sở dữ liệu GitLab.com (31/01/2017, postmortem chính thức ngày 10/02/2017):</strong> Sau khi một quản trị viên xoá nhầm dữ liệu trên máy chính, đội ngũ mới phát hiện sao lưu <code>pg_dump</code> định kỳ đã hỏng âm thầm do lệch phiên bản và các email báo lỗi đã bị từ chối bởi DMARC. <strong>Bài học cho LabFlow Notify:</strong> Một bản sao lưu chưa từng thử khôi phục, một kênh cảnh báo chưa từng thử reo, hay một Runbook chưa từng diễn tập đều coi như không tồn tại. Các buổi Game Day (như Demo 3 &amp; 4) là cách kiểm chứng trước khi sự cố thật ập tới.</li>
  <li><strong>Stripe Engineering về Idempotency (2017):</strong> Bài blog chính thức của Stripe lý giải vì sao thử lại mạng và chạy lại thủ công là điều chắc chắn xảy ra trong hệ phân tán, và khoá idempotency mới là thứ biến việc phục hồi thành thao tác an toàn. <strong>Bài học cho LabFlow Notify:</strong> Runbook ở Demo 3 có thể yên tâm replay các job lỗi — thậm chí chịu được cả việc người vận hành bấm replay nhầm <code>BK-DRILL-101</code> hai lần — hoàn toàn nhờ lớp <code>notification_log</code> chống trùng.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy (Góc nhìn kẻ xấu &amp; sai sót nội bộ) — Hở các cổng vận hành (<code>/metrics</code>, Bull Board, cổng Redis <code>6379</code>) và tấn công làm ngập cảnh báo (Alert-Flooding DoS).</strong> Kẻ xấu thường xuyên quét dải IP VPS tìm cổng <code>6379</code> mở công khai (để xoá hàng đợi, tiêm job độc, hoặc leo thang chiếm máy) và các trang <code>/metrics</code> hay <code>/admin/queues</code> không khoá quyền (làm lộ sản lượng, dữ liệu job, hoặc cho người ngoài bấm replay hàng loạt gây khuếch đại tải lên Redis và SMTP). Ngay cả khi không chiếm được quyền admin, kẻ xấu gửi hàng nghìn ảnh lỗi hoặc tài khoản rác vẫn có thể làm ngập kênh Slack/Telegram cảnh báo khiến báo động OOM thật bị chìm nghỉm. <strong>Bốn lớp phòng thủ:</strong> (1) khoá Redis hoàn toàn trong mạng nội bộ Compose có <code>--requirepass</code>; (2) đặt Bull Board và <code>/ops/*</code> sau VPN/Cloudflare Access + tách quyền <code>OPS_READONLY</code> vs <code>OPS_ADMIN</code> kèm audit log; (3) tuyệt đối không mở <code>/metrics</code> qua Nginx công khai; (4) dùng cảnh báo cửa sổ duy trì có thời gian nghỉ (cooldown) và chặn dữ liệu rác ngay ở cửa API trước khi vào Redis.</p></div>

<h3>7. 🏢 Ở công ty làm thế nào</h3>
<p>Khi đi thực tập OJT (như tại FPT Software) hay làm backend chính thức ở công ty sản phẩm, đội ngũ hiếm khi khen một đoạn code retry phức tạp nếu 3 giờ sáng không ai biết cách cứu nó. Các nhóm vận hành bài bản luôn giữ năm thói quen:</p>
<ol>
  <li><strong>Một lệnh deploy lặp lại được + smoke-test tự động:</strong> Mọi bản phát hành đi qua một kịch bản cố định ghim đúng commit SHA: kiểm cấu hình trước deploy &rarr; migration CSDL &rarr; kéo ảnh &rarr; tráo container êm &rarr; smoke-test tự động (kiểm route HTTP + chạy job canary). Xem thêm <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-2-registry-build-o-may-khac">Deploy VPS 13.2</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-4-khong-rot-request-voi-container">Deploy VPS 13.4</a>.</li>
  <li><strong>Mỗi cảnh báo gắn sẵn đường dẫn Runbook:</strong> Một tin nhắn báo động không bao giờ chỉ viết cụt lủn <code>"Queue high!"</code>. Nó kèm tên hàng đợi, giá trị hiện tại, link biểu đồ và đúng 3 bước xử lý đầu tiên (1. Kiểm trạng thái chỉ-đọc &rarr; 2. Xác định nguyên nhân gốc &rarr; 3. Chạy lệnh giảm nhẹ đã duyệt).</li>
  <li><strong>Mặc định chỉ-đọc (read-only) trên bảng điều khiển vận hành:</strong> Mọi lập trình viên có quyền <code>OPS_READONLY</code> xem Bull Board / <code>/ops/queues/summary</code> để điều tra lỗi; mọi thao tác thay đổi trạng thái (<code>retry</code>, <code>clean</code>, <code>pause</code>) yêu cầu quyền <code>OPS_ADMIN</code> và ghi vết kiểm toán (ai bấm, lúc nào, job nào, lý do).</li>
  <li><strong>Diễn tập Game Day định kỳ theo quý:</strong> Đội ngũ dành 1 giờ trên môi trường staging để cố tình giết worker, làm chậm API bên thứ ba và ép đầy bộ nhớ Redis — chỗ nào trong Runbook lỗi thời thì sửa ngay trong ngày.</li>
  <li><strong>Soát tính sẵn sàng vận hành ngay trong PR review:</strong> Trước khi gộp một hàng đợi hay worker mới, người duyệt kiểm 5 ô: (a) đã đặt trần <code>removeOnComplete</code>/<code>removeOnFail</code> chưa? (b) <code>stop_grace_period</code> đã lớn hơn thời lượng job lâu nhất chưa? (c) đã đăng ký vào bộ thu thập <code>/metrics</code> và <code>/health/queues</code> chưa? (d) job chạy lại 2 lần có an toàn không? (e) nếu rollback về ảnh cũ có vỡ schema payload không?</li>
</ol>

<p>Dưới đây là bảng lệnh rút gọn vận hành Docker Compose trên VPS <em>(lệnh CLI minh hoạ — không chạy trong bài vì máy soạn không có Docker)</em>:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Deploy đúng mã commit SHA, kéo ảnh dựng sẵn (truyền --env-file nếu REDIS_PASSWORD nằm trong .env.production)</span>
IMAGE_TAG=7c91a4e docker compose --env-file .env.production pull
IMAGE_TAG=7c91a4e docker compose --env-file .env.production up -d --remove-orphans

<span class="tok-comment"># 2. Mở rộng ngang worker I/O lúc cao điểm đăng ký (không đụng API/Redis)</span>
IMAGE_TAG=7c91a4e docker compose --env-file .env.production up -d --scale worker-io=3 --no-recreate worker-io

<span class="tok-comment"># 3. Kiểm sức khoẻ, mức RAM và log trực tiếp (luôn chỉ-đọc trước!)</span>
docker compose ps
docker stats --no-stream
docker compose logs -f --tail=100 worker-io worker-media outbox-relay

<span class="tok-comment"># 4. Tiêm lỗi SIGKILL có kiểm soát trong buổi Game Day trên staging</span>
docker compose kill -s SIGKILL worker-media</code></pre>

<h3>8. 🎯 Phỏng vấn viên sẽ hỏi</h3>
<p>Các câu hỏi vận hành giúp nhà tuyển dụng phân biệt rất nhanh giữa sinh viên chỉ quen gõ <code>npm run dev</code> với kỹ sư sẵn sàng ôm hệ thống chạy thật. Hãy tập trả lời gọn, chắc bốn câu theo từng cấp độ sau:</p>

<ol>
  <li><strong>Cấp Intern / OJT:</strong> <em>"Tệp Docker Compose của em chạy <code>api</code>, <code>worker</code> và <code>redis</code> trên cùng một VPS. Trước khi đưa BullMQ lên production, em sẽ kiểm ba cấu hình nào đầu tiên?"</em>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> Thứ nhất, kiểm Redis chạy <code>--maxmemory-policy noeviction</code> kèm <code>--appendonly yes</code> có volume bền vững và không phơi cổng <code>6379</code> ra ngoài. Thứ hai, kiểm container worker dùng <code>CMD ["node", ...]</code> dạng mảng, có <code>init: true</code> và <code>stop_grace_period</code> dài hơn thời lượng job lâu nhất để lúc deploy chạy <code>worker.close()</code> êm thay vì bị <code>SIGKILL</code>. Thứ ba, kiểm mọi hàng đợi đều có trần <code>removeOnComplete</code>/<code>removeOnFail</code> và có cửa kiểm <code>/health/queues</code> + job canary.</li>
      <li><strong>Câu hỏi đào sâu "Vì sao?":</strong> <em>"Vì sao mặc định <code>10s</code> của Docker lại nguy hiểm với worker resize ảnh?"</em> Vì một job resize chạy 25 giây sẽ bị <code>SIGKILL</code> chặt ngang ở giây thứ 10, nằm kẹt ở trạng thái <code>active</code> suốt khoảng <code>lockDuration + stalledInterval</code> rồi bị chạy lại lần hai (tốn CPU, dễ sinh tệp mồ côi hoặc chạy trùng tác động ngoài).</li>
      <li><strong>Lỗi trả lời hay gặp:</strong> Chỉ trả lời "đặt <code>restart: always</code>" mà bỏ quên <code>noeviction</code>, tắt êm và lỗi hở cổng Redis <code>6379</code>.</li>
    </ul>
  </li>
  <li><strong>Cấp Junior (1–2 năm):</strong> <em>"BullMQ báo <code>waiting = 0</code> và <code>failed = 0</code> trên mọi hàng đợi, nhưng sinh viên phản ánh 20 phút rồi không ai nhận được email xác nhận đặt phòng. Bạn điều tra theo thứ tự nào?"</em>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> Kiểm đầu nguồn trước Redis — cụ thể là truy vấn bảng <code>outbox_events</code> (đếm <code>PENDING</code> và tuổi dòng cũ nhất) cùng log của <code>outbox-relay</code>, vì khi relay chết thì BullMQ trống trơn còn đơn đặt phòng ùn ứ trong Postgres. Song song, kiểm bảng <code>notification_log</code> xem job email có thực sự chạy xong không (nếu xong mà khách không nhận được thì lỗi nằm ở hạ nguồn giao nhận SMTP, bộ lọc thư rác hoặc bounce) và kiểm xem hàng đợi có bị <code>pause()</code> nhầm không.</li>
      <li><strong>Câu hỏi đào sâu "Vì sao?":</strong> <em>"Vì sao không nên đẩy tin nhắn cảnh báo <code>outbox_pending &gt; 50</code> qua chính hàng đợi email BullMQ?"</em> Vì khi Redis hoặc relay đang hỏng, chính lá thư cảnh báo cũng kẹt lại và không bao giờ tới tay người trực — cảnh báo phải đi đường ngoài băng độc lập.</li>
      <li><strong>Lỗi trả lời hay gặp:</strong> Thấy <code>waiting = 0</code> tưởng hệ thống khoẻ, hoặc vội vàng khởi động lại container trước khi đọc bảng <code>outbox_events</code> và log.</li>
    </ul>
  </li>
  <li><strong>Cấp Mid (2–3 năm):</strong> <em>"Cổng SMTP sập 15 phút làm 300 job rơi vào <code>failed</code> và DLQ. Bạn mô tả quy trình Runbook chạy lại an toàn cho 300 job đó."</em>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> Bước 1, gửi thử 1 thư canary xác nhận SMTP đã thực sự hồi phục trước khi đụng vào đống lỗi. Bước 2, duyệt danh sách lỗi, đọc và lưu <code>failedReason</code> <em>trước</em> khi gọi <code>retry()</code>, lọc giữ lại các lỗi vĩnh viễn như <code>SMTP 550</code> (sai địa chỉ) trong khu cách ly để không replay. Bước 3, chắc chắn worker idempotent (có khoá duy nhất trong <code>notification_log</code>) để lỡ replay trùng cũng không gửi spam. Bước 4, xả replay theo từng lô nhỏ có kiểm soát tốc độ để không tạo hiệu ứng đàn trâu (thundering herd) kích hoạt <code>429</code> ngược lại.</li>
      <li><strong>Câu hỏi đào sâu "Vì sao?":</strong> <em>"Sao không bấm luôn nút 'Retry All' trong Bull Board cho nhanh?"</em> Vì bấm tất sẽ gửi lại cả các địa chỉ <code>550</code> sai (làm tụt uy tín tên miền gửi mail do bounce lặp) và dồn 300 job cùng một giây rất dễ đụng trần tốc độ <code>429</code> rồi hỏng lại từ đầu.</li>
      <li><strong>Lỗi trả lời hay gặp:</strong> Gọi <code>queue.retryJobs()</code> đại trà mà không lọc lỗi vĩnh viễn và không kiểm soát tốc độ xả.</li>
    </ul>
  </li>
  <li><strong>Cấp Senior (3+ năm):</strong> <em>"Làm sao bạn chứng minh trước ngày ra mắt rằng nếu Redis bị OOM thì hệ thống vẫn không mất đơn đặt phòng hay hỏng giao dịch?"</em>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> Kết hợp kiến trúc đúng với một buổi diễn tập Game Day có biên bản số liệu. Về kiến trúc, tách ghi nghiệp vụ khỏi Redis bằng Transactional Outbox trên PostgreSQL (nên API đặt phòng vẫn trả <code>201</code> khi Redis từ chối lệnh vì OOM) và đặt <code>noeviction</code> để Redis báo lỗi rõ ràng thay vì âm thầm đuổi khoá/job. Sau đó chạy diễn tập trên staging (như Demo 4): ép đầy <code>maxmemory</code> Redis, gửi đơn đặt phòng thật chứng minh HTTP vẫn trả <code>201</code> và <code>outbox_events</code> giữ nguyên <code>PENDING</code>, chạy Runbook <code>clean()</code> + <code>trimEvents()</code> hạ RAM, rồi xác nhận 100% đơn được xả bù không mất, không trùng.</li>
      <li><strong>Câu hỏi đào sâu "Vì sao?":</strong> <em>"Nếu Redis sập suốt 2 tiếng thì bảng <code>outbox_events</code> tích tụ sẽ gây rủi ro gì lúc hồi phục?"</em> Bảng phình làm chậm truy vấn nếu thiếu index <code>(status, created_at)</code>, và khi Redis sống lại Relay xả quá nhanh sẽ gây sốc tải — nên Relay phải quét theo lô giới hạn kèm cơ chế giảm áp (backpressure) theo độ sâu hàng đợi.</li>
      <li><strong>Lỗi trả lời hay gặp:</strong> Trả lời cảm tính "RAM Redis còn dư nhiều lắm nên không OOM được đâu" thay vì thiết kế chịu lỗi và diễn tập quy trình cứu hộ.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Chạy đủ bốn kịch bản vận hành thật</strong> từ thư mục gốc (máy cài Node 22+ và <code>redis-server</code>):
      <code>node chay/job-10-3-van-hanh/01-kiem-dinh-compose-va-smoke-test.mjs</code>,
      <code>node chay/job-10-3-van-hanh/02-bang-dieu-khien-giam-sat-labflow.mjs</code>,
      <code>node chay/job-10-3-van-hanh/03-dien-tap-1-giet-worker-va-bao-loi-dlq.mjs</code> và
      <code>node chay/job-10-3-van-hanh/04-dien-tap-2-redis-oom-va-outbox-cuu-ho.mjs</code>.</li>
    <li><strong>Mở rộng bộ kiểm định tĩnh Compose (<code>01-kiem-dinh-compose-va-smoke-test.mjs</code>):</strong> Thêm một luật kiểm mới trong hàm <code>auditComposeConfig(spec)</code> bắt buộc cả <code>worker-io</code> lẫn <code>worker-media</code> phải khai báo <code>mem_limit</code> (ví dụ báo lỗi nếu thiếu trần RAM), giữ <code>badCompose</code> thiếu trường này và bổ sung vào <code>hardenedCompose</code>, rồi chạy lại xác nhận số vi phạm của bản lỗi tăng từ <code>9</code> lên <code>11</code> trong khi bản chuẩn vẫn đạt <code>0</code> vi phạm.</li>
    <li><strong>Bổ sung cảnh báo độ trễ Outbox cho bộ thu thập giám sát (<code>02-bang-dieu-khien-giam-sat-labflow.mjs</code>):</strong> Ở phần in báo cáo tóm tắt, in thêm nhãn <code>[ALERT: OUTBOX_LAG]</code> khi <code>snap.outboxOldestAgeMs &gt; 100</code>, đồng thời xuất thêm dòng chỉ số Prometheus <code>labflow_outbox_oldest_age_ms</code> trong route <code>/metrics</code>. Chạy lại để thấy cả cảnh báo lẫn dòng metric mới.</li>
    <li><strong>Tự lập báo cáo diễn tập của riêng bạn (<code>docs/game-day-report.md</code>):</strong> Điền đầy đủ bảng 4 dòng từ Mục 5 bằng đúng số đo chạy trên máy bạn (thời gian canary, <code>MTTD</code>/<code>MTTR</code> của các bài diễn tập <code>SIGKILL</code>, SMTP/DLQ và Redis OOM, cùng RAM Redis trước/sau khi dọn OOM) và ghi rõ ít nhất 1 hạng mục cải tiến (action item) bạn rút ra.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả bốn script thoát mã <code>0</code> sạch sẽ, bản sửa của <code>01-kiem-dinh-compose-va-smoke-test.mjs</code> bắt được thiếu <code>mem_limit</code>, <code>02-bang-dieu-khien-giam-sat-labflow.mjs</code> in ra <code>[ALERT: OUTBOX_LAG]</code> + <code>labflow_outbox_oldest_age_ms</code>, và tệp <code>docs/game-day-report.md</code> ghi đủ số đo MTTD/MTTR thật trên máy bạn kèm xác nhận 0 mất đơn / 0 gửi trùng.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Game Day (Ngày diễn tập sự cố)</span><span class="v">Buổi giả lập lỗi có chủ đích và kiểm soát (giết worker, làm đầy Redis) để kiểm chứng giám sát, runbook và độ an toàn dữ liệu trước khi sự cố thật xảy ra.</span></div>
  <div class="kv"><span class="k">MTTD / MTTR (Thời gian phát hiện / khôi phục trung bình)</span><span class="v">Hai thước đo cốt lõi của năng lực vận hành: hệ thống mất bao lâu để phát hiện lỗi (MTTD) và mất bao lâu để hồi phục hoàn toàn (MTTR).</span></div>
  <div class="kv"><span class="k">Smoke-test (Kiểm thử khói sau deploy)</span><span class="v">Bộ kiểm tự động nhanh ngay sau khi tráo container (gọi <code>/health/queues</code>, chặn route 404, chạy job canary) nhằm phát hiện bản dựng lỗi tức thì.</span></div>
  <div class="kv"><span class="k">Canary job (Job chim hoàng yến)</span><span class="v">Một job thử nghiệm siêu nhẹ được đẩy thật qua hàng đợi sau deploy để xác nhận Redis, mật khẩu, định tuyến và worker đều hoạt động thông suốt.</span></div>
  <div class="kv"><span class="k">Compose Profile (Hồ sơ bật tắt dịch vụ Compose)</span><span class="v">Nhãn trong Docker Compose (như <code>profiles: ["dev"]</code>) giúp khoá các công cụ cục bộ như Mailpit để mặc định không chạy trên production.</span></div>
  <div class="kv"><span class="k">Runbook (Sổ tay ứng cứu sự cố)</span><span class="v">Quy trình từng bước gắn sẵn vào cảnh báo, chỉ rõ cần đọc gì trước và xử lý thế nào cho an toàn thay vì đoán mò lúc đang hoảng.</span></div>
  <div class="kv"><span class="k">Out-of-band alerting (Cảnh báo ngoài băng)</span><span class="v">Gửi thông báo sự cố qua một kênh độc lập với hàng đợi đang giám sát để sự cố Redis hoặc worker không tự bịt miệng chuông báo động của chính nó.</span></div>
  <div class="kv"><span class="k">Selective DLQ replay (Chạy lại thư chết có chọn lọc)</span><span class="v">Chỉ đưa lại hàng chờ các job gặp lỗi tạm (như <code>SMTP 421</code>) sau khi dịch vụ đối tác hồi phục, đồng thời giữ cách ly lỗi vĩnh viễn (như <code>SMTP 550</code>).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Đóng gói <strong>LabFlow Notify</strong> thành các khoang Compose kín nước: ghim ảnh theo mã commit SHA, tách riêng <code>worker-io</code> (<code>stop_grace_period: 30s</code>) và <code>worker-media</code> (<code>90s</code>), bật <code>init: true</code>, giữ <code>redis-queue</code> nội bộ không mở cổng (<code>noeviction</code> + <code>appendonly yes</code>) và khoá <code>mailpit</code> trong <code>profiles: ["dev"]</code>.</li>
  <li>Chắn hai lớp cho mỗi lần deploy: bộ kiểm định tĩnh Compose trước deploy kết hợp smoke-test trực tiếp sau deploy kiểm <code>/health/queues</code>, chặn <code>404</code> và chạy một job <code>smoke.canary</code> thật qua BullMQ.</li>
  <li>Giám sát <em>toàn tuyến</em> trên một bảng chung — các hàng đợi BullMQ (<code>exportPrometheusMetrics</code>, <code>oldestWait</code>, <code>workersConnected</code>), độ trễ bảng <code>outbox_events</code> trong CSDL và tỉ lệ RAM Redis — đặt sau lớp phân quyền RBAC và không báo giả <code>NO_WORKERS</code> cho <code>lf-dead-letter</code>.</li>
  <li>Diễn tập Game Day trước khi mở tải thật: chứng minh <code>SIGKILL</code> phục hồi không sinh tệp rác R2, replay DLQ chọn lọc bỏ qua <code>SMTP_550</code> và 0 gửi trùng, và Transactional Outbox giữ API đặt phòng trả HTTP <code>201</code> êm ru ngay cả khi Redis chạm trần OOM.</li>
  <li>Mọi phát hiện khi diễn tập (như <code>job.retry()</code> tự xoá <code>failedReason</code> trên RAM hay thiếu <code>worker.on('error')</code>) đều phải chuyển ngay thành bản vá code và cập nhật vào Runbook.</li>
  <li>Kế tiếp, ở <a href="/courses/background-jobs/learn?lessonSlug=job-10-4-tong-ket">Bài 10.4 — Tổng kết và câu chuyện phỏng vấn</a>, bạn sẽ rà lại danh sách kiểm toàn khoá và biến LabFlow Notify thành một câu chuyện dự án sắc bén có số liệu thật cho buổi phỏng vấn backend.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ (docs.bullmq.io)</span><span class="lc-sub">Hướng dẫn đưa BullMQ lên production, tắt êm, metrics, xử lý stalled job và cấu hình lưu trữ Redis.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn BullMQ trên GitHub (taskforcesh/bullmq)</span><span class="lc-sub">Đọc thẳng phần cài đặt <code>exportPrometheusMetrics</code>, <code>job.retry()</code> và các script Lua dọn dẹp của BullMQ 5.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis (redis.io/docs)</span><span class="lc-sub">Tài liệu chuẩn về bền vững AOF (<code>appendonly yes</code>), chính sách <code>maxmemory-policy noeviction</code> và lệnh chẩn đoán <code>INFO memory</code>.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Báo cáo hậu kiểm sự cố CSDL GitLab.com (31/01/2017)</span><span class="lc-sub">Bằng chứng thực tế vì sao quy trình sao lưu và kênh cảnh báo không được diễn tập thử sẽ hỏng âm thầm tới tận lúc gặp nạn.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Thiết kế API bền vững với Idempotency (2017)</span><span class="lc-sub">Bài viết kinh điển giải thích vì sao khoá idempotency là điều kiện tiên quyết để thử lại tự động và replay sự cố luôn an toàn.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.4 — Review and interview story|||10.4 — Tổng kết và câu chuyện phỏng vấn",
      slug: "job-10-4-tong-ket",
      type: "LESSON",
      isFreePreview: true,
      description: "Tổng kết checklist kiểm định tự động 10 chương, đóng gói bằng chứng đo thật cho CV/README, luyện kể dự án LabFlow Notify 90 giây và tự chấm rubric 100 điểm sẵn sàng bảo vệ và phỏng vấn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.4 · Course Capstone Wrap-up</span>
<h2>Verify the full 10-chapter checklist and turn LabFlow Notify into an interview-ready story</h2>
<p class="lead">You have spent ten chapters turning a fragile synchronous request into a resilient, observable background-job architecture on BullMQ and Redis. This final lesson pulls every chapter into one executable readiness checklist, shows how to prove your <strong>LabFlow Notify</strong> capstone with honest local measurements, and prepares you to tell a crisp, defensible project story on your CV, GitHub README, capstone defense, and backend internship interview.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-12-4-tong-ket">API Design 12.8 — Review, documentation, and interview story</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-1-2-du-an-cv">Interview Prep 1.2 — Writing projects on your CV</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">Interview Prep 2.2 — STAR stories from your project</a>, and <a href="/courses/interview-prep/learn?lessonSlug=pv-8-2-du-an">Interview Prep 8.2 — Explaining your project in English</a>: general CV bullet structure, behavioral STAR framing, and general English presentation templates.</p></div>
<p>Within this course, <a href="/courses/background-jobs/learn?lessonSlug=job-9-4-phong-van">Lesson 9.4</a> already drilled 13 standalone technical queue interview questions and whiteboard capacity math. Here we do not repeat general theory: we focus 100% on <strong>closing out all 10 chapters as one working system</strong> and defending <strong>your own LabFlow Notify capstone</strong> (or whichever of the four variants you picked in <a href="/courses/background-jobs/learn?lessonSlug=job-0-8-bat-dau-tai-day">Lesson 0.8</a>) with runnable proof.</p>

<h3>1. Ten chapters in one system — the pilot's checkride and flight logbook</h3>
<p>Think of finishing this course like a commercial pilot completing a <strong>final checkride</strong> and presenting a <strong>flight logbook</strong> to an airline:</p>
<ul>
  <li><strong>Individual maneuvers (Chapters 0–9):</strong> You practiced takeoffs (Producer &amp; Worker), bad weather (Retries, Backoff &amp; Dead-Letter), engine failure mid-flight (Stalled Jobs &amp; Transactional Outbox), air traffic control (Rate Limits &amp; Flows), and instrument flying (Monitoring &amp; Correlation IDs).</li>
  <li><strong>The Master Checkride (Section 2 below):</strong> No aviation authority signs a license because you memorized a textbook. You walk through a <strong>Master Pre-Flight Checklist</strong> end to end and verify every switch actually responds — in our case, an automated script against a real Redis + BullMQ + SQLite stack.</li>
  <li><strong>The Flight Logbook (Sections 3–5 below):</strong> When an airline interviews you, they do not ask you to recite chapter titles. They open your logbook to see which aircraft you flew (LabFlow Notify's 4+1 queue topology), which emergencies you actually drilled (<code>SIGKILL</code>, SMTP <code>421/550</code>, Redis <code>OOM</code> in <a href="/courses/background-jobs/learn?lessonSlug=job-10-3-van-hanh">Lesson 10.3</a>), and what tradeoffs you consciously accepted.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Ingress &amp; Outbox (Ch0, Ch6)</span><span class="lz-v">Express HTTP API commits <code>bookings</code> + <code>outbox_events</code> in one SQL transaction and returns fast (avoiding proxy timeouts). Outbox Relay bridges DB to Redis with zero dual-write gaps.</span></div>
  <div class="lz-layer"><span class="lz-k">Queue Topology (Ch1, Ch5, Ch10.1)</span><span class="lz-v">Four active queues + DLQ: <code>lf-email-tx</code> (<code>priority</code> + <code>limiter</code>), <code>lf-reminders</code> (<code>delay</code> + cancel on reschedule), <code>lf-media-cpu</code> (bulkhead <code>concurrency: 1</code>), <code>lf-reports-batch</code> (<code>upsertJobScheduler</code>), and <code>lf-dead-letter</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Failure &amp; Idempotency (Ch2, Ch3)</span><span class="lz-v">Transient errors retry with backoff; permanent errors fail fast via <code>UnrecoverableError</code> &rarr; DLQ; <code>notification_log</code> <code>UNIQUE</code> key guarantees at-most-once user side effects under at-least-once delivery.</span></div>
  <div class="lz-layer"><span class="lz-k">Ops &amp; Safety (Ch4, Ch7, Ch8)</span><span class="lz-v">Redis <code>maxmemory-policy noeviction</code> + AOF, <code>maxRetriesPerRequest: null</code>, Docker Compose bulkhead containers, graceful <code>worker.close()</code>, payload versioning (<code>v: 1</code> &rarr; <code>v: 2</code>), and broker-selection tradeoffs.</span></div>
  <div class="lz-layer"><span class="lz-k">Proof &amp; Story (Ch9, Ch10.3–10.4)</span><span class="lz-v"><code>correlationId</code> across every hop, Prometheus/health probes, Game Day MTTD/MTTR evidence, executable 8-gate audit, and a 90-second project pitch.</span></div>
</div>

<p>Before running any code, scan this <strong>10-Chapter Master Checklist</strong>. Every row maps a chapter to the exact production invariant it owns and the lesson to revisit if any detail feels fuzzy:</p>

<table>
  <thead>
    <tr>
      <th>Chapter</th>
      <th>Core invariant you must prove</th>
      <th>BullMQ 5 / DB rule to lock down</th>
      <th>Classic failure if skipped</th>
      <th>Revisit if unsure</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Ch 0</strong></td>
      <td>Slow I/O &amp; CPU work never blocks HTTP requests</td>
      <td>Return <code>201/202</code> fast; push work to Redis-backed queue</td>
      <td>Cloudflare 524 (~100–125s) or user double-clicks submit</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-0-1-mo-hinh">0.1</a> · <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">0.2</a></td>
    </tr>
    <tr>
      <td><strong>Ch 1</strong></td>
      <td>Small payloads, bounded Redis history, clean shutdown</td>
      <td>Send IDs + <code>v: 1</code>; set <code>removeOnComplete</code>/<code>Fail</code> count/age</td>
      <td>Redis fills up with completed hashes or stale payload snapshots</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">1.1</a> · <a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">1.3</a></td>
    </tr>
    <tr>
      <td><strong>Ch 2</strong></td>
      <td>Transient errors recover; poison pills stop on attempt 1</td>
      <td><code>attempts</code> + backoff + <code>UnrecoverableError</code> + DLQ + <code>AbortSignal</code></td>
      <td>Invalid email/corrupt image burns retries and clogs workers</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">2.1</a> · <a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">2.3</a></td>
    </tr>
    <tr>
      <td><strong>Ch 3</strong></td>
      <td>Duplicate execution never causes duplicate side effects</td>
      <td>2 layers: BullMQ <code>jobId</code>/<code>deduplication</code> + DB <code>UNIQUE</code> table</td>
      <td>Student gets 2 confirmation emails or double charge after stall</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">3.2</a> · <a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">3.3</a></td>
    </tr>
    <tr>
      <td><strong>Ch 4</strong></td>
      <td>Upserting the same <code>schedulerId</code> across N booting instances leaves 1 scheduler; stale reminders cancel</td>
      <td><code>upsertJobScheduler</code> with <code>tz</code>; <code>job.remove()</code> + DB version check</td>
      <td>3 pods duplicate legacy cron jobs; user reminded for old slot</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-4-2-lap-lich">4.2</a> · <a href="/courses/background-jobs/learn?lessonSlug=job-4-3-nhac-lich">4.3</a></td>
    </tr>
    <tr>
      <td><strong>Ch 5</strong></td>
      <td>Third-party limits respected; heavy tasks never starve OTPs</td>
      <td>Worker <code>limiter</code> + <code>defaultJobOptions.priority</code> + separate queues</td>
      <td>SMTP 429 bans your account; image batch stalls login OTP</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">5.2</a> · <a href="/courses/background-jobs/learn?lessonSlug=job-5-3-uu-tien">5.3</a></td>
    </tr>
    <tr>
      <td><strong>Ch 6</strong></td>
      <td>DB commit and queue enqueue never diverge</td>
      <td>Transactional Outbox in same DB tx + Relay + rollback test</td>
      <td>Booking saved in Postgres, Redis blips &rarr; confirmation lost forever</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-6-1-dual-write">6.1</a> · <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">6.2</a></td>
    </tr>
    <tr>
      <td><strong>Ch 7</strong></td>
      <td>Broker choice matches scale, team, and ops budget</td>
      <td>Defend BullMQ vs RabbitMQ/SQS/Kafka by concrete constraints</td>
      <td>Deploying Kafka on a 6 GB VPS for 1,000 bookings/day</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">7.4</a></td>
    </tr>
    <tr>
      <td><strong>Ch 8</strong></td>
      <td>Redis never evicts queue keys; deploys drop zero jobs</td>
      <td><code>noeviction</code>, <code>maxRetriesPerRequest: null</code>, <code>stop_grace_period</code>, schema <code>v</code></td>
      <td>Silent key eviction corrupts Lua scripts; rolling deploy crashes</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">8.3</a> · <a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">8.4</a></td>
    </tr>
    <tr>
      <td><strong>Ch 9–10</strong></td>
      <td>Every request is traceable; incidents drilled before launch</td>
      <td><code>correlationId</code> in logs, RBAC ops endpoint, Game Day report</td>
      <td>"Works on my laptop" collapses on first real Redis OOM or SMTP outage</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">9.2</a> · <a href="/courses/background-jobs/learn?lessonSlug=job-10-3-van-hanh">10.3</a></td>
    </tr>
  </tbody>
</table>

<h3>2. Executable 10-chapter checklist — proving 8 live gates on BullMQ 5</h3>
<p>A checklist in a Google Doc gives false confidence because code drifts. Turn the table above into an <strong>executable audit script</strong> that runs against a real Redis instance and SQLite/PostgreSQL database. <strong>Demo 1</strong> is split into two clear parts: <strong>Part 1 (<code>auditStaticConfig</code>) is an illustrative config-linter pattern</strong> showing how to write a fast pre-flight checker (do <em>not</em> treat hardcoded mock objects as proof — in your real project you must feed live values from <code>queue.defaultJobOptions</code>, <code>CONFIG GET maxmemory-policy</code>, and your DB schema into it). <strong>Part 2</strong> is the actual runtime proof: <strong>8 live gates</strong> executed against real Redis, BullMQ 5, and SQLite spanning Chapters 1 through 10.</p>
<p><em>(Note: on Node 22.13+ / 23.4+, <code>node:sqlite</code> works with no flags; all measurements below come from one real run on the authoring machine: macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — millisecond timings will vary slightly on your laptop.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-10-4-tong-ket/01-kiem-dinh-checklist-10-chuong.mjs (key excerpt; full file in chay/)</span>
<span class="tok-keyword">import</span> { DatabaseSync } <span class="tok-keyword">from</span> <span class="tok-string">'node:sqlite'</span>;
<span class="tok-keyword">import</span> { Queue, Worker, UnrecoverableError } <span class="tok-keyword">from</span> <span class="tok-string">'bullmq'</span>;
<span class="tok-keyword">import</span> IORedis <span class="tok-keyword">from</span> <span class="tok-string">'ioredis'</span>;
<span class="tok-keyword">import</span> { batRedisTam } <span class="tok-keyword">from</span> <span class="tok-string">'../../cong-cu/redis-tam.mjs'</span>;

<span class="tok-comment">// Illustrative config-linter pattern (feed real queue.defaultJobOptions &amp; CONFIG GET maxmemory-policy in your app)</span>
<span class="tok-keyword">function</span> auditStaticConfig(name, cfg) {
  <span class="tok-keyword">const</span> errs = [];
  <span class="tok-keyword">if</span> (cfg.redisPolicy !== <span class="tok-string">'noeviction'</span>) errs.push(<span class="tok-string">'redisPolicy='</span> + cfg.redisPolicy + <span class="tok-string">' (must be noeviction)'</span>);
  <span class="tok-keyword">if</span> (!cfg.defaultPriority || cfg.defaultPriority &lt;= 0) errs.push(<span class="tok-string">'missing defaultJobOptions.priority &gt; 0'</span>);
  <span class="tok-keyword">if</span> (cfg.removeOnComplete === <span class="tok-keyword">true</span>) errs.push(<span class="tok-string">'removeOnComplete=true erases jobId dedup key immediately'</span>);
  <span class="tok-keyword">if</span> (!cfg.hasIdempotencyTable) errs.push(<span class="tok-string">'missing notification_log UNIQUE table'</span>);
  <span class="tok-keyword">if</span> (!cfg.hasUnrecoverableGuard) errs.push(<span class="tok-string">'permanent errors not separated with UnrecoverableError'</span>);
  console.log(<span class="tok-string">'[STATIC-AUDIT] '</span> + name + <span class="tok-string">': '</span> + (errs.length === 0 ? <span class="tok-string">'PASS (0 errors)'</span> : <span class="tok-string">'FAIL ('</span> + errs.length + <span class="tok-string">')'</span>));
}

<span class="tok-comment">// Live Gates 1..8 run against real Redis (port 18621, --maxmemory-policy noeviction):</span>
<span class="tok-comment">// GATE-1 (Ch1): defaultJobOptions.priority=10 + bounded removeOnComplete</span>
<span class="tok-comment">// GATE-2 (Ch2): transient SMTP 421 recovers on attempt 2; UnrecoverableError 550 -&gt; DLQ on attempt 1</span>
<span class="tok-comment">// GATE-3 (Ch3): replay with new jobId blocked by SQLite notification_log UNIQUE key</span>
<span class="tok-comment">// GATE-4 (Ch4): 3 separate Queue instances concurrently upsertJobScheduler('nightly-lab-report', ...) -&gt; activeSchedulers === 1</span>
<span class="tok-comment">// GATE-5 (Ch5): paused queue processes otp(p=1) strictly before digest(p=10)</span>
<span class="tok-comment">// GATE-6 (Ch6): duplicate (room_code, slot_key) rolls back booking + outbox atomically</span>
<span class="tok-comment">// (Ch7 broker selection is a design decision in ADR/README, not a runnable gate)</span>
<span class="tok-comment">// GATE-7 (Ch9): correlationId req-lf-2026-901 flows intact from outbox -&gt; queue -&gt; worker log</span>
<span class="tok-comment">// GATE-8 (Ch8, runs last because worker.close() stops the worker): verifies noeviction + graceful drain</span></code></pre>

<p>Run Demo 1 directly from your workspace root:</p>
<pre><code class="language-bash">node chay/job-10-4-tong-ket/01-kiem-dinh-checklist-10-chuong.mjs</code></pre>

<div class="out">=== PHẦN 1: MẪU MINH HOẠ LINTER CẤU HÌNH (auditStaticConfig — KHÔNG PHẢI BẰNG CHỨNG CHẠY THẬT) ===
[STATIC-AUDIT] Mẫu cấu hình lỗi giả lập (viết tay để thử linter): FAIL (5 lỗi)
  - redisPolicy=allkeys-lru (phải là noeviction)
  - thiếu defaultJobOptions.priority &gt; 0 (dính bẫy priority: 0)
  - removeOnComplete=true làm mất khoá jobId ngay sau khi xong
  - thiếu bảng notification_log có ràng buộc UNIQUE
  - chưa tách lỗi vĩnh viễn bằng UnrecoverableError
[STATIC-AUDIT] LabFlow Notify (nạp từ Redis/Queue/SQLite thật + 1 cờ review code): PASS (0 lỗi)

=== PHẦN 2: CHẠY 8 CỔNG KIỂM ĐỊNH SỐNG (CHƯƠNG 1 -&gt; CHƯƠNG 10) ===
[PASS] GATE-1 (Ch1 Topology &amp; Retention): defaultPriority=10, retention={"count":100}
[PASS] GATE-2 (Ch2 Retry + Unrecoverable + DLQ): tempAttempts=2, permAttempts=1, dlqWaiting=1
[PASS] GATE-3 (Ch3 Idempotency Guard): actualSent=1, blockedDup=1
[PASS] GATE-4 (Ch4 Scheduler Upsert Idempotency): queueInstances=3, upsertCalls=3, activeSchedulers=1
[PASS] GATE-5 (Ch5 Priority &amp; Limiter): order=otp(p=1) -&gt; digest(p=10)
[PASS] GATE-6 (Ch6 Atomic Outbox Rollback): firstCommit=true, dupRollback=true, outboxRows=1
[INFO] Ch7 (Chọn broker) là quyết định thiết kế nên không có cổng chạy — nằm ở ADR/README.
[PASS] GATE-7 (Ch9 CorrelationId Trace): traced=req-lf-2026-901 -&gt; job#7
[PASS] GATE-8 (Ch8 Redis noeviction + Graceful Close (chạy cuối)): policy=noeviction, slowDrained=true, closeMs=133ms, activeAfter=0

=== KẾT QUẢ CHECKLIST: 8/8 CỔNG ĐẠT ===</div>

<p>Read three subtle details in that output carefully:</p>
<ul>
  <li><strong>Part 1 is a linter template, not standalone proof:</strong> The failing sample uses a hand-written bad object solely to show the linter catching 5 common bugs, whereas the passing call reads live values from <code>CONFIG GET maxmemory-policy</code>, <code>qEmail.defaultJobOptions</code>, and <code>sqlite_master</code> (plus one static code-review flag that <code>GATE-2</code> then proves live). In your own repo, always wire real config/runtime values into your linter.</li>
  <li><strong>What <code>GATE-4</code> actually proves:</strong> Opening 3 separate <code>Queue</code> instances and calling <code>upsertJobScheduler('nightly-lab-report', ...)</code> concurrently (simulating 3 app instances booting at once) leaves strictly <code>activeSchedulers=1</code> in Redis. (To test multi-worker execution itself, you run multiple worker processes against the same Redis.)</li>
  <li><strong>Why Ch7 has no runnable gate and why Ch8 runs as <code>GATE-8</code> after Ch9 (<code>GATE-7</code>):</strong> Chapter 7 (choosing BullMQ vs RabbitMQ/SQS/Kafka) is an architectural trade-off decision, so it lives in your <strong>ADR / README</strong> rather than a runtime test. Meanwhile, calling <code>await wEmail.close()</code> drains the in-flight <code>slow-shutdown</code> job (<code>133ms</code> in this run) and stops the worker permanently, so the Ch8 graceful-close check must run last (<code>GATE-8</code>) after Ch9's live trace (<code>GATE-7</code>) completes.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — ticking a checklist from memory instead of running it.</strong> "I am pretty sure we set <code>noeviction</code> and <code>defaultJobOptions</code> last week" is how regressions sneak into demos and production. Someone tweaks <code>compose.yaml</code> or adds a new queue without <code>priority: 10</code>, and nobody notices until demo day. Keep a fast <code>npm run verify:queues</code> script (modeled on Demo 1) in CI so every pull request proves the invariants automatically.</p></div>

<h3>3. Turning LabFlow Notify into honest CV bullets and a scannable GitHub README</h3>
<p>Most student CVs make one of two fatal mistakes: either they write vague buzzwords (<em>"Used BullMQ and Redis to send emails"</em> — tells the interviewer nothing about your engineering depth), or they invent fake production traffic (<em>"Handled 100,000 requests/second with 99.99% uptime"</em> — which collapses in 30 seconds when asked how you measured it).</p>
<p>The winning rule is simple: <strong>measure your real system locally with a reproducible script, label the scope honestly ("verified in local chaos tests / reproducible benchmark"), and report hard invariants (0 lost outbox events, 2/2 duplicate replays blocked, 3/3 transient recoveries, exact Redis hash bytes)</strong>. <strong>Demo 2</strong> runs a mixed LabFlow Notify workload (12 bookings, 3 SMTP <code>421</code> faults, 1 SMTP <code>550</code> poison message, 2 duplicate replays, 2 reschedules, and 3 CPU-bound media jobs) and prints a verified Evidence Packet you can drop straight into your README.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-10-4-tong-ket/02-tao-bang-chung-cho-cv-va-readme.mjs (core measurement loop)</span>
<span class="tok-comment">// 1) Commit 12 bookings + outbox rows atomically (8 normal, 3 SMTP 421 transient, 1 SMTP 550 permanent)</span>
<span class="tok-comment">// 2) Relay publishes to lf104-ev-email; schedules two 24h delayed reminders on lf104-ev-reminders</span>
<span class="tok-comment">// 3) Reschedule BK-EV-01 &amp; BK-EV-02 (v1 -&gt; v2): remove old delayed jobs, enqueue v2</span>
<span class="tok-comment">// 4) Inject 2 duplicate replays + 3 media resize jobs on dedicated lf104-ev-media (concurrency: 1)</span>
<span class="tok-comment">// 5) Compute p50/p95 latency and exact Redis MEMORY USAGE for a completed job hash</span>
<span class="tok-keyword">const</span> sampleJobBytes = <span class="tok-keyword">await</span> conn.call(<span class="tok-string">'MEMORY'</span>, <span class="tok-string">'USAGE'</span>, <span class="tok-string">'bull:lf104-ev-email:'</span> + sampleJobId);
console.log(<span class="tok-string">'emailLatencyLocal : p50='</span> + percentile(emailLatencies, 50) + <span class="tok-string">'ms, p95='</span> + percentile(emailLatencies, 95) + <span class="tok-string">'ms'</span>);
console.log(<span class="tok-string">'redisJobHashBytes : '</span> + sampleJobBytes + <span class="tok-string">' bytes'</span>);</code></pre>

<div class="out">=== LABFLOW NOTIFY — GÓI BẰNG CHỨNG ĐO THẬT (MÔI TRƯỜNG CỤC BỘ) ===
runtime           : Node v26.8.1, platform=darwin/arm64
workloadElapsedMs : 202ms (12 bookings + 2 replays + 2 reschedules + 3 media jobs)
bookingsCommitted : 12 | outboxPendingAfter: 0
emailDelivery     : uniqueSent=11/11, transientRecovered=3/3, duplicatesBlocked=2/2
dlqQuarantined    : 1/1 (SMTP_550_PERMANENT isolated on attempt 1)
reminders         : cancelledOld=2/2, scheduledV2Delayed=2/2
mediaBulkhead     : processed=3/3 (separate queue concurrency=1)
emailLatencyLocal : p50=28ms, p95=80ms (n=11 email từ 12 đơn, mock SMTP 12ms — không đưa p95 lên CV)
redisJobHashBytes : 1052 bytes (MEMORY USAGE bull:lf104-ev-email:1)
--- GỢI Ý GẠCH ĐẦU DÒNG CV / README (TRUNG THỰC, KHÔNG BỊA TẢI PRODUCTION) ---
- Built 4+1 BullMQ/Redis queue architecture with SQL Outbox and UNIQUE notification_log; verified 0 lost outbox events, 2/2 duplicate replays blocked, and 3/3 transient SMTP 421 recoveries in local chaos tests.
- Isolated CPU-bound image resize jobs onto a dedicated concurrency-1 queue and measured ~1052 B per job hash in Redis under maxmemory-policy noeviction.</div>

<p>Notice an insightful detail in that output: in <a href="/courses/background-jobs/learn?lessonSlug=job-10-1-thiet-ke">Lesson 10.1</a> a waiting job hash measured <code>788–827 bytes</code>, whereas here a <em>completed</em> job hash measures <code>1052 bytes</code> because BullMQ also stores <code>returnvalue</code>, <code>processedOn</code>, <code>finishedOn</code>, and serialized job options inside that Redis hash. Mentioning that exact difference when asked about Redis RAM budgeting signals genuine hands-on mastery.</p>

<div class="callout warn"><p><strong>Do NOT put small-sample <code>p95</code> on your CV:</strong> Here <code>p50=28ms, p95=80ms</code> is computed over only <code>n=11</code> sent emails (out of 12 bookings, since 1 is quarantined as SMTP <code>550</code>) using a <code>12ms</code> mock SMTP (<code>sleep(12)</code>) — a single retryable SMTP <code>421</code> backoff dominates p95. Never quote <code>p95</code> from a 12-job local mock run as a CV performance claim (notice none of the CV bullets above or below include <code>p95</code>). If you ever record latency in a README appendix, you <strong>must</strong> state both sample size (<code>n=11</code>) and <code>mock SMTP 12ms</code>.</p></div>

<p>Compare weak CV bullets against strong, honest bullets built from your actual LabFlow Notify work (adapt the project name if you built <strong>ClinicRemind</strong>, <strong>ShopPulse</strong>, <strong>CourseMail</strong>, or <strong>DevDeploy Notifier</strong> from <a href="/courses/background-jobs/learn?lessonSlug=job-0-8-bat-dau-tai-day">Lesson 0.8</a>):</p>

<table>
  <thead>
    <tr>
      <th>Weak CV bullet (generic or fake)</th>
      <th>Strong, honest CV bullet (backed by runnable repo proof)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>"Used BullMQ and Redis to send emails in the background."</td>
      <td>"Designed a 4+1 BullMQ/Redis queue topology separating I/O emails (priority + rate limiter) from CPU image resizing (concurrency-1 bulkhead) to prevent OTP starvation."</td>
    </tr>
    <tr>
      <td>"Guaranteed exactly-once email delivery at 50k req/s." <em>(Red flag: false claim!)</em></td>
      <td>"Eliminated dual-write data loss with a SQL Transactional Outbox and prevented duplicate sends under at-least-once delivery using a <code>UNIQUE</code> <code>notification_log</code> guard (verified 0 lost events and 2/2 replays blocked in automated tests)."</td>
    </tr>
    <tr>
      <td>"Deployed with Docker Compose."</td>
      <td>"Packaged API, Outbox Relay, and isolated worker services in Docker Compose with Redis <code>noeviction</code>, graceful <code>SIGTERM</code> drain, and repeatable Game Day drills (<code>SIGKILL</code>, SMTP <code>421/550</code>, Redis <code>OOM</code>)."</td>
    </tr>
  </tbody>
</table>

<p>Back up those CV bullets with a <strong>5-section GitHub README</strong> that a busy tech lead can scan in 60 seconds <em>(illustrative template — adapt paths to your repository)</em>:</p>
<pre><code class="language-text"># LabFlow Notify — Resilient Background Jobs for Lab Booking (Node.js + BullMQ + Redis)

## 1. Architecture (Why 4+1 Queues + Outbox)
[Paste Mermaid/ASCII diagram: Express -&gt; Postgres (bookings + outbox_events) -&gt; Relay -&gt; BullMQ (4+1) -&gt; worker-io / worker-media]
- Why BullMQ on Redis instead of Kafka: single 6 GB VPS, job-level delay/priority/cancel needed, small team.

## 2. Quickstart (One Command, Zero Production Secrets)
docker compose --profile dev up -d   # Postgres, Redis (noeviction), Mailpit (:8025), API, Workers
npm run verify:queues                # Runs 8-gate checklist + chaos drills

## 3. Verified Invariants (Local Reproducible Measurements)
- Outbox rollback: 0 orphan events on duplicate slot conflict
- Idempotency: 2/2 duplicate replays blocked by UNIQUE(idempotency_key)
- Failure isolation: SMTP 421 auto-recovered; SMTP 550 quarantined to DLQ on attempt 1
- Redis footprint: ~1.05 KB per completed job hash (MEMORY USAGE), bounded via removeOnComplete/Fail

## 4. Key Engineering Decisions &amp; Tradeoffs (ADR Summary)
- Two-layer dedup (BullMQ jobId + DB UNIQUE) because removeOnComplete clears Redis keys
- Payload schema version (v: 1 -&gt; v: 2) adapter for zero-downtime rolling deploys

## 5. Game Day Drills Run
- Drill 1A: SIGKILL worker-media mid-resize -&gt; stalled recovery, 0 orphan R2 objects
- Drill 1B: SMTP 421/550 storm -&gt; selective DLQ replay without resending permanent errors
- Drill 2: Redis noeviction OOM -&gt; HTTP booking still returns 201 via Outbox, drained after cleanup</code></pre>

<h3>4. Telling your project story in an interview — and surviving the 3 toughest follow-up probes</h3>
<p>When an interviewer says, <em>"Walk me through the hardest backend feature you built"</em>, do not ramble through file folders (<code>controllers</code>, <code>services</code>, <code>models</code>). Follow the <strong>4-Beat Project Story Arc</strong>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Beat 1 (15s)</span><span class="lz-t">Context &amp; Pain</span><span class="lz-d">State what broke synchronously: slow SMTP, image resize spikes, Cloudflare ~100–125s timeout, and lost emails if Redis fails after DB commit.</span></div>
  <div class="lz-step"><span class="lz-k">Beat 2 (30s)</span><span class="lz-t">Architecture &amp; Why</span><span class="lz-d">Explain the 4+1 BullMQ topology, SQL Outbox, two-layer idempotency, and why BullMQ beat Kafka for a single-VPS team.</span></div>
  <div class="lz-step"><span class="lz-k">Beat 3 (30s)</span><span class="lz-t">Failure &amp; Fix</span><span class="lz-d">Tell one concrete failure you tested (reschedule race, Redis OOM, or <code>SIGKILL</code>) and the exact invariant that kept data safe.</span></div>
  <div class="lz-step"><span class="lz-k">Beat 4 (15s)</span><span class="lz-t">Proof &amp; Next Step</span><span class="lz-d">Quote honest measured evidence from your local drills and state one realistic next upgrade if traffic grows 10x.</span></div>
</div>

<p>Practice this <strong>90-second bilingual pitch</strong> aloud (especially the English version if you are interviewing for OJT at FPT Software or a global outsourcing team — short, active sentences beat complex grammar):</p>

<pre><code class="language-text">[90-SECOND ENGLISH PITCH — PRACTICE ALOUD, KEEP SENTENCES SHORT]
"In my lab-booking project LabFlow, creating a booking originally triggered emails and
image resizing inside the HTTP request. That caused slow responses and risked losing
notifications if SMTP timed out.

To fix this, I built LabFlow Notify using BullMQ on Redis with four active queues plus a
dead-letter queue. I separated fast I/O emails with priority and rate limiting from
CPU-heavy image resizing on a concurrency-1 worker so bulk uploads never block login OTPs.

Because writing to Postgres and Redis in two steps can lose events, I used the
Transactional Outbox pattern: bookings and outbox events commit in one database
transaction, and a relay pushes them to BullMQ. Since queue delivery is at-least-once,
the email worker writes a UNIQUE idempotency key in notification_log before calling
SMTP, so retries or replays never send duplicate emails.

Before finishing, I ran automated failure drills: killing a worker with SIGKILL,
simulating SMTP 421 and 550 errors, and pushing Redis with noeviction to OOM. Bookings
still returned 201 through the Outbox, permanent 550 errors went straight to the DLQ via
UnrecoverableError, and zero duplicate emails were sent. If load grows 10x later, I can
scale worker-io horizontally or swap the relay target to SQS or Kafka without changing
the booking API."</code></pre>

<p>Right after your 90-second pitch, a sharp senior interviewer will poke at the edge cases of <em>your</em> design. <strong>Demo 3</strong> proves live — with real BullMQ 5 + Redis + SQLite output — how LabFlow Notify survives the <strong>3 toughest project-defense probes</strong>:</p>
<ol>
  <li><strong>Probe 1 — Double reschedule race (<code>v1 &rarr; v2 &rarr; v3</code>):</strong> What if a student reschedules twice in one second while an old <code>v1</code> reminder job is already moving to <code>active</code>? Calling <code>job.remove()</code> by deterministic <code>jobId</code> only removes jobs that are still <code>delayed</code> or <code>waiting</code> — it <strong>cannot remove a job that is already <code>active</code></strong> (because a worker holds its lock). That is precisely why <code>job.remove()</code> alone is never enough and why LabFlow pairs it with a DB version guard inside the Reminder Worker (re-reading <code>bookings.version</code>), skipping stale <code>v1</code> so strictly <code>v3</code> fires.</li>
  <li><strong>Probe 2 — <code>jobId</code> + <code>removeOnComplete: true</code> illusion:</strong> Why do you need <code>notification_log</code> if BullMQ already deduplicates <code>jobId</code>? Because once a job completes and is removed from Redis, BullMQ happily executes a replayed job with the exact same <code>jobId</code> a second time. Demo 3 proves <code>workerExecutions=2</code> while <code>providerEmailsSent=1</code>.</li>
  <li><strong>Probe 3 — Rolling deploy schema change (<code>v: 1</code> delayed jobs vs Worker <code>v: 2</code>):</strong> What happens when you deploy Worker <code>v: 2</code> expecting <code>recipient</code>, <code>channel</code>, and <code>locale</code> while 24-hour delayed jobs in Redis still hold old <code>v: 1</code> payloads (<code>email</code> only)? An explicit <code>normalizeEmailPayload()</code> adapter upgrades <code>v: 1</code> on the fly with zero crashes.</li>
</ol>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-10-4-tong-ket/03-dien-tap-hoi-dap-du-an-live.mjs (Probe 3 adapter excerpt)</span>
<span class="tok-keyword">function</span> normalizeEmailPayload(raw) {
  <span class="tok-keyword">if</span> (raw.v === 2) <span class="tok-keyword">return</span> { ...raw, adaptedFrom: <span class="tok-keyword">null</span> };
  <span class="tok-keyword">return</span> {
    v: 2,
    bookingId: raw.bookingId,
    recipient: raw.email,
    channel: <span class="tok-string">'email'</span>,
    locale: <span class="tok-string">'vi'</span>,
    adaptedFrom: <span class="tok-string">'v1'</span>,
  };
}
<span class="tok-comment">// Probe 1: reschedule v1 -&gt; v2 -&gt; v3 + 1 stale in-flight v1 job skipped via DB version check</span>
<span class="tok-comment">// Probe 2: replay same jobId after removeOnComplete: true -&gt; exec#2 blocked by notification_log</span>
<span class="tok-comment">// Probe 3: Worker v2 processes both legacy delayed v1 and native v2 with schemaFailed=0</span></code></pre>

<div class="out">=== PROBE 1: ĐỔI LỊCH HAI LẦN LIÊN TIẾP (v1 -&gt; v2 -&gt; v3) ===
  [SKIP-STALE] jobId=rem-BK-801-v1-in-flight mang version=1, DB đang là version=3
  [SEND-OK]    jobId=rem-BK-801-v3 khớp DB version=3
-&gt; KẾT QUẢ PROBE 1: remindersDelivered=1 (v3), staleSkipped=1

=== PROBE 2: jobId + removeOnComplete: true VS KHOÁ DB notification_log ===
  [EXEC #1] jobId=confirm-BK-802-v1 gửi email thật tới nhà cung cấp
  [EXEC #2] jobId=confirm-BK-802-v1 bị BullMQ cho chạy lại -&gt; notification_log CHẶN gửi trùng
-&gt; KẾT QUẢ PROBE 2: workerExecutions=2, providerEmailsSent=1, idempotentSkips=1

=== PROBE 3: ROLLING DEPLOY — WORKER v2 ĐỌC JOB DELAYED v1 CÒN NẰM TRONG REDIS ===
  [ADAPTED] booking=BK-803 recipient=sv1@fpt.edu.vn locale=vi adaptedFrom=v1
  [ADAPTED] booking=BK-804 recipient=sv2@fpt.edu.vn locale=en adaptedFrom=native-v2
-&gt; KẾT QUẢ PROBE 3: legacyV1Handled=1, nativeV2Handled=1, schemaFailed=0</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — changing job payload shape in a single breaking deploy.</strong> If you rename <code>email</code> to <code>recipient</code> in Worker <code>v2</code> and deploy it while hundreds of 24-hour reminder jobs are sitting in Redis with the old <code>v1</code> shape, every single delayed reminder will throw <code>TypeError</code> and flood your DLQ the next morning. Always use the <strong>expand-and-contract</strong> rule from <a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Lesson 8.4</a>: deploy a worker that understands both <code>v: 1</code> and <code>v: 2</code> first, then switch producers to <code>v: 2</code>, and only drop <code>v: 1</code> after all old delayed jobs have expired.</p></div>

<h3>5. Self-grading your capstone on a 100-point defense rubric &amp; what to learn next</h3>
<p>Before you submit LabFlow Notify for your university capstone (SWP391) or pin the repository on your GitHub profile for OJT applications, grade it honestly against a <strong>100-point Capstone Defense Rubric</strong> (5 pillars &times; 20 points, pass threshold &ge; 85/100):</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Architecture &amp; Lanes (20 pts)</div><div class="lz-nsub">Bulkhead I/O vs CPU queues (R1) + <code>defaultJobOptions.priority</code> &amp; bounded retention (R2).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Reliability &amp; Data Integrity (20 pts)</div><div class="lz-nsub">Atomic SQL Outbox (R3) + two-layer idempotency (<code>notification_log</code>) &amp; DLQ fast-fail (R4).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Scheduling &amp; Evolution (20 pts)</div><div class="lz-nsub">Idempotent <code>upsertJobScheduler</code> with timezone (R5) + versioned payload adapter <code>v: 1 &rarr; v: 2</code> (R6).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Production Ops &amp; Safety (20 pts)</div><div class="lz-nsub">Live Redis <code>noeviction</code> check (R7) + graceful <code>SIGTERM</code> drain &amp; dev sandbox guard (R8).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Proof &amp; Interview Story (20 pts)</div><div class="lz-nsub"><code>correlationId</code> trace + Game Day report (R9) + honest README metrics &amp; 90s pitch (R10).</div></div></div>
</div>

<p><strong>Demo 4</strong> is an <strong>internal self-check helper</strong> that combines <strong>3 live Redis/BullMQ probes</strong> (<code>R2</code>, <code>R5</code>, <code>R7</code>) with <strong>7 self-declared boolean flags</strong> (<code>R1</code>, <code>R3</code>, <code>R4</code>, <code>R6</code>, <code>R8</code>, <code>R9</code>, <code>R10</code>) that you flip honestly after auditing your repository. Below it illustrates how a midterm draft missing 3 key items (<code>70/100 — NOT READY</code>) compares to a completed Chapter 10 self-review (<code>100/100</code>). <strong>Important:</strong> because 7/10 criteria are self-declared, never quote "100/100 rubric score" as evidence on your CV or README — use the runnable outputs from Demos 1–3 as your real proof.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-10-4-tong-ket/04-cham-diem-rubric-bao-ve-capstone.mjs (live probe + scoring excerpt)</span>
<span class="tok-keyword">const</span> policyRes = <span class="tok-keyword">await</span> conn.config(<span class="tok-string">'GET'</span>, <span class="tok-string">'maxmemory-policy'</span>);
<span class="tok-keyword">const</span> liveNoeviction = policyRes[1] === <span class="tok-string">'noeviction'</span>;
<span class="tok-keyword">await</span> qCheck.upsertJobScheduler(<span class="tok-string">'nightly-check'</span>, { pattern: <span class="tok-string">'0 2 * * *'</span>, tz: <span class="tok-string">'Asia/Ho_Chi_Minh'</span> }, { name: <span class="tok-string">'report.nightly'</span>, data: { v: 1 } });
<span class="tok-keyword">const</span> liveSchedulerOk = (<span class="tok-keyword">await</span> qCheck.getJobSchedulersCount()) === 1;
<span class="tok-keyword">const</span> liveBoundedOk = qCheck.defaultJobOptions?.priority === 10 &amp;&amp; <span class="tok-keyword">typeof</span> qCheck.defaultJobOptions?.removeOnComplete === <span class="tok-string">'object'</span>;
<span class="tok-comment">// Only 3/10 criteria (R2, R5, R7) are live-probed; 7/10 [SELF] flags are self-declared for internal gap-checking</span></code></pre>

<div class="out">[LIVE-PROBE] redisPolicy=noeviction, schedulerCountOk=true, defaultOptsOk=true

=== TỰ CHẤM RUBRIC NỘI BỘ: Bản nháp giữa kỳ (còn thiếu 3 hạng mục hay bị hỏi vặn) ===
  [+10] [SELF] R1 | 1. Kiến trúc &amp; Phân làn -&gt; Tách làn I/O và CPU (không dồn 1 hàng đợi)
  [+10] [LIVE] R2 | 1. Kiến trúc &amp; Phân làn -&gt; Đặt defaultJobOptions.priority và trần removeOnComplete/Fail
  [+10] [SELF] R3 | 2. Tin cậy &amp; Toàn vẹn dữ liệu -&gt; Ghi đơn + outbox trong cùng transaction DB
  [  0] [SELF] R4 | 2. Tin cậy &amp; Toàn vẹn dữ liệu -&gt; Chống trùng 2 lớp (notification_log UNIQUE) + DLQ cho lỗi vĩnh viễn
  [+10] [LIVE] R5 | 3. Lịch định kỳ &amp; Tiến hoá schema -&gt; Dùng upsertJobScheduler có múi giờ (activeSchedulers=1)
  [  0] [SELF] R6 | 3. Lịch định kỳ &amp; Tiến hoá schema -&gt; Payload có trường v: 1 và bộ chuyển đổi tương thích ngược
  [+10] [LIVE] R7 | 4. Vận hành &amp; An toàn production -&gt; Redis sống xác nhận maxmemory-policy = noeviction
  [+10] [SELF] R8 | 4. Vận hành &amp; An toàn production -&gt; Tắt êm SIGTERM + khoá Mailpit/R2 hộp cát khi dev/test
  [  0] [SELF] R9 | 5. Kiểm chứng &amp; Kể chuyện phỏng vấn -&gt; Có correlationId xuyên tuyến + báo cáo diễn tập sự cố thật
  [+10] [SELF] R10 | 5. Kiểm chứng &amp; Kể chuyện phỏng vấn -&gt; README có sơ đồ + số đo trung thực + bài trình bày 90 giây VI/EN
-&gt; TỔNG ĐIỂM TỰ CHẤM: 70/100 (kiểm sống: 3/3, tự khai: 4/7) | KẾT LUẬN: CHUA DAT — CAN BO SUNG TRUOC KHI NOP
-&gt; HẠNG MỤC CÒN THIẾU:
   * R4 [SELF]: Chống trùng 2 lớp (notification_log UNIQUE) + DLQ cho lỗi vĩnh viễn
   * R6 [SELF]: Payload có trường v: 1 và bộ chuyển đổi tương thích ngược
   * R9 [SELF]: Có correlationId xuyên tuyến + báo cáo diễn tập sự cố thật

=== TỰ CHẤM RUBRIC NỘI BỘ: LabFlow Notify hoàn chỉnh (bản chốt Chương 10) ===
  [+10] [SELF] R1 | 1. Kiến trúc &amp; Phân làn -&gt; Tách làn I/O và CPU (không dồn 1 hàng đợi)
  [+10] [LIVE] R2 | 1. Kiến trúc &amp; Phân làn -&gt; Đặt defaultJobOptions.priority và trần removeOnComplete/Fail
  [+10] [SELF] R3 | 2. Tin cậy &amp; Toàn vẹn dữ liệu -&gt; Ghi đơn + outbox trong cùng transaction DB
  [+10] [SELF] R4 | 2. Tin cậy &amp; Toàn vẹn dữ liệu -&gt; Chống trùng 2 lớp (notification_log UNIQUE) + DLQ cho lỗi vĩnh viễn
  [+10] [LIVE] R5 | 3. Lịch định kỳ &amp; Tiến hoá schema -&gt; Dùng upsertJobScheduler có múi giờ (activeSchedulers=1)
  [+10] [SELF] R6 | 3. Lịch định kỳ &amp; Tiến hoá schema -&gt; Payload có trường v: 1 và bộ chuyển đổi tương thích ngược
  [+10] [LIVE] R7 | 4. Vận hành &amp; An toàn production -&gt; Redis sống xác nhận maxmemory-policy = noeviction
  [+10] [SELF] R8 | 4. Vận hành &amp; An toàn production -&gt; Tắt êm SIGTERM + khoá Mailpit/R2 hộp cát khi dev/test
  [+10] [SELF] R9 | 5. Kiểm chứng &amp; Kể chuyện phỏng vấn -&gt; Có correlationId xuyên tuyến + báo cáo diễn tập sự cố thật
  [+10] [SELF] R10 | 5. Kiểm chứng &amp; Kể chuyện phỏng vấn -&gt; README có sơ đồ + số đo trung thực + bài trình bày 90 giây VI/EN
-&gt; TỔNG ĐIỂM TỰ CHẤM: 100/100 (kiểm sống: 3/3, tự khai: 7/7) | KẾT LUẬN: SAN SANG BAO VE / PHONG VAN

[LƯU Ý] 7/10 tiêu chí [SELF] là cờ tự khai để rà soát nội bộ — KHÔNG dùng điểm "100/100" làm bằng chứng trên CV.</div>

<p>Once your capstone passes the rubric, where should you go next on the learning map? Pick the branch that matches your immediate goal:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Next (OJT Prep)</span><span class="lz-t">Interview &amp; English</span><span class="lz-d">Finish <a href="/courses/interview-prep">IT Interview Prep</a> (<a href="/courses/interview-prep/learn?lessonSlug=pv-9-4-tong-ket">9.4 Readiness Checklist</a>) and <a href="/courses/tieng-anh-ky-thuat-di-lam">Technical English at Work</a> (<a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-6-2-demo">6.2 Client Demo</a>) to rehearse your pitch.</span></div>
  <div class="lz-step"><span class="lz-k">Next (Production)</span><span class="lz-t">Ops, Tests &amp; VPS</span><span class="lz-d">Deepen deployment &amp; monitoring in <a href="/courses/deploy-vps">Deploy to VPS</a>, <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>, and <a href="/courses/testing">Testing</a>.</span></div>
  <div class="lz-step"><span class="lz-k">Next (Scale)</span><span class="lz-t">Distributed &amp; Events</span><span class="lz-d">When you outgrow single-VPS Redis queues, continue into <a href="/courses/kafka">Apache Kafka</a>, <a href="/courses/distributed-systems">Distributed Systems</a>, <a href="/courses/system-design">System Design</a>, and <a href="/courses/incident-response">Incident Response</a> (upcoming tracks).</span></div>
  <div class="lz-step"><span class="lz-k">Roadmaps</span><span class="lz-t">Track Progress</span><span class="lz-d">Tick off the async/queue milestones on <a href="/roadmap/nodejs">/roadmap/nodejs</a>, <a href="/roadmap/backend">/roadmap/backend</a>, <a href="/roadmap/fullstack">/roadmap/fullstack</a>, and <a href="/roadmap/system-design">/roadmap/system-design</a>.</span></div>
</div>

<h3>6. "What if…?" scenarios, real lessons from cuongthai.com, documented incidents &amp; security traps</h3>
<p>Before you walk into an interview room, test your thinking against four realistic "what if…?" moments:</p>
<ul>
  <li><strong>What if the interviewer asks about Kafka or RabbitMQ when you only built LabFlow Notify on BullMQ?</strong> Never bluff. State clearly: <em>"I built LabFlow Notify on BullMQ because we had one 6 GB VPS and needed per-job delays and cancellation. From comparing brokers in Chapter 7, I know Kafka shines for multi-consumer event replay logs and RabbitMQ excels at complex exchange routing — I have not operated Kafka in production yet, so I would start by sizing partitions and consumer-group lag carefully."</em> Honesty plus architectural clarity beats fake confidence every time.</li>
  <li><strong>What if you have not deployed LabFlow Notify to a live paid VPS yet?</strong> Still completely valid! Tell the interviewer honestly that you ran the full Docker Compose topology and chaos drills locally on macOS/Linux, show the live audit output, and explain how you would deploy it behind Nginx + Cloudflare on a 6 GB VPS (internal Redis port, pre-built image pinned by commit SHA, post-deploy smoke test).</li>
  <li><strong>What if your team's SWP391 project uses Spring Boot instead of Node.js?</strong> Every single pattern in this course transfers 1-to-1: Transactional Outbox in Postgres works identically with Spring <code>@Transactional</code>, idempotency still needs a <code>UNIQUE</code> table, and RabbitMQ/SQS replaces BullMQ while keeping retry/DLQ/graceful shutdown concepts intact.</li>
  <li><strong>What if the interviewer asks "What is the biggest weakness left in your current LabFlow Notify design?"</strong> Always have one real, thoughtful answer ready: for instance, <em>"My current SQLite/Postgres polling Outbox Relay adds polling latency and DB read load at high scale — at 10x traffic I would evaluate Postgres <code>LISTEN/NOTIFY</code> wakeups or CDC (Debezium), and separate the Redis queue instance from any cache instance."</em> Naming your own system's bottleneck signals senior engineering maturity.</li>
</ul>

<div class="note-ct"><strong>Real production stories from <code>cuongthai.com</code> that reinforce every item in this checklist:</strong>
<ul>
  <li><strong>Timeout ceiling:</strong> Cloudflare terminates requests after roughly <code>100–125 seconds</code> with error <code>524</code> — proving why long AI or media tasks must move to streams or background workers rather than blocking HTTP.</li>
  <li><strong>Duplicate work is real, not theoretical (19–20/08/2026):</strong> Multiple desktop release runs raced and bumped versions <code>11 times in 4.5 hours</code>, leaving some versions never published and one built twice — because GitHub Actions <code>concurrency:</code> <em>queues</em> overlapping runs rather than <em>blocking</em> duplicates. The fix was an explicit single-entry release guard plus a second workflow check — the exact same mindset as two-layer idempotency.</li>
  <li><strong>Sandbox isolation saves your reputation (10/10/2026):</strong> Running dev/test against real credentials left <code>98</code> test files on the production R2 bucket and sent real report emails to fake addresses, triggering dozens of bounces. That is why LabFlow Notify locks Mailpit and storage sandboxes whenever <code>NODE_ENV !== 'production'</code>.</li>
  <li><strong>Deploy discipline (18/08/2026 &amp; 23/09/2026):</strong> A wrong Alpine/musl Dockerfile caused a ~7-minute <code>502</code> outage despite a green build; a separate deploy hit <code>no space left on device</code> at <code>1.8 GB</code> free; and pushing <code>HEAD</code> instead of the deployed commit SHA leaked <code>26</code> undeployed commits. Every single one maps to a concrete check in our Chapter 8–10 checklist.</li>
  <li><strong>Lease &amp; heartbeat in the wild:</strong> CT Work assigns tasks to AI agents using time-limited leases with heartbeats and a 60-second sweeper that marks expired leases <code>Blocked</code> — the exact conceptual cousin of BullMQ's lock renewal and stalled-job check.</li>
</ul></div>

<p>Two landmark industry references belong in your permanent engineering memory (and are safe to cite in interviews because both come from official engineering publications):</p>
<ul>
  <li><strong>GitLab.com database incident (31/01/2017, official postmortem 10/02/2017):</strong> After an administrator accidentally deleted primary database data, recovery revealed that scheduled <code>pg_dump</code> backups had been silently failing due to a version mismatch — and the failure alert emails were rejected by DMARC. <em>Takeaway for your checklist:</em> a background job or backup you never test end-to-end — and an alert channel you never verify — does not exist.</li>
  <li><strong>Stripe Engineering on Idempotency Keys (official blog, 2017):</strong> Network failures make retries inevitable, so safe mutation APIs and workers persist a client-supplied idempotency key alongside the operation result so repeated attempts return the same outcome instead of charging or notifying twice.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — security &amp; honesty pitfalls when publishing your capstone portfolio.</strong> When students rush to make their capstone repo public before an interview, three real attacks and failures happen repeatedly: (1) committing <code>.env</code> with real SMTP/R2/Redis credentials (automated bots scrape public GitHub repos within minutes); (2) deploying an unauthenticated public Bull Board or exposing Redis port <code>6379</code> on a VPS so anyone can inspect PII payloads or flood queues with poison jobs; and (3) exaggerating local test numbers as "production traffic" on a CV, which triggers instant rejection when probed. <strong>Defense:</strong> ship <code>.env.example</code> only, scan commits before push, keep Redis strictly internal with <code>--requirepass</code> + RBAC on ops routes, and clearly tag all README numbers as reproducible local benchmarks.</p></div>

<h3>7. 🏢 How companies actually review and hand over queue-based systems</h3>
<p>When you join a backend team (for OJT or your first junior role), you will rarely build a greenfield queue from scratch on day one — instead, you will inherit, review, and extend existing workers. Here is what senior engineers expect from day one:</p>
<ul>
  <li><strong>One-page Architecture &amp; Queue Contract (ADR):</strong> Every queue has a documented owner, naming convention (<code>&lt;app&gt;-&lt;domain&gt;-&lt;profile&gt;</code>), payload schema version (<code>v: 1</code>), retry/DLQ policy, and expected max memory footprint.</li>
  <li><strong>Standard PR review question — "What if this job runs twice?":</strong> Before approving any worker PR, reviewers trace what happens if the process crashes right after the external HTTP/SMTP/DB call and before BullMQ marks the job completed. If the answer is "the customer gets billed or emailed twice," the PR is blocked.</li>
  <li><strong>Runbook beside the alert:</strong> Every alert (<code>QUEUE_BACKLOG_HIGH</code>, <code>DLQ_NON_EMPTY</code>, <code>OUTBOX_RELAY_BLOCKED</code>, <code>REDIS_MEMORY_HIGH</code>) links to a short runbook listing read-only diagnosis commands first and safe recovery steps second.</li>
  <li><strong>Zero-downtime deploy discipline:</strong> Workers handle <code>SIGTERM</code> via <code>worker.close()</code>, containers set <code>stop_grace_period</code> longer than the worst normal job duration, and payload schema changes follow expand-and-contract.</li>
  <li><strong>Blameless postmortem culture:</strong> When a queue incident happens, teams document timeline, root cause, MTTD/MTTR, and the concrete automated test or guardrail added so the same class of failure cannot recur silently.</li>
</ul>

<h3>8. 🎯 What interviewers will ask about YOUR project</h3>
<p>Unlike <a href="/courses/background-jobs/learn?lessonSlug=job-9-4-phong-van">Lesson 9.4</a> (which covered standalone queue concepts), these four questions are how interviewers drill into <strong>your own capstone project</strong> from Intern/OJT up to Senior level:</p>

<ol>
  <li><strong>[Intern / OJT — FPT Software level] "Walk me through what happens from the moment a student clicks 'Confirm Booking' until they receive the email and 24-hour reminder."</strong>
    <ul>
      <li><strong>Model answer:</strong> "Express validates the request and starts one SQL transaction that inserts into <code>bookings</code> and <code>outbox_events</code>, then immediately returns HTTP 201. The Outbox Relay reads pending rows and enqueues an immediate confirm job on <code>lf-email-tx</code> plus a delayed 24h job on <code>lf-reminders</code> with a versioned <code>jobId</code>. The Email Worker checks <code>notification_log</code>'s <code>UNIQUE</code> key before calling SMTP so retries never send duplicates, and logs every step with the same <code>correlationId</code>."</li>
      <li><strong>Follow-up "Why?":</strong> <em>"Why didn't you just call <code>emailQueue.add()</code> right after <code>prisma.booking.create()</code>?"</em> &rarr; Because if the process crashes or Redis blips between those two lines, the booking exists in Postgres while the email event is lost forever (the dual-write problem).</li>
      <li><strong>Common mistake:</strong> Skipping the Outbox and claiming "BullMQ guarantees delivery" (BullMQ only guarantees jobs that actually reach Redis!).</li>
    </ul>
  </li>
  <li><strong>[Junior — 1–2 years] "In your project, you used both BullMQ <code>jobId</code> and a database <code>notification_log</code> table. Isn't that redundant?"</strong>
    <ul>
      <li><strong>Model answer:</strong> "No — they solve two different scopes. BullMQ <code>jobId</code> (or <code>deduplication</code>) is a cheap first filter while the job still lives in Redis, preventing redundant queue work. However, once <code>removeOnComplete</code> clears that job hash — or if a job stalls after SMTP succeeds but before BullMQ records completion — Redis no longer remembers it. The database <code>UNIQUE</code> constraint in <code>notification_log</code> is the durable source of truth that blocks duplicate sends across retries and replays."</li>
      <li><strong>Follow-up "Why?":</strong> <em>"What if the worker crashes between inserting <code>SENDING</code> in <code>notification_log</code> and calling SMTP?"</em> &rarr; State the boundary of distributed messaging directly: <strong>end-to-end exactly-once delivery with an external SMTP provider is impossible</strong> because no single transaction spans your DB and a third-party mail server. In practice you only get <strong>at-least-once delivery + idempotent handling (or a provider-side <code>Idempotency-Key</code> header like Stripe's when supported)</strong> — which is why claiming "exactly-once email delivery" on a CV (Section 3) is an instant red flag — plus a reconciler for stuck <code>SENDING</code> rows.</li>
      <li><strong>Common mistake:</strong> Saying "<code>removeOnComplete: true</code> still remembers old <code>jobId</code>s forever" — Demo 3 Probe 2 just proved that is false.</li>
    </ul>
  </li>
  <li><strong>[Mid — 2–3 years] "Your LabFlow Notify runs on one 6 GB VPS with Redis. What breaks first if traffic grows 10x, and how do you evolve it without rewriting the booking API?"</strong>
    <ul>
      <li><strong>Model answer:</strong> "First, SMTP rate limits and CPU-heavy image resizing will saturate; second, Outbox polling load on Postgres and single-instance Redis memory/CPU will tighten. Because the booking API only writes to <code>outbox_events</code>, it stays untouched: we first scale <code>worker-io</code> and <code>worker-media</code> onto separate hosts, move Redis onto a dedicated instance with <code>noeviction</code>, switch the Outbox Relay to batched <code>FOR UPDATE SKIP LOCKED</code> (or CDC), and only consider SQS/RabbitMQ/Kafka if we need managed multi-AZ durability or multi-team event replay."</li>
      <li><strong>Follow-up "Why?":</strong> <em>"How do you deploy a new payload schema across multiple workers without dropping 24-hour delayed reminders?"</em> &rarr; Expand-and-contract: ship a backward-compatible worker adapter (<code>v: 1</code> &rarr; <code>v: 2</code>, as proven in Demo 3 Probe 3) before producers emit <code>v: 2</code>.</li>
      <li><strong>Common mistake:</strong> Jumping straight to "I'll rewrite everything into 12 Kafka microservices" without identifying the actual bottleneck first.</li>
    </ul>
  </li>
  <li><strong>[Senior — 3+ years] "How do you prove to stakeholders that your async notification pipeline is actually working after every deploy, and won't fail silently like GitLab's backup cron?"</strong>
    <ul>
      <li><strong>Model answer:</strong> "Three layers: (1) a pre-deploy static &amp; live audit gate (checking <code>noeviction</code>, bounded retention, idempotency, and graceful close); (2) a post-deploy canary smoke test that enqueues a synthetic job and verifies end-to-end completion within SLA; and (3) externalized monitoring on queue wait-age, Outbox pending age, DLQ count, and a dead-man's switch for nightly jobs — routed through an independent alerting channel, never through the same queue being monitored."</li>
      <li><strong>Follow-up "Why?":</strong> <em>"Why monitor oldest-job wait age instead of only queue depth?"</em> &rarr; A depth of 50 jobs means nothing on its own: if workers drain 50/sec it is a 1-second blip, whereas if workers are wedged, 50 jobs sitting for 10 minutes is an active outage.</li>
      <li><strong>Common mistake:</strong> Only checking HTTP <code>/health</code> returning <code>200 OK</code> on the Express API while workers or the Outbox Relay are dead.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Run the 8-Gate Course Checklist and break one gate on purpose:</strong> Execute <code>node chay/job-10-4-tong-ket/01-kiem-dinh-checklist-10-chuong.mjs</code> to see <code>8/8 CỔNG ĐẠT</code>. Then temporarily change <code>defaultJobOptions.priority</code> from <code>10</code> to <code>0</code> (or remove it) in a copy of the script and re-run — observe <code>GATE-1</code> and <code>GATE-5</code> catching the regression immediately.</li>
    <li><strong>Generate your honest CV &amp; README Evidence Packet:</strong> Run <code>node chay/job-10-4-tong-ket/02-tao-bang-chung-cho-cv-va-readme.mjs</code> on your machine. Record your machine's exact invariants and <code>redisJobHashBytes</code> (plus <code>n=11, mock SMTP 12ms</code> if you note latency in your README), then draft 2–3 tailored CV bullets for your chosen capstone project (LabFlow Notify or one of the 4 variants from Lesson 0.8) — do <em>not</em> put small-sample <code>p95</code> into your CV bullets or exaggerate local numbers as production load.</li>
    <li><strong>Rehearse the 3 live defense probes &amp; add a v3 payload case:</strong> Run <code>node chay/job-10-4-tong-ket/03-dien-tap-hoi-dap-du-an-live.mjs</code>. Inspect <code>normalizeEmailPayload()</code> in Probe 3 and extend it to handle a <code>v: 3</code> payload that adds an optional <code>priorityTag</code> field while still adapting <code>v: 1</code> and <code>v: 2</code> with <code>schemaFailed=0</code>.</li>
    <li><strong>Self-grade your capstone with the 100-point Rubric &amp; record your 90-second pitch:</strong> Run <code>node chay/job-10-4-tong-ket/04-cham-diem-rubric-bao-ve-capstone.mjs</code>. Remember that only 3 criteria (<code>R2</code>, <code>R5</code>, <code>R7</code>) are live-probed while 7/10 are self-declared booleans — flip those 7 flags honestly to match your real repository (for internal gap-checking only; never cite "100/100" as CV proof). Finally, record a 90-second voice memo on your phone delivering the 4-beat pitch (once in Vietnamese, once in English) and listen back for clarity.</li>
  </ol>
  <p><strong>Done when:</strong> All four scripts in <code>chay/job-10-4-tong-ket/</code> pass with zero errors on your machine, your personal capstone manifest scores <code>&ge; 85/100</code> with every missing gap logged as a TODO, and you have a written README Evidence section + a recorded 90-second pitch you can deliver without reading notes.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Executable Checklist</span><span class="v">An automated script that verifies architectural invariants against real Redis/DB instances instead of trusting human memory.</span></div>
  <div class="kv"><span class="k">Evidence Packet</span><span class="v">Reproducible local metrics and chaos-drill results that back up CV bullets and GitHub README claims honestly.</span></div>
  <div class="kv"><span class="k">4-Beat Story Arc</span><span class="v">A 90-second technical pitch structure: Context &amp; Pain &rarr; Architecture &amp; Why &rarr; Failure &amp; Fix &rarr; Proof &amp; Next Step.</span></div>
  <div class="kv"><span class="k">Two-Layer Deduplication</span><span class="v">Combining BullMQ <code>jobId</code>/<code>deduplication</code> (short-term Redis filter) with a durable DB <code>UNIQUE</code> table (<code>notification_log</code>).</span></div>
  <div class="kv"><span class="k">Expand-and-Contract</span><span class="v">Zero-downtime schema migration where workers support old (<code>v: 1</code>) and new (<code>v: 2</code>) job payloads before producers switch.</span></div>
  <div class="kv"><span class="k">Capstone Defense Rubric</span><span class="v">A 100-point scoring matrix across architecture, reliability, scheduling, operations, and interview readiness.</span></div>
  <div class="kv"><span class="k">Blameless Postmortem</span><span class="v">An incident review focused on fixing systemic gaps and adding automated guardrails rather than blaming individuals.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>All ten chapters of <code>background-jobs</code> lock into one coherent production architecture: SQL Outbox &rarr; 4+1 BullMQ queues &rarr; two-layer idempotency &rarr; Redis <code>noeviction</code> + graceful shutdown &rarr; tracing &amp; Game Day drills.</li>
  <li>Never trust a paper checklist alone: convert your critical invariants into an executable audit script (Demo 1) — wiring real config into any linter and running the 8 live gates — so regressions like <code>allkeys-lru</code> or missing <code>defaultJobOptions.priority</code> fail in seconds.</li>
  <li>Great CV bullets and GitHub READMEs replace vague buzzwords, fake scale, and small-sample mock <code>p95</code> numbers with <strong>honest, reproducible invariants</strong> (<code>0</code> lost outbox events, <code>2/2</code> duplicate replays blocked, exact <code>MEMORY USAGE</code> per job hash).</li>
  <li>Present your project in 90 seconds using the 4-Beat Story Arc, and stay ready for the three classic follow-up probes: double reschedules (why <code>job.remove()</code> cannot remove <code>active</code> jobs), <code>removeOnComplete: true</code> clearing <code>jobId</code>, and rolling-deploy payload adapters (<code>v: 1 &rarr; v: 2</code>).</li>
  <li>Use the 100-point defense rubric (3 live checks + 7 self-declared items) strictly as an internal readiness check — never cite "100/100" as CV proof — strip all secrets before making your repo public, and name your system's real bottleneck at 10x scale.</li>
  <li>You are ready to carry this capstone into SWP391, OJT interviews, and the next tracks on <a href="/roadmap/backend">/roadmap/backend</a> and <a href="/roadmap/nodejs">/roadmap/nodejs</a>.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation</span><span class="lc-sub">Full reference for Queues, Workers, Job Schedulers, Deduplication, Flows, and production Redis configuration.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">BullMQ Source Code (taskforcesh/bullmq)</span><span class="lc-sub">Inspect the TypeScript classes and Lua scripts directly whenever you want to verify exact BullMQ 5 behavior.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Pattern: Transactional Outbox (microservices.io)</span><span class="lc-sub">Chris Richardson's canonical reference for eliminating dual-write bugs between relational databases and message brokers.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Designing Robust and Predictable APIs with Idempotency (Stripe Engineering, 2017)</span><span class="lc-sub">Official engineering write-up on why retries are unavoidable and how idempotency keys protect side effects.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Postmortem of Database Outage of January 31, 2017</span><span class="lc-sub">A gold-standard blameless postmortem illustrating why untested scheduled jobs and broken alert emails fail together.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.4 · Tổng kết dự án cuối khoá</span>
<h2>Kiểm định checklist cả 10 chương và biến LabFlow Notify thành câu chuyện phỏng vấn thuyết phục</h2>
<p class="lead">Bạn vừa đi trọn mười chương biến một request đồng bộ dễ vỡ thành một kiến trúc việc chạy nền bền bỉ, quan sát được trên BullMQ và Redis. Bài cuối khoá này gom toàn bộ 10 chương thành một bộ checklist kiểm định chạy được bằng lệnh thật, chỉ cách chứng minh dự án <strong>LabFlow Notify</strong> bằng số đo trung thực, và giúp bạn kể một câu chuyện dự án gãy gọn, đứng vững trước mọi câu hỏi vặn trên CV, GitHub README, buổi bảo vệ SWP391 và phỏng vấn OJT backend.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-12-4-tong-ket">API Design 12.8 — Rà soát, tài liệu và câu chuyện kể khi phỏng vấn</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-1-2-du-an-cv">Interview Prep 1.2 — Viết dự án trong CV</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">Interview Prep 2.2 — Câu chuyện STAR từ dự án của bạn</a> và <a href="/courses/interview-prep/learn?lessonSlug=pv-8-2-du-an">Interview Prep 8.2 — Giải thích dự án bằng tiếng Anh</a>: cấu trúc gạch đầu dòng CV, khung kể chuyện hành vi STAR và khuôn mẫu giới thiệu dự án tiếng Anh tổng quát.</p></div>
<p>Ngay trong khoá này, <a href="/courses/background-jobs/learn?lessonSlug=job-9-4-phong-van">Bài 9.4</a> cũng đã luyện 13 câu hỏi lý thuyết hàng đợi kinh điển và phép ước lượng công suất trên bảng trắng. Vì thế, bài 10.4 không lặp lại lý thuyết chung mà dồn toàn lực vào hai việc quyết định: <strong>khép kín toàn bộ 10 chương thành một hệ thống kiểm định được</strong> và <strong>kể + bảo vệ chính dự án cuối khoá LabFlow Notify</strong> (hoặc một trong bốn biến thể bạn chọn ở <a href="/courses/background-jobs/learn?lessonSlug=job-0-8-bat-dau-tai-day">Bài 0.8</a>) bằng bằng chứng chạy thật.</p>

<h3>1. Mười chương gom thành một hệ thống — liên tưởng chuyến bay nghiệm thu (checkride) và nhật ký bay</h3>
<p>Hãy hình dung việc tốt nghiệp khoá <code>background-jobs</code> giống như một học viên phi công bước vào <strong>chuyến bay nghiệm thu cuối (checkride)</strong> và mang <strong>nhật ký bay (flight logbook)</strong> đi xin việc ở hãng hàng không:</p>
<ul>
  <li><strong>Từng bài tập rời (Chương 0–9):</strong> Bạn đã tập từng kỹ năng riêng lẻ — cất cánh (Producer &amp; Worker), bay qua giông bão (Retry — thử lại, Backoff — lùi dần &amp; Dead-Letter — hàng đợi thư chết), xử lý hỏng động cơ giữa trời (Stalled Job — job treo &amp; Transactional Outbox — hộp thư đi nguyên tử), phối hợp không lưu (Rate Limit — giới hạn tần suất &amp; Flow — luồng cha-con), và bay bằng đồng hồ (Monitoring — giám sát &amp; Correlation ID — mã truy vết).</li>
  <li><strong>Chuyến bay nghiệm thu (Mục 2 dưới đây):</strong> Không hãng bay nào cấp bằng chỉ vì bạn học thuộc giáo trình. Bạn phải đi qua <strong>Master Checklist (bảng kiểm tổng thể)</strong> từ đầu đến cuối và gạt thử từng công tắc xem có hoạt động thật không — ở đây là chạy script kiểm định tự động trên Redis + BullMQ + SQLite thật.</li>
  <li><strong>Nhật ký giờ bay (Mục 3–5 dưới đây):</strong> Khi đi phỏng vấn, nhà tuyển dụng không bảo bạn đọc thuộc mục lục 10 chương. Họ mở nhật ký bay của bạn để xem bạn đã lái loại tàu bay nào (kiến trúc 4+1 hàng đợi của LabFlow Notify), đã tự diễn tập những tình huống khẩn cấp nào (<code>SIGKILL</code>, bão SMTP <code>421/550</code>, Redis <code>OOM</code> ở <a href="/courses/background-jobs/learn?lessonSlug=job-10-3-van-hanh">Bài 10.3</a>), và bạn đã đánh đổi gì một cách có ý thức.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Cửa vào &amp; Outbox (Ch0, Ch6)</span><span class="lz-v">Express HTTP API ghi <code>bookings</code> + <code>outbox_events</code> trong cùng một giao dịch SQL rồi trả về nhanh (né timeout của proxy). Outbox Relay (bộ chuyển tiếp hộp thư đi) đưa sự kiện sang Redis không để lọt khe hở dual-write (ghi hai nơi rời nhau).</span></div>
  <div class="lz-layer"><span class="lz-k">Phân làn hàng đợi (Ch1, Ch5, 10.1)</span><span class="lz-v">Bốn hàng đợi chạy chính + 1 DLQ: <code>lf-email-tx</code> (<code>priority</code> + <code>limiter</code>), <code>lf-reminders</code> (<code>delay</code> + huỷ khi đổi lịch), <code>lf-media-cpu</code> (bulkhead — vách ngăn <code>concurrency: 1</code>), <code>lf-reports-batch</code> (<code>upsertJobScheduler</code>), và <code>lf-dead-letter</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Lỗi &amp; Idempotency (Ch2, Ch3)</span><span class="lz-v">Lỗi tạm thời tự thử lại theo backoff; lỗi vĩnh viễn dừng ngay bằng <code>UnrecoverableError</code> &rarr; DLQ; bảng <code>notification_log</code> có ràng buộc <code>UNIQUE</code> giữ tác dụng phụ tối đa một lần dưới cơ chế giao hàng at-least-once (ít nhất một lần).</span></div>
  <div class="lz-layer"><span class="lz-k">Vận hành &amp; An toàn (Ch4, Ch7, Ch8)</span><span class="lz-v">Redis <code>maxmemory-policy noeviction</code> + AOF, <code>maxRetriesPerRequest: null</code>, Docker Compose tách container theo vách ngăn, tắt êm <code>worker.close()</code>, đánh phiên bản payload (<code>v: 1</code> &rarr; <code>v: 2</code>) và lập luận chọn broker.</span></div>
  <div class="lz-layer"><span class="lz-k">Bằng chứng &amp; Kể chuyện (Ch9, 10.3–10.4)</span><span class="lz-v"><code>correlationId</code> xuyên mọi chặng, cổng giám sát Prometheus/health, số đo Game Day (MTTD/MTTR), script kiểm định 8 cổng sống và bài trình bày dự án 90 giây.</span></div>
</div>

<p>Trước khi gõ lệnh, hãy rà qua <strong>Bảng Checklist Cả Khoá 10 Chương</strong> dưới đây. Mỗi dòng khoá chặt bất biến kỹ thuật mà chương đó chịu trách nhiệm và đường dẫn quay lại ôn ngay nếu bạn thấy hơi lấn cấn:</p>

<table>
  <thead>
    <tr>
      <th>Chương</th>
      <th>Bất biến cốt lõi cần chứng minh</th>
      <th>Quy tắc BullMQ 5 / CSDL phải khoá cứng</th>
      <th>Lỗi kinh điển nếu bỏ sót</th>
      <th>Ôn lại nếu quên</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Ch 0</strong></td>
      <td>Việc I/O &amp; CPU chậm không bao giờ chặn request HTTP</td>
      <td>Trả <code>201/202</code> nhanh; đẩy việc nền sang hàng đợi trên Redis</td>
      <td>Cloudflare cắt lỗi 524 (~100–125s) hoặc người dùng bấm đúp nút gửi</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-0-1-mo-hinh">0.1</a> · <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">0.2</a></td>
    </tr>
    <tr>
      <td><strong>Ch 1</strong></td>
      <td>Payload gọn nhẹ, lịch sử Redis có trần, tắt tiến trình êm</td>
      <td>Chỉ gửi ID + <code>v: 1</code>; đặt trần <code>removeOnComplete</code>/<code>Fail</code> theo số lượng/tuổi</td>
      <td>Redis phình đầy xác job cũ hoặc payload mang dữ liệu lạc hậu</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">1.1</a> · <a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">1.3</a></td>
    </tr>
    <tr>
      <td><strong>Ch 2</strong></td>
      <td>Lỗi tạm tự lành; thông điệp độc (poison pill) dừng ở lần 1</td>
      <td><code>attempts</code> + backoff + <code>UnrecoverableError</code> + DLQ + <code>AbortSignal</code></td>
      <td>Email sai hoặc ảnh lỗi đốt sạch lượt retry và làm nghẽn worker</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">2.1</a> · <a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">2.3</a></td>
    </tr>
    <tr>
      <td><strong>Ch 3</strong></td>
      <td>Job chạy lặp hai lần vẫn không gây tác dụng phụ trùng</td>
      <td>2 lớp: BullMQ <code>jobId</code>/<code>deduplication</code> + bảng DB có ràng buộc <code>UNIQUE</code></td>
      <td>Sinh viên nhận 2 email xác nhận hoặc bị trừ tiền hai lần sau stalled</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">3.2</a> · <a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">3.3</a></td>
    </tr>
    <tr>
      <td><strong>Ch 4</strong></td>
      <td>Upsert cùng <code>schedulerId</code> nhiều lần (khi N máy khởi động) chỉ để lại 1 scheduler; đổi lịch phải huỷ nhắc cũ</td>
      <td><code>upsertJobScheduler</code> có múi giờ <code>tz</code>; <code>job.remove()</code> + kiểm <code>version</code> trong DB</td>
      <td>3 container nhân bản lịch cron cũ; người dùng nhận nhắc cho giờ đặt cũ</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-4-2-lap-lich">4.2</a> · <a href="/courses/background-jobs/learn?lessonSlug=job-4-3-nhac-lich">4.3</a></td>
    </tr>
    <tr>
      <td><strong>Ch 5</strong></td>
      <td>Tôn trọng hạn mức API ngoài; việc nặng không bóp nghẹt OTP</td>
      <td>Worker <code>limiter</code> + <code>defaultJobOptions.priority</code> + tách hàng đợi riêng</td>
      <td>SMTP trả 429 khoá tài khoản; lô resize ảnh làm OTP đăng nhập chờ mòn mỏi</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">5.2</a> · <a href="/courses/background-jobs/learn?lessonSlug=job-5-3-uu-tien">5.3</a></td>
    </tr>
    <tr>
      <td><strong>Ch 6</strong></td>
      <td>Ghi CSDL và đẩy hàng đợi không bao giờ lệch nhau</td>
      <td>Transactional Outbox trong cùng transaction DB + Relay + test rollback</td>
      <td>Đơn đã lưu vào Postgres nhưng Redis chớp tắt &rarr; mất email vĩnh viễn</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-6-1-dual-write">6.1</a> · <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">6.2</a></td>
    </tr>
    <tr>
      <td><strong>Ch 7</strong></td>
      <td>Chọn công cụ khớp tải, quy mô nhóm và ngân sách vận hành</td>
      <td>Bảo vệ lựa chọn BullMQ vs RabbitMQ/SQS/Kafka bằng ràng buộc thực tế</td>
      <td>Dựng cả cụm Kafka trên VPS 6 GB chỉ để gửi 1.000 thông báo mỗi ngày</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">7.4</a></td>
    </tr>
    <tr>
      <td><strong>Ch 8</strong></td>
      <td>Redis không đuổi khoá hàng đợi; deploy mới không rớt job</td>
      <td><code>noeviction</code>, <code>maxRetriesPerRequest: null</code>, <code>stop_grace_period</code>, schema <code>v</code></td>
      <td>Redis âm thầm xoá khoá làm hỏng Lua script; deploy đổi schema làm sập worker</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">8.3</a> · <a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">8.4</a></td>
    </tr>
    <tr>
      <td><strong>Ch 9–10</strong></td>
      <td>Mọi request đều lần vết được; sự cố đã diễn tập trước khi ra thật</td>
      <td><code>correlationId</code> trong log, cổng ops có RBAC, báo cáo diễn tập Game Day</td>
      <td>"Chạy tốt trên máy em" sụp ngay lần đầu Redis OOM hoặc SMTP chập chờn</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">9.2</a> · <a href="/courses/background-jobs/learn?lessonSlug=job-10-3-van-hanh">10.3</a></td>
    </tr>
  </tbody>
</table>

<h3>2. Biến checklist trên giấy thành 8 cổng kiểm định chạy thật trên BullMQ 5</h3>
<p>Một bảng checklist nằm trong file Google Docs rất dễ tạo cảm giác an tâm giả vì mã nguồn thay đổi mỗi ngày. Cách làm chuyên nghiệp là biến bảng trên thành một <strong>executable checklist (checklist thực thi được)</strong> chạy trực tiếp trên Redis và CSDL thật. <strong>Demo 1</strong> tách rõ làm hai phần: <strong>Phần 1 (<code>auditStaticConfig</code>) là mẫu minh hoạ cách viết linter cấu hình</strong> (KHÔNG gọi object viết tay là bằng chứng — trong dự án thật bạn phải nạp cấu hình thật từ <code>queue.defaultJobOptions</code>, <code>CONFIG GET maxmemory-policy</code> và schema DB vào hàm này). <strong>Phần 2</strong> mới là bằng chứng chạy thật: <strong>8 cổng kiểm định sống</strong> trên Redis, BullMQ 5 và SQLite phủ suốt từ Chương 1 đến Chương 10.</p>
<p><em>(Lưu ý: trên Node 22.13+ / 23.4+, <code>node:sqlite</code> chạy thẳng không cần cờ; mọi số đo bên dưới là kết quả một lần chạy thật trên máy soạn — macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — số mili-giây trên máy bạn có thể xê dịch nhẹ.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-10-4-tong-ket/01-kiem-dinh-checklist-10-chuong.mjs (trích đoạn lõi; bản đầy đủ nằm trong chay/)</span>
<span class="tok-keyword">import</span> { DatabaseSync } <span class="tok-keyword">from</span> <span class="tok-string">'node:sqlite'</span>;
<span class="tok-keyword">import</span> { Queue, Worker, UnrecoverableError } <span class="tok-keyword">from</span> <span class="tok-string">'bullmq'</span>;
<span class="tok-keyword">import</span> IORedis <span class="tok-keyword">from</span> <span class="tok-string">'ioredis'</span>;
<span class="tok-keyword">import</span> { batRedisTam } <span class="tok-keyword">from</span> <span class="tok-string">'../../cong-cu/redis-tam.mjs'</span>;

<span class="tok-comment">// Mẫu minh hoạ cách viết linter cấu hình (trong app thật phải nạp queue.defaultJobOptions &amp; CONFIG GET maxmemory-policy)</span>
<span class="tok-keyword">function</span> auditStaticConfig(name, cfg) {
  <span class="tok-keyword">const</span> errs = [];
  <span class="tok-keyword">if</span> (cfg.redisPolicy !== <span class="tok-string">'noeviction'</span>) errs.push(<span class="tok-string">'redisPolicy='</span> + cfg.redisPolicy + <span class="tok-string">' (phải là noeviction)'</span>);
  <span class="tok-keyword">if</span> (!cfg.defaultPriority || cfg.defaultPriority &lt;= 0) errs.push(<span class="tok-string">'thiếu defaultJobOptions.priority &gt; 0'</span>);
  <span class="tok-keyword">if</span> (cfg.removeOnComplete === <span class="tok-keyword">true</span>) errs.push(<span class="tok-string">'removeOnComplete=true làm mất khoá jobId ngay sau khi xong'</span>);
  <span class="tok-keyword">if</span> (!cfg.hasIdempotencyTable) errs.push(<span class="tok-string">'thiếu bảng notification_log có ràng buộc UNIQUE'</span>);
  <span class="tok-keyword">if</span> (!cfg.hasUnrecoverableGuard) errs.push(<span class="tok-string">'chưa tách lỗi vĩnh viễn bằng UnrecoverableError'</span>);
  console.log(<span class="tok-string">'[STATIC-AUDIT] '</span> + name + <span class="tok-string">': '</span> + (errs.length === 0 ? <span class="tok-string">'PASS (0 lỗi)'</span> : <span class="tok-string">'FAIL ('</span> + errs.length + <span class="tok-string">')'</span>));
}

<span class="tok-comment">// 8 cổng kiểm định sống chạy trên Redis thật (cổng 18621, --maxmemory-policy noeviction):</span>
<span class="tok-comment">// GATE-1 (Ch1): defaultJobOptions.priority=10 + trần lưu giữ removeOnComplete</span>
<span class="tok-comment">// GATE-2 (Ch2): SMTP 421 tạm thời tự lành ở lần 2; UnrecoverableError 550 -&gt; DLQ ngay lần 1</span>
<span class="tok-comment">// GATE-3 (Ch3): job replay khác jobId vẫn bị bảng SQLite notification_log (UNIQUE) chặn</span>
<span class="tok-comment">// GATE-4 (Ch4): 3 Queue instance riêng cùng gọi upsertJobScheduler('nightly-lab-report', ...) -&gt; activeSchedulers === 1</span>
<span class="tok-comment">// GATE-5 (Ch5): tạm dừng hàng đợi, chứng minh otp(p=1) chạy trước digest(p=10)</span>
<span class="tok-comment">// GATE-6 (Ch6): trùng (room_code, slot_key) rollback cả bookings lẫn outbox_events (0 dòng rác)</span>
<span class="tok-comment">// (Ch7 chọn broker là quyết định thiết kế nên không có cổng chạy — nằm ở ADR/README)</span>
<span class="tok-comment">// GATE-7 (Ch9): correlationId req-lf-2026-901 đi nguyên vẹn từ outbox -&gt; queue -&gt; log worker</span>
<span class="tok-comment">// GATE-8 (Ch8, chạy cuối vì worker.close() dừng worker): xác nhận noeviction + rút êm job đang dở</span></code></pre>

<p>Chạy thử Demo 1 ngay từ thư mục làm việc:</p>
<pre><code class="language-bash">node chay/job-10-4-tong-ket/01-kiem-dinh-checklist-10-chuong.mjs</code></pre>

<div class="out">=== PHẦN 1: MẪU MINH HOẠ LINTER CẤU HÌNH (auditStaticConfig — KHÔNG PHẢI BẰNG CHỨNG CHẠY THẬT) ===
[STATIC-AUDIT] Mẫu cấu hình lỗi giả lập (viết tay để thử linter): FAIL (5 lỗi)
  - redisPolicy=allkeys-lru (phải là noeviction)
  - thiếu defaultJobOptions.priority &gt; 0 (dính bẫy priority: 0)
  - removeOnComplete=true làm mất khoá jobId ngay sau khi xong
  - thiếu bảng notification_log có ràng buộc UNIQUE
  - chưa tách lỗi vĩnh viễn bằng UnrecoverableError
[STATIC-AUDIT] LabFlow Notify (nạp từ Redis/Queue/SQLite thật + 1 cờ review code): PASS (0 lỗi)

=== PHẦN 2: CHẠY 8 CỔNG KIỂM ĐỊNH SỐNG (CHƯƠNG 1 -&gt; CHƯƠNG 10) ===
[PASS] GATE-1 (Ch1 Topology &amp; Retention): defaultPriority=10, retention={"count":100}
[PASS] GATE-2 (Ch2 Retry + Unrecoverable + DLQ): tempAttempts=2, permAttempts=1, dlqWaiting=1
[PASS] GATE-3 (Ch3 Idempotency Guard): actualSent=1, blockedDup=1
[PASS] GATE-4 (Ch4 Scheduler Upsert Idempotency): queueInstances=3, upsertCalls=3, activeSchedulers=1
[PASS] GATE-5 (Ch5 Priority &amp; Limiter): order=otp(p=1) -&gt; digest(p=10)
[PASS] GATE-6 (Ch6 Atomic Outbox Rollback): firstCommit=true, dupRollback=true, outboxRows=1
[INFO] Ch7 (Chọn broker) là quyết định thiết kế nên không có cổng chạy — nằm ở ADR/README.
[PASS] GATE-7 (Ch9 CorrelationId Trace): traced=req-lf-2026-901 -&gt; job#7
[PASS] GATE-8 (Ch8 Redis noeviction + Graceful Close (chạy cuối)): policy=noeviction, slowDrained=true, closeMs=133ms, activeAfter=0

=== KẾT QUẢ CHECKLIST: 8/8 CỔNG ĐẠT ===</div>

<p>Hãy đọc kỹ ba chi tiết dễ gây hiểu nhầm trong output trên:</p>
<ul>
  <li><strong>Phần 1 chỉ là mẫu minh hoạ linter, không phải bằng chứng độc lập:</strong> Dòng <code>FAIL</code> dùng một object lỗi viết tay để minh hoạ cách hàm linter bắt 5 sai sót phổ biến; dòng <code>PASS</code> nạp giá trị thật từ <code>CONFIG GET maxmemory-policy</code>, <code>qEmail.defaultJobOptions</code> và <code>sqlite_master</code> (cộng 1 cờ review code sẽ được <code>GATE-2</code> kiểm sống ở Phần 2). Khi mang về dự án của bạn, đừng bao giờ truyền object viết tay rồi gọi đó là bằng chứng — hãy nạp cấu hình thật của hệ thống vào hàm linter.</li>
  <li><strong><code>GATE-4</code> thực sự chứng minh điều gì:</strong> Script mở 3 <code>Queue</code> instance riêng biệt cùng gọi đồng thời <code>upsertJobScheduler('nightly-lab-report', ...)</code> (mô phỏng 3 máy/container khởi động cùng lúc với chung một <code>schedulerId</code>) và xác nhận trong Redis chỉ để lại đúng <code>activeSchedulers=1</code>. (Để kiểm chứng nhiều worker process chạy song song thực thụ, bạn khởi chạy nhiều tiến trình worker trỏ vào cùng Redis.)</li>
  <li><strong>Vì sao Ch7 không có cổng chạy và vì sao Ch8 chạy ở <code>GATE-8</code> sau Ch9 (<code>GATE-7</code>):</strong> <strong>Ch7 là quyết định thiết kế nên không có cổng chạy; nó nằm ở ADR/README</strong> (so sánh BullMQ vs RabbitMQ/SQS/Kafka theo tải và ngân sách VPS). Còn ở Phần 2, gọi <code>await wEmail.close()</code> sẽ chờ job <code>slow-shutdown</code> rút êm (mất <code>133ms</code> trong lần chạy này) rồi dừng hẳn worker, nên cổng Ch8 <em>bắt buộc</em> phải đánh số cuối cùng (<code>GATE-8</code>) sau khi <code>GATE-7</code> (Ch9) đã truy vết xong <code>correlationId</code> trên worker còn đang sống.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tick checklist bằng trí nhớ thay vì chạy kiểm định tự động.</strong> Câu "em nhớ tuần trước nhóm có đặt <code>noeviction</code> và <code>defaultJobOptions</code> rồi" là nguồn gốc khiến lỗi cũ quay lại đúng ngày bảo vệ đồ án. Chỉ cần ai đó sửa <code>compose.yaml</code> hoặc thêm một hàng đợi mới mà quên <code>priority: 10</code>, sẽ không ai biết cho tới khi hệ thống trục trặc. Hãy gắn một lệnh <code>npm run verify:queues</code> (theo khuôn Demo 1) vào CI để mọi pull request đều tự chứng minh lại các bất biến.</p></div>

<h3>3. Biến LabFlow Notify thành gạch đầu dòng CV trung thực và GitHub README đọc 60 giây là hiểu</h3>
<p>Đa số CV sinh viên rơi vào một trong hai cái bẫy chết người: hoặc viết quá chung chung (<em>"Dùng BullMQ và Redis để gửi email chạy nền"</em> — nhà tuyển dụng không thấy chiều sâu kỹ thuật), hoặc tự bịa tải production không có thật (<em>"Xử lý 100.000 request/giây với 99,99% uptime"</em> — chỉ cần người phỏng vấn hỏi "em đo thế nào?" là gãy ngay sau 30 giây).</p>
<p>Nguyên tắc ghi điểm tuyệt đối rất đơn giản: <strong>đo thật hệ thống của mình ở môi trường cục bộ bằng script chạy lại được, ghi rõ phạm vi ("kiểm chứng qua bài kiểm thử lỗi cục bộ"), và nêu các bất biến cứng (0 sự kiện outbox thất lạc, chặn 2/2 replay trùng, tự phục hồi 3/3 lỗi tạm, dung lượng hash Redis đo thật)</strong>. <strong>Demo 2</strong> chạy trọn một tổ hợp tải hỗn hợp của LabFlow Notify (12 đơn đặt phòng, 3 lỗi tạm SMTP <code>421</code>, 1 thông điệp độc SMTP <code>550</code>, 2 bản replay trùng, 2 lượt đổi lịch, cùng 3 job resize ảnh trên làn riêng) rồi xuất thẳng <strong>Evidence Packet (gói bằng chứng)</strong> dùng được ngay cho README.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-10-4-tong-ket/02-tao-bang-chung-cho-cv-va-readme.mjs (vòng lặp đo cốt lõi)</span>
<span class="tok-comment">// 1) Ghi nguyên tử 12 đơn + outbox (8 đơn thường, 3 lỗi tạm SMTP 421, 1 lỗi cứng SMTP 550)</span>
<span class="tok-comment">// 2) Relay đẩy sang lf104-ev-email; đặt 2 lịch nhắc 24h trễ trên lf104-ev-reminders</span>
<span class="tok-comment">// 3) Đổi lịch BK-EV-01 &amp; BK-EV-02 (v1 -&gt; v2): gỡ job trễ cũ, đặt job trễ v2</span>
<span class="tok-comment">// 4) Bơm 2 replay trùng + 3 job media trên làn riêng lf104-ev-media (concurrency: 1)</span>
<span class="tok-comment">// 5) Tính p50/p95 cục bộ và đo MEMORY USAGE thật của 1 job hash đã hoàn tất trong Redis</span>
<span class="tok-keyword">const</span> sampleJobBytes = <span class="tok-keyword">await</span> conn.call(<span class="tok-string">'MEMORY'</span>, <span class="tok-string">'USAGE'</span>, <span class="tok-string">'bull:lf104-ev-email:'</span> + sampleJobId);
console.log(<span class="tok-string">'emailLatencyLocal : p50='</span> + percentile(emailLatencies, 50) + <span class="tok-string">'ms, p95='</span> + percentile(emailLatencies, 95) + <span class="tok-string">'ms'</span>);
console.log(<span class="tok-string">'redisJobHashBytes : '</span> + sampleJobBytes + <span class="tok-string">' bytes'</span>);</code></pre>

<div class="out">=== LABFLOW NOTIFY — GÓI BẰNG CHỨNG ĐO THẬT (MÔI TRƯỜNG CỤC BỘ) ===
runtime           : Node v26.8.1, platform=darwin/arm64
workloadElapsedMs : 202ms (12 bookings + 2 replays + 2 reschedules + 3 media jobs)
bookingsCommitted : 12 | outboxPendingAfter: 0
emailDelivery     : uniqueSent=11/11, transientRecovered=3/3, duplicatesBlocked=2/2
dlqQuarantined    : 1/1 (SMTP_550_PERMANENT isolated on attempt 1)
reminders         : cancelledOld=2/2, scheduledV2Delayed=2/2
mediaBulkhead     : processed=3/3 (separate queue concurrency=1)
emailLatencyLocal : p50=28ms, p95=80ms (n=11 email từ 12 đơn, mock SMTP 12ms — không đưa p95 lên CV)
redisJobHashBytes : 1052 bytes (MEMORY USAGE bull:lf104-ev-email:1)
--- GỢI Ý GẠCH ĐẦU DÒNG CV / README (TRUNG THỰC, KHÔNG BỊA TẢI PRODUCTION) ---
- Built 4+1 BullMQ/Redis queue architecture with SQL Outbox and UNIQUE notification_log; verified 0 lost outbox events, 2/2 duplicate replays blocked, and 3/3 transient SMTP 421 recoveries in local chaos tests.
- Isolated CPU-bound image resize jobs onto a dedicated concurrency-1 queue and measured ~1052 B per job hash in Redis under maxmemory-policy noeviction.</div>

<p>Có một chi tiết rất sắc bén trong output trên: ở <a href="/courses/background-jobs/learn?lessonSlug=job-10-1-thiet-ke">Bài 10.1</a>, một job hash đang chờ đo được <code>788–827 bytes</code>, còn ở đây một job hash <em>đã hoàn tất</em> đo được <code>1052 bytes</code> vì BullMQ lưu thêm <code>returnvalue</code>, <code>processedOn</code>, <code>finishedOn</code> và các tuỳ chọn đã tuần tự hoá ngay trong hash Redis đó. Nếu phỏng vấn viên hỏi về ước lượng RAM Redis mà bạn chỉ ra được khác biệt giữa job đang chờ và job đã hoàn tất, họ biết ngay bạn đã thực sự chạm tay vào Redis chứ không đọc slide.</p>

<div class="callout warn"><p><strong>Cảnh báo cụ thể về độ trễ <code>p50/p95</code>:</strong> Số <code>p50=28ms, p95=80ms</code> ở trên chỉ đo trên <strong>mẫu rất nhỏ <code>n=11</code> email gửi thành công (từ 12 đơn đặt phòng, vì 1 đơn bị đẩy vào DLQ do SMTP <code>550</code>) với mock SMTP <code>12ms</code></strong> (<code>sleep(12)</code>) — chỉ một vài job bị backoff SMTP <code>421</code> đã kéo vọt <code>p95</code>. Vì vậy <strong>KHÔNG dùng <code>p95</code> làm số liệu trên CV</strong> (để ý cả các gạch CV mẫu ở trên và bảng dưới đều không đưa <code>p95</code>). Trên CV hãy ưu tiên bất biến đúng đắn (<code>0</code> mất outbox, chặn <code>2/2</code> replay, phục hồi <code>3/3</code> lỗi tạm) và dấu chân RAM Redis; nếu có ghi độ trễ vào phụ lục README thì bắt buộc phải ghi rõ <code>n=11</code> và <code>mock SMTP 12ms</code>.</p></div>

<p>So sánh cách viết gạch đầu dòng CV yếu với cách viết mạnh và trung thực dựa trên LabFlow Notify (nếu bạn làm một trong bốn biến thể <strong>ClinicRemind</strong>, <strong>ShopPulse</strong>, <strong>CourseMail</strong> hay <strong>DevDeploy Notifier</strong> từ <a href="/courses/background-jobs/learn?lessonSlug=job-0-8-bat-dau-tai-day">Bài 0.8</a>, chỉ cần đổi tên nghiệp vụ cho khớp):</p>

<table>
  <thead>
    <tr>
      <th>Gạch đầu dòng CV yếu (chung chung hoặc bịa số)</th>
      <th>Gạch đầu dòng CV mạnh, trung thực (có code trong repo chứng minh)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>"Dùng BullMQ và Redis để gửi email chạy nền."</td>
      <td>"Thiết kế phân làn 4+1 hàng đợi BullMQ/Redis tách email I/O (có ưu tiên + rate limiter) khỏi resize ảnh nặng CPU (vách ngăn concurrency=1) để không làm nghẽn OTP."</td>
    </tr>
    <tr>
      <td>"Đảm bảo gửi email đúng một lần (exactly-once) chịu tải 50k req/s." <em>(Cờ đỏ: phát biểu sai bản chất!)</em></td>
      <td>"Loại bỏ lỗi mất sự kiện dual-write bằng SQL Transactional Outbox và chặn gửi trùng dưới cơ chế at-least-once nhờ ràng buộc <code>UNIQUE</code> trên <code>notification_log</code> (đã kiểm chứng 0 mất sự kiện, chặn 2/2 replay trùng bằng test tự động)."</td>
    </tr>
    <tr>
      <td>"Triển khai dự án bằng Docker Compose."</td>
      <td>"Đóng gói API, Outbox Relay và hai nhóm worker tách biệt trong Docker Compose với Redis <code>noeviction</code>, tắt êm <code>SIGTERM</code> và diễn tập sự cố chạy lại được (<code>SIGKILL</code>, SMTP <code>421/550</code>, Redis <code>OOM</code>)."</td>
    </tr>
  </tbody>
</table>

<p>Đi kèm với CV, hãy chuẩn bị một tệp <strong>GitHub README 5 mục</strong> để tech lead (trưởng nhóm kỹ thuật) lướt qua trong 60 giây là thấy rõ năng lực của bạn <em>(mẫu minh hoạ — chỉnh lại đường dẫn cho khớp repo của bạn)</em>:</p>
<pre><code class="language-text"># LabFlow Notify — Hệ thống việc chạy nền bền bỉ cho App Đặt Phòng Lab (Node.js + BullMQ + Redis)

## 1. Kiến trúc (Vì sao chọn 4+1 hàng đợi + Outbox)
[Dán sơ đồ: Express -&gt; Postgres (bookings + outbox_events) -&gt; Relay -&gt; BullMQ (4+1) -&gt; worker-io / worker-media]
- Vì sao chọn BullMQ trên Redis thay vì Kafka: vận hành trên 1 VPS 6 GB, cần delay/priority/huỷ từng job, nhóm nhỏ.

## 2. Chạy thử một lệnh (Không lộ bí mật production)
docker compose --profile dev up -d   # Postgres, Redis (noeviction), Mailpit (:8025), API, Workers
npm run verify:queues                # Chạy bộ kiểm định 8 cổng + diễn tập lỗi

## 3. Bất biến đã kiểm chứng (Số đo cục bộ tái hiện được)
- Rollback Outbox: 0 sự kiện mồ côi khi trùng khung giờ đặt phòng
- Idempotency: chặn 2/2 bản replay trùng bằng UNIQUE(idempotency_key)
- Cô lập lỗi: SMTP 421 tự phục hồi; SMTP 550 đẩy thẳng DLQ ngay lần thử 1
- Dấu chân Redis: ~1,05 KB mỗi job hash hoàn tất (MEMORY USAGE), có trần removeOnComplete/Fail

## 4. Quyết định thiết kế &amp; Đánh đổi chính (Tóm tắt ADR)
- Chống trùng 2 lớp (BullMQ jobId + DB UNIQUE) vì removeOnComplete xoá khoá Redis sau khi xong
- Phiên bản payload (v: 1 -&gt; v: 2) kèm bộ chuyển đổi để rolling deploy không sập job delayed cũ

## 5. Các kịch bản Game Day đã diễn tập
- Drill 1A: SIGKILL worker-media giữa lúc resize -&gt; phục hồi stalled, 0 tệp R2 mồ côi
- Drill 1B: Bão lỗi SMTP 421/550 -&gt; replay DLQ có chọn lọc không gửi lại lỗi vĩnh viễn
- Drill 2: Ép Redis noeviction chạm OOM -&gt; HTTP đặt phòng vẫn trả 201 qua Outbox, xả bù sau dọn RAM</code></pre>

<h3>4. Kể câu chuyện dự án khi phỏng vấn — và đứng vững trước 3 cú hỏi vặn xoáy nhất</h3>
<p>Khi người phỏng vấn mở lời <em>"Em hãy kể về phần backend khó nhất em từng tự làm"</em>, đừng kể lan man theo cây thư mục (<code>controllers</code>, <code>services</code>, <code>models</code>). Hãy bám sát <strong>Khung kể chuyện dự án 4 nhịp (4-Beat Story Arc)</strong> gói gọn trong 90 giây:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nhịp 1 (15s)</span><span class="lz-t">Bối cảnh &amp; Nỗi đau</span><span class="lz-d">Nêu thứ gì hỏng khi chạy đồng bộ: SMTP chậm, resize ảnh nặng, Cloudflare cắt sau ~100–125s, và mất email nếu Redis lỗi sau khi lưu DB.</span></div>
  <div class="lz-step"><span class="lz-k">Nhịp 2 (30s)</span><span class="lz-t">Kiến trúc &amp; Lý do</span><span class="lz-d">Nói ngắn gọn phân làn 4+1 BullMQ, SQL Outbox, chống trùng 2 lớp, và vì sao chọn BullMQ thay vì Kafka trên một VPS nhỏ.</span></div>
  <div class="lz-step"><span class="lz-k">Nhịp 3 (30s)</span><span class="lz-t">Sự cố &amp; Cách chữa</span><span class="lz-d">Kể một tình huống lỗi đã tự diễn tập (đổi lịch chồng nhau, Redis OOM hoặc <code>SIGKILL</code>) và bất biến giữ dữ liệu an toàn.</span></div>
  <div class="lz-step"><span class="lz-k">Nhịp 4 (15s)</span><span class="lz-t">Bằng chứng &amp; Bước tới</span><span class="lz-d">Nêu số liệu đo thật trung thực từ bộ diễn tập cục bộ và chỉ ra 1 nâng cấp thực tế nếu tải tăng gấp 10 lần.</span></div>
</div>

<p>Tập nói thành tiếng đoạn <strong>trình bày 90 giây bằng tiếng Anh</strong> dưới đây (dành riêng cho bạn chuẩn bị phỏng vấn OJT FPT Software hoặc dự án outsourcing — câu ngắn, chủ động, từ vựng kỹ thuật quen thuộc giúp người yếu tiếng Anh vẫn nói trôi chảy mà không cần ngữ pháp cầu kỳ):</p>

<pre><code class="language-text">[KỊCH BẢN NÓI TIẾNG ANH 90 GIÂY — ĐỌC THÀNH TIẾNG 3 LẦN, CÂU NGẮN RÕ Ý]
"In my lab-booking project LabFlow, creating a booking originally triggered emails and
image resizing inside the HTTP request. That caused slow responses and risked losing
notifications if SMTP timed out.

To fix this, I built LabFlow Notify using BullMQ on Redis with four active queues plus a
dead-letter queue. I separated fast I/O emails with priority and rate limiting from
CPU-heavy image resizing on a concurrency-1 worker so bulk uploads never block login OTPs.

Because writing to Postgres and Redis in two steps can lose events, I used the
Transactional Outbox pattern: bookings and outbox events commit in one database
transaction, and a relay pushes them to BullMQ. Since queue delivery is at-least-once,
the email worker writes a UNIQUE idempotency key in notification_log before calling
SMTP, so retries or replays never send duplicate emails.

Before finishing, I ran automated failure drills: killing a worker with SIGKILL,
simulating SMTP 421 and 550 errors, and pushing Redis with noeviction to OOM. Bookings
still returned 201 through the Outbox, permanent 550 errors went straight to the DLQ via
UnrecoverableError, and zero duplicate emails were sent. If load grows 10x later, I can
scale worker-io horizontally or swap the relay target to SQS or Kafka without changing
the booking API."</code></pre>

<p>Ngay sau khi bạn kể xong 90 giây, một anh senior sắc sảo sẽ vặn thẳng vào các góc khuất của <em>chính</em> thiết kế bạn vừa nêu. <strong>Demo 3</strong> chạy chứng minh trực tiếp trên BullMQ 5 + Redis + SQLite cách LabFlow Notify đứng vững trước <strong>3 cú hỏi vặn khó nhất khi bảo vệ dự án</strong>:</p>
<ol>
  <li><strong>Cú vặn 1 — Đổi lịch hai lần liên tiếp (<code>v1 &rarr; v2 &rarr; v3</code>):</strong> Nếu sinh viên đổi giờ đặt phòng hai lần trong một giây, đúng lúc một job nhắc lịch <code>v1</code> cũ vừa lọt sang trạng thái <code>active</code> thì sao? Gọi <code>job.remove()</code> theo <code>jobId</code> có phiên bản chỉ gỡ được các job còn đang ở <code>delayed</code> hoặc <code>waiting</code> — nó <strong>KHÔNG gỡ được job đang <code>active</code></strong> (vì job đang bị worker khoá lock). Chính vì <code>job.remove()</code> một mình là chưa đủ nên LabFlow phải ghép thêm lớp kiểm tra <code>bookings.version</code> trong DB ngay đầu Reminder Worker — nhờ đó job <code>v1</code> đang chạy dở tự thấy lệch phiên bản và bỏ qua sạch (<code>SKIP-STALE</code>), để chỉ đúng <code>v3</code> được gửi.</li>
  <li><strong>Cú vặn 2 — Ảo tưởng "có <code>jobId</code> rồi thì cần gì bảng <code>notification_log</code>?":</strong> Khi bạn bật <code>removeOnComplete: true</code>, ngay lúc job đầu tiên xong, Redis xoá sạch khoá job đó. Nếu Relay hoặc webhook replay lại đúng <code>jobId</code> đó, BullMQ vẫn cho chạy lại lần 2 bình thường! Demo 3 chứng minh <code>workerExecutions=2</code> nhưng nhờ lớp chặn thứ hai <code>notification_log</code> nên <code>providerEmailsSent=1</code>.</li>
  <li><strong>Cú vặn 3 — Đổi định dạng payload lúc deploy (job <code>delayed</code> <code>v: 1</code> vs Worker <code>v: 2</code>):</strong> Bạn deploy Worker <code>v: 2</code> đọc trường <code>recipient</code>, <code>channel</code>, <code>locale</code> trong khi hàng trăm job nhắc lịch 24h đang ngủ trong Redis vẫn mang payload <code>v: 1</code> (chỉ có trường <code>email</code>)? Bộ chuyển đổi <code>normalizeEmailPayload()</code> nâng cấp <code>v: 1</code> tại chỗ giúp cả job cũ lẫn job mới chạy mượt với <code>schemaFailed=0</code>.</li>
</ol>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-10-4-tong-ket/03-dien-tap-hoi-dap-du-an-live.mjs (trích bộ chuyển đổi ở Probe 3)</span>
<span class="tok-keyword">function</span> normalizeEmailPayload(raw) {
  <span class="tok-keyword">if</span> (raw.v === 2) <span class="tok-keyword">return</span> { ...raw, adaptedFrom: <span class="tok-keyword">null</span> };
  <span class="tok-keyword">return</span> {
    v: 2,
    bookingId: raw.bookingId,
    recipient: raw.email,
    channel: <span class="tok-string">'email'</span>,
    locale: <span class="tok-string">'vi'</span>,
    adaptedFrom: <span class="tok-string">'v1'</span>,
  };
}
<span class="tok-comment">// Probe 1: đổi lịch v1 -&gt; v2 -&gt; v3 + 1 job v1 đang lọt vào xử lý bị chặn bởi version DB</span>
<span class="tok-comment">// Probe 2: replay cùng jobId sau removeOnComplete: true -&gt; lần chạy #2 bị notification_log chặn</span>
<span class="tok-comment">// Probe 3: Worker v2 xử lý cả job delayed v1 cũ lẫn job v2 mới với schemaFailed=0</span></code></pre>

<div class="out">=== PROBE 1: ĐỔI LỊCH HAI LẦN LIÊN TIẾP (v1 -&gt; v2 -&gt; v3) ===
  [SKIP-STALE] jobId=rem-BK-801-v1-in-flight mang version=1, DB đang là version=3
  [SEND-OK]    jobId=rem-BK-801-v3 khớp DB version=3
-&gt; KẾT QUẢ PROBE 1: remindersDelivered=1 (v3), staleSkipped=1

=== PROBE 2: jobId + removeOnComplete: true VS KHOÁ DB notification_log ===
  [EXEC #1] jobId=confirm-BK-802-v1 gửi email thật tới nhà cung cấp
  [EXEC #2] jobId=confirm-BK-802-v1 bị BullMQ cho chạy lại -&gt; notification_log CHẶN gửi trùng
-&gt; KẾT QUẢ PROBE 2: workerExecutions=2, providerEmailsSent=1, idempotentSkips=1

=== PROBE 3: ROLLING DEPLOY — WORKER v2 ĐỌC JOB DELAYED v1 CÒN NẰM TRONG REDIS ===
  [ADAPTED] booking=BK-803 recipient=sv1@fpt.edu.vn locale=vi adaptedFrom=v1
  [ADAPTED] booking=BK-804 recipient=sv2@fpt.edu.vn locale=en adaptedFrom=native-v2
-&gt; KẾT QUẢ PROBE 3: legacyV1Handled=1, nativeV2Handled=1, schemaFailed=0</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đổi cấu trúc payload job trong một lần deploy cắt ngang.</strong> Nếu bạn đổi tên trường <code>email</code> thành <code>recipient</code> ở Worker <code>v2</code> rồi deploy thẳng trong lúc hàng trăm job nhắc lịch 24h vẫn đang nằm ở <code>delayed</code> theo khuôn <code>v1</code>, sáng hôm sau toàn bộ nhắc lịch cũ sẽ nổ <code>TypeError</code> và tràn sang DLQ. Hãy luôn tuân thủ quy tắc <strong>expand-and-contract (mở rộng trước, thu hẹp sau)</strong> đã học ở <a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Bài 8.4</a>: deploy Worker hiểu cả <code>v: 1</code> lẫn <code>v: 2</code> trước, sau đó mới đổi Producer sang phát <code>v: 2</code>, và chỉ xoá nhánh <code>v: 1</code> khi toàn bộ job cũ đã hết hạn.</p></div>

<h3>5. Tự chấm Rubric bảo vệ đồ án 100 điểm &amp; bản đồ học tiếp sau khoá này</h3>
<p>Trước khi nộp LabFlow Notify làm đồ án SWP391 hoặc ghim repo lên đầu trang GitHub để rải CV OJT, hãy tự chấm điểm một cách thẳng thắn theo <strong>Capstone Defense Rubric (bảng tiêu chí bảo vệ dự án 100 điểm)</strong> gồm 5 trụ cột &times; 20 điểm (ngưỡng sẵn sàng &ge; 85/100):</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Kiến trúc &amp; Phân làn (20 điểm)</div><div class="lz-nsub">Tách vách ngăn hàng đợi I/O vs CPU (R1) + <code>defaultJobOptions.priority</code> và trần lưu giữ Redis (R2).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tin cậy &amp; Toàn vẹn (20 điểm)</div><div class="lz-nsub">SQL Outbox nguyên tử (R3) + chống trùng 2 lớp (<code>notification_log</code>) &amp; DLQ dừng nhanh lỗi cứng (R4).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Lịch định kỳ &amp; Tiến hoá (20 điểm)</div><div class="lz-nsub"><code>upsertJobScheduler</code> có múi giờ không chạy trùng (R5) + bộ chuyển đổi payload <code>v: 1 &rarr; v: 2</code> (R6).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Vận hành &amp; An toàn (20 điểm)</div><div class="lz-nsub">Xác nhận sống Redis <code>noeviction</code> (R7) + tắt êm <code>SIGTERM</code> và hộp cát dev Mailpit/R2 (R8).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Bằng chứng &amp; Kể chuyện (20 điểm)</div><div class="lz-nsub">Truy vết <code>correlationId</code> + báo cáo Game Day (R9) + README số đo trung thực &amp; bài nói 90 giây (R10).</div></div></div>
</div>

<p><strong>Demo 4</strong> là một <strong>công cụ tự rà soát nội bộ</strong> kết hợp <strong>3 tiêu chí kiểm sống trên Redis/BullMQ</strong> (<code>R2</code>, <code>R5</code>, <code>R7</code>) với <strong>7/10 cờ tự khai</strong> (<code>R1</code>, <code>R3</code>, <code>R4</code>, <code>R6</code>, <code>R8</code>, <code>R9</code>, <code>R10</code>) mà bạn tự bật/tắt trung thực sau khi soát repo của mình. Dưới đây script minh hoạ so sánh một bản nháp giữa kỳ thiếu 3 hạng mục hay bị hỏi vặn (<code>70/100 — CHƯA ĐẠT</code>) với bản tự rà soát hoàn chỉnh (<code>100/100</code>). <strong>Lưu ý quan trọng:</strong> vì 7/10 tiêu chí là cờ tự khai, tuyệt đối <em>không</em> đưa con số "100/100" làm bằng chứng trên CV hay README — hãy dẫn output kiểm định chạy thật của Demo 1–3.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-10-4-tong-ket/04-cham-diem-rubric-bao-ve-capstone.mjs (trích đoạn kiểm tra sống + chấm điểm)</span>
<span class="tok-keyword">const</span> policyRes = <span class="tok-keyword">await</span> conn.config(<span class="tok-string">'GET'</span>, <span class="tok-string">'maxmemory-policy'</span>);
<span class="tok-keyword">const</span> liveNoeviction = policyRes[1] === <span class="tok-string">'noeviction'</span>;
<span class="tok-keyword">await</span> qCheck.upsertJobScheduler(<span class="tok-string">'nightly-check'</span>, { pattern: <span class="tok-string">'0 2 * * *'</span>, tz: <span class="tok-string">'Asia/Ho_Chi_Minh'</span> }, { name: <span class="tok-string">'report.nightly'</span>, data: { v: 1 } });
<span class="tok-keyword">const</span> liveSchedulerOk = (<span class="tok-keyword">await</span> qCheck.getJobSchedulersCount()) === 1;
<span class="tok-keyword">const</span> liveBoundedOk = qCheck.defaultJobOptions?.priority === 10 &amp;&amp; <span class="tok-keyword">typeof</span> qCheck.defaultJobOptions?.removeOnComplete === <span class="tok-string">'object'</span>;
<span class="tok-comment">// Chỉ 3/10 tiêu chí (R2, R5, R7) được kiểm sống; 7/10 tiêu chí [SELF] là cờ tự khai để tự rà soát nội bộ</span></code></pre>

<div class="out">[LIVE-PROBE] redisPolicy=noeviction, schedulerCountOk=true, defaultOptsOk=true

=== TỰ CHẤM RUBRIC NỘI BỘ: Bản nháp giữa kỳ (còn thiếu 3 hạng mục hay bị hỏi vặn) ===
  [+10] [SELF] R1 | 1. Kiến trúc &amp; Phân làn -&gt; Tách làn I/O và CPU (không dồn 1 hàng đợi)
  [+10] [LIVE] R2 | 1. Kiến trúc &amp; Phân làn -&gt; Đặt defaultJobOptions.priority và trần removeOnComplete/Fail
  [+10] [SELF] R3 | 2. Tin cậy &amp; Toàn vẹn dữ liệu -&gt; Ghi đơn + outbox trong cùng transaction DB
  [  0] [SELF] R4 | 2. Tin cậy &amp; Toàn vẹn dữ liệu -&gt; Chống trùng 2 lớp (notification_log UNIQUE) + DLQ cho lỗi vĩnh viễn
  [+10] [LIVE] R5 | 3. Lịch định kỳ &amp; Tiến hoá schema -&gt; Dùng upsertJobScheduler có múi giờ (activeSchedulers=1)
  [  0] [SELF] R6 | 3. Lịch định kỳ &amp; Tiến hoá schema -&gt; Payload có trường v: 1 và bộ chuyển đổi tương thích ngược
  [+10] [LIVE] R7 | 4. Vận hành &amp; An toàn production -&gt; Redis sống xác nhận maxmemory-policy = noeviction
  [+10] [SELF] R8 | 4. Vận hành &amp; An toàn production -&gt; Tắt êm SIGTERM + khoá Mailpit/R2 hộp cát khi dev/test
  [  0] [SELF] R9 | 5. Kiểm chứng &amp; Kể chuyện phỏng vấn -&gt; Có correlationId xuyên tuyến + báo cáo diễn tập sự cố thật
  [+10] [SELF] R10 | 5. Kiểm chứng &amp; Kể chuyện phỏng vấn -&gt; README có sơ đồ + số đo trung thực + bài trình bày 90 giây VI/EN
-&gt; TỔNG ĐIỂM TỰ CHẤM: 70/100 (kiểm sống: 3/3, tự khai: 4/7) | KẾT LUẬN: CHUA DAT — CAN BO SUNG TRUOC KHI NOP
-&gt; HẠNG MỤC CÒN THIẾU:
   * R4 [SELF]: Chống trùng 2 lớp (notification_log UNIQUE) + DLQ cho lỗi vĩnh viễn
   * R6 [SELF]: Payload có trường v: 1 và bộ chuyển đổi tương thích ngược
   * R9 [SELF]: Có correlationId xuyên tuyến + báo cáo diễn tập sự cố thật

=== TỰ CHẤM RUBRIC NỘI BỘ: LabFlow Notify hoàn chỉnh (bản chốt Chương 10) ===
  [+10] [SELF] R1 | 1. Kiến trúc &amp; Phân làn -&gt; Tách làn I/O và CPU (không dồn 1 hàng đợi)
  [+10] [LIVE] R2 | 1. Kiến trúc &amp; Phân làn -&gt; Đặt defaultJobOptions.priority và trần removeOnComplete/Fail
  [+10] [SELF] R3 | 2. Tin cậy &amp; Toàn vẹn dữ liệu -&gt; Ghi đơn + outbox trong cùng transaction DB
  [+10] [SELF] R4 | 2. Tin cậy &amp; Toàn vẹn dữ liệu -&gt; Chống trùng 2 lớp (notification_log UNIQUE) + DLQ cho lỗi vĩnh viễn
  [+10] [LIVE] R5 | 3. Lịch định kỳ &amp; Tiến hoá schema -&gt; Dùng upsertJobScheduler có múi giờ (activeSchedulers=1)
  [+10] [SELF] R6 | 3. Lịch định kỳ &amp; Tiến hoá schema -&gt; Payload có trường v: 1 và bộ chuyển đổi tương thích ngược
  [+10] [LIVE] R7 | 4. Vận hành &amp; An toàn production -&gt; Redis sống xác nhận maxmemory-policy = noeviction
  [+10] [SELF] R8 | 4. Vận hành &amp; An toàn production -&gt; Tắt êm SIGTERM + khoá Mailpit/R2 hộp cát khi dev/test
  [+10] [SELF] R9 | 5. Kiểm chứng &amp; Kể chuyện phỏng vấn -&gt; Có correlationId xuyên tuyến + báo cáo diễn tập sự cố thật
  [+10] [SELF] R10 | 5. Kiểm chứng &amp; Kể chuyện phỏng vấn -&gt; README có sơ đồ + số đo trung thực + bài trình bày 90 giây VI/EN
-&gt; TỔNG ĐIỂM TỰ CHẤM: 100/100 (kiểm sống: 3/3, tự khai: 7/7) | KẾT LUẬN: SAN SANG BAO VE / PHONG VAN

[LƯU Ý] 7/10 tiêu chí [SELF] là cờ tự khai để rà soát nội bộ — KHÔNG dùng điểm "100/100" làm bằng chứng trên CV.</div>

<p>Khi dự án cuối khoá đã vượt mốc 85/100, bạn nên đi tiếp theo nhánh nào trên bản đồ học tập? Hãy chọn đúng nhánh khớp mục tiêu gần nhất của mình:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước tới (OJT)</span><span class="lz-t">Phỏng vấn &amp; Tiếng Anh</span><span class="lz-d">Hoàn thiện <a href="/courses/interview-prep">IT Interview Prep</a> (<a href="/courses/interview-prep/learn?lessonSlug=pv-9-4-tong-ket">9.4 Checklist sẵn sàng phỏng vấn</a>) và <a href="/courses/tieng-anh-ky-thuat-di-lam">Tiếng Anh kỹ thuật đi làm</a> (<a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-6-2-demo">6.2 Demo cho khách</a>) để luyện nói trôi chảy.</span></div>
  <div class="lz-step"><span class="lz-k">Bước tới (Vận hành)</span><span class="lz-t">VPS, Giám sát &amp; Test</span><span class="lz-d">Đào sâu triển khai và quan sát thực chiến ở <a href="/courses/deploy-vps">Deploy lên VPS</a>, <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a> và <a href="/courses/testing">Testing</a>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước tới (Mở rộng)</span><span class="lz-t">Phân tán &amp; Sự kiện lớn</span><span class="lz-d">Khi hệ thống vượt khỏi một VPS Redis, bạn sẽ học tiếp ở <a href="/courses/kafka">Apache Kafka</a>, <a href="/courses/distributed-systems">Distributed Systems</a>, <a href="/courses/system-design">System Design</a> và <a href="/courses/incident-response">Incident Response</a> (các khoá đang hoàn thiện).</span></div>
  <div class="lz-step"><span class="lz-k">Lộ trình</span><span class="lz-t">Đánh dấu mốc tiến độ</span><span class="lz-d">Gạch xanh các mốc việc chạy nền trên <a href="/roadmap/nodejs">/roadmap/nodejs</a>, <a href="/roadmap/backend">/roadmap/backend</a>, <a href="/roadmap/fullstack">/roadmap/fullstack</a> và <a href="/roadmap/system-design">/roadmap/system-design</a>.</span></div>
</div>

<h3>6. Tình huống "Nếu… thì sao?", bài học thật từ cuongthai.com, sự cố có nguồn &amp; góc nhìn kẻ xấu</h3>
<p>Trước khi bước vào phòng phỏng vấn hoặc hội đồng bảo vệ, hãy tự thử phản xạ trước 4 tình huống "nếu… thì sao?" rất hay gặp:</p>
<ul>
  <li><strong>Nếu phỏng vấn viên hỏi về Kafka hay RabbitMQ trong khi bạn mới dựng LabFlow Notify trên BullMQ?</strong> Đừng bao giờ chém gió. Hãy trả lời thẳng thắn: <em>"Em dựng LabFlow Notify trên BullMQ vì dự án chạy trên một VPS 6 GB và cần delay/huỷ từng job nhắc lịch. Qua bảng so sánh ở Chương 7, em hiểu Kafka mạnh ở nhật ký sự kiện nhiều nhóm đọc lại còn RabbitMQ mạnh ở định tuyến exchange phức tạp — em chưa vận hành Kafka trên production nên nếu đội dùng Kafka em sẽ bắt đầu từ việc đo partition và consumer-group lag thật kỹ."</em> Trung thực kèm tư duy đánh đổi luôn thắng sự tự tin giả.</li>
  <li><strong>Nếu bạn chưa có điều kiện deploy LabFlow Notify lên VPS trả phí thật?</strong> Hoàn toàn ổn! Hãy nói thật rằng bạn đã chạy trọn bộ Docker Compose và các buổi diễn tập lỗi ngay trên máy cá nhân (macOS/Linux), mở output kiểm định thật cho họ xem, rồi trình bày rõ cách sẽ triển khai sau Nginx + Cloudflare trên VPS 6 GB (không mở cổng Redis ra ngoài, ghim ảnh theo commit SHA, chạy smoke-test sau deploy).</li>
  <li><strong>Nếu đồ án nhóm SWP391 dùng Spring Boot/Java thay vì Node.js?</strong> Mọi mẫu kiến trúc trong khoá này chuyển sang Java nguyên vẹn 1-đối-1: Transactional Outbox trên Postgres vẫn nằm trong <code>@Transactional</code>, chống trùng vẫn cần bảng <code>UNIQUE</code>, còn RabbitMQ/SQS thay vai BullMQ với đúng tư duy retry/DLQ/tắt êm.</li>
  <li><strong>Nếu phỏng vấn viên hỏi "Điểm yếu lớn nhất còn tồn tại trong LabFlow Notify của em là gì?"</strong> Luôn chuẩn bị sẵn một câu trả lời thật có chiều sâu: ví dụ <em>"Outbox Relay kiểu polling (hỏi lặp) trên SQLite/Postgres sẽ tạo độ trễ quét và tải đọc CSDL khi lưu lượng tăng mạnh — nếu lên tải gấp 10 lần, em sẽ cân nhắc đánh thức bằng Postgres <code>LISTEN/NOTIFY</code> hoặc chuyển sang CDC (như Debezium), đồng thời tách riêng Redis cho hàng đợi khỏi Redis cho cache."</em> Tự chỉ ra được điểm nghẽn của chính mình là dấu hiệu trưởng thành mà phỏng vấn viên rất thích.</li>
</ul>

<div class="note-ct"><strong>Những chuyện thật trên <code>cuongthai.com</code> nhắc bạn nhớ vì sao từng dòng trong Checklist đều có lý do:</strong>
<ul>
  <li><strong>Trần timeout ngoài đời thật:</strong> Cloudflare cắt thẳng các request quá khoảng <code>100–125 giây</code> bằng lỗi <code>524</code> — minh chứng sống cho việc tác vụ AI hay xử lý media chạy lâu bắt buộc phải chuyển sang stream hoặc hàng đợi chạy nền.</li>
  <li><strong>Việc chạy trùng là chuyện có thật (19–20/08/2026):</strong> Nhiều phiên phát hành app desktop bấm chồng nhau gây <code>11 lần tăng số phiên bản trong 4,5 giờ</code>, có bản tăng rồi không bao giờ phát hành và có bản bị dựng trùng hai lượt — vì <code>concurrency:</code> của GitHub Actions chỉ <em>xếp hàng</em> chứ không <em>chặn</em> việc trùng. Cách sửa cuối cùng là chốt kiểm một cửa trước khi dựng cộng chốt kiểm thứ hai ngay trong workflow — y hệt tư duy chống trùng 2 lớp của BullMQ + <code>notification_log</code>.</li>
  <li><strong>Hộp cát môi trường cứu danh tiếng (10/10/2026):</strong> Chạy dev/test bằng khoá thật từng để lại <code>98</code> tệp rác trên bucket R2 production và bắn email báo cáo thật tới địa chỉ giả gây hàng chục thư trả về. Đó là lý do LabFlow Notify khoá chặt Mailpit và hộp cát lưu trữ mỗi khi <code>NODE_ENV !== 'production'</code>.</li>
  <li><strong>Kỷ luật deploy (18/08/2026 &amp; 23/09/2026):</strong> Dựng nhầm Dockerfile Alpine/musl cho Prisma glibc từng gây <code>502</code> khoảng 7 phút dù build xanh; một lượt khác sập vì <code>no space left on device</code> lúc đĩa còn <code>1,8 GB</code>; còn đẩy <code>HEAD</code> thay vì đúng SHA vừa deploy làm lọt <code>26</code> commit chưa triển khai. Mọi bài học ấy đều đã được khoá vào checklist Chương 8–10.</li>
  <li><strong>Lease và heartbeat ngoài đời:</strong> Hệ thống CT Work giao việc cho agent AI bằng cơ chế thuê việc có hạn (lease) kèm nhịp tim (heartbeat) và bộ quét mỗi 60 giây đánh dấu <code>Blocked</code> nếu hết hạn — chính là anh em ruột của cơ chế gia hạn lock và phát hiện job treo trong BullMQ.</li>
</ul></div>

<p>Hai sự cố và bài viết kinh điển tầm quốc tế nên nằm thường trực trong bộ nhớ kỹ sư của bạn (và hoàn toàn an toàn để trích dẫn khi phỏng vấn vì đều có nguồn kỹ thuật chính thức):</p>
<ul>
  <li><strong>Sự cố cơ sở dữ liệu GitLab.com (31/01/2017, postmortem chính thức 10/02/2017):</strong> Sau khi quản trị viên xoá nhầm dữ liệu trên máy chính, đội ngũ mới phát hiện job sao lưu định kỳ <code>pg_dump</code> đã hỏng âm thầm vì lệch phiên bản — còn email cảnh báo lỗi thì bị từ chối bởi DMARC. <em>Bài học cho checklist của bạn:</em> một job định kỳ chưa từng được kiểm chứng phục hồi và một kênh cảnh báo chưa từng thử nổ thử thì coi như chưa tồn tại.</li>
  <li><strong>Stripe Engineering về Idempotency Key (blog chính thức, 2017):</strong> Lỗi mạng khiến việc thử lại là không thể tránh khỏi, vì thế các API ghi dữ liệu và worker an toàn luôn lưu khoá idempotency đi kèm kết quả xử lý để mọi lần gọi lại đều trả về đúng kết quả ban đầu thay vì trừ tiền hay gửi thông báo hai lần.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — góc kẻ xấu và tai nạn khi mở công khai repo dự án đi xin việc.</strong> Khi sinh viên vội biến repo đồ án thành public trước ngày gửi CV, có ba tai nạn xảy ra liên tục: (1) lỡ commit tệp <code>.env</code> chứa mật khẩu SMTP/R2/Redis thật (bot tự động quét GitHub công khai chỉ mất vài phút để cướp khoá); (2) mở trang Bull Board demo công khai không cần đăng nhập hoặc phơi cổng Redis <code>6379</code> trên VPS khiến kẻ xấu đọc sạch payload chứa email/thông tin cá nhân hoặc bơm hàng loạt job độc làm sập worker; và (3) thổi phồng số liệu test cục bộ thành "lưu lượng production" trên CV để rồi bị bẻ gãy trong 2 phút phỏng vấn. <strong>Cách phòng:</strong> chỉ đưa <code>.env.example</code> lên Git, quét sạch bí mật trước khi push, giữ Redis kín trong mạng nội bộ có <code>--requirepass</code> + phân quyền RBAC cho cổng giám sát, và ghi rõ mọi con số trên README là kết quả đo cục bộ tái hiện được.</p></div>

<h3>7. 🏢 Ở công ty làm thế nào</h3>
<p>Khi bước vào thực tập OJT hoặc vị trí Junior Backend, hiếm khi ngày đầu bạn được xây hàng đợi từ con số 0 — phần lớn thời gian bạn sẽ đọc, review và mở rộng hệ thống worker đang chạy. Đây là 5 thói quen mà kỹ sư kỳ cựu kỳ vọng ở bạn:</p>
<ul>
  <li><strong>Tài liệu hợp đồng hàng đợi 1 trang (ADR):</strong> Mỗi hàng đợi đều có người chịu trách nhiệm rõ ràng, quy ước đặt tên (<code>&lt;app&gt;-&lt;mien&gt;-&lt;dac-tinh&gt;</code>), phiên bản payload (<code>v: 1</code>), chính sách retry/DLQ và ước lượng RAM tối đa.</li>
  <li><strong>Câu hỏi review PR kinh điển — "Job này chạy hai lần thì sao?":</strong> Trước khi duyệt bất kỳ PR nào đụng vào worker, người review luôn giả định tiến trình sập đúng sau lúc gọi xong SMTP/HTTP/DB nhưng trước khi BullMQ kịp đánh dấu hoàn tất. Nếu hậu quả là khách bị trừ tiền hoặc nhận thư hai lần, PR bị chặn ngay.</li>
  <li><strong>Runbook đi liền với cảnh báo:</strong> Mỗi cảnh báo (<code>QUEUE_BACKLOG_HIGH</code>, <code>DLQ_NON_EMPTY</code>, <code>OUTBOX_RELAY_BLOCKED</code>, <code>REDIS_MEMORY_HIGH</code>) đều gắn đường dẫn tới hướng dẫn xử lý ngắn gồm bước chẩn đoán chỉ-đọc trước, rồi mới tới thao tác khắc phục an toàn.</li>
  <li><strong>Kỷ luật deploy không rớt job:</strong> Worker bắt <code>SIGTERM</code> gọi <code>worker.close()</code>, container đặt <code>stop_grace_period</code> dài hơn thời lượng job bình thường lâu nhất, và mọi thay đổi schema payload đều đi theo nhịp expand-and-contract.</li>
  <li><strong>Văn hoá blameless postmortem (báo cáo sự cố không đổ lỗi):</strong> Sau sự cố hàng đợi, cả đội viết rõ dòng thời gian, nguyên nhân gốc, MTTD/MTTR và bổ sung đúng một bài test hoặc chốt chặn tự động để cùng một lỗi không thể tái diễn âm thầm.</li>
</ul>

<h3>8. 🎯 Phỏng vấn viên sẽ hỏi (xoáy thẳng vào chính dự án của bạn)</h3>
<p>Khác với <a href="/courses/background-jobs/learn?lessonSlug=job-9-4-phong-van">Bài 9.4</a> (13 câu lý thuyết hàng đợi độc lập), 4 câu hỏi dưới đây mô phỏng cách nhà tuyển dụng đào sâu vào <strong>chính đồ án LabFlow Notify của bạn</strong> theo 4 cấp bậc từ thực tập OJT tới Senior:</p>

<ol>
  <li><strong>[Intern / OJT — mức thực tập FPT Software] "Em kể giúp anh đường đi trọn vẹn từ lúc sinh viên bấm nút 'Xác nhận đặt phòng' cho tới khi họ nhận email xác nhận và email nhắc trước 24 giờ."</strong>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> "Express kiểm dữ liệu rồi mở một giao dịch SQL ghi đồng thời vào bảng <code>bookings</code> và <code>outbox_events</code>, sau đó trả ngay HTTP 201. Outbox Relay đọc các dòng chờ và đẩy job xác nhận sang <code>lf-email-tx</code> cộng job trễ 24h sang <code>lf-reminders</code> với <code>jobId</code> gắn phiên bản. Email Worker kiểm khoá <code>UNIQUE</code> ở <code>notification_log</code> trước khi gọi SMTP nên retry không gửi trùng, và mọi bước đều in log chung một <code>correlationId</code>."</li>
      <li><strong>Câu đào sâu "Vì sao?":</strong> <em>"Sao em không gọi thẳng <code>emailQueue.add()</code> ngay sau dòng <code>prisma.booking.create()</code> cho gọn?"</em> &rarr; Vì nếu tiến trình sập hoặc Redis chớp tắt đúng giữa hai dòng lệnh đó, đơn đặt phòng đã lưu trong Postgres còn sự kiện gửi email mất hút mãi mãi (bài toán dual-write).</li>
      <li><strong>Lỗi trả lời hay gặp:</strong> Bỏ qua Outbox rồi khẳng định "BullMQ đảm bảo không mất job" (BullMQ chỉ bảo vệ được những job đã tới được Redis!).</li>
    </ul>
  </li>
  <li><strong>[Junior — 1–2 năm] "Trong dự án em dùng cả <code>jobId</code> của BullMQ lẫn bảng <code>notification_log</code> trong CSDL. Như vậy có bị thừa không?"</strong>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> "Không thừa vì hai lớp bảo vệ hai phạm vi khác nhau. <code>jobId</code> (hoặc <code>deduplication</code>) của BullMQ là màng lọc rẻ ở tầng Redis giúp giảm việc thừa khi job còn nằm trong hàng đợi. Nhưng ngay khi <code>removeOnComplete</code> xoá hash job đó — hoặc khi job bị stalled sau lúc gọi SMTP xong nhưng chưa kịp báo hoàn tất về Redis — BullMQ không còn nhớ nữa. Ràng buộc <code>UNIQUE</code> trong <code>notification_log</code> mới là nguồn sự thật bền vững chặn gửi trùng qua các lượt retry và replay."</li>
      <li><strong>Câu đào sâu "Vì sao?":</strong> <em>"Thế nếu worker sập đúng khe hở giữa lúc chèn trạng thái <code>SENDING</code> vào <code>notification_log</code> và lúc gọi SMTP thì sao?"</em> &rarr; Nói thẳng ranh giới bản chất của hệ phân tán: <strong>exactly-once end-to-end (đúng một lần đầu-cuối) với nhà cung cấp SMTP bên ngoài là không thể</strong> vì không có giao dịch phân tán nào bọc chung CSDL của bạn và máy chủ thư bên thứ ba. Thứ đạt được trong thực tế chỉ là <strong>at-least-once + xử lý idempotent (hoặc gửi kèm <code>Idempotency-Key</code> phía nhà cung cấp như cách làm của Stripe nếu được hỗ trợ)</strong> — đó cũng chính là lý do phát biểu "đảm bảo gửi email exactly-once" ở bảng CV Mục 3 là một cờ đỏ — kèm thêm bộ đối soát quét các dòng <code>SENDING</code> bị kẹt quá hạn.</li>
      <li><strong>Lỗi trả lời hay gặp:</strong> Nghĩ rằng bật <code>removeOnComplete: true</code> thì BullMQ vẫn nhớ <code>jobId</code> cũ mãi mãi — Probe 2 của Demo 3 vừa chứng minh điều đó là sai.</li>
    </ul>
  </li>
  <li><strong>[Mid — 2–3 năm] "LabFlow Notify đang chạy trên một VPS 6 GB với Redis. Nếu lưu lượng tăng gấp 10 lần thì chỗ nào gãy trước, và em nâng cấp ra sao mà không phải viết lại Booking API?"</strong>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> "Đầu tiên là hạn mức SMTP và worker resize ảnh nặng CPU bị bão hoà; tiếp đến là tải quét polling bảng Outbox trên Postgres và RAM/CPU của Redis đơn lẻ. Nhờ Booking API chỉ ghi vào <code>outbox_events</code> nên không phải sửa API: em sẽ tách <code>worker-io</code> và <code>worker-media</code> ra máy riêng để scale ngang, đưa Redis hàng đợi sang instance độc lập giữ <code>noeviction</code>, tối ưu Relay sang gom lô <code>FOR UPDATE SKIP LOCKED</code> (hoặc CDC), và chỉ cân nhắc SQS/RabbitMQ/Kafka khi thật sự cần độ bền đa vùng (multi-AZ) hoặc nhiều đội cùng đọc lại dòng sự kiện."</li>
      <li><strong>Câu đào sâu "Vì sao?":</strong> <em>"Khi có nhiều worker đang chạy, em đổi cấu trúc payload job mới thế nào mà không làm nổ đống nhắc lịch 24h cũ?"</em> &rarr; Dùng nhịp expand-and-contract: deploy worker có bộ chuyển đổi đọc được cả <code>v: 1</code> lẫn <code>v: 2</code> trước (như đã chứng minh ở Probe 3 Demo 3), rồi mới cho producer phát <code>v: 2</code>.</li>
      <li><strong>Lỗi trả lời hay gặp:</strong> Nhảy thẳng sang "em sẽ đập đi viết lại thành 12 microservice dùng Kafka" mà chưa chỉ ra được cổ chai thật nằm ở đâu.</li>
    </ul>
  </li>
  <li><strong>[Senior — 3+ năm] "Làm sao em chứng minh với đội vận hành rằng đường ống thông báo chạy nền thực sự hoạt động sau mỗi lần deploy, không chết âm thầm như job sao lưu của GitLab năm 2017?"</strong>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> "Dùng ba lớp chốt: (1) cổng kiểm định tĩnh và sống trước deploy (xác nhận <code>noeviction</code>, trần lưu giữ, idempotency, tắt êm); (2) smoke-test canary sau deploy tự đẩy một job giả lập đi hết vòng đời trong ngưỡng SLA; và (3) giám sát từ bên ngoài tuổi chờ của job lâu nhất, tuổi dòng Outbox chưa xả, số job trong DLQ cùng dead-man's switch (công tắc báo sống) cho báo cáo đêm — đi qua kênh cảnh báo độc lập, tuyệt đối không đi qua chính hàng đợi đang giám sát."</li>
      <li><strong>Câu đào sâu "Vì sao?":</strong> <em>"Tại sao phải đo tuổi chờ của job cũ nhất thay vì chỉ đếm số job đang chờ (queue depth)?"</em> &rarr; Con số 50 job tự nó không nói lên điều gì: nếu worker xả 50 job/giây thì đó chỉ là gợn sóng 1 giây, nhưng nếu worker đang treo thì 50 job nằm im suốt 10 phút là một sự cố nghiêm trọng.</li>
      <li><strong>Lỗi trả lời hay gặp:</strong> Chỉ kiểm tra HTTP <code>/health</code> của Express trả <code>200 OK</code> trong khi toàn bộ Worker hoặc Outbox Relay đã ngừng chạy.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Chạy bộ kiểm định 8 cổng cả khoá và cố tình phá hỏng 1 cổng:</strong> Chạy <code>node chay/job-10-4-tong-ket/01-kiem-dinh-checklist-10-chuong.mjs</code> để thấy <code>8/8 CỔNG ĐẠT</code>. Sau đó tạo một bản sao, sửa tạm <code>defaultJobOptions.priority</code> từ <code>10</code> về <code>0</code> (hoặc xoá bỏ) rồi chạy lại — quan sát <code>GATE-1</code> và <code>GATE-5</code> bắt lỗi tức thì.</li>
    <li><strong>Xuất gói bằng chứng trung thực cho CV &amp; README:</strong> Chạy <code>node chay/job-10-4-tong-ket/02-tao-bang-chung-cho-cv-va-readme.mjs</code> trên máy bạn. Ghi lại các bất biến đúng đắn cùng <code>redisJobHashBytes</code> (nếu ghi độ trễ vào phụ lục README thì phải ghi rõ <code>n=11, mock SMTP 12ms</code>), rồi tự viết 2–3 gạch đầu dòng CV cho dự án cuối khoá bạn chọn (LabFlow Notify hoặc 1 trong 4 biến thể ở Bài 0.8) — tuyệt đối <em>không</em> đưa <code>p95</code> từ mẫu nhỏ này lên CV và không thổi phồng số đo cục bộ thành tải production.</li>
    <li><strong>Diễn tập 3 cú hỏi vặn sống &amp; mở rộng adapter lên <code>v: 3</code>:</strong> Chạy <code>node chay/job-10-4-tong-ket/03-dien-tap-hoi-dap-du-an-live.mjs</code>. Đọc hàm <code>normalizeEmailPayload()</code> ở Probe 3 và mở rộng nó để hỗ trợ thêm payload <code>v: 3</code> có trường tuỳ chọn <code>priorityTag</code> trong khi vẫn đọc mượt cả <code>v: 1</code> lẫn <code>v: 2</code> với <code>schemaFailed=0</code>.</li>
    <li><strong>Tự chấm Rubric 100 điểm &amp; ghi âm bài kể 90 giây:</strong> Chạy <code>node chay/job-10-4-tong-ket/04-cham-diem-rubric-bao-ve-capstone.mjs</code>. Lưu ý chỉ có 3 tiêu chí (<code>R2</code>, <code>R5</code>, <code>R7</code>) được kiểm sống, còn 7/10 là cờ tự khai — hãy thành thật bật/tắt 7 cờ tự khai đó theo đúng tình trạng repo của bạn để tự soát lỗ hổng nội bộ (không dùng điểm "100/100" làm bằng chứng trên CV). Cuối cùng, mở điện thoại ghi âm bài kể dự án 4 nhịp dài 90 giây (một bản tiếng Việt, một bản tiếng Anh) và nghe lại để gọt chỗ ngập ngừng.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả bốn script trong <code>chay/job-10-4-tong-ket/</code> chạy xanh không lỗi trên máy bạn, bảng tự chấm repo cá nhân đạt <code>&ge; 85/100</code> (mọi mục chưa đạt đều đã ghi thành thẻ TODO cụ thể), và bạn có sẵn mục Bằng chứng trong README cùng một bản ghi âm 90 giây nói trôi chảy không cần nhìn giấy.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Executable Checklist (Checklist thực thi được)</span><span class="v">Script kiểm định tự động chạy trên Redis/CSDL thật để xác minh bất biến kiến trúc thay vì tin vào trí nhớ.</span></div>
  <div class="kv"><span class="k">Evidence Packet (Gói bằng chứng đo thật)</span><span class="v">Tập hợp số đo cục bộ tái hiện được và kết quả diễn tập lỗi dùng để hậu thuẫn trung thực cho CV và README.</span></div>
  <div class="kv"><span class="k">4-Beat Story Arc (Khung kể chuyện 4 nhịp)</span><span class="v">Cấu trúc trình bày dự án 90 giây: Bối cảnh &amp; Nỗi đau &rarr; Kiến trúc &amp; Lý do &rarr; Sự cố &amp; Cách chữa &rarr; Bằng chứng &amp; Bước tới.</span></div>
  <div class="kv"><span class="k">Two-Layer Deduplication (Chống trùng 2 lớp)</span><span class="v">Kết hợp <code>jobId</code>/<code>deduplication</code> của BullMQ (lọc ngắn hạn trên Redis) với bảng DB có ràng buộc <code>UNIQUE</code> (<code>notification_log</code>).</span></div>
  <div class="kv"><span class="k">Expand-and-Contract (Mở rộng trước, thu hẹp sau)</span><span class="v">Kỹ thuật nâng cấp schema không downtime: deploy worker đọc được cả payload cũ (<code>v: 1</code>) và mới (<code>v: 2</code>) trước khi đổi producer.</span></div>
  <div class="kv"><span class="k">Capstone Defense Rubric (Rubric bảo vệ đồ án)</span><span class="v">Bảng chấm 100 điểm phủ 5 trụ cột: kiến trúc, độ tin cậy, lịch định kỳ, vận hành và khả năng trình bày phỏng vấn.</span></div>
  <div class="kv"><span class="k">Blameless Postmortem (Báo cáo sự cố không đổ lỗi)</span><span class="v">Cách tổng kết sự cố tập trung vào sửa lỗ hổng hệ thống và thêm chốt chặn tự động thay vì quy trách nhiệm cá nhân.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Toàn bộ 10 chương của khoá <code>background-jobs</code> khớp thành một dây chuyền hoàn chỉnh: SQL Outbox &rarr; phân làn 4+1 BullMQ &rarr; chống trùng 2 lớp &rarr; Redis <code>noeviction</code> + tắt êm &rarr; truy vết và diễn tập Game Day.</li>
  <li>Đừng chỉ tick checklist trên giấy: hãy khoá các bất biến quan trọng thành script kiểm định sống (Demo 1) — nạp cấu hình thật vào linter và chạy 8 cổng kiểm định sống — để bắt ngay các lỗi hồi quy như <code>allkeys-lru</code> hay quên <code>defaultJobOptions.priority</code> chỉ trong vài giây.</li>
  <li>CV và GitHub README mạnh luôn thay lời nói chung chung, số liệu bịa hay <code>p95</code> từ mẫu nhỏ bằng <strong>bất biến đo thật tái hiện được</strong> (<code>0</code> sự kiện outbox thất lạc, chặn <code>2/2</code> replay trùng, số byte <code>MEMORY USAGE</code> thật của job hash).</li>
  <li>Trình bày dự án gọn trong 90 giây theo khung 4 nhịp, và nắm chắc câu trả lời cho 3 cú hỏi vặn kinh điển: đổi lịch liên tiếp (vì sao <code>job.remove()</code> không gỡ được job đang <code>active</code>), <code>removeOnComplete: true</code> làm mất khoá <code>jobId</code>, và bộ chuyển đổi payload <code>v: 1 &rarr; v: 2</code> lúc rolling deploy.</li>
  <li>Dùng Rubric 100 điểm (3 tiêu chí kiểm sống + 7 cờ tự khai) đúng vai trò công cụ tự rà soát nội bộ — không dùng "100/100" làm bằng chứng trên CV — quét sạch bí mật trước khi mở public repo, và chuẩn bị sẵn nhận định về điểm nghẽn thật khi hệ thống tăng tải 10 lần.</li>
  <li>Bạn đã sẵn sàng mang LabFlow Notify vào đồ án SWP391, các buổi phỏng vấn OJT và tiếp tục chinh phục lộ trình <a href="/roadmap/backend">/roadmap/backend</a> cùng <a href="/roadmap/nodejs">/roadmap/nodejs</a>.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ (docs.bullmq.io)</span><span class="lc-sub">Tra cứu đầy đủ về Queue, Worker, Job Scheduler, Deduplication, Flow và cấu hình Redis cho production.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn BullMQ (taskforcesh/bullmq trên GitHub)</span><span class="lc-sub">Đọc thẳng các lớp TypeScript và script Lua bất cứ khi nào cần xác minh hành vi chính xác của BullMQ 5.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Mẫu thiết kế Transactional Outbox (microservices.io)</span><span class="lc-sub">Tài liệu kinh điển của Chris Richardson về cách triệt tiêu lỗi dual-write giữa CSDL quan hệ và hàng đợi tin nhắn.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Thiết kế API bền bỉ với Idempotency Key (Stripe Engineering, 2017)</span><span class="lc-sub">Bài viết kỹ thuật chính thức giải thích vì sao retry là tất yếu và cách khoá idempotency bảo vệ tác dụng phụ.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Postmortem sự cố cơ sở dữ liệu GitLab.com ngày 31/01/2017</span><span class="lc-sub">Mẫu báo cáo sự cố không đổ lỗi kinh điển cho thấy rủi ro khi job định kỳ và email cảnh báo cùng hỏng âm thầm.</span></span>
</a>
</div>
`,
    },
  ],
};
